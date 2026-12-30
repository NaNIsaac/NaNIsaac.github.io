# Faces of the atlas pages

All seven are under the SIL Open Font License 1.1 (`OFL.txt`, with every copyright notice). Each file is a
subset made by `scripts/build-fonts.py`: the Latin faces keep Latin, Greek, punctuation and signs, the Korean
faces only the syllables the pages use. Modified versions may not carry a reserved name, so the subsets are
named "Atlas ...".

| File | Original | Role | Source |
|---|---|---|---|
| `display.woff2`, `display-italic.woff2` | EB Garamond 400 | large headings | https://github.com/google/fonts/tree/main/ofl/ebgaramond |
| `display-ko.woff2` | MaruBuri SemiBold | large headings, Korean | https://hangeul.naver.com/font |
| `text.woff2` | Source Serif 4, weight 400, optical size 14 | text | https://github.com/google/fonts/tree/main/ofl/sourceserif4 |
| `text-ko.woff2` | Noto Serif KR 400 (the same design as Source Han Serif, 본명조) | text, Korean | https://github.com/google/fonts/tree/main/ofl/notoserifkr |
| `meta.woff2` | IBM Plex Mono 400 | menu, labels, figures | https://github.com/google/fonts/tree/main/ofl/ibmplexmono |
| `meta-ko.woff2` | IBM Plex Sans KR 400 | menu, labels, Korean | https://github.com/google/fonts/tree/main/ofl/ibmplexsanskr |

`coverage.json` lists what each face holds. `tests/design.test.cjs` compares it with the pages, so a page with a
syllable the fonts lack fails the test until the script is run again.
