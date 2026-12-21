# Balloon Blast

A kids' party game for the holidays, similar to Mario Party's "Bowser's Big Blast".
The iPad is the stage (big screen). The phone is the kids’ cube controller, linked to the iPad the same way Digital Deal or No Deal links its host phone (see https://github.com/hmarkus32/deal-or-no-deal: PeerJS over WebRTC, QR code to join).

Static site for GitHub Pages. No build step required.

The full game spec is in SPEC.md. Photos of the kids will be added to `assets/faces/` later; use placeholders until then.

## Run locally

Serve the repository with `python3 -m http.server 8000`. Open the computer’s LAN address on the iPad, for example `http://192.168.1.5:8000/`. Both devices need access to that address and to PeerJS Cloud for signaling. Use a network that allows WebRTC between devices.

Scan the iPad QR with the phone camera, or open `phone.html` and enter the four-character code. Keep the code private. Anyone joining the room can take over the controller. Leave the stage tab open. The phone automatically retries its connection, and the stage keeps the last completed action in tab session storage. Reloading the stage mid-roll returns to the last completed turn.

Sound is enabled by default. Tap the iPad stage or “Tap for sound” once and listen for a two-note chime. Tap “Sound on” to mute or “Sound off” to re-enable and test. If the chime is inaudible, raise media volume, check the audio output device and turn off Silent Mode. Safari controls whether playback can override Silent Mode.

After picking candy, the child taps the spinning cube on the phone to choose the displayed pump count. The faces on the phone are for display only.

On the iPad, tap a face for a strike. Use Undo, Skip turn, Reset, or End game below the stage. Reset and End game ask for confirmation. Two strikes skip the next scheduled turn. Undo reverses the last completed action, including any automatic skips. Reset starts again with Harvey.

## Photos and tests

Add square JPEGs to `assets/faces/` using lowercase first names such as `harvey.jpg`. Initial capitals also work. Missing photos use initials. Photos served from a public site will be public.

Run `node --test` with Node 20 or newer. For a two-device smoke test, join by QR, reload the phone during a roll, then give the next child two strikes. Check the skip and reset on both screens, undo, and end the game.

Static dependencies in `vendor/` are PeerJS 1.5.5, qrcode-generator 2.0.4 (MIT) and Fredoka Latin Bold from @fontsource/fredoka 5.3.1 (OFL).
