# /// script
# requires-python = ">=3.11,<3.15"
# dependencies = ["fonttools==4.69.1", "skia-pathops==0.9.2"]
# ///
"""Expand the selected centerlines, details and clearances into single paths."""
import json
import re
import sys

from fontTools.pens.roundingPen import RoundingPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
import pathops


# Work above Skia's subpixel tolerance when stroking small curves.
S = 64


def shape(d, width=0, dashed=False):
    if not d:
        return None
    p = pathops.Path()
    parse_path(d, TransformPen(p.getPen(), (S, 0, 0, S, 0, 0)))
    width *= S
    strokes = list(p.contours)
    if width:
        p.stroke(width, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4,
                 dash_array=[2 * S, 2.6 * S] if dashed else None)
        p.convertConicsToQuads(.009 * S)
    try:
        return pathops.simplify(p, keep_starting_points=False, clockwise=False)
    except pathops.PathOpsError:
        # Strokes that share a sharp vertex (Gem) can be coincident.
        # Union the expanded subpaths in order, preserving every endpoint.
        if not width or len(strokes) < 2:
            raise
        result = None
        for part in strokes:
            part.stroke(width, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4,
                        dash_array=[2 * S, 2.6 * S] if dashed else None)
            part.convertConicsToQuads(.009 * S)
            result = merge(result, pathops.simplify(part, keep_starting_points=False, clockwise=False))
        return result


def merge(first, other, op=pathops.PathOp.UNION):
    if other is None:
        return first
    if first is None:
        return other
    return pathops.op(first, other, op, keep_starting_points=False, clockwise=False)


def number(value):
    if not value:
        return "0"
    return f"{value:g}".replace("0.", ".", 1) if abs(value) < 1 else f"{value:g}"


class CompactPen(SVGPathPen):
    # Intersections that round to a single point need no drawing command.
    def _qCurveToOne(self, ctrl, endpoint):
        if ctrl == endpoint or ctrl == (self._lastX, self._lastY):
            self._lineTo(endpoint)
        else:
            super()._qCurveToOne(ctrl, endpoint)

    def _closePath(self):
        # A diagonal line after M is an implicit L. In that case the pen
        # still remembers M, but the final command contains coordinates.
        # Drop only a genuinely empty contour, never the last corner.
        if self._commands and self._commands[-1].startswith("M"):
            self._commands.pop()
            self._lastCommand = "Z"
            self._lastX = self._lastY = None
        else:
            super()._closePath()


def outline(item, pen):
    # Match the vector paint order in render.mjs. Expand before transforming,
    # intersect in drawing space and union the foreground modifier last.
    ink = shape(item.get("d"), pen)
    ink = merge(ink, shape(item.get("v"), pen, dashed=True))
    ink = merge(ink, shape(item.get("df")))
    erase = merge(shape(item.get("knock")), shape(item.get("cut"), max(1.8, pen)))
    ink = merge(ink, erase, pathops.PathOp.DIFFERENCE)
    ink = merge(ink, shape(item.get("b"), pen))
    path = CompactPen(None, ntos=number)
    target = RoundingPen(path, roundFunc=lambda n: round(n, 2))
    if "m" in item:
        target = TransformPen(target, item["m"])
    ink.draw(TransformPen(target, (1 / S, 0, 0, 1 / S, 0, 0)))
    text = path.getCommands()
    if not text:
        raise ValueError("Empty drawing")
    return re.sub(r" (?=-)", "", text)


def build(data):
    result = {}
    for key, source in data.items():
        try:
            row = {"regular": outline(source, 1.5), "bold": outline(source, 2)}
            # Simple controls already have a smaller, exact stroke SVG.
            if set(source) != {"d"}:
                row["standard"] = outline(source, 1.6)
            result[key] = row
        except Exception as cause:
            raise ValueError(f"Unable to outline {key}") from cause
    return result


if __name__ == "__main__":
    json.dump(build(json.load(sys.stdin)), sys.stdout, separators=(",", ":"))
