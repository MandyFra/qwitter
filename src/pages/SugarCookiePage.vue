<template>
  <q-page class="sugar-cookie-page">
    <div class="cookie-container">
      <div class="cookie-wrapper">
        <svg
          viewBox="0 0 400 400"
          class="cookie-svg"
          role="img"
          aria-label="Interactive sugar cookie with white icing and colorful sprinkles"
          @click="handleCookieClick"
          @keydown.enter="handleCookieClick"
          @keydown.space="handleCookieClick"
          tabindex="0"
        >
          <!-- Cookie base (tan/golden) -->
          <defs>
            <radialGradient id="cookieGradient" cx="40%" cy="40%">
              <stop offset="0%" style="stop-color:#f4d4a8;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#d4a574;stop-opacity:1" />
            </radialGradient>
            <radialGradient id="icingGradient" cx="35%" cy="35%">
              <stop offset="0%" style="stop-color:#ffffff;stop-opacity:1" />
              <stop offset="100%" style="stop-color:#f0f0f0;stop-opacity:1" />
            </radialGradient>
            <filter id="shadow">
              <feDropShadow dx="0" dy="4" stdDeviation="3" flood-opacity="0.3" />
            </filter>
            <filter id="shine">
              <feGaussianBlur in="SourceGraphic" stdDeviation="2" />
            </filter>
          </defs>

          <!-- Shadow under cookie -->
          <ellipse cx="200" cy="360" rx="120" ry="25" fill="rgba(0,0,0,0.15)" />

          <!-- Cookie base circle -->
          <circle cx="200" cy="200" r="140" fill="url(#cookieGradient)" filter="url(#shadow)" />

          <!-- Cookie texture (subtle spots) -->
          <circle cx="150" cy="150" r="8" fill="rgba(139,90,43,0.1)" />
          <circle cx="250" cy="160" r="6" fill="rgba(139,90,43,0.08)" />
          <circle cx="180" cy="260" r="7" fill="rgba(139,90,43,0.12)" />
          <circle cx="280" cy="240" r="5" fill="rgba(139,90,43,0.09)" />
          <circle cx="120" cy="200" r="6" fill="rgba(139,90,43,0.1)" />

          <!-- White icing layer -->
          <circle cx="200" cy="200" r="125" fill="url(#icingGradient)" opacity="0.95" />

          <!-- Icing shine/highlight -->
          <ellipse cx="160" cy="140" rx="50" ry="40" fill="white" opacity="0.3" filter="url(#shine)" />

          <!-- Sprinkles container group -->
          <g class="sprinkles-group">
            <!-- Red sprinkles -->
            <line
              v-for="(sprinkle, idx) in sprinkles.red"
              :key="`red-${idx}`"
              :x1="sprinkle.x1"
              :y1="sprinkle.y1"
              :x2="sprinkle.x2"
              :y2="sprinkle.y2"
              stroke="#ff4757"
              stroke-width="4"
              stroke-linecap="round"
              :style="{ animation: `sprinkleWiggle ${2 + idx * 0.1}s ease-in-out infinite` }"
            />
            <!-- Yellow sprinkles -->
            <line
              v-for="(sprinkle, idx) in sprinkles.yellow"
              :key="`yellow-${idx}`"
              :x1="sprinkle.x1"
              :y1="sprinkle.y1"
              :x2="sprinkle.x2"
              :y2="sprinkle.y2"
              stroke="#ffd93d"
              stroke-width="4"
              stroke-linecap="round"
              :style="{ animation: `sprinkleWiggle ${2.2 + idx * 0.1}s ease-in-out infinite` }"
            />
            <!-- Blue sprinkles -->
            <line
              v-for="(sprinkle, idx) in sprinkles.blue"
              :key="`blue-${idx}`"
              :x1="sprinkle.x1"
              :y1="sprinkle.y1"
              :x2="sprinkle.x2"
              :y2="sprinkle.y2"
              stroke="#6bceff"
              stroke-width="4"
              stroke-linecap="round"
              :style="{ animation: `sprinkleWiggle ${2.4 + idx * 0.1}s ease-in-out infinite` }"
            />
            <!-- Pink sprinkles -->
            <line
              v-for="(sprinkle, idx) in sprinkles.pink"
              :key="`pink-${idx}`"
              :x1="sprinkle.x1"
              :y1="sprinkle.y1"
              :x2="sprinkle.x2"
              :y2="sprinkle.y2"
              stroke="#ff6b9d"
              stroke-width="4"
              stroke-linecap="round"
              :style="{ animation: `sprinkleWiggle ${2.6 + idx * 0.1}s ease-in-out infinite` }"
            />
            <!-- Green sprinkles -->
            <line
              v-for="(sprinkle, idx) in sprinkles.green"
              :key="`green-${idx}`"
              :x1="sprinkle.x1"
              :y1="sprinkle.y1"
              :x2="sprinkle.x2"
              :y2="sprinkle.y2"
              stroke="#26de81"
              stroke-width="4"
              stroke-linecap="round"
              :style="{ animation: `sprinkleWiggle ${2.8 + idx * 0.1}s ease-in-out infinite` }"
            />
            <!-- Purple sprinkles -->
            <line
              v-for="(sprinkle, idx) in sprinkles.purple"
              :key="`purple-${idx}`"
              :x1="sprinkle.x1"
              :y1="sprinkle.y1"
              :x2="sprinkle.x2"
              :y2="sprinkle.y2"
              stroke="#a55eea"
              stroke-width="4"
              stroke-linecap="round"
              :style="{ animation: `sprinkleWiggle ${3 + idx * 0.1}s ease-in-out infinite` }"
            />
          </g>

          <!-- Decorative bite mark (optional playful detail) -->
          <path
            d="M 310 120 Q 330 110 340 130 Q 335 145 315 140 Z"
            fill="url(#cookieGradient)"
            opacity="0.8"
          />

          <!-- Cookie edge highlight -->
          <circle
            cx="200"
            cy="200"
            r="125"
            fill="none"
            stroke="rgba(255,255,255,0.4)"
            stroke-width="2"
          />
        </svg>
      </div>

      <!-- Interactive controls -->
      <div class="controls">
        <button
          @click="resetSprinkles"
          class="control-btn"
          aria-label="Reset sprinkles animation"
        >
          ✨ Shake It!
        </button>
        <button
          @click="toggleAnimation"
          class="control-btn"
          :aria-label="isAnimating ? 'Pause sprinkles' : 'Play sprinkles animation'"
        >
          {{ isAnimating ? '⏸ Pause' : '▶ Play' }}
        </button>
      </div>

      <!-- Accessibility info -->
      <div class="info-text">
        <p>Click the cookie or press Enter/Space to shake the sprinkles!</p>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'SugarCookiePage',
  data() {
    return {
      isAnimating: true,
      sprinkles: {
        red: [],
        yellow: [],
        blue: [],
        pink: [],
        green: [],
        purple: []
      }
    }
  },
  methods: {
    generateSprinkles() {
      const colors = ['red', 'yellow', 'blue', 'pink', 'green', 'purple']
      const cookieRadius = 125
      const centerX = 200
      const centerY = 200

      colors.forEach(color => {
        this.sprinkles[color] = []
        const sprinkleCount = 8

        for (let i = 0; i < sprinkleCount; i++) {
          // Random angle around the cookie
          const angle = (Math.random() * Math.PI * 2)
          // Random distance from center (within icing area)
          const distance = 60 + Math.random() * 50

          const startX = centerX + Math.cos(angle) * distance
          const startY = centerY + Math.sin(angle) * distance

          // Sprinkle length and direction
          const sprinkleLength = 20 + Math.random() * 15
          const sprinkleAngle = angle + (Math.random() - 0.5) * Math.PI / 3

          const endX = startX + Math.cos(sprinkleAngle) * sprinkleLength
          const endY = startY + Math.sin(sprinkleAngle) * sprinkleLength

          this.sprinkles[color].push({
            x1: startX,
            y1: startY,
            x2: endX,
            y2: endY
          })
        }
      })
    },
    handleCookieClick() {
      this.resetSprinkles()
    },
    resetSprinkles() {
      // Trigger animation by regenerating sprinkles
      this.generateSprinkles()
    },
    toggleAnimation() {
      this.isAnimating = !this.isAnimating
      const style = document.querySelector('style[data-sprinkle-animation]')
      if (style) {
        style.textContent = this.isAnimating
          ? this.getAnimationStyles()
          : this.getPausedAnimationStyles()
      }
    }
  },
  computed: {
    getAnimationStyles() {
      return `
        @keyframes sprinkleWiggle {
          0%, 100% { transform: translateX(0) translateY(0) rotate(0deg); }
          25% { transform: translateX(2px) translateY(-2px) rotate(2deg); }
          50% { transform: translateX(-2px) translateY(2px) rotate(-2deg); }
          75% { transform: translateX(1px) translateY(-1px) rotate(1deg); }
        }
        .sprinkles-group {
          transform-origin: 200px 200px;
        }
      `
    },
    getPausedAnimationStyles() {
      return `
        @keyframes sprinkleWiggle {
          0%, 100% { transform: translateX(0) translateY(0) rotate(0deg); }
        }
        .sprinkles-group {
          animation-play-state: paused !important;
        }
      `
    }
  },
  mounted() {
    this.generateSprinkles()

    // Add animation styles
    const style = document.createElement('style')
    style.setAttribute('data-sprinkle-animation', 'true')
    style.textContent = this.getAnimationStyles()
    document.head.appendChild(style)
  }
}
</script>

<style lang="sass" scoped>
.sugar-cookie-page
  display: flex
  align-items: center
  justify-content: center
  min-height: 100vh
  background: linear-gradient(135deg, #ffeaa7 0%, #fab1a0 100%)
  padding: 20px

.cookie-container
  display: flex
  flex-direction: column
  align-items: center
  gap: 30px

.cookie-wrapper
  width: 100%
  max-width: 500px
  aspect-ratio: 1 / 1
  display: flex
  align-items: center
  justify-content: center

.cookie-svg
  width: 100%
  height: 100%
  max-width: 500px
  max-height: 500px
  cursor: pointer
  transition: transform 0.2s ease
  border-radius: 50%
  outline: none

  &:hover
    transform: scale(1.05)

  &:focus-visible
    outline: 3px solid #ff6b9d
    outline-offset: 8px

  &:active
    transform: scale(0.98)

.controls
  display: flex
  gap: 15px
  flex-wrap: wrap
  justify-content: center

.control-btn
  padding: 12px 24px
  font-size: 16px
  font-weight: 600
  border: none
  border-radius: 25px
  background: white
  color: #ff6b9d
  cursor: pointer
  transition: all 0.3s ease
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15)
  outline: none

  &:hover
    transform: translateY(-2px)
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2)
    background: #fff5f7

  &:focus-visible
    outline: 3px solid #ff6b9d
    outline-offset: 2px

  &:active
    transform: translateY(0)
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1)

.info-text
  text-align: center
  color: white
  font-size: 16px
  font-weight: 500
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2)
  max-width: 400px

  p
    margin: 0

@media (max-width: 600px)
  .cookie-wrapper
    max-width: 350px

  .control-btn
    padding: 10px 20px
    font-size: 14px

  .info-text
    font-size: 14px
</style>
