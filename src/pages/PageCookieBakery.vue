<template>
  <q-page class="cookie-bakery-page">
    <q-scroll-area class="full-height">
      <!-- Header -->
      <div class="bakery-header q-pa-lg">
        <h1 class="text-h3 q-ma-none bakery-title">🍪 Cookie Bakery Tycoon</h1>
        <p class="text-subtitle1 q-mt-sm q-mb-none">Build your cozy cookie empire!</p>
      </div>

      <!-- Stats Bar -->
      <div class="stats-bar q-pa-md row q-col-gutter-md">
        <div class="stat-card col-12 col-sm-6 col-md-3">
          <div class="stat-label">Cookies</div>
          <div class="stat-value">{{ Math.floor(cookies) }}</div>
        </div>
        <div class="stat-card col-12 col-sm-6 col-md-3">
          <div class="stat-label">Gold</div>
          <div class="stat-value">{{ Math.floor(currency) }}</div>
        </div>
        <div class="stat-card col-12 col-sm-6 col-md-3">
          <div class="stat-label">Baking Rate</div>
          <div class="stat-value">{{ bakingRate.toFixed(1) }}/s</div>
        </div>
        <div class="stat-card col-12 col-sm-6 col-md-3">
          <div class="stat-label">Level</div>
          <div class="stat-value">{{ level }}</div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="q-pa-md row q-col-gutter-lg">
        <!-- Left Column: Bakery & Baking -->
        <div class="col-12 col-lg-8">
          <!-- Bakery Display -->
          <div class="bakery-section card-section q-pa-lg">
            <h2 class="text-h5 q-mt-none q-mb-md">Your Bakery</h2>
            <div class="bakery-display">
              <div class="oven-display">
                <div class="oven" :class="{ 'oven-active': isBaking }">
                  <div class="oven-window">
                    <div v-if="isBaking" class="cookies-baking">
                      <span v-for="i in 3" :key="i" class="baking-cookie">🍪</span>
                    </div>
                    <div v-else class="oven-empty">Ready to bake!</div>
                  </div>
                </div>
              </div>
              <div class="bakery-info q-mt-lg">
                <p v-if="isBaking" class="text-center">
                  Baking: {{ selectedRecipe.name }} ({{ bakingProgress.toFixed(0) }}%)
                </p>
                <p v-else class="text-center text-grey-7">Select a recipe to start baking</p>
              </div>
            </div>
          </div>

          <!-- Recipe Selection -->
          <div class="recipes-section card-section q-pa-lg q-mt-lg">
            <h2 class="text-h5 q-mt-none q-mb-md">Recipes</h2>
            <div class="recipes-grid">
              <div
                v-for="recipe in unlockedRecipes"
                :key="recipe.id"
                class="recipe-card"
                :class="{ 'recipe-selected': selectedRecipe.id === recipe.id }"
                @click="selectRecipe(recipe)"
                role="button"
                :aria-pressed="selectedRecipe.id === recipe.id"
                tabindex="0"
                @keydown.enter="selectRecipe(recipe)"
                @keydown.space.prevent="selectRecipe(recipe)"
              >
                <div class="recipe-emoji">{{ recipe.emoji }}</div>
                <div class="recipe-name">{{ recipe.name }}</div>
                <div class="recipe-time">{{ recipe.bakeTime }}s</div>
                <div class="recipe-yield">+{{ recipe.yield }} cookies</div>
              </div>
            </div>
            <q-btn
              @click="bake"
              :disable="isBaking || !selectedRecipe"
              class="q-mt-md full-width"
              color="primary"
              label="Bake!"
              size="lg"
              rounded
              unelevated
            />
          </div>

          <!-- Helpers Section -->
          <div class="helpers-section card-section q-pa-lg q-mt-lg">
            <h2 class="text-h5 q-mt-none q-mb-md">Helpers</h2>
            <p class="text-caption q-mb-md">Hire helpers to boost your production!</p>
            <div class="helpers-grid">
              <div
                v-for="helper in helpers"
                :key="helper.id"
                class="helper-card"
              >
                <div class="helper-emoji">{{ helper.emoji }}</div>
                <div class="helper-name">{{ helper.name }}</div>
                <div class="helper-count">Owned: {{ helper.owned }}</div>
                <div class="helper-cost">{{ helper.cost }} gold</div>
                <q-btn
                  @click="hireHelper(helper)"
                  :disable="currency < helper.cost"
                  size="sm"
                  color="primary"
                  label="Hire"
                  rounded
                  unelevated
                  class="q-mt-sm full-width"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Right Column: Shop & Upgrades -->
        <div class="col-12 col-lg-4">
          <!-- Shop Section -->
          <div class="shop-section card-section q-pa-lg">
            <h2 class="text-h5 q-mt-none q-mb-md">Shop</h2>
            <p class="text-caption q-mb-md">Sell cookies to earn gold!</p>
            <div class="shop-items">
              <div
                v-for="item in shopItems"
                :key="item.id"
                class="shop-item"
              >
                <div class="shop-item-header">
                  <span class="shop-item-name">{{ item.name }}</span>
                  <span class="shop-item-price">{{ item.price }} gold</span>
                </div>
                <div class="shop-item-description">{{ item.description }}</div>
                <q-btn
                  @click="sellCookies(item)"
                  :disable="cookies < item.quantity"
                  size="sm"
                  color="positive"
                  label="Sell"
                  rounded
                  unelevated
                  class="q-mt-sm full-width"
                />
              </div>
            </div>
          </div>

          <!-- Upgrades Section -->
          <div class="upgrades-section card-section q-pa-lg q-mt-lg">
            <h2 class="text-h5 q-mt-none q-mb-md">Upgrades</h2>
            <div class="upgrades-list">
              <div
                v-for="upgrade in availableUpgrades"
                :key="upgrade.id"
                class="upgrade-item"
                :class="{ 'upgrade-purchased': upgrade.purchased }"
              >
                <div class="upgrade-header">
                  <span class="upgrade-name">{{ upgrade.name }}</span>
                  <span v-if="!upgrade.purchased" class="upgrade-cost">{{ upgrade.cost }} gold</span>
                  <span v-else class="upgrade-status">✓ Owned</span>
                </div>
                <div class="upgrade-description">{{ upgrade.description }}</div>
                <q-btn
                  v-if="!upgrade.purchased"
                  @click="purchaseUpgrade(upgrade)"
                  :disable="currency < upgrade.cost"
                  size="sm"
                  color="primary"
                  label="Buy"
                  rounded
                  unelevated
                  class="q-mt-sm full-width"
                />
              </div>
            </div>
          </div>

          <!-- Recipe Book -->
          <div class="recipe-book-section card-section q-pa-lg q-mt-lg">
            <h2 class="text-h5 q-mt-none q-mb-md">Recipe Book</h2>
            <p class="text-caption q-mb-md">Unlock new recipes as you progress!</p>
            <div class="recipe-list">
              <div
                v-for="recipe in allRecipes"
                :key="recipe.id"
                class="recipe-item"
                :class="{ 'recipe-unlocked': recipe.unlocked }"
              >
                <span class="recipe-emoji">{{ recipe.emoji }}</span>
                <span class="recipe-name">{{ recipe.name }}</span>
                <span v-if="!recipe.unlocked" class="recipe-lock">🔒 Lvl {{ recipe.unlockedAt }}</span>
                <span v-else class="recipe-check">✓</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Footer Spacing -->
      <div class="q-pa-lg"></div>
    </q-scroll-area>
  </q-page>
</template>

<script>
export default {
  name: 'PageCookieBakery',
  data() {
    return {
      cookies: 0,
      currency: 0,
      level: 1,
      experience: 0,
      experienceToNextLevel: 100,
      isBaking: false,
      bakingProgress: 0,
      bakingTimer: null,
      selectedRecipe: null,
      bakingRate: 0,
      autoClickTimer: null,

      // Recipes
      allRecipes: [
        { id: 1, name: 'Sugar Cookie', emoji: '🍪', bakeTime: 3, yield: 5, unlockedAt: 1, unlocked: true },
        { id: 2, name: 'Chocolate Chip', emoji: '🍫', bakeTime: 5, yield: 8, unlockedAt: 2, unlocked: false },
        { id: 3, name: 'Gingerbread', emoji: '🎄', bakeTime: 7, yield: 12, unlockedAt: 3, unlocked: false },
        { id: 4, name: 'Candy Cane', emoji: '🍬', bakeTime: 6, yield: 10, unlockedAt: 4, unlocked: false },
        { id: 5, name: 'Snowflake', emoji: '❄️', bakeTime: 8, yield: 15, unlockedAt: 5, unlocked: false },
        { id: 6, name: 'Peppermint', emoji: '🌿', bakeTime: 9, yield: 18, unlockedAt: 6, unlocked: false },
      ],

      // Helpers
      helpers: [
        { id: 1, name: 'Baker', emoji: '👨‍🍳', cost: 50, owned: 0, production: 0.5 },
        { id: 2, name: 'Elf', emoji: '🧝', cost: 150, owned: 0, production: 1.5 },
        { id: 3, name: 'Reindeer', emoji: '🦌', cost: 300, owned: 0, production: 3 },
      ],

      // Shop Items
      shopItems: [
        { id: 1, name: 'Dozen Cookies', quantity: 12, price: 10, description: 'Sell 12 cookies' },
        { id: 2, name: 'Batch', quantity: 50, price: 50, description: 'Sell 50 cookies' },
        { id: 3, name: 'Bulk Order', quantity: 200, price: 250, description: 'Sell 200 cookies' },
      ],

      // Upgrades
      upgrades: [
        { id: 1, name: 'Better Oven', cost: 100, purchased: false, description: '+20% baking speed', effect: 'bakeSpeed', value: 1.2 },
        { id: 2, name: 'Golden Spatula', cost: 200, purchased: false, description: '+25% cookie yield', effect: 'yield', value: 1.25 },
        { id: 3, name: 'Festive Decorations', cost: 300, purchased: false, description: '+30% helper production', effect: 'helperProduction', value: 1.3 },
        { id: 4, name: 'Industrial Mixer', cost: 500, purchased: false, description: '+50% baking speed', effect: 'bakeSpeed', value: 1.5 },
        { id: 5, name: 'Magic Wand', cost: 750, purchased: false, description: '+100% cookie yield', effect: 'yield', value: 2 },
      ],

      // Multipliers
      bakeSpeedMultiplier: 1,
      yieldMultiplier: 1,
      helperProductionMultiplier: 1,
    }
  },
  computed: {
    unlockedRecipes() {
      return this.allRecipes.filter(r => r.unlocked)
    },
    availableUpgrades() {
      return this.upgrades.filter(u => !u.purchased)
    },
  },
  methods: {
    selectRecipe(recipe) {
      this.selectedRecipe = recipe
    },
    bake() {
      if (this.isBaking || !this.selectedRecipe) return

      this.isBaking = true
      this.bakingProgress = 0
      const bakeTime = this.selectedRecipe.bakeTime / this.bakeSpeedMultiplier
      const startTime = Date.now()

      this.bakingTimer = setInterval(() => {
        const elapsed = (Date.now() - startTime) / 1000
        this.bakingProgress = (elapsed / bakeTime) * 100

        if (this.bakingProgress >= 100) {
          clearInterval(this.bakingTimer)
          this.completeBake()
        }
      }, 50)
    },
    completeBake() {
      this.isBaking = false
      this.bakingProgress = 0
      const yield_ = Math.floor(this.selectedRecipe.yield * this.yieldMultiplier)
      this.cookies += yield_
      this.experience += 10
      this.checkLevelUp()
    },
    sellCookies(item) {
      if (this.cookies >= item.quantity) {
        this.cookies -= item.quantity
        this.currency += item.price
      }
    },
    hireHelper(helper) {
      if (this.currency >= helper.cost) {
        this.currency -= helper.cost
        helper.owned += 1
        this.updateBakingRate()
      }
    },
    purchaseUpgrade(upgrade) {
      if (this.currency >= upgrade.cost) {
        this.currency -= upgrade.cost
        upgrade.purchased = true

        // Apply upgrade effect
        if (upgrade.effect === 'bakeSpeed') {
          this.bakeSpeedMultiplier *= upgrade.value
        } else if (upgrade.effect === 'yield') {
          this.yieldMultiplier *= upgrade.value
        } else if (upgrade.effect === 'helperProduction') {
          this.helperProductionMultiplier *= upgrade.value
        }

        this.updateBakingRate()
      }
    },
    updateBakingRate() {
      let rate = 0
      this.helpers.forEach(helper => {
        rate += helper.owned * helper.production * this.helperProductionMultiplier
      })
      this.bakingRate = rate
    },
    checkLevelUp() {
      if (this.experience >= this.experienceToNextLevel) {
        this.level += 1
        this.experience = 0
        this.experienceToNextLevel = Math.floor(this.experienceToNextLevel * 1.5)

        // Unlock new recipe
        const nextRecipe = this.allRecipes.find(r => r.unlockedAt === this.level && !r.unlocked)
        if (nextRecipe) {
          nextRecipe.unlocked = true
        }
      }
    },
    autoProduction() {
      if (this.bakingRate > 0) {
        this.cookies += this.bakingRate / 10 // Called 10 times per second
      }
    },
  },
  mounted() {
    // Set initial recipe
    this.selectedRecipe = this.unlockedRecipes[0]

    // Auto production from helpers
    this.autoClickTimer = setInterval(() => {
      this.autoProduction()
    }, 100)
  },
  beforeDestroy() {
    if (this.bakingTimer) clearInterval(this.bakingTimer)
    if (this.autoClickTimer) clearInterval(this.autoClickTimer)
  }
}
</script>

<style lang="sass" scoped>
$warm-brown: #8B6F47
$gold: #D4AF37
$dark-brown: #5C4033
$cream: #FFF8DC
$festive-red: #C41E3A
$light-cream: #FFFACD

.cookie-bakery-page
  background: linear-gradient(135deg, #FFF8DC 0%, #FFE4B5 100%)
  min-height: 100vh

.bakery-header
  background: linear-gradient(135deg, $warm-brown 0%, $dark-brown 100%)
  color: $cream
  border-radius: 12px
  margin: 16px
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15)

  .bakery-title
    font-weight: 700
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3)

.stats-bar
  background: rgba(255, 255, 255, 0.8)
  border-radius: 12px
  margin: 0 16px
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1)

.stat-card
  background: linear-gradient(135deg, $cream 0%, $light-cream 100%)
  padding: 16px
  border-radius: 8px
  border-left: 4px solid $gold
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05)

  .stat-label
    font-size: 12px
    color: $dark-brown
    font-weight: 600
    text-transform: uppercase
    letter-spacing: 1px

  .stat-value
    font-size: 24px
    font-weight: 700
    color: $warm-brown
    margin-top: 8px

.card-section
  background: rgba(255, 255, 255, 0.95)
  border-radius: 12px
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1)
  border-top: 4px solid $gold

.bakery-section
  text-align: center

.bakery-display
  padding: 24px
  background: linear-gradient(135deg, $light-cream 0%, $cream 100%)
  border-radius: 8px
  min-height: 200px
  display: flex
  flex-direction: column
  justify-content: center
  align-items: center

.oven-display
  margin: 0 auto

.oven
  width: 120px
  height: 140px
  background: linear-gradient(135deg, #333 0%, #555 100%)
  border-radius: 8px
  padding: 12px
  box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.5), 0 4px 12px rgba(0, 0, 0, 0.3)
  transition: all 0.3s ease

  &.oven-active
    box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.5), 0 0 20px rgba(255, 140, 0, 0.6)

.oven-window
  width: 100%
  height: 100%
  background: linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)
  border-radius: 4px
  display: flex
  align-items: center
  justify-content: center
  position: relative
  overflow: hidden

.cookies-baking
  display: flex
  gap: 8px
  font-size: 24px
  animation: bake-animation 0.6s ease-in-out infinite

.oven-empty
  color: #888
  font-size: 12px
  text-align: center

@keyframes bake-animation
  0%, 100%
    transform: scale(1)
  50%
    transform: scale(1.1)

.baking-cookie
  display: inline-block
  animation: float-animation 1s ease-in-out infinite

@keyframes float-animation
  0%, 100%
    transform: translateY(0)
  50%
    transform: translateY(-8px)

.bakery-info
  color: $dark-brown
  font-weight: 500

.recipes-section
  h2
    color: $warm-brown

.recipes-grid
  display: grid
  grid-template-columns: repeat(auto-fill, minmax(100px, 1fr))
  gap: 12px
  margin-bottom: 16px

.recipe-card
  background: linear-gradient(135deg, $light-cream 0%, $cream 100%)
  border: 2px solid $gold
  border-radius: 8px
  padding: 12px
  text-align: center
  cursor: pointer
  transition: all 0.3s ease
  user-select: none

  &:hover
    transform: translateY(-4px)
    box-shadow: 0 6px 12px rgba(0, 0, 0, 0.15)

  &:focus
    outline: 2px solid $festive-red
    outline-offset: 2px

  &.recipe-selected
    background: linear-gradient(135deg, $gold 0%, #FFD700 100%)
    border-color: $dark-brown
    box-shadow: 0 4px 12px rgba(212, 175, 55, 0.4)

  .recipe-emoji
    font-size: 32px
    margin-bottom: 8px

  .recipe-name
    font-weight: 600
    color: $dark-brown
    font-size: 14px
    margin-bottom: 4px

  .recipe-time
    font-size: 12px
    color: $warm-brown

  .recipe-yield
    font-size: 11px
    color: $gold
    font-weight: 600

.helpers-section
  h2
    color: $warm-brown

.helpers-grid
  display: grid
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr))
  gap: 12px

.helper-card
  background: linear-gradient(135deg, $light-cream 0%, $cream 100%)
  border: 2px solid $warm-brown
  border-radius: 8px
  padding: 12px
  text-align: center
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1)

  .helper-emoji
    font-size: 32px
    margin-bottom: 8px

  .helper-name
    font-weight: 600
    color: $dark-brown
    font-size: 14px

  .helper-count
    font-size: 12px
    color: $warm-brown
    margin: 4px 0

  .helper-cost
    font-size: 12px
    color: $gold
    font-weight: 600

.shop-section
  h2
    color: $warm-brown

.shop-items
  display: flex
  flex-direction: column
  gap: 12px

.shop-item
  background: linear-gradient(135deg, $light-cream 0%, $cream 100%)
  border: 2px solid $warm-brown
  border-radius: 8px
  padding: 12px
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1)

  .shop-item-header
    display: flex
    justify-content: space-between
    align-items: center
    margin-bottom: 4px

  .shop-item-name
    font-weight: 600
    color: $dark-brown

  .shop-item-price
    color: $gold
    font-weight: 600
    font-size: 14px

  .shop-item-description
    font-size: 12px
    color: $warm-brown

.upgrades-section
  h2
    color: $warm-brown

.upgrades-list
  display: flex
  flex-direction: column
  gap: 12px

.upgrade-item
  background: linear-gradient(135deg, $light-cream 0%, $cream 100%)
  border: 2px solid $warm-brown
  border-radius: 8px
  padding: 12px
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1)
  transition: all 0.3s ease

  &.upgrade-purchased
    opacity: 0.6
    background: linear-gradient(135deg, #E8E8E8 0%, #F0F0F0 100%)
    border-color: #999

  .upgrade-header
    display: flex
    justify-content: space-between
    align-items: center
    margin-bottom: 4px

  .upgrade-name
    font-weight: 600
    color: $dark-brown

  .upgrade-cost
    color: $gold
    font-weight: 600
    font-size: 12px

  .upgrade-status
    color: #4CAF50
    font-weight: 600
    font-size: 12px

  .upgrade-description
    font-size: 12px
    color: $warm-brown

.recipe-book-section
  h2
    color: $warm-brown

.recipe-list
  display: flex
  flex-direction: column
  gap: 8px

.recipe-item
  background: linear-gradient(135deg, $light-cream 0%, $cream 100%)
  border: 1px solid $gold
  border-radius: 6px
  padding: 10px
  display: flex
  align-items: center
  gap: 10px
  font-size: 14px
  transition: all 0.3s ease

  &.recipe-unlocked
    background: linear-gradient(135deg, #E8F5E9 0%, #F1F8E9 100%)
    border-color: #4CAF50

  .recipe-emoji
    font-size: 20px

  .recipe-name
    flex: 1
    font-weight: 500
    color: $dark-brown

  .recipe-lock
    font-size: 11px
    color: $warm-brown
    font-weight: 600

  .recipe-check
    color: #4CAF50
    font-weight: 700

// Responsive adjustments
@media (max-width: 768px)
  .recipes-grid
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr))

  .helpers-grid
    grid-template-columns: repeat(auto-fill, minmax(100px, 1fr))

  .stat-card
    .stat-value
      font-size: 20px
</style>
