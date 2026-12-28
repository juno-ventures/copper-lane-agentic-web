import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { estimateLoan, demoTicketCode, stepSpring, WEEK_DAYS, BENCH_TOOLS } from "../js/studio-workshop.js";
import { GuesthouseData } from "../js/guesthouse-data.js";
import { PriceCalculator } from "../js/price-calculator.js";

const site = (name) => readFile(new URL("../" + name, import.meta.url), "utf8");

test("the loan calculator matches the booking quote for a Friday and Saturday loan with every extra", () => {
  const room = GuesthouseData.ROOMS[0];
  const extras = GuesthouseData.EXTRAS.map((extra) => extra.id);
  const estimate = estimateLoan(room, ["fri", "sat"], extras, 2);
  const quote = PriceCalculator.quote(room, { checkIn: "2026-01-02", checkOut: "2026-01-04", guests: 2, extras });
  assert.equal(estimate.weekendCount, 2);
  assert.equal(estimate.total, quote.total);
});

test("Sunday uses the weekday rate and a per-loan extra is counted once", () => {
  const room = GuesthouseData.ROOMS[3];
  const estimate = estimateLoan(room, ["sun", "mon", "tue"], ["late-checkout"], 3);
  const quote = PriceCalculator.quote(room, { checkIn: "2026-01-04", checkOut: "2026-01-07", guests: 3, extras: ["late-checkout"] });
  assert.equal(estimate.weekdayCount, 3);
  assert.equal(estimate.weekendCount, 0);
  assert.equal(estimate.lines.filter((line) => line.label === "Late return until 1 pm").length, 1);
  assert.equal(estimate.total, quote.total);
});

test("Friday and Saturday are the only weekend-rate days", () => {
  assert.deepEqual(WEEK_DAYS.filter((day) => day.weekend).map((day) => day.key), ["fri", "sat"]);
});

test("every tool has three inspection pins and a picture", () => {
  for (const room of GuesthouseData.ROOMS) {
    const bench = BENCH_TOOLS[room.id];
    assert.ok(bench, room.id);
    assert.equal(bench.pins.length, 3);
    assert.match(bench.image, /^img\/tool-.*\.svg$/);
  }
});

test("demo ticket codes are labelled as demo and a spring moves toward its target", () => {
  assert.match(demoTicketCode("CL-01", 42), /^DEMO-CL-01-[A-Z2-9]{4}$/);
  const state = { x: 0, v: 0, target: 1 };
  stepSpring(state, 90, 16, 0.016);
  assert.ok(state.x > 0 && state.x < 1);
});

test("the home page has the studio hero, blueprint bench, loan calculator and no long dashes", async () => {
  const html = await site("index.html");
  for (const needle of ["img/copper-lane-bench-hero.jpg", 'data-light-preset="morning"', 'data-light-preset="noon"', 'data-light-preset="golden"', 'id="blueprint-bench"', 'id="bench-pins"', 'id="loan-calculator"', 'id="calc-ticket"', 'src="js/studio-workshop.js"', "Ask for the job, borrow the tool."]) {
    assert.ok(html.includes(needle), needle);
  }
  const script = await site("js/studio-workshop.js");
  assert.ok(script.includes("Demo ticket"));
  for (const text of [html, script, await site("tool-library.css")]) {
    assert.ok(!text.includes("\u2014") && !text.includes("\u2013"));
  }
});
