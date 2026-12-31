# What's free (public copy for BIZ-18)

> Source: BIZ-27's paragraph (`planning/monetization-2026-11.md` §3.6), adopted by the owner on 2026-11-23 ("1-6 yes"), with the paid tier named **Platestep Plus** ("Call it Plus"). `{name}` is filled from `APP_NAME = 'Platestep'`. It replaces the 2026-11-07 paragraph, which the owner had approved for launch under D9(a) and which was never published. Marketing owns tone (marketing.md §2); this file owns the facts, and the facts must not drift.
>
> **Not legal advice.** This is a public consumer promise, so counsel should read it together with privacy.md before launch.

## The paragraph (use exactly this text)

> **Final, owner 2026-12-31.** The owner confirmed this text as final on 2026-12-31 (recorded in `pitch.md` → Owner's answers). It replaces the 2026-11-30 paragraph (updated 2026-12-24), which is kept below under "Superseded". It follows his answers of the same day: free once Plus starts are Strength & Size, Bodyweight, Mobility & Flexibility, every medically modified program and Senior Strength & Balance; the other 21 programs are in Plus; and Plus v1 is the program library alone, so the paragraph no longer promises coaching notes, AI without your own key or sync for Plus day. It keeps every rule in this file: no price, no currency symbol, no digit and no date; the safety clause; the coach sentence; free-for-need; the name Platestep Plus. Before any store listing, the clinician (BIZ-15) reads the clause naming the medically modified and senior programs, because store copy doesn't otherwise mention them (`store/app-store.md` §5). Counsel's read (O-7a, by Fri 5 Feb) is still due before BIZ-18 merges.

Platestep is free, with no ads, ever. Logging, your own routines, your history and charts, food and health tracking, safety guidance, backups and exports, and AI with your own key stay free forever. So do Strength & Size, Bodyweight, Mobility & Flexibility, every medically modified program and the senior program. We may fix or retire a feature for safety, but we will never put a free feature behind a payment. Later, an optional membership, Platestep Plus, will hold the rest of the program library, with a free trial and no card. If you train with Platestep before Plus starts, every built-in program stays free for you. Anyone who can't afford Plus can ask for a free membership, and a coach's clients keep all of this free.

### Superseded (2026-11-30 paragraph, updated 2026-12-24, kept as the record)

> **Updated 2026-12-24 (owner: "30 days"):** the trial was thirty days (spelled out: the paragraph carries no digits). **Rewritten 2026-11-30 (owner: "C"; `planning/trial-paywall-2026-12.md`, PR #307).**

> Platestep is free to log and to start, with no ads, ever. These stay free forever with no limits: logging, your own routines, your full history and charts, food logging, health tracking, safety guidance, backing up or exporting your data, and AI with your own key. Three starter programs stay free forever too, Strength & Size, Bodyweight, and Mobility & Flexibility, and so do every medically modified program and the senior program. We may fix or retire a feature for safety, but we will never put a free feature behind a payment. An optional membership, Platestep Plus, holds the rest of the built-in program library, which you can try free for thirty days without a card, plus new extras like coaching notes for your program, and later AI coaching without your own key and cloud sync. Anyone who trained with Platestep before Platestep Plus launched keeps every built-in program free, and gets a founding price on the extras for as long as they stay a member. Anyone who can't afford it can ask for a free membership. Coaches may one day pay to manage clients or sell programs they wrote; their clients keep everything listed above for free, along with the programs their coach gives them.

### Superseded (2026-11-23 paragraph, kept as the record)

> Platestep is free to use, with no ads, ever. Everything in the app when it launched stays free forever with no limits: logging, every built-in program with its progression, your full history and charts, food logging, health tracking, safety guidance, and backing up or exporting your data. We may fix or retire a feature for safety, but we will never put a free feature behind a payment. An optional membership, Platestep Plus, pays for Platestep's development and adds new extras on top, like coaching notes for your program, new programs before everyone else (they then join the free library), and later AI coaching without your own key and cloud sync. Anyone who trained with Platestep before Platestep Plus launched gets a founding price for as long as they stay a member, and anyone who can't afford it can ask for a free membership. Coaches may one day pay to manage clients or sell programs they wrote; their clients keep everything above for free.

## Where it goes

| Surface | Item | Note |
|---|---|---|
| Settings, near the privacy link | BIZ-18 | As a short note, `#whatsFreeNote`, under a "What's free" heading |
| `README.md`, "What's free" section | BIZ-18 | BIZ-18 criterion 2 requires the Settings note and the README paragraph to match exactly (after normalising whitespace). Paste it byte for byte. |
| Landing page | MKT-14 | Same paragraph |
| Store listing, long description | Phase 5 | Same paragraph, or the paragraph's first sentence plus a link to the landing page |
| Privacy page | BIZ-16 | One line linking here (business.md §3.4 names the privacy page as an announce surface) |

## Rules the text must keep (from BIZ-18, BIZ-27 and business.md §3)

1. **It contains no price, no currency symbol, no digit and no date** (BIZ-18 criterion 3). Prices live on the payment page and in the Platestep Plus section, never in this promise.
2. **The safety clause stays.** "We may fix or retire a feature for safety" is what keeps BL-35 (Neck Bridges replaced) and BIZ-15's clinical review from reading as a clawback.
3. **The coach sentence stays.** Without it, a paid coach program (BIZ-23, BIZ-24) would break the promise.
4. **It doesn't say "if it runs on your phone, it's free", "everything on your phone is free", "every built-in program is free" or "the whole app is free".** Since 2026-11-30 the library is in Platestep Plus, so none of these is true. Platestep Plus's on-device extras (BIZ-29) would make either line false. The floor is "everything in the app when it launched", plus anything safety-related. The final paragraph's "If you train with Platestep before Plus starts, every built-in program stays free for you" is the founding rule (hybrid C), limited to people who trained before Plus starts, so it isn't the unconditional line this rule rules out (owner, 2026-12-31).
7. **The free-for-need clause stays** (BIZ-31). "Anyone who can't afford it can ask for a free membership" is a promise the owner keeps by support email.
8. **The name is "Platestep Plus"** (owner, 2026-11-23). Don't call it "Pro", "Premium" or "Membership" in copy.
5. **It publishes at public launch (Phase 5), not before** (BIZ-18's owner recommendation). The founding price and the billing date go into What's New and the landing page at least 30 days before billing starts (business.md §3.4).
6. **It stays true in code.** BIZ-18a's `test-free-list-guard.js` keeps any lock, "Pro", "Premium", "Upgrade" or "Unlock" label out of the free areas on every build. BIZ-29 extends it to "Plus", "Platestep Plus" and "membership" outside the Plus section, with `#whatsFreeNote` allowlisted.

## A short version, for tight spaces only (optional; owner to approve)

> Free to log and to start, with no ads, ever. Logging, your data and three starter programs stay free forever; the rest of the program library is in Platestep Plus.

*(Superseded 2026-11-30: "Free to use, with no ads, ever. Everything in Platestep when it launched stays free forever, including every built-in program.")*

This shortens the paragraph and makes no new promise. Where a surface has room, use the full paragraph, because the short version leaves out the safety, Platestep Plus, free-for-need and coach clauses.
