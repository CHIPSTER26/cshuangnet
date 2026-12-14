import { NextResponse } from "next/server";

export const revalidate = 600;

const MELBOURNE_LAT = -37.8136;
const MELBOURNE_LON = 144.9631;

function describeWeatherCode(code: number): string {
  if (code === 0) return "Clear";
  if (code === 1) return "Mostly Clear";
  if (code === 2) return "Partly Cloudy";
  if (code === 3) return "Cloudy";
  if (code === 45 || code === 48) return "Misty";
  if (code >= 51 && code <= 57) return "Light Drizzle";
  if (code >= 61 && code <= 67) return "Rain";
  if (code >= 71 && code <= 77) return "Showers";
  if (code >= 80 && code <= 82) return "Showers";
  if (code >= 95) return "Thunderstorm";
  return "Mild";
}

export async function GET() {
  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${MELBOURNE_LAT}&longitude=${MELBOURNE_LON}` +
      `&current=temperature_2m,weather_code,is_day&timezone=Australia%2FMelbourne`;

    const res = await fetch(url, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(3000),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        current?: {
          temperature_2m?: number;
          weather_code?: number;
          is_day?: number;
        };
      };

      if (typeof data.current?.temperature_2m === "number") {
        const tempC = Math.round(data.current.temperature_2m);
        const code = typeof data.current.weather_code === "number" ? data.current.weather_code : 0;
        const condition = describeWeatherCode(code);
        return NextResponse.json(
          {
            city: "Melbourne",
            tempC,
            condition,
            isDay: data.current.is_day === 1,
          },
          {
            headers: {
              "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1800",
            },
          }
        );
      }
    }
  } catch {
    // Graceful fallback below
  }

  return NextResponse.json(
    {
      city: "Melbourne",
      tempC: null,
      condition: "Summer",
      isDay: true,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
      },
    }
  );
}
