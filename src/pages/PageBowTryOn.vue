<template>
  <q-page class="bow-try-on-page">
    <div class="container">
      <div class="header">
        <h1>Festive Bow Try-On</h1>
        <p>Enable your camera to see yourself with a festive bow!</p>
      </div>

      <div class="controls-section">
        <div class="control-group">
          <q-btn
            @click="toggleCamera"
            :color="cameraEnabled ? 'positive' : 'negative'"
            :label="cameraEnabled ? 'Disable Camera' : 'Enable Camera'"
            icon="videocam"
            size="lg"
            rounded
            unelevated
            aria-label="Toggle camera on or off"
          />
        </div>

        <div class="control-group" v-if="cameraEnabled">
          <label for="bow-style" class="control-label">Bow Style:</label>
          <q-select
            id="bow-style"
            v-model="selectedBowStyle"
            :options="bowStyles"
            option-value="id"
            option-label="name"
            emit-value
            map-options
            outlined
            dense
            aria-label="Select bow style"
          />
        </div>

        <div class="control-group" v-if="cameraEnabled">
          <label for="bow-color" class="control-label">Bow Color:</label>
          <q-select
            id="bow-color"
            v-model="selectedBowColor"
            :options="bowColors"
            option-value="id"
            option-label="name"
            emit-value
            map-options
            outlined
            dense
            aria-label="Select bow color"
          />
        </div>
      </div>

      <div class="camera-container" v-if="cameraEnabled">
        <div class="video-wrapper">
          <video
            ref="videoElement"
            autoplay
            playsinline
            muted
            aria-label="Camera feed with bow overlay"
          ></video>
          <canvas
            ref="canvasElement"
            class="overlay-canvas"
            aria-hidden="true"
          ></canvas>
          <div class="status-message" v-if="statusMessage" role="status" aria-live="polite">
            {{ statusMessage }}
          </div>
        </div>
      </div>

      <div class="info-section" v-if="!cameraEnabled">
        <q-card class="info-card">
          <q-card-section>
            <div class="text-h6">How to Use</div>
            <ol class="info-list">
              <li>Click "Enable Camera" to start the camera</li>
              <li>Allow camera access when prompted by your browser</li>
              <li>Your face will be detected automatically</li>
              <li>A festive bow will appear on your head</li>
              <li>Switch between different bow styles and colors</li>
              <li>Click "Disable Camera" to stop</li>
            </ol>
          </q-card-section>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageBowTryOn',
  data() {
    return {
      cameraEnabled: false,
      statusMessage: '',
      selectedBowStyle: 'classic',
      selectedBowColor: 'red',
      bowStyles: [
        { id: 'classic', name: 'Classic Bow' },
        { id: 'fluffy', name: 'Fluffy Bow' },
        { id: 'ribbon', name: 'Ribbon Bow' }
      ],
      bowColors: [
        { id: 'red', name: 'Red' },
        { id: 'green', name: 'Green' },
        { id: 'gold', name: 'Gold' },
        { id: 'silver', name: 'Silver' },
        { id: 'pink', name: 'Pink' }
      ],
      stream: null,
      detectionInterval: null,
      faceDetectionReady: false,
      detectedFaces: []
    }
  },
  methods: {
    async toggleCamera() {
      if (this.cameraEnabled) {
        this.disableCamera()
      } else {
        await this.enableCamera()
      }
    },
    async enableCamera() {
      try {
        this.statusMessage = 'Requesting camera access...'
        
        // Request camera access
        this.stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 1280 },
            height: { ideal: 720 },
            facingMode: 'user'
          },
          audio: false
        })

        this.cameraEnabled = true
        this.statusMessage = 'Loading face detection...'

        // Wait for video to be ready
        await this.$nextTick()
        const video = this.$refs.videoElement
        video.srcObject = this.stream

        // Wait for video to start playing
        await new Promise(resolve => {
          video.onloadedmetadata = () => {
            video.play()
            resolve()
          }
        })

        // Load face detection library
        await this.loadFaceDetection()
        
        this.statusMessage = ''
        this.startDetection()
      } catch (error) {
        console.error('Error accessing camera:', error)
        this.statusMessage = 'Error: Could not access camera. Please check permissions.'
        this.cameraEnabled = false
      }
    },
    disableCamera() {
      this.cameraEnabled = false
      this.statusMessage = ''
      
      if (this.stream) {
        this.stream.getTracks().forEach(track => track.stop())
        this.stream = null
      }

      if (this.detectionInterval) {
        clearInterval(this.detectionInterval)
        this.detectionInterval = null
      }

      const video = this.$refs.videoElement
      if (video) {
        video.srcObject = null
      }

      const canvas = this.$refs.canvasElement
      if (canvas) {
        const ctx = canvas.getContext('2d')
        ctx.clearRect(0, 0, canvas.width, canvas.height)
      }
    },
    async loadFaceDetection() {
      // Load face-api.js library
      const script = document.createElement('script')
      script.src = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js'
      
      return new Promise((resolve, reject) => {
        script.onload = async () => {
          try {
            // Load models
            const MODEL_URL = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/weights/'
            await Promise.all([
              faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
              faceapi.nets.faceLandmarks68.loadFromUri(MODEL_URL)
            ])
            this.faceDetectionReady = true
            resolve()
          } catch (error) {
            console.error('Error loading face detection models:', error)
            reject(error)
          }
        }
        script.onerror = reject
        document.head.appendChild(script)
      })
    },
    startDetection() {
      const video = this.$refs.videoElement
      const canvas = this.$refs.canvasElement

      // Set canvas size to match video
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight

      this.detectionInterval = setInterval(async () => {
        if (!this.faceDetectionReady || !video.srcObject) return

        try {
          const detections = await faceapi
            .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
            .withFaceLandmarks()

          this.detectedFaces = detections

          // Clear canvas
          const ctx = canvas.getContext('2d')
          ctx.clearRect(0, 0, canvas.width, canvas.height)

          // Draw bows on detected faces
          detections.forEach(detection => {
            this.drawBow(ctx, detection)
          })
        } catch (error) {
          console.error('Error detecting faces:', error)
        }
      }, 100)
    },
    drawBow(ctx, detection) {
      const landmarks = detection.landmarks.positions
      
      // Get the top of the head (between eyes and above)
      const leftEye = landmarks[36]
      const rightEye = landmarks[45]
      const eyeDistance = rightEye.x - leftEye.x
      const eyeCenterX = (leftEye.x + rightEye.x) / 2
      const eyeCenterY = (leftEye.y + rightEye.y) / 2
      
      // Position bow above the head
      const bowX = eyeCenterX
      const bowY = eyeCenterY - eyeDistance * 0.8
      const bowSize = eyeDistance * 0.6

      const color = this.getBowColor()

      if (this.selectedBowStyle === 'classic') {
        this.drawClassicBow(ctx, bowX, bowY, bowSize, color)
      } else if (this.selectedBowStyle === 'fluffy') {
        this.drawFluffyBow(ctx, bowX, bowY, bowSize, color)
      } else if (this.selectedBowStyle === 'ribbon') {
        this.drawRibbonBow(ctx, bowX, bowY, bowSize, color)
      }
    },
    drawClassicBow(ctx, x, y, size, color) {
      ctx.save()
      ctx.fillStyle = color
      ctx.strokeStyle = this.getDarkerColor(color)
      ctx.lineWidth = 2

      // Left loop
      ctx.beginPath()
      ctx.ellipse(x - size * 0.4, y, size * 0.35, size * 0.5, -0.3, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      // Right loop
      ctx.beginPath()
      ctx.ellipse(x + size * 0.4, y, size * 0.35, size * 0.5, 0.3, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      // Center knot
      ctx.fillStyle = this.getDarkerColor(color)
      ctx.beginPath()
      ctx.ellipse(x, y, size * 0.2, size * 0.3, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    },
    drawFluffyBow(ctx, x, y, size, color) {
      ctx.save()
      ctx.fillStyle = color
      ctx.strokeStyle = this.getDarkerColor(color)
      ctx.lineWidth = 1.5

      // Draw fluffy circles for left side
      for (let i = 0; i < 3; i++) {
        ctx.beginPath()
        ctx.arc(x - size * 0.5, y - size * 0.15 + i * size * 0.2, size * 0.25, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }

      // Draw fluffy circles for right side
      for (let i = 0; i < 3; i++) {
        ctx.beginPath()
        ctx.arc(x + size * 0.5, y - size * 0.15 + i * size * 0.2, size * 0.25, 0, Math.PI * 2)
        ctx.fill()
        ctx.stroke()
      }

      // Center knot
      ctx.fillStyle = this.getDarkerColor(color)
      ctx.beginPath()
      ctx.arc(x, y, size * 0.2, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    },
    drawRibbonBow(ctx, x, y, size, color) {
      ctx.save()
      ctx.fillStyle = color
      ctx.strokeStyle = this.getDarkerColor(color)
      ctx.lineWidth = 2

      // Left ribbon tail
      ctx.beginPath()
      ctx.moveTo(x - size * 0.15, y + size * 0.1)
      ctx.lineTo(x - size * 0.4, y + size * 0.6)
      ctx.lineTo(x - size * 0.3, y + size * 0.65)
      ctx.lineTo(x - size * 0.05, y + size * 0.15)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      // Right ribbon tail
      ctx.beginPath()
      ctx.moveTo(x + size * 0.15, y + size * 0.1)
      ctx.lineTo(x + size * 0.4, y + size * 0.6)
      ctx.lineTo(x + size * 0.3, y + size * 0.65)
      ctx.lineTo(x + size * 0.05, y + size * 0.15)
      ctx.closePath()
      ctx.fill()
      ctx.stroke()

      // Left loop
      ctx.beginPath()
      ctx.ellipse(x - size * 0.35, y - size * 0.1, size * 0.3, size * 0.4, -0.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      // Right loop
      ctx.beginPath()
      ctx.ellipse(x + size * 0.35, y - size * 0.1, size * 0.3, size * 0.4, 0.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.stroke()

      // Center knot
      ctx.fillStyle = this.getDarkerColor(color)
      ctx.beginPath()
      ctx.ellipse(x, y, size * 0.2, size * 0.25, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    },
    getBowColor() {
      const colorMap = {
        red: '#DC143C',
        green: '#228B22',
        gold: '#FFD700',
        silver: '#C0C0C0',
        pink: '#FF69B4'
      }
      return colorMap[this.selectedBowColor] || '#DC143C'
    },
    getDarkerColor(color) {
      const colorMap = {
        '#DC143C': '#8B0000',
        '#228B22': '#0B5F0B',
        '#FFD700': '#B8860B',
        '#C0C0C0': '#808080',
        '#FF69B4': '#C71585'
      }
      return colorMap[color] || '#000000'
    }
  },
  beforeDestroy() {
    this.disableCamera()
  }
}
</script>

<style lang="sass" scoped>
.bow-try-on-page
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%)
  min-height: 100vh
  padding: 20px

.container
  max-width: 1000px
  margin: 0 auto

.header
  text-align: center
  color: white
  margin-bottom: 30px
  
  h1
    font-size: 2.5rem
    margin: 0 0 10px 0
    font-weight: 700
  
  p
    font-size: 1.1rem
    margin: 0
    opacity: 0.9

.controls-section
  display: flex
  gap: 15px
  flex-wrap: wrap
  justify-content: center
  margin-bottom: 30px
  background: rgba(255, 255, 255, 0.1)
  padding: 20px
  border-radius: 12px
  backdrop-filter: blur(10px)

.control-group
  display: flex
  align-items: center
  gap: 10px
  
  .control-label
    color: white
    font-weight: 500
    font-size: 0.95rem

.camera-container
  background: white
  border-radius: 12px
  overflow: hidden
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3)
  margin-bottom: 30px

.video-wrapper
  position: relative
  width: 100%
  padding-bottom: 75%
  background: #000
  
  video,
  .overlay-canvas
    position: absolute
    top: 0
    left: 0
    width: 100%
    height: 100%
    display: block
  
  .overlay-canvas
    z-index: 10

.status-message
  position: absolute
  top: 50%
  left: 50%
  transform: translate(-50%, -50%)
  background: rgba(0, 0, 0, 0.7)
  color: white
  padding: 15px 30px
  border-radius: 8px
  font-size: 1rem
  z-index: 20
  text-align: center

.info-section
  margin-top: 30px

.info-card
  background: rgba(255, 255, 255, 0.95)
  border-radius: 12px
  
  .text-h6
    color: #667eea
    margin-bottom: 15px

.info-list
  margin: 0
  padding-left: 20px
  color: #333
  
  li
    margin-bottom: 10px
    line-height: 1.6

@media (max-width: 600px)
  .header
    h1
      font-size: 1.8rem
  
  .controls-section
    flex-direction: column
    align-items: stretch
    
    .control-group
      flex-direction: column
      align-items: stretch
</style>
