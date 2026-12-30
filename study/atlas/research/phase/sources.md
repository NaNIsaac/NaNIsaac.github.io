# Where each statement of the chapter is public

The chapter says nothing that is not already on the site or in a public repository. Where a number is flagged there
as waiting for a physics check, the chapter says so.

| Part | Statement | Public source |
|---|---|---|
| 1 | the detector keeps the intensity and loses the phase; the object cannot simply be transformed back | home page, phase section; QoraPhase README |
| 2, Fig. 1 | without the phase a blob, with the phase alone the edges | `lab/`, Fourier bench, How it works; computed on the page, `tests/chapters.test.cjs` |
| 3, Fig. 2 | HIO then ER; some starts settle, some do not | computed on the page, `tests/chapters.test.cjs` |
| 4 | recipes of ER, HIO, RAAR and shrinkwrap; complex objects in 2D and 3D; region from the autocorrelation; several starts | home page; README; `docs/guides/recipes.md` |
| 4 | shift, global phase and conjugate twin cannot be told apart | `docs/tutorial.md`, `docs/benchmarks/ladder.md` |
| 5 | relative error 7.9e-7, 64 × 64, noiseless, best of eight starts, no support given | README, caption of the first figure |
| 5, Fig. 3 | 350 nm particle, 15 facets, 61 frames, 10⁶ counts, four starts, 0.15 rad | home page, caption of the movie |
| 5 | exact region 20 of 20 starts at every stage, dilated or autocorrelation region 0 to 10 of 20 | `docs/reports/README.md`, benchmark ladder |
| 6 | most starts agree on one measured scan, no two of 60 on a second, another program no better; physics check needed | `docs/benchmarks/outcomes.md`, `docs/benchmarks/second-scan.md`, `docs/reports/README.md` |
| 6 | neither CXIDB reconstruction is reproduced | `docs/benchmarks/cxidb.md`, issue 38 |
| 6 | a small residual proves neither the object nor its uniqueness; at 3 rad wrong phases at ordinary residuals | README; `docs/bcdi-support.md`, result and point 4 |
| 6 | no partial coherence, no background in the end-to-end test; strain is a separate step | `docs/guides/validation.md`; home page |
