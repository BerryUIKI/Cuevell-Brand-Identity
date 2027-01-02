# Cuevell Product Design System · Desktop 1.0

> For the next Desktop revision, follow the [interaction handoff](ENGINEERING.md#next-desktop-revision). Existing prototypes and the PDF preserve the approved visual direction and earlier navigation.

[Open the connected Desktop](index.html) · [Design guide](product.html) · [Landscape PDF](Cuevell-Product-Design-System-1.0.pdf)

Run `python review_shell.py` in this directory with Chrome and Playwright. Run `python export_product.py` to regenerate the guide. The Open menu mounts each study on demand. Switching tabs preserves session drafts. Closing a tab discards unsaved edits. Each standalone study remains usable independently.

Design reference for engineering. The [brand](../index.html) has its own release cycle. Open each study from a full checkout. Sample state is local to each study.

## Product surfaces and acceptance

| Study | Review path | Engineering acceptance |
| --- | --- | --- |
| [Home](home/index.html) | Search, launch, restore | Start without a project or sign-in. Restore tabs lazily. |
| [Chat](chat/index.html) | Compare, branch, reuse | Preserve thread drafts and source history. |
| [Native](native/index.html) | Select a batch, restore, edit | Keep draft values until explicit restore. Reject incompatible inputs. |
| [Canvas](canvas/index.html) | Select, mask, inspect lineage | Finish an image without wiring. Keep execution internals hidden. |
| [Agent](work/index.html) | Review plan, approve, inspect delivery | Scope memory. Independently verify budget and action consent. |
| [Creative Library](library/index.html) | Inspect versions and references | Share selected media by identity. Leave unrelated conversations unchanged. |
| [Models](desktop/index.html#overview) | Pick, configure, review cost | Retain prompt and dimensions. Require explicit payer selection and block on lost access. |
| [Settings](desktop/index.html#general) | Search, adjust, confirm, restore | Share quick and full preferences. Exclude secrets and paid grants from restore. |

## Foundations

Use [tokens.css](../tokens.css) and [Home icons](home/icons.js). Manrope carries display type, Geist carries controls and prose, Geist Mono carries machine values. Reserve blue for focus and selection. Use semantic panel, background, text, secondary and line colors in both schemes. Follow the system until the user overrides it.

| Desktop pattern | Reference | Behavior |
| --- | --- | --- |
| Navigation | [Overview](desktop/overview.png) | 48 px header, scrolling rail, 29 px status bar. Keep route and active item aligned. |
| Media grid | [Explore](desktop/explore.png) | Preserve subject focus. Reflow cards before controls collide. |
| Decision dialog | [Picker](desktop/picker.png) | Show draft constraints before selection. Escape dismisses without applying. |
| Resource review | [Packs](desktop/packs960.png) | Name source, size and dependencies. Separate staging from execution. |
| Account totals | [Usage](desktop/credits1440.png) | Label available, reserved and settled amounts. Keep ledgers separate. |
| Preference row | [Light](desktop/appearance1440.png) · [Dark](desktop/appearance960.png) | Label and helper on the left, value on the right. Wrap controls at narrow widths. |
| Consent | [Privacy](desktop/privacy960.png) | Show scope and consequence. Cancel preserves the old value. |

## Review gates

Run [Desktop 1.0](desktop/HANDOFF.md) and each study’s walkthrough. Check focus, cancellation, translations, contrast, zoom, offline operation and failure recovery before acceptance. Production validation requires device, account, permission and ledger evidence. The owner approved Models and Settings visuals. Production release requires a separate review.

See the [engineering handoff](ENGINEERING.md) for application gaps, review links and verification steps.
