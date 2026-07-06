# BibTeX → TSV Converter

A lightweight web tool to convert BibTeX entries into TSV format for easy pasting into Google Sheets or Excel.

## Features

- Paste one or multiple BibTeX entries
- Automatically extracts:
  - Title
  - Authors
  - Venue (journal or booktitle)
  - Year
  - URL (or DOI fallback)
  - Filename-safe title with first author and year
  - BibTeX entry as a single-line final column
- Outputs clean TSV (tab-separated values)
- One-click copy to clipboard
- Handles messy input from Google Sheets:
  - Removes wrapping quotes
  - Fixes doubled quotes (`""`)
  - Normalizes multiline quoted fields
- Ignores lines that start with `%`
- Per-entry error detection (invalid entries are flagged)

## Output Format

```
Title    Authors    Venue    Year    URL    Filename    BibTeX
```

Each entry is a new row, ready to paste directly into a spreadsheet.

## Usage

1. Open `index.html` in a browser
2. Paste BibTeX into the input box
3. Output appears automatically
4. Click **Copy** to copy TSV
5. Paste into Google Sheets / Excel

## Example

### Input

```bibtex
@article{oviatt1999multimodal,
  author = {Oviatt, Sharon},
  title = {Ten myths of multimodal interaction},
  year = {1999},
  journal = {Communications of the ACM},
  url = {https://doi.org/10.1145/319382.319398}
}
```

### Output

```
Ten myths of multimodal interaction    Oviatt, Sharon    Communications of the ACM    1999    https://doi.org/10.1145/319382.319398    Ten myths of multimodal interaction (Oviatt 1999)    @article{oviatt1999multimodal, author = {Oviatt, Sharon}, title = {Ten myths of multimodal interaction}, year = {1999}, journal = {Communications of the ACM}, url = {https://doi.org/10.1145/319382.319398} }
```

## Notes

- Multiple entries are supported in a single paste
- Invalid entries are marked as:
  ```
  INVALID ENTRY (citationKey)
  ```
- TSV output is stored separately from the rendered view to ensure correct pasting

## Tech Stack

- Vanilla HTML, CSS, JavaScript
- Bootstrap (UI styling)
- `bibtex-parse-js`

## Deployment

This is a static site. You can deploy it with:

- GitHub Pages
- Netlify
- Any static hosting provider

## License

MIT
