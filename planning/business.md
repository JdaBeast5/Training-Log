# Business: strategy, model, funnel, and what blocks success

Owner: business-manager. Written 2026-11-07 against **v3.514** (`APP_VERSION`, `index.html:7622`). Line numbers are `index.html` at v3.514 unless a file is named. **Revised 2026-11-07 against v3.516** (`APP_VERSION`, `index.html:7618`) for the pre-D1 alignment round: the app is now **Liftnext** (display name only; storage keys unchanged), and the owner approved the three-layer money model ("Love it"), so §3 now covers the coach plan and coach programs (§3.8, BIZ-23, BIZ-24). "Training Log" below means the same app under its old name. Inputs: `CLAUDE.md`, `HANDOFF-v59.md` (Addenda 39–41), every file in `planning/`, a first-launch walk in Playwright, and the web sources linked inline.

**Mandate (owner):** make Training Log the most successful exercise-tracking and workout app in the world. "Anything he sees that needs fixing and optimizing, goes."

**What "successful" can honestly mean today.** Training Log is a personal PWA with one known user, no accounts, no server, no analytics and no store listing. Nothing in this file assumes users, revenue or growth that don't exist. Every market number carries its source. Where a number couldn't be checked, it says so.

---

## 0. The short version

1. **The product is already ahead on the hard part.** It has free progression, deloads, warm-ups, plate math, free barcode lookup and no ads (research §5, §7). On price and breadth it beats every app in the comparison table.
2. **It is not yet a product anyone else can find, start or trust with years of data.** The five blockers, in order:
   1. No go-to-market at all: a generic name, an empty README, no page metadata, no store listing, and a manifest whose claims are out of date.
   2. First launch hands a stranger somebody else's workout and somebody else's calorie target.
   3. All data lives in one browser. The first backup nudge waits 10 sessions, and Safari ignores the persistence request.
   4. The AI features are wired into the most visible places, but they need the user's own Anthropic key, so for almost every stranger they are dead ends.
   5. There's no way to measure activation or retention, and nothing a user shares links back to the app.
3. **Revised 2026-11-30 (owner: "C"; `trial-paywall-2026-12.md`):** hybrid C supersedes layer 1 below. Free forever: logging, your own routines, history and charts, food, health tracking, backup and export, BYO-key AI, the three starter programs (Strength & Size, Bodyweight, Mobility & Flexibility), all 13 Medically Modified styles and Senior Strength & Balance, and a free membership on request. The other 20 built-in programs *(21 from 2026-12-24: Hybrid Movement and Desk Worker / Posture are in Plus)* are in Platestep Plus after a 14-day trial. Anyone who logs a set before Plus launches keeps every program free.

   **Earlier model, kept as the record: owner-approved 2026-11-07, three layers, "Love it".**
   1. **Free forever on the phone:** everything we build that runs on the device, with no ads and no quotas, including every built-in program.
   2. **Liftnext Pro, later:** a subscription only for new things that run on our servers (hosted AI, cloud sync). Early users get a founding price. The switch-on is triggered by metrics, not a date, and Play billing comes first.
   3. **Revenue that never touches the free app:** a coach plan where the coach pays and the clients stay free (BIZ-23), and paid programs written by real coaches with a revenue share (BIZ-24). The built-in programs stay free.

   Details in §3; the coach layer is §3.8. **Revised 2026-11-23 (owner yes):** layer 2 is now **Platestep Plus**, holding *new* extras on the phone as well as on our servers. Layer 1's floor is everything in the app at public launch. See §3's adopted note and `monetization-2026-11.md`.
4. **North star:** *weekly active trainers*, meaning people who log at least 2 training sessions in a calendar week (§4).

---

## 1. Target users and the job they hire the app for

| Segment | Who | The job | Why Training Log fits | Evidence |
|---|---|---|---|---|
| **Primary: the self-coached lifter** | Trains 3–6 days a week with free weights, follows or wants a proven program, and is tired of paying for basics | "Tell me what to lift today and whether to add weight, and make logging it take one tap." | One-tap set chips (`renderSetChips` 30776), free double progression with RPE (`analyzeProgressionSignal` 27477), deloads (`isDeloadWeek` 14915), and about 25 authored programs | Paywalled progression at Hevy Trainer, Alpha Progression and RP (research §3); paywall complaints (research §4) |
| **Secondary: the lifter who also eats to a target** | Logs food daily during a cut or lean bulk | "Keep my training and my calories in one place, and tell me if the calorie target is right." | Free barcode (35155), photo and describe logging, macro targets; trend weight and adaptive TDEE are planned (BL-16, BL-17, BL-27) | MacroFactor has no free tier (research §4). Redditors reportedly prefer separate apps (second-hand, research §4), so each half must be as good as the specialist |
| **Tertiary: the careful trainee** | Rehab, prenatal or postpartum, hypertension, seniors | "Train safely around my condition." | Medical styles and care tracking (`MEDICAL_STYLES` 11352, `renderCare` 44606) | No competitor programs clinical populations (roadmap theme 1). **This is also the biggest liability risk for a public launch** (§5, blocker 6) |

**Not the target:** people who want social feeds (Hevy's feed draws complaints; research §4), and people who want a generated workout every day (Fitbod's progression complaints; research §3).

**The one-sentence promise** (for the first screen, the store and the README, and testable against the code):
> "Proven programs that tell you what to lift next, one tap per set. Free, no ads, no account, and your logs stay on your phone."

Every clause is true at v3.514. The privacy clause is "your **logs** stay on your phone", not "nothing leaves your phone": food search goes to USDA and Open Food Facts, and the AI features go to Anthropic with the user's key (6630).

**The promise, revised again 2026-11-30 (owner: "4 softer"):** "Programs built on published research that tell you what to lift next, one tap per set. Free to log and to start, with no ads and no account, and your logs stay on your phone." *(Owner 2026-11-30, "4 softer": "Proven programs" becomes research-based wording until the clinician's review (BIZ-15) passes. It can come back after that review, as its own item, with the clinician's yes on record.)* It ships with BIZ-35 (roadmap 72f1). The "C" version below is kept as the record.

**The promise, revised 2026-11-30 (owner: "C"):** "Proven programs that tell you what to lift next, one tap per set. **Free to log and to start, with no ads and no account,** and your logs stay on your phone." Every clause stays true once the library is behind Platestep Plus. It ships everywhere at once with BIZ-35 (README, page metadata, manifest, first screen). The promise above is kept as the record.

**Two conditions found in the alignment round (2026-11-07, v3.516):**
- **The privacy clause needs its exception said where it applies.** The AI features do send logs: Cross-Metric Insights (`generateCrossMetricInsights`, `index.html:42536`) sends body weight, nutrition, sleep, water, RPE, pain check-ins and PRs to Anthropic when the user taps it with their own key. The clause stays true by default only if every AI entry point says what it sends before the first use (an extension of BIZ-06). Otherwise the public line becomes "…and your logs stay on your phone unless you use AI with your own key."
- **"Proven programs" holds only for established programs at a proper dose.** The program audit found the low day-count variants under-dosed (H-3; BL-37 is needs-owner). Until BL-37 ships, public copy should say "programs built on published research, with the sources shown in the app" (marketing.md §2's own fallback).

---

## 2. Positioning against the five named competitors

| | Strong | Hevy | Fitbod | MacroFactor (+Workouts) | WHOOP | **Training Log** |
|---|---|---|---|---|---|---|
| What they sell | A fast, plain logbook | Logbook + social + Trainer (Pro) | AI-generated workouts | Adaptive nutrition; a new workout logger (Jan 2026) | Recovery wearable | Proven programs + progression + food + recovery, free |
| Price (as reported) | Pro $29.99/yr | Pro $2.99/mo, $23.99/yr, $74.99 lifetime | $15.99/mo or $95.99/yr | $11.99/mo, $71.99/yr; no free tier | Membership | **Free, no ads** |
| Their weak spot | No progression help (research §3) | Free tier tighter than it looks; feed can't be turned off | Progression called "randomized" | Paid only | Strength Trainer UX complaints; ignores muscle fatigue | No store presence; one-device data; AI needs your own key |
| How we win | Same 1-tap speed, plus programs and progression | The free tier is the whole app | Proven, cited programs instead of generated ones | Free trend weight + adaptive TDEE with the maths shown (BL-16/17/27) | Readiness from the sets you actually did, plus HRV (BL-21) | — |

Prices are from `planning/research.md` §1 (dated snapshots, third-party sources). Re-check them before quoting any of them publicly.

**Positioning statement:** *the free, private training app that coaches you like the paid ones.* Against Strong and Hevy we compete on coaching, against Fitbod on proven programs, against MacroFactor on price, and against WHOOP on knowing the lifting. We do **not** compete on social, wearables or watch logging until the Capacitor track exists.

**Positioning, revised 2026-11-30 (owner: "C"):** *the private training app that coaches you like the paid ones, and is free to log and to start.* "The free tier is the whole app" no longer holds, so it isn't used anywhere. What we still say: logging, progression on your own routines, your data and the starter programs are free, with no quotas.
- The first differentiator below becomes **"no ads, and no paywall on logging, your data, the starter programs or anything safety-related"**.
- The Hevy column's "how we win" becomes "a free tier with no quotas, plus a full library for less than Boostcamp".

**Differentiators to protect** (don't trade these away for growth):
- No ads, and no paywall on anything that costs nothing to run.
- One-tap set logging, with tap counts enforced in tests (roadmap theme 5).
- Every program rule cited and unit-tested (`content-citations.js`, program audit).
- No account needed to start.

---

## 3. Business model: free at launch, Platestep Plus for new extras (revised 2026-11-23)

> **Adopted 2026-12-24 (owner, three answers relayed from the coordinator session):**
> 1. **Trial: 30 days** ("30 days"), replacing the 14-day trial adopted 2026-11-30. Unchanged otherwise: it starts at the first logged set of a library program, takes no card on the web, lets a block that ends mid-week finish the week, and never locks a log. The reason, as put to the owner: one full training block, so the first increases and PRs show before anyone pays.
> 2. **Tiers: one Plus that grows** ("One Plus, grows"). Platestep Plus opens the 21 library programs from day one; coaching notes, early programs, then hosted AI and sync join the same membership over time. One price: $5.99 a month or $39.99 a year, $19.99 a year founding.
> 3. **The free list: the 30 November list, unchanged** ("Keep the 30 Nov list"). Grandfathering is unchanged.
> 5. **Reminders:** 7 days and 2 days before the trial ends ("7 days and 2 days before"; BIZ-33).
> 6. **After the trial, without Plus:** "Log, no targets": a Plus program still logs sets, but gives no next-weight or rep targets, progression or deloads. The trial-end screen offers free programs, Plus or the free membership, all the same size. Logs are never locked, and finish-the-week stays (BIZ-33, BIZ-34).
> 4. **Hybrid Movement** (added after 2026-11-30): **in Plus** ("In Plus"). **Desk Worker / Posture:** **in Plus** ("In Plus"), not treated as safety-led. So the free set stays Strength & Size, Bodyweight, Mobility & Flexibility, all 13 Medically Modified styles and Senior Strength & Balance, and Plus holds **21** library programs, not 20.
>
> Below, "14-day trial" (and the trial-paywall evaluation's 14 days) reads as 30 days from this date, and "a reminder 2 days before" reads as reminders 7 and 2 days before.

> **Adopted 2026-11-30 (owner: "C"; `planning/trial-paywall-2026-12.md`, PR #307). This note wins over the 2026-11-23 note below wherever they differ.**
>
> - **Free forever:**
>   - logging, your own routines, history and charts, food, health tracking, backup and export, BYO-key AI;
>   - the starter programs **Strength & Size, Bodyweight, Mobility & Flexibility**;
>   - **all 13 Medically Modified styles and Senior Strength & Balance** (safety is never paid);
>   - a free membership on request (BIZ-31).
> - **Platestep Plus:** the other 20 built-in programs *(21 from 2026-12-24: Hybrid Movement and Desk Worker / Posture are in Plus)*, after a **14-day trial** *(30 days from 2026-12-24, above)* that starts at the first logged set of a paid program. No card on the web; the end date is shown at the start, with a reminder 2 days before (BIZ-33, BIZ-34). Plus also keeps the extras below (coaching notes, early access, and later hosted AI and sync).
> - **Grandfathering:** anyone who logs a set before Platestep Plus launches keeps every built-in program free, for good. Founding members keep $19.99 a year for the extras (BIZ-20).
> - **Mid-block:** a trial that ends mid-block lets the user finish the current week, and no log is ever locked. Coach-assigned programs stay free to the client (BIZ-23).
> - **Prices unchanged:** $5.99 a month or $39.99 a year. The trial applies from Plus v1 (BIZ-30).
> - **The free list is fixed at launch.** No program on the free list ever moves behind Plus, and grandfathered users never lose access.
> - **The public wording** is `planning/launch-copy/whats-free.md`, as rewritten 2026-11-30.

> **Adopted 2026-11-23 (owner: "1-6 yes"; the paid tier is "Platestep Plus", "Call it Plus").** The owner wants income as the primary goal, with the community mission kept (`planning/monetization-2026-11.md`). This replaces one line of this section, and nothing else. **"Free forever on the phone, Pro only for server costs"** is now **"everything in the app at public launch stays free forever, safety is never paid, and an optional membership, Platestep Plus, holds *new* extras, on the phone or on our servers."** Where §3.3–§3.7 below say otherwise, this note wins. Where they say "Liftnext Pro" or "the subscription", read Platestep Plus.
>
> - **Plus v1 (BIZ-29, roadmap slot 99, around March 2027):** coaching notes for each program week, and new programs 60 days early. Then new reports and Year in Lifting extras.
> - **Plus v2:** hosted AI and sync (BIZ-14, BIZ-13), still behind all six BIZ-21 triggers. T1 and T3 no longer gate v1.
> - **Prices (BIZ-30):** $5.99 a month or $39.99 a year at list; $19.99 a year founding (half, BIZ-20); v1 is sold at the founding price only; a 7-day trial from v2; no lifetime plan at launch.
> - **Community (BIZ-31):** a free membership for anyone who asks.
> - **First dollars:** a web-only Founding Supporter link at web launch (BIZ-28, slot 92a), after the LLC and accounts (BIZ-32, owner action O7).
> - **Payment paths (BIZ-22):** web (Stripe, with offline signed codes) and Play Billing.
> - **The public wording:** `planning/launch-copy/whats-free.md`, now shipped by BIZ-18. It replaces §3.4's paragraph.
> - **Unchanged:** no ads (the trade-off is weighed in monetization §1.4), no data selling, no quotas, no clawbacks, BYO-key AI free, the founding price, and the coach layer.

**Owner's decision (2026-11-07, `pitch.md` → "Owner's answers"):** "income will eventually be the goal, but we can start with free and then go to subscription down the line." The owner asked "what do you guys think?" This section is the answer, and the rules that make the plan work. It replaces the earlier "free core, decide later" table. Revised 2026-11-07 against v3.515.

### 3.1 Verdict: sound, if the line is drawn now

**The plan is sound,** for four reasons:
- **Free is the wedge.** The paid apps charge for progression and limit history (research §1, §3), and MyFitnessPal's paywalled barcode is still the most-cited single feature in its negative reviews (research §1, third-party). "The free tier is the whole app" is our positioning (§2).
- **Free costs us almost nothing.** There's no server. The only fixed costs are store developer accounts: $25 once for Play and $99 a year for Apple (consistent across secondary sources, e.g. [playcode.io](https://playcode.io/blog/how-much-does-it-cost-to-publish-an-app); confirm on the stores' own pages before paying).
- **The things worth paying for need a server anyway.** Hosted AI (no key needed) and cloud sync are the only features with a real running cost, and neither exists yet. So nothing could be sold today even if we wanted to. The subscription arrives with the server, and not before.
- **Users get to judge the product before it asks for money.** That is how we earn the trust that a subscription later depends on.

**It works only on one condition:** the free/paid line is fixed now, written down publicly at launch, and the subscription only ever holds **new things that run on our servers**. Nothing a free user has ever had moves behind it.

**What to expect, honestly:**
- With no accounts and no analytics, we will know little about who uses the app. The only channel to every user is the app itself (What's New). The switch-on has to be announced there.
- The subscription will pay for running costs first. Whether it becomes real income depends on retention and scale we can't measure yet. No revenue forecast appears here, because there is no data to base one on.

### 3.2 The ways this usually goes wrong

1. **Taking back or paywalling what free users already have.** This is the big one. People judge the change against what they had yesterday, not against the market price.
   - **MyFitnessPal, 2022:** announced in August that barcode scanning would need Premium from 1 October 2022 ([Droid-Life](https://www.droid-life.com/2022/08/24/myfitnesspal-puts-barcode-scanner-behind-premium-paywall/), [Digital Trends](https://digitaltrends.com/phones/myfitnesspal-barcode-scanning-not-free-premium-subscription), [The Verge via Slashdot](https://news.slashdot.org/story/22/08/25/1955238/myfitnesspal-paywalls-barcode-scanner-that-made-counting-calories-easy)). Four years on, a 2026 review analysis still found the barcode scanner the single most-named feature in its negative reviews ([unstar](https://unstar.app/blog/is-myfitnesspal-premium-worth-it-paywall-app-reviews-2026); a third-party blog).
   - **Strava, 18 May 2020:** free users lost segment leaderboards beyond the top 10, and creating or editing routes moved to the subscription ([DC Rainmaker](https://dcrainmaker.com/2020/05/strava-leaderboard-reduces.html), [BikeRadar](https://www.bikeradar.com/news/strava-leaderboards-routes-subscription/), [Cyclingnews](https://www.cyclingnews.com/news/stravas-latest-update-makes-leaderboards-a-paid-for-feature)).
   - **Our guard:** the free list in §3.3 is frozen. Nothing on it ever moves. Bring-your-own-key AI stays free after hosted AI exists.
2. **Shrinking the free tier by quota instead of removal.** Limits on routines, custom exercises or months of history are the same clawback in disguise. Hevy's free tier allows 4 routines, 7 custom exercises and 3 months of stats; Strong's allows 3 templates (research §1, third-party sources). That works for them because they started that way. For us, adding a quota later would be taking something away.
   - **Our guard:** no counts or time limits on anything on the free list, ever. A weak paid tier is not a reason to squeeze the free one; make the paid thing better instead.
3. **Promises the running costs can't carry, or new terms for existing customers.**
   - A "lifetime" plan for hosted AI is an open-ended cost: every lifetime buyer keeps costing money each month.
   - **Oura, 2021:** the Gen3 ring came with a paid membership, and lifetime membership went only to existing owners who upgraded at launch ([Engadget](https://www.engadget.com/oura-ring-version-3-150032257.html), [Android Authority](https://androidauthority.com/oura-ring-3-3039812)). Users on forums called the switch "jarring" ([TrainerRoad forum](https://www.trainerroad.com/forum/t/oura-ring-any-users/13744/68); anecdotal).
   - **The better pattern:** when Fitbod raised its price in 2026, existing subscribers reportedly kept their old $12.99/mo or $79.99/yr ([SensAI](https://www.sensai.fit/blog/fitbod-review-2026); a competitor's blog, so unverified). That is grandfathering, and our founding promise (§3.4) is built on it.
   - **Our guard:** no lifetime plan on anything with a per-use cost. Price changes never apply to people already subscribed.

### 3.3 The line, decided now

**The rule in one sentence (revised for the three layers):** *everything we build that runs on your phone is free forever; only things that run on our servers can be in Liftnext Pro; and the only other things anyone pays for are a coach's own work: a coach's client plan (the coach pays) or a program a coach wrote and sells.* No ads, ever, on any layer. No selling or sharing of data, ever.

**Why the sentence changed.** The earlier wording ("if it runs on your phone, it's free forever") would have made a paid coach program a broken promise, because a program runs on the phone. It was never published (BIZ-18 is still needs-owner), so fixing it now costs nothing. After launch it would have been a clawback.

**What "free forever" promises, and what it doesn't.** It is a promise about **price**: nothing on this list will ever cost money or sit behind a lock, a quota or a "Pro" label. It is not a promise that every feature stays exactly as it is. We may still fix or retire something for safety or correctness (for example BL-35 replaces Neck Bridges, and BIZ-15's review may change clinical content), but anything retired is never brought back as a paid feature. The public wording in §3.4 says this in one clause, so a later safety fix can't be read as a clawback.

**Free forever** (it runs on the device and costs nothing to run):

| Area | What's included |
|---|---|
| Logging | Workouts, one-tap sets, the rest timer, plate math and warm-ups |
| Programs | Every built-in program, today's 25 and any we add later. Your own custom programs, and sharing them as links (MKT-10). Progression, deloads, RPE and RIR targets, and substitutions, which also apply to any coach program you add |
| History and analysis | Full history with no time limit, PRs, e1RM, every chart and Analysis card computed on the device, Year in Lifting, "Your number" (MKT-06, MKT-17) |
| Food | Search (USDA and Open Food Facts), barcode lookup, macro targets, trend weight and adaptive expenditure when they ship (BL-16, BL-17, BL-27) |
| Health tracking | Sleep, water, blood pressure, glucose, cycle, supplements and care tracking, and the clinical programs |
| Your data | JSON backup and restore, CSV export (BL-22), Strong and Hevy import (BL-29), and backup to your own iCloud or Drive through the share sheet (BIZ-13) |
| Sharing | Share cards, program links and challenges (MKT-10, MKT-11) |
| AI with your own key | You pay Anthropic directly, so it costs us nothing. It stays after hosted AI exists, and it's the escape valve for heavy AI users |

**No quotas** on routines, custom exercises, programs or history length.

**Liftnext Pro candidates** (only once built, and only new things):
- **Hosted AI coaching**, with no key needed. Every request costs money. This is the first candidate, because BYO-key AI is the biggest dead end for new users today (§5.4).
- **Cloud sync and automatic encrypted backup** on a server we run, across devices.

**Outside Pro, paid by someone other than the ordinary user** (§3.8): the coach plan (BIZ-23) and coach-written programs (BIZ-24).

**"Advanced analytics": our honest view is to keep it free.** If a chart is computed on the phone, it costs nothing to run, and the paid apps' history limits are exactly the complaint we win on. The one exception is analysis that needs hosted AI (for example an AI monthly review), which belongs with hosted AI.

**Rejected:**
- ads;
- selling or sharing data;
- paywalling anything on the free list;
- cosmetic unlocks (they blur the one-sentence rule);
- lifetime plans on hosted AI;
- selling programs we wrote ourselves, or moving a built-in program into the coach store.

### 3.4 The founding-member promise

**Owner's answer (2026-11-08, D9(b), third round in `pitch.md`):** yes, as recommended. Half the list price, locked while subscribed, on the server-run subscription only, with no lifetime plan on hosted AI. Announced in general terms at public launch (BIZ-18). Closes BIZ-20's decision; no code until billing exists.

**Who:** everyone who logs a training session before the subscription is announced.

**What they get:**
1. Everything on the free list, forever. That's true for everyone, but it's stated in the promise anyway.
2. **A founding price on the subscription, locked for as long as they stay subscribed.** The recommendation is half the list price. That's our proposal for the owner, not a market figure.
3. No pressure: nobody is subscribed automatically. If the store build offers a trial, the screen states the price and the day it converts, in the same size as the offer.

**What they don't get:** a lifetime plan on hosted AI (§3.2, item 3). The founding price applies to Liftnext Pro only. Coach programs are priced by the coach who wrote them, and the coach plan is a business purchase (§3.8).

**Proof without accounts:** the earliest logged set in the device's own log (`readExCorpus` over the `ex:` keys, `index.html` 41021).
- Not `activity-dates`, which prunes after 730 days (`ACTIVITY_DATES_RETENTION_DAYS`, 13913).
- The proof travels with the JSON backup, so it survives a new phone.
- It can be faked by editing data. We accept that: being generous to the odd cheater costs little.
- At switch-on the app reads the date locally and applies the offer through the store's own offer mechanism (Apple and Google both have discount offers; the details aren't verified here).
- BIZ-19 (ready) shows "Training since" from the same data now, so the date is visible long before it matters.

**When to announce:**
- **At public launch (Phase 5)**, in general terms, alongside the free list: in the README, the landing page (MKT-14), the store listing, the privacy page (BIZ-16) and an in-app "What's free" note (BIZ-18). The wording (revised 2026-11-07 for the name and the three layers; BIZ-18 must use this text, not its older Chalklog draft): "Everything Liftnext does on your phone is free, forever, with no ads, including every program that comes with the app. We may fix or retire a feature for safety, but we will never put it behind a payment. If we ever add a paid plan, it will only cover things that run on our servers, like AI without your own key or cloud sync, and anyone who trained with Liftnext before then gets a founding price for as long as they stay subscribed. Coaches may one day pay to manage clients or sell programs they wrote; their clients and everyone else keep everything above for free."
- **Why then:** the promise has to exist before anyone could be affected, so it can never look retroactive. It also rewards the people who take a chance on a new app.
- **The price and the date:** in What's New and on the landing page **at least 30 days before billing starts.** That's our own notice rule, not an industry figure.

### 3.5 Trigger metrics for switching the subscription on

**Owner's answer (2026-11-08, D9(c)):** yes. The six triggers below replace "90 days of data", and no billing code is written until all of them hold (BIZ-21). The monthly check line (date, T1–T6 yes or no, with the numbers) starts once a store console has data.

**No calendar date.** The subscription switches on only when **all** of these hold. The owner checks them monthly, from the store consoles, BIZ-09 tester reports and measured costs.

| # | Trigger | How it's measured | Threshold (our proposal) |
|---|---|---|---|
| T1 | **Retention is proven** | Play Console retention for new-install cohorts | Day-30 retention at least **twice** the category's upper published figure (8%, Adjust via [Business of Apps](https://businessofapps.com/data/health-fitness-app-benchmarks), secondary), so 16% or more, for **3 monthly cohorts in a row** |
| T2 | **There's enough scale to fund a server** | Console active users × a conservative paying share × net price, against the measured monthly server and AI cost | It covers the running cost with margin. The owner sets the paying-share assumption. Plan on a low single-digit percentage: that's an assumption, not a benchmark |
| T3 | **People ask for it unprompted** | Store reviews, support email and GitHub issues asking for sync or for AI without a key | A recurring request, month after month, with a count recorded each month |
| T4 | **The paid thing exists and is good** | Hosted AI or sync is built, beta-tested free with founding members, its cost per active user measured, and the privacy page updated | All four done |
| T5 | **The free core is finished** | Phases 0–2 of the roadmap shipped, and nothing on the free list needed to move | Yes |
| T6 | **The payment path works** | §3.6 is in place and tested in the store's sandbox | Yes |

**Not triggers:** a date, needing money, or a competitor raising prices. These replace the earlier rule "no billing code until 90 days of retention data" (summit R3). T1 is stricter and says what the data has to show.

### 3.6 The technical constraint, plainly

**Owner's answer (2026-11-08, D9(d)):** path A, Play billing first, once the Capacitor build supports it; web payments only if iPhone PWA demand turns out to be large; no billing or server code before §3.5's triggers (BIZ-22). The optional support link (path D) wasn't separately answered and stays off. **D9(f)**, the Play account type: see `pitch.md`'s fourth round (a personal account now; an LLC before full launch, with the listing transferred to it then).

**Today:** no server, no accounts, one file. That's no obstacle to being free. It's the whole obstacle to charging.

**The key point:** everything we'd charge for (hosted AI, sync) needs a server anyway, and the payment check lives on that same server. The subscription can't arrive before a server does. The server is itself an owner decision, because data leaves the phone for people who opt in (BIZ-13, BIZ-14). The PWA stays free, complete and serverless for everyone who doesn't.

| Path | What it needs | Fees (level, as verified) | Who it reaches |
|---|---|---|---|
| **A. Store billing in the native app** | The Capacitor build with Play Billing (and Apple in-app purchase if an iOS build ever exists). **The Capacitor effort owns that, and this team only records the dependency.** Plus our server to verify purchases and unlock the server features, and the developer accounts | **Google Play:** 15% on auto-renewing subscriptions ([Google help page](https://support.google.com/googleplay/android-developer/answer/112622), via search; the page wouldn't load from this session). After the Epic settlement, a US, UK and EEA rate of 10% service plus 5% billing is reported from 30 June 2026 ([TechCrunch](https://techcrunch.com/2026/03/04/google-settles-with-epic-games-drops-its-play-store-commissions-to-20/), [Adapty](https://adapty.io/blog/google-play-billing-changes-subscriptions-fees)); **unverified**, and dates differ between reports. **Apple:** 15% under the Small Business Program (under $1M a year); otherwise 30% in a subscriber's first year and 15% after ([MacRumors](https://www.macrumors.com/2020/11/18/apple-drops-app-store-fees/), [RevenueCat](https://revenuecat.com/blog/engineering/small-business-program)); check Apple's current terms | Android users of the store build. iPhone users only if an iOS store build exists; today the owner's own iPhone runs the PWA |
| **B. Web payments** | A card processor, accounts (email sign-in), our server with a licence check, and sales-tax and VAT handling (merchant-of-record services exist; their fees aren't verified here) | Stripe's US card rate is 2.9% + 30¢ ([NerdWallet](https://www.nerdwallet.com/business/software/learn/stripe-fees), secondary; Stripe's page wasn't opened) | PWA users, including iPhone home-screen users, with no store needed. **But** an iOS store app that unlocks features bought on the web risks rejection under App Review guideline 3.1.1 unless in-app purchase is offered too (developer reports on [Apple's forums](https://developer.apple.com/forums/thread/828238); the guideline text wasn't opened). In the US, the rules on linking out are still in court: the April 2025 order in Epic v. Apple ([MacRumors](https://www.macrumors.com/2025/04/30/apple-app-store-anti-steering-injunction-violation)) was narrowed on appeal in December 2025 ([AppleInsider](https://appleinsider.com/articles/25/12/11/appeals-court-amends-order-to-let-apple-resume-third-party-commissions)) |
| **C. Both** | A and B, with one entitlement record on our server | Both of the above | Everyone. It's the most work |
| **D. A voluntary "support us" link now** | A payment account only (GitHub Sponsors or similar). No server, and nothing locked | Not verified | Anyone who wants to give. A store build may have to sell tips through its own billing (unverified) |

**Recommendation:**
- **A, Play first,** once the Capacitor track supports billing. That matches BIZ-12 (Play first).
- Keep the PWA free and complete.
- Add B only if a large share of users turn out to be iPhone PWA users and there's still no iOS build.
- D is optional and the owner's call. It doesn't conflict with "free"; the honest framing is "this pays for nothing extra".
- **Write no billing or server code before the triggers in §3.5.** Server and billing code would live outside `index.html`. The single file only calls the server for people who opt in. That changes the "no server, no account" claim for them, so the privacy page must say so.

### 3.7 Price anchors

US prices. Most come from third-party trackers and reviews, as research §1 explains. **Re-check them on the store's checkout screen before quoting any of them publicly.**

| App | Monthly | Yearly | Lifetime | What the money buys | Source and status |
|---|---|---|---|---|---|
| **Hevy Pro** | $2.99 (a $3.99 listing also exists) | $23.99 | $74.99 | Limits lifted, plus the Trainer | [recurdash](https://recurdash.com/subscription-pricing/hevy) (says it checked hevy.com, Jul 2026), [apppricinglab](https://apppricinglab.com/iap/apple/1458862350). Third-party, consistent |
| **Strong PRO** | $4.99 | $29.99 (also $19.99 for 6 months) | $99.99 "Forever" (one storefront shows $79.99) | Unlimited templates, plus charts | [App Store listing](https://apps.apple.com/app/id464254577) via search, [SensAI, Oct 2026](https://www.sensai.fit/blog/strong-app-review-2026). Mostly consistent |
| **Fitbod** | $15.99 (legacy $12.99) | $95.99 (legacy $79.99) | Not corroborated | Generated workouts | [SensAI 2026](https://www.sensai.fit/blog/fitbod-review-2026), [apppricinglab](https://www.apppricinglab.com/iap/apple/1041517543). Competitor-written; **partly unverified** |
| **MacroFactor** | $11.99 | $71.99 (also $47.99 for 6 months); the bundle with Workouts is $89.99/yr | None | Adaptive nutrition; no free tier | [App Store listing](https://apps.apple.com/gb/app/id1553503471) via search, [MacroFactor help](https://help.macrofactorapp.com/en/articles/393-how-macrofactor-subscriptions-and-bundles-work) |
| **MyFitnessPal Premium** | $19.99 | $79.99 | — | Barcode and more | Reported in 2022 ([Droid-Life](https://www.droid-life.com/2022/08/24/myfitnesspal-puts-barcode-scanner-behind-premium-paywall/)); research §1 has the same figures. **Current price unverified** |
| **RP Hypertrophy** | $34.99 | $299.99 | — | Feedback-driven training blocks | research §1 (Oct 2026, third-party). **Unverified** |
| **WHOOP** | Membership | — | — | Wearable plus app | **Price unverified** |

**What the anchors say:**
- The logbook Pros (Hevy $23.99/yr, Strong $29.99/yr) sell what we give away free.
- The specialist coaches (MacroFactor $71.99/yr, Fitbod $95.99/yr) sell running intelligence.
- Our paid plan sells only the server features.

**Proposal (not evidence):**
- **One plan, annual-first, with a monthly option.**
- **Sync and backup alone** would sit in the logbook band, about $20–30 a year.
- **Hosted AI** is priced from the measured cost per active user (T4), with a fair-use allowance stated in plain numbers. Heavy users can keep using their own key for free.
- **Stay under MacroFactor's $71.99/yr** for the full plan.
- **Never price below the measured running cost.**
- The final price is set at switch-on, not now.

### 3.8 The third layer: revenue that never touches the free app

**Owner (2026-11-07):** approved the three-layer model ("Love it"). This section turns "possibly a coach plan and paid coach programs" into two needs-owner items, **BIZ-23** and **BIZ-24**. Neither has code, a server or a contract yet, and neither should until the conditions below hold.

**The test both must pass:** an ordinary user who never meets a coach loses nothing, sees no upsell in the free areas, and never needs an account.

#### The coach plan (BIZ-23): the coach pays, the clients are free
- **What it is:** a coach writes and adjusts programs for clients and sees their training logs. It needs a server, because two phones have to share data. A client joins by an invite, opting in to share; the coach pays a monthly plan.
- **Market evidence (third-party, unverified on the vendors' own pages):**
  - **Hevy Coach** is listed from about **$25 a month**, with clients using Hevy free ([Capterra](https://www.capterra.com/p/155784/fitbot/), [Coachway](https://coachway.io/articles/hevy-coach-vs-truecoach/)). This is the same "coach pays, client free" shape, from a direct competitor (research §1).
  - **TrueCoach** is reported at $29.98/mo for up to 5 clients, $69.98 for 20 and $164.98 for 50, with 5% on payments it collects ([FitBudd, Oct 2026](https://www.fitbudd.com/insights/truecoach-pricing-explained-plans-costs-and-what-coaches-actually-pay?c84a98fb_page=5); a competitor's blog, and Capterra lists a different starting price).
  - So coaches already pay $25–165 a month for this job. **No price is proposed here.** It's set from the measured server cost and the owner's call, when and if the plan exists.
- **The guardrails (these become acceptance criteria when it's built):**
  1. **Clients pay nothing and need nothing they don't already have**, beyond joining the coach by an invite.
  2. **Opt-in, scoped sharing.** The client chooses what the coach sees. Training logs are the default; body weight, food, sleep, BP, glucose, cycle and care data are off unless the client turns each one on. The client can stop sharing at any time, and the coach's copy is deleted.
  3. **Leaving costs the client nothing.** If the coach stops paying or the client leaves, the client keeps every log and the last version of every program on the phone. Only the live link to the coach ends.
  4. **No coach upsell in the free areas.** Nothing in the set sheet, the program picker, History or export advertises coaching.
  5. **Payments between coach and client stay outside the app.** We sell the coach a tool, not a cut of their coaching. That avoids holding client money.
- **Store rules:** Apple lets apps for real-time one-to-one services, fitness training among them, take payment outside in-app purchase (guideline 3.1.3(d), as quoted on [Apple's developer forums](https://developer.apple.com/forums/thread/723322); the live guideline text wasn't opened). A coach's *software* subscription bought in the app is a different case and may need in-app purchase. Check both stores' current rules before building.
- **Privacy and law:** the moment client data reaches our server, the app is covered by rules it avoids today:
  - the FTC's amended Health Breach Notification Rule, in force since 29 July 2024, which names diet and fitness apps and treats unauthorised sharing as a breach ([Covington](https://www.insideprivacy.com/health-privacy/ftc-issues-final-rule-to-expand-scope-of-the-health-breach-notification-rule/), [Jones Day](https://jonesday.com/en/insights/2024/07/ftc-issues-final-health-breach-notification-rule); law-firm summaries);
  - Washington's My Health My Data Act, which law firms read as reaching fitness and wellness data, with consent rules of its own ([Perkins Coie](https://perkinscoie.com/en/trending-now/topics/my-health-my-data-mhmd.html), [Holland & Knight](https://www.hklaw.com/en/insights/publications/2023/05/washington-state-imposes-far-reaching-privacy-obligations); interpretive, not settled).
  
  That makes the coach plan a legal and privacy decision first and a revenue decision second.
- **When:** not before Liftnext Pro's server exists and has run cleanly (BIZ-21 T4), because it shares that server, the accounts and the privacy page.

#### Coach programs (BIZ-24): real coaches, revenue share, built-in programs stay free
- **What it is:** a qualified coach publishes a program in Liftnext's program format; users can buy it; the coach gets a share of the net revenue. Once bought, it runs on the phone like any program and uses the free engine (progression, deloads, substitutions).
- **Market evidence:** **Boostcamp** keeps a free library of coach programs and puts about 32 of 132 coach programs behind Pro, with some sold one-time ([Boostcamp program library](https://www.boostcamp.app/features/program-library), [Boostcamp Pro](https://boostcamp.app/pro)). Its revenue-share terms aren't public; no source found. **No revenue-share percentage is proposed here.** It's a contract term for the owner.
- **Why this doesn't break the free promise:** the free list promises everything *we build*. A coach's program is the coach's work, sold by the coach. The built-in programs, the user's own custom programs and link sharing of custom programs (MKT-10) stay free.
- **The guardrails:**
  1. **No built-in program ever moves into the store,** and we never sell programs we wrote ourselves (§3.3, Rejected).
  2. **Bought means kept.** A bought program stays on the phone and in the JSON backup, even if the coach leaves or the store closes.
  3. **Same safety bar as built-in programs.** Every coach program passes the BL-01/BL-02 gates and the program audit's checks, and makes no health claims. **No clinical, prenatal, postpartum, rehab or hypertension programs from third parties**, because the liability sits with us (BIZ-15).
  4. **Store billing for digital content.** A program bought in a store build is digital content, so expect in-app purchase on iOS (guideline 3.1.1, not opened here) and Play Billing on Android. The store's fee comes off the top, before the coach's share.
  5. **No upsell in the free areas.** The program picker lists built-in programs first and labels coach programs as such; no lock icons appear on anything free (BIZ-18 criterion 4).
- **An honest limit:** a single-file app can't stop a bought program from being copied, because it lives in the user's own data. Accept that, as Boostcamp-style libraries implicitly do; the price buys the coach's work and updates, not secrecy.
- **When:** after public launch and after BIZ-21's triggers, because it needs payments, contracts and tax handling for payouts. It's the least urgent of the three layers.

#### What this changes elsewhere
- **BIZ-18's public wording** must use the §3.4 text, not its older draft (which names Chalklog and says nothing of coaches).
- **MKT-10 (program links)** stays free for custom programs. When coach programs exist, a coach program shares as a link to the coach's page, not as its full contents. That's a rule for the future store, not a restriction on MKT-10 today.

---

## 4. North-star metric and the funnel

**North star: weekly active trainers (WAT).** The number of people who log at least 2 training sessions in a calendar week. Why this one:
- It measures the job (training on a plan), not app opens.
- It moves with every theme on the roadmap: progression, speed, safety and food logging all keep people training.
- "At least 2" matches the ACSM minimum frequency the program audit uses ([ACSM26] in `planning/program-audit.md`).

**Funnel, with the in-app event that defines each step** (all events already exist as stored data; nothing new is collected):

| Stage | Definition | Existing signal in the code | Category benchmark |
|---|---|---|---|
| Acquisition | Installs or first opens | None (no analytics); store consoles after Capacitor | — |
| Activation | First set logged within the first session | `has-logged-first-set` milestone (`markMilestone`, ~33865) | — |
| Day-1 retention | Any log on the day after first open | `activity-dates` | 27% on day 1 for health and fitness (Adjust, via [Business of Apps](https://businessofapps.com/data/health-fitness-app-benchmarks)) |
| Day-7 retention | A log 7 days on | `activity-dates` | 13% (Adjust, secondary summary) |
| Day-30 retention | A log 30 days on | `activity-dates` | Between 3% (AppsFlyer 2023) and 8% (Adjust), both via [Business of Apps](https://businessofapps.com/data/health-fitness-app-benchmarks). One vendor says no public benchmark can be verified ([UXCam](https://uxcam.com/blog/mobile-app-retention-benchmarks)) |
| Referral | A share that brings someone in | Share cards exist (`shareCelebrationCard`, ~29610) but carry no link | — |

**What to target:** beat the category's day-30 figure by a wide margin, because the app is used on a schedule (training days), not on a whim. No target number is set here, because we have no cohort data. The first real numbers will come from the Play Console and App Store Connect once the Capacitor build ships; they report installs and retention without any in-app analytics.

**Measurement without breaking the privacy promise:** don't add third-party analytics. Use the store consoles. The one ready item here (BIZ-09) is an on-device "Your first month" view built from data that's already stored, so the owner can see his own funnel and nothing leaves the phone.

---

## 5. What blocks success, ranked by impact

Impact = how much it limits weekly active trainers once the app is public. Each blocker points to backlog items.

### 1. Nobody can find it, and what they'd find over-claims (distribution)
- **Evidence:**
  - `README.md` is one line: `# Training-Log`. The public repo is the only landing page.
  - `index.html` has a `<title>` but no `<meta name="description">` and no Open Graph tags (head, lines 4–27). A shared link previews blank.
  - `manifest.json` says "22 training programs … and AI coaching". The code has **25** keys in `programs` (counted in the live page). AI coaching needs the user's own paid key.
  - ~~"Training Log" is a generic, descriptive name.~~ **Resolved at v3.515:** the display name is now Liftnext (`manifest.json` `name`). The domain and USPTO check are still open before public use (pitch.md, Owner's answers). The manifest `description` still says "22 training programs … and AI coaching" at v3.516, so BIZ-07 is still needed.
  - Lock-screen and watch logging can't exist in a PWA (research §7). The Capacitor effort owns that.
- **Items:** BIZ-07 (truthful metadata and README), BIZ-10 (install hint), BIZ-12 (go public: where and under what name).

### 2. First launch gives a stranger someone else's plan (activation)
Walked in Playwright at 402×874 in a fresh context (scripts in the session scratchpad):
- **The first screen** is "Who's training? Create a new profile", with no line on what the app is or why it's worth a name (`userPickerOverlay` 5701).
- **The name is asked twice.** After creating the profile "Alex", the header still says "Set up your profile below to personalize this" (`renderHeader` 33790), and the Getting Started step "Set up your profile" stays unticked. The picker name goes into the user list (`createNewUser` 9629), not into `userProfile.name`, which the checklist reads (33895).
- **The first workout isn't theirs.** With no goal, experience or days asked, Today opens "Upper · Strength, Week 1 of 5 · Accumulation, ~63 min, 0/26 sets", starting with Bench Press 4×4-6 (`activeProgram = 'strength'`, 13053). A beginner with three free evenings gets a 26-set strength day on a 7-day strip.
- **The first set has no starting point.** The set sheet opens with empty lb and reps fields and no hint for a first-time load. After one entry, one-tap works well: 95×6 logged, the next chip offered 100×4 with Undo.
- **The calorie target is a placeholder shown as fact.** The Log tab says "2169 cal left of 2169" before any height, weight or age has been entered. That's the default profile (30 years, 5'8", 160 lb; `userProfile` 32397) run through `computeTargets` (32973), and nothing says it's an estimate.
- **Analysis after one session** leads with "AI Cross-Metric Insights: Generate insights", which needs an API key, while Training Trends sits collapsed below it.
- **The good news:** no console errors, a 347 ms load on localhost, no external requests on first launch, and one-tap logging after the first set.
- **Items:** BIZ-01 (3-question quick start), BIZ-02 (one name, asked once), BIZ-03 (an honest placeholder target), BIZ-05 (first-set load hint), BIZ-17 (the first screen says what the app is).

### 3. One lost phone loses everything (data trust)
- **Evidence:**
  - The code says it plainly: "Everything this app knows lives in one browser's localStorage on one device. There is no sync, no server and no second copy" (14310).
  - The first backup reminder waits for 10 logged sessions (`BACKUP_NUDGE_FIRST`, 14320).
  - `navigator.storage.persist()` is requested at startup (14301), but the comment notes Safari treats it as a no-op. Playwright reported `persisted() === false` on first launch.
  - Safari's 7-day cap on script-writable storage applies to Safari tabs. Apple has said home-screen web apps keep their own days-of-use counter ([Search Engine Land](https://searchengineland.com/what-safaris-7-day-cap-on-script-writeable-storage-means-for-pwa-developers-332519), [WebKit bug 237350](https://bugs.webkit.org/show_bug.cgi?id=237350)). These are secondary sources, so treat it as unconfirmed. It does mean that **someone who uses the app in a Safari tab and never installs it is the most at risk**.
- **Why it matters for the business:** a lifter's history is the switching cost. Losing it once ends the relationship, and it's exactly what reviewers cite about leaving Strong (CSV fidelity, research §4).
- **Items:** BIZ-04 (earlier first backup, after 3 sessions), BIZ-10 (install hint), BL-22 (CSV export, already ready), BL-29 (import, needs-owner; recommend yes), BIZ-13 (sync, needs-owner).

### 4. The AI features are a dead end for strangers (value promise)
- **Evidence:**
  - The coach button floats on every screen (`coachFab` 7458).
  - The first Analysis card is AI.
  - Photo and Describe sit among the first five food buttons.
  - Every one of these needs an Anthropic key, which costs money on the user's own account (6630).
  - Two AI paths are still "unverified live" (CLAUDE.md fragile areas).
  - The manifest sells "AI coaching" as a headline.
- **Effect:** the most prominent entry points fail for almost every new user, and the core value (programs, progression, one-tap logging) is pushed down the page.
- **Items:** BIZ-06 (AI entry points say what they need before the tap), BIZ-07 (stop leading with AI in metadata), BIZ-14 (hosted AI, needs-owner; recommend not yet).

### 5. No measurement and no sharing loop (growth)
- **Evidence:**
  - No analytics, by design.
  - The share card is a 1080-wide PNG that ends with the text "TRAINING LOG" (`buildShareCardBlob` 29510) and carries no link. The share text has no URL either (~29620).
- **Items:** BIZ-08 (the share card carries the app's address), BIZ-09 (on-device first-month view), BIZ-12 (store consoles once public).
- **Overlap:** the marketing-manager owns share moments. BIZ-08 is limited to adding the link and changes no visuals.

### 6. Health-claim and liability exposure in clinical programs (legal, before going public)
- **Evidence:** program audit SAF-1 and SAF-2 show goal volume and RPE caps reaching rehab, prenatal and hypertension plans. They're fixed by BL-01 and BL-02 (ready). The app also cites a named author for cycle advice (6575).
- **Why it matters:** for a personal app this is a safety issue. In a public store listing it's also a health-claim and liability issue.
- **Items:** BL-01 to BL-06 first (already ranked first). BIZ-15 (needs-owner): a clinical-content review and disclaimer before any public listing.

### 7. Breadth over depth (focus)
- **Evidence:**
  - 25 programs, plus food, sleep, water, BP, glucose, cycle, supplements, care, AI coach and form video.
  - Research §4 (second-hand): people prefer separate specialist apps.
  - The owner himself said "I've lost sight of the original mission" (HANDOFF-v59 Addendum 41).
- **Recommendation:** the business case agrees with the roadmap's order. Lifting first, food second, everything else stays but isn't promoted. No new verticals until weekly active trainers can be measured. This is a priority call for the project-manager, not a backlog item.

---

## 6. Distribution plan

**Owner's answer (2026-11-08, D8):** yes. Go public after roadmap Phase 3 **and its gates** (BL-37 and BL-38, AI prompts that know clinical plans, the AI disclosure, UX-17 shipped or dropped): **web first, then Google Play, then the App Store**, in that order, under the name Platestep. With it: the privacy page (BIZ-16), the landing page (MKT-14), the clinical acknowledgement and a paid clinician's review of the clinical copy (BIZ-15, D9(e)), the address on cards (BIZ-08) and the launch posts (MKT-13). This closes BIZ-12.

Do these in order. Each step depends on the one before.

1. **Make the web build presentable (ready now):**
   - BIZ-07: truthful metadata, OG tags and README.
   - BIZ-10: install hint.
   - BIZ-01 to BIZ-03: first launch.
   - Cost: zero.
2. **Store listings through the Capacitor track** (owned elsewhere; plan around it only):
   - Google Play and the App Store need a privacy policy, a support contact and developer accounts ($25 one-time for Play, $99/yr for Apple, per their public developer pages; check before paying). These need the owner (BIZ-12, BIZ-16).
   - Store presence also brings what a PWA can't have: lock-screen logging, Health Connect and HealthKit sync (roadmap theme 7, research §7).
   - **Plan two to three weeks for Play's tester gate.** Google's help page says a personal developer account created after November 2023 must run a closed test with at least 12 opted-in testers for 14 days before it can request production access ([Google Play Console Help](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en-GB); secondary sources differ on the exact account cutoff date). An organisation account isn't subject to it. The first founding members are the natural testers, recruited honestly (no paid tester services).
**Revised 2026-11-30 (owner: "C"):** the switching intents below still fit logging and the starter programs ("free workout tracker no ads" is true). Don't claim "free" for the full program library on any search page. MKT-12's comparison page must say which programs are free.

3. **Search:**
   - One plain landing page (GitHub Pages already serves the app).
   - Target the switching intents: "Strong alternative free", "Hevy free alternative", "free workout app no ads". These are proposed queries, not measured volumes.
   - The marketing-manager owns copy and brand.
4. **Communities and creators:**
   - Lifters' communities reward free and no-ads (research §4 complaints). Lead with the import (BL-29) and the free progression engine.
   - No paid creators until retention is known (it would cost money, so it needs the owner).
5. **Built-in referral:**
   - BIZ-08 puts the address on every share card.
   - CSV export (BL-22) in a Strong-compatible layout signals "you can leave any time", which builds trust (research §9 item 5).

---

## 7. Business priorities for the roadmap (summary)

The full text is in `planning/roadmap.md` → "Business priorities".
1. Keep safety first (BL-01 to BL-06). It's also the legal prerequisite for going public.
2. Pull the first-launch items (BIZ-01 to BIZ-03, BIZ-05) ahead of the bar-raisers (BL-16 onward). Activation multiplies everything else.
3. Pull data trust forward: BIZ-04 and BL-22, and approve BL-29.
4. BIZ-06, BIZ-07, BIZ-09, BIZ-10 and BIZ-17 are small and ready; slot them between larger items.
5. Owner decisions in this order: BIZ-12 (go public?), BIZ-16 (privacy policy), BIZ-15 (clinical review), BIZ-11 and BIZ-18 (adopt the free/paid line publicly), BIZ-20 (founding promise), BIZ-13 (own-cloud backup), BIZ-21 (switch-on triggers), BIZ-22 (payment path), BIZ-14 (hosted AI, the first subscription candidate).
6. BIZ-19 (a "Training since" date from the log) is ready and small. It makes founding eligibility visible long before it matters.
7. The coach layer (BIZ-23 coach plan, BIZ-24 coach programs) is last. Both need the server, accounts, a privacy review and contracts, and neither changes anything in the build sequence. The one thing it changes now is BIZ-18's public wording (§3.4).

---

## 8. Couldn't verify

- **Retention benchmarks:** secondary summaries of AppsFlyer and Adjust. No primary report was opened.
- **RevenueCat 2025 trial-to-paid median (39.9%):** from Athletech News coverage. The primary page wasn't opened, and other sources disagree (35%, 62%).
- **Safari home-screen exemption from the 7-day cap:** from secondary reporting and a WebKit bug thread. The WebKit blog post itself wasn't found.
- **Store fees:** the developer accounts ($25 Play, $99/yr Apple) and the commission levels in §3.6 come from secondary sources. Google's help page couldn't be opened from this session, and the 2026 post-Epic Play rates are reported with differing dates. Check both stores' own pages before deciding on a price.
- **Precedent cases (§3.2):** the MyFitnessPal and Strava changes are confirmed by several news outlets. The Oura reaction is a forum anecdote. Fitbod's grandfathered legacy price comes from a competitor's blog.
- **Apple and web purchases:** the guideline 3.1.1 risk comes from developer forum reports, not from the guideline text. The US link-out rules are still in litigation.
- **Competitor prices:** these are `planning/research.md` snapshots, and several conflict between sources.
- **Coach market (§3.8):** Hevy Coach and TrueCoach prices come from Capterra and a competitor's blog, and they conflict. Boostcamp's revenue share is not public. The health-data laws (FTC HBNR, Washington MHMDA) are from law-firm summaries; how they apply to Liftnext is a question for counsel, not this file.
- **Play's 12-tester rule:** from Google's help page as surfaced in search; the account cutoff date differs between sources.
- **Playwright walk:** Chromium at 402×874, not iOS Safari. Install, persistence and share-sheet behaviour on an iPhone are unverified.

---

## 9. Foldables: how much they matter, and what goes when (2026-11-30, against v3.701)

The owner sent eight screenshots of v3.701 on his iPhone Duo, unfolded, and asked how to improve the experience on the Duo or any foldable. The design-engineer's plan is `design-vision.md` §10 (F1–F21); this is the business call on it. Items: UX-75 to UX-92 and TOOL-03 in `backlog.md` → "Design (UX): foldables"; slots in `roadmap.md` (72g–72q and 86a–86g; written as 61a–61k).

**Who it matters to, honestly.**
- **The owner, fully.** He is the one confirmed user, and the Duo is his daily device. Unfolded, v3.701 has defects he sees every session, not polish gaps: the tab bar covers the first letters of lines (D2), the cog sits under the clock (D1), Food's pane drifts sideways and clips letters (D4), the milestone banner crosses the fold (D8), Coach's input sits under the bar, and **Log set is off screen** (y 641–711 of 669, D5). The last one breaks the mission line ("one tap per set", §1) on the device he actually trains with. These are small CSS fixes inside one existing block, with no data change, so they go now.
- **The market, a little, but it's growing and becoming a store rule.**
  - Foldables were about **1.6% of global smartphone shipments in 2025** (19.6 million units; [Counterpoint](https://counterpointresearch.com/en/insights/samsung-to-retain-lead-as-global-foldable-market-set-for-21percent-yoy-growth)). IDC forecast the segment to grow about 30% in 2026, "boosted by the first Apple foldable iPhone" ([IDC, Dec 2025](https://www.idc.com/resource-center/press-releases/worldwide-foldable-smartphone-market-to-grow-30-yoy-in-2026-boosted-by-the-first-apple-foldable-iphone-according-to-idc/)). Counterpoint's 2026 forecast, as reported, has Apple at about 25% of foldable shipments in its first year ([9to5Mac, 2026-07-23](https://9to5mac.com/2026/07/23/report-iphone-ultra-set-to-account-for-25-of-foldable-smartphone-shipments-in-2026/)). Pre-launch price reports put Apple's at roughly $2,300–2,500 ([GSMArena on Kuo](https://m.gsmarena.com/iphone_fold_expected_to_launch_in_2026_but_ship_in_2027_says_kuo-news-70780.php)). These are forecasts and reports, not sales figures. So it's a small segment of premium, early-adopter buyers.
  - **Google Play, our first store (D8), now makes foldables a requirement.** From **April 2027**, new apps and updates must meet Tier 3 of Android's adaptive app quality guidelines on foldables. Tier 3 includes keeping "scroll position, text input…" through folding and unfolding. Listings must also carry **3 foldable screenshots** besides the 2 phone ones. Apps that meet Tiers 2 and 1 (multi-pane layouts; book and tabletop postures) can apply for badging and enhanced merchandising, open since November 2026 ([Android Developers blog, 2026-11-18](https://developer.android.com/blog/posts/google-play-adaptive-quality-standards)). The two-pane open layout we already have is Tier 2 territory. Whether the Android build meets any tier is the Capacitor effort's to judge; this is planned around, not assessed. What this file can say is that the web layout it wraps decides most of the answer, and that F17 (folding keeps your place, UX-85) moves from polish to a store requirement.
- **Positioning and press, modestly.** "First-class on Apple's first foldable" is a real differentiator in screenshots and creator clips, because a two-page Today is something a phone can't show. But a free solo PWA won't get press for supporting a device, and the App Store is last in D8's order. No claim that competitors are or aren't foldable-ready goes into any copy, because it isn't checked (see "Couldn't verify" below). The realistic payoff is the Play foldable screenshots and a badge application, plus one or two spreads worth sharing (F19).

**Against what's already queued.** The queue is nearly empty. The tab audit and "one app" are built (UX-61, v3.701, was the last). What's left ready is BL-52 and then BL-37 and BL-38, the Phase 3 launch gate's migrations, which the owner is holding to about 2026-12-01 (build log, 2026-11-23). Then come UX-15 (the sweep), BL-86 (waiting on the auditor) and the dated BL-27. So the foldable work costs owner review time, not build slots that something more valuable would use.

**The call.**
- **Now (slots 72g–72l, after the routine bug batch and ahead of BL-52; written as 61a–61h):** UX-92 (the Screen readout and crease guide; it turns the designer's inferred geometry into measurements), then, once TOOL-03 (the harness at the Duo's real shape, outside the loop) is merged, UX-75, UX-76, UX-77, UX-78, UX-79, UX-80 and UX-81. Those are the defects, the "Log set on screen unfolded" fix and Coach's input. They go before the migrations because each is small CSS confined to the open posture, with phones pixel-identical. Stacked behind a migration PR the owner is reviewing slowly, they would wait on it for no reason. The cost to the launch gate is about a day at the owner's recent merge rate (20 PRs merged on 2026-11-29 by `git log` dates, PRs #281–#300). The device checks happen **after** merge and don't hold the stack.
- **Waiting (72m–72q; written as 61i–61k):** UX-82 (rail or bar: the owner's pick, his question 1), UX-83 (Progress's bar drift: needs UX-92's readout from the device first) and UX-84 (the footer line: his question 5).
- **Later (86a–86g, after the launch gate; UX-15's sweep already shipped in v3.702):** UX-85 (folding keeps your place; first among these because Play requires it from April 2027), UX-86 (Food on two pages), UX-87 (no motion on the switch), UX-88 (History's compact month), UX-89 (Learn's right page never empty). Then two owner-gated ones: UX-90 (the finish and recap as a two-page spread, rendered for him first; the one place open beats folded, and our best screenshot) and UX-91 (Bench mode, only if he props the Duo up at the gym).
- **Nowhere:** the propped live camera form check (P3: a new capture path with permission friction, parked until propping is shown to be real), drag between pages (P4: a + tap is faster and more accessible), and anything driven by hinge angle, automatic tabletop detection or split keyboards (iOS exposes none of it, §10.6). No money is spent on foldable marketing.

**Build-automator's review (2026-11-30, against v3.703).** The plan stands, with four changes to fit the queue as it is now. Details are in `backlog.md` and the roadmap note at 72g.
- **Renumbered:** the Screen readout is **UX-92** (written as UX-74). The routine builder had taken UX-74 on `Branch-1` first.
- **Re-slotted:** the "now" items moved from 61a–61k to 72g–72q. The routine bug batch (72a–72f, owner-approved "right after UX-61") reached `Branch-1` after this section was written, and 61a would have put the foldables ahead of it. They are still ahead of BL-52.
- **The mission item is on the owner's rail-or-bar answer:** UX-79's header is only designed with the rail, so UX-79, and UX-80 (Log set on screen) behind it, wait for UX-82. On A they build as written. On B, the design-engineer draws the bar layout first.
- **The polish waits by status, not just slot:** UX-85 to UX-89 are `ready (after BL-38)`, so the loop can't take them before the launch gate.

**Owner's answers (2026-11-30):**
- **The rail, not the bar** (UX-82 A): "Go with your recommendation".
- **Foldables ahead of the held migrations** (BL-52, BL-37, BL-38): "yes". Slots 72g–72q stand.
- **The footer line moves** (UX-84): "yes".
- **A render of the two-page finish and recap** (UX-90): "yes". The design-engineer makes it after Log set is on screen (UX-80). It's still the best candidate for Play's foldable screenshots, and it's built only after he approves the render.
- **Bench mode:** "I have not tested it, so revisit". UX-91 and the propped camera check stay off.
- **No pinch on History and Coach:** the 2.6% zoom is a defect to find (UX-92 measures it).
- **The clock is always on the right**, so the rail is always on the left.
- **TOOL-03:** "Partner with the other agents to coordinate that". The design-engineer builds it next.

Full list: `backlog.md` → "Design (UX): foldables" → "Owner's answers, 2026-11-30".

**Guardrails.** Nothing here changes stored data, adds a runtime file or adds a dependency. UX-85 keeps the selection in memory only: folding is a resize, not a reload, so no new `window.storage` key is needed. Every item keeps the 402 harness states pixel-identical. Disclaimers on Coach keep their words verbatim; only their frame changes (UX-81).

**Couldn't verify (this section).**
- Apple hasn't been checked here for the Duo's launch date, sales or screen size. The screen size (951×669 pt, right inset about 84) is the designer's inference from the screenshots, and UX-92 measures it.
- Whether Strong, Hevy, Fitbod or MacroFactor support foldable layouts wasn't checked.
- The IDC figures came from search summaries; the press release wasn't opened. The Counterpoint 2026 share is second-hand (9to5Mac).
- The Play post was read in full (Android Developers blog, 2026-11-18). Which badge criteria apply to a WebView-based app wasn't checked.
