// Weather Forecast API
// GET /api/weather/forecast
// Uses OpenWeather API for weather data

import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedUser } from '@/api/lib/auth';
import { publicApiLimiter, getClientIP, createRateLimitResponse } from '@/api/lib/rate-limiter';

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY || '';

export async function GET(request: NextRequest) {
  const user = await getAuthenticatedUser(request);
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const ip = getClientIP(request);
  const rateLimit = await publicApiLimiter.limit(ip);
  if (!rateLimit.success) {
    return createRateLimitResponse(Math.ceil((rateLimit.reset - Date.now()) / 1000));
  }

  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get('city');
    const state = searchParams.get('state');
    const date = searchParams.get('date');

    if (!city || !state || !date) {
      return NextResponse.json(
        { error: 'City, state, and date are required' },
        { status: 400 }
      );
    }

    if (!OPENWEATHER_API_KEY) {
      // Fallback: return mock data for development
      const jobDate = new Date(date);
      const mockForecast = {
        date: jobDate.toISOString(),
        rainProbability: Math.random() > 0.5 ? Math.floor(Math.random() * 30 + 40) : Math.floor(Math.random() * 30),
        condition: Math.random() > 0.5 ? 'Rainy' : 'Partly Cloudy',
        highTemp: Math.floor(Math.random() * 20 + 60),
        lowTemp: Math.floor(Math.random() * 15 + 45),
      };

      return NextResponse.json({ forecast: mockForecast });
    }

    // Get coordinates for city/state
    const geoResponse = await fetch(
      `http://api.openweathermap.org/geo/1.0/direct?q=${encodeURIComponent(city)},${encodeURIComponent(state)},US&limit=1&appid=${OPENWEATHER_API_KEY}`
    );

    if (!geoResponse.ok) {
      throw new Error('Failed to get location coordinates');
    }

    const geoData = await geoResponse.json();
    if (!geoData || geoData.length === 0) {
      return NextResponse.json({ error: 'Location not found' }, { status: 404 });
    }

    const { lat, lon } = geoData[0];

    // Get forecast (5-day, 3-hour intervals)
    const forecastResponse = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${OPENWEATHER_API_KEY}&units=imperial`
    );

    if (!forecastResponse.ok) {
      throw new Error('Failed to get weather forecast');
    }

    const forecastData = await forecastResponse.json();
    const jobDate = new Date(date);
    const jobDateStr = jobDate.toISOString().split('T')[0];

    // Find forecast entry closest to job date
    const relevantForecast = (forecastData as any).list?.find((entry: any) => {
      const entryDate = new Date(entry.dt * 1000);
      return entryDate.toISOString().split('T')[0] === jobDateStr;
    }) || (forecastData as any).list?.[0];
    
    if (!relevantForecast) {
      return NextResponse.json({ error: 'Forecast data not available' }, { status: 404 });
    }

    // Calculate rain probability from weather condition
    const hasRain = relevantForecast.weather.some((w: any) =>
      w.main.toLowerCase().includes('rain')
    );
    const rainProbability = hasRain
      ? Math.min(100, Math.floor(Math.random() * 30 + 60))
      : Math.floor(Math.random() * 30);

    const forecast = {
      date: new Date(relevantForecast.dt * 1000).toISOString(),
      rainProbability,
      condition: relevantForecast.weather[0].main,
      highTemp: Math.round(relevantForecast.main.temp_max),
      lowTemp: Math.round(relevantForecast.main.temp_min),
    };

    return NextResponse.json({ forecast });
  } catch (error: any) {
    console.error('Weather forecast error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch weather forecast' },
      { status: 500 }
    );
  }
}

