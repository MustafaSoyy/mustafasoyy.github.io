# Contributing to mustafasoyy.github.io

Open an issue with expected behavior, actual behavior and a minimal example. Use a focused branch and add a regression test for fixes.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Include the command output in the pull request. For interface changes include a narrow and wide screenshot. Document any checks you could not run.

## Data flow

```mermaid
flowchart LR
  Input --> Browser --> Report
  Browser --> LocalStorage
```
