# Yonathan Woldemedhin: portfolio

Source for [yonathanwold.com](https://yonathanwold.com). One page, native scrolling. React 19, TypeScript, Vite and plain CSS, with no runtime dependencies beyond React.

## Run it

```bash
npm install
npm run dev        # http://127.0.0.1:5173
npm run build      # type check and production build into dist/
npm run preview    # serve dist/
npm run typecheck
```

Pushing to `main` deploys to GitHub Pages through `.github/workflows/deploy.yml`. `public/404.html` sends old `/projects/...` links to the project list.

## The page

All copy, figures and links live in `src/data/portfolio.ts`.

1. **Hero.** The name types itself in over two files that drift behind the page: one from Seuranta, and the sorts from `src/sorts`. Then the sort line and the scroll arrow appear, with the top of About already in view. Visitors can shuffle the name and sort it with a real algorithm, and the line of code that just ran lights up. Bogosort gives up after 12 shuffles and quicksort finishes the job. The links work from the first frame, and scrolling ends any animation.
2. **About.** One headline on the left, two short paragraphs and links on the right. A text cursor highlights the headline once.
3. **Education.** The section opens as a short paragraph beside an empty table. When it comes into view, a text cursor selects each fact, cuts it out and drops it into its row, then deletes the words that are left. It plays once, in under three seconds, and leaving the section finishes it. On phones the values are pasted straight into the table. Screen readers always get the finished table.
4. **Experience.** One full-width band per role, with the job title as its heading. Metrics count up once and end on the exact figure.
5. **Work.** The list opens in the middle with a few words beside each name, docks at the left, then steps through seven projects as you scroll. The active name grows and shows a few words about the project. Each demo rises over the last one, and pointing at a name previews its demo. On phones the demo pins under the top bar and the list scrolls beneath it. Every name links to its GitHub repo, and some projects have a second link. A video is requested only when its project is on screen.
6. **Contact.** A letter with blanks. Visitors fill in their name, company and topic, and it opens in their email app. Nothing is sent or stored by the site.

### Easter eggs

There are 15. The comments in the hero code mention all of them, and clicking a comment that names a word does the same as typing the word anywhere outside a text field. `src/eggs/words.ts` lists them, and each one that draws something is a separate file that loads when it is first used. Esc or Stop ends one. The footer counts how many a visitor has found, in local storage.

| Type | What happens |
| --- | --- |
| `scan` | Hides the code and lists only its comments |
| `sort` | Shuffles the name and sorts it |
| `light` | Inverts the site, and again to restore it |
| `undo` | Turns Education back into a paragraph and edits it again |
| `hire` | Goes to the letter in Contact |
| A company, such as `palantir` | Fills that company into the letter |
| `life` | Plays Conway's Game of Life with the name, then runs it backward |
| `snake`, or the Konami code | Snake, where the food is the letters of the name |
| `seuranta` | Four corners locate the cursor from signal strength |
| `signalwake` | A radar beam lights the code it passes |
| `mindweave` | A graph of every job and project, joined by shared tools |
| `tacitus` | Marks every number on the page |
| `sinai` | Grows 17 plants from L-systems |
| `bricksmith` | Drops the name in pieces and puts it back together |
| `81000`, or clicking any metric | Draws the number at its true scale, one dot each |

## Conventions

- One idea from computer science per section, and it plays once. Headings and body text never animate.
- Everything is black, white or paper. The only color on the page is inside the demos.
- Bands are `band--black`, `band--paper` or `band--linen`. Each sets its own color variables in `src/styles/portfolio.css`.
- `.link` is a text link. A solid block rises behind it on hover. `.fill` is the same effect for buttons and rows. Keyboard focus and touch presses use it too.
- About has its own two columns. Education, Experience, Work and Contact share the two columns in `--split`.
- Host Grotesk is used for everything except the hero code, which is IBM Plex Mono. Both are served from `public/fonts` under the SIL Open Font License.
- With `prefers-reduced-motion`, everything is in its final state on load and videos stay on their still image.

## Project demos

Every recording and still in `public/visuals` has a visible provenance caption next to it, supplied by `clip` in `portfolio.ts`.

| Project | Recording provenance |
| --- | --- |
| Coldstart | The actual [app](https://yonathanwold.github.io/coldstart/) playing a recorded spoofing test. See its README for detection limits and AI attribution. |
| Seuranta | The [project app](https://github.com/yonathanwold/Seuranta) in Simulation mode, with simulated devices and planned anchors. |
| SignalWake | **Concept demo** from the separate [`showcases/`](showcases/) app. Alerts, operator actions, rail exposure, and scores are illustrative, alongside radar imagery. |
| MindWeave | **Concept demo** from the separate showcase app, with illustrative graph data. The project source is private. |
| Sinai | **Concept demo** from the separate showcase app, with illustrative sensor readings and advice. Hardware integration lives in the project repo. |
| Tacitus | **Concept demo** from the separate showcase app, with illustrative claims and citations. The project repo contains the Express backend and source-verification workflow. |
| BrickSmith | **Concept demo** from the separate showcase app. The project repo implements eight curated preset builds. |

The showcase apps build separately from this site. They illustrate planned interfaces and sample workflows. The showcase runner keeps a concept-demo notice visible even when its selector is hidden. MindWeave's still and silent WebM were recaptured from the updated showcase on 2026-12-31 with the unsupported test-count labels removed.

## Project evidence and attribution

MindWeave and SignalWake were developed with AI assistance. Yonathan designed the projects, tested them, and reviewed code commits. AI helped write and explain the code.

- MindWeave's source is private. Its project summary uses conservative feature wording, and the prior unsupported property-test total has been removed.
- [SignalWake replay evidence](https://github.com/yonathanwold/SignalWake/blob/main/docs/replay-evidence.md) describes shipped temporal behavior and the scope of an isolated synthetic SQLite query experiment.

Run the showcase apps with:

```bash
npm run showcases          # http://127.0.0.1:5174
npm run build:showcases
```
