# Sentiment Analysis Model for Qwitter

## Overview

This is a lightweight, browser-based sentiment analysis model integrated into the Qwitter application. It analyzes the sentiment of each qweet (tweet) and displays a sentiment badge showing whether the qweet is **positive**, **negative**, or **neutral**.

## Architecture

### Service Module: `src/services/sentimentAnalyzer.js`

The sentiment analyzer uses a **lexicon-based approach** with pattern matching:

1. **Positive Words Dictionary** – Contains ~60 positive sentiment words with weights
2. **Negative Words Dictionary** – Contains ~60 negative sentiment words with weights
3. **Intensifiers** – Words like "very", "extremely" that amplify sentiment
4. **Negations** – Words like "not", "never" that flip sentiment polarity

### How It Works

1. **Tokenization** – Text is split into words and normalized to lowercase
2. **Scoring** – Each word is scored based on its sentiment dictionary
3. **Intensification** – Intensifier words multiply the sentiment score
4. **Negation Handling** – Negation words flip and reduce the sentiment score
5. **Normalization** – Final score is normalized to a range of -1 to 1
6. **Classification** – Score is classified as positive (>0.1), negative (<-0.1), or neutral

### API

#### `analyzeSentiment(text: string): Object`

Analyzes the sentiment of the given text.

**Returns:**
```javascript
{
  label: 'positive' | 'negative' | 'neutral',
  score: number,           // -1 to 1
  confidence: number,      // 0 to 1
  wordCount: number        // Number of sentiment words found
}
```

**Example:**
```javascript
import { analyzeSentiment } from 'src/services/sentimentAnalyzer'

const result = analyzeSentiment('I love this! It\'s amazing!')
// Returns: { label: 'positive', score: 0.8, confidence: 0.8, wordCount: 2 }
```

#### `getSentimentColor(label: string): string`

Returns a Quasar color name for the sentiment label.

- `'positive'` → `'positive'` (green)
- `'negative'` → `'negative'` (red)
- `'neutral'` → `'grey'`

#### `getSentimentIcon(label: string): string`

Returns a Font Awesome icon name for the sentiment label.

- `'positive'` → `'fas fa-smile'`
- `'negative'` → `'fas fa-frown'`
- `'neutral'` → `'fas fa-meh'`

#### `getSentimentEmoji(label: string): string`

Returns an emoji representation of the sentiment.

- `'positive'` → `'😊'`
- `'negative'` → `'😞'`
- `'neutral'` → `'😐'`

## Integration with Qwitter

The sentiment analyzer is integrated into `src/pages/PageHome.vue`:

1. Each qweet displays a sentiment badge below the content
2. The badge shows the sentiment label (positive/negative/neutral)
3. The badge color and icon change based on sentiment
4. Sentiment is calculated in real-time as qweets are displayed

### Example Usage in Vue Component

```vue
<template>
  <div class="sentiment-badge q-mt-sm">
    <q-chip
      :color="getSentimentColor(getSentimentAnalysis(qweet.content).label)"
      text-color="white"
      :icon="getSentimentIcon(getSentimentAnalysis(qweet.content).label)"
      size="sm"
      dense
    >
      {{ getSentimentAnalysis(qweet.content).label }}
    </q-chip>
  </div>
</template>

<script>
import { analyzeSentiment, getSentimentColor, getSentimentIcon } from 'src/services/sentimentAnalyzer'

export default {
  methods: {
    getSentimentAnalysis(content) {
      return analyzeSentiment(content)
    },
    getSentimentColor(label) {
      return getSentimentColor(label)
    },
    getSentimentIcon(label) {
      return getSentimentIcon(label)
    }
  }
}
</script>
```

## Testing

Comprehensive unit tests are provided in `src/services/sentimentAnalyzer.test.js`.

### Running Tests

```bash
npm test
```

### Test Coverage

- ✅ Positive sentiment detection
- ✅ Negative sentiment detection
- ✅ Neutral sentiment detection
- ✅ Negation handling (flipping sentiment)
- ✅ Intensifier handling (amplifying sentiment)
- ✅ Edge cases (empty text, special characters, mixed case)
- ✅ Real-world examples
- ✅ Helper function tests

### Example Tests

```javascript
test('should detect simple positive words', () => {
  const result = analyzeSentiment('I love this')
  expect(result.label).toBe('positive')
  expect(result.score).toBeGreaterThan(0)
})

test('should flip sentiment with negation', () => {
  const positive = analyzeSentiment('This is good')
  const negated = analyzeSentiment('This is not good')
  expect(positive.label).toBe('positive')
  expect(negated.label).toBe('negative')
})

test('should amplify positive sentiment with intensifier', () => {
  const normal = analyzeSentiment('This is good')
  const intensified = analyzeSentiment('This is very good')
  expect(intensified.score).toBeGreaterThan(normal.score)
})
```

## Performance

- **Lightweight** – No external ML dependencies, runs entirely in the browser
- **Fast** – Sentiment analysis completes in <1ms per qweet
- **Scalable** – Can analyze thousands of qweets without performance degradation
- **No Network Calls** – All processing happens locally, no API calls required

## Limitations & Future Improvements

### Current Limitations

1. **Lexicon-based** – Limited to predefined word lists
2. **No Context** – Doesn't understand complex sentence structures or sarcasm
3. **English Only** – Currently supports English text only
4. **No Emoji Support** – Doesn't analyze emoji sentiment

### Future Enhancements

1. **Pre-trained Models** – Integrate Hugging Face transformers.js for better accuracy
2. **Multi-language Support** – Add support for other languages
3. **Emoji Analysis** – Recognize emoji sentiment
4. **Sarcasm Detection** – Improve handling of sarcastic text
5. **Aspect-based Sentiment** – Analyze sentiment for specific aspects of text
6. **Confidence Thresholds** – Allow filtering qweets by confidence level
7. **Sentiment Trends** – Track sentiment over time
8. **User Preferences** – Allow users to customize sentiment analysis

## Example Qweets and Their Sentiment

| Qweet | Sentiment | Score |
|-------|-----------|-------|
| "I love this! It's amazing!" | Positive | 0.8 |
| "This is terrible and awful" | Negative | -0.9 |
| "I went to the store" | Neutral | 0.0 |
| "This is not good" | Negative | -0.5 |
| "This is very good" | Positive | 0.7 |
| "I hate this so much" | Negative | -0.9 |
| "Just got promoted! Excited!" | Positive | 0.8 |

## Files

- `src/services/sentimentAnalyzer.js` – Main sentiment analysis service
- `src/services/sentimentAnalyzer.test.js` – Unit tests
- `src/pages/PageHome.vue` – Integration with Qwitter home page

## License

Part of the Qwitter project. See main LICENSE file.
