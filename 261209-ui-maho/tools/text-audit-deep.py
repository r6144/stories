#!/usr/bin/env python3
"""《姐姐的婚纱》单篇正文深层文风审校清单。

改编自 261219-hazuki/tools/text-audit-deep.py，针对单篇长篇草稿做了三类调整：

1. 不再按章节比较，默认审 `正文.md`；
2. 增加「叙述标签」「单独成段的嗯／哦」「单独成段的短对白」等重复检查；
3. 保留原有的解释腔、母题密度检查，并补充本项目的母题（门框、眼罩、素圈、纸戒指等）。

脚本只使用 Python 标准库，输出复核线索，不自动改稿，也不以命中数判定好坏。
"""

from __future__ import annotations

import argparse
import re
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass, field
from pathlib import Path


PUNCTUATION = set(
    "，。！？；：、…—－-“”‘’「」『』,.!?;:（）()《》〈〉"
    "\n\r\t 　"
)


@dataclass
class Paragraph:
    line: int
    text: str

    @property
    def normalized(self) -> str:
        return normalize(self.text)


@dataclass
class Document:
    path: Path
    label: str
    paragraphs: list[Paragraph] = field(default_factory=list)

    @property
    def text(self) -> str:
        return "\n".join(p.text for p in self.paragraphs)


def normalize(text: str) -> str:
    return "".join(ch for ch in text if ch not in PUNCTUATION)


def load_document(path: Path) -> Document:
    raw = path.read_text(encoding="utf-8-sig")
    paragraphs: list[Paragraph] = []
    current: list[str] = []
    start_line = 0

    def flush() -> None:
        nonlocal current, start_line
        if current:
            text = "".join(current).strip()
            if text:
                paragraphs.append(Paragraph(line=start_line, text=text))
        current = []
        start_line = 0

    for line_no, line in enumerate(raw.splitlines(), 1):
        stripped = line.strip()
        if not stripped or re.fullmatch(r"\*\*\*", stripped) or stripped.startswith("#"):
            flush()
            continue
        if not current:
            start_line = line_no
        current.append(stripped)
    flush()

    doc = Document(path=path, label=path.stem)
    doc.paragraphs = paragraphs
    return doc


def snippet(text: str, start: int, end: int, radius: int = 24) -> str:
    left = max(0, start - radius)
    right = min(len(text), end + radius)
    prefix = "…" if left else ""
    suffix = "…" if right < len(text) else ""
    return f"{prefix}{text[left:start]}【{text[start:end]}】{text[end:right]}{suffix}"


def in_dialogue(text: str, position: int) -> bool:
    before = text[:position]
    return before.count("“") > before.count("”")


def find_all(doc: Document, pattern: str) -> list[tuple[Paragraph, re.Match[str]]]:
    compiled = re.compile(pattern)
    hits: list[tuple[Paragraph, re.Match[str]]] = []
    for para in doc.paragraphs:
        hits.extend((para, m) for m in compiled.finditer(para.text))
    return hits


TAG_PATTERNS: list[tuple[str, str]] = [
    ("真帆说", r"真帆说"),
    ("真帆问", r"真帆问"),
    ("真帆答", r"真帆答"),
    ("羽衣说", r"羽衣说"),
    ("彩羽说", r"彩羽说"),
    ("八千代说", r"八千代说"),
    ("灯花说", r"灯花说"),
    ("音梦说", r"音梦说"),
    ("大槻说", r"大槻说"),
    ("三浦说", r"三浦说"),
    ("森说", r"森说"),
    ("久保说", r"久保说"),
    ("她说", r"她说"),
    ("他说", r"他说"),
]


NARRATION_UM_PATTERNS: list[tuple[str, str]] = [
    ("真帆／她“嗯”了一声", r"(?:真帆|她|羽衣|彩羽|八千代|灯花|音梦|大槻|三浦|森|久保)[“\"](?:嗯|哦)[”\"]了一声"),
    ("真帆说：“嗯／哦。”", r"真帆说[：:][“\"](?:嗯|哦)[。.]?[”\"]"),
    ("“嗯／哦”单句", r"^[“\"](?:嗯|哦)[。.]?[”\"]$"),
]


STANDALONE_DIALOGUE = re.compile(r"^[“\"](?P<inner>[^”\"\n]+)[”\"]$")


INTERPRETATION_PATTERNS: list[tuple[str, str, str]] = [
    (
        "强调真实／补一句辩护",
        r"(?:也)?是真的|不是假的|不是假话|并不是假话|不能骗自己|确实也?喜欢|"
        r"不能骗自己|不忍心说破|不是为了[^。！？\n]{0,20}而是|并不是为了",
        "核对是否在替已经写出的感情或选择作保；能删则让动作自己站住。",
    ),
    (
        "不是 A，而是 B",
        r"不是[^。！？\n]{1,42}?(?:而是|，是|。是)|并非[^。！？\n]{1,42}?而是",
        "对照句容易变成讲道理；对白里的角色声纹可留，叙述里连续出现要改。",
    ),
    (
        "否定之后又补注",
        r"(?<!是)(?:并不是|不是)[^。！？\n]{0,38}?(?:只是|只是觉得|可|但)[^。！？\n]{1,30}",
        "常见「不是气谁，只是……」式自我解释。先问：去掉后半句，动作还成立吗？",
    ),
    (
        "她知道……可／但……",
        r"(?:她|他)(?:也)?(?:知道|明白|清楚)[^。！？\n]{0,55}?(?:，|。)?(?:可|但|只是|又)[^。！？\n]{1,32}",
        "限知视角里可以写感知；连续用「知道」补出相反心理，会像作者在作说明。",
    ),
    (
        "替情绪下结论",
        r"(?:忽然|终于|这才)?(?:明白|意识到|懂得了?|发觉)[^。！？\n]{0,38}|"
        r"(?:那|这|心里|胸口)[^。！？\n]{0,14}(?:是一种|成了|叫作|叫做)[^。！？\n]{0,22}|"
        r"她第一次觉得[^。！？\n]{0,38}|她忽然觉得[^。！？\n]{0,38}",
        "看能否改写为身体感觉、物件或动作；必要的视角领悟可保留。",
    ),
    (
        "主题式否定收束",
        r"(?:不再需要|不再拿|不再是|不需要再|再也不必)[^。！？\n]{0,36}",
        "结尾把意象翻译成成长结论，最易读成申论；优先停在具体的画面和话语上。",
    ),
]


MOTIF_PATTERNS: list[tuple[str, str]] = [
    ("嗯", r"嗯"),
    ("哦", r"哦"),
    ("她看着", r"她看着"),
    ("真帆说", r"真帆说"),
    ("羽衣说", r"羽衣说"),
    ("她说", r"她说"),
    ("忽然", r"忽然"),
    ("第一次觉得", r"第一次觉得"),
    ("很轻", r"很轻"),
    ("安静", r"安静"),
    ("停了一下", r"停了一下"),
    ("看了她一会儿", r"看了她一会儿"),
    ("没有马上", r"没有马上"),
    ("点了点头", r"点了点头"),
    ("摇了摇头", r"摇了摇头"),
    ("低声", r"低声"),
    ("声音很平", r"声音很平"),
    ("门框", r"门框"),
    ("杯子", r"杯子"),
    ("眼罩", r"眼罩"),
    ("素圈", r"素圈"),
    ("纸戒指", r"纸戒指"),
    ("婚姻届", r"婚姻届"),
    ("白手套", r"白手套"),
    ("头纱", r"头纱"),
    ("等回音", r"等回音"),
]


def print_summary(docs: list[Document]) -> None:
    print("\n## 统计")
    for doc in docs:
        paras = doc.paragraphs
        dialogue = sum(1 for p in paras if p.text.startswith("“"))
        chars = sum(len(p.normalized) for p in paras)
        print(f"- {doc.label}: 正文 {chars} 字，{len(paras)} 段（对白起段 {dialogue}）。")


def print_tag_counts(doc: Document, top: int) -> None:
    print("\n## 一、叙述标签密度")
    print("「真帆说」「羽衣说」「她说」等提示语的次数与上下文；不是全部要删，只用来找重复。")
    for label, pattern in TAG_PATTERNS:
        hits = find_all(doc, pattern)
        if not hits:
            continue
        print(f"\n### {label}：{len(hits)} 处")
        for para, match in hits[:top]:
            print(f"  {doc.label}:{para.line}  {snippet(para.text, match.start(), match.end())}")
        if len(hits) > top:
            print(f"  ……其余 {len(hits) - top} 处未列（--top 可调）。")


def print_narration_um(doc: Document) -> None:
    print("\n## 二、叙述里的“嗯／哦”")
    for label, pattern in NARRATION_UM_PATTERNS:
        hits = find_all(doc, pattern)
        print(f"\n### {label}：{len(hits)} 处")
        if not hits:
            print("  未命中。")
            continue
        for para, match in hits:
            marker = "[对白] " if in_dialogue(para.text, match.start()) else ""
            print(f"  {doc.label}:{para.line}  {marker}{snippet(para.text, match.start(), match.end())}")


def print_standalone_short_dialogue(doc: Document, top: int) -> None:
    print("\n## 三、单独成段的极短对白")
    print("纯对白段落，核心内容不超过 3 字。有功能的停顿可留；无新信息的应答宜并进动作。")
    groups: dict[str, list[int]] = defaultdict(list)
    for para in doc.paragraphs:
        match = STANDALONE_DIALOGUE.match(para.text)
        if not match:
            continue
        inner = match.group("inner")
        core = normalize(inner)
        if len(core) <= 3:
            groups[inner].append(para.line)
    if not groups:
        print("  未命中。")
        return
    for inner, lines in sorted(groups.items(), key=lambda item: (-len(item[1]), item[0]))[:top]:
        line_list = "、".join(str(n) for n in lines)
        print(f"  [{len(lines)}x] “{inner}”  行：{line_list}")


def print_repeated_sentences(doc: Document, min_len: int, top: int) -> None:
    print(f"\n## 四、重复整句（规范化后不少于 {min_len} 字）")
    groups: dict[str, list[tuple[int, str]]] = defaultdict(list)
    for para in doc.paragraphs:
        for sentence in re.findall(r"[^。！？!?…\n]+[。！？!?…]*", para.text):
            text = sentence.strip()
            norm = normalize(text)
            if len(norm) >= min_len:
                groups[norm].append((para.line, text))
    repeated = [(norm, items) for norm, items in groups.items() if len(items) > 1]
    if not repeated:
        print("  未命中。")
        return
    repeated.sort(key=lambda item: (-len(item[1]), item[0]))
    for norm, items in repeated[:top]:
        lines = "、".join(str(line) for line, _ in items)
        print(f"  [{len(items)}x] {items[0][1]}  行：{lines}")


def print_repeated_clauses(doc: Document, min_len: int, top: int) -> None:
    print(f"\n## 五、重复的较长分句（规范化后不少于 {min_len} 字）")
    groups: dict[str, list[tuple[int, str]]] = defaultdict(list)
    for para in doc.paragraphs:
        for part in re.split(r"[，。！？；：、…—\r\n“”\"「」『』]+", para.text):
            norm = normalize(part)
            if len(norm) >= min_len:
                groups[norm].append((para.line, part.strip()))
    repeated = [(norm, items) for norm, items in groups.items() if len(items) > 1]
    if not repeated:
        print("  未命中。")
        return
    repeated.sort(key=lambda item: (-len(item[1]), item[0]))
    for norm, items in repeated[:top]:
        lines = "、".join(str(line) for line, _ in items)
        print(f"  [{len(items)}x] {items[0][1]}  行：{lines}")


def print_sentence_openers(doc: Document, top: int) -> None:
    print("\n## 六、段首套语（每段前 4 个规范化汉字）")
    counts: Counter[str] = Counter()
    examples: dict[str, list[int]] = defaultdict(list)
    for para in doc.paragraphs:
        norm = para.normalized
        if len(norm) >= 4:
            opener = norm[:4]
            counts[opener] += 1
            examples[opener].append(para.line)
    for opener, count in counts.most_common(top):
        if count < 2:
            continue
        line_list = "、".join(str(n) for n in examples[opener][:12])
        print(f"  [{count}x] {opener}…  行：{line_list}")


def print_interpretation(doc: Document, top: int) -> None:
    print("\n## 七、解释腔／辩护式收尾")
    any_hit = False
    for label, pattern, note in INTERPRETATION_PATTERNS:
        hits = find_all(doc, pattern)
        if not hits:
            continue
        any_hit = True
        print(f"\n### {label}：{len(hits)} 处")
        print(f"复核：{note}")
        for para, match in hits[:top]:
            marker = "[对白] " if in_dialogue(para.text, match.start()) else ""
            print(f"  {doc.label}:{para.line}  {marker}{snippet(para.text, match.start(), match.end())}")
        if len(hits) > top:
            print(f"  ……其余 {len(hits) - top} 处未列（--top 可调）。")
    if not any_hit:
        print("  未命中。")


def print_motif_density(doc: Document) -> None:
    print("\n## 八、母题与动作密度")
    print("每格为出现次数；这是复核地图，不是配额。")
    print("母题".ljust(20) + "次数".rjust(8))
    for label, pattern in MOTIF_PATTERNS:
        count = len(re.findall(pattern, doc.text))
        print(label.ljust(20) + str(count).rjust(8))


def print_ngrams(doc: Document, n: int, top: int) -> None:
    print(f"\n## 九、高频 {n} 字片段（只作复核）")
    text = normalize(doc.text)
    counts: Counter[str] = Counter()
    for i in range(0, len(text) - n + 1):
        grams = text[i : i + n]
        if all(ch in PUNCTUATION for ch in grams):
            continue
        counts[grams] += 1
    for gram, count in counts.most_common(top):
        if count < 2:
            continue
        print(f"  [{count}x] {gram}")


def main() -> int:
    project_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description="《姐姐的婚纱》单篇正文深层文风审校（只报告，不自动改稿）")
    parser.add_argument("paths", nargs="*", type=Path, help="要审的文件；省略则审 正文.md")
    parser.add_argument("--top", type=int, default=16, help="每类最多列出的条目数（默认 16）")
    parser.add_argument("--min-sentence", type=int, default=5, help="重复整句的最短规范化长度（默认 5）")
    parser.add_argument("--min-clause", type=int, default=8, help="重复分句的最短规范化长度（默认 8）")
    parser.add_argument("--ngram", type=int, default=4, help="高频片段长度（默认 4）")
    args = parser.parse_args()

    if args.paths:
        paths = [p if p.is_absolute() else (Path.cwd() / p) for p in args.paths]
    else:
        paths = [project_root / "正文.md"]
    paths = [p.resolve() for p in paths if p.is_file()]
    if not paths:
        parser.error("没有找到正文文件")

    docs = [load_document(path) for path in paths]

    print("=== 《姐姐的婚纱》深层文风审校 ===")
    print("说明：以下全是人工复核线索；对白、必要的设定与有意呼应都不等于错误。")
    print_summary(docs)
    for doc in docs:
        print_tag_counts(doc, args.top)
        print_narration_um(doc)
        print_standalone_short_dialogue(doc, args.top)
        print_repeated_sentences(doc, args.min_sentence, args.top)
        print_repeated_clauses(doc, args.min_clause, args.top)
        print_sentence_openers(doc, args.top)
        print_interpretation(doc, args.top)
        print_motif_density(doc)
        print_ngrams(doc, args.ngram, args.top)
    return 0


if __name__ == "__main__":
    sys.exit(main())
