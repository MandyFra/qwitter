<template>
  <q-page class="cookie-baking-game">
    <div class="page-header">
      <h1>🍪 Cookie Baking Adventure</h1>
      <p class="subtitle">Create your perfect cookie through four delicious stages!</p>
    </div>

    <div class="game-container">
      <!-- Stage Indicator -->
      <div class="stage-indicator">
        <div
          v-for="(stage, index) in stages"
          :key="index"
          class="stage-dot"
          :class="{ active: currentStage === index, completed: currentStage > index }"
          :aria-label="`Stage ${index + 1}: ${stage}`"
        />
      </div>

      <!-- Stage 1: Ingredient Selection -->
      <section v-if="currentStage === 0" class="stage-section" aria-label="Stage 1: Select Ingredients">
        <h2>Stage 1: Select Your Ingredients</h2>
        <p class="stage-description">Click on ingredients to add them to your bowl!</p>
        
        <div class="ingredients-grid">
          <button
            v-for="ingredient in ingredients"
            :key="ingredient.id"
            class="ingredient-card"
            :class="{ selected: selectedIngredients.includes(ingredient.id) }"
            @click="toggleIngredient(ingredient.id)"
            :aria-label="`${ingredient.emoji} ${ingredient.name} - ${selectedIngredients.includes(ingredient.id) ? 'selected' : 'not selected'}`"
            :aria-pressed="selectedIngredients.includes(ingredient.id)"
          >
            <div class="ingredient-emoji">{{ ingredient.emoji }}</div>
            <div class="ingredient-name">{{ ingredient.name }}</div>
            <div class="ingredient-description">{{ ingredient.description }}</div>
          </button>
        </div>

        <div class="selected-ingredients" role="status" aria-live="polite">
          <p v-if="selectedIngredients.length === 0" class="hint">
            Select at least 3 ingredients to continue
          </p>
          <p v-else class="selected-count">
            Selected: {{ selectedIngredients.length }} ingredients
          </p>
        </div>

        <button
          class="next-button"
          @click="nextStage"
          :disabled="selectedIngredients.length < 3"
          aria-label="Continue to mixing stage"
        >
          Mix It Up! →
        </button>
      </section>

      <!-- Stage 2: Mixing -->
      <section v-if="currentStage === 1" class="stage-section" aria-label="Stage 2: Mix Ingredients">
        <h2>Stage 2: Mix Your Ingredients</h2>
        <p class="stage-description">Click and drag in the bowl to mix! Mix {{ mixingTarget }} times to continue.</p>

        <div class="mixing-container">
          <div
            class="mixing-bowl"
            @click="addMixClick"
            @mousemove="handleMouseMove"
            @mouseleave="resetMixing"
            role="button"
            tabindex="0"
            @keydown.enter="addMixClick"
            @keydown.space="addMixClick"
            aria-label="Mixing bowl - click or drag to mix ingredients"
          >
            <div class="bowl-content">
              <div
                v-for="(particle, index) in mixingParticles"
                :key="index"
                class="particle"
                :style="{ left: particle.x + '%', top: particle.y + '%' }"
              >
                {{ particle.emoji }}
              </div>
            </div>
            <div class="bowl-shape" />
          </div>

          <div class="mixing-progress">
            <div class="progress-label">Mixing Progress</div>
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: mixingProgress + '%' }" />
            </div>
            <div class="progress-text">{{ mixCount }} / {{ mixingTarget }}</div>
          </div>
        </div>

        <button
          class="next-button"
          @click="nextStage"
          :disabled="mixCount < mixingTarget"
          aria-label="Continue to baking stage"
        >
          Into the Oven! →
        </button>
      </section>

      <!-- Stage 3: Baking -->
      <section v-if="currentStage === 2" class="stage-section" aria-label="Stage 3: Bake Cookies">
        <h2>Stage 3: Bake Your Cookies</h2>
        <p class="stage-description">Watch your cookies bake to golden perfection!</p>

        <div class="baking-container">
          <div class="oven">
            <div class="oven-window">
              <div
                class="baking-cookies"
                :class="{ done: bakingProgress >= 100 }"
              >
                <div class="cookie" v-for="i in 3" :key="i">🍪</div>
              </div>
              <div class="oven-glow" :style="{ opacity: bakingProgress / 100 }" />
            </div>
            <div class="oven-door" />
          </div>

          <div class="baking-progress">
            <div class="progress-label">Baking Progress</div>
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: bakingProgress + '%' }" />
            </div>
            <div class="progress-text">{{ Math.round(bakingProgress) }}%</div>
          </div>

          <div v-if="bakingProgress >= 100" class="baking-complete" role="status" aria-live="polite">
            ✨ Your cookies are ready! ✨
          </div>
        </div>

        <button
          class="next-button"
          @click="nextStage"
          :disabled="bakingProgress < 100"
          aria-label="Continue to decorating stage"
        >
          Decorate! →
        </button>
      </section>

      <!-- Stage 4: Decorating -->
      <section v-if="currentStage === 3" class="stage-section" aria-label="Stage 4: Decorate Cookies">
        <h2>Stage 4: Decorate Your Sugar Cookie</h2>
        <p class="stage-description">Add star sprinkles and toppings to your sugar cookie! Move your mouse over it to decorate.</p>

        <div class="decorating-container">
          <div class="color-picker-section">
            <div class="color-picker-group">
              <label for="sprinkle-color">Sprinkle Color:</label>
              <input
                id="sprinkle-color"
                type="color"
                v-model="sprinkleColor"
                aria-label="Choose sprinkle color"
              />
              <span class="color-preview" :style="{ backgroundColor: sprinkleColor }"></span>
            </div>
            <div class="color-picker-group">
              <label for="icing-color">Icing Color:</label>
              <input
                id="icing-color"
                type="color"
                v-model="icingColor"
                aria-label="Choose icing color"
              />
              <span class="color-preview" :style="{ backgroundColor: icingColor }"></span>
            </div>
          </div>

          <div class="decoration-canvas">
            <div
              class="cookie-canvas"
              @click="addDecoration"
              @mousemove="handleDecorationMouseMove"
              @mouseleave="stopDecorating"
              role="button"
              tabindex="0"
              @keydown.enter="addDecoration"
              @keydown.space="addDecoration"
              aria-label="Cookie canvas - move mouse or click to add decorations"
            >
              <div class="cookie-base">🍪</div>
              <div
                v-for="(deco, index) in decorations"
                :key="index"
                class="decoration"
                :style="{ left: deco.x + '%', top: deco.y + '%', color: deco.color }"
              >
                {{ deco.emoji }}
              </div>
              <div
                v-if="decorationPreview"
                class="decoration-preview"
                :style="{ left: decorationPreview.x + '%', top: decorationPreview.y + '%', color: decorationPreview.color }"
              >
                {{ decorationPreview.emoji }}
              </div>
            </div>
          </div>

          <div class="decoration-options">
            <div class="decoration-label">Choose Decorations:</div>
            <div class="decoration-buttons">
              <button
                v-for="option in decorationOptions"
                :key="option.id"
                class="decoration-option"
                :class="{ active: selectedDecoration === option.id }"
                @click="selectDecoration(option.id)"
                :aria-label="`${option.emoji} ${option.name} - ${selectedDecoration === option.id ? 'selected' : 'not selected'}`"
                :aria-pressed="selectedDecoration === option.id"
              >
                {{ option.emoji }}
              </button>
            </div>
          </div>

          <div class="decoration-mode-toggle">
            <label>
              <input
                type="checkbox"
                v-model="mouseDecoratingMode"
                aria-label="Toggle mouse decoration mode"
              />
              <span>Mouse Decoration Mode ({{ mouseDecoratingMode ? 'ON' : 'OFF' }})</span>
            </label>
          </div>

          <div class="decoration-count" role="status" aria-live="polite">
            Decorations added: {{ decorations.length }}
          </div>
        </div>

        <button
          class="next-button"
          @click="completeBaking"
          aria-label="Complete your cookie creation"
        >
          Finish! 🎉
        </button>
      </section>

      <!-- Completion Screen -->
      <section v-if="currentStage === 4" class="stage-section completion-section" aria-label="Completion">
        <h2>🎉 Your Cookie is Complete! 🎉</h2>
        
        <div class="final-cookie">
          <div class="cookie-display">
            <div class="cookie-base-large">🍪</div>
            <div
              v-for="(deco, index) in decorations"
              :key="index"
              class="decoration-large"
              :style="{ left: deco.x + '%', top: deco.y + '%' }"
            >
              {{ deco.emoji }}
            </div>
          </div>
        </div>

        <div class="completion-stats">
          <div class="stat">
            <span class="stat-label">Ingredients Used:</span>
            <span class="stat-value">{{ selectedIngredients.length }}</span>
          </div>
          <div class="stat">
            <span class="stat-label">Mixing Effort:</span>
            <span class="stat-value">{{ mixCount }} clicks</span>
          </div>
          <div class="stat">
            <span class="stat-label">Decorations:</span>
            <span class="stat-value">{{ decorations.length }}</span>
          </div>
        </div>

        <div class="completion-message">
          <p>You created an amazing cookie! Share your creation or bake another one.</p>
        </div>

        <button
          class="next-button"
          @click="resetGame"
          aria-label="Bake another cookie"
        >
          Bake Another Cookie! 🍪
        </button>
      </section>
    </div>
  </q-page>
</template>

<script>
export default {
  name: 'PageCookieBakingGame',
  data() {
    return {
      currentStage: 0,
      stages: ['Ingredients', 'Mixing', 'Baking', 'Decorating', 'Complete'],
      
      // Stage 1: Ingredients
      ingredients: [
        { id: 'flour', name: 'Flour', emoji: '🌾', description: 'The base' },
        { id: 'sugar', name: 'Sugar', emoji: '🍬', description: 'Sweet!' },
        { id: 'butter', name: 'Butter', emoji: '🧈', description: 'Rich & creamy' },
        { id: 'eggs', name: 'Eggs', emoji: '🥚', description: 'Binding agent' },
        { id: 'chocolate', name: 'Chocolate Chips', emoji: '🍫', description: 'Delicious!' },
        { id: 'vanilla', name: 'Vanilla', emoji: '🌸', description: 'Aromatic' }
      ],
      selectedIngredients: [],
      
      // Stage 2: Mixing
      mixCount: 0,
      mixingTarget: 20,
      mixingParticles: [],
      
      // Stage 3: Baking
      bakingProgress: 0,
      bakingInterval: null,
      
      // Stage 4: Decorating
      decorationOptions: [
        { id: 'sprinkles', name: 'Sprinkles', emoji: '⭐' },
        { id: 'frosting', name: 'Frosting', emoji: '🍦' },
        { id: 'hearts', name: 'Hearts', emoji: '❤️' },
        { id: 'stars', name: 'Stars', emoji: '✨' },
        { id: 'cherries', name: 'Cherries', emoji: '🍒' }
      ],
      selectedDecoration: 'sprinkles',
      decorations: [],
      mouseDecoratingMode: true,
      decorationPreview: null,
      lastDecorationTime: 0,
      decorationThrottle: 100, // milliseconds between decorations
      sprinkleColor: '#FFD700', // Gold
      icingColor: '#FF69B4' // Hot pink
    };
  },
  computed: {
    mixingProgress() {
      return Math.min((this.mixCount / this.mixingTarget) * 100, 100);
    }
  },
  mounted() {
    // Prevent body scroll
    document.body.style.overflow = 'hidden';
  },
  beforeUnmount() {
    if (this.bakingInterval) {
      clearInterval(this.bakingInterval);
    }
    document.body.style.overflow = 'auto';
  },
  methods: {
    toggleIngredient(ingredientId) {
      const index = this.selectedIngredients.indexOf(ingredientId);
      if (index > -1) {
        this.selectedIngredients.splice(index, 1);
      } else {
        this.selectedIngredients.push(ingredientId);
      }
    },
    
    nextStage() {
      if (this.currentStage === 1 && this.mixCount < this.mixingTarget) {
        return;
      }
      if (this.currentStage === 2 && this.bakingProgress < 100) {
        return;
      }
      
      if (this.currentStage === 1) {
        this.stopMixing();
      }
      if (this.currentStage === 2) {
        this.stopBaking();
      }
      
      this.currentStage += 1;
      
      if (this.currentStage === 2) {
        this.startMixing();
      } else if (this.currentStage === 3) {
        this.startBaking();
      }
    },
    
    // Mixing Stage Methods
    startMixing() {
      this.mixCount = 0;
      this.mixingParticles = [];
    },
    
    stopMixing() {
      this.mixingParticles = [];
    },
    
    addMixClick() {
      if (this.mixCount < this.mixingTarget) {
        this.mixCount += 1;
        this.createMixingParticles();
      }
    },
    
    handleMouseMove(event) {
      if (this.mixCount < this.mixingTarget) {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        
        if (Math.random() > 0.7) {
          this.createParticleAt(x, y);
        }
      }
    },
    
    resetMixing() {
      // Optional: could add hover-out behavior
    },
    
    createMixingParticles() {
      const ingredientEmojis = this.selectedIngredients.map(id => {
        const ingredient = this.ingredients.find(i => i.id === id);
        return ingredient ? ingredient.emoji : '🍪';
      });
      
      for (let i = 0; i < 3; i++) {
        const emoji = ingredientEmojis[Math.floor(Math.random() * ingredientEmojis.length)];
        this.mixingParticles.push({
          x: Math.random() * 100,
          y: Math.random() * 100,
          emoji: emoji
        });
      }
      
      if (this.mixingParticles.length > 30) {
        this.mixingParticles.shift();
      }
    },
    
    createParticleAt(x, y) {
      const ingredientEmojis = this.selectedIngredients.map(id => {
        const ingredient = this.ingredients.find(i => i.id === id);
        return ingredient ? ingredient.emoji : '🍪';
      });
      
      const emoji = ingredientEmojis[Math.floor(Math.random() * ingredientEmojis.length)];
      this.mixingParticles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 20,
        emoji: emoji
      });
      
      if (this.mixingParticles.length > 30) {
        this.mixingParticles.shift();
      }
    },
    
    // Baking Stage Methods
    startBaking() {
      this.bakingProgress = 0;
      this.bakingInterval = setInterval(() => {
        if (this.bakingProgress < 100) {
          this.bakingProgress += Math.random() * 3 + 1;
          if (this.bakingProgress > 100) {
            this.bakingProgress = 100;
          }
        } else {
          clearInterval(this.bakingInterval);
        }
      }, 200);
    },
    
    stopBaking() {
      if (this.bakingInterval) {
        clearInterval(this.bakingInterval);
      }
    },
    
    // Decorating Stage Methods
    selectDecoration(decorationId) {
      this.selectedDecoration = decorationId;
    },
    
    handleDecorationMouseMove(event) {
      if (!this.mouseDecoratingMode) {
        this.decorationPreview = null;
        return;
      }

      const rect = event.currentTarget.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      
      // Determine color based on selected decoration
      let color = this.selectedDecoration === 'sprinkles' ? this.sprinkleColor : this.icingColor;
      
      // Show preview
      this.decorationPreview = {
        x: x,
        y: y,
        emoji: this.decorationOptions.find(d => d.id === this.selectedDecoration).emoji,
        color: color
      };
      
      // Add decoration with throttling
      const now = Date.now();
      if (now - this.lastDecorationTime > this.decorationThrottle) {
        if (this.decorations.length < 30) {
          this.decorations.push({
            x: x + (Math.random() - 0.5) * 8,
            y: y + (Math.random() - 0.5) * 8,
            emoji: this.decorationPreview.emoji,
            color: color
          });
          this.lastDecorationTime = now;
        }
      }
    },
    
    stopDecorating() {
      this.decorationPreview = null;
    },
    
    addDecoration() {
      if (this.decorations.length < 30) {
        let color = this.selectedDecoration === 'sprinkles' ? this.sprinkleColor : this.icingColor;
        this.decorations.push({
          x: Math.random() * 80 + 10,
          y: Math.random() * 80 + 10,
          emoji: this.decorationOptions.find(d => d.id === this.selectedDecoration).emoji,
          color: color
        });
      }
    },
    
    // Completion
    completeBaking() {
      this.currentStage = 4;
    },
    
    resetGame() {
      this.currentStage = 0;
      this.selectedIngredients = [];
      this.mixCount = 0;
      this.bakingProgress = 0;
      this.decorations = [];
      this.selectedDecoration = 'sprinkles';
      this.mixingParticles = [];
      this.decorationPreview = null;
      this.lastDecorationTime = 0;
      this.mouseDecoratingMode = true;
      this.sprinkleColor = '#FFD700';
      this.icingColor = '#FF69B4';
    }
  }
};
</script>

<style scoped lang="scss">
.cookie-baking-game {
  background: linear-gradient(135deg, #ffd89b 0%, #19547b 100%);
  min-height: 100vh;
  padding: 30px 20px;
  overflow-y: auto;
}

.page-header {
  text-align: center;
  color: white;
  margin-bottom: 30px;

  h1 {
    font-size: 2.5em;
    margin: 0;
    font-weight: bold;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
  }

  .subtitle {
    font-size: 1.1em;
    margin: 10px 0 0 0;
    opacity: 0.95;
  }
}

.game-container {
  max-width: 900px;
  margin: 0 auto;
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
  padding: 40px;
  min-height: 600px;
}

.stage-indicator {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-bottom: 40px;
}

.stage-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #e0e0e0;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;

  &.active {
    background: #ffd89b;
    width: 16px;
    height: 16px;
    box-shadow: 0 0 10px rgba(255, 216, 155, 0.5);
  }

  &.completed {
    background: #4caf50;
  }
}

.stage-section {
  animation: fadeIn 0.5s ease-out;

  h2 {
    color: #19547b;
    font-size: 1.8em;
    margin-bottom: 10px;
    text-align: center;
  }

  .stage-description {
    text-align: center;
    color: #666;
    margin-bottom: 30px;
    font-size: 1.05em;
  }
}

// Stage 1: Ingredients
.ingredients-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 15px;
  margin-bottom: 30px;

  @media (max-width: 600px) {
    grid-template-columns: repeat(2, 1fr);
  }
}

.ingredient-card {
  background: #f8f9fa;
  border: 3px solid #e0e0e0;
  border-radius: 15px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.3s ease;
  text-align: center;
  font-family: inherit;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  min-height: 140px;
  justify-content: center;

  &:hover {
    border-color: #ffd89b;
    background: #fffbf0;
    transform: translateY(-5px);
  }

  &:focus-visible {
    outline: 3px solid #19547b;
    outline-offset: 2px;
  }

  &.selected {
    background: linear-gradient(135deg, #ffd89b 0%, #ffb347 100%);
    border-color: #ff9800;
    color: white;
    box-shadow: 0 8px 20px rgba(255, 152, 0, 0.3);
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
}

.ingredient-emoji {
  font-size: 2.5em;
}

.ingredient-name {
  font-weight: bold;
  font-size: 1em;
}

.ingredient-description {
  font-size: 0.85em;
  opacity: 0.8;
}

.selected-ingredients {
  text-align: center;
  margin-bottom: 20px;
  min-height: 30px;

  .hint {
    color: #999;
    font-style: italic;
  }

  .selected-count {
    color: #4caf50;
    font-weight: bold;
  }
}

// Stage 2: Mixing
.mixing-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
  margin-bottom: 30px;
}

.mixing-bowl {
  width: 250px;
  height: 250px;
  position: relative;
  cursor: pointer;
  border-radius: 50%;
  background: linear-gradient(135deg, #f5deb3 0%, #daa520 100%);
  box-shadow: inset 0 10px 30px rgba(0, 0, 0, 0.2), 0 10px 30px rgba(0, 0, 0, 0.2);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  outline: none;

  &:hover {
    transform: scale(1.05);
  }

  &:focus-visible {
    outline: 3px solid #19547b;
    outline-offset: 4px;
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
}

.bowl-content {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.particle {
  position: absolute;
  font-size: 1.5em;
  animation: float 0.6s ease-out forwards;
  pointer-events: none;
}

.bowl-shape {
  position: absolute;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  border: 3px solid rgba(0, 0, 0, 0.1);
  pointer-events: none;
}

.mixing-progress {
  width: 100%;
  max-width: 300px;
}

.progress-label {
  text-align: center;
  font-weight: bold;
  color: #19547b;
  margin-bottom: 10px;
}

.progress-bar {
  width: 100%;
  height: 20px;
  background: #e0e0e0;
  border-radius: 10px;
  overflow: hidden;
  border: 2px solid #19547b;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #ffd89b 0%, #ff9800 100%);
  transition: width 0.3s ease;
}

.progress-text {
  text-align: center;
  margin-top: 10px;
  color: #666;
  font-weight: bold;
}

// Stage 3: Baking
.baking-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
  margin-bottom: 30px;
}

.oven {
  width: 280px;
  height: 280px;
  background: linear-gradient(135deg, #333 0%, #555 100%);
  border-radius: 20px;
  padding: 20px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4), inset 0 2px 5px rgba(255, 255, 255, 0.1);
  position: relative;
}

.oven-window {
  width: 100%;
  height: 180px;
  background: #1a1a1a;
  border-radius: 10px;
  overflow: hidden;
  position: relative;
  border: 3px solid #222;
  display: flex;
  align-items: center;
  justify-content: center;
}

.baking-cookies {
  display: flex;
  gap: 20px;
  justify-content: center;
  align-items: center;
  font-size: 3em;
  animation: bake 1s ease-in-out infinite;

  &.done {
    animation: none;
  }
}

.cookie {
  display: inline-block;
}

.oven-glow {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle, rgba(255, 152, 0, 0.3) 0%, transparent 70%);
  pointer-events: none;
  transition: opacity 0.3s ease;
}

.oven-door {
  width: 100%;
  height: 80px;
  background: linear-gradient(135deg, #444 0%, #222 100%);
  border-radius: 0 0 10px 10px;
  margin-top: 10px;
  border: 2px solid #111;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    width: 8px;
    height: 8px;
    background: #666;
    border-radius: 50%;
    right: 20px;
    top: 50%;
    transform: translateY(-50%);
  }
}

.baking-progress {
  width: 100%;
  max-width: 300px;
}

.baking-complete {
  text-align: center;
  font-size: 1.3em;
  color: #ff9800;
  font-weight: bold;
  animation: pulse 0.6s ease-in-out;
}

// Stage 4: Decorating
.decorating-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 30px;
  margin-bottom: 30px;
}

.color-picker-section {
  display: flex;
  gap: 30px;
  justify-content: center;
  flex-wrap: wrap;
  width: 100%;
}

.color-picker-group {
  display: flex;
  align-items: center;
  gap: 12px;

  label {
    font-weight: bold;
    color: #19547b;
    white-space: nowrap;
  }

  input[type="color"] {
    width: 50px;
    height: 50px;
    border: 3px solid #e0e0e0;
    border-radius: 8px;
    cursor: pointer;
    transition: all 0.2s ease;

    &:hover {
      border-color: #ffd89b;
      box-shadow: 0 2px 8px rgba(255, 152, 0, 0.2);
    }

    &:focus-visible {
      outline: 3px solid #19547b;
      outline-offset: 2px;
    }
  }
}

.color-preview {
  display: inline-block;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  border: 2px solid #999;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.decoration-canvas {
  width: 280px;
  height: 280px;
  background: linear-gradient(135deg, #f5deb3 0%, #daa520 100%);
  border-radius: 50%;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  position: relative;
  overflow: hidden;
  cursor: pointer;
  outline: none;
  transition: all 0.2s ease;

  &:hover {
    transform: scale(1.05);
  }

  &:focus-visible {
    outline: 3px solid #19547b;
    outline-offset: 4px;
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
}

.cookie-canvas {
  width: 100%;
  height: 100%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  outline: none;
}

.cookie-base {
  font-size: 5em;
  z-index: 1;
}

.decoration {
  position: absolute;
  font-size: 1.5em;
  animation: popIn 0.4s ease-out;
  pointer-events: none;
}

.decoration-preview {
  position: absolute;
  font-size: 1.5em;
  opacity: 0.5;
  pointer-events: none;
  animation: pulse 0.6s ease-in-out infinite;
}

.decoration-options {
  width: 100%;
  text-align: center;
}

.decoration-label {
  font-weight: bold;
  color: #19547b;
  margin-bottom: 15px;
}

.decoration-buttons {
  display: flex;
  justify-content: center;
  gap: 10px;
  flex-wrap: wrap;
}

.decoration-option {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  border: 3px solid #e0e0e0;
  background: white;
  font-size: 1.5em;
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: inherit;

  &:hover {
    border-color: #ffd89b;
    transform: scale(1.1);
  }

  &:focus-visible {
    outline: 3px solid #19547b;
    outline-offset: 2px;
  }

  &.active {
    background: linear-gradient(135deg, #ffd89b 0%, #ffb347 100%);
    border-color: #ff9800;
    box-shadow: 0 4px 12px rgba(255, 152, 0, 0.3);
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
}

.decoration-count {
  margin-top: 15px;
  color: #666;
  font-weight: bold;
}

.decoration-mode-toggle {
  margin-top: 15px;
  text-align: center;

  label {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    cursor: pointer;
    color: #19547b;
    font-weight: 500;
    user-select: none;

    input[type="checkbox"] {
      width: 18px;
      height: 18px;
      cursor: pointer;
      accent-color: #ff9800;
    }

    &:hover {
      color: #ff9800;
    }
  }
}

// Completion Screen
.completion-section {
  text-align: center;

  h2 {
    font-size: 2.2em;
    color: #ff9800;
    margin-bottom: 30px;
  }
}

.final-cookie {
  margin-bottom: 40px;
}

.cookie-display {
  width: 300px;
  height: 300px;
  background: linear-gradient(135deg, #f5deb3 0%, #daa520 100%);
  border-radius: 50%;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
  margin: 0 auto;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: spin 3s linear infinite;
}

.cookie-base-large {
  font-size: 8em;
  z-index: 1;
}

.decoration-large {
  position: absolute;
  font-size: 2em;
  pointer-events: none;
}

.completion-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 20px;
  margin-bottom: 30px;
  max-width: 500px;
  margin-left: auto;
  margin-right: auto;
}

.stat {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 12px;
  border: 2px solid #e0e0e0;
}

.stat-label {
  display: block;
  color: #666;
  font-size: 0.9em;
  margin-bottom: 8px;
}

.stat-value {
  display: block;
  color: #ff9800;
  font-size: 1.8em;
  font-weight: bold;
}

.completion-message {
  margin-bottom: 30px;
  color: #666;
  font-size: 1.05em;
}

// Common Buttons
.next-button {
  background: linear-gradient(135deg, #ffd89b 0%, #ff9800 100%);
  color: white;
  border: none;
  padding: 15px 40px;
  border-radius: 50px;
  font-size: 1.1em;
  font-weight: bold;
  cursor: pointer;
  transition: all 0.3s ease;
  font-family: inherit;
  box-shadow: 0 8px 20px rgba(255, 152, 0, 0.3);
  display: block;
  margin: 0 auto;

  &:hover:not(:disabled) {
    transform: translateY(-3px);
    box-shadow: 0 12px 30px rgba(255, 152, 0, 0.4);
  }

  &:active:not(:disabled) {
    transform: translateY(-1px);
  }

  &:focus-visible {
    outline: 3px solid #19547b;
    outline-offset: 2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover:not(:disabled) {
      transform: none;
    }

    &:active:not(:disabled) {
      transform: none;
    }
  }
}

// Animations
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes float {
  0% {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translateY(-30px) scale(0.5);
  }
}

@keyframes bake {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

@keyframes popIn {
  0% {
    opacity: 0;
    transform: scale(0.3);
  }
  100% {
    opacity: 1;
    transform: scale(1);
  }
}

@keyframes pulse {
  0%, 100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.1);
  }
}

@keyframes spin {
  from {
    transform: rotateZ(0deg);
  }
  to {
    transform: rotateZ(360deg);
  }
}
</style>
