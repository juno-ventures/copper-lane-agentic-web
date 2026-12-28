# Agentic Bridge Inspector

A zero-dependency, drop-in browser tool for Open Agentic Web developers. Paste any public
agentic website URL and the inspector:

- fetches and checks its `agent-manifest.json`, network file and `links.json`;
- reports whether the files were readable from this origin (CORS);
- lists the declared networks, agents, allowed peers and published peer links;
- opens the site's action bridge in a hidden frame, the way another agentic site's runtime
  does, over the `nsdeploy-actions-v1` MessageChannel protocol;
- lists the actions the bridge shares with this page, and calls any shared **read** action
  live, showing the request, the response and the latency in a trace.

It never calls write or irreversible actions, sends no credentials, and needs no LLM key.

**Live:** https://juno-ventures.github.io/copper-lane-agentic-web/inspector.html

Add `?site=<url>` to inspect a site on load, for example
`inspector.html?site=https://juno-ventures.github.io/copper-lane-repair-cafe/`.

## Drop it into your own site

Copy these four files into one folder of any static site:

- `inspector.html`
- `inspector.css`
- `inspector-ui.js`
- `bridge-client.js`

No build step and no packages. Serve the folder over http or https.

## Use the client from your own code

`bridge-client.js` is an ES module with no dependencies:

```js
import { Trace, discoverSite, callSharedAction } from "./bridge-client.js";

const trace = new Trace((step) => console.log(step));
const peer = await discoverSite("https://juno-ventures.github.io/copper-lane-agentic-web/", trace);
console.log(peer.sharedActions.map((a) => a.name), peer.peers);
const answer = await callSharedAction(peer, "match_job_to_tools", { job: "lay patio tiles" }, trace);
console.log(answer.value, answer.ms + " ms");
```

| Export | What it does |
| --- | --- |
| `siteBase(url)` | Turns a site, manifest or index URL into the site's base folder. |
| `discoverSite(url, trace)` | Reads the manifest, networks, links.json and bridge catalog, and runs spec checks. |
| `callSharedAction(site, name, args, trace)` | Calls one shared read action in a fresh bridge frame. |
| `peerLinks(site)` | Lists partner network URLs from agent tools and links.json. |
| `Trace` | Collects each HTTP and bridge step with timing and payloads. |
| `BridgeConnection` | Low-level handshake and requests to one bridge frame. |

Copper Lane Repair Cafe and Copper Lane Tool Library use this same client for their
"Try live cross-site federation" panels.

## Limits

- A browser can only read the `access-control-allow-origin` header of a cross-origin
  response when the server exposes it. When it cannot, the inspector reports that the read
  succeeded, which means the browser accepted the CORS response.
- The bridge shares an action only with the origins in its `callerOrigins`, so a site that
  lists specific callers may share nothing with the page running the inspector.
- Bridge frames must be allowed to load inside another page.

## License

Apache-2.0, by Juno Ventures.
