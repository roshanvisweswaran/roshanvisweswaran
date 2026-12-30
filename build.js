// Draws this profile: a labeled bee (about), a honeycomb (projects) and flowers (contact). Run: node build.js
function draw(dark) {
  const C = dark ? { fg: "#e6edf3", dim: "#6e7681", text: "#9ea7b3", key: "#ffc21a", honey: "#ffc21a", black: "#8b949e", wing: "#adbac7", wax: "#7d6010", stem: "#3fb950", petal: ["#58a6ff", "#ff7b72", "#d2a8ff", "#39c5cf"] }
                 : { fg: "#1f2328", dim: "#8c959f", text: "#59636e", key: "#9a6700", honey: "#d4980b", black: "#1f2328", wing: "#57606a", wax: "#f0c75e", stem: "#1a7f37", petal: ["#0969da", "#cf222e", "#8250df", "#1b7c83"] };
  const CW = 4.2, LH = 7, COLS = 232, ROWS = 55, S = .9, rad = Math.PI / 180, hyp = Math.hypot;
  let sd = 7;
  const rnd = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = n => [...Array(n).keys()], g = n => +n.toFixed(3), esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const NOISE = R(ROWS).map(() => R(COLS).map(rnd));
  const PTS = R(ROWS).map(r => R(COLS).map(c => [(c * CW + 2) / S - 83, (r * LH + 4) / S + 20]));
  const map = fn => PTS.map((row, r) => row.map((p, c) => fn(p, r, c)));
  const grid = (rows, x, y, fs, cw, lh, at) => `<g ${at}>` + rows.map((r, i) => {
    r = (Array.isArray(r) ? r.join("") : r).trimEnd();
    const s = r.trimStart();
    return s ? `<text xml:space="preserve" x="${g(x + (r.length - s.length) * cw)}" y="${g(y + (i + 1) * lh)}" font-size="${fs}" textLength="${g(s.length * cw)}">${esc(s)}</text>` : "";
  }).join("") + "</g>";
  const art = (rows, at) => grid(rows, 6, 105, 7, CW, LH, at);
  const ell = (x, y, cx, cy, a, b, deg = 0) => {
    const t = deg * rad, dx = x - cx, dy = y - cy, u = (dx * Math.cos(t) + dy * Math.sin(t)) / a, v = (dy * Math.cos(t) - dx * Math.sin(t)) / b;
    return [hyp(u, v), u, v];
  };
  const seg = (x, y, p) => {
    let m = 1e9;
    for (let i = 0; i < p.length - 1; i++) {
      const [ax, ay] = p[i], [bx, by] = p[i + 1], k = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)));
      m = Math.min(m, hyp(x - ax - k * (bx - ax), y - ay - k * (by - ay)));
    }
    return m;
  };
  const LEGS = [[[474, 282], [488, 312], [474, 338]], [[438, 290], [440, 324], [420, 346]], [[398, 288], [386, 320], [360, 336]]];
  const FEEL = [[[556, 196], [580, 160], [606, 158]], [[566, 204], [598, 180], [622, 186]]];
  // Each cell of the bee is [color, ink density].
  const body = (x, y, n) => {
    x = 415 + (x - 440) / 1.3; y = 235 + (y - 292) / 1.3;
    const f = (n - .5) * .08, j = (n - .5) * .22, k = d => ["black", (dark ? (d > .86 ? .8 : .42) : .93) + j], eye = hyp(x - 562, y - 216);
    if (eye < 12) return eye < 7 ? ["fg", 1] : null;
    let [d, u, v] = ell(x, y, 552, 224, 37, 34);
    if (d + f < 1) return k(d);
    [d, u, v] = ell(x, y, 476, 222, 64, 60);
    if (d + f * 1.5 < 1) return u < -.5 ? k(d) : ["honey", .5 + .28 * v + (d > .85 ? .2 : 0) + j * 1.6];
    [d, u, v] = ell(x, y, 362, 244, 112, 67, -9);
    if (d + f < 1) return Math.sin((u + .12 * v * v) * 8.6 + .5) > 0 || u < -.86 ? k(d) : ["honey", .84 + .1 * v + j];
    if (LEGS.some(p => seg(x, y, p) < 4.6) || FEEL.some(p => seg(x, y, p) < 3.8)) return ["black", .9];
    return seg(x, y, [[252, 262], [234, 268]]) < 3.4 ? ["black", .8] : null;
  };
  const wing = (x, y, deg) => {
    for (const [cx, cy, a, b, tilt] of [[512, 212, 92, 36, deg], [478, 222, 68, 27, deg - 26]]) {
      const t = tilt * rad, [d, u, v] = ell(x, y, cx - Math.cos(t) * a, cy - Math.sin(t) * a, a, b, tilt);
      if (d < 1) return d > .9 ? .72 : Math.min(...[-.42, 0, .42].map(k => Math.abs(v - (1 - u) * k))) < .06 ? .42 : .12;
    }
    return null;
  };
  const ink = v => " .:-=+*#%@"[Math.max(1, Math.min(9, Math.trunc(v * 10)))];
  // About me: labels pointing at the bee. Each is [name, lines, x, y, where the pointer ends].
  const ABOUT = [["School", ["Arizona State,", "Barrett Honors"], 14, 190, 402, 205], ["Major", ["Computer Science", "+ Economics"], 14, 318, 284, 350], ["Location", ["Tempe, AZ"], 14, 446, 408, 462],
    ["Languages", ["Python,", "TypeScript"], 971, 190, 712, 252], ["Interests", ["AI, startups,", "healthcare tech"], 971, 318, 700, 330], ["Off Hours", ["Swimming, chess,", "poker"], 971, 446, 574, 458]];
  const DOTS = ABOUT.flatMap(([name, , x, y, tx, ty]) => {
    const d = x < 500 ? 1 : -1, sx = x + d * (name.length * 9.6 + 12), bend = x + d * 190, len = hyp(tx - bend, ty - y + 5), out = [];
    for (let p = sx; d * (bend - p) > 0; p += d * 8) out.push([p, y - 5]);
    for (let q = 0; q <= len; q += 8) out.push([bend + (tx - bend) * q / len, y - 5 + (ty - y + 5) * q / len]);
    return out;
  });
  // Calm air around the labels, so they stay readable.
  const clear = (hx, hy) => {
    const x = (hx + 83) * S + 6, y = (hy - 20) * S + 105;
    return ABOUT.some(a => Math.abs(x - a[2]) < 172 && y > a[3] - 24 && y < a[3] + 50) || DOTS.some(p => Math.abs(p[0] - x) < 9 && Math.abs(p[1] - y) < 8);
  };
  // The wind: potential flow around an ellipse, by the Joukowski map.
  const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  const div = (p, q) => { const m = q[0] ** 2 + q[1] ** 2; return [(p[0] * q[0] + p[1] * q[1]) / m, (p[1] * q[0] - p[0] * q[1]) / m]; };
  const sqrt = p => { const m = hyp(...p); return [Math.sqrt((m + p[0]) / 2), Math.sign(p[1] || 1) * Math.sqrt(Math.max(0, (m - p[0]) / 2))]; };
  const flow = (x, y, phase) => {
    if (clear(x, y)) return " ";
    const a = 262, b = 122, c2 = a * a - b * b, z = [x - 445, y - 284], zz = mul(z, z);
    let w = sqrt([zz[0] - c2, zz[1]]);
    if (w[0] * z[0] + w[1] * z[1] < 0) w = [-w[0], -w[1]];
    const ze = [(z[0] + w[0]) / 2, (z[1] + w[1]) / 2], r = (a + b) / 2;
    if (hyp(...ze) < r * 1.03) return " ";
    const q = div([r * r, 0], ze), f = [ze[0] + q[0], ze[1] + q[1]], z2 = mul(ze, ze), e = div([r * r, 0], z2), h = div([c2 / 4, 0], z2);
    const vel = div([1 - e[0], -e[1]], [1 - h[0], -h[1]]), line = f[1] / 21, ln = Math.round(line), ph = f[0] / 88 + phase + ln * .37;
    if (Math.abs(line - ln) > .2 || ph - Math.floor(ph) > .56) return " ";
    const ang = Math.atan2(-vel[1], vel[0]) / rad;
    return ang > 14 ? "\\" : ang < -14 ? "/" : Math.abs(ang) < 6 ? "-" : "~";
  };
  const GL = { A: "0E11111F111111", N: "11191915131311", D: "1E11111111111E", Y: "11110A04040404", E: "1F10101E10101F", T: "1F040404040404", I: "0E04040404040E",
    F: "1F10101E101010", L: "1010101010101F", S: "0F10100E01011E", ",": "00000000060204", ".": "00000000000606", " ": "00000000000000" };
  // Block letters, spelled with the letters of my name.
  const head = s => {
    let k = 0;
    return R(14).map(r => [...s].map(ch => {
      const i = (r >> 1) * 2, bits = parseInt(GL[ch].slice(i, i + 2), 16);
      return [4, 3, 2, 1, 0].map(b => R(3).map(() => bits >> b & 1 ? "ROSHANVISWESWARAN"[k++ % 17] : " ").join("")).join("") + "   ";
    }).join(""));
  };
  const bee = map((p, r, c) => body(...p, NOISE[r][c])), beats = [78, 58, 36, 58], fan = map(p => beats.some(a => wing(...p, a) !== null)), P = [];
  for (let f = 0; f < 8; f++)
    P.push(art(map((p, r, c) => fan[r][c] ? " " : flow(...p, f / 8)), `class="f" fill="${C.dim}" opacity="${f ? 0 : .7}" style="animation-delay:${(f * .11 - .88).toFixed(2)}s"`));
  P.push('<g class="bob" font-weight="700">');
  for (const k of ["honey", "black", "fg"]) P.push(art(bee.map(r => r.map(v => v && v[0] === k ? ink(v[1]) : " ")), `fill="${C[k]}"`));
  beats.forEach((deg, i) => P.push(art(map((p, r, c) => { const v = wing(...p, deg); return v !== null && !bee[r][c] ? ink(v) : " "; }),
    `class="w" fill="${C.wing}" opacity="${i ? 0 : 1}" style="animation-delay:${(i * .07 - .28).toFixed(2)}s"`)));
  P.push("</g>", grid(head("AND YET,"), 60, 12, 4.5, 2.7, 4.5, `fill="${C.fg}" font-weight="700"`), grid(head("IT FLIES."), 497, 12, 4.5, 2.7, 4.5, `fill="${C.key}" font-weight="700"`));
  const say = (x, y, fs, s, fill, at = 'text-anchor="middle"') => `<text x="${g(x)}" y="${y}" font-size="${fs}" fill="${fill}" ${at}>${esc(s)}</text>`, bold = ' font-weight="700"', mid = 'text-anchor="middle"';
  P.push(say(492, 96, 18, "Roshan Visweswaran", C.fg, mid + bold), DOTS.map(p => say(p[0], g(p[1] + 3), 12, ".", C.fg)).join(""));
  for (const [name, lines, x, y] of ABOUT) {
    const at = x < 500 ? "" : 'text-anchor="end"';
    P.push(say(x, y, 16, name, C.fg, at + bold), ...lines.map((l, j) => say(x, y + 20 + j * 18, 14, l, C.text, at)));
  }
  P.push(say(492, 530, 14, "~ projects: click a cell ~", C.key));
  const out = {}, svg = (name, w, h, label, inner) => {
    out[name] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${g(w)} ${h}" width="${g(w)}" height="${h}" role="img" aria-label="${esc(label)}"><style>`
      + "text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'DejaVu Sans Mono',monospace;white-space:pre}.f{animation:f .88s infinite step-end}@keyframes f{0%{opacity:.7}12.5%{opacity:0}}"
      + ".w{animation:w .28s infinite step-end}@keyframes w{0%{opacity:1}25%{opacity:0}}.bob{animation:b 3.2s infinite ease-in-out}@keyframes b{50%{transform:translate(4px,-7px)}}"
      + `.h{animation:h 6s infinite ease-in-out}@keyframes h{0%,60%,100%{fill:${C.honey}}30%{fill:${C.wax}}}.s{transform-origin:122px 135px;animation:s 5s infinite ease-in-out}@keyframes s{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}`
      + "@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>" + inner + "</svg>";
  };
  svg("about", 985, 545, "An ASCII bumblebee with labels about Roshan Visweswaran. And yet, it flies.", P.join(""));

  // Projects: a honeycomb, cut into one image per cell so every cell can be its own link.
  const CELLS = [["safetrack", "SafeTrack", "Sends an SOS from places", "with no internet", "safetrack.space"], ["guardrail", "Guardrail", "Research on a small AI filter", "that protects patient data", "read the proposal"],
    ["gpu-passport", "GPU Passport", "A health record for used GPUs,", "so buyers can trust them", "see the pitch"], ["within-reach", "Within Reach", "Spots a collapse on camera", "and sends the nearest helper", "see it on devpost"],
    ["prequel", "Prequel", "AI agents settle the agenda", "before the meeting starts", "see it on devpost"]];
  const U = 5.8, wax = R(35).map(() => Array(169).fill(" ")), honey = wax.map(r => [...r]);
  CELLS.forEach((_, i) => {
    const x = i < 3 ? i * 56 : (i - 3) * 56 + 28, y = i < 3 ? 0 : 14;
    for (let k = 0; k < 7; k++) {
      for (let j = 0; j < 4; j++) {
        wax[y + 6 - k][x + k * 4 + j + 1] = wax[y + 6 - k][x + 55 - k * 4 - j] = "_.-'"[j];
        wax[y + 14 + k][x + k * 4 + j + 1] = wax[y + 14 + k][x + 55 - k * 4 - j] = "'-._"[j];
      }
      wax[y + 7 + k][x] = wax[y + 7 + k][x + 56] = "|";
      for (let c = x + k * 4 + 5; c < x + 52 - k * 4; c++) honey[y + 14 + k][c] = k ? "-=+*#%@"[Math.min(6, k - 1 + Math.floor(rnd() * 2))] : "~-"[Math.floor(rnd() * 2)];
    }
  });
  const comb = (name, c0, c1, r0, r1, cell) => {
    const w = (c1 - c0) * U, cx = 28.5 * U, part = (m, keep) => m.slice(r0, r1).map((r, y) => r.slice(c0, c1).map((ch, x) => keep(x + c0, y + r0) ? ch : " "));
    let s = grid(part(honey, () => true), 0, 0, 9.6, U, 10, `fill="${C.honey}" opacity=".7"`);
    for (let b = 0; b < 6; b++) s += grid(part(wax, (x, y) => Math.floor((x + y * 2) / 14) % 6 === b), 0, 0, 9.6, U, 10, `class="h" fill="${C.honey}" font-weight="700" style="animation-delay:${b - 6}s"`);
    if (cell) s += say(cx, 72, 23, cell[1], C.key, mid + bold) + say(cx, 97, 15.5, cell[2], C.fg) + say(cx, 116, 15.5, cell[3], C.fg) + say(cx, 135, 13, cell[4] + " ->", C.text);
    svg(name, w, (r1 - r0) * 10, cell ? cell.slice(1, 4).join(" ") : "", s);
  };
  [[0, 56], [56, 112], [112, 169]].forEach(([a, b], i) => comb(CELLS[i][0], a, b, 0, 14, CELLS[i]));
  comb("edge-left", 0, 28, 14, 35); comb("within-reach", 28, 84, 14, 35, CELLS[3]); comb("prequel", 84, 140, 14, 35, CELLS[4]); comb("edge-right", 140, 169, 14, 35);

  // Contact: one flower each.
  [["website", "Website", "visweswaran.com", 6], ["email", "Email", "roshanvisweswaran@gmail.com", 5], ["linkedin", "LinkedIn", "in/roshanvisweswaran", 8], ["x", "X", "@roshvisweswaran", 7]].forEach(([name, title, text, n], i) => {
    const at = fn => R(20).map(r => R(58).map(c => fn(c * CW + 2 - 122, r * LH + 4 - 52, rnd())));
    const bloom = at((x, y, q) => {
      const d = hyp(x, y), edge = 51 * (.4 + .6 * Math.abs(Math.cos(Math.atan2(y, x) * n / 2 + i))), v = d / edge;
      return d < 12 || v > 1 ? " " : ink(v > .8 ? .88 : .22 + .35 * v + (q - .5) * .3);
    });
    const eye = at((x, y, q) => hyp(x, y) < 12 ? ink(.8 + q * .2) : " ");
    const stem = at((x, y, q) => y < 36 ? " " : Math.abs(x - 3 * Math.sin(y / 14)) < 3.2 ? "|" : Math.abs(hyp((x - 17) / 15, (y - 66 + x * .4) / 7)) < 1 || hyp((x + 17) / 15, (y - 74 - x * .4) / 7) < 1 ? ink(.45 + q * .3) : " ");
    const grass = R(2).map(r => R(58).map(() => r ? "wWvVw"[Math.floor(rnd() * 5)] : " ,'`| "[Math.floor(rnd() * 6)]));
    svg(name, 245, 205, title + ": " + text, `<g class="s" font-weight="700" style="animation-delay:${-i * 1.3}s">` + grid(stem, 0, 0, 7, CW, LH, `fill="${C.stem}"`) + grid(bloom, 0, 0, 7, CW, LH, `fill="${C.petal[i]}"`) + grid(eye, 0, 0, 7, CW, LH, `fill="${C.honey}"`) + "</g>"
      + grid(grass, 0, 134, 7, CW, LH, `fill="${C.stem}" font-weight="700"`) + say(122, 174, 17, title, C.petal[i], mid + bold) + say(122, 194, 14, text, C.fg));
  });
  return out;
}

const fs = require("fs");
fs.mkdirSync("art", { recursive: true });
for (const mode of ["dark", "light"]) for (const [name, svg] of Object.entries(draw(mode === "dark"))) fs.writeFileSync(`art/${name}-${mode}.svg`, svg);
