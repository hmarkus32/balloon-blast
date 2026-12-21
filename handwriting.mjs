// Single-line lettering in pen order for the eight names. Each M lifts the pen.
const letters = {
  H: [32, "M6 3L3 36M28 2L24 36M2 20L29 17"],
  G: [34, "M30 10C30 -5 3 4 3 24S30 37 29 20L17 22"],
  C: [30, "M27 10C25 -7 2 6 3 25Q4 44 26 30"],
  P: [30, "M6 4L3 36M2 6C36 -8 36 22 6 21"],
  B: [31, "M6 5L3 35M2 6C31 -6 34 14 10 18C37 12 34 39 3 35"],
  R: [31, "M6 4L3 36M2 6C35 -7 33 20 6 20L26 36"],
  M: [39, "M2 36L7 3L17 28L33 2L34 36"],
  a: [23, "M19 20C10 8 -4 33 6 36Q13 38 19 17Q15 37 21 35"],
  r: [18, "M4 17L3 35Q6 12 16 18"],
  v: [22, "M2 17Q4 34 8 36Q15 30 20 16"],
  e: [22, "M3 28C26 23 17 9 7 19C-5 33 7 42 20 31"],
  y: [22, "M3 17Q-1 51 19 18C15 65 -7 50 6 43L21 34"],
  o: [22, "M14 17C2 12 -4 37 9 36C22 36 23 17 14 17"],
  l: [13, "M3 26Q17 1 8 3C3 4 -1 43 11 34"],
  d: [23, "M17 20C7 9 -4 35 6 36Q15 37 21 2Q15 35 21 35"],
  i: [10, "M5 17Q1 37 7 35M6 9L6 8"],
  h: [23, "M6 3L3 36Q20 0 18 30Q17 36 21 35"],
  n: [23, "M4 17L3 36Q20 0 18 30Q17 36 21 35"],
  k: [23, "M6 2L3 36M19 16L5 27L20 36"],
  m: [34, "M4 17L3 35Q17 0 15 35Q30 1 29 30Q28 36 32 35"],
  t: [17, "M10 7Q0 47 15 33M1 18L16 16"],
  x: [22, "M3 17L19 36M19 16L2 36"],
  s: [19, "M16 19C12 11 -3 22 9 25S16 40 2 34"],
};

export async function writeName(name, reduced) {
  const sheet = document.querySelector("#parchment");
  const ink = document.querySelector("#signature");
  ink.replaceChildren();
  ink.setAttribute("aria-label", name);
  let x = 0;
  for (const letter of name) {
    const [width, strokes] = letters[letter];
    for (const d of strokes.match(/M[^M]+/g)) {
      const path = document.createElementNS(ink.namespaceURI, "path");
      path.setAttribute("d", d);
      path.setAttribute("transform", `translate(${x} 0)`);
      ink.append(path);
    }
    x += width + 2;
  }
  ink.setAttribute("viewBox", `${x / 2 - 105} -4 210 60`);
  const overlay = document.querySelector("#naughty");
  overlay.hidden = false;
  if (!reduced) {
    const strokes = [...ink.children];
    const lengths = strokes.map((p) => p.getTotalLength());
    const speed = 1100 / lengths.reduce((sum, n) => sum + n, 0);
    let delay = 420;
    const animations = strokes.map((path, i) => {
      const length = lengths[i];
      path.style.strokeDasharray = length;
      const duration = length * speed;
      const animation = path.animate(
        [{ strokeDashoffset: String(length) }, { strokeDashoffset: "0" }],
        { duration, delay, fill: "backwards" },
      );
      delay += duration;
      return animation.finished;
    });
    sheet.animate(
      [
        {
          transform: "translateY(-65%) scale(1.75) rotate(-12deg)",
          opacity: 0,
        },
        { transform: "scale(.93) rotate(2deg)", opacity: 1, offset: 0.57 },
        { transform: "scale(1.05) rotate(-1deg)", offset: 0.8 },
        { transform: "none" },
      ],
      { duration: 400, easing: "ease-in" },
    );
    await Promise.all(animations);
  }
  await new Promise((resolve) => setTimeout(resolve, reduced ? 1100 : 800));
  overlay.hidden = true;
}
