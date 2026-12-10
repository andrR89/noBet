"""Gera o ZIP com manifest.json na raiz, pronto para subir ao painel da loja."""
import json
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
extension = root / "extensao"
version = json.loads((extension / "manifest.json").read_text())["version"]
out = root / "dist"
out.mkdir(exist_ok=True)
target = out / f"block-bets-{version}.zip"
with ZipFile(target, "w", compression=ZIP_DEFLATED, compresslevel=7) as archive:
    for path in sorted(extension.rglob("*")):
        relative = path.relative_to(extension)
        if path.is_file() and not any(part.startswith(".") or part == "_metadata" for part in relative.parts):
            archive.write(path, relative.as_posix())
print(target)
