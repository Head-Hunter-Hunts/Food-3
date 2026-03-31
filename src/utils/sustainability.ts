import { HarvestedItem } from "../types";

export function calculateSustainabilityScore(items: HarvestedItem[]): number {
  if (items.length === 0) return 10;
  
  const totalCarbon = items.reduce((acc, item) => acc + item.carbonFootprint, 0);
  const averageCarbon = totalCarbon / items.length;
  
  // Lower carbon footprint = higher score (0-10)
  // 0.5kg CO2 is considered "low" for a meal
  // 2kg CO2 is "high"
  const score = Math.max(0, Math.min(10, 10 - (averageCarbon * 2)));
  return Number(score.toFixed(1));
}

export function getEcoNudge(score: number): string {
  if (score > 8) return "Excellent! Your diet is highly sustainable.";
  if (score > 5) return "Good progress. Try swapping one beef meal for plant-based to boost your score.";
  return "High carbon impact detected. Consider local produce to reduce your footprint.";
}
