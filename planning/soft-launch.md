# The soft launch: 14 December 2026 to 10 January 2027

Owner: marketing-manager. Written 2026-12-06 against live **v3.728** (`Branch-1` at `ca98f9b`). It turns `launch-checklist.md` §4's soft-launch row and `marketing.md` §4.3 step 1 into something the owner can send. Every promise below comes from the plan of record: `pitch.md` (Owner's answers), `trial-paywall-2026-12.md` §5, `launch-copy/whats-free.md` and `marketing.md` §2. If one of those disagrees with this file, that file wins.

**What this is:** 10–20 friends who lift use Platestep for their normal training for four weeks, try one thing a week, and tell the owner what confused them or broke. It's **private**: nothing here is a public step (`launch-checklist.md`, "What launch means here"). There's no launch post, no bio, no link on a card and no payment ask.

**What it's for:**
- finding the bugs and confusions a stranger would hit on 19 January, while the people hitting them are friends;
- giving the launch its first real users, who become the **founding members** and, on Android, the Play closed testers later (D9(f));
- running the cheap, honest checks in `marketing.md` §5 (E2, E5, E6) by asking, not by counting.

**There is no analytics, and none is added for this.** Everything comes back by hand, from people who chose to send it.

---

## 0. The short version

1. **Invite about 18 people by Wed 9 Dec, so that 10–15 start.** The mix is in §1. Keep their names off the repo: the list lives on the owner's phone.
2. **They install it over the weekend of 12–13 Dec** from the app's current address, **https://jdabeast5.github.io/Training-Log/**. The domains don't forward yet (that waits for BIZ-18, then O-13). That address never changes, so their logs stay safe when `platestep.app` starts forwarding to it.
3. **Weeks 1–4 run Mon 14 Dec to Sun 10 Jan.** Each Monday they get one thing to try (§3.3). Each Sunday they answer the same five questions (§3.4).
4. **Feedback goes to a group chat or by email,** to support@platestep.com once O-9 works. No form service, no tracking (§2.3).
5. **The exit review is Mon 11 Jan, with go/no-go by Tue 12 Jan** (§4). That leaves a week for fixes before the public launch on Tue 19 Jan.
6. **The start depends on the Phase 3 gate.** About 13 builds are left: the routine features (75a–75e) and workouts in rounds (75f–75m). If the gate hasn't held by Sun 13 Dec, I recommend a staggered start (§2.1). **That's the owner's decision.**

---

## 1. Who to invite

**Invite about 18, so 10–15 start and 10 or more finish.** Friends say yes and then don't start, especially in December. Twenty is the most one person can answer personally each Sunday.

| Slot | How many | Who | Why |
|---|---|---|---|
| Beginners | 4–5 | Lifting under a year, or "I go but I don't follow a program". At least one who has never logged a workout | The first screen, the first program and the first weight are where a stranger quits. BL-86 (a beginner's first program) is built for them |
| Intermediates | 5–6 | 1–5 years, following a program. **At least 2 who use Strong or Hevy now** (to test the CSV import). **At least 1 who runs their own routine** from Notes or a spreadsheet | The launch posts lead with the import and "your own routines, free forever" (`launch-checklist.md` 75a–75e). Both must work for real people before strangers try them |
| Experienced | 2 | 5+ years, opinionated about programming | They'll catch a wrong load, a bad rest time or a silly progression faster than any test |
| Yoga, circuits or intervals | 1–2 | Someone who does yoga or mobility flows, and someone who does circuits, HIIT, Hyrox or Tabata | Workouts in rounds (BL-101 to BL-106) is new, and the owner reported that yoga ran wrong. One real flow and one real interval session is the only check that the timer, tones and rounds feel right |

**Spread across these too** (one person can tick several):
- **Phones:** at least 4 on Android, ideally 12 or more if they're willing to be Play testers later (§2.4); at least 1 small iPhone (SE or mini); the rest on a recent iPhone.
- **Units:** at least 2 who lift in kilograms.
- **People:** at least 3 women, and an age range that includes someone over 50 on a general program.
- **Gym:** at least 2 who train at home or with little equipment (the Bodyweight starter program).

**Don't recruit anyone to use the medically modified, rehab, prenatal, postpartum or Senior programs** until the clinician's review passes (BIZ-15). If a friend is injured, pregnant or has a condition, they can still test a general program with their own clinician's OK, and the app says it isn't medical advice. Nobody under 18.

**Keep the list private.** The repo is public, so no tester's name, number or email goes into `planning/` or a backlog item. Feedback becomes backlog items in the testers' words, without their names.

---

## 2. How it runs

### 2.1 Dates

| When | What | Who |
|---|---|---|
| Sun 6 – Tue 8 Dec | Pick the names (§1). Shoot the two install screenshots on real phones (§5.2 item 7), because they go into the one-page guide | owner |
| **Wed 9 Dec** | Send the invite (§3.1) | owner |
| Fri 11 Dec | Send the install message (§3.2) and the guide (§3.2, one page) to everyone who said yes | owner |
| Sat 12 – Sun 13 Dec | They install, create a profile and pick a program. No workout needed yet | testers |
| **Mon 14 Dec** | **Week 1 starts.** Monday prompt (§3.3) | owner |
| Sun 20 Dec | First check-in: the five questions (§3.4) | testers |
| Mon 21 Dec – Sun 27 Dec | Week 2 (Christmas week: ask for less) | — |
| Mon 28 Dec – Sun 3 Jan | Week 3 | — |
| Mon 4 Jan – Sun 10 Jan | Week 4, then the last check-in | — |
| **Mon 11 Jan** | Exit review against §4 | owner, PM |
| **Tue 12 Jan** | Go or no-go recorded. A stop-ship fix must merge by **Fri 15 Jan** to keep Tue 19 Jan | owner |

**If the Phase 3 gate hasn't held by Sun 13 Dec** (the checklist says the soft launch starts once it holds), the owner has two choices:
- **(a) Recommended: a staggered start.** The lifters start on 14 Dec anyway. What's left at 75a–75m changes routines and round-based days, not the strength days they'll run in week 1, and none of the rounds items changes stored data (`launch-checklist.md` 1a). The yoga or circuit testers start the Monday after BL-103 and BL-104 merge. Week 2's routine and import asks move to whenever 75a–75e merge. This keeps the 11 Jan exit.
- **Decided 2026-12-06: (a).** One change since this was written: the pre-launch fixes (75a1–75a13, `launch-checklist.md` 1a0) now come before 75b, and **UX-99 and BL-108 change the lifters' own rest screen.** If they haven't merged by Fri 11 Dec, add one line to the install message: "If an Undo bar pops up after you log a set, wait for it to go before tapping Skip rest."
- **(b) Wait for the gate.** Everyone starts the Monday after it holds. If that's 21 Dec, the test is three weeks, which `launch-checklist.md` §5 already accepts on its fast path, and the exit review is still 11 Jan.

### 2.2 Updates during the test

The builder keeps merging (the Phase 4 tail and the Phase 5 launch builds) while the testers use the app. That's fine, with three habits:
- **Updates don't apply mid-workout.** The app shows "Update ready" with **Reload now** and **Later** (`showUpdateBanner`), and nothing reloads until the person taps it. The guide tells them to tap it between sets.
- **A weekly backup.** The Sunday check-in asks for one (Settings → **Export my data (backup as JSON)**). The App Health Check in Settings shows the date of the last backup.
- **Before any migration merges** (an item whose PR says it rewrites stored data), the owner texts the group: "Export a backup today, please." That's the same rule the owner follows for his own data (`launch-checklist.md` §2).

### 2.3 How feedback comes back, with no tracking

**Recommended:**
1. **One group chat** in whatever app the testers already use (iMessage, WhatsApp or Signal). It's for quick things: "the timer didn't beep", a screenshot, "is this meant to happen?" **Ask before adding anyone:** a group shows everyone's number to everyone. Anyone who'd rather not join texts the owner directly.
2. **The Sunday answers** (§3.4) by reply: in the chat, by text, or by email to **support@platestep.com** once O-9 works. Until it works, testers use the owner's own address. Using support@ from the start is also a free test of the mailbox before BIZ-16 prints it.
3. **For a bug:** a screenshot of what went wrong, plus a screenshot of **Settings → App Health Check**. That shows the app's version and checks on the phone itself, and nothing is sent anywhere.

**Not recommended: a form service** (Google Forms, Typeform, Tally). It stores answers with a third party, and Platestep promises nothing goes anywhere the person didn't send it. Replying to a message is lower friction anyway. If the owner wants a form, choosing one is his call.

**What the owner keeps:** a note on his phone, one line per issue: the date, what happened, the version, and "1 person" or "3 people". Each Sunday night, he or the PM turns new lines into backlog items, with no tester names (§1). The counts for §4 (how many started, logged a set, are still training) are tallied by hand from the replies.

**Quotes.** Don't use a tester's words publicly (on the landing page, in a post or in the store) unless they've said yes in writing, and say they're a friend if they are (FTC endorsement rules). Never invent or blend quotes. Week 4 asks (§3.3).

### 2.4 Android testers and Google Play later

The Play listing needs **12 opted-in testers for 14 days** on a personal developer account (D9(f), `launch-checklist.md` O-16), and the plan is that founding members are those testers. That's after the web launch, when the Capacitor track is ready. **In week 4, ask the Android testers** whether they'd be willing. Collect the Google account email only when the closed test actually starts, and only from people who said yes.

---

## 3. The texts, ready to send

Voice as `marketing.md` §2.3: specific, short, a little dry, no exclamation marks, no hype. The promise uses the softer wording: "programs built on published research", **never "proven"** (owner, "4 softer", 2026-11-30). Replace `[name]` before sending.

### 3.1 The invite

> Hey [name]. I've been building a lifting app called Platestep, and before it goes public in January I'm looking for about 15 people who lift to use it for four weeks.
>
> It's a training plan and logbook: programs built on published research that tell you what to lift next, one tap per set. No account, no ads, and your logs stay on your phone.
>
> The ask: use it for your normal training from Mon 14 Dec to Sun 10 Jan, try one thing I suggest each week, and send me a few lines on Sundays about what confused you or broke. If you miss a week over the holidays, that's fine. Tell me that too.
>
> The thank-you is part of the plan: there'll be an optional paid membership later (Platestep Plus, planned for March), and anyone who trains with Platestep before it launches keeps every built-in program free for good.
>
> Want in? I'll send the link and a one-minute install guide on Friday. No pressure if the timing's bad.

**Why it's worded this way:**
- **The founding line** is the plan of record's grandfathering (`pitch.md`, hybrid C: "anyone who logs a set before Plus launches keeps every built-in program free, for good"). The line says "planned for March", never a date. *(The Plus day is now Tue 30 Mar 2027, owner 2026-12-31 (O-14); the invite still names only the month.)*
- **No price and no "limited time".** It's a thank-you, not a pitch.
- **The founding price** on Plus's extras (BIZ-20) is in the guide's FAQ, not the invite.

### 3.2 Install

**The short message (Fri 11 Dec):**

> Here's Platestep: https://jdabeast5.github.io/Training-Log/
>
> iPhone: open the link in Safari, tap Share (the square with the arrow), then Add to Home Screen, then Add.
> Android: open the link in Chrome, tap the ⋮ menu, then Install app (on some phones it's Add to Home screen).
>
> Then always open it from the new icon. Two things matter: use this exact link, and never delete the icon without backing up first (Settings → Export my data). The address still says "Training-Log", which is the app's old name. It'll stay the same address for good, so your log is safe. The one-page guide is attached if you want more.

**The one-page guide** (send as a note, an image or a PDF; add the owner's two real-device screenshots beside steps 2 and 3):

> **Platestep: getting started**
>
> **1. Install it (2 minutes)**
>
> *iPhone*
> 1. Open **https://jdabeast5.github.io/Training-Log/** in **Safari**. Other browsers can work, but Safari always does.
> 2. Tap **Share** (the square with an arrow pointing up). If you don't see it, tap the **•••** button first.
> 3. Scroll down, tap **Add to Home Screen**, then **Add**.
> 4. Open Platestep from the new icon. It works offline from now on.
>
> *Android*
> 1. Open the same link in **Chrome**.
> 2. Tap the **⋮** menu.
> 3. Tap **Install app** (or **Add to Home screen**), then **Install**.
> 4. Open Platestep from your home screen or app drawer.
>
> **Always open it from the icon.** On iPhone, the icon and a Safari tab keep separate logs, and a copy added from a different link starts empty.
>
> **2. First run**
> - Type your name. It stays on your phone; there's no account.
> - Pick a program, or set up your own routine. If you use Strong or Hevy, you can bring your history: Settings → **Import history from Strong or Hevy (CSV)**.
> - On Today, the big numbers are what to lift next. Tap **Log set** when you've done it.
>
> **3. Keep your log safe**
> - Your log lives only on this phone, so **back up every Sunday**: Settings → **Export my data (backup as JSON)**, and save the file to Files, iCloud Drive or Google Drive.
> - **Never delete the icon without a backup.** On iPhone, removing it can delete its data.
> - When "Update ready" appears, finish your set, then tap **Reload now**.
>
> **4. What it sends, and what it doesn't**
> Nothing you log goes to a Platestep server; there isn't one. Food searches go to USDA FoodData Central and Open Food Facts. The AI features only work if you add your own key, and then what you ask goes to that AI provider. Platestep is a training log and planner, not medical advice.
>
> **5. Telling me things**
> Anything odd: a screenshot, plus a screenshot of Settings → **App Health Check**, in the group or to support@platestep.com. Every Sunday I'll send five short questions.
>
> **6. The founding promise**
> Platestep Plus, an optional paid membership, is planned for March. Anyone who trained with Platestep before it launches keeps every built-in program free for good, and gets a founding price on Plus's extras for as long as they stay a member. The app knows you're a founding member from the date of your first logged set, which is stored in your log (and travels with your backup). So keep your backups, and don't clear the app's data.

**Checks before sending the guide:**
- **The owner does step 2 on his own iPhone** and fixes the wording to what the share sheet actually says on his iOS version. Safari's toolbar moved in recent iOS versions, so "tap ••• first" is a guess I couldn't check on a device.
- **Step 3 of "First run"** names "set up your own routine". Keep that phrase only if UX-74 ("I have my own routine") has merged by 11 Dec. Otherwise say "Pick a program".
- **The founding paragraph** must match `whats-free.md` in substance. The founding price is described, but no number is given (`whats-free.md` rule 1 keeps prices out of the promise).

### 3.3 The Monday prompts

Each one is a single ask, in a short message.

**Week 1, Mon 14 Dec: the first week**
> Week 1. Just train as normal and log it in Platestep: 2 sessions or more. Watch for three things. Did the first screen make sense? Did the first weights it suggested look like something you'd actually lift? Was anything in your way mid-set? On Sunday, export a backup (Settings → Export my data) and save the file somewhere you can find it.

**Week 2, Mon 21 Dec: bring your own** (Christmas week, so ask for less)
> Week 2, and it's Christmas, so train when you can. A missed day is useful too: tell me how the app takes it. The one ask: if you use Strong or Hevy, export your history as a CSV and bring it in (Settings → Import history from Strong or Hevy). If you run your own routine, set it up in Platestep. If neither applies, swap one exercise you don't like for one you do.

**Week 3, Mon 28 Dec: the details**
> Week 3. Try one thing you haven't used yet: the warm-up sets, the rest timer, a superset or a drop set. Then finish a session and share its card, **to yourself or to the group**, not publicly. Did the share sheet work? Is there anything on the card you wouldn't want posted?
>
> *For the yoga or circuit tester, add:* Run one flow day and one interval or circuit day all the way through. On iPhone, try the timer with the ring/silent switch both ways. Did the rounds and rests come out as written?

**Week 4, Mon 4 Jan: the stranger test**
> Last week. Two asks. First: hand your phone to someone who's never seen the app, open to Today, and say nothing for a minute. What did they tap first, and what did they ask? Second: Settings → Check a backup file, and pick your latest backup. Does it read your numbers back correctly?
>
> Also, Platestep's public launch is Tue 19 Jan. If you'd like to post about it, please wait until then. And: may I quote something you've said, by first name or anonymously? A no is completely fine. *Android only:* would you be willing to be one of the 12 testers Google Play needs later? It's two weeks of having the app installed. I'll ask for your Google account email only if and when that starts.

### 3.4 The Sunday questions (5)

Sent every Sunday (20 Dec, 27 Dec, 3 Jan, 10 Jan), with "short answers are fine":

1. **Where did you get stuck or slow down this week?** What were you trying to do?
2. **Did it ever tell you a weight, reps, rest or round count that looked wrong for you?** Which exercise, and what did it say?
3. **Did anything break, freeze, or lose or change a number?** A screenshot helps, plus Settings → App Health Check.
4. **How did you train this week?** About how many sessions, and did you log all of them in Platestep? If not, why not?
5. **One sentence:** how would you describe Platestep to a friend who lifts?

**On the last Sunday (10 Jan), swap question 5 for these two lines:**
- Without looking: what's the app called? Type it as you'd search for it. This is E6, the name-recall check.
- Will you keep using it after the test? What one thing decides that?

---

## 4. Ready to launch: the exit criteria

These are judged at the review on **Mon 11 Jan**. Friends are a kind, small and biased sample, so none of these is a retention metric. They're "nothing drives people off" checks.

**Stop-ship, any one of these holds the launch until it's fixed and merged:**
1. **Any lost, corrupted or silently changed log,** or a backup that doesn't restore.
2. **Any crash or blank screen** on a path the launch posts promise: the first run, logging a set, the import, your own routine, a finished session, backup and restore.
3. **A wrong prescription that repeats:** the same exercise and the same wrong weight, rep, rest or round count for two or more testers, or for the experienced testers' programs.
4. **A share card showing body data** someone didn't choose to share (`marketing.md` §3.2), or anything on a card a tester said they wouldn't want posted.

**Ready when all of these hold:**
- [ ] **10 or more people started,** and **80% or more of starters logged a first set without the owner's help.** Anyone who needed help: the cause has an item.
- [ ] **At least half of the starters are still logging in week 4**, at least one session that week, as they report it.
- [ ] **Backups:** at least 5 testers exported one, and at least 2 checked or restored one successfully (Check a backup file, or Import backup on a second browser).
- [ ] **The import:** at least 2 real Strong or Hevy CSVs imported, with history that looked right to their owners. If nobody had one, the launch posts don't lead with the import until the owner has tested one himself.
- [ ] **Your own routine:** at least 1 tester ran their own routine for 2 weeks (UX-74, BL-96, BL-97).
- [ ] **Rounds:** the yoga or circuit tester ran a flow and an interval day through, and the tones worked on an iPhone with the switch both ways (UX-95's on-device check).
- [ ] **The promise lands:** in 3 or more of the week-4 "describe it" answers, the gist is "it tells you what to lift next" or "it plans and logs it".
- [ ] **The name:** most testers type "Platestep" as one word (E6). If most don't, raise it with the owner; it isn't a stop-ship.
- [ ] **Every "confusing" report** is fixed, has an item the owner chose to defer, or has a one-line "won't change" reason.
- [ ] **The share sheet with an image worked on at least one real iPhone** (unverified until now, `marketing.md` §7).

**If it isn't ready on 12 Jan:** the owner decides between fixing by Fri 15 Jan and keeping Tue 19 Jan, or moving the launch to the next clean Tuesday to Thursday. If the miss is only the import or the routine path, a third option is to launch on 19 Jan with the posts leading on "what to lift next" instead (`store/launch-posts.md`).

**After the review:** the anonymous counts (started, first set unaided, still logging, backups, imports) go into this file under "Results". No names.

---

## 5. Store and landing-page images to re-shoot

### 5.1 What I found shooting the current frames

I ran `node tools/visual/harness.js --store` on v3.728 today (7 frames, 0 outbound requests). The frames weren't committed; they're in the session scratchpad. **None of the seven is usable as it stands:**

| # | Frame (`id`) | Problem at v3.728 |
|---|---|---|
| all | every frame | **The "8 weeks in a row · Rest days included · Share" milestone banner covers the bottom fifth of every frame.** The 8-week seeded fixture now earns MKT-01's consistency celebration. Store mode needs to mark the milestone as seen or dismiss the banner before capture |
| 1 | `store-today` | The cover has scrolled off. The frame shows "Rest of session ~107 min (week 4 · +2 set · +1 exercise)" and Bench Press's warm-up and set card, so it barely differs from frame 2. It isn't the post-UX-06 cover the checklist asks for |
| 2 | `store-cover` | Good: the cover with "185 × 6", the loaded bar and the set chips. Only the banner covers it |
| 3 | `store-progression` | **No progression badge in frame.** Overhead Press shows 105 × 10 and the sticky "Set 3 of 7 · Bench Press" bar, but nothing says "add weight". The caption "Adds weight when you earn it" isn't backed by what's on screen |
| 4 | `store-program` | **The sources aren't visible.** "What this is based on" is open, but its text sits under the banner. The caption is "Programs that show their sources" |
| 5 | `store-progress` | The "AI Cross-Metric Insights" heading shows at the foot. `screenshots.md` §1 leaves the AI card out of every frame. "Goal Progress Check" is in the jump rail (minor) |
| 6 | `store-deload` | **It's the same picture as frame 1**: "week 4", with no deload tag. Either the deload fixture no longer moves the cycle, or the tag doesn't show in this view |
| 7 | `store-backup` | "Backup & restore your data" is under the banner. The top of the frame shows "Blocked for this app — turn it back on in your device settings", which is a headless-browser permission state that has no place in a store frame |

**The fixes are tooling** (`tools/visual/`, design-engineer), so this file doesn't make them. Re-shoot **on the release candidate**, after 75m (BL-106) merges and the fixes above land. Read every badge before captioning.

### 5.2 The list to re-shoot

| # | Image | Size and count | Used by | Was | Source after the re-shoot | Needed by |
|---|---|---|---|---|---|---|
| 1 | **Store frames, Apple** | 1320 × 2868 PNG, 8 | App Store (parked, no iOS build) | 7 frames; frame 2 was Gym mode | `--store` → `apple/` | Not for the web launch. Shoot with #2 anyway, so there's one set |
| 2 | **Store frames, Play** | 1080 × 1920 PNG, no alpha, 8 | Google Play | the same | `--store` → `play/` | Before the Play listing (after the web launch) |
| 3 | **Uncaptioned frames for the landing page:** hero (frame 1), "one tap" (frame 2; was Gym mode "Log 185×6"), progression and sources (frames 3 and 4), backup (frame 7) | the raw captures, 1320 × 2868 | `about.html` (MKT-14) §2.1–§2.4 | Gym mode in §2.2 | `--store` → `capture/` | **Before MKT-14 builds** (slot 91, about the week of 14 Dec) |
| 4 | **The landing page's `og:image`** | 1200 × 630 | Every link preview of `about.html` | Gym mode frame 2 | **The bib card** (MKT-16, shipped v3.617) on the day's plate ink, with the Sash mark | Before MKT-14 builds |
| 5 | **The Product Hunt gallery** | 1270 × 760, 5 images | Launch day | image 1 was frame 1 + Gym mode frame 2 | The new frames 1 and 2, then 3, 4, 5 and 7, laid out landscape (`launch-posts.md` §4) | Before Tue 19 Jan |
| 6 | **The Play feature graphic** | 1024 × 500, no alpha | Play | never made | New art: the Sash, "Platestep", the bib's loaded bar (`google-play.md` §6) | Before Play |
| 7 | **Install screenshots on real phones:** the iPhone Safari share sheet with Add to Home Screen, and Android Chrome's menu with Install app | phone size, 2 | the soft-launch guide (§3.2) **and** the landing page's `#install` | never made | The owner, on his iPhone and an Android phone. The harness can't show browser chrome | **Tue 8 Dec** (for the guide) |
| 8 | **Play's foldable screenshots** | Play's sizes | Play | never made | TOOL-03's Duo shape | Before Play (`launch-checklist.md` 1e) |
| 9 | **The 15-second screen recording** of logging a set | video | Week 1 content, App Store preview | never made | The owner, on a real iPhone, on the release candidate | Before Tue 19 Jan |

**The frame order I recommend** for #1 and #2 (8 frames, Play's maximum), replacing `screenshots.md` §2:

| # | Caption | State |
|---|---|---|
| 1 | Tells you what to lift next | `store-cover`: the cover's big target reads as the promise |
| 2 | One tap logs the set | `store-today`, re-framed on the set card with "Stay — aim for 6 reps" and **Log set** |
| 3 | Adds weight when you earn it | `store-progression`, with the badge in frame |
| 4 | Pin your number on it | **new `store-bib`**: the session bib (MKT-16, MKT-17), moved to position 4 as `screenshots.md` planned |
| 5 | Your routine, or one of ours | **new `store-routine`**: UX-74's "I have my own routine" builder, once it merges. No competitor names on screen, so not the import screen |
| 6 | Every record, every week | `store-progress`, without the AI heading |
| 7 | Programs that show their sources | `store-program`, scrolled to the sources |
| 8 | Your log stays on your phone | `store-backup` |

**Dropped:** "Deload weeks are planned in" (`store-deload`). `screenshots.md` already said to drop frame 6 or 7 when the bib arrives, and the deload state is broken anyway. Its idea moves into the description.

**Copy that still named Gym mode** (fixed 2026-12-06 in the pre-launch planning PR, after the owner's "All recommended"):
- `store/landing-page.md`, lines 22 and 47;
- `store/screenshots.md` §2, frame 2's row;
- `store/app-store.md` line 236, which cites Gym mode's warm-up ramp as the evidence for the warm-up feature.

---

## 6. The owner's tasks this week and next (from `launch-checklist.md` §2)

Plain steps, in order. Fees are from the official pages as read today (2026-12-06), unless marked otherwise. None of this is legal or tax advice.

### Sun 6 Dec (today)

- [ ] **O-1: the Sunbiz name check** (free, about 5 minutes; steps in `llc-naming.md` §4.2).
  1. Go to Sunbiz's [search page](https://dos.fl.gov/sunbiz/search/) → **Search by Entity Name**. The direct link is https://search.sunbiz.org/Inquiry/CorporationSearch/ByName; it refused automated requests from here, so it's unchecked.
  2. Search `Ironwright`, `Iron Wright` and `Ironwrights`. Any entity, active or not, whose name differs only by a suffix, "the", "and", a plural or punctuation is a collision.
  3. If Ironwright collides, do the same for `Plumbstone` and `Plumb Stone`.
  4. Back on the search page, choose **Fictitious Name Search** and search `Platestep` and `Plate Step`.
  5. Write the date and the result into `llc-naming.md` §4.2 step 6, or tell the PM.
- [ ] **O-10: reserve the handles** (free, about 30 minutes; findings in §7).
  1. If O-9's forwarding already works, sign up with an `@platestep.com` address, so the accounts can move to the LLC later. If it doesn't, use your own email and change it later.
  2. Claim `platestep` on Instagram (Threads uses the Instagram name), X, TikTok and YouTube (**Create a channel** → set the handle to `@platestep`), plus a Reddit account for the posts.
  3. **Leave each profile empty:** the Sash icon at most, no bio, no link, no posts. Make Instagram and TikTok private until launch. A bio is a public step, and that waits for the public-copy gate.
  4. Turn on two-factor sign-in for each one.
- [ ] **O-9b: Buttondown** (free for the first 100 subscribers, per [its pricing page](https://buttondown.com/pricing) today).
  1. Sign up at [buttondown.com](https://buttondown.com).
  2. Double opt-in is **on by default**: Buttondown "requires double opt-in for all newsletters by default" ([its docs](https://docs.buttondown.com/double-opt-in)). Confirm it in the settings.
  3. Find the open and click tracking settings and turn both off. Their docs didn't say what the default is, so check.
  4. Record the form's endpoint URL in BIZ-16 by **Mon 14 Dec**. BIZ-16 and MKT-14 wait for it.

### Mon 7 Dec

- [ ] **O-9: support@platestep.com** (often free as registrar forwarding; not costed).
  1. In the account where you registered `platestep.com`, open **Email forwarding** and forward `support@platestep.com` to your own inbox.
  2. Send it a test from a different account, and check it arrives and isn't in spam.
  3. **This only adds mail records.** Don't touch the website records, and don't set either domain on GitHub Pages (CLAUDE.md; forwarding the website waits for O-13).
  4. With forwarding only, your replies come from your personal address. That's fine for the soft launch. Replying *as* support@ needs a hosted mailbox, which usually costs money. Decide before BIZ-16 merges, because it prints the address.
- [ ] **Choose the registered agent and business address for O-2.** `llc-naming.md` §5 step 4 recommends a commercial registered-agent service, so your home address stays off the public record. Its fee isn't costed, so the choice is yours.

### Tue 8 Dec

- [ ] **O-2: form the Florida LLC.** Sunbiz's [Florida LLC e-file page](https://dos.fl.gov/sunbiz/start-business/efile/fl-llc/) lists **$100** to file the Articles of Organization plus **$25** for the registered-agent designation, **$125** in all. A certified copy ($30) and a certificate of status ($5) are optional.
  1. File online from that page. You'll need the name, the principal office's street and mailing address, the registered agent's name, address and acceptance, and the manager or member.
  2. Save the document number and the filed PDF.
  3. **Optional, your decision (§8 item 6):** an effective date of **1 Jan 2027**. Florida allows a delayed effective date up to 90 days after filing (§605.0207, read today). LLCs are commonly advised that a 1 January start skips the 2027 annual report ($138.75), which I couldn't confirm on Sunbiz, so check with Sunbiz or the CPA. The cost is that the EIN, the bank and Stripe all wait until January.
- [ ] **Shoot the two install screenshots** (§5.2 item 7) and fix the guide's iPhone wording (§3.2).

### Wed 9 Dec

- [ ] **Send the invites** (§3.1).
- [ ] **O-3: the EIN,** as soon as Sunbiz shows the LLC as active (usually a few business days; unverified). It's free, from the IRS **only**: [Get an EIN](https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number). The IRS says to form the LLC with the state first.
  - **Hours (Eastern):** Mon–Fri 6 a.m. to 1 a.m.; Sat 6 a.m. to 9 p.m.; Sun 6 p.m. to midnight.
  - **Do it in one sitting.** The form expires after 15 minutes idle, and you get one EIN per person per day.
  - Save the confirmation letter as a PDF straight away.
  - "Beware of websites that charge for an EIN." It's always free.

### Fri 11 Dec

- [ ] **Send the install message and the guide** (§3.2).
- [ ] **O-5: the business bank account** in the LLC's name (usually free). Ask your bank which documents it wants. Typically that's the filed Articles, the EIN letter and your ID, and often the operating agreement. If the account can carry "Platestep" as a trade name, that needs O-4 first, so open it in the LLC's name now.

### Sat 12 Dec

- **O-2's target date** (O7). If Sunbiz hasn't processed the filing yet, O-3, O-5 and O-6 move day for day.

### Mon 14 Dec

- [ ] **The soft launch starts:** the week 1 prompt (§3.3).
- [ ] **O-9b:** the Buttondown endpoint is recorded in BIZ-16.

### Tue 15 Dec

- [ ] **O-6: Stripe** in the LLC's name ([register](https://dashboard.stripe.com/register)). It needs the EIN and the business bank account. Stripe's fee, 2.9% + 30¢ a sale, is from the plan and unverified.
  1. Create the Founding Supporter **Payment Link** ([how](https://docs.stripe.com/payment-links)) at $19.99, but **don't share it**. The checklist recommends holding BIZ-28 until counsel has read the terms of sale (§6 "Still open"), and **no tester is asked for money during the soft launch**.
  2. Record the link and the BIZ-32 done-dates in BIZ-28.
- [ ] **The clinician,** from `launch-checklist.md` §3, not this file. If nobody is booked by about 15 Dec, record "fallback on" in BIZ-36.

### After that, not this fortnight

- **O-4:** the fictitious name "Platestep". It needs the LLC and the EIN first, plus one newspaper notice in your county. Sunbiz lists **$50** to register ([page](https://dos.fl.gov/sunbiz/start-business/efile/fl-fictitious-name-registration/)), which confirms the checklist's figure.
- **O-7a** by about 4 Jan; **O-11** by about 8 Jan.

---

## 7. O-10: are the `platestep` handles free?

Checked 2026-12-06 from public pages, without signing in. Each result was compared against a handle that certainly exists and one that certainly doesn't (`platestepzzqx9`).

| Platform | `platestep` | How it was checked | Read |
|---|---|---|---|
| **X** | **Looks free** | `x.com/platestep` returns 404, the same as the made-up handle (`x.com/nasa` returns 200) | A 404 can also mean a suspended or recently deactivated account. Only signing up proves it |
| **YouTube** | **Looks free** | `youtube.com/@platestep` returns 404, the same as the made-up handle (`@nasa` returns 200) | Nothing holds that handle publicly |
| **TikTok** | **Looks free** | The profile page reports "Couldn't find this account" (`statusCode` 10221), the same as the made-up handle (`@nasa` loads its profile) | As above |
| **Instagram** | **Couldn't verify** | Redirects to the login page | Check by trying to claim it |
| **Threads** | **Couldn't verify** | Threads uses the Instagram username, and its page needs a login | It follows Instagram |
| **Reddit** | **Couldn't verify** | Reddit refused automated requests (403) | Check at sign-up |

**Fallbacks**, if `platestep` is taken somewhere: `platestepapp`, `platestep_app` and `getplatestep` all look free on X and YouTube by the same test. I'd rather use one fallback everywhere than a mix. A web search found no social accounts called Platestep.

**The bio, for later** (the `launch-checklist.md` §1d check, marketing's call). The `slogan.md` §9.3 bio says "A free strength tracker", which is no longer accurate under hybrid C, because only three programs stay free. Use this instead when the public-copy gate allows (124 of 150 characters):

```
Plate by plate, step by step.
Your training plan and logbook. Tells you what to lift next.
Free to log and to start. No ads.
```

---

## 8. What the owner must decide

**Decided (owner, 2026-12-06): "All recommended".** Recorded in `pitch.md` → Owner's answers and `launch-checklist.md` §2. The answers:
1. **(a) the staggered start:** if the gate hasn't held by Sun 13 Dec, the lifters start on 14 Dec, and the yoga and circuit testers join the Monday after BL-103 and BL-104 merge.
2. **A group chat plus email replies.** No form service.
3. **support@ is free forwarding for now.** A paid mailbox that can reply as support@ is decided before BIZ-16 merges.
4. **The social profiles are reserved now,** private and empty until the public-copy gate.
5. **The bio (§7) is approved:** "Your training plan and logbook. Tells you what to lift next. Free to log and to start. No ads.", under the slogan line. `slogan.md` §10.5 and `launch-checklist.md` §1d now carry it.
6. **The LLC is formed now, effective in December** (the 12 Dec target stands; the 1 January option is dropped).
7. **The 8-frame order (§5.2):** the bib at 4, a new own-routine frame at 5, the deload frame dropped. `store/screenshots.md` §2 is updated in the same PR, and the store copy no longer names Gym mode.
8. **Testers' words are used publicly only with their written yes,** marked as a friend's.

The questions as they were asked:


1. **The start if the gate isn't there by Sun 13 Dec:** (a) a staggered start, lifters first (**recommended**), or (b) waiting (§2.1).
2. **The feedback route:** a group chat plus email replies (**recommended**), or a form service, which is a third party holding the answers (§2.3).
3. **support@:** forwarding only for now (free; **recommended** for the soft launch), or a hosted mailbox that can reply as support@ (usually costs money). Decide before BIZ-16 merges.
4. **The social profiles:** reserved now, private and empty until the public-copy gate (**recommended**), signed up with an `@platestep.com` address if O-9 works in time.
5. **The bio wording** in §7 replaces `slogan.md`'s "free strength tracker" line. Approve or change it.
6. **The LLC's effective date:** file now and keep the 12 Dec target (the plan), or set **1 Jan 2027** to likely skip the 2027 annual report ($138.75; check it first). Only consider 1 January if you also accept the checklist's recommendation to hold BIZ-28's supporter link until February or March, so no money is needed in December.
7. **Store frames:** the 8-frame order in §5.2, with the bib at 4, a new own-routine frame at 5 and the deload frame dropped. If yes, marketing updates `screenshots.md` in its own planning PR, and the design-engineer fixes store mode (§5.1).
8. **Quotes:** testers' words are used publicly only with their written yes, and marked as a friend's (**recommended**, §2.3).

---

## 9. What I couldn't verify

- **Safari's Add to Home Screen path on the latest iOS.** It's worded with a fallback (the ••• button). The owner checks it on his phone before sending.
- **Instagram, Threads and Reddit handles** (§7). The X, YouTube and TikTok readings are public-page checks, not reservations.
- **Sunbiz's search pages** refused automated requests, so the steps come from `llc-naming.md`. The fee page and the fictitious-name page did load.
- **How long Sunbiz takes to process** an LLC filing, and **the 1 January annual-report effect** (§6, Tue 8 Dec).
- **Buttondown's default for open and click tracking.**
- **Stripe's fees**, as in the checklist.
- **The share sheet with an image on a real iPhone.** That's why week 3 asks for it.

## 10. The advocate kit (added 2026-12-29, on the owner's dates)

Added against `release-next` after PR #630 set the dates: install weekend **Sat 9 – Sun 10 Jan**, weeks 1–4 **Mon 11 Jan – Sun 7 Feb**, public web launch **Wed 17 Feb 2027** (fallback Wed 24 Feb). §0–§3 above still carry the December dates until the follow-up planning PR re-dates them; where this section and §3.3 differ for weeks 3 and 4, this section is the newer text. Same voice as §3: specific, short, a little dry, no exclamation marks, no hype.

**The rules the kit holds to:**
- **No incentives.** Nothing is offered for a share, a post, a quote, a review or an invite. The founding promise (§3.1) is for having trained before Plus, not for any of these, and the messages never link the two.
- **A no is always fine,** and each ask says so. Nobody is chased twice.
- **No names in the repo.** Who said yes to what lives in the owner's phone note. Counts come back here as numbers only (§4, "After the review").
- **Card shares stay with people testers know until 17 Feb** (owner, 2026-12-29: "Yes, until Feb 17"). Close-friends stories, group chats and texts are fine; public posts wait for the launch. The kit never asks for anything public before 17 Feb.

### 10.1 Week 3, Mon 25 Jan: the share prompt

This replaces the share sentence in §3.3's week-3 prompt. It tests E2 (`marketing.md` §5) honestly: the question is whether a card is worth sharing on its own merits, so the ask is "only if you would anyway".

> Week 3. Try one thing you haven't used yet: the warm-up sets, the rest timer, a superset or a drop set.
>
> And one small thing: when you finish a session or hit a record, Platestep offers a card. **Share a card if you'd post it anyway**, and only then. Somewhere you'd normally share, like a close-friends story, a group chat or a text, is perfect. If you wouldn't have posted it, don't, and tell me why on Sunday. That answer is just as useful. Please keep it to people you know until the public launch on Wed 17 Feb.
>
> On Sunday, tell me: did you share one, where, and did the share sheet work? Is there anything on the card you wouldn't want posted?

*For the yoga or circuit tester, add §3.3's week-3 flow-and-interval line unchanged.*

**What the owner notes** (counts only): how many shared at least one card, which kind (session, record, week), whether the share sheet worked on iPhone with an image (§4's last check), and every "I wouldn't post this because…" reason, each becoming a backlog item if it's a card problem.

### 10.2 Week 4, Mon 1 Feb: the three asks

Sent after §3.3's week-4 stranger test and backup check, as a separate message, so the asks don't bury the test.

> Last thing, three questions. Each one is optional, and a no to all three is completely fine.
>
> 1. **May I quote you?** If something you've told me would help a stranger decide, I'd like to use it on the launch page or in a post. Reply "yes" with the words you're happy with, and say whether you want your first name on it or nothing at all. I'll mark it as from a friend who tested it. I won't edit it, blend it with anyone else's or use it anywhere you haven't agreed to.
> 2. **Android only: would you be a Google Play tester?** Google needs at least 12 people to keep the app installed through a closed test for 14 days in a row before it can go on the Play Store. I'm hoping for 15, so a couple of drop-outs don't restart the clock. It would start after the public launch. I'll ask for your Google account email only if and when it starts.
> 3. **One friend on Wed 17 Feb.** If there's one person who lifts who you think would actually use it, would you send them the link on launch day? Just one, and only if you'd recommend it anyway. I'll send you the link that morning. No need to post anywhere.

**How it's handled:**
- **Quotes:** only the exact words, with a written yes in a message the owner keeps. The yes names where the quote can go (the landing page, a post, the store). A quote from a friend is labelled as one (FTC endorsement rules, §2.3). No quote goes in a store review field, and no tester is asked to leave a store rating at any point.
- **Play:** a yes is recorded as a count in §4's results and a name on the phone note. If fewer than 12 say yes, the owner recruits founding members after launch (`launch-checklist.md` O-16); the gap is reported here as a number.
- **The invite:** on Wed 17 Feb the owner sends each yes the public address in one line ("Here's the link if you still want to send it: …"). Testers report "sent" or "didn't" in their own time. There's no referral code, no tracking parameter and no reward.

### 10.3 The install weekend, Sat 9 – Sun 10 Jan: a 30-second Add to Home Screen script

The owner records this once, on a real iPhone, on the Tue 5 Jan tester release after its phone check, using the built-in screen recording (Control Center). It goes to anyone who's stuck that weekend, and later to `about.html`'s install section. The captions are added on the phone (no voice needed), one per step. Fix each caption to what the share sheet actually says on the owner's iOS version (§9).

| Time | On screen | Caption |
|---|---|---|
| 0–4 s | Safari, the address bar showing the app's link | **Open the link in Safari.** |
| 4–9 s | Tap **Share** (the square with the arrow). If the toolbar hides it, tap **•••** first | **Tap Share.** |
| 9–15 s | Scroll the sheet down, tap **Add to Home Screen** | **Add to Home Screen.** |
| 15–19 s | The name field reads "Platestep"; tap **Add** | **Keep the name. Tap Add.** |
| 19–25 s | The new icon on the Home Screen; tap it; the first screen opens | **Always open it from this icon.** |
| 25–30 s | Settings in the app, scrolled to **Export my data (backup as JSON)** | **Already have it from another link? Export a backup in Settings first.** |

**The text that goes with it** (for the install weekend):

> Here's a 30-second clip of installing Platestep on iPhone. Use Safari and the exact link I sent. If you already added it from a different link or before this weekend, **export a backup in Settings first** (Settings → Export my data), and only then remove the old icon and add the new one. On iPhone, removing a Home Screen app can delete its data, so the backup comes first, every time.

**Android** (no recording needed unless someone's stuck): Chrome → **⋮** → **Install app** (or **Add to Home screen**), as in §3.2. The same backup-first line applies to any reinstall.

**What the owner notes:** how many installed without help (the exit review's "unaided installs" count, §4), and which step anyone got stuck on.

## Sources

- [Florida Division of Corporations: file a Florida LLC (fees)](https://dos.fl.gov/sunbiz/start-business/efile/fl-llc/)
- [Florida Division of Corporations: fictitious name registration (fee, newspaper notice)](https://dos.fl.gov/sunbiz/start-business/efile/fl-fictitious-name-registration/)
- [Sunbiz search](https://dos.fl.gov/sunbiz/search/)
- [Florida Statutes §605.0207, effective date of a filed record](https://www.flsenate.gov/Laws/Statutes/2025/605.0207)
- [IRS: Get an employer identification number](https://www.irs.gov/businesses/small-businesses-self-employed/get-an-employer-identification-number)
- [Stripe: register](https://dashboard.stripe.com/register) and [Payment Links](https://docs.stripe.com/payment-links)
- [Buttondown pricing](https://buttondown.com/pricing) and [double opt-in](https://docs.buttondown.com/double-opt-in)
- Public profile pages: x.com, youtube.com, tiktok.com, instagram.com, threads.net and reddit.com, fetched 2026-12-06 (§7)
- Plan of record: `launch-checklist.md`, `marketing.md`, `pitch.md` (Owner's answers), `trial-paywall-2026-12.md` §5, `launch-copy/whats-free.md`, `store/screenshots.md`, `store/landing-page.md`, `store/launch-posts.md`, `llc-naming.md`, `slogan.md`
