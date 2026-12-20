# Project Six-Pack
Static HTML/CSS/JavaScript. No build, backend or account required. Live: https://alima3s.github.io/project-six-pack/

## Run locally
Open index.html, or run `python -m http.server 8000` in this directory and visit http://localhost:8000.

## Deploy
GitHub Pages: upload the contents of this folder to a repository root, then Settings > Pages > Deploy from a branch > main / (root). Netlify: drag this extracted folder onto Netlify Drop, or set publish directory to the repository root, with no build command.

Beginner mode is on by default. Switch it off to see the full planned week. Checkmarks and entered weights are stored locally per week/day in your browser. They do not sync across devices. The app uses locally bundled schematic equipment images, and attempts to enhance them with remotely hosted exercise photographs from the public-domain Free Exercise DB (https://github.com/yuhonas/free-exercise-db). Remote image availability could not be verified in the creation environment; the local SVG fallback remains available. The illustrations are not specific Basic-Fit machine models. No personal data is sent by the app except ordinary image requests to GitHub when remote photos load.

## v2
Abs on Monday, Wednesday and Friday in both modes. No floor stretching or planks. Machine/cable alternatives for lateral raises and hammer curls. Local equipment illustrations plus photo reference links; remote exercise photos are optional and have not been verified. New daily log keys avoid mixing the updated workout with old exercise checkmarks.

## V3 progress
Navigate weeks with arrows. Each week has independent checkmarks. Reset day clears only checkmarks. Enter actual lifting weights; previous weights appear as hints. Track body weight by date, view exercise history and trend, export/import JSON backups. Same storage key as V2 preserves existing logs on the same origin. No cloud synchronization.

## V4 appearance
Lively violet, coral and teal light theme, responsive seven-day navigation, section shortcuts, animated workout cards, completion feedback and progress bar. Reduced-motion preferences are respected. Same localStorage key and data format as V3.

## V5
Abs default to immediately after warm-up. Up/down controls save custom order per week, day and training mode, without changing original exercise record IDs. Restore exercise order does not clear logs. Each activity has a local diagram, optional remote photo and separate photo/how-to search links opening in a new tab. Direct photos and search results depend on internet access.

V6: icon-only reorder buttons, accessible checkbox, responsive control layout. Same storage format.

## V7
Use Add exercise on the selected day. Pick an existing exercise or create a custom library entry. Optional weekday recurrence applies to both modes and all viewed weeks until removed. Removing an addition preserves recorded weight history. Custom entries have a generic illustration and machine search links. Export backups as before.

## V8
Mobile-first redesign. Tabs for Today, Progress, Machines and Guide. Week strip with completion dots, session card with progress, Beginner/Full switch, compact exercise cards with a large tick button, weight field with last-time hint and "New best" badge. Tap any exercise for a detail sheet: start/finish photos when available, setup, steps, mistakes to avoid, links, and a saved "My machine settings" note. Full plan now uses 3 sets per exercise (Beginner stays at 2). New Guide covers effort, progression, cardio, fat loss and safety. Automatic dark mode. Same storage key and data format as V2–V7; machine notes are stored under `machineNotes`.

## V9
Phone-first Today screen. Compact session card with a progress ring; the training mode moved into a chip that opens a mode sheet. The next unfinished exercise is highlighted as "Up next". Strength exercises get numbered set circles (tap after each set) and a −/+ weight stepper in 2.5 kg steps; "Last time" fills in the previous weight. Finishing a set starts a rest timer (90 s big machines, 75 s smaller, 45 s abs) with +15, beep on/off and Skip; the screen stays awake while it runs. Reorder mode is compact; Add exercise sits at the end of the list. Progress shows this week as day dots. Guide adds "Using the app at the gym" and home-screen install tips. Set counts are stored as `sets` on each log record; older records without it still work.

Hosting: GitHub Pages from the `main` branch root. Push to `main` and the site updates within a minute or two.

## V11
Hosted on GitHub Pages instead of Netlify. Plan builder ("My plan"): choose goal, training days, session length, experience, ab frequency, extra focus areas, cardio amount, rest-day walks and recovery extras; the app generates a week (full body, upper/lower or push/pull/legs depending on the number of days) and stores the choices as `plan` with `mode: 'custom'` in localStorage. The built-in Six-Pack plan (Beginner/Full) is still available. New machine and cable exercises: captain's chair knee raise, standing cable crunch, Pallof press, wood chop, hip abductor/adductor, cable glute kickback. Real photos for 10 more exercises; new illustrations for the rotary torso machine, massage chair and shower. A service worker (`sw.js`) keeps the app and viewed exercise photos on the device so it works offline.

## V12
"My own plan": one tap saves the week exactly as it is set up (the current plan plus every exercise added with "Repeat every week", in the current order) as `ownPlan` with `mode: 'own'`. Items keep their existing log keys, so checkmarks and weights carry over. While it is active, "Add to My own plan" adds an exercise to that weekday and Reorder → ✕ takes one out. One-off additions for a single date are not copied. The plan builder's result is now called "Built for me".

## V13
Full/Beginner plan tune-up, from the week of 30 Nov 2026: Wednesday swaps the cable shrug for a lateral raise (side shoulders now twice a week), Thursday's leg day gets a leg extension in place of Friday's wrist curl, and the ab blocks alternate machine crunch + captain's chair knee raise (Mon, Fri) with cable crunch + Pallof press (Wed) instead of crunch + rotary torso every time. Earlier weeks keep the old exercises (`PLAN_OLD_LIFTS`), so past logs still line up.

## V14
Opens on Today, on today's date, every time: on start (a restored #progress/#library/#guide is ignored), on a new day, and when the app comes back after 20+ minutes in the background. Anyone who was already training on the built-in plan keeps the original routine: a one-time step (`originalKept`) saves the pre-V13 week, with their recurring additions and order, as My own plan and switches to it. A My own plan saved from the built-in plan after V13 is rebuilt the same way, keeping exercises added straight to it. The updated Full/Beginner plan stays available from the plan chip.

## V15
The one-time "keep the original routine" step also covers a week made with the plan builder ("Built for me", or My own plan saved from it): it is replaced by the original routine as My own plan, in the built-in mode used before. The built plan stays available under "Built for me".

## V16
New personal week, put in once as My own plan for anyone who already uses the app (`SPLIT_DAYS`, flag `split16`): two muscle groups a day, each twice a week. Mon/Fri chest + triceps, Tue/Sat back + biceps, Thu/Sun shoulders + legs, Wednesday cardio + a full ab session. Every day has a treadmill warm-up, abs, a cardio finisher, massage and shower. The replaced My own plan is kept as `ownPlanPrev`; the original routine is still the Beginner/Full plan.

## V17
My own plan has two phases. Phase 1 is `ownPlan`; phase 2 (`PHASE2_DAYS`, stored as `ownPlan2`) is added once and made active: one main muscle a day plus a second one, 4 heavy sets with 2 min rest on the first lifts, abs every day (weighted Mon/Wed/Fri). Switch phases from the plan chip. `phaseLog` records from which date each phase was used, so past days keep the exercises they were logged with. Fix: weights logged under V16 keys (`chest-s3`) were missing from "Last time" and Progress; history now reads them.

## V18
Gym timer in the sticky top bar: starts when today's first exercise is finished, stops when everything is ticked (or at the last tick after 90 idle minutes). Stored as timestamps in `gym[date]`, so it survives a locked phone or a reload.

## V19
Phase 2 reworked: 4 sets on most lifts, a six-exercise arm day on Saturday, more triceps on Monday, intervals and an ab circuit on Wednesday, and different machines and cardio finishers from Wednesday on. New exercises: preacher curl machine, standing cable curl, overhead rope extension, seated dip machine, cable face pull. Days before `phase2From` keep the first phase 2 week (`ownPlan2Old`); exercises the user added are carried over.

## V20
The gym timer starts at 10:00, to count the warm-up that is finished when the first exercise is ticked.

## V21
A browser without saved data also gets My own plan phase 1 and 2, and opens on phase 2. Logs still stay per device; use Export and Import on Progress to move them.
