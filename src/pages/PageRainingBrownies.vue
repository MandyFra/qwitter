<template>
  <q-page class="raining-brownies-page">
    <div class="page-header">
      <h1>🍫 Raining Brownies</h1>
      <p class="subtitle">Catch the falling brownies!</p>
    </div>

    <div class="game-container">
      <div class="stats-section">
        <div class="stat-card">
          <div class="stat-item">
            <div class="stat-label">Brownies Caught</div>
            <div class="stat-value">{{ browniesCount }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">Total Score</div>
            <div class="stat-value">{{ totalScore }}</div>
          </div>
          <div class="stat-item">
            <div class="stat-label">Combo</div>
            <div class="stat-value">{{ currentCombo }}x</div>
          </div>
        </div>
      </div>

      <div class="rain-container" @click="handleContainerClick">
        <!-- Falling brownies -->
        <div
          v-for="brownie in fallingBrownies"
          :key="brownie.id"
          class="falling-brownie"
          :style="{
            left: brownie.x + '%',
            top: brownie.y + '%',
            fontSize: brownie.size + 'px',
            animation: `fall ${brownie.duration}s linear`,
            transform: `rotate(${brownie.rotation}deg)`,
            opacity: brownie.opacity
          }"
          @click.stop="catchBrownie(brownie.id)"
          role="button"
          tabindex="0"
          @keydown.enter="catchBrownie(brownie.id)"
          @keydown.space="catchBrownie(brownie.id)"
          aria-label="Click to catch brownie"
        >
          {{ brownie.emoji }}
        </div>

        <!-- Floating score text -->
        <div
          v-for="floatingScore in floatingScores"
          :key="floatingScore.id"
          class="floating-score"
          :style="{
            left: floatingScore.x + '%',
            top: floatingScore.y + '%',
            animation: `floatUp 1s ease-out forwards`
          }"
        >
          +{{ floatingScore.points }}
        </div>
      </div>

      <div class="controls-section">
        <button class="reset-button" @click="resetGame" aria-label="Reset game">
          Reset Game
        </button>
        <button class="pause-button" @click="togglePause" aria-label="Pause or resume game">
          {{ isPaused ? 'Resume' : 'Pause' }}
        </button>
      </div>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageRainingBrownies',
  data() {
    return {
      fallingBrownies: [],
      floatingScores: [],
      browniesCount: 0,
      totalScore: 0,
      currentCombo: 0,
      comboTimeout: null,
      isPaused: false,
      gameRunning: true,
      nextBrownieId: 0,
      nextScoreId: 0,
      spawnInterval: null,
      brownieEmojis: ['🍫', '🟫', '🍰']
    };
  },
  mounted() {
    this.loadGame();
    this.startSpawningBrownies();
  },
  beforeUnmount() {
    if (this.spawnInterval) {
      clearInterval(this.spawnInterval);
    }
    if (this.comboTimeout) {
      clearTimeout(this.comboTimeout);
    }
  },
  methods: {
    startSpawningBrownies() {
      this.spawnInterval = setInterval(() => {
        if (!this.isPaused && this.gameRunning) {
          this.spawnBrownie();
        }
      }, 400);
    },
    spawnBrownie() {
      const brownie = {
        id: this.nextBrownieId++,
        x: Math.random() * 90 + 5,
        y: -10,
        size: Math.random() * 20 + 30,
        duration: Math.random() * 3 + 4,
        rotation: Math.random() * 360,
        emoji: this.brownieEmojis[Math.floor(Math.random() * this.brownieEmojis.length)],
        opacity: 1
      };
      this.fallingBrownies.push(brownie);

      // Remove brownie after it falls off screen
      setTimeout(() => {
        this.fallingBrownies = this.fallingBrownies.filter(c => c.id !== brownie.id);
      }, brownie.duration * 1000);
    },
    catchBrownie(brownieId) {
      const brownieIndex = this.fallingBrownies.findIndex(c => c.id === brownieId);
      if (brownieIndex !== -1) {
        const brownie = this.fallingBrownies[brownieIndex];
        
        // Calculate points based on size (smaller = more points)
        const points = Math.max(10, Math.floor(50 - brownie.size));
        
        // Update combo
        this.currentCombo += 1;
        if (this.comboTimeout) {
          clearTimeout(this.comboTimeout);
        }
        this.comboTimeout = setTimeout(() => {
          this.currentCombo = 0;
        }, 3000);

        // Add bonus for combo
        const totalPoints = points * this.currentCombo;
        this.totalScore += totalPoints;
        this.browniesCount += 1;

        // Show floating score
        this.showFloatingScore(brownie.x, brownie.y, totalPoints);

        // Remove brownie
        this.fallingBrownies.splice(brownieIndex, 1);

        // Save game
        this.saveGame();
      }
    },
    showFloatingScore(x, y, points) {
      const floatingScore = {
        id: this.nextScoreId++,
        x: x,
        y: y,
        points: points
      };
      this.floatingScores.push(floatingScore);

      setTimeout(() => {
        this.floatingScores = this.floatingScores.filter(s => s.id !== floatingScore.id);
      }, 1000);
    },
    handleContainerClick(event) {
      // Only handle clicks on the container itself, not on brownies
      if (event.target === event.currentTarget) {
        // Container click - could add visual feedback here
      }
    },
    togglePause() {
      this.isPaused = !this.isPaused;
    },
    resetGame() {
      if (confirm('Are you sure you want to reset your game? This cannot be undone!')) {
        this.browniesCount = 0;
        this.totalScore = 0;
        this.currentCombo = 0;
        this.fallingBrownies = [];
        this.floatingScores = [];
        localStorage.removeItem('rainingBrowniesGame');
        this.saveGame();
      }
    },
    saveGame() {
      const gameState = {
        browniesCount: this.browniesCount,
        totalScore: this.totalScore,
        timestamp: Date.now()
      };
      localStorage.setItem('rainingBrowniesGame', JSON.stringify(gameState));
    },
    loadGame() {
      const saved = localStorage.getItem('rainingBrowniesGame');
      if (saved) {
        const loaded = JSON.parse(saved);
        this.browniesCount = loaded.browniesCount || 0;
        this.totalScore = loaded.totalScore || 0;
      }
    }
  }
};
</script>

<style scoped lang="scss">
.raining-brownies-page {
  background: linear-gradient(135deg, #8B4513 0%, #654321 100%);
  min-height: 100vh;
  padding: 40px 20px;
  overflow: hidden;
}

.page-header {
  text-align: center;
  color: white;
  margin-bottom: 30px;

  h1 {
    font-size: 3em;
    margin: 0;
    font-weight: bold;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
  }

  .subtitle {
    font-size: 1.2em;
    margin: 10px 0 0 0;
    opacity: 0.95;
    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.2);
  }
}

.game-container {
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.stats-section {
  display: flex;
  justify-content: center;
}

.stat-card {
  background: rgba(255, 255, 255, 0.95);
  padding: 20px 40px;
  border-radius: 15px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
  display: flex;
  gap: 40px;
  flex-wrap: wrap;
  justify-content: center;

  @media (max-width: 600px) {
    gap: 20px;
    padding: 15px 20px;
  }
}

.stat-item {
  text-align: center;
  min-width: 120px;
}

.stat-label {
  font-weight: 600;
  color: #666;
  font-size: 0.9em;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.stat-value {
  font-size: 2em;
  font-weight: bold;
  color: #8B4513;
  margin-top: 5px;
}

.rain-container {
  position: relative;
  width: 100%;
  height: 500px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%);
  border-radius: 20px;
  border: 3px solid rgba(255, 255, 255, 0.3);
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  cursor: crosshair;

  @media (max-width: 768px) {
    height: 400px;
  }

  @media (max-width: 600px) {
    height: 300px;
  }
}

.falling-brownie {
  position: absolute;
  cursor: pointer;
  user-select: none;
  transition: transform 0.1s ease;
  filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.2));

  &:hover {
    transform: scale(1.1) rotate(var(--rotation));
  }

  &:focus-visible {
    outline: 3px solid white;
    outline-offset: 2px;
    border-radius: 50%;
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
}

.floating-score {
  position: absolute;
  font-weight: bold;
  font-size: 1.5em;
  color: #8B4513;
  pointer-events: none;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.controls-section {
  display: flex;
  gap: 15px;
  justify-content: center;
  flex-wrap: wrap;
}

.reset-button,
.pause-button {
  padding: 12px 30px;
  background: rgba(255, 255, 255, 0.95);
  color: #8B4513;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1em;
  font-weight: 600;
  transition: all 0.3s;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
  font-family: inherit;

  &:hover {
    background: white;
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.3);
  }

  &:active {
    transform: translateY(0);
  }

  &:focus-visible {
    outline: 3px solid white;
    outline-offset: 2px;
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

@keyframes fall {
  0% {
    transform: translateY(0) rotate(0deg);
    opacity: 1;
  }
  100% {
    transform: translateY(600px) rotate(360deg);
    opacity: 0.3;
  }
}

@keyframes floatUp {
  0% {
    transform: translateY(0) scale(1);
    opacity: 1;
  }
  100% {
    transform: translateY(-60px) scale(0.5);
    opacity: 0;
  }
}
</style>
