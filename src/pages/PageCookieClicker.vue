<template>
  <q-page class="cookie-clicker-page">
    <div class="page-header">
      <h1>🍪 Cookie Clicker</h1>
      <p class="subtitle">Bake your way to fortune!</p>
    </div>

    <div class="game-container">
      <!-- Game Section -->
      <div class="game-section">
        <div class="stats-card">
          <div class="stat-item">
            <div class="stat-label">Total Cookies</div>
            <div class="stat-value">{{ formatNumber(gameState.cookies) }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">Cookies Per Second</div>
            <div class="stat-value">{{ formatNumber(calculateCPS()) }}</div>
          </div>
          <div v-if="calculateCPS() > 0" class="cps-display">
            Earning {{ formatNumber(calculateCPS()) }} cookies per second
          </div>
        </div>

        <button
          class="cookie-button"
          @click="clickCookie"
          aria-label="Click to bake cookies"
        >
          🍪
        </button>
      </div>

      <!-- Shop Section -->
      <div class="shop-section">
        <h2 class="shop-title">🏪 Bakery Shop</h2>
        <div class="upgrades-list" role="region" aria-label="Available upgrades">
          <button
            v-for="upgrade in gameState.upgrades"
            :key="upgrade.id"
            class="upgrade-card"
            :class="{
              purchased: upgrade.count > 0,
              disabled: gameState.cookies < upgrade.cost
            }"
            @click="buyUpgrade(upgrade.id)"
            :disabled="gameState.cookies < upgrade.cost"
            :aria-label="`${upgrade.emoji} ${upgrade.name}, costs ${formatNumber(upgrade.cost)} cookies, you own ${upgrade.count}`"
          >
            <div class="upgrade-info">
              <div class="upgrade-name">{{ upgrade.emoji }} {{ upgrade.name }}</div>
              <div class="upgrade-description">{{ upgrade.description }}</div>
              <div class="upgrade-cost">Cost: {{ formatNumber(upgrade.cost) }} cookies</div>
            </div>
            <div class="upgrade-count">{{ upgrade.count }}</div>
          </button>
        </div>
        <button
          class="reset-button"
          @click="resetGame"
          aria-label="Reset game progress"
        >
          Reset Game
        </button>
      </div>

      <!-- Achievements Section -->
      <div class="achievements-section">
        <div class="achievements-title">🏆 Achievements</div>
        <div class="achievements-list" role="region" aria-label="Unlocked achievements">
          <div
            v-for="(achievement, index) in gameState.achievements"
            :key="index"
            class="achievement-badge"
          >
            {{ achievement }}
          </div>
          <div v-if="gameState.achievements.length === 0" class="no-achievements">
            Unlock achievements by reaching milestones!
          </div>
        </div>
      </div>
    </div>

    <!-- Milestone Popup -->
    <div v-if="showMilestonePopup" class="overlay" @click="closeMilestonePopup">
      <div class="milestone-popup" @click.stop>
        <h2>{{ currentMilestone.message }}</h2>
        <p>{{ currentMilestone.reward }}</p>
        <button @click="closeMilestonePopup">Awesome!</button>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageCookieClicker',
  data() {
    return {
      gameState: {
        cookies: 0,
        totalCookies: 0,
        upgrades: [
          {
            id: 'grandma',
            name: 'Grandma Baker',
            description: 'A nice grandma to help bake. +1 cookie/sec',
            cost: 10,
            cpsBoost: 1,
            count: 0,
            emoji: '👵'
          },
          {
            id: 'baker',
            name: 'Professional Baker',
            description: 'A skilled baker joins your team. +5 cookies/sec',
            cost: 100,
            cpsBoost: 5,
            count: 0,
            emoji: '👨‍🍳'
          },
          {
            id: 'magic',
            name: 'Magical Oven',
            description: 'Enchanted baking! +15 cookies/sec',
            cost: 500,
            cpsBoost: 15,
            count: 0,
            emoji: '✨'
          },
          {
            id: 'dragon',
            name: 'Dragon Breath Oven',
            description: 'Harness dragon fire! +50 cookies/sec',
            cost: 2000,
            cpsBoost: 50,
            count: 0,
            emoji: '🐉'
          },
          {
            id: 'time',
            name: 'Time Manipulation',
            description: 'Bend time itself! +100 cookies/sec',
            cost: 10000,
            cpsBoost: 100,
            count: 0,
            emoji: '⏰'
          },
          {
            id: 'universe',
            name: 'Parallel Universe Baker',
            description: 'Bake across dimensions! +250 cookies/sec',
            cost: 50000,
            cpsBoost: 250,
            count: 0,
            emoji: '🌌'
          }
        ],
        achievements: [],
        milestones: [
          { cookies: 10, message: '🎉 First Batch!', reward: 'You baked your first 10 cookies!' },
          { cookies: 100, message: '🌟 Century Baker!', reward: 'You reached 100 cookies!' },
          { cookies: 1000, message: '👑 Cookie King!', reward: 'You baked 1000 cookies!' },
          { cookies: 10000, message: '🚀 Cosmic Baker!', reward: 'You reached 10,000 cookies!' },
          { cookies: 100000, message: '💎 Legendary Baker!', reward: 'You baked 100,000 cookies!' },
          { cookies: 1000000, message: '🌈 Infinity Baker!', reward: 'You reached 1,000,000 cookies!' }
        ],
        unlockedMilestones: []
      },
      showMilestonePopup: false,
      currentMilestone: null
    };
  },
  mounted() {
    this.loadGame();
    this.startPassiveIncome();
  },
  beforeUnmount() {
    if (this.passiveIncomeInterval) {
      clearInterval(this.passiveIncomeInterval);
    }
  },
  methods: {
    clickCookie() {
      this.gameState.cookies += 1;
      this.gameState.totalCookies += 1;
      this.checkMilestones();
      this.saveGame();
    },
    buyUpgrade(upgradeId) {
      const upgrade = this.gameState.upgrades.find(u => u.id === upgradeId);
      if (upgrade && this.gameState.cookies >= upgrade.cost) {
        this.gameState.cookies -= upgrade.cost;
        upgrade.count += 1;
        this.saveGame();
      }
    },
    calculateCPS() {
      return this.gameState.upgrades.reduce((total, upgrade) => {
        return total + (upgrade.cpsBoost * upgrade.count);
      }, 0);
    },
    formatNumber(num) {
      if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
      if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
      return Math.floor(num).toString();
    },
    checkMilestones() {
      this.gameState.milestones.forEach(milestone => {
        if (
          this.gameState.totalCookies >= milestone.cookies &&
          !this.gameState.unlockedMilestones.includes(milestone.cookies)
        ) {
          this.gameState.unlockedMilestones.push(milestone.cookies);
          this.showMilestonePopup = true;
          this.currentMilestone = milestone;
          this.addAchievement(milestone.message);
        }
      });
    },
    addAchievement(name) {
      if (!this.gameState.achievements.includes(name)) {
        this.gameState.achievements.push(name);
      }
    },
    closeMilestonePopup() {
      this.showMilestonePopup = false;
      this.currentMilestone = null;
    },
    resetGame() {
      if (confirm('Are you sure you want to reset your game? This cannot be undone!')) {
        localStorage.removeItem('cookieClickerGame');
        location.reload();
      }
    },
    saveGame() {
      localStorage.setItem('cookieClickerGame', JSON.stringify(this.gameState));
    },
    loadGame() {
      const saved = localStorage.getItem('cookieClickerGame');
      if (saved) {
        const loaded = JSON.parse(saved);
        this.gameState.cookies = loaded.cookies || 0;
        this.gameState.totalCookies = loaded.totalCookies || 0;
        this.gameState.upgrades = loaded.upgrades || this.gameState.upgrades;
        this.gameState.achievements = loaded.achievements || [];
        this.gameState.unlockedMilestones = loaded.unlockedMilestones || [];
      }
    },
    generatePassiveIncome() {
      const cps = this.calculateCPS();
      if (cps > 0) {
        this.gameState.cookies += cps / 10;
        this.checkMilestones();
        this.saveGame();
      }
    },
    startPassiveIncome() {
      this.passiveIncomeInterval = setInterval(() => {
        this.generatePassiveIncome();
      }, 100);
    }
  }
};
</script>

<style scoped lang="scss">
.cookie-clicker-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 40px 20px;
}

.page-header {
  text-align: center;
  color: white;
  margin-bottom: 40px;

  h1 {
    font-size: 3em;
    margin: 0;
    font-weight: bold;
  }

  .subtitle {
    font-size: 1.2em;
    margin: 10px 0 0 0;
    opacity: 0.9;
  }
}

.game-container {
  max-width: 1200px;
  margin: 0 auto;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  padding: 40px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    padding: 20px;
    gap: 30px;
  }
}

.game-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.stats-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 30px;
  border-radius: 15px;
  text-align: center;
  margin-bottom: 30px;
  width: 100%;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.stat-item {
  margin: 15px 0;
  font-size: 1.1em;
}

.stat-label {
  font-weight: 600;
  opacity: 0.9;
}

.stat-value {
  font-size: 1.8em;
  font-weight: bold;
  margin-top: 5px;
}

.cookie-button {
  width: 200px;
  height: 200px;
  border-radius: 50%;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  border: none;
  cursor: pointer;
  font-size: 80px;
  transition: all 0.1s ease;
  box-shadow: 0 10px 30px rgba(245, 87, 108, 0.4);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    transform: scale(1.05);
    box-shadow: 0 15px 40px rgba(245, 87, 108, 0.6);
  }

  &:active {
    transform: scale(0.95);
  }

  &:focus-visible {
    outline: 3px solid #667eea;
    outline-offset: 4px;
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }

    &:active {
      transform: none;
    }
  }
}

.cps-display {
  font-size: 0.9em;
  color: #999;
  margin-top: 10px;
}

.shop-section {
  display: flex;
  flex-direction: column;
}

.shop-title {
  font-size: 1.8em;
  color: #667eea;
  margin-bottom: 20px;
  font-weight: bold;
}

.upgrades-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
  max-height: 600px;
  overflow-y: auto;
  padding-right: 10px;
  margin-bottom: 20px;
}

.upgrade-card {
  background: #f8f9fa;
  border: 2px solid #e0e0e0;
  border-radius: 12px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: inherit;
  font-size: 1em;

  &:hover:not(:disabled) {
    border-color: #667eea;
    background: #f0f4ff;
    transform: translateX(5px);
  }

  &:focus-visible {
    outline: 3px solid #667eea;
    outline-offset: 2px;
  }

  &.purchased {
    background: #e8f5e9;
    border-color: #4caf50;
    opacity: 0.7;
  }

  &.disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover:not(:disabled) {
      transform: none;
    }
  }
}

.upgrade-info {
  flex: 1;
  text-align: left;
}

.upgrade-name {
  font-weight: bold;
  color: #333;
  font-size: 1.1em;
  margin-bottom: 5px;
}

.upgrade-description {
  font-size: 0.9em;
  color: #666;
  margin-bottom: 8px;
}

.upgrade-cost {
  font-size: 0.95em;
  color: #667eea;
  font-weight: 600;
}

.upgrade-count {
  background: #667eea;
  color: white;
  border-radius: 50%;
  width: 35px;
  height: 35px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  margin-left: 15px;
  flex-shrink: 0;
}

.reset-button {
  padding: 10px 20px;
  background: #ff6b6b;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.95em;
  transition: all 0.3s;
  width: 100%;
  font-family: inherit;

  &:hover {
    background: #ff5252;
    transform: scale(1.02);
  }

  &:focus-visible {
    outline: 3px solid #667eea;
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
}

.achievements-section {
  grid-column: 1 / -1;
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
  border: 2px solid #e0e0e0;
}

.achievements-title {
  font-weight: bold;
  color: #667eea;
  margin-bottom: 15px;
  font-size: 1.2em;
}

.achievements-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.achievement-badge {
  display: inline-block;
  background: linear-gradient(135deg, #ffd89b 0%, #19547b 100%);
  color: white;
  padding: 8px 15px;
  border-radius: 20px;
  font-size: 0.85em;
  animation: slideIn 0.5s ease-out;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
}

.no-achievements {
  color: #999;
  font-style: italic;
}

.overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: center;
}

.milestone-popup {
  background: white;
  padding: 40px;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.4);
  text-align: center;
  z-index: 1000;
  animation: popIn 0.5s ease-out;
  max-width: 90%;

  h2 {
    color: #667eea;
    font-size: 2em;
    margin-bottom: 15px;
  }

  p {
    font-size: 1.1em;
    margin-bottom: 20px;
    color: #666;
  }

  button {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border: none;
    padding: 12px 30px;
    border-radius: 8px;
    font-size: 1em;
    cursor: pointer;
    transition: transform 0.2s;
    font-family: inherit;

    &:hover {
      transform: scale(1.05);
    }

    &:focus-visible {
      outline: 3px solid #f5576c;
      outline-offset: 2px;
    }

    @media (prefers-reduced-motion: reduce) {
      &:hover {
        transform: none;
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
}

@keyframes slideIn {
  0% {
    opacity: 0;
    transform: translateX(-20px);
  }
  100% {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes popIn {
  0% {
    opacity: 0;
    transform: scale(0.5);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}
</style>
