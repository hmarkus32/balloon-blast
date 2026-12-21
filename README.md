# Balloon Blast

A kids' party game for the holidays, similar to Mario Party's "Bowser's Big Blast".
The iPad is the stage (big screen). The phone is the kids’ cube controller, linked to the iPad the same way Digital Deal or No Deal links its host phone (see https://github.com/hmarkus32/deal-or-no-deal: PeerJS over WebRTC, QR code to join).

Static site for GitHub Pages. No build step required.

The full game spec is in SPEC.md. The game loads photos from `assets/faces/` and uses initials when a photo is missing.

## Run locally

Serve the repository with `python3 -m http.server 8000`. Open the computer’s LAN address on the iPad, for example `http://192.168.1.5:8000/`. Both devices need access to that address and to PeerJS Cloud for signaling. Use a network that allows WebRTC between devices.

Scan the iPad QR with the phone camera, or open `phone.html` and enter the four-character code. Keep the code private. Anyone joining the room can take over the controller. Leave the stage tab open. The phone automatically retries its connection, and the stage keeps the last completed action in tab session storage. Reloading the stage mid-roll returns to the last completed turn.

Sound is enabled by default. Tap the iPad stage or “Tap for sound” once and listen for a two-note chime. Tap “Sound on” to mute or “Sound off” to re-enable and test. If the chime is inaudible, raise media volume, check the audio output device and turn off Silent Mode. Safari controls whether playback can override Silent Mode.

The child taps the spinning cube on the phone before taking candy. Each cycle takes 1.3 seconds for Harvey through Penny and 0.75 seconds for Berkeley through Banks. The most visible number sets the pump count. Take one candy if the balloon survives. A pop means no candy and no X. The faces on the phone are for display only.

On the iPad, tap a face to write that name on the Naughty List and add a full X on both screens. Use Undo, Skip turn, Reset, or End game below the stage. Reset and End game ask for confirmation. One X skips the next scheduled turn, then clears. Undo reverses the last completed action, including any automatic skips. Reset starts again with Harvey.

## Photos and tests

Add square JPEGs to `assets/faces/` using lowercase first names such as `harvey.jpg`. Initial capitals also work. Missing photos use initials. Photos served from a public site will be public.

Run `node --test` with Node 20 or newer. For a two-device smoke test, join by QR, reload the phone during a roll, then tap the next child’s face once on the iPad. Check the skip and reset on both screens, undo, and end the game.

Static dependencies in `vendor/` are PeerJS 1.5.5, qrcode-generator 2.0.4 (MIT) and Fredoka Latin Bold from @fontsource/fredoka 5.3.1 (OFL).
