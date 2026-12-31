# Canvas · Desktop interaction study 01

Open [the offline study](index.html) in Edge. The initial theme follows the system. No server, account or model is required.

## Review path

1. [Board](board.png) — Drag to select, Shift-click to add to selection, hold Space to pan, and use the zoom controls to fit. Use Tab from the board for Focus, F11 for an immersive layout, and Escape to return. Fine wheel deltas approximate trackpad panning.
2. [Inspector](inspector.png) — Select a picture and inspect its position or change dimensions. The bottom composer previews a Prompt or Agent action. Confirm to place another fixed sample without moving originals.
3. [Frame](frame.png) — Select two objects, choose Frame selection and open Layers. Move a grouped selection together. Use the bookmark rail to create a snapshot or reset the sample. Browser storage retains the layout and one manual snapshot where supported. Undo and redo are session-only.
4. [Lineage](lineage.png) — Select a picture and press L. Explore the illustrated four-step family and extract a workflow. Returning preserves the board.
5. [Workflow](workflow.png) — Cycle through three densities, simulate a step or the entire graph, or try saving a personal tool name. Graph edges and node recipes are fixed examples.
6. [Mask editor](mask.png) — Double-click an image to browse, compare or draw a mask. Review the proposed edit before placing a sample. The mask is temporary.

## Approved direction and limits

Canvas supports creation without wiring. The product should offer contextual lineage plus full history, independent workflows, pinned asset revisions, explicit version updates, and opt-in Frame context. Keep local undo, document recovery and generation provenance distinct. Paid planning and execution require scoped budget authority separate from action approval.

The prototype exercises layout and navigation. It does not persist real lineage, execute tools, transform pixels, export files, or provide production crash recovery. The sample tool saves only its name. Production shortcuts, local relationship overlays, version stacks, graph authoring, progressive resolution and performance at 1,000 or 5,000 objects need engineering validation.

Run `python review.py` with Playwright and Edge installed to replay the interaction checks and regenerate the six screenshots in a fresh browser context.
