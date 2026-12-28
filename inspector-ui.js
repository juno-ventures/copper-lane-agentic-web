// Page logic for the Agentic Bridge Inspector. Apache-2.0.
import { Trace, discoverSite, callSharedAction } from "./bridge-client.js";

const PRESETS = {
  library: "https://juno-ventures.github.io/copper-lane-agentic-web/",
  cafe: "https://juno-ventures.github.io/copper-lane-repair-cafe/",
};

const $ = (id) => document.getElementById(id);
let current = null;

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else node.setAttribute(k, v);
  }
  if (text !== undefined) node.textContent = text;
  return node;
}

function json(value) {
  const pre = el("pre", { class: "json" });
  pre.textContent = typeof value === "string" ? value : JSON.stringify(value, null, 2);
  return pre;
}

function renderStep(step) {
  const li = el("li", { class: "step " + (step.ok ? "ok" : "bad") });
  const head = el("div", { class: "step-head" });
  head.append(el("span", { class: "step-n" }, String(step.n)));
  head.append(el("strong", {}, step.label));
  head.append(el("span", { class: "pill" }, step.kind === "http" ? "HTTP " + (step.status ?? "error") : "postMessage"));
  head.append(el("span", { class: "ms" }, step.ms + " ms"));
  li.append(head);
  if (step.kind === "http") {
    li.append(el("div", { class: "url" }, "GET " + step.url));
    li.append(el("div", { class: "meta" }, "CORS access-control-allow-origin: " + step.cors + (step.contentType ? " | " + step.contentType : "")));
  } else {
    li.append(el("div", { class: "url" }, "bridge " + step.bridge + " | caller origin " + (step.callerOrigin || "")));
  }
  if (step.error) li.append(el("p", { class: "error" }, step.error));
  const details = el("details");
  details.append(el("summary", {}, step.kind === "http" ? "Response" : "Request and response"));
  if (step.request) {
    details.append(el("div", { class: "meta" }, "Request"));
    details.append(json(step.request));
  }
  if (step.response !== undefined) {
    if (step.kind !== "http") details.append(el("div", { class: "meta" }, "Response"));
    details.append(json(step.response));
  }
  li.append(details);
  $("trace").append(li);
}

function renderChecks(site) {
  const list = $("checks");
  list.replaceChildren();
  for (const c of site.checks) {
    const li = el("li", { class: "check " + c.status });
    li.append(el("span", { class: "badge" }, c.status));
    li.append(el("span", {}, c.name + (c.detail ? ": " + c.detail : "")));
    list.append(li);
  }
}

function renderSummary(site) {
  const box = $("summary");
  box.replaceChildren();
  const dl = el("dl", { class: "summary" });
  const row = (k, v) => { dl.append(el("dt", {}, k), el("dd", {}, v)); };
  row("Site base", site.base);
  row("Brand", site.manifest.brand || "(none)");
  for (const n of site.networks) {
    row("Network", n.name + " | front agent: " + n.front_man + (n.agents ? " | agents: " + n.agents.join(", ") : " | " + n.error));
  }
  const peers = site.manifest.allowed_peers || [];
  row("Allowed peers", peers.length ? peers.join(", ") : "none listed" + (site.manifest.peer_policy?.mode ? " (mode " + site.manifest.peer_policy.mode + ")" : ""));
  row("Published peer links", site.peers.length ? site.peers.join(", ") : "none");
  row("Action bridge", site.bridgeUrl || "none declared");
  box.append(dl);
}

function sampleArgs(schema) {
  const args = {};
  if (!schema || !schema.properties) return args;
  const required = schema.required || [];
  for (const key of required) {
    const p = schema.properties[key] || {};
    if (p.enum) args[key] = p.enum[0];
    else if (p.type === "integer" || p.type === "number") args[key] = Math.max(p.minimum ?? 1, 1);
    else if (p.format === "date") args[key] = "";
    else args[key] = "";
  }
  return args;
}

function renderActions(site) {
  const list = $("actions");
  list.replaceChildren();
  if (!site.sharedActions.length) {
    list.append(el("li", {}, "This site shares no bridge actions with this page."));
    return;
  }
  for (const a of site.sharedActions) {
    const li = el("li", { class: "action" });
    li.append(el("strong", {}, a.name));
    li.append(el("span", { class: "pill" }, a.effect));
    li.append(el("p", {}, a.description || ""));
    if (a.effect !== "read") {
      li.append(el("p", { class: "note" }, "Not a read. The inspector never calls write actions."));
      list.append(li);
      continue;
    }
    const label = el("label", {}, "Arguments (JSON)");
    const area = el("textarea", { rows: "3", spellcheck: "false" });
    area.value = JSON.stringify(sampleArgs(a.inputSchema));
    label.append(area);
    const button = el("button", { type: "button" }, "Call " + a.name);
    const out = el("div", { class: "call-result", "aria-live": "polite" });
    button.addEventListener("click", async () => {
      let args;
      try { args = JSON.parse(area.value || "{}"); } catch { out.textContent = "The arguments are not valid JSON."; return; }
      button.disabled = true;
      out.textContent = "Calling...";
      try {
        const { value, ms } = await callSharedAction(site, a.name, args, site.trace);
        out.replaceChildren(el("div", { class: "meta" }, "Answered in " + ms + " ms"), json(value));
      } catch (error) {
        out.textContent = "Call failed: " + error.message;
      } finally {
        button.disabled = false;
      }
    });
    li.append(label, button, out);
    list.append(li);
  }
}

async function inspect(url) {
  $("trace").replaceChildren();
  $("checks").replaceChildren();
  $("actions").replaceChildren();
  $("summary").replaceChildren();
  $("status").textContent = "Inspecting " + url + " ...";
  const trace = new Trace(renderStep);
  try {
    current = await discoverSite(url, trace);
    renderSummary(current);
    renderChecks(current);
    renderActions(current);
    const fails = current.checks.filter((c) => c.status === "fail").length;
    $("status").textContent = "Done: " + current.checks.length + " checks, " + fails + " failed, " + current.sharedActions.length + " shared action(s).";
    $("results").hidden = false;
  } catch (error) {
    current = null;
    $("status").textContent = "Could not inspect this site: " + error.message;
  }
}

$("inspect-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const url = $("site-url").value.trim();
  if (url) inspect(url);
});
for (const button of document.querySelectorAll("[data-preset]")) {
  button.addEventListener("click", () => {
    const url = PRESETS[button.dataset.preset];
    $("site-url").value = url;
    inspect(url);
  });
}
const fromQuery = new URLSearchParams(location.search).get("site");
if (fromQuery) {
  $("site-url").value = fromQuery;
  inspect(fromQuery);
}
