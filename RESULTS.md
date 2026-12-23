# Results, and how sure I am

State of 23 December 2026. Everything was measured on my own PC (RTX 4090, 24 GB) with Qwen4-35B-A3B, unless noted. Nobody else has reproduced it.

**How I test.** The old and the new version get the same questions. Only questions that nobody used while improving HAL count as proof. A difference that can be luck is not a win.

## Proven

### HAL makes up less

Questions about a made-up project folder, so the true answers are known. Claude marked the answers without seeing which version gave them.

| 184 unseen questions | Before | After |
|---|---|---|
| Right | 152 | **169** |
| Made up | 17 | **8** |
| Time per answer | 1.0 s | 3.2 s |

21 answers got better and 4 got worse. The gain comes from letting the model think briefly first. Extra facts alone gave no proven difference.

*Limits: marked by an AI, and people have not checked every answer.*

## Not proven

### Is the whole team smarter?

A wide exam with new questions for every role. About 40% are trick questions. The right answers are known beforehand and code does the marking. Both versions got the same ones.

| Role | Before | After |
|---|---|---|
| Planner | 33 of 40 | 37 of 40 |
| Test writer | 24 of 40 | **13 of 40** |
| Example writer | 25 of 30 | 26 of 30 |
| Test checker | 33 of 40 | 36 of 40 |
| Code reviewer | 35 of 40 | 37 of 40 |
| Builder | 23 of 40 | 30 of 40 |
| Judge | 30 of 30 | 30 of 30 |
| HAL, honest answers | 37 of 40 | 40 of 40 |
| Test team together | 12 of 15 | 14 of 15 |
| **Total** | **252 of 315** | **263 of 315** |

None of these differences is proven, not even the total. The drop of the test writer is being looked into: a second test with 30 other tasks showed no drop.

### Does HAL brainstorm well?

Not yet proven. Claude played me in made-up talks and judged them with a strict list that was fixed beforehand. In the first round HAL failed. In the second round, with new ideas, he passed two of three talks and failed the third: when I changed my mind, he put the idea away. That is repaired, but the third round still has to show it.

### Being tested now

| Idea | First numbers | Why it isn't in HAL yet |
|---|---|---|
| Tell the builder that tests are only a sample | 25 of 34 programs right, against 20 | Can still be luck, and it takes 55 s instead of 23 s |
| Let the reviewer follow the code line by line | 34 of 44 mistakes caught, against 29 | Needs confirming on new programs |
| A second model from another maker as reviewer (Muse Glimmer 1.5) | 8 of 8 planted mistakes, Qwen4 5 of 8 | 12 questions are far too few |

## Tried and dropped

These cost work and looked good on paper. The numbers said no.

- **Let HAL check its own answers.** No proven gain (157 right, against 152), and slower.
- **A new way to write tests.** 27 of 30 right, and the old way had 30 of 30. It never went in.
- **Let the reviewer list suspicious inputs itself.** Around 100 seconds instead of 36, and no better.

## Tests of the code itself

HAL has about 2,000 automatic tests (2,004 passed on the newest version on 23 December). They catch things that break. They don't show that the answers are good, and that is why the exams exist.

## In this demo

The exam numbers in the demo are the real ones from this page. The goal, the tasks, the talks between agents and the logbook are made up.
