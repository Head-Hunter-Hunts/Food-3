import { GoogleGenAI } from "@google/genai";
import { HealthData, HarvestedItem, DietPlan } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

function cleanJson(text: string): string {
  // Remove markdown code blocks if present
  return text.replace(/```json\n?|```/g, "").trim();
}

export async function harvestContext(input: string): Promise<Partial<HarvestedItem>> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Extract health/food data from this text: "${input}". 
    Return a JSON object with: title, value, source (UberEats/DoorDash/Grocery/Wearable), carbonFootprint (number), and optional macros object {protein: number, carbs: number, fat: number}.`,
    config: {
      responseMimeType: "application/json",
    }
  });

  try {
    return JSON.parse(cleanJson(response.text));
  } catch (e) {
    console.error("Failed to parse harvesting response", e);
    return {};
  }
}

export async function predictCravings(healthData: HealthData): Promise<string> {
  if (!healthData) return "";
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on this health data: ${JSON.stringify(healthData)}, predict a craving and offer a "Bio-Hack" alternative. 
    Keep it concise and motivating.`,
  });

  return response.text;
}

export async function generateDietPlan(healthData: HealthData): Promise<DietPlan> {
  if (!healthData) throw new Error("Health data is required");
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Generate a 24-hour personalized diet plan for a user with these bio-metrics: ${JSON.stringify(healthData)}.
    Consider:
    - Diet Type: ${healthData.dietType || 'Veg'}
    - Clinical Conditions: ${(healthData.conditions || []).join(', ')}
    - Avatar State: ${healthData.mood}
    
    Include:
    1. Breakfast, Lunch, Snack, Dinner recommendations.
    2. Macros for each meal.
    3. Clinical notes (e.g., "Low Glycemic" for Diabetes).
    4. An "Ojas Boost" (e.g., soaked almonds).
    
    Return as JSON matching the DietPlan interface.`,
    config: {
      responseMimeType: "application/json",
    }
  });

  try {
    return JSON.parse(cleanJson(response.text));
  } catch (e) {
    console.error("Failed to generate diet plan", e);
    throw e;
  }
}

export async function getClinicalNudge(healthData: HealthData): Promise<string> {
  if (!healthData) return "";
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `As a clinical dietitian, provide a one-sentence "Healing Nudge" for a user with:
    Conditions: ${(healthData.conditions || []).join(', ')}
    Current State: Glucose ${healthData.glucose}, Stress ${healthData.stressLevel}.
    Focus on Indian culinary wisdom (e.g., "Try Moong Dal Khichdi for recovery").`,
  });

  return response.text;
}
