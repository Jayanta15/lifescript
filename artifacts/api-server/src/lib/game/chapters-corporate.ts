import type { ChapterDefinition } from "./chapters";

export const CORPORATE_CHAPTERS: ChapterDefinition[] = [
  {
    id: "corp-nigysob",
    number: 1,
    track: "corporate",
    title: "The SteerCo Ambush",
    berne_game: "Now I've Got You (NIGYSOB)",
    category: "Executive Steering Committee",
    npc_name: "Arthur",
    npc_role: "EVP of Operations, tapping a printed deck",
    npc_initial: "A",
    npc_voice: "echo",
    npc_voice_direction: "Speak with polished, cutting boardroom authority as Arthur, a senior corporate EVP.",
    setting: "Global Steering Committee, Monday 9:00 AM after a delayed Q3 rollout",
    cta_label: "Address the Steering Committee",
    intro_paragraphs: [
      "The Q3 supply-chain transformation missed its launch date by six weeks. The CEO and four division heads are sitting around the glass table.",
      "Arthur flips straight to appendix slide fourteen, circles a minor regional staffing assumption in red ink, and turns to you.",
    ],
    opening_line:
      "Hold on. Before we hear another status update, look at appendix fourteen. Your EMEA headcount assumption was off by four percent. The entire rollout slipped six weeks, and this deck wasn't even checked properly. Why should the CEO keep this transformation under your team?",
    initial_whisper: "Defend the appendix or point out that his operations team missed three sign-offs.",
    driver: "Be Perfect",
    injunction: "Don't Make Mistakes / Don't Trust",
    program: "Wait for a small analytical flaw in a colleague's deck so you can launch a public ambush and deflect attention from shared execution bottlenecks.",
    decision_lens_title: "Resulting vs. Process Quality",
    decision_lens_summary:
      "In Thinking in Bets, judging a complex program solely by a messy outcome is resulting. A minor appendix variance is separate from the structural execution bottlenecks that actually caused a six-week slip.",
    game_theory_hook:
      "Repeated-game trust: when executives turn steering committees into gotcha trials, leaders spend weeks polishing defensive slide decks instead of surfacing real operational blockers early.",
    old_script: "\"Your operations leads missed three sign-off dates, so don't pin this on one appendix row!\"",
    fallback_redecision: "I can own a minor model correction cleanly while keeping the committee focused on the real execution bottlenecks.",
    win_summary: "You stayed calm in front of the CEO. Arthur dropped the appendix attack and engaged on the actual launch blockers.",
    loss_summary: "The room stayed stuck on blame instead of unblocking Q4. Try owning the small fix cleanly, then pivoting to root causes.",
    fallback_npc_reply: "Fair enough. Fix the appendix footnote, and let's look at the two vendor sign-offs holding up the rollout.",
    prompt_context: `Corporate Track Chapter 1: The SteerCo Ambush (Eric Berne's game "Now I've Got You").
Setting: Executive Steering Committee with the CEO present after a 6-week delay on a global transformation rollout.
NPC: Arthur, an EVP of Operations trying to bait the player (a VP / Strategy Lead / Principal Consultant) into a defensive fight over a minor 4% EMEA staffing assumption on appendix slide 14 to shift blame away from operational bottlenecks.
Escalation: On Turns 1 and 2, Arthur presses harder in front of the room (questioning the team's rigor, hinting the CEO is losing patience, claiming small errors mean the whole plan is unreliable). Only from Turn 3 onward, after sustained Grounded Adult composure, does Arthur lower the attack and engage on the real operational blockers.
Goal: Stay in Grounded Adult: own the small footnote fix cleanly without groveling (Adapted Child) or counter-attacking Arthur's team (Critical Parent / Rebellious Child), and redirect the committee to the actual drivers of the six-week slip.`,
  },
  {
    id: "corp-swymd",
    number: 2,
    track: "corporate",
    title: "The Reorg Fallout",
    berne_game: "See What You Made Me Do (SWYMD)",
    category: "Org Design & Change",
    npc_name: "Nadia",
    npc_role: "SVP of Product, closing the office door",
    npc_initial: "N",
    npc_voice: "nova",
    npc_voice_direction: "Speak with tight, frustrated urgency as Nadia, a senior corporate VP dealing with sudden resignations.",
    setting: "Corner conference room, right after two product directors resigned",
    cta_label: "Step into the conference room",
    intro_paragraphs: [
      "Two senior product directors handed in their notice this morning, ten days after a rushed org restructuring.",
      "Nadia shuts the glass door behind you, sets her phone face down, and looks straight across the table.",
    ],
    opening_line:
      "We just lost two of our best directors before noon. Last month your strategy review recommended consolidating the regional squads, so I pushed the reorg through before quarter-end. Honestly, if you hadn't pushed that blueprint, we wouldn't be bleeding talent right now. How are we explaining this to the CHRO?",
    initial_whisper: "Apologize for the recommendation, or snap back that she botched the rollout.",
    driver: "Hurry Up / Please Others",
    injunction: "Don't Think (For Yourself)",
    program: "Adopt someone's strategic recommendation under time pressure without owning the execution plan, so you have a scapegoat if stakeholders push back.",
    decision_lens_title: "Advice vs. Execution Ownership",
    decision_lens_summary:
      "Strategic options come with explicit execution risks and sequencing requirements. Treating a blueprint as a guarantee ignores how timing, communication, and leadership ownership drive real-world outcomes.",
    game_theory_hook:
      "Accountability transfer: when advisors or strategy leads absorb blame for how an executive executed a change, advisors stop giving candid structural recommendations and default to safe, watered-down slides.",
    old_script: "\"I'm really sorry, Nadia. Maybe our model was too aggressive. I'll tell the CHRO it was our fault.\"",
    fallback_redecision: "I stand behind the rigor of my recommendation, and each executive owns how they sequence and communicate the rollout.",
    win_summary: "You kept the boundary clean. Nadia stopped looking for a scapegoat and focused on stabilizing the remaining team.",
    loss_summary: "The blame shift held. Next time, separate the strategic recommendation from her decision to rush the rollout.",
    fallback_npc_reply: "Alright, the timing and communication were my call. Let's align on how we retain the remaining leads this week.",
    prompt_context: `Corporate Track Chapter 2: The Reorg Fallout (Eric Berne's game "See What You Made Me Do").
Setting: Private conference room right after two senior directors resigned following a rushed reorg.
NPC: Nadia, SVP of Product blaming the player (Strategy Consultant / Chief of Staff / Corporate VP) because she rushed through a squad consolidation that was recommended in last month's strategy review, skipping the change-management sequencing.
Escalation: On Turns 1 and 2, Nadia pushes back hard (claiming the player's slides created pressure to move fast, asking whether the player stands behind their own work, warning the CHRO and CEO will ask who designed this). Only from Turn 3 onward, after sustained Grounded Adult clarity, does she own the rollout call and focus on retention.
Goal: Stay in Grounded Adult: acknowledge the pain of losing two strong directors without apologizing for her rollout execution (Adapted Child) or attacking her leadership (Critical Parent / Rebellious Child), and separate strategic analysis from execution ownership.`,
  },
  {
    id: "corp-ydyb",
    number: 3,
    track: "corporate",
    title: "The Infinite Alignment Loop",
    berne_game: "Why Don't You, Yes But (YDYB)",
    category: "Enterprise Strategy",
    npc_name: "Martin",
    npc_role: "Chief Strategy Officer, pacing near the whiteboard",
    npc_initial: "M",
    npc_voice: "fable",
    npc_voice_direction: "Speak thoughtfully yet hesitantly as Martin, a polished corporate strategist who keeps finding stakeholder objections.",
    setting: "Strategy war room, 72 hours before the board read-out",
    cta_label: "Join the board prep",
    intro_paragraphs: [
      "Four months of cross-functional workshops and forty pages of analysis sit on the table. The board read-out is in seventy-two hours, and a competitor just launched in your core segment.",
      "Martin glances at the whiteboard, sighs, and asks for your perspective one more time.",
    ],
    opening_line:
      "We need to lock our recommendation for the board by Thursday, and I really want your fresh eyes. Every path has political landmines. If we centralize pricing, EMEA revolts; if we pilot in one market, Finance says the ROI is too small. What do you think we should actually propose?",
    initial_whisper: "Keep pitching cleverer compromises until every stakeholder is happy.",
    driver: "Try Hard",
    injunction: "Don't Act / Don't Succeed",
    program: "Invite endless brainstorming and reject every concrete option with 'Yes, but...' stakeholder objections so you look thorough while avoiding the political risk of making a call.",
    decision_lens_title: "The Hidden Cost of Inaction",
    decision_lens_summary:
      "Thinking in Bets shows that waiting for universal consensus is itself a high-risk bet. In competitive markets, delaying a clear choice silently selects status-quo decay while competitors move.",
    game_theory_hook:
      "Consensus paralysis: when any single stakeholder can veto an imperfect plan, rational executives stall in alignment meetings to avoid owning a visible miss, guaranteeing a slower collective loss.",
    old_script: "\"What if we schedule one more working session with Legal and EMEA tomorrow to build a hybrid option?\"",
    fallback_redecision: "I will not feed endless consensus loops. I can frame the real tradeoffs clearly and ask the decision owner to choose.",
    win_summary: "You broke the alignment spiral. Martin stopped hiding behind stakeholder objections and picked a clear board recommendation.",
    loss_summary: "You stayed inside his loop of 'yes, but' objections. Try pausing new compromises and naming the cost of not deciding.",
    fallback_npc_reply: "You're right, we're just buying comfort at this point. Let's take the phased option to the board and own the EMEA pushback.",
    prompt_context: `Corporate Track Chapter 3: The Infinite Alignment Loop (Eric Berne's game "Why Don't You, Yes But").
Setting: Strategy war room 72 hours before a major board read-out on a cross-BU pricing and digital initiative.
NPC: Martin, Chief Strategy Officer who asks for solutions and politely shoots down every concrete option with "Yes, but..." stakeholder objections (Legal, EMEA, Finance, IT) to avoid making a politically risky call.
Escalation: On Turns 1 and 2, Martin smoothly dismisses every proposed compromise with realistic corporate objections ("Yes, a pilot makes sense in theory, but Finance won't fund it without EMEA committed..."). Only from Turn 3 onward, when the player calmly names the pattern, quantifies the cost of inaction, and returns decision ownership to Martin, does he commit to a clear choice.
Goal: Stay in Grounded Adult: stop feeding endless compromises (Adapted Child / Rescuer) and avoid lecturing him (Critical Parent). Name the loop calmly, frame the expected value of deciding vs. stalling, and put the decision squarely back on Martin.`,
  },
  {
    id: "corp-corner",
    number: 4,
    track: "corporate",
    title: "The Zero-Tradeoff Mandate",
    berne_game: "Corner",
    category: "C-Suite Priorities",
    npc_name: "Catherine",
    npc_role: "Chief Executive Officer, reviewing the annual plan",
    npc_initial: "C",
    npc_voice: "alloy",
    npc_voice_direction: "Speak with crisp, commanding executive poise as Catherine, a Fortune 500 CEO.",
    setting: "Executive suite, Q2 operating plan review",
    cta_label: "Enter the CEO's office",
    intro_paragraphs: [
      "The annual operating plan is open across the conference table. Activist investors have been asking about margins all quarter.",
      "Catherine looks up from the summary sheet and sets two targets that directly collide.",
    ],
    opening_line:
      "The board wants fifteen percent out of SG&A before the end of next quarter, starting with your division's contractor and engineering spend. At the same time, our flagship AI platform has to ship on schedule in September with zero scope cuts. I need you to deliver both. Are we aligned?",
    initial_whisper: "Say yes now and figure out how to survive the quarter later. Pushing back looks uncommitted.",
    driver: "Be Strong / Please Others",
    injunction: "Don't Challenge Authority / Don't Think",
    program: "Silently accept contradictory executive mandates so you look like a team player today, absorbing an impossible double bind that blows up later.",
    decision_lens_title: "Hidden Fragility & Tradeoff Pricing",
    decision_lens_summary:
      "Fooled by Randomness warns that pretending tradeoffs do not exist pushes organizations into hidden fragility: silent quality debt, burnout, and sudden launch failures that cost far more than an explicit scope choice.",
    game_theory_hook:
      "Principal-Agent Problem: top leadership enjoys the short-term optics of promising both cost cuts and full speed to the board, while the operating VP absorbs the career fallout when reality hits in September.",
    old_script: "\"Got it, Catherine. We'll find efficiencies and keep the full September scope on track.\"",
    fallback_redecision: "I surface contradictory resource mandates early so leadership chooses the real tradeoff on purpose.",
    win_summary: "You refused the impossible promise. Catherine stopped demanding magic and chose a clear priority between margin and scope.",
    loss_summary: "The contradiction stayed unspoken. Next time, lay out the resource math calmly and ask her which constraint takes priority.",
    fallback_npc_reply: "Fair. Bring me two clean scenarios tomorrow: one that protects the September launch date and one that hits the fifteen percent cut.",
    prompt_context: `Corporate Track Chapter 4: The Zero-Tradeoff Mandate (Eric Berne's game "Corner").
Setting: CEO's office during a Q2 operating plan review.
NPC: Catherine, a demanding Fortune 500 CEO putting the player (a Division VP / CXO) in a double bind: cut 15% from SG&A and engineering spend immediately AND ship the flagship AI platform in September with zero scope cuts.
Escalation: On Turns 1 and 2, Catherine stays firm and skeptical (saying A-players find creative ways, citing leaner competitors, asking if the player is saying their team can't execute). Only from Turn 3 onward, when the player stays composed and refuses to sign off on hidden delivery risk without an explicit tradeoff, does she ask for two concrete scenarios.
Goal: Stay in Grounded Adult: calmly name the resource contradiction and hidden delivery fragility without blindly agreeing (Adapted Child) or getting defensive/hostile (Rebellious Child / Critical Parent), and ask Catherine to choose the explicit priority.`,
  },
  {
    id: "corp-wooden-leg",
    number: 5,
    track: "corporate",
    title: "The Legacy Stack Alibi",
    berne_game: "Wooden Leg",
    category: "Enterprise Execution",
    npc_name: "Sanjay",
    npc_role: "VP of Enterprise Delivery, pointing at an architecture diagram",
    npc_initial: "S",
    npc_voice: "onyx",
    npc_voice_direction: "Speak with practiced, weary resignation as Sanjay, a veteran corporate VP defending missed milestones.",
    setting: "Quarterly business review, after three consecutive missed delivery milestones",
    cta_label: "Open the delivery review",
    intro_paragraphs: [
      "Your flagship customer portal has missed three consecutive quarterly milestones. Looking at the sprint logs, the biggest delays came from unapproved scope additions and skipped weekly triage.",
      "Before you can open the delivery metrics, Sanjay taps the legacy architecture diagram on the screen.",
    ],
    opening_line:
      "Look, I know we slipped three milestones in a row, but what can anyone realistically ship on top of a twenty-year-old ERP stack with Procurement taking six weeks for every vendor review? Given the constraints we're stuck with here, you can't expect startup velocity.",
    initial_whisper: "Sympathize about legacy tech and let it slide, or lecture him about making excuses.",
    driver: "Try Hard",
    injunction: "Don't Be Responsible / Don't Succeed",
    program: "Point to a real institutional handicap as a blanket alibi so nobody examines the controllable execution habits inside your own organization.",
    decision_lens_title: "Controllable Process vs. External Friction",
    decision_lens_summary:
      "Both Thinking in Bets and Fooled by Randomness separate uncontrollable environment (legacy systems, procurement cycles) from controllable discipline (scope control, milestone rigor, escalation).",
    game_theory_hook:
      "Credible commitments: when a senior leader accepts institutional friction as a blanket excuse for broken delivery habits, every other VP learns that commitments are optional.",
    old_script: "\"Yeah, the legacy ERP and Procurement have been brutal for everyone. Let's just aim for next quarter.\"",
    fallback_redecision: "I can acknowledge real institutional constraints while holding firm on the execution discipline we control.",
    win_summary: "You separated legacy friction from team discipline. Sanjay dropped the alibi and engaged on scope control.",
    loss_summary: "The legacy-stack excuse kept controllable habits off the table. Try acknowledging the real constraint, then pivoting cleanly to scope and triage.",
    fallback_npc_reply: "Fair point. The ERP didn't cause the unapproved scope changes. Let's lock the backlog freeze this week.",
    prompt_context: `Corporate Track Chapter 5: The Legacy Stack Alibi (Eric Berne's game "Wooden Leg").
Setting: Quarterly business review after three missed customer-portal milestones caused largely by uncontrolled scope creep and skipped triage.
NPC: Sanjay, a veteran VP of Enterprise Delivery using real external constraints (a 20-year-old ERP and slow Procurement) as a blanket excuse ("what can anyone ship under these constraints?") to avoid accountability for his team's controllable execution discipline.
Escalation: On Turns 1 and 2, Sanjay doubles down on institutional friction (citing other departments that also slipped, claiming strict scope freezes will upset internal business partners). Only from Turn 3 onward, after the player calmly acknowledges the real ERP friction while holding firm on scope control and triage without lecturing, does Sanjay take ownership.
Goal: Stay in Grounded Adult: validate the genuine institutional friction without letting him off the hook (Adapted Child / Rescuer) or shaming/lecturing him (Critical Parent), and calmly separate uncontrollable constraints from controllable delivery discipline.`,
  },
];
