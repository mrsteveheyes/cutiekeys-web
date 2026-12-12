(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- The phone's thickness: titanium layers stacked behind the face ----
  const edge = $('.phone-edge');
  for (let i = 0; i < 14; i++) {
    const d = document.createElement('div');
    d.style.transform = `translateZ(${-(i + 1) * 0.8}px)`;
    d.style.background = i === 13
      ? '#2B2830'
      : 'linear-gradient(135deg, #E2DEE6, #8E8A95 45%, #CFCBD4 60%, #6F6B76)';
    edge.appendChild(d);
  }

  // ---- Keyboards ----
  const kbRows = [
    { pad: 3, keys: 'qwertyuiop' },
    { pad: 20, keys: 'asdfghjkl' },
    { pad: 48, keys: 'zxcvbnm' },
  ];
  $$('.kb').forEach(kb => {
    const chips = kb.dataset.chips
      ? '<span class="chip">Plain</span><span class="chip">𝓢𝓬𝓻𝓲𝓹𝓽</span><span class="chip on">ⓑⓤⓑⓑⓛⓔ</span><span class="chip">𝕆𝕦𝕥𝕝𝕚𝕟𝕖</span><span class="chip">(◕‿◕)</span>'
      : '<span class="chip">(｡♥‿♥｡)</span><span class="chip">ʕ•ᴥ•ʔ</span><span class="chip">(っ˘ω˘ς)</span><span class="chip">☆彡</span>';
    kb.innerHTML =
      `<div class="kb-bar"><img src="assets/cuties/${kb.dataset.cutie}.svg" alt="">${chips}</div>` +
      kbRows.map(r => `<div class="kb-row" style="padding:0 ${r.pad}px">${[...r.keys].map(k => `<div class="key" data-k="${k}">${k}</div>`).join('')}</div>`).join('') +
      `<div class="kb-row" style="padding:0 3px"><div class="key mod">123</div><div class="key space" data-k=" ">space</div><div class="key mod">${kb.dataset.kb}</div></div>`;
  });

  // A key or two "pressed" now and then, so the keyboards feel alive
  if (!reduceMotion) {
    setInterval(() => {
      const kb = $('.scr.is-on .kb');
      if (!kb) return;
      const keys = $$('.key[data-k]', kb);
      const k = keys[Math.floor(Math.random() * keys.length)];
      k.classList.add('pressed');
      setTimeout(() => k.classList.remove('pressed'), 140);
    }, 420);
  }

  // ---- Scroll-driven tour ----
  const steps = $$('[data-step]');
  const screens = $$('.scr');
  const phone = $('.phone');
  const root = document.documentElement;
  const blobs = ['#E9E0FF', '#FFE0EC', '#FFF1C9', '#DDF3EA', '#DDF3EA', '#FFE0EA', '#E3E8FF', '#FFE3D1'];
  const dots = $('.tour-dots');
  dots.innerHTML = steps.map(() => '<span></span>').join('');
  let active = -1;

  const stepTexts = steps.map(el => el.querySelector('.step-text'));
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const PHONE_H = 700;    // the phone and its shadow, in CSS pixels before scaling
  const PHONE_HALF = 190; // half the tilted phone's width, before scaling
  let scale = 1;

  // Size the phone to the window: on desktop it fits the height; on small screens it
  // fits above the tallest text card, so the card never covers it.
  function layout() {
    const stageH = $('.tour-sticky').offsetHeight;
    if (innerWidth > 860) {
      scale = clamp((stageH - 40) / PHONE_H, 0.5, 1);
    } else {
      const tallest = Math.max(...stepTexts.map(t => t.offsetHeight));
      scale = clamp((stageH - tallest - 12 - 24 - 12) / PHONE_H, 0.34, 0.62);
    }
    root.style.setProperty('--phone-scale', scale.toFixed(3));
  }

  function setActive(a, force) {
    if (a === active && !force) return;
    active = a;
    const wide = innerWidth > 860;
    const side = !wide ? 0 : (steps[a].classList.contains('left') ? 1 : -1);
    const tilt = wide ? 1 : 0.5;
    const s = side || (a % 2 === 0 ? 1 : -1);
    // On desktop, move the phone to the side away from the words, far enough to clear them
    let stageX = 0;
    if (wide) {
      const content = Math.min(innerWidth, 1200);
      const textEdge = -content / 2 + 24 + stepTexts[a].offsetWidth; // measured from the centre
      const room = innerWidth / 2 - PHONE_HALF * scale - 12;          // the furthest it can go
      stageX = side * clamp(textEdge + PHONE_HALF * scale + 28, 40, Math.max(40, room));
    }
    root.style.setProperty('--stage-x', `${stageX}px`);
    phone.style.setProperty('--phone-t',
      `perspective(1800px) rotateY(${-s * 16 * tilt}deg) rotate(${s * 3.5 * tilt}deg)`);
    root.style.setProperty('--shadow-x', `${s * 26 * tilt}px`);
    root.style.setProperty('--glare', s > 0 ? '0% 0%' : '100% 0%');
    root.style.setProperty('--blob', blobs[a % blobs.length]);
    screens.forEach((el, i) => el.classList.toggle('is-on', i === a));
    steps.forEach((el, i) => el.classList.toggle('is-on', i === a));
    $$('span', dots).forEach((el, i) => el.classList.toggle('on', i === a));
    $$('.sparkle').forEach(el => { el.style.opacity = a % 2 === 0 ? 1 : 0.35; });
  }

  function onScroll(force) {
    const mid = innerHeight * 0.55;
    let a = 0;
    steps.forEach((el, i) => { if (el.getBoundingClientRect().top < mid) a = i; });
    setActive(a, force === true);
  }
  addEventListener('scroll', () => onScroll(), { passive: true });
  addEventListener('resize', () => { layout(); onScroll(true); });
  layout();
  onScroll(true);
  if (document.fonts) document.fonts.ready.then(() => { layout(); onScroll(true); });

  // Follow the pointer a little, for a touch of depth
  if (!reduceMotion && matchMedia('(pointer: fine)').matches) {
    const frame = $('.phone-size');
    addEventListener('pointermove', e => {
      const on = innerWidth > 860;
      frame.style.setProperty('--px', on ? `${(e.clientX / innerWidth - 0.5) * 6}deg` : '0deg');
      frame.style.setProperty('--py', on ? `${(e.clientY / innerHeight - 0.5) * -6}deg` : '0deg');
    });
  }

  // ---- Have a go: Unicode fonts ----
  const range = (from, upper, lower, digits) => ch => {
    const c = ch.codePointAt(0);
    if (c >= 65 && c <= 90 && upper != null) return String.fromCodePoint(upper + c - 65);
    if (c >= 97 && c <= 122 && lower != null) return String.fromCodePoint(lower + c - 97);
    if (c >= 48 && c <= 57 && digits != null) return String.fromCodePoint(digits + c - 48);
    return ch;
  };
  const withExceptions = (fn, ex) => ch => ex[ch] || fn(ch);
  const smallCaps = 'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ';
  const fonts = [
    { name: 'Script', map: range(0, 0x1D4D0, 0x1D4EA) },
    { name: 'Bubble', map: withExceptions(range(0, 0x24B6, 0x24D0, 0x2460 - 1), { '0': '⓪' }) },
    { name: 'Outline', map: withExceptions(range(0, 0x1D538, 0x1D552, 0x1D7D8),
        { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' }) },
    { name: 'Gothic', map: range(0, 0x1D56C, 0x1D586) },
    { name: 'Small caps', map: ch => {
        const i = ch.toLowerCase().charCodeAt(0) - 97;
        return i >= 0 && i < 26 ? smallCaps[i] : ch;
      } },
    { name: 'Typewriter', map: range(0, 0x1D670, 0x1D68A, 0x1D7F6) },
  ];
  const out = $('#play-out');
  out.innerHTML = fonts.map(f => `
    <li><span class="out" aria-live="off"></span>
    <span class="lbl">${f.name}<button class="copy-btn" type="button" aria-label="Copy ${f.name}">Copy</button></span></li>`).join('');
  const input = $('#play-input');
  const render = () => {
    const text = input.value || 'hello cutie';
    $$('.out', out).forEach((el, i) => { el.textContent = [...text].map(fonts[i].map).join(''); });
  };
  input.addEventListener('input', render);
  render();
  out.addEventListener('click', async e => {
    const btn = e.target.closest('.copy-btn');
    if (!btn) return;
    const text = $('.out', btn.closest('li')).textContent;
    try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied!'; }
    catch { btn.textContent = 'Select it'; }
    setTimeout(() => { btn.textContent = 'Copy'; }, 1400);
  });

  // ---- Meet the Cuties ----
  const cuties = [
    ['dimple', 'Dimple', 'the dumpling'], ['mellow', 'Mellow', 'the marshmallow'], ['oodle', 'Oodle', 'the octopus'],
    ['binky', 'Binky', 'the bunny'], ['wobble', 'Wobble', 'the jellyfish'], ['puff', 'Puff', 'the cloud'],
  ];
  const colours = ['lilac', 'pink', 'mint', 'sky', 'butter'];
  const meet = $('#meet-row');
  meet.innerHTML = cuties.map(([id, name, kind], i) => `
    <li><button type="button" data-id="${id}" data-c="${i % colours.length}" aria-label="${name}, ${kind}, ${colours[i % colours.length]}. Tap to change colour.">
      <img src="assets/cuties/${id}-${colours[i % colours.length]}.svg" alt="">
      <b>${name}</b><span>${kind}</span>
    </button></li>`).join('');
  meet.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    const c = (Number(btn.dataset.c) + 1) % colours.length;
    btn.dataset.c = c;
    $('img', btn).src = `assets/cuties/${btn.dataset.id}-${colours[c]}.svg`;
    const [, name, kind] = cuties.find(x => x[0] === btn.dataset.id);
    btn.setAttribute('aria-label', `${name}, ${kind}, ${colours[c]}. Tap to change colour.`);
  });
})();
