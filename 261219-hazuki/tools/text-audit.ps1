#Requires -Version 7
<#
.SYNOPSIS
  单章正文的重复叙述与套语审校清单。

.DESCRIPTION
  读完/修改完一章后运行，输出需要人工复核的线索：
  - 重复的整句、重复的较长分句；
  - 重复的金额/数字；
  - 常见套语、空回应和含糊的沉默描写；
  - 极短对白与段落密度。
  Python 可用时，还会调用 text-audit-deep.py，补查：
  - 解释腔、辩护式收尾和替读者总结的句法；
  - 耳热、别头发、呼吸停顿、冰屑蓝光等母题密度；
  - 跨章最长同文片段，以及「遮」「账」等口语硬词的上下文。

  这是复核清单，不是自动改稿规则。人名、术语、必要的事实复述
  （例如同一笔金额在首次出现和落账时）和有意呼应可以保留，但要有明确理由。
  深层报告中的对白会标出“[对白]”；对白里的口语、重复不一定是问题。

.EXAMPLE
  pwsh -File tools/text-audit.ps1 正文/ch02.md
  pwsh -File tools/text-audit.ps1 正文/ch05.md -NoDeep
  python -X utf8 tools/text-audit-deep.py
#>
[CmdletBinding()]
param(
    [Parameter(Mandatory = $true, Position = 0)]
    [string]$Path,

    [int]$MinSentenceLength = 5,
    [int]$MinClauseLength = 8,
    [int]$Top = 20,
    [int]$DeepTop = 12,
    [switch]$NoDeep
)

$ErrorActionPreference = 'Stop'

if (-not (Test-Path -LiteralPath $Path)) {
    Write-Error "找不到文件：$Path"
    exit 2
}

$resolved = (Resolve-Path -LiteralPath $Path).Path
$raw = Get-Content -LiteralPath $resolved -Raw -Encoding UTF8

# 去掉标题行和场景分隔线，只审正文。
$body = [regex]::Replace($raw, '\A\s*#[^\r\n]*\r?\n', '')
$body = [regex]::Replace($body, '(?m)^\s*\*\*\*\s*$', '')
$paragraphs = @(
    [regex]::Split($body, '\r?\n[ \t]*\r?\n') |
        ForEach-Object { $_.Trim() } |
        Where-Object { $_ -ne '' }
)

if ($paragraphs.Count -eq 0) {
    Write-Output '正文为空。'
    exit 0
}

function Get-CoreLength {
    param([string]$Text)
    return ($Text -replace '[\s，。！？；：、…—\-“”"「」『』,\.!\?;:\(\)（）]', '').Length
}

Write-Output "=== 文本审校：$resolved ==="
Write-Output ''

# ---------- 1. 段落统计 ----------
$lens = @($paragraphs | ForEach-Object { ($_ -replace '\s', '').Length })
$sortedLens = @($lens | Sort-Object)
$avg = [math]::Round((($lens | Measure-Object -Average).Average), 1)
$median = $sortedLens[[int]([math]::Floor($sortedLens.Count / 2))]
$narrCount = @($paragraphs | Where-Object { $_ -notmatch '^[“"]' }).Count
$dialogueCount = $paragraphs.Count - $narrCount
$shortCount = @($lens | Where-Object { $_ -lt 18 }).Count

Write-Output '--- 段落 ---'
Write-Output ("段落 {0}（叙述起段 {1} / 对白起段 {2}）；平均 {3} 字，中位 {4} 字，最长 {5} 字；不足 18 字的短段 {6}。" -f `
    $paragraphs.Count, $narrCount, $dialogueCount, $avg, $median, $sortedLens[-1], $shortCount)
Write-Output ''

# ---------- 2. 重复整句 ----------
$sentences = [System.Collections.Generic.List[object]]::new()
for ($i = 0; $i -lt $paragraphs.Count; $i++) {
    $matches = [regex]::Matches($paragraphs[$i], '[^。！？!?…]+[。！？!?…]+[”」』"]?|[^。！？!?…]+$')
    foreach ($m in $matches) {
        $s = $m.Value.Trim()
        if (-not $s) { continue }
        $norm = ($s -replace '[\s“”"]', '')
        if ($norm.Length -ge $MinSentenceLength) {
            $sentences.Add([pscustomobject]@{ Norm = $norm; Text = $s; Para = ($i + 1) })
        }
    }
}

$repeatSentences = @(
    $sentences |
        Group-Object Norm |
        Where-Object { $_.Count -gt 1 } |
        Sort-Object Count -Descending |
        Select-Object -First $Top
)

Write-Output '--- 重复整句（至少 2 次）---'
if ($repeatSentences.Count -eq 0) {
    Write-Output '无。'
} else {
    foreach ($g in $repeatSentences) {
        $paras = @($g.Group | ForEach-Object { $_.Para } | Sort-Object -Unique) -join ','
        Write-Output ("[{0}x] {1}  (段 {2})" -f $g.Count, $g.Group[0].Text, $paras)
    }
}
Write-Output ''

# ---------- 3. 重复的较长分句 ----------
$clauses = [System.Collections.Generic.List[object]]::new()
for ($i = 0; $i -lt $paragraphs.Count; $i++) {
    $parts = [regex]::Split($paragraphs[$i], '[，。！？；：、…—\r\n“”"「」『』]+')
    foreach ($part in $parts) {
        $norm = ($part -replace '\s', '')
        if ($norm.Length -ge $MinClauseLength) {
            $clauses.Add([pscustomobject]@{ Norm = $norm; Text = $part.Trim(); Para = ($i + 1) })
        }
    }
}

$repeatClauses = @(
    $clauses |
        Group-Object Norm |
        Where-Object { $_.Count -gt 1 } |
        Sort-Object Count -Descending |
        Select-Object -First $Top
)

Write-Output "--- 重复的较长分句（至少 $MinClauseLength 字、至少 2 次）---"
if ($repeatClauses.Count -eq 0) {
    Write-Output '无。'
} else {
    foreach ($g in $repeatClauses) {
        $paras = @($g.Group | ForEach-Object { $_.Para } | Sort-Object -Unique) -join ','
        Write-Output ("[{0}x] {1}  (段 {2})" -f $g.Count, $g.Group[0].Text, $paras)
    }
}
Write-Output ''

# ---------- 4. 重复金额/比例 ----------
$numberMatches = [regex]::Matches($body, '(?<!\d)\d+(?:\.\d+)?\s*万(?:日元)?|(?<!\d)\d+(?:\.\d+)?\s*%')
$repeatNumbers = @(
    $numberMatches |
        ForEach-Object { $_.Value -replace '\s', '' } |
        Group-Object |
        Where-Object { $_.Count -gt 1 } |
        Sort-Object Count -Descending |
        Select-Object -First $Top
)

Write-Output '--- 重复的金额/比例（至少 2 次）---'
if ($repeatNumbers.Count -eq 0) {
    Write-Output '无。'
} else {
    foreach ($g in $repeatNumbers) {
        Write-Output ("[{0}x] {1}" -f $g.Count, $g.Name)
    }
}
Write-Output ''

# ---------- 5. 重点复核的短语 ----------
$watch = @(
    @{ Label = '空回应「嗯」'; Pattern = '嗯'; Threshold = 1; Note = '核对是否真是必须的应答，优先删掉无信息量的一行。' },
    @{ Label = '「应了一声／应下／嗯了一声」'; Pattern = '应了一声|应下|嗯了一声'; Threshold = 1; Note = '改成具体反应，或直接删。' },
    @{ Label = '笼统的声音描写'; Pattern = '很平|声音还是那样|声音还是很平'; Threshold = 1; Note = '改用停顿、动作、语速等可感细节。' },
    @{ Label = '沉默套语'; Pattern = '没有回答|没有说话|没有接话|没有出声|没有说什么|没有抬头'; Threshold = 2; Note = '超过 2 处就改成动作或留白。' },
    @{ Label = '高频「我知道」'; Pattern = '我知道'; Threshold = 4; Note = '核对每次是否承担了新信息。' },
    @{ Label = '泛用「账」字'; Pattern = '(?<!手)账'; Threshold = 4; Note = '检查是否能用预算、现金、收支等更准确的说法；手账不在此列。' },
    @{ Label = '旧称「慈善演出」'; Pattern = '慈善(?:演出|公演|晚会)'; Threshold = 1; Note = 'ch02 定稿已统一为「夏季公开演出」；「慈善机构」等一般说法不算。' },
    @{ Label = '常见陈词滥调'; Pattern = '仿佛时间静止|五味杂陈|一抹不易察觉|心中一暖|甜甜的|像潮水退下去'; Threshold = 1; Note = '换成具体感官或动作。' },
    @{ Label = '「不是……而是」句式'; Pattern = '不是[^。！？\r\n]{0,18}而是'; Threshold = 1; Note = '核对是否连续使用。' },
    @{ Label = '转场套语'; Pattern = '与此同时|然而|突然'; Threshold = 2; Note = '超过 2 处就改用场景/动作转场。' }
)

Write-Output '--- 重点短语复核 ---'
$watchHit = $false
foreach ($w in $watch) {
    $count = ([regex]::Matches($body, $w.Pattern)).Count
    if ($count -ge $w.Threshold) {
        $watchHit = $true
        Write-Output ("! {0}：{1} 次（阈值 {2}）—— {3}" -f $w.Label, $count, $w.Threshold, $w.Note)
    }
}
if (-not $watchHit) {
    Write-Output '未触发重点短语阈值。'
}
Write-Output ''

# ---------- 6. 极短对白 ----------
$shortDialogues = [System.Collections.Generic.List[string]]::new()
for ($i = 0; $i -lt $paragraphs.Count; $i++) {
    $m = [regex]::Match($paragraphs[$i], '^“([^”]*)”$')
    if ($m.Success) {
        $inner = $m.Groups[1].Value
        if ((Get-CoreLength $inner) -le 3) {
            $shortDialogues.Add($paragraphs[$i])
        }
    }
}

$shortDialogueGroups = @(
    $shortDialogues |
        Group-Object |
        Sort-Object Count -Descending |
        Select-Object -First $Top
)

Write-Output '--- 极短对白（纯对白段落，核心 3 字以内）---'
if ($shortDialogueGroups.Count -eq 0) {
    Write-Output '无。'
} else {
    foreach ($g in $shortDialogueGroups) {
        Write-Output ("[{0}x] {1}" -f $g.Count, $g.Name)
    }
    Write-Output "共 $($shortDialogues.Count) 段。逐条复核：有功能的停顿可留，没有新信息的应答、重复确认优先删并到动作里。"
}
Write-Output ''

# ---------- 7. 审校提示 ----------
Write-Output '--- 审校提示 ---'
Write-Output '- 这是复核清单，不是自动删除清单；专名、必要的数字复现（如首次报价与落账）可保留。'
Write-Output '- 优先处理：同一件事被解释两遍、同一句台词换个说法又说一次、空回应短对白、前轮已经指出过的套语。'
Write-Output '- 修改稿请重新运行本脚本；把真实的问题改到重复清单里只剩有意保留的条目。'

# ---------- 8. 深层文风审校（Python） ----------
if (-not $NoDeep) {
    $deepScript = Join-Path $PSScriptRoot 'text-audit-deep.py'
    $python = Get-Command python -ErrorAction SilentlyContinue
    if ($null -eq $python -or -not (Test-Path -LiteralPath $deepScript)) {
        Write-Output ''
        Write-Warning '未找到 Python 或 text-audit-deep.py，跳过解释腔／母题／跨章同文检查；可加 -NoDeep 明示跳过。'
    } else {
        Write-Output ''
        Write-Output '--- 深层文风审校（解释腔／母题复用／跨章同文）---'
        & $python.Source -X utf8 $deepScript --top $DeepTop $resolved
        if ($LASTEXITCODE -ne 0) {
            Write-Warning "深层审校脚本返回错误码 $LASTEXITCODE；以上字面审校结果仍然有效。"
        }
    }
}
