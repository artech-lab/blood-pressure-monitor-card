# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [3.1.0] - 2026-12-26

### Added

- German translation of the card and of the visual editor.

### Changed

- The card source is now UTF-8: translations no longer need `\uXXXX` escapes. CI checks the encoding and
  rejects invisible or bidirectional control characters.
- When Home Assistant gives no language, dates follow the browser, like the texts already did.

## [3.0.1] - 2026-12-26

### Changed

- Wave layout, look only: the systolic and diastolic values use the same type as the weight of the Body Figure
  Card; the waveform is less tall and the pulse button sits on the baseline of the diastolic value, so the card is
  shorter; in the two bands the marker is smaller, without a ring, and the category has the colour of its zone.

## [3.0.0] - 2026-12-22

**The card has a new default layout, "wave".** Every existing configuration still works. To keep the card of
version 2, with `history_days`, `show_average` and `show_reference`, add `layout: classic`.

### Added

- Layout **wave**: header in the colour of the category, large systolic and diastolic values, waveform, pulse,
  bands and history.
- Waveform at the rhythm of the pulse: the crest is at the height of the systolic value and the foot at the
  height of the diastolic one. It is an illustration, not a measured trace. It stops with `animate: false`, with
  reduced motion, in a hidden tab and outside the screen.
- History as drops, without animations: the range of both values for each day, in the colours of their categories.
- Periods: 7 days, 30 days and the last 12 months, with the average of the period. The year is read only when it
  is shown.
- Choice of a day (or month) by touch, mouse or keyboard: the whole card shows its values and its mean pulse.
- Options `layout`, `default_period` and `animate`, also in the visual editor.

### Changed

- **Breaking**: the default layout is `wave`. `history_days`, `show_average` and `show_reference` apply only
  with `layout: classic`, which is the card of version 2 unchanged; the wave layout ignores them without errors.
- The visual editor groups the options of the classic layout in their own section.

## [2.0.0] - 2026-12-10

**The card has a new name: Blood Pressure Card is now Blood Pressure Monitor Card
(`blood-pressure-monitor-card`).** Dashboards that use it must be updated once by hand: follow the steps
below. Nothing else changes: same look, same options, same helpers.

### Why

Another card with the same name, [uded/blood-pressure-card](https://github.com/uded/blood-pressure-card), is
in the HACS default store. The two used the same folder and the same `type`, so they could not be installed
together.

### How to migrate from 1.x

1. **HACS**: if HACS offers this version as an update of the card, install it. Otherwise remove the old
   *Blood Pressure Card*, add `https://github.com/artech-lab/blood-pressure-monitor-card` as a custom
   repository with type **Dashboard** and download it.
   **Manual installation**: copy `blood-pressure-monitor-card.js` to `/config/www/`, set the URL of the
   resource to `/local/blood-pressure-monitor-card.js` and delete the old file.
2. **Resources** (*Settings → Dashboards → ⋮ → Resources*): delete
   `/hacsfiles/blood-pressure-card/blood-pressure-card.js` if it is still listed, unless you use the other
   card of that name.
3. **Dashboards**: in every dashboard open *Edit → ⋮ → Raw configuration editor* (or the YAML file) and
   change only the `type` of the card, keeping all its options:

   ```yaml
   # before
   type: custom:blood-pressure-card
   # after
   type: custom:blood-pressure-monitor-card
   ```

4. Reload the browser page with a cleared cache.

Until step 3 is done, the dashboard can show an error instead of the card (*Custom element doesn't exist:
blood-pressure-card*). Your readings, the history, the helpers and the automation are kept.

### Changed

- **Breaking**: the `type` is `custom:blood-pressure-monitor-card` (was `custom:blood-pressure-card`), with
  no alias for the old one.
- **Breaking**: the file is `blood-pressure-monitor-card.js` and the repository
  `artech-lab/blood-pressure-monitor-card`.

## [1.2.0] - 2026-11-21

### Changed

- Look realigned with the original inline card (v2.0.2), with every current feature kept:
  - ESH 2023 bands with five segments on the scales 90–190 and 50–120 mmHg, as in the original; the
    classification keeps grade 3, shown as *Hypertension 3* with the marker at the end of the red segment;
  - spacing, tooltip and marker as in the original; the whole value row opens the systolic sensor and holds
    the category chip;
  - subtitle "ESC/ESH guidelines · measured 2 h ago", relative times "just now", "N min ago", "N h ago",
    "N d ago", and reference "Optimal: below 120/80 mmHg (ESC)" (the other guidelines show their name);
  - no "Waiting for the first reading" line: missing values show "--";
  - history header "60-day history", Monday labels as day/month up to 90 days, days estimated from the
    statistics at full opacity, tooltip with the weekday, the category and the SYS / DIA rows only.
- New defaults: `history_days` 60 (was 30) and `show_average` false (was true).

## [1.1.0] - 2026-11-21

### Added

- **Create helpers** button in the visual editor (administrators only): in one click it creates an
  `input_datetime` with the time of the last measurement, an automation that sets it at every new
  measurement, and two template sensors "Blood pressure systolic today" / "diastolic today" whose daily
  long-term statistics hold an exact and permanent history, then links them to the card. Existing helpers
  with the same names are reused, so pressing it again never creates duplicates. The helpers are optional:
  without them the card works as in 1.0.0.
- New options `last_entity`, `systolic_today_entity` and `diastolic_today_entity`, in a new editor section
  "Helpers for history and automations".
- The history uses the daily statistics of the "today" sensors, marked *from the daily sensors* in the
  tooltip: after the start of the recorder history exact readings come first, on its first day the
  helpers, before it the helpers and then the statistics of the monitor's sensors.
- The time of the last measurement also comes from the `input_datetime` helper when it is more recent than
  the recorder history; a change of the helper reloads the history.
- YAML package `examples/packages/blood_pressure.yaml` with the same helpers, for those who prefer YAML.

## [1.0.0] - 2026-11-18

First public release.

### Added

- Card for blood pressure monitors: last reading on the bands of the ESH 2023, ESC 2024 or ACC/AHA 2025
  guideline, category of each value and of the reading, pulse, 7-day average, time of the last
  measurement and a guideline reference.
- Automatic discovery of the systolic, diastolic and pulse sensors of any integration, independent of the
  language; per-sensor overrides.
- Daily history (7-365 days) with min, mean and max per value: exact readings from the recorder history,
  older days from the long-term statistics; values restored after a restart are not counted.
- Grade 3 hypertension (>= 180/110 mmHg) in the ESH bands, missing in earlier inline versions of the card.
- The options `sys_entity` and `dia_entity` of earlier inline versions still work; the editor renames them.
- English and Italian localization of the card and of the visual editor.
- Native look: theme colours, light and dark mode, sections layout, keyboard accessible, reduced motion.
- Warning in the browser console when two copies of the card are loaded.
- Unit tests, browser end-to-end tests, HACS validation and release workflows.

[Unreleased]: https://github.com/artech-lab/blood-pressure-monitor-card/compare/v3.1.0...HEAD
[3.1.0]: https://github.com/artech-lab/blood-pressure-monitor-card/releases/tag/v3.1.0
[3.0.1]: https://github.com/artech-lab/blood-pressure-monitor-card/releases/tag/v3.0.1
[3.0.0]: https://github.com/artech-lab/blood-pressure-monitor-card/releases/tag/v3.0.0
[2.0.0]: https://github.com/artech-lab/blood-pressure-monitor-card/releases/tag/v2.0.0
[1.2.0]: https://github.com/artech-lab/blood-pressure-monitor-card/releases/tag/v1.2.0
[1.1.0]: https://github.com/artech-lab/blood-pressure-monitor-card/releases/tag/v1.1.0
[1.0.0]: https://github.com/artech-lab/blood-pressure-monitor-card/releases/tag/v1.0.0
