// Draws the bee and its honeycomb in dark and light. Run: node build.js
function draw(dark) {
  const C = dark ? { fg: "#e6edf3", dim: "#6e7681", key: "#ffc21a", honey: "#ffc21a", black: "#8b949e", wing: "#adbac7", wax: "#7d6010" }
                 : { fg: "#1f2328", dim: "#8c959f", key: "#9a6700", honey: "#d4980b", black: "#1f2328", wing: "#57606a", wax: "#f0c75e" };
  const W = 985, H = 920, CW = 4.2, LH = 7, COLS = 232, ROWS = 55, S = .9, rad = Math.PI / 180, hyp = Math.hypot;
  let sd = 7;
  const rnd = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const R = n => [...Array(n).keys()], g = n => +n.toFixed(3), esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const NOISE = R(ROWS).map(() => R(COLS).map(rnd));
  const PTS = R(ROWS).map(r => R(COLS).map(c => [(c * CW + 2) / S + 175, (r * LH + 4) / S + 20]));
  const map = fn => PTS.map((row, r) => row.map((p, c) => fn(p, r, c)));
  const grid = (rows, x, y, fs, cw, lh, at) => `<g ${at}>` + rows.map((r, i) => {
    r = (Array.isArray(r) ? r.join("") : r).trimEnd();
    const s = r.trimStart();
    return s ? `<text xml:space="preserve" x="${g(x + (r.length - s.length) * cw)}" y="${g(y + (i + 1) * lh)}" font-size="${fs}" textLength="${g(s.length * cw)}">${esc(s)}</text>` : "";
  }).join("") + "</g>";
  const art = (rows, at) => grid(rows, 6, 0, 7, CW, LH, at);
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
  // The wind: potential flow around an ellipse, by the Joukowski map.
  const mul = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]];
  const div = (p, q) => { const m = q[0] ** 2 + q[1] ** 2; return [(p[0] * q[0] + p[1] * q[1]) / m, (p[1] * q[0] - p[0] * q[1]) / m]; };
  const sqrt = p => { const m = hyp(...p); return [Math.sqrt((m + p[0]) / 2), Math.sign(p[1] || 1) * Math.sqrt(Math.max(0, (m - p[0]) / 2))]; };
  const flow = (x, y, phase, n) => {
    const a = 262, b = 122, c2 = a * a - b * b, z = [x - 445, y - 284], zz = mul(z, z);
    let w = sqrt([zz[0] - c2, zz[1]]);
    if (w[0] * z[0] + w[1] * z[1] < 0) w = [-w[0], -w[1]];
    const ze = [(z[0] + w[0]) / 2, (z[1] + w[1]) / 2], r = (a + b) / 2;
    if (hyp(...ze) < r * 1.03) return " ";
    const q = div([r * r, 0], ze), f = [ze[0] + q[0], ze[1] + q[1]], z2 = mul(ze, ze), e = div([r * r, 0], z2), h = div([c2 / 4, 0], z2);
    const vel = div([1 - e[0], -e[1]], [1 - h[0], -h[1]]), line = f[1] / 21, ln = Math.round(line), ph = f[0] / 88 + phase + ln * .37;
    if (Math.abs(line - ln) > .2 || ph - Math.floor(ph) > .56) return " ";
    if (x > 745 && x < 1240 && y > 105 && y < 365) return " ";   // calm air around the headline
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
    P.push(art(map((p, r, c) => fan[r][c] ? " " : flow(...p, f / 8, NOISE[r][c])), `class="f" fill="${C.dim}" opacity="${f ? 0 : .7}" style="animation-delay:${(f * .11 - .88).toFixed(2)}s"`));
  P.push('<g class="bob" font-weight="700">');
  for (const k of ["honey", "black", "fg"]) P.push(art(bee.map(r => r.map(v => v && v[0] === k ? ink(v[1]) : " ")), `fill="${C[k]}"`));
  beats.forEach((deg, i) => P.push(art(map((p, r, c) => { const v = wing(...p, deg); return v !== null && !bee[r][c] ? ink(v) : " "; }),
    `class="w" fill="${C.wing}" opacity="${i ? 0 : 1}" style="animation-delay:${(i * .07 - .28).toFixed(2)}s"`)));
  P.push("</g>", grid(head("AND YET,"), 540, 92, 4.5, 2.7, 4.5, `fill="${C.fg}" font-weight="700"`), grid(head("IT FLIES."), 540, 170, 4.5, 2.7, 4.5, `fill="${C.key}" font-weight="700"`));
  const say = (x, y, fs, s, fill, at = "") => P.push(`<text x="${x}" y="${y}" font-size="${fs}" fill="${fill}" ${at}>${esc(s)}</text>`);
  say(542, 268, 19, "Roshan Visweswaran", C.fg, 'font-weight="700"');
  // The honeycomb: 18 cells in rows of 5, 4, 5, 4. Each is [kind, name, line, line].
  const CELLS = [
    ["project", "SafeTrack", "SOS alerts", "without internet"], ["project", "Guardrail", "Research: protecting", "patient data"], ["project", "GPU Passport", "Workload records", "for used GPUs"],
    ["project", "Within Reach", "Finds you help", "when you collapse"], ["project", "Prequel", "AI agents that", "meet before you do"],
    ["milestone", "SafeTrack", "$3K in grants,", "Kenya pilot in 2027"], ["milestone", "GPU Passport", "$8K in grants"], ["milestone", "Hackathons", "Cal Hacks,", "HackPrinceton"], ["about", "Languages", "Python,", "TypeScript"],
    ["about", "School", "Arizona State,", "Barrett Honors"], ["about", "Major", "Computer Science", "+ Economics"], ["about", "Location", "Tempe, AZ"], ["about", "Interests", "AI, startups,", "healthcare tech"], ["about", "Off Hours", "Swimming, chess,", "poker"],
    ["contact", "Website", "visweswaran.com"], ["contact", "Email", "roshanvisweswaran", "@gmail.com"], ["contact", "LinkedIn", "in/roshanvisweswaran"], ["contact", "X", "@roshvisweswaran"]];
  const HW = 32, HH = 12, wax = R(53).map(() => Array(162).fill(" ")), honey = wax.map(r => [...r]), X0 = 9, Y0 = 380;
  let n = 0;
  [5, 4, 5, 4].forEach((count, row) => R(count).forEach(i => {
    const x = i * HW + (row % 2) * 16, y = row * HH, put = (r, c, ch) => { wax[r][c] = ch; };
    for (let k = 0; k < 4; k++) [..."_.-'"].forEach((ch, j) => {
      put(y + 3 - k, x + k * 4 + j + 1, ch); put(y + 3 - k, x + 32 - k * 4 - j - 1 + 0, ch);
      put(y + 12 + k, x + k * 4 + j + 1, "'-._"[j]); put(y + 12 + k, x + 32 - k * 4 - j - 1, "'-._"[j]);
    });
    for (let r = 4; r < 12; r++) { put(y + r, x, "|"); put(y + r, x + 32, "|"); }
    // Honey pooled in the bottom of each cell.
    for (let k = 0; k < 4; k++) for (let c = x + k * 4 + 5; c < x + 28 - k * 4; c++) { const v = rnd(); honey[y + 12 + k][c] = k ? "-=+*#"[Math.min(4, k + Math.floor(v * 2))] : v < .5 ? "~" : "-"; }
    const [kind, name, ...lines] = CELLS[n++], cx = g(X0 + (x + 16.5) * 6), cy = Y0 + y * 10, mid = 'text-anchor="middle"', top = lines.length > 1 ? 50 : 58;
    say(cx, cy + top, 12, kind, C.dim, mid); say(cx, cy + top + 22, 17, name, C.key, mid + ' font-weight="700"');
    lines.forEach((l, j) => say(cx, cy + top + 43 + j * 18, 14, l, C.fg, mid));
  }));
  P.push(grid(honey, X0, Y0, 10, 6, 10, `fill="${C.honey}" opacity=".6"`));
  // Split the wax into bands so light can travel across it.
  for (let b = 0; b < 6; b++) P.push(grid(wax.map((r, y) => r.map((ch, x) => (Math.floor((x + y * 2) / 14) % 6 === b ? ch : " "))), X0, Y0, 10, 6, 10, `class="h" fill="${C.honey}" font-weight="700" style="animation-delay:${b - 6}s"`));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="An ASCII bumblebee. And yet, it flies. Roshan Visweswaran."><style>`
    + `.h{animation:h 6s infinite ease-in-out}@keyframes h{0%,60%,100%{fill:${C.honey}}30%{fill:${C.wax}}}` + "text{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'DejaVu Sans Mono',monospace;white-space:pre}.f{animation:f .88s infinite step-end}@keyframes f{0%{opacity:.7}12.5%{opacity:0}}"
    + ".w{animation:w .28s infinite step-end}@keyframes w{0%{opacity:1}25%{opacity:0}}.bob{animation:b 3.2s infinite ease-in-out}@keyframes b{50%{transform:translate(4px,-7px)}}"
    + "@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>" + P.join("") + "</svg>";
}

for (const mode of ["dark", "light"]) require("fs").writeFileSync(`${mode}_mode.svg`, draw(mode === "dark"));
