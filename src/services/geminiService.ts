import { GoogleGenAI, Type } from "@google/genai";
import type { WeeklyPlanResponse, UserHistory } from '../types';

const API_KEY = import.meta.env.VITE_API_KEY;

if (!API_KEY) {
  // This will now correctly fail during the build if the key isn't set in Netlify
  throw new Error("VITE_API_KEY environment variable not set. Please set it in your Netlify settings.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const getTransformationPrompt = (history: UserHistory | null, feedback?: string): string => {
  const weekNumber = history ? history.completedWeeks.length + 1 : 1;
  const isFirstWeek = weekNumber === 1;

  let historySummary = "This is the first week of the plan.";
  if (history && history.completedWeeks.length > 0) {
    const lastWeek = history.completedWeeks[history.completedWeeks.length - 1];
    historySummary = `The user just completed Week ${lastWeek.week}. The theme was "${lastWeek.theme}".`;
    if (feedback) {
      historySummary += ` Their feedback for the week was: "${feedback}". Use this feedback to adjust the intensity, volume, or exercise selection for the upcoming week. If they said it was too hard, slightly reduce the difficulty. If too easy, increase it. If just right, maintain a steady progression.`;
    }
  }

  return `
    As a world-class strength and conditioning coach, create a personalized weekly workout plan for a client.

    **Client Profile:**
    - Current State (Approx): Weight: 81kg, Height: 1.78m, Body Fat: 25%.
    - 1-Year Goal: Reach 11-13% body fat, gain ~8kg muscle, achieve a strong, functional V-shape physique.
    - Motivation: Be a strong dad for his 3-year-old daughter, Chloe, for hiking and an active life.
    - Equipment: Kettlebells, 2x7kg dumbbells, BOSU ball, TRX.
    - Note: Client has ADHD; plans need to be engaging. Explain the 'why' behind exercises (muscle focus, benefit).

    **Plan Context:**
    - You are generating the plan for **Week ${weekNumber}**.
    - ${historySummary}
    - The overall goal is a 12-month transformation. Ensure this week is a logical progression.

    **Your Task:**
    Generate a JSON object for this week's plan and a full 12-month projection of numeric targets.

    **JSON Structure:**
    1.  **weeklyPlan**: An object for the current week.
        - **week**: The week number (${weekNumber}).
        - **theme**: A short, motivational theme for the week.
        - **summary**: A brief (2-3 sentences) overview of the week's focus.
        - **nutritionFocus**: Key nutritional advice for the week (2-3 sentences).
        - **habitFocus**: A non-gym habit to build (1-2 sentences).
        - **motivation**: A short, encouraging message linking to his daughter.
        - **dailyWorkouts**: A schedule of 3-4 workout days. For each workout:
            - **day**: e.g., "Day 1: Full Body Strength A"
            - **exercises**: List of exercises, each with:
                - **name**, **sets**, **reps**.
                - **muscleFocus**: Concise explanation of muscles worked and benefit (1-2 sentences).
                - **videoUrl**: YouTube search URL (e.g., "https://www.youtube.com/results?search_query=kettlebell+goblet+squat").
    2.  **targets**: An array of 12 objects, representing a realistic, projected trajectory for the **entire year**. Each object must contain:
        - **month**: The month number (1-12).
        - **weightKg**: Projected weight.
        - **bodyFatPercentage**: Projected body fat %.
        - **cumulativeMuscleGainKg**: Projected cumulative muscle gain.
        ${isFirstWeek ? '' : 'IMPORTANT: The targets array you generate should be consistent with any previous weeks. Do not drastically change the year-long projection.'}
  `;
};

export const generateNextWeekPlan = async (history: UserHistory | null, feedback?: string): Promise<WeeklyPlanResponse> => {
  const prompt = getTransformationPrompt(history, feedback);

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            weeklyPlan: {
              type: Type.OBJECT,
              properties: {
                week: { type: Type.INTEGER },
                theme: { type: Type.STRING },
                summary: { type: Type.STRING },
                nutritionFocus: { type: Type.STRING },
                habitFocus: { type: Type.STRING },
                motivation: { type: Type.STRING },
                dailyWorkouts: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      day: { type: Type.STRING },
                      exercises: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          properties: {
                            name: { type: Type.STRING },
                            sets: { type: Type.STRING },
                            reps: { type: Type.STRING },
                            muscleFocus: { type: Type.STRING },
                            videoUrl: { type: Type.STRING }
                          },
                          required: ['name', 'sets', 'reps', 'muscleFocus', 'videoUrl']
                        }
                      }
                    },
                    required: ['day', 'exercises']
                  }
                }
              },
              required: ['week', 'theme', 'summary', 'nutritionFocus', 'habitFocus', 'motivation', 'dailyWorkouts']
            },
            targets: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  month: { type: Type.INTEGER },
                  weightKg: { type: Type.NUMBER },
                  bodyFatPercentage: { type: Type.NUMBER },
                  cumulativeMuscleGainKg: { type: Type.NUMBER }
                },
                required: ['month', 'weightKg', 'bodyFatPercentage', 'cumulativeMuscleGainKg']
              }
            }
          },
          required: ['weeklyPlan', 'targets']
        },
      },
    });

    const responseText = response?.text;

    if (!responseText) {
      throw new Error("The AI model returned an empty response.");
    }

    return JSON.parse(responseText.trim()) as WeeklyPlanResponse;

  } catch (error) {
    console.error("Error generating weekly plan:", error);
    if (error instanceof Error) {
      throw new Error(`AI communication failed: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating the plan.");
  }
};
