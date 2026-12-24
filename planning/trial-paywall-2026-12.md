# A 14-day trial, then a membership for the prebuilt programs: evaluation (December 2026)

> **Updated 2026-12-24 (owner: "30 days"; `business.md` §3, adopted note):** the trial is now **30 days**, not 14. Everything else here stands: it starts at the first logged set of a library program, takes no card on the web, and lets a block that ends mid-week finish the week. The spec lines below (§ decisions 3 and 4, and the BIZ-30 row) are updated. The evaluation and research sections keep the 14-day reasoning as the record of why it was first chosen; the conversion figures there were modelled at 14 days and weren't re-run for 30.

Owner: business-manager. Written 2026-11-30 against **v3.703** on Branch-1. It's a companion to `planning/income-plan-2026-12.md` (PR #302, merged) and uses that file's scenarios, years and method.

It answers the owner's question of 2026-11-30:

> "what if we do a 2 week free trial period with some of the workout plans and then do a monthly membership and annual membership to the app to get access to the prebuilt plans? What do you all think, how would it impact business revenue and usage?"

**How to read this file:**
- **Every projection is an assumption**, as in the income plan. No users, analytics or sales data exist yet.
- **Market figures link their source;** *(secondary)* means quoted in search results.
- **Not legal advice.** The promise changes in §6 need counsel's read before launch, like the rest of the launch copy.
- **Nothing here is decided, and nothing is edited:** `backlog.md`, `business.md` and the launch copy are untouched. §7 lists what would change, as sketches.

---

## 0. The answer in one page

1. **On money, the owner is right.** Putting the program library behind a membership earns far more from the app than Plus's "new extras only":
   - A hard paywall converts about **5× more downloads to paid** than freemium (median **10.7% against 2.1%**).
   - It earns about **8× more revenue per install by day 60** ($3.09 against $0.38).
   - **Retention after a year is the same** (27% against 28%) ([RevenueCat, 2026 benchmarks](https://revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026); via search).
   - In our base case, the app's own subscription revenue in Y3 goes from **about $15k to about $41–45k.**
2. **On usage, it costs real users.** A paywall on the core guidance means fewer installs, less word of mouth, and the loss of the "free alternative" story that is our whole positioning against Strong and Hevy (business.md §2).
   - It also shuts at least one launch channel: r/bodyweightfitness allows app posts only if the app is "totally free" (`planning/store/launch-posts.md`, from the sub's rules).
   - We assume **20–35% fewer active users.** That's an assumption: we found no published figure for it.
3. **Recommendation: adopt a hybrid, not the version as asked.**
   - **Free forever:**
     - logging, custom routines, history and charts, food, health tracking, backup and export, BYO-key AI;
     - **three starter programs:** Strength & Size (where the quick start sends a beginner), Bodyweight (no gym needed), and Mobility & Flexibility;
     - **every safety-led program:** all 13 Medically Modified styles and Senior Strength & Balance.
   - **Behind Platestep Plus, after a 30-day trial** *(14 until 2026-12-24)*: the other 21 built-in programs *(20 until 2026-12-24; Hybrid Movement and Desk Worker / Posture are in Plus)*, plus Plus's planned extras.
   - **Free membership for anyone who asks:** unchanged (BIZ-31).
   - **Why the hybrid over the version as asked:** in our model it earns about the same or slightly more (it keeps more users), and it keeps guidance free for anyone who can't pay.
4. **Prices:** unchanged. $5.99 a month or $39.99 a year; a founding price of $19.99 a year. Trial: **30 days from the first logged set of a library program** *(14 until 2026-12-24)*, no card on the web. Play's own trial is opt-out, and the 2-day reminder (monetization §3.3) applies there.
5. **When it crosses the target** (base case):
   - **$50k** around **Q3–Q4 2028**, against Q1 2029 under the current plan.
   - **$100k** around **Q2 2029**, against Q4 2029.
   - That's **about two quarters sooner.** The conservative case still doesn't cross $50k, and the strong case crosses both about a quarter sooner (§2.3).
6. **It has to be decided before the public launch.**
   - The frozen floor ("every built-in program … free forever") isn't published yet (BIZ-18 is unbuilt), so changing it now is honest.
   - Changing it after launch would be the MyFitnessPal-style clawback that business.md §3.2 warns about.
   - **The live README already says "Proven programs … Free, no ads"** and has to change first (§6).
   - The paywall itself can't be enforced before BIZ-29's licence (no sooner than 1 February 2027). So **anyone who trains with Platestep before the membership launches keeps the whole library free, for good** (§5).

---

## 1. The three options compared

| | **A. Current plan** (adopted 2026-11-23) | **B. As asked** | **C. Hybrid (recommended)** |
|---|---|---|---|
| Free | Everything at launch, every program | Logging and custom routines; prebuilt programs only during a 14-day trial | Logging, custom routines, 3 starter programs, every safety-led program, data, BYO-key AI |
| Paid (Plus) | New extras only | All 25 prebuilt programs (26 with Hybrid Movement), plus the extras | 21 library programs (20 until 2026-12-24), plus the extras |
| Download-to-paid (our assumption; conservative / base / strong) | About 1–1.5% implied (2/3.5/5% of MAU) | 3% / 4.5% / 6% | 2.5% / 4% / 5% |
| Active users compared with A (assumption) | 100% | **65%** | **80%** |
| Base Y3: subscription revenue alone | $14,700 | $40,740 | $44,550 |
| Base Y3: whole stack | $82,530 | $96,360 | $105,400 |
| Base: crosses $50k / $100k (run rate) | Q1 2029 / Q4 2029 | Q4 2028 / Q3 2029 | **Q3–Q4 2028 / Q2 2029** |
| Positioning | "The free tier is the whole app" | Gone: a paid program app, like Fitbod and Boostcamp Pro | "Free to train, free to start, a membership for the full library" |
| Someone who can't pay | Has everything | Logging only, unless they ask for a free membership | Starter and safety programs, or a free membership on request |
| Communities that require a free app | Yes | No | No (it has in-app purchases) |
| Promise work | None | Rewrite README, What's free, store, launch posts | The same rewrite |

**Why the download-to-paid figures:**
- B and C both keep logging free, so they're **soft paywalls,** and they should convert below the 10.7% hard-paywall median.
- Our figures are about **3–4× A's implied rate.** That's below RevenueCat's 5× gap between hard paywalls and freemium.
- The trial is opt-in, so no card is taken on the web. SaaS benchmarks put opt-in trial-to-paid at about **18%, against about 49% when a card is required** (FirstPageSage via [Adapty](https://adapty.io/blog/trial-conversion-rates-for-in-app-subscriptions/), secondary; SaaS, not apps).
- Adapty's 35% health-and-fitness trial-to-paid figure (monetization §1.1) is for store trials, which take a card.
- Under our assumptions, about 70–80% of activated users start a library program, so the download-to-paid figures follow.

**Why the active-user discounts:** they're the honest unknown. We found **no published measure** of how many installs a paywall costs a fitness app. The sensitivity check in §2.3 shows the conclusion holds across a wide range.

---

## 2. Revenue in the three scenarios

### 2.1 Method
- **Installs a year:** 3 × average MAU under plan A (monetization §1's rule), using the income plan's MAU path. That's 450 / 3,000 / 15,000 in Y1, 1,950 / 15,000 / 67,500 in Y2, and 5,250 / 42,000 / 172,500 in Y3 (conservative / base / strong).
- **Paying members in a year:** new installs × the active-user factor × download-to-paid, plus **28% of the previous year's members renewing.** That's RevenueCat's one-year retention for yearly subscribers (§0).
- **Y1:** the paywall runs from about March 2027 (BIZ-29), so 80% of the year's installs see it.
- **Net per member:** about $30 a year, as in the income plan.
- **The Founding Supporter pass** (monetization §5) is added to Y1 in every option.
- **Other income-plan lines:**
  - The owner's coaching, affiliates, sponsors, content and corporate don't depend on app users, so they're **unchanged.**
  - The coach plan, gyms, marketplace and lifetime are **scaled by the active-user factor.**

### 2.2 Results (USD, revenue net of store and card fees)

| | Cons Y1 | Cons Y2 | Cons Y3 | Base Y1 | Base Y2 | Base Y3 | Strong Y1 | Strong Y2 | Strong Y3 |
|---|---|---|---|---|---|---|---|---|---|
| **A. Plus, current plan** (income plan §3.2) | 180 | 400 | 1,050 | 1,880 | 4,900 | 14,700 | 13,950 | 31,500 | 86,250 |
| **B. Membership, as asked** | 270 | 1,200 | 3,390 | 2,390 | 13,770 | 40,740 | 15,190 | 82,920 | 225,060 |
| **C. Membership, hybrid** | 270 | 1,230 | 3,480 | 2,600 | 15,060 | 44,550 | 15,550 | 85,020 | 230,820 |
| **Whole stack, A** | 2,960 | 10,930 | 18,480 | 9,250 | 33,960 | 82,530 | 26,780 | 101,250 | 265,090 |
| **Whole stack, B** | 2,980 | 11,160 | 18,750 | 9,510 | 39,820 | 96,360 | 27,550 | 143,150 | 371,020 |
| **Whole stack, C** | 3,010 | 11,430 | 19,720 | 9,820 | 42,400 | 105,400 | 28,110 | 149,330 | 390,870 |

**Running costs** are as in income plan §3.2. In B and C, hosted AI costs scale with the bigger member count. In the strong case that adds roughly $30–50k by Y3 (about 7,500 members × $0.30–1.20 a month, from monetization §1.1), unless AI stays a fair-use extra.

### 2.3 Crossings, and how sensitive they are

| Scenario | A: $50k / $100k | B: $50k / $100k | C: $50k / $100k |
|---|---|---|---|
| Conservative | never / never | never / never | never / never |
| Base | Q1 2029 / Q4 2029 | Q4 2028 / Q3 2029 | Q3–Q4 2028 / Q2 2029 |
| Strong | Q1 2028 / Q3 2028 | Q4 2027–Q1 2028 / Q2 2028 | Q4 2027 / Q2 2028 |

(Run rates are interpolated from the yearly totals, as in income plan §3.3.)

**What the table says:**
- **Conservative:** with about 2,500 active users, no pricing model reaches the target. The constraint is reach, not the price model.
- **Sensitivity:**
  - In the base case, B's subscription line still beats A's unless the paywall cuts installs by **more than about 75%.** At that point B's Y3 is about $14.7k, the same as A's.
  - **C beats B whenever it keeps at least about 75% as many active users as B would have without any paywall** (C's conversion ÷ B's: 4% ÷ 4.5%, and 2.5% ÷ 3% in the conservative case).
  - **If the paywall doesn't cost users at all,** B earns about 20% more than C. That's the case for B, and it rests on an assumption we think is optimistic.

---

## 3. Usage and growth

**Installs and retention:**
- RevenueCat finds a paywall doesn't change retention among **subscribers** (27% against 28%). Its effect is on **who becomes a user at all.**
- RevenueCat's own guidance calls freemium "a major growth lever that is also risky", and hard paywalls the higher converters for most apps ([hard paywall vs freemium](https://www.revenuecat.com/blog/growth/hard-paywall-vs-freemium), via search).
- A third-party read of the same data says hard paywalls "filter harder" rather than "convert better" ([Airbridge](https://www.airbridge.io/en/blog/hard-paywall-vs-freemium-2026), secondary). That is the usage cost, stated plainly.
- Refund rates are also higher under hard paywalls: 5.8% against 3.4% (a secondary summary of RevenueCat's 2025 report, same source).

**Our north star, weekly active trainers** (business.md §4), falls with active users. Under our assumptions, that's **about 20% fewer people training on a plan in C, and about 35% fewer in B.** That's the cost to the mission.

**Word of mouth and communities:**
- Every launch post and community line in `planning/store/launch-posts.md` leads with "free, no ads, no in-app purchases".
- r/bodyweightfitness allows apps only if they're totally free. C still loses it, because it has in-app purchases. The Bodyweight program stays free, so the post could be honest, but the sub's rule is about the app, not the program.
- **"Strong alternative free"** and **"Hevy free alternative"** were the planned search intents (business.md §6). Under C they're still partly true, for logging and the starter programs. Under B they aren't, for the guidance people actually look for.

**Store ranking:**
- We found **no public evidence** of how a paywall moves Play ranking.
- What's known: Hevy's breakthrough was a top-five Play placement in January 2022, reached with $15k of total ad spend on a free-to-use logbook (income plan §1.5).
- **The download-volume lever** is the one Hevy used, and the one a paywall weakens. Treat this as a risk, not a measured effect.

**How the competitors split:**

| Free programs and logging | Programs or the whole app paywalled |
|---|---|
| **Hevy:** free logbook with limits (4 routines); about $1–2M a year with 9 people (self-reported, 2023) | **Fitbod:** no free tier; a 7-day trial (older reports say 3 free workouts), card required, auto-renews ([Garage Gym Reviews](https://www.garagegymreviews.com/fitbod-review), [Product Hunt](https://www.producthunt.com/questions/is-fitbod-free); secondary). An estimated $5–25M a year with about 57 staff |
| **Strong:** free logbook, 3 templates; at least $10k a month (a tracker's floor) | **Caliber:** coaching at $200–400 a month, with a self-serve tier at $6 a month or $36 a year; over $1M ARR at launch (2020) |
| **Boostcamp:** **a hybrid like C.** 99 of 132 coach programs free; Pro ($14.99 a month or $59.99 a year) holds the rest, plus analytics ([Boostcamp](https://www.boostcamp.app/is-boostcamp-free), opened). Revenue estimates conflict | **MacroFactor:** a hard paywall, about 75k payers within two years, launched to an existing audience |

The pattern: **the paywalled apps either sell something the free apps don't** (generated workouts, human coaches) **or launched to an audience they already had.** Platestep has neither yet. Its edge is cited, rule-based programs that are free, which is exactly what B would paywall. **Boostcamp is the closest match to C,** and it's the model we'd copy.

**Reviews:**
- People judge a paywall against what they had yesterday. MyFitnessPal's 2022 barcode paywall was still the most-named feature in its negative reviews four years later (business.md §3.2).
- Paywalling at launch, before anyone has had the programs free, avoids that specific damage.
- **The trial is the risk:** a 14-day trial *is* "having it yesterday" for each new user. Expect "it was free and then it wasn't" reviews unless the trial end is stated at the start, in the same size as the offer, and announced again two days before it ends (monetization §3.3's rule).

---

## 4. The mission: someone who needs guidance and can't pay

**Under B:**
- They get logging, custom routines, and 14 days of guidance.
- After that, they have the free membership on request (BIZ-31). It works, but asking is a barrier, and many people won't ask.
- **The clinical programs would be paywalled.** That conflicts with monetization §3.1 ("Clinical programs get no paid extras") and business.md §3's "safety is never paid".

**Under C:**
- A beginner gets a complete path for good: Strength & Size, Bodyweight (no gym) and Mobility.
- Anyone training around a condition gets every Medically Modified style and Senior Strength & Balance.
- The free membership remains for everything else.

**Why these programs stay free in C:**

| Free in C | Why |
|---|---|
| **Strength & Size** | It's the default program (`activeProgram='strength'`) and where the quick start sends a lifter. The app has no beginner tier by design: `index.html` says "NO TIERS. No Beginner/Novice … label", so it serves as the starter |
| **Bodyweight** | Needs no gym membership, so it costs the user nothing extra to train |
| **Mobility & Flexibility** | Recovery and movement quality. It's guidance, not performance |
| **Medically Modified** (13 styles: obesity, hypertension, diabetes, osteoporosis, bariatric (2), prenatal, postpartum, rehab (5)) | Safety is never paid. Charging people with conditions would look predatory, and it adds liability (BIZ-15) |
| **Senior Strength & Balance** | A safety-led population (falls), and the same reasoning |

**Paid in C** (20): Bodybuilding, Powerlifting, Powerbuilding, Olympic Lifting, Athletic / Plyo, Calisthenics, Core & Stability, Boxing / Kickboxing, Boxing S&C, BJJ / Grappling, Hyrox, Running, Cycling, Swimming, Watersports, Rock Climbing, Jump Rope, Yoga, Pilates, and Desk Worker / Posture.

**An honest note:** keeping Strength & Size free lowers conversion, because it's what most lifters want. We've priced that into C's lower download-to-paid rate. The alternative, a paid Strength & Size, would make the free tier a gym-less beginner path. That fails the owner's own main user, the self-coached lifter (business.md §1).

---

## 5. Mechanics, existing users, and what can launch when

**The trial without accounts:**
- The clock starts at the **first logged set of a library program,** read from the log itself (`readExCorpus` over the `ex:` keys), as founding eligibility already is (business.md §3.4).
- Resetting it means wiping the log, which deletes the user's own history, or editing a backup.
- **That's acceptable.** It's the same "honest limit" as the public-repo licence check (monetization §4): the people who'd do it weren't going to pay, and policing them would cost trust.

**When each payment route can launch:**

| Route | What's needed | Earliest |
|---|---|---|
| **Web, including iPhone home-screen users** | Stripe Checkout, with BIZ-29's signed offline licence pasted into Settings | **Not before 1 Feb 2027** (BIZ-29, roadmap slot 99), so about March 2027 |
| **Play** | Play Billing in the Capacitor build. Play's subscription trial takes a card and auto-renews (opt-out). In-app, the trial end is shown in the same size as the offer, with a 2-day reminder | When the Capacitor track supports billing (Q2 2027 estimated, **unverified**; that track isn't ours) |
| **iOS PWA** | The web route only. No in-app purchase exists; the user leaves to Safari's Stripe page and pastes the code. Expect lower conversion there than with one-tap store billing (not quantified) | With the web route |

**Existing users and founding members:**
- **Anyone who logs a set before the membership launches keeps every built-in program free, for good.** It's the only honest way to paywall programs after a December launch.
  - That's about 300–2,000 people at most under our scenarios. It costs little.
  - It makes the founding promise bigger, not smaller.
- **Founding members** also keep the $19.99 founding price on Plus's extras (BIZ-20).
- **Someone mid-block when their trial ends** finishes the current week and keeps every log and chart. Then they choose a free program, subscribe, or ask for the free membership. Nothing they logged is ever locked.
- **The clinical programs** are always free (§4).
- **Coach clients:** a program a coach assigns is the coach's, so it's free to the client (BIZ-23 guardrail 1). A client doesn't need the library.

**What can launch when:**

| When | Step |
|---|---|
| **Before the December web launch** | Owner decision. If yes, rewrite the README line and the What's free text (§6), and publish the hybrid terms at launch |
| **December 2026** | Launch with the full library free to everyone, under the published terms: "from [month], new users get a 14-day trial of the full library; anyone who trained before then keeps it free" |
| **About March 2027** | BIZ-29 plus the trial clock on the web; the paywall applies to people who start after this date |
| **When Play billing exists** | The same, through Play Billing |

**An alternative:** hold the public launch until about March 2027, so the paywall and the launch coincide. Grandfathering would then cover only the testers. That costs three months of user growth, so **we don't recommend it.**

---

## 6. Promises and public text that change

**Already public:** the repo `README.md`, line 3: "Proven programs that tell you what to lift next, one tap per set. Free, no ads, no account, and your logs stay on your phone."
- Under C, "Free" without qualification implies the programs are free, and most of them won't be.
- **Proposed:** "…one tap per set. Free to log and to start, with no ads and no account, and your logs stay on your phone."

**Not yet public, but ready to publish:**
- `planning/launch-copy/whats-free.md`: the "every built-in program with its progression" clause and the "new programs … then join the free library" clause.
- `planning/store/app-store.md` and `google-play.md`: the FREE section and the "In-App Purchases" declaration. Play's listing would show "Contains in-app purchases".
- `planning/store/landing-page.md` §2.5.
- `planning/store/launch-posts.md`: every "free, no in-app purchases" line, the r/bodyweightfitness modmail, and Product Hunt's pricing field (from "Free" to "Freemium").

**Promises in the plan of record that would change** (the owner's own decisions):
- **BIZ-27's rule** (everything at launch free forever).
- **BIZ-18's text.**
- **BIZ-20's founding promise,** which gains library grandfathering.
- **BIZ-24 guardrail 1** ("no built-in program ever moves into the store") and **guardrail 5** (no lock icons in the picker).
- **BIZ-18a's free-list guard**, which bans "locked" and "unlock" in the free areas. The picker would need a labelled "Plus" state.
- **business.md §1's one-sentence promise and §2's "the free tier is the whole app".**
- **pitch.md's positioning lines.**

---

## 7. Planned items and documents that would change (sketches only; nothing edited)

| Item or file | Change if C is adopted |
|---|---|
| **BIZ-27** (answered) | The rule becomes: "Logging, custom routines, your data, 3 starter programs and every safety-led program are free forever; the rest of the built-in library and new extras are in Platestep Plus after a 14-day trial" |
| **BIZ-18 / `whats-free.md`** | A new paragraph. It keeps the no-price, no-digit rule, the safety clause, free-for-need, the coach sentence and grandfathering |
| **BIZ-18a, `test-free-list-guard.js`** | Allow a "Plus" label in the program picker for library programs only. The guard still bans lock, "Pro" and "Upgrade" in Today, the set sheet, History and export, and still fails if any free-forever program shows a Plus label |
| **BIZ-20** (founding) | Adds: "anyone who trained before the membership launched keeps every built-in program free" |
| **BIZ-24** | Guardrail 1 changes from "free" to "the starter and safety programs never move"; guardrail 5 allows the Plus label on library programs |
| **BIZ-29** (Plus v1) | Scope gains the library gate and a trial clock read from the log; acceptance criteria for grandfathering, the mid-block hand-off, and clinical programs always open |
| **BIZ-30** (prices) | Prices unchanged; the trial becomes 30 days on the library from v1 (14 days until 2026-12-24; not 7 days from v2) |
| **BIZ-31** | Unchanged; it becomes more important, so name it in the trial-end screen |
| **BIZ-01** (quick start) | Routes beginners to Strength & Size or Bodyweight, never to a trial program by default |
| **New, sketch T1: trial-end screen** | States the date at trial start; reminders in-app 7 days and 2 days before the end *(owner, 2026-12-24; was a 2-day reminder)*; at the end, offers free programs, subscribe, or the free membership, all equal in size. After it, a Plus program still logs but gives no targets *(owner, 2026-12-24: "Log, no targets")*. jsdom test: the three choices render with equal font size, and no auto-switch to a paid state |
| **New, sketch T2: library gate** | `programs` keys get a `free` set (`strength`, `bodyweight`, `mobility`, `medical`, `senior`). jsdom test: with no licence and the trial expired, every `free` key renders and starts; a library key shows the Plus state and, past the trial, logs without targets *(owner, 2026-12-24)*; `MEDICAL_STYLES` are never gated (sabotage: gate `medical`, and the test fails) |
| `README.md` | Line 3 (§6) |
| `planning/business.md` | §1's promise, §2's positioning, §3's adopted note, §6's search intents |
| `planning/monetization-2026-11.md` | §3.1, §3.2 and §3.6 superseded by a note |
| `planning/income-plan-2026-12.md` | §3.2 gains C's rows |
| `planning/store/*`, `planning/launch-copy/claims-review.md`, `planning/marketing.md` §2 | Every "free" claim reworded |
| `planning/pitch.md` | Record the owner's answer |
| `planning/roadmap.md` | Business priorities: BIZ-18's text and the README change move before the web launch; BIZ-29 gains the gate |

Every row is **needs-owner** under the backlog's rules: it's money, public promises and the free/paid line. **The question for the owner:** "Adopt the hybrid (C) before the public launch, with the programs listed in §4 free forever and everyone who trains before the membership launches keeping the full library?" **Recommendation: yes.** If not C, keep A; B isn't recommended.

---

## 8. Couldn't verify
- **The install and active-user cost of a paywall (the 65% and 80% factors):** no published figure was found. It's the biggest assumption here, and §2.3 tests it.
- **Trial length:** the evidence is mixed.
  - RevenueCat's own 7-day against 14-day A/B test had more trial starts at 14 days but fewer conversions ([RevenueCat](https://www.revenuecat.com/blog/growth/free-trial-length), via search; category and date not given).
  - Health and fitness apps favour 5–9-day trials (same source).
  - A claim that fitness apps with structured first weeks convert better at 14 days comes from a secondary source citing Phiture, with no sample size.
  - We kept the owner's 14 days because a lifting program shows its first progression in week two, and the web trial takes no card, so a longer trial costs the user nothing. **A/B test 7 against 14 days once Play billing exists.**
- **Opt-in against opt-out trial conversion:** SaaS data (FirstPageSage via Adapty, and others), not mobile apps.
- **Hard-paywall figures:** RevenueCat 2026 via search, and secondary summaries; one source cites 12.1% for 2025.
- **Fitbod's current trial terms:** sources conflict (3 workouts, or 7 days).
- **Store ranking effects:** none published that we found.
- **Every projection:** an assumption, as stated.
