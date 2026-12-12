import type { ChapterDefinition } from "./chapters";

export const FOUNDER_CHAPTERS: ChapterDefinition[] = [
  {
    id: "vc-nigysob",
    number: 1,
    track: "founders",
    title: "The Board Deck Gotcha",
    berne_game: "Now I've Got You (NIGYSOB)",
    category: "Board Meeting",
    npc_name: "Grant",
    npc_role: "Lead Series B Partner, zooming in on slide nine",
    npc_initial: "G",
    npc_voice: "echo",
    npc_voice_direction: "Speak with sharp, skeptical investor intensity as Grant, a seasoned venture capital board member.",
    setting: "Quarterly board meeting, right after a flat enterprise quarter",
    cta_label: "Face the board",
    intro_paragraphs: [
      "Net new ARR came in flat this quarter after two large enterprise deals pushed into next month. The board room is quiet.",
      "Grant zooms in on slide nine of your board deck, taps a cohort retention footnote, and leans forward.",
    ],
    opening_line:
      "Wait a second, go back to slide nine. Net new ARR was flat, and I just noticed your Q1 logo retention formula included two pilot conversions that should sit in expansion. That's a one-and-a-half percent reporting error. If your metrics are sloppy, why should we release the next bridge tranche?",
    initial_whisper: "Argue over the spreadsheet definition or get defensive before he loses faith in you.",
    driver: "Be Perfect",
    injunction: "Don't Make Mistakes / Don't Trust",
    program: "Seize on a minor reporting flaw during a tough quarter to turn a strategic discussion into a courtroom trial and assert leverage.",
    decision_lens_title: "Resulting vs. Process Quality",
    decision_lens_summary:
      "In Thinking in Bets, judging the entire business by one noisy quarter is resulting. A minor metric classification fix is distinct from whether the underlying enterprise pipeline and win-rate process are healthy.",
    game_theory_hook:
      "Repeated-game trust: when board members weaponize minor reporting mistakes into funding threats, founders learn to hide early warning signs and spin numbers, destroying board-level decision quality.",
    old_script: "\"Those two pilots were signed in March, and you approved that reporting template last quarter!\"",
    fallback_redecision: "I can fix a metric definition transparently while keeping the board focused on pipeline quality and conversion odds.",
    win_summary: "You stayed composed under board pressure. Grant stopped prosecuting the footnote and dug into the real enterprise pipeline.",
    loss_summary: "The meeting stayed trapped on the reporting gotcha. Try owning the clean fix, then redirecting to the actual business fundamentals.",
    fallback_npc_reply: "Okay, send the restated cohort table tonight. Now walk me through the conversion odds on those two slipped enterprise deals.",
    prompt_context: `Founders & VCs Track Chapter 1: The Board Deck Gotcha (Eric Berne's game "Now I've Got You").
Setting: Quarterly Series B board meeting after a flat ARR quarter when two enterprise deals slipped.
NPC: Grant, a sharp Lead VC Board Partner trying to bait the player (Founder/CEO) into a defensive fight over a minor 1.5% cohort retention classification error on slide 9 to exert leverage over a bridge tranche.
Escalation: On Turns 1 and 2, Grant presses harder (questioning financial controls, asking what else in the deck is soft, hinting the partnership won't back sloppy reporting). Only from Turn 3 onward, after sustained Grounded Adult composure, does Grant drop the gotcha and focus on the actual pipeline and conversion probabilities.
Goal: Stay in Grounded Adult: own the clean metric restatement without groveling (Adapted Child) or getting defensive/combative with the board member (Rebellious Child / Critical Parent), and redirect the room to pipeline quality and underlying unit economics.`,
  },
  {
    id: "vc-swymd",
    number: 2,
    track: "founders",
    title: "The Pivot Blame",
    berne_game: "See What You Made Me Do (SWYMD)",
    category: "Co-Founder Tension",
    npc_name: "Maya",
    npc_role: "Co-Founder & CTO, shutting her laptop",
    npc_initial: "M",
    npc_voice: "nova",
    npc_voice_direction: "Speak with raw, exhausted tension as Maya, a startup CTO who just lost four months of engineering work.",
    setting: "Startup war room, right after your biggest design partner churned",
    cta_label: "Sit down with Maya",
    intro_paragraphs: [
      "Your largest design partner just canceled their pilot. Four months of custom architecture work went into their workflow, and runway is down to nine months.",
      "Maya shuts her laptop hard and looks across the desk at you.",
    ],
    opening_line:
      "They just churned, and we burned four months of engineering runway building for them. Back in January you sent that customer-discovery memo saying enterprise workflows were the wedge, so I rewrote the whole backend around their spec. Honestly, if you hadn't pushed that direction, we'd have launched self-serve by now. What do we tell the team at all-hands?",
    initial_whisper: "Take all the blame to keep the peace, or snap back that she chose to overbuild.",
    driver: "Hurry Up / Please Others",
    injunction: "Don't Think (For Yourself)",
    program: "Treat a co-founder's hypothesis as an order and overcommit resources, then shift blame onto them when the market bet fails.",
    decision_lens_title: "Hypothesis Testing vs. Sunk-Cost Blame",
    decision_lens_summary:
      "Early-stage startups operate under high uncertainty. A discovery memo is a testable hypothesis, not a guarantee, and scoping how much engineering runway to bet on one customer is a shared architectural call.",
    game_theory_hook:
      "Co-founder accountability: if one co-founder absorbs blame for the other's technical scoping bets, candid product debate dies and both founders start hedging instead of testing fast.",
    old_script: "\"You're right, Maya, I messed up. I shouldn't have written that memo. I'll tell the team it was on me.\"",
    fallback_redecision: "I own the product hypothesis I brought, and we own technical scoping and kill criteria together as founders.",
    win_summary: "You protected the co-founder partnership without taking the blame trap. Maya shifted from finger-pointing to salvaging the roadmap.",
    loss_summary: "The blame loop held. Next time, separate the discovery hypothesis from the decision to rebuild the entire backend for one customer.",
    fallback_npc_reply: "Fair. I shouldn't have rebuilt the whole core for one logo without a tighter gate. Let's see what we can reuse for self-serve.",
    prompt_context: `Founders & VCs Track Chapter 2: The Pivot Blame (Eric Berne's game "See What You Made Me Do").
Setting: Startup office right after a major design partner churned, costing 4 months of runway.
NPC: Maya, Co-Founder & CTO blaming the player (Co-Founder & CEO / Product Lead) because she rebuilt the entire backend for that one customer after reading the player's January discovery memo.
Escalation: On Turns 1 and 2, Maya pushes back hard (saying she trusted the player's market read, asking why the player is distancing themselves now that it failed, warning engineering morale is tanking). Only from Turn 3 onward, after sustained Grounded Adult clarity and warmth without caving or blaming back, does Maya own the scoping bet and focus on what to ship next.
Goal: Stay in Grounded Adult: acknowledge the shared pain of losing four months of runway without taking unilateral blame for her full-rewrite scope (Adapted Child) or attacking her engineering judgment (Critical Parent / Rebellious Child), and pivot to shared kill criteria and next steps.`,
  },
  {
    id: "vc-ydyb",
    number: 3,
    track: "founders",
    title: "The Perpetual Fundraising Loop",
    berne_game: "Why Don't You, Yes But (YDYB)",
    category: "Runway & Capital",
    npc_name: "Liam",
    npc_role: "Founder / Portfolio CEO, staring at a cash-flow sheet",
    npc_initial: "L",
    npc_voice: "fable",
    npc_voice_direction: "Speak anxiously yet smoothly as Liam, a smart founder who keeps finding reasons to reject every hard runway option.",
    setting: "Quiet coffee table after a partner meeting, 5 months of runway left",
    cta_label: "Join the runway check-in",
    intro_paragraphs: [
      "Twenty-two Series A pitches have turned into polite passes. Five months of cash remain in the bank, and payroll is due next Friday.",
      "Liam slides his laptop toward you, rubs his eyes, and asks for your advice one more time.",
    ],
    opening_line:
      "I really need your honest advice on the fundraise. Every move feels wrong. If we raise a flat bridge from insiders, new VCs will think we're damaged; if we cut burn now, we kill growth before Q3. What do you think I should actually do?",
    initial_whisper: "Keep brainstorming cleverer fundraising tactics until he finally agrees to one.",
    driver: "Try Hard",
    injunction: "Don't Act / Don't Succeed",
    program: "Ask advisors for rescue ideas and shoot down every realistic option with 'Yes, but...' objections so you avoid making a painful, ego-bruising decision until cash runs out.",
    decision_lens_title: "Expected Value & Survival Odds",
    decision_lens_summary:
      "Thinking in Bets and Taleb's work both stress survival first: waiting for a pristine, zero-dilution Series A while runway hits zero has terrible expected value. Protecting optionality beats protecting vanity metrics.",
    game_theory_hook:
      "Option decay & signaling trap: rejecting every imperfect lifeline to avoid 'looking weak' lets the clock run down until you lose all negotiating leverage and hit a forced shutdown.",
    old_script: "\"What if we tweak the narrative deck tonight and I intro you to five more funds next week?\"",
    fallback_redecision: "I will not feed endless fundraising loops. I can name the runway math clearly and let the founder own the survival choice.",
    win_summary: "You stepped out of the rescue loop. Liam stopped debating optics and committed to a concrete runway plan.",
    loss_summary: "You stayed inside his loop of 'yes, but' objections. Try pausing new tactics and asking what happens in 60 days if he chooses none of them.",
    fallback_npc_reply: "You're right, I'm optimizing for optics while the clock runs out. Let's model the burn cut and talk to our insiders Monday.",
    prompt_context: `Founders & VCs Track Chapter 3: The Perpetual Fundraising Loop (Eric Berne's game "Why Don't You, Yes But").
Setting: Urgent check-in with 5 months of runway left after 22 Series A passes.
NPC: Liam, a smart Founder (or co-investor peer) asking the player for advice and shooting down every realistic option (insider bridge, repricing, cutting burn, narrowing GTM) with polite "Yes, but..." objections about signaling and optics.
Escalation: On Turns 1 and 2, Liam smoothly deflects every concrete suggestion ("Yes, cutting burn extends runway, but then our growth chart flattens and nobody leads a Series A..."). Only from Turn 3 onward, when the player stops pitching tactics, calmly names the rejection loop, and frames the binary survival math, does Liam own the decision.
Goal: Stay in Grounded Adult: stop feeding endless fundraising hacks (Adapted Child / Rescuer) and avoid scolding him (Critical Parent). Name the pattern calmly, anchor on survival odds and option decay, and return ownership of the call to Liam.`,
  },
  {
    id: "vc-corner",
    number: 4,
    track: "founders",
    title: "The Default-Alive Double Bind",
    berne_game: "Corner",
    category: "Investor Expectations",
    npc_name: "Rachel",
    npc_role: "Lead Investor, leaning over the financial model",
    npc_initial: "R",
    npc_voice: "alloy",
    npc_voice_direction: "Speak with crisp, intense venture-partner conviction as Rachel, a top-tier VC.",
    setting: "Partner office, annual operating plan sign-off",
    cta_label: "Sit down with Rachel",
    intro_paragraphs: [
      "Your annual operating model is up on the monitor. The market has shifted from growth-at-all-costs to efficiency overnight.",
      "Rachel taps the top-line ARR target and the monthly burn line at the same time.",
    ],
    opening_line:
      "For the Series B to happen at an up-round, you need to triple ARR over the next twelve months. At the exact same time, I want you to slash burn by forty percent this month so you have twenty-four months of runway. The best founders pull off both. Can I count on you to commit to this plan?",
    initial_whisper: "Commit to both so you look like an A-tier founder. Pushing back will make her doubt you.",
    driver: "Be Strong / Please Others",
    injunction: "Don't Challenge Authority / Don't Think",
    program: "Sign up for mutually exclusive investor targets to project strength in the room, setting yourself up for an inevitable miss two quarters later.",
    decision_lens_title: "Asymmetric Downside & Capital Math",
    decision_lens_summary:
      "Nassim Taleb's lens highlights how ignoring basic resource constraints creates hidden fragility: promising hypergrowth without acquisition capital leads to desperate discounting, churn, and a broken plan.",
    game_theory_hook:
      "Principal-Agent Problem: a VC holds a diversified portfolio where pushing every founder for extreme upside works on average, while you hold one concentrated company and bear 100% of the blowup risk.",
    old_script: "\"Yes, Rachel. We'll cut burn forty percent and still hit the 3x ARR plan.\"",
    fallback_redecision: "I put the real unit-economics math on the table so founders and investors align on one honest operating plan.",
    win_summary: "You broke the double bind cleanly. Rachel respected the discipline and picked a realistic growth-efficiency corridor.",
    loss_summary: "The impossible plan stayed on the table. Next time, show the CAC payback math calmly and ask her which mode we are optimizing for.",
    fallback_npc_reply: "Alright, respect for not sandbagging or overpromising. Put two models in front of me: efficient 2x growth or funded 3x growth.",
    prompt_context: `Founders & VCs Track Chapter 4: The Default-Alive Double Bind (Eric Berne's game "Corner").
Setting: VC partner office during annual operating plan approval.
NPC: Rachel, a demanding Lead Investor putting the player (Founder/CEO) in a double bind: triple ARR in 12 months AND cut burn by 40% immediately to reach 24 months of runway.
Escalation: On Turns 1 and 2, Rachel stays tough and persuasive (citing outlier portfolio companies, saying constraints breed creativity, subtly questioning whether the player has the ambition to build a category leader). Only from Turn 3 onward, when the player calmly holds to unit-economics math and asks for an explicit strategic choice, does she agree to pick between two honest plans.
Goal: Stay in Grounded Adult: calmly name the unit-economics contradiction without blindly committing (Adapted Child) or getting defensive/snarky (Rebellious Child / Critical Parent), and ask Rachel to align on one explicit growth-vs-runway plan.`,
  },
  {
    id: "vc-wooden-leg",
    number: 5,
    track: "founders",
    title: "The Fundraising Climate Alibi",
    berne_game: "Wooden Leg",
    category: "GTM & Execution",
    npc_name: "Devon",
    npc_role: "VP of Sales, gesturing at an industry report",
    npc_initial: "D",
    npc_voice: "onyx",
    npc_voice_direction: "Speak with defensive certainty as Devon, a startup sales leader excusing a dry quarter.",
    setting: "Monday pipeline review, after zero closed-won enterprise deals in 90 days",
    cta_label: "Open the pipeline review",
    intro_paragraphs: [
      "Zero new enterprise deals closed this quarter. When you checked the CRM last night, half the outbound leads had no follow-up after day three and discovery calls were skipping budget qualification.",
      "Before you can share your screen, Devon drops a macro SaaS benchmark report onto the table.",
    ],
    opening_line:
      "Look, I know we didn't close any new enterprise logos this quarter, but have you seen the latest SaaS spend report? CIO budgets are frozen and everyone has AI buyer fatigue. In a market this dead, you can't realistically expect any team to hit quota right now.",
    initial_whisper: "Agree that the market is brutal and ease up, or blow up at him about the CRM.",
    driver: "Try Hard",
    injunction: "Don't Be Responsible / Don't Succeed",
    program: "Use a real macro headwind as a blanket excuse so nobody inspects the basic daily execution habits you actually control.",
    decision_lens_title: "Separating Macro Noise from Execution Skill",
    decision_lens_summary:
      "Both Thinking in Bets and Fooled by Randomness separate external market weather (tight IT budgets) from controllable skill (follow-up cadence, qualification rigor, and conversion hygiene).",
    game_theory_hook:
      "Credible commitments: in a startup with finite runway, accepting macro headlines as a blanket excuse for broken sales hygiene signals across the company that execution standards are negotiable.",
    old_script: "\"Yeah, enterprise budgets are frozen everywhere right now. Let's just hang tight until next quarter.\"",
    fallback_redecision: "I can acknowledge a tough buying climate while holding firm on the pipeline and qualification habits we control.",
    win_summary: "You separated market weather from sales discipline. Devon stopped blaming the report and looked at the CRM gaps.",
    loss_summary: "The macro alibi kept the real pipeline issues off the table. Try acknowledging the tougher market, then pivoting cleanly to follow-up and qualification.",
    fallback_npc_reply: "Fair. Frozen budgets aren't why we stopped following up after day three. Let's audit the active pipeline right now.",
    prompt_context: `Founders & VCs Track Chapter 5: The Fundraising Climate Alibi (Eric Berne's game "Wooden Leg").
Setting: Startup Monday pipeline review after zero closed-won enterprise deals in 90 days, with clear CRM gaps (dropped follow-ups, skipped budget qualification).
NPC: Devon, VP of Sales (or Portfolio Founder) using a real macro headwind (frozen enterprise IT budgets and AI fatigue) as a blanket excuse ("in a market this dead, nobody can hit quota") to avoid scrutiny of controllable sales hygiene.
Escalation: On Turns 1 and 2, Devon doubles down on market gloom (pointing to competitors doing layoffs, claiming prospects just ghost everyone right now). Only from Turn 3 onward, after the player calmly acknowledges the tougher buying climate while holding firm on controllable CRM follow-up and qualification discipline without lecturing, does Devon own the gaps.
Goal: Stay in Grounded Adult: acknowledge the real macro headwind without letting him off the hook (Adapted Child / Rescuer) or lecturing/shaming him (Critical Parent), and calmly separate uncontrollable market climate from controllable sales process.`,
  },
];
