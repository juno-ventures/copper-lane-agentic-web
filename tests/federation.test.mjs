
// Phase 3 tests: the live peer link to Copper Lane Repair Cafe, the shared bridge client
// used by the federation panels and the Agentic Bridge Inspector, and the inspector page.
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import test from "node:test";
import { siteBase, peerLinks, Trace, callSharedAction } from "../../tools/agentic-bridge-inspector/bridge-client.js";

const site = (name) => readFile(new URL("../" + name, import.meta.url), "utf8");
const CAFE = "https://juno-ventures.github.io/copper-lane-repair-cafe/";
const CAFE_NETWORK = CAFE + "copper_lane_repair_cafe";

test("siteBase accepts a site URL, a manifest URL and an index URL", () => {
  assert.equal(siteBase("https://a.example/shop/"), "https://a.example/shop/");
  assert.equal(siteBase("https://a.example/shop"), "https://a.example/shop/");
  assert.equal(siteBase("https://a.example/shop/agent-manifest.json"), "https://a.example/shop/");
  assert.equal(siteBase("https://a.example/shop/index.html?x=1#y"), "https://a.example/shop/");
  assert.throws(() => siteBase("ftp://a.example/"), /http/);
});

test("peerLinks reads partner URLs from agent tools and links.json bindings", () => {
  const peers = peerLinks({
    networks: [{ config: { tools: [{ tools: ["website_a", CAFE_NETWORK] }] } }],
    links: { networks: { local: { other: "https://peer.example/other" } } },
  });
  assert.deepEqual(peers.sort(), [CAFE_NETWORK, "https://peer.example/other"].sort());
});

test("the trace numbers steps in order and reports each one", () => {
  const seen = [];
  const trace = new Trace((s) => seen.push(s.n));
  trace.add({ label: "a" });
  trace.add({ label: "b" });
  assert.deepEqual(seen, [1, 2]);
  assert.equal(trace.steps[1].label, "b");
});

test("the client refuses to call an action the bridge does not share, and never calls a write", async () => {
  const fake = { base: CAFE, bridgeUrl: CAFE + "bridge/action-bridge.html", sharedActions: [{ name: "reserve_tool", effect: "irreversible" }], trace: new Trace() };
  await assert.rejects(callSharedAction(fake, "missing", {}), /does not share/);
  await assert.rejects(callSharedAction(fake, "reserve_tool", {}), /Only read actions/);
});

test("the library publishes the Repair Cafe as a live https peer in the network, manifest and links.json", async () => {
  const network = JSON.parse(await site("copper_lane_tool_library.network.json"));
  const manifest = JSON.parse(await site("agent-manifest.json"));
  const links = JSON.parse(await site("links.json"));
  const front = network.tools.find((t) => t.name === "copper_lane_assistant");
  assert.ok(front.tools.includes(CAFE_NETWORK), "front agent does not list the Repair Cafe network URL");
  assert.equal(network.link_labels?.[CAFE_NETWORK], "Copper Lane Repair Cafe");
  assert.deepEqual(manifest.allowed_peers, ["https://juno-ventures.github.io"]);
  assert.equal(manifest.peer_policy.mode, "closed");
  assert.equal(links.networks.copper_lane_tool_library.copper_lane_repair_cafe, CAFE_NETWORK);
  assert.deepEqual(peerLinks({ networks: [{ config: network }], links }), [CAFE_NETWORK]);
});

test("the library page links to the live Repair Cafe and offers the no-key federation flow", async () => {
  const html = await site("index.html");
  assert.ok(html.includes('href="' + CAFE + '"'), "no live link to the Repair Cafe");
  assert.ok(html.includes('id="fed-form"'));
  assert.ok(html.includes("Try live cross-site federation"));
  assert.ok(html.includes('id="fed-trace"'));
  assert.ok(html.includes('src="js/federation-panel.js"'));
  assert.ok(html.includes('href="inspector.html"'));
  assert.doesNotMatch(html, /localhost|127\.0\.0\.1/);
});

test("the federation panel calls the peer bridge through the shared client and records the trace", async () => {
  const panel = await site("js/federation-panel.js");
  assert.match(panel, /from "\.\/bridge-client\.js"/);
  assert.match(panel, /discoverSite\(config\.peer, trace\)/);
  assert.match(panel, /callSharedAction\(cafe, "diagnose_repair"/);
  const client = await site("js/bridge-client.js");
  assert.equal(client, await readFile(new URL("../../tools/agentic-bridge-inspector/bridge-client.js", import.meta.url), "utf8"), "site copy of bridge-client.js differs from tools/");
  assert.match(client, /nsdeploy-actions-v1/);
  assert.match(client, /credentials: "omit"/);
});

test("the Bridge Inspector page and its files are published with the site", async () => {
  for (const f of ["inspector.html", "inspector-ui.js", "inspector.css", "bridge-client.js"]) await access(new URL("../" + f, import.meta.url));
  const html = await site("inspector.html");
  assert.ok(html.includes('data-preset="library"') && html.includes('data-preset="cafe"'));
  assert.ok(html.includes('id="site-url"'));
  const ui = await site("inspector-ui.js");
  assert.ok(ui.includes(CAFE));
  assert.match(ui, /effect !== "read"/);
});

test("no em dash in user-facing library pages, README or the inspector", async () => {
  for (const f of ["index.html", "policies.html", "inspector.html", "inspector-ui.js", "js/federation-panel.js"]) {
    assert.ok(!(await site(f)).includes("\u2014"), f + " has an em dash");
  }
  const readme = await readFile(new URL("../../README.md", import.meta.url), "utf8");
  assert.ok(!readme.includes("\u2014"), "README has an em dash");
});
