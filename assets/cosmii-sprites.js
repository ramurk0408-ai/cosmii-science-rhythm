/* Generated 2x2 body animation sheets. Rendering only: no input or scoring changes. */
(() => {
  'use strict';
  const colors = ['green', 'red', 'blue', 'pink', 'purple'];
  const sheets = {}, fallback = {}, reduced = matchMedia('(prefers-reduced-motion: reduce)');
  for (const color of colors) {
    fallback[color] = new Image(); fallback[color].src = `assets/toon/cosmii-${color}.png`;
    for (const action of color === 'green' ? ['dance', 'tap'] : ['dance']) {
      const im = new Image(); im.src = `assets/sprites/${color}-${action}.png`;
      sheets[`${color}-${action}`] = im;
    }
  }
  function draw(ctx, color, x, y, w, h, {time = 0, beat = .5, action = 'dance', frame} = {}) {
    const im = sheets[`${color}-${action}`] || sheets[`${color}-dance`];
    const f = reduced.matches ? 0 : frame ?? ((Math.floor(Math.max(0, time) / (beat / 2)) % 4 + 4) % 4);
    if (im?.complete && im.naturalWidth) {
      const sw = im.naturalWidth / 2, sh = im.naturalHeight / 2;
      ctx.drawImage(im, (f % 2) * sw, Math.floor(f / 2) * sh, sw, sh, x, y, w, h);
    } else {
      const still = fallback[color];
      if (still?.complete && still.naturalWidth) ctx.drawImage(still, x, y, w, h);
    }
    return f;
  }
  const states = new WeakMap();
  function actor(ctx, im, x, y, w, h, role = 'opp') {
    const color = im.src.match(/cosmii-(green|red|blue|pink|purple)/)?.[1] || 'green';
    let options = {time: performance.now() / 1000};
    if (typeof P !== 'undefined' && P && typeof ac !== 'undefined' && ac) {
      let state = states.get(P);
      if (!state) { state = {hit: -9, at: -99, last: {}}; states.set(P, state); }
      if (mode === 'pause' && state.last[role]) options = state.last[role];
      else {
        const now = ac.currentTime;
        if (role === 'pl' && P.pl.t > 0 && P.pl.t !== state.hit) {
          state.hit = P.pl.t; state.at = now;
        }
        options = {time: Math.max(0, now - P.t0), beat: P.beat || .5};
        const elapsed = now - state.at;
        if (role === 'pl' && color === 'green' && elapsed >= 0 && elapsed < .36) {
          options.action = 'tap'; options.frame = [1, 2, 3, 0][Math.min(3, Math.floor(elapsed / .09))];
        }
        state.last[role] = options;
      }
    }
    return draw(ctx, color, x, y, w, h, options);
  }
  window.CosmiiSprites = {draw, actor, sheets, reduced};
  // Animated WebP preserves the existing responsive image layout and alt text.
  const menu = [...document.querySelectorAll('.fullbody-crew img, .selL > img, .result-cosmii')];
  const refresh = () => menu.forEach(im => {
    const color = (im.dataset.cosmiiStill || im.src).match(/cosmii-(green|red|blue|pink|purple)/)?.[1];
    if (!color) return;
    im.dataset.cosmiiStill ||= im.getAttribute('src');
    im.style.animation = 'none';
    im.onerror = () => { im.onerror = null; im.src = im.dataset.cosmiiStill; };
    im.src = reduced.matches ? im.dataset.cosmiiStill : `assets/sprites/${color}-dance.webp`;
  });
  refresh(); reduced.addEventListener('change', refresh);
  // Some browsers update matches before dispatching change during a paused game.
  let lastReduced = reduced.matches;
  function watchMotionPreference() {
    if (lastReduced !== reduced.matches) { lastReduced = reduced.matches; refresh(); }
    requestAnimationFrame(watchMotionPreference);
  }
  requestAnimationFrame(watchMotionPreference);
})();
