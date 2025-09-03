export interface Exercise {
  name: string;
  sets: string;
  reps: string;
  muscleFocus: string;
  videoUrl: string;
}

export interface DailyWorkout {
  day: string;
  exercises: Exercise[];
}

export interface WeeklyPlan {
  week: number;
  theme: string; // Moved from MonthlyPlan
  summary: string;
  motivation: string; // Moved from MonthlyPlan
  habitFocus: string; // Moved from MonthlyPlan
  nutritionFocus: string; // Moved from MonthlyPlan
  dailyWorkouts: DailyWorkout[];
}

export interface Targets {
  month: number;
  weightKg: number;
  bodyFatPercentage: number;
  cumulativeMuscleGainKg: number;
}

// Represents the entire history of the user's journey
export interface UserHistory {
  completedWeeks: WeeklyPlan[];
  targets: Targets[]; // An array of targets over time for charting
}

// The response from the AI for a single week's plan generation
export interface WeeklyPlanResponse {
  weeklyPlan: WeeklyPlan;
  targets: Targets[]; // The full 12-month projection of targets
}
