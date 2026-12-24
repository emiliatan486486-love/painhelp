# -*- coding: utf-8 -*-
"""生成可部署至 Cloudflare Pages / GitHub Pages 等纯静态平台的 dist/ 目录。

特性：
- 仅复制前端必需文件（index.html、static/*），自动排除 server.py / start.bat / 本地隐私 JSON。
- 将 data/articles、data/experience、data/books 打包为纯 ASCII 文件名的 data/content.json，
  避免中文文件名在部分 CDN / Pretty URLs 规则下的 308 重定向或编码问题，同时让全文搜索秒开。
- 仅依赖 Python 标准库，既可在本机运行，也可直接在 Cloudflare Pages 构建命令中执行：
    python3 website/tools/build_static.py
  输出目录填：dist
"""
import hashlib
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]  # .../pain-v2/website
PROJECT_DIR = ROOT.parent                   # .../pain-v2
DIST_DIR = PROJECT_DIR / "dist"

SUBDIRS = ("articles", "experience", "books")
ALLOWED_EXTS = {".html", ".txt", ".md"}

ROBOTS_TXT = """User-agent: *
Allow: /
Sitemap: https://painhelp.cc.cd/sitemap.xml
"""

SITEMAP_XML = """<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://painhelp.cc.cd/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>
"""

MANIFEST_JSON = {
    "name": "慢性疼痛自助站 · 知识、实验与陪伴",
    "short_name": "疼痛自助站",
    "description": "专为慢性疼痛与慢性头痛患者设计的低刺激循证疗愈空间",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#faf6f0",
    "theme_color": "#b2542d",
    "lang": "zh-CN",
}

CF_HEADERS = """/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin

/
  Cache-Control: public, max-age=0, must-revalidate

/index.html
  Cache-Control: public, max-age=0, must-revalidate

/static/*
  Cache-Control: public, max-age=31536000, immutable

/data/content.json
  Cache-Control: public, max-age=300
"""


def _short_hash(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()[:8]


def main() -> None:
    if DIST_DIR.exists():
        shutil.rmtree(DIST_DIR)
    (DIST_DIR / "static").mkdir(parents=True, exist_ok=True)
    (DIST_DIR / "data").mkdir(parents=True, exist_ok=True)

    # 1. 复制静态资源并计算短哈希，确保每次更新手机/电脑浏览器立刻拉取最新 CSS/JS
    hashes: dict[str, str] = {}
    for item in sorted((ROOT / "static").iterdir()):
        if item.is_file():
            shutil.copy2(item, DIST_DIR / "static" / item.name)
            hashes[item.name] = _short_hash(item)

    index_html = (ROOT / "index.html").read_text(encoding="utf-8")
    index_html = re.sub(
        r'((?:href|src)="static/)([^"?]+)(")',
        lambda m: f"{m.group(1)}{m.group(2)}?v={hashes[m.group(2)]}{m.group(3)}"
        if m.group(2) in hashes
        else m.group(0),
        index_html,
    )
    index_html = index_html.replace(
        "</head>",
        '<link rel="manifest" href="manifest.webmanifest">\n</head>',
        1,
    )
    (DIST_DIR / "index.html").write_text(index_html, encoding="utf-8")

    # 2. 打包全部公开内容为纯 ASCII 路径的 data/content.json（绝不包含用户个人日记/测评 JSON）
    content_map: dict[str, str] = {}
    for sub in SUBDIRS:
        sub_dir = ROOT / "data" / sub
        if not sub_dir.is_dir():
            continue
        for p in sorted(sub_dir.iterdir()):
            if p.is_file() and p.suffix.lower() in ALLOWED_EXTS:
                content_map[f"{sub}/{p.name}"] = p.read_text(encoding="utf-8")

    bundle_path = DIST_DIR / "data" / "content.json"
    bundle_path.write_text(
        json.dumps(content_map, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    # 3. 写入 Cloudflare / SEO / PWA 辅助文件
    (DIST_DIR / "robots.txt").write_text(ROBOTS_TXT, encoding="utf-8")
    (DIST_DIR / "sitemap.xml").write_text(SITEMAP_XML, encoding="utf-8")
    (DIST_DIR / "manifest.webmanifest").write_text(
        json.dumps(MANIFEST_JSON, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    (DIST_DIR / "_headers").write_text(CF_HEADERS, encoding="utf-8")

    total_kb = sum(p.stat().st_size for p in DIST_DIR.rglob("*") if p.is_file()) // 1024
    print(f"OK -> {DIST_DIR}")
    print(f"Bundled content entries: {len(content_map)} ({bundle_path.stat().st_size // 1024} KB)")
    print(f"Total dist size: {total_kb} KB")


if __name__ == "__main__":
    main()
