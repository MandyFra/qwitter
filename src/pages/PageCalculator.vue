<template>
  <div class="calculator-container">
    <div class="calculator">
      <div class="display">
        <input 
          v-model="display" 
          type="text" 
          class="display-input"
          readonly
        />
      </div>
      
      <div class="buttons-grid">
        <!-- Row 1 -->
        <button class="btn btn-function" @click="clear">AC</button>
        <button class="btn btn-function" @click="toggleSign">+/-</button>
        <button class="btn btn-function" @click="percent">%</button>
        <button class="btn btn-operator" @click="setOperator('÷')">÷</button>
        
        <!-- Row 2 -->
        <button class="btn btn-number" @click="appendNumber('7')">7</button>
        <button class="btn btn-number" @click="appendNumber('8')">8</button>
        <button class="btn btn-number" @click="appendNumber('9')">9</button>
        <button class="btn btn-operator" @click="setOperator('×')">×</button>
        
        <!-- Row 3 -->
        <button class="btn btn-number" @click="appendNumber('4')">4</button>
        <button class="btn btn-number" @click="appendNumber('5')">5</button>
        <button class="btn btn-number" @click="appendNumber('6')">6</button>
        <button class="btn btn-operator" @click="setOperator('-')">−</button>
        
        <!-- Row 4 -->
        <button class="btn btn-number" @click="appendNumber('1')">1</button>
        <button class="btn btn-number" @click="appendNumber('2')">2</button>
        <button class="btn btn-number" @click="appendNumber('3')">3</button>
        <button class="btn btn-operator" @click="setOperator('+')">+</button>
        
        <!-- Row 5 -->
        <button class="btn btn-number btn-zero" @click="appendNumber('0')">0</button>
        <button class="btn btn-number" @click="appendDecimal">.</button>
        <button class="btn btn-equals" @click="calculate">=</button>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'PageCalculator',
  data() {
    return {
      display: '0',
      currentValue: '0',
      previousValue: '',
      operator: null,
      shouldResetDisplay: false
    }
  },
  methods: {
    appendNumber(num) {
      if (this.shouldResetDisplay) {
        this.currentValue = num;
        this.shouldResetDisplay = false;
      } else {
        if (this.currentValue === '0' && num !== '0') {
          this.currentValue = num;
        } else if (this.currentValue !== '0' || num === '0') {
          this.currentValue += num;
        }
      }
      this.display = this.currentValue;
    },
    appendDecimal() {
      if (this.shouldResetDisplay) {
        this.currentValue = '0.';
        this.shouldResetDisplay = false;
      } else if (!this.currentValue.includes('.')) {
        this.currentValue += '.';
      }
      this.display = this.currentValue;
    },
    setOperator(op) {
      if (this.operator !== null && !this.shouldResetDisplay) {
        this.calculate();
      }
      this.previousValue = this.currentValue;
      this.operator = op;
      this.shouldResetDisplay = true;
    },
    calculate() {
      if (this.operator === null || this.shouldResetDisplay) {
        return;
      }
      
      const prev = parseFloat(this.previousValue);
      const current = parseFloat(this.currentValue);
      let result;
      
      switch (this.operator) {
        case '+':
          result = prev + current;
          break;
        case '-':
          result = prev - current;
          break;
        case '×':
          result = prev * current;
          break;
        case '÷':
          result = prev / current;
          break;
        default:
          return;
      }
      
      this.currentValue = result.toString();
      this.display = this.currentValue;
      this.operator = null;
      this.shouldResetDisplay = true;
    },
    clear() {
      this.display = '0';
      this.currentValue = '0';
      this.previousValue = '';
      this.operator = null;
      this.shouldResetDisplay = false;
    },
    toggleSign() {
      const num = parseFloat(this.currentValue);
      this.currentValue = (num * -1).toString();
      this.display = this.currentValue;
    },
    percent() {
      const num = parseFloat(this.currentValue);
      this.currentValue = (num / 100).toString();
      this.display = this.currentValue;
    }
  }
}
</script>

<style scoped>
.calculator-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #ffc0cb 0%, #ffb6d9 100%);
  padding: 20px;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

.calculator {
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  border-radius: 30px;
  padding: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3), 
              inset 0 1px 0 rgba(255, 255, 255, 0.2);
  width: 100%;
  max-width: 320px;
}

.display {
  background: linear-gradient(135deg, #2d1b2e 0%, #1a0f1b 100%);
  border-radius: 15px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: inset 0 4px 8px rgba(0, 0, 0, 0.5);
}

.display-input {
  width: 100%;
  background: transparent;
  border: none;
  color: #00ff88;
  font-size: 2.5em;
  text-align: right;
  font-weight: 300;
  outline: none;
  font-family: 'Courier New', monospace;
  text-shadow: 0 0 10px rgba(0, 255, 136, 0.5);
}

.buttons-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.btn {
  padding: 20px;
  border: none;
  border-radius: 12px;
  font-size: 1.3em;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.btn:active {
  transform: scale(0.95);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
}

.btn-number {
  background: linear-gradient(135deg, #fff0f5 0%, #ffe4f0 100%);
  color: #ff1493;
}

.btn-number:hover {
  background: linear-gradient(135deg, #ffffff 0%, #fff5fa 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.btn-operator {
  background: linear-gradient(135deg, #ffb6d9 0%, #ff69b4 100%);
  color: white;
}

.btn-operator:hover {
  background: linear-gradient(135deg, #ffc0cb 0%, #ffb6d9 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.btn-function {
  background: linear-gradient(135deg, #ff85c0 0%, #ff1493 100%);
  color: white;
}

.btn-function:hover {
  background: linear-gradient(135deg, #ff99cc 0%, #ff3cb0 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.btn-equals {
  background: linear-gradient(135deg, #00ff88 0%, #00cc6a 100%);
  color: white;
  grid-column: span 1;
}

.btn-equals:hover {
  background: linear-gradient(135deg, #33ff99 0%, #00dd77 100%);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.15);
}

.btn-zero {
  grid-column: span 2;
}

@media (max-width: 480px) {
  .calculator {
    padding: 15px;
  }
  
  .btn {
    padding: 16px;
    font-size: 1.1em;
  }
  
  .display-input {
    font-size: 2em;
  }
}
</style>
