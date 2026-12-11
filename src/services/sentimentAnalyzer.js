/**
 * Sentiment Analysis Service
 * 
 * This service provides sentiment analysis for qweets using a simple
 * lexicon-based approach combined with pattern matching.
 * 
 * Returns sentiment object with:
 * - label: 'positive', 'negative', or 'neutral'
 * - score: confidence score between 0 and 1
 */

// Positive words and their weights
const POSITIVE_WORDS = {
  'love': 2, 'amazing': 2, 'awesome': 2, 'great': 1.5, 'good': 1.5,
  'excellent': 2, 'fantastic': 2, 'wonderful': 2, 'beautiful': 1.5,
  'happy': 2, 'joy': 2, 'joyful': 2, 'glad': 1.5, 'delighted': 2,
  'perfect': 2, 'brilliant': 2, 'superb': 2, 'outstanding': 2,
  'best': 1.5, 'better': 1, 'good': 1.5, 'nice': 1, 'cool': 1,
  'awesome': 2, 'incredible': 2, 'wonderful': 2, 'fantastic': 2,
  'brilliant': 2, 'fabulous': 2, 'marvelous': 2, 'terrific': 2,
  'splendid': 2, 'magnificent': 2, 'gorgeous': 1.5, 'stunning': 1.5,
  'impressed': 1.5, 'impressed': 1.5, 'impressed': 1.5, 'love': 2,
  'adore': 2, 'cherish': 1.5, 'treasure': 1.5, 'blessed': 1.5,
  'grateful': 1.5, 'thankful': 1.5, 'appreciate': 1, 'thanks': 1,
  'thank': 1, 'success': 1.5, 'successful': 1.5, 'win': 1.5, 'won': 1.5,
  'victory': 1.5, 'triumph': 1.5, 'celebrate': 1.5, 'celebration': 1.5,
  'exciting': 1.5, 'excited': 1.5, 'thrilled': 2, 'proud': 1.5,
  'proud': 1.5, 'confidence': 1, 'confident': 1, 'hope': 1, 'hopeful': 1,
  'optimistic': 1, 'positive': 1, 'bright': 1, 'brilliant': 2
}

// Negative words and their weights
const NEGATIVE_WORDS = {
  'hate': 2, 'horrible': 2, 'awful': 2, 'bad': 1.5, 'terrible': 2,
  'disgusting': 2, 'ugly': 1.5, 'sad': 1.5, 'sadness': 1.5, 'depressed': 2,
  'depression': 2, 'angry': 2, 'anger': 2, 'furious': 2, 'mad': 1.5,
  'worst': 2, 'worse': 1, 'poor': 1, 'stupid': 2, 'dumb': 2,
  'idiot': 2, 'fool': 1.5, 'foolish': 1.5, 'ridiculous': 1.5, 'absurd': 1.5,
  'pathetic': 2, 'pathetic': 2, 'pathetic': 2, 'pathetic': 2, 'pathetic': 2,
  'disgusted': 2, 'disgusting': 2, 'gross': 1.5, 'nasty': 1.5, 'vile': 2,
  'evil': 2, 'wicked': 1.5, 'cruel': 1.5, 'mean': 1.5, 'rude': 1.5,
  'disrespectful': 1.5, 'disrespect': 1.5, 'insult': 1.5, 'insulting': 1.5,
  'offensive': 1.5, 'offended': 1.5, 'hurt': 1, 'pain': 1, 'painful': 1,
  'suffer': 1.5, 'suffering': 1.5, 'miserable': 2, 'misery': 2, 'unhappy': 1.5,
  'disappointed': 1.5, 'disappointment': 1.5, 'disappoint': 1.5, 'fail': 1,
  'failure': 1, 'failed': 1, 'lose': 1, 'lost': 1, 'loss': 1,
  'scared': 1.5, 'fear': 1.5, 'afraid': 1.5, 'terrified': 2, 'terror': 2,
  'panic': 1.5, 'anxious': 1, 'anxiety': 1, 'worried': 1, 'worry': 1,
  'concern': 0.5, 'concerned': 0.5, 'problem': 0.5, 'problems': 0.5,
  'issue': 0.5, 'issues': 0.5, 'trouble': 1, 'troubled': 1, 'difficult': 0.5,
  'hard': 0.5, 'impossible': 1, 'can\'t': 0.5, 'cannot': 0.5, 'won\'t': 0.5,
  'wont': 0.5, 'never': 0.5, 'no': 0.5, 'nope': 0.5, 'nah': 0.5
}

// Intensifiers that amplify sentiment
const INTENSIFIERS = {
  'very': 1.5, 'extremely': 1.5, 'incredibly': 1.5, 'absolutely': 1.5,
  'totally': 1.5, 'completely': 1.5, 'utterly': 1.5, 'so': 1.3,
  'really': 1.3, 'quite': 1.2, 'rather': 1.2, 'pretty': 1.2,
  'super': 1.5, 'mega': 1.5, 'ultra': 1.5, 'hyper': 1.5
}

// Negation words that flip sentiment
const NEGATIONS = ['not', 'no', 'never', 'neither', 'nobody', 'nothing', 'nowhere', 'isn\'t', 'aren\'t', 'wasn\'t', 'weren\'t', 'hasn\'t', 'haven\'t', 'hadn\'t', 'doesn\'t', 'don\'t', 'didn\'t', 'won\'t', 'wouldn\'t', 'shan\'t', 'shouldn\'t', 'can\'t', 'couldn\'t', 'mustn\'t', 'mightn\'t']

/**
 * Tokenize text into words
 * @param {string} text - Text to tokenize
 * @returns {Array<string>} Array of lowercase words
 */
function tokenize(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s']/g, ' ')
    .split(/\s+/)
    .filter(word => word.length > 0)
}

/**
 * Check if a word is a negation
 * @param {string} word - Word to check
 * @returns {boolean}
 */
function isNegation(word) {
  return NEGATIONS.includes(word)
}

/**
 * Check if a word is an intensifier
 * @param {string} word - Word to check
 * @returns {number} Multiplier (1 if not an intensifier)
 */
function getIntensifier(word) {
  return INTENSIFIERS[word] || 1
}

/**
 * Get sentiment score for a word
 * @param {string} word - Word to analyze
 * @returns {number} Sentiment score (-2 to 2)
 */
function getWordSentiment(word) {
  if (POSITIVE_WORDS[word]) {
    return POSITIVE_WORDS[word]
  }
  if (NEGATIVE_WORDS[word]) {
    return -NEGATIVE_WORDS[word]
  }
  return 0
}

/**
 * Analyze sentiment of text
 * @param {string} text - Text to analyze
 * @returns {Object} Sentiment analysis result
 */
export function analyzeSentiment(text) {
  if (!text || typeof text !== 'string' || text.trim().length === 0) {
    return {
      label: 'neutral',
      score: 0,
      confidence: 0
    }
  }

  const words = tokenize(text)
  let sentimentScore = 0
  let wordCount = 0

  for (let i = 0; i < words.length; i++) {
    const word = words[i]
    const prevWord = i > 0 ? words[i - 1] : null
    const prevPrevWord = i > 1 ? words[i - 2] : null

    let wordScore = getWordSentiment(word)

    if (wordScore !== 0) {
      // Apply intensifier if previous word is an intensifier
      const intensifier = getIntensifier(prevWord)
      wordScore *= intensifier

      // Check for negation in the previous 2 words
      if (isNegation(prevWord) || isNegation(prevPrevWord)) {
        wordScore *= -0.5 // Flip and reduce intensity
      }

      sentimentScore += wordScore
      wordCount++
    }
  }

  // Normalize score
  const normalizedScore = wordCount > 0 ? sentimentScore / wordCount : 0
  const clampedScore = Math.max(-1, Math.min(1, normalizedScore))

  // Determine label and confidence
  let label = 'neutral'
  let confidence = 0

  if (clampedScore > 0.1) {
    label = 'positive'
    confidence = Math.min(1, clampedScore)
  } else if (clampedScore < -0.1) {
    label = 'negative'
    confidence = Math.min(1, Math.abs(clampedScore))
  } else {
    label = 'neutral'
    confidence = 0
  }

  return {
    label,
    score: clampedScore,
    confidence,
    wordCount
  }
}

/**
 * Get sentiment emoji based on label
 * @param {string} label - Sentiment label
 * @returns {string} Emoji representation
 */
export function getSentimentEmoji(label) {
  const emojiMap = {
    positive: '😊',
    negative: '😞',
    neutral: '😐'
  }
  return emojiMap[label] || '😐'
}

/**
 * Get sentiment color for UI display
 * @param {string} label - Sentiment label
 * @returns {string} Color name for Quasar
 */
export function getSentimentColor(label) {
  const colorMap = {
    positive: 'positive',
    negative: 'negative',
    neutral: 'grey'
  }
  return colorMap[label] || 'grey'
}

/**
 * Get sentiment icon for UI display
 * @param {string} label - Sentiment label
 * @returns {string} Icon name for Quasar
 */
export function getSentimentIcon(label) {
  const iconMap = {
    positive: 'fas fa-smile',
    negative: 'fas fa-frown',
    neutral: 'fas fa-meh'
  }
  return iconMap[label] || 'fas fa-meh'
}

export default {
  analyzeSentiment,
  getSentimentEmoji,
  getSentimentColor,
  getSentimentIcon
}
