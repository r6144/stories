#!/usr/bin/env python3
"""《羽月》正文的深层文风审校清单。

原有 text-audit.ps1 擅长抓字面重复；本脚本补充三类它看不见的问题：

1. 解释腔：替读者把情绪、动机或主题再说一遍（「是真的」「她知道……可……」
   「不是……而是……」等）。这些句式不是禁句，只负责把可能说满的地方找出来。
2. 动作与母题复用：耳热、别头发、呼吸停顿、冰屑与浅蓝光等，在全书出现的密度。
3. 跨章同文：两章之间仍保留的较长相同叙述片段，用来发现换了几个字的同一场动作。

另有「口语硬词」观察项（遮、账、窟窿、戳破等）。「账」多为实指财务，不能见字就改；
脚本只列出上下文，由编校者判断是否需要更轻、更准确的说法。

脚本只使用 Python 标准库，输出复核线索，不自动改稿，也不以命中数判定好坏。
"""

from __future__ import annotations

import argparse
import re
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path


PUNCTUATION = set(r"""，。！？；：、…—－-“”"「」『』,.!?;:（）()《》〈〉""" + "\n\r\t 　")


@dataclass
class Paragraph:
    doc: "Document"
    index: int
    line: int
    text: str

    @property
    def normalized(self) -> str:
        return normalize(self.text)


@dataclass
class Document:
    path: Path
    label: str
    paragraphs: list[Paragraph]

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
            doc = Document(path=path, label=path.stem, paragraphs=[])
            para = Paragraph(doc=doc, index=len(paragraphs) + 1, line=start_line, text="".join(current).strip())
            paragraphs.append(para)
        current = []
        start_line = 0

    for line_no, line in enumerate(raw.splitlines(), 1):
        stripped = line.strip()
        if not stripped or re.fullmatch(r"\*\*\*", stripped) or stripped.startswith("# "):
            flush()
            continue
        if not current:
            start_line = line_no
        current.append(stripped)
    flush()

    doc = Document(path=path, label=path.stem, paragraphs=[])
    for index, para in enumerate(paragraphs, 1):
        para.doc = doc
        para.index = index
    doc.paragraphs = paragraphs
    return doc


def snippet(text: str, start: int, end: int, radius: int = 24) -> str:
    left = max(0, start - radius)
    right = min(len(text), end + radius)
    prefix = "…" if left else ""
    suffix = "…" if right < len(text) else ""
    return f"{prefix}{text[left:start]}【{text[start:end]}】{text[end:right]}{suffix}"


INTERPRETATION_PATTERNS: list[tuple[str, str, str]] = [
    (
        "强调真实／补一句辩护",
        r"(?:也)?是真的|不是假的|不是假话|并不是假话|并不假|不是假|确实也?喜欢|确实不坏|"
        r"不能骗自己|不忍心说破|不是为了[^。！？\n]{0,20}而是|并不是为了",
        "核对是否在替已经写出的心动、亲近或选择作保；能删则让动作自己站住。",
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
        r"(?:那|这|心里|胸口)[^。！？\n]{0,14}(?:是一种|成了|叫作|叫做)[^。！？\n]{0,22}",
        "看能否改写为身体感觉、物件或动作；必要的视角领悟可保留。",
    ),
    (
        "主题式否定收束",
        r"(?:不再需要|不再拿|不再是|不需要再|再也不必)[^。！？\n]{0,36}",
        "结尾把意象翻译成成长结论，最易读成申论；优先停在具体的画面和话语上。",
    ),
]


MOTIF_PATTERNS: list[tuple[str, str, str]] = [
    ("别头发／耳后", r"别到耳后|拨到耳后|理到耳后|别到后面|拨开[^。！？\n]{0,8}头发", "亲密动作不必只靠这一种。"),
    ("耳热／脸红", r"耳根|耳尖|耳廓|耳朵[^。！？\n]{0,8}热|脸[^。！？\n]{0,5}(?:热|红)|热到了|发烫", "心动可以落到手、呼吸、声音、距离等别处。"),
    ("呼吸／心跳／屏气", r"屏住[^。！？\n]{0,3}气|屏着[^。！？\n]{0,3}气|呼吸[^。！？\n]{0,7}(?:停|乱|轻|急)|心跳[^。！？\n]{0,6}(?:快|空|乱)|停了一息", "高密度会把不同强度的场面写成同一种紧张。"),
    ("冰屑／浅蓝光", r"冰屑|浅蓝[^。！？\n]{0,8}光|一圈[^。！？\n]{0,8}光|光[^。！？\n]{0,8}铺", "同一招式的成功反复用同一套光学描写，会像复制。"),
    ("三周／Splash", r"三周|Splash|Prism Jump", "技术名词可按剧情保留；核对每次出现的观察角度与句法。"),
    ("声音不高／很轻", r"声音不高|声音很轻|声音低|声音很小|声音比|声音还|低声说", "对白之外的声线定语过密，会压平人物。"),
    ("停一拍／一下／一会儿", r"停了?一?拍|停了一拍|停了半拍|停了一息|停了一下|停了一会儿|过了?一会儿|半天", "停顿是节奏，不宜处处用同一种计时单位。"),
    ("目光／眼睛", r"目光|视线|抬起眼|垂下眼|别开脸|眼睛[^。！？\n]{0,6}(?:亮|红|躲)", "用目光完成的情绪转场宜换角度。"),
]


COLLOQUIAL_PATTERNS: list[tuple[str, str, str]] = [
    ("遮／挡箭牌", r"遮|挡箭牌", "抒情里过硬的防御比喻，核对是否可换成更轻的说法或直接写感受。"),
    ("账", r"(?<!手)账", "多为实指财务，不可机械替换；只核对非财务语境的抽象用法（手账不列）。"),
    ("窟窿／戳破／拆穿", r"窟窿|戳破|拆穿", "口语比喻放在柔软段落中会突然变硬。"),
    ("按下去／咽回去", r"按下去|咽回去|咽了下去|咬得很重", "心里动作的快捷键；检查是否有更具体的身体感觉。"),
    ("硬动作候选", r"掰|砸|堵|捅|扯|拽|甩|搓", "先看是不是实指动作；抒情或总结句中的才考虑改。"),
]


def report_patterns(docs: list[Document], patterns: list[tuple[str, str, str]], heading: str, top: int) -> None:
    print(f"\n## {heading}")
    any_hit = False
    for label, pattern, note in patterns:
        compiled = re.compile(pattern)
        hits: list[tuple[Document, Paragraph, re.Match[str]]] = []
        for doc in docs:
            for para in doc.paragraphs:
                hits.extend((doc, para, match) for match in compiled.finditer(para.text))
        if not hits:
            continue
        any_hit = True
        print(f"\n### {label}：{len(hits)} 处")
        print(f"复核：{note}")
        for doc, para, match in hits[:top]:
            in_dialogue = para.text[: match.start()].count("“") > para.text[: match.start()].count("”")
            marker = "[对白] " if in_dialogue else ""
            print(f"  {doc.label}:{para.line}  {marker}{snippet(para.text, match.start(), match.end())}")
        if len(hits) > top:
            print(f"  ……其余 {len(hits) - top} 处未列（-Top 可调）。")
    if not any_hit:
        print("未命中。")


def print_motif_table(docs: list[Document]) -> None:
    print("\n## 动作与母题密度")
    print("每格为出现次数；这是复核地图，不是配额。")
    header = "母题".ljust(24) + "".join(doc.label.rjust(8) for doc in docs)
    print(header)
    for label, pattern, _note in MOTIF_PATTERNS:
        compiled = re.compile(pattern)
        counts = [len(compiled.findall(doc.text)) for doc in docs]
        print(label.ljust(24) + "".join(str(n).rjust(8) for n in counts))


def longest_shared_runs(docs: list[Document], min_len: int, top: int) -> list[tuple[int, str, str, str]]:
    """找 chapter 之间最长相同叙述片段。

    以短 shingle 建索引，再从每个新匹配的起点向两端延伸。去重后只保留每对章节前若干条。
    """
    results: list[tuple[int, str, str, str]] = []
    shingle_size = 7

    for i in range(len(docs)):
        for j in range(i + 1, len(docs)):
            left, right = docs[i], docs[j]
            a, offset_a = flatten_paragraphs(left)
            b, offset_b = flatten_paragraphs(right)
            index: dict[str, list[int]] = defaultdict(list)
            for pos in range(0, len(b) - shingle_size + 1):
                index[b[pos : pos + shingle_size]].append(pos)

            raw_matches: list[tuple[int, int, int]] = []
            for start in range(0, len(a) - shingle_size + 1):
                for other in index.get(a[start : start + shingle_size], ()):
                    if start > 0 and other > 0 and a[start - 1] == b[other - 1]:
                        continue
                    length = shingle_size
                    while (
                        start + length < len(a)
                        and other + length < len(b)
                        and a[start + length] == b[other + length]
                        and a[start + length] != "\n"
                    ):
                        length += 1
                    if length >= min_len:
                        raw_matches.append((length, start, other))

            raw_matches.sort(reverse=True)
            kept: list[str] = []
            for length, start, other in raw_matches:
                text = a[start : start + length]
                # 去掉大多为专名或固定短语的片段，优先展示有叙述温度的重复。
                if text in kept or any(text in old for old in kept) or any(old in text for old in kept[:20]):
                    continue
                kept.append(text)
                pa = paragraph_at(offset_a, start)
                pb = paragraph_at(offset_b, other)
                results.append(
                    (
                        length,
                        text,
                        f"{left.label}:{pa.line}",
                        f"{right.label}:{pb.line}",
                    )
                )
                if len(kept) >= max(3, top // 3):
                    break
    results.sort(reverse=True)
    return results[:top]


def flatten_paragraphs(doc: Document) -> tuple[str, list[tuple[int, Paragraph]]]:
    chunks: list[str] = []
    offsets: list[tuple[int, Paragraph]] = []
    cursor = 0
    for para in doc.paragraphs:
        text = para.normalized
        offsets.append((cursor, para))
        chunks.append(text)
        cursor += len(text) + 1
    return "\n".join(chunks), offsets


def paragraph_at(offsets: list[tuple[int, Paragraph]], position: int) -> Paragraph:
    current = offsets[0][1]
    for offset, para in offsets:
        if offset > position:
            break
        current = para
    return current


def print_echoes(docs: list[Document], min_len: int, top: int) -> None:
    print("\n## 跨章同文／近文片段")
    if len(docs) < 2:
        print("至少给定两章才能比较。")
        return
    echoes = longest_shared_runs(docs, min_len=min_len, top=top)
    if not echoes:
        print(f"未发现长度 ≥ {min_len} 的相同叙述片段（标点已忽略）。")
        return
    for length, text, left, right in echoes:
        print(f"[{length} 字] {left} ↔ {right}\n  {text}")
    print("提示：跨章同文是线索。呼应、台词复现可以有意保留；同一动作的成功与失败若逐句同构，宜改角度。")


def print_summary(docs: list[Document]) -> None:
    print("\n## 统计")
    for doc in docs:
        paras = doc.paragraphs
        dialogue = sum(1 for p in paras if p.text.startswith("“"))
        chars = sum(len(normalize(p.text)) for p in paras)
        print(f"- {doc.label}: 正文 {chars} 字，{len(paras)} 段（对白起段 {dialogue}）。")


def main() -> int:
    project_root = Path(__file__).resolve().parent.parent
    parser = argparse.ArgumentParser(description="《羽月》正文深层文风审校（只报告，不自动改稿）")
    parser.add_argument("paths", nargs="*", type=Path, help="要直接审的章节；省略则审全书")
    parser.add_argument("--top", type=int, default=16, help="每类最多列出的命中条数（默认 16）")
    parser.add_argument("--min-echo", type=int, default=12, help="跨章同文的最短显示长度（默认 12 字）")
    parser.add_argument("--tables-only", action="store_true", help="只输出密度表和跨章同文，适合改稿前后对照")
    args = parser.parse_args()

    if args.paths:
        paths = [p if p.is_absolute() else (Path.cwd() / p) for p in args.paths]
    else:
        paths = sorted((project_root / "正文").glob("ch*.md"))
    paths = [p.resolve() for p in paths if p.is_file()]
    if not paths:
        parser.error("没有找到章节文件")

    docs = [load_document(path) for path in paths]
    # 同目录的章节用于跨章比较，就算用户这次只点了其中一章。
    chapter_dir = paths[0].parent
    all_docs = [load_document(path) for path in sorted(chapter_dir.glob("ch*.md"))]

    print("=== 《羽月》深层文风审校 ===")
    print("说明：以下全是人工复核线索；对白、必要的设定与有意呼应都不等于错误。")
    print_summary(docs)
    print_motif_table(all_docs if len(all_docs) > len(docs) else docs)
    if not args.tables_only:
        report_patterns(docs, INTERPRETATION_PATTERNS, "一、解释腔／辩护式收尾", args.top)
        report_patterns(docs, COLLOQUIAL_PATTERNS, "二、口语硬词与抽象比喻", args.top)
    print_echoes(all_docs, args.min_echo, max(args.top, 12))
    return 0


if __name__ == "__main__":
    sys.exit(main())
