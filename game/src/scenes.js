// Five hand-drawn canvas scenes. Each scene is drawn twice from the same
// code; the right panel applies the level's difference list, so a difference
// is always a real change to a drawn object, never a hidden overlay.
export const PANEL_W = 560;
export const PANEL_H = 430;

const D = (id, x, y, r, label) => ({ id, x, y, r, label });

export const LEVELS = [
  {
    name: "Harbor Dawn", theme: "harbor", seconds: 150, hints: 3,
    tagline: "First light over the boats",
    palette: { sky: ["#ffe3b3", "#ffb4a2", "#8ecae6"], far: "#7d8fb3", near: "#5b7a99",
      ground: "#2a9d8f", ground2: "#1d7874", roof: "#c75146", wall: "#fff1d6", wall2: "#ffd9a0" },
    diffs: [
      D("sun", 478, 62, 40, "the sun changed colour"),
      D("sail", 128, 352, 34, "a stripe left the sail"),
      D("window", 112, 248, 26, "a window went dark"),
      D("birds", 262, 78, 34, "one bird flew away"),
      D("cat", 356, 388, 30, "the harbour cat vanished"),
      D("flag", 92, 122, 28, "the hill flag changed"),
      D("lantern", 332, 44, 26, "a lantern changed colour"),
    ],
  },
  {
    name: "Lantern Market", theme: "market", seconds: 140, hints: 3,
    tagline: "Stalls, spice and paper light",
    palette: { sky: ["#bde0fe", "#ffc8dd", "#fff3b0"], far: "#8e9cc4", near: "#6d7fa8",
      ground: "#e9c46a", ground2: "#d9a441", roof: "#9d4edd", wall: "#fff8e7", wall2: "#ffe5ec" },
    diffs: [
      D("awning", 238, 300, 42, "the awning lost a stripe"),
      D("sign", 238, 352, 30, "the sign arrow flipped"),
      D("apples", 46, 292, 34, "the tree fruit changed"),
      D("window", 112, 248, 26, "a window went dark"),
      D("hat", 402, 330, 28, "a hat changed colour"),
      D("balloon", 178, 132, 32, "a balloon drifted off"),
      D("cat", 356, 388, 30, "the market cat vanished"),
      D("flowers", 92, 402, 34, "the flowers changed colour"),
    ],
  },
  {
    name: "Clock Garden", theme: "garden", seconds: 130, hints: 3,
    tagline: "Tea time among the hedges",
    palette: { sky: ["#caf0f8", "#ade8f4", "#fefae0"], far: "#90b8a4", near: "#5f8d6e",
      ground: "#74c69d", ground2: "#40916c", roof: "#bc6c25", wall: "#fefae0", wall2: "#faedcd" },
    diffs: [
      D("clock", 288, 196, 34, "the clock tells another time"),
      D("smoke", 478, 158, 34, "the chimney smoke stopped"),
      D("apples", 46, 292, 34, "the tree fruit changed"),
      D("birds", 262, 78, 34, "one bird flew away"),
      D("flowers", 92, 402, 34, "the flowers changed colour"),
      D("hat", 402, 330, 28, "a hat changed colour"),
      D("cloud", 148, 56, 42, "a cloud appeared"),
      D("cat", 356, 388, 30, "the garden cat vanished"),
      D("lantern", 332, 44, 26, "a lantern changed colour"),
    ],
  },
  {
    name: "Night Festival", theme: "festival", seconds: 120, hints: 2,
    tagline: "Fireworks over the fairground",
    palette: { sky: ["#14213d", "#28365e", "#5a3d7a"], far: "#2c3a5e", near: "#1f2a47",
      ground: "#3a4a6b", ground2: "#2b3854", roof: "#e63946", wall: "#f1fa8c", wall2: "#ffd6a5" },
    diffs: [
      D("sun", 478, 62, 40, "the moon changed colour"),
      D("lantern", 332, 44, 26, "a lantern changed colour"),
      D("window", 112, 248, 26, "a window went dark"),
      D("clock", 288, 196, 34, "the clock tells another time"),
      D("balloon", 178, 132, 32, "a balloon drifted off"),
      D("sign", 238, 352, 30, "the sign arrow flipped"),
      D("hat", 402, 330, 28, "a hat changed colour"),
      D("cat", 356, 388, 30, "the festival cat vanished"),
      D("flag", 92, 122, 28, "the hill flag changed"),
      D("flowers", 92, 402, 34, "the flowers changed colour"),
    ],
  },
  {
    name: "Snowy Observatory", theme: "snow", seconds: 110, hints: 2,
    tagline: "Last scene: stars and snow",
    palette: { sky: ["#dbeafe", "#bfdbfe", "#f0f9ff"], far: "#a8bdd6", near: "#7d99bd",
      ground: "#f8fafc", ground2: "#dbe7f3", roof: "#4361ee", wall: "#ffffff", wall2: "#e0e7ff" },
    diffs: [
      D("sun", 478, 62, 40, "the sun changed colour"),
      D("cloud", 148, 56, 42, "a cloud appeared"),
      D("smoke", 478, 158, 34, "the chimney smoke stopped"),
      D("clock", 288, 196, 34, "the clock tells another time"),
      D("window", 112, 248, 26, "a window went dark"),
      D("apples", 46, 292, 34, "the pine baubles changed"),
      D("birds", 262, 78, 34, "one bird flew away"),
      D("sign", 238, 352, 30, "the sign arrow flipped"),
      D("hat", 402, 330, 28, "a hat changed colour"),
      D("cat", 356, 388, 30, "the snow cat vanished"),
      D("flowers", 92, 402, 34, "the winter berries changed"),
    ],
  },
];

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circle(c, x, y, r, fill) {
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { c.fillStyle = fill; c.fill(); }
}
function poly(c, pts, fill) {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath(); c.fillStyle = fill; c.fill();
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  [[0, 0, 26], [24, 4, 20], [-24, 5, 19], [8, -10, 20]].forEach(([dx, dy, r]) => {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); c.fill();
  });
}
function bird(c, x, y, s, color) {
  c.strokeStyle = color; c.lineWidth = 2.4; c.lineCap = "round";
  c.beginPath();
  c.moveTo(x - 11 * s, y); c.quadraticCurveTo(x - 4 * s, y - 7 * s, x, y);
  c.quadraticCurveTo(x + 4 * s, y - 7 * s, x + 11 * s, y);
  c.stroke();
}
function tree(c, x, y, s, leaf, fruit, fruitOn) {
  c.fillStyle = "#7f5539";
  rr(c, x - 5 * s, y - 44 * s, 10 * s, 48 * s, 4 * s); c.fill();
  [[0, -78, 34], [-26, -56, 25], [26, -56, 25], [0, -48, 28]].forEach(([dx, dy, r]) =>
    circle(c, x + dx * s, y + dy * s, r * s, leaf));
  if (fruitOn) {
    [[-18, -70], [14, -86], [24, -52], [-4, -52], [-28, -44]].forEach(([dx, dy]) =>
      circle(c, x + dx * s, y + dy * s, 5.5 * s, fruit));
  }
}
function house(c, x, y, w, h, wall, roof, litWindows) {
  c.fillStyle = wall; rr(c, x, y, w, h, 5); c.fill();
  poly(c, [[x - 8, y + 4], [x + w / 2, y - 40], [x + w + 8, y + 4]], roof);
  c.fillStyle = "#8a5a44"; rr(c, x + w / 2 - 11, y + h - 42, 22, 42, 9); c.fill();
  circle(c, x + w / 2 + 6, y + h - 21, 2.6, "#ffd166");
  litWindows.forEach(([wx, wy, lit]) => {
    c.fillStyle = lit ? "#ffd166" : "#40506b";
    rr(c, wx, wy, 24, 28, 4); c.fill();
    c.strokeStyle = "rgba(70,45,30,.55)"; c.lineWidth = 2;
    c.beginPath();
    c.moveTo(wx + 12, wy); c.lineTo(wx + 12, wy + 28);
    c.moveTo(wx, wy + 14); c.lineTo(wx + 24, wy + 14);
    c.stroke();
  });
}
function person(c, x, y, coat, hat) {
  c.strokeStyle = "#33415c"; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.moveTo(x, y - 26); c.lineTo(x - 8, y); c.moveTo(x, y - 26); c.lineTo(x + 9, y); c.stroke();
  c.fillStyle = coat; rr(c, x - 11, y - 56, 22, 34, 9); c.fill();
  circle(c, x, y - 66, 11, "#f2c49b");
  c.fillStyle = hat;
  c.beginPath(); c.arc(x, y - 70, 13, Math.PI, 0); c.fill();
  rr(c, x - 17, y - 72, 34, 5, 2); c.fill();
}
function cat(c, x, y, body) {
  c.fillStyle = body;
  c.beginPath(); c.ellipse(x, y, 20, 12, 0, 0, Math.PI * 2); c.fill();
  circle(c, x + 18, y - 9, 10, body);
  poly(c, [[x + 11, y - 16], [x + 14, y - 26], [x + 18, y - 16]], body);
  poly(c, [[x + 20, y - 16], [x + 25, y - 25], [x + 27, y - 14]], body);
  c.strokeStyle = body; c.lineWidth = 5; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - 18, y - 2);
  c.quadraticCurveTo(x - 32, y - 14, x - 26, y - 26); c.stroke();
  circle(c, x + 21, y - 10, 1.8, "#16213a");
}
function lantern(c, x, y, color, glow) {
  if (glow) circle(c, x, y, 26, "rgba(255,209,102,.20)");
  c.strokeStyle = "rgba(40,30,20,.6)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(x, y - 30); c.lineTo(x, y - 13); c.stroke();
  c.fillStyle = color;
  c.beginPath(); c.ellipse(x, y, 13, 16, 0, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "rgba(90,40,20,.35)"; c.lineWidth = 1.4;
  [-7, 0, 7].forEach((dx) => {
    c.beginPath(); c.ellipse(x, y, Math.abs(dx) + 3, 16, 0, 0, Math.PI * 2); c.stroke();
  });
  c.fillStyle = "#8a5a44"; rr(c, x - 6, y - 18, 12, 5, 2); c.fill();
  rr(c, x - 6, y + 13, 12, 5, 2); c.fill();
}

export function drawScene(c, level, variant, time = 0) {
  const p = level.palette;
  const active = new Set(level.diffs.map((d) => d.id));
  const changed = (id) => variant === 1 && active.has(id);
  const night = level.theme === "festival";

  const sky = c.createLinearGradient(0, 0, 0, PANEL_H);
  sky.addColorStop(0, p.sky[0]); sky.addColorStop(0.55, p.sky[1]); sky.addColorStop(1, p.sky[2]);
  c.fillStyle = sky; c.fillRect(0, 0, PANEL_W, PANEL_H);

  if (night || level.theme === "snow") {
    c.fillStyle = night ? "rgba(255,255,255,.9)" : "rgba(255,255,255,.75)";
    for (let i = 0; i < 46; i++) {
      const sx = (i * 97 + 31) % PANEL_W, sy = (i * 53 + 17) % 190;
      circle(c, sx, sy, night ? 1.7 : 2.4, c.fillStyle);
    }
  }
  if (night) { // fireworks, identical in both panels
    [[120, 84, "#ffd166"], [430, 118, "#ff8fab"], [300, 58, "#8ecae6"]].forEach(([fx, fy, col]) => {
      c.strokeStyle = col; c.lineWidth = 2.4; c.lineCap = "round";
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        c.beginPath();
        c.moveTo(fx + Math.cos(a) * 8, fy + Math.sin(a) * 8);
        c.lineTo(fx + Math.cos(a) * 26, fy + Math.sin(a) * 26);
        c.stroke();
      }
    });
  }

  // Sun / moon (difference: colour)
  const sunColor = changed("sun") ? "#ff7b54" : (night ? "#f4f1de" : "#ffd166");
  circle(c, 478, 62, 44, night ? "rgba(244,241,222,.18)" : "rgba(255,209,102,.28)");
  circle(c, 478, 62, 30, sunColor);
  if (night) circle(c, 466, 54, 6, "#ddd6bd"), circle(c, 490, 72, 4.5, "#ddd6bd");

  cloud(c, 84, 52, 0.9, night ? "rgba(70,84,120,.85)" : "rgba(255,255,255,.92)");
  cloud(c, 392, 96, 0.7, night ? "rgba(70,84,120,.7)" : "rgba(255,255,255,.8)");
  if (changed("cloud")) cloud(c, 148, 56, 1.0, "rgba(255,255,255,.95)");

  // Birds (difference: the third bird)
  const birdColor = night ? "#cfd8ff" : "#33415c";
  bird(c, 232, 72, 1, birdColor);
  bird(c, 292, 88, 0.85, birdColor);
  if (!changed("birds")) bird(c, 262, 62, 0.92, birdColor);

  // Balloon (difference: present / gone)
  if (!changed("balloon")) {
    c.strokeStyle = "rgba(51,65,92,.7)"; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(178, 150); c.quadraticCurveTo(186, 176, 178, 198); c.stroke();
    c.fillStyle = "#ef476f";
    c.beginPath(); c.ellipse(178, 130, 17, 21, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(255,255,255,.45)";
    c.beginPath(); c.ellipse(171, 121, 5, 9, -0.4, 0, Math.PI * 2); c.fill();
    poly(c, [[172, 149], [184, 149], [178, 157]], "#c9184a");
  }

  // Hills and the hill flag (difference: flag colour)
  poly(c, [[0, 210], [92, 128], [196, 210]], p.far);
  poly(c, [[150, 214], [300, 118], [452, 214]], p.near);
  poly(c, [[392, 212], [500, 140], [560, 196], [560, 214]], p.far);
  if (level.theme === "snow") {
    poly(c, [[70, 150], [92, 128], [114, 150], [100, 144], [92, 152], [82, 144]], "#ffffff");
    poly(c, [[276, 142], [300, 118], [324, 142], [310, 135], [300, 144], [288, 135]], "#ffffff");
  }
  c.strokeStyle = "#5a4632"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(92, 128); c.lineTo(92, 96); c.stroke();
  poly(c, [[92, 96], [92, 112], [118, 104]], changed("flag") ? "#4361ee" : "#ef476f");

  // Lantern string across the top (difference: middle lantern colour)
  c.strokeStyle = "rgba(51,65,92,.55)"; c.lineWidth = 2;
  c.beginPath(); c.moveTo(196, 8); c.quadraticCurveTo(332, 44, 468, 6); c.stroke();
  lantern(c, 252, 30, "#ff9f1c", night);
  lantern(c, 332, 44, changed("lantern") ? "#2ec4b6" : "#ef476f", night);
  lantern(c, 412, 30, "#ffd166", night);

  // Ground / water
  const ground = c.createLinearGradient(0, 300, 0, PANEL_H);
  ground.addColorStop(0, p.ground); ground.addColorStop(1, p.ground2);
  c.fillStyle = ground; c.fillRect(0, 306, PANEL_W, PANEL_H - 306);
  c.fillStyle = "rgba(255,255,255,.20)";
  c.beginPath(); c.ellipse(280, 312, 330, 16, 0, 0, Math.PI * 2); c.fill();
  if (level.theme === "harbor") {
    c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = 2.4; c.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const wy = 330 + i * 12, wx = (i * 83 + Math.sin(time * 1.4 + i) * 6) % 520;
      c.beginPath(); c.moveTo(wx, wy); c.quadraticCurveTo(wx + 18, wy - 5, wx + 38, wy); c.stroke();
    }
  } else {
    poly(c, [[238, 430], [292, 318], [330, 318], [392, 430]],
      level.theme === "snow" ? "#e8eff7" : "rgba(255,244,214,.65)");
  }

  // Houses: left house window (difference), clock tower, right house + chimney
  house(c, 66, 216, 104, 96, p.wall, p.roof, [
    [100, 234, !changed("window")], [132, 234, true],
  ]);
  house(c, 404, 222, 112, 90, p.wall2, p.roof, [
    [428, 240, true], [466, 240, true],
  ]);
  c.fillStyle = "#9c6644"; rr(c, 470, 176, 16, 34, 3); c.fill();
  if (!changed("smoke")) {
    [[478, 162, 9], [486, 146, 12], [498, 128, 15]].forEach(([sx, sy, r]) =>
      circle(c, sx, sy, r, "rgba(255,255,255,.82)"));
  }
  // Clock tower (difference: hand positions)
  c.fillStyle = p.wall; rr(c, 258, 176, 60, 138, 6); c.fill();
  poly(c, [[250, 180], [288, 132], [326, 180]], p.roof);
  circle(c, 288, 196, 25, "#fffdf5");
  c.strokeStyle = "#8a5a44"; c.lineWidth = 4;
  c.beginPath(); c.arc(288, 196, 25, 0, Math.PI * 2); c.stroke();
  c.fillStyle = "#33415c";
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(c, 288 + Math.sin(a) * 19, 196 - Math.cos(a) * 19, 1.7, "#33415c");
  }
  const hourA = changed("clock") ? 2.6 : 5.2;
  const minA = changed("clock") ? 0.4 : 3.6;
  c.strokeStyle = "#16213a"; c.lineWidth = 4; c.lineCap = "round";
  c.beginPath(); c.moveTo(288, 196);
  c.lineTo(288 + Math.sin(hourA) * 12, 196 - Math.cos(hourA) * 12); c.stroke();
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(288, 196);
  c.lineTo(288 + Math.sin(minA) * 18, 196 - Math.cos(minA) * 18); c.stroke();
  circle(c, 288, 196, 3, "#c75146");
  c.fillStyle = "#8a5a44"; rr(c, 276, 272, 24, 42, 10); c.fill();

  // Trees (difference: fruit / bauble colour)
  const leaf = level.theme === "snow" ? "#2d6a4f" : night ? "#2f5d50" : "#40916c";
  tree(c, 46, 356, 1.05, leaf, changed("apples") ? "#ffd166" : "#ef476f", true);
  tree(c, 522, 360, 0.95, leaf, "#ff9f1c", true);
  tree(c, 196, 330, 0.62, leaf, "#ef476f", false);

  // Market stall / garden bench block (differences: awning stripe, sign arrow)
  c.fillStyle = "#a47148"; rr(c, 186, 316, 104, 52, 5); c.fill();
  c.fillStyle = "#8a5a44"; rr(c, 196, 330, 84, 8, 3); c.fill();
  ["#ef476f", "#ffd166", "#2ec4b6", "#4361ee", "#ff9f1c"].forEach((col, i) => {
    circle(c, 206 + i * 17, 326, 7, col);
  });
  for (let i = 0; i < 6; i++) {
    const stripe = i % 2 === 0;
    c.fillStyle = changed("awning") && i === 3 ? "#fff8e7" : stripe ? "#ef476f" : "#fff8e7";
    poly(c, [[180 + i * 19, 300], [199 + i * 19, 300], [205 + i * 19, 318], [186 + i * 19, 318]], c.fillStyle);
  }
  c.strokeStyle = "#7f5539"; c.lineWidth = 4;
  c.beginPath(); c.moveTo(190, 316); c.lineTo(190, 368); c.moveTo(286, 316); c.lineTo(286, 368); c.stroke();
  // Signpost (difference: arrow direction)
  c.fillStyle = "#7f5539"; rr(c, 234, 336, 7, 52, 3); c.fill();
  const dir = changed("sign") ? -1 : 1;
  c.fillStyle = "#ffd166";
  poly(c, dir > 0
    ? [[214, 340], [252, 340], [264, 352], [252, 364], [214, 364]]
    : [[262, 340], [224, 340], [212, 352], [224, 364], [262, 364]], "#ffd166");
  c.fillStyle = "#7f5539";
  c.font = "bold 13px system-ui, sans-serif"; c.textAlign = "center";
  c.fillText(level.theme === "harbor" ? "PIER" : level.theme === "garden" ? "TEA" : "FAIR", 238, 357);

  // Boat on the harbour, cart elsewhere (difference: sail stripe)
  if (level.theme === "harbor") {
    poly(c, [[78, 382], [184, 382], [166, 404], [96, 404]], "#9c6644");
    c.strokeStyle = "#7f5539"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(128, 382); c.lineTo(128, 316); c.stroke();
    poly(c, [[132, 320], [132, 378], [172, 378]], "#fff8e7");
    poly(c, [[124, 328], [124, 378], [92, 378]], "#ffe5ec");
    if (!changed("sail")) {
      c.fillStyle = "#ef476f";
      poly(c, [[132, 344], [132, 358], [156, 358], [148, 344]], "#ef476f");
    }
    circle(c, 128, 314, 5, "#ffd166");
  } else {
    c.fillStyle = "#b08968"; rr(c, 96, 368, 74, 30, 6); c.fill();
    circle(c, 112, 404, 11, "#5a4632"); circle(c, 154, 404, 11, "#5a4632");
    circle(c, 112, 404, 4, "#d6ccc2"); circle(c, 154, 404, 4, "#d6ccc2");
    ["#ff9f1c", "#ef476f", "#ffd166", "#2ec4b6"].forEach((col, i) =>
      circle(c, 108 + i * 17, 364, 9, col));
  }

  // People (difference: hat colour)
  person(c, 402, 392, "#4361ee", changed("hat") ? "#2ec4b6" : "#ef476f");
  person(c, 452, 398, "#ff9f1c", "#ffd166");
  person(c, 330, 404, "#9d4edd", "#fff8e7");

  // Cat (difference: present / gone)
  if (!changed("cat")) cat(c, 356, 390, night ? "#e9c46a" : "#5a4632");

  // Flower / berry row (difference: colour)
  const flower = changed("flowers") ? "#4361ee" : "#ef476f";
  for (let i = 0; i < 7; i++) {
    const fx = 58 + i * 13, fy = 404 + (i % 2) * 7;
    c.strokeStyle = "#2d6a4f"; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(fx, fy + 12); c.lineTo(fx, fy); c.stroke();
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      circle(c, fx + Math.cos(a) * 4.4, fy + Math.sin(a) * 4.4, 3.4, flower);
    }
    circle(c, fx, fy, 2.6, "#ffd166");
  }
  for (let i = 0; i < 6; i++) {
    const fx = 470 + i * 14, fy = 408 + (i % 2) * 6;
    circle(c, fx, fy, 4.6, i % 2 ? "#ffd166" : "#ff9f1c");
  }

  // Bushes, path stones and grass tufts: texture that is identical in both
  // panels, so the real differences have somewhere to hide.
  const bush = night ? "#274b43" : "#2d6a4f";
  [[150, 318, 20], [352, 322, 24], [560, 330, 26], [8, 336, 24]].forEach(([bx, by, br]) => {
    circle(c, bx, by, br, bush);
    circle(c, bx - br * 0.55, by + 5, br * 0.66, bush);
    circle(c, bx + br * 0.55, by + 5, br * 0.66, bush);
  });
  c.fillStyle = "rgba(90,70,50,.28)";
  [[300, 356], [322, 384], [296, 410], [340, 424]].forEach(([sx, sy]) => {
    c.beginPath(); c.ellipse(sx, sy, 13, 5, 0, 0, Math.PI * 2); c.fill();
  });
  c.strokeStyle = night ? "rgba(160,220,190,.5)" : "rgba(45,106,79,.65)";
  c.lineWidth = 2; c.lineCap = "round";
  for (let i = 0; i < 16; i++) {
    const gx = 24 + ((i * 67) % 520), gy = 392 + ((i * 29) % 30);
    c.beginPath();
    c.moveTo(gx, gy); c.lineTo(gx - 4, gy - 9);
    c.moveTo(gx + 4, gy); c.lineTo(gx + 5, gy - 11);
    c.moveTo(gx + 8, gy); c.lineTo(gx + 13, gy - 8);
    c.stroke();
  }
  // Bunting between the houses (market and festival only)
  if (level.theme === "market" || level.theme === "festival") {
    c.strokeStyle = "rgba(51,65,92,.6)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(168, 226); c.quadraticCurveTo(214, 252, 260, 224); c.stroke();
    c.beginPath(); c.moveTo(316, 224); c.quadraticCurveTo(362, 250, 406, 228); c.stroke();
    const flagCols = ["#ef476f", "#ffd166", "#2ec4b6", "#ff9f1c", "#9d4edd"];
    for (let i = 0; i < 5; i++) {
      const fx = 182 + i * 17, fy = 236 + Math.sin((i / 4) * Math.PI) * 8;
      poly(c, [[fx, fy], [fx + 13, fy - 2], [fx + 6, fy + 13]], flagCols[i]);
      const gx2 = 330 + i * 17, gy2 = 234 + Math.sin((i / 4) * Math.PI) * 8;
      poly(c, [[gx2, gy2], [gx2 + 13, gy2 - 2], [gx2 + 6, gy2 + 13]], flagCols[(i + 2) % 5]);
    }
  }

  if (level.theme === "snow") { // snowman, same in both
    circle(c, 512, 392, 20, "#ffffff"); circle(c, 512, 362, 14, "#ffffff");
    circle(c, 507, 359, 2, "#16213a"); circle(c, 517, 359, 2, "#16213a");
    poly(c, [[512, 363], [526, 366], [512, 368]], "#ff9f1c");
    c.fillStyle = "#ef476f"; rr(c, 500, 372, 24, 6, 3); c.fill();
  }
  if (level.theme === "garden") { // pond
    c.fillStyle = "rgba(116,198,255,.75)";
    c.beginPath(); c.ellipse(452, 414, 62, 13, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2;
    c.beginPath(); c.ellipse(452, 414, 38, 7, 0, 0, Math.PI * 2); c.stroke();
  }

  // Soft vignette so both panels feel like one printed picture.
  const vg = c.createRadialGradient(280, 215, 190, 280, 215, 430);
  vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(10,16,34,.16)");
  c.fillStyle = vg; c.fillRect(0, 0, PANEL_W, PANEL_H);
}
