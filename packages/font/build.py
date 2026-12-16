# /// script
# requires-python = ">=3.11,<3.15"
# dependencies = [
#   "fonttools==4.69.1",
#   "skia-pathops==0.9.2",
#   "brotli==1.2.1",
#   "zopfli==0.4.3",
# ]
# ///
"""Turn the standard 24-unit controls into unhinted, monochrome glyphs."""
from io import BytesIO
from pathlib import Path
import json
import sys

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.cu2quPen import Cu2QuPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont
from fontTools.ttLib.tables._g_l_y_f import flagOverlapSimple
import pathops

EM = 2400
ASCENT = 2100
EPOCH = 2082844800  # 1970-01-01 measured in seconds since 1904, per OpenType.


def outline(d):
    path = pathops.Path()
    # Expand in font units. The stroker's tolerance in a 24-unit space can
    # round a small circle into a squarish shape or leave a pinhole.
    scale = EM / 24
    parse_path(d, TransformPen(path.getPen(), (scale, 0, 0, scale, 0, 0)))
    # Preserve independent strokes with nonzero winding. A boolean union
    # can drop a branch at coincident endpoints (the recycle arrows).
    ink = pathops.Path()
    parts = list(path.contours)
    for part in parts:
        part.stroke(1.6 * scale, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
        part.convertConicsToQuads(0.1)
        part = pathops.simplify(part, keep_starting_points=False, clockwise=False)
        ink.addPath(part)
    path = ink
    left, top, right, bottom = path.bounds
    if not (0 <= left < right <= EM and 0 <= top < bottom <= EM):
        raise ValueError(f"Out of bounds: {path.bounds}")
    pen = TTGlyphPen(None)
    quadratic = Cu2QuPen(pen, max_err=0.25)
    path.draw(TransformPen(quadratic, (1, 0, 0, -1, 0, ASCENT)))
    glyph = pen.glyph()
    if glyph.numberOfContours <= 0:
        raise ValueError("Empty glyph")
    # A TrueType side bearing is relative to the control box. A curved
    # contour can extend its control points well beyond the visible ink.
    if len(parts) > 1:
        glyph.flags[0] |= flagOverlapSimple
    glyph.recalcBounds(None)
    return glyph, glyph.xMin


def build(folder, data):
    glyphs = {".notdef": TTGlyphPen(None).glyph()}
    metrics = {".notdef": (EM, 0)}
    mapping = {}
    for name, code, d in data["icons"]:
        try:
            glyph, left = outline(d)
        except Exception as exc:
            raise ValueError(f"Cannot outline {name}") from exc
        glyphs[name] = glyph
        metrics[name] = (EM, left)
        mapping[code] = name
    builder = FontBuilder(EM, isTTF=True)
    builder.setupGlyphOrder(list(glyphs))
    builder.setupCharacterMap(mapping)
    builder.setupGlyf(glyphs)
    builder.setupHorizontalMetrics(metrics)
    builder.setupHorizontalHeader(ascent=ASCENT, descent=ASCENT - EM, lineGap=0)
    builder.setupOS2(sTypoAscender=ASCENT, sTypoDescender=ASCENT - EM,
                     sTypoLineGap=0, usWinAscent=ASCENT, usWinDescent=EM - ASCENT,
                     fsType=0, sxHeight=1200, sCapHeight=ASCENT)
    version = data["version"]
    builder.setupNameTable({
        "familyName": "notinferred Icons",
        "styleName": "Regular",
        "fullName": "notinferred Icons Regular",
        "psName": "notinferredIcons-Regular",
        "uniqueFontIdentifier": f"notinferred-icons-{version}",
        "version": f"Version {version}",
        "licenseDescription": "AGPL-3.0-only",
        "licenseInfoURL": "https://github.com/notinferred/icons/blob/main/LICENSE",
        "vendorURL": "https://icons.notinferred.com/",
    })
    builder.setupPost()
    builder.font["head"].created = builder.font["head"].modified = EPOCH
    builder.font.recalcTimestamp = False
    for flavor in (None, "woff", "woff2"):
        stream = BytesIO()
        builder.font.flavor = flavor
        builder.font.save(stream)
        payload = stream.getvalue()
        with TTFont(BytesIO(payload)) as check:
            if check.getBestCmap() != mapping or len(check.getGlyphOrder()) != len(mapping) + 1:
                raise ValueError("Font character map mismatch")
            for name in mapping.values():
                shape = check["glyf"][name]
                if shape.numberOfContours < 1 or check["hmtx"][name] != (EM, shape.xMin):
                    raise ValueError(f"Invalid glyph for {name}")
        (folder / ("icons." + (flavor or "ttf"))).write_bytes(payload)


if __name__ == "__main__":
    build(Path(sys.argv[1]), json.load(sys.stdin))
