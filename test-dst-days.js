'use strict';
// v3.860 (ENG-6, engineering review 2026-12-22): day counts on local midnights
// floored (today - start) / 86400000. After the spring change a span crossing it
// is an hour short, so the floor ran a whole day behind until November: the block
// week, the cycle-phase day and two reminders. Now one daysBetween (rounded).
// Run under TZ=America/New_York (a child process), with the REAL functions.
const { execFileSync } = require('child_process');
const vm = require('vm');
const { readIndexSource, extractFunction, extractConst, makeRunner } = require('./testHelpers.js');

if(process.env.__DST_CHILD !== '1'){
  const { test, run } = makeRunner('test-dst-days.js');
  test('under America/New_York across 8 March 2026, the block week, the cycle day and both reminders count whole days', ()=>{
    const out = execFileSync(process.execPath, [__filename], {env: {...process.env, TZ: 'America/New_York', __DST_CHILD: '1'}, encoding: 'utf8'});
    const r = JSON.parse(out.trim().split('\n').pop());
    if(r.error) throw new Error(r.error);
    const assert = require('assert');
    assert.strictEqual(r.offsetChanges, true, 'anchor: the child really runs with a DST change (2 Mar and 9 Mar have different offsets)');
    assert.strictEqual(r.floorWouldBe, 6, 'anchor: the old floor gives 6 days from 2 to 9 March in New York');
    assert.strictEqual(r.days, 7, 'daysBetween 2026-03-02 to 2026-03-09 is 7');
    assert.strictEqual(r.week9, 2, 'getMesocycleWeek on 9 March (cycle start 2 March): week 2');
    assert.strictEqual(r.week16, 3, 'getMesocycleWeek on 16 March: week 3');
    assert.strictEqual(r.cycleDay, 15, 'computeCyclePhase: last period 2 March, today 16 March, is cycle day 15');
    assert.strictEqual(r.resting, true, 'a region resting since 6 March is stale (10 days) on 16 March');
    assert.ok(/It's been 10 days/.test(r.weighIn || ''), 'the weigh-in reminder says 10 days (' + r.weighIn + ')');
    assert.strictEqual(r.floorSites, 0, 'no day count on local midnights floors /86400000 any more');
  });
  run();
} else {
  try{
    const src = readIndexSource();
    let TODAY = '2026-03-09';
    const store = {};
    const ctx = {
      window: {storage: {get: async k => (k in store ? {value: store[k]} : null), set: async (k, v) => { store[k] = v; }}},
      getTodayKey: () => TODAY,
      getRestingRegions: async () => ['Left knee'],
      fetchAllWeightEntries: async () => [{date: '2026-03-06', weight: 180}],
      JSON, Math, Date, Array, Object, Number, String, Set, console,
    };
    vm.createContext(ctx);
    vm.runInContext([
      extractFunction(src, 'parseDateKey'), extractFunction(src, 'daysBetween'),
      extractFunction(src, 'getMesocycleWeek'), extractFunction(src, 'computeCyclePhase'),
      extractConst(src, 'CYCLE_PHASES'),
      'const STALE_RESTING_DAYS = 10; const STALE_WEIGHIN_DAYS = 10;',
      extractFunction(src, 'getStaleRestingRegionInsight'), extractFunction(src, 'getWeighInReminderInsight'),
      'this.__f = {daysBetween, getMesocycleWeek, computeCyclePhase, getStaleRestingRegionInsight, getWeighInReminderInsight};',
    ].join('\n'), ctx);
    const f = ctx.__f;
    (async () => {
      const a = new Date('2026-03-02T00:00:00'), b = new Date('2026-03-09T00:00:00');
      store['program-cycle-start'] = '2026-03-02';
      // Two sessions in each finished block, so every block counts.
      store['activity-dates'] = JSON.stringify(['2026-03-02', '2026-03-04', '2026-03-09', '2026-03-11']);
      const week9 = await f.getMesocycleWeek();
      TODAY = '2026-03-16';
      const week16 = await f.getMesocycleWeek();
      const phase = f.computeCyclePhase('2026-03-02', 28);
      store['resting-regions-since'] = JSON.stringify({'Left knee': '2026-03-06'});
      const resting = !!(await f.getStaleRestingRegionInsight());
      const weighIn = await f.getWeighInReminderInsight();
      const floorSites = (src.match(/Math\.floor\(\([^;]*?\)\s*\/\s*86400000\)/g) || []).length;
      console.log(JSON.stringify({
        offsetChanges: a.getTimezoneOffset() !== b.getTimezoneOffset(),
        floorWouldBe: Math.floor((b - a) / 86400000), days: f.daysBetween('2026-03-02', '2026-03-09'),
        week9, week16, cycleDay: phase && (phase.dayInCycle != null ? phase.dayInCycle : phase.day), resting, weighIn, floorSites,
      }));
    })().catch(e => console.log(JSON.stringify({error: String(e && e.stack || e)})));
  }catch(e){ console.log(JSON.stringify({error: String(e && e.stack || e)})); }
}
