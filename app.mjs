import { writeName } from "./handwriting.mjs";
import {
  cubeFrame,
  validRoll,
  names,
  fresh,
  limit,
  advance,
  strike,
  pump,
} from "./rules.mjs";
const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const phone = params.has("phone");
const colors = [
  "#8d56ed",
  "#ff9b16",
  "#ec458d",
  "#12baa7",
  "#4385f6",
  "#ff5846",
  "#79bb24",
  "#c650c9",
];
const images = [];
const faces = names.map((name, i) => {
  const el = document.createElement(phone ? "div" : "button");
  el.innerHTML = '<div class="avatar">' + name[0] + "</div>" + name;
  el.style.setProperty("--shirt", colors[i]);
  $("header").append(el);
  if (!phone) {
    el.onclick = () => hostAction("strike", i);
    el.setAttribute("aria-label", "Add " + name + " to the Naughty List");
  }
  const img = new Image();
  img.onload = () => {
    images[i] = img.src;
    photo(el.firstChild, i);
    if (current === i) portrait(i);
  };
  img.onerror = () => {
    img.onerror = null;
    img.src = "assets/faces/" + name + ".jpg";
  };
  img.src = "assets/faces/" + name.toLowerCase() + ".jpg";
  return el;
});
function photo(el, i) {
  el.style.backgroundImage = images[i] ? 'url("' + images[i] + '")' : "none";
  el.textContent = images[i] ? "" : names[i][0];
}
function portrait(i) {
  const image = $("#portrait");
  $("#initial").textContent = images[i] ? "" : names[i][0];
  if (!images[i]) image.removeAttribute("href");
  else if (image.getAttribute("href") !== images[i])
    image.setAttribute("href", images[i]);
}

// Project a square from above. All three surfaces share the same corners,
// avoiding gaps and Safari's flattening of nested CSS 3D transforms.
const sides = [...document.querySelectorAll("#cube g")];
const lid = $("#cube-top");
const star = $("#cube-star");
function drawCube(front, a, b) {
  const tilt = 0.32;
  const height = 94;
  function corner(x, z) {
    const depth = b * x + a * z;
    return [(a * x - b * z) * (1 + depth / 500), tilt * depth - height / 2];
  }
  const left = corner(-50, 50);
  const near = corner(50, 50);
  const right = corner(50, -50);
  const far = corner(-50, -50);
  lid.setAttribute("points", [left, near, right, far].join(" "));
  star.setAttribute(
    "transform",
    `matrix(${a} ${b * tilt} ${-b} ${a * tilt} 0 ${-height / 2})`,
  );

  const edge = [left, near, right];
  sides.forEach((side, i) => {
    const offset = (i - front + 3) % 3;
    // Perspective hides the trailing edge just before a face turns square.
    const visible = offset < 2 && edge[offset + 1][0] > edge[offset][0];
    side.style.display = visible ? "" : "none";
    if (!visible) return;
    const [x, y] = edge[offset];
    const [u, v] = edge[offset + 1];
    side.firstElementChild.setAttribute(
      "points",
      [
        [x, y],
        [u, v],
        [u, v + height],
        [x, y + height],
      ].join(" "),
    );
    side.lastElementChild.setAttribute(
      "transform",
      `matrix(${(u - x) / 100} ${(v - y) / 100} 0 1 ${(x + u) / 2} ${(y + v + height) / 2 + 24})`,
    );
  });
}
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let frame, visibleRoll;
function showCube(result, ended) {
  cancelAnimationFrame(frame);
  if (ended) return;
  function draw(time) {
    const { front, a, b, value } = result
      ? { front: result - 1, a: 1, b: 0, value: result }
      : cubeFrame(time, current, reducedMotion.matches);
    // Select the last displayed frame even when a tap falls between repaints.
    visibleRoll = value;
    drawCube(front, a, b);
    if (!result) frame = requestAnimationFrame(draw);
  }
  draw(performance.now());
}
let current,
  conn,
  peer,
  room,
  revision,
  view,
  lastSeen = 0,
  waiting = false;
let game = fresh(),
  previous = null,
  busy = false,
  roll = 0,
  message = "",
  started = false;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const turnTitle = () => names[current] + "’s turn!";
function render(s) {
  view = s;
  current = s.turn;
  const lobby = !phone && !started;
  document.body.className = phone ? "phone" : lobby ? "lobby" : "";
  faces.forEach((el, i) => {
    el.className = "face" + (current === i && !s.ended ? " active" : "");
    const marked = Boolean(s.strikes[i]);
    el.firstChild.className = "avatar" + (marked ? " out" : "");
    if (!phone) el.disabled = lobby || s.busy || s.ended || marked;
  });
  $("h1").textContent = s.ended
    ? "Great job, everyone!"
    : s.message || turnTitle();
  if (lobby) $("h1").innerHTML = "Balloon <span>Blast!</span>";
  if (phone) {
    $("form").hidden = true;
    $("#play").hidden = false;
    showCube(s.roll, s.ended);
    $("#roll").disabled = s.busy || waiting || s.ended || !conn?.open;
    $("#roll").hidden = s.ended;
    $("p").textContent = !conn?.open
      ? "Reconnecting…"
      : s.ended
        ? "Party complete!"
        : s.busy
          ? s.roll
            ? "Rolled " + s.roll + "!"
            : "Next up…"
          : "Tap to stop the cube!";
  } else {
    document.querySelectorAll("nav button").forEach((b) => {
      b.disabled =
        lobby ||
        s.busy ||
        (b.dataset.action === "undo" && !s.undo) ||
        (s.ended && ["end", "skip"].includes(b.dataset.action));
    });
    $("#scene").style.setProperty("--shirt", colors[current]);
    portrait(current);
    $("#ball").style.scale =
      lobby || s.ended
        ? 1
        : 0.42 + Math.min(s.air, 10) * 0.048 + Math.max(0, s.air - 10) * 0.03;
    if (started && !conn?.open)
      $("#statusLine").textContent = "Reconnect • " + room;
  }
}
function celebrate() {
  for (let i = 0; i < 100; i++) {
    const piece = document.createElement("div");
    piece.style.cssText =
      "position:fixed;pointer-events:none;z-index:5;top:48%;left:52%;width:12px;height:20px;background:" +
      colors[i % 8];
    document.body.append(piece);
    piece
      .animate(
        [
          { transform: "translate(0,0)" },
          {
            transform:
              "translate(" +
              (Math.random() * 120 - 60) +
              "vw," +
              -Math.random() * 60 +
              "vh) rotate(360deg)",
            offset: 0.38,
          },
          {
            transform:
              "translate(" +
              (Math.random() * 125 - 62) +
              "vw,65vh) rotate(800deg)",
          },
        ],
        1500 + Math.random() * 900,
      )
      .finished.then(() => piece.remove());
  }
}
const muteButton = $("#mute");
let audio, output, player;
let muted = false;
let confirmed = false;
let attempt = 0;

function updateSoundLabel() {
  muteButton.textContent = muted
    ? "Sound off"
    : confirmed && audio?.state === "running"
      ? "Sound on"
      : "Tap for sound";
}

function createAudio() {
  let playback = false;
  try {
    if (navigator.audioSession) {
      navigator.audioSession.type = "playback";
      playback = navigator.audioSession.type === "playback";
    }
  } catch {
    // Some Safari versions expose the session but restrict changes.
  }
  const Context = window.AudioContext || window.webkitAudioContext;
  audio = new Context();
  audio.onstatechange = updateSoundLabel;
  output = audio.createGain();

  // Older iOS can silence direct Web Audio. Route the actual game mix
  // through a media element when the playback session API is unavailable.
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  if (!playback && ios && audio.createMediaStreamDestination) {
    try {
      const stream = audio.createMediaStreamDestination();
      const element = new Audio();
      element.srcObject = stream.stream;
      output.connect(stream);
      player = element;
      return;
    } catch {
      // MediaStream playback is optional. Direct output still works unmuted.
    }
  }
  output.connect(audio.destination);
}

async function resumeAudio() {
  // Start both calls synchronously while the user gesture is still active.
  const ready = audio.state === "running" ? undefined : audio.resume();
  if (player?.paused) {
    const element = player;
    try {
      await element.play();
    } catch {
      if (player === element) {
        player = undefined;
        output.disconnect();
        output.connect(audio.destination);
      }
    }
  }
  await ready;
  return audio.state === "running";
}

function tone(from, to, duration, delay = 0) {
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const start = audio.currentTime + delay;
  const end = start + duration;
  osc.frequency.setValueAtTime(from, start);
  osc.frequency.exponentialRampToValueAtTime(to, end);
  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(0.32, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, end);
  osc.connect(gain).connect(output);
  osc.start(start);
  osc.stop(end);
}

async function unlockAudio() {
  const id = ++attempt;
  muted = false;
  confirmed = false;
  try {
    if (!audio || audio.state === "closed") createAudio();
    output.gain.value = 1;
    if ((await resumeAudio()) && id === attempt) {
      confirmed = true;
      tone(660, 660, 0.32);
      tone(880, 880, 0.42, 0.16);
    }
  } catch {
    // Keep the button available for a fresh gesture if playback was denied.
  }
  updateSoundLabel();
}

if (!phone) {
  // A remote command cannot grant playback permission on the iPad.
  function onGesture(event) {
    if (muteButton.contains(event.target) || muted) return;
    if (!confirmed || audio.state !== "running" || player?.paused)
      unlockAudio();
  }
  document.addEventListener("touchend", onGesture, { passive: true });
  document.addEventListener("click", onGesture, true);
  muteButton.onclick = () => {
    if (muted || !confirmed || audio.state !== "running") return unlockAudio();
    ++attempt;
    muted = true;
    output.gain.value = 0;
    updateSoundLabel();
  };
}

async function sound(from, to, duration) {
  if (muted || !audio) return;
  const id = attempt;
  const requested = performance.now();
  try {
    if (!(await resumeAudio())) return;
    // Don't replay queued strokes if Safari waited for another gesture.
    if (muted || id !== attempt || performance.now() - requested > 500) return;
    tone(from, to, duration);
  } catch {
    confirmed = false;
    updateSoundLabel();
  }
}
function publish() {
  const { turn, strikes, ended, air } = game;
  const s = {
    turn,
    strikes,
    ended,
    air,
    busy,
    message,
    roll,
    undo: !!previous,
    rev: ++revision,
  };
  render(s);
  if (conn?.open) conn.send(s);
}
function save() {
  sessionStorage.setItem(
    "blast",
    JSON.stringify({ room, game, previous, started, naughtyList: true }),
  );
}
// Each pump gets a new timeline, even when two strokes share a render frame.
function pumpStroke() {
  function move(selector, up, down) {
    return $(selector).animate(
      [{ transform: up }, { transform: down, offset: 0.45 }, { transform: up }],
      { duration: 550, easing: "linear" },
    ).finished;
  }
  return Promise.all([
    move("#handle", "translateY(0px)", "translateY(65px)"),
    move("#cookie-arm", "rotate(-51deg)", "rotate(1deg)"),
  ]);
}
async function act(cmd) {
  if (
    busy ||
    cmd?.rev !== revision ||
    !["strike", "roll", "skip", "end", "undo", "reset"].includes(cmd.action)
  )
    return;
  const action = cmd.action;
  if (action === "roll" && !validRoll(cmd.roll)) return;
  if (game.ended && !["undo", "reset"].includes(action)) return;
  if (action === "undo") {
    if (!previous) return;
    game = previous;
    previous = null;
  } else {
    const before = structuredClone(game);
    if (action === "strike") {
      const marked = structuredClone(game);
      if (!strike(marked, cmd.i)) return;
      busy = true;
      message = "Naughty List";
      publish();
      await writeName(names[cmd.i], reducedMotion.matches);
      game = marked;
    }
    previous = before;
    if (action === "end") {
      game.ended = true;
      celebrate();
      sound(300, 1200, 0.9);
    }
    if (action === "reset") game = fresh();
    if (action === "roll" || action === "skip") {
      busy = true;
      const scene = $("#scene");
      if (action === "roll") {
        roll = cmd.roll;
        message =
          names[game.turn] + " • " + roll + (roll === 1 ? " pump!" : " pumps!");
        publish();
        scene.classList.add("walk", "atPump");
        $("#kid").style.transform = "translateX(0)";
        await sleep(750);
        scene.classList.remove("walk");
        for (let n = 0; n < roll; n++) {
          const stroke = pumpStroke();
          sound(180, 60, 0.25);
          await sleep(250);
          const popped = pump(game);
          if (popped) {
            scene.classList.add("pop");
            message = "POP! No candy!";
            celebrate();
            sound(900, 30, 0.45);
          } else sound(360 + game.air * 20, 760 + game.air * 24, 0.33);
          publish();
          await stroke;
          if (!popped && n === roll - 1) {
            message = "Take a candy!";
            publish();
            await sleep(1200);
          } else await sleep(140);
          if (popped) {
            await sleep(1300);
            scene.classList.remove("pop");
            break;
          }
        }
      }
      scene.classList.remove("atPump");
      $("#kid").style.transform = "translateX(-32px)";
      roll = 0;
      const skipped = advance(game);
      if (skipped.length) {
        message = skipped.join(", ") + " skipped!";
        publish();
        await sleep(1700);
      }
    }
  }
  busy = false;
  message = "";
  save();
  publish();
}
function hostAction(action, i) {
  if (phone || !started || busy) return;
  if (
    ["end", "reset"].includes(action) &&
    !confirm(action === "end" ? "End the party?" : "Reset the whole game?")
  )
    return;
  act({ action, i, rev: revision });
}
function stopCube() {
  if (
    !phone ||
    !conn?.open ||
    waiting ||
    !view ||
    view.busy ||
    view.ended ||
    !validRoll(visibleRoll)
  )
    return;
  const command = { action: "roll", roll: visibleRoll, rev: view.rev };
  waiting = true;
  // Freeze locally before the round trip. The next stage snapshot takes over.
  render({ ...view, roll: command.roll, busy: true });
  conn.send(command);
}
// Capture contact, not release. Keep click activation for assistive tech.
$("#roll").onpointerdown = (event) => {
  if (event.isPrimary && event.button === 0) stopCube();
};
$("#roll").onclick = (event) => {
  if (event.detail === 0 || !window.PointerEvent) stopCube();
};
document
  .querySelectorAll("nav button")
  .forEach((b) => (b.onclick = () => hostAction(b.dataset.action)));

// A single stage owns the room. Rejoining phones receive its current revision.
const id = () => "hmarkus32-balloon-" + room.toLowerCase();
function bind(c) {
  c.on("error", () => {
    if (conn === c) drop();
  });
  c.on("close", () => {
    if (conn === c) drop();
  });
  c.on("open", () => {
    if (phone && c.peer && c.peer !== id()) {
      c.close();
      return;
    }
    if (conn && conn !== c) conn.close();
    conn = c;
    lastSeen = Date.now();
    if (!phone) {
      started = true;
      $("#statusLine").hidden = false;
      save();
      $("#statusLine").textContent = "Phone linked";
      publish();
    }
  });
  c.on("data", (data) => {
    if (conn !== c) return;
    lastSeen = Date.now();
    if (data === "ping") {
      c.send("pong");
      return;
    }
    if (data === "pong") return;
    if (phone) {
      waiting = false;
      if (data.ended && !view?.ended) celebrate();
      render(data);
    } else if (data?.action === "roll") act(data);
  });
}
function drop() {
  const old = conn;
  conn = null;
  old?.close();
  if (view) render(view);
}
let pending = 0;
function connect() {
  if (!room) return;
  if (!peer || peer.destroyed) {
    peer = new Peer(phone ? undefined : id());
    peer.on("error", (err) => {
      if (!phone)
        $("#status").textContent =
          err.type === "unavailable-id"
            ? "Room busy • retrying…"
            : "Offline • retrying…";
      else if (!view) $("form button").textContent = "Retry link";
    });
    if (!phone) {
      peer.on("connection", bind);
      peer.on("open", () => {
        $("#status").textContent = "Scan QR or enter code";
      });
    }
    return;
  }
  if (peer.disconnected) peer.reconnect();
  if (conn?.open) {
    if (Date.now() - lastSeen > 10000) drop();
    else conn.send("ping");
  } else if (phone && peer.open && Date.now() > pending) {
    pending = Date.now() + 5000;
    const c = peer.connect(id(), { reliable: true });
    if (c) {
      bind(c);
      setTimeout(() => {
        if (!c.open) c.close();
      }, 4900);
    }
  }
}
function join() {
  room = $("input").value.trim().toUpperCase();
  if (!/^[A-Z2-9]{4}$/.test(room)) {
    room = "";
    return;
  }
  history.replaceState(null, "", "?phone&room=" + room);
  $("form button").textContent = "Connecting…";
  pending = 0;
  connect();
}
if (phone) {
  document.body.className = "phone";
  $("footer").remove();
  faces.forEach((el) => {
    el.className = "face";
  });
  $("form").onsubmit = (e) => {
    e.preventDefault();
    join();
  };
  $("input").value = params.get("room") || "";
  join();
} else {
  const saved = JSON.parse(sessionStorage.getItem("blast"));
  if (saved) {
    ({ room, game, previous, started } = saved);
    // Replace out-of-range balloons from older tabs, including undo state.
    // Keep each turn, strike and any pumps still below the new limit.
    const replacements = new Map();
    for (const state of [game, previous]) {
      // Only a completed X in an older save carried a pending skip.
      if (state && !saved.naughtyList)
        state.strikes = state.strikes.map((count) => (count === 2 ? 1 : 0));
      if (state?.target > 15) {
        if (!replacements.has(state.target))
          replacements.set(state.target, limit());
        state.target = replacements.get(state.target);
        if (state.air >= state.target) state.air = 0;
      }
    }
  } else
    room = Array.from(
      crypto.getRandomValues(new Uint8Array(4)),
      (v) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[v % 32],
    ).join("");
  revision = Date.now();
  save();
  const qr = qrcode(0, "M");
  const url = new URL("phone.html", location.href);
  url.searchParams.set("room", room);
  qr.addData(url.href);
  qr.make();
  $("#qr").innerHTML = qr.createImgTag(6, 24, "Scan to link the phone");
  $("#room").textContent = room;
  const line = document.createElement("span");
  line.id = "statusLine";
  $("footer").append(line);
  line.hidden = !started;
  $("#kid").style.transform = "translateX(-32px)";
  publish();
  connect();
}
setInterval(connect, 1600);
