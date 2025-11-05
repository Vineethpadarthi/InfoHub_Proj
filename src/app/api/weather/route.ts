import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get('city');
  const apiKey = process.env.OPENWEATHERMAP_API_KEY;

  if (!apiKey || apiKey === "YOUR_OPENWEATHERMAP_API_KEY") {
    // Provide a development fallback so the widget can render without a real API key.
    // In production or when an API key is explicitly set, return an error to avoid leaking mocked data.
    if (process.env.NODE_ENV === 'development') {
      const cityName = city || 'Local';
      const mock = {
        coord: { lon: 0, lat: 0 },
        weather: [{ id: 800, main: 'Clear', description: 'clear sky', icon: '01d' }],
        base: 'stations',
        main: { temp: 25, feels_like: 25, temp_min: 25, temp_max: 25, pressure: 1012, humidity: 40 },
        visibility: 10000,
        wind: { speed: 3.5, deg: 200 },
        clouds: { all: 0 },
        dt: Math.floor(Date.now() / 1000),
        sys: { country: 'XX', sunrise: 0, sunset: 0 },
        timezone: 0,
        id: 0,
        name: cityName,
        cod: 200,
      };

      console.warn('OPENWEATHERMAP_API_KEY not configured — returning mocked weather data for development.');
      return NextResponse.json(mock);
    }

    return NextResponse.json({ error: 'OpenWeatherMap API key is not configured.' }, { status: 500 });
  }

  if (!city) {
    return NextResponse.json({ error: 'City parameter is missing.' }, { status: 400 });
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json({ error: errorData.message || 'Failed to fetch weather data.' }, { status: response.status });
    }
    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'An internal server error occurred.' }, { status: 500 });
  }
}
