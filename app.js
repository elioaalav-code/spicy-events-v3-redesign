// === SPICY EVENT 3.0 — Apple-style motion + chat/audio/voice ===

// === 1. Word-by-word reveal (Apple-style title) ===
(function wordReveal() {
  document.querySelectorAll('[data-words]').forEach(el => {
    const text = el.textContent;
    el.innerHTML = '';
    const wrap = document.createElement('span');
    wrap.className = 'word-reveal';
    text.split(/(\s+)/).forEach((part, i) => {
      if (/\s+/.test(part)) {
        wrap.appendChild(document.createTextNode(part));
      } else {
        const word = document.createElement('span');
        word.className = 'word';
        word.style.transitionDelay = `${i * 0.06}s`;
        word.textContent = part;
        wrap.appendChild(word);
      }
    });
    el.appendChild(wrap);
  });

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.querySelector('.word-reveal')?.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.2, rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('[data-words]').forEach(el => obs.observe(el));
  // Auto-trigger above-the-fold word reveals on load
  window.addEventListener('load', () => {
    document.querySelectorAll('.landing-hero [data-words], .page-hero [data-words]').forEach(el => {
      setTimeout(() => el.querySelector('.word-reveal')?.classList.add('visible'), 150);
    });
  });
})();

// === 2. Mask reveal (image clip-path style) ===
(function maskReveal() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.25 });
  document.querySelectorAll('.mask-reveal').forEach(el => obs.observe(el));
})();

// === 3. Reveal on scroll (with stagger via delay classes) ===
const _revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      _revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -60px 0px' });
document.querySelectorAll('.reveal').forEach(el => _revealObserver.observe(el));
window.addEventListener('load', () => {
  document.querySelectorAll('.landing-hero .reveal, .page-hero .reveal').forEach(el => setTimeout(() => el.classList.add('visible'), 100));
});

// === 4. Magnetic buttons (cursor follows) ===
(function magnetic() {
  if (matchMedia('(hover: none)').matches) return;
  const strength = 0.22;
  document.querySelectorAll('.magnetic, .btn, .nav-cta, .submit-btn, .config-submit').forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2;
      const y = e.clientY - r.top - r.height / 2;
      el.style.transform = `translate(${x * strength}px, ${y * strength}px)`;
    });
    el.addEventListener('mouseleave', () => { el.style.transform = ''; });
  });
})();

// === 5. Parallax (data-parallax="0.15") ===
(function parallax() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const targets = [];
  document.querySelectorAll('[data-parallax]').forEach(el => {
    const speed = parseFloat(el.dataset.parallax) || 0.15;
    const baseTransform = getComputedStyle(el).transform;
    targets.push({ el, speed, base: baseTransform === 'none' ? '' : baseTransform });
  });
  if (!targets.length) return;
  let ticking = false;
  function update() {
    const y = window.scrollY;
    targets.forEach(({ el, speed, base }) => {
      const rect = el.getBoundingClientRect();
      const offset = (window.innerHeight - rect.top) * speed;
      el.style.transform = `${base} translate3d(0, ${-offset}px, 0)`;
    });
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { requestAnimationFrame(update); ticking = true; }
  }, { passive: true });
  update();
})();

// === 6. Pepper 3D tilt on cursor (hero only) ===
(function pepperTilt() {
  if (matchMedia('(hover: none)').matches) return;
  const pepper = document.querySelector('.pepper-hero');
  if (!pepper) return;
  const svg = pepper.querySelector('svg');
  if (!svg) return;
  pepper.addEventListener('mousemove', (e) => {
    const r = pepper.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width - 0.5) * 14;
    const y = ((e.clientY - r.top) / r.height - 0.5) * 14;
    svg.style.transform = `perspective(900px) rotateY(${x}deg) rotateX(${-y}deg)`;
  });
  pepper.addEventListener('mouseleave', () => { svg.style.transform = ''; });
})();

// === 7. Count-up numbers (data-count="100" data-suffix="+") ===
(function countUp() {
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = parseFloat(el.dataset.count);
      const dur = parseInt(el.dataset.dur || '1400', 10);
      const suffix = el.dataset.suffix || '';
      const start = performance.now();
      function step(t) {
        const p = Math.min((t - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = target + suffix;
      }
      requestAnimationFrame(step);
      obs.unobserve(el);
    });
  }, { threshold: 0.5 });
  document.querySelectorAll('[data-count]').forEach(el => obs.observe(el));
})();

// === 8. Nav scroll state ===
(function navScroll() {
  const nav = document.querySelector('nav.site-nav');
  if (!nav) return;
  window.addEventListener('scroll', () => {
    nav.classList.toggle('scrolled', window.scrollY > 40);
  }, { passive: true });
})();

// === 9. Scroll progress bar ===
(function scrollProgress() {
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  document.body.appendChild(bar);
  function update() {
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const p = h > 0 ? (window.scrollY / h) * 100 : 0;
    bar.style.width = p + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  update();
})();

// === CHAT WIDGET ===
(function chat() {
  const toggle = document.getElementById('chatToggle');
  const panel = document.getElementById('chatPanel');
  const messages = document.getElementById('chatMessages');
  const form = document.getElementById('chatForm');
  const input = document.getElementById('chatInput');
  if (!toggle || !panel) return;

  const conversationHistory = [];

  toggle.addEventListener('click', () => {
    const isHidden = panel.hasAttribute('hidden');
    if (isHidden) {
      panel.removeAttribute('hidden');
      toggle.classList.add('open');
      setTimeout(() => input.focus(), 200);
    } else {
      panel.setAttribute('hidden', '');
      toggle.classList.remove('open');
    }
  });

  function addMsg(role, content) {
    const div = document.createElement('div');
    div.className = `chat-msg ${role}`;
    div.textContent = content;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return div;
  }

  function extractConfig(text) {
    const match = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (!match) return null;
    try { return JSON.parse(match[1]); } catch { return null; }
  }

  function applyAssistantConfig(cfg) {
    if (!cfg) return;
    const onConfigPage = document.querySelector('.configurator');
    if (!onConfigPage) {
      const params = new URLSearchParams();
      Object.entries(cfg).forEach(([k, v]) => params.set(k, JSON.stringify(v)));
      window.location.href = `crea.html?${params.toString()}#configura`;
      return;
    }
    const click = sel => { const el = document.querySelector(sel); if (el && !el.classList.contains('active')) el.click(); };
    if (cfg.bancone) click(`.card[data-config="bancone"][data-value="${cfg.bancone}"]`);
    if (cfg.bicchieri) click(`.card[data-config="bicchieri"][data-value="${cfg.bicchieri}"]`);
    if (cfg.artista) click(`.card[data-config="artista"][data-value="${cfg.artista}"]`);
    if (Array.isArray(cfg.staff)) cfg.staff.forEach(s => click(`.chip[data-value="${s}"]`));
    if (cfg.gradazione) click(`.grad[data-value="${cfg.gradazione}"]`);
    setTimeout(() => document.getElementById('configura')?.scrollIntoView({ behavior: 'smooth' }), 200);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    addMsg('user', text);
    conversationHistory.push({ role: 'user', content: text });
    input.value = '';
    const thinking = addMsg('assistant', '');
    thinking.classList.add('thinking');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: conversationHistory })
      });
      if (!res.ok) throw new Error('network');
      const data = await res.json();
      thinking.remove();
      const cfg = extractConfig(data.reply);
      const displayText = data.reply.replace(/```json[\s\S]*?```/g, '').trim();
      addMsg('assistant', displayText);
      conversationHistory.push({ role: 'assistant', content: data.reply });
      if (cfg) {
        const btn = document.createElement('button');
        btn.className = 'chat-apply-btn';
        btn.textContent = '✨ Applica al configuratore ↓';
        btn.onclick = () => applyAssistantConfig(cfg);
        messages.appendChild(btn);
        messages.scrollTop = messages.scrollHeight;
      }
    } catch (err) {
      thinking.remove();
      addMsg('assistant', "Ops, l'assistente non risponde adesso. Scrivici direttamente a ciao@spicyevent.it — rispondiamo entro 48h.");
    }
  });

  const micBtn = document.getElementById('chatMic');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (micBtn) {
    if (!SR) { micBtn.style.display = 'none'; }
    else {
      const rec = new SR();
      rec.lang = 'it-IT';
      rec.interimResults = true;
      rec.continuous = false;
      let listening = false;
      rec.onresult = (e) => {
        let txt = '';
        for (let i = e.resultIndex; i < e.results.length; i++) txt += e.results[i][0].transcript;
        input.value = txt;
      };
      rec.onend = () => { listening = false; micBtn.classList.remove('recording'); };
      rec.onerror = () => { listening = false; micBtn.classList.remove('recording'); };
      micBtn.addEventListener('click', () => {
        if (listening) { rec.stop(); return; }
        try { rec.start(); listening = true; micBtn.classList.add('recording'); }
        catch (err) { console.warn('Speech start failed:', err); }
      });
    }
  }
})();

// === AUDIO ATMOSFERA ===
(function audio() {
  const btn = document.getElementById('audioToggle');
  if (!btn) return;
  let ctx = null, nodes = null;

  function startAmbient() {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    filter.Q.value = 0.6;
    filter.connect(master);

    const freqs = [110, 165, 220, 277.18, 329.63];
    const oscs = freqs.map((f, i) => {
      const o = ctx.createOscillator();
      o.type = i < 2 ? 'sawtooth' : 'sine';
      o.frequency.value = f;
      const g = ctx.createGain();
      g.gain.value = i === 0 ? 0.06 : 0.025;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.08 + i * 0.03;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 0.012;
      lfo.connect(lfoGain).connect(g.gain);
      lfo.start();
      o.connect(g).connect(filter);
      o.start();
      return { o, lfo };
    });
    oscs[1].o.detune.value = -6;
    oscs[3].o.detune.value = 4;

    master.gain.linearRampToValueAtTime(0.18, ctx.currentTime + 2);
    nodes = { master, oscs };
  }

  function stopAmbient() {
    if (!ctx || !nodes) return;
    nodes.master.gain.cancelScheduledValues(ctx.currentTime);
    nodes.master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.8);
    setTimeout(() => { if (ctx) ctx.close(); ctx = null; nodes = null; }, 900);
  }

  btn.addEventListener('click', () => {
    if (ctx) {
      stopAmbient();
      btn.classList.remove('playing');
      btn.setAttribute('aria-label', 'Attiva atmosfera sonora');
    } else {
      startAmbient();
      btn.classList.add('playing');
      btn.setAttribute('aria-label', 'Disattiva atmosfera sonora');
    }
  });
})();

// === HERO SHOWCASE ROTATION ===
(function showcase() {
  const slides = document.querySelectorAll('.hero-showcase .slide');
  if (slides.length < 2) return;
  let idx = 0;
  setInterval(() => {
    slides[idx].classList.remove('active');
    idx = (idx + 1) % slides.length;
    slides[idx].classList.add('active');
  }, 5500);
})();
