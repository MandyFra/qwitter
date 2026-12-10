<template>
  <q-page class="cookie-decorating-page">
    <div class="container">
      <!-- Header -->
      <div class="header q-pa-md">
        <h1 class="text-h4 q-my-none">🍪 Cookie Decorating Game</h1>
        <p class="text-subtitle2 text-grey-7 q-mt-sm">Create your own delicious cookie design!</p>
      </div>

      <!-- Main Game Area -->
      <div class="game-area q-pa-md">
        <div class="canvas-wrapper">
          <canvas
            ref="canvas"
            class="cookie-canvas"
            :width="canvasWidth"
            :height="canvasHeight"
            @mousedown="startDrawing"
            @mousemove="draw"
            @mouseup="stopDrawing"
            @mouseleave="stopDrawing"
            @touchstart="handleTouchStart"
            @touchmove="handleTouchMove"
            @touchend="stopDrawing"
            role="img"
            aria-label="Cookie canvas for decorating"
          />
        </div>

        <!-- Controls Panel -->
        <div class="controls-panel q-mt-lg">
          <!-- Tool Selection -->
          <div class="control-section q-mb-md">
            <label class="text-subtitle2 text-weight-bold q-mb-sm">Decoration Tools</label>
            <div class="tools-grid">
              <button
                v-for="tool in tools"
                :key="tool.id"
                @click="selectTool(tool.id)"
                :class="['tool-btn', { active: currentTool === tool.id }]"
                :aria-pressed="currentTool === tool.id"
                :title="tool.label"
              >
                <span class="tool-icon">{{ tool.icon }}</span>
                <span class="tool-label">{{ tool.label }}</span>
              </button>
            </div>
          </div>

          <!-- Color Picker -->
          <div class="control-section q-mb-md">
            <label for="colorPicker" class="text-subtitle2 text-weight-bold q-mb-sm">Color</label>
            <div class="color-picker-wrapper">
              <input
                id="colorPicker"
                v-model="currentColor"
                type="color"
                class="color-input"
                aria-label="Select decoration color"
              />
              <span class="color-display" :style="{ backgroundColor: currentColor }"></span>
            </div>
            <div class="preset-colors q-mt-sm">
              <button
                v-for="color in presetColors"
                :key="color"
                @click="currentColor = color"
                class="preset-color-btn"
                :style="{ backgroundColor: color }"
                :aria-label="`Select ${color} color`"
                :aria-pressed="currentColor === color"
              />
            </div>
          </div>

          <!-- Brush Size -->
          <div class="control-section q-mb-md">
            <label for="brushSize" class="text-subtitle2 text-weight-bold q-mb-sm">
              Brush Size: <span class="text-primary">{{ brushSize }}px</span>
            </label>
            <input
              id="brushSize"
              v-model.number="brushSize"
              type="range"
              min="2"
              max="50"
              class="size-slider"
              aria-label="Adjust brush size"
            />
          </div>

          <!-- Opacity -->
          <div class="control-section q-mb-md">
            <label for="opacity" class="text-subtitle2 text-weight-bold q-mb-sm">
              Opacity: <span class="text-primary">{{ Math.round(opacity * 100) }}%</span>
            </label>
            <input
              id="opacity"
              v-model.number="opacity"
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              class="size-slider"
              aria-label="Adjust decoration opacity"
            />
          </div>

          <!-- Action Buttons -->
          <div class="action-buttons q-mt-lg">
            <button
              @click="clearCanvas"
              class="action-btn clear-btn"
              aria-label="Clear the canvas and start over"
            >
              🗑️ Clear
            </button>
            <button
              @click="downloadCookie"
              class="action-btn download-btn"
              aria-label="Download your decorated cookie as an image"
            >
              ⬇️ Download
            </button>
            <button
              @click="undoLastStroke"
              class="action-btn undo-btn"
              :disabled="strokes.length === 0"
              aria-label="Undo last decoration stroke"
            >
              ↶ Undo
            </button>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageCookieDecorating',
  data() {
    return {
      canvasWidth: 500,
      canvasHeight: 500,
      currentTool: 'pen',
      currentColor: '#FF69B4',
      brushSize: 8,
      opacity: 1,
      isDrawing: false,
      strokes: [],
      tools: [
        { id: 'pen', label: 'Icing Pen', icon: '✏️' },
        { id: 'sprinkles', label: 'Sprinkles', icon: '✨' },
        { id: 'dots', label: 'Dots', icon: '●' },
        { id: 'lines', label: 'Lines', icon: '━' },
        { id: 'eraser', label: 'Eraser', icon: '🧹' }
      ],
      presetColors: [
        '#FF69B4', // Hot Pink
        '#FFD700', // Gold
        '#FF6347', // Tomato Red
        '#32CD32', // Lime Green
        '#1E90FF', // Dodger Blue
        '#9370DB', // Medium Purple
        '#FF8C00', // Dark Orange
        '#20B2AA'  // Light Sea Green
      ]
    }
  },
  computed: {
    canvas() {
      return this.$refs.canvas
    },
    ctx() {
      return this.canvas ? this.canvas.getContext('2d') : null
    }
  },
  methods: {
    selectTool(toolId) {
      this.currentTool = toolId
    },
    startDrawing(e) {
      this.isDrawing = true
      const rect = this.canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      this.beginStroke(x, y)
    },
    draw(e) {
      if (!this.isDrawing) return
      const rect = this.canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      this.drawStroke(x, y)
    },
    stopDrawing() {
      if (this.isDrawing) {
        this.isDrawing = false
      }
    },
    handleTouchStart(e) {
      e.preventDefault()
      const touch = e.touches[0]
      const rect = this.canvas.getBoundingClientRect()
      const x = touch.clientX - rect.left
      const y = touch.clientY - rect.top
      this.isDrawing = true
      this.beginStroke(x, y)
    },
    handleTouchMove(e) {
      e.preventDefault()
      if (!this.isDrawing) return
      const touch = e.touches[0]
      const rect = this.canvas.getBoundingClientRect()
      const x = touch.clientX - rect.left
      const y = touch.clientY - rect.top
      this.drawStroke(x, y)
    },
    beginStroke(x, y) {
      const stroke = {
        tool: this.currentTool,
        color: this.currentColor,
        size: this.brushSize,
        opacity: this.opacity,
        points: [{ x, y }]
      }
      this.strokes.push(stroke)
    },
    drawStroke(x, y) {
      if (this.strokes.length === 0) return
      const currentStroke = this.strokes[this.strokes.length - 1]
      currentStroke.points.push({ x, y })
      this.redrawCanvas()
    },
    redrawCanvas() {
      // Clear canvas
      this.ctx.fillStyle = '#FFF8DC'
      this.ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight)

      // Draw cookie circle background
      this.ctx.fillStyle = '#D2691E'
      this.ctx.beginPath()
      this.ctx.arc(this.canvasWidth / 2, this.canvasHeight / 2, 200, 0, Math.PI * 2)
      this.ctx.fill()

      // Draw all strokes
      this.strokes.forEach(stroke => {
        this.drawToolStroke(stroke)
      })
    },
    drawToolStroke(stroke) {
      const { tool, color, size, opacity, points } = stroke

      this.ctx.globalAlpha = opacity
      this.ctx.strokeStyle = color
      this.ctx.fillStyle = color
      this.ctx.lineCap = 'round'
      this.ctx.lineJoin = 'round'

      if (tool === 'pen') {
        this.ctx.lineWidth = size
        this.ctx.beginPath()
        this.ctx.moveTo(points[0].x, points[0].y)
        for (let i = 1; i < points.length; i++) {
          this.ctx.lineTo(points[i].x, points[i].y)
        }
        this.ctx.stroke()
      } else if (tool === 'sprinkles') {
        points.forEach(point => {
          this.ctx.save()
          this.ctx.translate(point.x, point.y)
          this.ctx.rotate(Math.random() * Math.PI * 2)
          this.ctx.fillRect(-size / 2, -2, size, 4)
          this.ctx.restore()
        })
      } else if (tool === 'dots') {
        points.forEach(point => {
          this.ctx.beginPath()
          this.ctx.arc(point.x, point.y, size / 2, 0, Math.PI * 2)
          this.ctx.fill()
        })
      } else if (tool === 'lines') {
        this.ctx.lineWidth = size
        for (let i = 0; i < points.length - 1; i++) {
          this.ctx.beginPath()
          this.ctx.moveTo(points[i].x, points[i].y)
          this.ctx.lineTo(points[i + 1].x, points[i + 1].y)
          this.ctx.stroke()
        }
      } else if (tool === 'eraser') {
        this.ctx.clearRect(points[0].x - size / 2, points[0].y - size / 2, size, size)
        for (let i = 1; i < points.length; i++) {
          this.ctx.clearRect(points[i].x - size / 2, points[i].y - size / 2, size, size)
        }
      }

      this.ctx.globalAlpha = 1
    },
    clearCanvas() {
      if (this.strokes.length === 0) return
      if (confirm('Are you sure you want to clear your cookie? This cannot be undone.')) {
        this.strokes = []
        this.redrawCanvas()
      }
    },
    undoLastStroke() {
      if (this.strokes.length > 0) {
        this.strokes.pop()
        this.redrawCanvas()
      }
    },
    downloadCookie() {
      const link = document.createElement('a')
      link.href = this.canvas.toDataURL('image/png')
      link.download = 'my-decorated-cookie.png'
      link.click()
    },
    initializeCanvas() {
      this.ctx.fillStyle = '#FFF8DC'
      this.ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight)

      // Draw cookie circle background
      this.ctx.fillStyle = '#D2691E'
      this.ctx.beginPath()
      this.ctx.arc(this.canvasWidth / 2, this.canvasHeight / 2, 200, 0, Math.PI * 2)
      this.ctx.fill()

      // Add some texture to the cookie
      this.ctx.fillStyle = 'rgba(139, 69, 19, 0.3)'
      for (let i = 0; i < 30; i++) {
        const x = Math.random() * this.canvasWidth
        const y = Math.random() * this.canvasHeight
        const size = Math.random() * 20 + 5
        this.ctx.beginPath()
        this.ctx.arc(x, y, size, 0, Math.PI * 2)
        this.ctx.fill()
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.initializeCanvas()
    })
  }
}
</script>

<style lang="sass" scoped>
.cookie-decorating-page
  background: linear-gradient(135deg, #FFF8DC 0%, #FFE4B5 100%)
  min-height: 100vh
  padding: 0

.container
  max-width: 1200px
  margin: 0 auto

.header
  text-align: center
  background: rgba(255, 255, 255, 0.9)
  border-bottom: 2px solid #FFD700

.game-area
  display: flex
  gap: 2rem
  flex-wrap: wrap
  justify-content: center

  @media (max-width: 768px)
    flex-direction: column
    align-items: center

.canvas-wrapper
  flex: 0 0 auto
  background: white
  border-radius: 12px
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15)
  padding: 1rem
  border: 3px solid #FFD700

.cookie-canvas
  display: block
  border-radius: 8px
  cursor: crosshair
  background: #FFF8DC
  max-width: 100%
  height: auto

  @media (max-width: 768px)
    width: 100%
    max-width: 500px

.controls-panel
  flex: 0 0 auto
  background: white
  border-radius: 12px
  padding: 1.5rem
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15)
  min-width: 280px
  border: 2px solid #FFD700

  @media (max-width: 768px)
    width: 100%
    max-width: 500px

.control-section
  margin-bottom: 1.5rem

  label
    display: block
    margin-bottom: 0.5rem
    color: #333

.tools-grid
  display: grid
  grid-template-columns: repeat(2, 1fr)
  gap: 0.75rem

.tool-btn
  padding: 0.75rem
  border: 2px solid #DDD
  border-radius: 8px
  background: white
  cursor: pointer
  font-size: 0.9rem
  font-weight: 500
  transition: all 0.2s ease
  display: flex
  flex-direction: column
  align-items: center
  gap: 0.25rem
  color: #333

  &:hover
    border-color: #FFD700
    background: #FFFACD

  &.active
    border-color: #FF69B4
    background: #FFE4E1
    color: #FF69B4
    box-shadow: 0 0 8px rgba(255, 105, 180, 0.3)

  &:focus-visible
    outline: 2px solid #FF69B4
    outline-offset: 2px

.tool-icon
  font-size: 1.5rem

.tool-label
  font-size: 0.75rem

.color-picker-wrapper
  display: flex
  align-items: center
  gap: 1rem

.color-input
  width: 60px
  height: 60px
  border: 2px solid #DDD
  border-radius: 8px
  cursor: pointer

  &:focus-visible
    outline: 2px solid #FF69B4
    outline-offset: 2px

.color-display
  width: 60px
  height: 60px
  border-radius: 8px
  border: 2px solid #DDD
  display: block

.preset-colors
  display: grid
  grid-template-columns: repeat(4, 1fr)
  gap: 0.5rem

.preset-color-btn
  width: 100%
  aspect-ratio: 1
  border: 2px solid #DDD
  border-radius: 6px
  cursor: pointer
  transition: all 0.2s ease

  &:hover
    transform: scale(1.05)
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2)

  &:focus-visible
    outline: 2px solid #333
    outline-offset: 2px

.size-slider
  width: 100%
  height: 6px
  border-radius: 3px
  background: #DDD
  outline: none
  -webkit-appearance: none
  appearance: none

  &::-webkit-slider-thumb
    -webkit-appearance: none
    appearance: none
    width: 20px
    height: 20px
    border-radius: 50%
    background: #FF69B4
    cursor: pointer
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2)

  &::-moz-range-thumb
    width: 20px
    height: 20px
    border-radius: 50%
    background: #FF69B4
    cursor: pointer
    border: none
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.2)

  &:focus-visible
    outline: 2px solid #FF69B4
    outline-offset: 2px

.action-buttons
  display: grid
  grid-template-columns: repeat(3, 1fr)
  gap: 0.75rem

  @media (max-width: 480px)
    grid-template-columns: 1fr

.action-btn
  padding: 0.75rem 1rem
  border: 2px solid #FFD700
  border-radius: 8px
  background: white
  color: #333
  font-weight: 600
  cursor: pointer
  transition: all 0.2s ease
  font-size: 0.9rem

  &:hover:not(:disabled)
    background: #FFD700
    color: #333
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15)

  &:focus-visible
    outline: 2px solid #FF69B4
    outline-offset: 2px

  &:disabled
    opacity: 0.5
    cursor: not-allowed

.clear-btn
  border-color: #FF6347

  &:hover:not(:disabled)
    background: #FF6347
    color: white

.download-btn
  border-color: #32CD32

  &:hover:not(:disabled)
    background: #32CD32
    color: white

.undo-btn
  border-color: #1E90FF

  &:hover:not(:disabled)
    background: #1E90FF
    color: white
</style>
