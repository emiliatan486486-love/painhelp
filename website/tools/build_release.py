# -*- coding: utf-8 -*-
"""将 pain-v2 打包为可离线双击打开的单文件 HTML（自动基于相对路径解析，无硬编码路径）。"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]          # .../pain-v2/website
PROJECT_DIR = ROOT.parent                           # .../pain-v2
RELEASE_DIR = PROJECT_DIR / "release"
ARCHIVE_DIR = RELEASE_DIR / "archive"
LATEST = RELEASE_DIR / "慢性疼痛自助站-v2.html"

SUBDIRS = ("articles", "experience", "books")
SCRIPTS = ("my-api.js", "data.js", "lab.js", "rescue.js", "assess.js", "app.js")

RELEASES = [
    {
        "version": "2.0",
        "date": "2026-12-06",
        "notes": [
            "新增「偏头痛低光护眼」「暖纸日间」「静谧深林」三主题与阅读字号切换",
            "新增「此刻很疼」全屏低刺激发作陪伴舱（视觉呼吸引导球、R.A.I.N. 4步卡、5-4-3-2-1 感官着陆、红旗自查与热线）",
            "新增「疼痛科学交互实验室」：预测大脑警报器实时滑块模拟 + 痛-恐-避循环切断点探索",
            "升级阅读体验：四阶段学习地图 + 已读追踪 + 文章悬浮目录(TOC) + 顶部阅读进度条 + Ctrl+K 全文正文检索",
            "升级自助工作台：疼痛日记快选标签与双曲线洞察、八周 CBT×正念打卡计划、一键「就诊沟通单」打印/复制、全量 JSON 备份恢复",
            "升级标准化测评表：实时完成度条 + 多次复测分数变化趋势曲线",
        ],
    }
]


def build_changelog() -> str:
    lines = [
        "# 慢性疼痛自助站 v2.0 · 单文件分享版 版本历史",
        "",
        "- 发给病友可直接分享根目录的 `慢性疼痛自助站-v2.html`（零依赖、离线双击即用）。",
        "",
    ]
    for r in RELEASES:
        lines.append(f"## v{r['version']} — {r['date']}")
        lines.append("")
        for n in r["notes"]:
            lines.append(f"- {n}")
        lines.append(f"- 留档文件：`archive\\v{r['version']}-{r['date']}.html`")
        lines.append("")
    return "\n".join(lines)


def main() -> None:
    cur = RELEASES[0]
    ver, date = cur["version"], cur["date"]
    print(f"building pain-v2 release v{ver} ({date})")

    index = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "static" / "style.css").read_text(encoding="utf-8")

    store = {}
    for sub in SUBDIRS:
        for p in sorted((ROOT / "data" / sub).iterdir()):
            if p.is_file():
                store[f"{sub}/{p.name}"] = p.read_text(encoding="utf-8")
    print(f"embedded content files: {len(store)}")

    store_json = json.dumps(store, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/")

    def swap(html: str, old: str, new: str) -> str:
        if old not in html:
            raise SystemExit(f"ERROR: 未找到待替换片段: {old}")
        return html.replace(old, new, 1)

    index = swap(index, '<link rel="stylesheet" href="static/style.css">', f"<style>\n{css}\n</style>")

    for sname in SCRIPTS:
        js = (ROOT / "static" / sname).read_text(encoding="utf-8").replace("</script>", "<\\/script>")
        tag = f'<script src="static/{sname}"></script>'
        if sname == "my-api.js":
            inject = (
                f'<script>\nwindow.__RELEASE__ = {{version: "{ver}", date: "{date}"}};\n'
                f'window.__FILE_STORE__ = {store_json};\n</script>\n<script>\n{js}\n</script>'
            )
            index = swap(index, tag, inject)
        else:
            index = swap(index, tag, f"<script>\n{js}\n</script>")

    index = swap(
        index,
        "© 2026 慢性疼痛自助站 v2.0 ｜",
        f"© 2026 慢性疼痛自助站 v{ver}（{date} 离线单文件版）｜",
    )

    leftovers = re.findall(r'(?:src|href)="(?!#|data:)([^"]+)"', index)
    if leftovers:
        raise SystemExit(f"ERROR: 仍存在外部资源引用: {leftovers}")

    ARCHIVE_DIR.mkdir(parents=True, exist_ok=True)
    archive_file = ARCHIVE_DIR / f"v{ver}-{date}.html"
    LATEST.write_text(index, encoding="utf-8")
    archive_file.write_text(index, encoding="utf-8")
    (RELEASE_DIR / "版本历史.md").write_text(build_changelog(), encoding="utf-8")

    print(f"OK -> {LATEST} ({LATEST.stat().st_size // 1024} KB)")
    print(f"OK -> {archive_file}")


if __name__ == "__main__":
    main()
