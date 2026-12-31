# Creative Library · Desktop study 01

Open [index.html](index.html) in Edge. Use a fresh browser profile for the initial Sirocco collection. The gallery combines nine original campaign samples from a generated contact sheet with the four existing coastal images. Preview proportions are illustrative crops. The gallery uses a responsive justified layout with expanded generation batches by default.

## Review paths

1. [Media](media.png) — Collapse a batch, change thumbnail size, switch to grid, masonry or list and filter by source.
2. [Selection](selection.png) — Click to toggle multiple images. Add to Campaign picks, tag, or create a reusable asset. Removing from the collection preserves the media.
3. [History](history.png) — Inspect illustrative generation settings and review outputs. Failed attempts remain visible.
4. [Review](review.png) — Navigate with arrows. Use 0–5 for rating, P/X/U to pick, reject or clear, and F for favorites. Rejected samples are still retained. Rated 4+ is a rule-based collection.
5. [Assets](assets.png) — Filter by type. Single-click for Inspector and double-click for a workspace.
6. [Brand](brand.png) and [Character](character.png) — Inspect example revisions, references and variants. Choose Use asset and pin a revision with an optional variant.
7. [Templates](templates.png) — Filter six categories. Prompt is editable. The other five examples preview their scope only.
8. [Prompt](prompt.png) — Replace the subject binding with @ Asset, select lighting and insert a snippet. The resolved text updates deterministically. Save to keep one local draft.
9. [Search](search.png) — Ctrl/Cmd + K finds library destinations, media titles, tags, assets and templates. Enter opens the first match.
10. [Storage](storage.png), [Trash](trash.png) and [Omera](omera.png) — Compare link/copy/temporary import preferences. Try moving Sheer light and Mia to Trash together. Only unreferenced samples can move. Restore Sheer light. Preview an explicit Omera selection and disconnect.

## Limits

Only study state is saved in this browser when local storage is available. No real filesystem management, timed purging, AI analysis, indexing, provider access or Omera connection is performed. Asset revisions, generations, disk totals and Omera media are illustrative. Full product search, arbitrary smart rules and live version migration need separate implementation.

Run `python review.py` with Playwright and Edge installed. It uses a fresh context, checks the core paths and captures all thirteen screenshots. Production work is tracked in [Cuevell #273](https://github.com/BerryUIKI/Cuevell/issues/273) and [Omera #574](https://github.com/BerryUIKI/Omera/issues/574).
