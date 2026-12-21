# Balloon Blast

A kids' party game for the holidays, similar to Mario Party's "Bowser's Big Blast".
The iPad is the stage (big screen). The phone is the host controller, linked to the iPad the same way Digital Deal or No Deal links its host phone (see https://github.com/hmarkus32/deal-or-no-deal: PeerJS over WebRTC, QR code to join).

Static site for GitHub Pages. No build step required.

The full game spec is in SPEC.md. Photos of the kids will be added to `assets/faces/` later; use placeholders until then.

## Run locally

Serve the repository with `python3 -m http.server 8000`. Open the computer’s LAN address on the iPad, for example `http://192.168.1.5:8000/`. Both devices need access to that address and to PeerJS Cloud for signaling. Use a network that allows WebRTC between devices.

Scan the iPad QR with the phone camera, or open `phone.html` and enter the four-character code. Keep the code private. Anyone joining the room can take over the controller. Leave the stage tab open. The phone automatically retries its connection, and the stage keeps the last completed action in tab session storage. Reloading the stage mid-roll returns to the last completed turn.

Sound is on by default. Tap the iPad stage once to unlock audio in Safari. Use the sound button to mute or unmute. On the phone, tap a face for a strike, or tap the spinning cube after the child picks candy. Two strikes skip the next scheduled turn. Undo reverses the last completed action, including any automatic skips. Reset starts again with Harvey.

## Photos and tests

Add square JPEGs to `assets/faces/` using lowercase first names such as `harvey.jpg`. Initial capitals also work. Missing photos use initials. Photos served from a public site will be public.

Run `node --test` with Node 20 or newer. For a two-device smoke test, join by QR, reload the phone during a roll, then give the next child two strikes. Check the skip and reset on both screens, undo, and end the game.

Static dependencies in `vendor/` are PeerJS 1.5.5, qrcode-generator 2.0.4 (MIT) and Fredoka Latin Bold from @fontsource/fredoka 5.3.1 (OFL).
