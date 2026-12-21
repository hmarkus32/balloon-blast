import { names, fresh, limit, advance, strike, pump } from "./rules.mjs";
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
  const el = document.createElement(phone ? "button" : "div");
  el.innerHTML = '<div class="avatar">' + name[0] + "</div>" + name;
  el.style.setProperty("--shirt", colors[i]);
  $("header").append(el);
  el.onclick = () => send("strike", i);
  if (phone) el.setAttribute("aria-label", "Give " + name + " a strike");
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

// Project the two visible sides explicitly. Safari can flatten nested 3D
// transforms inside buttons. The stage chooses the result independently.
const sides = [...document.querySelectorAll("#cube i")];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let frame;
function showCube(result, ended) {
  cancelAnimationFrame(frame);
  if (ended) return;
  function draw(time) {
    const turn = result
      ? result - 1
      : time / (reducedMotion.matches ? 1000 : 100);
    const front = Math.floor(turn);
    const fraction = turn - front;
    const angle = ((1 - Math.cos(Math.PI * fraction)) * Math.PI) / 4;
    const a = Math.cos(angle),
      b = Math.sin(angle);
    sides.forEach((side, i) => {
      const offset = (i - (front % 3) + 3) % 3;
      const width = [a, b, 0][offset];
      side.hidden = width < 0.01;
      if (side.hidden) return;
      const shift = offset ? a : -b;
      side.style.transform =
        "translateX(" +
        shift * 50 +
        "%) matrix(" +
        width +
        "," +
        -shift * width * 0.22 +
        ",0,1,0,0)";
    });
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
    el.firstChild.className =
      "avatar" +
      (s.strikes[i] ? " hit" : "") +
      (s.strikes[i] === 2 ? " out" : "");
    el.disabled =
      !phone ||
      waiting ||
      s.busy ||
      s.ended ||
      !conn?.open ||
      s.strikes[i] === 2;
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
          : "Tap the cube to roll!";
    document.querySelectorAll("nav button").forEach((b) => {
      b.disabled =
        waiting ||
        !conn?.open ||
        s.busy ||
        (b.dataset.action === "undo" && !s.undo) ||
        (s.ended && ["end", "skip"].includes(b.dataset.action));
    });
  } else {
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
let audio,
  muted = false;
function unlockAudio() {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  audio ??= new Context();
  if (audio.state !== "running") audio.resume().catch(() => {});
}
if (!phone) {
  // A phone command cannot grant playback permission on the iPad.
  document.addEventListener("touchend", unlockAudio, { passive: true });
  document.addEventListener("click", unlockAudio, true);
}
$("#mute").onclick = () => {
  muted = !muted;
  $("#mute").textContent = muted ? "Sound off" : "Sound on";
};
function sound(from, to, duration) {
  if (muted || audio?.state !== "running") return;
  const osc = audio.createOscillator(),
    gain = audio.createGain(),
    end = audio.currentTime + duration;
  osc.frequency.value = from;
  osc.frequency.exponentialRampToValueAtTime(to, end);
  gain.gain.value = 0.2;
  gain.gain.exponentialRampToValueAtTime(0.001, end);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(end);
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
    JSON.stringify({ room, game, previous, started }),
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
  if (game.ended && !["undo", "reset"].includes(action)) return;
  if (action === "undo") {
    if (!previous) return;
    game = previous;
    previous = null;
  } else {
    const before = structuredClone(game);
    if (action === "strike" && !strike(game, cmd.i)) return;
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
        roll = 1 + Math.floor(Math.random() * 3);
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
            message = "POP! " + names[game.turn] + "!";
            celebrate();
            sound(900, 30, 0.45);
          } else sound(360 + game.air * 20, 760 + game.air * 24, 0.33);
          publish();
          await stroke;
          await sleep(140);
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
function send(action, i) {
  if (!phone || !conn?.open || waiting || !view) return;
  if (
    ["end", "reset"].includes(action) &&
    !confirm(action === "end" ? "End the party?" : "Reset the whole game?")
  )
    return;
  waiting = true;
  conn.send({ action, i, rev: view.rev });
  render(view);
}
$("#roll").onclick = () => send("roll");
document
  .querySelectorAll("nav button")
  .forEach((b) => (b.onclick = () => send(b.dataset.action)));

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
    } else act(data);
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
  faces.forEach((el) => {
    el.className = "face";
    el.disabled = true;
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
