/**
 * Tests for Sentiment Analyzer Service
 */

import {
  analyzeSentiment,
  getSentimentEmoji,
  getSentimentColor,
  getSentimentIcon
} from './sentimentAnalyzer'

describe('Sentiment Analyzer Service', () => {
  describe('analyzeSentiment', () => {
    describe('positive sentiment', () => {
      test('should detect simple positive words', () => {
        const result = analyzeSentiment('I love this')
        expect(result.label).toBe('positive')
        expect(result.score).toBeGreaterThan(0)
        expect(result.confidence).toBeGreaterThan(0)
      })

      test('should detect multiple positive words', () => {
        const result = analyzeSentiment('This is amazing and wonderful')
        expect(result.label).toBe('positive')
        expect(result.score).toBeGreaterThan(0.5)
      })

      test('should handle intensified positive sentiment', () => {
        const result = analyzeSentiment('This is very amazing')
        expect(result.label).toBe('positive')
        expect(result.score).toBeGreaterThan(0.3)
      })

      test('should detect happiness words', () => {
        const result = analyzeSentiment('I am so happy and joyful')
        expect(result.label).toBe('positive')
        expect(result.confidence).toBeGreaterThan(0.5)
      })

      test('should detect success words', () => {
        const result = analyzeSentiment('We won the victory')
        expect(result.label).toBe('positive')
      })
    })

    describe('negative sentiment', () => {
      test('should detect simple negative words', () => {
        const result = analyzeSentiment('I hate this')
        expect(result.label).toBe('negative')
        expect(result.score).toBeLessThan(0)
        expect(result.confidence).toBeGreaterThan(0)
      })

      test('should detect multiple negative words', () => {
        const result = analyzeSentiment('This is terrible and awful')
        expect(result.label).toBe('negative')
        expect(result.score).toBeLessThan(-0.5)
      })

      test('should handle intensified negative sentiment', () => {
        const result = analyzeSentiment('This is very bad')
        expect(result.label).toBe('negative')
        expect(result.score).toBeLessThan(-0.3)
      })

      test('should detect sadness words', () => {
        const result = analyzeSentiment('I am sad and depressed')
        expect(result.label).toBe('negative')
        expect(result.confidence).toBeGreaterThan(0.5)
      })

      test('should detect anger words', () => {
        const result = analyzeSentiment('I am furious and angry')
        expect(result.label).toBe('negative')
      })
    })

    describe('neutral sentiment', () => {
      test('should return neutral for empty text', () => {
        const result = analyzeSentiment('')
        expect(result.label).toBe('neutral')
        expect(result.score).toBe(0)
        expect(result.confidence).toBe(0)
      })

      test('should return neutral for whitespace only', () => {
        const result = analyzeSentiment('   ')
        expect(result.label).toBe('neutral')
      })

      test('should return neutral for text without sentiment words', () => {
        const result = analyzeSentiment('The cat sat on the mat')
        expect(result.label).toBe('neutral')
        expect(Math.abs(result.score)).toBeLessThan(0.1)
      })

      test('should return neutral for null input', () => {
        const result = analyzeSentiment(null)
        expect(result.label).toBe('neutral')
        expect(result.score).toBe(0)
      })

      test('should return neutral for undefined input', () => {
        const result = analyzeSentiment(undefined)
        expect(result.label).toBe('neutral')
        expect(result.score).toBe(0)
      })
    })

    describe('negation handling', () => {
      test('should flip sentiment with negation', () => {
        const positive = analyzeSentiment('This is good')
        const negated = analyzeSentiment('This is not good')
        expect(positive.label).toBe('positive')
        expect(negated.label).toBe('negative')
      })

      test('should handle "not" negation', () => {
        const result = analyzeSentiment('I do not love this')
        expect(result.label).toBe('negative')
      })

      test('should handle "never" negation', () => {
        const result = analyzeSentiment('I never liked this')
        expect(result.label).toBe('negative')
      })

      test('should handle "isn\'t" negation', () => {
        const result = analyzeSentiment('This isn\'t great')
        expect(result.label).toBe('negative')
      })
    })

    describe('intensifier handling', () => {
      test('should amplify positive sentiment with intensifier', () => {
        const normal = analyzeSentiment('This is good')
        const intensified = analyzeSentiment('This is very good')
        expect(intensified.score).toBeGreaterThan(normal.score)
      })

      test('should amplify negative sentiment with intensifier', () => {
        const normal = analyzeSentiment('This is bad')
        const intensified = analyzeSentiment('This is very bad')
        expect(Math.abs(intensified.score)).toBeGreaterThan(Math.abs(normal.score))
      })

      test('should handle multiple intensifiers', () => {
        const result = analyzeSentiment('This is extremely incredibly amazing')
        expect(result.label).toBe('positive')
        expect(result.score).toBeGreaterThan(0.5)
      })
    })

    describe('edge cases', () => {
      test('should handle mixed case', () => {
        const result = analyzeSentiment('I LOVE this')
        expect(result.label).toBe('positive')
      })

      test('should handle punctuation', () => {
        const result = analyzeSentiment('I love this! Really amazing.')
        expect(result.label).toBe('positive')
      })

      test('should handle special characters', () => {
        const result = analyzeSentiment('I love this!!! @#$%')
        expect(result.label).toBe('positive')
      })

      test('should handle very long text', () => {
        const longText = 'good '.repeat(100)
        const result = analyzeSentiment(longText)
        expect(result.label).toBe('positive')
      })

      test('should return confidence between 0 and 1', () => {
        const result = analyzeSentiment('I love this')
        expect(result.confidence).toBeGreaterThanOrEqual(0)
        expect(result.confidence).toBeLessThanOrEqual(1)
      })

      test('should return score between -1 and 1', () => {
        const result = analyzeSentiment('I love this')
        expect(result.score).toBeGreaterThanOrEqual(-1)
        expect(result.score).toBeLessThanOrEqual(1)
      })
    })

    describe('real-world examples', () => {
      test('should analyze a positive tweet', () => {
        const result = analyzeSentiment('Just got promoted! So excited and grateful for this amazing opportunity!')
        expect(result.label).toBe('positive')
        expect(result.confidence).toBeGreaterThan(0.5)
      })

      test('should analyze a negative tweet', () => {
        const result = analyzeSentiment('This is the worst day ever. I hate everything.')
        expect(result.label).toBe('negative')
        expect(result.confidence).toBeGreaterThan(0.5)
      })

      test('should analyze a neutral tweet', () => {
        const result = analyzeSentiment('I went to the store and bought milk.')
        expect(result.label).toBe('neutral')
      })

      test('should analyze a sarcastic tweet', () => {
        const result = analyzeSentiment('Oh great, another meeting')
        expect(result.label).toBe('negative')
      })
    })
  })

  describe('getSentimentEmoji', () => {
    test('should return smile emoji for positive', () => {
      expect(getSentimentEmoji('positive')).toBe('😊')
    })

    test('should return frown emoji for negative', () => {
      expect(getSentimentEmoji('negative')).toBe('😞')
    })

    test('should return neutral emoji for neutral', () => {
      expect(getSentimentEmoji('neutral')).toBe('😐')
    })

    test('should return neutral emoji for unknown', () => {
      expect(getSentimentEmoji('unknown')).toBe('😐')
    })
  })

  describe('getSentimentColor', () => {
    test('should return positive color for positive', () => {
      expect(getSentimentColor('positive')).toBe('positive')
    })

    test('should return negative color for negative', () => {
      expect(getSentimentColor('negative')).toBe('negative')
    })

    test('should return grey color for neutral', () => {
      expect(getSentimentColor('neutral')).toBe('grey')
    })

    test('should return grey color for unknown', () => {
      expect(getSentimentColor('unknown')).toBe('grey')
    })
  })

  describe('getSentimentIcon', () => {
    test('should return smile icon for positive', () => {
      expect(getSentimentIcon('positive')).toBe('fas fa-smile')
    })

    test('should return frown icon for negative', () => {
      expect(getSentimentIcon('negative')).toBe('fas fa-frown')
    })

    test('should return meh icon for neutral', () => {
      expect(getSentimentIcon('neutral')).toBe('fas fa-meh')
    })

    test('should return meh icon for unknown', () => {
      expect(getSentimentIcon('unknown')).toBe('fas fa-meh')
    })
  })
})
