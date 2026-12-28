# Demo video script and shot list: Copper Lane Tool Library (Phase 3)

Target length: about 1 minute 45 seconds, always under 1:50 (judges are not required to watch past 2:00).
Format: screen recording of the live sites in a browser, 1920 x 1080 or 1440 x 900, with narration.
Rules to respect: show the project running in a web browser; the entrant explains the project; upload publicly to YouTube; no third party trademarks, copyrighted music or other material without permission. Keep the browser clean (no bookmarks bar with personal items, no notifications). No background music.

Before recording:
- Decide who narrates. The challenge overview says the entrant's explanation must be "not AI generated"; the official rules only say it "should include the Entrant explaining the Project". If a human voice is required, a person reads the narration below.
- Have a low-limit demo LLM key ready only if you keep the optional assistant shot. The federation and inspector shots need no key. Never show a key on screen.
- Open https://juno-ventures.github.io/copper-lane-repair-cafe/ and https://juno-ventures.github.io/copper-lane-agentic-web/ in two tabs and refresh both.

| # | Time | Shot (what is on screen) | Narration |
|---|------|--------------------------|-----------|
| 1 | 0:00-0:10 | Library home page, hero and the start of "Tools and rates". | "This is Copper Lane Tool Library, a community tool library built as an open agentic website. People usually know the job, like laying patio tiles, but not the tool they need." |
| 2 | 0:10-0:22 | "Which tool for my job?": type "lay patio tiles", add dates and 2 users, click "Find the tool". | "The job matcher turns plain words into the right tool, and with dates it checks the library's own availability. It works without any AI key." |
| 3 | 0:22-0:48 | Switch to the Repair Cafe tab. Under "What does my broken item need?", click "cracked patio tiles". Hold on the diagnosis, the Wet Tile Saw answer, and the live trace. Open the match_job_to_tools request and response in the trace. | "Next door, Copper Lane Repair Cafe is a second open agentic website. A visitor describes a broken item, the cafe diagnoses it, and then its page calls the library's live action bridge over HTTPS. It reads the library's public manifest, opens the bridge, and asks which tool fits and whether it is free. The trace shows every real request and response. No key, no backend." |
| 4 | 0:48-1:02 | Back on the library tab, scroll to "Live link with Copper Lane Repair Cafe", click "blocked gutters", show the cafe's diagnosis and trace. | "It works the other way too. The library calls the repair cafe's shared diagnose action through the cafe's own bridge, so the two sites can ask each other." |
| 5 | 1:02-1:20 | Open the Bridge Inspector from the footer. Click the Repair Cafe preset, show the checks and shared actions, then call diagnose_repair with {"item": "the gutters are blocked"}. | "We also built the Agentic Bridge Inspector and shared it with the community. Any developer can paste an agentic website URL, check its manifest, network, links and bridge, and call its shared read actions live, with timing." |
| 6 | 1:20-1:34 | Assistant section on the library: optionally connect a key, ask "Which tool do I need to lay patio tiles?", show the answer. If no key is available, show the assistant panel and the AI model settings instead. | "With a visitor's own key, the assistant runs the published agent network in the browser, calls the site's own functions, and can ask the repair cafe after the visitor agrees. The library pays for no model calls." |
| 7 | 1:34-1:42 | Open agent-manifest.json, then links.json, showing the repair cafe peer. | "Both sites publish a conforming manifest and name each other as peers in their network, allowed peers and links file." |
| 8 | 1:42-1:47 | Back to the library hero. | "Copper Lane Tool Library: borrow the tools for the job, not the toolbox." |

After recording:
- Check the length is under 1:50 and no key, personal data or trademark is visible.
- Upload to YouTube as Public (not Unlisted or Private) from the account chosen for the entry, and put the link in devpost-submission.md and the Devpost form.
