---
name: video-edit
description: Remotion-based talking-head video editing workflow for AI self-media videos. Use when Codex needs to cut or rebuild a 16:9 or 9:16 talking-head video with dynamic overlays, b-roll, captions, source cards, safe-area layout, keyword-timed animations, local editable Remotion Studio, final 1080p+ render, or fixes for overlapping/off-screen video materials.
---

# Video Edit

## Workflow

Use the Remotion skill first for Remotion-specific rules. If captions, ffmpeg, images, or timing are involved, read the relevant Remotion rule files before editing.

1. Gather inputs: raw video, transcript with timecodes, reference screenshots/videos, platform ratio, output directory, and any forbidden text or icons.
2. Before timing any overlay, extract or obtain a timestamped transcript from the actual source video. Treat script/docx copy as planning context only unless it is already a verified, timestamped transcript of the exact video.
3. Inspect existing project structure before editing. Prefer the current Remotion project's patterns, components, assets, and naming.
4. Build a cue map from the timestamped transcript before touching visuals. Include exact times for money numbers, product names, lesson headings, examples, proof points, and CTA.
5. Build or update overlays from the cue map. Time each visual to the spoken keyword, not to the section title or written script alone.
6. Use a safe layout system before adding visual richness. Keep the speaker visually dominant and reserve side columns for materials.
7. Render still frames at risky timestamps before full export. Check the actual rendered mp4 after export.
8. Start Remotion Studio when the user asks for a local editable version and provide the local URL.
9. Copy the final mp4 into the dated product folder: `<用户主目录>/AI自媒体/成品/YYYYMMDD`, using local current date format such as `20260623`. Create the folder if it does not exist. On macOS `<用户主目录>` is normally `/Users/<用户名>`; on Windows it is normally `C:\\Users\\<用户名>`. If that AI self-media folder does not exist, ask the user for the final output folder rather than assuming a different location.

## Transcript-First Cue Map

For talking-head edits, always create or infer a cue map from the actual audio before layout work:

- Extract the real video transcript with timestamps whenever the raw video exists. Do not rely on a docx/script as the timing source.
- Convert transcript events into a cue map such as: `2.04 月入10万美金`, `30.88 ShipFast`, `32.69 CodeFast`, `33.88 LogoFast`, `45.18 去年进账100万美金`.
- Use the cue map for every overlay start time. If a product, number, card row, chart, screenshot, or proof point is not yet spoken, it should not be visible.
- Treat each row inside a visual as its own timed asset. A section card or HUD can enter early, but its internal claims must reveal one by one at their spoken cues.
- When the transcript differs from the written script, the transcript wins. Remove or rewrite visuals for ideas that are not actually spoken.
- For revenue or money claims, record both value and unit in the cue map: monthly, annual, one-time payment, MRR, ARR, or total revenue. Never swap units.

## Layout Rules

For 16:9 talking-head videos with the speaker centered, prefer the proven layout from this project:

- Use one left-side main slot at a time for the current idea.
- Use right-side support slots for b-roll/source cards, normally no more than two vertical bands.
- Keep materials fully inside the 1920x1080 canvas. Do not let large numbers, cards, images, badges, or subtitles run off-screen.
- Avoid overlap by construction. If two elements would share a band, sequence them instead of stacking them.
- Do not put important overlays over the speaker's face or the subtitle band.
- Let prior materials remain only when they are still readable and occupy separate slots.
- When a new material would cover old text, either move it to an empty slot or fade the old material out first.
- Design the left side as the main information layer and the right side as proof/source support. Avoid making both sides equally dense at the same time.
- Keep the subtitle band clear. If the source video already has subtitles, treat the lower center as unavailable for overlays.
- Avoid top-left duplication: do not show both a persistent lesson badge and a large HUD title with the same number/section label.

## Visual Style Rules

For polished AI self-media edits, avoid making every material a glass card with rows inside. Use a more premium HUD/information-layer style by default:

- Prefer left-side layered information: large Chinese title, small uppercase English/Chinese kicker, neon underline, short subline, and timed supporting elements.
- Use cards sparingly. Reserve framed cards for real screenshots, source materials, CTA blocks, or compact proof modules; do not wrap every idea in a big rounded rectangle.
- Replace list-card layouts with mixed visual forms: big typography, icon docks, signal rows with only left rules/underlines, data strips, mini panels, timelines, flow nodes, equations, and lightweight terminal/source frames.
- Keep existing good animations such as count-ups, pop-ins, staggered row reveals, and subtle screenshot drift, but apply them to the HUD elements rather than forcing everything into a card.
- The left side can carry more information than before, but it must still breathe: use strong hierarchy, short labels, and negative space instead of dense paragraphs.
- Match the reference aesthetic when asked for a more advanced look: tech/HUD, neon cyan/green/amber accents, bold white Chinese headlines, small bilingual metadata, and thin glowing lines.

### Preferred HUD Pattern

Use this visual hierarchy for most concept sections:

1. Small metadata line: uppercase English plus optional Chinese, e.g. `MOVE 01 · DISTRIBUTION`, `PORTFOLIO LINE`, `PUBLIC TRUST`.
2. Thin neon vertical tick and underline.
3. Large bold Chinese headline, usually 2 lines, with one important word in accent color.
4. One short subline only if it adds meaning.
5. Supporting elements below: icon dock, signal rows, mini panels, timeline, equation, or data strips.

Good reusable component ideas:

- `HoloTitle`: kicker + neon underline + large Chinese title + optional subline.
- `SignalRows`: staggered rows with only a left rule, underline, translucent gradient, and short labels. This replaces bulky list cards.
- `IconDock`: 2-5 circular neon icons for roles, products, skills, or actions.
- `MiniPanel`: small proof or formula module, not a giant card.
- `SourceShot`: real product/source screenshot in a lightweight frame with subtle drift; use for proof, not decoration.
- `ProductPills` / data strip: compact revenue or product metrics using thin rules and colored text, not a big boxed table.

Avoid this default look unless specifically requested:

- One large rounded rectangle containing every line of information.
- Multiple glass cards stacked vertically on the same side.
- A card that appears and immediately reveals all rows, chips, claims, or examples.
- Decorative UI that explains nothing or feels like generic sci-fi filler.

### Section Treatment Examples

When editing business/AI case-study videos, use these patterns:

- Hook metric: large count-up number only after the spoken money cue; label must include the spoken unit such as `月入十万美金` or `去年进账一百万美金`.
- Origin story: `HoloTitle` with place/time + `SignalRows` for dated milestones such as basement, first email, first payment, proof moment.
- Product matrix: big title like `产品矩阵`; reveal product rows only when each product name is spoken; show product screenshots on the right when each product is named.
- Funnel/ecosystem: do not show the whole funnel at once. Reveal each node or row when the speaker says free entry, paid product, ecosystem, or portfolio hedge.
- Lessons/moves: use one big HUD title per lesson and reveal supporting signals one by one. Do not also add a separate lesson badge if the HUD title already carries the lesson number.
- Skill stacking: use bars, columns, icons, or equation-style visuals rather than a text list.
- Failure/trust section: use warning/trust color language and a timeline or signal rows; avoid sensational visuals that are not supported by the speech.

## Preset Style: 一文同学科技编辑暗纹风 (Ep26 Validated)

When the user asks to reuse "上一条/第26期动效风格", "科技编辑暗纹风", or "一文同学默认口播动效" (or starts a new talking-head edit without specifying another visual style), load and follow [references/ep26-tech-editorial-style.md](references/ep26-tech-editorial-style.md). Core invariants:

- Dynamic opposite-scrolling `一文同学 ORIGINAL` dark charcoal (`#101216`) watermark background (no purple-blue AI cliché gradients).
- Orthogonal-only `FloatingModule` drift (`translate3d` only; **never** animate per-frame `rotateX/Y/Z` on thin borders to avoid jagged shimmer).
- Behind-person kinetic typography layered under RVM transparent `.webm` foreground cutouts, with Chinese glyphs flanking the speaker's measured head/shoulder silhouette (never hidden centered behind the face).
- Dynamic camera-tracked showcase windows paired with `SideVerticalRail`; prefer pure 3D glass icon pop-out (`DualIconStageC`) over cartoon/toy mascots.
- Circular/rounded speaker PiP must calibrate face center from mid/late frames and include `clipPath` + `WebkitMaskImage` + `translateZ(0)` to prevent square canvas bleed-through.
- Vocal-EQ-carved rhythmic BGM with dynamic speech ducking (`0.14` / `0.22`) and beat-synced transient SFX; split `<Video>` (preview) vs `<OffthreadVideo>` (render) for Remotion 4.0 GPU 4K30 stability.

## Timing Rules

Make overlays match the spoken words:

- The actual video transcript timecodes are the source of truth. Do not time materials from a Word/script file when the video audio exists.
- If a section says "感悟 1 是 A, B, C", reveal A when A is spoken, B when B is spoken, and C when C is spoken.
- For cards with multiple rows, chips, bullets, numbers, or examples, reveal each internal item at its own spoken cue. Do not show all rows at card entry.
- Do not reveal future products, claims, examples, or outcomes before the speaker says them. Product/source screenshots should appear when the product is named or the source claim is spoken.
- Match money metrics exactly to the spoken unit and timing. For example, do not swap monthly revenue and annual revenue; if the audio says "月入十万", show monthly $100K, and if it says "年入百万/去年进账100万", show annual $1M.
- Use the transcript timecodes as the source of truth, then verify by previewing frames.
- Keep material changes frequent enough to feel alive, but never so fast that text cannot be read.
- For list reveals, stagger chips or rows by the actual phrase timing.
- If an overlay container enters before all its internal details are spoken, hide future details rather than showing them dimly with readable text.
- Source screenshots should appear no earlier than the named product/source cue and should disappear or give way before the next screenshot in the same slot.
- When a spoken section has 5-6 internal claims, prefer a single HUD title plus row-by-row reveal. Do not compress them into a dense paragraph.

## Material Rules

Use rich but relevant materials:

- Prefer real product screenshots, article/source screenshots, app UI, charts, b-roll photos, and simple data visualizations that match the current spoken point.
- Use web search or generated images only when they improve relevance. Avoid images that look obviously AI-generated.
- Do not add unnecessary labels if the icon/card already explains itself.
- Remove user-forbidden elements such as handles, follow badges, or misspelled names.
- Keep Chinese names exact. In this project, use "子昂", not "紫昂".
- For product intro sections, make sure every named product has matching material when possible. If the audio names ShipFast, CodeFast, and LogoFast, include LogoFast too.
- Do not show unrelated proof materials just because they exist in the folder. A screenshot must support the current spoken point.
- If web-sourced or local product material is missing, search for or create a relevant support asset before settling for a generic placeholder.

## Verification

Read [references/qa-checklist.md](references/qa-checklist.md) before final export or after fixing layout complaints.

Minimum checks:

- Confirm that a timestamped transcript from the actual video exists and that overlay cue times came from it.
- Confirm there is a cue map for all money metrics, product names, section headings, and proof screenshots.
- Check for visual spoilers: no card row, product screenshot, money number, or conclusion appears before its spoken cue.
- Check metric-unit matching, especially monthly vs annual numbers.
- Check product-material coverage: all named products in a product-intro sequence have a corresponding screenshot or deliberate visual treatment.
- Check visual sophistication: the edit should not be dominated by repeated rounded glass cards with text rows. Use HUD titles, icons, signal rows, data strips, or lightweight frames.
- Check duplicate section labels: do not stack old lesson badges on top of new HUD headings.
- Run TypeScript/lint if available.
- Run a static overlap/time-slot check if the project has one, or create a small script for risky timelines.
- Render still frames at every risky timestamp: opening hook, large money numbers, dense list reveals, lesson badges, b-roll cards, closing CTA.
- Create a contact sheet of rendered stills from the risky timestamps and visually inspect it before asking the user to review.
- Extract frames from the final mp4 after render. Do not rely only on Remotion stills.
- Confirm final video is at least 1080p.
- Run a domestic-platform compliance and privacy pass across audio, subtitles, screen recordings, and motion-graphic cards: remove/rewrite proxy or network-node/VPN wording and blur personal emails or sensitive credentials.

## HUD Redesign Completion Standard

When a video has been upgraded from card-list visuals to the premium HUD/information-layer style, the completion state should include all of the following:

- The visual presentation is no longer dominated by "glass card + text rows." It uses large HUD titles, English kicker metadata, glowing thin lines, icon docks, signal rows, data strips, lightweight screenshot frames, timelines, or flow nodes.
- The previously fixed transcript timing remains intact. The HUD redesign must not break the rule that visuals appear only when the corresponding words are spoken.
- The local Remotion Studio preview is the primary review artifact. Provide the Studio URL and ask the user to inspect it before final export.
- The `video-edit` skill should be updated with any new durable visual/timing rule discovered during the redesign, so the user does not need to repeat the same correction next time.
- Generate key stills or a contact sheet after the HUD redesign and inspect it for hierarchy, overlap, subtitle clearance, and whether the left side feels information-rich but not cramped.
- In the handoff message, explicitly summarize the new visual language, for example: "changed from glass card lists to HUD information layers with large titles, English kickers, glowing lines, icon docks, signal rows, data strips, and lightweight source frames."

## Preview-First Rule (Web Playback Only — Never Export on Preview)

Whenever the user asks for a preview of any kind (including a 30s/60s style preview, rough-cut preview, timing/overlap/spoiler fix review, or local inspection), **do NOT render or export an mp4 video file**. Only ensure the composition plays smoothly in the browser via local Remotion Studio and provide the local URL. Render and export a video file only after the user approves the web preview and asks for final export.

If a render is accidentally created inside the working project, remove or ignore it and never copy it to the final product folder or present it as final. Keep the Remotion Studio web playback URL as the sole review artifact during preview stages.

## Marc Lou Case Study Lessons From 2026-06-27

These are reusable editing lessons from the Marc Lou product-matrix edit:

- The first serious pass failed because visuals were timed from the script instead of the actual audio. The fix was to transcribe the raw video and build a timestamp cue map first.
- The opening cue said monthly $100K, while the middle cue said annual/last-year $1M. The fix was to bind metric value, unit, and time together instead of treating money numbers as interchangeable.
- Product materials must match the spoken list. ShipFast and CodeFast were present, but LogoFast was missing from the product intro; the fix was to add LogoFast material exactly when LogoFast was spoken.
- Card rows are also timed materials. Product rows, lesson rows, and proof rows should pop at their own spoken phrases, not all at card entry.
- Overlap must be prevented by slot sequencing, not by hoping the layout looks okay. Maintain a simple overlap-check script or equivalent table for left/right slots.
- The more premium version used HUD composition: `HoloTitle`, `SignalRows`, `IconDock`, `MiniPanel`, data strips, and lightweight source frames. This should be the default direction for AI/business case-study edits.
- Reference aesthetic: bold white Chinese headline, neon cyan/green/amber accent, thin glowing lines, small uppercase English metadata, sparse but information-rich left side, real source proof on the right.
- Keep existing animation strengths: count-up metrics, pop-in icons, row-by-row reveal, subtle screenshot drift, and fade-out holds.
- Final review should be a local Remotion Studio preview plus key still/contact-sheet inspection. Export final mp4 only after user approval.

## Delivery Path

Default to the user's AI self-media product folder:

```text
<用户主目录>/AI自媒体/成品/YYYYMMDD
```

Use an 8-digit local date with no separators. For example, on 2026-06-23, put outputs under:

```text
<用户主目录>/AI自媒体/成品/20260623
```

Keep generated working files in the Remotion project as needed, but the user-facing final mp4 must be copied into the dated product folder.
