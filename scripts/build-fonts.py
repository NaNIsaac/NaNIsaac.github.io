"""Cut the faces of the atlas pages to what the site needs.

    uv run --no-project --with fonttools --with brotli python scripts/build-fonts.py <folder of the original fonts>

Latin faces keep Latin, Greek, punctuation and signs whole, so new English text needs nothing. Korean faces
keep only the syllables in use: run this again after adding Korean text. tests/design.test.cjs says when that
was forgotten, from atlas/fonts/coverage.json. Originals, sources and licences: atlas/fonts/README.md. The
subsets carry the names "Atlas ..." because several of the originals reserve theirs.
"""

import json
import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

ROOT = Path(__file__).resolve().parent.parent
FONTS = ROOT / "atlas" / "fonts"
FACES = {  # output: (original, family, axes, Hangul)
    "display": ("EBGaramond.ttf", "Atlas Display", {"wght": 400}, False),
    "display-italic": ("EBGaramond-Italic.ttf", "Atlas Display", {"wght": 400}, False),
    "display-ko": ("MaruBuri-SemiBold.ttf", "Atlas Display KO", {}, True),
    "text": ("SourceSerif4.ttf", "Atlas Text", {"opsz": 14, "wght": 400}, False),
    "text-ko": ("NotoSerifKR.ttf", "Atlas Text KO", {"wght": 400}, True),
    "meta": ("IBMPlexMono-Regular.ttf", "Atlas Meta", {}, False),
    "meta-ko": ("IBMPlexSansKR-Regular.ttf", "Atlas Meta KO", {}, True),
}
LATIN = [(0x20, 0x7E), (0xA0, 0x17F), (0x370, 0x3FF), (0x2010, 0x2027), (0x2030, 0x203A), (0x2070, 0x209C), (0x20AC, 0x20AC),
         (0x2122, 0x2122), (0x2190, 0x2199), (0x2200, 0x22FF)]


def hangul(c: int) -> bool:
    return 0x1100 <= c <= 0x11FF or 0x3000 <= c <= 0x318F or 0xAC00 <= c <= 0xD7A3


def texts() -> list[Path]:
    """The atlas layout, its scripts, and every page that uses it with the scripts beside that page."""
    pages = [p for p in ROOT.rglob("*.html") if re.match(r"---\n(?:.*\n)*?layout: atlas\n", p.read_text("utf-8"))]
    return [ROOT / "_layouts/atlas.html", *pages, *(ROOT / "atlas").glob("*.js"), *(s for p in pages if p.parent != ROOT for s in p.parent.glob("*.js"))]


def main(originals: Path) -> None:
    korean = {c for f in texts() for c in map(ord, f.read_text("utf-8")) if hangul(c)}
    latin = {c for a, b in LATIN for c in range(a, b + 1)}
    coverage = {}
    for name, (source, family, axes, is_korean) in FACES.items():
        font = TTFont(originals / source)
        if axes:
            instantiateVariableFont(font, axes, inplace=True)
        options = subset.Options(flavor="woff2", layout_features=["kern", "liga", "mark", "mkmk", "ccmp", "locl"])
        options.name_IDs = [0, 1, 2, 4, 6, 13, 14]
        options.hinting = False
        cutter = subset.Subsetter(options)
        cutter.populate(unicodes=korean if is_korean else latin)
        cutter.subset(font)
        for record in font["name"].names:
            if record.nameID in (1, 4, 6):
                record.string = family.replace(" ", "") if record.nameID == 6 else family
        out = FONTS / f"{name}.woff2"
        subset.save_font(font, out, options)
        coverage[name] = "".join(map(chr, sorted(font.getBestCmap())))
        print(f"{out.name}: {out.stat().st_size / 1024:.1f} KB, {len(coverage[name])} characters")
    (FONTS / "coverage.json").write_text(json.dumps(coverage, ensure_ascii=False, indent=1) + "\n", "utf-8", newline="\n")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
