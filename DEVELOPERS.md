# Cuevell 1.0 · Developer guide

## Select the asset

| Placement | File | Check before shipping |
| --- | --- | --- |
| Desktop sign-in and About | assets/logo-primary.svg or logo-reverse.svg | Reserve a quarter of the mark height on all sides. Use reverse on dark surfaces. |
| Compact toolbar | assets/mark-ink.svg or mark-reverse.svg | Reserve 24 CSS pixels or more for the mark. Label the control by its action. |
| Windows executable | assets/cuevell.ico | Check 100%, 125%, 150% and 200% display scaling. |
| macOS artwork | assets/cuevell.icns | Check Finder and Dock at standard and Retina sizes on a target machine. |
| Browser tab | assets/icon-16.png and icon-32.png | Use the supplied small optical cut at 16 px. |
| Large launch artwork | studies/crops-04/03-solid.svg | Treat it as decoration. Keep the readable logo separate. |

For references above with a bare filename, use the same assets directory as the first file. Platform artwork does not imply application support. Never rename a bundle ID, credential namespace or project directory as part of a visual update.

## Web integration

Copy tokens.css with studies/type-01/fonts intact. Keep all three font notices when redistributing. Import the stylesheet once. It uses CSS light-dark(). Supply explicit theme values from the guide for older WebViews.

~~~html
<link rel="stylesheet" href="tokens.css">
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo-reverse.svg">
  <img src="assets/logo-primary.svg" alt="Cuevell" width="180">
</picture>
~~~

Use this snippet for a system-following page. With an explicit app theme, set data-theme="dark" or data-theme="light" on the root and select the logo from that same effective theme. Remove the attribute to follow the system. Use empty alt text when a nearby label already names Cuevell. Keep keyboard focus visible and label status changes in text.

## Handoff checks

1. Verify SHA256SUMS inside the unpacked kit before copying assets. Use the vector masters for new sizes. Preserve their aspect ratio and transparent edges.
2. Test the real background, long translations, CJK fallback, keyboard focus and 200% zoom. Never tint reference media or place campaign graphics behind editable content.
3. Use local fonts and block unexpected network requests during offline tests. Confirm the account and project storage paths have not changed.
4. Record build, operating system, effective theme and screenshot with each integration check. Native installation and print proofs require separate verification.
