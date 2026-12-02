# What has changed

The main changes to the Lab CPET tool, newest first. The version you are using is shown at the bottom of every page.

## 0.27–0.33 · Editing the stages (November 2026)

- A **Stages** block shows the stages over VO₂. You can change them visually or in a table: lengths, rests, power or
  speed, and add or delete stages. Full screen makes this easier.
- Tests with short rests between stages (for example, to take blood lactate) are read as one test. The rests are left
  out of the threshold charts.
- Client report: heart rate at VT1 and VT2 is now the recorded heart rate when each threshold was reached, the same as
  the Summary table (it was read off a straight line through the stages). Lactate thresholds still use the line.
- Test details hold the date of birth (dd/mm/yyyy), age, height and body mass, filled in from the COSMED file. Age is
  worked out from the date of birth. The reports take them from there.
- Report figures have a full frame (Word cut off the top edge).
- LT1 starts at Bsln + 0.5. With the baseline left out of the fit (or no resting lactate), the Bsln methods start from
  the first stage's lactate, not the resting value.
- Pinch to zoom on the charts; scrolling scrolls the page.
- What's new on the start page.
- The methods paragraph is only on the Summary tab, no longer in the Excel export or the research report.
- One box, **Flag and show outliers**, flags outlier breaths and marks them on the Protocol chart.

## 0.24–0.26 · Lactate, reports and the start page (November 2026)

- The start page asks which test, running or cycling, and which data you have. Lactate-only tests work without a gas
  file.
- The Lactate tab is easier to use: type down the table with Enter or the arrow keys, a larger chart, and only the
  starting methods marked unless you choose more.
- Heart rate for each stage is the mean of its last 30 s.
- Choose which figures go in each Word report, including an end-tidal CO₂ chart.
- "Prolonged trial with step tests" is now called **Durability test**.

## 0.20–0.23 · Checking and sharing (November 2026)

- Leave out periods of bad data.
- Each threshold shows whether it is still the tool's suggestion or has been checked.
- Oxynet suggestions are no longer thrown off by single extreme breaths.
- Try an example test, and "What to look for" reference charts (based on Keir et al., 2022).
- The tool is online, free to use under the MIT licence.

## 0.15–0.19 · Lactate and reports (November 2026)

- Lactate thresholds with all the lactater (Exphyslab) methods.
- Word reports: a client report and a research report.
- Undo and redo, lab presets and guided steps.

## 0.3–0.14 · First versions (November 2026)

- Load COSMED and Lode files, and see the whole test on the Protocol chart.
- VT1, VT2 and VO₂peak for incremental tests, with Oxynet suggestions; tests with a separate VO₂max phase.
- VT1 in each 5-step test, and analysis of prolonged exercise.
