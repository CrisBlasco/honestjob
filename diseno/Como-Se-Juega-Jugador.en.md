# How to Play — An Honest Job

> **EN mirror version.** This is the English counterpart of `./Como-Se-Juega-Jugador.md` (Spanish), which is
> the **source of truth** — its mechanics and figures were **verified against the implemented code**
> (`packages/rules`, the game engine). This file mirrors it **section by section**: same titles, same order,
> same two layers per mechanic, same tables, same cheat sheet. If anything ever diverges, the Spanish file
> wins and this one must be re-synced. Do not change mechanics here — translate only.

> **For players.** Explains **every mechanic** in the game, one by one.
>
> Each mechanic has **two layers**:
> - **🎭 In the hideout** — **The Fence** tells it to you, inside the story (the crew, the nightly jobs, the
>   common loot, the vultures skimming off the top). It's there to set the mood.
> - **🎮 What it does** — plain and straight: what effect it has on the game and what's good for you.
>
> Built for mobile: short sections, read it at a glance. It gives away no one's role: you all read the same
> thing.
>
> **Source of truth:** the mechanics and figures in this text have been **verified against the implemented
> code** (`packages/rules`, the game engine), in case the design docs in `../ideation/` had fallen out of
> date. Narrative design and voice in `./Voz-El-Perista.md`. Date: 2026-10-30.

---

## What this is about

> *"I've got a job. A crew, a haul, and someone who's going to skim. You're a crew of elite thieves: every
> night you pull a job and whatever you lift goes into a common box. You'll split it when the plan pays
> off… if you make it there. Because among you there's someone dipping into every job and, when the moment
> comes, thinking about selling you to the cops. Some of you play with honor. Others play to keep your
> share. Good luck telling them apart."* — The Fence

This is a game of **heists, lies and deduction** for 5 to 20 players, **turn-based** (not real-time: you
drop in when you can). There are two hidden sides: **Loyals** and **Vultures**. And there are two things to
chase: **winning the game** and **walking away rich**. They don't always go together.

---

## 1. The two sides and the goal

### 🎭 In the hideout
> *"Almost all of you are honest thieves: you want to split the box with honor, the moment you figure out who's
> been pocketing your share. But hidden among you are a few **vultures**. They skim off the haul for their own
> pocket and, when the hour comes, they mean to rat out the loyal ones and vanish with the lot. Even they aren't
> entirely sure they can trust each other."*

### 🎮 What it does
- At the start, the Fence deals you a side **in secret**: **Loyal** or **Vulture**.
- **If you're Loyal** (the majority): you don't know who's who. Your job is to **find the vultures and throw
  them out** before they sell you off.
- **If you're a Vulture** (the hidden minority): you know the other vultures and you talk in a **secret
  channel**. You steal from the common box and rat loyals out to the police.
- **The number of vultures** depends on the size of the crew: usually **1** in small groups, rising slowly in
  big ones.
- **The Fence** is the system: it keeps the books, calls the results and enforces the rules. It's impartial
  and never leaks what it shouldn't.

**What's good for you:** if you draw vulture, steal **smart**. If you draw loyal, play **detective**: watch,
connect the dots and vote well.

---

## 2. The rhythm: night and day

### 🎭 In the hideout
> *"It's played in phases, not all at once. Night falls: you study the blueprint and pull the job. Dawn breaks:
> we count the dead and settle the score. And again. Drop in when you can, do your bit, and I'll move things
> along when everyone's in or time runs out."*

### 🎮 What it does
The game runs in **rounds**. Each round has two windows: **NIGHT** and **DAY**, always in this order:

```
🌙 NIGHT  1. The recon (The Blueprint)   → you prep the job (trivia)
          2. The Vault                   → you pull the job (vultures decide how much to skim)
          3. The tip-off                 → the vultures hand a loyal to the cops

☀️ DAY    4. Daybreak                     → we count what happened last night
          5. The Reckoning               → you debate and vote on who to throw out
```

And around again, until one side wins.

- The **length of each window** is set by the host: from **a quarter of an hour** (play straight through one
  evening) to **a couple of days** (play "bit by bit").
- **The recon** has its own short clock; the rest of the plays you make whenever you like within the window.
- If you don't drop in on time, you don't block the group: the Fence moves on anyway.

**What's good for you:** drop in as soon as you can so you don't miss your play. The **board** can be checked
any time, day or night.

---

## 3. The recon — "The Blueprint" (the trivia)

### 🎭 In the hideout
> *"Before you force anything, the blueprint. You study the place: who comes and goes, the slip-ups, the best
> way out. If you know the house, the job goes clean and you bring back more. And if a vulture dips in, you'll
> know exactly how much they took. Go in blind… and you rob in the dark, and someone will be grateful for it."*

### 🎮 What it does
A **trivia** about the site of the job. **Everyone** answers, loyals and vultures alike. The better you all do
**together**, the better **three things** get that night:

1. **More money comes in** on the job (a better plan pays off more loot).
2. **Cuts show up better.** With a good plan, the Fence knows *exactly* how much the job should bring in, so any
   theft **stands out**. With a sloppy plan, the vault goes **"blind"** and thefts hide in the noise.
3. **An alibi can turn up** (see §9).

Two warnings:
- **It's the whole crew's result that counts, not yours alone.** One vulture flunking on purpose **isn't enough**
  to leave the vault blind: you'd need loyals flunking too.
- **Who wants what:** everyone benefits from more loot and an alibi. But vultures **don't** want it clear how much
  is in the vault. They have to choose between answering well (more loot, more alibi) or badly (hiding what they
  skim).

**What's good for you:** if you're loyal, **put in the effort**. It's not just about the money: answering well
**makes you a better detective**, because it exposes the cuts.

**Some nights there's no blueprint: you crack the alarm ("The Combination").** If the host picked it (or the
room is on "Mixed" and that night draws it), instead of the trivia each of you cracks **your own code** of 4
digits from 0 to 9 (no repeats) in **60 seconds** and at most **8 tries**. After each try, every box tells you
whether the digit **goes there** ✅, **is in another position** ↔ or **isn't in the code** ✗. The fewer tries,
the better it counts for the crew: 4 or fewer is worth a 5/5 Blueprint, 5 a 4/5… and unsolved, 0. Everything
else (loot, clear or blind vault, alibi) works the same.

**Other nights you rehearse the getaway ("The Getaway").** Instead of the trivia, each of you drives **your
own road** with 3 lanes: the car speeds up on its own (up to a limit) and you steer left and right with ◀ ▶
to dodge the police barriers. There are **5 checkpoints**: each one you pass counts as a correct answer (5
checkpoints = a 5/5 Blueprint). **One crash and it's over**, and there's no pausing. Everything else works the
same.

---

## 4. The Vault (the job) and the cut

### 🎭 In the hideout
> *"Night falls, the box is waiting. Everyone drops in the hideout what they lifted. If you're loyal, you drop it
> all — you're one of the honest ones, right? If you're a vulture… take yours, and whatever else you can. Every
> extra coin leaves a smell. Whatever's missing against what was expected is, exactly, what someone pocketed: the
> crime scene you'll study at dawn."*

### 🎮 What it does
Each thief **puts in their share** of the job. **The box always opens and pays out something**: there's nothing
to "beat" and no way to fail the job.

- **If you're loyal:** you decide nothing. You put in your whole share and confirm. (If you don't drop in on
  time, the Fence puts it in for you: you never wreck the job out of carelessness.)
- **If you're a vulture:** on top of that you use your **cut dial** to decide **how much you keep**, from **0 up
  to the allowed cap**. What you skim comes out of the common loot and goes into your private **stash**.

**Whatever's missing** on the job against what was expected is, exactly, **what got skimmed that night**. That's
the crew's first clue.

**What's good for you:** if you're a vulture, the **money you keep is yours no matter what** (see §5), but the
more you steal, **the more of a trail you leave** (see §6 and §7). If you're loyal, look hard at the shortfall at
dawn: it tells you *how much* they stole (even if not yet *who*).

---

## 5. The two money bags: loot and stash

### 🎭 In the hideout
> *"There are two pockets. The haul: the common box, which grows every night and gets split at the end among the
> winners. And the stash: the vulture's private cut. The stash is safe money — you walk away with it even if your
> side loses — but it comes out of everyone's haul and leaves a mark. There's no honor even among thieves: the
> vulture who overreaches is stealing from their own partners too."*

### 🎮 What it does
- **The loot** (the common box) grows with each job and **is split at the end only among the winning side** (see
  §15).
- **The stash** (your cut) is held only by the vulture. It's **safe money: you keep it even if you lose**… but it
  **comes out of everyone's loot** and **leaves a trail**.

This creates **the vulture's dilemma**, the heart of the game:

| Your play (vulture) | The sure thing | The possible thing | The risk |
|---|---|---|---|
| **Skim** | A guaranteed pinch, no matter what | — | You leave prints and shrink the loot |
| **Don't skim and bet** | Nothing | A share of the **whole loot** | You have to **survive** to the end |

It's **a bird in the hand or two in the bush**. You can even "play to lose": skim on the safe side and ignore the
rest. But careful, even then you're not entirely safe (see §6).

**What's good for you:** there's no single answer — that's the whole point. Stealing a little and going for the
loot, or stealing on the safe side and taking the risk, come out **about even**. Pick your style.

---

## 6. The Informant and "heat" (how you get caught for stealing) — **key**

### 🎭 In the hideout
> *"There's a snitch in the city. Doesn't know who you are… but smells the money. Every time you skim you leave a
> hot trail, and the more you steal, the stronger it reeks. Every night the informant rolls the dice: the hotter
> you are, the easier it is for them to sing your name. If they do, the cops nab you and the whole world finds
> out. The good news? The trail cools if you lie low: one night touching nothing and the smell drops. But a big
> score stinks for days."*

### 🎮 What it does
This is **the most important mechanic to understand**. Skimming **always** exposes you to the informant, even if
no one in the crew notices your theft.

- Every time you steal you build up **"heat"** (proportional to how much you stole that night).
- Each night, after the job, a **"die is rolled"** for each vulture: **the more heat you have, the more likely
  the informant rats you out**.
- If you're hit, the tip-off is **automatic and public**: **you're arrested and everyone finds out** at dawn. If
  you're caught, it becomes known you **were a vulture**.

The important thing about **heat** (read this well):
- **Heat is RECENT, not lifelong.** Skimming raises it; **one night without stealing anything cools it** (drops
  roughly by half). If you lie low for two nights, it drops much further.
- **Stolen money never goes down** — that's yours. All that cools is the **trail**.
- **There's no 100%-safe cut.** Even if the vault is "blind" and your partners can't deduce you, the informant's
  die **still counts your heat**. An invisible theft can still catch you.
- **You'll see your own probability** of getting caught: in the Vault, a meter for the **informant's nose** next
  to your **accumulated heat**. The meter **rises** as you build heat by skimming and **falls** when you lie low
  (a reminder that, if you lie low, it cools).
- If the informant bags someone that day, **there's no vote that day** (see §10): the cops already took one.

**What's good for you (vulture):** **steal smart.** A big score leaves you reeking for several nights; if you pull
one, think about **cooling off** afterward (quiet nights) to bring the risk down. Whoever overreaches night after
night, falls. **For the loyal:** when the informant bags someone, you get a **confirmed vulture for free** — use
it to cross-check who was close to that person.

---

## 7. How your partners deduce you (the soft trail)

### 🎭 In the hideout
> *"The informant is one thing. Your partners, another. At dawn I call out how much the job fell short. I don't
> say who — you were all on the job — but the number talks. Cross it with the trivia, with how each of them voted,
> with who's been getting ratted out… and the net tightens. The more you skim, the louder my bell rings."*

### 🎮 What it does
Beyond the informant, skimming leaves a trail **that the other players deduce**:
- **The shortfall is public:** you'll all know that *someone* stole and *how much*. On its own it doesn't say
  **who** (you were all on the job).
- To finger the culprit, it's combined with: **how each person did in the recon**, the **voting history**, **who
  the vultures have been ratting out**, and **who contradicts themselves**.
- The more you steal, **the sharper** the clue the Fence drops.
- Remember: with a **good recon** the shortfall shows up fine and even a small theft surfaces; with a bad one, the
  vault goes **blind** and thefts hide.

**What's good for you:** as a loyal, the shortfall + the voting patterns are your best weapons. As a vulture, make
sure your theft doesn't stand out when the vault is clear.

---

## 8. The tip-off (the vultures hand over a loyal)

### 🎭 In the hideout
> *"A gathering of carrion. The vultures talk low, where the loyals can't hear, and they give a name to the cops.
> That night, one of the honest ones doesn't come home. That's how the carrion clears the table."*

### 🎮 What it does
Each night, the vultures gather in their **secret channel** and pick **one loyal** to **hand over to the police**.
That person **is arrested** and is out of the game (you'll learn it at dawn).

- It's the way vultures have of steadily **thinning the loyals out**.
- **Every fall reveals the side** at dawn. Since the tip-off always lands on a loyal, dawn will say *"was loyal"*.
- An arrested loyal **doesn't lose their share**: if the loyals **win in the end, they get paid all the same**
  (see §15).

**What's good for you:** as a vulture, rat out whoever's investigating you most. As a loyal, watch **who never gets
ratted out**: it could be a vulture protecting their own.

---

## 9. The alibi (gets you off the tip-off that night)

### 🎭 In the hideout
> *"Sometimes you've got a good excuse for that night. The cops knock on your door… and nobody's home. No one
> knows who has it or where it came from. You can brag about it, sure. Whether they believe you is your problem."*

### 🎮 What it does
The **alibi** protects you from the **tip-off** for one night.

- Every **correct recon answer is a ticket** (0 to 5; in The Combination, based on your tries; in The Getaway, one per checkpoint).
- Among **everyone** (vultures too!), **one** alibi for that night **is drawn by lot**: **the more tickets, the
  better your odds**. No one knows who got it. If nobody gets anything right, there's no alibi that night.
- Whoever holds it **can't be ratted out** that night. If the vultures try, **the tip-off fails and no one falls**:
  they see that *"he couldn't be pinned"* and the target learns **someone tried** (without knowing who).
- **Limits:** the alibi does **NOT** get you off the informant, **NOR** off the day's vote. And it's **not** made
  public: you can tell people, but they decide whether to believe you.


**What's good for you:** another reason to **nail the trivia**. And if you say they tried to rat you out but you had
an alibi, it might be true… or a bluff. Judge the credibility, not the word.

---

## 10. Daybreak (what gets told and what stays hidden)

### 🎭 In the hideout
> *"Dawn. Headcount. I count who's missing from the table and why. I count how much went into the box and how much
> fell short. What I don't count is what isn't public business: who's still what — that you figure out
> yourselves."*

### 🎮 What it does
At dawn, the Fence brings you up to speed on the **public** stuff:
- **Who fell last night and by which route:** tip-off from the vultures (the fallen was loyal) or a catch by the
  informant (the fallen was a vulture). **Every fall reveals the fallen one's side.**
- **How the job went:** how much came in and, above all, **whether money fell short** and how much. With a good
  recon, the number is sharp; with a bad one, it comes smudged ("blind").
- If the **informant** bagged someone, **there's no vote that day**.

**What does NOT get uncovered until the end:** the role of whoever's still alive, each person's exact thefts, and who
was the **Lookout** (see §11) — that only comes out in the dossier (§15).

**What's good for you:** daybreak is your **round of clues**. Note them down: shortfall, who fell, which side. It all
adds up for the vote.

---

## 11. The Lookout (a loyal who sees if you stole)

### 🎭 In the hideout
> *"Among the loyals there may be an extra pair of eyes: the lookout. Each night they pick one person and, when the
> sun comes up, they know whether that person dipped in. Gold-grade intel… if they can use it without giving
> themselves away. Because the one who knows too much disappears early."*

### 🎮 What it does
The **Lookout** is a secret **loyal role** the host enables. **Only in crews of 8 or more.**

- **At the start of the recon** each round, the Lookout picks **one person** to watch (can repeat).
- **After the job**, they find out **privately whether that person skimmed** that night.
  - If "skimmed" → guilty, a vulture.
  - If "didn't skim" → could be a loyal… or a vulture who didn't steal that night.
- No one knows who the Lookout is (it isn't even revealed if they fall: they show up only as "loyal"). It's
  uncovered in the final dossier.

**What's good for you (Lookout):** your intel is priceless, but if you blurt it out, the vultures rat you out.
Convince **without burning yourself**.

---

## 12. Recruitment (the last vulture's comeback play)

### 🎭 In the hideout
> *"You're on your own. The last of your kind. You can keep ratting people out… or tempt a loyal: buy their
> silence and bring them into the crew. An ally to survive, in exchange for half the loot. Up to you whether it's
> worth it."*

### 🎮 What it does
If the game **started with two or more vultures** and **only one is left alive**, that night the survivor can,
**instead of ratting someone out**, **offer a loyal to join the crew**. It's **optional** and **one-time use**.

- If the loyal **accepts**: they turn vulture (enter the secret channel, can skim). **No one falls that night.**
- If they **refuse** (or don't answer in time): they're **ratted out** and arrested… unless they hold an **alibi**
  that night. Even arrested, **if the loyals win they get their share**.
- **The price:** you go from one vulture to two, so **if you win, the loot is split between the two of you**.
- **One-time use:** once the offer is sent (accepted or not), it's spent for the rest of the game.

**Note:** if the game **started with a single vulture** (small groups), recruitment is **disabled** — it's a
comeback, not a starting advantage.

**What's good for you:** as a lone vulture, recruiting gives you an ally to survive, but you split the pie. As a
loyal being offered a way in… you decide what game you're playing.

---

## 13. The Reckoning (the day's vote)

### 🎭 In the hideout
> *"Cards on the table, face up. You talk, you accuse, you defend. And then you vote: who does the crew hand over?
> The vote is secret until I close the window… and then they all show at once. Whoever gets the most votes, out they
> go — and it'll be known which way they leaned. Here someone always falls. Silence won't save you."*

### 🎮 What it does
The crew debates and **votes on who to throw out**.

- **While it's being decided, the vote is secret.** When the window closes, **they all reveal at once**: you see who
  each person voted for **for real** (beyond whatever they said in the debate).
- The **most-voted one is out** and it's revealed whether they were **loyal** or **vulture**.
- **Tie:** if two or more get the same votes, **the cops take one at random** from among the tied. (And if no one
  votes, one falls at random from the whole crew.) **Someone always falls.**
- The voting history **stays consultable**: who each person votes with, round after round, is one of the best clues.

**What's good for you:** it's the loyals' **main weapon** — throw the vultures out before they sell you off. Vote
**while it's hot**, with last night's shortfall fresh, and watch the others' **voting patterns** (who always saves
whom).

---

## 14. How the game ends and who wins

### 🎭 In the hideout
> *"This ends one of three ways: when there isn't a single vulture left standing, when there isn't a single loyal
> left, or when only two of you remain. Then I open the cards and it's seen who was who."*

### 🎮 What it does
The game ends the moment **one** of these happens:

1. **No vulture is left** (you've arrested or thrown them all out) → **the Loyals win**.
2. **Everyone alive is a vulture** (no loyal is left) → **the Vultures win**.
3. **Only two players remain** → **the Vultures win** (if it didn't end earlier by condition 1 or 2, it means at
   least one of the two is a vulture).

> **Careful:** as long as some loyal remains and there are **more than two** alive, the game **goes on** even if the
> vultures are already the majority. It's on purpose: it gives them more nights to **skim and fatten their share**.

**What's good for you:** as a loyal, you have to **catch them all before the crew drops to two**. As a vulture, **just
surviving is enough** (one left standing).

---

## 15. The loot split and the ranking

### 🎭 In the hideout
> *"And here comes the moment of truth: I open the dossier. Who skimmed, how much, who faked it best and how much each
> one walks away with. The stashes are already cashed. Whatever loot is left goes to the winners — and not in equal
> shares: the best thief takes more."*

### 🎮 What it does
When it's over, the Fence **reveals every role** and divides up.

- **The stashes are already cashed** by whoever skimmed them, win or lose. (If the informant caught you, you lose **a
  portion** of the stash; if you were voted out, you keep it whole.)
- **Whatever common loot is left:**
  - **If the Loyals won:** **one half** is split **equally among all loyals** (including the arrested or thrown-out
    ones: being ratted out doesn't cost you your share). The **other half goes by merit**: how well you did in the
    recon and the **accuracy of your votes** (how many landed on a vulture). So the best detective takes more, but no
    one is left without their share. And **getting ratted out early doesn't penalize you**: what counts is how well you
    played, not how long you lasted.
  - **If any Vulture survives:** he or they take it (in equal shares if there are two). Caught vultures get no loot,
    only whatever's left of their stash.
- There's also an **individual scoreboard** (stash + your share of the loot) to see who was the best thief.

**What's good for you:** as a loyal, **play well the whole game**, don't just survive — merit (trivia + accurate
votes) raises your share. As a vulture, balance the stash you lock in against the shot at the loot.

---

## The game in three sentences

1. **The loot** is built by everyone each night and split at the end among the winners.
2. **Skimming** secures you a share (which comes out of everyone's loot), but the more you steal the more prints you
   leave, and if you overreach, **the informant rats you out**: you lose part of what you stole and any shot at the
   loot.
3. That's why **stealing little and going for the big loot** or **skimming on the safe side and risking getting
   caught** come out about even — and drawing **loyal** or **vulture** evens out in the long run.

---

## Quick cheat sheet (terms)

| Word | What it is |
|---|---|
| **Loot** | The common box; split at the end among the winning side. |
| **Stash** | Your private cut (vulture). Safe, but leaves a trail. |
| **Skim / cut** | Dipping into the job and keeping part of it. |
| **The Vault** | The night's job; everyone puts in their share. |
| **The Blueprint / recon** | The trivia that preps the job. |
| **Alibi** | Gets you off the tip-off that night (never off the informant or the vote). |
| **Tip-off** | Handing a loyal to the cops; they're arrested. |
| **The Informant** | The snitch who, the more you steal, the easier they rat you out. |
| **Heat** | Your recent theft trail; rises when you skim, falls if you lie low. |
| **The Lookout** | Loyal role that sees if someone skimmed (crews of 8+). |
| **Recruitment** | The last vulture offers a loyal to join, instead of ratting someone out. |
| **The Reckoning** | The day's vote to throw someone out. |
| **The Fence** | The system: keeps the books and divides up. |
| **Dossier** | The final report with the whole truth and the ranking. |
</content>
</invoke>
