"""Generates the 4 SQI logo concepts as standalone SVG files + a comparison sheet.

Letters are built geometrically (monoline strokes, true circles) so the files
need no fonts. Grid: cap height 100, stroke 14.
Run:  python logo/build_logos.py
"""
import math, os

OUT = os.path.dirname(os.path.abspath(__file__))
NAVY, BLUE, LIGHT, WHITE = "#0f1d30", "#2a528a", "#60a5fa", "#ffffff"
W = 14            # main stroke
H = 100           # cap height
R_Q = 44.5        # Q ring centreline radius (outer edge 51.5 -> slight optical overshoot)
c45 = math.cos(math.radians(45))

def f(v): return f"{v:.2f}".rstrip("0").rstrip(".")

def S(x0, col, w=W):
    r = (H - w) / 4              # two stacked circles on the centreline
    C = x0 + r + w / 2
    yt, yb = w / 2 + r, H - w / 2 - r
    a = math.radians(30)
    sx, sy = C + r * math.cos(a), yt - r * math.sin(a)
    ex, ey = C - r * math.cos(a), yb + r * math.sin(a)
    d = (f"M{f(sx)} {f(sy)} A{f(r)} {f(r)} 0 1 0 {f(C)} {f(H/2)} "
         f"A{f(r)} {f(r)} 0 1 1 {f(ex)} {f(ey)}")
    return f'<path d="{d}" fill="none" stroke="{col}" stroke-width="{w}"/>', x0 + 2 * r + w

def I(x0, col, w=W):
    return f'<rect x="{f(x0)}" y="0" width="{w}" height="{H}" fill="{col}"/>', x0 + w

def ring(cx, col, R=R_Q, w=W):
    return f'<circle cx="{f(cx)}" cy="{f(H/2)}" r="{f(R)}" fill="none" stroke="{col}" stroke-width="{w}"/>'

def handle(cx, col, length=24, w=17, R=R_Q):
    r0 = R + W / 2 - 1
    x1, y1 = cx + r0 * c45, H / 2 + r0 * c45
    x2, y2 = cx + (r0 + length) * c45, H / 2 + (r0 + length) * c45
    return (f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{col}" '
            f'stroke-width="{w}" stroke-linecap="round"/>')

def plain_tail(cx, col, R=R_Q):
    x1, y1 = cx + 0.62 * R * c45, H / 2 + 0.62 * R * c45
    x2, y2 = cx + 1.32 * R * c45, H / 2 + 1.32 * R * c45
    return f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{col}" stroke-width="{W}"/>'

def glint(cx, col, R=R_Q):
    r = R - W / 2 - 9
    a1, a2 = math.radians(200), math.radians(255)
    x1, y1 = cx + r * math.cos(a1), H / 2 + r * math.sin(a1)
    x2, y2 = cx + r * math.cos(a2), H / 2 + r * math.sin(a2)
    return (f'<path d="M{f(x1)} {f(y1)} A{f(r)} {f(r)} 0 0 1 {f(x2)} {f(y2)}" fill="none" '
            f'stroke="{col}" stroke-width="6" stroke-linecap="round"/>')

def reticle(cx, col, R=R_Q):
    out, r_out = [], R - W / 2 - 5
    for ang in (0, 90, 180, 270):
        a = math.radians(ang)
        x1, y1 = cx + r_out * math.cos(a), H / 2 + r_out * math.sin(a)
        x2, y2 = cx + (r_out - 11) * math.cos(a), H / 2 + (r_out - 11) * math.sin(a)
        out.append(f'<line x1="{f(x1)}" y1="{f(y1)}" x2="{f(x2)}" y2="{f(y2)}" stroke="{col}" stroke-width="5"/>')
    out.append(f'<circle cx="{f(cx)}" cy="{f(H/2)}" r="5" fill="{col}"/>')
    return "".join(out)

GAP = 15
Q_SPAN = 2 * (R_Q + W / 2)     # outer diameter of the ring

def wordmark(x0, letter, q_parts, gap_after_q=GAP):
    """S + custom Q + I; returns (svg, right edge, Q centre)"""
    s, x = S(x0, letter)
    x += GAP
    cx = x + Q_SPAN / 2
    x += Q_SPAN + gap_after_q
    i, x = I(x, letter)
    return s + q_parts(cx) + i, x, cx

def svg(view, body, title):
    vx, vy, vw, vh = view
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{f(vx)} {f(vy)} {f(vw)} {f(vh)}" '
            f'role="img" aria-label="{title}"><title>{title}</title>{body}</svg>\n')

# ---------- Concept A: lens wordmark ----------
def concept_a(letter=NAVY, accent=BLUE, shine=LIGHT):
    body, right, cx = wordmark(0, letter, lambda cx: ring(cx, letter) + glint(cx, shine) + handle(cx, accent), gap_after_q=24)
    return svg((-4, -6, right + 8, 124), body, "SQI")

# ---------- Concept B: measuring reticle Q ----------
def concept_b(letter=NAVY, accent=BLUE):
    body, right, cx = wordmark(0, letter, lambda cx: ring(cx, letter) + reticle(cx, accent) + plain_tail(cx, letter))
    return svg((-4, -6, right + 8, 116), body, "SQI")

# ---------- Concept C: approval lens symbol + plain wordmark ----------
def lens_check(ox, oy, s, ring_col, check_col, handle_col):
    R, w = 40, 12
    cx, cy = 50, 50
    pts = [(cx - 17, cy + 1), (cx - 5, cy + 13), (cx + 18, cy - 12)]
    p = " ".join(f"{f(x)},{f(y)}" for x, y in pts)
    r0 = R + w / 2 - 1
    hx1, hy1 = cx + r0 * c45, cy + r0 * c45
    hx2, hy2 = cx + (r0 + 22) * c45, cy + (r0 + 22) * c45
    return (f'<g transform="translate({f(ox)} {f(oy)}) scale({s})">'
            f'<circle cx="{cx}" cy="{cy}" r="{R}" fill="none" stroke="{ring_col}" stroke-width="{w}"/>'
            f'<polyline points="{p}" fill="none" stroke="{check_col}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>'
            f'<line x1="{f(hx1)}" y1="{f(hy1)}" x2="{f(hx2)}" y2="{f(hy2)}" stroke="{handle_col}" stroke-width="15" stroke-linecap="round"/>'
            f'</g>')

def concept_c(letter=NAVY, accent=BLUE):
    sym = lens_check(0, 0, 1, accent, accent, letter)
    body, right, _ = wordmark(132, letter, lambda cx: ring(cx, letter) + plain_tail(cx, letter))
    return svg((-6, -6, right + 12, 126), sym + body, "SQI")

# ---------- Concept D: compact badge ----------
def concept_d(bg=NAVY, letter=WHITE, accent=LIGHT):
    inner, right, cx = wordmark(0, letter, lambda cx: ring(cx, letter) + handle(cx, accent, length=18, w=15), gap_after_q=22)
    pad_x, pad_y = 30, 28
    rect = (f'<rect x="{-pad_x}" y="{-pad_y}" width="{f(right + 2 * pad_x)}" height="{H + 2 * pad_y}" '
            f'rx="24" fill="{bg}"/>')
    return svg((-pad_x, -pad_y, right + 2 * pad_x, H + 2 * pad_y), rect + inner, "SQI")

def icon_d(bg=NAVY, fg=WHITE, accent=LIGHT):
    """Square app/favicon version of D: just the lens Q."""
    cx = 50
    body = (f'<rect x="-14" y="-14" width="128" height="128" rx="26" fill="{bg}"/>'
            + ring(cx, fg, R=36, w=13) + handle(cx, accent, length=16, w=15, R=36))
    return svg((-14, -14, 128, 128), body, "SQI")

CONCEPTS = {
    "a": ("Lens wordmark", "The Q is a magnifying glass: navy ring, blue handle, a small highlight inside the lens.",
          concept_a(), concept_a(WHITE, LIGHT, LIGHT)),
    "b": ("Measuring reticle", "The Q is an inspection sight: crosshair ticks and a centre point, like an optical gauge.",
          concept_b(), concept_b(WHITE, LIGHT)),
    "c": ("Approval lens + wordmark", "A separate symbol (lens with a check mark) next to a plain SQI. The symbol works alone as an icon.",
          concept_c(), concept_c(WHITE, LIGHT)),
    "d": ("Compact badge", "SQI in a navy badge, same lens Q. A square version replaces today's favicon.",
          concept_d(), concept_d(WHITE, NAVY, BLUE)),
}

for k, (_, _, light, dark) in CONCEPTS.items():
    open(os.path.join(OUT, f"sqi-logo-{k}.svg"), "w", encoding="utf-8").write(light)
    open(os.path.join(OUT, f"sqi-logo-{k}-white.svg"), "w", encoding="utf-8").write(dark)
open(os.path.join(OUT, "sqi-icon-d.svg"), "w", encoding="utf-8").write(icon_d())
open(os.path.join(OUT, "sqi-icon-c.svg"), "w", encoding="utf-8").write(
    svg((-6, -6, 112, 112), lens_check(0, 0, 1, BLUE, BLUE, NAVY), "SQI"))
print("written to", OUT)
