# Learning to order food

## Evidence and design choices

| Observation | What the learner practices |
| --- | --- |
| [Zomato’s India listing](https://apps.apple.com/in/app/zomato-food-delivery-dining/id434613896) describes search, ratings, photos and Veg Mode. [Swiggy’s product team](https://blog.swiggy.com/news/here-are-small-but-impactful-tech-driven-features-to-enhance-convenience-for-you-on-the-swiggy-app/) describes the effort of typing dish names and the value of spoken discovery. | Search local dish or restaurant names in three languages, or browse without typing. Compare rating and delivery time. A veg filter narrows the menu. The microphone stays dedicated to Nudge questions. |
| [A live Swiggy thali menu](https://www.swiggy.com/city/kolkata/draupadis-m-c-garden-road-dumdum-kolkata-rest617689) groups dietary information, price, description, a photo and Add. Similar photographs make a poor dietary test. | Read both the symbol and the name. Add changes into a quantity control. The practice cart holds one dish type at a time. Switching dishes replaces that selection. |
| [Baymard’s checkout observations](https://baymard.com/blog/current-state-of-checkout-ux) describe errors with typed quantities. [Swiggy’s transaction terms](https://www.swiggy.com/terms-and-conditions?is_app=true) distinguish the price of food from additional charges. | Update quantity in place. Show item subtotal separately from the final bill. Two ₹125 meals plus ₹20 delivery and ₹10 packing cost ₹280. An optional ₹30 tip brings that to ₹310. These are fictional teaching amounts. |
| [Baymard’s review study](https://baymard.com/research-articles/office-depot-order-review-experience) shows the value of editing an order directly at review. | Change a row, keep the rest, check the payment timing and place a pretend order. Cash means nothing due now. Selecting UPI demonstrates a mismatch without initiating payment. |

These sources describe patterns. They do not establish a common pixel layout across app versions. Follow the Food motion row in Design, keep fictional names and use original food photography.

## Shopping audit and implementation sequence

1. Reuse the shopping route, provider, goal, pinned companion and scroll reveal. Keep search text on device. Food choices describe the cart directly since the menu has no separate inspection screen.
2. Model restaurant, dish, quantity, tip, saved address and method as choices. Recompute totals from the same fields in the cart, review, question context and result. Guard the receipt and allow a missed check to reach the existing consequence and rewind flow.
3. Use the same pointed speech beats, timed nudges, replay and deterministic rules as shopping. Record Hindi, Marathi and English with the project’s Bulbul generator. Check default and corrected attempts, review edits, narrow screens and real clip playback. Human language and device review remain separate checks.

## Checks for first-time users

- [W3C's cognitive accessibility guidance](https://www.w3.org/WAI/WCAG2/supplemental/patterns/o4p07-step-instructions/) recommends short steps with instructions close to the activity. Each menu beat highlights the label or the next control, with separate clips for one, two and excess portions. An early browser check caught a generated welcome saying a dish had already been selected. Food now follows shopping’s prepared purchase path, reserving live generation for questions.
- [FSSAI’s labelling illustrations](https://www.fssai.gov.in/upload/uploadfiles/files/Compendium_Labelling_Display_04_01_2022.pdf#page=14) provide a familiar reference for the square-enclosed circle and triangle. Pair each with words so colour is never the only signal.
- [Swiggy's order tracking reference](https://mcp.swiggy.com/builders/docs/reference/food/track_food_order/) distinguishes tracking an existing order from placing it. End with the practice receipt and a spoken explanation of where tracking fits. No driver or live delivery is simulated.
