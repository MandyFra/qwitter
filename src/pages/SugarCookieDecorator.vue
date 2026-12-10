<template>
  <div class="sugar-cookie-page">
    <main class="cookie-container">
      <header class="cookie-header">
        <h1>Decorate Your Sugar Cookie</h1>
        <p class="subtitle">Click anywhere on the cookie to add decorations!</p>
      </header>

      <div class="cookie-canvas-wrapper">
        <svg
          ref="cookieSvg"
          class="cookie-svg"
          viewBox="0 0 400 400"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Interactive sugar cookie. Click to add decorations."
          @click="handleCookieClick"
        >
          <!-- Cookie base (golden) -->
          <defs>
            <radialGradient id="cookieGradient" cx="40%" cy="40%">
              <stop offset="0%" style="stop-color: #f4d03f; stop-opacity: 1" />
              <stop offset="100%" style="stop-color: #d4a017; stop-opacity: 1" />
            </radialGradient>
            <filter id="cookieShadow">
              <feDropShadow dx="2" dy="2" stdDeviation="3" flood-opacity="0.3" />
            </filter>
          </defs>

          <!-- Main cookie circle -->
          <circle
            cx="200"
            cy="200"
            r="150"
            fill="url(#cookieGradient)"
            filter="url(#cookieShadow)"
            class="cookie-base"
          />

          <!-- Cookie edge detail -->
          <circle
            cx="200"
            cy="200"
            r="150"
            fill="none"
            stroke="#b8860b"
            stroke-width="2"
            opacity="0.6"
          />

          <!-- White icing base layer -->
          <circle
            cx="200"
            cy="200"
            r="140"
            fill="#f5f5f5"
            opacity="0.9"
            class="icing-base"
          />

          <!-- Icing edge highlight -->
          <circle
            cx="200"
            cy="200"
            r="140"
            fill="none"
            stroke="#e0e0e0"
            stroke-width="1"
            opacity="0.5"
          />

          <!-- Decorations group -->
          <g id="decorations-group" class="decorations">
            <!-- Sprinkles -->
            <g id="sprinkles-group" class="sprinkles-group">
              <line
                v-for="(sprinkle, idx) in sprinkles"
                :key="`sprinkle-${idx}`"
                :x1="sprinkle.x"
                :y1="sprinkle.y"
                :x2="sprinkle.x + sprinkle.dx * 8"
                :y2="sprinkle.y + sprinkle.dy * 8"
                :stroke="sprinkle.color"
                stroke-width="3"
                stroke-linecap="round"
                class="sprinkle"
              />
            </g>

            <!-- Icing swirls -->
            <g id="swirls-group" class="swirls-group">
              <path
                v-for="(swirl, idx) in swirls"
                :key="`swirl-${idx}`"
                :d="generateSwirl(swirl)"
                :stroke="swirl.color"
                stroke-width="4"
                fill="none"
                stroke-linecap="round"
                class="swirl"
              />
            </g>

            <!-- Decorative dots -->
            <g id="dots-group" class="dots-group">
              <circle
                v-for="(dot, idx) in dots"
                :key="`dot-${idx}`"
                :cx="dot.x"
                :cy="dot.y"
                :r="dot.size"
                :fill="dot.color"
                class="dot"
              />
            </g>
          </g>
        </svg>

        <!-- Click feedback indicator -->
        <div
          v-if="showClickFeedback"
          class="click-feedback"
          :style="{ left: clickFeedbackX + 'px', top: clickFeedbackY + 'px' }"
          aria-hidden="true"
        >
          ✨
        </div>
      </div>

      <div class="controls">
        <button
          class="btn btn-primary"
          @click="clearDecorations"
          :aria-label="`Clear all decorations. Currently ${totalDecorations} decorations on cookie.`"
        >
          Clear Cookie
        </button>
        <button
          class="btn btn-secondary"
          @click="toggleRandomMode"
          :aria-pressed="randomMode"
        >
          {{ randomMode ? 'Random Mode: ON' : 'Random Mode: OFF' }}
        </button>
        <div class="decoration-counter" role="status" aria-live="polite">
          Decorations: <span class="count">{{ totalDecorations }}</span>
        </div>
      </div>

      <div class="decoration-info">
        <p>
          <strong>Decoration Types:</strong> Sprinkles, Swirls, and Dots
        </p>
        <p>
          <strong>Tip:</strong> Toggle Random Mode to let the cookie surprise you with
          colors and styles!
        </p>
      </div>
    </main>
  </div>
</template>

<script>
export default {
  name: 'SugarCookieDecorator',
  data() {
    return {
      sprinkles: [],
      swirls: [],
      dots: [],
      randomMode: false,
      showClickFeedback: false,
      clickFeedbackX: 0,
      clickFeedbackY: 0,
      decorationColors: [
        '#ff6b6b', // red
        '#4ecdc4', // teal
        '#ffe66d', // yellow
        '#95e1d3', // mint
        '#f38181', // pink
        '#aa96da', // purple
        '#fcbad3', // light pink
        '#a8d8ea', // light blue
      ],
      cookieRadius: 140,
      cookieCenterX: 200,
      cookieCenterY: 200,
    };
  },
  computed: {
    totalDecorations() {
      return this.sprinkles.length + this.swirls.length + this.dots.length;
    },
  },
  methods: {
    handleCookieClick(event) {
      const svg = this.$refs.cookieSvg;
      const rect = svg.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      // Convert to SVG coordinates
      const svgX = (x / rect.width) * 400;
      const svgY = (y / rect.height) * 400;

      // Check if click is within cookie bounds
      const distFromCenter = Math.sqrt(
        Math.pow(svgX - this.cookieCenterX, 2) +
          Math.pow(svgY - this.cookieCenterY, 2)
      );

      if (distFromCenter > this.cookieRadius) {
        return; // Click outside cookie
      }

      // Show click feedback
      this.showClickFeedback = true;
      this.clickFeedbackX = x - 15;
      this.clickFeedbackY = y - 15;
      setTimeout(() => {
        this.showClickFeedback = false;
      }, 600);

      // Add random decoration type
      const decorationType = Math.floor(Math.random() * 3);

      if (decorationType === 0) {
        this.addSprinkles(svgX, svgY);
      } else if (decorationType === 1) {
        this.addSwirl(svgX, svgY);
      } else {
        this.addDot(svgX, svgY);
      }
    },

    addSprinkles(x, y) {
      const sprinkleCount = this.randomMode ? Math.floor(Math.random() * 3) + 2 : 3;
      for (let i = 0; i < sprinkleCount; i++) {
        const angle = (Math.random() * Math.PI * 2);
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        const offsetX = (Math.random() - 0.5) * 20;
        const offsetY = (Math.random() - 0.5) * 20;

        this.sprinkles.push({
          x: x + offsetX,
          y: y + offsetY,
          dx,
          dy,
          color: this.getRandomColor(),
        });
      }
    },

    addSwirl(x, y) {
      const angle = Math.random() * Math.PI * 2;
      const radius = this.randomMode ? Math.random() * 20 + 10 : 15;

      this.swirls.push({
        x,
        y,
        angle,
        radius,
        color: this.getRandomColor(),
      });
    },

    addDot(x, y) {
      const size = this.randomMode ? Math.random() * 4 + 3 : 5;

      this.dots.push({
        x,
        y,
        size,
        color: this.getRandomColor(),
      });
    },

    generateSwirl(swirl) {
      const { x, y, angle, radius } = swirl;
      const x1 = x + Math.cos(angle) * radius;
      const y1 = y + Math.sin(angle) * radius;
      const x2 = x + Math.cos(angle + Math.PI / 3) * radius;
      const y2 = y + Math.sin(angle + Math.PI / 3) * radius;
      const x3 = x + Math.cos(angle + (Math.PI * 2) / 3) * radius;
      const y3 = y + Math.sin(angle + (Math.PI * 2) / 3) * radius;

      return `M ${x1} ${y1} Q ${x2} ${y2} ${x3} ${y3}`;
    },

    getRandomColor() {
      return this.decorationColors[
        Math.floor(Math.random() * this.decorationColors.length)
      ];
    },

    clearDecorations() {
      this.sprinkles = [];
      this.swirls = [];
      this.dots = [];
    },

    toggleRandomMode() {
      this.randomMode = !this.randomMode;
    },
  },
};
</script>

<style scoped>
.sugar-cookie-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%);
  padding: 2rem 1rem;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.cookie-container {
  max-width: 600px;
  margin: 0 auto;
}

.cookie-header {
  text-align: center;
  margin-bottom: 2rem;
  color: #333;
}

.cookie-header h1 {
  font-size: 2.5rem;
  margin: 0 0 0.5rem 0;
  color: #8b4513;
  font-weight: 700;
}

.subtitle {
  font-size: 1.1rem;
  color: #666;
  margin: 0;
}

.cookie-canvas-wrapper {
  position: relative;
  margin-bottom: 2rem;
  display: flex;
  justify-content: center;
}

.cookie-svg {
  width: 100%;
  max-width: 400px;
  height: auto;
  cursor: crosshair;
  filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.1));
  transition: filter 0.2s ease;
}

.cookie-svg:hover {
  filter: drop-shadow(0 12px 24px rgba(0, 0, 0, 0.15));
}

.cookie-svg:focus-visible {
  outline: 3px solid #ff6b6b;
  outline-offset: 4px;
  border-radius: 50%;
}

.cookie-base {
  transition: opacity 0.2s ease;
}

.icing-base {
  transition: opacity 0.2s ease;
}

.sprinkle {
  animation: sprinkleAppear 0.4s ease-out;
}

.swirl {
  animation: swirlAppear 0.5s ease-out;
}

.dot {
  animation: dotAppear 0.3s ease-out;
}

@keyframes sprinkleAppear {
  from {
    opacity: 0;
    stroke-width: 1;
  }
  to {
    opacity: 1;
    stroke-width: 3;
  }
}

@keyframes swirlAppear {
  from {
    opacity: 0;
    stroke-width: 1;
  }
  to {
    opacity: 1;
    stroke-width: 4;
  }
}

@keyframes dotAppear {
  from {
    opacity: 0;
    r: 0;
  }
  to {
    opacity: 1;
    r: 5;
  }
}

.click-feedback {
  position: absolute;
  font-size: 2rem;
  pointer-events: none;
  animation: feedbackFloat 0.6s ease-out forwards;
}

@keyframes feedbackFloat {
  0% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-30px) scale(0.8);
  }
}

.controls {
  display: flex;
  gap: 1rem;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  margin-bottom: 2rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s ease;
  min-height: 44px;
  min-width: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-primary {
  background-color: #ff6b6b;
  color: white;
}

.btn-primary:hover {
  background-color: #ff5252;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 107, 107, 0.3);
}

.btn-primary:focus-visible {
  outline: 3px solid #ff6b6b;
  outline-offset: 2px;
}

.btn-primary:active {
  transform: translateY(0);
}

.btn-secondary {
  background-color: #4ecdc4;
  color: white;
}

.btn-secondary:hover {
  background-color: #45b8b0;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(78, 205, 196, 0.3);
}

.btn-secondary:focus-visible {
  outline: 3px solid #4ecdc4;
  outline-offset: 2px;
}

.btn-secondary:active {
  transform: translateY(0);
}

.btn-secondary[aria-pressed='true'] {
  background-color: #2a9d8f;
}

.decoration-counter {
  background-color: rgba(255, 255, 255, 0.8);
  padding: 0.75rem 1.5rem;
  border-radius: 8px;
  font-weight: 600;
  color: #333;
  min-height: 44px;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.count {
  color: #ff6b6b;
  font-size: 1.2rem;
  font-weight: 700;
}

.decoration-info {
  background-color: rgba(255, 255, 255, 0.9);
  padding: 1.5rem;
  border-radius: 12px;
  text-align: center;
  color: #333;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.decoration-info p {
  margin: 0.5rem 0;
  font-size: 0.95rem;
}

.decoration-info strong {
  color: #8b4513;
}

/* Responsive design */
@media (max-width: 600px) {
  .sugar-cookie-page {
    padding: 1rem;
  }

  .cookie-header h1 {
    font-size: 2rem;
  }

  .subtitle {
    font-size: 1rem;
  }

  .controls {
    gap: 0.75rem;
  }

  .btn {
    padding: 0.6rem 1.2rem;
    font-size: 0.9rem;
  }

  .decoration-counter {
    padding: 0.6rem 1.2rem;
    font-size: 0.9rem;
  }
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
  .sprinkle,
  .swirl,
  .dot {
    animation: none;
  }

  .click-feedback {
    animation: none;
    opacity: 0;
  }

  .btn {
    transition: none;
  }

  .btn:hover {
    transform: none;
  }

  .cookie-svg:hover {
    filter: drop-shadow(0 8px 16px rgba(0, 0, 0, 0.1));
  }
}
</style>
