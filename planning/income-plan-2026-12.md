# Income plan: what it takes to replace an income (December 2026)

Owner: business-manager. Written 2026-11-30 against **v3.701** (`APP_VERSION` = `sw.js` `VERSION`, per `check.sh`). It follows up `planning/monetization-2026-11.md` (adopted 2026-11-23) and `planning/business.md`. It answers the owner's request of 2026-11-30:

> "the main thing I want to fix are estimated [earning] plans, 10-15k on a free app may be good but it does not replace income, what would be the estimated earnings with other methods that we can use and plan?"

**Target used here:** income replacement, taken as **$50,000–100,000 a year**.

**How to read this file:**
- **Every projection is an assumption** we chose, and each says so. We have no users, analytics or sales yet. This is a planning model, not a forecast.
- **Market figures link their source.** Most pricing pages couldn't be opened from this session, so figures come from search results quoting them, marked *(secondary)*. Where sources conflict, the range is given.
- **Revenue** means money in, net of store and card fees, before running costs and tax. **Net** means after the running costs we could estimate. Income tax and self-employment tax still come off after that.
- **Years:** Y1 is Dec 2026 to Nov 2027 (as in monetization §5), Y2 is Dec 2027 to Nov 2028, and Y3 is Dec 2028 to Nov 2029.
- **Not legal or tax advice.** Legal points are listed so the owner knows what to ask counsel and a CPA.
- **Nothing here changes the app, the backlog or a settled decision.** Proposed backlog items are sketches only (§6). Where an idea conflicts with something already decided, §5.3 says so and asks.

---

## 0. The answer in one page

1. **Platestep Plus alone doesn't replace an income on any realistic timeline.** At the adopted price, a member nets about $28–30 a year. $50k takes about 1,700 paying members, which is **48,000 monthly active users (MAU) at a 3.5% paying share.** $100k takes about 95,000 MAU. For scale: only **17% of new subscription apps reach $1,000 a month within two years, and 4.6% reach $10,000 a month** ([RevenueCat SOSA 2026](https://revenuecat.com/sosa-26-insights/), via search). Plus stays the base, but it's a slow one.
2. **Two lines change the maths, because each customer is worth far more than a member:**
   - **The owner's own coaching.** One client at $150–175 a month is worth about **$1,750–2,000 a year, the same as 60–70 Plus members.** Twelve clients is about $25k a year, and it can start in January 2027 with no app change (§2.3).
   - **A coach plan.** One coach at about $22 a month is worth about $260 a year, **the same as 9 Plus members**, and each coach brings clients who use the free app. Market rates are $19–30 a month for the first 5–10 clients (§2.1). A serverless "Coach Lite" can start selling in 2027, a year before the server-backed plan (§6, sketch S2).
3. **The stack we recommend:** Plus, plus the owner's coaching, plus the coach plan (Lite first), plus a lifetime option for on-device extras, plus content with disclosed equipment affiliates outside the app. **Still no ads**, and the free floor stays frozen. Nothing in the stack touches either promise.
4. **When it crosses the target** (revenue run rate, annualised; details in §3):

   | Scenario | MAU at end of Y1 / Y2 / Y3 | Crosses $50k a year | Crosses $100k a year |
   |---|---|---|---|
   | **Conservative** | 300 / 1,000 / 2,500 | **No, not through 2029** (Y3 ≈ $18k) | **No** |
   | **Base** | 2,000 / 8,000 / 20,000 | **Around Q1 2029** (Y3 total ≈ $83k) | **Around Q4 2029**; not a full year until 2030 |
   | **Strong** | 10,000 / 35,000 / 80,000 | **Around Q1 2028** | **Around Q3 2028** (Y2 total ≈ $101k) |

5. **Checked against real apps (§1.5).**
   - **Liftosaur**, a solo developer's strength app, reached about $36k a year after about four years (Starter Story, 2024; secondary). Our base case's consumer lines (Plus and lifetime) reach about $19k in Y3, below that, so they aren't aggressive.
   - **Hevy**, a small unfunded team, went from about $1M in 2021 to an expected $2M in 2023, with 9 people and 1.5M users (self-reported). That's the shape of our strong case, and it's the exception.
   - **Coach-led apps** (Caliber, Future, Ladder) charge $30–400 a month. That's why coaching carries the early numbers here.
6. **What it costs the owner:** in the base case, replacing an income takes about **20–25 hours a week of non-development work** by 2029: coaching, coach support, content and sales. It's a job, not passive income.
6. **The three moves to start now, before the public launch** (§4):
   1. Open the owner's coaching offer on the website, paid through Stripe, in January 2027.
   2. Line up 5–10 coaches as design partners for Coach Lite, and pre-sell it.
   3. Start the audience engine now: an email list on the landing page, plus one long-form video a week.

---

## 1. Where the adopted plan leaves us

| | Y1 (monetization §5) | What it needs to reach $50k | What it needs to reach $100k |
|---|---|---|---|
| Plus at 2% / 3.5% / 5% of MAU paying, about $28–30 net each | $200–14,000 | 1,700 members: **83k / 48k / 33k MAU** | 3,400 members: **167k / 95k / 67k MAU** |

**What this means:**
- MAU is the lever, and MAU grows slowly for a no-ads app with no marketing budget.
- A 5% paying share is at the top of the freemium range. The median download-to-paid rate for freemium is about 2.1% ([RevenueCat blog, 2026](https://www.revenuecat.com/blog/growth/subscription-app-trends-benchmarks-2026), via search, quoted in monetization §1.1).
- So the other lines in §2 aren't extras. They're how the target is reached before the app has tens of thousands of users.

---

## 1.5 Competitor earnings benchmark

Added 2026-11-30 at the owner's request ("use proper market data from other apps as well to compare earnings"). It anchors every projection in §2 and §3.

**What kind of figures these are:**
- **Almost nothing here is audited.** None of these companies publishes accounts.
- **Self-reported** means the company or founder said it, in a press interview, podcast, store listing or its own profile.
- **Estimate** means a third-party tracker or data broker produced it: AppGoblin, Adapty, Starter Story, Latka, Growjo, ZoomInfo, LeadIQ and similar. Trackers disagree with each other by 5× to 300× for the same app, so a single tracker figure is weak evidence.
- **Sensor Tower and Appfigures** revenue pages sit behind paid accounts. We found only one Sensor Tower figure, quoted second-hand (MacroFactor).
- **Funding** comes from press releases (self-reported) or CB Insights and PitchBook (aggregators).
- **Pricing** is from monetization §3.3 and business.md §3.7 unless a source is given.
- **"Not found"** means we searched and found nothing citable. No figure in this section is our guess.

### 1.5.1 Consumer apps

| App | Revenue (monthly / annual) | Downloads and users | Team | Price (US) | In market since | Revenue per user (derived) | Source, type and date |
|---|---|---|---|---|---|---|---|
| **Hevy** | **About $2M a year expected for 2023, double 2021** (so 2021 was about $1M). Starter Story: **$160k a month** (about $1.9M a year). Adapty: about $1M a month | **1.5M users** (Mar 2023). **2M+ downloads** in about 4 years, half of them in the 5 months before Jun 2023, on **$15k of total ad spend** | **9** (Mar 2023); Starter Story estimates 13 plus 2 founders | $2.99 / $23.99 / $74.99 lifetime | About 2019 | About **$1.33 a year per user** ($2M ÷ 1.5M users, 2023) | [Ottawa Business Journal, 17 Mar 2023](https://obj.ca/fitness-app-entrepreneur-pumped-by-hevys-progress-to-2m-in-annual-revenue) (**self-reported**, co-founder); [RevenueCat podcast, 28 Jun 2023](https://revenuecat.com/blog/growth/guillem-ros-hevy-podcast) (**self-reported**); [Starter Story, Nov 2024](https://www.starterstory.com/hevy-breakdown) (**estimate**, source unclear); [Adapty](https://adapty.io/paywall-library/hevy/) (**estimate**, 2026) |
| **Liftosaur** | **About $3k a month, $36k a year** | Not found | **1** (solo founder, who kept a full-time job) | From $3.99 a month | 2020 | Not derivable | [Starter Story, 22 Nov 2024](https://www.starterstory.com/liftosaur-breakdown) (**secondary**; the page doesn't say whether the founder reported it) |
| **StrongLifts** | Conflicting: **under $10k a month** (AppGoblin), **$50k a month** (Screens Design), **$50–200k a month** (Adapty) | About 4.6M installs, about 231k MAU (AppGoblin) | Not found | Subscription required to use (Screens Design) | Not verified | Not derivable: the range is too wide | [AppGoblin](https://appgoblin.info/apps/488580022), [Screens Design](https://screensdesign.com/discover/apps/stronglifts-weight-lifting-log/), [Adapty](https://adapty.io/paywall-library/stronglifts-weight-lifting-log/) (all **estimates**, 2026) |
| **Strong** | **$10k+ a month**, a floor (AppGoblin); no Sensor Tower or Appfigures figure found | **1.2M+ downloads** (developer's own App Store text); about 489k MAU (AppGoblin) | Not found (Strong Fitness PTE Ltd, Singapore) | $4.99 / $29.99 / $99.99 lifetime | Not verified | At least **$0.25 a year per MAU** (from the floor) | [App Store listing](https://apps.apple.com/app/id464254577) (**self-reported**, 2026); [AppGoblin](https://appgoblin.info/apps/464254577) (**estimate**) |
| **Fitbod** | **$5–25M a year**: Growjo $7.9M, ZoomInfo $7.6M, Similarweb $5–10M, LeadIQ $10–25M | Not found | About **57** (LeadIQ, Oct 2025); 51–100 elsewhere | $15.99 / $95.99 | Not verified | Not derivable | [Growjo](https://growjo.com/company/Fitbod), [LeadIQ](https://leadiq.com/c/fitbod/5a1dacb52300005b00a21763) (**estimates**); funding about **$4.7–5.4M**, last round Mar 2020 ([CB Insights](https://www.cbinsights.com/company/fitbod), aggregator) |
| **Boostcamp** | Conflicting: **under $10k a month** (AppGoblin; 69% ads), **$100k** (Screens Design, undated) | About 513k iOS installs, about 30.7k MAU (AppGoblin) | **2** (PitchBook; it may describe a different company) | $14.99 / $59.99 | About 2020 (pre-seed in 2021) | Not derivable | [AppGoblin](https://appgoblin.info/apps/1529354455) (**estimate**); pre-seed from Hustle Fund, Nov 2021 ([CB Insights](https://www.cbinsights.com/company/boostcamp), aggregator, **unverified match**) |
| **JEFIT** | **$1–10M a year**: Prospeo about $3M, ZoomInfo under $5M, RocketReach $1M (2026) | **10M+ users**, self-reported; 9M+ downloads | About **21** (LeadIQ, Mar 2026); 8–50 elsewhere | Not checked | 2010 | Not derivable | [Wellfound](https://wellfound.com/company/jefit) (**self-reported**); [LeadIQ](https://www.leadiq.com/c/jefit-inc/5a1dbf5f2300005300bf09f5), [Prospeo](https://prospeo.io/c/jefit-revenue) (**estimates**) |
| **MacroFactor** | Sensor Tower figure, quoted second-hand: about **$2.6M a month** (more than $30M a year); Screens Design $3.3M a month | **About 75,000 paying subscribers** (Jun 2023); 500k+ users across two apps | 11–50 (LinkedIn); bootstrapped, no outside funding | $11.99 / $71.99; no free tier | 2021 | 75k payers × $71.99 ≈ **$5.4M a year** at list annual (Jun 2023, derived). That conflicts with the $30M+ estimate unless the base grew several-fold | [Foundry case study](https://www.builtbyfoundry.io/blog/jeff-nippard-macrofactor-nutrition-app) (**secondary**: a founder quote and the Sensor Tower figure); [LinkedIn](https://linkedin.com/company/macrofactor) (**self-reported**) |
| **Cronometer** | **$3.8M (2024)** (Latka); about $15M (Techlist); $5.1M (RocketReach, 2026) | "Helped over 15 million people" (own blog, undated); 3.5M customers (Latka) | About **75–86** (Revelio Labs, 2025–Jun 2026); its own blog says 50 | Not checked | Not verified | Not derivable | [Latka](https://getlatka.com/companies/cronometer-software), [Revelio](https://www.reveliolabs.com/companies/cronometer-software/employees) (**estimates**); [Cronometer blog](https://cronometer.com/blog/our-story) (**self-reported**) |
| **Ladder** (app plus coach-led teams) | **No reported revenue.** Its goal was **$100M ARR by early 2026** | "On track to exceed **400,000 members** by end of 2025" (Jul 2025) | Not found | **$29.99 a month** | Not verified | Not derivable | Funding **$105M** in Nov 2024 ([Business Wire](https://www.businesswire.com/news/home/20241120017577/en/Ladder-Secures-100-Million-New-Funding-Scale), **self-reported**); the ARR goal ([Fortune, Dec 2024](https://www.fortune.com/2024/12/10/strength-training-ladder-app-users-growth), **goal, not a result**); members ([Business Wire, Jul 2025](https://www.businesswire.com/news/home/20250707361917/en), **self-reported**) |
| **Caliber** (app plus human coaches) | **"North of $1M ARR"** at launch (Oct 2020) | Not found | 7–18 (PitchBook, Built In); 51–100 elsewhere | Coached plan **$200–400 a month** (2020); self-serve Caliber Plus $6 a month or $36 a year (App Store); **coaches keep 60%** | About 2020 | Not derivable | [TechCrunch, 13 Oct 2020](https://techcrunch.com/2020/10/13/caliber-with-2-2-million-in-seed-funding-launches-a-fitness-coaching-platform) (**self-reported**, $2.2M seed) |
| **Future** (remote personal trainer) | **No reported revenue.** Its goal was **$100M ARR by early 2023** (unconfirmed) | Not found | Not found | **$149–199 a month** | About 2018–2019 | Not derivable | Funding **over $110M** by Feb 2022 ([Fortune](https://fortune.com/2022/02/03/kate-hudson-backed-digital-fitness-company-future-raises-75-million-in-funding/), **self-reported**); the goal ([Built In SF](https://www.builtinsf.com/articles/future-raises-75m-series-c-digital-coaching-app-kate-hudson-kevin-durant), **goal, not a result**) |

### 1.5.2 Coach platforms (B2B)

| Platform | Revenue | Customers | Team | Funding | Source, type and date |
|---|---|---|---|---|---|
| **TrueCoach** | **$1.3M a year** (Apr 2021) | Not found | Not found | $2.6M over 4 rounds | [Latka](https://getlatka.com/companies/truecoach) (**estimate**, no source recorded; dated 2021) |
| **Trainerize** | **$5M a year** (Apr 2021) | Not found | 51 (Jul 2023) | Owned by ABC Fitness | [Latka](https://getlatka.com/companies/trainerize) (**estimate**, 2021) |
| **Everfit** | Not found | "200,000+ coaches and training businesses" (G2, **unverified**); 140+ countries (its own site) | 21–139 (sources conflict) | About $900k, a convertible note in Oct 2019 | [CB Insights](https://www.cbinsights.com/company/everfit/financials) (aggregator); [everfit.io](https://everfit.io/llms.txt) (**self-reported**) |

**For context only:** Strava, the outlier at the top of fitness, made an estimated **about $13M net in May 2024** ([Appfigures, Jun 2024](https://appfigures.com/resources/insights/20240621/4-the-fitness-app-thats-beating-all-the-trends-and-making-all-the-money), **estimate**).

### 1.5.3 What the benchmark says about our targets

1. **Solo and part-time: about $36k a year after four years.** Liftosaur is the closest match we found: a solo developer, a strength logbook, a programs focus, growth from Reddit communities, and a founder who kept his day job. It reached **about $36k a year** around four years in (Starter Story, Nov 2024; secondary). That's below the $50k floor. Our base case's **consumer lines** (Plus and lifetime) reach **about $19k in Y3** (§3.2), below Liftosaur's figure at year four, so they aren't aggressive. Adding the coach plan, a B2B line Liftosaur doesn't sell, brings the app's own lines to about $44k.
   - **Lesson:** an app-only path for a solo founder lands in the tens of thousands of dollars, not $100k, on a three-to-four-year horizon.
   - StrongLifts might be a solo or small-team counterexample at a higher level, but its estimates span $10k to $200k a month, so it proves nothing either way.
2. **A small, profitable, unfunded team: about $1M a year by year 2–3.** Hevy reached about $1M in 2021 and expected $2M in 2023, with 9 people, 1.5M users and only $15k of ads (self-reported).
   - **Its turning point** was a top-five Play Store placement in January 2022, which was **distribution, not price.** Hevy's Pro is cheaper than Plus.
   - **What it earns per user:** about **$1.33 a year per registered user.** Our base model earns about **$0.73 a year per MAU** from Plus in Y3 ($14,700 ÷ about 20,000 MAU). That's **below** Hevy's figure, and registered users are a larger count than MAU. So our conversion assumptions are **not aggressive**. Our *user growth* is the assumption to watch.
   - **Strong's floor** of at least $0.25 per MAU (AppGoblin) sits below both figures. It's a floor, not a measurement.
3. **Funded apps: millions of dollars, with dozens of staff.** Fitbod (about 57 staff, an estimated $5–25M a year), JEFIT (about 21 staff, $1–10M), Cronometer (about 75–86 staff, $4–15M) and MacroFactor (11–50 staff, at least about $5M a year on its 2023 subscriber count).
   - These show the category can pay well. They also show **how far $50–100k is from where these companies operate.**
   - MacroFactor is the warning on positioning: a **hard paywall, launched with an existing audience** (Stronger By Science), reached 75,000 payers in about two years. Our free floor gives up that kind of conversion by design (§1).
4. **Coach-led apps earn per user what logbooks earn per thousand users.**
   - **Caliber** charged $200–400 a month for coaching, and was "north of $1M ARR" at launch with 60% going to its coaches.
   - **Future** charges $149–199 a month.
   - **Ladder** charges $29.99 a month and targeted 400,000 members.
   - This is the strongest evidence for §2.3 (the owner's coaching at $150–175 a month) and for treating coaching, not Plus, as the line that makes the early numbers.
   - It's also why these companies needed $100M+ of funding: human coaching doesn't scale without hiring. Our version stays the owner's own capacity, so **it's capped at about 12–18 clients** (§2.3).
5. **The coach-platform market is real, and modest.** TrueCoach was estimated at about $1.3M a year and Trainerize at about $5M in 2021 (Latka; estimates).
   - Our base Y3 coach line, $25k from about 150 coaches, would be **about 2% of TrueCoach's 2021 estimate.** That's plausible for a newcomer that's cheaper and free for clients.
   - **The strong case** (300 coaches, about $55k) needs real share-taking. Treat it as an upside, not a plan.
6. **How long it takes:**
   - **Liftosaur:** about 4 years to about $36k a year.
   - **Hevy:** about 2–3 years to about $1M, with two full-time founders and then a small team.
   - **The RevenueCat base rates:** only 17% of new apps reach $1k a month within two years, and 4.6% reach $10k a month (§0).
   - **So our base case** ($50k run rate around Q1 2029, about 2 years after Plus v1) depends on doing better than Liftosaur. It gets there mainly through coaching and the coach plan, which Liftosaur doesn't sell. **Its consumer part (about $19k in Y3) stays below Liftosaur's trajectory.**
   - **Our strong case** ($100k by Q3 2028) needs a Hevy-like distribution break. Hevy's own break came about 2.5 years in, and it came from a store placement.

**What the benchmark changes in the plan:**
- **Nothing in the numbers.** Every row of §3.2 sits inside the range that comparable apps show.
- **It sharpens two warnings.** First, **income replacement from the app alone isn't supported by any solo comparable we found.** Second, **the strong case is a Hevy-class outcome**, which is the exception, not the expectation.
- **It strengthens the case for coaching and the coach plan as the lines that close the gap** (§4, moves 1 and 2).

---

## 2. Every other revenue method

**Common assumptions** (ours), on top of monetization §1:
- **MAU path:** 300 / 2,000 / 10,000 at the end of Y1 (from monetization §5), then the end-of-year figures in §0.4. "Average MAU" in a year is the midpoint of its start and end.
- **Fees:** Stripe 2.9% + 30¢ (secondary, monetization §2.2), rounded to 3%. Google Play 15% on subscriptions.
- **Owner effort** is in hours a week, at the scale of the base scenario in Y3.
- **Mission risk** is judged against the published promise: no ads, a frozen free floor, safety never paid, and no upsell in the free areas (BIZ-18, BIZ-23 guardrail 4).

### 2.1 B2B: a coach plan for trainers (and gyms)

**How it works.** A coach pays a monthly plan to write programs for clients, assign them, and see the clients' logs. The clients use the free app and pay us nothing. That's the approved BIZ-23 shape. We propose two stages:
- **Coach Lite (2027, no server):**
  - The coach writes a program and sends it as a program link (MKT-10, approved after BIZ-08).
  - The client logs in the free app. Each week the client sends a **check-in file** through the share sheet, choosing what it holds. Training logs are the default, and health data is off unless the client turns it on.
  - The coach's own Platestep opens it as a read-only client view.
  - The coach's features are unlocked by the same offline signed licence as Plus (BIZ-29).
  - Nothing reaches a server of ours. Data moves only when the client shares it, as with a backup today.
- **Coach plan (2028, server):** a live link, a dashboard, assigning programs to many clients, and messaging. It needs BIZ-21's T4 server, accounts and counsel, as already planned.

**Market prices** (per coach a month; third-party, and the sources conflict):

| Product | Entry tier | Higher tiers | Source |
|---|---|---|---|
| Hevy Coach | $25 for 1–10 clients | $50 for 11–25; $90 for 26–50; $160 for 51–100 | [Capterra](https://www.capterra.com/p/10015732/Hevy-Coach/pricing/), [Coachway](https://coachway.io/articles/hevy-coach-pricing/) (secondary) |
| Everfit | Free for up to 5 clients; Pro $19 a month for 5 ($16 on annual billing) | About $242–290 a month for 300 clients; Studio from about $105 a month for 50 | [Capterra](https://capterra.com/p/202837/Everfit/pricing/), [GeekChamp](https://geekchamp.com/products/everfit/), [Coachway](https://coachway.io/articles/everfit-pricing/) (secondary) |
| Trainerize | Free for 1 client; Grow $9 for 2 clients | Pro from $20–23 for 5 up to $135 for 200; Studio Plus $248 a month per location | [Capterra](https://www.capterra.com/p/140262/Trainerize/pricing/), [Dupple](https://dupple.com/reviews/trainerize), [QuickCoach](https://www.quickcoach.fit/trainerize-pricing-2026.html) (secondary) |
| TrueCoach | $25.99–29.98 for up to 5 clients | $57.99–69.98 for 20; $128.99–164.98 for 50; 5% on payments it processes | [FitBudd, Oct 2026](https://www.fitbudd.com/insights/truecoach-pricing-explained-plans-costs-and-what-coaches-actually-pay?c84a98fb_page=18), [Capterra](https://www.capterra.com/p/155784/truecoach/pricing/) (secondary) |

**Coaches are small businesses.** Across 201 Nordic online coaches, the **median coach had 5 active clients** (the average was 17.2) ([Coachway, Aug 2026](https://coachway.io/articles/online-fitness-coaching-statistics/), via search; one platform's own data, and not the US). So most coaches would sit in the entry tier.

**Our assumptions:**
- **Coach Lite:** $15 a month or $149 a year. Cheaper than the field, because it has no live sync.
- **Coach plan (2028):** $19 for up to 10 clients, $39 for up to 30, and $79 for up to 75. That averages about **$22 a month net per coach**, because most coaches are small.
- **Paying coaches at the end of Y1 / Y2 / Y3:** conservative 3 / 10 / 30; base 15 / 40 / 150; strong 30 / 120 / 300.

| | Y1 | Y2 | Y3 |
|---|---|---|---|
| Conservative | $180 | $1,440 | $5,280 |
| Base | $720 | $6,720 | $25,080 |
| Strong | $1,350 | $16,800 | $55,440 |

(Y1 is Lite for about six months; Y2 is mostly Lite at a blended $20; Y3 is the full plan at $22.)

**What it needs:**
- **Lite:** the BIZ-29 licence, a check-in file format, and a client view in `index.html`. No server.
- **The full plan:** a server, accounts, a coach dashboard (likely a second page, so a new runtime file: an owner decision), counsel, and an updated privacy page.
- **Legal:** the full plan puts client health data on our server, which brings in the FTC Health Breach Notification Rule and Washington's My Health My Data Act (business.md §3.8). Lite keeps data peer to peer, which lowers the exposure but doesn't remove it, so ask counsel.
- **Store rules:** Apple's 3.1.3(d) exemption covers real-time one-to-one services, not a coach's software subscription (business.md §3.8). On the web there's no store.

**Owner effort:** 3–6 hours a week: onboarding coaches, support, and sales calls.

**Mission risk: low,** if the BIZ-23 guardrails hold: clients pay nothing, sharing is opt-in and scoped, a client who leaves keeps everything, and no coaching upsell appears in the free areas.

**Gyms and white-label:** only if one asks (monetization §1.8). Trainerize's per-location plan is $248 a month (secondary). Assumption: 0 / 1 / 3 locations by Y3 at about $150 a month gives **$0 / $1,800 / $5,400 in Y3**. Selling is slow and done one gym at a time. White-label (a gym's own name and icon) means a separate build per gym. That conflicts with the single-file, single-origin architecture, so it isn't recommended.

**Evidence that coaches pay for this:** four established vendors sell this job at $19–30 a month for the first 5–10 clients, and Hevy, a direct competitor, has a coach product.

### 2.2 Creator and program marketplace

**How it works.** A qualified coach publishes a program in Platestep's format and sets its price. A user buys it. It runs on the free engine, and the coach takes most of the net (BIZ-24).

**Evidence:**
- **Boostcamp** has a free library of 14,000+ programs, including 99 of its 132 coach-designed ones. The remaining coach programs and 20+ Pro-exclusive ones sit behind Pro, at $59.99 a year or $14.99 a month ([Boostcamp, "Is Boostcamp free?"](https://www.boostcamp.app/is-boostcamp-free), opened this session). It lists 47 partner coaches ([boostcamp.app/coaches](https://www.boostcamp.app/coaches), opened). Its page doesn't say whether single programs can be bought or how coaches are paid. **We found no public revenue-share terms.**
- **General creator platforms** often give the creator 70–80% when the creator brings the audience ([LaunchPoint](https://www.launchpointhq.com/blog/creator-revenue-share-explained), secondary; not fitness-specific).

**Assumptions:**
- A $25–30 program. The creator keeps 70% of what's left after the store or card fee, and we keep 30%, so about **$6.40 a sale**.
- In-app buyers: 1–2% of average MAU a year.
- Creator-driven sales: base 3 creators × 100 sales a year; strong 10 creators × 200 sales.
- It starts in Y2 at the earliest (late 2028), after payouts and contracts exist.

| | Y1 | Y2 | Y3 |
|---|---|---|---|
| Conservative | $0 | $0 | $100 |
| Base | $0 | $300 | $3,600 |
| Strong | $0 | $1,500 | $15,000 |

**What it needs:** store billing (Play) or Stripe, payouts to creators, tax forms for those payouts (1099s in the US; ask the CPA), a contract with each creator, and the BIZ-24 safety review of every program. It doesn't need a sync server. The purchase can be a signed licence code, as in BIZ-29.

**Owner effort:** 2–4 hours a week: reviewing programs for safety, contracts, payouts.

**Mission risk: medium.** Each program is a third party's content published under our name. BIZ-24 already bars clinical programs and health claims. The buyer also keeps what they bought.

**The owner's own premium programs: this conflicts with a settled rule.** `business.md` §3.3 ("Rejected: … selling programs we wrote ourselves") and BIZ-24 guardrail 1 both rule it out. The approved compromise is Plus v1's "new programs 60 days early, then free". §5.3 asks the owner whether he wants to revisit it. Our recommendation is **no**. The owner's programming is worth far more sold as coaching (§2.3) than as a $25 download, and keeping the rule protects "every built-in program is free".

### 2.3 The owner's own coaching service

**How it works.** The owner sells online coaching as a service: program design, a weekly check-in and adjustments. He sells it on the website, through a Stripe Payment Link and an intake form. Clients train in the free app, and the owner programs them through custom programs, program links and (from 2027) the Coach Lite check-in file.

**Evidence on price:**
- **US ranges:** about **$100–300 a month for a standard package** and $200–400 for premium, from vendor and blog sources ([Exercise.com](https://exercise.com/grow/how-much-should-you-charge-as-an-online-fitness-coach), [FitBudd](https://www.fitbudd.com/insights/how-much-to-charge-for-online-personal-training-complete-pricing-guide), [Coachway](https://coachway.io/articles/how-much-does-an-online-fitness-coach-cost/); secondary, and not surveys).
- **The one dataset we found:** 1,563 Nordic per-client pricing records give a median of **€181 per client a month** ([Coachway](https://coachway.io/articles/online-fitness-coaching-statistics/), via search).
- **Retention:** a personal-training client stays an average of **3–6 months** ([Virtuagym](https://business.virtuagym.com/blog/effective-personal-training-client-retention-strategies/), secondary). The owner has to keep finding clients. The app's users are the natural pipeline, and the free app is the best demonstration of his programming.

**Assumptions:**
- $150 a month in 2027, then $175 from 2028 as reviews build. 3% Stripe fee.
- About **45 minutes per client a week**, plus about 2 hours a week of admin. So 10 clients is about 10 hours a week, and 15 clients is about 13.
- **Average active clients in Y1 / Y2 / Y3:** conservative 3 (from mid-2027) / 5 / 6; base 5 / 10 / 12; strong 8 / 15 / 18 (the strong case moves to $200 in Y3).

| | Y1 | Y2 | Y3 |
|---|---|---|---|
| Conservative | $2,600 | $8,700 | $10,500 |
| Base | $6,550 | $17,460 | $24,440 |
| Strong | $10,480 | $30,560 | $41,900 |

**What it needs** (none of it is an app change):
- **Credentials and insurance:**
  - Online coaching isn't a licensed profession in most US states, but a recognised certification is what clients and insurers look for. We didn't find current certification prices.
  - Liability insurance runs about **$132–500 a year** at entry level, and sources range up to about $700 ([NerdWallet](https://www.nerdwallet.com/article/small-business/personal-trainer-insurance), [Insureon](https://www.insureon.com/sports-fitness-business-insurance/personal-trainers/cost); secondary).
- **Paperwork:** a coaching agreement and waiver, and a refund policy. Counsel reviews them.
- **Scope limits (ask counsel):**
  - **No clinical coaching:** rehab, prenatal and postpartum, hypertension. This matches the app's own clinical caution (business.md §5.6).
  - **Florida regulates dietetics and nutrition counselling.** Ask counsel before giving individual meal plans. General macro targets from the app's own calculator are a safer line.
- **Money:** the LLC (BIZ-32, already planned) and the Stripe account it opens.
- **Where it's sold:**
  - **On the website.** A link inside the app's free areas would break BIZ-23 guardrail 4 ("no coach upsell in the free areas").
  - The one in-app place we'd suggest is Settings → About on the web build, beside the BIZ-28 supporter line, and that's an owner decision (§6, sketch S1).
  - Apple's 3.1.3(d) exemption lets one-to-one services take payment outside in-app purchase, if an iOS build ever links to it (business.md §3.8, from forum quotes).

**Owner effort:** 5–13 hours a week, depending on client count. **It's the most time-hungry line, and the most certain one.**

**Mission risk: low,** if it lives outside the free app. It fits "guidance for those who need it", which is the owner's stated mission. The real risk is credibility: the owner's coaching has to be as good as the app's programs.

### 2.4 Affiliates and partnerships (equipment first)

**How it works.** Disclosed affiliate links to equipment the owner actually uses (bars, plates, racks, belts, shoes), on the website, in the newsletter and in video descriptions. **Not in the app:** monetization §1.7's verdict stands for the app itself.

**Evidence on rates:**

| Programme | Commission | Source |
|---|---|---|
| Rogue Fitness | 4%, or 5% per one directory | [Rogue support](https://support.roguefitness.com/hc/en-us/articles/48180736139796-Rogue-Fitness-Affiliate-Program), [Affilimate](https://affilimate.com/programs/rogue-fitness-affiliate-program/) (search snippets) |
| REP Fitness | 5–8% by volume; US affiliates only | [Referly](https://marketplace.referly.so/affiliate-programs/rep-fitness), [Affilimate](https://affilimate.com/programs/rep-fitness-affiliate-program/) (secondary) |
| Amazon, Sports and Outdoors | about 3% | monetization §1.7 |

**The rules:**
- **The FTC** requires a clear disclosure of any material connection, placed with the endorsement itself. In a video, that means in the video, not only in the description ([FTC Endorsement Guides FAQ](https://www.ftc.gov/business-guidance/resources/ftcs-endorsement-guides-what-people-are-asking), [Disclosures 101](https://ftc.gov/business-guidance/resources/disclosures-101-social-media-influencers/); via search).
- **The GoodRx lesson** (monetization §1.4): no partner ever receives user or health data. That includes no pixels, no tracking scripts and no "connect your account". Affiliate links live only on pages that hold no user data, and never inside the app.
- **No supplements:** the app gives supplement guidance, so a paid supplement link would look like a health claim made for money (monetization §1.7).

**Assumptions:** sales come from content, not the app. Base Y2: about 50 orders a year at about $600 average (a home-gym item) × 5% = $1,500.

| | Y1 | Y2 | Y3 |
|---|---|---|---|
| Conservative | $0 | $200 | $500 |
| Base | $100 | $1,500 | $3,000 |
| Strong | $500 | $4,000 | $10,000 |

**What it needs:** an affiliate account (in the LLC's name) and a "Gear I use" page on the website with the disclosure on it. No server and no app change.

**Owner effort:** about 1 hour a week.

**Mission risk:** low outside the app with equipment only; **high** if it ever reaches the app or supplements.

### 2.5 Sponsorships

**How it works**, from best fit to worst:
- **Brand-sponsored segments** in the owner's newsletter or videos: **a fit**, with disclosure.
- **A sponsored in-app challenge or program: not a fit.** A brand inside the app is an ad, whatever it's called. It would break "no ads, ever" (BIZ-18's published text).

**Evidence on price:**
- **Strava**, at its scale, starts sponsored challenges at **$30,000–50,000** ([Strava for business](https://2.zoppoz.workers.dev/https/business.strava.com/challenges), quoted in search, 2022–2024). That shows what brands pay a large fitness audience. It isn't a price we could charge.
- **Newsletters:** under 5,000 subscribers, a placement typically earns **$50–250** ([beehiiv](https://www.beehiiv.com/blog/newsletter-sponsorship-cost), secondary). Lifestyle CPMs range from about $1 to $40 depending on the source ([Dupple](https://dupple.com/blog/advertising-in-newsletters), [PPC Land on Paved](https://ppc.land/paved-finds-hr-newsletter-ad-rates-run-15-times-higher-than-lifestyle-lists/); they conflict).
- **Short videos:** one guide claims supplement brands pay channels with 5,000 subscribers $200–500 a Short ([Fluxnote](https://fluxnote.io/guides/youtube-shorts-rpm-fitness-niche); unverified). We wouldn't take supplement money anyway (§2.4).

**Assumptions:** content-channel sponsors only, with equipment, apparel and gym brands. Base: about 10 placements at about $100 in Y2, and about 15 at about $200 in Y3.

| | Y1 | Y2 | Y3 |
|---|---|---|---|
| Conservative | $0 | $0 | $0 |
| Base | $0 | $1,000 | $3,000 |
| Strong | $0 | $5,000 | $15,000 |

**What it needs:** an audience first (§2.8), plus a media kit and FTC disclosures.

**Owner effort:** 1–2 hours a week.

**Mission risk:** low in the owner's content; it **breaks the promise** inside the app.

### 2.6 Corporate wellness and B2B licensing (employers, insurers)

**How it works.** An employer pays per employee a month (PEPM) to offer the app as a benefit.

**Evidence:**
- **Price:** digital-only wellness platforms charge about **$2–12 PEPM**, and Wellhub's corporate packages start at $0.50–1 PEPM ([G2 on Wellhub](https://www.g2.com/products/wellhub/pricing), [Vantage Fit](https://www.vantagefit.io/blog/corporate-wellness-programs-cost); secondary).
- **Sales cycles are long:** 3–6 months for mid-market B2B deals in general, and **at least 18 months to contract with a health plan** ([Rock Health](https://rockhealth.com/insights/streamlining-enterprise-sales-in-digital-health/), [Zeliq](https://www.zeliq.com/blog/sales-cycle); secondary).

**Why it doesn't fit us yet:**
- Employers want engagement reports, single sign-on, and data on participation. Each of those means employee health data leaves the phone, which is the opposite of our privacy story.
- Insurers bring HIPAA business-associate agreements, as with the PT-clinic case in monetization §1.8.
- It needs a sales team's patience that a solo owner doesn't have.

| | Y1 | Y2 | Y3 |
|---|---|---|---|
| Conservative | $0 | $0 | $0 |
| Base | $0 | $0 | $0 |
| Strong | $0 | $0 | $3,000 (one small-employer pilot, for example 100 staff × $2.50 × 12) |

**Verdict: no work before 2029.** If a local employer asks, offer founding Plus memberships in bulk, which needs no reporting and no data. **Mission risk: high** if reporting is required.

### 2.7 Higher tiers and lifetime

**A "Plus Pro" with coach features:** we recommend making it the coach plan itself (§2.1), sold as **Platestep Coach**, not as a third consumer tier.
- A third tier doubles the explaining (monetization §3.5).
- The word "Pro" is banned from the free areas by `test-free-list-guard.js` (monetization §3.4).
- Its revenue is already in §2.1.

**Lifetime at about 2.5× annual: $99.99,** for the on-device extras only. Hosted AI and sync stay outside it (business.md §3.2, item 3; BIZ-30 said to revisit after six months of Plus data).

**Evidence:**
- Lifters do buy lifetime plans: Hevy $74.99 and Strong $99.99 (monetization §1.2).
- "Subscription plus lifetime" is the second most common setup in most categories ([RevenueCat on lifetime plans](https://revenuecat.com/blog/growth/lifetime-subscriptions), via search).
- 35% of apps mix subscriptions with one-time purchases ([RevenueCat 2025 launch post](https://www.revenuecat.com/blog/company/the-state-of-subscription-apps-2025-launch), via search).
- We found no health and fitness figure for the lifetime share of revenue.

**Assumptions:**
- Offered from about Q4 2027.
- 0.5% of average MAU buy one a year, at about $90 net (web and Play blended).
- 30% of those buyers would otherwise have paid yearly, so we count 70% as new money.

| | Y1 | Y2 | Y3 |
|---|---|---|---|
| Conservative | $0 | $190 | $550 |
| Base | $0 | $1,580 | $4,410 |
| Strong | $0 | $7,090 | $18,100 |

**What it needs:** a `lifetime` plan in the BIZ-29 licence. No server.

**Owner effort:** none beyond Plus.

**Mission risk:** low, with one caveat. A lifetime buyer must be told plainly that hosted AI and sync aren't included.

### 2.8 Content and brand (YouTube, TikTok, newsletter)

**How it works.** The owner publishes training content: how to run a program, form, progression explained, a lifter's year. It earns directly through platform payouts, and it fills the funnel for every other line. **Its funnel value is worth more than its payouts.**

**Evidence:**
- **YouTube's Partner Program** needs 1,000 subscribers plus 4,000 long-form watch hours in 12 months, or 10M Shorts views in 90 days ([YouTube Help](https://support.google.com/youtube/answer/72851)). Two guides claim the hours double to 8,000 from 1 Feb 2027 ([vidIQ](https://vidiq.com/blog/post/monetize-youtube-guide/), [Tella](https://www.tella.com/blog/how-to-join-youtube-partner-program)); another says no change. **Unverified**: check YouTube Studio.
- **Payout rates:** fitness long-form earns about **$3–7 per 1,000 views** ([vidIQ](https://www.vidiq.com/blog/post/most-profitable-youtube-niches), secondary). Fitness Shorts earn about **$0.03–0.15** per 1,000 ([Fluxnote](https://fluxnote.io/guides/youtube-shorts-rpm-fitness-niche), secondary). Shorts reach people; long-form earns.
- **TikTok and a newsletter:** we found no reliable TikTok creator payout figure, so it's left out. A newsletter earns through sponsors (§2.5).

**Assumptions** (YouTube long-form views a year at about $5 per 1,000): base 100k in Y2 and 500k in Y3; strong 600k in Y2 and 3M in Y3.

| | Y1 | Y2 | Y3 |
|---|---|---|---|
| Conservative | $0 | $0 | $500 |
| Base | $0 | $500 | $2,500 |
| Strong | $500 | $3,000 | $15,000 |

**What it needs:** the owner's time, a phone and a microphone. The newsletter needs an email service, and that service holds subscribers' addresses: **that's new personal data, kept on the website and never in the app**, so it's an owner decision (§6, sketch S3). Health claims in videos follow the same rule as the app: cite, don't promise.

**Owner effort: 5–10 hours a week.** It's the line most likely to be dropped when time is short, and the one that most decides which scenario happens.

**Mission risk:** low. The risk is time: hours spent on video are hours not spent on the app or on clients.

### 2.9 Licensing or acquisition (long-term exit, briefly)

- **Acquisition:**
  - Small subscription apps with real retention sell for about **3.5–6× adjusted earnings** ([FE International](https://www.feinternational.com/blog/how-to-sell-a-mobile-app), via search).
  - Marketplace asking prices run about **1.3–2.9× revenue** ([Acquire.com listings](https://app.acquire.com/public/jsdboyih9x-subscription-mobile-apps-with-1m-revenue-542k-profit), [Flippa](https://flippa.com/sell/app); asking prices, not sale prices).
  - So $50k a year of profit might sell for roughly $175–300k, once.
  - **A buyer could break the free-floor and no-ads promises.** If an exit ever happens, the promise should be written into the sale terms.
- **Licensing the program engine** (to a gym chain or another app): no evidence of demand found. Not modelled.
- **Verdict:** not an income plan. Keep the books clean (the LLC, separate accounts, subscription data from the store consoles) so the option stays open. No work now.

### 2.10 Ads, rechecked honestly (Android only, non-personalised)

**Assumptions:**
- An ads-only ARPDAU of **$0.01–0.02**, lower than monetization §1.4's $0.01–0.03 because non-personalised ads earn less (by an amount we couldn't verify).
- Half of MAU on the Play build, DAU/MAU of 35%, and Play from about Q2 2027.

| Ads, if we ran them (for comparison only) | Y1 | Y2 | Y3 |
|---|---|---|---|
| Conservative | ~$70 | ~$600 | ~$1,700 |
| Base | ~$480 | ~$4,800 | ~$13,400 |
| Strong | ~$2,400 | ~$21,600 | ~$55,100 |

**Do the numbers change the verdict? No.**
- In the conservative and base cases, ads add $1,700–13,400 in Y3. Neither crosses the target sooner because of them: the base case crosses $100k in about the same quarter either way.
- In the strong case they'd add a lot, but that case already clears $100k without them.
- So ads matter most exactly where they're least needed, and they'd cost the four things in monetization §1.4: the iPhone web path can't carry them, the health-data hazard (GoodRx), Apple 5.1.3, and the published "no ads".

**Verdict unchanged: no ads, on any layer.**

---

## 3. The combined plan

### 3.1 The stack

| Layer | What | Starts | Settled or new |
|---|---|---|---|
| 1 | **The free app**: the frozen floor, no ads | Now | Settled (BIZ-18, BIZ-27) |
| 2 | **Platestep Plus**: founding $19.99, list $5.99 / $39.99; lifetime $99.99 for on-device extras from about Q4 2027 | Supporter pass in December 2026; Plus v1 in March 2027 | Plus settled; **lifetime is new** (S4) |
| 3 | **The owner's coaching**, sold on the website | **January 2027** | **New** (S1) |
| 4 | **Platestep Coach**: Lite (serverless) in 2027, then the server plan in 2028 | Lite pilot in Q2 2027 | Coach plan settled (BIZ-23); **Lite is new** (S2) |
| 5 | **Coach programs** (BIZ-24) | Late 2028 | Settled |
| 6 | **Content, email list, equipment affiliates, sponsor segments**: all outside the app | Now | **New** (S3, S5) |
| — | Not in the stack | — | Ads, in-app sponsors, supplement links, corporate wellness before 2029, the owner selling his own programs |

### 3.2 Scenario table (revenue, USD, net of store and card fees)

| Method | Cons Y1 | Cons Y2 | Cons Y3 | Base Y1 | Base Y2 | Base Y3 | Strong Y1 | Strong Y2 | Strong Y3 |
|---|---|---|---|---|---|---|---|---|---|
| Plus, with the supporter pass (monetization §5, extended) | 180 | 400 | 1,050 | 1,880 | 4,900 | 14,700 | 13,950 | 31,500 | 86,250 |
| Owner's coaching (§2.3) | 2,600 | 8,700 | 10,500 | 6,550 | 17,460 | 24,440 | 10,480 | 30,560 | 41,900 |
| Coach plan, Lite then full (§2.1) | 180 | 1,440 | 5,280 | 720 | 6,720 | 25,080 | 1,350 | 16,800 | 55,440 |
| Gyms (§2.1) | 0 | 0 | 0 | 0 | 0 | 1,800 | 0 | 1,800 | 5,400 |
| Marketplace (§2.2) | 0 | 0 | 100 | 0 | 300 | 3,600 | 0 | 1,500 | 15,000 |
| Lifetime (§2.7) | 0 | 190 | 550 | 0 | 1,580 | 4,410 | 0 | 7,090 | 18,100 |
| Affiliates (§2.4) | 0 | 200 | 500 | 100 | 1,500 | 3,000 | 500 | 4,000 | 10,000 |
| Sponsorships (§2.5) | 0 | 0 | 0 | 0 | 1,000 | 3,000 | 0 | 5,000 | 15,000 |
| Content payouts (§2.8) | 0 | 0 | 500 | 0 | 500 | 2,500 | 500 | 3,000 | 15,000 |
| Corporate (§2.6) | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 3,000 |
| **Total revenue** | **2,960** | **10,930** | **18,480** | **9,250** | **33,960** | **82,530** | **26,780** | **101,250** | **265,090** |
| Running costs (assumption, below) | −400 | −1,500 | −2,500 | −1,500 | −6,000 | −12,000 | −5,000 | −18,000 | −40,000 |
| **Net, before tax** | **≈2,600** | **≈9,400** | **≈16,000** | **≈7,800** | **≈28,000** | **≈70,500** | **≈21,800** | **≈83,300** | **≈225,100** |
| *Ads, not in the stack (§2.10)* | *70* | *600* | *1,700* | *480* | *4,800* | *13,400* | *2,400* | *21,600* | *55,100* |

**Assumptions behind each Plus row:**
- **Y1** is from monetization §5.
- **Y2:** average MAU × the paying share × $28.
- **Y3:** average MAU × the paying share × $30.
- **The paying share** is 2% (conservative), 3.5% (base) and 5% (strong).

**Running costs** (assumptions):
- LLC and Play fees, coaching insurance, Stripe Tax or a merchant of record, and accounting.
- From Q3 2027: the Plus v2 server and hosted AI, at $0.30–1.20 per member a month (monetization §1.1).
- From 2028: the coach-plan server.
- **The strong Y3 figure is mostly hosted AI** (about 2,900 members × about $0.75 × 12 ≈ $26k).
- **Not priced:** counsel, the clinician review (BIZ-15), and Apple's $99 a year if an iOS build exists.

**Adopted 2026-11-30 (owner: "C"; `trial-paywall-2026-12.md` §2).** Under hybrid C, the Plus row and the rows scaled by active users change (MAU at 80% of plan A). The other rows are as above.

| C (adopted) | Cons Y1 | Cons Y2 | Cons Y3 | Base Y1 | Base Y2 | Base Y3 | Strong Y1 | Strong Y2 | Strong Y3 |
|---|---|---|---|---|---|---|---|---|---|
| Platestep Plus with the library, plus the supporter pass | 270 | 1,230 | 3,480 | 2,600 | 15,060 | 44,550 | 15,550 | 85,020 | 230,820 |
| **Total revenue** | **3,010** | **11,430** | **19,720** | **9,820** | **42,400** | **105,400** | **28,110** | **149,330** | **390,870** |

**Crossings under C:**
- **Conservative:** never.
- **Base:** $50k around Q3–Q4 2028, and $100k around Q2 2029.
- **Strong:** $50k around Q4 2027, and $100k around Q2 2028.
- **Running costs** rise with hosted AI for the larger membership (`trial-paywall-2026-12.md` §2.2). The tables below are kept as the record for plan A.

### 3.3 When each scenario crosses $50k and $100k

Revenue **run rate**, annualised from that quarter's revenue (assumption-driven; Q4 means the quarter ending in December).

| Quarter end | Conservative | Base | Strong | Base: what's happening |
|---|---|---|---|---|
| Q4 2026 | ~$0 | ~$0.5k | ~$1k | Web launch; supporter pass (BIZ-28); coaching page live |
| Q1 2027 | ~$2k | ~$6k | ~$9k | First 3 coaching clients; Plus v1 (BIZ-29) in March |
| Q2 2027 | ~$4k | ~$10k | ~$17k | Play build (Capacitor track; unverified date); Coach Lite pilot with 5 design partners |
| Q3 2027 | ~$5k | ~$15k | ~$27k | Plus v2: hosted AI and sync (BIZ-13, BIZ-14), list price for new members; 7 clients |
| Q4 2027 | ~$6k | ~$19k | ~$40k | Year in Lifting (December); lifetime offered; 15 Lite coaches |
| Q1 2028 | ~$8k | ~$26k | **~$61k** | Coach plan server beta; coaching at $175 |
| Q2 2028 | ~$10k | ~$35k | ~$82k | Coach plan paid; 26 coaches |
| Q3 2028 | ~$12k | ~$41k | **~$108k** | Coach programs (BIZ-24) contracts; first creators |
| Q4 2028 | ~$14k | ~$48k | ~$130k | 40 coaches; 12 clients; 8,000 MAU |
| Q1 2029 | ~$15k | **~$58k** | ~$165k | — |
| Q4 2029 | ~$22k | **~$105k** | ~$320k | 150 coaches; 20,000 MAU |

**In plain words:**
- **Conservative: never.** It doesn't cross $50k through 2029. At about 2,500 MAU the stack earns about $18k, and most of that is the owner's coaching. Reaching the target in this world needs a distribution change (§3.4), not another revenue line.
- **Base:**
  - Run rate crosses **$50k around Q1 2029**, and the first 12 months above $50k is Y3 (Dec 2028 to Nov 2029: about $83k of revenue, about $70k net).
  - Run rate crosses **$100k around Q4 2029.** The first full year above $100k is **2030 at the earliest**, outside this window.
- **Strong:**
  - Run rate crosses **$50k around Q1 2028** and **$100k around Q3 2028.**
  - Y2 totals about $101k of revenue (about $83k net), and Y3 about $265k (about $225k net).
  - In this case the owner's time, not money, is the limit. Hiring support, or dropping coaching clients, becomes the decision.

### 3.4 What would have to be true

**For about $50k a year (the base mix, around early 2029):**
- About **8,000–10,000 MAU**, with 3.5% paying: about 300 Plus members, about $9k.
- **12 coaching clients** at $175: about $24k.
- **40–60 paying coaches** at about $20–22: about $10–15k.
- About $5k from lifetime, affiliates, sponsors and content.
- **Without the owner's coaching,** the same $50k needs about 48,000 MAU on Plus alone.

**For about $100k a year (the base mix, around late 2029):**
- About **20,000 MAU** at 3.5%: about 700 members, about $21k.
- 12–15 coaching clients: about $25–30k.
- **About 150 coaches**: about $40k.
- About $15k from lifetime, programs, affiliates, sponsors and content.

**Rules of thumb:**
- One coaching client ≈ 65 Plus members.
- One paying coach ≈ 9 Plus members.
- 1,000 MAU ≈ $1,000 a year from Plus at the base share.

**The inputs that matter most, in order:**
1. **MAU growth.** It feeds Plus, coach discovery and the coaching pipeline.
2. **Whether coaches adopt Coach Lite.** That's tested in 2027 with design partners, before any server is built.
3. **The owner's weekly hours** for coaching and content.
4. **The Plus paying share,** which depends on whether coaching notes and hosted AI are genuinely worth paying for.

**Sanity check:** in the base case, the app-only lines (Plus, coach plan, lifetime, marketplace) reach about $50k in Y3, or about $4k a month. RevenueCat finds only 4.6% of new apps reach $10k a month within two years (§0). Base is better than most apps manage, so it's not a cautious case. Strong is a top-5% outcome.

---

## 4. The three highest-leverage moves to start now, before the public launch

1. **Open the owner's coaching offer (target: live in January 2027).**
   - A "Coaching" page on the website: what's included, $150 a month, who it's not for (no clinical populations), and the owner's credentials.
   - A Stripe Payment Link in the LLC's name (BIZ-32 is already planned for December) and an intake form.
   - Insurance before the first client.
   - **Why first:** it's the only line that reaches real money in 2027 at any user count, and it needs no build, no server and no store. It also makes the owner the app's most demanding user, which tells him what Coach Lite has to do.
   - **Owner decisions:** credential, scope, price, and whether Settings → About on the web build may carry one line about it (S1).
2. **Recruit 5–10 coaches as design partners for Coach Lite, and pre-sell it.**
   - Talk to coaches who already use TrueCoach, Everfit, Trainerize or Hevy Coach: what they'd drop, and what they'd pay.
   - Offer a founding coach price (assumption: $99 for the first year) in exchange for weekly feedback.
   - **Why:** it moves B2B revenue from 2028 into 2027 and tests demand before anyone builds the server BIZ-23 needs. If ten coaches won't pay $99, that's the cheapest possible lesson.
   - **Owner decision:** S2 (the client check-in file is a new way data leaves the phone, by the client's own share).
3. **Start the audience engine now.**
   - An email list on the `platestep.app` landing page (MKT-14), plus one long-form video a week on the programs the app ships and the way it progresses.
   - Join the equipment affiliates on the website, with disclosures.
   - **Why:** MAU is the input that moves every row in §3.2. Content is the only way to grow it that's free, compounds, and also earns on its own (payouts, sponsors, affiliates). A list built before launch also turns launch day into a send, not a hope.
   - **Owner decisions:** S3 (the email list is new personal data, held by a third-party service) and S5 (the gear page).

---

## 5. Decisions and conflicts for the owner

### 5.1 New questions (each has a sketch in §6)

| # | Question | Recommendation |
|---|---|---|
| 1 | Sell your own online coaching on the website from January 2027 at about $150 a month, with no clinical clients and no individual meal plans until counsel says otherwise? | **Yes.** It's the fastest real income |
| 2 | Pilot a serverless Coach Lite in Q2 2027 (program links out; a client-chosen check-in file back, through the share sheet; licence-gated coach view), then the server plan in 2028? | **Yes, after design-partner interviews** |
| 3 | An email list on the website (not in the app), through a third-party email service named on the privacy page? | **Yes** |
| 4 | Add a $99.99 lifetime option for Plus's on-device extras from about Q4 2027, with hosted AI and sync excluded? | **Yes**, once Plus has run about six months (BIZ-30 already said to revisit) |
| 5 | A disclosed "Gear I use" page on the website with equipment affiliates only: no supplements, never in the app? | **Yes, website only** |
| 6 | Corporate wellness before 2029? | **No** |
| 7 | Ads, rechecked? | **No** (§2.10) |

### 5.2 What stays as decided
No ads; the frozen free floor; safety never paid; no supplement links; BYO-key AI free; the founding price; BIZ-21's triggers for hosted AI and sync; and BIZ-23 and BIZ-24's guardrails.

### 5.3 Conflicts with settled decisions (raised, not decided)
- **The owner's own premium programs.** `business.md` §3.3 rejects "selling programs we wrote ourselves", and BIZ-24 guardrail 1 repeats it. The task brief lists "the owner's own premium programs" as a possible line. **Question:** keep the rule (built-in programs only ever go Plus-early-then-free), or allow sold programs under the owner's coaching brand? **Recommendation: keep the rule.** It's worth little next to coaching (§2.2), and it protects the most important free promise.
- **"Plus Pro".** "Pro" is a banned word in the free areas (monetization §3.4, `test-free-list-guard.js`). **Recommendation:** call the coach tier **Platestep Coach**, not Plus Pro.
- **A coaching link inside the app.** BIZ-23 guardrail 4 bars any coach upsell in the free areas. **Recommendation:** at most one line in Settings → About on the web build, beside the BIZ-28 supporter line (S1). Nowhere in Today, the set sheet, the program picker, History or export.

---

## 6. Backlog sketches (not filed)

These are **sketches only**. `planning/backlog.md` isn't edited. IDs are provisional (S1–S5), and the business-manager files them as `BIZ-nn` once the owner answers. Every one is `needs-owner` under the backlog's rules: money, accounts, new data flows or legal points.

**S1: one coaching line in Settings → About (web build only).**
- **Why:** the coaching offer (§2.3) needs a path from the app's users, without an upsell in the free areas (BIZ-23 guardrail 4).
- **Acceptance, sketched:** a jsdom test proves:
  - the line renders only inside Settings → About, and only when the web-build flag is set, like BIZ-28's;
  - Today, the set sheet, the program picker, History and export contain no element with "coach", "coaching" or the coaching URL (DOM query count 0);
  - the link is a plain `<a>` with no tracking parameters.
- **Files:** `index.html`, `sw.js`, `test-coaching-line.js`.
- **Status:** needs-owner (money, legal: the offer's scope and terms). **Question:** "One line in About on the web build, linking to your coaching page?" **Recommendation:** yes, after the coaching page and insurance exist.

**S2: Coach Lite, serverless.**
- **Why:** it starts B2B revenue in 2027 and tests demand before BIZ-23's server (§2.1).
- **Change, sketched:**
  - the client builds a check-in file from their own data, choosing what it holds (training logs by default; each health category off until turned on), and shares it through the share sheet;
  - on a licence with plan `coach`, the coach's app imports it into a separate read-only client view that never mixes with the coach's own `ex:` keys.
- **Acceptance, sketched:** a jsdom test proves:
  - the default check-in payload holds no body-weight, food, sleep, BP, glucose, cycle or care fields (a key-set assertion);
  - importing a check-in writes no key in the coach's own `ex:` namespace (a storage snapshot before and after);
  - without a coach licence, no client-view element renders (count 0);
  - no network call is made at any step (stubbed `fetch`, count 0).
  - Sabotage: put body weight in the default payload, and the first check fails.
- **Files:** `index.html`, `sw.js`, `test-coach-lite.js`.
- **Status:** needs-owner: it changes how data leaves the device (a client-initiated share), it needs counsel's view under the FTC HBNR and MHMDA, and it involves money. **Recommendation:** yes, after 5–10 design-partner interviews.

**S3: email list on the website.**
- **Why:** the audience engine (§4, move 3).
- **Change, sketched:** a sign-up form on the landing page only (MKT-14), through a named email service. The app never collects or sends an address.
- **Acceptance, sketched:** a jsdom test over `index.html` proves no `<form>` posts to the email service and no email-service domain appears in any `fetch` or `src` (counting real calls, not text). The privacy page names the service.
- **Status:** needs-owner: new personal data, a third-party processor, possibly a paid plan. **Recommendation:** yes.

**S4: a lifetime Plus option.**
- **Why:** §2.7.
- **Change, sketched:** plan `lifetime` in BIZ-29's licence. It grants every on-device Plus extra, and no hosted AI or sync.
- **Acceptance, sketched:** a jsdom test proves:
  - a `lifetime` licence unlocks exactly the on-device extras list;
  - a hosted-AI entry point under `lifetime` still shows the "not included" state;
  - the purchase screen states "doesn't include AI coaching without your own key or cloud sync" in the same size as the price.
- **Status:** needs-owner: price, and BIZ-30's revisit. **Recommendation:** yes, from about Q4 2027.

**S5: a "Gear I use" page on the website.**
- **Why:** §2.4.
- **Change, sketched:** a static page beside the landing page, with an FTC-style disclosure above the first link, equipment only.
- **Acceptance, sketched:** a test proves `index.html`, `content-*.js` and `sw.js` contain no affiliate domain or affiliate tag (a real-reference count), and that the page's disclosure element precedes its first outbound link.
- **Status:** needs-owner: accounts, money, and FTC disclosure. **Recommendation:** yes, website only, once there's content that sends traffic.

---

## 7. Couldn't verify

- **Coaching-software prices:** Capterra, G2 and competitor blogs, mostly via search snippets. They conflict, especially TrueCoach and Trainerize's entry tiers. No vendor pricing page was opened.
- **Boostcamp:** the free-versus-Pro split and Pro prices come from its own page (opened). Its creator revenue share isn't public, and its page doesn't say how coaches are paid.
- **Coaching prices and retention:** vendor and blog ranges. The only dataset is one Nordic platform's, which isn't the US. We found no neutral survey of online-coach monthly rates or client tenure.
- **Affiliate rates:** directories and one support-page snippet. Confirm inside each programme.
- **Sponsorship rates:** Strava's $30–50k is from its business page as quoted in search (dated 2022–2024). Newsletter CPMs conflict widely by source. The supplement-sponsor claim is unverified.
- **YouTube:** the Partner Program thresholds are from YouTube Help via search. The February 2027 change is disputed between sources. Payout rates per 1,000 views are SEO-blog estimates.
- **Corporate wellness:** PEPM prices are from vendor blogs and listings. The sales-cycle figures are general B2B and digital-health sources, not wellness-specific.
- **Exit multiples:** a broker's own deal data, and marketplace asking prices.
- **Florida's nutrition-counselling rules:** flagged for counsel, not researched.
- **Certification costs:** not found.
- **Every projection in §2 and §3:** an assumption, as stated. The quarterly run rates in §3.3 are interpolated from those assumptions, not computed from data.
- **Competitor earnings (§1.5):**
  - No company here publishes accounts.
  - **Self-reported figures** are press quotes, podcasts, store text and company profiles: Hevy 2021 and 2023, MacroFactor's subscriber count, Ladder's members, Caliber's launch ARR, JEFIT's and Cronometer's user claims.
  - **Every other revenue and headcount figure is a third-party estimate,** and the estimates conflict by up to about 300× for the same app (MacroFactor: under $10k against $2.6M a month).
  - **Sensor Tower and Appfigures** pages need paid accounts. Their only figures here are MacroFactor's, quoted second-hand, and Strava's.
  - **Not found:** revenue for Strong beyond a tracker's floor; StrongLifts' team and founding year; Liftosaur's user count; Ladder's and Future's actual ARR (only goals); Everfit's revenue.
  - **Founder Indie Hackers posts:** none found with revenue figures for these apps.
  - **Liftosaur's $36k** comes from Starter Story, which doesn't say whether the founder reported it.
