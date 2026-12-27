# Copper Lane Tool Library, agentified

The Copper Lane Tool Library website with an assistant built into the page. The
site has tools, an availability search, a loan form and "Manage my loan",
plus a page of library policies. The assistant runs in the visitor's browser,
uses the visitor's own LLM API key, answers from the site's real data and calls
the site's own functions to search, price, fill in the loan form, book and
cancel. It can also ask the Copper Lane Repair Cafe assistant about repairs and tool training
and the Copper Lane Timber Yard assistant about timber and materials, and other agent sites can call
its network (see "Linked sites"). It uses plain
HTML, CSS and JavaScript modules with no dependencies or build step. It was
made from `examples/tool library` with the agentify-website skill.

From the repository root, run:

```shell
node skills/agentify-website/scripts/serve_site.mjs site --port 8080
```

Open http://127.0.0.1:8080/, the address it prints. The skill's server sends
the CORS header on the public files, so other agent sites can call this one.
Use the local server rather than opening `index.html` from disk: browsers
don't run JavaScript modules from `file://` pages.

## Try it

1. Browse the four tools: beds, user limits, rates, amenities, access and safety briefing.
2. Under **Check availability**, choose pick-up and return dates and the
   number of users, then select **Search tools** to see the free tools and
   what each loan costs.
3. Select **Book the ...** on a result. The loan form takes the tool, dates
   and users. Change any of them or tick extras, and the itemized price
   updates.
4. Add your name, email, an optional phone number, your arrival time and any
   special requests, then select **Confirm loan** to get a confirmation code.
5. Under **Manage my loan**, enter the code and your last name to see the
   loan and what cancelling it today would cost, then cancel it.
6. Under **Ask Copper Lane Tool Library**, open **⚙ AI model settings**, paste
   your own [Otari](https://otari.ai) API key and select **Save and start**. The
   site uses hosted Otari (`https://api.otari.ai/api/v1`) with
   `alibaba/qwen3.8-flash` by default. For another provider, select it in the
   panel, which fills in its provider URL and model. Then ask, for example,
   "Is any tool free for two users for three days starting three weeks from
   today?" The browser asks you to confirm before the assistant books or
   cancels anything. On `127.0.0.1` the runtime also keeps the key in a cookie
   that other local sites can read, so use a key with a low spending limit.
   Afterwards, delete the saved setup and close the tab: the tab keeps using the
   key until it is closed.

Other users' loans fill some days over the next 60 days. To try
**Manage my loan** without loan first, use code `TW-7KQ2` and last name
`Pell`. That loan starts today, so cancelling it costs the full tool charge.

[policies.html](policies.html) covers pick-up and return times, length of
loan, the cancellation policy, fees and payment, safety briefing, quiet hours, children
and accessibility.

Prices are in USD. Loans loan in page memory: refreshing the page clears new
loans and cancellations and restores the existing ones. No payment is
collected and nothing is booked. The assistant sends your messages and the page
data it reads to the LLM provider you choose.

## Linked sites

The assistant can ask two partner sites' assistants:

- Copper Lane Repair Cafe, about repair-cafe slots and tool training,
  at the network URL `http://localhost:8081/marrow_point_harbor_tours`;
- Copper Lane Timber Yard, about timber and materials, at the network URL
  `http://[::1]:8083/little_oven_pizza`.

To try them, serve both from the repository root, each in its own terminal:

```shell
node skills/agentify-website/scripts/serve_site.mjs examples/harbor_tours_agentified --port 8081 --open-as localhost
node skills/agentify-website/scripts/serve_site.mjs examples/marrow_point_pizza_agentified --host ::1 --port 8083
```

Open the repair-cafe site at http://localhost:8081/ and the timber-yard site at
http://[::1]:8083/. The three sites use three host names on purpose:
`127.0.0.1`, `localhost` and `[::1]`. On these hosts, the runtime keeps saved
keys in a cookie for the host name, on every port. On a shared host name, a
partner would get that cookie, key included.

Then ask this site's assistant about a repair-cafe slot or timber. Before anything is
sent, a card shows the partner's name, its host and the first 140 characters of
the request, and asks you to agree. Treat the request as sent to the partner:
its assistant reads it. This site's rules tell the assistant to give exact
dates and numbers of people, and never to put in names, emails, phone numbers or
loan codes. The runtime does not filter the request, so check it on the card.
**Always allow** skips the card, and that check, for that partner until you
reload the page. After you agree, the partner's network runs in this browser,
on your key and router, and costs more than the card's token estimate. It gets
only the actions the partner's site shares with this one: the repair-cafe site's
departures and prices and a loan, and the timber-yard site's menu and opening hours
and an order. Each runs the partner's own code on the partner's address: a read
in a hidden frame, a loan or order in the partner's own window. For those,
the chat first asks you to open that window. There you check the trip or the
timber and type your own details. This chat gets back only the reservation code
or order number and what was booked, not your details. The demo sites have no
server, so the loan lives only in that window. If you decline, nothing is
sent to the partner, and the assistant should say so and give the partner's link
from this page. It should do the same when the partner is not running.

Other agent sites can call this network at
`http://127.0.0.1:8080/copper_lane_tool_library`. It then runs in their
visitor's browser with the reads this site shares with the repair-cafe site and the
timber-yard site in `bridge/bridge-actions.js`: the tools and terms, the house
policies, the free tools for a loan and its price. Loans loan on this page.
Their visitor also gets a card for each partner this network asks.

## Tests

From the repository root:

```shell
node --test "site/tests/*.test.mjs"
```

The tests use the real runtime and page code with a scripted model, and call no
LLM provider. One test prints how many characters of system prompt and tool
definitions each model call sends. After changing
`copper_lane_tool_library.hocon` or `agent-manifest.json`, rebuild the generated
files with the skill's `scripts/build_network.mjs` (see the comment at the top
of the `.hocon` file).

In a browser, also look up `TW-7KQ2` / `Pell` and then `TW-7KQ2` / `Pel` in
**Manage my loan**, and run the read check in "Check without a key" in the
skill's `references/bundle_and_hosting.md` for `get_library_state`:
`managedBooking` must be null.

## Hosting

See the [Copper Lane deployment guide](../marrow_point_deployment.md) to publish
the three agentified sites on separate HTTPS subdomains.

## Files

- `index.html`: tools, availability search, loan form, manage loan and
  the assistant section.
- `policies.html`: library policies and fees.
- `styles.css`: shared responsive styles, with the assistant's styles at the
  end. They load nothing from other servers.
- `fonts/`: the Fredoka and Nunito fonts, with their SIL Open Font License files.
- `img/`: the pictures on the tool cards.
- `favicon.svg`: the site icon, also shown before the site's name and the
  assistant's replies.
- `js/app.js`: starts the page and keeps it as `App.page`.
- `js/loan-page.js`: renders the page, connects its forms and buttons to the
  operations, and gives the assistant the same operations.
- `js/loan-facts.js`: tools, prices and loans as plain JSON, with the
  words, dates and amounts the page shows.
- `js/house-policies.js`: reads the policies from `policies.html` for the
  assistant.
- `js/reservation-book.js`: the loans in memory and the loan operations.
- `js/loan-rules.js`: the loan rules and their messages.
- `js/price-calculator.js`: itemized prices.
- `js/calendar.js`: date helpers, including the one place the site reads
  today's date.
- `js/tool library-data.js`: tools, extras, fees, cancellation tiers and existing
  loans.
- `site.js`: boots the assistant and shows its confirmation dialog.
- `chat-follow.js`: keeps the newest chat message in view. The chat grows with the
  page and its message box sticks to the bottom of the screen, so the page scrolls
  to each new message, but only when the visitor is already at the end of the chat.
- `site-actions.js`: registers the operations the assistant can call.
- `copper_lane_tool_library.hocon`: the agent network's source.
- `copper_lane_tool_library.network.json`, `agent-mcp.json` and `.well-known/`:
  generated from the `.hocon` file and the manifest. Do not edit them by hand.
- `bridge/`: the page other agent sites load in a hidden frame before they run
  this network. `bridge-actions.js` holds the reads it shares with them. The
  build writes the page and its manifest. Do not edit those by hand.
- `agent-manifest.json` and `links.json`: the public files that describe the
  network.
- `runtime/`: the browser runtime, copied unchanged from the skill.
- `tests/`: Node tests with a DOM stand-in and a scripted model.

`GuesthouseData` holds the tools (id, name, beds, maximum users, nightly and
weekend rates in integer cents, amenities, accessibility and whether dogs are
allowed), the extras, the inspection and cleaning fee, the upkeep levy, the loan limits, the
arrival times users can choose, the cancellation tiers and the existing
loans, dated relative to today. A loan's arrival time must be one of
`ARRIVAL_TIMES`, word for word: "3 pm to 5 pm", "5 pm to 7 pm",
"7 pm to 9 pm" or "After 9 pm (self pick-up)".

`ReservationBook` runs the operations. Each one returns an object, and when the
input breaks a rule that object holds `errors`, a message for each form field:

- `search(checkIn, checkOut, users)` lists the free tools with a price for
  each.
- `quote(loan)` prices a tool, dates, users and extras, line by line.
- `checkPlace(loan, user)` checks a loan without placing it.
- `place(loan, user)` runs `checkPlace`, then books the loan and returns it
  with a confirmation code.
- `lookUp(code, lastName)` finds a loan and what cancelling it today costs.
- `checkCancel(code, lastName, expectedFee)` checks a cancellation without
  making it.
- `cancel(code, lastName, expectedFee)` runs `checkCancel`, then cancels the
  loan and applies the cancellation policy. `expectedFee` is the fee in
  cents the user was shown. The fee depends on today's date. If it is no
  longer `expectedFee`, `cancel` refuses and changes nothing.

A loan has a `roomId`, the `checkIn` and `checkOut` dates as `"YYYY-MM-DD"`,
`users` as a whole number and `extras` as a list of extra ids, each listed
once. A user has `firstName`, `lastName`, `email`, an optional `phone`,
`arrival` and optional `requests`. `place` trims the user's details before it
checks and stores them, as the loan form does.

`StayRules` checks that pick-up is not in the past, return is after
pick-up, loans with a Saturday are at least 2 days, loans are at most
14 days, users fit the tool and the email is valid. `ReservationBook` also
makes sure loans for the same tool don't overlap.

`BookingPage` calls these operations from the page. `chooseRoom(roomId)` and
`updateDraft()` keep the loan draft (tool, dates, users and extras) in step
with the loan form, and its price on screen. After a loan or a
cancellation, the page runs the last search again and re-prices the draft.
The assistant calls `readState()`, `searchRooms`, `quoteStay`, `fillDraft`,
`lookUpBooking`, `placeStay` and `cancelStay` on `App.page`, and the
confirmation dialog calls `checkBooking` and `checkCancel`. The page's own
forms and buttons use `placeStay` and `cancelStay` too. These return
`{ok: false, reason, field, errors}` when the site refuses, and change nothing.

`Calendar.today()` is the only place the site reads the clock. To pin the date
in tests, set `Calendar.fixedToday` to a date such as `"2026-11-10"` before
creating a `ReservationBook`.

Online payment, changing a loan, confirmation emails, durable storage,
tool delivery, gift cards and tour loans are not implemented. Replace the
in-memory loans with a backend before taking real loans.
