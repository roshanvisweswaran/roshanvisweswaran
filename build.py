"""Draws this profile: a bumblebee in an ASCII wind tunnel. Standard library only.

The background is real potential flow around an ellipse. Each character
follows the local direction of the wind.
"""
import json, math, os, random, urllib.request
from datetime import date
from html import escape

USER = "roshanvisweswaran"
INK, HONEY = "#15120a", "#ffc21a"
W, FS, CW, LH = 840, 7, 4.2, 7          # card width, font size, cell width, row height
COLS, ROWS, FRAMES = 200, 62, 8
FONT = "ui-monospace,SFMono-Regular,Menlo,Consolas,'DejaVu Sans Mono',monospace"
rnd = random.Random(7)
NOISE = [[rnd.random() for _ in range(COLS)] for _ in range(ROWS)]


def svg(h, bg, body, css="", label=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {h}" width="{W}" height="{h}" '
            f'role="img" aria-label="{escape(label)}"><style>text{{font-family:{FONT};white-space:pre}}{css}'
            '@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>'
            f'<rect width="{W}" height="{h}" fill="{bg}"/>{body}</svg>')


def grid(rows, x=0, y=0, fs=FS, cw=CW, lh=LH, attrs=""):
    out = []
    for i, r in enumerate(rows):
        r = "".join(r).rstrip()
        s = r.lstrip()
        if s:
            out.append(f'<text xml:space="preserve" x="{x + (len(r) - len(s)) * cw:g}" y="{y + (i + 1) * lh:g}" '
                       f'font-size="{fs}" textLength="{len(s) * cw:g}">{escape(s)}</text>')
    return f"<g {attrs}>{''.join(out)}</g>"


def ell(x, y, cx, cy, a, b, deg=0):
    """Below 1 inside the ellipse; also returns the local coordinates."""
    t = math.radians(deg)
    dx, dy = x - cx, y - cy
    u, v = (dx * math.cos(t) + dy * math.sin(t)) / a, (dy * math.cos(t) - dx * math.sin(t)) / b
    return math.hypot(u, v), u, v


def seg(x, y, pts):
    best = 1e9
    for (ax, ay), (bx, by) in zip(pts, pts[1:]):
        k = max(0, min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)))
        best = min(best, math.hypot(x - ax - k * (bx - ax), y - ay - k * (by - ay)))
    return best


LEGS = [[(474, 282), (488, 312), (474, 338)], [(438, 290), (440, 324), (420, 346)], [(398, 288), (386, 320), (360, 336)]]
FEELERS = [[(556, 196), (580, 160), (606, 158)], [(566, 204), (598, 180), (622, 186)]]


def body_at(x, y, n):
    """Ink density of the bee, 0 to 1, or None outside it."""
    x, y = 415 + (x - 440) / 1.3, 235 + (y - 292) / 1.3
    fuzz = (n - .5) * .1
    eye = math.hypot(x - 562, y - 216)
    if eye < 13:
        return 1 if eye < 7 else .06
    d, u, v = ell(x, y, 552, 224, 37, 34)
    if d + fuzz < 1:
        return .85 + .15 * v + .2 * (n - .5)
    d, u, v = ell(x, y, 476, 222, 64, 60)
    if d + fuzz * 1.5 < 1:
        return (.95 if u < -.45 else .34 + .3 * v + .25 * (d > .85)) + .34 * (n - .5)
    d, u, v = ell(x, y, 362, 244, 112, 67, -9)
    if d + fuzz < 1:
        dark = math.sin((u + .12 * v * v) * 8.6 + .5) > 0 or u < -.86
        return (.95 if dark else .5 if d > .92 else .1 + .2 * max(0, v)) + .12 * (n - .5)
    if min(seg(x, y, p) for p in LEGS) < 4.5 or min(seg(x, y, p) for p in FEELERS) < 3.6:
        return .9
    if seg(x, y, [(252, 262), (234, 268)]) < 3:
        return .8
    return None


def wing_at(x, y, deg):
    for cx, cy, a, b, tilt in ((512, 212, 92, 36, deg), (478, 222, 68, 27, deg - 26)):
        t = math.radians(tilt)
        d, u, v = ell(x, y, cx - math.cos(t) * a, cy - math.sin(t) * a, a, b, tilt)
        if d < 1:
            vein = min(abs(v - (1 - u) * k) for k in (-.42, 0, .42))
            return .72 if d > .92 else .42 if vein < .05 else .08
    return None


RAMP = " .:-=+*#%@"


def ink(v):
    return RAMP[max(1, min(9, int(v * 10)))]


def flow(x, y, phase, n):
    """Potential flow around an ellipse, by the Joukowski map."""
    a, b, z = 262, 122, complex(x - 432, y - 284)
    c = math.sqrt(a * a - b * b)
    w = (z * z - c * c) ** .5
    if (w * z.conjugate()).real < 0:
        w = -w
    zeta = (z + w) / 2
    R = (a + b) / 2
    if abs(zeta) < R * 1.03:
        return " "
    f = zeta + R * R / zeta
    vel = (1 - R * R / zeta ** 2) / (1 - c * c / (4 * zeta ** 2))
    line = f.imag / 19
    if abs(line - round(line)) > .19:
        return " "
    if (f.real / 88 + phase + round(line) * .37) % 1 > .56:
        return " "
    if x < 175 and abs(y - 300) < 70:                # the wake behind the bee
        return "~'`,.~"[int(n * 6)] if n > .3 else " "
    ang = math.degrees(math.atan2(-vel.imag, vel.real))
    return "\\" if ang > 14 else "/" if ang < -14 else "-" if abs(ang) < 6 else "~"


GLYPHS = {"A": "0E11111F111111", "N": "11191915131311", "D": "1E11111111111E", "Y": "11110A04040404",
          "E": "1F10101E10101F", "T": "1F040404040404", "I": "0E04040404040E", "F": "1F10101E101010",
          "L": "1010101010101F", "S": "0F10100E01011E", ",": "00000000060204", ".": "00000000000606", " ": "0" * 14}


def headline(s):
    """Block letters, spelled with the letters of my name."""
    name, k, rows = "ROSHANVISWESWARAN", 0, []
    for r in range(14):
        row = ""
        for ch in s:
            bits = int(GLYPHS[ch][r // 2 * 2:r // 2 * 2 + 2], 16)
            for b in (4, 3, 2, 1, 0):
                for _ in "xxx":
                    row += name[k % 17] if bits >> b & 1 else " "
                    k += bits >> b & 1
            row += "   "
        rows.append(row)
    return rows


def hero():
    pts = [[(c * CW + 2, r * LH + 4) for c in range(COLS)] for r in range(ROWS)]
    bee = [[body_at(*pts[r][c], NOISE[r][c]) for c in range(COLS)] for r in range(ROWS)]
    beats = (78, 58, 36, 58)
    fan = [[any(wing_at(*p, a) is not None for a in beats) for p in row] for row in pts]
    parts = []
    for f in range(FRAMES):
        rows = [[" " if fan[r][c] else flow(*pts[r][c], f / FRAMES, NOISE[r][c]) for c in range(COLS)] for r in range(ROWS)]
        parts.append(grid(rows, attrs=f'class="f" opacity="0" style="animation-delay:{f * .11 - .88:.2f}s"'))
    parts[0] = parts[0].replace('opacity="0"', 'opacity=".5"')
    parts.append('<g class="bob">')
    parts.append(grid([[ink(v) if v is not None else " " for v in row] for row in bee], attrs='font-weight="700"'))
    for i, deg in enumerate(beats):
        rows = [[" "] * COLS for _ in range(ROWS)]
        for r in range(ROWS):
            for c in range(COLS):
                v = wing_at(*pts[r][c], deg)
                if v is not None and bee[r][c] is None:
                    rows[r][c] = ink(v)
        parts.append(grid(rows, attrs=f'class="w" opacity="{0 if i else 1}" style="animation-delay:{i * .07 - .28:.2f}s"'))
    parts.append("</g>")
    parts.append(grid(headline("AND YET,"), 36, 448, 6, 3.6, 6, 'font-weight="700"'))
    parts.append(grid(headline("IT FLIES."), 36, 545, 6, 3.6, 6, 'font-weight="700"'))
    right = [("Roshan Visweswaran", 17, 700), ("CS + economics", 15, 400), ("Arizona State", 15, 400)]
    for i, (t, s, wt) in enumerate(right):
        parts.append(f'<text x="{W - 36}" y="{583 + i * 21}" font-size="{s}" font-weight="{wt}" text-anchor="end">{t}</text>')
    css = ("text{fill:" + INK + "}.f{animation:f .88s infinite step-end}@keyframes f{0%{opacity:.5}12.5%{opacity:0}}"
           ".w{animation:w .28s infinite step-end}@keyframes w{0%{opacity:1}25%{opacity:0}}"
           ".bob{animation:b 3.2s infinite ease-in-out}@keyframes b{50%{transform:translate(5px,-9px)}}")
    return svg(660, HONEY, "".join(parts), css, "An ASCII bumblebee flying in a wind tunnel. And yet, it flies. Roshan Visweswaran.")


FLIGHTS = [
    ("safetrack", "SafeTrack", "No signal, no way to call for help.", "An SOS device that needs no internet.",
     "Pilot in Kenya, 2027"),
    ("guardrail", "Clinical guardrail", "AI safety needs serious hardware.", "Building one that fits in under 1 GB.",
     "Research"),
    ("gpu-passport", "GPU Passport", "You can't trust a used GPU.", "You can if its workload is on record.",
     "$8K in grants"),
    ("within-reach", "Within Reach", "Nobody nearby knows you collapsed.", "A camera does. It sends the closest person.",
     "HackPrinceton"),
    ("prequel", "Prequel", "You can't meet before the meeting.", "Your AI can.", "Cal Hacks"),
]


def flight(i, name, doubt, answer, tag):
    bg, fg = (INK, HONEY) if i % 2 == 0 else (HONEY, INK)
    n = len(doubt) * 10.8
    edge = "".join(rnd.choice("|!:;'") for _ in range(W // 6))
    t = lambda x, y, s, txt, extra="": f'<text x="{x}" y="{y}" font-size="{s}" {extra}>{escape(txt)}</text>'
    body = (grid([edge], 0, -3, 10, 6, attrs='opacity=".55"') + t(36, 52, 27, name, 'font-weight="700"')
            + t(W - 36, 50, 16, tag, 'text-anchor="end"')
            + t(36, 86, 18, doubt, f'opacity=".62" textLength="{n:g}"')
            + f'<path d="M34 80H{38 + n:g}" stroke="{fg}" stroke-width="2"/>'
            + t(36, 114, 18, answer, 'font-weight="700"'))
    return svg(136, bg, body, f"text{{fill:{fg}}}", f"{name}: {doubt} {answer} {tag}")


def contributions():
    q = '{user(login:"%s"){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{contributionCount}}}}}}' % USER
    req = urllib.request.Request("https://api.github.com/graphql", json.dumps({"query": q}).encode(),
                                 {"Authorization": "bearer " + os.environ["GITHUB_TOKEN"]})
    cal = json.load(urllib.request.urlopen(req))["data"]["user"]["contributionsCollection"]["contributionCalendar"]
    return cal["totalContributions"], [sum(d["contributionCount"] for d in w["contributionDays"]) for w in cal["weeks"]]


def meadow(total, weeks):
    """One stem per week. The more I commit, the taller it grows."""
    weeks, cols, rows = weeks[-52:], 128, 13
    g = [[" "] * cols for _ in range(rows)]
    for c in range(cols):
        g[-1][c] = rnd.choice("wWvVwv")
        g[-2][c] = rnd.choice("  ,'`|  ")
    for i, n in enumerate(weeks):
        if n:
            c, h = 2 + round(i * (cols - 5) / 51), min(8, 2 + int(math.log2(n + 1) * 1.3))
            for k in range(1, h + 1):
                g[rows - 1 - k][c] = "|"
            if h > 3:
                g[rows - 3][c + 1] = "/"
            for dc, ch in ((-1, "("), (0, "@"), (1, ")")):
                g[rows - 2 - h][c + dc] = ch
            g[rows - 3 - h][c] = "*"
    say = f"{total} contribution{'s' * (total != 1)} in the last year. Each week I commit, one grows."
    body = (f'<text x="36" y="46" font-size="18" font-weight="700">{say}</text>'
            f'<text x="{W - 36}" y="46" font-size="13" text-anchor="end">{date.today():%b %-d, %Y}</text>'
            + grid(g, 36, 50, 10, 6, 10, attrs='font-weight="700"'))
    return svg(200, HONEY, body, f"text{{fill:{INK}}}", say)


if __name__ == "__main__":
    os.makedirs("art", exist_ok=True)
    files = {"bee": hero(), "meadow": meadow(*contributions())}
    files.update({slug: flight(i, *rest) for i, (slug, *rest) in enumerate(FLIGHTS)})
    for name, data in files.items():
        with open(f"art/{name}.svg", "w") as fh:
            fh.write(data)
