export interface HealthData {
  glucose: number; // mg/dL
  hydration: number; // 0-100
  mood: 'calm' | 'stressed' | 'energetic' | 'tired' | 'recovery';
  proteinGoal: number; // 0-100
  stressLevel: number; // 0-100
  hrv: number; // ms
  sleepHours: number; // hours
  activityMinutes: number; // minutes
  conditions: string[]; // e.g., ['Diabetes', 'Hypertension']
  dietType: 'Veg' | 'Non-Veg';
  lastMeal?: {
    name: string;
    calories: number;
    macros: { p: number; c: number; f: number };
    timestamp: string;
  };
}

export interface FoodReview {
  id: string;
  itemId: string;
  userId: string;
  energyLevel: 'low' | 'stable' | 'high';
  rating: number; // 1-5
  comment: string;
  timestamp: string;
}

export interface DietPlan {
  date: string;
  meals: {
    type: 'Breakfast' | 'Lunch' | 'Snack' | 'Dinner';
    recommendation: string;
    macros: { p: number; c: number; f: number };
    clinicalNote?: string;
  }[];
  ojasBoost: string; // e.g., "Soaked Almonds & Walnuts"
}

export interface HarvestedItem {
  id: string;
  source: 'UberEats' | 'DoorDash' | 'Grocery' | 'Wearable';
  title: string;
  value: string;
  timestamp: string;
  carbonFootprint: number; // kg CO2
  macros?: {
    protein: number;
    carbs: number;
    fat: number;
  };
}

export interface TimelineEvent {
  time: string;
  prediction: string;
  avatarState: Partial<HealthData>;
}
