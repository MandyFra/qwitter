<template>
  <q-page class="cookie-clicker-page">
    <!-- Header -->
    <header class="cookie-header q-pa-lg">
      <h1 class="text-h4 text-center q-my-none">🍪 Cookie Clicker</h1>
      <p class="text-center text-grey-7 q-mt-md">Click cookies, earn points, unlock upgrades!</p>
    </header>

    <!-- Main Game Area -->
    <main class="cookie-main q-pa-lg">
      <div class="row items-center justify-center q-col-gutter-lg">
        <!-- Cookie Counter Section -->
        <div class="col-12 col-md-6 text-center">
          <div class="cookie-stats q-mb-lg">
            <div class="stat-box q-pa-md q-mb-md">
              <p class="text-grey-7 q-my-sm">Total Cookies</p>
              <p class="text-h3 text-primary q-my-sm" :aria-label="`Total cookies: ${formatNumber(totalCookies)}`">
                {{ formatNumber(totalCookies) }}
              </p>
            </div>
            <div class="stat-box q-pa-md">
              <p class="text-grey-7 q-my-sm">Earn Rate</p>
              <p class="text-h5 text-accent q-my-sm" :aria-label="`Earn rate: ${formatNumber(earnRate)} cookies per second`">
                {{ formatNumber(earnRate) }}/sec
              </p>
            </div>
          </div>
        </div>

        <!-- Big Cookie Button -->
        <div class="col-12 col-md-6 text-center">
          <button
            @click="clickCookie"
            @keydown.enter="clickCookie"
            @keydown.space.prevent="clickCookie"
            class="big-cookie-btn"
            :aria-label="`Click to earn ${cookieValue} cookies`"
            :aria-pressed="false"
          >
            <span class="cookie-emoji">🍪</span>
            <span class="sr-only">Click to earn cookies</span>
          </button>
          <p class="text-grey-7 q-mt-md">+{{ cookieValue }} per click</p>
          <transition-group
            name="float-up"
            tag="div"
            class="floating-numbers"
          >
            <div
              v-for="float in floatingNumbers"
              :key="float.id"
              class="float-number"
            >
              +{{ float.value }}
            </div>
          </transition-group>
        </div>
      </div>
    </main>

    <!-- Shop Section -->
    <section class="cookie-shop q-pa-lg">
      <h2 class="text-h5 q-mb-lg">🛍️ Upgrade Shop</h2>
      <div class="row q-col-gutter-md">
        <div
          v-for="upgrade in availableUpgrades"
          :key="upgrade.id"
          class="col-12 col-sm-6 col-md-4"
        >
          <div
            class="upgrade-card q-pa-md"
            :class="{ 'upgrade-disabled': totalCookies < upgrade.cost }"
          >
            <div class="upgrade-header q-mb-md">
              <span class="upgrade-emoji">{{ upgrade.emoji }}</span>
              <h3 class="text-h6 q-my-none">{{ upgrade.name }}</h3>
            </div>
            <p class="upgrade-description text-body2 text-grey-7 q-my-md">
              {{ upgrade.description }}
            </p>
            <div class="upgrade-stats q-mb-md">
              <p class="text-caption q-my-sm">
                <strong>Effect:</strong> {{ upgrade.effect }}
              </p>
              <p class="text-caption q-my-sm" v-if="upgrade.owned > 0">
                <strong>Owned:</strong> {{ upgrade.owned }}
              </p>
            </div>
            <button
              @click="buyUpgrade(upgrade)"
              @keydown.enter="buyUpgrade(upgrade)"
              @keydown.space.prevent="buyUpgrade(upgrade)"
              class="upgrade-btn"
              :disabled="totalCookies < upgrade.cost"
              :aria-label="`Buy ${upgrade.name} for ${formatNumber(upgrade.cost)} cookies. You have ${formatNumber(totalCookies)} cookies.`"
            >
              <span v-if="totalCookies >= upgrade.cost">
                Buy for {{ formatNumber(upgrade.cost) }}
              </span>
              <span v-else>
                Need {{ formatNumber(upgrade.cost - totalCookies) }} more
              </span>
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer Info -->
    <footer class="cookie-footer q-pa-lg text-center text-grey-7">
      <p class="q-my-sm">Keep clicking to earn more cookies and unlock all upgrades!</p>
      <p class="text-caption q-my-sm">Game saves automatically in your browser.</p>
    </footer>
  </q-page>
</template>

<script>
export default {
  name: 'PageCookieClicker',
  data() {
    return {
      totalCookies: 0,
      cookieValue: 1,
      earnRate: 0,
      floatingNumbers: [],
      floatingNumberId: 0,
      autoClickInterval: null,
      upgrades: [
        {
          id: 'auto-clicker',
          name: 'Auto Clicker',
          emoji: '🤖',
          description: 'Automatically clicks cookies for you',
          effect: '+1 cookie per second',
          cost: 10,
          owned: 0,
          effect_value: 1
        },
        {
          id: 'cookie-multiplier',
          name: 'Cookie Multiplier',
          emoji: '✨',
          description: 'Doubles your click value',
          effect: 'x2 cookies per click',
          cost: 50,
          owned: 0,
          effect_value: 2
        },
        {
          id: 'golden-cookie',
          name: 'Golden Cookie',
          emoji: '⭐',
          description: 'Unlock a special golden cookie',
          effect: '+5 cookies per click',
          cost: 100,
          owned: 0,
          effect_value: 5
        }
      ]
    }
  },
  computed: {
    availableUpgrades() {
      return this.upgrades
    }
  },
  methods: {
    clickCookie() {
      this.totalCookies += this.cookieValue
      this.createFloatingNumber(this.cookieValue)
      this.saveGame()
    },
    buyUpgrade(upgrade) {
      if (this.totalCookies >= upgrade.cost) {
        this.totalCookies -= upgrade.cost
        upgrade.owned += 1

        // Apply upgrade effects
        if (upgrade.id === 'auto-clicker') {
          this.earnRate += upgrade.effect_value
          this.startAutoClick()
        } else if (upgrade.id === 'cookie-multiplier') {
          this.cookieValue *= upgrade.effect_value
        } else if (upgrade.id === 'golden-cookie') {
          this.cookieValue += upgrade.effect_value
        }

        this.createFloatingNumber(`+${upgrade.name}!`, true)
        this.saveGame()
      }
    },
    createFloatingNumber(value, isUpgrade = false) {
      const id = this.floatingNumberId++
      const floatObj = {
        id,
        value: isUpgrade ? value : `+${value}`
      }
      this.floatingNumbers.push(floatObj)

      setTimeout(() => {
        this.floatingNumbers = this.floatingNumbers.filter(f => f.id !== id)
      }, 1500)
    },
    startAutoClick() {
      if (this.autoClickInterval) return

      this.autoClickInterval = setInterval(() => {
        this.totalCookies += this.earnRate
        this.saveGame()
      }, 1000)
    },
    formatNumber(num) {
      if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M'
      } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K'
      }
      return Math.floor(num).toString()
    },
    saveGame() {
      const gameState = {
        totalCookies: this.totalCookies,
        cookieValue: this.cookieValue,
        earnRate: this.earnRate,
        upgrades: this.upgrades
      }
      localStorage.setItem('cookieClickerGame', JSON.stringify(gameState))
    },
    loadGame() {
      const saved = localStorage.getItem('cookieClickerGame')
      if (saved) {
        const gameState = JSON.parse(saved)
        this.totalCookies = gameState.totalCookies || 0
        this.cookieValue = gameState.cookieValue || 1
        this.earnRate = gameState.earnRate || 0
        this.upgrades = gameState.upgrades || this.upgrades

        // Restart auto-click if needed
        if (this.earnRate > 0) {
          this.startAutoClick()
        }
      }
    }
  },
  mounted() {
    this.loadGame()
  },
  beforeDestroy() {
    if (this.autoClickInterval) {
      clearInterval(this.autoClickInterval)
    }
  }
}
</script>

<style lang="sass" scoped>
.cookie-clicker-page
  background: linear-gradient(135deg, #fff9e6 0%, #ffe6cc 100%)
  min-height: 100vh
  display: flex
  flex-direction: column

.cookie-header
  background: rgba(255, 255, 255, 0.8)
  border-bottom: 3px solid #ff9800
  text-align: center

  h1
    color: #ff6f00
    font-weight: bold

.cookie-main
  flex: 1
  display: flex
  align-items: center
  justify-content: center

.cookie-stats
  display: flex
  flex-direction: column
  gap: 1rem

.stat-box
  background: white
  border-radius: 12px
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1)
  border-left: 4px solid #ff9800

  p
    margin: 0

.big-cookie-btn
  width: 200px
  height: 200px
  border-radius: 50%
  border: 4px solid #ff6f00
  background: linear-gradient(135deg, #ffb74d 0%, #ff9800 100%)
  cursor: pointer
  font-size: 80px
  display: flex
  align-items: center
  justify-content: center
  transition: all 0.1s ease
  box-shadow: 0 8px 16px rgba(255, 107, 0, 0.3)
  position: relative
  overflow: hidden

  &:hover
    transform: scale(1.05)
    box-shadow: 0 12px 24px rgba(255, 107, 0, 0.4)

  &:active
    transform: scale(0.95)

  &:focus-visible
    outline: 3px solid #ff6f00
    outline-offset: 4px

  .cookie-emoji
    display: block
    line-height: 1

.sr-only
  position: absolute
  width: 1px
  height: 1px
  padding: 0
  margin: -1px
  overflow: hidden
  clip: rect(0, 0, 0, 0)
  white-space: nowrap
  border-width: 0

.floating-numbers
  position: absolute
  top: 50%
  left: 50%
  transform: translate(-50%, -50%)
  pointer-events: none

.float-number
  position: absolute
  font-weight: bold
  color: #ff6f00
  font-size: 24px
  animation: floatUp 1.5s ease-out forwards
  left: 0
  top: 0

@keyframes floatUp
  0%
    opacity: 1
    transform: translateY(0)
  100%
    opacity: 0
    transform: translateY(-60px)

.cookie-shop
  background: rgba(255, 255, 255, 0.9)
  border-top: 3px solid #ff9800

  h2
    color: #ff6f00
    font-weight: bold

.upgrade-card
  background: white
  border-radius: 12px
  border: 2px solid #ffe0b2
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08)
  transition: all 0.3s ease
  display: flex
  flex-direction: column

  &:hover:not(.upgrade-disabled)
    border-color: #ff9800
    box-shadow: 0 6px 16px rgba(255, 107, 0, 0.2)
    transform: translateY(-2px)

  &.upgrade-disabled
    opacity: 0.6
    background: #f5f5f5

.upgrade-header
  display: flex
  align-items: center
  gap: 0.5rem

  .upgrade-emoji
    font-size: 32px

  h3
    color: #ff6f00
    margin: 0

.upgrade-description
  line-height: 1.5

.upgrade-stats
  flex: 1

.upgrade-btn
  padding: 12px 16px
  border: none
  border-radius: 8px
  background: linear-gradient(135deg, #ffb74d 0%, #ff9800 100%)
  color: white
  font-weight: bold
  font-size: 14px
  cursor: pointer
  transition: all 0.3s ease
  box-shadow: 0 4px 8px rgba(255, 107, 0, 0.2)

  &:hover:not(:disabled)
    transform: translateY(-2px)
    box-shadow: 0 6px 12px rgba(255, 107, 0, 0.3)

  &:active:not(:disabled)
    transform: translateY(0)

  &:focus-visible
    outline: 3px solid #ff6f00
    outline-offset: 2px

  &:disabled
    opacity: 0.5
    cursor: not-allowed

.cookie-footer
  background: rgba(255, 255, 255, 0.8)
  border-top: 1px solid #ffe0b2

  p
    margin: 0

@media (max-width: 768px)
  .big-cookie-btn
    width: 160px
    height: 160px
    font-size: 60px

  .cookie-header
    padding: 1rem !important

  .cookie-main
    padding: 1rem !important
</style>
