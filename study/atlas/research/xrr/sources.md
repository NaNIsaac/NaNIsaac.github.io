# Where each statement of the chapter is public

The chapter says nothing that is not already on the site or in a public repository. Where a number is flagged there
as waiting for a physics check, the chapter says so.

| Part | Statement | Public source |
|---|---|---|
| 1, 2 | Kiessig fringes about 2π/d apart, roughness in the fall, density in the critical edge | home page, reflectivity section; `lab/`, X-ray reflectivity |
| 2, Fig. 1 | two waves reflected once, accurate to about 1 % | computed on the page, `tests/chapters.test.cjs` |
| 3, Fig. 2 | simulated scan of the README's example film (240 Å, 6 Å, 45), counting as in the lab bench | ReflectoLearn README; `lab/`, How it works |
| 3, Fig. 2 | many shallow dips along thickness and one narrow well | computed on the page, `tests/chapters.test.cjs` |
| 3 | same numbers as ReflectoLearn's reference engine | `lab/`, How it works; `tests/xrr.test.cjs` |
| 4 | a network guesses, a fit through the same model refines; training curves simulated and spoiled on the spot | README; `docs/training.md`; `docs/refine.md` |
| 4, Fig. 3 | XRefine run, 266 epochs, simulated curve, footprint | home page, caption of the movie |
| 5 | three simulated films identifiable within the bounds; 48 wrong fits, 43 of the search, 5 of the objective or model | `docs/FINDINGS.md`, F1; the note of 2026-10-24 |
| 5 | likelihood preset 46 of 48, then 42 of 48 against a registered 43, opt-in | `docs/FINDINGS.md`, F2; the note |
| 5 | 19 single-film conditions with one mode, 12 with a loose thickness, 11 of them 2.2 to 3.8 %; thin search | the note, The condition scan; F3 |
| 6 | no measured curve validated | README, Validation |
| 6 | 13 of 18 bilayer conditions never reached | F3; the note |
| 6 | oxide on either side, median difference 60 %, effect on earlier fits unchecked | the note The same oxide, two conventions |
| 6 | whether Fisher information predicts failed fits is unresolved | home page; F7 |
