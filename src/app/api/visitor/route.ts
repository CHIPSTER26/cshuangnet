import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Melbourne, Victoria, Australia coordinates
const MELBOURNE_LAT = -37.8136;
const MELBOURNE_LON = 144.9631;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function countryNameFromCode(code?: string | null): string | null {
  if (!code) return null;
  try {
    const display = new Intl.DisplayNames(["en"], { type: "region" });
    return display.of(code.toUpperCase()) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

export async function GET(request: Request) {
  const h = request.headers;
  const vercelCity = h.get("x-vercel-ip-city");
  const vercelCountryCode = h.get("x-vercel-ip-country");
  const vercelRegion = h.get("x-vercel-ip-country-region");
  const vercelLat = h.get("x-vercel-ip-latitude");
  const vercelLon = h.get("x-vercel-ip-longitude");

  if (vercelCity && vercelCountryCode && vercelLat && vercelLon) {
    const lat = Number.parseFloat(vercelLat);
    const lon = Number.parseFloat(vercelLon);
    if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
      const km = haversineKm(lat, lon, MELBOURNE_LAT, MELBOURNE_LON);
      const miles = Math.round(km * 0.621371);
      return NextResponse.json(
        {
          detected: true,
          city: decodeURIComponent(vercelCity),
          region: vercelRegion ? decodeURIComponent(vercelRegion) : null,
          country: countryNameFromCode(vercelCountryCode),
          km,
          miles,
        },
        { headers: { "Cache-Control": "no-store" } }
      );
    }
  }

  // Fallback for local dev or non-Vercel environments
  try {
    const forwardedFor = h.get("x-forwarded-for")?.split(",")[0]?.trim();
    const isLocalIp =
      !forwardedFor ||
      forwardedFor === "::1" ||
      forwardedFor.startsWith("127.") ||
      forwardedFor.startsWith("192.168.") ||
      forwardedFor.startsWith("10.");

    const endpoint = isLocalIp
      ? "https://ipwho.is/"
      : `https://ipwho.is/${encodeURIComponent(forwardedFor)}`;

    const res = await fetch(endpoint, {
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    });

    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        city?: string;
        region?: string;
        country?: string;
        latitude?: number;
        longitude?: number;
      };

      if (
        data.success &&
        data.city &&
        data.country &&
        typeof data.latitude === "number" &&
        typeof data.longitude === "number"
      ) {
        const km = haversineKm(data.latitude, data.longitude, MELBOURNE_LAT, MELBOURNE_LON);
        const miles = Math.round(km * 0.621371);
        return NextResponse.json(
          {
            detected: true,
            city: data.city,
            region: data.region ?? null,
            country: data.country,
            km,
            miles,
          },
          { headers: { "Cache-Control": "no-store" } }
        );
      }
    }
  } catch {
    // Graceful fallback below
  }

  return NextResponse.json(
    {
      detected: false,
      city: null,
      region: null,
      country: null,
      km: null,
      miles: null,
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
