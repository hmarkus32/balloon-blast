# Balloon Blast: game spec

## Contestants (turn order, youngest to oldest)
1. Harvey (youngest)
2. Goldie
3. Char
4. Penny
5. Berkeley
6. Roman
7. Matix
8. Banks (oldest)

## Devices
- iPad = stage. Shows the balloon, the pump, the characters, animations, and all eight faces across the top.
- Phone = host controller, linked to the iPad (QR code / room code, like Deal or No Deal's phone link). Shows all eight faces across the top too, whose turn it is, and the rapidly rotating cube to roll.
- Keep both screens in sync. Reconnect gracefully if either drops.

## Turn flow
1. Turns cycle youngest to oldest, then repeat from Harvey, until all the candy is gone.
2. The kid whose turn it is picks a real candy from a real pot. Nothing about candy is tracked on screen, except a host "Candy is gone / End game" button on the phone.
3. On the phone, the kid taps a rapidly rotating cube. It stops on 1, 2, or 3.
4. On the iPad, that kid's character walks over and pumps the balloon exactly that many times. Each pump adds air and the balloon visibly grows.
5. At the start of each balloon, secretly pick a random whole number from 10 to 15 (inclusive). When the total pumps on that balloon reaches that number, the balloon explodes on the kid who made the final pump.
   - If a roll would pass the limit, explode on the pump that reaches it.
6. After an explosion, show it dramatically, give the strike, then start a fresh balloon with a new secret number from 10 to 15.
7. Then the next kid's turn.

## Strikes
- If the balloon explodes on you, you get one strike, shown as one diagonal line of an X over your face.
- A second strike completes the X. A kid with two strikes is skipped on their next turn: they don't pick a candy and don't roll. After that skipped turn, their strikes reset to zero.
- The host can also give a strike by tapping a kid's face on the phone (for being naughty or too crazy). Same rules apply.
- The turn order only changes when someone is skipped. Otherwise it stays youngest to oldest.

## Faces
- Placeholder faces for now: each kid's name with a distinct colored circle and initial. Design it so real photos can be dropped into `assets/faces/<name>.jpg` later and used automatically.
- Show strike marks on the faces on both the iPad and the phone.
- Highlight whose turn it is.

## Ending
- The host taps "End game" when the candy is gone. There is no winner and no score; the game just ends with a fun finale.

## Style
- Bright, playful, kid-friendly, big touch targets. Works in Safari on iPad and iPhone, landscape on iPad.
- Pump, inflate, and pop sound effects are welcome (Web Audio), with a mute toggle.
- Host controls on the phone: undo last action, manually skip, reset game.
