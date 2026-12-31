# Mustafa Soy · Portfolio

[Live portfolio](https://mustafasoyy.github.io/) · [Task Desk](https://mustafasoyy.github.io/tasks.html) · [City Forecast](https://mustafasoyy.github.io/weather.html)

A responsive Turkish and English portfolio built with HTML, CSS and plain JavaScript. The language and color scheme are saved in local storage.

- **Task Desk** uses IndexedDB for local task storage. It sorts by due date and filters by completion. Clearing site data removes the list.
- **City Forecast** requests five daily forecasts from Open-Meteo for a selected city. No GPS permission or API key is needed. Demo mode uses explicitly labelled sample values.

- **AccessLens** checks opaque color pairs against WCAG 2.2 contrast thresholds. Try the [live contrast checker](https://mustafasoyy.github.io/accesslens/) or run `node --test accesslens/core.test.mjs`.

## QA Lab

[Compare JSON responses](https://mustafasoyy.github.io/lab/#json) or [audit CSV](https://mustafasoyy.github.io/lab/#csv). Each editor holds up to 200,000 characters. The UI renders up to 100 findings and downloads the complete report. The two browser engines are snapshots of [Response Diff](https://github.com/MustafaSoyy/response-diff/blob/a14f8bf2bd5e0c9ba53052444dd0b8944d0a6e67/engine.js) and [Table Check](https://github.com/MustafaSoyy/table-check/blob/0a7b3816202828d451e63062a04a601f20e03b78/engine.js). Replace the corresponding file in `lab/` when updating an engine and rerun the browser checks.

## Local preview

Run `python -m http.server 8000` from this directory and open http://localhost:8000. No build step is needed.

## Manual checks

1. Switch language and theme, then reload. Both choices should persist.
2. Add two tasks with different dates. Verify the earlier date comes first. Complete one, filter, refresh and delete it.
3. Choose a city and request data. Simulate a failed network request and verify that the error appears without silently replacing it with demo values.
