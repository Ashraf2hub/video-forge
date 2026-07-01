// ===================================
// VideoForge AI - Video Effects Engine
// ===================================

const VideoEffects = {
  // Current filter settings
  filters: {
    saturation: 100,
    brightness: 100,
    contrast: 100,
    hue: 0,
    blur: 0,
    sepia: 0,
    grayscale: 0,
    invert: 0,
  },

  // Active preset filter
  activePreset: 'none',

  // Filter presets
  presets: {
    none: { saturation: 100, brightness: 100, contrast: 100, hue: 0, sepia: 0, grayscale: 0, blur: 0 },
    cinematic: { saturation: 85, brightness: 95, contrast: 115, hue: 5, sepia: 5, grayscale: 0, blur: 0 },
    vivid: { saturation: 150, brightness: 105, contrast: 110, hue: 0, sepia: 0, grayscale: 0, blur: 0 },
    vintage: { saturation: 80, brightness: 95, contrast: 90, hue: 15, sepia: 30, grayscale: 0, blur: 0 },
    bw: { saturation: 0, brightness: 100, contrast: 110, hue: 0, sepia: 0, grayscale: 100, blur: 0 },
    dramatic: { saturation: 70, brightness: 85, contrast: 140, hue: -5, sepia: 10, grayscale: 0, blur: 0 },
    warm: { saturation: 110, brightness: 105, contrast: 100, hue: 20, sepia: 15, grayscale: 0, blur: 0 },
    cool: { saturation: 95, brightness: 100, contrast: 105, hue: -20, sepia: 0, grayscale: 0, blur: 0 },
    dreamy: { saturation: 120, brightness: 110, contrast: 85, hue: 10, sepia: 5, grayscale: 0, blur: 0.5 },
    neon: { saturation: 180, brightness: 110, contrast: 120, hue: 0, sepia: 0, grayscale: 0, blur: 0 },
  },

  // Apply CSS filter to video
  applyToVideo(videoEl) {
    if (!videoEl) return;
    const f = this.filters;
    videoEl.style.filter = `
      saturate(${f.saturation}%)
      brightness(${f.brightness}%)
      contrast(${f.contrast}%)
      hue-rotate(${f.hue}deg)
      sepia(${f.sepia}%)
      grayscale(${f.grayscale}%)
      blur(${f.blur}px)
    `;
  },

  // Apply a preset
  applyPreset(name, videoEl) {
    if (!this.presets[name]) return;
    this.filters = { ...this.presets[name] };
    this.activePreset = name;
    this.applyToVideo(videoEl);
    // Sync sliders
    this.syncSliders();
  },

  // Sync slider UI to current filter values
  syncSliders() {
    const sliders = {
      saturationSlider: this.filters.saturation,
      brightnessSlider: this.filters.brightness,
      contrastSlider: this.filters.contrast,
    };
    Object.entries(sliders).forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el) el.value = val;
    });
  },

  // Set individual filter value
  setFilter(key, value, videoEl) {
    this.filters[key] = parseFloat(value);
    this.applyToVideo(videoEl);
  },

  // Reset all filters
  reset(videoEl) {
    this.filters = { ...this.presets.none };
    this.activePreset = 'none';
    this.applyToVideo(videoEl);
    this.syncSliders();
  },
};

// ---- PANEL CONTENT DEFINITIONS ----
const PanelContents = {

  effects: () => `
    <div>
      <div class="panel-group-title">تأثيرات خاصة</div>
      <div class="effects-items-grid">
        ${[
          { icon: '✨', name: 'Glitter', action: 'glitter' },
          { icon: '🔥', name: 'Fire', action: 'fire' },
          { icon: '💫', name: 'Sparkle', action: 'sparkle' },
          { icon: '⚡', name: 'Lightning', action: 'lightning' },
          { icon: '🌊', name: 'Wave', action: 'wave' },
          { icon: '❄️', name: 'Freeze', action: 'freeze' },
          { icon: '🌈', name: 'Rainbow', action: 'rainbow' },
          { icon: '💥', name: 'Boom', action: 'boom' },
        ].map(e => `
          <div class="effect-item" data-effect="${e.action}" onclick="applyEffect('${e.action}')">
            <div class="effect-item-icon">${e.icon}</div>
            <div class="effect-item-name">${e.name}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div>
      <div class="panel-group-title">تأثيرات حركة</div>
      <div class="effects-items-grid">
        ${[
          { icon: '🔵', name: 'Shake', action: 'shake' },
          { icon: '🔴', name: 'Pulse', action: 'pulse' },
          { icon: '🟡', name: 'Bounce', action: 'bounce' },
          { icon: '🟢', name: 'Spin', action: 'spin' },
          { icon: '⚪', name: 'Flip', action: 'flip' },
          { icon: '🟣', name: 'Glitch', action: 'glitch' },
        ].map(e => `
          <div class="effect-item" data-effect="${e.action}" onclick="applyEffect('${e.action}')">
            <div class="effect-item-icon">${e.icon}</div>
            <div class="effect-item-name">${e.name}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `,

  captions: () => `
    <div>
      <div class="panel-group-title">استيراد الترجمة</div>
      <div style="margin-bottom:16px;">
        <button onclick="simulateAutoCaption()" class="btn btn-primary" style="width:100%;justify-content:center;font-size:0.82rem;padding:10px;margin-bottom:8px;">
          🤖 توليد تلقائي (AI)
        </button>
        <button onclick="document.getElementById('captionFileInput').click()" class="btn btn-secondary" style="width:100%;justify-content:center;font-size:0.82rem;padding:10px;">
          📂 رفع ملف SRT/VTT
        </button>
        <input type="file" id="captionFileInput" accept=".srt,.vtt" style="display:none;" />
      </div>
    </div>

    <div>
      <div class="panel-group-title">أسلوب الترجمة</div>
      <div class="filter-presets">
        ${[
          { name: 'Neon', style: '-webkit-text-stroke:1px #8b5cf6;color:#fff;text-shadow:0 0 10px #8b5cf6;', cls: 'neon' },
          { name: 'Box', style: 'background:#000;color:#fff;padding:3px 6px;border-radius:3px;font-size:0.7rem;', cls: 'box' },
          { name: 'Fire', style: 'background:linear-gradient(135deg,#f97316,#ec4899);-webkit-background-clip:text;-webkit-text-fill-color:transparent;', cls: 'fire' },
          { name: 'Clean', style: 'color:#fff;font-weight:600;text-shadow:1px 1px 4px #000;', cls: 'clean' },
        ].map(f => `
          <div class="filter-preset" onclick="setCaptionStyle('${f.cls}')" title="${f.name}">
            <div class="filter-preview-box" style="background:#1a1a3e;">
              <span style="${f.style}font-size:0.7rem;font-weight:700;">Aa</span>
            </div>
            <div class="filter-name">${f.name}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div>
      <div class="panel-group-title">لغة الترجمة</div>
      <select class="prop-select" style="width:100%;margin-bottom:10px;" id="captionLangSelect">
        <option value="ar">العربية</option>
        <option value="en">الإنجليزية</option>
        <option value="fr">الفرنسية</option>
        <option value="es">الإسبانية</option>
        <option value="de">الألمانية</option>
      </select>
    </div>
  `,

  text: () => `
    <div>
      <div class="panel-group-title">أضف نصاً</div>
      <div style="margin-bottom:14px;">
        <textarea id="addTextInput" placeholder="اكتب النص هنا..." style="
          width:100%;
          padding:10px;
          background:rgba(255,255,255,0.05);
          border:1px solid rgba(255,255,255,0.08);
          border-radius:8px;
          color:#f8fafc;
          font-family:inherit;
          font-size:0.85rem;
          resize:vertical;
          min-height:80px;
          outline:none;
        "></textarea>
        <button onclick="addTextOverlay()" class="btn btn-primary" style="width:100%;justify-content:center;margin-top:8px;font-size:0.82rem;padding:10px;">
          ✚ إضافة النص
        </button>
      </div>
    </div>

    <div>
      <div class="panel-group-title">قوالب النصوص</div>
      <div class="text-style-grid">
        ${[
          { label: 'عنوان رئيسي', style: 'heading' },
          { label: 'عنوان فرعي', style: 'subheading' },
          { label: 'نص متحرك', style: 'animated' },
          { label: 'تسمية', style: 'label' },
          { label: 'اقتباس', style: 'quote' },
          { label: 'إحصاء', style: 'stat' },
        ].map(t => `
          <button class="text-style-btn" onclick="addTextTemplate('${t.style}')">${t.label}</button>
        `).join('')}
      </div>
    </div>
  `,

  filters: () => `
    <div>
      <div class="panel-group-title">الفلاتر السينمائية</div>
      <div class="filter-presets">
        ${[
          { name: 'بلا', key: 'none', bg: '#444' },
          { name: 'Cinematic', key: 'cinematic', bg: 'linear-gradient(135deg,#1a1a2e,#4a4a6a)' },
          { name: 'Vivid', key: 'vivid', bg: 'linear-gradient(135deg,#ff6b6b,#4ecdc4)' },
          { name: 'Vintage', key: 'vintage', bg: 'linear-gradient(135deg,#8b7355,#d4a843)' },
          { name: 'B&W', key: 'bw', bg: 'linear-gradient(135deg,#333,#999)' },
          { name: 'Dramatic', key: 'dramatic', bg: 'linear-gradient(135deg,#1a0008,#8b0000)' },
          { name: 'Warm', key: 'warm', bg: 'linear-gradient(135deg,#8b4513,#ffa500)' },
          { name: 'Cool', key: 'cool', bg: 'linear-gradient(135deg,#00008b,#00bfff)' },
          { name: 'Dreamy', key: 'dreamy', bg: 'linear-gradient(135deg,#ff69b4,#dda0dd)' },
          { name: 'Neon', key: 'neon', bg: 'linear-gradient(135deg,#0d0d2b,#6600ff)' },
        ].map(f => `
          <div class="filter-preset" onclick="applyFilterPreset('${f.key}')" title="${f.name}">
            <div class="filter-preview-box" style="background:${f.bg};">
              <span style="text-shadow:1px 1px 3px rgba(0,0,0,0.8);">${f.name[0]}</span>
            </div>
            <div class="filter-name">${f.name}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div>
      <div class="panel-group-title">ضبط الألوان</div>
      <div class="control-group">
        <div class="control-label">
          <span>التشبع</span>
          <span class="control-value" id="satVal">100</span>
        </div>
        <input type="range" class="control-slider" id="satSlider" min="0" max="200" value="100"
          oninput="document.getElementById('satVal').textContent=this.value;VideoEffects.setFilter('saturation',this.value,document.getElementById('videoElement'));" />
      </div>
      <div class="control-group">
        <div class="control-label">
          <span>السطوع</span>
          <span class="control-value" id="briVal">100</span>
        </div>
        <input type="range" class="control-slider" id="briSlider" min="0" max="200" value="100"
          oninput="document.getElementById('briVal').textContent=this.value;VideoEffects.setFilter('brightness',this.value,document.getElementById('videoElement'));" />
      </div>
      <div class="control-group">
        <div class="control-label">
          <span>التباين</span>
          <span class="control-value" id="conVal">100</span>
        </div>
        <input type="range" class="control-slider" id="conSlider" min="0" max="200" value="100"
          oninput="document.getElementById('conVal').textContent=this.value;VideoEffects.setFilter('contrast',this.value,document.getElementById('videoElement'));" />
      </div>
      <div class="control-group">
        <div class="control-label">
          <span>درجة اللون</span>
          <span class="control-value" id="hueVal">0°</span>
        </div>
        <input type="range" class="control-slider" id="hueSlider" min="-180" max="180" value="0"
          oninput="document.getElementById('hueVal').textContent=this.value+'°';VideoEffects.setFilter('hue',this.value,document.getElementById('videoElement'));" />
      </div>
      <div class="control-group">
        <div class="control-label">
          <span>ضبابية</span>
          <span class="control-value" id="blurVal">0</span>
        </div>
        <input type="range" class="control-slider" id="blurSlider" min="0" max="20" value="0"
          oninput="document.getElementById('blurVal').textContent=this.value;VideoEffects.setFilter('blur',this.value,document.getElementById('videoElement'));" />
      </div>
    </div>
  `,

  music: () => `
    <div>
      <div class="panel-group-title">مكتبة الموسيقى</div>
      ${[
        { name: 'Epic Cinematic', genre: 'سينمائي', duration: '2:34', emoji: '🎬' },
        { name: 'Chill Lofi', genre: 'هادئ', duration: '3:12', emoji: '🎵' },
        { name: 'Energy Boost', genre: 'نشيط', duration: '1:58', emoji: '⚡' },
        { name: 'Emotional Piano', genre: 'عاطفي', duration: '2:45', emoji: '🎹' },
        { name: 'Hip Hop Beat', genre: 'هيب هوب', duration: '2:20', emoji: '🎤' },
        { name: 'Electronic', genre: 'إلكتروني', duration: '3:05', emoji: '🎧' },
      ].map(t => `
        <div style="
          display:flex;align-items:center;gap:10px;
          padding:10px 12px;border-radius:8px;
          background:rgba(255,255,255,0.03);
          border:1px solid rgba(255,255,255,0.06);
          cursor:pointer;transition:all 0.2s;margin-bottom:6px;
        " onclick="playMusicTrack('${t.name}')" class="music-track-item">
          <span style="font-size:20px;">${t.emoji}</span>
          <div style="flex:1;min-width:0;">
            <div style="font-size:0.82rem;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${t.name}</div>
            <div style="font-size:0.72rem;color:#64748b;">${t.genre} · ${t.duration}</div>
          </div>
          <button style="
            width:28px;height:28px;border-radius:7px;
            background:rgba(139,92,246,0.2);border:1px solid rgba(139,92,246,0.3);
            color:#a78bfa;font-size:11px;cursor:pointer;
            display:flex;align-items:center;justify-content:center;
          ">▶</button>
        </div>
      `).join('')}
    </div>

    <div style="margin-top:8px;">
      <div class="panel-group-title">مستوى الموسيقى</div>
      <div class="control-group">
        <div class="control-label">
          <span>الصوت</span>
          <span class="control-value" id="musicVolVal">80</span>
        </div>
        <input type="range" class="control-slider" id="musicVolSlider" min="0" max="100" value="80"
          oninput="document.getElementById('musicVolVal').textContent=this.value;" />
      </div>
    </div>
  `,

  stickers: () => `
    <div>
      <div class="panel-group-title">الستيكرز والإيموجي</div>
      <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;">
        ${['😀','😂','🔥','💥','⭐','❤️','👑','💎','🌈','✨','🎉','🚀','💪','🎯','🏆','🎬','📱','💡','🌟','⚡','🎨','🎵','👏','🤩','😎'].map(e => `
          <div onclick="addSticker('${e}')" style="
            font-size:24px;
            padding:8px;
            text-align:center;
            border-radius:8px;
            cursor:pointer;
            background:rgba(255,255,255,0.03);
            border:1px solid rgba(255,255,255,0.06);
            transition:all 0.15s;
          " class="sticker-item">${e}</div>
        `).join('')}
      </div>
    </div>
  `,

  transitions: () => `
    <div>
      <div class="panel-group-title">الانتقالات</div>
      <div class="effects-items-grid">
        ${[
          { icon: '→', name: 'Slide', type: 'slide' },
          { icon: '◎', name: 'Fade', type: 'fade' },
          { icon: '⬛', name: 'Wipe', type: 'wipe' },
          { icon: '🔁', name: 'Spin', type: 'spin' },
          { icon: '💥', name: 'Zoom', type: 'zoom' },
          { icon: '✂', name: 'Cut', type: 'cut' },
          { icon: '🌊', name: 'Wave', type: 'wave' },
          { icon: '⚡', name: 'Flash', type: 'flash' },
        ].map(t => `
          <div class="effect-item" onclick="applyTransition('${t.type}')">
            <div class="effect-item-icon" style="font-size:28px;">${t.icon}</div>
            <div class="effect-item-name">${t.name}</div>
          </div>
        `).join('')}
      </div>
    </div>

    <div>
      <div class="panel-group-title">مدة الانتقال</div>
      <div class="control-group">
        <div class="control-label">
          <span>مدة</span>
          <span class="control-value" id="transVal">0.5s</span>
        </div>
        <input type="range" class="control-slider" id="transSlider" min="1" max="30" value="5"
          oninput="document.getElementById('transVal').textContent=(this.value/10).toFixed(1)+'s';" />
      </div>
    </div>
  `,

  speed: () => `
    <div>
      <div class="panel-group-title">التحكم في السرعة</div>
      <div style="display:flex;flex-direction:column;align-items:center;gap:20px;padding:10px 0;">
        <div style="
          width:120px;height:120px;border-radius:50%;
          background:conic-gradient(#8b5cf6 0% 50%,rgba(255,255,255,0.06) 50% 100%);
          display:flex;align-items:center;justify-content:center;
          position:relative;box-shadow:0 0 30px rgba(139,92,246,0.3);
        " id="speedDial">
          <div style="
            width:90px;height:90px;border-radius:50%;
            background:#0a0a1f;display:flex;flex-direction:column;
            align-items:center;justify-content:center;gap:2px;
          ">
            <span id="speedDialValue" style="font-family:'Outfit';font-size:1.4rem;font-weight:800;color:#a78bfa;">1.0</span>
            <span style="font-size:0.65rem;color:#64748b;">× السرعة</span>
          </div>
        </div>

        <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:center;">
          ${[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3].map(s => `
            <button onclick="setSpeed(${s})" style="
              padding:5px 10px;border-radius:6px;font-size:0.72rem;font-weight:700;
              background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);
              color:#94a3b8;cursor:pointer;transition:all 0.15s;font-family:inherit;
            " class="speed-chip">${s}x</button>
          `).join('')}
        </div>
      </div>
    </div>
  `,
};

// ---- GLOBAL EFFECT FUNCTIONS ----
window.applyEffect = function(name) {
  showToast(`✨ تم تطبيق تأثير ${name}`, '✨');
  // Visual feedback on effect item
  document.querySelectorAll('.effect-item').forEach(el => el.classList.remove('active'));
  event.target.closest('.effect-item')?.classList.add('active');
};

window.applyFilterPreset = function(key) {
  const video = document.getElementById('videoElement');
  VideoEffects.applyPreset(key, video);
  showToast(`🎨 فلتر ${key} مطبق`, '🎨');
};

window.setCaptionStyle = function(style) {
  const display = document.getElementById('captionDisplay');
  if (!display) return;
  display.className = `caption-text-display caption-style-${style}`;
  // Sync property panel styles
  document.querySelectorAll('.caption-style-card').forEach(c => {
    c.classList.toggle('active', c.dataset.style === style);
  });
  showToast(`💬 أسلوب الترجمة: ${style}`, '💬');
};

window.simulateAutoCaption = function() {
  const captionsLayer = document.getElementById('captionsLayer');
  const captionDisplay = document.getElementById('captionDisplay');
  if (!captionsLayer || !captionDisplay) return;

  captionsLayer.style.display = 'flex';
  showToast('🤖 جاري توليد الترجمة...', '🤖');

  const sampleCaptions = [
    'مرحباً بكم في VideoForge AI',
    'أفضل محرر فيديو بالذكاء الاصطناعي',
    'ترجمة تلقائية دقيقة 99%',
    'أضف تأثيرات احترافية بنقرة',
  ];

  let i = 0;
  const interval = setInterval(() => {
    captionDisplay.textContent = sampleCaptions[i % sampleCaptions.length];
    i++;
    if (i >= sampleCaptions.length * 2) clearInterval(interval);
  }, 1500);

  setTimeout(() => showToast('✅ تم توليد الترجمة!', '✅'), 3000);
};

window.addTextOverlay = function() {
  const input = document.getElementById('addTextInput');
  const layer = document.getElementById('overlayLayer');
  if (!input || !layer) return;
  const text = input.value.trim();
  if (!text) return;

  const overlay = document.createElement('div');
  overlay.className = 'overlay-item';
  overlay.style.cssText = `
    pointer-events:all;
    top:${30 + Math.random() * 40}%;
    left:${10 + Math.random() * 60}%;
    background:rgba(0,0,0,0.7);
    padding:8px 14px;
    border-radius:6px;
    font-size:1.1rem;
    font-weight:700;
    color:white;
    text-shadow:1px 1px 3px rgba(0,0,0,0.8);
    white-space:nowrap;
    cursor:move;
    user-select:none;
  `;
  overlay.textContent = text;
  makeDraggable(overlay);
  layer.appendChild(overlay);
  input.value = '';
  showToast('✅ تم إضافة النص', '📝');
};

window.addTextTemplate = function(style) {
  const layer = document.getElementById('overlayLayer');
  if (!layer) return;

  const templates = {
    heading: { text: 'عنوان رئيسي', style: 'font-size:1.6rem;font-weight:900;color:white;text-shadow:2px 2px 8px rgba(0,0,0,0.8);background:transparent;' },
    subheading: { text: 'عنوان فرعي', style: 'font-size:1.1rem;font-weight:600;color:#a78bfa;background:rgba(0,0,0,0.5);padding:6px 12px;border-radius:6px;' },
    animated: { text: '✨ نص متحرك', style: 'font-size:1.2rem;font-weight:800;background:linear-gradient(135deg,#8b5cf6,#06b6d4);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;' },
    label: { text: '🏷 تسمية', style: 'font-size:0.9rem;font-weight:700;background:#8b5cf6;color:white;padding:4px 10px;border-radius:4px;' },
    quote: { text: '"اقتباس مميز"', style: 'font-size:1rem;font-style:italic;color:#94a3b8;border-right:3px solid #8b5cf6;padding-right:10px;background:transparent;' },
    stat: { text: '2M+ مشاهدة', style: 'font-size:1.4rem;font-weight:900;background:linear-gradient(135deg,#f59e0b,#f97316);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text;' },
  };

  const tmpl = templates[style];
  if (!tmpl) return;

  const overlay = document.createElement('div');
  overlay.className = 'overlay-item';
  overlay.style.cssText = `
    pointer-events:all;
    position:absolute;
    top:${20 + Math.random() * 50}%;
    left:${5 + Math.random() * 40}%;
    cursor:move;
    user-select:none;
    ${tmpl.style}
  `;
  overlay.textContent = tmpl.text;
  makeDraggable(overlay);
  layer.appendChild(overlay);
  showToast(`✅ تم إضافة ${style}`, '📝');
};

window.addSticker = function(emoji) {
  const layer = document.getElementById('overlayLayer');
  if (!layer) return;

  const sticker = document.createElement('div');
  sticker.className = 'overlay-item';
  sticker.style.cssText = `
    pointer-events:all;
    position:absolute;
    top:${20 + Math.random() * 50}%;
    left:${10 + Math.random() * 60}%;
    font-size:${40 + Math.random() * 20}px;
    cursor:move;
    user-select:none;
    animation:float 3s ease-in-out infinite;
  `;
  sticker.textContent = emoji;
  makeDraggable(sticker);
  layer.appendChild(sticker);
  showToast(`✅ تم إضافة ${emoji}`, emoji);
};

window.applyTransition = function(type) {
  showToast(`🔄 انتقال ${type} مطبق`, '🔄');
};

window.playMusicTrack = function(name) {
  showToast(`🎵 يتم تشغيل: ${name}`, '🎵');
};

window.setSpeed = function(speed) {
  const video = document.getElementById('videoElement');
  if (video) video.playbackRate = speed;
  const dial = document.getElementById('speedDialValue');
  if (dial) dial.textContent = speed.toFixed(1);
  // Update chip styles
  document.querySelectorAll('.speed-chip').forEach(c => {
    const isActive = parseFloat(c.textContent) === speed;
    c.style.background = isActive ? 'rgba(139,92,246,0.2)' : 'rgba(255,255,255,0.04)';
    c.style.borderColor = isActive ? 'rgba(139,92,246,0.4)' : 'rgba(255,255,255,0.08)';
    c.style.color = isActive ? '#a78bfa' : '#94a3b8';
  });
  showToast(`⚡ السرعة: ${speed}x`, '⚡');
};

// ---- MAKE DRAGGABLE ----
function makeDraggable(el) {
  let startX, startY, startLeft, startTop;

  el.addEventListener('mousedown', (e) => {
    e.stopPropagation();
    startX = e.clientX;
    startY = e.clientY;
    const rect = el.getBoundingClientRect();
    const parentRect = el.parentElement.getBoundingClientRect();
    startLeft = rect.left - parentRect.left;
    startTop = rect.top - parentRect.top;
    el.style.position = 'absolute';

    document.querySelectorAll('.overlay-item').forEach(o => o.classList.remove('selected'));
    el.classList.add('selected');

    const move = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      el.style.left = `${startLeft + dx}px`;
      el.style.top = `${startTop + dy}px`;
    };

    const up = () => {
      document.removeEventListener('mousemove', move);
      document.removeEventListener('mouseup', up);
    };

    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
  });

  // Double click to edit text
  el.addEventListener('dblclick', (e) => {
    e.stopPropagation();
    el.contentEditable = 'true';
    el.focus();
    el.style.cursor = 'text';
  });

  el.addEventListener('blur', () => {
    el.contentEditable = 'false';
    el.style.cursor = 'move';
  });
}
