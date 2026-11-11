# How to Play — An Honest Job

> **EN mirror version** of `./Como-Se-Juega-Jugador.md` (Spanish), which is the **source of truth**. Same
> sections, same order, same tables. If anything ever diverges, the Spanish file wins and this one must be
> re-synced. Do not change rules here — translate only. Domain terms follow the EN glossary in
> `./i18n-Strings.md §1` (the haul, stash, the Fence, the Roost, the File…).

> **For players.** First **the essentials** (sections 1–5, about 3 minutes): what it is, how to win, the
> phases, how you go down and how to find a vulture. Then **in depth** (section 6), each mechanic in more
> detail, and the **glossary** (section 7).
>
> - **Sections 1–5:** plain sentences, no metaphors. They are **the same texts you'll see in the app** (HUD
>   steps, phase cards, the knocked-out screen). Source: `./Explicar-El-Juego.md §3`.
> - **Section 6:** each mechanic in two layers: **🎭 In the hideout** (the Fence tells it, for atmosphere)
>   and **🎮 What it does** (plainly).
>
> It gives away no one's role: you all read the same thing. Amounts still being tuned are given
> qualitatively ("a part", "a bonus").
>
> Date: 2026-11-11 (new structure after the November playtest).

---

# The essentials

## 1. What it is

You're a crew of thieves: every night you pull a job and the money goes into a shared pot, **the haul**.
But some of you are **vultures**: they secretly skim from the pot and every night they hand one of you to
the cops. Every day you vote someone out: throw out every vulture and you win; if they last until only two
of you are left, they win.

> *Know Werewolf / Mafia? Vultures are the werewolves; the tip-off is their night kill and the vote is the
> village's. What's new: they also steal.*

- At the start, **the Fence** (the system that keeps the books and the rules) deals you a side **in
  secret**: **Loyal** (the majority) or **Vulture** (a hidden minority; how many is not announced).
- Loyals don't know who's who. Vultures know each other and talk in a secret chat.
- 5 to 20 players, **turn-based**: you don't need to be online at the same time; drop in whenever you can
  before the clock runs out.

---

## 2. How to win

| | **Loyals** (the majority) | **Vultures** (hidden minority) |
|---|---|---|
| **Win if…** | There are **no vultures** left in the crew. | Only **two** are left in the crew and one of them is a vulture (or there are no loyals left). |
| **Get paid** | The haul is split among **all loyals, including those knocked out**: half in equal shares and the other half by how well you played (correct answers in the prep and votes that landed on a vulture). Catch them fast and there's a bonus. | The haul, among the **vultures still in the crew**. |
| **Also** | — | Every vulture keeps **what they skimmed** (their stash), win or lose. If the Informant catches them, they lose part of it. |

**The countdown:** every round people go down (at night and during the day). The game ends as soon as one
of the two conditions is met. In the app you'll see it as: **"7 of you left · ends at 2"**.

---

## 3. The phases

A round has **two windows**, **night** and **day**, each with **one clock**. Inside the window, everyone
does their steps at their own pace. **The window closes when everyone has done their part or the clock runs
out**, and then everything is resolved at once. *(The host picks how long the clock is: from a short while
to play in one sitting, to days to play bit by bit.)*

```
ONE ROUND
🌙 NIGHT  (one clock)
   1. Prep      (Recon · The Combination · The Getaway)
   2. Heist     (The Vault)
   3. Tip-off   (The Roost)
   ⏱ At close: the job goes down and we learn who falls
        │
        ▼
☀️ DAY  (one clock)
   4. Results   (Daybreak)
   5. Vote      (The Reckoning)
   ⏱ At close: votes are revealed and whoever has the most is out
        │
        ▼
   ↻ another round, until one side wins
```

Each step has a **plain name** (the one in the app's top bar) and, in brackets, the **name of its screen**.

| # | Step (screen) | What happens | If you're loyal | If you're a vulture |
|---|---|---|---|---|
| 🌙 1 | **Prep** (Recon · The Combination · The Getaway) | A short mini-game the whole crew plays. | Do your best: the better the crew does, the **more money** the job brings in. Every correct answer is a ticket for tonight's **alibi**. *(Lookout: first you pick who to watch.)* | You play too. Failing on purpose hides how much you skim, but brings in less haul and shows on the Board. |
| 🌙 2 | **Heist** (The Vault) | Everyone puts in their part of the job. | You confirm your part. Nothing else to decide, but **meanwhile, the vultures decide who to tip off**: if they pick you, you fall when the night closes (unless you hold the alibi). | You choose **how much to skim**; it goes into your pocket (stash). The more you skim, and the more often, the likelier the Informant rats you out. |
| 🌙 3 | **Tip-off** (The Roost) | The vultures choose who to hand to the cops. | Nothing to do. **You may go down tonight**, unless you have the alibi. | You pick a loyal. *(If you're the last one, you may be able to recruit.)* |
| ☀️ 4 | **Results** (Daybreak) | The night is counted: how much money came in, how much was skimmed, **who fell and why**. | Read it: who fell and which side they were on. | Same, and check whether your skim showed. |
| ☀️ 5 | **Vote** (The Reckoning) | You debate in the chat and vote someone out. | Vote for whoever you think is a vulture. Watch who votes for whom. | Steer the votes away from you and yours. |

**The Lookout** (only in games of **8 or more players**, if the host turns it on): a secret loyal player
who picks someone to watch at the start of each night and learns at dawn whether they stole. More in 6.4.

**What happens at close**

- **Night:** the job goes down: the money's counted, the cops pick up whoever was tipped off (unless they
  have an alibi) and the Informant may catch a vulture.
- **Day:** votes are revealed: whoever has the most is out, and their side is shown. **If there's a tie**,
  it's drawn at random among the tied players. **If nobody votes**, it's drawn among everyone still in the
  crew. Someone always goes.

**If you don't act in time:** the prep counts as a fail; in the heist, the Fence puts in your part for you;
in the vote, you don't vote. You don't hold anyone up: the game moves on.

**Day without a vote:** if the Informant caught a vulture that night, there's no vote that day (one has
already gone).

---

## 4. How you go down

| How | When | Who | Can it be avoided | What's shown |
|---|---|---|---|---|
| **Tip-off** | When the night closes | Loyals only (the vultures pick) | With that night's **alibi** | At daybreak: who fell; they were loyal. If the alibi stopped it, nobody falls by tip-off that night and the target learns in private that someone tried. |
| **Informant** | When the night closes | Vultures only (a roll; likelier the more they've skimmed over recent nights) | By skimming less | At daybreak: who fell; they were a vulture. No vote that day. |
| **Vote** | When the day closes | Anyone | By convincing the crew | Who voted for whom, who fell and their side. |

**Each round** up to two can fall at night (one tip-off and one vulture caught) and one during the day.
**Every fall reveals the fallen player's side.**

**Recruitment** (rare): if the last vulture offers you to join and you say no (or don't answer), they tip
you off.

### What you get paid if you go down

Going down doesn't take you out of the accounts: when the game ends, you get paid according to your side.

| Who · how | What you get |
|---|---|
| **Loyal** (tipped off or voted out) | If the loyals throw out every vulture, **you get your share of the haul** just like those still in. |
| **Vulture · voted out** | You keep **everything you skimmed** (your stash), but the haul is no longer yours, whether or not your side wins. |
| **Vulture · caught by the Informant** | The cops keep **part of your stash** and the haul is no longer yours. |

You no longer vote, but you can check the Board and speak up in the general chat. At the end you'll see
**the File** with the whole truth.

---

## 5. How to find a vulture

The missing money only says **how much** was stolen, not **by whom**. To find a vulture, cross-check what's
public (it all stays on the **Board**):

- **The votes:** at the close of each day everyone sees who voted for whom. Whoever always saves the same
  person, or always votes for someone who turns out loyal, is a lead.
- **The tip-offs:** the vultures choose who to hand over. Who do they never touch?
- **The prep:** how each player did. Missing a lot can be carelessness… or a way to hide the stealing.
- **The falls:** every fallen player reveals their side. When a vulture falls, look at who was defending them.
- **The Lookout**, if there is one: they know whether someone stole, but they have to convince you without
  exposing themselves.

> 💬 **Use the chat in every phase.** The general chat is open all game, day and night (fallen players can
> write too). Share what you see, ask for explanations and agree before voting: if the votes are scattered,
> the vulture walks. *(The vultures also have their secret chat at night.)*

> 🎭 *"I call out what's public. The rest is up to you: who votes for whom, who gets taken at night, who
> says one thing and does another. Connect the dots."* — The Fence

---

# In depth

## 6. The mechanics, one by one

### 6.1 Haul and stash: the two money bags

#### 🎭 In the hideout
> *"There are two pockets. The haul: the shared pot, which grows every night and is split at the end among
> the winners. And the stash: the vulture's private cut. The stash is safe money, you keep it even if your
> side loses, but it comes out of everyone's haul. No honor among thieves: a vulture who overreaches is
> robbing their own partners too."*

#### 🎮 What it does
- **The haul** grows with every job and is split at the end **only among the winning side** (see 6.6).
- **The stash** belongs to vultures only: it's what they keep from the job (their **cut**). It's **safe
  money**: they keep it even if they lose (except the part the cops seize if the Informant catches them).
- **What the vultures skim comes out of everyone's haul.** At daybreak the **shortfall** is announced: the
  money missing from the pot compared to what should have come in. It's **money the crew loses**, and the
  reason to catch vultures as soon as possible. Note: it tells you **how much** was skimmed, not **who**
  (you were all on the job).
- If the prep went badly, the vault goes **blind**: you can't even tell exactly how much was skimmed.

**The vulture's dilemma**, the heart of the game:

| Your play (vulture) | The sure thing | The maybe | The risk |
|---|---|---|---|
| **Skim** | A guaranteed pinch, no matter what | — | You raise your heat (Informant) and shrink the haul you could win |
| **Don't skim and gamble** | Nothing | A share of the **whole haul** | You have to **stay in the crew** until the end |

**What's good for you:** there's no single answer. Skimming little and going for the haul, or skimming on
the safe side and taking the risk, come out about even. Pick your style.

---

### 6.2 The Informant and heat

#### 🎭 In the hideout
> *"There's a snitch in town. Doesn't know who you are… but smells money. Every time you skim you leave a
> warm trail, and the more you take, the stronger it smells. Every night the informant rolls the dice: the
> hotter you are, the likelier they sing your name. The good news? The trail cools if you lie low."*

#### 🎮 What it does
The **Informant** isn't a player: it's a roll the Fence makes **every night, for every vulture**.

- Each time you skim you build up **heat**, based on how much you skimmed that night.
- When the night closes, there's a roll for each vulture: **the more heat, the likelier the Informant rats
  them out**. If it hits, they fall, everyone sees they **were a vulture** and **there's no vote that day**.
- **Heat is recent:** a night without skimming **cools** it (it goes down). The skimmed money doesn't go
  down, only the trail.
- **No skim is 100% safe:** even if nobody in the crew notices, the roll counts your heat.
- In the Heist **you see your own risk**: a meter of the Informant's nose next to your heat. And if the roll
  nearly got you, the Fence warns you in private.
- If the Informant catches you, the cops keep **part of your stash** and you lose any shot at the haul.

**What's good for you (vulture):** skim smart. After a big job, consider a few quiet nights. **(Loyal):**
when the Informant catches someone, you have **a confirmed vulture**: look at who they voted with and who
they defended.

---

### 6.3 The alibi

#### 🎭 In the hideout
> *"Sometimes you've got a good excuse for the night. The cops knock on your door… and nobody's home. You
> can brag about it, sure. Getting them to believe you is your problem."*

#### 🎮 What it does
The **alibi** protects you from the **tip-off** for one night.

- **Every correct answer in the prep is a ticket** (in Recon, one per correct question; in The Combination,
  based on your tries; in The Getaway, one per checkpoint).
- **One** alibi is **drawn** among **everyone** (vultures too) for that night: more tickets, better odds. If
  nobody gets anything right, there's no alibi that night.
- Only **the holder** knows. It's not announced.
- If the vultures tip off whoever has the alibi, **the tip-off fails**: nobody falls by tip-off that night
  and the target learns in private that someone tried (without knowing who).
- It does **not** protect you from the Informant **or** the vote.

**What's good for you:** another reason to do the prep well. And if someone says "they tried to tip me off
but I had an alibi", it may be true… or a bluff.

---

### 6.4 The Lookout

#### 🎭 In the hideout
> *"Among the loyals there may be an extra pair of eyes: the lookout. Every night they pick someone and, when
> the sun comes up, they know whether that person dipped in. Golden information… if they can use it without
> giving themselves away."*

#### 🎮 What it does
The **Lookout** is a **loyal** with a secret power. The host turns it on, **only in crews of 8 or more**.

- **Before the Prep**, they pick **one person** to watch (repeats allowed).
- **At daybreak** they learn, in private, **whether that person skimmed** that night.
  - "Skimmed" → definitely a vulture.
  - "Didn't skim" → could be loyal… or a vulture who didn't skim that night.
- Nobody knows who the Lookout is. If they fall, they only show as "loyal"; it's revealed in the File.

**What's good for you (Lookout):** your info is gold, but if you blurt it out, the vultures tip you off.
Convince without burning yourself.

---

### 6.5 Recruitment

#### 🎭 In the hideout
> *"You're on your own. The last of your kind. You can keep tipping people off… or tempt a loyal: buy their
> silence and bring them into the flock. An ally to survive, at the price of splitting the haul."*

#### 🎮 What it does
Only if the game **started with more than one vulture** and **just one** is left: that night, **instead of
tipping someone off**, they can **offer a loyal to join**. It's optional and **one-use only** (spent once
the offer is sent).

- If the loyal **accepts**: they become a vulture (join the secret chat and can skim). Nobody falls by
  tip-off that night.
- If they **refuse** or **don't answer in time**: they're **tipped off**, unless they have the alibi. Even
  if they fall, if the loyals win they get their share.
- **The price:** if the vultures win, the haul is split between the two.

**What's good for you:** for the lone vulture, an ally buys time but splits the pie. For the tempted
loyal… you decide which game you're playing.

---

### 6.6 Splitting the haul

#### 🎭 In the hideout
> *"And here comes the moment of truth: I open the file. Who skimmed, how much, who faked it best and how
> much each one walks away with. The stashes are already paid. The haul goes to the winners, and not in
> equal shares: the best thief takes more."*

#### 🎮 What it does
When it's over, the Fence **reveals every role** and pays out.

- **If the loyals win:** the haul is split among **all loyals, including those knocked out**:
  - **half in equal shares**;
  - **the other half by merit**: your correct answers in the prep and your **vote accuracy** (how many of
    your votes landed on a vulture). Falling early doesn't sink you: what counts is how well you played,
    not how long you lasted.
  - **Clean-job bonus:** if you throw out every vulture, a bonus is added for the nights you saved.
    **The sooner, the bigger.**
- **If the vultures win:** the haul is split equally among the **vultures still in the crew**. Fallen
  vultures get no haul, only their stash.
- **Stashes** already belong to whoever skimmed them, win or lose (minus the part seized if the Informant
  caught them).
- **The File** shows what each player takes home (stash + haul): that's where you see who was the best
  thief.

**What's good for you (loyal):** play well the whole game, don't just survive: merit raises your share.

---

### 6.7 The prep mini-games

#### 🎭 In the hideout
> *"Before you force anything, the blueprint. You study the place, the alarm, the way out. If you know the
> house, the job goes clean and you bring back more. Go in blind… and you rob in the dark, and someone will
> be grateful for it."*

#### 🎮 What it does
Each night the Prep is **one** of these three mini-games (the host picks a fixed one or "Mixed", which draws
them). The whole crew plays, each on their own.

- **The Blueprint (Recon):** a file on the job's location that you study at your own pace and then **5
  questions** about it, against the clock.
- **The Combination:** you crack **your own code** of 4 digits (0 to 9, no repeats) against the clock and
  with a limited number of tries. After each try, every box tells you whether the digit **goes there** ✅,
  **is in another position** ↔ or **isn't in the code** ✗. The fewer tries, the better it counts for the
  crew.
- **The Getaway:** you drive **your own road** with 3 lanes and dodge the police barriers with ◀ ▶. There
  are **5 checkpoints**; each one you pass counts as a correct answer. **One crash and it's over**, and
  there's no pausing.

In all three, the result of **the whole crew** decides the same things:
1. **How much money the job brings in**: better prep, bigger haul.
2. **Whether the vault is clear or blind**: with good prep, the night's shortfall is known exactly; with
   bad prep, it's blurred.
3. **The alibi tickets** (see 6.3).

It's the whole crew's result that counts, not yours alone: one vulture failing on purpose **isn't enough**
to leave the vault blind. And **how each player did** stays on the Board.

---

# Reference

## 7. Glossary

| Word | What it is |
|---|---|
| **Crew** | All the players in the game. |
| **Loyal** | The majority side. Wins if no vultures are left. |
| **Vulture** | The hidden side. Skims from the haul and tips off loyals. |
| **The Fence** | The system: deals roles, keeps the books, closes the phases and pays out. |
| **The haul** | The shared pot; split at the end among the winning side. |
| **Stash** | What a vulture has skimmed. Theirs even if they lose (except what the cops seize). |
| **Skim / cut** | Stealing on the job / what you keep that night. |
| **Shortfall** | The money missing from the pot after the job: what was skimmed that night. |
| **Prep** (The Blueprint, The Combination, The Getaway) | The nightly mini-game; decides how much the job brings in and the alibi tickets. |
| **Heist** (The Vault) | Everyone puts in their part; vultures choose how much to skim. |
| **Blind** | The vault after a bad prep: you can't tell exactly how much was skimmed. |
| **Tip-off** (The Roost) | The vultures hand a loyal to the cops. |
| **Alibi** | Protects you from the tip-off that night (never from the Informant or the vote). |
| **The Informant** | The nightly roll that may rat out a vulture; likelier the more heat. |
| **Heat** | Your recent skimming trail; goes up when you skim, down if you skip a night. |
| **Results** (Daybreak) | The night's count: money, shortfall, who fell and why. |
| **Vote** (The Reckoning) | The day's vote to throw someone out; votes go public at close. |
| **The Lookout** | Secret loyal who learns whether the person they watch skimmed (crews of 8+). |
| **Recruitment** | The last vulture offers a loyal to join, instead of tipping someone off. |
| **The Board** | The screen with everything public: votes, falls, each night's results. |
| **Clean-job bonus** | Extra for the loyals if they throw out every vulture; bigger the sooner. |
| **The File** | The final report: every role, who skimmed how much and the payout. |
