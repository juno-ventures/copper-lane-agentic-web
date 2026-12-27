# Copper Lane Tool Library — an open agentic website

Entry by **Juno Ventures** (GitHub: [juno-ventures](https://github.com/juno-ventures)) for the
[Cognizant Open Agentic Web Challenge](https://cognizant-agenticweb.devpost.com/).

**Live site:** https://juno-ventures.github.io/copper-lane-agentic-web/

Copper Lane is a volunteer-run community tool library. The site is plain HTML, CSS and JavaScript
with no build step and no server. Its assistant runs in the visitor's browser and uses the
visitor's own LLM key (BYOK); the library pays for no model calls and stores no keys.

## What it does

- Tool catalogue, availability search, loan form with an itemised price, and "Manage my loan"
  (look up and cancel, with cancellation tiers).
- Eight+ site actions the in-page agents call: search, quote, fill the loan form, reserve, look up, cancel, read policies.
- Confirmation dialogs before reserving or cancelling, and a consent card before contacting a partner site.
- Shared read actions through an action bridge, so other agentic sites can call this one.
- **Phase 2: job-to-tool matcher.** Visitors usually know the job, not the tool. "Which tool for my job?"
  maps plain words such as "lay patio tiles" or "clean the gutters" to the right library tool, and with
  dates it says whether that tool is free and what it costs. It is deterministic, so it works without an
  AI key. The same function backs the page form, the assistant's `website_match_job_to_tools` action, and a
  shared bridge action that partner agent sites (for example a repair cafe) can call.

## Layout

- `site/` — the website (published to GitHub Pages).
- `vendor/` — the challenge skill, conformance checker and docs from
  [cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web) (Apache-2.0), kept for offline checks.

## Run and check

```shell
node vendor/skills/agentify-website/scripts/serve_site.mjs site --port 8095
node --test "site/tests/*.test.mjs"
node vendor/conformance/check_site.mjs http://localhost:8095/ --local-site --scripted-only
node vendor/conformance/check_site.mjs https://juno-ventures.github.io/copper-lane-agentic-web/ --scripted-only
```

## License

Apache-2.0 (see `LICENSE` and `NOTICE`). Third-party parts keep their Apache-2.0 license.
