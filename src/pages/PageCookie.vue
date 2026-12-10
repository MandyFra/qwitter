<template>
  <q-page class="cookie-page">
    <div class="cookie-container">
      <h1 class="page-title">🍪 Cookie Baker</h1>
      <p class="subtitle">Click the cookie to bake delicious treats!</p>

      <div class="cookie-display">
        <div
          class="cookie"
          role="button"
          tabindex="0"
          @click="clickCookie"
          @keydown.enter="clickCookie"
          @keydown.space.prevent="clickCookie"
          aria-label="Click to bake a cookie"
        >
          🍪
        </div>
      </div>

      <div class="stats">
        <div class="stat-item">
          <span class="stat-label">Cookies Baked:</span>
          <span class="stat-value">{{ Math.floor(cookies) }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-label">Cookies Per Second:</span>
          <span class="stat-value">{{ cps.toFixed(1) }}</span>
        </div>
      </div>

      <div class="button-group">
        <q-btn
          class="btn-primary"
          label="Reset Game"
          @click="resetGame"
          aria-label="Reset all progress"
        />
        <q-btn
          class="btn-secondary"
          label="Save"
          @click="saveGame"
          aria-label="Save progress to browser storage"
        />
        <q-btn
          class="btn-secondary"
          label="Load"
          @click="loadGame"
          aria-label="Load saved progress"
        />
      </div>

      <div class="upgrades">
        <div class="upgrades-title">Upgrades</div>
        <div class="upgrade-item" v-for="(upgrade, key) in upgrades" :key="key">
          <div class="upgrade-info">
            <div class="upgrade-name">{{ upgrade.emoji }} {{ upgrade.name }}</div>
            <div class="upgrade-cost">
              Cost: {{ calculateCost(key) }} cookies (Owned: {{ upgrade.owned }})
            </div>
          </div>
          <q-btn
            class="upgrade-btn"
            :label="`Buy`"
            @click="buyUpgrade(key)"
            :disable="!canAfford(key)"
            :aria-label="`Buy ${upgrade.name} for ${calculateCost(key)} cookies`"
          />
        </div>
      </div>

      <div
        class="message"
        :class="messageType"
        v-if="message"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {{ message }}
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageCookie',
  data() {
    return {
      cookies: 0,
      cps: 0,
      message: '',
      messageType: 'info',
      upgrades: {
        grandma: { owned: 0, cost: 15, cps: 0.1, name: 'Grandma', emoji: '👵' },
        oven: { owned: 0, cost: 100, cps: 1, name: 'Oven', emoji: '🔥' },
        factory: { owned: 0, cost: 500, cps: 5, name: 'Factory', emoji: '🏭' },
        robot: { owned: 0, cost: 2000, cps: 20, name: 'Robot', emoji: '🤖' }
      }
    };
  },
  mounted() {
    this.loadGame();
    this.startAutoBaking();
  },
  methods: {
    clickCookie() {
      this.cookies++;
    },
    buyUpgrade(key) {
      const cost = this.calculateCost(key);
      if (this.cookies >= cost) {
        this.cookies -= cost;
        this.upgrades[key].owned++;
        this.updateCPS();
        this.showMessage(`Bought ${this.upgrades[key].name}!`, 'success');
      }
    },
    calculateCost(key) {
      const upgrade = this.upgrades[key];
      return Math.ceil(upgrade.cost * Math.pow(1.15, upgrade.owned));
    },
    canAfford(key) {
      return this.cookies >= this.calculateCost(key);
    },
    updateCPS() {
      this.cps = Object.values(this.upgrades).reduce((total, upgrade) => {
        return total + upgrade.owned * upgrade.cps;
      }, 0);
    },
    startAutoBaking() {
      setInterval(() => {
        if (this.cps > 0) {
          this.cookies += this.cps / 10;
        }
      }, 100);
    },
    showMessage(text, type = 'info') {
      this.message = text;
      this.messageType = type;
      setTimeout(() => {
        this.message = '';
      }, 2000);
    },
    resetGame() {
      if (confirm('Are you sure you want to reset all progress?')) {
        this.cookies = 0;
        this.cps = 0;
        this.upgrades = {
          grandma: { owned: 0, cost: 15, cps: 0.1, name: 'Grandma', emoji: '👵' },
          oven: { owned: 0, cost: 100, cps: 1, name: 'Oven', emoji: '🔥' },
          factory: { owned: 0, cost: 500, cps: 5, name: 'Factory', emoji: '🏭' },
          robot: { owned: 0, cost: 2000, cps: 20, name: 'Robot', emoji: '🤖' }
        };
        this.showMessage('Game reset!', 'info');
      }
    },
    saveGame() {
      const state = {
        cookies: this.cookies,
        cps: this.cps,
        upgrades: this.upgrades
      };
      localStorage.setItem('cookieGameState', JSON.stringify(state));
      this.showMessage('Game saved!', 'success');
    },
    loadGame() {
      const saved = localStorage.getItem('cookieGameState');
      if (saved) {
        const state = JSON.parse(saved);
        this.cookies = state.cookies;
        this.upgrades = state.upgrades;
        this.updateCPS();
        this.showMessage('Game loaded!', 'success');
      }
    }
  }
};
</script>

<style scoped>
.cookie-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.cookie-container {
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  padding: 40px;
  max-width: 500px;
  width: 100%;
}

.page-title {
  text-align: center;
  color: #333;
  margin-bottom: 10px;
  font-size: 2.5rem;
}

.subtitle {
  text-align: center;
  color: #666;
  margin-bottom: 40px;
  font-size: 1rem;
}

.cookie-display {
  text-align: center;
  margin: 40px 0;
  perspective: 1000px;
}

.cookie {
  font-size: 120px;
  cursor: pointer;
  display: inline-block;
  transition: transform 0.1s ease-out;
  user-select: none;
  -webkit-user-select: none;
  border-radius: 50%;
  padding: 10px;
  outline: none;
}

.cookie:active {
  transform: scale(0.95) rotateZ(-5deg);
}

.cookie:hover {
  filter: brightness(1.1);
}

.cookie:focus-visible {
  outline: 3px solid #333;
  outline-offset: 2px;
}

.stats {
  background: #f5f5f5;
  border-radius: 12px;
  padding: 20px;
  margin: 30px 0;
  border-left: 4px solid #667eea;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin: 12px 0;
  font-size: 1.1rem;
}

.stat-label {
  color: #666;
  font-weight: 500;
}

.stat-value {
  color: #667eea;
  font-weight: bold;
  font-size: 1.3rem;
}

.button-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin: 30px 0;
}

.btn-primary {
  grid-column: 1 / -1;
}

.upgrades {
  margin-top: 30px;
}

.upgrades-title {
  font-size: 1.1rem;
  font-weight: bold;
  color: #333;
  margin-bottom: 15px;
}

.upgrade-item {
  background: #f9f9f9;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  padding: 12px;
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.3s ease;
}

.upgrade-item:hover {
  border-color: #667eea;
  background: #f0f4ff;
}

.upgrade-info {
  flex: 1;
}

.upgrade-name {
  font-weight: bold;
  color: #333;
  margin-bottom: 4px;
}

.upgrade-cost {
  font-size: 0.9rem;
  color: #999;
}

.upgrade-btn {
  margin-left: 10px;
}

.message {
  text-align: center;
  margin-top: 20px;
  padding: 12px;
  border-radius: 8px;
  font-weight: 500;
  min-height: 24px;
}

.message.success {
  background: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.message.info {
  background: #d1ecf1;
  color: #0c5460;
  border: 1px solid #bee5eb;
}

@media (max-width: 480px) {
  .cookie-container {
    padding: 20px;
  }

  .page-title {
    font-size: 2rem;
  }

  .cookie {
    font-size: 80px;
  }

  .button-group {
    grid-template-columns: 1fr;
  }

  .btn-primary {
    grid-column: auto;
  }

  .upgrade-item {
    flex-direction: column;
    align-items: flex-start;
  }

  .upgrade-btn {
    margin-left: 0;
    margin-top: 10px;
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cookie,
  .upgrade-item {
    transition: none;
  }

  .cookie:active {
    transform: none;
  }
}
</style>
