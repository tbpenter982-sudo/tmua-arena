# Math Arena — TMUA & STEP revision

A lightweight static revision site hosted on GitHub Pages. Open the [live site](https://tbpenter982-sudo.github.io/tmua-arena/). No account is needed for solo revision; results are saved on the current browser. Online duels and community are optional and use the existing Supabase backend.

## Tidal

[Play Tidal](https://tbpenter982-sudo.github.io/tmua-arena/tidal.html) from Home, Play or Community. Choose TMUA or an ESAT track. Daily rounds give 90 seconds per question. Each correct answer earns 1,000 m, or 500 m if you use sonar to remove two choices. Practice is untimed. Daily progress is saved per track in this browser, separately from Arena statistics and ratings.

Run `node tests/tidal.cjs` to check generated sets, scoring, timeouts and resume behaviour.

## TMUA
- Learn the syllabus using the 150-skill study pathway, worked examples, distinct evidence, delayed retrieval, and mixed practice.
- Search and filter the original question bank and optional licensed community imports, save questions, and attempt individual problems without a timer. Community items remain provisional and are not rated.
- Practise by paper, topic, level, or review queue; compare worked solutions, keep notes and retry due mistakes.
- Sit separate original 20-question, 75-minute practice papers. Papers are sampled from the practice bank, prefer unseen problems, and use editorial difficulty labels. They are not official forms, held-out assessments, or equivalents of a scaled TMUA score.
- Bot rating is a simulation, not a measure of admission probability.

## STEP
- Foundation, STEP 2 and STEP 3 original written problems. Work on paper or type working in the browser, reveal incremental hints only in practice, and compare against worked solutions and self-marking rubrics.
- Original 180-minute STEP 2/3 mock sessions with eight Pure, two Mechanics and two Statistics/Probability questions. The six highest self-marked scores count towards 120. Solutions and marking are available after the timed session is submitted.
- The original mock bank is finite and also used for practice; repeated tests are not independent assessments. Marks are learner self-assessments, not official marking or grade predictions.
- Progress, drafts, mock results and attempts can be discarded. STEP history is stored separately in the current browser.

## Sources and scope
- [UAT-UK: TMUA format and specification](https://esat-tmua.ac.uk/about-the-tests/tmua-test/)
- [UAT-UK: official preparation papers and test player](https://esat-tmua.ac.uk/prepare/)
- [OCR: STEP Mathematics specification and official resources](https://www.ocr.org.uk/students/step-mathematics/)
- [Cambridge STEP Support Programme](https://step.maths.org/)
- OpenTMUA community original items are attributed in the application under CC BY-SA 4.0.
- Practice schedules and skill indicators use heuristic rules informed by retrieval practice and interleaving research; they are not calibrated admissions-test predictions. See linked research in the Learn interface.

## Run and test
Serve the repository rather than opening index.html as a local file:
```sh
python3 -m http.server 8000
```
Open http://localhost:8000.

Core offline logic:
```sh
node tests/core.cjs
```
Browser smoke test (requires Playwright and its browser):
```sh
npm install --no-save playwright
npx playwright install chromium
node tests/smoke.cjs
```
The smoke test blocks external networking; it does not validate third-party math CDN availability, OAuth redirects, email or multiplayer infrastructure. For the existing optional online system, see [ONLINE_SETUP.md](ONLINE_SETUP.md). Never commit a secret key or OAuth client secret.
