/**
 * Movie Review Studio — AI Critical Reflection & Essay Evaluation Service
 * Uses Gemini API (via coreGeminiClient) when configured, with a deterministic offline rubric fallback.
 */
import { callGeminiApi, robustJsonParse, DEFAULT_MODEL, isCurrentUiEnglish } from './coreGeminiClient.js';

const STOP_WORDS = new Set([
  'the', 'and', 'that', 'this', 'with', 'from', 'your', 'about', 'into', 'when',
  'what', 'which', 'their', 'there', 'they', 'them', 'have', 'been', 'will', 'would',
  'could', 'should', 'more', 'most', 'some', 'such', 'than', 'then', 'only', 'also',
  'very', 'just', 'like', 'make', 'makes', 'does', 'doing', 'over', 'other', 'because',
  'film', 'movie', 'story', 'character', 'characters', 'scene', 'scenes'
]);

function extractContentTokens(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
}

/**
 * Deterministic offline rubric evaluation when user has not entered a Gemini API Key.
 */
export function evaluateMovieEssayOffline({ prompt, userAnswer, isEn = isCurrentUiEnglish() }) {
  const answer = String(userAnswer || '').trim();
  const words = answer ? answer.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const answerTokens = new Set(extractContentTokens(answer));

  const keyPoints = Array.isArray(prompt?.keyPoints) ? prompt.keyPoints : [];
  const matchedPoints = [];
  const missedPoints = [];

  for (const kp of keyPoints) {
    const kpTokens = extractContentTokens(kp.en);
    const hits = kpTokens.filter((t) => answerTokens.has(t)).length;
    const ratio = kpTokens.length > 0 ? hits / kpTokens.length : 0;
    if (ratio >= 0.18 || hits >= 2) {
      matchedPoints.push(isEn ? kp.en : (kp.vi || kp.en));
    } else {
      missedPoints.push(isEn ? kp.en : (kp.vi || kp.en));
    }
  }

  const coverageRatio = keyPoints.length > 0 ? matchedPoints.length / keyPoints.length : 0.5;
  const minWords = prompt?.minWords || 60;
  const lengthRatio = Math.min(1, wordCount / minWords);

  const academicConnectors = /\b(however|therefore|consequently|whereas|furthermore|moreover|although|because|specifically|for instance|for example|in contrast|ultimately|conversely|nonetheless)\b/gi;
  const connectorHits = (answer.match(academicConnectors) || []).length;

  const comprehensionScore = Math.max(2, Math.min(9.5, Number((3.5 + coverageRatio * 5.5 + lengthRatio * 0.5).toFixed(1))));
  const criticalThinkingScore = Math.max(2, Math.min(9.5, Number((3.5 + lengthRatio * 3.5 + Math.min(2, connectorHits * 0.7)).toFixed(1))));
  const academicExpressionScore = Math.max(2, Math.min(9.5, Number((4.0 + lengthRatio * 3.0 + Math.min(2, connectorHits * 0.6)).toFixed(1))));
  const overallScore = Number(((comprehensionScore + criticalThinkingScore + academicExpressionScore) / 3).toFixed(1));

  const summaryFeedback = isEn
    ? `Offline rubric check completed (${wordCount} words). You addressed ${matchedPoints.length} of ${keyPoints.length} core analytical points about the film. Compare your response with the model answer below or add your Gemini API Key in Settings for full personalized AI examiner coaching.`
    : `Đã hoàn tất chấm sơ bộ ngoại tuyến (${wordCount} từ). Bạn đã chạm được ${matchedPoints.length}/${keyPoints.length} luận điểm cốt lõi về bộ phim. Hãy đối chiếu với bài mẫu bên dưới hoặc cấu hình Gemini API Key trong Cài đặt để nhận phân tích chi tiết từ AI Examiner.`;

  return {
    mode: 'offline',
    overallScore,
    comprehensionScore,
    criticalThinkingScore,
    academicExpressionScore,
    summaryFeedback,
    strengths: matchedPoints.length > 0
      ? matchedPoints
      : [
          isEn
            ? 'You articulated an initial critical perspective in your own words.'
            : 'Bạn đã chủ động diễn đạt quan điểm phân tích phim bằng ngôn ngữ của mình.'
        ],
    missedConcepts: missedPoints,
    upgradedVersion: prompt?.modelAnswerEn || ''
  };
}

/**
 * Evaluates a viewer's open-ended critical reflection essay using Gemini AI,
 * falling back seamlessly to offline rubric scoring if no API key is configured.
 */
export async function evaluateMovieEssay({
  movie,
  prompt,
  userAnswer,
  apiKey,
  model = DEFAULT_MODEL,
  isEn = isCurrentUiEnglish()
}) {
  const trimmed = String(userAnswer || '').trim();
  if (!trimmed) {
    throw new Error(isEn ? 'Please write your critical reflection before submitting.' : 'Vui lòng viết câu trả lời trước khi nộp bài.');
  }

  if (!apiKey || !String(apiKey).trim()) {
    return evaluateMovieEssayOffline({ prompt, userAnswer: trimmed, isEn });
  }

  const keyPointsText = (prompt?.keyPoints || []).map((kp, i) => `${i + 1}. ${kp.en}`).join('\n');
  const feedbackLangInstruction = isEn
    ? 'Write ALL feedback fields strictly in clear, encouraging Academic English. Do NOT include any Vietnamese.'
    : 'Write summaryFeedback, strengths, and missedConcepts in clear, insightful Vietnamese (keeping film terms in English where natural). Keep upgradedVersion in C1/C2 Academic English.';

  const systemPrompt = `You are a senior IELTS Writing Examiner and Film Criticism Coach evaluating a learner's critical reflection on "${movie.title}" (${movie.year}), directed by ${movie.director}.

${feedbackLangInstruction}

Evaluate the learner's response against the prompt and key analytical ideas on a 0-10 scale (1 decimal place):
- comprehensionScore: Did they accurately grasp the film's themes, symbolism, or cinematic craft without distortion?
- criticalThinkingScore: Did they connect cinematic details logically to broader societal or IELTS issues?
- academicExpressionScore: Clarity, cohesion, and C1/C2 lexical precision.

Return ONLY valid JSON matching this exact schema:
{
  "overallScore": 8.0,
  "comprehensionScore": 8.5,
  "criticalThinkingScore": 8.0,
  "academicExpressionScore": 7.5,
  "summaryFeedback": "2-3 concise, high-value sentences evaluating the response.",
  "strengths": ["Specific strength 1", "Specific strength 2"],
  "missedConcepts": ["Any missing or underdeveloped analytical angle, or empty array if all covered"],
  "upgradedVersion": "A polished C1-C2 Academic English upgrade preserving the learner's own ideas (90-140 words)."
}`;

  const userPrompt = `FILM: ${movie.title} (${movie.year}) directed by ${movie.director}
QUESTION: ${prompt.promptEn}

KEY ANALYTICAL POINTS EXPECTED:
${keyPointsText}

LEARNER'S RESPONSE:
"""
${trimmed}
"""`;

  try {
    const response = await callGeminiApi({
      model,
      apiKey,
      body: {
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }]
          }
        ],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: 'application/json'
        }
      },
      cacheable: true
    });

    if (!response.ok) {
      return evaluateMovieEssayOffline({ prompt, userAnswer: trimmed, isEn });
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = robustJsonParse(rawText, null);

    if (!parsed || typeof parsed.overallScore !== 'number') {
      return evaluateMovieEssayOffline({ prompt, userAnswer: trimmed, isEn });
    }

    return {
      mode: 'ai',
      overallScore: Number(parsed.overallScore) || 7.0,
      comprehensionScore: Number(parsed.comprehensionScore) || 7.0,
      criticalThinkingScore: Number(parsed.criticalThinkingScore) || 7.0,
      academicExpressionScore: Number(parsed.academicExpressionScore) || 7.0,
      summaryFeedback: parsed.summaryFeedback || '',
      strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
      missedConcepts: Array.isArray(parsed.missedConcepts) ? parsed.missedConcepts : [],
      upgradedVersion: parsed.upgradedVersion || prompt?.modelAnswerEn || ''
    };
  } catch (err) {
    console.warn('[MovieReviewAI] Falling back to offline evaluation:', err);
    return evaluateMovieEssayOffline({ prompt, userAnswer: trimmed, isEn });
  }
}
