# Video Cover Export Checklist

## Visual QA

- Person is cut out cleanly and does not include the original background.
- Hair/shoulder edges look natural; no black stroke unless requested.
- Top, right, upper-right, and left person edges are similarly clean. Tighten edge alpha lightly and protect face, hairline, hand, and shoulder shape.
- No outer white border unless requested.
- No screenshot UI remnants, thin bottom lines, or accidental frame edges.
- Background matches the actual video topic.
- Image does not look obviously AI-generated.

## Text QA

- Main title is fully visible and inside safe margins.
- Long numbers such as "400 万" or "$4,000,000" are not cropped.
- Text does not cover the face.
- Supporting labels do not duplicate obvious icon/card text.
- User names and copy are exact.

## Export QA

Recommended final sizes:

- 16:9: 1920x1080
- 3:4: 1440x1920 as a high-resolution master, or 1080x1440 for a smaller upload-safe copy

Use commands like:

```bash
python3 - <<'PY'
from PIL import Image
for p in ["cover_16x9.jpg", "cover_3x4.jpg"]:
    im = Image.open(p)
    print(p, im.size, im.mode)
PY
```

Save JPG for final delivery. Do not keep PNGs in `<用户主目录>/AI自媒体/成品/YYYYMMDD` unless the user explicitly requests them. On macOS `<用户主目录>` is normally `/Users/<用户名>`; on Windows it is normally `C:\\Users\\<用户名>`. Working PNGs may stay in a temporary cover/work folder.
