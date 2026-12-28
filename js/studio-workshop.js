// Studio workshop layer for the Copper Lane Tool Library home page.
// Progressive enhancement only: the sunlit hero lighting and parallax, the blueprint
// bench with inspection pins, and the Monday to Sunday loan calculator with a demo ticket.
// Rates, extras and fees come from GuesthouseData and PriceCalculator, the same modules
// the booking form uses, so the estimate always matches a real quote.
import { GuesthouseData } from "./guesthouse-data.js";
import { PriceCalculator } from "./price-calculator.js";

/** Days of the week for the loan calculator. Friday and Saturday use the weekend rate. */
export const WEEK_DAYS = [
  { key: "mon", short: "Mon", full: "Monday", weekend: false },
  { key: "tue", short: "Tue", full: "Tuesday", weekend: false },
  { key: "wed", short: "Wed", full: "Wednesday", weekend: false },
  { key: "thu", short: "Thu", full: "Thursday", weekend: false },
  { key: "fri", short: "Fri", full: "Friday", weekend: true },
  { key: "sat", short: "Sat", full: "Saturday", weekend: true },
  { key: "sun", short: "Sun", full: "Sunday", weekend: false },
];

/** Window light presets for the hero photograph. */
export const LIGHT_PRESETS = ["morning", "noon", "golden"];

/** Pictures and inspection pins for each tool, keyed by the tool id in GuesthouseData.ROOMS. */
export const BENCH_TOOLS = {
  "harbor-view": {
    code: "CL-01",
    image: "img/tool-wet-tile-saw.svg",
    pins: [
      {
        title: "Diamond blade and water tray",
        spec: "Diamond blade and water tray included. The saw cuts tiles up to 600 mm.",
        safety: "Please read the manual that comes with the saw, and wear the safety kit when you cut.",
        x: 50, y: 36,
      },
      {
        title: "Carry case and spare blade",
        spec: "Comes with a carry case and a spare blade.",
        safety: "Bring it back with every part listed on the loan slip. Lost parts are charged at cost.",
        x: 27, y: 66,
      },
      {
        title: "Collecting a 22 kg saw",
        spec: "Weighs 22 kg. Bring a helper or a trolley to collect it.",
        safety: "We help you load heavy tools at the counter. Nobody under 18 may borrow the Wet Tile Saw.",
        x: 74, y: 62,
      },
    ],
  },
  lantern: {
    code: "CL-02",
    image: "img/tool-pressure-washer.svg",
    pins: [
      {
        title: "140 bar, electric",
        spec: "140 bar, electric.",
        safety: "We recommend a free safety briefing if you have not used a pressure washer before.",
        x: 36, y: 48,
      },
      {
        title: "10 m hose",
        spec: "Comes with a 10 m hose.",
        safety: "Needs an outdoor tap and a power socket within 10 m.",
        x: 62, y: 70,
      },
      {
        title: "Patio cleaner nozzle",
        spec: "Patio cleaner nozzle and carry case included.",
        safety: "Please read the manual that comes with the washer. Nobody under 18 may borrow the Pressure Washer.",
        x: 76, y: 40,
      },
    ],
  },
  garden: {
    code: "CL-03",
    image: "img/tool-extension-ladder.svg",
    pins: [
      {
        title: "Ladder stand-off",
        spec: "Ladder stand-off included. Made for gutters, roofs and high walls.",
        safety: "The Extension Ladder comes with a free safety briefing at the counter.",
        x: 60, y: 22,
      },
      {
        title: "Tool tray",
        spec: "Tool tray included.",
        safety: "Please read the manual that comes with the ladder.",
        x: 50, y: 50,
      },
      {
        title: "Stabiliser bar",
        spec: "Stabiliser bar included.",
        safety: "Kept by the side gate, easy to load into a car. The side gate is step-free.",
        x: 40, y: 80,
      },
    ],
  },
  "net-loft": {
    code: "CL-04",
    image: "img/tool-floor-sander.svg",
    pins: [
      {
        title: "Dust bag and edging attachment",
        spec: "Dust bag and edging attachment included.",
        safety: "Wear the safety kit when you sand.",
        x: 66, y: 32,
      },
      {
        title: "200 mm drum",
        spec: "Belt sander, 200 mm drum. Spare sanding belts included.",
        safety: "Please read the manual that comes with the sander.",
        x: 36, y: 70,
      },
      {
        title: "Ear defenders",
        spec: "Ear defenders included.",
        safety: "Weighs 45 kg. We help you load it at the counter. Nobody under 18 may borrow the Floor Sander.",
        x: 72, y: 58,
      },
    ],
  },
};

const DAY_MS = 86400000;
// 2025-12-29 is a Monday.
const MONDAY_UTC = Date.UTC(2025, 11, 29);

function isoDay(index) {
  return new Date(MONDAY_UTC + index * DAY_MS).toISOString().slice(0, 10);
}

/**
 * Price a set of weekdays with the booking form's own calculator.
 * Each chosen weekday is priced as a one-day loan, then the once-per-loan fee is counted once.
 * Extras charged per loan are counted once as well.
 *
 * :param room: a tool from GuesthouseData.ROOMS
 * :param dayKeys: chosen day keys such as ["fri", "sat"]
 * :param extras: chosen extra ids
 * :param users: number of users
 * :return: day counts, itemized lines and the total in cents
 */
export function estimateLoan(room, dayKeys, extras, users) {
  const days = WEEK_DAYS.filter((day) => dayKeys.includes(day.key));
  let weekdayCount = 0;
  let weekendCount = 0;
  const extraLines = new Map();
  for (const day of days) {
    const index = WEEK_DAYS.indexOf(day);
    const quote = PriceCalculator.quote(room, {
      checkIn: isoDay(index),
      checkOut: isoDay(index + 1),
      guests: users,
      extras: extras,
    });
    if (day.weekend) weekendCount += 1;
    else weekdayCount += 1;
    for (const extra of GuesthouseData.EXTRAS) {
      if (!extras.includes(extra.id)) continue;
      const line = quote.lines.find((item) => item.label === extra.name);
      if (!line) continue;
      const previous = extraLines.get(extra.id) || { label: extra.name, amount: 0, perLoan: extra.per === "loan" };
      previous.amount = extra.per === "loan" ? line.amount : previous.amount + line.amount;
      extraLines.set(extra.id, previous);
    }
  }
  const lines = [];
  if (weekdayCount > 0) {
    lines.push({
      label: "Weekdays",
      detail: `${weekdayCount} x ${PriceCalculator.money(room.nightlyRate)}`,
      amount: weekdayCount * room.nightlyRate,
    });
  }
  if (weekendCount > 0) {
    lines.push({
      label: "Friday and Saturday",
      detail: `${weekendCount} x ${PriceCalculator.money(room.weekendRate)}`,
      amount: weekendCount * room.weekendRate,
    });
  }
  for (const extra of extraLines.values()) {
    lines.push({ label: extra.label, detail: extra.perLoan ? "per loan" : "", amount: extra.amount });
  }
  if (days.length > 0) {
    lines.push({ label: "Inspection and cleaning fee", detail: "per loan", amount: GuesthouseData.CLEANING_FEE });
    lines.push({
      label: "Upkeep levy",
      detail: `${users} x ${days.length} x ${PriceCalculator.money(GuesthouseData.TOURIST_TAX)}`,
      amount: GuesthouseData.TOURIST_TAX * users * days.length,
    });
  }
  let total = 0;
  for (const line of lines) total += line.amount;
  return { days, weekdayCount, weekendCount, lines, total };
}

/** A demo-only ticket code. Not a booking confirmation. */
export function demoTicketCode(toolCode, seed) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let h = Math.abs(Math.floor(seed)) || 1;
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    h = (h * 1103515245 + 12345) % 2147483648;
    suffix += alphabet[h % alphabet.length];
  }
  return `DEMO-${toolCode}-${suffix}`;
}

/** One step of a damped spring toward its target. */
export function stepSpring(state, stiffness, damping, dt) {
  const clamped = Math.min(dt, 0.032);
  const accel = stiffness * (state.target - state.x) - damping * state.v;
  state.v += accel * clamped;
  state.x += state.v * clamped;
  return state;
}

function money(cents) {
  return PriceCalculator.money(cents);
}

function startHero(doc) {
  const figure = doc.getElementById("studio-hero-figure");
  const frame = doc.getElementById("studio-hero-frame");
  if (!figure || !frame) return;
  const pills = [...doc.querySelectorAll("[data-light-preset]")];
  const setLight = (preset) => {
    if (!LIGHT_PRESETS.includes(preset)) return;
    figure.setAttribute("data-light", preset);
    for (const pill of pills) {
      pill.setAttribute("aria-pressed", String(pill.getAttribute("data-light-preset") === preset));
    }
  };
  for (const pill of pills) {
    pill.addEventListener("click", () => setLight(pill.getAttribute("data-light-preset")));
  }

  const reduce = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || typeof requestAnimationFrame !== "function") return;
  const sx = { x: 0, v: 0, target: 0 };
  const sy = { x: 0, v: 0, target: 0 };
  let running = false;
  let last = 0;
  const tick = (now) => {
    const dt = last ? (now - last) / 1000 : 0.016;
    last = now;
    stepSpring(sx, 90, 16, dt);
    stepSpring(sy, 90, 16, dt);
    frame.style.setProperty("--px", sx.x.toFixed(4));
    frame.style.setProperty("--py", sy.x.toFixed(4));
    const settled = Math.abs(sx.target - sx.x) < 0.001 && Math.abs(sy.target - sy.x) < 0.001
      && Math.abs(sx.v) < 0.001 && Math.abs(sy.v) < 0.001;
    if (settled) {
      running = false;
      last = 0;
      return;
    }
    requestAnimationFrame(tick);
  };
  const kick = () => {
    if (!running) {
      running = true;
      requestAnimationFrame(tick);
    }
  };
  figure.addEventListener("pointermove", (event) => {
    const rect = frame.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    sx.target = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
    sy.target = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
    kick();
  });
  figure.addEventListener("pointerleave", () => {
    sx.target = 0;
    sy.target = 0;
    kick();
  });
}

function startBench(doc) {
  const toolsBox = doc.getElementById("bench-tools");
  if (!toolsBox) return;
  const rooms = GuesthouseData.ROOMS.filter((room) => BENCH_TOOLS[room.id]);
  let current = rooms[0];
  let pinIndex = 0;
  let safety = false;

  const image = doc.getElementById("bench-image");
  const code = doc.getElementById("bench-code");
  const pinsBox = doc.getElementById("bench-pins");
  const label = doc.getElementById("bench-pin-label");
  const title = doc.getElementById("bench-pin-title");
  const detail = doc.getElementById("bench-pin-detail");
  const specs = doc.getElementById("bench-specs");
  const caseList = doc.getElementById("bench-case");
  const handling = doc.getElementById("bench-handling");
  const specsMode = doc.getElementById("bench-mode-specs");
  const safetyMode = doc.getElementById("bench-mode-safety");

  const renderPin = () => {
    const pin = BENCH_TOOLS[current.id].pins[pinIndex];
    label.textContent = `Pin 0${pinIndex + 1}, ${current.name}`;
    title.textContent = pin.title;
    detail.textContent = safety ? pin.safety : pin.spec;
    [...pinsBox.children].forEach((button, index) => {
      button.setAttribute("aria-pressed", String(index === pinIndex));
    });
  };

  const renderTool = () => {
    const bench = BENCH_TOOLS[current.id];
    image.src = bench.image;
    image.alt = `${current.name} illustration on the blueprint bench`;
    code.textContent = bench.code;
    [...toolsBox.children].forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.tool === current.id));
    });
    pinsBox.replaceChildren();
    bench.pins.forEach((pin, index) => {
      const button = doc.createElement("button");
      button.type = "button";
      button.className = "studio-pin";
      button.textContent = `0${index + 1}`;
      button.style.left = `${pin.x}%`;
      button.style.top = `${pin.y}%`;
      button.setAttribute("aria-label", `Inspect pin 0${index + 1}: ${pin.title}`);
      button.setAttribute("aria-pressed", String(index === pinIndex));
      button.addEventListener("click", () => {
        pinIndex = index;
        renderPin();
      });
      pinsBox.append(button);
    });
    specs.replaceChildren();
    const rows = [
      ["Weekday rate, Sunday to Thursday", `${money(current.nightlyRate)} / day`],
      ["Weekend rate, Friday and Saturday", `${money(current.weekendRate)} / day`],
      ["About this tool", current.beds],
      ["Users", `For up to ${current.maxGuests}`],
    ];
    for (const [term, value] of rows) {
      const dt = doc.createElement("dt");
      dt.textContent = term;
      const dd = doc.createElement("dd");
      dd.textContent = value;
      specs.append(dt, dd);
    }
    caseList.replaceChildren();
    for (const item of current.amenities) {
      const li = doc.createElement("li");
      li.textContent = item;
      caseList.append(li);
    }
    handling.textContent = current.accessibility;
    renderPin();
  };

  for (const room of rooms) {
    const button = doc.createElement("button");
    button.type = "button";
    button.className = "studio-bench-tool";
    button.dataset.tool = room.id;
    button.setAttribute("aria-pressed", "false");
    const thumb = doc.createElement("img");
    thumb.className = "studio-bench-tool-thumb";
    thumb.src = BENCH_TOOLS[room.id].image;
    thumb.alt = "";
    thumb.width = 160;
    thumb.height = 90;
    const name = doc.createElement("span");
    name.className = "studio-bench-tool-name";
    name.textContent = room.name;
    const rate = doc.createElement("span");
    rate.className = "studio-bench-tool-rate";
    rate.textContent = `${money(room.nightlyRate)} / day`;
    button.append(thumb, name, rate);
    button.addEventListener("click", () => {
      current = room;
      pinIndex = 0;
      renderTool();
    });
    toolsBox.append(button);
  }

  const setMode = (next) => {
    safety = next;
    specsMode.setAttribute("aria-pressed", String(!safety));
    safetyMode.setAttribute("aria-pressed", String(safety));
    renderPin();
  };
  specsMode.addEventListener("click", () => setMode(false));
  safetyMode.addEventListener("click", () => setMode(true));
  renderTool();
}

function startCalculator(doc) {
  const toolSelect = doc.getElementById("calc-tool");
  if (!toolSelect) return;
  const usersSelect = doc.getElementById("calc-users");
  const daysBox = doc.getElementById("calc-days");
  const extrasBox = doc.getElementById("calc-extras");
  const linesBox = doc.getElementById("calc-lines");
  const stampButton = doc.getElementById("calc-stamp");
  const ticket = doc.getElementById("calc-ticket");
  const chosen = new Set(["fri", "sat"]);
  const extras = new Set();
  let stamps = 0;

  for (const room of GuesthouseData.ROOMS) {
    const option = doc.createElement("option");
    option.value = room.id;
    option.textContent = room.name;
    toolSelect.append(option);
  }

  const room = () => GuesthouseData.ROOMS.find((item) => item.id === toolSelect.value) || GuesthouseData.ROOMS[0];
  const users = () => Math.max(1, Number(usersSelect.value) || 1);

  const clearTicket = () => {
    ticket.hidden = true;
    ticket.replaceChildren();
  };

  const renderDays = () => {
    for (const button of daysBox.children) {
      const day = WEEK_DAYS.find((item) => item.key === button.dataset.day);
      button.setAttribute("aria-pressed", String(chosen.has(day.key)));
      const rate = day.weekend ? room().weekendRate : room().nightlyRate;
      button.querySelector(".studio-day-rate").textContent = money(rate).replace(".00", "");
    }
  };

  for (const day of WEEK_DAYS) {
    const button = doc.createElement("button");
    button.type = "button";
    button.className = day.weekend ? "studio-day is-weekend" : "studio-day";
    button.dataset.day = day.key;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", day.full);
    const name = doc.createElement("span");
    name.className = "studio-day-name";
    name.textContent = day.short;
    const rate = doc.createElement("span");
    rate.className = "studio-day-rate";
    button.append(name, rate);
    button.addEventListener("click", () => {
      if (chosen.has(day.key)) {
        if (chosen.size === 1) return;
        chosen.delete(day.key);
      } else {
        chosen.add(day.key);
      }
      clearTicket();
      renderDays();
      renderLines();
    });
    daysBox.append(button);
  }

  for (const extra of GuesthouseData.EXTRAS) {
    const label = doc.createElement("label");
    label.className = "studio-extra";
    const box = doc.createElement("input");
    box.type = "checkbox";
    box.value = extra.id;
    const text = doc.createElement("span");
    text.textContent = extra.name;
    const price = doc.createElement("span");
    price.className = "studio-extra-price";
    const unit = extra.per === "loan" ? "per loan" : extra.per === "day" ? "per day" : "per user per day";
    price.textContent = `+${money(extra.price)} ${unit}`;
    label.append(box, text, price);
    box.addEventListener("change", () => {
      if (box.checked) extras.add(extra.id);
      else extras.delete(extra.id);
      clearTicket();
      renderLines();
    });
    extrasBox.append(label);
  }

  const currentEstimate = () => estimateLoan(room(), [...chosen], [...extras], users());

  function renderLines() {
    const estimate = currentEstimate();
    linesBox.replaceChildren();
    const head = doc.createElement("p");
    head.className = "studio-calc-summary-head";
    head.textContent = `${room().name}, ${estimate.days.length} ${estimate.days.length === 1 ? "day" : "days"}`;
    linesBox.append(head);
    const list = doc.createElement("dl");
    list.className = "studio-calc-list";
    for (const line of estimate.lines) {
      const dt = doc.createElement("dt");
      dt.textContent = line.detail && line.detail !== "per loan" ? `${line.label} (${line.detail})` : line.label;
      const dd = doc.createElement("dd");
      dd.textContent = money(line.amount);
      list.append(dt, dd);
    }
    linesBox.append(list);
    const total = doc.createElement("p");
    total.className = "studio-calc-total";
    const totalLabel = doc.createElement("span");
    totalLabel.textContent = "Estimated demo total";
    const totalValue = doc.createElement("strong");
    totalValue.id = "calc-total";
    totalValue.textContent = money(estimate.total);
    total.append(totalLabel, totalValue);
    linesBox.append(total);
  }

  const onChange = () => {
    clearTicket();
    renderDays();
    renderLines();
  };
  toolSelect.addEventListener("change", onChange);
  usersSelect.addEventListener("change", onChange);

  stampButton.addEventListener("click", () => {
    stamps += 1;
    const estimate = currentEstimate();
    const bench = BENCH_TOOLS[room().id];
    ticket.replaceChildren();
    const stamp = doc.createElement("span");
    stamp.className = "studio-ticket-stamp";
    stamp.setAttribute("aria-hidden", "true");
    stamp.textContent = "Demo";
    const top = doc.createElement("p");
    top.className = "studio-ticket-kicker";
    top.textContent = "Demo ticket";
    const codeLine = doc.createElement("p");
    codeLine.className = "studio-ticket-code";
    codeLine.textContent = demoTicketCode(bench ? bench.code : "CL", stamps * 31 + estimate.total);
    const name = doc.createElement("p");
    name.className = "studio-ticket-tool";
    name.textContent = room().name;
    const days = doc.createElement("p");
    days.className = "studio-ticket-days";
    days.textContent = `Days: ${estimate.days.map((day) => day.short).join(", ")}. Users: ${users()}.`;
    const total = doc.createElement("p");
    total.className = "studio-ticket-total";
    total.textContent = `Demo total ${money(estimate.total)}`;
    const foot = doc.createElement("p");
    foot.className = "studio-ticket-foot";
    foot.textContent = "Demo ticket only. No loan is booked and nothing is charged.";
    ticket.append(stamp, top, codeLine, name, days, total, foot);
    ticket.hidden = false;
  });

  renderDays();
  renderLines();
}

export function startStudio(doc) {
  startHero(doc);
  startBench(doc);
  startCalculator(doc);
  startViews(doc);
}


/* Three focused views on one page: Automation (default), Tools and Bench, Book and Manage.
   Views are switched by toggling the .is-view-hidden class only, so every node stays in
   the DOM and in-memory loans, forms and assistant hooks are untouched. */
export const VIEW_NAMES = ["automation", "tools", "book"];

/** Which view owns each in-page anchor. */
export const VIEW_FOR_ANCHOR = {
  automation: "automation",
  "job-matcher": "automation",
  federation: "automation",
  assistant: "automation",
  "studio-hero-figure": "automation",
  "tools-chapter": "tools",
  tools: "tools",
  "blueprint-bench": "tools",
  around: "tools",
  "book-section": "book",
  "loan-calculator": "book",
  availability: "book",
  loan: "book",
  manage: "book",
};

/** Anchors that name a whole view, so switching scrolls to the top of the page. */
const VIEW_ROOTS = new Set(["automation", "tools-chapter", "tools", "book-section"]);

export function startViews(doc) {
  const body = doc.body;
  const win = doc.defaultView;
  if (!body || !win || typeof doc.querySelectorAll !== "function") return null;
  const panels = [...doc.querySelectorAll(".view-panel[data-view]")];
  const tabs = [...doc.querySelectorAll('.view-bar [role="tab"][data-view-target]')];
  if (!panels.length || !tabs.length) return null;
  const navLinks = [...doc.querySelectorAll("header nav a[data-view-link]")];
  const main = doc.querySelector("main");
  const reduceMotion = typeof win.matchMedia === "function" && win.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const behavior = reduceMotion ? "auto" : "smooth";
  let current = null;

  const showView = (view) => {
    if (!VIEW_NAMES.includes(view)) view = "automation";
    current = view;
    for (const panel of panels) {
      panel.classList.toggle("is-view-hidden", panel.getAttribute("data-view") !== view);
    }
    for (const tab of tabs) {
      const on = tab.getAttribute("data-view-target") === view;
      tab.setAttribute("aria-selected", String(on));
      tab.setAttribute("tabindex", on ? "0" : "-1");
    }
    for (const link of navLinks) {
      if (link.getAttribute("data-view-link") === view) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
    body.setAttribute("data-active-view", view);
    return view;
  };

  const scrollTop = () => win.scrollTo({ top: 0, left: 0, behavior });

  const scrollToAnchor = (id) => {
    const target = doc.getElementById(id);
    if (!target || VIEW_ROOTS.has(id)) {
      scrollTop();
      return;
    }
    target.scrollIntoView({ behavior, block: "start" });
  };

  const setHash = (id) => {
    if (!id || !win.history || typeof win.history.replaceState !== "function") return;
    try {
      win.history.replaceState(null, "", win.location.pathname + win.location.search + "#" + id);
    } catch {}
  };

  /** Open the view that owns an anchor, then scroll to it. */
  const openAnchor = (id, { updateHash = false } = {}) => {
    const view = VIEW_FOR_ANCHOR[id];
    if (!view) return false;
    showView(view);
    if (updateHash) setHash(id);
    // Wait one frame so the newly shown view has its layout before scrolling.
    win.requestAnimationFrame(() => scrollToAnchor(id));
    return true;
  };

  const openView = (view, { updateHash = true } = {}) => {
    showView(view);
    if (updateHash) setHash(view === "tools" ? "tools-chapter" : view === "book" ? "book-section" : "automation");
    scrollTop();
  };

  const hashId = () => {
    const raw = win.location.hash.replace(/^#/, "");
    try { return decodeURIComponent(raw); } catch { return raw; }
  };

  const fromHash = () => {
    const id = hashId();
    if (id && VIEW_FOR_ANCHOR[id]) openAnchor(id);
    else if (!id) showView("automation");
  };

  body.classList.add("has-view-tabs");
  showView("automation");
  if (hashId()) fromHash();

  for (const tab of tabs) {
    tab.addEventListener("click", () => openView(tab.getAttribute("data-view-target")));
  }
  const tablist = doc.querySelector(".view-bar");
  if (tablist) {
    tablist.addEventListener("keydown", (event) => {
      const index = tabs.indexOf(doc.activeElement);
      if (index < 0) return;
      let next = null;
      if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      if (next === null) return;
      event.preventDefault();
      tabs[next].focus();
      openView(tabs[next].getAttribute("data-view-target"));
    });
  }

  doc.addEventListener("click", (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = event.target;
    if (!target || typeof target.closest !== "function") return;

    // "Choose the <Tool>" puts the tool in the booking form, so follow it to Book and Manage.
    const button = target.closest("button");
    if (button && button.closest("#tool-list") && /^Choose the /.test((button.textContent || "").trim())) {
      showView("book");
      setHash("loan");
      win.requestAnimationFrame(() => {
        scrollToAnchor("loan");
        const select = doc.getElementById("book-roomId");
        if (select && typeof select.focus === "function") select.focus({ preventScroll: true });
      });
      return;
    }

    const link = target.closest("a[href]");
    if (!link || link.target === "_blank") return;
    const href = link.getAttribute("href") || "";
    const hashAt = href.indexOf("#");
    if (hashAt < 0) return;
    const page = href.slice(0, hashAt);
    if (page && page !== "index.html" && page !== "./index.html" && page !== "./") return;
    if (page && !/\/(index\.html)?$/.test(win.location.pathname) ) return;
    const id = href.slice(hashAt + 1);
    if (!VIEW_FOR_ANCHOR[id]) return;
    event.preventDefault();
    openAnchor(id, { updateHash: true });
  });

  // Focus moved into a hidden view (for example the assistant filling the booking form):
  // show that view so the visitor can see what changed.
  doc.addEventListener("focusin", (event) => {
    const target = event.target;
    if (!target || typeof target.closest !== "function") return;
    const panel = target.closest(".view-panel[data-view]");
    if (!panel || !panel.classList.contains("is-view-hidden")) return;
    showView(panel.getAttribute("data-view"));
  });

  win.addEventListener("hashchange", fromHash);
  win.addEventListener("popstate", fromHash);

  if (main) main.setAttribute("data-views-ready", "true");
  return { showView, openAnchor, get current() { return current; } };
}

if (typeof document !== "undefined" && typeof document.getElementById === "function"
  && document.getElementById("studio-hero-figure")) {
  startStudio(document);
}
