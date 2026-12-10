<template>
  <main class="cookie-maker-page">
    <header class="page-header">
      <h1>🍪 Cookie Maker Game</h1>
      <p class="subtitle">Select ingredients, mix them together, and bake your perfect cookie!</p>
    </header>

    <div class="game-container">
      <!-- Ingredient Selection Panel -->
      <section class="ingredients-panel" aria-labelledby="ingredients-heading">
        <h2 id="ingredients-heading">Select Your Ingredients</h2>
        <div class="ingredients-grid">
          <button
            v-for="ingredient in availableIngredients"
            :key="ingredient.id"
            :class="['ingredient-btn', { selected: selectedIngredients.includes(ingredient.id) }]"
            @click="toggleIngredient(ingredient.id)"
            :aria-pressed="selectedIngredients.includes(ingredient.id)"
            :aria-label="`${ingredient.name} - ${selectedIngredients.includes(ingredient.id) ? 'selected' : 'not selected'}`"
          >
            <span class="ingredient-icon">{{ ingredient.emoji }}</span>
            <span class="ingredient-name">{{ ingredient.name }}</span>
          </button>
        </div>
        <div class="ingredient-count" role="status" aria-live="polite">
          Selected: {{ selectedIngredients.length }} / {{ availableIngredients.length }}
        </div>
      </section>

      <!-- Mixing Bowl -->
      <section class="mixing-section" aria-labelledby="mixing-heading">
        <h2 id="mixing-heading">Mixing Bowl</h2>
        <div class="bowl-container">
          <div class="bowl">
            <div
              class="dough"
              :style="{ backgroundColor: calculateDoughColor() }"
              :aria-label="`Dough color: ${getDoughColorDescription()}`"
            >
              <div v-if="selectedIngredients.length > 0" class="dough-texture">
                <span v-for="(ingredient, idx) in selectedIngredients" :key="idx" class="ingredient-particle">
                  {{ getIngredientEmoji(ingredient) }}
                </span>
              </div>
              <div v-else class="empty-bowl-text">Add ingredients to start mixing</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Baking Controls -->
      <section class="baking-section" aria-labelledby="baking-heading">
        <h2 id="baking-heading">Baking</h2>
        <div class="control-buttons">
          <button
            class="btn btn-primary"
            @click="startBaking"
            :disabled="selectedIngredients.length === 0 || isBaking"
            :aria-busy="isBaking"
          >
            {{ isBaking ? 'Baking...' : 'Bake Cookie' }}
          </button>
          <button class="btn btn-secondary" @click="resetGame">
            Start Over
          </button>
        </div>
      </section>

      <!-- Oven Animation -->
      <section v-if="isBaking || bakingComplete" class="oven-section" aria-labelledby="oven-heading">
        <h2 id="oven-heading">Oven</h2>
        <div class="oven">
          <div class="oven-window">
            <div v-if="isBaking" class="baking-animation">
              <div class="cookie-baking" :style="{ backgroundColor: calculateBakingColor() }"></div>
              <div class="heat-waves"></div>
              <div role="status" aria-live="polite" class="sr-only">
                Baking in progress: {{ bakingProgress }}%
              </div>
            </div>
            <div v-else-if="bakingComplete" class="final-cookie">
              <div class="cookie-final" :style="{ backgroundColor: calculateFinalCookieColor() }">
                <div class="cookie-shine"></div>
                <div class="cookie-details">
                  <span v-for="(ingredient, idx) in selectedIngredients" :key="idx" class="cookie-topping">
                    {{ getIngredientEmoji(ingredient) }}
                  </span>
                </div>
              </div>
              <div class="completion-message" role="status" aria-live="polite">
                <p>🎉 Your cookie is ready!</p>
                <p class="cookie-stats">
                  Made with {{ selectedIngredients.length }} ingredient{{ selectedIngredients.length !== 1 ? 's' : '' }}
                </p>
              </div>
            </div>
          </div>
          <div class="oven-door"></div>
        </div>
      </section>
    </div>
  </main>
</template>

<script>
export default {
  name: 'CookieMaker',
  data() {
    return {
      selectedIngredients: [],
      isBaking: false,
      bakingComplete: false,
      bakingProgress: 0,
      bakingTimer: null,
      availableIngredients: [
        { id: 'flour', name: 'Flour', emoji: '🌾', color: '#F5DEB3' },
        { id: 'sugar', name: 'Sugar', emoji: '🍬', color: '#FFE4B5' },
        { id: 'butter', name: 'Butter', emoji: '🧈', color: '#FFD700' },
        { id: 'eggs', name: 'Eggs', emoji: '🥚', color: '#FFFACD' },
        { id: 'chocolate', name: 'Chocolate Chips', emoji: '🍫', color: '#8B4513' },
        { id: 'nuts', name: 'Nuts', emoji: '🥜', color: '#CD853F' },
        { id: 'sprinkles', name: 'Sprinkles', emoji: '✨', color: '#FF69B4' }
      ]
    };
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
    getIngredientEmoji(ingredientId) {
      const ingredient = this.availableIngredients.find(i => i.id === ingredientId);
      return ingredient ? ingredient.emoji : '';
    },
    getIngredientColor(ingredientId) {
      const ingredient = this.availableIngredients.find(i => i.id === ingredientId);
      return ingredient ? ingredient.color : '#CCCCCC';
    },
    calculateDoughColor() {
      if (this.selectedIngredients.length === 0) {
        return '#F0F0F0';
      }

      // Get colors of selected ingredients and blend them
      const colors = this.selectedIngredients.map(id => this.getIngredientColor(id));
      return this.blendColors(colors);
    },
    calculateBakingColor() {
      // Gradually darken as baking progresses
      const baseColor = this.calculateDoughColor();
      const darkening = Math.floor((this.bakingProgress / 100) * 40);
      return this.darkenColor(baseColor, darkening);
    },
    calculateFinalCookieColor() {
      // Final baked color - darker and more golden
      const baseColor = this.calculateDoughColor();
      return this.darkenColor(baseColor, 50);
    },
    blendColors(colors) {
      if (colors.length === 0) return '#F0F0F0';

      let r = 0, g = 0, b = 0;

      colors.forEach(color => {
        const hex = color.replace('#', '');
        r += parseInt(hex.substring(0, 2), 16);
        g += parseInt(hex.substring(2, 4), 16);
        b += parseInt(hex.substring(4, 6), 16);
      });

      r = Math.floor(r / colors.length);
      g = Math.floor(g / colors.length);
      b = Math.floor(b / colors.length);

      return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    },
    darkenColor(color, amount) {
      const hex = color.replace('#', '');
      let r = parseInt(hex.substring(0, 2), 16);
      let g = parseInt(hex.substring(2, 4), 16);
      let b = parseInt(hex.substring(4, 6), 16);

      r = Math.max(0, r - amount);
      g = Math.max(0, g - amount);
      b = Math.max(0, b - amount);

      return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
    },
    getDoughColorDescription() {
      if (this.selectedIngredients.length === 0) return 'empty';
      const ingredientNames = this.selectedIngredients
        .map(id => this.availableIngredients.find(i => i.id === id)?.name)
        .join(', ');
      return `mixed dough with ${ingredientNames}`;
    },
    startBaking() {
      if (this.selectedIngredients.length === 0) return;

      this.isBaking = true;
      this.bakingComplete = false;
      this.bakingProgress = 0;

      const bakingDuration = 3000; // 3 seconds
      const interval = 50; // Update every 50ms
      const increment = (interval / bakingDuration) * 100;

      this.bakingTimer = setInterval(() => {
        this.bakingProgress += increment;

        if (this.bakingProgress >= 100) {
          this.bakingProgress = 100;
          clearInterval(this.bakingTimer);
          this.isBaking = false;
          this.bakingComplete = true;
        }
      }, interval);
    },
    resetGame() {
      this.selectedIngredients = [];
      this.isBaking = false;
      this.bakingComplete = false;
      this.bakingProgress = 0;
      if (this.bakingTimer) {
        clearInterval(this.bakingTimer);
      }
    }
  },
  beforeDestroy() {
    if (this.bakingTimer) {
      clearInterval(this.bakingTimer);
    }
  }
};
</script>

<style scoped>
.cookie-maker-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #fff8dc 0%, #ffe4b5 100%);
  padding: 2rem 1rem;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.page-header {
  text-align: center;
  margin-bottom: 2rem;
}

.page-header h1 {
  font-size: 2.5rem;
  color: #8B4513;
  margin: 0 0 0.5rem 0;
  font-weight: 700;
}

.subtitle {
  font-size: 1.1rem;
  color: #654321;
  margin: 0;
}

.game-container {
  max-width: 1000px;
  margin: 0 auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 2rem;
}

/* Ingredients Panel */
.ingredients-panel {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.ingredients-panel h2 {
  color: #8B4513;
  margin-top: 0;
  font-size: 1.5rem;
}

.ingredients-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1rem;
  margin-bottom: 1rem;
}

.ingredient-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  border: 3px solid #DEB887;
  border-radius: 8px;
  background: #FFF8DC;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 1rem;
  font-weight: 600;
  color: #654321;
  min-height: 100px;
}

.ingredient-btn:hover {
  background: #FFE4B5;
  border-color: #CD853F;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
}

.ingredient-btn:focus-visible {
  outline: 3px solid #FF6B6B;
  outline-offset: 2px;
}

.ingredient-btn.selected {
  background: #FFD700;
  border-color: #FF8C00;
  box-shadow: 0 0 0 4px rgba(255, 140, 0, 0.3);
}

.ingredient-icon {
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

.ingredient-name {
  font-size: 0.9rem;
}

.ingredient-count {
  text-align: center;
  color: #654321;
  font-weight: 600;
  padding: 0.5rem;
  background: #FFF8DC;
  border-radius: 6px;
}

/* Mixing Section */
.mixing-section {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
}

.mixing-section h2 {
  color: #8B4513;
  margin-top: 0;
  font-size: 1.5rem;
}

.bowl-container {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 300px;
}

.bowl {
  width: 200px;
  height: 200px;
  border: 8px solid #8B4513;
  border-radius: 0 0 100px 100px;
  background: linear-gradient(135deg, #F5DEB3 0%, #DEB887 100%);
  position: relative;
  box-shadow: inset 0 4px 8px rgba(0, 0, 0, 0.2), 0 4px 8px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.dough {
  width: 100%;
  height: 100%;
  border-radius: 0 0 92px 92px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  transition: background-color 0.3s ease;
  position: relative;
}

.dough-texture {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  height: 100%;
  padding: 1rem;
}

.ingredient-particle {
  font-size: 1.5rem;
  animation: float 3s ease-in-out infinite;
}

.ingredient-particle:nth-child(1) { animation-delay: 0s; }
.ingredient-particle:nth-child(2) { animation-delay: 0.3s; }
.ingredient-particle:nth-child(3) { animation-delay: 0.6s; }
.ingredient-particle:nth-child(4) { animation-delay: 0.9s; }
.ingredient-particle:nth-child(5) { animation-delay: 1.2s; }
.ingredient-particle:nth-child(6) { animation-delay: 1.5s; }
.ingredient-particle:nth-child(7) { animation-delay: 1.8s; }

@keyframes float {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
}

.empty-bowl-text {
  color: #999;
  font-size: 0.9rem;
  text-align: center;
}

/* Baking Section */
.baking-section {
  grid-column: 1 / -1;
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.baking-section h2 {
  color: #8B4513;
  margin-top: 0;
  font-size: 1.5rem;
}

.control-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn {
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  min-width: 150px;
}

.btn:focus-visible {
  outline: 3px solid #FF6B6B;
  outline-offset: 2px;
}

.btn-primary {
  background: #FF8C00;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #FF7700;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

.btn-primary:disabled {
  background: #CCC;
  cursor: not-allowed;
  opacity: 0.6;
}

.btn-secondary {
  background: #DEB887;
  color: #654321;
}

.btn-secondary:hover {
  background: #CD853F;
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
}

/* Oven Section */
.oven-section {
  grid-column: 1 / -1;
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.oven-section h2 {
  color: #8B4513;
  margin-top: 0;
  font-size: 1.5rem;
}

.oven {
  background: linear-gradient(135deg, #333 0%, #555 100%);
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: inset 0 4px 8px rgba(0, 0, 0, 0.5);
}

.oven-window {
  background: #222;
  border: 4px solid #111;
  border-radius: 8px;
  height: 300px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
}

.baking-animation {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  position: relative;
}

.cookie-baking {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  box-shadow: 0 0 20px rgba(255, 140, 0, 0.5);
  animation: bake-pulse 0.5s ease-in-out infinite;
}

@keyframes bake-pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.05); }
}

.heat-waves {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 60px;
  background: linear-gradient(to top, rgba(255, 140, 0, 0.3), transparent);
  animation: wave 1s ease-in-out infinite;
}

@keyframes wave {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-10px); }
}

.final-cookie {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1rem;
}

.cookie-final {
  width: 150px;
  height: 150px;
  border-radius: 50%;
  box-shadow: 0 8px 16px rgba(0, 0, 0, 0.3), inset -2px -2px 4px rgba(0, 0, 0, 0.2);
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: cookie-appear 0.5s ease-out;
}

@keyframes cookie-appear {
  0% {
    transform: scale(0.5);
    opacity: 0;
  }
  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.cookie-shine {
  position: absolute;
  top: 20%;
  left: 20%;
  width: 40px;
  height: 40px;
  background: radial-gradient(circle, rgba(255, 255, 255, 0.4), transparent);
  border-radius: 50%;
  pointer-events: none;
}

.cookie-details {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  height: 100%;
  padding: 1rem;
}

.cookie-topping {
  font-size: 1.5rem;
}

.completion-message {
  text-align: center;
  color: #FFD700;
  font-weight: 600;
}

.completion-message p {
  margin: 0.25rem 0;
}

.cookie-stats {
  font-size: 0.9rem;
  color: #FFA500;
}

.oven-door {
  height: 20px;
  background: linear-gradient(to bottom, #444, #222);
  border-radius: 0 0 8px 8px;
  margin-top: 0.5rem;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}

/* Responsive Design */
@media (max-width: 768px) {
  .game-container {
    grid-template-columns: 1fr;
    gap: 1.5rem;
  }

  .page-header h1 {
    font-size: 2rem;
  }

  .ingredients-grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .ingredient-btn {
    min-height: 80px;
    padding: 0.75rem;
  }

  .ingredient-icon {
    font-size: 1.5rem;
  }

  .ingredient-name {
    font-size: 0.8rem;
  }

  .bowl-container {
    min-height: 250px;
  }

  .bowl {
    width: 150px;
    height: 150px;
  }

  .control-buttons {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}

@media (max-width: 480px) {
  .cookie-maker-page {
    padding: 1rem 0.5rem;
  }

  .page-header h1 {
    font-size: 1.5rem;
  }

  .subtitle {
    font-size: 0.95rem;
  }

  .ingredients-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .ingredient-btn {
    min-height: 70px;
    padding: 0.5rem;
  }

  .ingredient-icon {
    font-size: 1.25rem;
  }

  .ingredient-name {
    font-size: 0.75rem;
  }

  .ingredients-panel,
  .mixing-section,
  .baking-section,
  .oven-section {
    padding: 1rem;
  }

  .mixing-section h2,
  .baking-section h2,
  .oven-section h2,
  .ingredients-panel h2 {
    font-size: 1.25rem;
  }

  .oven-window {
    height: 250px;
  }

  .cookie-final {
    width: 120px;
    height: 120px;
  }
}

/* Prefers Reduced Motion */
@media (prefers-reduced-motion: reduce) {
  .ingredient-btn,
  .btn,
  .dough,
  .ingredient-particle,
  .cookie-baking,
  .heat-waves,
  .cookie-final {
    animation: none !important;
    transition: none !important;
  }
}
</style>
