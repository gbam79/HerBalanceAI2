import { GoogleGenAI, Type } from "@google/genai";
import { supabase } from '../lib/supabase';
import { 
  UserProfile, 
  CycleLog, 
  SymptomLog, 
  Recommendation, 
  CalendarDay, 
  AnalysisResult 
} from '../types';
import { saveRecommendations, saveCalendar } from './recommendations';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

/**
 * Gathers all relevant health data for a user.
 */
export const fetchLatestUserHealthData = async (userId: string) => {
  try {
    const [profileRes, cycleRes, symptomRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).single(),
      supabase.from('cycle_logs').select('*').eq('user_id', userId).order('period_start_date', { ascending: false }).limit(1).single(),
      supabase.from('symptom_logs').select('*').eq('user_id', userId).order('log_date', { ascending: false }).limit(1).single()
    ]);

    if (profileRes.error) throw profileRes.error;
    
    return {
      profile: profileRes.data as UserProfile,
      cycle: cycleRes.data as CycleLog | null,
      symptoms: symptomRes.data as SymptomLog | null,
      error: null
    };
  } catch (error: any) {
    return { profile: null, cycle: null, symptoms: null, error: error.message };
  }
};

/**
 * Generates AI recommendations based on user health data.
 */
export const generateAIRecommendations = async (userId: string): Promise<{ data: AnalysisResult | null; error: string | null }> => {
  try {
    const { profile, cycle, symptoms, error: dataError } = await fetchLatestUserHealthData(userId);
    if (dataError) throw new Error(dataError);
    if (!profile) throw new Error("Profile not found");

    const isPro = profile.is_pro;
    const language = profile.language || 'en';

    const prompt = `
      You are a senior hormonal health expert and nutritionist specializing in the female cycle.
      Analyze the following user data and provide a structured JSON response.
      
      USER DATA:
      - Age: ${profile.age}
      - Language: ${language}
      - Cycle Length: ${profile.cycle_length} days
      - Current Day of Cycle: ${cycle?.current_day_of_cycle || 'Unknown'}
      - Current Phase: ${cycle?.current_phase || 'Unknown'}
      - Latest Symptoms: ${symptoms?.symptoms?.join(', ') || 'None'}
      - Latest Notes: ${symptoms?.notes || 'None'}
      - Plan Type: ${isPro ? 'PRO' : 'FREE'}

      REQUIREMENTS:
      1. Provide a personalized hormonal insight.
      2. List 2-3 possible causes for the current symptoms in this phase.
      3. Provide recommendations for supplements, herbs, foods, and lifestyle.
      4. Generate a 28-day cycle calendar guide.
      
      FREE VS PRO LOGIC:
      - If Plan Type is FREE: 
        - Provide only 1 supplement, 1 herb, and 2 food recommendations.
        - Provide only the first 7 days of the cycle calendar.
      - If Plan Type is PRO:
        - Provide full recommendations (3+ items per category).
        - Provide the full 28-day cycle calendar.

      RESPONSE FORMAT (JSON):
      {
        "insight": "string",
        "possible_causes": ["string"],
        "recommendations": {
          "supplements": [{"name": "string", "benefit": "string", "timing": "string"}],
          "herbs": [{"name": "string", "benefit": "string", "use": "string", "caution": "string"}],
          "foods": [{"name": "string", "benefit": "string", "phase": "string"}],
          "lifestyle": ["string"]
        },
        "cycle_calendar": [
          {"day": number, "phase": "string", "focus": "string", "tips": ["string"]}
        ]
      }

      The response must be in ${language}.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            insight: { type: Type.STRING },
            possible_causes: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendations: {
              type: Type.OBJECT,
              properties: {
                supplements: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      benefit: { type: Type.STRING },
                      timing: { type: Type.STRING }
                    }
                  }
                },
                herbs: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      benefit: { type: Type.STRING },
                      use: { type: Type.STRING },
                      caution: { type: Type.STRING }
                    }
                  }
                },
                foods: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      name: { type: Type.STRING },
                      benefit: { type: Type.STRING },
                      phase: { type: Type.STRING }
                    }
                  }
                },
                lifestyle: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            },
            cycle_calendar: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  day: { type: Type.INTEGER },
                  phase: { type: Type.STRING },
                  focus: { type: Type.STRING },
                  tips: { type: Type.ARRAY, items: { type: Type.STRING } }
                }
              }
            }
          }
        }
      }
    });

    const result = JSON.parse(response.text) as AnalysisResult;
    return { data: result, error: null };
  } catch (error: any) {
    console.error("AI Generation Error:", error);
    return { data: null, error: error.message };
  }
};

/**
 * Orchestrates the full refresh flow.
 */
export const refreshUserRecommendations = async (userId: string) => {
  try {
    // 1. Generate AI recommendations
    const { data: aiResult, error: aiError } = await generateAIRecommendations(userId);
    if (aiError) throw new Error(aiError);
    if (!aiResult) throw new Error("No AI result generated");

    // 2. Save recommendations
    const { error: recError } = await saveRecommendations({
      user_id: userId,
      log_date: new Date().toISOString().split('T')[0],
      insight: aiResult.insight,
      possible_causes: aiResult.possible_causes,
      supplements: aiResult.recommendations.supplements,
      herbs: aiResult.recommendations.herbs,
      foods: aiResult.recommendations.foods,
      lifestyle: aiResult.recommendations.lifestyle
    });
    if (recError) throw new Error(recError);

    // 3. Save cycle calendar
    const { error: calError } = await saveCalendar(userId, aiResult.cycle_calendar);
    if (calError) throw new Error(calError);

    return { success: true, error: null };
  } catch (error: any) {
    console.error("Refresh Flow Error:", error);
    return { success: false, error: error.message };
  }
};
