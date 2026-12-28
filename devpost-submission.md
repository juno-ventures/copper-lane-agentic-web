# Devpost submission draft: Copper Lane Tool Library

Status: DRAFT, not submitted. Updated 28 Dec 2026 (Phase 3: live federation and Bridge Inspector; bespoke workshop redesign of all three surfaces). Devpost registration (Join hackathon) and submission still to do from Juno's own account (juno-ventures). Deadline: Mon 11 Jan 2027, 18:00 SAST (16:00 UTC).

## Title
Copper Lane Tool Library: ask for the job, borrow the tool

## Tagline
Ask for the job, borrow the tool. A community tool library that turns "lay patio tiles" into the right tool, its daily price and its availability, and lets the neighbouring Repair Cafe ask the same question live over HTTPS, with no AI key.

## Links
- Live open agentic website: https://juno-ventures.github.io/copper-lane-agentic-web/ (live on GitHub Pages, checked 28 Dec 2026)
- Agent manifest (conforming network description): https://juno-ventures.github.io/copper-lane-agentic-web/agent-manifest.json
- Resolved agent network: https://juno-ventures.github.io/copper-lane-agentic-web/copper_lane_tool_library.network.json
- Action bridge for other agentic sites: https://juno-ventures.github.io/copper-lane-agentic-web/bridge/action-bridge.html
- Partner site, Copper Lane Repair Cafe (live): https://juno-ventures.github.io/copper-lane-repair-cafe/
- Partner site repository (Apache-2.0): https://github.com/juno-ventures/copper-lane-repair-cafe
- Agentic Bridge Inspector (live, open-source community tool): https://juno-ventures.github.io/copper-lane-agentic-web/inspector.html
- Public repository (Apache-2.0): https://github.com/juno-ventures/copper-lane-agentic-web
- Demo video (YouTube, public, under 2 minutes): TODO, not recorded yet. Script and shot list: submission-assets/demo-script.md
- Screenshots (1440 x 900 PNG, captured from the live site on 28 Dec 2026):
  - submission-assets/01-home.png: workshop home page hero and the four illustrated tool cards
  - submission-assets/02-tools-browse.png: tool catalogue with rates, limits and safety notes
  - submission-assets/03-job-matcher.png: "Which tool for my job?" with "lay patio tiles", 12 to 14 Jan 2027, 2 users, returning the Wet Tile Saw, its daily price and an Available badge
  - submission-assets/04-assistant.png: the in-page assistant and the BYOK "AI model settings" panel
  - submission-assets/05-agent-manifest.png: the public agent-manifest.json
  - submission-assets/07-repair-cafe-home.png: Copper Lane Repair Cafe home page with its teal header, mended cup emblem and workbench illustration
  - submission-assets/08-repair-cafe-federation.png: the repair cafe diagnosis, the library's live answer (Wet Tile Saw, available), and the live trace of the cross-site bridge calls
  - submission-assets/09-library-federation.png: the library calling the repair cafe's diagnose_repair action, with its live trace
  - submission-assets/10-bridge-inspector.png: the Agentic Bridge Inspector workbench checking the repair cafe, with PASS badges

## Inspiration
Community tool libraries and repair cafes lend expensive tools, but visitors rarely know the tool's name. They know the job: lay patio tiles, clean the driveway, clear the gutters, sand the floorboards. Volunteers answer the same "what do I need for...?" questions again and again, and neighbouring services such as a repair cafe get asked too. The Open Agentic Web lets a small site answer those questions itself, and lets neighbouring agentic sites ask it directly, without the library paying for a model or holding anyone's key.

## What it does
Copper Lane Tool Library is a static open agentic website:
- Browse four tools with rates, limits and safety notes; search availability by dates and users; book a loan with an itemised price; look up and cancel a loan with cancellation tiers.
- An assistant embedded in the page runs the published agent network in the browser. The visitor brings their own LLM key, which goes only to the model router. The library hosts static files only.
- The assistant is grounded in the site's own functions through site actions (read state and policies, search, quote, fill the loan form, look up, reserve, cancel). It asks the visitor to confirm before reserving or cancelling, and shows a consent card before contacting its partner site, Copper Lane Repair Cafe, which is linked as a live peer.
- Other agentic sites can read the manifest and network, and call shared read actions through the site's action bridge.
- **Job-to-tool matcher (Phase 2).** A "Which tool for my job?" form takes the job in plain words and returns the matching tool with a practical tip. If the visitor adds dates and users, it checks the library's own availability search and says whether the tool is free. The page also shows the daily price. The matcher understands everyday synonyms such as grout, ceramic, driveway, deck, roof, hardwood and parquet, tolerates small typos, and when nothing matches it suggests the four tools the library lends. The assistant and bridge versions of the matcher also return the price for those dates. It is deterministic, so it works for visitors who never enter an AI key. The same function is exposed as the assistant's `website_match_job_to_tools` action and as a shared bridge action, so a partner site's agent, for example a repair cafe asked about patio tiles, can get the same answer from the library.

- **Live two-site federation (Phase 3).** Copper Lane Repair Cafe is a second, separate open agentic website. A visitor describes a broken item, such as "my patio tiles are cracked". The cafe diagnoses it, then its page fetches the library's public agent-manifest.json, network file and links.json, opens the library's action bridge in a hidden frame, and calls the shared get_library_state and match_job_to_tools read actions. The answer shows the tool, whether it is free next week and the price. A live trace lists every HTTPS request and bridge call with its request, response and latency. The library does the reverse: it calls the cafe's shared diagnose_repair action. Both flows are deterministic and need no AI key. Each site also names the other as a partner in its network, allowed_peers and links.json, so the assistants can ask each other through the runtime's consent flow when a visitor adds a key.
- **Agentic Bridge Inspector (Phase 3, community tool).** A zero-dependency drop-in page for any Open Agentic Web developer. Paste any public agentic website URL, or use a preset for either Copper Lane site. It checks the manifest, network file, links.json and CORS, lists networks, agents and peers, opens the action bridge, and calls shared read actions live with request, response and latency. It never calls write actions.

## How we built it
- Plain HTML, CSS and JavaScript modules, no framework, no build step, no backend.
- The Open Agentic Web specification: `agent-manifest.json`, a resolved network file (`copper_lane_tool_library.network.json`) with two agents (a front assistant and a loans agent that alone can book or cancel), the reference browser runtime, site actions, and an action bridge for shared reads.
- Started from the challenge's agentified example and reference runtime (cognizant-ai-labs/agentic-web, Apache-2.0), then re-themed and rewritten as a tool library and extended with the matcher.
- Tests run the real runtime and page code with a scripted model: 57 tests in the library repository, including 10 for the matcher (plain-word matching, synonyms and typos, unknown jobs with suggestions, refusals, availability against the site's own search, the federation demo window, page/assistant/bridge agreement, and the front agent having the tool). The Repair Cafe repository has 52 tests.
- The official conformance checker passes locally with `--scripted-only` for both the library and the repair cafe.
- Hosting: GitHub Pages (static, HTTPS, sends CORS headers so other sites can read the manifest).

## Challenges we ran into
- Keeping one set of business rules: the page, the assistant and the bridge all call the same code, and tests compare their answers.
- Keeping the per-call prompt and tool budget small while adding a capability.
- The example's partner links pointed at localhost demo partners that are not published anywhere, so they were removed, and the shared bridge reads are now open to any agentic site.

## What's next
- Let visitors book a library tool straight from the repair cafe, through a bridge write that opens the library's own confirmation window.
- Record the sub-2-minute demo with the entrant explaining the project, and upload it publicly to YouTube.
- Optionally run the conformance check with a real model.
- Grow the job list from real tool-library request logs, with synonyms in more languages.

## Built with
- Open Agentic Web specification
- agentify-website skill and conformance checker (cognizant-ai-labs/agentic-web)
- Reference browser runtime (Apache-2.0)
- HTML, CSS, JavaScript (ES modules)
- Node.js test runner
- Otari LLM router (visitor's own key, BYOK)
- GitHub Pages

## Judging criteria mapping
- Technological Implementation: two conforming sites that call each other's action bridges live over HTTPS, plus site actions, confirmation and consent flows, and the matcher.
- Design: a bespoke workshop visual system for the library (warm paper, drafting grid, copper and iron, illustrated tool cards), a visibly separate community hall look for the Repair Cafe (sage linen, teal header, mended cup emblem), and a developer workbench look for the Bridge Inspector, plus a complete library flow and a no-key job matcher on the page.
- Potential Impact: community tool libraries and repair cafes; visitors who know the job but not the tool. The Bridge Inspector is shared with other developers under Apache-2.0.
- Quality of the Idea: job-first borrowing, shown end to end by a repair cafe asking the library which tool a job needs.

## Try it (testing instructions)
1. Open https://juno-ventures.github.io/copper-lane-agentic-web/ in a current browser. No install, account or key is needed for the page features.
2. Under "Which tool for my job?", type "lay patio tiles", optionally add pick-up and return dates and users, and select "Find the tool".
3. Under "Check availability", choose dates and users and select "Search tools". Select a result to fill the loan form, add a name and email, and select "Confirm loan" to get a confirmation code. Loans are simulated in the page.
4. Under "Manage my loan", use code TW-7KQ2 and last name Pell to look up or cancel a sample loan.
5. Under "Ask Copper Lane Tool Library", open "AI model settings", connect Otari or OpenRouter, or paste your own provider key, and ask for example "Which tool do I need to lay patio tiles next week?". The browser asks you to confirm before the assistant books or cancels.
6. For agents: read agent-manifest.json and copper_lane_tool_library.network.json (served with CORS), and call the shared read actions, including match_job_to_tools, through bridge/action-bridge.html.
7. Federation from the repair cafe: open https://juno-ventures.github.io/copper-lane-repair-cafe/, and under "What does my broken item need?" select "cracked patio tiles" or type your own item, then "Try live cross-site federation". The diagnosis and the library's answer appear beside the live trace.
8. Federation from the library: on the library page, under "Live link with Copper Lane Repair Cafe", select an example and "Try live cross-site federation".
9. Bridge Inspector: open https://juno-ventures.github.io/copper-lane-agentic-web/inspector.html, select a preset or paste any agentic site URL, then call a shared read action such as match_job_to_tools.
10. Tests: clone the repository and run `node --test site/tests/*.test.mjs` (57 tests). The repair cafe repository runs `node --test site/tests/*.test.mjs` (52 tests).
