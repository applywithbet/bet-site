# Well
The plan sheet's layout, and the pattern for any sheet that sets a few cards side by side: a soft recess holding white cards and, when something is on offer, one ink card.

- `.bet-well`: a grid of two or three cards, 12px apart and 12px from its edge, `radius-sheet`, the page grey mixed into white (`bg` 55% in `surface`). In a wide sheet dialog it sits 12px in from the dialog's sides and bottom (`.bet-dialog-wide > .bet-well`). On a phone the cards stack.
- `.bet-well-card`: a white card (`surface`, `radius-list`, `shadow-well-card`, 32px in).
- `.bet-card-ink`: at most one per well, for the thing on offer (Bet Pro) and its main action (Card).
- Inside either card: `.bet-card-body` (a `.bet-card-title` at 500, a `.bet-card-text` line, meters or tags) and a `.bet-card-foot` (a fact or a `.bet-price` on the left; the action, a `.bet-btn` or a `.bet-link`, on the right). Tags sit at the foot of the words, so two cards' tags line up.
- The head above it: the two-tone title (`.bet-title-lead`), the glass tabs on their track, the round Close (Dialog).
- Pixel glyphs only: `check` and `lock` in tags, `arrow-right` on the button, `close` on Close.
- Keep it to one line of words per card. Numbers go in the display face (meters, the price).
