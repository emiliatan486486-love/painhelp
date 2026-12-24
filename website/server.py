# -*- coding: utf-8 -*-
"""
慢性疼痛自助站 v2.0 — 本地后端（运行于 conda 环境 pain 或任意装有 fastapi+uvicorn 的 Python）
默认端口 8020，避免与原版（8010）冲突，可双开对照体验。
启动：python server.py
"""
import argparse
import json
import re
import threading
import webbrowser
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

BASE = Path(__file__).resolve().parent
DATA = BASE / "data"
STATIC = BASE / "static"

DATA.mkdir(exist_ok=True)
STATIC.mkdir(exist_ok=True)

SAFE_NAME = re.compile(
    r"^(?:[\w\-\u4e00-\u9fff\uFF00-\uFFEF，。、！？（）《》]+/)*"
    r"[\w\-\u4e00-\u9fff\uFF00-\uFFEF，。、！？（）《》]+\.(txt|html|md)$"
)
MAX_PAYLOAD = 3 * 1024 * 1024  # 3 MB

_lock = threading.Lock()
app = FastAPI(title="慢性疼痛自助站 v2.0 API", docs_url="/api/docs")


def _resolve_data_file(name: str) -> Path:
    if not SAFE_NAME.match(name):
        raise HTTPException(status_code=400, detail="非法文件名")
    path = (DATA / name).resolve()
    try:
        path.relative_to(DATA.resolve())
    except ValueError:
        raise HTTPException(status_code=400, detail="非法路径")
    return path


class Payload(BaseModel):
    content: str


def _save_json(filename: str, content: str) -> dict:
    if len(content) > MAX_PAYLOAD:
        raise HTTPException(status_code=413, detail="数据过大")
    try:
        parsed = json.loads(content) if content.strip() else None
    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="JSON 格式错误")
    with _lock:
        (DATA / filename).write_text(
            json.dumps(parsed, ensure_ascii=False, indent=2), encoding="utf-8"
        )
    return {"ok": True}


def _load_json(filename: str) -> dict:
    path = DATA / filename
    if not path.is_file():
        return {"ok": True, "content": ""}
    return {"ok": True, "content": path.read_text(encoding="utf-8")}


@app.get("/api/health")
def health() -> dict:
    return {"ok": True, "version": "2.0", "runtime": "python"}


@app.get("/api/file")
def read_file(name: str) -> dict:
    path = _resolve_data_file(name)
    if not path.is_file():
        raise HTTPException(status_code=404, detail="文件不存在")
    return {"ok": True, "content": path.read_text(encoding="utf-8")}


@app.get("/api/diary")
def diary_get() -> dict:
    return _load_json("diary.json")


@app.post("/api/diary")
def diary_post(payload: Payload) -> dict:
    return _save_json("diary.json", payload.content)


@app.get("/api/thoughts")
def thoughts_get() -> dict:
    return _load_json("thought-records.json")


@app.post("/api/thoughts")
def thoughts_post(payload: Payload) -> dict:
    return _save_json("thought-records.json", payload.content)


@app.get("/api/assessments")
def assessments_get() -> dict:
    return _load_json("assessments.json")


@app.post("/api/assessments")
def assessments_post(payload: Payload) -> dict:
    return _save_json("assessments.json", payload.content)


@app.get("/api/progress")
def progress_get() -> dict:
    return _load_json("progress.json")


@app.post("/api/progress")
def progress_post(payload: Payload) -> dict:
    return _save_json("progress.json", payload.content)


@app.middleware("http")
async def _no_cache(request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    return response


@app.get("/")
def index() -> FileResponse:
    return FileResponse(BASE / "index.html")


app.mount("/static", StaticFiles(directory=STATIC), name="static")


def main() -> None:
    parser = argparse.ArgumentParser(description="慢性疼痛自助站 v2.0 本地服务器")
    parser.add_argument("--host", default="127.0.0.1")
    parser.add_argument("--port", type=int, default=8020)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()

    import uvicorn

    url = f"http://{'127.0.0.1' if args.host == '0.0.0.0' else args.host}:{args.port}"
    if not args.no_browser:
        threading.Timer(1.2, lambda: webbrowser.open(url)).start()
    print(f"\n  慢性疼痛自助站 v2.0 已启动: {url}\n")
    uvicorn.run(app, host=args.host, port=args.port, log_level="warning")


if __name__ == "__main__":
    main()
