# Text Case Converter Pro

[![CI](https://github.com/kasapdev/text-case-converter-pro/actions/workflows/ci.yml/badge.svg)](https://github.com/kasapdev/text-case-converter-pro/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE) ![Vanilla JS](https://img.shields.io/badge/Vanilla-JS-F7DF1E?logo=javascript&logoColor=black)

Convert text live between camelCase, PascalCase, snake_case, kebab-case, CONSTANT_CASE, Title Case, Sentence case, and a URL-safe slug — powered by a real word-boundary tokenizer, not a naive regex swap.

> A premium, zero-dependency case converter. Type anything — already-mixed casing, snake_case, kebab-case, acronyms, digits — and get all eight case conversions at once, each with its own copy button. A batch mode converts one item per line for bulk cleanup. Everything runs in your browser; nothing is ever sent anywhere.

## Overview

Text Case Converter Pro is part of the **Web Utility Suite**. It runs entirely in the browser with no build step, no frameworks, and no network calls — open `index.html` from disk and it works. The core is a tokenizer that breaks arbitrary input into real word tokens by detecting camelCase/PascalCase boundaries, acronym runs, snake_case and kebab-case separators, whitespace, punctuation, and digit boundaries — so the same tokens feed every case conversion consistently.

## Features

- **Real tokenizer**, not string replacement: detects boundaries before an uppercase letter that follows a lowercase letter or digit (`myValue` → `my`, `value`), collapses acronym runs correctly (`HTTPServer` → `http`, `server`), splits on `_` and `-`, splits on whitespace and punctuation, and separates digit runs from adjacent letters (`page2Title` → `page`, `2`, `title`).
- **Eight conversions shown at once** in a results grid, each with its own **Copy** button: `camelCase`, `PascalCase`, `snake_case`, `kebab-case`, `CONSTANT_CASE`, `Title Case`, `Sentence case`, and a URL-safe **slug**.
- **Live updates** as you type — no button to press for the main conversion grid.
- **Batch mode** — a second multi-line textarea converts one line at a time into a chosen target case, with copy-all and download-as-`.txt`.
- **Sample** button and **Clear** button.
- **Auto-persist** — your last input and batch settings are saved to `localStorage` and restored on return.
- **Dark & light themes**, fully responsive down to 360px, accessible, and keyboard-driven.

### How tokenization works

Digits are always split into their own token when adjacent to letters (`v2Final` → `v`, `2`, `final`), and consecutive uppercase letters are treated as an acronym that stays together until the last capital before a new lowercase word (`XMLHttpRequest` → `xml`, `http`, `request`). This keeps every conversion deterministic and consistent across all eight case types.

## Installation

No dependencies, no build step.

```bash
git clone https://github.com/kasapdev/text-case-converter-pro.git
cd text-case-converter-pro
```

Then simply open `index.html` in any modern browser (double-click it, or `file://` it). That's it.

## Usage

1. Type or paste text into the **Input** box — or click **Sample** to load an example.
2. All eight case conversions update instantly in the results grid below. Click any card's copy icon to copy that result.
3. Flip on **Batch mode** to convert a whole list at once: paste one item per line into **Lines in**, choose a **Target case**, and read the converted list in **Result**. Use **Copy all** or **Download** to export it.
4. **Clear** resets the input; your last session is restored automatically next time you open the page.

## Keyboard Shortcuts

| Action        | Shortcut                      |
| ------------- | ------------------------------ |
| Clear input   | <kbd>Ctrl/⌘</kbd> + <kbd>K</kbd> |
| Show shortcuts help | <kbd>?</kbd>              |
| Close dialog  | <kbd>Esc</kbd>                 |

## Screenshots

> _Screenshots coming soon._

![screenshot](docs/screenshot-1.png)
![screenshot](docs/screenshot-2.png)

## Roadmap

- [ ] Custom/user-defined case templates (e.g. `dot.case`, `Train-Case`)
- [ ] Diff highlighting between original and converted text
- [ ] Bulk file upload for batch mode (`.csv`/`.txt`)
- [ ] Per-language locale-aware Title Case (small-word lowercasing rules)

## License

MIT Licensed. Part of the [Web Utility Suite](../index.html).

---

## Part of the kasapdev Tools Suite

One of 45+ zero-dependency vanilla JS tools, all free and open source — [see the full list](https://github.com/kasapdev/kasapdev).
