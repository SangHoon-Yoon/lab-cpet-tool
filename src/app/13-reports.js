  /* ---------------- Word reports ----------------
     Client report: the clinic template, in everyday language, for incremental tests. Research report: results, stages, thresholds, figures and methods. */
  const DX = window.LabDocx;
  // The report settings. Missing ones are filled in on the SAME object, so a form that holds it keeps changing the live settings.
  const repInfo = () => { const r = S.meta.rep = S.meta.rep || {}, d = { title: (() => { try { return localStorage.getItem('labcpet.reptitle') || 'Exercise test report'; } catch (e) { return 'Exercise test report'; } })(), src: null, protocol: '' }; Object.keys(d).forEach(k => { if (r[k] === undefined) r[k] = d[k]; }); if (r.tester === undefined) { try { r.tester = localStorage.getItem('labcpet.tester') || ''; } catch (e) { r.tester = ''; } } return r; };
  // A picture of a Plotly chart, drawn off screen in print colours.
  async function figPNG(traces, layout, w, h) {
    const div = document.createElement('div'); div.style.cssText = `position:fixed;left:-10000px;top:0;width:${w}px;height:${h}px`; document.body.appendChild(div);
    const base = { paper_bgcolor: '#fff', plot_bgcolor: '#fff', font: { family: 'Open Sans, Arial, sans-serif', size: 14, color: '#000' }, margin: { l: 64, r: 16, t: 28, b: 56 }, showlegend: false };
    const axis = (t, extra) => Object.assign({ title: { text: t, font: { size: 15 } }, showline: true, linecolor: '#000', ticks: 'outside', gridcolor: '#e6e6e6', zeroline: false, mirror: false }, extra || {});
    await Plotly.newPlot(div, traces, Object.assign(base, layout(axis), { width: w, height: h }), { staticPlot: true });
    let url = await Plotly.toImage(div, { format: 'png', width: w, height: h, scale: 2 }); Plotly.purge(div); div.remove();
    // The frame is drawn into the picture: Word's own picture outline sits half outside the picture, so Word cut off its top edge.
    const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; });
    const cv = document.createElement('canvas'); cv.width = img.width; cv.height = img.height; const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
    g.strokeStyle = '#000'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, cv.width - 3, cv.height - 3); url = cv.toDataURL('image/png');
    const bin = atob(url.split(',')[1]), out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out;
  }
  async function lactateFigure(se, res, w = 600, h = 400) {
    const I = S.I, isRun = I.unit !== 'W', d = res.fit.data, shapes = [], ann = [];
    ['lt1', 'lt2'].forEach(q => { const p = ltVal(se, res, q); if (!F(p)) return; shapes.push({ type: 'line', xref: 'x', yref: 'paper', x0: p, x1: p, y0: 0, y1: 1, line: { color: '#E8323C', width: 2, dash: 'dash' } }); ann.push({ xref: 'x', yref: 'paper', x: p, y: 1.02, yanchor: 'bottom', showarrow: false, text: q.toUpperCase(), font: { color: '#E8323C', size: 14 } }); });
    if (res.hasBase) ann.push({ x: d[0].p, y: d[0].la, text: 'Baseline', showarrow: true, arrowhead: 2, ax: 0, ay: -40, font: { size: 13 } });
    const pts = ['lt1', 'lt2'].map(q => ltVal(se, res, q)).filter(F);
    return figPNG([{ x: res.fit.x, y: res.fit.y, mode: 'lines', line: { color: '#E8336D', width: 2.5 } }, { x: d.map(r => r.p), y: d.map(r => r.la), mode: 'markers', marker: { size: 11, color: '#fff', line: { color: '#000', width: 1.5 } } }, { x: pts, y: pts.map(p => res.fit.model.predict(p)), mode: 'markers', marker: { size: 10, color: '#555' } }],
      ax => ({ xaxis: ax(isRun ? 'Running speed (km/h)' : 'Power (W)', lacTicks(res)), yaxis: ax('Lactate (mmol/L)', { rangemode: 'tozero' }), shapes, annotations: ann, margin: { l: 64, r: 16, t: 36, b: 56 } }), w, h);
  }
  // Ventilatory equivalents against time with the VT lines, for reports without lactate and for the research report.
  const FIG_EQ = [[['eqo2', '#1F3864', 'VE/VO₂'], ['eqco2', '#E8336D', 'VE/VCO₂']], 'Ventilatory equivalent'], FIG_PET = [[['petco2', '#1F3864', 'PETCO₂']], 'End-tidal CO₂ (mmHg)'];
  const petFigure = (w, h) => gasFigure(w, h, FIG_PET), hasPet = () => !!(S.D.X && S.D.X.v.petco2 && S.D.X.v.petco2.some(F));
  async function gasFigure(w = 600, h = 380, [series, ytitle] = FIG_EQ) {
    const D = S.D.inc, X = S.D.X, M = D.map, lo = D.t0, hi = S.proto.max ? S.proto.max.t1 : D.t1, ids = X.t.map((t, i) => i).filter(i => X.t[i] >= lo - 60 && X.t[i] <= hi + 30), shapes = [], ann = [];
    ['vt1', 'vt2'].forEach(q => { const v = incVT(q); if (!F(v)) return; const t = vtTime(M, v, q) / 60; shapes.push({ type: 'line', xref: 'x', yref: 'paper', x0: t, x1: t, y0: 0, y1: 1, line: { color: '#E8323C', width: 2, dash: 'dash' } }); ann.push({ xref: 'x', yref: 'paper', x: t, y: 1.02, yanchor: 'bottom', showarrow: false, text: q.toUpperCase(), font: { color: '#E8323C', size: 14 } }); });
    const tr = series.filter(([k]) => X.v[k]).map(([k, c, n]) => ({ x: ids.map(i => X.t[i] / 60), y: ids.map(i => X.v[k][i]), mode: 'markers', marker: { size: 6, color: c }, name: n }));
    return figPNG(tr, ax => ({ showlegend: series.length > 1, legend: { x: 0.01, y: 0.99, bgcolor: 'rgba(255,255,255,.8)' }, xaxis: ax('Time (min)'), yaxis: ax(ytitle), shapes, annotations: ann, margin: { l: 64, r: 16, t: 36, b: 56 } }), w, h);
  }
  const ordinal = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
  const interpAt = (xs, ys, x) => { const P = xs.map((v, i) => [v, ys[i]]).filter(q => F(q[0]) && F(q[1])).sort((a, b) => a[0] - b[0]); if (P.length < 2 || !F(x)) return NaN; if (x <= P[0][0]) return P[0][1]; if (x >= P.at(-1)[0]) return P.at(-1)[1]; for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]); return NaN; };
  function protocolText() {
    const pr = S.proto, I = S.I; if (!I || !pr.inc || pr.inc.none) return '';
    const st = pr.inc.stages, u = I.unit, dur = st.map(q => Math.round(q.dur / 60)), inc = st.length > 1 ? +C.median(st.slice(1).map((q, i) => q.p - st[i].p)).toFixed(2) : NaN, long = Math.round(C.median(st.filter(q => q.full).map(q => q.dur)) / 60) || Math.round(st[0].dur / 60);
    const shortI = st.findIndex((q, i) => i > 0 && i < st.length - 1 && q.full && q.dur < 0.8 * long * 60);
    let a = shortI > 0 ? `${long} min stages, then ${Math.round(st[shortI].dur / 60)} min stages from ${st[shortI].p} ${u}` : `${long} min stages`;
    if (pr.max) a = `${long} min stages, then a VO₂max test of ${Math.round(pr.max.stages[0].dur / 60)} min stages`;
    const g = S.gas.aux && S.gas.aux.grade ? C.quant(S.gas.aux.grade.filter(F), 0.5) : NaN; void dur;
    return a + '\n' + (F(inc) ? `${inc} ${u} increments` : '') + (I.mode === 'treadmill' && F(g) ? `, ${+g.toFixed(1)}% gradient` : '');
  }
  function clientData() {
    const pr = S.proto, I = S.I, D = S.D.inc, rep = repInfo(), se = lacSeries()[0], res = se ? lacAnalyse(se) : null, isRun = I.unit !== 'W';
    const hasLac = !!(res && res.fit), src = rep.src === 'gas' || !hasLac ? 'gas' : 'lactate';
    const rows = se ? lacRows(se) : { base: {}, rows: [] };
    const thr = ['1', '2'].map(n => { const p = src === 'lactate' ? ltVal(se, res, 'lt' + n) : (() => { const v = incVT('vt' + n); return F(v) && D.fit ? D.fit.m * v + D.fit.b : NaN; })(); return p; });
    // Every stage of the test, including shorter stages with no lactate row: lactate, heart rate and RPE where there are any.
    const tst = pr.inc && !pr.inc.none ? pr.inc.stages : [], byI = new Map(rows.rows.filter(r => r.extra === undefined).map(r => [r.i, r]));
    const allRows = tst.map((q, i) => { const r = byI.get(i) || {}; return { stageP: q.p, part: i === tst.length - 1 && !q.full, la: r.la, hr: F(r.hr) ? r.hr : Math.round(stageHR(q)), rpe: F(r.rpe) ? r.rpe : D.rpe[i], warm: q.warm, dur: q.dur }; });
    const stRows = allRows.filter(r => !r.part && !r.warm), hrP = stRows.filter(r => F(r.hr)).map(r => r.stageP), hrV = stRows.filter(r => F(r.hr)).map(r => r.hr);
    const lin = hrP.length >= 2 ? C.linreg(hrP, hrV) : null, hrAt = p => (lin && F(p) ? lin.m * p + lin.b : NaN), rpeAt = p => interpAt(stRows.map(r => r.stageP), stRows.map(r => r.rpe), p);
    // Heart rate at each threshold: for gas thresholds the recorded heart rate when the threshold was reached (as in the Summary); for lactate thresholds, read off the line of stage heart rate against intensity.
    const hrThr = ['1', '2'].map((n, i) => (src === 'gas' ? vtHR(D.map, incVT('vt' + n), 'vt' + n) : hrAt(thr[i])));
    const st = pr.max ? pr.max.stages : pr.inc.stages, last = st.at(-1), full = st.filter(q => q.full).length, partial = last && !last.full;
    const maxRows = pr.max ? pr.max.stages.map((q, i) => ({ stageP: q.p, part: !q.full, hr: Math.round(stageHR(q)), rpe: D.maxRpe[i], la: NaN })) : [];
    return { pr, I, D, rep, se, res, isRun, src, hasLac, rows, stRows, allRows, maxRows, thr, hrThr, hrAt, rpeAt, full, partial, last, st, maxHr: D.peak.hr ? D.peak.hr.value : NaN };
  }
  // "You completed 7 three-minute stages and 1 one-minute stage, and stopped 0:24 into the next one-minute stage (375 W)."
  const minWord = s => { const m = Math.round(s / 60), w = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][m]; return Math.abs(s - m * 60) <= 10 && w ? w + '-minute' : mmss(s); };
  function stagesSentence(st, partial, phase, fmt) {
    const done = partial ? st.slice(0, -1) : st, blocks = [];
    done.forEach(q => { const b = blocks.at(-1); if (b && Math.abs(q.dur - b.dur) <= 20) b.n++; else blocks.push({ dur: q.dur, n: 1 }); });
    const parts = blocks.map(b => `${b.n} ${minWord(b.dur)} stage${b.n > 1 ? 's' : ''}`), list = parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts.at(-1) : parts[0] || '';
    if (!partial) return `You completed ${blocks.length > 1 ? list : 'all ' + list}${phase}, finishing at ${fmt(st.at(-1))}.`;
    const last = st.at(-1), next = blocks.at(-1);
    return `You completed ${list || 'no full stages'}${phase}, and stopped at ${mmss(last.dur)} into the next${next ? ' ' + minWord(next.dur) : ''} stage (${fmt(last)}).`;
  }
  async function clientReport() {
    const c = clientData(), { I, D, rep, isRun, thr } = c, u = I.unit, dp = isRun ? 1 : 0, doc = DX.doc(), B = doc.body, red = 'EE0000';
    const v = (x, d) => (F(x) ? (+x).toFixed(d) : '–'), lab = (t) => ({ text: t, color: '7F7F7F', sz: 9, jc: 'left' });
    B.push(DX.title(rep.title || 'Exercise test report'));
    const cell = (label, value, o = {}) => ({ lines: [label, ...String(value ?? '').split('\n')], color: '7F7F7F', subColor: '000000', sz: 9, sz2: 10, jc: 'left', span: o.span });
    const m = S.meta, gender = m.sex === 'F' ? 'Female' : m.sex === 'M' ? 'Male' : '';
    B.push(DX.table([{ cells: [cell('Full name', m.name), cell('D.O.B', m.dob), cell('Gender', gender), cell('Age', F(m.age) ? Math.floor(m.age) : ''), cell('Weight (kg)', F(m.mass) ? (+m.mass).toFixed(1) : ''), cell('Height (cm)', F(m.height) ? String(+(+m.height).toFixed(1)) : '')] },
      { cells: [cell('Tester', rep.tester), cell('Test date', m.date), cell('Protocol', rep.protocol || protocolText(), { span: 4 })] }], [2650, 1464, 1464, 1464, 1464, 1412], { box: true }));
    void lab;
    B.push(DX.para('', { after: 0 }), DX.heading('Raw data'));
    const phase = c.pr.max ? ' of the VO₂max test' : '';
    const lastTxt = stagesSentence(c.st.filter(q => !q.warm), c.partial, phase, q => `${v(q.p, dp)} ${u}`);
    B.push(DX.para(`${lastTxt}${F(c.maxHr) ? ` Your maximum heart rate was ${Math.round(c.maxHr)} bpm.` : ''}`, { jc: 'both' }));
    const H = { fill: '1F3864', header: true, topLine: true, bottomLine: true }, alt = i => (i % 2 === 0 ? 'DAE9F7' : undefined);
    const raw = [{ ...H, cells: [isRun ? 'Speed (km/h)' : 'Power (W)', 'Lactate (mmol/L)', 'HR (bpm)', 'RPE (6–20)'].map(t => ({ text: t })) }];
    raw.push({ fill: alt(0), topLine: true, cells: [{ text: 'Baseline' }, { text: v(c.rows.base.la, 1) }, { text: v(c.rows.base.hr, 0) }, { text: '' }] });
    const rawRow = (r, i) => raw.push({ fill: alt(i), cells: [{ text: v(r.stageP, dp) + (r.part ? ' (part)' : '') }, { text: F(r.la) ? v(r.la, 1) : '' }, { text: v(r.hr, 0) }, { text: F(r.rpe) ? String(r.rpe) : '' }] });
    c.allRows.filter(r => !r.warm).forEach((r, i) => rawRow(r, i + 1));
    if (c.maxRows.length) { raw.push({ topLine: true, cells: [{ text: 'VO₂max test', span: 4, i: true }] }); c.maxRows.forEach((r, i) => rawRow(r, i + 1)); }
    B.push(DX.table(raw, [1992, 1992, 1992, 1993], { lastLine: true }));
    // VO₂peak (or VO₂max) straight after the raw data, before the thresholds
    const pk = D.peak.vo2kg, mx = S.proto.max ? 'VO₂max' : 'VO₂peak';
    if (!S.gas.blank) B.push(DX.para('', { after: 0 }), DX.heading(mx));
    if (!S.gas.blank) B.push(DX.para(pk ? `Your ${S.proto.max ? 'maximum' : 'peak'} rate of oxygen uptake (${mx}) was ${pk.value.toFixed(1)} ml/kg/min.` : 'Oxygen uptake was not available.', { jc: 'both' }));
    B.push(DX.para('', { after: 0 }), DX.heading('Thresholds'));
    const what = c.src === 'lactate' ? ['lactate data', 'lactate thresholds', 'LT'] : ['breathing (gas) data', 'ventilatory thresholds', 'VT'];
    const both = F(thr[0]) && F(thr[1]), one = F(thr[0]) ? 0 : F(thr[1]) ? 1 : -1, what1 = what[1].replace(/s$/, ''), sp = isRun ? 'running speed' : 'power output';
    B.push(DX.para(both ? `Using the ${what[0]}, your ${sp}s corresponding to the first and second ${what[1]} were calculated as ${v(thr[0], dp)} ${u} and ${v(thr[1], dp)} ${u}, respectively.` : one >= 0 ? `Using the ${what[0]}, your ${sp} at the ${one ? 'second' : 'first'} ${what1} was calculated as ${v(thr[one], dp)} ${u}. The ${one ? 'first' : 'second'} ${what1} could not be determined from this test.` : `The ${what[1]} could not be determined from this test.`, { jc: 'both' }));
    // Intensity domains named as in exercise physiology: moderate (below the first threshold), heavy (between them), severe (above the second).
    const [h1, h2] = c.hrThr, hh = x => (F(x) ? String(Math.round(x)) : '–');
    const zh = [{ ...H, cells: ['Intensity', isRun ? 'Speed (km/h)' : 'Power (W)', ...(isRun ? ['Speed (min/km)'] : []), 'HR (bpm)'].map(t => ({ text: t })) }];
    const z = (name, fill, a, pc, hr, top) => ({ fill, topLine: top, cells: [{ text: name }, { text: a }, ...(isRun ? [{ text: pc }] : []), { text: hr }] });
    if (both) {
      zh.push(z('Moderate', 'E2EFDA', `< ${v(thr[0], dp)}`, `> ${pace(thr[0])}`, `< ${hh(h1)}`, true));
      zh.push(z('Heavy', 'FFF2CC', `${v(thr[0], dp)} – ${v(thr[1], dp)}`, `${pace(thr[1])} – ${pace(thr[0])}`, `${hh(h1)} – ${hh(h2)}`));
      zh.push(z('Severe', 'FCE4D6', `> ${v(thr[1], dp)}`, `< ${pace(thr[1])}`, `> ${hh(h2)}`));
    } else if (one === 0) {
      zh.push(z('Moderate', 'E2EFDA', `< ${v(thr[0], dp)}`, `> ${pace(thr[0])}`, `< ${hh(h1)}`, true));
      zh.push(z('Heavy and severe', 'FFF2CC', `> ${v(thr[0], dp)}`, `< ${pace(thr[0])}`, `> ${hh(h1)}`));
    } else if (one === 1) {
      zh.push(z('Moderate and heavy', 'E2EFDA', `< ${v(thr[1], dp)}`, `> ${pace(thr[1])}`, `< ${hh(h2)}`, true));
      zh.push(z('Severe', 'FCE4D6', `> ${v(thr[1], dp)}`, `< ${pace(thr[1])}`, `> ${hh(h2)}`));
    }
    if (zh.length > 1) B.push(DX.table(zh, isRun ? [2100, 1950, 1950, 1950] : [2700, 2600, 2600], { lastLine: true }));
    B.push(DX.para(DX.rich('HR, heart rate.', { i: true, sz: 11 }), { after: 6 }));
    // figures: by default the one that matches the thresholds used; the Reports form can add or remove either
    const fg = repFigs(c.hasLac).client;
    if (fg.lac && c.hasLac) {
      B.push(DX.para(`Here is a figure showing how your lactate changed as you ${isRun ? 'ran faster' : 'rode harder'} across the stages. Your first (LT1) and second (LT2) lactate thresholds are shown.`, { jc: 'both', keep: true }));
      B.push(DX.picture(doc, await lactateFigure(c.se, c.res), 600, 400, 14));
      B.push(DX.para(DX.rich('LT1, lactate threshold 1; LT2, lactate threshold 2', { i: true, sz: 11 })));
    }
    if (fg.gas) {
      B.push(DX.para('Here is a figure showing how your breathing changed relative to the oxygen you used and the carbon dioxide you breathed out. Your first (VT1) and second (VT2) ventilatory thresholds are shown.', { jc: 'both', keep: true }));
      B.push(DX.picture(doc, await gasFigure(), 600, 380, 14));
      B.push(DX.para(DX.rich('VT1, ventilatory threshold 1; VT2, ventilatory threshold 2; VE, ventilation; VO₂, oxygen uptake; VCO₂, carbon dioxide output', { i: true, sz: 11 })));
    }
    if (fg.pet && hasPet()) {
      B.push(DX.para('Here is a figure showing the carbon dioxide in the last part of each breath out (end-tidal CO₂). It rises early in the test, levels off, and falls once breathing speeds up past your second threshold. Your first (VT1) and second (VT2) ventilatory thresholds are shown.', { jc: 'both', keep: true }));
      B.push(DX.picture(doc, await petFigure(600, 380), 600, 380, 14));
      B.push(DX.para(DX.rich('VT1, ventilatory threshold 1; VT2, ventilatory threshold 2; PETCO₂, end-tidal carbon dioxide pressure', { i: true, sz: 11 })));
    }
    return DX.pack(doc, { title: (rep.title || 'Report') + ' – ' + m.name, creator: rep.tester || 'Lab CPET tool', a4: true });
  }
  async function researchReport() {
    const R = results(), pr = S.proto, I = S.I, m = S.meta, D = S.D, doc = DX.doc(), B = doc.body, u = I ? I.unit : '', v = (x, d) => (x === '' || !F(+x) ? '–' : (+x).toFixed(d));
    const H = { fill: '1F3864', header: true, topLine: true, bottomLine: true }, alt = i => (i % 2 === 0 ? 'DAE9F7' : undefined);
    B.push(DX.title('Exercise test report'));
    B.push(DX.para(DX.rich(`Lab CPET tool ${VERSION} · ${new Date().toISOString().slice(0, 10)}`, { color: '7F7F7F', sz: 9 }), { jc: 'center' }));
    const cell = (label, value, span) => ({ lines: [label, String(value ?? '')], color: '7F7F7F', subColor: '000000', sz: 9, sz2: 10, jc: 'left', span });
    B.push(DX.table([{ cells: [cell('Participant', m.name), cell('Study ID', m.studyId), cell('Date', m.date), cell('Age', F(m.age) ? Math.floor(m.age) : ''), cell('Sex', m.sex), cell('Mass (kg)', F(m.mass) ? (+m.mass).toFixed(1) : '')] },
      { cells: [cell('Test', pr.type === 'incremental' ? (pr.max ? 'Incremental, then VO₂max phase' : 'Incremental') : 'Step tests' + (F(pr.base) ? ' and prolonged exercise' : ''), 2), cell('Modality', I ? I.mode : ''), cell('Protocol', (repInfo().protocol || protocolText()).replace('\n', ', '), 3)] }], [2000, 1600, 1600, 1100, 1100, 1650], { box: true }));
    if (pr.type === 'incremental' && D.inc) {
      const pk = D.inc.peak; B.push(DX.para('', { after: 0 }), DX.heading('Peak values'));
      const rows = [{ ...H, cells: ['Variable', 'Value'].map(t => ({ text: t })) }];
      [[pr.max ? 'VO₂max (L/min)' : 'VO₂peak (L/min)', pk.vo2, 2], [pr.max ? 'VO₂max (mL/kg/min)' : 'VO₂peak (mL/kg/min)', pk.vo2kg, 1], ['Heart rate (bpm)', pk.hr, 0], ['RER', pk.rer, 2], ['VE (L/min)', pk.ve, 1]].forEach(([n, o, d], i) => rows.push({ fill: alt(i), cells: [{ text: n, jc: 'left' }, { text: o ? v(o.value, d) : '–' }] }));
      const peakI = pr.max ? pr.max.peak : pr.inc.peak; rows.push({ fill: alt(5), cells: [{ text: `Peak ${I ? I.label.toLowerCase() : 'intensity'} (${u})`, jc: 'left' }, { text: v(peakI, u === 'W' ? 0 : 1) }] });
      B.push(DX.table(rows, [4200, 2200], { lastLine: true }));
    }
    B.push(DX.para('', { after: 0 }), DX.heading('Thresholds'));
    const tr = [{ ...H, cells: ['Test', 'Threshold', 'Source', 'VO₂ (L/min)', 'VO₂ (mL/kg/min)', `${I ? I.label : 'Intensity'} (${u})`, 'HR (bpm)', 'Lactate (mmol/L)'].map(t => ({ text: t, sz: 9 })) }];
    R.thr.forEach((r, i) => tr.push({ fill: alt(i), cells: [r.test.replace(/_/g, ' '), r.threshold, r.source + (r.status === 'checked' ? '' : ' (not checked)'), v(r.vo2_L_min, 2), v(r.vo2_mL_kg_min, 1), v(r.intensity_regression !== '' ? r.intensity_regression : r.intensity_stage, u === 'W' ? 0 : 1), v(r.hr_bpm, 0), v(r.lactate_mmol_L, 1)].map(t => ({ text: t, sz: 9 })) }));
    B.push(DX.table(tr, [1250, 1100, 1750, 900, 1050, 1100, 850, 1000], { lastLine: true }));
    B.push(DX.para(DX.rich('Intensity of VT is from the VO₂–intensity regression; intensity of LT is where the lactate threshold was placed.', { i: true, sz: 9 })));
    // stages, with lactate where entered
    const lacBy = {}; lacSeries().forEach((se, k) => { const nm = se.key === 'inc' ? (pr.max ? 'threshold_stages' : 'incremental') : 'test_' + (k + 1); lacBy[nm] = lacRows(se).rows; });
    const tests = [...new Set(R.stages.map(r => r.test))];
    tests.forEach(t => {
      B.push(DX.para('', { after: 0 }), DX.heading('Stages' + (tests.length > 1 ? ' – ' + t.replace(/_/g, ' ') : '')));
      const rows = [{ ...H, cells: [`${I ? I.label : 'Intensity'} (${u})`, 'VO₂ (L/min)', 'VO₂ (mL/kg/min)', 'HR (bpm)', 'RER', 'VE (L/min)', 'Lactate (mmol/L)', 'RPE'].map(x => ({ text: x, sz: 9 })) }];
      R.stages.filter(r => r.test === t).forEach((r, i) => { const lr = (lacBy[t] || []).find(x => x.i === i) || {}; rows.push({ fill: alt(i), cells: [v(r.intensity, u === 'W' ? 0 : 1), v(r.vo2_L_min, 2), v(r.vo2_mL_kg_min, 1), v(r.hr_bpm, 0), v(r.rer, 2), v(r.ve_L_min, 1), F(lr.la) ? (+lr.la).toFixed(1) : '–', F(lr.rpe) ? String(lr.rpe) : (r.rpe !== '' && r.rpe !== undefined ? String(r.rpe) : '–')].map(x => ({ text: x, sz: 9 })) }); });
      B.push(DX.table(rows, [1250, 1150, 1250, 1050, 950, 1150, 1250, 900], { lastLine: true }));
    });
    // figures
    const figs = [], fg = repFigs(true).research;
    if (fg.gas && pr.type === 'incremental' && D.inc) figs.push(['Ventilatory equivalents against time, with VT1 and VT2.', await gasFigure(600, 360), 600, 360]);
    if (fg.pet && pr.type === 'incremental' && D.inc && hasPet()) figs.push(['End-tidal CO₂ pressure (PETCO₂) against time, with VT1 and VT2.', await petFigure(600, 360), 600, 360]);
    if (fg.lac) for (const se of lacSeries()) { const res = lacAnalyse(se); if (res.fit) figs.push([`Lactate against ${I.unit === 'W' ? 'power' : 'speed'}${lacSeries().length > 1 ? ' (' + se.name + ')' : ''}, with LT1 and LT2 (${LM.FITS[lacSet().fit].toLowerCase()}).`, await lactateFigure(se, res, 600, 360), 600, 360]); }
    if (figs.length) { B.push(DX.para('', { after: 0 }), DX.heading('Figures')); figs.forEach(([cap, png, w, h]) => { B.push(DX.picture(doc, png, w, h, 15)); B.push(DX.para(DX.rich(cap, { i: true, sz: 10 }), { jc: 'center' })); }); }
    const warn = (S.checks || []).filter(x => x.level === 'warn'); if (warn.length) { B.push(DX.para('', { after: 0 }), DX.heading('Data checks')); warn.forEach(x => B.push(DX.para('! ' + x.text, { jc: 'both' }))); }
    B.push(DX.para('', { after: 0 }), DX.para(DX.rich(CAVEAT, { i: true, sz: 9 })));
    return DX.pack(doc, { title: 'Exercise test report – ' + m.name, creator: 'Lab CPET tool', a4: true });
  }
  // Which figures go in each report. Until a box is ticked or unticked, the client report gets the figure that matches its thresholds and the research report gets every figure.
  function repFigs(hasLac) { const f = repInfo().figs || {}, noG = !!(S.gas && S.gas.blank), src = !noG && (repInfo().src === 'gas' || !hasLac) ? 'gas' : 'lactate', pick = (k, d) => (f[k] === undefined ? d : !!f[k]); return { client: { gas: !noG && pick('cGas', src === 'gas'), lac: pick('cLac', src === 'lactate'), pet: pick('cPet', false) }, research: { gas: !noG && pick('rGas', true), lac: pick('rLac', true), pet: pick('rPet', false) } }; }
  function reportsHTML() {
    const rep = repInfo(), inc = S.proto.type === 'incremental' && S.D.inc && S.I, se = inc ? lacSeries()[0] : null, hasLac = se && lacAnalyse(se).fit;
    const f = (id, lab, val) => `<label>${lab}<input id="${id}" value="${esc(val || '')}"></label>`;
    const fg = repFigs(!!hasLac), noPet = !inc || !hasPet(), anyLac = lacUsed(), noG = !!S.gas.blank;
    const bx = (k, on, lab, dis, why) => `<label class="chk" ${dis ? `title="${why}"` : ''}><input type="checkbox" data-rfig="${k}" ${on && !dis ? 'checked' : ''} ${dis ? 'disabled' : ''}>${lab}</label>`;
    const figs = (pre, o, lacOff) => `<div class="replab">Figures to include</div><div class="repfigs">${bx(pre + 'Gas', o.gas, 'Breathing chart, with VT1 and VT2', !inc || noG, noG ? 'Needs gas data' : 'For incremental tests')}${bx(pre + 'Lac', o.lac, 'Lactate curve, with LT1 and LT2', lacOff, 'Enter lactate values first')}${bx(pre + 'Pet', o.pet, 'End-tidal CO₂ chart, with VT1 and VT2', noPet, 'Needs PETCO₂ from an incremental test')}</div>`;
    return `<div class="repform">${f('rTitle', 'Report heading', rep.title)}${f('rTester', 'Tester', rep.tester)}<p class="hint" style="grid-column:1/-1;margin:0">Name, sex, date of birth, age, height and body mass come from <b>Test details</b>; change them there.</p>
        <label style="grid-column:1/-1">Protocol, as written in the report<textarea id="rProt" rows="2">${esc(rep.protocol || (inc ? protocolText() : ''))}</textarea></label></div>
      <div class="repcards">
        <div class="repcard"><h4>Client report</h4><p class="hint">${inc ? 'One or two pages in everyday language, with the moderate, heavy and severe intensity domains.' : 'Only for incremental tests.'}</p>
          <div class="repsrc"><span>Thresholds from</span><select id="rSrc"><option value="lactate" ${hasLac && rep.src !== 'gas' ? 'selected' : ''} ${hasLac ? '' : 'disabled'}>Lactate (LT1, LT2)</option><option value="gas" ${!hasLac || rep.src === 'gas' ? 'selected' : ''} ${S.gas.blank ? 'disabled' : ''}>Gas (VT1, VT2)</option></select></div>
          ${figs('c', fg.client, !hasLac)}<button id="rClient" ${!inc ? 'disabled title="The client report is for incremental tests"' : noG && !hasLac ? 'disabled title="Enter the lactate values first"' : ''}>Generate the client report (Word)</button></div>
        <div class="repcard"><h4>Research report</h4><p class="hint">Peak values, thresholds with their status, stage tables and figures.</p>
          ${figs('r', fg.research, !anyLac)}<button id="rResearch">Generate the research report (Word)</button></div>
      </div><p class="hint" id="rMsg" style="margin:0"></p>`;
  }
  function bindReports() {
    const rep = repInfo(), on = (id, k, store) => { const el = $(id); if (el) el.onchange = () => { rep[k] = el.value; if (store) try { localStorage.setItem(store, el.value); } catch (e) { /* private window */ } }; };
    on('#rTitle', 'title', 'labcpet.reptitle'); on('#rTester', 'tester', 'labcpet.tester');  on('#rProt', 'protocol'); if ($('#rSrc')) $('#rSrc').onchange = () => { rep.src = $('#rSrc').value; const fg = repFigs(true).client; [['cGas', fg.gas], ['cLac', fg.lac]].forEach(([k, v]) => { const el = $(`[data-rfig=${k}]`); if (el && !el.disabled) el.checked = v; }); };
    $$('[data-rfig]').forEach(el => (el.onchange = () => { rep.figs = Object.assign({}, rep.figs, { [el.dataset.rfig]: el.checked }); }));
    const go = async (fn, name) => { const msg = $('#rMsg'), un = results().thr.filter(r => r.status !== 'checked'); msg.textContent = 'Generating the report…'; try { if (S.oxy && !S.oxy.done) await S.oxy.promise; const blob = await fn(); download(blob, stem() + name); msg.textContent = 'Report saved. Open it in Word to check and edit the wording.' + (un.length ? ` Note: ${un.map(r => r.threshold).join(', ')} ${un.length > 1 ? 'are' : 'is'} still the tool’s suggestion, not checked.` : ''); } catch (e) { console.error(e); msg.textContent = 'Could not make the report: ' + e.message; } };
    if ($('#rClient')) $('#rClient').onclick = () => go(clientReport, '_client_report.docx');
    $('#rResearch').onclick = () => go(researchReport, '_research_report.docx');
  }

