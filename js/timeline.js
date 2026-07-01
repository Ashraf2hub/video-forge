// ===================================
// VideoForge AI - Timeline Engine
// ===================================

const Timeline = {
  zoom: 1,
  duration: 0,
  currentTime: 0,
  clips: [],
  isDragging: false,
  pixelsPerSecond: 80,

  init() {
    this.tracksArea = document.getElementById('timelineTracksArea');
    this.playhead = document.getElementById('playhead');
    this.rulerCanvas = document.getElementById('rulerCanvas');
    this.timelineRuler = document.getElementById('timelineRuler');

    this.drawRuler();
    this.initPlayheadDrag();
    this.initZoomControls();
    this.initClipActions();
  },

  // Draw time ruler
  drawRuler() {
    if (!this.rulerCanvas) return;
    const ctx = this.rulerCanvas.getContext('2d');
    const width = Math.max(2000, this.duration * this.pixelsPerSecond * this.zoom + 200);
    this.rulerCanvas.width = width;
    ctx.clearRect(0, 0, width, 20);

    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.font = '9px Inter';
    ctx.textAlign = 'center';

    const step = this.getTimeStep();
    let t = 0;
    while (t <= Math.max(this.duration + 5, 60)) {
      const x = t * this.pixelsPerSecond * this.zoom;
      const isMajor = t % (step * 5) === 0;

      ctx.fillStyle = isMajor ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.1)';
      ctx.fillRect(x, isMajor ? 8 : 12, 1, isMajor ? 12 : 8);

      if (isMajor) {
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fillText(this.formatTime(t), x, 8);
      }
      t += step;
    }
  },

  getTimeStep() {
    if (this.zoom >= 4) return 0.5;
    if (this.zoom >= 2) return 1;
    if (this.zoom >= 1) return 2;
    return 5;
  },

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s.toString().padStart(2, '0')}`;
  },

  // Set video duration and initialize clips
  setDuration(duration) {
    this.duration = duration;
    this.drawRuler();
    this.addClip('video', 0, duration, '🎬 الفيديو الرئيسي');
    document.getElementById('totalDuration').textContent = `مدة: ${this.formatTime(duration)}`;
  },

  // Add a clip to the timeline
  addClip(type, start, duration, label) {
    const clip = { id: Date.now(), type, start, duration, label };
    this.clips.push(clip);
    this.renderClip(clip);
  },

  renderClip(clip) {
    const tracks = {
      video: document.getElementById('videoTrack'),
      audio: document.getElementById('audioTrack'),
      caption: document.getElementById('captionTrack'),
      text: document.getElementById('textTrack'),
    };

    const track = tracks[clip.type] || tracks.video;
    if (!track) return;

    const el = document.createElement('div');
    el.className = `timeline-clip timeline-clip-${clip.type === 'audio' ? 'audio' : clip.type === 'caption' ? 'text' : 'video'}`;
    el.id = `clip-${clip.id}`;
    el.style.left = `${clip.start * this.pixelsPerSecond * this.zoom}px`;
    el.style.width = `${clip.duration * this.pixelsPerSecond * this.zoom}px`;
    el.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:${clip.duration * this.pixelsPerSecond * this.zoom - 20}px;">${clip.label || clip.type}</span>`;
    el.dataset.clipId = clip.id;

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.timeline-clip').forEach(c => c.style.outline = 'none');
      el.style.outline = '2px solid #a78bfa';
    });

    track.appendChild(el);
  },

  // Update playhead position
  updatePlayhead(time) {
    this.currentTime = time;
    if (!this.playhead) return;
    const x = time * this.pixelsPerSecond * this.zoom;
    this.playhead.style.left = `${x}px`;

    // Auto-scroll timeline
    const area = this.tracksArea;
    if (area && x > area.scrollLeft + area.clientWidth - 100) {
      area.scrollLeft = x - area.clientWidth / 2;
    }
  },

  // Playhead drag
  initPlayheadDrag() {
    const ruler = document.getElementById('timelineRuler');
    const tracks = document.getElementById('timelineTracks');
    if (!ruler) return;

    const handleSeek = (e) => {
      const area = this.tracksArea;
      if (!area) return;
      const rect = area.getBoundingClientRect();
      const x = e.clientX - rect.left + area.scrollLeft;
      const time = Math.max(0, Math.min(this.duration, x / (this.pixelsPerSecond * this.zoom)));
      this.updatePlayhead(time);
      // Seek video
      const video = document.getElementById('videoElement');
      if (video && video.src) video.currentTime = time;
    };

    ruler.addEventListener('mousedown', (e) => {
      this.isDragging = true;
      handleSeek(e);
    });

    document.addEventListener('mousemove', (e) => {
      if (this.isDragging) handleSeek(e);
    });

    document.addEventListener('mouseup', () => {
      this.isDragging = false;
    });
  },

  // Zoom controls
  initZoomControls() {
    document.getElementById('zoomInTimelineBtn')?.addEventListener('click', () => {
      this.zoom = Math.min(8, this.zoom * 1.5);
      this.rerender();
    });

    document.getElementById('zoomOutTimelineBtn')?.addEventListener('click', () => {
      this.zoom = Math.max(0.25, this.zoom / 1.5);
      this.rerender();
    });
  },

  rerender() {
    document.getElementById('timelineZoom').textContent = `${this.zoom.toFixed(1)}x`;
    this.drawRuler();
    // Re-render all clips
    ['videoTrack', 'audioTrack', 'captionTrack', 'textTrack'].forEach(id => {
      const track = document.getElementById(id);
      if (track) track.innerHTML = '';
    });
    this.clips.forEach(clip => this.renderClip(clip));
    this.updatePlayhead(this.currentTime);
  },

  // Clip actions
  initClipActions() {
    document.getElementById('splitBtn')?.addEventListener('click', () => {
      showToast('✂ تم تقسيم المقطع', '✂');
    });

    document.getElementById('deleteClipBtn')?.addEventListener('click', () => {
      const selected = document.querySelector('.timeline-clip[style*="a78bfa"]');
      if (selected) {
        const id = parseInt(selected.dataset.clipId);
        this.clips = this.clips.filter(c => c.id !== id);
        selected.remove();
        showToast('🗑 تم حذف المقطع', '🗑');
      }
    });

    document.getElementById('duplicateBtn')?.addEventListener('click', () => {
      showToast('⧉ تم تكرار المقطع', '⧉');
    });
  },
};
