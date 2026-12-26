# Dialog
A plain solid panel that asks one question.

- Product addition, built from the panel. Use the native `dialog` element with `.bet-dialog` and `showModal()`; the backdrop is a neutral dim.
- `.bet-dialog-body` (one-colour `.bet-dialog-title`, then plain lines) and `.bet-dialog-actions` (the dark pill for the answer, outline for "Cancel").
- A wide sheet (`.bet-dialog.bet-dialog-wide`, the plan sheet) has a head (`.bet-dialog-head`): the two-tone title (`<span class="bet-title-lead">Free plan.</span> Here's what's left.`, 1.85rem at 500), the glass tabs on a track of their own (`.bet-tabs.bet-tabs-track`) and a round glass Close (`.bet-icon-btn.bet-icon-btn-lg` with `data-bet-glass`); then a well of cards (see Well). `radius-dialog`, `shadow-dialog`. On a phone it rises from the bottom.
- A short question keeps a one-colour title. No colour field, glow or kicker label in any dialog.
