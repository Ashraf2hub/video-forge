// ===================================
// VideoForge AI - Landing Page JS
// ===================================

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initParticles();
  initEffectsGrid();
  initEffectsTabs();
  initScrollAnimations();
  initHeroPreview();
  initMarquee();
});

// ---- NAVBAR SCROLL EFFECT ----
function initNavbar() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// ---- PARTICLES ----
function initParticles() {
  const container = document.getElementById('heroParticles');
  if (!container) return;

  for (let i = 0; i < 40; i++) {
    const particle = document.createElement('div');
    particle.classList.add('particle');

    const colors = ['#8b5cf6', '#3b82f6', '#06b6d4', '#ec4899', '#a78bfa'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const size = Math.random() * 3 + 1;
    const left = Math.random() * 100;
    const duration = Math.random() * 10 + 8;
    const delay = Math.random() * 10;

    particle.style.cssText = `
      left: ${left}%;
      bottom: -10px;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      animation-duration: ${duration}s;
      animation-delay: ${delay}s;
      opacity: ${Math.random() * 0.7 + 0.3};
    `;

    container.appendChild(particle);
  }
}

// ---- EFFECTS GRID ----
const effectsData = [
  { name: 'Neon Glow', category: 'captions', emoji: '✨', gradient: 'linear-gradient(135deg, #1a0040, #6d28d9)', preview: '#8b5cf6' },
  { name: 'Fire Text', category: 'captions', emoji: '🔥', gradient: 'linear-gradient(135deg, #7c2d12, #f97316)', preview: '#f97316' },
  { name: 'Ocean Drift', category: 'filters', emoji: '🌊', gradient: 'linear-gradient(135deg, #0c4a6e, #06b6d4)', preview: '#06b6d4' },
  { name: 'Golden Hour', category: 'filters', emoji: '🌅', gradient: 'linear-gradient(135deg, #78350f, #fbbf24)', preview: '#fbbf24' },
  { name: 'Glitch Text', category: 'text', emoji: '⚡', gradient: 'linear-gradient(135deg, #1e1b4b, #4f46e5)', preview: '#4f46e5' },
  { name: 'Retro Vibes', category: 'filters', emoji: '🎞️', gradient: 'linear-gradient(135deg, #451a03, #d97706)', preview: '#d97706' },
  { name: 'Zoom Burst', category: 'transitions', emoji: '💫', gradient: 'linear-gradient(135deg, #0f172a, #3b82f6)', preview: '#3b82f6' },
  { name: 'Typewriter', category: 'text', emoji: '⌨️', gradient: 'linear-gradient(135deg, #1c1917, #78716c)', preview: '#a8a29e' },
];

function initEffectsGrid() {
  const grid = document.getElementById('effectsGrid');
  if (!grid) return;
  renderEffects('all');
}

function renderEffects(filter) {
  const grid = document.getElementById('effectsGrid');
  const data = filter === 'all' ? effectsData : effectsData.filter(e => e.category === filter);

  grid.innerHTML = data.map(effect => `
    <div class="effect-card" style="cursor:pointer;" onclick="window.location='editor.html'">
      <div class="effect-preview-bg" style="background: ${effect.gradient};">
        <span style="font-size:48px;">${effect.emoji}</span>
      </div>
      <div class="effect-name-overlay">${effect.name}</div>
    </div>
  `).join('');
}

// ---- EFFECTS TABS ----
function initEffectsTabs() {
  const tabs = document.querySelectorAll('.effect-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderEffects(tab.dataset.filter);
    });
  });
}

// ---- SCROLL ANIMATIONS ----
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'slide-up 0.7s ease forwards';
        entry.target.style.opacity = '1';
      }
    });
  }, { threshold: 0.1, rootMargin: '-50px' });

  document.querySelectorAll('.feature-card, .pricing-card, .testimonial-card, .step-item').forEach((el) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    observer.observe(el);
  });
}

// ---- HERO PREVIEW ----
function initHeroPreview() {
  const preview = document.getElementById('editorDemoPreview');
  if (!preview) return;

  preview.style.cssText = `
    width: 100%;
    height: 460px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
    overflow: hidden;
  `;

  preview.innerHTML = `
    <div style="
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, #0a0a2e, #1a0540, #050d2e);
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 24px;
      padding: 32px;
    ">
      <!-- Left Panel Mock -->
      <div style="
        width: 200px;
        height: 380px;
        background: rgba(255,255,255,0.04);
        border: 1px solid rgba(255,255,255,0.07);
        border-radius: 16px;
        padding: 16px;
        flex-shrink: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
        order: 3;
      ">
        <div style="height: 6px; width: 70%; background: linear-gradient(90deg, #8b5cf6, #3b82f6); border-radius: 3px;"></div>
        ${Array(8).fill(0).map((_, i) => `
          <div style="
            height: ${20 + Math.random() * 10}px;
            width: ${50 + Math.random() * 50}%;
            background: rgba(255,255,255,${0.03 + Math.random() * 0.05});
            border-radius: 4px;
            border: 1px solid rgba(255,255,255,0.05);
          "></div>
        `).join('')}
      </div>

      <!-- Video Preview Mock -->
      <div style="
        width: 200px;
        height: 355px;
        background: linear-gradient(135deg, #1a1a3e, #0a0a2a);
        border-radius: 14px;
        border: 1px solid rgba(139,92,246,0.3);
        box-shadow: 0 0 40px rgba(139,92,246,0.2);
        position: relative;
        overflow: hidden;
        flex-shrink: 0;
        order: 2;
      ">
        <!-- Video content simulation -->
        <div style="position: absolute; inset: 0; background: linear-gradient(180deg, rgba(20,20,60,0.8) 0%, rgba(5,5,20,0.9) 100%);"></div>
        <div style="
          position: absolute;
          bottom: 20px;
          left: 10px;
          right: 10px;
          padding: 8px 12px;
          background: rgba(139,92,246,0.8);
          border-radius: 6px;
          font-size: 12px;
          font-weight: 700;
          color: white;
          text-align: center;
          animation: pulse-glow 2s infinite;
        ">
          Subtitles Here ✨
        </div>
        <!-- Play indicator -->
        <div style="
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -60%);
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(139,92,246,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          backdrop-filter: blur(5px);
        ">▶</div>
      </div>

      <!-- Timeline Mock -->
      <div style="
        position: absolute;
        bottom: 20px;
        left: 240px;
        right: 20px;
        height: 80px;
        background: rgba(5,5,16,0.8);
        border-radius: 10px;
        border: 1px solid rgba(255,255,255,0.06);
        padding: 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      ">
        <div style="height: 18px; display: flex; gap: 4px; align-items: center;">
          ${Array(12).fill(0).map((_, i) => `
            <div style="
              height: 18px;
              flex: ${0.5 + Math.random()};
              background: linear-gradient(90deg, #6d28d9, #3b82f6);
              border-radius: 4px;
              opacity: ${0.5 + Math.random() * 0.5};
            "></div>
          `).join('')}
        </div>
        <div style="height: 12px; display: flex; gap: 4px; align-items: center;">
          ${Array(8).fill(0).map((_, i) => `
            <div style="
              height: 12px;
              flex: ${0.5 + Math.random()};
              background: linear-gradient(90deg, #065f46, #10b981);
              border-radius: 3px;
              opacity: ${0.4 + Math.random() * 0.4};
            "></div>
          `).join('')}
        </div>
        <!-- Playhead -->
        <div style="
          position: absolute;
          top: 0;
          bottom: 0;
          left: 30%;
          width: 2px;
          background: #a78bfa;
          box-shadow: 0 0 6px #a78bfa;
        "></div>
      </div>

      <!-- Effects panel mock - far left -->
      <div style="
        position: absolute;
        left: 20px;
        top: 20px;
        bottom: 110px;
        width: 200px;
        background: rgba(8,8,24,0.85);
        border: 1px solid rgba(255,255,255,0.06);
        border-radius: 12px;
        padding: 14px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        order: 1;
      ">
        <div style="height: 5px; width: 60%; background: rgba(139,92,246,0.5); border-radius: 3px; margin-bottom: 4px;"></div>
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 6px;">
          ${['✨', '🎨', '🔥', '⚡', '🌊', '📝'].map(icon => `
            <div style="
              padding: 10px 6px;
              background: rgba(255,255,255,0.04);
              border: 1px solid rgba(255,255,255,0.06);
              border-radius: 8px;
              text-align: center;
              font-size: 18px;
            ">${icon}</div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

// ---- MARQUEE DUPLICATE ----
function initMarquee() {
  // Items are already duplicated in HTML for seamless loop
}

// ---- SMOOTH COUNTER ANIMATION ----
function animateCounter(el, target, duration = 2000) {
  const start = 0;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    el.textContent = Math.floor(progress * target).toLocaleString('ar');
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
