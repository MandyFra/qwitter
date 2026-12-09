<template>
  <div class="calculator-container">
    <div class="calculator-wrapper">
      <div class="calculator-header">
        <h1 class="calculator-title">✨ Cozy Calculator</h1>
      </div>
      
      <div class="calculator-display">
        <div class="display-value">{{ displayValue }}</div>
      </div>

      <div class="calculator-buttons">
        <!-- Row 1: Clear and Operations -->
        <button class="btn btn-clear" @click="clear">C</button>
        <button class="btn btn-delete" @click="deleteLast">⌫</button>
        <button class="btn btn-operator" @click="setOperator('÷')">÷</button>
        <button class="btn btn-operator" @click="setOperator('×')">×</button>

        <!-- Row 2 -->
        <button class="btn btn-number" @click="appendNumber('7')">7</button>
        <button class="btn btn-number" @click="appendNumber('8')">8</button>
        <button class="btn btn-number" @click="appendNumber('9')">9</button>
        <button class="btn btn-operator" @click="setOperator('-')">−</button>

        <!-- Row 3 -->
        <button class="btn btn-number" @click="appendNumber('4')">4</button>
        <button class="btn btn-number" @click="appendNumber('5')">5</button>
        <button class="btn btn-number" @click="appendNumber('6')">6</button>
        <button class="btn btn-operator" @click="setOperator('+')">+</button>

        <!-- Row 4 -->
        <button class="btn btn-number" @click="appendNumber('1')">1</button>
        <button class="btn btn-number" @click="appendNumber('2')">2</button>
        <button class="btn btn-number" @click="appendNumber('3')">3</button>
        <button class="btn btn-equals" @click="calculate" style="grid-row: span 2">=</button>

        <!-- Row 5 -->
        <button class="btn btn-number" @click="appendNumber('0')" style="grid-column: span 2">0</button>
        <button class="btn btn-number" @click="appendNumber('.')">.</button>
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
      previousValue: null,
      operator: null,
      waitingForNewValue: false
    }
  },
  computed: {
    displayValue() {
      return this.display
    }
  },
  methods: {
    appendNumber(num) {
      if (num === '.' && this.display.includes('.')) {
        return
      }
      
      if (this.waitingForNewValue) {
        this.display = num
        this.waitingForNewValue = false
      } else {
        this.display = this.display === '0' ? num : this.display + num
      }
    },
    
    setOperator(op) {
      if (this.operator !== null && !this.waitingForNewValue) {
        this.calculate()
      }
      
      this.previousValue = parseFloat(this.display)
      this.operator = op
      this.waitingForNewValue = true
    },
    
    calculate() {
      if (this.operator === null || this.previousValue === null) {
        return
      }
      
      const current = parseFloat(this.display)
      let result
      
      switch (this.operator) {
        case '+':
          result = this.previousValue + current
          break
        case '-':
          result = this.previousValue - current
          break
        case '×':
          result = this.previousValue * current
          break
        case '÷':
          result = this.previousValue / current
          break
        default:
          return
      }
      
      this.display = result.toString()
      this.previousValue = null
      this.operator = null
      this.waitingForNewValue = true
    },
    
    clear() {
      this.display = '0'
      this.previousValue = null
      this.operator = null
      this.waitingForNewValue = false
    },
    
    deleteLast() {
      if (this.display.length > 1) {
        this.display = this.display.slice(0, -1)
      } else {
        this.display = '0'
      }
    }
  }
}
</script>

<style scoped lang="scss">
.calculator-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #f0e6f6 0%, #e8d5f2 100%);
  padding: 20px;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

.calculator-wrapper {
  background: linear-gradient(135deg, #ffc0e0 0%, #ffb3d9 50%, #ffa8d0 100%);
  border-radius: 30px;
  padding: 30px;
  box-shadow: 
    0 20px 60px rgba(255, 105, 180, 0.3),
    0 0 40px rgba(255, 192, 224, 0.5),
    inset 0 1px 0 rgba(255, 255, 255, 0.8),
    inset 0 -2px 5px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 320px;
  backdrop-filter: blur(10px);
}

.calculator-header {
  text-align: center;
  margin-bottom: 25px;
}

.calculator-title {
  color: #fff;
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  letter-spacing: 1px;
}

.calculator-display {
  background: linear-gradient(135deg, #fff5f9 0%, #ffe8f3 100%);
  border-radius: 20px;
  padding: 20px;
  margin-bottom: 25px;
  box-shadow: 
    inset 0 4px 8px rgba(0, 0, 0, 0.08),
    inset 0 -2px 4px rgba(255, 255, 255, 0.6);
  border: 2px solid rgba(255, 255, 255, 0.5);
}

.display-value {
  font-size: 48px;
  font-weight: 700;
  color: #ff1493;
  text-align: right;
  word-wrap: break-word;
  word-break: break-all;
  min-height: 60px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.calculator-buttons {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px;
}

.btn {
  padding: 18px;
  border: none;
  border-radius: 16px;
  font-size: 20px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 
    0 8px 16px rgba(0, 0, 0, 0.15),
    inset 0 1px 0 rgba(255, 255, 255, 0.6);
  position: relative;
  overflow: hidden;

  &:active {
    transform: translateY(2px);
    box-shadow: 
      0 4px 8px rgba(0, 0, 0, 0.15),
      inset 0 1px 0 rgba(255, 255, 255, 0.6);
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: 
      0 12px 20px rgba(0, 0, 0, 0.2),
      inset 0 1px 0 rgba(255, 255, 255, 0.6);
  }
}

.btn-number {
  background: linear-gradient(135deg, #fff0f7 0%, #ffe8f3 100%);
  color: #ff1493;
  border: 2px solid rgba(255, 192, 224, 0.8);

  &:hover {
    background: linear-gradient(135deg, #fff5fa 0%, #fff0f7 100%);
  }

  &:active {
    background: linear-gradient(135deg, #ffe8f3 0%, #ffd9e8 100%);
  }
}

.btn-operator {
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  color: white;
  font-weight: 700;

  &:hover {
    background: linear-gradient(135deg, #ff7bc4 0%, #ff3aad 100%);
  }

  &:active {
    background: linear-gradient(135deg, #ff1493 0%, #e60a7a 100%);
  }
}

.btn-equals {
  background: linear-gradient(135deg, #ff69b4 0%, #ff1493 100%);
  color: white;
  font-weight: 700;
  grid-column: 4;

  &:hover {
    background: linear-gradient(135deg, #ff7bc4 0%, #ff3aad 100%);
  }

  &:active {
    background: linear-gradient(135deg, #ff1493 0%, #e60a7a 100%);
  }
}

.btn-clear {
  background: linear-gradient(135deg, #ff9ec5 0%, #ff7fb3 100%);
  color: white;
  font-weight: 700;

  &:hover {
    background: linear-gradient(135deg, #ffadd4 0%, #ff8fc2 100%);
  }

  &:active {
    background: linear-gradient(135deg, #ff7fb3 0%, #ff6fa3 100%);
  }
}

.btn-delete {
  background: linear-gradient(135deg, #ff9ec5 0%, #ff7fb3 100%);
  color: white;
  font-weight: 700;

  &:hover {
    background: linear-gradient(135deg, #ffadd4 0%, #ff8fc2 100%);
  }

  &:active {
    background: linear-gradient(135deg, #ff7fb3 0%, #ff6fa3 100%);
  }
}

@media (max-width: 480px) {
  .calculator-wrapper {
    padding: 20px;
  }

  .display-value {
    font-size: 36px;
    min-height: 50px;
  }

  .btn {
    padding: 14px;
    font-size: 18px;
  }

  .calculator-buttons {
    gap: 10px;
  }
}
</style>
