#!/usr/bin/env python3
"""Rebuild index.html (single-file app) from app.template.html + engine.js,
and sync the extension copy of the engine."""
import pathlib, shutil
root = pathlib.Path(__file__).parent
tpl = (root / "app.template.html").read_text()
engine = (root / "engine.js").read_text()
assert "/*__ENGINE__*/" in tpl
(root / "index.html").write_text(tpl.replace("/*__ENGINE__*/", engine))
shutil.copy(root / "engine.js", root / "extension" / "engine.js")
print("built index.html", (root / "index.html").stat().st_size, "bytes; extension engine synced")
