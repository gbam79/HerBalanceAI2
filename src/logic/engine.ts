/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import { CyclePhase, AnalysisResult, SymptomLog, UserProfile, MasterRecommendation } from "../types";
import { SYMPTOMS_DATA, SUPPLEMENTS, HERBS, FOODS, PHASE_ADVICE } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export function calculateCyclePhase(lastPeriodDate: string, cycleLength: number = 28): { phase: CyclePhase; day: number } {
  const lastDate = new Date(lastPeriodDate);
  const today = new Date();
  const diffTime = Math.abs(today.getTime() - lastDate.getTime());
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) % cycleLength;

  if (diffDays < 5) return { phase: 'menstrual', day: diffDays + 1 };
  if (diffDays < 13) return { phase: 'follicular', day: diffDays + 1 };
  if (diffDays < 16) return { phase: 'ovulation', day: diffDays + 1 };
  return { phase: 'luteal', day: diffDays + 1 };
}

export function getRuleBasedRecommendations(symptoms: string[], phase: CyclePhase, isPro: boolean, cycleLength: number = 28): AnalysisResult {
  const limit = isPro ? 10 : 3;

  const scoreMap = new Map<string, number>();

  // Helper to add scores
  const addScore = (items: MasterRecommendation[], weight: number) => {
    items.forEach(item => {
      const current = scoreMap.get(item.name) || 0;
      scoreMap.set(item.name, current + weight);
    });
  };

  // Score based on symptoms
  symptoms.forEach(symptomId => {
    const symptom = SYMPTOMS_DATA.find(s => s.id === symptomId);
    if (!symptom) return;

    addScore(SUPPLEMENTS.filter(s => s.symptoms.includes(symptomId)), symptom.weight);
    addScore(HERBS.filter(h => h.symptoms.includes(symptomId)), symptom.weight * 1.5);
    addScore(FOODS.filter(f => f.symptoms.includes(symptomId)), symptom.weight * 0.5);
  });

  // Filter and sort
  const getTop = (list: MasterRecommendation[]) => {
    return list
      .map(item => ({ ...item, score: scoreMap.get(item.name) || 0 }))
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(i => ({
        name: i.name,
        benefit: i.benefits.join(', '),
      }));
  };

  // Generate fallback calendar
  const cycle_calendar = Array.from({ length: cycleLength }, (_, i) => {
    const day = i + 1;
    let dayPhase: CyclePhase = 'luteal';
    if (day <= 5) dayPhase = 'menstrual';
    else if (day <= 13) dayPhase = 'follicular';
    else if (day <= 16) dayPhase = 'ovulation';

    return {
      day,
      phase: dayPhase,
      focus: `Day ${day} of your ${dayPhase} phase`,
      tips: ["Stay hydrated", "Listen to your body"]
    };
  });

  return {
    insight: `You are currently in the ${phase} phase. Focus on ${PHASE_ADVICE[phase]?.advice.toLowerCase() || 'balance'}`,
    possible_causes: ["Hormonal fluctuations related to current phase"],
    recommendations: {
      supplements: getTop(SUPPLEMENTS),
      herbs: getTop(HERBS),
      foods: getTop(FOODS),
      lifestyle: [PHASE_ADVICE[phase]?.advice || 'Maintain a healthy routine'],
    },
    cycle_calendar,
    cycle_phase: phase,
  };
}

export async function getAIAnalysis(
  profile: UserProfile,
  logs: SymptomLog[],
  currentPhase: CyclePhase,
  dayOfCycle: number
): Promise<AnalysisResult> {
  const recentLogs = logs.slice(-7);
  const symptomsText = recentLogs.map(l => `${l.log_date}: ${l.symptoms.join(', ')}`).join('\n');

  const prompt = `
    You are a health assistant specialized in female hormonal health for women who menstruate.
    Your role is to analyze user data and generate personalized hormonal insights, natural recommendations, and a cycle-based monthly calendar.

    LANGUAGE: ${profile.language} (Respond fully in this language)
    TONE: supportive, empathetic, feminine and calming, clear and simple.

    USER DATA:
    - Name: ${profile.full_name}
    - Age: ${profile.age}
    - Cycle Phase: ${currentPhase}
    - Day of Cycle: ${dayOfCycle}
    - Cycle Length: ${profile.cycle_length}
    - Recent Symptoms:
    ${symptomsText}

    CALENDAR RULES:
    Generate a full calendar based on cycle_length (${profile.cycle_length}).
    Phases:
    - Days 1–5 → Menstrual
    - Days 6–13 → Follicular
    - Days 14–16 → Ovulation
    - Days 17–cycle_end → Luteal

    Each day must include:
    - phase
    - short focus message
    - 2–3 actionable tips

    PHASE GUIDANCE:
    - Menstrual: rest, recovery, iron-rich foods, warm teas
    - Follicular: energy rising, fresh foods, detox support, light exercise
    - Ovulation: peak energy, social, communication, balanced meals
    - Luteal: calm routines, magnesium support, reduce stress

    SYMPTOM MAPPING:
    - Anxiety → magnesium, chamomile, banana
    - Bloating → fennel, ginger
    - Cramps → magnesium, omega 3
    - Acne → zinc, greens
    - Fatigue → iron, lentils

    HERBAL KNOWLEDGE:
    - Vitex → hormone regulation
    - Ashwagandha → stress
    - Chamomile → calming
    - Maca → energy
    - Milk thistle → liver detox

    FOOD KNOWLEDGE:
    - Flaxseed → hormone balance
    - Avocado → healthy fats
    - Broccoli → estrogen metabolism
    - Spinach → iron
    - Dark chocolate → mood

    SAFETY RULES:
    - Do NOT diagnose diseases
    - Do NOT prescribe medication
    - Always keep suggestions general
    - Add gentle caution when needed

    OUTPUT FORMAT (STRICT JSON):
    {
      "insight": "...",
      "possible_causes": ["...", "..."],
      "recommendations": {
        "supplements": [
          { "name": "...", "benefit": "...", "timing": "..." }
        ],
        "herbs": [
          { "name": "...", "benefit": "...", "use": "...", "caution": "..." }
        ],
        "foods": [
          { "name": "...", "benefit": "...", "phase": "..." }
        ],
        "lifestyle": [ "..." ]
      },
      "cycle_calendar": [
        {
          "day": 1,
          "phase": "menstrual",
          "focus": "...",
          "tips": ["...", "..."]
        }
      ]
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");
    return result as AnalysisResult;
  } catch (error) {
    console.error("AI Analysis failed:", error);
    // Fallback to rule-based
    return getRuleBasedRecommendations(
      recentLogs.reduce((acc, l) => [...acc, ...l.symptoms], [] as string[]),
      currentPhase,
      profile.is_pro,
      profile.cycle_length
    );
  }
}
