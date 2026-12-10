<template>
  <q-page class="cookie-clicker-page">
    <!-- Header -->
    <header class="cookie-header q-pa-lg">
      <div class="row items-center justify-between">
        <div>
          <h1 class="text-h4 q-ma-none">🎄 North Pole Cookie Clicker 🎄</h1>
          <p class="text-subtitle2 q-mt-sm q-mb-none">Help Santa's elves bake cookies for Christmas!</p>
        </div>
        <q-btn
          @click="resetGame"
          color="negative"
          label="New Game"
          icon="refresh"
          flat
          rounded
          aria-label="Start a new game and reset all progress"
        />
      </div>
    </header>

    <q-separator />

    <!-- Main Game Area -->
    <div class="row q-pa-lg q-col-gutter-lg">
      <!-- Left: Cookie Clicker Section -->
      <div class="col-12 col-md-6">
        <div class="cookie-section">
          <!-- Cookie Counter -->
          <div class="cookie-stats q-mb-lg">
            <div class="stat-box">
              <div class="stat-label">Total Cookies</div>
              <div class="stat-value">{{ formatNumber(cookies) }}</div>
            </div>
            <div class="stat-box">
              <div class="stat-label">Cookies Per Second</div>
              <div class="stat-value">{{ formatNumber(cookiesPerSecond) }}</div>
            </div>
          </div>

          <!-- Large Cookie Button -->
          <div class="cookie-button-container">
            <button
              @click="clickCookie"
              @keydown.space.prevent="clickCookie"
              class="cookie-button"
              :aria-label="`Click the cookie to earn cookies. Current total: ${formatNumber(cookies)} cookies`"
              :title="`Click to earn ${formatNumber(cookieValue)} cookies`"
            >
              <span class="cookie-emoji">🍪</span>
            </button>
            <div class="click-feedback" v-if="showClickFeedback">
              <span class="feedback-text">+{{ formatNumber(cookieValue) }}</span>
            </div>
          </div>

          <!-- Click Info -->
          <p class="text-center text-caption q-mt-md text-grey-7">
            Each click earns {{ formatNumber(cookieValue) }} cookies
          </p>
        </div>
      </div>

      <!-- Right: Shop Section -->
      <div class="col-12 col-md-6">
        <div class="shop-section">
          <h2 class="text-h6 q-ma-none q-mb-md">🎁 Santa's Shop</h2>
          <p class="text-caption text-grey-7 q-mb-md">Purchase upgrades and buildings to earn cookies faster!</p>

          <!-- Shop Items -->
          <div class="shop-items">
            <div
              v-for="item in shopItems"
              :key="item.id"
              class="shop-item"
              :class="{ 'shop-item-disabled': cookies < item.cost }"
            >
              <div class="shop-item-header">
                <span class="shop-item-emoji">{{ item.emoji }}</span>
                <div class="shop-item-info">
                  <div class="shop-item-name">{{ item.name }}</div>
                  <div class="shop-item-description">{{ item.description }}</div>
                </div>
                <div class="shop-item-owned" v-if="item.owned > 0">
                  <span class="owned-badge">{{ item.owned }}</span>
                </div>
              </div>
              <div class="shop-item-footer">
                <div class="shop-item-cost">
                  <span class="cost-label">Cost:</span>
                  <span class="cost-value">{{ formatNumber(item.cost) }}</span>
                </div>
                <button
                  @click="buyItem(item)"
                  :disabled="cookies < item.cost"
                  class="buy-button"
                  :aria-label="`Buy ${item.name} for ${formatNumber(item.cost)} cookies. You own ${item.owned}.`"
                >
                  Buy
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageCookieClicker',
  data() {
    return {
      cookies: 0,
      cookieValue: 1,
      cookiesPerSecond: 0,
      showClickFeedback: false,
      gameLoopInterval: null,
      shopItems: [
        {
          id: 'elf',
          name: 'Elf Helper',
          emoji: '🧝',
          description: 'An elf that bakes cookies',
          cost: 10,
          owned: 0,
          cookiesPerSecond: 0.1
        },
        {
          id: 'reindeer',
          name: 'Reindeer',
          emoji: '🦌',
          description: 'Delivers cookies faster',
          cost: 100,
          owned: 0,
          cookiesPerSecond: 1
        },
        {
          id: 'snowman',
          name: 'Snowman',
          emoji: '⛄',
          description: 'Spreads holiday cheer and cookies',
          cost: 500,
          owned: 0,
          cookiesPerSecond: 5
        },
        {
          id: 'sleigh',
          name: 'Magic Sleigh',
          emoji: '🛷',
          description: 'Magical cookie production',
          cost: 2000,
          owned: 0,
          cookiesPerSecond: 20
        },
        {
          id: 'northpole',
          name: 'North Pole Factory',
          emoji: '🏭',
          description: 'Industrial-scale cookie production',
          cost: 10000,
          owned: 0,
          cookiesPerSecond: 100
        },
        {
          id: 'santa',
          name: 'Santa Himself',
          emoji: '🎅',
          description: 'The big guy bakes cookies personally',
          cost: 50000,
          owned: 0,
          cookiesPerSecond: 500
        }
      ]
    }
  },
  computed: {
    totalCookiesPerSecond() {
      return this.shopItems.reduce((total, item) => {
        return total + (item.owned * item.cookiesPerSecond)
      }, 0)
    }
  },
  methods: {
    clickCookie() {
      this.cookies += this.cookieValue
      this.showClickFeedback = true
      setTimeout(() => {
        this.showClickFeedback = false
      }, 600)
      this.saveGame()
    },
    buyItem(item) {
      if (this.cookies >= item.cost) {
        this.cookies -= item.cost
        item.owned += 1
        this.cookiesPerSecond = this.totalCookiesPerSecond
        this.saveGame()
      }
    },
    gameLoop() {
      const deltaTime = 0.1 // 100ms intervals
      const cookiesEarned = this.totalCookiesPerSecond * deltaTime
      this.cookies += cookiesEarned
      this.cookiesPerSecond = this.totalCookiesPerSecond
    },
    formatNumber(num) {
      if (num >= 1e9) {
        return (num / 1e9).toFixed(2) + 'B'
      } else if (num >= 1e6) {
        return (num / 1e6).toFixed(2) + 'M'
      } else if (num >= 1e3) {
        return (num / 1e3).toFixed(2) + 'K'
      }
      return Math.floor(num).toString()
    },
    saveGame() {
      const gameState = {
        cookies: this.cookies,
        shopItems: this.shopItems.map(item => ({
          id: item.id,
          owned: item.owned
        }))
      }
      localStorage.setItem('cookieClickerGame', JSON.stringify(gameState))
    },
    loadGame() {
      const saved = localStorage.getItem('cookieClickerGame')
      if (saved) {
        try {
          const gameState = JSON.parse(saved)
          this.cookies = gameState.cookies || 0
          if (gameState.shopItems) {
            gameState.shopItems.forEach(savedItem => {
              const item = this.shopItems.find(i => i.id === savedItem.id)
              if (item) {
                item.owned = savedItem.owned
              }
            })
          }
          this.cookiesPerSecond = this.totalCookiesPerSecond
        } catch (e) {
          console.error('Error loading game state:', e)
        }
      }
    },
    resetGame() {
      if (confirm('Are you sure you want to start a new game? All progress will be lost.')) {
        this.cookies = 0
        this.cookieValue = 1
        this.cookiesPerSecond = 0
        this.shopItems.forEach(item => {
          item.owned = 0
        })
        localStorage.removeItem('cookieClickerGame')
      }
    }
  },
  mounted() {
    this.loadGame()
    this.gameLoopInterval = setInterval(() => {
      this.gameLoop()
    }, 100)
  },
  beforeDestroy() {
    if (this.gameLoopInterval) {
      clearInterval(this.gameLoopInterval)
    }
  }
}
</script>

<style lang="sass" scoped>
.cookie-clicker-page
  background: linear-gradient(135deg, #e8f4f8 0%, #f0e8f8 100%)
  min-height: 100vh

.cookie-header
  background: linear-gradient(135deg, #2c5282 0%, #1a365d 100%)
  color: white
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1)

  h1
    font-weight: 700
    letter-spacing: 0.5px

  p
    opacity: 0.9

.cookie-section
  background: white
  border-radius: 12px
  padding: 2rem
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08)
  display: flex
  flex-direction: column
  align-items: center

.cookie-stats
  display: grid
  grid-template-columns: 1fr 1fr
  gap: 1rem
  width: 100%

.stat-box
  background: linear-gradient(135deg, #f0f4f8 0%, #e8f0f8 100%)
  border-radius: 8px
  padding: 1rem
  text-align: center
  border: 2px solid #e0e8f0

.stat-label
  font-size: 0.875rem
  color: #666
  font-weight: 500
  margin-bottom: 0.5rem

.stat-value
  font-size: 1.5rem
  font-weight: 700
  color: #2c5282

.cookie-button-container
  position: relative
  margin: 2rem 0

.cookie-button
  width: 200px
  height: 200px
  border-radius: 50%
  border: 4px solid #d4a574
  background: linear-gradient(135deg, #f4d03f 0%, #f9e79f 100%)
  font-size: 100px
  cursor: pointer
  transition: all 0.1s ease
  box-shadow: 0 8px 24px rgba(212, 165, 116, 0.3), inset 0 2px 4px rgba(255, 255, 255, 0.5)
  display: flex
  align-items: center
  justify-content: center
  padding: 0

  &:hover
    transform: scale(1.05)
    box-shadow: 0 12px 32px rgba(212, 165, 116, 0.4), inset 0 2px 4px rgba(255, 255, 255, 0.5)

  &:active
    transform: scale(0.98)
    box-shadow: 0 4px 12px rgba(212, 165, 116, 0.3), inset 0 4px 8px rgba(0, 0, 0, 0.1)

  &:focus
    outline: 3px solid #2c5282
    outline-offset: 4px

  .cookie-emoji
    display: block
    line-height: 1

.click-feedback
  position: absolute
  top: 50%
  left: 50%
  transform: translate(-50%, -50%)
  pointer-events: none

.feedback-text
  display: block
  font-size: 1.5rem
  font-weight: 700
  color: #2c5282
  animation: floatUp 0.6s ease-out forwards

@keyframes floatUp
  0%
    opacity: 1
    transform: translateY(0)
  100%
    opacity: 0
    transform: translateY(-60px)

.shop-section
  background: white
  border-radius: 12px
  padding: 2rem
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08)

.shop-items
  display: flex
  flex-direction: column
  gap: 1rem
  max-height: 600px
  overflow-y: auto

.shop-item
  background: linear-gradient(135deg, #f8f9fa 0%, #f0f4f8 100%)
  border: 2px solid #e0e8f0
  border-radius: 8px
  padding: 1rem
  transition: all 0.2s ease
  display: flex
  flex-direction: column
  gap: 0.75rem

  &:hover:not(.shop-item-disabled)
    border-color: #2c5282
    box-shadow: 0 4px 12px rgba(44, 82, 130, 0.15)
    transform: translateY(-2px)

  &.shop-item-disabled
    opacity: 0.6
    cursor: not-allowed

.shop-item-header
  display: flex
  align-items: flex-start
  gap: 1rem

.shop-item-emoji
  font-size: 2rem
  flex-shrink: 0

.shop-item-info
  flex: 1
  min-width: 0

.shop-item-name
  font-weight: 600
  color: #1a365d
  font-size: 0.95rem

.shop-item-description
  font-size: 0.8rem
  color: #666
  margin-top: 0.25rem

.shop-item-owned
  flex-shrink: 0

.owned-badge
  display: inline-block
  background: #2c5282
  color: white
  border-radius: 50%
  width: 28px
  height: 28px
  display: flex
  align-items: center
  justify-content: center
  font-size: 0.75rem
  font-weight: 700

.shop-item-footer
  display: flex
  align-items: center
  justify-content: space-between
  gap: 1rem

.shop-item-cost
  display: flex
  align-items: center
  gap: 0.5rem
  font-size: 0.9rem

.cost-label
  color: #666
  font-weight: 500

.cost-value
  font-weight: 700
  color: #2c5282

.buy-button
  background: linear-gradient(135deg, #2c5282 0%, #1a365d 100%)
  color: white
  border: none
  border-radius: 6px
  padding: 0.5rem 1.25rem
  font-weight: 600
  cursor: pointer
  transition: all 0.2s ease
  font-size: 0.9rem

  &:hover:not(:disabled)
    transform: scale(1.05)
    box-shadow: 0 4px 12px rgba(44, 82, 130, 0.3)

  &:active:not(:disabled)
    transform: scale(0.98)

  &:focus
    outline: 2px solid #2c5282
    outline-offset: 2px

  &:disabled
    opacity: 0.5
    cursor: not-allowed

// Responsive adjustments
@media (max-width: 768px)
  .cookie-button
    width: 150px
    height: 150px
    font-size: 75px

  .shop-items
    max-height: none

  .cookie-stats
    grid-template-columns: 1fr

  .shop-item-header
    flex-wrap: wrap

// Accessibility: Reduced motion
@media (prefers-reduced-motion: reduce)
  .cookie-button
    &:hover
      transform: none

    &:active
      transform: none

  .buy-button
    &:hover:not(:disabled)
      transform: none

    &:active:not(:disabled)
      transform: none

  .feedback-text
    animation: none
    opacity: 0
</style>
