# Desktop 1.0 engineering handoff

Open [the connected study](index.html) from a checkout. Use the [design guide](product.html) for intent and the [application milestones](https://github.com/BerryUIKI/Cuevell/milestones) for implementation status. The simulation never grants real authority.

## Navigation and local drafts

| Product surface | Implementation boundary | Review |
| --- | --- | --- |
| Home | HomeView presents Chat, Canvas and Agent. Native remains accessible from NavRail. The Agent route stays `#/work`. | [#286](https://github.com/BerryUIKI/Cuevell/pull/286) |
| Agent | WorkView holds one unsent brief in window memory. Navigate away and return. Reload clears it. No submission, durable history or execution. | [#287](https://github.com/BerryUIKI/Cuevell/pull/287) |
| Models and Settings | NavRail opens the existing hub. SettingsView filters the seven implemented sections. Search does not yet index individual controls. | [#288](https://github.com/BerryUIKI/Cuevell/pull/288) |

## Production gaps and verification

| Area | Next evidence | Tracking |
| --- | --- | --- |
| Library | TemplatesView needs a versioned registry. Exercise selected-media transfer and missing originals alongside the media lifecycle work. | [#279](https://github.com/BerryUIKI/Cuevell/issues/279) |
| Chat, Canvas and Native | Round-trip one real asset with prompt, dimensions and references intact. Check unrelated threads after every transfer. | [#280](https://github.com/BerryUIKI/Cuevell/issues/280) |
| Preferences | Complete the twelve sections. Restore a validated snapshot and prove secrets and approvals remain excluded. | [#281](https://github.com/BerryUIKI/Cuevell/issues/281) |
| Models | Validate pack manifests, isolation, version conflicts and optional external engines against hardware. | [#282](https://github.com/BerryUIKI/Cuevell/issues/282) |
| Billing | Disconnect the selected payer during a reservation. Block new charges and reconcile the original ledger. | [#283](https://github.com/BerryUIKI/Cuevell/issues/283) |
| Agent execution | Deny an action after approving its budget. Confirm no dispatch or memory leakage across projects. | [#284](https://github.com/BerryUIKI/Cuevell/issues/284) |
| Release | Pin a Windows candidate and collect D01–D09 evidence before requesting release approval. | [#285](https://github.com/BerryUIKI/Cuevell/issues/285) |

Run the frontend typecheck and Vitest suite together after integrating the three application changes. Review the design branches in order from navigation to recovery to the guide. Keep visual approval separate from release acceptance.
