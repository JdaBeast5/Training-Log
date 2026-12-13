// Planning prototypes for the session share card (not shipped). Injected into the
// real app page, so every style draws with the app's own fonts (Geist, Geist Mono,
// Archivo through its width axis), SHARE_CARD_INKS, PLATE_INKS, drawSashMark,
// wrapCanvasText, ordinalSuffix, APP_NAME and APP_SLOGAN. Canvas, as the app's card is.
// The display face is registered as its own FontFace pinned at stretch 68% (the
// proposed font fix), so the condensing doesn't depend on ctx.fontStretch.
(function(){
  const DISPLAY = '"Archivo Display", Archivo, Geist, sans-serif';
  const disp = (ctx, px, w = 800) => { ctx.font = `${w} ${px}px ${DISPLAY}`; };
  const sans = (ctx, px, w = 600) => { ctx.font = `${w} ${px}px Geist, sans-serif`; };
  const mono = (ctx, px, w = 500) => { ctx.font = `${w} ${px}px "Geist Mono", ui-monospace, monospace`; };
  const fit = (ctx, txt, maxW, px, min, setter) => { setter(px); while(px > min && ctx.measureText(txt).width > maxW){ px -= 2; setter(px); } return px; };
  const tracked = (ctx, txt, x, y, em, align = 'left') => { // letter-spaced caps (canvas letterSpacing where supported)
    if('letterSpacing' in ctx){ ctx.letterSpacing = em + 'px'; ctx.textAlign = align; ctx.fillText(txt, x, y); ctx.letterSpacing = '0px'; return; }
    ctx.textAlign = align; ctx.fillText(txt, x, y);
  };
  const event = b => [(b.program || '').toUpperCase(), b.week ? `WK ${b.week}${b.weeks ? '/' + b.weeks : ''}` : ''].filter(Boolean).join(' · ');
  const rr = (ctx, x, y, w, h, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); };
  const INK = () => SHARE_CARD_INKS;
  const plateInk = (unit, p) => { const k = (PLATE_INKS[unit] || {})[p]; return k ? INK().spot[k] : '#8E8E93'; };
  const plateOn = (unit, p) => { const k = (PLATE_INKS[unit] || {})[p]; return k ? INK().on[k] : '#0C0C0D'; };

  // The loaded bar, as Today's cover draws it: steel bar, dark outlines, heaviest at the collar.
  function coverBar(ctx, lead, x0, x1, cy, scale, outline){
    const full = lead.unit === 'kg' ? 25 : 45;
    const size = p => { const r = Math.sqrt(Math.min(p, full * 1.25) / full); return { w: Math.round((26 + 34 * r) * scale), h: Math.round((120 + 190 * r) * scale) }; };
    const cx = (x0 + x1) / 2, gap = 6 * scale;
    ctx.lineWidth = 6 * scale; ctx.strokeStyle = outline; ctx.lineJoin = 'round';
    ctx.fillStyle = '#A9A9A6'; rr(ctx, x0, cy - 13 * scale, x1 - x0, 26 * scale, 8 * scale); ctx.fill(); ctx.stroke();
    const colL = cx - 230 * scale, colR = cx + 230 * scale;
    ctx.fillStyle = outline; ctx.fillRect(colL - 18 * scale, cy - 40 * scale, 18 * scale, 80 * scale); ctx.fillRect(colR, cy - 40 * scale, 18 * scale, 80 * scale);
    let l = colL - 18 * scale, r = colR + 18 * scale;
    for(const p of lead.plates){
      const s = size(p); ctx.fillStyle = plateInk(lead.unit, p);
      l -= s.w + gap; rr(ctx, l, cy - s.h / 2, s.w, s.h, 10 * scale); ctx.fill(); ctx.stroke();
      rr(ctx, r + gap, cy - s.h / 2, s.w, s.h, 10 * scale); ctx.fill(); ctx.stroke(); r += s.w + gap;
    }
  }
  function statsRow(ctx, b, x, y, w, ink, mute, rule, numPx = 120){
    const tabs = [{ v: b.sets, l: 'SETS' }, { v: b.lifts, l: 'LIFTS' }].concat(b.minutes ? [{ v: b.minutes, l: 'MIN' }] : []);
    const cw = w / tabs.length;
    tabs.forEach((t, i) => {
      if(i){ ctx.fillStyle = rule; ctx.fillRect(x + cw * i, y - numPx * 0.8, 2, numPx * 1.25); }
      ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = ink; disp(ctx, numPx);
      const tx = x + cw * i + (i ? 36 : 0);
      ctx.fillText(String(t.v), tx, y);
      sans(ctx, 28, 600); ctx.fillStyle = mute; tracked(ctx, t.l, tx, y + 48, 2.5);
    });
  }
  function foot(ctx, x, y, color, sashSize = 56){
    drawSashMark(ctx, x, y - sashSize / 2, sashSize);
    ctx.fillStyle = color; ctx.textBaseline = 'middle'; sans(ctx, 30, 700); tracked(ctx, APP_NAME.toUpperCase(), x + sashSize + 18, y + 1, 3);
    ctx.textBaseline = 'alphabetic';
  }

  // ---- A. The cover poster: Today's cover, as a story. The weight is the numeral.
  function poster(ctx, card, W, H){
    const b = card.bib, ink = card.ink, spot = INK().spot[ink], on = INK().on[ink];
    const soft = on === '#FFFFFF' ? 'rgba(255,255,255,0.74)' : 'rgba(12,12,13,0.72)';
    const rule = on === '#FFFFFF' ? 'rgba(255,255,255,0.32)' : 'rgba(12,12,13,0.28)';
    const X = 84, R = W - 84, sq = H < 1500, k = sq ? 0.6 : 1;
    ctx.fillStyle = spot; ctx.fillRect(0, 0, W, H);
    let y = sq ? 96 : 250;
    foot(ctx, X, y, on, 56);
    ctx.fillStyle = on; sans(ctx, 30, 700); ctx.textAlign = 'right'; tracked(ctx, `No. ${b.number}`, R, y + 11, 1, 'right');
    y += sq ? 92 : 120;
    ctx.fillStyle = soft; sans(ctx, 32, 600); tracked(ctx, event(b) + (b.dateLabel ? ' · ' + b.dateLabel.toUpperCase() : ''), X, y, 2);
    const L = b.lead;
    y += sq ? 120 : 170;
    ctx.fillStyle = on; fit(ctx, L.name, R - X, 128 * k, 64, px => disp(ctx, px)); ctx.textAlign = 'left'; ctx.fillText(L.name, X, y);
    // The figure: "205" huge, "lb" small, "×5" medium on the same baseline (the cover's .cover-w / .cover-x).
    const num = String(parseFloat(L.weightLabel)), unit = L.unit, reps = '×' + L.reps[L.reps.length - 1];
    let big = 520 * k; const widths = px => { disp(ctx, px); const a = ctx.measureText(num).width; disp(ctx, px * 0.2, 700); const u = ctx.measureText(unit).width; disp(ctx, px * 0.42); const x = ctx.measureText(reps).width; return a + 14 + u + 22 + x; };
    while(widths(big) > R - X && big > 200) big -= 8;
    y += big * 0.84 + (sq ? 10 : 30);
    disp(ctx, big); ctx.fillText(num, X - big * 0.03, y); let cx = X - big * 0.03 + ctx.measureText(num).width + 14;
    disp(ctx, big * 0.2, 700); ctx.fillText(unit, cx, y); cx += ctx.measureText(unit).width + 22;
    disp(ctx, big * 0.42); ctx.fillText(reps, cx, y);
    if(L.plates && L.plates.length){
      y += sq ? 110 : 180; coverBar(ctx, L, X, R, y, sq ? 0.5 : 0.9, '#0C0C0D');
      if(sq) y += 60; else { y += 170; sans(ctx, 32, 600); ctx.fillStyle = on; ctx.textAlign = 'left';
      ctx.fillText(L.plates.map(p => String(p)).join(' · ') + ' each side', X, y); ctx.textAlign = 'right'; ctx.fillText(`${L.unit === 'kg' ? 20 : 45} ${L.unit} bar`, R, y); }
    }
    y += sq ? 64 : 86; ctx.textAlign = 'left'; ctx.fillStyle = soft; sans(ctx, 34, 500);
    if(sq){} else if(L.stepUp){ disp(ctx, 56); ctx.fillStyle = on; ctx.fillText(STEP_UP_CHEER, X, y); }
    else if(L.note) wrapCanvasText(ctx, L.note, X, y, R - X, 44, true, 2);
    const sy = sq ? H - 110 : 1560;
    ctx.fillStyle = rule; ctx.fillRect(X, sy - (sq ? 112 : 128), R - X, 2);
    statsRow(ctx, b, X, sy, R - X, on, soft, rule, sq ? 92 : 120);
    if(!sq){ ctx.fillStyle = soft; sans(ctx, 28, 500); ctx.textAlign = 'left'; ctx.fillText(APP_SLOGAN, X, 1690); }
  }

  // ---- B. The plate stack: the bar's loading as the hero, the maths spelled out.
  function plates(ctx, card, W, H, theme){
    const b = card.bib, L = b.lead, ink = card.ink, spot = INK().spot[ink];
    const dark = theme !== 'light';
    const ground = dark ? INK().ground : '#FAFAF7', text = dark ? INK().text : '#0C0C0D', mute = dark ? INK().text2 : '#5C5C58', rule = dark ? INK().rule : '#D6D6D0';
    const accent = (ink === 'yellow' && !dark) || (ink === 'white' && !dark) ? text : spot;
    const X = 84, R = W - 84;
    ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = spot; ctx.fillRect(0, 0, W, 18);
    let y = 250; foot(ctx, X, y, text, 56);
    ctx.fillStyle = accent; sans(ctx, 30, 700); tracked(ctx, `No. ${b.number}`, R, y + 11, 1, 'right');
    y += 116; ctx.fillStyle = mute; sans(ctx, 32, 600); tracked(ctx, event(b) + (b.dateLabel ? ' · ' + b.dateLabel.toUpperCase() : ''), X, y, 2);
    // The sleeve, close up: collar at the left, plates as tall slabs with their weights printed on them.
    const cy = 740, full = L.unit === 'kg' ? 25 : 45;
    const ps0 = L.plates && L.plates.length ? L.plates : []; const sleeveEnd = X + 54 + ps0.reduce((a, p) => a + Math.round(110 + 80 * Math.sqrt(Math.min(p, full * 1.25) / full)) + 14, 0) + 70;
    ctx.fillStyle = dark ? '#5E5E5B' : '#B9B9B4'; rr(ctx, 0, cy - 34, sleeveEnd, 68, 10); ctx.fill();
    ctx.fillStyle = dark ? '#2A2A2C' : '#0C0C0D'; ctx.fillRect(X - 10, cy - 120, 40, 240);
    let px = X + 54;
    const ps = L.plates && L.plates.length ? L.plates : [];
    for(const p of ps){
      const r = Math.sqrt(Math.min(p, full * 1.25) / full), h = Math.round(260 + 380 * r), w = Math.round(110 + 80 * r);
      ctx.fillStyle = plateInk(L.unit, p); rr(ctx, px, cy - h / 2, w, h, 22); ctx.fill();
      ctx.save(); ctx.translate(px + w / 2, cy); ctx.rotate(-Math.PI / 2); ctx.fillStyle = plateOn(L.unit, p); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      disp(ctx, Math.min(150, w * 1.05)); ctx.fillText(String(p), 0, 4); ctx.restore();
      px += w + 14;
    }
    px += 70;
    // The rest of the sleeve: the weight, big, where the next plate would go.
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = text;
    const num = String(parseFloat(L.weightLabel));
    const big = fit(ctx, num, R - px - 30, 330, 160, s => disp(ctx, s));
    ctx.fillText(num, px + 30, cy + 40);
    disp(ctx, 96); ctx.fillText(`${L.unit} ×${L.reps[L.reps.length - 1]}`, px + 34, cy + 150);
    ctx.fillStyle = mute; sans(ctx, 30, 500);
    ctx.fillText(`${L.unit === 'kg' ? 20 : 45} bar + 2 × (${ps.join(' + ')})`, px + 34, cy + 214);
    y = cy + 470; ctx.fillStyle = text; disp(ctx, 130); ctx.fillText(L.name, X, y);
    y += 74; ctx.fillStyle = mute; sans(ctx, 34, 500);
    if(L.stepUp){ disp(ctx, 56); ctx.fillStyle = accent; ctx.fillText(STEP_UP_CHEER, X, y + 6); }
    else if(L.note) wrapCanvasText(ctx, L.note, X, y, R - X, 44, true, 2);
    ctx.fillStyle = rule; ctx.fillRect(X, 1410, R - X, 2);
    statsRow(ctx, b, X, 1550, R - X, text, mute, rule, 110);
    ctx.fillStyle = mute; sans(ctx, 28, 500); ctx.textAlign = 'left'; ctx.fillText(APP_SLOGAN, X, 1690);
  }

  // ---- C. The step ladder: every training day on the log is a step; today is the top one.
  function ladder(ctx, card, W, H, theme){
    const b = card.bib, L = b.lead, ink = card.ink, spot = INK().spot[ink], on = INK().on[ink];
    const dark = theme !== 'light';
    const ground = dark ? INK().ground : '#FAFAF7', text = dark ? INK().text : '#0C0C0D', mute = dark ? INK().text2 : '#5C5C58';
    const stepFill = dark ? '#1C1C1E' : '#E9E9E4', stepEdge = dark ? '#3A3A3E' : '#CFCFC9';
    const X = 84, R = W - 84;
    ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);
    let y = 250; foot(ctx, X, y, text, 56);
    y += 116; ctx.fillStyle = mute; sans(ctx, 32, 600); tracked(ctx, event(b) + (b.dateLabel ? ' · ' + b.dateLabel.toUpperCase() : ''), X, y, 2);
    // The headline: "Step 9." in the display face, the day's sub-line under it.
    y += 250; ctx.fillStyle = text; disp(ctx, 250); ctx.textAlign = 'left'; ctx.fillText(`Step ${b.number}.`, X - 6, y);
    y += 70; ctx.fillStyle = mute; sans(ctx, 36, 500); ctx.fillText(`your ${b.number}${ordinalSuffix(b.number)} training day on the log`, X, y);
    // The staircase: at most 12 steps shown; with more days the first step reads "1–n".
    const shown = Math.min(b.number, 12), base = 1440, topY = 860, sw = (R - X) / shown, rise = (base - topY) / shown;
    for(let i = 0; i < shown; i++){
      const n = b.number - shown + 1 + i, isToday = i === shown - 1, h = rise * (i + 1), x = X + sw * i;
      ctx.fillStyle = isToday ? spot : stepFill; ctx.fillRect(x, base - h, sw - 6, h);
      if(!isToday){ ctx.strokeStyle = stepEdge; ctx.lineWidth = 2; ctx.strokeRect(x + 1, base - h + 1, sw - 8, h - 2); }
      ctx.fillStyle = isToday ? on : mute; ctx.textAlign = 'center';
      if(isToday){ disp(ctx, Math.min(64, sw * 0.7)); ctx.fillText(String(n), x + (sw - 6) / 2, base - h + 70); }
      else { sans(ctx, Math.min(26, sw * 0.32), 600); ctx.fillText(i === 0 && b.number > shown ? `1–${n}` : String(n), x + (sw - 6) / 2, base - h + 40); }
    }
    // On the top step: the lead lift.
    ctx.textAlign = 'right'; ctx.fillStyle = text; disp(ctx, 76);
    ctx.fillText(`${L.name} ${parseFloat(L.weightLabel)} ×${L.reps[L.reps.length - 1]}`, R, topY - 40);
    ctx.textAlign = 'left'; ctx.fillStyle = mute; sans(ctx, 32, 500);
    if(L.stepUp){ disp(ctx, 56); ctx.fillStyle = spot; ctx.fillText(STEP_UP_CHEER, X, base + 80); }
    else if(L.note) wrapCanvasText(ctx, L.note, X, base + 70, R - X, 42, true, 1);
    statsRow(ctx, b, X, 1600, R - X, text, mute, dark ? INK().rule : '#D6D6D0', 92);
    ctx.fillStyle = mute; sans(ctx, 28, 500); ctx.textAlign = 'left'; ctx.fillText(APP_SLOGAN, X, 1700);
  }

  // ---- D. The logbook slip: a printed training-log page, a rubber stamp of the number.
  function logbook(ctx, card, W, H){
    const b = card.bib, L = b.lead, ink = card.ink, spot = INK().spot[ink];
    const paper = '#FAFAF7', text = '#0C0C0D', mute = '#5C5C58', rule = '#C9C9C3';
    const stampInk = (ink === 'yellow' || ink === 'white') ? INK().spot.red : spot;
    ctx.fillStyle = spot; ctx.fillRect(0, 0, W, H);
    const x0 = 150, x1 = W - 150, y0 = 250, y1 = 1420;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.25)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16;
    ctx.fillStyle = paper; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y1);
    const teeth = 26, tw = (x1 - x0) / teeth; for(let i = teeth; i > 0; i--){ ctx.lineTo(x0 + tw * (i - 0.5), y1 + 22); ctx.lineTo(x0 + tw * (i - 1), y1); }
    ctx.closePath(); ctx.fill(); ctx.restore();
    const X = x0 + 56, R = x1 - 56; let y = y0 + 110;
    drawSashMark(ctx, W / 2 - 34, y - 70, 68);
    y += 64; ctx.fillStyle = text; ctx.textAlign = 'center'; sans(ctx, 34, 700); tracked(ctx, APP_NAME.toUpperCase(), W / 2, y, 6, 'center');
    y += 50; ctx.fillStyle = mute; mono(ctx, 26); ctx.fillText(`LOGBOOK · DAY No. ${String(b.number).padStart(4, '0')}`, W / 2, y);
    y += 40; ctx.fillText([(b.dateLabel || '').toUpperCase(), event(b)].filter(Boolean).join(' · '), W / 2, y);
    const dash = yy => { ctx.fillStyle = rule; for(let x = X; x < R; x += 18) ctx.fillRect(x, yy, 10, 2); };
    y += 50; dash(y);
    const row = (l, r, yy, big) => { ctx.textAlign = 'left'; ctx.fillStyle = text; big ? disp(ctx, 76) : mono(ctx, 34, 500); ctx.fillText(l, X, yy); ctx.textAlign = 'right'; big ? disp(ctx, 76) : mono(ctx, 34, 500); ctx.fillText(r, R, yy); };
    y += 100; row(L.name, `${L.weightLabel} × ${L.reps.join(', ')}`, y, true);
    if(L.plates && L.plates.length){ y += 52; ctx.fillStyle = mute; mono(ctx, 26); ctx.textAlign = 'left'; ctx.fillText(`  ${L.plates.join(' + ')} each side`, X, y); }
    y += 52; ctx.fillStyle = mute; sans(ctx, 28, 500); ctx.textAlign = 'left';
    if(L.stepUp){ disp(ctx, 48); ctx.fillStyle = stampInk; ctx.fillText(STEP_UP_CHEER, X, y + 10); } else if(L.note) wrapCanvasText(ctx, L.note, X, y, R - X, 38, true, 2);
    y += 110; dash(y);
    const rowsTop = y;
    for(const [l, v] of [['SETS', b.sets], ['LIFTS', b.lifts]].concat(b.minutes ? [['MIN', b.minutes]] : [])){ y += 78; row(l, String(v), y); }
    y += 48; dash(y); y += 8; dash(y);
    y += 70; ctx.fillStyle = mute; mono(ctx, 26); ctx.textAlign = 'center'; ctx.fillText(APP_SLOGAN.toUpperCase(), W / 2, y);
    // The Sash as the slip's barcode.
    y += 40; const bw = 420; SASH_ORDER.forEach((k, i) => { ctx.fillStyle = INK().spot[k]; ctx.fillRect(W / 2 - bw / 2 + i * (bw / 5), y, bw / 5 - 6, 40); });
    // The stamp: the number, in the day's ink, over the top right.
    ctx.save(); ctx.translate(X + 250, rowsTop + 130); ctx.rotate(-9 * Math.PI / 180); ctx.globalAlpha = 0.92;
    ctx.strokeStyle = stampInk; ctx.lineWidth = 6; rr(ctx, -130, -80, 260, 160, 18); ctx.stroke();
    ctx.fillStyle = stampInk; ctx.textAlign = 'center'; disp(ctx, 112); ctx.fillText(`No.${b.number}`, 0, 34); sans(ctx, 18, 700); tracked(ctx, 'ON THE LOG', 0, 62, 3, 'center');
    ctx.restore();
  }

  window.__shareStyles = { poster, plates, ladder, logbook };
})();
