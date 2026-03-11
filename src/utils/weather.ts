export function getTempColor(temp: number): string {
  if (temp < -10) return "rgba(14, 165, 233, 0.4)";
  if (temp < 0) return "rgba(56, 189, 248, 0.4)";
  if (temp < 10) return "rgba(6, 182, 212, 0.4)";
  if (temp < 15) return "rgba(34, 197, 94, 0.4)";
  if (temp < 20) return "rgba(132, 204, 22, 0.4)";
  if (temp < 25) return "rgba(234, 179, 8, 0.4)";
  if (temp < 30) return "rgba(249, 115, 22, 0.4)";
  return "rgba(239, 68, 68, 0.4)";
}

export const NO_DATA_COLOR = "rgba(100, 116, 139, 0.45)";

export function hasValidTemp(data: { temperature?: number } | null | undefined): boolean {
  return data != null && typeof data.temperature === "number" && !Number.isNaN(data.temperature);
}


export function extractWeatherData(data: any){
  const temperature = data?.current_weather?.temperature;
  return {
    temperature
  }
}