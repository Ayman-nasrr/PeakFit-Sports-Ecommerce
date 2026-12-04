"""Concatenate the modular CSS source files into one render-blocking stylesheet."""
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CSS = ROOT / "css"
FILES = ["tokens.css", "base.css", "layout.css", "components.css", "pages.css", "responsive.css", "section6.css"]
font_import = "@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');"
parts = []
for name in FILES:
    source = (CSS / name).read_text(encoding="utf-8")
    source = source.replace(font_import, "")
    if name == "tokens.css":
        source = source.replace(
            "--pf-font: 'Inter', Arial, sans-serif;",
            "--pf-font: Inter, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;",
        )
    parts.append(f"/* ---- {name} ---- */\n{source.strip()}")
bundle = "/* Generated bundle. Edit the modular source files, then run scripts/build_css_bundle.py. */\n" + "\n\n".join(parts) + "\n"
(CSS / "main.css").write_text(bundle, encoding="utf-8")
print(f"Built css/main.css from {len(FILES)} source files ({len(bundle.encode('utf-8'))} bytes).")
