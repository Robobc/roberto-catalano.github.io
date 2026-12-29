// Agent invaders: a small Space Invaders where the threats to an AI agent march down.
// Nothing moves until the visitor presses play, and it pauses when focus leaves.
(() => {
  const root = document.querySelector('.game');
  if (!root) return;
  const canvas = root.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const status = root.querySelector('.game-status');
  const play = root.querySelector('.game-play');
  const W = 220, H = 270;
  const THREATS = ['prompt injection', 'leaked key', 'excess permissions', 'confused deputy'];
  const SPRITES = [
    ['00100000100', '00010001000', '00111111100', '01101110110', '11111111111', '10111111101', '10100000101', '00011011000'],
    ['00011111000', '01111111110', '11100100111', '11111111111', '00111011100', '01100100110', '11000000011', '00000000000'],
    ['00001110000', '00011111000', '00111111100', '01101110110', '01111111110', '00010101000', '00101010100', '01000000010'],
    ['01000000010', '00100000100', '01111111110', '11011111011', '11111111111', '01110001110', '00100000100', '01000000010'],
  ];
  const ratio = window.devicePixelRatio || 1;
  canvas.width = W * ratio; canvas.height = H * ratio;
  ctx.scale(ratio, ratio);
  const css = getComputedStyle(document.documentElement);
  const ink = css.getPropertyValue('--color-ink').trim();
  const accent = css.getPropertyValue('--color-accent').trim();

  let ship, shots, bombs, foes, dir, blocked, lives, wave, running = false, over = true, last = 0, cool = 0, frame = 0;
  const held = {};

  function newWave() {
    foes = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) foes.push({ x: 14 + c * 30, y: 18 + r * 22, r });
    dir = 1; shots = []; bombs = [];
  }
  function reset() { ship = W / 2; blocked = 0; lives = 3; wave = 1; over = false; newWave(); }
  function say(text) { status.textContent = text; }
  function score() { return `${blocked} blocked, ${lives} ${lives === 1 ? 'life' : 'lives'}`; }

  function fire() { if (cool <= 0 && running) { shots.push({ x: ship, y: H - 22 }); cool = 0.32; } }

  function end(text) { running = false; over = true; say(`${text} ${blocked} blocked.`); play.textContent = 'Play again'; play.hidden = false; }

  function step(dt) {
    cool -= dt;
    if (held.left) ship -= 150 * dt;
    if (held.right) ship += 150 * dt;
    if (held.fire) fire();
    ship = Math.max(12, Math.min(W - 12, ship));

    const speed = (8 + (24 - foes.length) * 1.6 + wave * 4) * dt;
    let edge = false;
    for (const f of foes) { f.x += speed * dir; if (f.x > W - 24 || f.x < 2) edge = true; }
    if (edge) { dir = -dir; for (const f of foes) { f.x = Math.max(2, Math.min(W - 24, f.x)); f.y += 8; } }

    for (const s of shots) s.y -= 260 * dt;
    for (const b of bombs) b.y += (80 + wave * 12) * dt;
    if (foes.length && Math.random() < dt * (0.6 + wave * 0.25)) {
      const f = foes[Math.floor(Math.random() * foes.length)];
      bombs.push({ x: f.x + 11, y: f.y + 16 });
    }
    for (const s of shots) {
      const i = foes.findIndex((f) => s.x >= f.x && s.x <= f.x + 22 && s.y >= f.y && s.y <= f.y + 16);
      if (i >= 0) { blocked++; say(`Blocked: ${THREATS[foes[i].r]}. ${score()}`); foes.splice(i, 1); s.y = -20; }
    }
    shots = shots.filter((s) => s.y > 0);
    for (const b of bombs) {
      if (b.y > H - 20 && b.y < H - 6 && Math.abs(b.x - ship) < 11) { lives--; b.y = H + 20; say(`Hit. ${score()}`); }
    }
    bombs = bombs.filter((b) => b.y < H);
    if (lives <= 0 || foes.some((f) => f.y + 16 >= H - 22)) return end('Agent compromised.');
    if (!foes.length) { wave++; newWave(); say(`Wave ${wave}. ${score()}`); }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = ink;
    const wobble = Math.floor(frame / 30) % 2;
    for (const f of foes) SPRITES[f.r].forEach((row, y) => {
      for (let x = 0; x < 11; x++) if (row[x] === '1') ctx.fillRect(f.x + x * 2 + (y > 5 ? wobble : 0), f.y + y * 2, 2, 2);
    });
    for (const b of bombs) ctx.fillRect(b.x - 1, b.y, 2, 6);
    ctx.fillStyle = accent;
    for (const s of shots) ctx.fillRect(s.x - 1, s.y, 2, 7);
    ctx.fillRect(ship - 11, H - 14, 22, 6); ctx.fillRect(ship - 7, H - 17, 14, 3); ctx.fillRect(ship - 2, H - 22, 4, 5);
  }

  function loop(now) {
    if (!running) return;
    step(Math.min((now - last) / 1000, 0.05));
    last = now; frame++;
    draw();
    requestAnimationFrame(loop);
  }
  function start() {
    if (over) reset();
    running = true; play.hidden = true; last = performance.now();
    say(score());
    root.focus({ preventScroll: true });
    requestAnimationFrame(loop);
  }
  function pause() {
    if (!running) return;
    running = false; held.left = held.right = held.fire = false;
    play.textContent = 'Resume'; play.hidden = false; say(`Paused. ${score()}`);
  }

  const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ' ': 'fire' };
  root.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return pause();
    if (!running || !KEYS[e.key]) return;
    e.preventDefault(); held[KEYS[e.key]] = true;
  });
  root.addEventListener('keyup', (e) => { if (KEYS[e.key]) held[KEYS[e.key]] = false; });
  root.addEventListener('focusout', (e) => { if (!root.contains(e.relatedTarget) && e.target !== play) pause(); });
  const aim = (e) => { if (running) ship = (e.clientX - canvas.getBoundingClientRect().left) * (W / canvas.clientWidth); };
  canvas.addEventListener('pointermove', aim);
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); root.focus({ preventScroll: true }); aim(e); fire(); });
  root.querySelectorAll('[data-key]').forEach((btn) => {
    const key = btn.dataset.key;
    btn.addEventListener('pointerdown', (e) => { e.preventDefault(); held[key] = true; });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((t) => btn.addEventListener(t, () => { held[key] = false; }));
  });
  play.addEventListener('click', start);
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  root.hidden = false;
  reset(); over = true; draw();
})();
