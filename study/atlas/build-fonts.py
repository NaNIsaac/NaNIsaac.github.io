"""Cut the study page's faces to the characters it uses.

    uv run --no-project --with fonttools --with brotli python study/atlas/build-fonts.py <folder of the original fonts>

Run it again after changing any text. Originals, sources and licences: fonts/README.md. The subsets carry
the names "Atlas ..." because several of the originals reserve theirs.
"""

import html
import re
import sys
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

HERE = Path(__file__).parent
FACES = {  # output: (original, family, axes, Hangul)
    "display": ("EBGaramond.ttf", "Atlas Display", {"wght": 400}, False),
    "display-italic": ("EBGaramond-Italic.ttf", "Atlas Display", {"wght": 400}, False),
    "display-ko": ("MaruBuri-SemiBold.ttf", "Atlas Display KO", {}, True),
    "text": ("SourceSerif4.ttf", "Atlas Text", {"opsz": 14, "wght": 400}, False),
    "text-ko": ("NotoSerifKR.ttf", "Atlas Text KO", {"wght": 400}, True),
    "meta": ("IBMPlexMono-Regular.ttf", "Atlas Meta", {}, False),
    "meta-ko": ("IBMPlexSansKR-Regular.ttf", "Atlas Meta KO", {}, True),
    "pixel": ("Silkscreen-Regular.ttf", "Atlas Pixel", {}, False),
    "pixel-ko": ("Galmuri11.ttf", "Atlas Pixel KO", {}, True),
}


def main(originals: Path) -> None:
    pages = "".join(f.read_text("utf-8") for f in sorted(HERE.rglob("*.html")))
    text = html.unescape(re.sub(r"<svg.*?</svg>", "", pages, flags=re.S))
    text += "".join(f.read_text("utf-8") for f in sorted(HERE.rglob("*.js")))
    used = {ord(c) for c in text}
    hangul = {c for c in used if 0x1100 <= c <= 0x11FF or 0x3000 <= c <= 0x318F or 0xAC00 <= c <= 0xD7A3}
    latin = {c for c in used - hangul if c >= 0x20} | set(range(0x20, 0x7F))
    for name, (source, family, axes, korean) in FACES.items():
        font = TTFont(originals / source)
        if axes:
            instantiateVariableFont(font, axes, inplace=True)
        options = subset.Options(flavor="woff2", layout_features=["kern", "liga", "mark", "mkmk", "ccmp", "locl"])
        options.name_IDs = [0, 1, 2, 4, 6, 13, 14]
        options.hinting = False
        cutter = subset.Subsetter(options)
        cutter.populate(unicodes=hangul if korean else latin)
        cutter.subset(font)
        for record in font["name"].names:
            if record.nameID in (1, 4, 6):
                record.string = family.replace(" ", "") if record.nameID == 6 else family
        out = HERE / "fonts" / f"{name}.woff2"
        subset.save_font(font, out, options)
        missing = sorted((hangul if korean else latin) - set(font.getBestCmap()))
        print(f"{out.name}: {out.stat().st_size / 1024:.1f} KB, not in this face: {''.join(map(chr, missing)) or 'none'}")


if __name__ == "__main__":
    main(Path(sys.argv[1]))
