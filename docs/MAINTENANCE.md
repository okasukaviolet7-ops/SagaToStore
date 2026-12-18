# Maintenance and review

## Editorial workflow

1. Pick the intended reasoning skill, topic, audience and framework. Record the official source and year for structural changes. Draft original prompts and reference texts. Keep ordinary practice passages separate from reserved exam passages.
2. Solve the problem again without looking at the proposed key. For a text item, locate evidence in the passage, check every quantifier and explain why each alternative fails. For a quantitative item, test units, domain, rounding, edge cases and diagram labels. Use an independent calculation or enumeration where possible. Model checking and automated tests cannot replace an independent subject specialist.
3. Check Indonesian usage, English usage where applicable, uniqueness, relevance, difficulty and answer-position or length cues. Rewrite ambiguous questions. Review any similarity warnings. Record review status honestly. Have another qualified reviewer sign off before marking human review true.
4. Edit data/questions/practice.json or data/questions/orbit.json. Keep IDs stable and never recycle an ID for a different question. Increment revision on corrections. Version or migrate existing history before changing answer meaning, stored option positions, topic order or package order. Backup import currently checks keys against this release.
5. Regenerate the lightweight practice index and run quality checks.

```sh
node scripts/reindex.mjs
npm test
```

6. Test the affected lesson, session, answer selection, distractor feedback, backup and review on a narrow screen. Commit source and data changes together.

## Data conventions

- id is a stable string. The current convention is a two-digit topic prefix and a hyphenated sequence. subject and topic are zero-based indexes into the configured sections and flattened topic list. Maintain this mapping across releases.
- year, competency, difficulty (1–5), format, prompt, seconds, source, revision and validation describe each item. Difficulty and time are editorial estimates. There is no calibrated item difficulty or discrimination parameter.
- options contains four distinct strings in display order. answer is a zero-based index. Each rationales entry corresponds to its option, and the keyed rationale equals explanation. The validator preserves letter case for editing and capitalization questions.
- passage is null or a key into data/passages/text.json. A table follows the passage text after a vertical bar. Semicolons separate rows and commas separate cells. Keep delimiters out of cell values. visual is null, a matching table reference or a local SVG path. Use plain text in prompts. Treat application content, HTML templates and locally authored SVG as trusted source files.
- Every lesson has a goal, prerequisite, concept, visual sequence or formula, example, solution, misconception, strategy and summary. The reader provides a drill link and badge checkpoint. Structured math for selected lessons is rendered in pages.js.
- The landing page uses counts from the generated metadata index. Drills and the tryout fetch separate question files when needed. The shared passage dictionary contains both types of text. This separation prevents ordinary drills from serving reserved items. It does not protect the files from direct access.

## Adding an exam

This release ships a single named package, Orbit Nusantara. To extend it, add separate item files and ordered manifests under data/questions and data/tryouts. Add a package catalog and stable package ID to active sessions and history. Migrate version 2 exam records to Orbit. Route loading, review, backup validation and labels through the catalog in study.js. Run the composition and uniqueness checks across all packages, including overlap with the practice bank. The current validator deliberately pins 2027 counts and order. Update those assertions, dates, public copy and the config together when official guidance changes. No unused packages appear in the interface.

## Scoring and personalization

- The numerator is the number of correct responses. The denominator includes every assigned question, including omissions. Percentages round to the nearest integer. Displayed response time is measured active question-view time divided by assigned questions. Background or saved time still counts against exam deadlines. Untimed sessions show elapsed wall time.
- Topic recommendations use the latest answered attempt per unique question. Priority goes to the lowest accuracy under 80%, then uncovered topics. Adaptive sampling assigns an initial priority equivalent to 80% to untouched topics. Keep small sample size in mind. This is a heuristic, not an IRT or computerized adaptive test.
- Daily targets count responses in completed sessions by local completion date. Weekly goals use a rolling seven-day window. Practice streaks allow today to be unfinished. A first answer grants 4 XP, the first correct answer on that item adds 6 XP, and each newly read lesson grants 15 XP. Level thresholds are 200 XP apart. Topic badges require four of the five current drill items correct on their latest answered attempts.
- Local snapshot version 2 is stored under sagatoedu-v2 with an IndexedDB backup in saga/progress. A v1 migration accepts target as the previous daily-goal field. Only import trusted backups. Changing a data format requires migration and regression tests before publication.

## Visual system

The navy and blue palette uses CSS custom properties under :root and .dark. The content width tops out at 1220px. Campus, book logo, subject illustrations and the professor are SVG. The mascot has idle, wave, blink, talk, thinking, read, write-mode, math, celebrate, encourage, surprised, confused, waiting, results, pointing and welcome states. Inspect them through **Kenali gayaku** on the homepage. These share one layered drawing. State differences include head and hand motion, facial expression, accessories, symbols and body posture. Keep the book wordmark intact. Respect reduced motion and the exam motion override in site.css.
