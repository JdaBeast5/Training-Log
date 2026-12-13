'use strict';
// Prototype markup for the weekly-split builder and routine import. Each frame
// is injected into the real app's #routineBuilder (the real .rb-* rules apply).
const I = {
  more: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/></svg>',
  moon: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M14.2 10.6A6 6 0 1 1 9.4 3 5 5 0 0 0 14.2 10.6Z"/></svg>',
  check: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4.5 10.5 8.5 14.5 15.5 6"/></svg>',
  link: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><polyline points="6.5 10.2 9 12.6 13.5 7.6"/></svg>',
  warn: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><line x1="10" y1="6" x2="10" y2="11"/><circle cx="10" cy="14" r=".6" fill="currentColor"/></svg>',
  bad: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><line x1="7" y1="7" x2="13" y2="13"/><line x1="13" y1="7" x2="7" y2="13"/></svg>',
  skip: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><line x1="6.5" y1="10" x2="13.5" y2="10"/></svg>',
  up: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5 9 10 4 15 9"/><line x1="10" y1="4" x2="10" y2="16"/></svg>',
  grp: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 3H4v14h2"/><line x1="9" y1="7" x2="16" y2="7"/><line x1="9" y1="13" x2="16" y2="13"/></svg>',
  plus: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><line x1="10" y1="4" x2="10" y2="16"/><line x1="4" y1="10" x2="16" y2="10"/></svg>',
  search: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="9" cy="9" r="5.5"/><line x1="13.2" y1="13.2" x2="17" y2="17"/></svg>',
  paste: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2.5" width="6" height="3.5" rx="1"/><line x1="8.5" y1="11" x2="15.5" y2="11"/><line x1="8.5" y1="15" x2="13.5" y2="15"/></svg>',
  file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M6 2.5h8l5 5V21a.5.5 0 0 1-.5.5h-12.5A.5.5 0 0 1 5.5 21V3a.5.5 0 0 1 .5-.5Z"/><path d="M14 2.5V8h5"/></svg>',
  photo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="2.5"/><circle cx="12" cy="12.5" r="3.8"/><path d="M8.5 5 10 3h4l1.5 2"/></svg>',
  spark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c.6 4.5 2.5 6.4 7 7-4.5.6-6.4 2.5-7 7-.6-4.5-2.5-6.4-7-7 4.5-.6 6.4-2.5 7-7Z"/></svg>',
  csv: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16M9 4v16"/></svg>',
  lt: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 7V4h3M14 4h3v3M17 13v3h-3M6 16H3v-3"/><line x1="7" y1="8.5" x2="13" y2="8.5"/><line x1="7" y1="11.5" x2="11" y2="11.5"/></svg>',
  info: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7.5"/><line x1="10" y1="9" x2="10" y2="14"/><circle cx="10" cy="6.2" r=".6" fill="currentColor"/></svg>',
};
const CHEV = '<svg class="rb-chev" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 5.5 15.5 12 9 18.5"/></svg>';

const WEEK = [
  ['Mon', 'Push', '', 'P', '6 exercises · 18 sets · ~55 min', true],
  ['Tue', 'Pull', 'p-blue', 'P', '6 exercises · 17 sets · ~50 min'],
  ['Wed', null],
  ['Thu', 'Legs', 'p-yellow', 'L', '5 exercises · 16 sets · ~60 min'],
  ['Fri', 'Push', '', 'P', 'Same as Monday'],
  ['Sat', 'Pull', 'p-blue', 'P', 'Same as Tuesday'],
  ['Sun', null],
];
function weekRows(sel){
  return WEEK.map(([wd, name, plate, letter, meta, today]) => name
    ? `<li${sel === wd ? ' class="sel"' : ''}><span class="wd${today ? ' today' : ''}">${wd}</span><span class="dot ${plate}" aria-hidden="true">${letter}</span><span class="t"><b>${name}</b><span>${meta}</span></span><button class="more" aria-label="${wd}, ${name}: more">${I.more}</button></li>`
    : `<li><span class="wd">${wd}</span><span class="dot rest" aria-hidden="true">${I.moon}</span><span class="t restt"><b>Rest</b><span>No session</span></span><button class="addw">Add</button></li>`).join('');
}
function weekBody(sel){
  return `<div class="rb-eyebrow">Your routine</div>
    <div class="rb-name" style="font-family:var(--font-display);font-stretch:68%;font-weight:800;font-size:38px;line-height:1.05">PPL, 6 days</div>
    <div class="seg" role="group" aria-label="When you train"><button aria-pressed="true">Set weekdays</button><button aria-pressed="false">In order, whenever I train</button></div>
    <div class="seg-note">Today opens on the day's workout. Miss a day and the week carries on.</div>
    <ul class="wk">${weekRows(sel)}</ul>
    <div class="wk-sum">3 workouts · 5 training days · 86 sets a week</div>`;
}

const F = {};
F.week = () => ({
  title: 'Your week',
  body: weekBody('Mon'),
  foot: `<button class="rb-quiet">Import</button><button class="save-btn">Start</button>`,
  sheet: `<div class="grab"></div><h3>Copy Push</h3><div class="sub">Monday · 6 exercises. Pick the days it repeats on.</div>
    <div class="daypick" role="group" aria-label="Days">
      <button disabled>Mon<small>Push</small></button><button aria-pressed="false">Tue<small>Pull</small></button><button aria-pressed="false">Wed<small>Rest</small></button><button aria-pressed="true">Thu<small>Legs</small></button><button aria-pressed="true">Fri<small>Push</small></button><button aria-pressed="false">Sat<small>Pull</small></button><button aria-pressed="false">Sun<small>Rest</small></button></div>
    <div class="opt"><span class="radio on"></span><div><b>The same workout</b><span>One Push: edit it once, and its history and next weights carry across both days.</span></div></div>
    <div class="opt"><span class="radio"></span><div><b>A separate copy</b><span>"Push B", to change on its own, for a heavy and a light day.</span></div></div>
    <div class="row2"><button class="rb-quiet">Cancel</button><button class="save-btn">Put Push on Thu, Fri</button></div>`,
});

function xr(name, meta, lib, extra){
  return `<div class="xr"><div class="xr-top"><div class="xr-name">${name}<span class="lib${lib ? '' : ' own'}">${I.link}${lib ? 'Library' : 'Your own'}</span><small>${meta}</small></div>${extra || CHEV}</div></div>`;
}
F.day = () => ({
  title: 'Monday',
  body: `<div class="rb-day-head"><span class="rb-num" aria-hidden="true">1</span><input class="rb-day-name" value="Push" aria-label="Workout name"></div>
    <div class="rb-count-row"><span>6 exercises · 18 sets · ~55 min</span><span>Mon, Fri</span></div>
    <div class="xr" style="padding-top:6px"><div class="xr-top"><div class="xr-name">Bench Press<span class="lib">${I.link}Library</span></div></div>
      <div class="fields">
        <div class="fld"><label>Sets</label><div class="in">4</div></div>
        <div class="fld"><label>Reps</label><div class="in focus">6–8</div></div>
        <div class="fld"><label>Rest</label><div class="in">3:00</div></div>
        <div class="fld"><label>RPE</label><div class="in">8</div></div></div>
      <div class="note-in">Pause 1 s on the chest</div>
      <div class="xr-acts"><button>${I.up}Move up</button><button>${I.grp}Group with next</button><button class="neg">Remove</button></div></div>
    ${xr('Overhead Press', '3 × 8–10 · rest 2:00 · RPE 8', true)}
    <div class="grp"><div class="grp-head">Superset<span class="chip">Rest 1:30 after both</span><span class="ungrp">Ungroup</span></div>
      ${xr('Incline DB Press', '3 × 10–12 · no rest before the next', true)}
      ${xr('Cable Fly', '3 × 12–15', true)}</div>
    <div class="grp"><div class="grp-head">Circuit · 3 rounds<span class="chip">Rest 1:00 per round</span><span class="ungrp">Ungroup</span></div>
      ${xr('Lateral Raise', '3 × 12–15', true)}
      ${xr('Rope Pushdown', '3 × 12–15 · "Elbows pinned"', false)}</div>
    <div class="addrow">${I.search}Add an exercise</div>`,
  foot: `<button class="rb-quiet">Week</button><button class="save-btn">Done</button>`,
});

F.importEntry = () => ({
  title: 'Bring your routine',
  body: `<div class="h-big">Where is it written down?</div>
    <p class="lede">Bring it as it is. We read it, match each lift to the library, and show you everything before anything is saved.</p>
    <div class="src"><span class="ic">${I.paste}</span><span><b>Paste text</b><span>From Notes, a message, an email or a spreadsheet</span></span>${CHEV}</div>
    <div class="src"><span class="ic">${I.file}</span><span><b>Upload a file</b><span>.txt, .csv or Word (.docx). Read on this phone; nothing is sent.</span></span>${CHEV}</div>
    <div class="src"><span class="ic">${I.photo}</span><span><b>Photo or PDF?</b><span>Copy its text with Live Text, then paste it here</span></span><svg class="rb-chev" style="transform:rotate(90deg)" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 5.5 15.5 12 9 18.5"/></svg></div>
    <div class="help"><b>On iPhone, in about 10 seconds</b><ol>
      <li>Open the photo in Photos, or the PDF in Files.</li>
      <li>Tap <span class="lt">${I.lt}</span>, or press and hold the text, then <b>Select All</b>.</li>
      <li><b>Copy</b>, come back here, and tap Paste.</li></ol>
      <button>Paste what I copied</button></div>
    <div class="src"><span class="ic">${I.spark}</span><span><b>Read it for me<span class="key">Your key</span></b><span>Send the photo or PDF to Claude with your own API key. It's sent to Anthropic.</span></span>${CHEV}</div>
    <div class="src"><span class="ic">${I.csv}</span><span><b>From Strong or Hevy</b><span>Your export file; we build the routine from your sessions</span></span>${CHEV}</div>`,
  foot: '',
});

function rv(cls, icon, src, to, extra){
  return `<div class="rv ${cls}"><span class="st">${icon}</span><div><div class="src-l">${src}</div><div class="to">${to}</div>${extra || ''}</div></div>`;
}
F.review = () => ({
  title: 'Check it',
  body: `<div class="h-big" style="font-size:30px">4 workouts, 22 lifts</div>
    <div class="rv-sum"><span class="pill"><i></i>19 matched</span><span class="pill warn"><i></i>2 to check</span><span class="pill bad"><i></i>1 not found</span><span class="pill" style="background:none;border:1px solid var(--rule-strong)">1 skipped</span></div>
    <div class="seg" style="margin-top:4px" role="group" aria-label="When you train"><button aria-pressed="true">Mon Tue Thu Fri, as written</button><button aria-pressed="false">In order</button></div>
    <div class="rv-day"><b>Push</b><span class="p-dim" style="font-size:13px">5 lifts</span><span class="wdsel">Mon ▾</span></div>
    ${rv('', I.link, 'Bench 4x6-8 rest 3min', 'Bench Press <small>· 4 × 6–8 · rest 3:00</small>')}
    ${rv('', I.link, 'OHP 3x8-10 @8', 'Overhead Press <small>· 3 × 8–10 · RPE 8</small>')}
    ${rv('warn', I.warn, 'DB press 3x10', 'Which DB press?', '<div class="cands"><button>DB Shoulder Press</button><button>DB Bench Press</button><button class="q">Search</button></div>')}
    ${rv('', I.link, 'SS: flyes 3x12 / pushdowns 3x12', 'Superset <small>· Cable Fly + Rope Pushdown · 3 × 12</small>')}
    ${rv('skip', I.skip, 'warm up 10 min bike', 'Skipped: not a lift <small>· <u>Add it anyway</u></small>')}
    <div class="rv-day"><b>Pull</b><span class="p-dim" style="font-size:13px">6 lifts</span><span class="wdsel">Tue ▾</span></div>
    ${rv('bad', I.bad, 'Hammer strength iso row 3x12', 'Not in the library', '<div class="cands"><button>Chest-Supported Row</button><button class="q">Search</button><button class="q">Keep as my own</button></div>')}
    ${rv('', I.link, 'Pull ups 4xAMRAP', 'Pull-ups (or assisted) <small>· 4 × max reps</small>')}`,
  foot: `<button class="rb-quiet">Edit days</button><button class="save-btn" disabled>Fix 3 lines to start</button><div class="footnote">Nothing is saved until you tap Start.</div>`,
  footClass: 'wfn',
});

F.edit = () => ({
  title: 'Edit routine',
  body: `<div class="rb-eyebrow">In use since Mon 2 Nov · 14 sessions</div>
    <div class="rb-name" style="font-family:var(--font-display);font-stretch:68%;font-weight:800;font-size:38px;line-height:1.05">PPL, 6 days</div>
    <div class="seg" role="group" aria-label="When you train"><button aria-pressed="false">Set weekdays</button><button aria-pressed="true">In order, whenever I train</button></div>
    <div class="seg-note">Today offers the next workout in the list, whatever the day. Rest when you need to.</div>
    <ul class="wk">
      <li><span class="wd">1</span><span class="dot" aria-hidden="true">P</span><span class="t"><b>Push</b><span class="done">${I.check}Done Mon</span></span><button class="more" aria-label="Push: more">${I.more}</button></li>
      <li><span class="wd">2</span><span class="dot p-blue" aria-hidden="true">P</span><span class="t"><b>Pull</b><span class="done">${I.check}Done Tue</span></span><button class="more" aria-label="Pull: more">${I.more}</button></li>
      <li class="sel"><span class="wd">3</span><span class="dot p-yellow" aria-hidden="true">L</span><span class="t"><b>Legs<span class="next">Next</span></b><span>5 exercises · 16 sets · ~60 min</span></span><button class="more" aria-label="Legs: more">${I.more}</button></li>
      <li><span class="wd">4</span><span class="dot p-green" aria-hidden="true">A</span><span class="t"><b>Arms</b><span>New · 5 exercises</span></span><button class="more" aria-label="Arms: more">${I.more}</button></li>
    </ul>
    <div class="addrow" style="margin-top:12px">${I.plus}Add a workout</div>
    <div class="banner" style="margin-top:14px">${I.info}<span><b>Changes start with your next session.</b> What you've logged stays as it is. A lift you keep keeps its history and its next weight; one you remove keeps its history in Progress.</span></div>
    <button class="rb-delete" style="margin-top:10px">Delete routine</button>`,
  foot: `<button class="rb-quiet">Cancel</button><button class="save-btn">Save changes</button>`,
});

module.exports = { F, I, weekBody, CHEV };
