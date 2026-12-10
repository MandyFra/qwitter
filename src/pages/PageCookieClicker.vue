<template>
  <q-page class="cookie-clicker-page">
    <!-- Header with stats -->
    <div class="stats-header">
      <div class="stat-box">
        <div class="stat-label">Cookies</div>
        <div class="stat-value">{{ formatNumber(cookies) }}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Per Second</div>
        <div class="stat-value">{{ formatNumber(cookiesPerSecond) }}</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">All-Time</div>
        <div class="stat-value">{{ formatNumber(totalCookiesEarned) }}</div>
      </div>
      <q-btn
        flat
        dense
        icon="refresh"
        @click="resetGame"
        class="reset-btn"
        aria-label="Reset game"
      />
    </div>

    <!-- Main game area -->
    <div class="game-container">
      <!-- Cookie clicker section -->
      <div class="clicker-section">
        <div class="cookie-display">
          <button
            class="cookie-btn"
            @click="clickCookie"
            @mousedown="onCookieMouseDown"
            @mouseup="onCookieMouseUp"
            @touchstart="onCookieMouseDown"
            @touchend="onCookieMouseUp"
            aria-label="Click to earn cookies"
          >
            🍪
          </button>
          <div class="click-feedback" v-if="showClickFeedback">
            +{{ formatNumber(cookieValue) }}
          </div>
        </div>
        <div class="click-info">
          Click the cookie to earn {{ formatNumber(cookieValue) }} cookies
        </div>
      </div>

      <!-- Shop section -->
      <div class="shop-section">
        <h2 class="shop-title">Shop</h2>
        <div class="items-grid">
          <!-- Buildings -->
          <div
            v-for="building in buildings"
            :key="building.id"
            class="shop-item"
            :class="{ 'can-afford': cookies >= building.cost }"
          >
            <div class="item-header">
              <span class="item-emoji">{{ building.emoji }}</span>
              <span class="item-name">{{ building.name }}</span>
            </div>
            <div class="item-stats">
              <div class="stat-line">
                <span>+{{ formatNumber(building.baseProduction) }}/s</span>
                <span v-if="building.owned > 0" class="owned-count">
                  ({{ building.owned }})
                </span>
              </div>
              <div class="stat-line cost-line">
                <span>Cost: {{ formatNumber(building.cost) }}</span>
              </div>
            </div>
            <q-btn
              class="buy-btn"
              :disable="cookies < building.cost"
              @click="buyBuilding(building.id)"
              :aria-label="`Buy ${building.name} for ${formatNumber(building.cost)} cookies`"
            >
              Buy
            </q-btn>
          </div>

          <!-- Upgrades -->
          <div
            v-for="upgrade in availableUpgrades"
            :key="upgrade.id"
            class="shop-item upgrade-item"
            :class="{ 'can-afford': cookies >= upgrade.cost }"
          >
            <div class="item-header">
              <span class="item-emoji">{{ upgrade.emoji }}</span>
              <span class="item-name">{{ upgrade.name }}</span>
            </div>
            <div class="item-stats">
              <div class="stat-line">
                <span>{{ upgrade.description }}</span>
              </div>
              <div class="stat-line cost-line">
                <span>Cost: {{ formatNumber(upgrade.cost) }}</span>
              </div>
            </div>
            <q-btn
              class="buy-btn upgrade-btn"
              :disable="cookies < upgrade.cost"
              @click="buyUpgrade(upgrade.id)"
              :aria-label="`Buy ${upgrade.name} for ${formatNumber(upgrade.cost)} cookies`"
            >
              Buy
            </q-btn>
          </div>
        </div>
      </div>
    </div>

    <!-- Floating click particles -->
    <div
      v-for="(particle, index) in clickParticles"
      :key="index"
      class="click-particle"
      :style="particle.style"
    >
      +{{ formatNumber(particle.value) }}
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageCookieClicker',
  data() {
    return {
      cookies: 0,
      totalCookiesEarned: 0,
      cookieValue: 1,
      cookiesPerSecond: 0,
      showClickFeedback: false,
      clickParticles: [],
      buildings: [
        {
          id: 'cursor',
          name: 'Cursor',
          emoji: '👆',
          baseProduction: 0.1,
          cost: 15,
          owned: 0,
          costMultiplier: 1.15
        },
        {
          id: 'grandma',
          name: 'Grandma',
          emoji: '👵',
          baseProduction: 1,
          cost: 100,
          owned: 0,
          costMultiplier: 1.15
        },
        {
          id: 'farm',
          name: 'Farm',
          emoji: '🚜',
          baseProduction: 8,
          cost: 1100,
          owned: 0,
          costMultiplier: 1.15
        },
        {
          id: 'factory',
          name: 'Factory',
          emoji: '🏭',
          baseProduction: 47,
          cost: 12000,
          owned: 0,
          costMultiplier: 1.15
        },
        {
          id: 'mine',
          name: 'Mine',
          emoji: '⛏️',
          baseProduction: 260,
          cost: 130000,
          owned: 0,
          costMultiplier: 1.15
        },
        {
          id: 'bank',
          name: 'Bank',
          emoji: '🏦',
          baseProduction: 1400,
          cost: 1400000,
          owned: 0,
          costMultiplier: 1.15
        }
      ],
      upgrades: [
        {
          id: 'better-cursor',
          name: 'Better Cursor',
          emoji: '✨',
          description: 'Cursors are 10% more efficient',
          cost: 100,
          multiplier: 1.1,
          affectsBuilding: 'cursor',
          purchased: false
        },
        {
          id: 'grandma-training',
          name: 'Grandma Training',
          emoji: '📚',
          description: 'Grandmas are 10% more efficient',
          cost: 1000,
          multiplier: 1.1,
          affectsBuilding: 'grandma',
          purchased: false
        },
        {
          id: 'farm-upgrade',
          name: 'Farm Upgrade',
          emoji: '🌾',
          description: 'Farms are 10% more efficient',
          cost: 11000,
          multiplier: 1.1,
          affectsBuilding: 'farm',
          purchased: false
        },
        {
          id: 'factory-upgrade',
          name: 'Factory Upgrade',
          emoji: '⚙️',
          description: 'Factories are 10% more efficient',
          cost: 120000,
          multiplier: 1.1,
          affectsBuilding: 'factory',
          purchased: false
        },
        {
          id: 'click-multiplier',
          name: 'Click Power',
          emoji: '💪',
          description: 'Clicks are 50% more powerful',
          cost: 500,
          multiplier: 1.5,
          affectsClick: true,
          purchased: false
        },
        {
          id: 'double-click',
          name: 'Double Click',
          emoji: '⚡',
          description: 'Clicks are 100% more powerful',
          cost: 5000,
          multiplier: 2,
          affectsClick: true,
          purchased: false
        }
      ],
      gameLoopInterval: null,
      cookiePressed: false
    };
  },
  computed: {
    availableUpgrades() {
      return this.upgrades.filter(u => !u.purchased);
    }
  },
  methods: {
    clickCookie() {
      this.cookies += this.cookieValue;
      this.totalCookiesEarned += this.cookieValue;
      this.showClickFeedback = true;
      this.createClickParticle();
      this.playClickSound();

      setTimeout(() => {
        this.showClickFeedback = false;
      }, 300);
    },
    onCookieMouseDown() {
      this.cookiePressed = true;
    },
    onCookieMouseUp() {
      this.cookiePressed = false;
    },
    createClickParticle() {
      const particle = {
        value: this.cookieValue,
        style: {
          left: Math.random() * 100 + '%',
          top: Math.random() * 50 + 25 + '%',
          opacity: 1,
          transform: 'translateY(0px)'
        }
      };

      this.clickParticles.push(particle);

      let opacity = 1;
      let translateY = 0;
      const animationInterval = setInterval(() => {
        opacity -= 0.05;
        translateY -= 2;
        particle.style.opacity = opacity;
        particle.style.transform = `translateY(${translateY}px)`;

        if (opacity <= 0) {
          clearInterval(animationInterval);
          const index = this.clickParticles.indexOf(particle);
          if (index > -1) {
            this.clickParticles.splice(index, 1);
          }
        }
      }, 30);
    },
    playClickSound() {
      // Create a simple beep sound using Web Audio API
      try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 800;
        oscillator.type = 'sine';

        gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.1);
      } catch (e) {
        // Audio context not available, silently fail
      }
    },
    buyBuilding(buildingId) {
      const building = this.buildings.find(b => b.id === buildingId);
      if (!building || this.cookies < building.cost) return;

      this.cookies -= building.cost;
      building.owned += 1;
      building.cost = Math.ceil(building.cost * building.costMultiplier);
      this.updateCookiesPerSecond();
    },
    buyUpgrade(upgradeId) {
      const upgrade = this.upgrades.find(u => u.id === upgradeId);
      if (!upgrade || this.cookies < upgrade.cost) return;

      this.cookies -= upgrade.cost;
      upgrade.purchased = true;

      if (upgrade.affectsClick) {
        this.cookieValue *= upgrade.multiplier;
      } else if (upgrade.affectsBuilding) {
        const building = this.buildings.find(b => b.id === upgrade.affectsBuilding);
        if (building) {
          building.baseProduction *= upgrade.multiplier;
        }
      }

      this.updateCookiesPerSecond();
    },
    updateCookiesPerSecond() {
      this.cookiesPerSecond = this.buildings.reduce((total, building) => {
        return total + building.baseProduction * building.owned;
      }, 0);
    },
    gameLoop() {
      const deltaTime = 0.1; // 100ms
      const cookiesGained = (this.cookiesPerSecond * deltaTime) / 1;
      this.cookies += cookiesGained;
      this.totalCookiesEarned += cookiesGained;
    },
    formatNumber(num) {
      if (num >= 1e9) {
        return (num / 1e9).toFixed(2) + 'B';
      } else if (num >= 1e6) {
        return (num / 1e6).toFixed(2) + 'M';
      } else if (num >= 1e3) {
        return (num / 1e3).toFixed(2) + 'K';
      }
      return Math.floor(num).toString();
    },
    resetGame() {
      if (confirm('Are you sure you want to reset the game? This cannot be undone.')) {
        this.cookies = 0;
        this.totalCookiesEarned = 0;
        this.cookieValue = 1;
        this.buildings.forEach(b => {
          b.owned = 0;
          b.cost = b.baseCost || (b.id === 'cursor' ? 15 : b.id === 'grandma' ? 100 : b.id === 'farm' ? 1100 : b.id === 'factory' ? 12000 : b.id === 'mine' ? 130000 : 1400000);
        });
        this.upgrades.forEach(u => {
          u.purchased = false;
        });
        this.updateCookiesPerSecond();
      }
    },
    saveGame() {
      const gameState = {
        cookies: this.cookies,
        totalCookiesEarned: this.totalCookiesEarned,
        cookieValue: this.cookieValue,
        buildings: this.buildings,
        upgrades: this.upgrades
      };
      localStorage.setItem('cookieClickerState', JSON.stringify(gameState));
    },
    loadGame() {
      const saved = localStorage.getItem('cookieClickerState');
      if (saved) {
        try {
          const state = JSON.parse(saved);
          this.cookies = state.cookies;
          this.totalCookiesEarned = state.totalCookiesEarned;
          this.cookieValue = state.cookieValue;
          this.buildings = state.buildings;
          this.upgrades = state.upgrades;
          this.updateCookiesPerSecond();
        } catch (e) {
          console.error('Failed to load game state:', e);
        }
      }
    }
  },
  mounted() {
    this.loadGame();
    this.updateCookiesPerSecond();

    // Game loop - passive income generation
    this.gameLoopInterval = setInterval(() => {
      this.gameLoop();
      this.saveGame();
    }, 100);

    // Save game periodically
    setInterval(() => {
      this.saveGame();
    }, 5000);
  },
  beforeDestroy() {
    if (this.gameLoopInterval) {
      clearInterval(this.gameLoopInterval);
    }
    this.saveGame();
  }
};
</script>

<style lang="scss" scoped>
.cookie-clicker-page {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;

  .stats-header {
    display: flex;
    justify-content: space-around;
    align-items: center;
    margin-bottom: 30px;
    flex-wrap: wrap;
    gap: 15px;

    .stat-box {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 12px;
      padding: 15px 25px;
      text-align: center;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
      min-width: 120px;

      .stat-label {
        font-size: 12px;
        font-weight: 600;
        color: #666;
        text-transform: uppercase;
        letter-spacing: 1px;
        margin-bottom: 5px;
      }

      .stat-value {
        font-size: 24px;
        font-weight: 700;
        color: #667eea;
      }
    }

    .reset-btn {
      background: rgba(255, 255, 255, 0.2);
      color: white;
      border-radius: 50%;
      width: 44px;
      height: 44px;
      min-width: 44px;

      &:hover {
        background: rgba(255, 255, 255, 0.3);
      }
    }
  }

  .game-container {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 30px;
    max-width: 1400px;
    margin: 0 auto;

    @media (max-width: 1024px) {
      grid-template-columns: 1fr;
    }

    .clicker-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      padding: 40px 20px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
      min-height: 400px;

      .cookie-display {
        position: relative;
        margin-bottom: 30px;

        .cookie-btn {
          width: 200px;
          height: 200px;
          border-radius: 50%;
          border: none;
          font-size: 100px;
          cursor: pointer;
          background: linear-gradient(135deg, #ffd89b 0%, #19547b 100%);
          box-shadow: 0 8px 25px rgba(0, 0, 0, 0.2), inset 0 -4px 10px rgba(0, 0, 0, 0.1);
          transition: all 0.1s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;

          &:hover {
            transform: scale(1.05);
            box-shadow: 0 12px 35px rgba(0, 0, 0, 0.3), inset 0 -4px 10px rgba(0, 0, 0, 0.1);
          }

          &:active {
            transform: scale(0.95);
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2), inset 0 -2px 5px rgba(0, 0, 0, 0.1);
          }

          &:focus {
            outline: 3px solid #667eea;
            outline-offset: 4px;
          }
        }

        .click-feedback {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          font-size: 32px;
          font-weight: 700;
          color: #667eea;
          pointer-events: none;
          animation: popUp 0.5s ease-out;
        }
      }

      .click-info {
        font-size: 14px;
        color: #666;
        text-align: center;
        font-weight: 500;
      }
    }

    .shop-section {
      background: rgba(255, 255, 255, 0.95);
      border-radius: 20px;
      padding: 30px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);

      .shop-title {
        margin: 0 0 25px 0;
        font-size: 28px;
        font-weight: 700;
        color: #333;
        text-align: center;
      }

      .items-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 15px;
        max-height: 600px;
        overflow-y: auto;
        padding-right: 10px;

        &::-webkit-scrollbar {
          width: 8px;
        }

        &::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }

        &::-webkit-scrollbar-thumb {
          background: #667eea;
          border-radius: 10px;

          &:hover {
            background: #764ba2;
          }
        }

        .shop-item {
          background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
          border-radius: 12px;
          padding: 15px;
          border: 2px solid #ddd;
          transition: all 0.2s ease;
          display: flex;
          flex-direction: column;

          &.can-afford {
            border-color: #667eea;
            background: linear-gradient(135deg, #e0e7ff 0%, #cfe2f3 100%);
            box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
          }

          &.upgrade-item {
            background: linear-gradient(135deg, #fff5e6 0%, #ffe6cc 100%);
            border-color: #ffa500;

            &.can-afford {
              background: linear-gradient(135deg, #fff9e6 0%, #fff0cc 100%);
              border-color: #ff8c00;
              box-shadow: 0 4px 12px rgba(255, 140, 0, 0.2);
            }
          }

          .item-header {
            display: flex;
            align-items: center;
            margin-bottom: 10px;
            gap: 10px;

            .item-emoji {
              font-size: 28px;
            }

            .item-name {
              font-weight: 700;
              color: #333;
              font-size: 14px;
            }
          }

          .item-stats {
            flex-grow: 1;
            margin-bottom: 12px;

            .stat-line {
              font-size: 12px;
              color: #555;
              margin-bottom: 4px;
              font-weight: 500;

              .owned-count {
                color: #667eea;
                font-weight: 700;
              }

              &.cost-line {
                color: #d32f2f;
                font-weight: 700;
                margin-top: 8px;
              }
            }
          }

          .buy-btn {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            border-radius: 8px;
            padding: 8px 12px;
            font-weight: 700;
            font-size: 12px;
            cursor: pointer;
            transition: all 0.2s ease;
            text-transform: uppercase;
            letter-spacing: 0.5px;

            &:hover:not(:disabled) {
              transform: translateY(-2px);
              box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
            }

            &:disabled {
              opacity: 0.5;
              cursor: not-allowed;
            }

            &.upgrade-btn {
              background: linear-gradient(135deg, #ff8c00 0%, #ffa500 100%);

              &:hover:not(:disabled) {
                box-shadow: 0 4px 12px rgba(255, 140, 0, 0.4);
              }
            }
          }
        }
      }
    }
  }

  .click-particle {
    position: fixed;
    font-weight: 700;
    font-size: 20px;
    color: #667eea;
    pointer-events: none;
    z-index: 1000;
  }
}

@keyframes popUp {
  0% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -150%) scale(1.5);
  }
}
</style>
