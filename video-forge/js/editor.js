// ===================================
// VideoForge AI - Main Editor Logic
// ===================================

// ---- GLOBAL STATE ----
let videoLoaded = false;
let isPlaying = false;
let currentPanel = 'effects';
let history = [];
let historyIndex = -1;
let undoStack = [];

// ---- INIT ----
document.addEventListener('DOMContentLoaded', () => {
  Timeline.init();
  initSidebarPanels();
  initVideoUpload();
  initPlayback();
  initPropertySliders();
  initFormatSelector();
  initCanvasTools();
  initExportModal();
  initUndoRedo();
  initKeyboardShortcuts();
  loadPanel('effects');
  showToast('👋 مرحباً في VideoForge AI!', '🎬');
});

// ---- SIDEBAR PANELS ----
function initSidebarPanels() {
  document.querySelectorAll('.sidebar-icon-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sidebar-icon-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const panel = btn.dataset.panel;
      currentPanel = panel;
      loadPanel(panel);
    });
  });
}

function loadPanel(panelName) {
  const panelContent = document.getElementById('panelContent');
  const panelTitle = document.getElementById('panelTitle');
  if (!panelContent) return;

  const titles = {
    effects: '✨ التأثيرات',
    captions: '💬 الترجمة',
    text: '📝 النصوص',
    filters: '🎨 الفلاتر',
    music: '🎵 الموسيقى',
    stickers: '🌟 الستيكرز',
    transitions: '🔄 الانتقالات',
    speed: '⚡ السرعة',
  };

  if (panelTitle) panelTitle.textContent = titles[panelName] || 'الأدوات';

  const renderer = PanelContents[panelName];
  if (renderer) {
    panelContent.innerHTML = renderer();
    addPanelHoverEffects();
  }
}

function addPanelHoverEffects() {
  document.querySelectorAll('.effect-item, .filter-preset, .music-track-item, .sticker-item').forEach(el => {
    el.addEventListener('mouseenter', () => {
      el.style.transform = 'translateY(-2px)';
      el.style.transition = 'transform 0.15s ease';
    });
    el.addEventListener('mouseleave', () => {
      el.style.transform = 'translateY(0)';
    });
  });
}

// ---- VIDEO UPLOAD ----
function initVideoUpload() {
  const dropZone = document.getElementById('dropZone');
  const fileInput = document.getElementById('fileInput');
  const chooseBtn = document.getElementById('chooseFileBtn');
  const videoEl = document.getElementById('videoElement');

  chooseBtn?.addEventListener('click', () => fileInput?.click());

  fileInput?.addEventListener('change', (e) => {
    if (e.target.files[0]) loadVideo(e.target.files[0]);
  });

  // Drag & Drop
  const canvasArea = document.getElementById('canvasArea');
  canvasArea?.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone?.classList.add('active');
  });

  canvasArea?.addEventListener('dragleave', () => {
    dropZone?.classList.remove('active');
  });

  canvasArea?.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone?.classList.remove('active');
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('video/')) {
      loadVideo(file);
    } else {
      showToast('❌ يرجى رفع ملف فيديو صالح', '❌');
    }
  });
}

function loadVideo(file) {
  const video = document.getElementById('videoElement');
  const dropZone = document.getElementById('dropZone');
  if (!video) return;

  const url = URL.createObjectURL(file);
  video.src = url;
  video.style.display = 'block';
  dropZone.style.display = 'none';
  videoLoaded = true;

  video.addEventListener('loadedmetadata', () => {
    Timeline.setDuration(video.duration);
    updateTimecode(0, video.duration);
    showToast(`✅ تم رفع: ${file.name}`, '🎬');

    // Add audio track to timeline
    setTimeout(() => {
      Timeline.addClip('audio', 0, video.duration, '🎵 الصوت الأصلي');
    }, 100);
  });

  video.addEventListener('timeupdate', () => {
    Timeline.updatePlayhead(video.currentTime);
    updateTimecode(video.currentTime, video.duration);
  });

  video.addEventListener('ended', () => {
    isPlaying = false;
    document.getElementById('playPauseBtn').textContent = '▶';
  });
}

// ---- PLAYBACK ----
function initPlayback() {
  const playBtn = document.getElementById('playPauseBtn');
  const skipBack = document.getElementById('skipBackBtn');
  const skipFwd = document.getElementById('skipFwdBtn');

  playBtn?.addEventListener('click', togglePlayback);
  skipBack?.addEventListener('click', () => seekRelative(-5));
  skipFwd?.addEventListener('click', () => seekRelative(5));
}

function togglePlayback() {
  const video = document.getElementById('videoElement');
  const btn = document.getElementById('playPauseBtn');
  if (!video || !videoLoaded) {
    showToast('📂 ارفع فيديو أولاً', '📂');
    return;
  }

  if (isPlaying) {
    video.pause();
    isPlaying = false;
    btn.textContent = '▶';
  } else {
    video.play();
    isPlaying = true;
    btn.textContent = '⏸';
  }
}

function seekRelative(seconds) {
  const video = document.getElementById('videoElement');
  if (!video || !videoLoaded) return;
  video.currentTime = Math.max(0, Math.min(video.duration, video.currentTime + seconds));
}

function updateTimecode(current, total) {
  const el = document.getElementById('timecode');
  if (!el) return;
  el.textContent = `${Timeline.formatTime(current)} / ${Timeline.formatTime(total || 0)}`;
}

// ---- PROPERTY SLIDERS ----
function initPropertySliders() {
  const video = document.getElementById('videoElement');

  // Video adjustments
  ['saturation', 'brightness', 'contrast'].forEach(prop => {
    const slider = document.getElementById(`${prop}Slider`);
    slider?.addEventListener('input', () => {
      VideoEffects.setFilter(prop, slider.value, video);
    });
  });

  // Rotation
  const rotSlider = document.getElementById('rotationSlider');
  rotSlider?.addEventListener('input', () => {
    if (video) video.style.transform = `rotate(${rotSlider.value}deg) scale(${(document.getElementById('scaleSlider')?.value || 100) / 100})`;
  });

  // Scale
  const scaleSlider = document.getElementById('scaleSlider');
  scaleSlider?.addEventListener('input', () => {
    if (video) video.style.transform = `rotate(${document.getElementById('rotationSlider')?.value || 0}deg) scale(${scaleSlider.value / 100})`;
  });

  // Speed
  const speedSlider = document.getElementById('speedSlider');
  speedSlider?.addEventListener('input', () => {
    const speed = speedSlider.value / 100;
    if (video) video.playbackRate = speed;
    const display = document.getElementById('speedDisplay');
    if (display) display.textContent = `${speed.toFixed(2)}x`;
  });

  // Speed presets
  document.querySelectorAll('.speed-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const speed = parseFloat(btn.dataset.speed);
      if (video) video.playbackRate = speed;
      const display = document.getElementById('speedDisplay');
      if (display) display.textContent = `${speed.toFixed(2)}x`;
      if (speedSlider) speedSlider.value = speed * 100;

      document.querySelectorAll('.speed-preset').forEach(b => {
        b.style.background = 'transparent';
        b.style.borderColor = 'rgba(255,255,255,0.08)';
        b.style.color = '#94a3b8';
      });
      btn.style.background = 'rgba(139,92,246,0.2)';
      btn.style.borderColor = 'rgba(139,92,246,0.4)';
      btn.style.color = '#a78bfa';
    });
  });

  // Caption styles (right panel)
  document.querySelectorAll('.caption-style-card').forEach(card => {
    card.addEventListener('click', () => {
      document.querySelectorAll('.caption-style-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      setCaptionStyle(card.dataset.style);
    });
  });

  // Caption size
  const capSizeSlider = document.getElementById('captionSizeSlider');
  capSizeSlider?.addEventListener('input', () => {
    const display = document.getElementById('captionDisplay');
    if (display) display.style.fontSize = `${capSizeSlider.value}px`;
  });

  // Caption color
  const capColor = document.getElementById('captionColorPicker');
  capColor?.addEventListener('input', () => {
    const display = document.getElementById('captionDisplay');
    if (display) display.style.color = capColor.value;
  });

  // Caption font
  const capFont = document.getElementById('captionFontSelect');
  capFont?.addEventListener('change', () => {
    const display = document.getElementById('captionDisplay');
    if (display) display.style.fontFamily = capFont.value;
  });

  // Generate captions btn (right panel)
  document.getElementById('generateCaptionsBtn')?.addEventListener('click', () => {
    simulateAutoCaption();
  });

  // Volume
  const volSlider = document.getElementById('volumeSlider');
  volSlider?.addEventListener('input', () => {
    if (video) video.volume = Math.min(1, volSlider.value / 100);
  });
}

// ---- FORMAT SELECTOR ----
function initFormatSelector() {
  const wrapper = document.getElementById('videoWrapper');
  document.querySelectorAll('.format-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.format-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (!wrapper) return;
      wrapper.className = 'video-canvas-wrapper';
      if (btn.dataset.format === 'vertical') {
        wrapper.style.cssText = 'width:220px;height:390px;';
      } else if (btn.dataset.format === 'horizontal') {
        wrapper.style.cssText = 'width:580px;height:326px;';
      } else {
        wrapper.style.cssText = 'width:400px;height:400px;';
      }
      showToast(`📐 النسبة: ${btn.textContent}`, '📐');
    });
  });
}

// ---- CANVAS TOOLS ----
function initCanvasTools() {
  document.querySelectorAll('.canvas-tool-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const tool = btn.dataset.tool;
      if (!tool || tool === 'zoom-in' || tool === 'zoom-out' || tool === 'crop' || tool === 'flip' || tool === 'fullscreen') return;
      document.querySelectorAll('.canvas-tool-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  document.getElementById('fullscreenBtn')?.addEventListener('click', () => {
    const wrapper = document.getElementById('videoWrapper');
    if (wrapper?.requestFullscreen) wrapper.requestFullscreen();
  });

  document.getElementById('flipBtn')?.addEventListener('click', () => {
    const video = document.getElementById('videoElement');
    if (video) {
      const current = video.style.transform || '';
      if (current.includes('scaleX(-1)')) {
        video.style.transform = current.replace('scaleX(-1)', '');
      } else {
        video.style.transform = current + ' scaleX(-1)';
      }
      showToast('↔ تم قلب الفيديو', '↔');
    }
  });

  document.getElementById('cropBtn')?.addEventListener('click', () => {
    showToast('⬜ وضع القص - قريباً!', '⬜');
  });
}

// ---- EXPORT MODAL ----
function initExportModal() {
  const modal = document.getElementById('exportModal');
  const exportBtn = document.getElementById('exportBtn');
  const closeBtn = document.getElementById('exportModalClose');
  const startBtn = document.getElementById('startExportBtn');
  const closeDone = document.getElementById('closeExportBtn');

  exportBtn?.addEventListener('click', () => {
    modal?.classList.add('open');
  });

  closeBtn?.addEventListener('click', () => {
    modal?.classList.remove('open');
  });

  modal?.addEventListener('click', (e) => {
    if (e.target === modal) modal.classList.remove('open');
  });

  // Export option selection
  document.querySelectorAll('.export-option').forEach(opt => {
    opt.addEventListener('click', () => {
      document.querySelectorAll('.export-option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
    });
  });

  // Start export
  startBtn?.addEventListener('click', () => {
    if (!videoLoaded) {
      showToast('📂 لا يوجد فيديو للتصدير', '❌');
      modal?.classList.remove('open');
      return;
    }

    document.getElementById('exportOptions').style.display = 'none';
    document.getElementById('exportProgress').style.display = 'block';

    let progress = 0;
    const bar = document.getElementById('progressBar');
    const label = document.getElementById('progressLabel');

    const interval = setInterval(() => {
      progress += Math.random() * 8 + 3;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setTimeout(() => {
          document.getElementById('exportProgress').style.display = 'none';
          document.getElementById('exportDone').style.display = 'block';
          // Actually download the video
          downloadVideo();
        }, 500);
      }
      if (bar) bar.style.width = `${progress}%`;
      if (label) label.textContent = `${Math.floor(progress)}%`;
    }, 200);
  });

  closeDone?.addEventListener('click', () => {
    modal?.classList.remove('open');
    document.getElementById('exportOptions').style.display = 'block';
    document.getElementById('exportDone').style.display = 'none';
    document.getElementById('progressBar').style.width = '0%';
  });
}

function downloadVideo() {
  const video = document.getElementById('videoElement');
  if (!video?.src) return;

  const a = document.createElement('a');
  a.href = video.src;
  a.download = `videoforge-export-${Date.now()}.mp4`;
  a.click();
  showToast('⬇ تم تنزيل الفيديو!', '✅');
}

// ---- UNDO/REDO ----
function initUndoRedo() {
  document.getElementById('undoBtn')?.addEventListener('click', () => {
    showToast('↩ تم التراجع', '↩');
  });
  document.getElementById('redoBtn')?.addEventListener('click', () => {
    showToast('↪ تم الإعادة', '↪');
  });
}

// ---- KEYBOARD SHORTCUTS ----
function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    // Don't interfere with inputs
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.contentEditable === 'true') return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        togglePlayback();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        seekRelative(e.shiftKey ? -10 : -1);
        break;
      case 'ArrowRight':
        e.preventDefault();
        seekRelative(e.shiftKey ? 10 : 1);
        break;
      case 'KeyZ':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          showToast('↩ تم التراجع', '↩');
        }
        break;
      case 'KeyS':
        if (e.ctrlKey || e.metaKey) {
          e.preventDefault();
          showToast('💾 تم الحفظ', '💾');
        }
        break;
      case 'Delete':
      case 'Backspace':
        // Delete selected overlay
        document.querySelectorAll('.overlay-item.selected').forEach(el => el.remove());
        break;
    }
  });

  // Project name auto-save indicator
  const nameInput = document.getElementById('projectName');
  nameInput?.addEventListener('input', () => {
    const status = document.getElementById('autoSaveStatus');
    if (status) {
      status.textContent = '● يحفظ...';
      status.style.color = '#f59e0b';
      clearTimeout(window.saveTimeout);
      window.saveTimeout = setTimeout(() => {
        status.textContent = '● محفوظ';
        status.style.color = '#10b981';
      }, 1000);
    }
  });
}

// ---- TOAST NOTIFICATION ----
window.showToast = function(msg, icon = '✅') {
  const toast = document.getElementById('toast');
  const msgEl = document.getElementById('toastMsg');
  const iconEl = document.getElementById('toastIcon');
  if (!toast) return;

  msgEl.textContent = msg;
  iconEl.textContent = icon;
  toast.classList.add('show');

  clearTimeout(window.toastTimeout);
  window.toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
};

// ---- PANEL SEARCH ----
document.getElementById('panelSearch')?.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase();
  document.querySelectorAll('.effect-item, .filter-preset, .music-track-item').forEach(item => {
    const text = item.textContent.toLowerCase();
    item.style.display = text.includes(query) ? '' : 'none';
  });
});
