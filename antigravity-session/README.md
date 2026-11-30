# Antigravity session archive

Everything produced while working on Focus with Antigravity (November 2026), kept next to the code it describes. The app itself is the rest of this repository. Start with the root `README.md` and `AGENTS.md`.

| Folder | What's inside |
| --- | --- |
| `reports/` | Research and decision reports. These cover the North Star gap, the candid market review, the Cursor/Perplexity adjudication, academic, Reddit and Hugging Face research, the free-stack and module-naming options, and the latest Option E + Reverie report (`ag-frontend-option-e-and-free-stack-report.md`). |
| `interactive/` | Self-contained HTML explorers and prototypes. Open any file in a browser; no server is needed. |
| `screenshots/` | Visual QA captures: Option E header, jump menu, Check, Plan on a phone, and Reverie's wardrobe. |
| `scripts/` | Scratch Playwright and audit scripts used for the visual and composition checks. They expect a dev server on port 5179. |
| `inputs/` | The Cursor memo the owner supplied for review (`cursor-memo.txt`). |
| `reverie-character-studio/` | The owner's approved Reverie master kit (`Reverie-character-studio.zip`, from Google Drive). Its `SHA256SUMS.txt` verified 79/79. `scripts/rebuild-reverie-looks.py` (repo root) builds `public/brand/looks/` from it. |

Notes:

- Reports describe the state of the app when they were written. Older reports use the pre–Option E names (Vision, Telescope, Target, …).
- Nothing here claims that Focus matches the best human frontend work. That still requires the blind comparison described in the reports.
- `.prettierignore` excludes this folder, so the archived files stay byte-for-byte as written.
