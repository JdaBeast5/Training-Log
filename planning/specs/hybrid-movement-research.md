# Hybrid calisthenics: research notes (2026-12-13)

Owner: exercise-auditor (planning only). Read against `origin/Branch-1` at fd6d29e (v3.799). Nothing in the app was changed. Source keys that already exist in `planning/program-audit.md` ([ACSM26], [PEL], [ROB24], [REF23], [SING24], [FREQ19], [BELL23], [LEN], [PET11], [NHE19], [PRAC]) are reused as written there. New keys are listed in §4.

**Sourcing rule used here.** Meta-analyses and position stands first, then single trials, labelled as such. Where the only basis is coaching practice it says [PRAC]. Abstract-only reads are marked "(abstract)". WebFetch was used only for the two coach pages in §1; every study detail below comes from search-result abstracts and summaries and should be checked against the full text before it is quoted in the app.

---

## 1. What "hybrid calisthenics" means in practice

**One-line definition.** Bodyweight skill and strength work (push-ups, pull-ups, dips, handstands, L-sits, pistols) combined with a small set of free implements (one or two kettlebells, a plate, a band), plus jumps, crawls, carries and loaded end-range mobility. The aim is strength you can use, athletic movement and joint health, with the physique as a by-product rather than the target.

**What it is not.** It is not "hybrid athlete" training in the Hyrox or run-plus-lift sense, and it is not machine bodybuilding. Its signature choices are:
- free weights instead of fixed-path machines;
- full range and end-range strength (deep split squats, Cossack squats, pullovers, Jefferson curls);
- single-leg and stability work (get-ups, bottoms-up holds, carries);
- ballistic hip power (kettlebell swings and cleans) and simple plyometrics (broad jumps, bounds, burpees);
- calisthenics skills progressed in rungs;
- short conditioning finishers in rounds.

### 1.1 The coach the owner named (inspiration only, never quoted in the app)
- **Lucas DaSilva (coach.bluee, "Brazilian Blue").** A brand-partner page describes him as a three-time Battle of the Bodybuilders champion who brings together calisthenics and bodybuilding ([Cellucor](https://cellucor.com/blogs/lifestyle/c4-energy-brazilian-blue)). An influencer-index profile calls him a "functional fitness and bodybuilding coach" ([Favikon](https://app.favikon.com/public/profile/lucas-dasilva-652ea7745fdb9ff627a81e7f/)).
  - His closed program page on Solin is marked "Old program: DO NOT USE". It describes a hybrid challenge: 5 sessions a week in two phases (a foundation and powerbuilding phase, then "next-level hybrid athlete" training), using dumbbells, a band and a pull-up bar. It aims at fat loss and muscle gain together, mixing slow, controlled reps with "plenty of moving around" ([Solin](https://www.solin.stream/coachblue/program/1143)).
  - **Couldn't verify:** his Instagram and TikTok content needs a login and wasn't readable from here. I read no workout of his, so nothing below is derived from his sequences, names or wording.
- **Related public schools the genre borrows from.** These are context only: no names, sequences or wording are used in the plan.
  - **Hardstyle kettlebell training** (the swing, the get-up, "power from the hips").
  - **"Knees over toes" practice** (deep split squats, tibialis work, knee-forward squatting).
  - **"Functional bodybuilding"** (tempo and control with free weights).
  - **Movement-practice crawling and locomotion.**
  - **Gymnastics-strength rungs** (tuck, advanced tuck, straddle).
  - **Brands to avoid.** "Hybrid Calisthenics" is also a trading name and website ([hybridcalisthenics.com](https://www.hybridcalisthenics.com/faq)), and Boostcamp lists "Kettlebuilding" programs ([Boostcamp](https://www.boostcamp.app/users/duZ0Zu-kettlebuilding-calisthenics-hybrid-1)). The in-app name should avoid both (see the questions in `fit-check.md`).
- **The genre as described by practitioners** (blogs, coaching opinion, not evidence):
  - kettlebells add load and conditioning that calisthenics lacks;
  - calisthenics adds control and mobility;
  - bodyweight lower-body work is strong for control and single-leg strength, but external load builds raw leg strength faster ([BOXROX](https://www.boxrox.com/blending-calisthenics-and-kettlebell-training/), [Gravity Fitness](https://gravity.fitness/blogs/training/the-rise-of-hybrid-training-mixing-calisthenics-and-weights-for-maximum-results), [Skool post](https://www.skool.com/awesome-ninja-fitness/hybrid-calisthenics-and-lower-body-training)).

  That last point is the design driver for the legs in this plan: loaded unilateral work, not just pistols.

---

## 2. Evidence for each part

Each bullet gives the claim, the source and what the plan does with it.

### 2.1 Dose: volume, frequency, effort, rest (the frame every program here is held to)
- **Weekly sets.** Hypertrophy keeps rising with weekly sets, with diminishing returns. Strength has stronger diminishing returns and responds to frequency ([PEL]; Pelland et al., Sports Med 2026;56(2):481-505, per the published record; preprint 2024).
  - **Plan:** about 10-13 fractional sets a week for each major group at 4-5 days, and 9-10 at 3 days. That is the program-audit target for a non-specialist program.
- **Frequency.** Training a muscle twice a week beats once when it adds volume [FREQ19]. **Plan:** every pattern (squat, hinge, push, pull) is trained at least twice a week at 3 days and up.
- **Proximity to failure.** Hypertrophy improves closer to failure, while strength is flat across RIR [ROB24]; failure isn't required [REF23].
  - **Plan:** the app's existing labels apply as they are. Loaded strength work is "1-3 RIR". Ballistics, jumps and throws are "3+ RIR, fast" (`RIR_TARGETS.speed`). Loaded mobility gets no RIR label at all (see BL-130).
- **Rest.** There is a small benefit to resting more than 60 s, and none beyond about 90 s for hypertrophy [SING24]. Power work needs near-full recovery [PRAC; NSCA].
  - **Plan:** the app's derived rests apply: 150 s for compounds in the hypertrophy range, 90 s for jumps, 45 s for mobility, and a 60 s round rest in finishers. One deliberate exception: swings run at 150 s, which suits power output, and the cue says to start the next set once breathing settles.
- **Rep ranges.** Hypertrophy is similar across roughly 6-30 reps taken near failure, while strength favours heavier loads [SCH17][ACSM26].
  - **Plan:** loaded lifts use 6-12. That is wide on purpose, because kettlebells come in about 4 kg (roughly 15-25%) jumps, so a lifter needs room to climb from 6 to 12 reps before moving up a bell.

### 2.2 Full range of motion and lengthened positions
- **Full ROM beats partial.** A 2021 meta-analysis found full range beat partial range for strength (ES 0.56) and lower-limb hypertrophy (ES 0.88) [PAL21].
- **Lengthened partials.** A 2023 meta-analysis found a trivial overall edge for full ROM (SMD 0.12, CI −0.02 to 0.26), plus a hint, whose interval crosses zero, that partials at long muscle lengths may match or beat full range [WOLF23].
- **Where in the range matters.** A 2023 systematic review found that full ROM, or partials in the initial (lengthened) part of the range, grew several muscles more than partials in the final (shortened) part [KAS23].
- **Squat depth.** Full squats grew the gluteus maximus (+6.7% vs +2.2%) and the adductors (+6.2% vs +2.7%) more than half squats over 10 weeks, while the quadriceps grew similarly [KUBO19].
- **Stretch-mediated growth.** Seated (hip-flexed) leg curls beat lying curls, and overhead triceps extensions beat neutral-arm ones [LEN]. Long-duration static stretching on its own produced a small hypertrophy effect (d = 0.20, larger with longer and more frequent stretching), so it's a weak substitute for lifting, not nothing [WAR24].
- **What the plan does:**
  - every loaded lift is cued to full depth (Goblet Squat between the heels, ATG Split Squat with the back knee nearly down);
  - the lengthened position is emphasised where it's cheap to do so: the Deficit Push-up (chest below the hands), the Kettlebell Pullover (lats and chest at long length), the Kettlebell Row with the shoulder blade stretched forward at the bottom, and Kettlebell Curls to straight arms.

  No lengthened-partial prescriptions: the evidence is suggestive, not established, and the app has no partial-rep logging.

### 2.3 Loaded mobility: Jefferson curls, Cossack squats, deep split squats
- **Resistance training improves range of motion as well as stretching does.** RT improved ROM with a pooled ES of 0.73, no different from stretch training (ES 0.08, p = 0.79). The effect was not seen with bodyweight-only training, and adding stretching to RT added nothing significant [ALI23]. An earlier review reached the same verdict [AFO21].
  - This is the strongest evidence for the whole "strength through range" idea. It argues for **loaded** end-range work, and it argues against adding long static stretching blocks to a strength session.
- **Knee travel past the toes.** Restricting forward knee travel in a squat cut knee torque by about 22% but raised hip torque roughly tenfold [FRY03]. A later reanalysis disputes the size of the hip figure. The practical reading is that knees over toes is normal, not a fault, and that's the basis for the ATG Split Squat cue. It is not evidence that knee-forward training heals knees, and the plan makes no such claim.
- **Spinal flexion under load (Jefferson curl).**
  - No trial tests the Jefferson curl itself.
  - A systematic review found low-quality evidence that lumbar flexion during lifting is **not** a risk factor for low back pain [SAR20]. That doesn't make loaded flexion safe for everyone.
  - The app's own osteoporosis plan forbids spinal flexion, following a 2022 UK consensus (`USER_TEXT.osteoporosis.basis`).
  - **Plan:** bodyweight only for the first block, a light plate only after 4 pain-free weeks, slow tempo, a hard prerequisite cue (skip with osteoporosis, a disc injury, or pain that flexion makes worse), `technique: true` so the app never pushes load, and a region flag for the lower back. **Needs the owner's yes to include it at all** (question 3).
- **Cossack squats and loaded end-range lunges** [PRAC]. Their support is indirect (the ROM evidence above, plus [KUBO19] on adductors). They are dosed as mobility: 2×5 a side with a 2 s pause, depth before load, and no automatic load increases.

### 2.4 Unilateral and stability work
- **Specificity.** In a meta-analysis of 14 studies (392 people), bilateral training improved bilateral strength more (ES −0.43), and unilateral training improved unilateral jumping more (ES 0.89). Unilateral strength, bilateral jumps, change of direction and speed did not differ [UNI22]. Unilateral work was no better for horizontal movement [MOR20]. A 2025 meta-analysis found similar hypertrophy for unilateral and bilateral training (secondary summary, unverified).
  - **Plan:** unilateral work carries the legs (ATG split squat, single-leg RDL, box pistols, bounds). That's justified by sport-relevant single-leg strength and by needing less load, which matters with one kettlebell. A bilateral squat (Goblet, or Double Kettlebell Front Squat) stays in the plan twice a week, so bilateral strength isn't neglected.
- **Instability.** The CSEP position stand says ground-based free-weight lifts should be the foundation, and instability devices have a role mainly in rehabilitation and general health, with limited support for sport performance [CSEP10].
  - **Plan:** no wobble boards and no squatting on unstable surfaces. "Stability" comes from free weights, single-leg stances, get-ups, carries and the bottoms-up hold, which is exactly what the position stand endorses.

### 2.5 Kettlebell ballistics
- **Swings build strength and jumping.**
  - Six weeks of twice-weekly swing training raised half-squat 1RM by 9.8% and vertical jump by 19.8%, matching jump-squat training [LAK12].
  - Traditional weightlifting gave larger strength gains than swings, though both worked [OTTO12].
  - In another trial, 8 weeks of swings did not improve sprinting (abstract, via secondary summary).
- **Swings and snatches build the aerobic engine.**
  - 20 minutes of 15 s on / 15 s off snatching, 3 times a week for 4 weeks, raised VO2max by about 6% in college soccer players. The groups were not randomised [FAL15].
  - Kettlebell training did **not** improve aerobic fitness in workers [JAY11].
- **Health.** An 8-week ballistic kettlebell RCT in workers with pain cut neck/shoulder pain by 2.1/10 and low back pain by 1.4/10, and raised back-extensor strength [JAY11].
- **Spine.** Swing and snatch spine loads were low overall, but the shear-to-compression ratio was high, which "may be contraindicated for some individuals". Bottoms-up carries produced much higher muscle activation (and joint loads) than racked carries [MCG12]. The n is small, and the conclusions are disputed by a practitioner rebuttal.
- **Evidence quality.** A scoping review rates the strength of recommendation for kettlebell training as weak, with low to very low confidence in effects, mostly because of non-standard protocols [MEI19].
- **Plan:**
  - swings are the hinge power exercise twice a week (5×10 heavy on Lower B; 3×15 in one finisher);
  - cleans on Upper B (4×6 a side);
  - kettlebell lifts are cued "hinge, don't squat; stop when the snap slows";
  - the swing is region-flagged for the lower back, hip and hands;
  - no snatches in v1: they are the most technical and wrist-hard of the ballistics (a follow-up, after the clean is established).

  The honest summary in the app: kettlebells are a good, convenient tool with weak-to-moderate trial evidence, not a superior one.

### 2.6 Plyometrics
- **Dose.** In a meta-analysis on vertical jump, more than 10 weeks, more than 20 sessions and more than 50 jumps per session maximised gains [VIL09]. For reactive strength, more than 7 weeks, more than 14 sessions and 3 sessions a week worked best, and programs of 1,080 total jumps or fewer gained as much as bigger ones [RC23] (already the basis of `PROGRAM_SOURCES.athletic`).
- **Muscle.** Plyometric and resistance training produced similar lower-body hypertrophy in short trials of untrained or recreational people [GRG21].
- **Plan:**
  - 20-40 foot contacts a session, on 2-3 days a week: roughly 60-100 a week, or 300-500 a block. That sits under the jump-specialist dose on purpose, because this is a concurrent plan with swings and finishers on top.
  - Horizontal and lateral jumps only (broad jump, lateral bound, burpee broad jump), landed and stuck. No depth jumps and no box drops.
  - Jump rows obey the app's existing rule (a top rep of 8 or less; `test-plyo-prescriptions.js`).
  - Lifters chasing maximal jump height belong on Athletic / Plyo, and the overview says so.

### 2.7 Carries
- **What carries train.** Walking strongman events (the farmer's walk and suitcase carry) produced high trunk-muscle activation; the yoke produced the highest spine load [MCG09]. Bottoms-up carries raise shoulder and grip activation [MCG12]. Strongman-style training produced outcomes broadly similar to traditional training (single trial, [WIN15], verify).
- **Plan:**
  - one carry in most finishers (suitcase, farmer's, bottoms-up), by time (30-40 s), using the existing `Farmer's Carry` and `Suitcase Carry` entries and one new `Bottoms-Up Kettlebell Carry`;
  - carries keep their existing hand, grip, shoulder and lower-back flags (BL-70).

### 2.8 Concurrent training and interference
- **What interferes.** Concurrent aerobic and strength training did not blunt whole-muscle hypertrophy or maximal strength. It did blunt **explosive** strength, and more so when both were done in the same session (p = 0.043) than when the sessions were at least 3 h apart [SCH22]. A fibre-level subgroup analysis found some attenuation of fibre hypertrophy [LUN22].
- **Order.** Strength before endurance in the same session favoured lower-body strength gains [MUR18].
- **Plan:**
  - power comes first in every session (jumps, swings, cleans), then strength, then mobility, then the finisher;
  - finishers are short (6-10 min) and mostly strength-endurance (carries, crawls, holds), not long running;
  - the rest-day note puts zone 2 cardio on non-lifting days, or at least 3 h away from lifting, which is the separation that removed the explosive-strength penalty.

### 2.9 Calisthenics skill progressions
- **Strength from bodyweight.** Progressive push-up variations raised bench 1RM about as much as bench training [KOT18]. Push-ups matched a low-load bench press for hypertrophy [KIK17]. Push-up loads by variation are measured (knee 49% of body mass, floor 64%, feet up 70%) [EBB11]. Push-ups and bench press matched at equal EMG produced similar strength gains (single trial, [CAL15], verify).
- **Skill rungs.**
  - Tuck, advanced tuck, straddle and full levers, the tuck L-sit to the L-sit, and the box pistol to the pistol are coaching practice [PRAC]. They are already encoded in the app as `PROGRESSION_LADDERS` (BL-44, BL-118).
  - Skill and maximal-intent work early in the session, while fresh, is practice consensus [PRAC]. It already appears in `DEFAULT_INSIGHTS_BY_PROGRAM.calisthenics`.
- **No calisthenics-specific meta-analysis exists** (search, 2026-12). The closest is a 2021 meta-analysis of circuit-based resistance training: small gains in muscle mass, reduced fat mass, and strength gains in both halves of the body (Biology 2021, 45 studies; abstract).
- **Plan:**
  - the hold skills (wall handstand, tuck L-sit) open the upper days;
  - box pistols and Nordics climb their existing ladders;
  - the Deficit Push-up is the loaded-range push, adding a backpack at the top of the range.

### 2.10 Deloads
- **What the evidence says.** Delphi consensus: deloads are common, typically last about a week, and reduce volume more than intensity [BELL23]. A one-week deload in a 9-week trial did not improve, and slightly blunted, strength gains in the lower body, with no hypertrophy difference [COL24].
- **Plan:** the app's existing week-5 deload applies as it is. Sets are cut to 55% (`applyDeloadVolumeReduction`), RIR moves to 3-4, and finishers lose a round automatically, because a group's round count is its set count. Nothing new is built. The deload's value here is mostly recovery from impact and ballistic loading, and the tip says so honestly.

---

## 3. How this plan differs from the inspiration (the "build our own" check)
- **Name, structure and sequences are our own.** Upper/lower ×2 with power first, then strength, then mobility, then the finisher, follows the app's own frequency comment above `PROGRAM_DAY_COUNT_VARIANTS` and [SCH22]'s ordering. It does not follow any coach's split.
- **Equipment floor is one kettlebell, one plate and a chair.** The inspiration program used dumbbells, a band and a bar.
- **Progression is the app's engine:** double progression, ladders, holds and circuit rounds.
- **No coach, brand or program name appears in the app.** Coaches appear only in this file.

---

## 4. Source keys (new; reuse the program-audit keys above for the rest)

| Key | Source |
|---|---|
| [PAL21] | Pallarés JG et al. 2021, Scand J Med Sci Sports, "Effects of range of motion on resistance training adaptations: a systematic review and meta-analysis". https://pubmed.ncbi.nlm.nih.gov/34170576/ (abstract) |
| [WOLF23] | Wolf M, Androulakis-Korakakis P, Fisher J, Schoenfeld B, Steele J. 2023, Int J Strength Cond, "Partial vs full range of motion resistance training: a systematic review and meta-analysis". https://pure.solent.ac.uk/en/publications/partial-vs-full-range-of-motion-resistance-training-a-systematic- (abstract) |
| [KAS23] | Kassiano W et al. 2023, J Strength Cond Res, "Which ROMs lead to Rome? A systematic review of the effects of range of motion on muscle hypertrophy". https://pubmed.ncbi.nlm.nih.gov/36662126/ (abstract) |
| [KUBO19] | Kubo K, Ikebukuro T, Yata H. 2019, Eur J Appl Physiol 119:1933-1942, squat depth and muscle volumes. doi 10.1007/s00421-019-04181-y |
| [WAR24] | Warneke K et al. 2024, Sports Med Open, chronic static stretching and hypertrophy meta-analysis (42 studies, d = 0.20). https://pubmed.ncbi.nlm.nih.gov/38637473/ |
| [ALI23] | Alizadeh S et al. 2023, Sports Med 53:707-722, "Resistance training induces improvements in range of motion". doi 10.1007/s40279-022-01804-x, https://pubmed.ncbi.nlm.nih.gov/36622555/ |
| [AFO21] | Afonso J et al. 2021, Healthcare 9(4):427, strength training vs stretching for ROM (from memory; verify) |
| [FRY03] | Fry AC, Smith JC, Schilling BK. 2003, J Strength Cond Res 17(4):629-633, knee position and hip/knee torques. https://pubmed.ncbi.nlm.nih.gov/14636100/ |
| [SAR20] | Saraceni N et al. 2020, J Orthop Sports Phys Ther 50(3):121-130, lumbar flexion during lifting and LBP. https://www.physio-network.com/review/to-flex-or-not-to-flex-is-there-a-relationship-between-lumbar-spine-flexion-during-lifting-and-low-back-pain-a-systematic-review-with-meta-analysis/ (secondary) |
| [UNI22] | "Effects of unilateral vs. bilateral resistance training interventions on measures of strength, jump, linear and change of direction speed: a systematic review and meta-analysis", Biol Sport (online 2021, issue 2022). https://www.ncbi.nlm.nih.gov/pmc/articles/PMC9331349/ |
| [MOR20] | Moran J et al. 2020, Sports Med, unilateral vs bilateral and horizontal movement. https://repository.essex.ac.uk/28956/1/Moran_et_al_2020_Sports_Med_bilateral_vs_unilateral.pdf |
| [CSEP10] | Behm DG, Drinkwater EJ, Willardson JM, Cowley PM. 2010, Appl Physiol Nutr Metab 35:109-112, CSEP position stand on instability training. https://csep.ca/wp-content/uploads/2021/08/CSEP-Position-Instability-Training-Intro-E.pdf (secondary summaries) |
| [LAK12] | Lake JP, Lauder MA. 2012, J Strength Cond Res 26(8):2228-2233, kettlebell swing training. https://www.bisp-surf.de/Record/PU201301000174 |
| [OTTO12] | Otto WH et al. 2012, J Strength Cond Res 26(5):1199-1202, kettlebell vs weightlifting (via secondary review PMC5065320; verify) |
| [FAL15] | Falatic JA et al. 2015, J Strength Cond Res 29(7):1943-1947, kettlebell snatch and VO2max (non-randomised). https://works.bepress.com/craig_cisar/42 |
| [JAY11] | Jay K et al. 2011, Scand J Work Environ Health 37(3):196-203, kettlebell RCT for musculoskeletal and cardiovascular health. doi 10.5271/sjweh.3136, https://pubmed.ncbi.nlm.nih.gov/21107513/ |
| [MCG12] | McGill SM, Marshall LW. 2012, J Strength Cond Res 26(1):16-27, kettlebell swing, snatch and bottoms-up carry. https://www.backfitpro.com/medical-scientific-articles/2012/ (author's PDF) |
| [MEI19] | Meigh NJ, Keogh JWL, Schram B, Hing WA. 2019, BMC Sports Sci Med Rehabil 11, kettlebell scoping review. doi 10.1186/s13102-019-0130-z |
| [VIL09] | de Villarreal ES et al. 2009, J Strength Cond Res 23(2):495-506, determining variables of plyometric training. https://pubmed.ncbi.nlm.nih.gov/19197203/ (abstract) |
| [RC23] | Ramirez-Campillo R et al. 2023, Sports Med 53(5):1029-1053, plyometrics and reactive strength. doi 10.1007/s40279-023-01825-0 (already cited in `PROGRAM_SOURCES.athletic`) |
| [GRG21] | Grgic J, Schoenfeld BJ, Mikulic P. 2021, J Sport Health Sci 10(5):530-536, plyometric vs resistance training and hypertrophy. https://pubmed.ncbi.nlm.nih.gov/32579911/ |
| [MCG09] | McGill SM, McDermott A, Fenwick CM. 2009, J Strength Cond Res 23(4):1148-1161, strongman events. https://pubmed.ncbi.nlm.nih.gov/19528856/ |
| [WIN15] | Winwood PW et al. 2015, J Strength Cond Res, strongman vs traditional resistance training (from memory; verify) |
| [SCH22] | Schumann M et al. 2022, Sports Med 52:601-612, compatibility of concurrent training. doi 10.1007/s40279-021-01587-7, https://pubmed.ncbi.nlm.nih.gov/34757594/ |
| [LUN22] | Lundberg TR, Feuerbacher JF, Sünkeler M, Schumann M. 2022, Sports Med, concurrent training and fibre hypertrophy (secondary; verify) |
| [MUR18] | Murlasits Z, Kneffel Z, Thalib L. 2018, J Sports Sci 36(11):1212-1219, concurrent training sequence meta-analysis (from memory; verify) |
| [KOT18] | Kotarsky CJ et al. 2018, J Strength Cond Res, progressive push-up training vs bench press (as keyed in BL-44) |
| [KIK17] | Kikuchi N, Nakazato K. 2017, J Exerc Sci Fit 15(1):37-42 (as keyed in BL-119) |
| [EBB11] | Ebben WP et al. 2011, push-up variation loads (as keyed in BL-44) |
| [CAL15] | Calatayud J et al. 2015, J Strength Cond Res 29(1):246-253, bench press and push-up at matched EMG (from memory; verify) |
| [SCH17] | Schoenfeld BJ et al. 2017, J Strength Cond Res 31(12):3508-3523, low vs high load (as keyed in BL-119) |
| [HAR19] | Harøy J et al. 2019, Br J Sports Med 53(3):150-157, the Copenhagen adduction programme cut groin problems in football (from memory; verify) |
| [COL24] | Coleman M et al. 2024, PeerJ 12:e16777, a one-week deload in a 9-week program (from memory; verify) |

**Couldn't verify, so not used in app copy until checked:**
- the [AFO21], [OTTO12], [WIN15], [LUN22], [MUR18], [CAL15], [HAR19] and [COL24] details, which come from memory or a secondary summary;
- the published year of [PEL]: 2026 per one record, 2025 per program-audit;
- every coach-content claim beyond the two fetched pages.
