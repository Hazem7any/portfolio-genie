# UX/UI design evidence and gaps

## Design thinking approach
Problem: manual HTML portfolio building is difficult for beginners. Users need guidance, clear preview, accessible responsive controls and attractive selectable themes. User journey: arrive → select theme → enter details → add projects → optionally get AI suggestions → review → export.

## Personas (proposed artifacts for review, not claimed to be user interviews)
- **Persona A — Junior software developer:** Wants to feature public coding projects and GitHub; knows GitHub but not design; cares about readability and proof of real skills.
- **Persona B — Creative freelancer:** Has portfolio screenshots and different disciplines; prefers manual entries and galleries, uses AI for copy clarity, values template customization.
- **Persona C — Evaluator/recruiter (visitor, not editor):** Wants readable summary, real project links, contact details, fast loading and accessibility.

## UX principles
- Five-step builder with live preview and distinct themes.
- Never silently replace human-written AI fields; proposals are editable and require applying.
- Support Arabic/English and dark/light themes.
- Preserve project images/gallery order and appropriate links.
- Avoid forced motion for visitors who prefer reduced motion.
- Maintain contrast, keyboard accessibility and logical heading order.
- Distinguish browser-local draft from server-saved account data.

## Current-state low-fidelity wireframes (reconstructed from implemented layout)
These are present-state design artifacts, not historical proof of interviews or earlier Figma work.

```text
HOME
+----------------------------------------------------------+
| Brand | Home | Features | How | Themes | AI | AR | Mode |
|                       Hero + two CTAs                    |
|                    Three portfolio examples              |
|                   Moving process ticker                  |
| Features / Steps / Theme gallery / AI / CTA / Footer     |
+----------------------------------------------------------+

BUILDER — DESKTOP
+-----------------------------+----------------------------+
| Five-step progress          | Live preview / Hide/Expand |
| Theme / Profile / Projects  | Desktop / Tablet / Mobile  |
| About & Experience / Review | Actual portfolio viewport  |
| Active step fields          | Single internal scroll     |
| Back / Next or Download     | Download portfolio         |
+-----------------------------+----------------------------+

BUILDER — MOBILE
+-----------------------------+
| Edit | Preview              |
| Current step OR viewport    |
| Back / Next / Download      |
+-----------------------------+
```

## Wireframe evidence requirement
Earlier academic PDFs may describe wireframes, but original hand-drawn/Figma wireframes and iteration screenshots have not been verified in this packaged source. For a credible design-thinking record, add: (1) initial low-fi homepage flow, (2) builder five-step layout, (3) preview frame and mobile layout, (4) dated comparison to final UI, (5) feedback and change rationale. Do NOT label final product screenshots as prior wireframes without evidence.

## UI testing checklist
Mobile 360/390/440; desktop 1280/1440; English and Arabic; keyboard tab; dark/light; 8 theme exports; no horizontal overflow; browser prefers-reduced-motion; color contrast and semantic headings. Save screenshots with test identifiers from FINAL_QA_MATRIX.md.
