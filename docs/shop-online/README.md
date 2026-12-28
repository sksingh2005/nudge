# Shop online · Compact list

Both versions use the two original products and the ₹500 task. The comparison uses Chromium at 390 × 844. The baseline from 69f2151 shows the two results after Shop sarees. B opens directly to both.

| Decision | Before | After |
|---|---|---|
| Compare products | ![Photo grid](current-catalog-390.png) | ![Compact list](en-390-catalog.png) |
| Choose payment | ![Payment choices below the fold](current-review-390.png) | ![Both payment choices visible](en-390-review.png) |

## Other captures

- [Cotton details](en-390-product.png), [Hindi rose correction](hi-360-rose.png), [two units](en-360-double.png), [Marathi review](mr-360-review.png)
- [Cash receipt](en-360-cash.png), [Seekho Pay confirmation](en-390-confirm.png), [UPI receipt](en-390-paid.png)
- iOS simulator [catalogue](ios-list.png), [Accessibility Medium](ios-large.png), [cash receipt](ios-cash.png)

## Checks on December 28, 2026

Web runs blocked API routes. English reached UPI at 390 px and cash at 360 and 1280 px. Hindi and Marathi reached cash at 360 px. The Marathi run tapped A+ once. The enlarged iOS capture uses the simulator’s system text setting. An English recovery run included a zero-result query, silk comparison, two units, reopening and emptying the cart, re-adding, changing Office to Home and editing from review.

Expo’s iOS smoke gate passed. The cash walkthrough used the CLI to invoke controls on the simulator with microphone permission denied. Android compiled, but no Android platform tools were available for a device run. Physical phones, screen readers, live Sarvam, gesture behaviour and learner research remain unverified. No real order or payment.
