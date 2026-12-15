// Lantern Market — a spot-the-difference game in five scenes.
// Click a difference in either picture (or use the keyboard crosshair),
// beat the clock, spend hints wisely, and clear every scene.
import { LEVELS, PANEL_W, PANEL_H, drawScene } from "./scenes.js";
import {
  unlockAudio, setMuted, isMuted, playFind, playWrong, playHint,
  playClick, playTick, playClear, playTimeUp,
} from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const W = 1280, H = 720;
const PANELS = [{ x: 36, y: 122 }, { x: 684, y: 122 }];
const params = new URLSearchParams(location.search);
const shotMode = params.get("shot");

const state = {
  screen: "menu", // menu | playing | paused | cleared | timeup
  levelIndex: 0,
  found: new Set(),
  score: 0,
  totalScore: 0,
  combo: 0,
  lastFindAt: -99,
  wrong: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  timeLeft: 0,
  elapsed: 0,
  message: "",
  messageUntil: 0,
  hintId: null,
  hintUntil: 0,
  ripples: [],
  particles: [],
  floaters: [],
  shakeUntil: 0,
  crosshair: { panel: 0, x: 280, y: 215, visible: false },
  best: {},
  lastTickSecond: -1,
  startedAt: 0,
};

function level() { return LEVELS[state.levelIndex]; }
function remaining() { return level().diffs.length - state.found.size; }
function now() { return performance.now() / 1000; }

function say(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = now() + seconds;
}

export function startLevel(index, keepTotal = false) {
  state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
  state.found = new Set();
  state.score = 0;
  if (!keepTotal) state.totalScore = 0;
  state.combo = 0;
  state.lastFindAt = -99;
  state.wrong = 0;
  state.hintsLeft = level().hints;
  state.hintsUsed = 0;
  state.timeLeft = level().seconds;
  state.elapsed = 0;
  state.hintId = null;
  state.ripples = []; state.particles = []; state.floaters = [];
  state.lastTickSecond = -1;
  state.screen = "playing";
  state.startedAt = now();
  say(`${level().name}: find ${level().diffs.length} differences!`, 3);
}

function finishLevel() {
  const timeBonus = Math.round(state.timeLeft) * 10;
  const hintBonus = state.hintsLeft * 100;
  state.score += timeBonus + hintBonus;
  state.totalScore += state.score;
  const prev = state.best[state.levelIndex] || 0;
  if (state.score > prev) state.best[state.levelIndex] = state.score;
  state.screen = "cleared";
  state.clearBonus = { timeBonus, hintBonus };
  playClear();
  burst(640, 300, "#ffd166", 90);
}

function burst(x, y, color, n = 26) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const sp = 40 + Math.random() * 190;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60,
      life: 0.9 + Math.random() * 0.7, born: now(),
      color: [color, "#2ec4b6", "#ef476f", "#ffffff"][i % 4],
      r: 2 + Math.random() * 3.4,
    });
  }
}

export function markAt(panel, px, py) {
  if (state.screen !== "playing") return;
  unlockAudio();
  const hit = level().diffs.find((d) =>
    !state.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= d.r + 8);
  const origin = PANELS[panel];
  if (hit) {
    state.found.add(hit.id);
    const t = now();
    state.combo = t - state.lastFindAt <= 7 ? state.combo + 1 : 1;
    state.lastFindAt = t;
    const points = 100 + (state.combo - 1) * 25;
    state.score += points;
    state.hintId = null;
    playFind(state.combo);
    for (const p of PANELS) {
      state.ripples.push({ x: p.x + hit.x, y: p.y + hit.y, born: t, good: true });
      burst(p.x + hit.x, p.y + hit.y, "#7bf1a8", 16);
    }
    state.floaters.push({
      x: origin.x + hit.x, y: origin.y + hit.y - 34,
      text: `+${points}${state.combo > 1 ? `  combo ×${state.combo}` : ""}`,
      born: t,
    });
    say(remaining() ? `Found: ${hit.label}. ${remaining()} to go.` : `Found: ${hit.label}!`, 2.4);
    if (remaining() === 0) finishLevel();
  } else {
    const already = level().diffs.some((d) =>
      state.found.has(d.id) && Math.hypot(d.x - px, d.y - py) <= d.r + 8);
    if (already) { say("Already found that one.", 1.4); return; }
    state.wrong += 1;
    state.combo = 0;
    state.timeLeft = Math.max(0, state.timeLeft - 5);
    state.shakeUntil = now() + 0.32;
    state.ripples.push({ x: origin.x + px, y: origin.y + py, born: now(), good: false });
    playWrong();
    say("Not there — minus 5 seconds.", 1.8);
    if (state.timeLeft <= 0) timeUp();
  }
}

function timeUp() {
  state.screen = "timeup";
  state.timeLeft = 0;
  playTimeUp();
  say("Time up — the amber rings show what was left.", 4);
}

export function useHint() {
  if (state.screen !== "playing") return;
  unlockAudio();
  if (state.hintsLeft <= 0) { say("No hints left in this scene.", 1.8); playWrong(); return; }
  const left = level().diffs.filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  const pick = left[Math.floor(Math.random() * left.length)];
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 50);
  state.hintId = pick.id;
  state.hintUntil = now() + 2.6;
  playHint();
  say("Hint: watch the pulsing ring…", 2.2);
}

function togglePause() {
  if (state.screen === "playing") { state.screen = "paused"; playClick(); }
  else if (state.screen === "paused") { state.screen = "playing"; playClick(); }
}
function toggleMute() {
  setMuted(!isMuted());
  say(isMuted() ? "Sound off." : "Sound on.", 1.2);
  if (!isMuted()) playClick();
}

// ---------- drawing helpers ----------
function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(str, x, y, size, color, align = "left", weight = 700) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Avenir Next", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(str, x, y);
}
function pill(x, y, w, h, fill) {
  rr(x, y, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
}

const buttons = [];
function button(id, x, y, w, h, label, opts = {}) {
  const enabled = opts.enabled !== false;
  buttons.push({ id, x, y, w, h, enabled });
  rr(x, y, w, h, 14);
  ctx.fillStyle = opts.primary ? "#ffd166" : enabled ? "rgba(255,255,255,.10)" : "rgba(255,255,255,.04)";
  ctx.fill();
  ctx.strokeStyle = opts.primary ? "#e9b949" : "rgba(255,255,255,.22)";
  ctx.lineWidth = 1.5; ctx.stroke();
  text(label, x + w / 2, y + h / 2 + 1, opts.size || 17,
    opts.primary ? "#3a2c07" : enabled ? "#f4f6ff" : "#7c8aa8", "center", 800);
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#1b2745"); g.addColorStop(0.6, "#16213a"); g.addColorStop(1, "#101827");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // string of paper lanterns along the top edge
  ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(640, 44, 1280, 6); ctx.stroke();
  const cols = ["#ef476f", "#ffd166", "#2ec4b6", "#ff9f1c", "#9d4edd"];
  for (let i = 0; i < 13; i++) {
    const x = 60 + i * 97;
    const y = 2 + Math.sin((i / 12) * Math.PI) * 10;
    ctx.fillStyle = cols[i % cols.length];
    ctx.beginPath(); ctx.ellipse(x, y + 9, 8, 10.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.beginPath(); ctx.ellipse(x - 2.4, y + 5, 2.6, 4.6, -0.3, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHeader() {
  text("🏮 LANTERN MARKET", 36, 58, 27, "#ffffff", "left", 900);
  text("spot the difference", 38, 86, 15, "#93a4c4", "left", 600);
  const lv = level();
  pill(430, 40, 250, 52, "rgba(255,255,255,.08)");
  text(`Scene ${state.levelIndex + 1} · ${lv.name}`, 555, 58, 17, "#ffffff", "center", 800);
  text(lv.tagline, 555, 80, 12.5, "#93a4c4", "center", 600);

  // timer bar
  const frac = Math.max(0, state.timeLeft / lv.seconds);
  pill(706, 44, 250, 20, "rgba(255,255,255,.12)");
  if (frac > 0) {
    pill(706, 44, Math.max(20, 250 * frac), 20,
      state.timeLeft <= 15 ? "#ef476f" : state.timeLeft <= 35 ? "#ff9f1c" : "#2ec4b6");
  }
  const mm = Math.floor(state.timeLeft / 60);
  const ss = String(Math.floor(state.timeLeft % 60)).padStart(2, "0");
  text(`⏱ ${mm}:${ss}`, 831, 84, 19, state.timeLeft <= 15 ? "#ff8fab" : "#ffffff", "center", 900);

  pill(978, 40, 126, 52, "rgba(255,209,102,.16)");
  text("SCORE", 1041, 54, 11, "#ffd166", "center", 800);
  text(String(state.score + (state.screen === "cleared" ? 0 : 0)), 1041, 76, 22, "#ffffff", "center", 900);
  pill(1116, 40, 128, 52, "rgba(255,255,255,.08)");
  text("COMBO", 1180, 54, 11, "#93a4c4", "center", 800);
  text(state.combo > 1 ? `×${state.combo} 🔥` : "—", 1180, 76, 20, "#ffffff", "center", 900);
}

function drawPanels(time) {
  const shake = now() < state.shakeUntil
    ? Math.sin(now() * 70) * 5 * (state.shakeUntil - now()) : 0;
  PANELS.forEach((p, i) => {
    ctx.save();
    ctx.translate(shake * (i ? -1 : 1), 0);
    // frame
    rr(p.x - 6, p.y - 6, PANEL_W + 12, PANEL_H + 12, 20);
    ctx.fillStyle = "#f4ead8"; ctx.fill();
    ctx.save();
    rr(p.x, p.y, PANEL_W, PANEL_H, 14); ctx.clip();
    ctx.translate(p.x, p.y);
    drawScene(ctx, level(), i, shotMode ? 1.2 : time);
    ctx.restore();
    text(i === 0 ? "ORIGINAL" : "CHANGED", p.x + 14, p.y + 20, 12,
      "rgba(255,255,255,.92)", "left", 900);
    ctx.restore();
  });

  // found markers on both panels, hint ring, time-up reveal
  const t = now();
  for (const d of level().diffs) {
    const found = state.found.has(d.id);
    const reveal = state.screen === "timeup" && !found;
    if (!found && !reveal) continue;
    for (const p of PANELS) {
      const x = p.x + d.x, y = p.y + d.y;
      ctx.beginPath(); ctx.arc(x, y, d.r * 0.82, 0, Math.PI * 2);
      ctx.strokeStyle = found ? "#12b76a" : "#ff9f1c";
      ctx.lineWidth = 4.5; ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, d.r * 0.82 + 5, 0, Math.PI * 2);
      ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2; ctx.stroke();
      if (found) {
        ctx.beginPath(); ctx.arc(x + d.r * 0.62, y - d.r * 0.62, 11, 0, Math.PI * 2);
        ctx.fillStyle = "#12b76a"; ctx.fill();
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2.6; ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(x + d.r * 0.62 - 5, y - d.r * 0.62);
        ctx.lineTo(x + d.r * 0.62 - 1.5, y - d.r * 0.62 + 4);
        ctx.lineTo(x + d.r * 0.62 + 5.5, y - d.r * 0.62 - 4.5);
        ctx.stroke();
      }
    }
  }
  if (state.hintId && t < state.hintUntil) {
    const d = level().diffs.find((x) => x.id === state.hintId);
    if (d) for (const p of PANELS) {
      const pulse = d.r + 10 + Math.sin(t * 9) * 7;
      ctx.beginPath(); ctx.arc(p.x + d.x, p.y + d.y, pulse, 0, Math.PI * 2);
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4;
      ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // ripples, particles, floaters
  state.ripples = state.ripples.filter((r) => t - r.born < 0.65);
  for (const r of state.ripples) {
    const age = (t - r.born) / 0.65;
    ctx.beginPath(); ctx.arc(r.x, r.y, 10 + age * 34, 0, Math.PI * 2);
    ctx.strokeStyle = r.good ? `rgba(18,183,106,${1 - age})` : `rgba(239,71,111,${1 - age})`;
    ctx.lineWidth = 4; ctx.stroke();
    if (!r.good) {
      ctx.strokeStyle = `rgba(239,71,111,${1 - age})`; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(r.x - 9, r.y - 9); ctx.lineTo(r.x + 9, r.y + 9);
      ctx.moveTo(r.x + 9, r.y - 9); ctx.lineTo(r.x - 9, r.y + 9);
      ctx.stroke();
    }
  }
  state.particles = state.particles.filter((pt) => t - pt.born < pt.life);
  for (const pt of state.particles) {
    const age = t - pt.born;
    ctx.globalAlpha = Math.max(0, 1 - age / pt.life);
    ctx.beginPath();
    ctx.arc(pt.x + pt.vx * age, pt.y + pt.vy * age + 160 * age * age, pt.r, 0, Math.PI * 2);
    ctx.fillStyle = pt.color; ctx.fill();
  }
  ctx.globalAlpha = 1;
  state.floaters = state.floaters.filter((f) => t - f.born < 1.25);
  for (const f of state.floaters) {
    const age = t - f.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.25);
    text(f.text, f.x, f.y - age * 44, 21, "#ffd166", "center", 900);
  }
  ctx.globalAlpha = 1;

  // keyboard crosshair
  if (state.crosshair.visible && state.screen === "playing") {
    const p = PANELS[state.crosshair.panel];
    const x = p.x + state.crosshair.x, y = p.y + state.crosshair.y;
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 26, y); ctx.lineTo(x - 9, y);
    ctx.moveTo(x + 9, y); ctx.lineTo(x + 26, y);
    ctx.moveTo(x, y - 26); ctx.lineTo(x, y - 9);
    ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 26);
    ctx.stroke();
    circleDot(x, y, 3, "#ffd166");
  }
}
function circleDot(x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill();
}

function drawMiddleCounter() {
  const cx = 640;
  ctx.beginPath(); ctx.arc(cx, 300, 40, 0, Math.PI * 2);
  ctx.fillStyle = remaining() ? "#ffd166" : "#12b76a"; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 3; ctx.stroke();
  text(String(remaining()), cx, 292, 40, "#3a2c07", "center", 900);
  text("LEFT", cx, 322, 12, "#3a2c07", "center", 900);
  text("differences", cx, 356, 12.5, "#93a4c4", "center", 700);
  // progress dots
  const total = level().diffs.length;
  level().diffs.forEach((d, i) => {
    const y = 392 + i * 17;
    ctx.beginPath(); ctx.arc(cx, y, 6, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(d.id) ? "#12b76a" : "rgba(255,255,255,.18)";
    ctx.fill();
    if (state.found.has(d.id)) text("✓", cx, y + 0.5, 9, "#fff", "center", 900);
  });
  void total;
}

function drawFooter() {
  const y = 578;
  button("hint", 36, y, 196, 52, `💡 Hint (${state.hintsLeft})  [H]`,
    { enabled: state.screen === "playing" && state.hintsLeft > 0 });
  button("pause", 246, y, 150, 52, state.screen === "paused" ? "▶ Resume" : "⏸ Pause [P]");
  button("restart", 410, y, 160, 52, "↻ Restart [R]");
  button("mute", 584, y, 150, 52, isMuted() ? "🔇 Muted [M]" : "🔊 Sound [M]");
  button("menu", 748, y, 140, 52, "☰ Scenes");
  // level pills
  LEVELS.forEach((lv, i) => {
    const x = 906 + i * 68;
    buttons.push({ id: `level${i}`, x, y: y + 4, w: 58, h: 44, enabled: true });
    rr(x, y + 4, 58, 44, 13);
    ctx.fillStyle = i === state.levelIndex ? "#ffd166" : "rgba(255,255,255,.10)";
    ctx.fill();
    text(String(i + 1), x + 29, y + 27, 19,
      i === state.levelIndex ? "#3a2c07" : "#f4f6ff", "center", 900);
    void lv;
  });
  if (state.message && now() < state.messageUntil) {
    pill(290, 648, 700, 42, "rgba(255,209,102,.16)");
    text(state.message, 640, 670, 18, "#ffe9b0", "center", 800);
  } else {
    text("Click a difference in either picture · wrong clicks cost 5 seconds · arrows + Enter, Q switches picture",
      640, 670, 15, "#93a4c4", "center", 600);
  }
}

function drawMenu() {
  text("🏮 LANTERN MARKET", 640, 92, 52, "#ffffff", "center", 900);
  text("SPOT THE DIFFERENCE", 640, 136, 24, "#ffd166", "center", 900);
  text("Two pictures, a handful of sneaky changes, one ticking clock. Find them all before time runs out.",
    640, 172, 17, "#c6d2ea", "center", 600);
  LEVELS.forEach((lv, i) => {
    const x = 56 + i * 238, y = 214, w = 218, h = 330;
    buttons.push({ id: `level${i}`, x, y, w, h, enabled: true });
    rr(x, y, w, h, 20);
    ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.20)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save();
    rr(x + 10, y + 10, w - 20, 152, 12); ctx.clip();
    ctx.translate(x + 10, y + 10);
    ctx.scale((w - 20) / PANEL_W, 152 / PANEL_H);
    drawScene(ctx, lv, 0, 1.2);
    ctx.restore();
    text(`${i + 1}. ${lv.name}`, x + w / 2, y + 192, 18.5, "#ffffff", "center", 900);
    text(lv.tagline, x + w / 2, y + 218, 12.5, "#93a4c4", "center", 600);
    text(`🔎 ${lv.diffs.length} differences`, x + w / 2, y + 252, 15, "#ffe9b0", "center", 800);
    text(`⏱ ${lv.seconds}s   💡 ${lv.hints} hints`, x + w / 2, y + 278, 14, "#c6d2ea", "center", 700);
    if (state.best[i]) text(`best ${state.best[i]}`, x + w / 2, y + 304, 13, "#7bf1a8", "center", 800);
  });
  button("play", 490, 582, 300, 58, "▶  Play scene 1", { primary: true, size: 20 });
  text("Mouse or keyboard · H hint · P pause · M mute · wrong click −5s · quick finds build your combo",
    640, 676, 15, "#93a4c4", "center", 600);
}

function drawOverlay() {
  ctx.fillStyle = "rgba(10,16,34,.62)";
  ctx.fillRect(0, 0, W, H);
  rr(390, 196, 500, 330, 26);
  ctx.fillStyle = "#1e2a4a"; ctx.fill();
  ctx.strokeStyle = "rgba(255,209,102,.55)"; ctx.lineWidth = 2; ctx.stroke();
  if (state.screen === "paused") {
    text("⏸ Paused", 640, 262, 42, "#ffffff", "center", 900);
    text(`${level().name} — ${remaining()} differences still hiding.`, 640, 312, 17, "#c6d2ea", "center", 600);
    button("resume", 510, 356, 260, 56, "▶ Resume [P]", { primary: true, size: 19 });
    button("menu", 510, 428, 260, 50, "☰ All scenes");
  } else if (state.screen === "cleared") {
    const stars = state.wrong === 0 && state.hintsUsed === 0 ? 3
      : state.wrong <= 2 && state.hintsUsed <= 1 ? 2 : 1;
    text("🎉 Scene cleared!", 640, 250, 40, "#ffffff", "center", 900);
    text("★".repeat(stars) + "☆".repeat(3 - stars), 640, 296, 38, "#ffd166", "center", 900);
    const b = state.clearBonus || { timeBonus: 0, hintBonus: 0 };
    text(`${level().name} · all ${level().diffs.length} found · ${state.wrong} wrong · ${state.hintsUsed} hints`,
      640, 336, 15.5, "#c6d2ea", "center", 600);
    text(`time bonus +${b.timeBonus} · hint bonus +${b.hintBonus}`, 640, 364, 15.5, "#93a4c4", "center", 600);
    text(`Score ${state.score}   ·   Total ${state.totalScore}`, 640, 398, 22, "#ffe9b0", "center", 900);
    if (state.levelIndex < LEVELS.length - 1) {
      button("next", 500, 432, 280, 56, `Next: ${LEVELS[state.levelIndex + 1].name} ▶`,
        { primary: true, size: 18 });
    } else {
      button("menu", 500, 432, 280, 56, "🏆 All scenes cleared!", { primary: true, size: 18 });
    }
  } else if (state.screen === "timeup") {
    text("⏰ Time up!", 640, 256, 42, "#ffffff", "center", 900);
    text(`You found ${state.found.size} of ${level().diffs.length} in ${level().name}.`,
      640, 306, 17, "#c6d2ea", "center", 600);
    text("The amber rings mark the ones that got away.", 640, 334, 15, "#93a4c4", "center", 600);
    text(`Score ${state.score}`, 640, 376, 22, "#ffe9b0", "center", 900);
    button("retry", 500, 414, 280, 56, "↻ Try again [R]", { primary: true, size: 19 });
  }
}

function render(time) {
  buttons.length = 0;
  drawBackground();
  if (state.screen === "menu") {
    drawMenu();
    return;
  }
  drawHeader();
  drawPanels(time);
  drawMiddleCounter();
  drawFooter();
  if (state.screen !== "playing") drawOverlay();
}

// ---------- input ----------
function canvasPos(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}
function activate(id) {
  unlockAudio();
  if (id === "hint") useHint();
  else if (id === "pause" || id === "resume") togglePause();
  else if (id === "restart" || id === "retry") { playClick(); startLevel(state.levelIndex, true); }
  else if (id === "mute") toggleMute();
  else if (id === "menu") { playClick(); state.screen = "menu"; }
  else if (id === "play") { playClick(); startLevel(0); }
  else if (id === "next") { playClick(); startLevel(state.levelIndex + 1, true); }
  else if (id.startsWith("level")) { playClick(); startLevel(Number(id.slice(5)), state.screen !== "menu"); }
}
canvas.addEventListener("pointerdown", (event) => {
  canvas.focus();
  const { x, y } = canvasPos(event);
  const btn = [...buttons].reverse().find((b) =>
    b.enabled && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  if (btn) { activate(btn.id); return; }
  if (state.screen !== "playing") return;
  PANELS.forEach((p, i) => {
    if (x >= p.x && x <= p.x + PANEL_W && y >= p.y && y <= p.y + PANEL_H) {
      state.crosshair = { panel: i, x: x - p.x, y: y - p.y, visible: false };
      markAt(i, x - p.x, y - p.y);
    }
  });
});
canvas.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const step = event.shiftKey ? 3 : 15;
  const ch = state.crosshair;
  if (key.startsWith("arrow")) {
    ch.visible = true;
    if (key === "arrowleft") ch.x = Math.max(8, ch.x - step);
    if (key === "arrowright") ch.x = Math.min(PANEL_W - 8, ch.x + step);
    if (key === "arrowup") ch.y = Math.max(8, ch.y - step);
    if (key === "arrowdown") ch.y = Math.min(PANEL_H - 8, ch.y + step);
    event.preventDefault();
  } else if (key === "enter" || key === " ") {
    if (state.screen === "menu") startLevel(0);
    else { ch.visible = true; markAt(ch.panel, ch.x, ch.y); }
    event.preventDefault();
  } else if (key === "q") {
    ch.panel = 1 - ch.panel; ch.visible = true;
    say(ch.panel ? "Crosshair on the CHANGED picture." : "Crosshair on the ORIGINAL picture.", 1.4);
  } else if (key === "h") useHint();
  else if (key === "p" || key === "escape") togglePause();
  else if (key === "m") toggleMute();
  else if (key === "r" && state.screen !== "menu") startLevel(state.levelIndex, true);
  else if (/^[1-5]$/.test(key)) startLevel(Number(key) - 1, state.screen !== "menu");
});

// ---------- main loop ----------
let lastFrame = performance.now();
function frame(tms) {
  const dt = Math.min(0.05, (tms - lastFrame) / 1000);
  lastFrame = tms;
  if (state.screen === "playing" && !shotMode) {
    state.elapsed += dt;
    state.timeLeft -= dt;
    const sec = Math.ceil(state.timeLeft);
    if (sec <= 10 && sec > 0 && sec !== state.lastTickSecond) {
      state.lastTickSecond = sec;
      playTick();
    }
    if (state.timeLeft <= 0) timeUp();
  }
  render(tms / 1000);
  requestAnimationFrame(frame);
}

// Screenshot / demo states: ?shot=menu|play|clear&level=2&found=3
if (shotMode === "play" || shotMode === "clear" || shotMode === "timeup") {
  startLevel(Math.min(LEVELS.length - 1, Math.max(0, Number(params.get("level") || 1) - 1)));
  const foundCount = shotMode === "clear" ? level().diffs.length
    : Math.min(level().diffs.length - 1, Number(params.get("found") || 3));
  level().diffs.slice(0, foundCount).forEach((d) => state.found.add(d.id));
  state.score = foundCount * 125;
  state.combo = Math.min(4, foundCount);
  state.timeLeft = Math.round(level().seconds * 0.58);
  state.hintsLeft = Math.max(0, level().hints - 1);
  state.message = remaining()
    ? `${foundCount} found — ${remaining()} differences still hiding!`
    : "Every difference found!";
  state.messageUntil = now() + 9999;
  if (shotMode === "clear") {
    state.clearBonus = { timeBonus: Math.round(state.timeLeft) * 10, hintBonus: state.hintsLeft * 100 };
    state.score += state.clearBonus.timeBonus + state.clearBonus.hintBonus;
    state.totalScore = state.score;
    state.screen = "cleared";
  }
  if (shotMode === "timeup") state.screen = "timeup";
} else if (shotMode === "menu") {
  state.screen = "menu";
  state.best = { 0: 1480, 1: 1625 };
}
canvas.focus();
requestAnimationFrame(frame);
