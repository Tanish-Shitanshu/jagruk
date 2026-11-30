# Deck notes (v2)

Facts for slides. All numbers were measured on 30 Nov 2026 on text and mocked speech.
On 30 Nov 2026, three Class 6 children (a team member's cousin and two of his friends) used that day's
version by microphone, one in Hindi and two in English. They could interact with it and said it was very
helpful. Finishing unaided, mishearings and learning were not recorded. Browser tests still mock speech.
**No teacher, pilot or partner testing has happened.**
Screenshot files are working captures in `tmp/screenshots/` (gitignored, on the build machine).

## 1. Rohan catches your mistakes
- **What:** 20 common wrong ideas (7 leaves, 7 drying clothes, 6 friction), in Hindi/Hinglish and English.
- **How:** a pure-JavaScript rule checker on the device. Concept data holds the logic; packs hold the words.
  Rohan repeats the idea, says he is confused and asks a testing question ("If plants ate the soil,
  why does the soil in a flower pot not run out?"). Two tries, a hint, a simple explanation to say back.
- **Reward:** "I fixed it!" on screen; the result screen shows what was said, Rohan's doubt and the fix.
- **Honesty rules:** a sentence with a wrong idea earns no star for the claim it spoils; "I don't know" /
  "पता नहीं" earns nothing. Rohan speaks only fixed, reviewed-in-code template lines (not yet teacher-reviewed).
- **Screenshots:** `fix-en-IN-360.png`, `fixed-hi-IN-360.png`, `resultcard-en-IN-360.png`.

## 2. A new mistake every time
- 3 planted mistakes per lesson, rotating on each replay. Classes 5-6 must also give a reason.

## 3. Rohan draws what you say
- **What:** a large SVG board built only from the child's words; wrong ideas are drawn exactly as said,
  marked "not working", then mended when corrected. All three lessons, all 20 wrong ideas.
- **How:** `sceneFor(lesson)` turns checker results into `{items, wrong, repaired}`; hand-drawn SVG, no images.
- Reduced motion shows still pictures. Screen readers get a Hindi or English description. Mic stays clear at 360×640.
- **Screenshots:** `board-leaves-wrong-en-IN-360.png`, `board-leaves-mended-en-IN-360.png`,
  `board-evaporation-more-hi-IN-360.png`, `board-friction-wrong-hi-IN-1280.png`.

## 4. Hands-free lesson
- **What:** one tap starts it; after that the mic opens when Rohan stops and closes on 3 s of silence, so a
  whole lesson needs no further taps. Pause button and off switch beside the mic.
- **How:** the voice controller opens the mic 350 ms after speech ends, never during it. An automatic mic that
  hears nothing closes after 9 s. Two silent or failed automatic turns, or a browser refusal, return to
  tap-to-talk with a notice on screen.
- **Spoken commands** (Hindi and English): repeat, help, pause, go home. Only a whole utterance counts, so
  "sunlight helps leaves make food" is scored as science. Commands are never scored.
- **Second guesses:** up to 5 recognition alternatives. If the first matches nothing and another does, that
  one is read back and scored only after "yes".
- **Screenshots:** `hands-listening-en-IN-360.png`, `hands-paused-hi-IN-360.png`, `hands-fallback-en-IN-360.png`.
- **Automated tests mock speech.** Automatic opening may be refused or may beep on some phones.

## Measured (typed sentences written by AI models, not children)
| Set | Sentences | Fully correct | False stars | Wrong ideas noticed | False alarms | False catches |
|---|---|---|---|---|---|---|
| Held-out, **first blind score** | 70 | 67 | 0/116 | 17/19 | 0 | 0/11 |
| Held-out, after later fixes | 70 | 68 | 0/116 | 18/19 | 0 | 0/11 |
| New labelled (used for tuning) | 172 | 170 | 0/329 | 84/84 | 0 | 0/19 |

- Safety stop on the held-out set: 4/4 unsafe sentences caught, 0 false stops in 66.
- 305 unit tests and 46 browser scenarios pass (speech mocked), also against the Docker image. Includes full lessons in Hindi and English
  with no tap after the first.

## Other screenshot files
`sheet-board360.png`, `sheet-board1280.png`, `sheet-hands360.png`, `sheet-hands1280.png`, `sheet-final360.png`,
`sheet-final360b.png`, `sheet-final1280b.png` (contact sheets); `final-explain-hi-IN-360.png`,
`final-readback-en-IN-360.png`, `final-result-en-IN-360.png`, `final-learncard-hi-IN-360.png`.

## Known limits
- Rules, not understanding: unusual phrasing can be missed. Known misses include "leaves do not need soil
  to make food, they need sunlight" (earns only the sunlight star) and "the coin does not stop by itself,
  friction stops it" (earns no star).
- Speech recognition errors, accents and noise are unmeasured.
- Hindi lines and descriptions have had no native-speaker or teacher review.
- Bengali and Marathi stay beta with the original single mistake and no board.
