# Booking a practice ticket

Design review, 28 December 2026 · Baseline c07629f · [Interactive comparison](ticket/index.html)

**Initial recommendation, superseded by the user’s choice of B** — Use A, Picture guide, with both train classes visible together. Keep the same illustrated vehicle from Home through the ticket. Let the learner see what a tap changes before asking them to continue. B, Timetable, trades some of that continuity for more services in view and explicit text rows. Compare how quickly you can find an available Sleeper under ₹400 and identify a window seat without the sound on.

## Implementation and verification

The user selected **B, Timetable** for compactness and lower cognitive load. [Compare actual app screenshots](ticket/compare.html). The remaining sections preserve the pre-implementation findings. The design goal has not been measured in a learner study.

- Web walkthroughs reached both tickets through simulated payment with API routes blocked in English, Hindi and Marathi. I used 390 px for English, 320 px for Hindi and Marathi bus, 360 px for Hindi and Marathi rail, and 1280 px for the two-city exercise.
- Additional web checks covered wrong city and station, a full bus, occupied window, changing a route, removing insurance, waitlist, over-budget class and passenger correction. Automated tests cover all Explore pairs. These were not 30 device walkthroughs.
- The native iOS ticket sheet passed the Expo smoke gate. I checked its default and enlarged text screenshots. Android bundled but the emulator was unavailable. A full device accessibility audit, end-to-end native walkthroughs and a listening review with fluent speakers remain open.
- The optional lessons are under Teach me → More practice. The extra-cost lesson has a separate insurance choice, editable from review. Bus review represents one passenger without requiring a name. Rail uses the existing saved profiles. Fixed routes, separate stops and unsupported reverse rail inventory retain the boundaries below.

## Evidence and limits

I reviewed the public materials linked below and walked the local app in Chrome at 390 × 844 in English with API calls blocked. [Baseline captures](ticket/before/) show the web routes with local fallbacks. These are design observations and hypotheses. No learner sessions, real bookings, commercial app logins or measurements of success. Store galleries are visual references, may be promotional and can change by device. The dated walkthroughs establish task order, with no claim that current builds have identical visuals or timing.

### Bus

| Public evidence | What carries over and why |
|---|---|
| [redBus instructions](https://www.redbus.in/bus-tickets), [App Store gallery](https://apps.apple.com/in/app/redbus-bus-train-booking-app/id733712604), [video walkthrough](https://www.youtube.com/watch?v=eyAAUGhvZu8) connect route and day to a bus, seat, stops and payment. Video reference based on its published description. | Connect the endpoints visually. Leave the chosen day next to results so a learner can catch a default before paying. |
| [AbhiBus illustrated sequence](https://www.abhibus.com/blog/how-to-book-bus-tickets-on-abhibus/) steps 5–14 move through sorting, seat layout, pickup and drop, passenger details, offers, add-ons and payment review. | A numbered interior teaches spatial selection. A separate optional cost belongs next to the total so its effect is visible. Omit coupon detours. |
| [MakeMyTrip Bus](https://www.makemytrip.com/mbus) discusses low fares, confirmed seat availability and passenger details for someone else. | Align the actual fare with each departure. Keep sold-out service visible and explain on tap. No scarcity prompts or personal data entry. |
| [Paytm Travel Support](https://paytm.com/support/paytm-travel/how-to-book-bus-tickets-on-paytm) describes narrowing by departure and bus type, picking seats and entering traveller information. | Put type and time on each row. With three services, filters would hide comparisons and add a second task. |
| [IntrCity](https://www.intrcity.com/bus-booking) describes a mobile ticket, separate invoice and journey tracking. | Give the ticket an unmistakable destination, departure and status. Distinguish the payment result from the travel document. Leave out live tracking, delivery and scannable codes. |

### Rail

| Public evidence | What carries over and why |
|---|---|
| IRCTC Rail Connect [search](https://contents.irctc.co.in/en/UserGuideIRCTC.pdf#page=11), [results screenshot](https://contents.irctc.co.in/en/UserGuideIRCTC.pdf#page=13), [passenger](https://contents.irctc.co.in/en/UserGuideIRCTC.pdf#page=18), [review](https://contents.irctc.co.in/en/UserGuideIRCTC.pdf#page=26), [ticket](https://contents.irctc.co.in/en/UserGuideIRCTC.pdf#page=29), [Play gallery](https://play.google.com/store/apps/details?id=cris.org.in.prs.ima). Page 13 groups times, codes, duration and class tiles under each train and displays the fare next to the passenger action. | Keep that relationship. Show names with codes and both supported classes with final price. Move to stacked options when text grows. Drop quotas, ads and account setup. |
| [ixigo](https://www.ixigo.com/trains) connects availability, dates and prices to reservation and passenger choices. | Compare services for one day at a time. Keep date editing close. A saved fictional traveller avoids typing sensitive details. |
| [ConfirmTkt listing](https://apps.apple.com/in/app/confirmtkt-train-booking-app/id1037974704) offers availability, PNR and prediction. [Railway rules](https://contents.irctc.co.in/en/Waitlisted_E-Ticket.html) distinguish waitlisting from confirmation. | Spell out WL 24 as waiting list position 24, with no confirmed berth. Avoid prediction percentages. Never assign a berth to a waitlisted example. |
| [Trainman](https://www.trainman.in/) now directs visitors to Cleartrip. | Could not establish a current independent booking flow. Do not treat legacy screenshots as evidence of current interactions. |
| [MakeMyTrip rail availability](https://www.makemytrip.com/railways/irctc-info/train-seat-availability.html) links journey date, class and seat availability. | Keep the selected class and its status together through review. Show the ₹20 booking fee once inside the quoted total. |

### Wayfinding and access

- [Google Maps transit](https://support.google.com/maps/answer/6142130?hl=en) goes from destination to directions and transport options. Preserve the journey context across changes. A map would add a decision without helping choose a fare.
- [Apple Assistive Access](https://support.apple.com/guide/assistive-access-iphone/choose-the-screen-layout-dev683243feb/27/ios/27) offers grid and row layouts. Use pictures for two distinct vehicles, aligned rows for similar names. [Material spacing](https://m2.material.io/design/layout/spacing-methods.html) gives a 48 dp touch target baseline. Keep Nudge’s 52 minimum for primary controls.
- [W3C cognitive guidance](https://www.w3.org/WAI/WCAG2/supplemental/objectives/o4-minimize-mistakes/) calls for prevention and repair. Give each Edit a specific accessible name and restore choices on return. Keep the counterfactual separate from success.
- [JMIR Aging review](https://aging.jmir.org/2026//e80647/) identifies complexity, small type and audio difficulties. [Medhi and colleagues](https://www.microsoft.com/en-us/research/publication/designing-mobile-interfaces-for-novice-and-low-literacy-users/) report task-dependent differences between speech and graphical interfaces. Neither population stands for all parents. Pair captions with selectable pictures and keep every task possible in silence.

## Current journey and proposed changes

The first column links to actual web captures. The risks are heuristic judgments.

| Today | Risk | Proposal |
|---|---|---|
| [Home](ticket/before/home.png) → [ticket](ticket/before/choice.png) | Large pictures become small line icons. | Match the sky bus with a peach train. Keep web page and native sheet, explicit Close and native replace back to Home. |
| [Bus modes](ticket/before/modes.png) / [rail goal](ticket/before/goal.png) | The selected level and the journey are separated. | Mark Teach me as a starting suggestion. Put the task next to Start. Keep the two other modes and independent rail practice available. |
| [Station](ticket/before/station.png) → [rail date](ticket/before/trainsearch.png) | Similar names require comparing secondary text. | Place code and state on each row, keep aliases and Clear. Echo station plus code on return. |
| [Bus search](ticket/before/search.png) / [calendar](ticket/before/calendar.png) | The goal can fall beyond the visible dates. A clipped day is a weak scroll cue. | Distinguish goal and selection, add Today and Tomorrow, keep month arrows, full date, focus restoration and one shared 30-day selection. Bind swap only to valid routes. |
| [Bus results](ticket/before/buses.png) | Available rows have no explicit seat action before selection. | Show free count derived from the actual map, duration, type and fare. Keep the Explore price difference and date reminder. |
| [Seat](ticket/before/seat.png) | Small strike-throughs, low differentiation of free and occupied, little window context. | Add windows, driver, wider aisle, crossed seats, tick, seat position and fare above Continue. Keep taken taps explanatory. |
| [Train results](ticket/before/trains.png) | The second train partly falls below the fold. A spoken explanation of WL may be missed. | Keep two class choices together when they fit. Put the waitlist consequence on screen and preserve the cheaper alternative below. |
| [Passenger](ticket/before/passenger.png) | Names alone carry the decision. | Show the selected class and traveller together, mark selected by text and check. Never collect identities. |
| [Bus review](ticket/before/review.png) / [rail review](ticket/before/railreview.png) | Bus departure is absent and rail total can be below the fold. | Keep time with service and total adjacent to payment, itemise charges and preserve field-level Change. |
| [Pay](ticket/before/pay.png) → [confirm](ticket/before/confirm.png) → [practice keypad](ticket/before/pin.png) → [status](ticket/before/status.png) | Payment and booking can be mistaken for each other. | Keep Seekho Pay blue, merchant, amount, bank, recorded lines and silent mic at PIN. Issue only after settlement. |
| [Bus ticket](ticket/before/busticket.png) / [train ticket](ticket/before/trainticket.png) | Similar layouts dilute the distinction between a chosen seat and assigned berth. | Make seat or coach and berth the stub, with an obvious practice stamp, simulated reference, fare, route, day and times. Keep repeat and finish. |

## Scope boundary for approval

- [Bus](../src/recipe/bus.ts) ships plain and bus-date. [Journey builder](../src/recipe/bus-journeys.ts) adds Jaipur → Ajmer Tuesday and Delhi → Agra Thursday plus 30 directed Explore pairs across six cities. Preserve task rotation, route-specific price and taken seats, and no date rule in Explore. Guided routes are fixed. Swapping Explore cities can reuse the journey ID.
- [Train](../src/recipe/train.ts) ships plain, train-date and train-waitlist. Wrong station, over-budget class and wrong passenger are deterministic rules within those attempts. Separate train-name, train-class and train-moved defaults in the practice plan are future variations. Reverse rail routes need new station, service, goal and speech data.
- **Proposed additions** from the brief and practice plan include bus-name, bus-extra (₹49 preselected only in that lesson), bus-seat (all windows occupied), a fictional bus passenger and simulated reference. They require model, rule, total, restoration, language, audio and test coverage. The current bus has no passenger field or insurance charge. Do not silently change the plain lesson. Bus-moved is also planned.
- **Stops are separate scope.** Neither pickup nor drop inventories exist. A future step after seat would need paired stops per service with times and landmarks, valid ordering, review edits, ticket display, goals and recovery. Leave it out pending a separate decision.
- Preserve the step stack and provider. Back dismisses, Edit returns to a step, what-if rewinds to the offending field. Keep first explanation, self-correction, support changes, memory and independent retries. Keep demo isolated. Maintain processing, pending, failed, refund, matching, settled and restored checkout paths. No double payment or credentials in storage.
- Keep guidance in reserved space with expand, interrupt, replay, mute, listening and ask states. Maintain Sarvam-only runtime and local fallback. Do not restart narration on selection animation. Follow existing reduced-motion fades, still skeletons and instant seat fill. No new timers or haptics.
- After approval, test both languages in Devanagari alongside English, 200% scaling, small and large devices, screen readers, keyboard and reduced motion. Verify wrong defaults, full bus, taken seat, wrong traveller, WL and price corrections, date changes after review, payment recovery, offline completion and repeat visits. Ask learners to point out what is confirmed and what is payable before tapping. Record actual responses only.

## Trying the two directions

[Compare four screens](ticket/comparison.png) or open [the prototype](ticket/index.html) locally in a browser from the installed checkout. The study uses project Mukta files and the captured Home behind the sheet. Both designs share selections. On narrow screens switch between A and B. Jump to Train results and try WL 24, then select Nahar Express Sleeper. Choose Let me explore in Bus to try swapping. The sample clock starts on 28 December 2026.

This English study demonstrates visual decisions and selected recovery paths. It condenses checkout, shows text instead of running Sarvam, uses one task and the waitlist example, and previews the optional insurance control. It does not implement the production session, memory, audio, all variations or native navigation. The separate app implementation follows B. See [the decision](DECISIONS.md#december-28--ticket-booking-direction-b).

In Chrome I checked both designs through simulated tickets, including a month change, sold-out service, occupied seat, insurance and waitlist recovery, plus an Explore swap. I checked main layout widths at 320, 390 and 840 CSS pixels. These checks do not establish usability with learners or native accessibility.
