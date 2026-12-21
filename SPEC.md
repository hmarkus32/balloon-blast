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
- iPad = stage and host controls. Shows the balloon, the pump, the characters, animations, and all eight faces across the top.
- Phone = kids’ cube controller, linked to the iPad (QR code / room code, like Deal or No Deal's phone link). Shows all eight faces across the top too, whose turn it is, and the rotating cube to choose a pump count.
- Keep both screens in sync. Reconnect gracefully if either drops.

## Turn flow
1. Turns cycle youngest to oldest, then repeat from Harvey, until all the candy is gone.
2. Roll before taking any candy. The game does not track the amount of candy or a score.
3. On the phone, the cube cycles through gold 1, red 2, and green 3 every 1.3 seconds for Harvey, Goldie, Char and Penny, and every 0.75 seconds for Berkeley, Roman, Matix and Banks. Use the current turn after any skips. Reduce Motion retains a 3-second cycle. The kid taps to choose the number of pumps.
   - Show the solid top from slightly above, joined to the numbered sides during rotation and at rest.
   - On first contact, freeze the most visible face of the displayed frame. Between faces, choose the wider one. An exact tie keeps the outgoing face.
   - Send that number with the roll command. The iPad accepts only the numbers 1, 2, and 3. There is no random roll.
4. On the iPad, that kid's character walks over and pumps the balloon exactly that many times. Each pump adds air and the balloon visibly grows.
5. At the start of each balloon, secretly pick a random whole number from 10 to 15 (inclusive). When the total pumps on that balloon reaches that number, the balloon explodes on the kid who made the final pump.
   - If a roll would pass the limit, explode on the pump that reaches it.
6. If the balloon survives, prompt the kid to take one candy. If it pops, show the explosion and a no-candy message. A pop never gives or clears an X. Start a new balloon with a fresh secret limit from 10 to 15.
7. Then the next kid's turn.

## Naughty List
- Only a manual tap on an iPad face adds an X. Lock rolling while the Naughty List slams onto the stage and the name is written. Then display one complete X over the face on both devices.
- An X skips the next scheduled turn. Marking the current player does not interrupt their turn. Skip marked players in order, with no roll or candy, and clear each X as its skip is consumed. Marks cannot stack.
- Undo can reverse a Naughty List tap or restore the state before a turn, including any skips. The phone roster is display-only.

## Faces
- Use the original cropped photos in `assets/faces/<name>.jpg` with colored initials as a fallback.
- Show pending X marks on the faces on both the iPad and the phone.
- Highlight whose turn it is.

## Ending
- The host taps "End game" when the candy is gone. There is no winner and no score; the game just ends with a fun finale.

## Style
- Bright, playful, kid-friendly, big touch targets. Works in Safari on iPad and iPhone, landscape on iPad.
- Stage sound starts enabled. Unlock audio on the first iPad gesture and chime on unlock or unmute. Retry interrupted audio before each effect. Request playback mode where supported and keep a mute toggle.
- The iPad hosts Undo, Skip turn, Reset, and End game. Confirm Reset and End game.
- After joining, the phone only allows stopping the cube. Faces are display-only. The iPad ignores remote host commands.
