# Card
A large solid panel standing on the page: a posting, a profile, a settings page. Details on the left, content on the right.

- `.bet-card`: `surface`, 24px radius (20px on phones), the masked `tile-line` edge, `shadow-raised`.
- A details column uses `.bet-dl` (label over value, faded lines between).
- Long text inside: 1.02rem at line-height 1.68 in ink at 88%, at most `measure` (62ch). Section titles use `.bet-title`.
- No gradients, glows or tinted fills in a white card. The page around it is `bg`.
- `.bet-card-ink`: the ink card, the one card on a screen a step deeper than the cards beside it, for the thing on offer and its main action or a page's headline numbers. Near black in the dark theme, a soft grey in the light one (every colour is an `ink-panel-*` token, so it needs no theme rule), lit softly from the top left (`ink-panel-top` to `ink-panel-bottom`, `ink-panel-sheen`), `shadow-ink-panel`, `radius-list`. It holds a `.bet-card-body` (`.bet-card-title`, `.bet-card-text`, tags at its foot) and a `.bet-card-foot` set off by its one line (a `.bet-price` and the main button). Inside it the ink tokens turn over: `.bet-btn` is the pill in the page's opposite colour (white in dark, black in light), `.bet-btn-outline` and `.bet-tag` take the card's tag fill, `.bet-link` the card's ink. At most one on a screen, beside white cards, usually in a well (see Well).
