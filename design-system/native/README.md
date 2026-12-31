# Native Generation · Desktop interaction study 01

Open [the prototype](index.html) directly in Edge. Review the [light grid](light.png) and [dark comparison](compare.png). The initial theme follows the OS.

1. Collapse parameters or history to give the image more space. Switch between Grid, Single and Compare. Choose a second batch and move the divider.
2. Select a history thumbnail to inspect it. Only Restore settings replaces the draft. Try an expanded prompt, a template or a session preset.
3. Switch between Generate, Edit and Upscale. Check model compatibility and explicitly assign an Input for Edit or Upscale. The single image slot records a sample or local filename and role only.
4. Run with Ctrl/Cmd + Enter. Compare a local run with Prism or a custom API. Cancel the cloud review or confirm and inspect the new batch.

The catalog, cost and duration are examples. Runs reuse the four fixed coastal samples at their original aspect ratio. No file processing, prompt rewriting, network requests, inference, billing or cross-posting occurs. Reload resets the study. Experiment is a roadmap preview.

Run `python review.py` from this directory with Playwright and Edge installed to check interactions and refresh both screenshots.
