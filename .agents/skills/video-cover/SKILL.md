---
name: video-cover
description: Video cover and thumbnail creation workflow for AI self-media. Use when Codex needs to design or revise a cover from a talking-head frame, person reference, title copy, topic, or visual references; create 16:9, 3:4, and/or 4:3 covers; cut out the person; generate or composite a topic-matched premium AI/business background; fix person/background integration, hair-edge cleanup, blue backplates, text safe-area, borders, outlines, or export files to the final product folder.
---

# Video Cover

## Workflow

Use the imagegen skill when creating or transforming bitmap visuals. For deterministic compositing, use local image tools such as PIL after assets exist.

1. Gather title copy, video topic, target ratios, task image/person reference, style references, and final output folder.
2. Analyze the reference style: typography, contrast, background mood, person placement, sticker labels, color accents, and whether the platform needs inspection-friendly realism.
3. If a task image is provided, use it as the person/main visual source by default. Do not extract a video frame unless the user explicitly asks for a frame or no suitable task image exists.
4. Cut out only the person from the task image or approved frame. Do not keep the original room/background unless the user asks.
5. Generate or choose a topic-matched background. It should support the video's story and not look like a generic stock image.
6. Compose a high-contrast thumbnail with a clear first-read headline and supporting label.
7. If the user asks for a new ratio during iteration, export that ratio in the same pass as the existing final ratios unless they explicitly want only one format.
8. Export only JPG files as user-facing final deliverables unless the user explicitly requests PNG. Copy final JPG files into the dated product folder: `<用户主目录>/AI自媒体/成品/YYYYMMDD`, using local current date format such as `20260623`. Create the folder if it does not exist. On macOS `<用户主目录>` is normally `/Users/<用户名>`; on Windows it is normally `C:\\Users\\<用户名>`. If that AI self-media folder does not exist, ask the user for the final output folder rather than assuming a different location.
9. Show the final JPG previews in the response.

## Input Rules

- Treat files in the user's dated material folder as authoritative. For folders with a video, a task image, and a script/doc, use the task image for the person/main visual and the script/doc for title copy.
- Do not pull a talking-head frame from the video when a task image is present. The video is supporting context unless the user asks for a frame.
- If multiple task images exist, inspect them and choose the cleanest person/reference image unless the user specified one.

## Cutout Rules

- Remove the original room/background from the person cutout. For today's preferred style, a natural edge is better than a hard sticker look.
- Do not add a black outline around the person unless the user asks for sticker style.
- When refining the cutout, protect the face, hand, main hair mass, and shirt/body shape. Clean background leakage by lightly tightening edge alpha and despilling beige/gray wall remnants into dark hair/shirt tones.
- If one edge looks good, use it as the visual standard for other edges: clean top, right, upper-right, and left sides to a similar level without over-cutting hair or shoulder shape.
- Avoid over-aggressive cleanup that creates holes in hair, removes forehead/hairline detail, or cuts a visible chunk from the shoulder.
- Treat the upper-right hair area as a common failure point. Inspect it at full size and on every exported ratio; tighten leakage there without flattening the hair silhouette.
- Remove low-alpha rectangular remnants from the cutout, especially around the torso and lower edge. If a pasted person creates a ghost rectangle or hard screenshot base, clean the alpha or feather the person bottom until the background shows through naturally.
- Do not solve cutout leakage by hiding it under a black sticker outline, thick glow, or large opaque block unless the user explicitly asks for sticker style.

## Style Rules

For cinematic business/AI thumbnails like today's task:

- Use a dark, dramatic background with money, code, app UI, city/night work, documents, or product cues that match the story.
- Use large, bold Chinese title text with strong shadow/stroke for readability.
- Keep the core title fully inside the safe area. Count the longest line before export.
- Use one small red/yellow sticker label only when it increases click clarity.
- Keep the person natural. Do not add a black outline around the person unless the user explicitly asks for sticker style.
- Do not add a white outer border around the whole image unless the user explicitly asks.
- Avoid obvious AI artifacts, warped hands/faces, nonsense text, fake UI gibberish in important areas, or overly smooth generated-background gloss.

For high-end AI/business covers, especially when the user provides MY AI Squad / tech thumbnail references:

- Prefer a premium black/navy tech base with one controlled accent family: cyan/blue with a small lime-green highlight. Avoid cheap red/yellow collision palettes unless the reference or user asks for it.
- Make the background useful, not decorative clutter: show a topic-matched structure such as product matrix nodes, AI workflow graph, real product names, revenue cards, founder/playbook labels, or a single hero device/UI motif. Do not fill the background with unrelated money stacks, luxury cars, random city lights, generic dashboards, or unreadable UI noise.
- Keep information density organized: large headline first, person second, then 2-5 meaningful background data points. If the background element cannot be explained in one sentence from the script, remove or fade it.
- Do not make the premium tech background too empty. In the reference style, roughly 40%-60% of the non-title/non-person area should contain low-contrast but visible story information such as growth charts, product cards, AI nodes, revenue callouts, founder timeline, or product ecosystem lines.
- Do not replace a useful generated or selected background with a blank dark-blue field. If the background already contains relevant story cues such as basement origin, product dashboard, growth graph, laptop/UI, or AI-product matrix, preserve those cues and tune them instead of covering them.
- Keep key background information visible outside the person's silhouette. It is fine for decorative lines to pass behind the person, but important charts, labels, numbers, and product names should not be hidden by the cutout.
- Use strong Chinese display typography with premium contrast: large white title, tight black/deep-navy stroke, subtle cyan glow, and one lime/cyan accent line. Avoid bloated shadows, thick sticker outlines, and mixed colors on every line.
- Use a complete Chinese font and visually check for tofu/missing-glyph boxes before delivery. If any Chinese character renders as a square/box, switch fonts and re-export.
- Place the person on the side with a dark pocket behind hair/shoulders so cutout edges stay clean. Use a soft cyan rim light or matte shadow only; do not use a hard sticker outline unless explicitly requested.
- Do not place a visible rectangular panel, glass frame, or blue backplate directly behind the person. If the cutout needs separation from the background, use broad feathered gradients, environmental shadow, soft rim light, depth haze, or scene lighting that blends continuously into the whole background with no hard vertical/horizontal edges.
- Do not fix person/background integration by covering a useful topic-matched background with a flat dark-blue wash, blank matte field, or full-screen overlay. Preserve the valuable background content, and only use targeted feathered shadows, local contrast, color grading, or light haze where the person actually needs blending.
- For this premium reference style, concise title stacking is better than literal long-copy wrapping. Preserve the core hook from the script, but tighten line breaks so the first read is strong and uncluttered.
- If the cover starts to look plastic, do not keep adding vector HUD panels. Switch to a textured cinematic or photoreal background, then add only a few exact local text/data overlays. Blend the person with color grading, environmental shadow, bottom fade, and subtle rim light so the cutout feels inside the scene.
- When using reference images, borrow hierarchy and finish quality rather than copying the literal background. If the user says not to reference a background, create a new topic-matched background while preserving the reference's typography, density, contrast, and premium feel.

## Background And Integration Rules

- Background relevance comes before decoration. For AI + business + one-person-company topics, prefer visible story objects such as SaaS dashboards, growth charts, product matrices, founder timeline, payment/revenue cards, laptop/workbench, basement-to-scale visual contrast, or AI workflow nodes.
- Avoid background extremes: not empty, not cluttered, not plastic HUD soup, and not a generic tech wallpaper. The background should read as a meaningful scene even before text is added.
- Keep the person embedded in the scene: match color temperature, contrast, grain, and black levels; add a soft environmental shadow; use subtle rim light only where the scene lighting supports it; feather the lower body into foreground haze when needed.
- Never put a hard rectangle, blue glass panel, or opaque matte behind the person. If separation is needed, use an oval or radial feathered pocket, local darkening, or depth haze with no visible straight edges.
- Do not let the person or integration effects hide the background's main story cue. If the person covers an important chart/product/device, reposition, crop differently, or move that cue into a visible area.
- After any revision requested by the user, inspect all exported ratios again. A fix that works in 16:9 may create a head/text collision, cropped title, hard body edge, or empty background in 3:4 or 4:3.

## Layout Rules

- 16:9: Make the person and title readable at YouTube/mobile thumbnail size. Keep a margin around text and avoid cropping numbers.
- 3:4: Build a vertical poster-style cover. Stack title and person with enough breathing room; keep the face clear and avoid title/person collision.
- 4:3: Preserve the same first-read hierarchy as 16:9 while checking that the person does not crowd the title or hide the background's key story objects.
- If the person is on one side, let the title dominate the opposite side.
- If the person is lower-half in a vertical cover, keep badges and chips away from the face.
- Do not let text, money numbers, or stickers run off-canvas.

## Text Rules

- Preserve user copy exactly unless there is an obvious typo and the user approves a correction.
- For multi-line copy, make each line fit independently.
- Use simplified Chinese typography suitable for social media thumbnails.
- Do not add extra explanatory text when the title already carries the hook.

## Verification

Read [references/export-checklist.md](references/export-checklist.md) before final response.

Minimum checks:

- Open the generated images visually.
- Confirm dimensions match the requested ratios, commonly 1920x1080 and 1440x1920.
- Confirm no unwanted person outline, whole-image border, cropped title, cropped numbers, or leftover screenshot edge.
- Confirm the background remains visible and story-relevant after person blending; the fix must not reduce it to a blank dark-blue wash.
- Confirm there is no visible rectangular blue backplate, glass panel, hard matte, ghost rectangle, or straight-edged alpha remnant behind or below the person.
- Confirm hair edges, especially the upper-right area, are clean without missing hairline/forehead/shoulder detail.
- Confirm all requested ratios were regenerated after the latest revision, not only the ratio being viewed.
- Copy final JPG files to the requested final/output folder. Do not leave PNGs in the final dated product folder unless the user explicitly requested PNG.

## Delivery Path

Default to the user's AI self-media product folder:

```text
<用户主目录>/AI自媒体/成品/YYYYMMDD
```

Use an 8-digit local date with no separators. For example, on 2026-06-23, put outputs under:

```text
<用户主目录>/AI自媒体/成品/20260623
```

Keep working assets in a cover or project folder as needed. User-facing final files in the dated product folder should be JPG-only by default; PNGs are only for temporary working assets or explicit user requests.
