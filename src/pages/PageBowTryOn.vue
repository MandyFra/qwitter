<template>
  <q-page class="bow-tryon-page">
    <div class="container q-pa-lg">
      <h1 class="page-title">🎀 Festive Bow Try-On</h1>
      
      <div class="info-box q-mb-lg">
        <strong>Welcome!</strong> Use your device camera to try on different festive bows. Adjust placement, rotation, scale, and colors to find your perfect look!
      </div>

      <q-banner
        v-if="statusMessage"
        :class="`status-banner status-${statusType}`"
        dense
        class="q-mb-lg"
        role="status"
        aria-live="polite"
      >
        {{ statusMessage }}
      </q-banner>

      <div class="main-content row q-col-gutter-lg">
        <div class="col-12 col-md-6">
          <div class="camera-section">
            <div class="camera-container">
              <video
                ref="video"
                autoplay
                playsinline
                muted
                aria-label="Live camera feed"
              ></video>
              <canvas
                ref="bowCanvas"
              ></canvas>
            </div>
            <div class="camera-controls row q-gutter-sm">
              <q-btn
                @click="startCamera"
                :disable="cameraActive"
                color="primary"
                label="📷 Start Camera"
                class="col"
                aria-label="Start camera"
              />
              <q-btn
                @click="stopCamera"
                :disable="!cameraActive"
                color="primary"
                label="⏹️ Stop"
                class="col"
                aria-label="Stop camera"
              />
              <q-btn
                @click="takeSnapshot"
                :disable="!cameraActive"
                color="secondary"
                label="📸 Snapshot"
                class="col"
                aria-label="Take snapshot"
              />
            </div>
            <div v-if="snapshotData" class="snapshot-preview q-mt-md">
              <div class="snapshot-preview-label">Last Snapshot:</div>
              <img :src="snapshotData" alt="Your snapshot with bow">
              <q-btn
                @click="downloadSnapshot"
                color="primary"
                label="⬇️ Download"
                class="q-mt-md full-width"
                aria-label="Download snapshot"
              />
            </div>
          </div>
        </div>

        <div class="col-12 col-md-6">
          <div class="controls-section column q-gutter-lg">
            <!-- Placement Control -->
            <div class="control-group">
              <h3>Bow Placement</h3>
              <div class="placement-buttons row q-gutter-sm">
                <q-btn
                  v-for="placement in placements"
                  :key="placement"
                  @click="state.placement = placement"
                  :outline="state.placement !== placement"
                  :unelevated="state.placement === placement"
                  :color="state.placement === placement ? 'primary' : 'grey-7'"
                  :label="placement.charAt(0).toUpperCase() + placement.slice(1)"
                  class="col"
                  :aria-pressed="state.placement === placement"
                />
              </div>
            </div>

            <!-- Color Control -->
            <div class="control-group">
              <h3>Bow Color</h3>
              <div class="color-palette row q-gutter-sm">
                <q-btn
                  v-for="color in colors"
                  :key="color.value"
                  @click="state.color = color.value"
                  :style="{ backgroundColor: color.value, borderColor: state.color === color.value ? '#333' : 'transparent' }"
                  class="color-btn"
                  :title="color.label"
                  :aria-label="color.label"
                  :aria-pressed="state.color === color.value"
                  flat
                  round
                />
              </div>
            </div>

            <!-- Rotation Control -->
            <div class="control-group">
              <h3>Rotation</h3>
              <div class="q-mb-md">
                <label for="rotationSlider">Angle: <span class="text-primary">{{ state.rotation }}°</span></label>
              </div>
              <q-slider
                v-model="state.rotation"
                :min="0"
                :max="360"
                :step="1"
                label
                label-always
                aria-label="Bow rotation angle"
              />
            </div>

            <!-- Scale Control -->
            <div class="control-group">
              <h3>Scale</h3>
              <div class="q-mb-md">
                <label for="scaleSlider">Size: <span class="text-primary">{{ state.scale.toFixed(1) }}x</span></label>
              </div>
              <q-slider
                v-model="state.scale"
                :min="0.5"
                :max="2"
                :step="0.1"
                label
                label-always
                aria-label="Bow scale"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageBowTryOn',
  data() {
    return {
      cameraActive: false,
      statusMessage: '',
      statusType: 'info',
      snapshotData: null,
      animationId: null,
      stream: null,
      placements: ['hair', 'collar', 'wrist', 'center'],
      colors: [
        { value: '#DC143C', label: 'Crimson Red' },
        { value: '#FFFFFF', label: 'White' },
        { value: '#FFD700', label: 'Gold' },
        { value: '#C0C0C0', label: 'Silver' },
        { value: '#FFB6C1', label: 'Light Pink' },
        { value: '#87CEEB', label: 'Sky Blue' },
        { value: '#DDA0DD', label: 'Plum' },
        { value: '#F0E68C', label: 'Khaki' }
      ],
      state: {
        placement: 'hair',
        color: '#DC143C',
        rotation: 0,
        scale: 1
      }
    }
  },
  methods: {
    showStatus(message, type = 'info') {
      this.statusMessage = message;
      this.statusType = type;
      setTimeout(() => {
        this.statusMessage = '';
      }, 4000);
    },

    resizeCanvas() {
      const canvas = this.$refs.bowCanvas;
      const video = this.$refs.video;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
    },

    drawBow(ctx, x, y, size, rotation, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate((rotation * Math.PI) / 180);

      // Bow knot (center)
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(0, 0, size * 8, size * 12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Left loop
      ctx.beginPath();
      ctx.ellipse(-size * 20, 0, size * 18, size * 25, -0.3, 0, Math.PI * 2);
      ctx.fill();

      // Right loop
      ctx.beginPath();
      ctx.ellipse(size * 20, 0, size * 18, size * 25, 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Left tail
      ctx.fillRect(-size * 6, size * 12, size * 12, size * 40);

      // Right tail
      ctx.translate(size * 12, 0);
      ctx.fillRect(-size * 6, size * 12, size * 12, size * 40);

      // Highlight for dimension
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.beginPath();
      ctx.ellipse(-size * 20, -size * 10, size * 12, size * 15, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(size * 20, -size * 10, size * 12, size * 15, 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    },

    getBowPosition() {
      const canvas = this.$refs.bowCanvas;
      const w = canvas.width;
      const h = canvas.height;
      const positions = {
        hair: { x: w * 0.5, y: h * 0.15, size: 3 },
        collar: { x: w * 0.5, y: h * 0.35, size: 2.5 },
        wrist: { x: w * 0.15, y: h * 0.75, size: 2 },
        center: { x: w * 0.5, y: h * 0.5, size: 3.5 }
      };
      return positions[this.state.placement] || positions.hair;
    },

    animate() {
      if (!this.cameraActive) return;

      const canvas = this.$refs.bowCanvas;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const pos = this.getBowPosition();
      const size = pos.size * this.state.scale;
      this.drawBow(ctx, pos.x, pos.y, size, this.state.rotation, this.state.color);

      this.animationId = requestAnimationFrame(this.animate);
    },

    async startCamera() {
      try {
        const constraints = {
          video: {
            facingMode: 'user',
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        };

        this.stream = await navigator.mediaDevices.getUserMedia(constraints);
        const video = this.$refs.video;
        video.srcObject = this.stream;

        video.onloadedmetadata = () => {
          this.resizeCanvas();
          this.cameraActive = true;
          this.showStatus('Camera started! Adjust the bow to your liking.', 'success');
          this.animate();
        };
      } catch (error) {
        console.error('Camera error:', error);
        this.showStatus(`Camera error: ${error.message}`, 'error');
      }
    },

    stopCamera() {
      if (this.stream) {
        this.stream.getTracks().forEach(track => track.stop());
        this.stream = null;
      }
      this.cameraActive = false;
      if (this.animationId) {
        cancelAnimationFrame(this.animationId);
      }
      const canvas = this.$refs.bowCanvas;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      this.showStatus('Camera stopped.', 'info');
    },

    takeSnapshot() {
      const video = this.$refs.video;
      const canvas = this.$refs.bowCanvas;
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = canvas.width;
      tempCanvas.height = canvas.height;
      const tempCtx = tempCanvas.getContext('2d');

      // Draw video frame
      tempCtx.drawImage(video, 0, 0);

      // Draw bow on top
      const pos = this.getBowPosition();
      const size = pos.size * this.state.scale;
      this.drawBow(tempCtx, pos.x, pos.y, size, this.state.rotation, this.state.color);

      this.snapshotData = tempCanvas.toDataURL('image/png');
      this.showStatus('Snapshot captured! You look fabulous! 🎀', 'success');
    },

    downloadSnapshot() {
      const link = document.createElement('a');
      link.href = this.snapshotData;
      link.download = 'bow-snapshot.png';
      link.click();
    }
  },

  beforeDestroy() {
    this.stopCamera();
  },

  mounted() {
    this.showStatus('Click "Start Camera" to begin trying on bows!', 'info');
  }
}
</script>

<style lang="sass" scoped>
.bow-tryon-page
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)
  min-height: 100vh
  padding: 2rem 1rem

.container
  max-width: 1200px
  margin: 0 auto
  background: white
  border-radius: 16px
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3)

.page-title
  text-align: center
  color: #333
  margin-bottom: 1.5rem
  font-size: 2rem

.info-box
  background: #eef
  border-left: 4px solid #33c
  padding: 1rem
  border-radius: 8px
  color: #333
  font-size: 0.95rem

  strong
    color: #33c

.status-banner
  border-radius: 8px
  font-weight: 500

  &.status-error
    background: #fee
    color: #c33
    border: 1px solid #fcc

  &.status-success
    background: #efe
    color: #3c3
    border: 1px solid #cfc

  &.status-info
    background: #eef
    color: #33c
    border: 1px solid #ccf

.main-content
  margin-bottom: 2rem

.camera-section
  display: flex
  flex-direction: column
  gap: 1rem

.camera-container
  position: relative
  width: 100%
  aspect-ratio: 3/4
  background: #000
  border-radius: 12px
  overflow: hidden
  border: 3px solid #667eea

  video
    width: 100%
    height: 100%
    object-fit: cover
    display: block

  canvas
    position: absolute
    top: 0
    left: 0
    width: 100%
    height: 100%

.camera-controls
  display: flex
  gap: 0.5rem
  flex-wrap: wrap

.controls-section
  display: flex
  flex-direction: column
  gap: 1.5rem

.control-group
  background: #f9f9f9
  padding: 1.5rem
  border-radius: 12px
  border-left: 4px solid #667eea

  h3
    color: #333
    margin-bottom: 1rem
    font-size: 1.1rem

  label
    display: block
    color: #555
    font-weight: 500
    margin-bottom: 0.5rem
    font-size: 0.95rem

.placement-buttons
  display: grid
  grid-template-columns: repeat(2, 1fr)
  gap: 0.75rem

.color-palette
  display: grid
  grid-template-columns: repeat(auto-fit, minmax(50px, 1fr))
  gap: 0.75rem

.color-btn
  width: 100%
  aspect-ratio: 1
  border: 3px solid transparent !important
  border-radius: 8px
  min-width: 50px
  transition: all 0.2s

  &:hover
    transform: scale(1.1)

  &:focus-visible
    outline: 3px solid #333
    outline-offset: 2px

.snapshot-preview
  border-radius: 8px
  overflow: hidden

  img
    width: 100%
    height: auto
    display: block

.snapshot-preview-label
  color: #666
  font-size: 0.9rem
  margin-bottom: 0.5rem

@media (max-width: 768px)
  .page-title
    font-size: 1.5rem

  .placement-buttons
    grid-template-columns: repeat(2, 1fr)

@media (prefers-reduced-motion: reduce)
  *
    animation-duration: 0.01ms !important
    animation-iteration-count: 1 !important
    transition-duration: 0.01ms !important
</style>
