<template>
  <q-page class="cookie-decorator-page">
    <div class="cookie-decorator-container">
      <h1 class="page-title">Cookie Decorator</h1>
      
      <div class="decorator-layout">
        <!-- Canvas Section -->
        <div class="canvas-section">
          <div class="canvas-wrapper">
            <canvas
              ref="cookieCanvas"
              class="cookie-canvas"
              width="500"
              height="500"
              @mousedown="startDrawing"
              @mousemove="draw"
              @mouseup="stopDrawing"
              @mouseleave="stopDrawing"
              @touchstart="handleTouchStart"
              @touchmove="handleTouchMove"
              @touchend="stopDrawing"
              role="img"
              aria-label="Cookie canvas for drawing and painting"
            />
          </div>
        </div>

        <!-- Controls Section -->
        <div class="controls-section">
          <!-- Color Picker -->
          <div class="control-group">
            <label for="color-picker" class="control-label">Frosting Color</label>
            <div class="color-palette">
              <button
                v-for="color in colors"
                :key="color.value"
                :id="`color-${color.value}`"
                @click="selectColor(color.value)"
                :style="{ backgroundColor: color.value }"
                :class="['color-button', { active: currentColor === color.value }]"
                :aria-label="`Select ${color.name} frosting`"
                :aria-pressed="currentColor === color.value"
              >
                <span v-if="currentColor === color.value" class="checkmark" aria-hidden="true">✓</span>
              </button>
            </div>
          </div>

          <!-- Brush Size -->
          <div class="control-group">
            <label for="brush-size" class="control-label">Brush Size</label>
            <div class="brush-sizes">
              <button
                v-for="size in brushSizes"
                :key="size.value"
                @click="selectBrushSize(size.value)"
                :class="['size-button', { active: brushSize === size.value }]"
                :aria-label="`Select ${size.label} brush`"
                :aria-pressed="brushSize === size.value"
              >
                {{ size.label }}
              </button>
            </div>
            <div class="brush-preview">
              <span class="preview-label">Preview:</span>
              <svg width="60" height="30" class="preview-svg">
                <circle
                  cx="30"
                  cy="15"
                  :r="brushSize / 2"
                  :fill="currentColor"
                />
              </svg>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="control-group">
            <button
              @click="clearCanvas"
              class="action-button clear-button"
              aria-label="Clear the cookie canvas and start fresh"
            >
              Clear Cookie
            </button>
            <button
              @click="resetCanvas"
              class="action-button reset-button"
              aria-label="Reset the cookie to its original state"
            >
              Reset
            </button>
          </div>

          <!-- Instructions -->
          <div class="instructions">
            <p><strong>How to decorate:</strong></p>
            <ul>
              <li>Choose a frosting color</li>
              <li>Select your brush size</li>
              <li>Click and drag to paint on the cookie</li>
              <li>Create patterns and designs</li>
              <li>Clear to start over</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageCookieDecorator',
  data() {
    return {
      currentColor: '#FF6B6B',
      brushSize: 5,
      isDrawing: false,
      canvas: null,
      ctx: null,
      colors: [
        { name: 'Red', value: '#FF6B6B' },
        { name: 'Pink', value: '#FF69B4' },
        { name: 'Blue', value: '#4169E1' },
        { name: 'Yellow', value: '#FFD700' },
        { name: 'Green', value: '#32CD32' },
        { name: 'Purple', value: '#9370DB' },
        { name: 'Orange', value: '#FF8C00' },
        { name: 'White', value: '#FFFFFF' },
        { name: 'Brown', value: '#8B4513' }
      ],
      brushSizes: [
        { label: 'Small', value: 3 },
        { label: 'Medium', value: 8 },
        { label: 'Large', value: 15 }
      ]
    }
  },
  methods: {
    selectColor(color) {
      this.currentColor = color
    },
    selectBrushSize(size) {
      this.brushSize = size
    },
    startDrawing(e) {
      this.isDrawing = true
      const rect = this.canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top
      this.ctx.beginPath()
      this.ctx.moveTo(x, y)
    },
    draw(e) {
      if (!this.isDrawing) return

      const rect = this.canvas.getBoundingClientRect()
      const x = e.clientX - rect.left
      const y = e.clientY - rect.top

      this.ctx.lineTo(x, y)
      this.ctx.strokeStyle = this.currentColor
      this.ctx.lineWidth = this.brushSize
      this.ctx.lineCap = 'round'
      this.ctx.lineJoin = 'round'
      this.ctx.stroke()
    },
    stopDrawing() {
      this.isDrawing = false
      this.ctx.closePath()
    },
    handleTouchStart(e) {
      e.preventDefault()
      const touch = e.touches[0]
      const rect = this.canvas.getBoundingClientRect()
      const x = touch.clientX - rect.left
      const y = touch.clientY - rect.top
      this.isDrawing = true
      this.ctx.beginPath()
      this.ctx.moveTo(x, y)
    },
    handleTouchMove(e) {
      e.preventDefault()
      if (!this.isDrawing) return

      const touch = e.touches[0]
      const rect = this.canvas.getBoundingClientRect()
      const x = touch.clientX - rect.left
      const y = touch.clientY - rect.top

      this.ctx.lineTo(x, y)
      this.ctx.strokeStyle = this.currentColor
      this.ctx.lineWidth = this.brushSize
      this.ctx.lineCap = 'round'
      this.ctx.lineJoin = 'round'
      this.ctx.stroke()
    },
    clearCanvas() {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height)
      this.drawCookieBackground()
    },
    resetCanvas() {
      this.clearCanvas()
      this.currentColor = '#FF6B6B'
      this.brushSize = 5
    },
    drawCookieBackground() {
      // Draw cookie circle
      const centerX = this.canvas.width / 2
      const centerY = this.canvas.height / 2
      const radius = 200

      // Cookie color (tan/beige)
      this.ctx.fillStyle = '#D2B48C'
      this.ctx.beginPath()
      this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
      this.ctx.fill()

      // Cookie border
      this.ctx.strokeStyle = '#8B7355'
      this.ctx.lineWidth = 3
      this.ctx.stroke()

      // Add some texture/spots to make it look like a real cookie
      this.ctx.fillStyle = 'rgba(139, 115, 85, 0.3)'
      for (let i = 0; i < 15; i++) {
        const angle = Math.random() * Math.PI * 2
        const distance = Math.random() * radius * 0.8
        const x = centerX + Math.cos(angle) * distance
        const y = centerY + Math.sin(angle) * distance
        const spotRadius = Math.random() * 8 + 3
        this.ctx.beginPath()
        this.ctx.arc(x, y, spotRadius, 0, Math.PI * 2)
        this.ctx.fill()
      }
    }
  },
  mounted() {
    this.canvas = this.$refs.cookieCanvas
    this.ctx = this.canvas.getContext('2d')
    this.drawCookieBackground()
  }
}
</script>

<style lang="sass" scoped>
.cookie-decorator-page
  background: linear-gradient(135deg, #FFF8DC 0%, #FFE4B5 100%)
  min-height: 100vh
  padding: 20px

.cookie-decorator-container
  max-width: 1200px
  margin: 0 auto

.page-title
  text-align: center
  font-size: 2.5rem
  color: #8B4513
  margin-bottom: 30px
  font-weight: bold
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1)

.decorator-layout
  display: grid
  grid-template-columns: 1fr 1fr
  gap: 40px
  align-items: start

  @media (max-width: 768px)
    grid-template-columns: 1fr
    gap: 30px

.canvas-section
  display: flex
  justify-content: center
  align-items: center

.canvas-wrapper
  background: white
  border-radius: 20px
  padding: 20px
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2)
  border: 3px solid #D2B48C

.cookie-canvas
  display: block
  border-radius: 10px
  cursor: crosshair
  background: white
  max-width: 100%
  height: auto

.controls-section
  display: flex
  flex-direction: column
  gap: 25px

.control-group
  background: white
  padding: 20px
  border-radius: 15px
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1)
  border: 2px solid #FFD700

.control-label
  display: block
  font-size: 1.1rem
  font-weight: bold
  color: #8B4513
  margin-bottom: 12px

.color-palette
  display: grid
  grid-template-columns: repeat(3, 1fr)
  gap: 10px

.color-button
  width: 100%
  aspect-ratio: 1
  border: 3px solid transparent
  border-radius: 10px
  cursor: pointer
  transition: all 0.2s ease
  position: relative
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15)

  &:hover
    transform: scale(1.05)
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25)

  &:focus
    outline: 2px solid #FF8C00
    outline-offset: 2px

  &.active
    border-color: #333
    box-shadow: 0 0 0 4px rgba(0, 0, 0, 0.2)

.checkmark
  position: absolute
  top: 50%
  left: 50%
  transform: translate(-50%, -50%)
  font-size: 1.5rem
  font-weight: bold
  color: #333
  text-shadow: 0 0 3px rgba(255, 255, 255, 0.8)

.brush-sizes
  display: grid
  grid-template-columns: repeat(3, 1fr)
  gap: 10px
  margin-bottom: 15px

.size-button
  padding: 12px 16px
  border: 2px solid #D2B48C
  border-radius: 8px
  background: #FFF8DC
  color: #8B4513
  font-weight: bold
  cursor: pointer
  transition: all 0.2s ease

  &:hover
    background: #FFE4B5
    border-color: #FF8C00

  &:focus
    outline: 2px solid #FF8C00
    outline-offset: 2px

  &.active
    background: #FF8C00
    color: white
    border-color: #8B4513

.brush-preview
  display: flex
  align-items: center
  gap: 10px
  padding: 10px
  background: #FFF8DC
  border-radius: 8px

.preview-label
  font-size: 0.9rem
  color: #8B4513
  font-weight: bold

.preview-svg
  flex-shrink: 0

.action-button
  padding: 14px 20px
  border: none
  border-radius: 10px
  font-size: 1rem
  font-weight: bold
  cursor: pointer
  transition: all 0.2s ease
  text-transform: uppercase
  letter-spacing: 0.5px

  &:hover
    transform: translateY(-2px)
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.2)

  &:focus
    outline: 2px solid #333
    outline-offset: 2px

  &:active
    transform: translateY(0)

.clear-button
  background: #FF6B6B
  color: white

  &:hover
    background: #FF5252

.reset-button
  background: #4169E1
  color: white

  &:hover
    background: #1E40AF

.instructions
  background: #FFF8DC
  padding: 15px
  border-radius: 10px
  border-left: 4px solid #FF8C00

  p
    margin: 0 0 10px 0
    color: #8B4513
    font-weight: bold

  ul
    margin: 0
    padding-left: 20px
    color: #8B4513

    li
      margin: 5px 0
      line-height: 1.5
</style>
