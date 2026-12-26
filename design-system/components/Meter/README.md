# Meter
What is left of something counted ("5 of 5 left"), as Bet's purple to blue segments.

- `.bet-meters` lists them, one `li` each: a `.bet-meter-top` (the label, then `.bet-meter-n` with the number in the display face, "of 5 left" muted) over a `.bet-meter`.
- `.bet-meter` holds one `<i>` per unit up to 12; lit ones are `.on`, and `--t` (0 to 1) places each along the purple (`chip-purple-ink`) to blue (`primary`) blend. More than 12: `.bet-meter.is-bar` with one `<i>` and `--p` the share left.
- Segments count down as they are used, so a full row is a fresh week. A used-up row keeps its grey track and its number goes `muted`.
- They grow in one after another when the card first appears (30ms apart); with reduced motion they are simply there.
