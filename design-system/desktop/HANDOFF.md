# Cuevell Desktop handoff · Models and Settings

**Paused by the owner.** Resume only when requested. Branch `design/models-settings` in BerryUIKI/Cuevell-Brand-Identity is based on `design/creative-library` at 994aef8. Keep this cumulative branch intact. Do not start from the older brand release on main. The brand and product design system have separate release tracks.

## Resume on another machine

Fetch origin and switch to the branch. Use a clean worktree and fast-forward only. Open [index.html](index.html) in Edge from the full checkout. Relative paths depend on tokens, icons, fonts, Work styles and the Library contact sheet. No application server is needed. Browser preferences are local. No cloud sync is planned in the near term.

The first draft at 0142218 passed the initial Edge smoke path in [review.py](review.py). Run `python review.py` with Playwright and Edge available. This overwrites five captures. Check the diff before committing. Review covers the [overview](overview.png), [quick picker](picker.png), [explore](explore.png), [detail](detail.png) and [my models](mine.png) path. No owner visual approval yet. All models, prices and compatibility data are illustrative.

**Incomplete** — Settings, Quick settings, provider, credits, local environment, downloads, dependencies and resource routes are placeholders without functioning destinations. The current router falls back to Overview. External catalog tabs use sample data. The script does not install, connect, generate or bill. No changes to the production Desktop app were made for this draft.

## Next work, in order

1. Review the five early views, including image cropping, source compatibility and switching without silently changing prompts or dimensions. Preserve approved Home, Chat, Native, Canvas, Work and Creative Library studies.
2. Finish Models scenes 6–12. Cover three proposed official Starter Packs (Essentials, Photography, Illustration), isolated setup, managed vs external engines, extensions, download queue, dependency review, version pinning, runtime profiles, resources and diagnostics. Validate real packs separately before release. Hugging Face and Civitai discovery is optional. Do not execute third-party code automatically.
3. Finish Models scenes 13–16. Providers, explicit CowBot linking and billing source choice, Credits & Usage, spending limits. Cloud first with optional local and basic BYOK. Unified identity and shared relay infrastructure with separate Cuevell Credits and CowBot ledgers. Never switch payers automatically. Distinguish available, reserved and settled amounts. Promotional interfaces remain inactive. No real payment, inference or production actions.
4. Build Settings using the same configuration as Models. Include General, Appearance, Language & Region, Keyboard Shortcuts, Account, Privacy & Permissions, Backup & Restore, Notifications, Updates, Diagnostics, Developer Options and Labs, About. Provide quick settings and searchable navigation. Verify both themes and narrow desktop layouts.
5. After visual review, consolidate design references and engineering acceptance criteria. Product Design System v1.0 and the landscape PDF are future work. No release, deployment or merge as part of this checkpoint.

## Confirmed Settings decisions

- Follow the system by default. Allow restrained accents, three densities, independent interface zoom, accessibility, shortcut profiles and optional session restoration. Custom wallpaper and theme editing are later work. Start on Home with lazy restoration. Keep ordinary preferences immediate and confirm sensitive changes.
- English, simplified and traditional Chinese, Japanese. Keep interface, AI responses and prompt language separate.
- Shared identity, local profiles and credentials isolated. Standard, Privacy First and Local Only modes. Central scoped permissions, inspectable memory, explicit integrations and optional telemetry off by default. Separate sign-out, local reset, service profile removal and unified account deletion.
- Local backups and validated restore. Creative Workspace Transfer is long-term. Do not restore paid authorizations or secrets. No near-term cloud synchronization or hosted Work execution.
- Stable first, Beta and Nightly reserved. Independent component versions, reviewed installs, rollback, no forced restart while creating. In-app and native notifications, quiet hours, private previews. Local troubleshooting first, optional redacted AI assistance later. Developer Mode and Labs are independent and off by default. Offer a skippable What's New.
- About uses official brand artwork, release/build details, licenses, support and the exact clickable attribution [Created by BerryUIKI](https://berryuiki.com/). The link is approved but has not yet been built in the UI.

## Related engineering issues

[Desktop media lifecycle #273](https://github.com/BerryUIKI/Cuevell/issues/273) and [Omera integration research #574](https://github.com/BerryUIKI/Omera/issues/574) are tracked separately. Keep small signed commits and push each tested increment. Do not mix work from other agents or publish private infrastructure details.
