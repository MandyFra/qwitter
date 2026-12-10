<template>
  <q-page class="cookie-decoration-game-page">
    <div class="page-header">
      <h1>🍪 Cookie Decoration Game</h1>
      <p class="subtitle">Match the target cookie design!</p>
    </div>

    <div class="game-container">
      <!-- Score and Round Info -->
      <div class="info-bar">
        <div class="info-item">
          <span class="label">Round:</span>
          <span class="value">{{ currentRound }}</span>
        </div>
        <div class="info-item">
          <span class="label">Accuracy:</span>
          <span class="value">{{ accuracy }}%</span>
        </div>
        <div class="info-item">
          <span class="label">Points:</span>
          <span class="value">{{ totalPoints }}</span>
        </div>
      </div>

      <!-- Main Game Area -->
      <div class="game-area">
        <!-- Target Cookie -->
        <div class="cookie-section">
          <h2>Target Cookie</h2>
          <div class="cookie-display">
            <canvas
              ref="targetCanvas"
              width="300"
              height="300"
              class="cookie-canvas"
              aria-label="Target cookie design to match"
            ></canvas>
          </div>
        </div>

        <!-- Player Cookie -->
        <div class="cookie-section">
          <h2>Your Cookie</h2>
          <div class="cookie-display">
            <canvas
              ref="playerCanvas"
              width="300"
              height="300"
              class="cookie-canvas"
              @mousedown="startDrawing"
              @mousemove="draw"
              @mouseup="stopDrawing"
              @mouseleave="stopDrawing"
              @touchstart="handleTouchStart"
              @touchmove="handleTouchMove"
              @touchend="stopDrawing"
              aria-label="Your cookie canvas - click and drag to decorate"
            ></canvas>
          </div>
        </div>
      </div>

      <!-- Toolbar -->
      <div class="toolbar">
        <div class="tool-group">
          <label for="color-picker" class="tool-label">Color:</label>
          <input
            id="color-picker"
            v-model="currentColor"
            type="color"
            class="color-picker"
            aria-label="Select decoration color"
          />
        </div>

        <div class="tool-group">
          <label for="brush-size" class="tool-label">Size:</label>
          <input
            id="brush-size"
            v-model.number="brushSize"
            type="range"
            min="2"
            max="50"
            class="size-slider"
            aria-label="Adjust brush size"
          />
          <span class="size-display">{{ brushSize }}px</span>
        </div>

        <div class="tool-group">
          <label class="tool-label">Shape:</label>
          <div class="shape-buttons">
            <button
              v-for="shape in shapes"
              :key="shape"
              @click="selectShape(shape)"
              :class="['shape-btn', { active: currentShape === shape }]"
              :aria-label="`Select ${shape} shape`"
              :aria-pressed="currentShape === shape"
            >
              {{ getShapeEmoji(shape) }}
            </button>
          </div>
        </div>

        <div class="tool-group">
          <label class="tool-label">Pattern:</label>
          <div class="pattern-buttons">
            <button
              v-for="pattern in patterns"
              :key="pattern"
              @click="selectPattern(pattern)"
              :class="['pattern-btn', { active: currentPattern === pattern }]"
              :aria-label="`Select ${pattern} pattern`"
              :aria-pressed="currentPattern === pattern"
            >
              {{ pattern }}
            </button>
          </div>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="action-buttons">
        <button
          @click="clearCanvas"
          class="btn btn-secondary"
          aria-label="Clear the canvas and start over"
        >
          Clear Canvas
        </button>
        <button
          @click="nextRound"
          class="btn btn-primary"
          aria-label="Generate a new target cookie and proceed to next round"
        >
          Next Round
        </button>
      </div>

      <!-- Accuracy Feedback -->
      <div v-if="showAccuracyFeedback" class="accuracy-feedback" role="status" aria-live="polite">
        <div class="feedback-content">
          <p class="feedback-accuracy">Accuracy: {{ accuracy }}%</p>
          <p class="feedback-points">Points Earned: {{ roundPoints }}</p>
          <p v-if="accuracy >= 80" class="feedback-excellent">Excellent match! 🌟</p>
          <p v-else-if="accuracy >= 60" class="feedback-good">Good effort! 👍</p>
          <p v-else class="feedback-try">Keep trying! 💪</p>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageCookieDecorationGame',
  data() {
    return {
      currentRound: 1,
      totalPoints: 0,
      roundPoints: 0,
      accuracy: 0,
      showAccuracyFeedback: false,
      
      // Canvas and drawing
      playerCanvasCtx: null,
      targetCanvasCtx: null,
      isDrawing: false,
      lastX: 0,
      lastY: 0,
      
      // Tools
      currentColor: '#FF69B4',
      brushSize: 10,
      currentShape: 'circle',
      currentPattern: 'solid',
      
      // Available options
      shapes: ['circle', 'square', 'star', 'sprinkle', 'diamond', 'heart'],
      patterns: ['solid', 'dotted', 'striped'],
      
      // Target cookie data
      targetDecorations: [],
      playerDecorations: [],
    }
  },
  
  methods: {
    initializeGame() {
      this.$nextTick(() => {
        const playerCanvas = this.$refs.playerCanvas;
        const targetCanvas = this.$refs.targetCanvas;
        
        this.playerCanvasCtx = playerCanvas.getContext('2d');
        this.targetCanvasCtx = targetCanvas.getContext('2d');
        
        this.drawCookieBase(this.playerCanvasCtx);
        this.generateTargetCookie();
      });
    },
    
    generateTargetCookie() {
      this.targetDecorations = [];
      const decorationCount = Math.floor(Math.random() * 8) + 5; // 5-12 decorations
      
      for (let i = 0; i < decorationCount; i++) {
        const decoration = {
          x: Math.random() * 240 + 30,
          y: Math.random() * 240 + 30,
          shape: this.shapes[Math.floor(Math.random() * this.shapes.length)],
          color: this.getRandomColor(),
          size: Math.floor(Math.random() * 20) + 8,
          pattern: this.patterns[Math.floor(Math.random() * this.patterns.length)],
        };
        this.targetDecorations.push(decoration);
      }
      
      this.redrawTargetCookie();
      this.playerDecorations = [];
      this.drawCookieBase(this.playerCanvasCtx);
      this.accuracy = 0;
      this.roundPoints = 0;
      this.showAccuracyFeedback = false;
    },
    
    redrawTargetCookie() {
      const ctx = this.targetCanvasCtx;
      ctx.clearRect(0, 0, 300, 300);
      this.drawCookieBase(ctx);
      
      this.targetDecorations.forEach(decoration => {
        this.drawDecoration(ctx, decoration);
      });
    },
    
    drawCookieBase(ctx) {
      // Draw cookie circle
      ctx.fillStyle = '#D2691E';
      ctx.beginPath();
      ctx.arc(150, 150, 120, 0, Math.PI * 2);
      ctx.fill();
      
      // Add cookie texture
      ctx.fillStyle = 'rgba(139, 69, 19, 0.3)';
      for (let i = 0; i < 20; i++) {
        const x = Math.random() * 240 + 30;
        const y = Math.random() * 240 + 30;
        ctx.beginPath();
        ctx.arc(x, y, Math.random() * 8 + 2, 0, Math.PI * 2);
        ctx.fill();
      }
    },
    
    drawDecoration(ctx, decoration) {
      ctx.save();
      ctx.fillStyle = decoration.color;
      ctx.strokeStyle = decoration.color;
      
      if (decoration.pattern === 'dotted') {
        ctx.globalAlpha = 0.7;
      } else if (decoration.pattern === 'striped') {
        ctx.globalAlpha = 0.5;
      }
      
      switch (decoration.shape) {
        case 'circle':
          ctx.beginPath();
          ctx.arc(decoration.x, decoration.y, decoration.size / 2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 'square':
          ctx.fillRect(
            decoration.x - decoration.size / 2,
            decoration.y - decoration.size / 2,
            decoration.size,
            decoration.size
          );
          break;
        case 'star':
          this.drawStar(ctx, decoration.x, decoration.y, 5, decoration.size / 2, decoration.size / 4);
          break;
        case 'sprinkle':
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(decoration.x - decoration.size / 2, decoration.y);
          ctx.lineTo(decoration.x + decoration.size / 2, decoration.y);
          ctx.stroke();
          break;
        case 'diamond':
          ctx.beginPath();
          ctx.moveTo(decoration.x, decoration.y - decoration.size / 2);
          ctx.lineTo(decoration.x + decoration.size / 2, decoration.y);
          ctx.lineTo(decoration.x, decoration.y + decoration.size / 2);
          ctx.lineTo(decoration.x - decoration.size / 2, decoration.y);
          ctx.closePath();
          ctx.fill();
          break;
        case 'heart':
          this.drawHeart(ctx, decoration.x, decoration.y, decoration.size / 2);
          break;
      }
      
      ctx.restore();
    },
    
    drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
      let rot = Math.PI / 2 * 3;
      let step = Math.PI / spikes;
      
      ctx.beginPath();
      ctx.moveTo(cx, cy - outerRadius);
      for (let i = 0; i < spikes; i++) {
        ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
        rot += step;
        ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
        rot += step;
      }
      ctx.lineTo(cx, cy - outerRadius);
      ctx.closePath();
      ctx.fill();
    },
    
    drawHeart(ctx, x, y, size) {
      ctx.beginPath();
      ctx.moveTo(x, y + size / 2);
      ctx.bezierCurveTo(x - size, y - size / 2, x - size * 1.5, y + size / 2, x, y + size * 1.5);
      ctx.bezierCurveTo(x + size * 1.5, y + size / 2, x + size, y - size / 2, x, y + size / 2);
      ctx.closePath();
      ctx.fill();
    },
    
    startDrawing(e) {
      this.isDrawing = true;
      const rect = this.$refs.playerCanvas.getBoundingClientRect();
      this.lastX = e.clientX - rect.left;
      this.lastY = e.clientY - rect.top;
    },
    
    handleTouchStart(e) {
      this.isDrawing = true;
      const rect = this.$refs.playerCanvas.getBoundingClientRect();
      const touch = e.touches[0];
      this.lastX = touch.clientX - rect.left;
      this.lastY = touch.clientY - rect.top;
    },
    
    draw(e) {
      if (!this.isDrawing) return;
      
      const rect = this.$refs.playerCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      this.drawAtPosition(x, y);
      this.lastX = x;
      this.lastY = y;
      
      // Update accuracy in real-time
      this.calculateAccuracy();
    },
    
    handleTouchMove(e) {
      if (!this.isDrawing) return;
      
      const rect = this.$refs.playerCanvas.getBoundingClientRect();
      const touch = e.touches[0];
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      
      this.drawAtPosition(x, y);
      this.lastX = x;
      this.lastY = y;
      
      this.calculateAccuracy();
    },
    
    drawAtPosition(x, y) {
      const decoration = {
        x,
        y,
        shape: this.currentShape,
        color: this.currentColor,
        size: this.brushSize,
        pattern: this.currentPattern,
      };
      
      this.playerDecorations.push(decoration);
      this.drawDecoration(this.playerCanvasCtx, decoration);
    },
    
    stopDrawing() {
      this.isDrawing = false;
    },
    
    calculateAccuracy() {
      if (this.playerDecorations.length === 0) {
        this.accuracy = 0;
        return;
      }
      
      // Simple accuracy calculation based on decoration count and color matching
      let matchScore = 0;
      const maxScore = Math.max(this.targetDecorations.length, this.playerDecorations.length);
      
      // Check for color matches
      this.playerDecorations.forEach(playerDec => {
        this.targetDecorations.forEach(targetDec => {
          const distance = Math.sqrt(
            Math.pow(playerDec.x - targetDec.x, 2) + Math.pow(playerDec.y - targetDec.y, 2)
          );
          
          // If within 30 pixels and similar color
          if (distance < 30) {
            const colorMatch = this.colorSimilarity(playerDec.color, targetDec.color);
            matchScore += colorMatch * 0.5;
          }
        });
      });
      
      // Bonus for having similar number of decorations
      const countDifference = Math.abs(this.playerDecorations.length - this.targetDecorations.length);
      const countBonus = Math.max(0, 1 - (countDifference / 10));
      matchScore += countBonus * 20;
      
      this.accuracy = Math.min(100, Math.round((matchScore / maxScore) * 100));
      this.roundPoints = Math.round(this.accuracy * 10);
    },
    
    colorSimilarity(color1, color2) {
      const rgb1 = this.hexToRgb(color1);
      const rgb2 = this.hexToRgb(color2);
      
      const distance = Math.sqrt(
        Math.pow(rgb1.r - rgb2.r, 2) +
        Math.pow(rgb1.g - rgb2.g, 2) +
        Math.pow(rgb1.b - rgb2.b, 2)
      );
      
      return Math.max(0, 1 - (distance / 441.67)); // 441.67 is max distance in RGB space
    },
    
    hexToRgb(hex) {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : { r: 0, g: 0, b: 0 };
    },
    
    clearCanvas() {
      this.playerDecorations = [];
      this.playerCanvasCtx.clearRect(0, 0, 300, 300);
      this.drawCookieBase(this.playerCanvasCtx);
      this.accuracy = 0;
      this.roundPoints = 0;
      this.showAccuracyFeedback = false;
    },
    
    nextRound() {
      this.totalPoints += this.roundPoints;
      this.currentRound++;
      this.generateTargetCookie();
      this.showAccuracyFeedback = true;
      setTimeout(() => {
        this.showAccuracyFeedback = false;
      }, 3000);
    },
    
    selectShape(shape) {
      this.currentShape = shape;
    },
    
    selectPattern(pattern) {
      this.currentPattern = pattern;
    },
    
    getShapeEmoji(shape) {
      const emojis = {
        circle: '●',
        square: '■',
        star: '★',
        sprinkle: '|',
        diamond: '◆',
        heart: '♥'
      };
      return emojis[shape] || shape;
    },
    
    getRandomColor() {
      const colors = [
        '#FF69B4', // Hot Pink
        '#FFD700', // Gold
        '#FF6347', // Tomato
        '#32CD32', // Lime Green
        '#87CEEB', // Sky Blue
        '#FF8C00', // Dark Orange
        '#9370DB', // Medium Purple
        '#20B2AA', // Light Sea Green
        '#FF1493', // Deep Pink
        '#FFB6C1'  // Light Pink
      ];
      return colors[Math.floor(Math.random() * colors.length)];
    }
  },
  
  mounted() {
    this.initializeGame();
  }
}
</script>

<style lang="sass" scoped>
.cookie-decoration-game-page
  background: linear-gradient(135deg, #FFF8DC 0%, #FFE4B5 100%)
  min-height: 100vh
  padding: 20px

.page-header
  text-align: center
  margin-bottom: 30px
  
  h1
    font-size: 2.5rem
    color: #8B4513
    margin: 0
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.1)
  
  .subtitle
    font-size: 1.1rem
    color: #A0522D
    margin: 10px 0 0 0

.game-container
  max-width: 1200px
  margin: 0 auto
  background: white
  border-radius: 20px
  padding: 30px
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1)

.info-bar
  display: flex
  justify-content: space-around
  margin-bottom: 30px
  padding: 20px
  background: linear-gradient(135deg, #FFE4B5 0%, #FFDAB9 100%)
  border-radius: 15px
  
  .info-item
    text-align: center
    
    .label
      display: block
      font-size: 0.9rem
      color: #8B4513
      font-weight: 600
      margin-bottom: 5px
    
    .value
      display: block
      font-size: 1.8rem
      color: #D2691E
      font-weight: bold

.game-area
  display: grid
  grid-template-columns: 1fr 1fr
  gap: 30px
  margin-bottom: 30px
  
  @media (max-width: 768px)
    grid-template-columns: 1fr
    gap: 20px

.cookie-section
  text-align: center
  
  h2
    font-size: 1.3rem
    color: #8B4513
    margin: 0 0 15px 0

.cookie-display
  background: #FFF8DC
  border: 3px solid #D2691E
  border-radius: 15px
  padding: 15px
  display: inline-block

.cookie-canvas
  border: 2px solid #8B4513
  border-radius: 10px
  cursor: crosshair
  display: block
  background: white
  max-width: 100%
  height: auto

.toolbar
  background: #FFF8DC
  border: 2px solid #D2691E
  border-radius: 15px
  padding: 20px
  margin-bottom: 20px
  display: grid
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr))
  gap: 20px
  
  @media (max-width: 768px)
    grid-template-columns: 1fr

.tool-group
  display: flex
  flex-direction: column
  gap: 8px
  
  .tool-label
    font-weight: 600
    color: #8B4513
    font-size: 0.9rem

.color-picker
  width: 100%
  height: 50px
  border: 2px solid #D2691E
  border-radius: 8px
  cursor: pointer

.size-slider
  width: 100%
  height: 6px
  border-radius: 3px
  background: #D2691E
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
    border: 2px solid #8B4513
  
  &::-moz-range-thumb
    width: 20px
    height: 20px
    border-radius: 50%
    background: #FF69B4
    cursor: pointer
    border: 2px solid #8B4513

.size-display
  text-align: center
  color: #8B4513
  font-weight: 600

.shape-buttons,
.pattern-buttons
  display: flex
  gap: 8px
  flex-wrap: wrap

.shape-btn,
.pattern-btn
  flex: 1
  min-width: 50px
  padding: 10px
  border: 2px solid #D2691E
  background: white
  border-radius: 8px
  cursor: pointer
  font-size: 1.2rem
  transition: all 0.3s ease
  color: #8B4513
  font-weight: 600
  
  &:hover
    background: #FFE4B5
    transform: scale(1.05)
  
  &.active
    background: #FF69B4
    color: white
    border-color: #FF1493

.action-buttons
  display: flex
  gap: 15px
  justify-content: center
  margin-bottom: 20px
  
  @media (max-width: 768px)
    flex-direction: column

.btn
  padding: 12px 30px
  border: none
  border-radius: 8px
  font-size: 1rem
  font-weight: 600
  cursor: pointer
  transition: all 0.3s ease
  
  &:hover
    transform: translateY(-2px)
    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2)
  
  &:active
    transform: translateY(0)

.btn-primary
  background: linear-gradient(135deg, #FF69B4 0%, #FF1493 100%)
  color: white
  
  &:hover
    background: linear-gradient(135deg, #FF1493 0%, #FF69B4 100%)

.btn-secondary
  background: linear-gradient(135deg, #D2691E 0%, #8B4513 100%)
  color: white
  
  &:hover
    background: linear-gradient(135deg, #8B4513 0%, #D2691E 100%)

.accuracy-feedback
  background: linear-gradient(135deg, #FFE4B5 0%, #FFDAB9 100%)
  border: 2px solid #D2691E
  border-radius: 15px
  padding: 20px
  text-align: center
  animation: slideIn 0.3s ease
  
  .feedback-content
    p
      margin: 10px 0
      font-size: 1.1rem
      color: #8B4513
      font-weight: 600
  
  .feedback-accuracy
    font-size: 1.5rem
    color: #FF69B4
  
  .feedback-points
    font-size: 1.3rem
    color: #D2691E
  
  .feedback-excellent
    color: #32CD32
    font-size: 1.2rem
  
  .feedback-good
    color: #FFD700
    font-size: 1.2rem
  
  .feedback-try
    color: #FF6347
    font-size: 1.2rem

@keyframes slideIn
  from
    opacity: 0
    transform: translateY(-20px)
  to
    opacity: 1
    transform: translateY(0)
</style>
