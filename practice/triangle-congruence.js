// Triangle Congruence Shortcuts: figures, questions and quiz logic for triangle-congruence.html.
(function () {
  const SH = {
    S: [[0, 95], [150, 95], [45, 0]],
    R: [[0, 0], [0, 100], [130, 100]],
    T: [[0, 90], [140, 90], [95, 0]],
    O: [[0, 70], [150, 70], [-25, 0]]
  };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const f = n => n.toFixed(1);

  function place(pts, o) {
    const scale = o.scale ?? 0.82, a = (o.rot || 0) * Math.PI / 180;
    const gx = pts.reduce((s, p) => s + p[0], 0) / 3, gy = pts.reduce((s, p) => s + p[1], 0) / 3;
    return pts.map(([x, y]) => {
      let dx = (x - gx) * scale, dy = (y - gy) * scale;
      if (o.flip) dx = -dx;
      return [o.cx + dx * Math.cos(a) - dy * Math.sin(a), o.cy + dx * Math.sin(a) + dy * Math.cos(a)];
    });
  }

  // Two separate triangles; marks are given by vertex index so they carry over to both.
  function pair(shape, m, t2, L1 = "ABC", L2 = "DEF", t1 = {}) {
    const p1 = place(SH[shape], { cx: 105, cy: 110, ...t1 });
    const p2 = place(SH[shape], { cx: 315, cy: 110, ...t2 });
    const fig = { pts: {}, polys: [L1, L2], segs: [], sides: [], angles: [], rights: [], qa: [], lc: {} };
    const others = v => [0, 1, 2].filter(k => k !== v);
    [[L1, p1], [L2, p2]].forEach(([L, p]) => {
      const c = [(p[0][0] + p[1][0] + p[2][0]) / 3, (p[0][1] + p[1][1] + p[2][1]) / 3];
      [...L].forEach((ch, i) => { fig.pts[ch] = p[i]; fig.lc[ch] = c; });
      fig.segs.push([L[0], L[1]], [L[1], L[2]], [L[2], L[0]]);
      (m.s || []).forEach(([i, j, n]) => fig.sides.push([L[i], L[j], n]));
      (m.a || []).forEach(([v, n]) => { const o = others(v); fig.angles.push([L[o[0]], L[v], L[o[1]], n]); });
      (m.r || []).forEach(v => { const o = others(v); fig.rights.push([L[o[0]], L[v], L[o[1]]]); });
      (m.qa || []).forEach(v => { const o = others(v); fig.qa.push([L[o[0]], L[v], L[o[1]]]); });
    });
    return fig;
  }

  function render(fig, label) {
    const P = fig.pts;
    let s = "";
    fig.polys.forEach((poly, i) => {
      s += `<polygon class="f${i}" points="${[...poly].map(c => P[c].map(f).join(",")).join(" ")}"/>`;
    });
    // highlights for the pair to justify (drawn under the edges)
    (fig.qs || []).forEach(([a, b]) => {
      s += `<line class="qs" x1="${f(P[a][0])}" y1="${f(P[a][1])}" x2="${f(P[b][0])}" y2="${f(P[b][1])}"/>`;
    });
    (fig.qa || []).forEach(([p, v, q]) => {
      const V = P[v], u1 = unit(sub(P[p], V)), u2 = unit(sub(P[q], V)), r = 27;
      const sweep = (u1[0] * u2[1] - u1[1] * u2[0]) > 0 ? 1 : 0;
      s += `<path class="qa" d="M${f(V[0])} ${f(V[1])} L${f(V[0] + u1[0] * r)} ${f(V[1] + u1[1] * r)} A${r} ${r} 0 0 ${sweep} ${f(V[0] + u2[0] * r)} ${f(V[1] + u2[1] * r)} Z"/>`;
    });
    fig.segs.forEach(([a, b]) => {
      s += `<line class="edge" x1="${f(P[a][0])}" y1="${f(P[a][1])}" x2="${f(P[b][0])}" y2="${f(P[b][1])}"/>`;
    });
    (fig.par || []).forEach(([a, b, n]) => {
      const A = P[a], B = P[b], u = unit(sub(B, A)), nv = [-u[1], u[0]];
      const pt = fig.parAt ?? 0.5, m = [A[0] + (B[0] - A[0]) * pt, A[1] + (B[1] - A[1]) * pt];
      for (let k = 0; k < n; k++) {
        const off = (k - (n - 1) / 2) * 8 + 4, t = [m[0] + u[0] * off, m[1] + u[1] * off];
        const w1 = [t[0] - u[0] * 8 + nv[0] * 6, t[1] - u[1] * 8 + nv[1] * 6];
        const w2 = [t[0] - u[0] * 8 - nv[0] * 6, t[1] - u[1] * 8 - nv[1] * 6];
        s += `<path class="par" d="M${f(w1[0])} ${f(w1[1])} L${f(t[0])} ${f(t[1])} L${f(w2[0])} ${f(w2[1])}"/>`;
      }
    });
    (fig.sides || []).forEach(([a, b, n]) => {
      const A = P[a], B = P[b], u = unit(sub(B, A)), nv = [-u[1], u[0]];
      const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      for (let k = 0; k < n; k++) {
        const off = (k - (n - 1) / 2) * 6, c = [m[0] + u[0] * off, m[1] + u[1] * off];
        s += `<line class="mk" x1="${f(c[0] - nv[0] * 7)}" y1="${f(c[1] - nv[1] * 7)}" x2="${f(c[0] + nv[0] * 7)}" y2="${f(c[1] + nv[1] * 7)}"/>`;
      }
    });
    (fig.angles || []).forEach(([p, v, q, n]) => {
      const V = P[v], u1 = unit(sub(P[p], V)), u2 = unit(sub(P[q], V));
      const sweep = (u1[0] * u2[1] - u1[1] * u2[0]) > 0 ? 1 : 0;
      for (let k = 0; k < n; k++) {
        const r = 19 + k * 5;
        s += `<path class="mk" d="M${f(V[0] + u1[0] * r)} ${f(V[1] + u1[1] * r)} A${r} ${r} 0 0 ${sweep} ${f(V[0] + u2[0] * r)} ${f(V[1] + u2[1] * r)}"/>`;
      }
    });
    (fig.rights || []).forEach(([p, v, q]) => {
      const V = P[v], u1 = unit(sub(P[p], V)), u2 = unit(sub(P[q], V)), z = 12;
      s += `<path class="mk" d="M${f(V[0] + u1[0] * z)} ${f(V[1] + u1[1] * z)} L${f(V[0] + (u1[0] + u2[0]) * z)} ${f(V[1] + (u1[1] + u2[1]) * z)} L${f(V[0] + u2[0] * z)} ${f(V[1] + u2[1] * z)}"/>`;
    });
    const names = Object.keys(P);
    const mean = [names.reduce((t, k) => t + P[k][0], 0) / names.length, names.reduce((t, k) => t + P[k][1], 0) / names.length];
    let x0 = 0, y0 = 0, x1 = 420, y1 = 220;
    // Put each letter where it stays clear of every line and of letters already placed,
    // as close as possible to the usual spot (pointing away from the middle of its triangle).
    const placed = [];
    const segDist = (q, A, B) => {
      const v = sub(B, A), w = sub(q, A), L = v[0] * v[0] + v[1] * v[1] || 1;
      const t = Math.max(0, Math.min(1, (w[0] * v[0] + w[1] * v[1]) / L));
      return Math.hypot(q[0] - A[0] - v[0] * t, q[1] - A[1] - v[1] * t);
    };
    const clearance = q => Math.min(
      ...fig.segs.map(([a, b]) => segDist(q, P[a], P[b])),
      ...placed.map(o => Math.hypot(q[0] - o[0], q[1] - o[1]) - 4), 99);
    const labelOffset = (k, d) => {
      let best = null;
      for (const r of [15, 19, 23]) {
        for (let n = 0; n < 48; n++) {
          const a = n * Math.PI / 24, u = [Math.cos(a), Math.sin(a)];
          const q = [P[k][0] + u[0] * r, P[k][1] + u[1] * r];
          const c = clearance(q), ok = c >= 10, near = u[0] * d[0] + u[1] * d[1];
          const score = (ok ? 1000 : c * 10) + near * 5 - r * 0.2;
          if (!best || score > best.score) best = { score, off: [u[0] * r, u[1] * r] };
        }
        if (best.score >= 500) break;
      }
      return best.off;
    };
    names.forEach(k => {
      let off;
      if (fig.lo && fig.lo[k]) off = fig.lo[k];
      else off = labelOffset(k, unit(sub(P[k], (fig.lc && fig.lc[k]) || mean)));
      placed.push([P[k][0] + off[0], P[k][1] + off[1]]);
      const lx = P[k][0] + off[0], ly = P[k][1] + off[1];
      // keep every letter (about 10 px from its center) and every point inside the picture
      x0 = Math.min(x0, lx - 12, P[k][0] - 6); x1 = Math.max(x1, lx + 12, P[k][0] + 6);
      y0 = Math.min(y0, ly - 12, P[k][1] - 6); y1 = Math.max(y1, ly + 12, P[k][1] + 6);
      s += `<text class="lbl" x="${f(lx)}" y="${f(ly)}" text-anchor="middle" dominant-baseline="central">${k}</text>`;
    });
    return `<svg viewBox="${f(x0)} ${f(y0)} ${f(x1 - x0)} ${f(y1 - y0)}" role="img" aria-label="${label}">${s}</svg>`;
  }

  const clone = (o, extra) => Object.assign(JSON.parse(JSON.stringify(o)), extra);

  // ---------- Shared figures ----------
  const kite = {
    pts: { A: [210, 18], B: [120, 95], D: [300, 95], C: [210, 205] },
    polys: ["ABC", "ADC"],
    segs: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]],
    sides: [["A", "B", 1], ["A", "D", 1], ["B", "C", 2], ["D", "C", 2]]
  };
  const bowtie = {
    pts: { A: [110, 35], B: [110, 185], E: [210, 110], C: [310, 185], D: [310, 35] },
    polys: ["ABE", "CDE"],
    segs: [["A", "B"], ["A", "C"], ["B", "D"], ["C", "D"]],
    sides: [["A", "E", 1], ["C", "E", 1], ["B", "E", 2], ["D", "E", 2]],
    lo: { E: [0, -18] }
  };
  const shared = {
    pts: { B: [210, 18], D: [210, 202], A: [85, 140], C: [335, 140] },
    polys: ["ABD", "CBD"],
    segs: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["B", "D"]],
    angles: [["A", "B", "D", 1], ["D", "B", "C", 1], ["A", "D", "B", 2], ["B", "D", "C", 2]]
  };
  const iso = {
    pts: { A: [210, 18], B: [95, 195], D: [210, 195], C: [325, 195] },
    polys: ["ABD", "ACD"],
    segs: [["A", "B"], ["A", "C"], ["B", "C"], ["A", "D"]],
    sides: [["A", "B", 1], ["A", "C", 1]],
    rights: [["A", "D", "B"], ["A", "D", "C"]],
    lo: { D: [0, 16] }
  };
  const pgram = {
    pts: { A: [70, 185], B: [150, 35], C: [350, 35], D: [270, 185] },
    polys: ["ABC", "CDA"],
    segs: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]],
    par: [["A", "B", 1], ["D", "C", 1]]
  };
  const xcross = {
    pts: { A: [120, 30], B: [300, 30], E: [210, 110], C: [300, 190], D: [120, 190] },
    polys: ["ABE", "CDE"],
    segs: [["A", "B"], ["D", "C"], ["A", "C"], ["B", "D"]],
    lo: { E: [20, 0] }
  };
  const slide = {
    pts: { A: [40, 190], B: [200, 190], C: [360, 190], D: [140, 40], E: [300, 40] },
    polys: ["ABD", "BCE"],
    segs: [["A", "C"], ["A", "D"], ["B", "D"], ["B", "E"], ["C", "E"]],
    sides: [["A", "B", 1], ["B", "C", 1]]
  };

  // ---------- One-question-at-a-time pager ----------
  function makePager(grid, onMore) {
    let cur = 0;
    grid.classList.add("single");
    const nav = document.createElement("div");
    nav.className = "pager";
    nav.innerHTML = `<button type="button" class="tool ghost" data-d="-1">← Previous</button><span class="pos" aria-live="polite"></span><button type="button" class="tool" data-d="1">Next →</button><button type="button" class="tool" data-more="1" hidden>More questions</button>`;
    grid.after(nav);
    const [prev, pos, next, more] = nav.children;
    const cards = () => [...grid.querySelectorAll(":scope > .prob")];
    const refresh = () => {
      const cs = cards();
      cs.forEach((c, i) => { c.hidden = i !== cur; });
      pos.textContent = `Question ${cur + 1} of ${cs.length}`;
      prev.disabled = cur === 0;
      const last = cur === cs.length - 1;
      next.disabled = last;
      next.hidden = last && !!onMore;
      more.hidden = !(last && onMore);
    };
    const go = j => { cur = Math.max(0, Math.min(cards().length - 1, j)); refresh(); };
    nav.addEventListener("click", e => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b === more) { const n = cards().length; onMore(); go(n); return; }
      if (b.dataset.d) go(cur + +b.dataset.d);
    });
    refresh();
    return { go, refresh };
  }

  // ---------- Reusable quiz builder ----------
  function buildQuiz(cfg) {
    const { choices, prefix } = cfg;
    const grid = document.getElementById(cfg.grid);
    const scoreEl = document.getElementById(cfg.score);
    const nameOf = Object.fromEntries(choices);
    const probs = [], state = [];
    const card = (p, i) => `
      <article class="prob">
        <div class="prob-top"><span class="num">${i + 1}.</span><span class="status" id="${prefix}st${i}">Pick one</span></div>
        ${render(p.fig, "Problem " + (i + 1) + " figure")}
        <div class="choices" role="group" aria-label="Answer choices for problem ${i + 1}">
          ${choices.map(([v, t]) => `<button type="button" id="${prefix}c${i}-${v}" data-i="${i}" data-v="${v}">${t}</button>`).join("")}
        </div>
        <p class="explain" id="${prefix}ex${i}" hidden><b>${nameOf[p.ans]}.</b> ${p.why}</p>
      </article>`;
    const updateScore = () => {
      scoreEl.textContent = `${state.filter(s => s.firstRight).length} of ${probs.length} correct on first try`;
    };
    const add = list => {
      grid.insertAdjacentHTML("beforeend", list.map(p => {
        const i = probs.length;
        probs.push(p);
        state.push({ tries: 0, solved: false, firstRight: false });
        return card(p, i);
      }).join(""));
      updateScore();
    };
    add(cfg.probs);
    grid.addEventListener("click", e => {
      const b = e.target.closest("button[data-v]");
      if (!b) return;
      const i = +b.dataset.i, st = state[i];
      if (st.solved) return;
      st.tries++;
      const statusEl = document.getElementById(prefix + "st" + i);
      if (b.dataset.v === probs[i].ans) {
        st.solved = true;
        if (st.tries === 1) st.firstRight = true;
        b.classList.add("right");
        statusEl.textContent = st.tries === 1 ? "Correct!" : "Correct";
        document.getElementById(prefix + "ex" + i).hidden = false;
      } else {
        b.classList.add("wrong");
        statusEl.textContent = "Not quite, try again";
      }
      updateScore();
    });
    document.getElementById(cfg.reveal).addEventListener("click", () => {
      probs.forEach((p, i) => {
        document.getElementById(prefix + "ex" + i).hidden = false;
        document.getElementById(`${prefix}c${i}-${p.ans}`).classList.add("right");
      });
    });
    document.getElementById(cfg.reset).addEventListener("click", () => {
      state.forEach(s => { s.tries = 0; s.solved = false; s.firstRight = false; });
      grid.querySelectorAll("button").forEach(b => b.classList.remove("right", "wrong"));
      probs.forEach((p, i) => {
        document.getElementById(prefix + "ex" + i).hidden = true;
        document.getElementById(prefix + "st" + i).textContent = "Pick one";
      });
      updateScore();
      pg.go(0);
    });
    const pg = makePager(grid, cfg.gen && (() => add(Array.from({ length: 5 }, cfg.gen))));
  }

  function refCards(id, list) {
    document.getElementById(id).innerHTML = list.map(r => `
      <div class="ref${r.not ? " not" : ""}">
        <div class="tag${r.tag.length > 6 ? " long" : ""}">${r.tag}${r.kind ? ` <span class="kind">${r.kind}</span>` : ""}</div>
        ${render(r.fig, r.tag + " example")}
        <p class="rule">${r.rule}</p>
      </div>`).join("");
  }

  // ---------- Question generators ("More questions") ----------
  const rnd = n => Math.random() * n;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const LET = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const PARTS = [{ t: "s", i: 0, j: 1 }, { t: "s", i: 1, j: 2 }, { t: "s", i: 2, j: 0 }, { t: "a", v: 0 }, { t: "a", v: 1 }, { t: "a", v: 2 }];
  const pkey = p => p.t === "s" ? "s" + Math.min(p.i, p.j) + Math.max(p.i, p.j) : "a" + p.v;
  const triples = () => { const out = []; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) out.push([PARTS[a], PARTS[b], PARTS[c]]); return out; };

  // Which shortcut (if any) three pairs of parts give. right = index of a right-angle vertex, or -1.
  function classify(parts, right) {
    const S = parts.filter(p => p.t === "s"), A = parts.filter(p => p.t === "a");
    if (S.length === 3) return { ans: "SSS" };
    if (A.length === 3) return { ans: "NONE", kind: "AAA" };
    if (S.length === 2) {
      const [s1, s2] = S, y = [s1.i, s1.j].find(v => v === s2.i || v === s2.j), v = A[0].v;
      if (v === y) return { ans: "SAS" };
      if (v === right) return { ans: "HL" };
      return { ans: "NONE", kind: "SSA", y };
    }
    const s = S[0], on = v => v === s.i || v === s.j;
    return A.every(a => on(a.v)) ? { ans: "ASA" } : { ans: "AAS" };
  }
  function choose(subs) {
    const groups = {};
    subs.forEach(x => (groups[x.k.ans] = groups[x.k.ans] || []).push(x));
    const keys = Object.keys(groups), w = keys.map(k => k === "NONE" ? 0.5 : 1);
    let r = rnd(w.reduce((a, b) => a + b));
    for (let i = 0; i < keys.length; i++) { r -= w[i]; if (r <= 0) return pick(groups[keys[i]]); }
    return pick(groups[keys[0]]);
  }
  function partText(p, T1, T2, short) {
    if (p.t === "s") return `${T1[p.i]}${T1[p.j]} ≅ ${T2[p.i]}${T2[p.j]}`;
    if (short) return `∠${T1[p.v]} ≅ ∠${T2[p.v]}`;
    const o = [0, 1, 2].filter(k => k !== p.v);
    return `∠${T1[o[0]]}${T1[p.v]}${T1[o[1]]} ≅ ∠${T2[o[0]]}${T2[p.v]}${T2[o[1]]}`;
  }
  const listText = a => a.length < 3 ? a.join(" and ") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
  function verdict(k, T1, T2) {
    const tri = `△${T1.join("")} ≅ △${T2.join("")}`;
    switch (k.kind || k.ans) {
      case "SSS": return `All three pairs of sides match, so ${tri} by the SSS Postulate.`;
      case "SAS": return `The angle is between the two sides, so ${tri} by the SAS Postulate.`;
      case "ASA": return `The side is between the two angles, so ${tri} by the ASA Postulate.`;
      case "AAS": return `The side is not between the two angles, so ${tri} by the AAS Theorem.`;
      case "HL": return `They are right triangles with congruent hypotenuses and a pair of congruent legs, so ${tri} by the HL Postulate.`;
      case "SSA": return `The angle is not between the two sides (the angle between them is ∠${T1[k.y]}). That is SSA, which does not prove congruence.`;
      default: return "Only angles are marked. That is AAA: the triangles have the same shape but can be different sizes.";
    }
  }

  // Part 1: two separate triangles, all three pairs marked.
  function genP1() {
    const isR = Math.random() < 0.35, shape = isR ? "R" : pick(["S", "T", "O"]), right = isR ? 1 : -1;
    const ch = choose(triples().map(c => ({ c, k: classify(c, right) })));
    const st = Math.floor(rnd(LET.length - 6)), L = LET.slice(st, st + 6);
    const T1 = [...L.slice(0, 3)], T2 = [...L.slice(3)];
    const m = { s: [], a: [], r: [] };
    let ns = 0, na = 0;
    ch.c.forEach(p => {
      if (p.t === "s") m.s.push([p.i, p.j, ++ns]);
      else if (p.v === right) m.r.push(p.v);
      else m.a.push([p.v, ++na]);
    });
    const t1 = { rot: Math.round(rnd(360)) };
    const t2 = { flip: Math.random() < 0.5, rot: Math.round(rnd(360)), ...(ch.k.kind === "AAA" ? { scale: 0.55 } : {}) };
    const given = ch.c.map(p => partText(p, T1, T2, true));
    return { ans: ch.k.ans, fig: pair(shape, m, t2, T1.join(""), T2.join(""), t1),
      why: `Marked: ${listText(given)}. ${verdict(ch.k, T1, T2)}` };
  }

  // Figures where one pair is hidden (Parts 2 and 3). Points are rough; layout() rotates and fits them.
  const neg = p => [-p[0], -p[1]];
  const TPL = [
    () => { const bx = 70 + rnd(50), by = rnd(70) - 45;
      return { pts: { A: [0, -100], B: [-bx, by], C: [0, 100], D: [bx, by] }, T1: "ABC", T2: "ADC",
        segs: ["AB", "BC", "CD", "DA", "AC"], hidden: { t: "s", i: 0, j: 2 }, reason: "REF" }; },
    () => { const w = 60 + rnd(60);
      return { pts: { A: [0, -100], B: [-w, 60], D: [0, 60], C: [w, 60] }, T1: "ABD", T2: "ACD",
        segs: ["AB", "AC", "BC", "AD"], hidden: { t: "s", i: 0, j: 2 }, reason: "REF", right: 2 }; },
    () => { const A = [-120, 60], B = [-80 + rnd(60), -60];
      return { pts: { A, B, C: neg(A), D: neg(B) }, T1: "ABC", T2: "CDA",
        segs: ["AB", "BC", "CD", "DA", "AC"], hidden: { t: "s", i: 0, j: 2 }, reason: "REF" }; },
    () => { const A = [-(100 + rnd(40)), -(45 + rnd(40))], B = [-(50 + rnd(60)), 55 + rnd(35)];
      return { pts: { A, B, E: [0, 0], C: neg(A), D: neg(B) }, T1: "ABE", T2: "CDE",
        segs: ["AC", "BD", "AB", "CD"], hidden: { t: "a", v: 2 }, reason: "VERT", cross: "E" }; },
    () => { const A = [-180, 0], B = [-150 + rnd(70), -(70 + rnd(30))], C = [-(40 + rnd(40)), 0];
      return { pts: { A, B, C, D: neg(C), E: neg(B), F: neg(A) }, T1: "ABC", T2: "FED",
        segs: ["AF", "AB", "BC", "FE", "ED"], par: [["A", "B", 1], ["F", "E", 1]], hidden: { t: "a", v: 0 }, reason: "AIA" }; },
    () => { const D = [-90 + rnd(70), -(70 + rnd(30))], v0 = Math.random() < 0.5;
      return { pts: { A: [-160, 60], B: [0, 60], C: [160, 60], D, E: [D[0] + 160, D[1]] }, T1: "ABD", T2: "BCE",
        segs: ["AC", "AD", "BD", "BE", "CE"], par: v0 ? [["A", "D", 2], ["B", "E", 2]] : [["B", "D", 2], ["C", "E", 2]],
        hidden: { t: "a", v: v0 ? 0 : 1 }, reason: "CORR" }; }
  ];
  function layout(raw) {
    const ks = Object.keys(raw);
    let best;
    for (let n = 0; n < 10; n++) {
      const a = rnd(Math.PI * 2), fl = Math.random() < 0.5 ? -1 : 1;
      const P = ks.map(k => { const x = raw[k][0] * fl, y = raw[k][1]; return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]; });
      const xs = P.map(p => p[0]), ys = P.map(p => p[1]);
      const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
      const s = Math.min(330 / w, 160 / h, 1.4);
      if (!best || s > best.s) best = { P, s, x0: Math.min(...xs), y0: Math.min(...ys), w, h };
    }
    const { P, s, x0, y0, w, h } = best, ox = 210 - w * s / 2, oy = 110 - h * s / 2;
    return Object.fromEntries(ks.map((k, i) => [k, [ox + (P[i][0] - x0) * s, oy + (P[i][1] - y0) * s]]));
  }
  const REASON = {
    REF: "the reflexive property, because the side is shared by both triangles",
    VERT: "vertical angles, because two lines cross there",
    AIA: "alternate interior angles, because the marked lines are parallel (a Z shape)",
    CORR: "corresponding angles, because the marked lines are parallel (an F shape)"
  };
  function genTpl(twoStep) {
    const t = pick(TPL)(), right = t.right ?? -1, hk = pkey(t.hidden);
    const subs = triples().filter(c => c.some(p => pkey(p) === hk))
      .map(c => ({ c, k: classify(c, right) })).filter(x => x.k.kind !== "AAA");
    const ch = choose(subs);
    const keys = Object.keys(t.pts).sort(), st = Math.floor(rnd(LET.length - keys.length));
    const nm = Object.fromEntries(keys.map((k, i) => [k, LET[st + i]]));
    const raw = layout(t.pts), pts = {};
    keys.forEach(k => { pts[nm[k]] = raw[k]; });
    const T1 = [...t.T1].map(k => nm[k]), T2 = [...t.T2].map(k => nm[k]);
    const fig = { pts, polys: [T1.join(""), T2.join("")], segs: t.segs.map(sg => [nm[sg[0]], nm[sg[1]]]),
      sides: [], angles: [], rights: [], par: (t.par || []).map(([a, b, n]) => [nm[a], nm[b], n]), parAt: 0.72, lc: {}, lo: {} };
    const cen = T => [0, 1].map(d => T.reduce((u, k) => u + pts[k][d], 0) / 3);
    const c1 = cen(T1), c2 = cen(T2);
    T1.forEach(k => { if (!T2.includes(k)) fig.lc[k] = c1; });
    T2.forEach(k => { if (!T1.includes(k)) fig.lc[k] = c2; });
    if (t.cross) { const u = unit(sub(c1, c2)); fig.lo[nm[t.cross]] = [-u[1] * 18, u[0] * 18]; }
    let ns = 0, na = 0;
    const given = [];
    ch.c.forEach(p => {
      if (pkey(p) === hk) return;
      given.push(partText(p, T1, T2));
      if (p.t === "s") { const n = ++ns; fig.sides.push([T1[p.i], T1[p.j], n], [T2[p.i], T2[p.j], n]); return; }
      const o = [0, 1, 2].filter(k => k !== p.v);
      if (p.v === right) { fig.rights.push([T1[o[0]], T1[p.v], T1[o[1]]], [T2[o[0]], T2[p.v], T2[o[1]]]); return; }
      const n = ++na;
      fig.angles.push([T1[o[0]], T1[p.v], T1[o[1]], n], [T2[o[0]], T2[p.v], T2[o[1]], n]);
    });
    const missing = `The missing piece is ${partText(t.hidden, T1, T2)} by ${REASON[t.reason]}.`;
    if (!twoStep) return { ans: t.reason, fig, why: missing };
    return { ans: [t.reason, ch.k.ans], fig, why: `Marked: ${listText(given)}. ${missing} ${verdict(ch.k, T1, T2)}` };
  }

  // =========== PART 2: reasons for the hidden pair ===========
  // Z figures: two triangles on one transversal A–C–D–F with AB ∥ EF (no shared side, no crossing lines)
  const z1 = {
    pts: { A: [30, 110], C: [170, 110], D: [250, 110], F: [390, 110], B: [90, 20], E: [330, 200] },
    polys: ["ABC", "FED"],
    segs: [["A", "F"], ["A", "B"], ["B", "C"], ["F", "E"], ["E", "D"]],
    par: [["A", "B", 1], ["E", "F", 1]],
    lo: { C: [0, 16], D: [0, -16] }
  };
  // Bowtie version: C is where AF and BE cross; the vertical angles are already marked
  const z2 = {
    pts: { A: [40, 50], C: [210, 110], F: [380, 170], B: [100, 160], E: [320, 60] },
    polys: ["ABC", "FEC"],
    segs: [["A", "F"], ["A", "B"], ["B", "E"], ["F", "E"]],
    par: [["A", "B", 2], ["E", "F", 2]],
    sides: [["A", "C", 1], ["F", "C", 1]],
    angles: [["A", "C", "B", 1], ["F", "C", "E", 1]],
    lo: { C: [0, -18] }
  };

  refCards("rrefs", [
    { tag: "Reflexive Property", rule: "A side shared by both triangles is congruent to itself. Look for a side the two triangles have in common.",
      fig: clone(kite, { sides: [["A", "C", 1]] }) },
    { tag: "Vertical Angles Theorem", rule: "Where two lines cross, the angles across from each other are congruent. Look for an X.",
      fig: clone(xcross, { angles: [["A", "E", "B", 1], ["D", "E", "C", 1]] }) },
    { tag: "Alternate Interior Angles Theorem", rule: "With parallel lines, angles between the parallels on opposite sides of the transversal are congruent. Look for a Z.",
      fig: clone(z1, { angles: [["B", "A", "C", 1], ["E", "F", "D", 1]] }) },
    { tag: "Corresponding Angles Postulate", rule: "With parallel lines, angles in the same position at each intersection are congruent. Look for an F.",
      fig: clone(slide, { sides: [], par: [["B", "D", 1], ["C", "E", 1]], angles: [["A", "B", "D", 1], ["B", "C", "E", 1]] }) }
  ]);

  const rprobs = [
    { ans: "VERT", fig: bowtie,
      why: "Lines AC and BD cross at E, so ∠AEB ≅ ∠CED as vertical angles." },
    { ans: "REF", fig: kite,
      why: "Side AC belongs to both △ABC and △ADC, so AC ≅ AC." },
    { ans: "AIA", fig: z1,
      why: "AB ∥ EF and line AF is the transversal. ∠BAC and ∠EFD are between the parallel lines on opposite sides of AF (a Z shape)." },
    { ans: "CORR", fig: clone(slide, { par: [["B", "D", 1], ["C", "E", 1]] }),
      why: "BD ∥ CE and line AC is the transversal. ∠ABD and ∠BCE are in the same position at each crossing (an F shape)." },
    { ans: "REF", fig: shared,
      why: "Side BD belongs to both △ABD and △CBD, so BD ≅ BD." },
    { ans: "VERT", fig: xcross,
      why: "Lines AC and BD cross at E, so ∠AEB ≅ ∠CED as vertical angles." },
    { ans: "AIA", fig: z2,
      why: "The vertical angles at C are already marked, so that is not the missing piece. AB ∥ EF and line AF is the transversal, so ∠BAC ≅ ∠EFC as alternate interior angles (a Z shape)." },
    { ans: "REF", fig: iso,
      why: "Side AD belongs to both △ABD and △ACD, so AD ≅ AD." },
    { ans: "CORR", fig: clone(slide, { par: [["A", "D", 2], ["B", "E", 2]] }),
      why: "AD ∥ BE and line AC is the transversal. ∠DAB and ∠EBC are in the same position at each crossing (an F shape)." }
  ];

  buildQuiz({
    prefix: "r", grid: "rprobs", score: "r-score", reveal: "r-reveal", reset: "r-reset", probs: rprobs, gen: () => genTpl(false),
    choices: [["REF", "Reflexive"], ["VERT", "Vertical angles"], ["AIA", "Alternate interior"],
              ["CORR", "Corresponding"]]
  });

  // =========== PART 1: shortcuts ===========
  refCards("refs", [
    { tag: "SSS", kind: "Postulate", rule: "Side-Side-Side. All three pairs of sides are congruent.",
      fig: pair("S", { s: [[0, 1, 1], [1, 2, 2], [2, 0, 3]] }, { flip: true }) },
    { tag: "SAS", kind: "Postulate", rule: "Side-Angle-Side. Two pairs of sides and the angle between them.",
      fig: pair("S", { s: [[0, 1, 1], [1, 2, 2]], a: [[1, 1]] }, { flip: true }) },
    { tag: "ASA", kind: "Postulate", rule: "Angle-Side-Angle. Two pairs of angles and the side between them.",
      fig: pair("S", { a: [[0, 1], [1, 2]], s: [[0, 1, 1]] }, { flip: true }) },
    { tag: "AAS", kind: "Theorem", rule: "Angle-Angle-Side. Two pairs of angles and a side that is not between them.",
      fig: pair("S", { a: [[0, 1], [1, 2]], s: [[1, 2, 1]] }, { flip: true }) },
    { tag: "HL", kind: "Postulate", rule: "Hypotenuse-Leg. Right triangles only: the hypotenuses and one pair of legs.",
      fig: pair("R", { r: [1], s: [[0, 2, 1], [0, 1, 2]] }, { flip: true }) },
    { tag: "SSA", not: true, rule: "Not a shortcut. The angle is not between the two sides, so two different triangles can fit.",
      fig: pair("S", { s: [[0, 1, 1], [1, 2, 2]], a: [[0, 1]] }, { flip: true }) },
    { tag: "AAA", not: true, rule: "Not a shortcut. Same shape, but the triangles can be different sizes.",
      fig: pair("S", { a: [[0, 1], [1, 2], [2, 3]] }, { flip: true, scale: 0.55 }) }
  ]);

  const sprobs = [
    { ans: "SAS", fig: pair("S", { s: [[0, 1, 1], [1, 2, 2]], a: [[1, 1]] }, { rot: 165 }),
      why: "Two pairs of sides are marked, and ∠B ≅ ∠E sits between them. △ABC ≅ △DEF by the SAS Postulate." },
    { ans: "SSS", fig: pair("R", { s: [[0, 1, 1], [1, 2, 2], [2, 0, 3]] }, { flip: true, rot: -30 }),
      why: "All three pairs of sides are marked: AB ≅ DE, BC ≅ EF and CA ≅ FD. △ABC ≅ △DEF by the SSS Postulate." },
    { ans: "AAS", fig: pair("S", { a: [[0, 1], [1, 2]], s: [[1, 2, 1]] }, { rot: -40 }),
      why: "∠A ≅ ∠D and ∠B ≅ ∠E. The marked side BC is not between those angles. △ABC ≅ △DEF by the AAS Theorem." },
    { ans: "NONE", fig: pair("S", { s: [[0, 1, 1], [1, 2, 2]], a: [[0, 1]] }, { rot: 200 }),
      why: "The marked angle ∠A is not between sides AB and BC. That is SSA, which does not prove congruence." },
    { ans: "HL", fig: pair("R", { r: [1], s: [[0, 2, 1], [0, 1, 2]] }, { flip: true, rot: 15 }),
      why: "Both are right triangles. Hypotenuses AC ≅ DF and legs AB ≅ DE. △ABC ≅ △DEF by the HL Postulate." },
    { ans: "ASA", fig: pair("R", { a: [[0, 1], [2, 2]], s: [[0, 2, 1]] }, { rot: 160 }, "PQR", "STU"),
      why: "∠P ≅ ∠S and ∠R ≅ ∠U, and the marked side PR is between them. △PQR ≅ △STU by the ASA Postulate." },
    { ans: "SSS", fig: pair("S", { s: [[0, 1, 1], [1, 2, 2], [2, 0, 3]] }, { flip: true, rot: 70 }, "PQR", "XYZ"),
      why: "All three pairs of sides are marked congruent. △PQR ≅ △XYZ by the SSS Postulate." },
    { ans: "SAS", fig: pair("S", { s: [[1, 2, 1], [2, 0, 2]], a: [[2, 1]] }, { rot: 110 }, "JKL", "MNP"),
      why: "KL ≅ NP and LJ ≅ PM, and ∠L ≅ ∠P sits between them. △JKL ≅ △MNP by the SAS Postulate." },
    { ans: "NONE", fig: pair("S", { a: [[0, 1], [1, 2], [2, 3]] }, { flip: true, scale: 0.55, rot: 20 }, "GHI", "JKL"),
      why: "Only angles are marked. That is AAA: the triangles have the same shape but can be different sizes." },
    { ans: "ASA", fig: pair("S", { a: [[0, 1], [1, 2]], s: [[0, 1, 1]] }, { flip: true, rot: 35 }, "LMN", "RST"),
      why: "∠L ≅ ∠R and ∠M ≅ ∠S, and the marked side LM is between them. △LMN ≅ △RST by the ASA Postulate." },
    { ans: "HL", fig: pair("R", { r: [1], s: [[0, 2, 1], [0, 1, 2]] }, { rot: 200 }, "ABC", "XYZ"),
      why: "Both are right triangles (∠B and ∠Y). Hypotenuses AC ≅ XZ and legs AB ≅ XY. △ABC ≅ △XYZ by the HL Postulate." },
    { ans: "AAS", fig: pair("S", { a: [[2, 1], [0, 2]], s: [[0, 1, 1]] }, { flip: true, rot: 95 }, "UVW", "XYZ"),
      why: "∠W ≅ ∠Z and ∠U ≅ ∠X. The marked side UV is not between those angles. △UVW ≅ △XYZ by the AAS Theorem." },
    { ans: "NONE", fig: pair("S", { s: [[2, 0, 1], [0, 1, 2]], a: [[1, 1]] }, { flip: true, rot: -25 }),
      why: "CA ≅ FD and AB ≅ DE are marked, but the marked angle ∠B is not between those sides (the angle between them is ∠A). That is SSA, which does not prove congruence." },
    { ans: "SSS", fig: pair("S", { s: [[0, 1, 1], [1, 2, 2], [2, 0, 3]] }, { rot: -120 }, "JKL", "PQR"),
      why: "All three pairs of sides are marked congruent. △JKL ≅ △PQR by the SSS Postulate." },
    { ans: "HL", fig: pair("R", { r: [1], s: [[0, 2, 3], [1, 2, 2]] }, {}),
      why: "Both are right triangles. Hypotenuses AC ≅ DF and legs BC ≅ EF. △ABC ≅ △DEF by the HL Postulate." },
    { ans: "NONE", fig: pair("S", { s: [[2, 0, 2], [1, 2, 1]], a: [[1, 1]] }, { rot: 180 }, "MNP", "QRS"),
      why: "PM ≅ SQ and NP ≅ RS are marked, but the marked angle ∠N is not between those sides (the angle between them is ∠P). That is SSA, which does not prove congruence." },
    { ans: "AAS", fig: pair("S", { a: [[0, 1], [2, 2]], s: [[0, 1, 1]] }, { flip: true, rot: 180 }),
      why: "∠A ≅ ∠D and ∠C ≅ ∠F. The marked side AB is not between those angles. △ABC ≅ △DEF by the AAS Theorem." },
    { ans: "SAS", fig: pair("S", { s: [[0, 2, 1], [0, 1, 2]], a: [[0, 1]] }, { rot: 140 }, "GHJ", "KLM"),
      why: "GJ ≅ KM and GH ≅ KL, and ∠G ≅ ∠K sits between them. △GHJ ≅ △KLM by the SAS Postulate." },
    { ans: "NONE", fig: pair("S", { s: [[0, 1, 1], [0, 2, 2]], a: [[2, 1]] }, { flip: true, rot: 70 }, "RST", "XYZ"),
      why: "RS ≅ XY and RT ≅ XZ are marked, but the marked angle ∠T is not between them (the angle between them is ∠R). That is SSA, so there is not enough information." }
  ];

  buildQuiz({
    prefix: "s", grid: "probs", score: "s-score", reveal: "s-reveal", reset: "s-reset", probs: sprobs, gen: genP1,
    choices: [["SSS", "SSS"], ["SAS", "SAS"], ["ASA", "ASA"], ["AAS", "AAS"], ["HL", "HL"], ["NONE", "Not enough info"]]
  });

  // =========== PART 3: missing piece, then shortcut ===========
  function buildTwoStep(cfg) {
    const { steps, prefix } = cfg;
    const grid = document.getElementById(cfg.grid);
    const scoreEl = document.getElementById(cfg.score);
    const names = steps.map(st => Object.fromEntries(st.choices));
    const blank = () => steps.map(() => ({ tries: 0, solved: false, first: false }));
    const probs = [], state = [];
    const prompt = ["Pick the missing piece", "Now name the shortcut"];
    const card = (p, i) => `
      <article class="prob">
        <div class="prob-top"><span class="num">${i + 1}.</span><span class="status" id="${prefix}st${i}">${prompt[0]}</span></div>
        ${render(p.fig, "Problem " + (i + 1) + " figure")}
        ${steps.map((st, k) => `
        <div class="step">
          <span class="step-label">Step ${k + 1}: ${st.label}</span>
          <div class="choices" role="group" aria-label="${st.label} choices for problem ${i + 1}">
            ${st.choices.map(([v, t]) => `<button type="button" id="${prefix}c${i}-${k}-${v}" data-i="${i}" data-k="${k}" data-v="${v}">${t}</button>`).join("")}
          </div>
        </div>`).join("")}
        <p class="explain" id="${prefix}ex${i}" hidden><b>${names[0][p.ans[0]]}, then ${names[1][p.ans[1]]}.</b> ${p.why}</p>
      </article>`;
    const updateScore = () => {
      scoreEl.textContent = `${state.filter(s => s.every(x => x.first)).length} of ${probs.length} correct on first try`;
    };
    const add = list => {
      grid.insertAdjacentHTML("beforeend", list.map(p => {
        const i = probs.length;
        probs.push(p);
        state.push(blank());
        return card(p, i);
      }).join(""));
      updateScore();
    };
    add(cfg.probs);
    const setStatus = i => {
      const s = state[i], el = document.getElementById(prefix + "st" + i);
      if (s.every(x => x.solved)) {
        el.textContent = s.every(x => x.first) ? "Correct!" : "Correct";
        document.getElementById(prefix + "ex" + i).hidden = false;
      } else {
        el.textContent = prompt[s.findIndex(x => !x.solved)];
      }
    };
    grid.addEventListener("click", e => {
      const b = e.target.closest("button[data-v]");
      if (!b) return;
      const i = +b.dataset.i, k = +b.dataset.k, st = state[i][k];
      if (st.solved) return;
      st.tries++;
      if (b.dataset.v === probs[i].ans[k]) {
        st.solved = true;
        if (st.tries === 1) st.first = true;
        b.classList.add("right");
        setStatus(i);
      } else {
        b.classList.add("wrong");
        document.getElementById(prefix + "st" + i).textContent = "Not quite, try again";
      }
      updateScore();
    });
    document.getElementById(cfg.reveal).addEventListener("click", () => {
      probs.forEach((p, i) => {
        document.getElementById(prefix + "ex" + i).hidden = false;
        p.ans.forEach((v, k) => document.getElementById(`${prefix}c${i}-${k}-${v}`).classList.add("right"));
      });
    });
    document.getElementById(cfg.reset).addEventListener("click", () => {
      state.forEach((s, i) => { state[i] = blank(); });
      grid.querySelectorAll("button").forEach(b => b.classList.remove("right", "wrong"));
      probs.forEach((p, i) => {
        document.getElementById(prefix + "ex" + i).hidden = true;
        document.getElementById(prefix + "st" + i).textContent = prompt[0];
      });
      updateScore();
      pg.go(0);
    });
    const pg = makePager(grid, cfg.gen && (() => add(Array.from({ length: 5 }, cfg.gen))));
  }

  const bprobs = [
    { ans: ["REF", "SSS"], fig: kite,
      why: "AB ≅ AD and CB ≅ CD are marked. The missing piece is the shared side AC ≅ AC (reflexive). Three pairs of sides, so △ABC ≅ △ADC by SSS." },
    { ans: ["VERT", "SAS"], fig: bowtie,
      why: "AE ≅ CE and BE ≅ DE are marked. The missing piece is ∠AEB ≅ ∠CED (vertical angles), which sits between the marked sides. △AEB ≅ △CED by SAS." },
    { ans: ["AIA", "AAS"], fig: clone(z1, { sides: [["A", "C", 1], ["F", "D", 1]], angles: [["A", "B", "C", 1], ["F", "E", "D", 1]] }),
      why: "∠B ≅ ∠E and AC ≅ FD are marked. The missing piece is ∠BAC ≅ ∠EFD (alternate interior angles, AB ∥ EF). Side AC is not between ∠A and ∠B, so △ABC ≅ △FED by AAS." },
    { ans: ["CORR", "ASA"], fig: clone(slide, { par: [["B", "D", 1], ["C", "E", 1]], angles: [["D", "A", "B", 1], ["E", "B", "C", 1]] }),
      why: "AB ≅ BC and ∠DAB ≅ ∠EBC are marked. The missing piece is ∠ABD ≅ ∠BCE (corresponding angles, BD ∥ CE). Side AB is between ∠A and ∠ABD, so △ABD ≅ △BCE by ASA." },
    { ans: ["REF", "HL"], fig: iso,
      why: "Right angles at D and hypotenuses AB ≅ AC are marked. The missing piece is the shared leg AD ≅ AD (reflexive). △ABD ≅ △ACD by HL." },
    { ans: ["VERT", "AAS"], fig: clone(xcross, { sides: [["A", "B", 1], ["C", "D", 1]], angles: [["B", "A", "E", 1], ["D", "C", "E", 1]] }),
      why: "∠BAE ≅ ∠DCE and AB ≅ CD are marked. The missing piece is ∠AEB ≅ ∠CED (vertical angles). Side AB is not between ∠A and ∠E, so △ABE ≅ △CDE by AAS." },
    { ans: ["REF", "NONE"], fig: clone(shared, { sides: [["A", "D", 1], ["C", "D", 1]], angles: [["A", "B", "D", 1], ["D", "B", "C", 1]] }),
      why: "AD ≅ CD and ∠ABD ≅ ∠CBD are marked. The missing piece is BD ≅ BD (reflexive). But the angle at B is not between AD and BD, so this is SSA, which does not prove congruence." },
    { ans: ["VERT", "ASA"], fig: clone(z2, { angles: [["B", "A", "C", 1], ["E", "F", "C", 1]] }),
      why: "∠BAC ≅ ∠EFC and AC ≅ FC are marked. The missing piece is ∠ACB ≅ ∠FCE (vertical angles). Side AC is between ∠A and ∠C, so △ABC ≅ △FEC by ASA." },
    { ans: ["CORR", "AAS"], fig: clone(slide, { par: [["A", "D", 2], ["B", "E", 2]], angles: [["A", "D", "B", 1], ["B", "E", "C", 1]] }),
      why: "AB ≅ BC and ∠ADB ≅ ∠BEC are marked. The missing piece is ∠DAB ≅ ∠EBC (corresponding angles, AD ∥ BE). Side AB is not between ∠A and ∠D, so △ABD ≅ △BCE by AAS." },
    { ans: ["REF", "SAS"], fig: clone(shared, { sides: [["A", "B", 1], ["C", "B", 1]], angles: [["A", "B", "D", 1], ["D", "B", "C", 1]] }),
      why: "AB ≅ CB and ∠ABD ≅ ∠CBD are marked. The missing piece is BD ≅ BD (reflexive). The angle at B is between AB and BD, so △ABD ≅ △CBD by SAS." },
    { ans: ["AIA", "ASA"], fig: clone(z1, { sides: [["A", "C", 1], ["F", "D", 1]], angles: [["A", "C", "B", 1], ["F", "D", "E", 1]] }),
      why: "AC ≅ FD and ∠ACB ≅ ∠FDE are marked. The missing piece is ∠BAC ≅ ∠EFD (alternate interior angles, AB ∥ EF). Side AC is between ∠A and ∠C, so △ABC ≅ △FED by ASA." },
    { ans: ["REF", "SAS"], fig: clone(kite, { sides: [["A", "B", 1], ["A", "D", 1]], angles: [["B", "A", "C", 1], ["C", "A", "D", 1]] }),
      why: "AB ≅ AD and ∠BAC ≅ ∠DAC are marked. The missing piece is AC ≅ AC (reflexive). The angle at A is between AB and AC, so △ABC ≅ △ADC by SAS." },
    { ans: ["REF", "ASA"],
      fig: { pts: { A: [85, 110], B: [235, 20], C: [335, 110], D: [235, 200] }, polys: ["ABC", "ADC"],
        segs: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]],
        angles: [["B", "A", "C", 1], ["C", "A", "D", 1], ["B", "C", "A", 2], ["A", "C", "D", 2]] },
      why: "∠BAC ≅ ∠DAC and ∠BCA ≅ ∠DCA are marked. The missing piece is the shared side AC ≅ AC (reflexive), which is between both angles. △ABC ≅ △ADC by ASA." },
    { ans: ["VERT", "ASA"],
      fig: { pts: { P: [50, 110], M: [210, 110], Q: [370, 110], R: [110, 192], S: [310, 28] }, polys: ["PRM", "QSM"],
        segs: [["P", "Q"], ["P", "R"], ["R", "S"], ["S", "Q"]],
        sides: [["P", "M", 1], ["Q", "M", 1]], angles: [["R", "P", "M", 1], ["S", "Q", "M", 1]], lo: { M: [-14, -14] } },
      why: "PM ≅ QM and ∠RPM ≅ ∠SQM are marked. The missing piece is ∠PMR ≅ ∠QMS (vertical angles). Side PM is between ∠P and ∠M, so △PRM ≅ △QSM by ASA." },
    { ans: ["REF", "SSS"],
      fig: { pts: { A: [160, 20], B: [70, 195], D: [185, 200], C: [294.3, 163.8] }, polys: ["ABD", "ACD"],
        segs: [["A", "B"], ["B", "D"], ["D", "C"], ["C", "A"], ["A", "D"]],
        sides: [["A", "B", 3], ["A", "C", 3], ["B", "D", 2], ["D", "C", 2]] },
      why: "AB ≅ AC and BD ≅ CD are marked. The missing piece is the shared side AD ≅ AD (reflexive). Three pairs of sides, so △ABD ≅ △ACD by SSS." },
    { ans: ["VERT", "ASA"],
      fig: { pts: { A: [150, 25], B: [250, 25], E: [250, 110], C: [250, 195], D: [350, 195] }, polys: ["ABE", "DCE"],
        segs: [["A", "B"], ["B", "C"], ["A", "D"], ["C", "D"]],
        rights: [["A", "B", "E"], ["D", "C", "E"]], sides: [["B", "E", 2], ["C", "E", 2]], lo: { E: [16, -6] } },
      why: "Right angles ∠B ≅ ∠C and sides BE ≅ CE are marked. The missing piece is ∠AEB ≅ ∠DEC (vertical angles). Side BE is between ∠B and ∠E, so △ABE ≅ △DCE by ASA." },
    { ans: ["REF", "NONE"],
      fig: clone(pgram, { par: [], sides: [["B", "C", 1], ["D", "A", 1]], angles: [["B", "A", "C", 1], ["D", "C", "A", 1]] }),
      why: "BC ≅ DA and ∠BAC ≅ ∠DCA are marked. The missing piece is AC ≅ AC (reflexive). But the marked angle is not between BC and AC, so this is SSA, which does not prove congruence." },
    { ans: ["VERT", "SAS"],
      fig: { pts: { P: [70, 115], T: [172, 25], M: [210, 115], Q: [350, 115], U: [248, 205] }, polys: ["PTM", "QUM"],
        segs: [["P", "Q"], ["T", "U"], ["P", "T"], ["Q", "U"]],
        sides: [["P", "M", 3], ["Q", "M", 3], ["T", "M", 2], ["U", "M", 2]], lo: { M: [14, -14] } },
      why: "PM ≅ QM and TM ≅ UM are marked. The missing piece is ∠PMT ≅ ∠QMU (vertical angles), which sits between the marked sides. △PTM ≅ △QUM by SAS." },
    { ans: ["REF", "HL"],
      fig: { pts: { A: [90, 30], B: [330, 30], C: [330, 190], D: [90, 190] }, polys: ["ABC", "ADC"],
        segs: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"], ["A", "C"]],
        rights: [["A", "B", "C"], ["A", "D", "C"]], sides: [["A", "B", 1], ["D", "C", 1]] },
      why: "Right angles at B and D and legs AB ≅ DC are marked. The missing piece is the shared hypotenuse AC ≅ AC (reflexive). △ABC ≅ △CDA by HL." },
    { ans: ["REF", "SSS"],
      fig: clone(pgram, { par: [], sides: [["A", "B", 2], ["C", "D", 2], ["B", "C", 3], ["D", "A", 3]] }),
      why: "AB ≅ CD and BC ≅ DA are marked. The missing piece is the shared side AC ≅ AC (reflexive). Three pairs of sides, so △ABC ≅ △CDA by SSS." },
    { ans: ["REF", "SSS"],
      fig: { pts: { O: [210, 25], L: [60, 190], E: [210, 150], V: [360, 190] }, polys: ["OLE", "OVE"],
        segs: [["O", "L"], ["O", "V"], ["L", "E"], ["V", "E"], ["O", "E"]],
        sides: [["O", "L", 2], ["O", "V", 2], ["L", "E", 1], ["V", "E", 1]], lo: { E: [0, 16] } },
      why: "OL ≅ OV and LE ≅ VE are marked. The missing piece is the shared side OE ≅ OE (reflexive). Three pairs of sides, so △OLE ≅ △OVE by SSS." },
    { ans: ["REF", "ASA"],
      fig: { pts: { I: [210, 25], W: [70, 190], H: [210, 190], S: [350, 190] }, polys: ["WIH", "SIH"],
        segs: [["I", "W"], ["I", "S"], ["W", "S"], ["I", "H"]],
        angles: [["W", "I", "H", 1], ["H", "I", "S", 1]], rights: [["I", "H", "W"], ["I", "H", "S"]], lo: { H: [0, 16] } },
      why: "IH bisects ∠WIS, so ∠WIH ≅ ∠SIH, and the right angles at H are marked. The missing piece is the shared side IH ≅ IH (reflexive), which is between both angles. △WIH ≅ △SIH by ASA." }
  ];

  buildTwoStep({
    prefix: "b", grid: "bprobs", score: "b-score", reveal: "b-reveal", reset: "b-reset", probs: bprobs, gen: () => genTpl(true),
    steps: [
      { label: "Missing piece", choices: [["REF", "Reflexive"], ["VERT", "Vertical angles"], ["AIA", "Alternate interior"], ["CORR", "Corresponding"]] },
      { label: "Shortcut", choices: [["SSS", "SSS"], ["SAS", "SAS"], ["ASA", "ASA"], ["AAS", "AAS"], ["HL", "HL"], ["NONE", "Not enough info"]] }
    ]
  });
})();
