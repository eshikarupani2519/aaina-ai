const AURA_TAGS = [
  "Inspired",
  "Calm",
  "Overwhelmed",
  "Anxious",
  "Tired",
  "Focused",
];

const POSITIVE = ["Inspired", "Calm", "Focused"];
const NEGATIVE = ["Overwhelmed", "Anxious"];

function analyzeMoodText(text) {
  const trimmed = (text || "").trim();
  if (!trimmed) {
    return { wordCount: 0, sentiment: "Neutral", sentimentScore: 0, keywords: [] };
  }

  const words = trimmed.toLowerCase().match(/[a-z']+/g) || [];

  const positiveWords = [
    "calm", "happy", "grateful", "peaceful", "hopeful", "joy", "good",
    "better", "relaxed", "content", "excited", "proud", "inspired", "clear",
  ];
  const negativeWords = [
    "anxious", "tired", "overwhelmed", "sad", "stressed", "worried", "afraid",
    "lonely", "angry", "frustrated", "exhausted", "heavy", "numb", "stuck",
  ];

  let score = 0;
  const hits = [];
  for (const word of words) {
    if (positiveWords.includes(word)) {
      score += 1;
      hits.push(word);
    } else if (negativeWords.includes(word)) {
      score -= 1;
      hits.push(word);
    }
  }

  const normalized = Math.max(-1, Math.min(1, score / Math.max(3, hits.length * 2)));
  const sentiment =
    normalized > 0.15 ? "Positive" : normalized < -0.15 ? "Negative" : "Neutral";

  return {
    wordCount: words.length,
    sentiment,
    sentimentScore: Math.round(Math.abs(normalized) * 100),
    keywords: [...new Set(hits)].slice(0, 5),
  };
}

function suggestAuraTag(text) {
  const lower = (text || "").toLowerCase();
  if (/calm|peace|rest|breath/.test(lower)) return "Calm";
  if (/idea|inspired|create|excited/.test(lower)) return "Inspired";
  if (/focus|work|deep|study/.test(lower)) return "Focused";
  if (/anx|worry|panic|nervous/.test(lower)) return "Anxious";
  if (/overwhelm|too much|pressure/.test(lower)) return "Overwhelmed";
  if (/tired|exhaust|sleep|drain/.test(lower)) return "Tired";
  return null;
}

export { AURA_TAGS, POSITIVE, NEGATIVE, analyzeMoodText, suggestAuraTag };
