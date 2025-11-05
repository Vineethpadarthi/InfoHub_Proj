import { NextResponse } from 'next/server';

// Using a free, no-key-required API for exchange rates
const API_URL = `https://open.er-api.com/v6/latest/INR`;

export async function GET() {
  try {
    // Revalidate data every hour to get fresh rates without hitting API limits
    const response = await fetch(API_URL, { next: { revalidate: 3600 } }); 

    if (!response.ok) {
      const errorData = await response.json();
      // Provide a more specific error message if available
      const errorMessage = errorData?.['error-type'] || 'Failed to fetch currency data.';
      return NextResponse.json({ error: errorMessage }, { status: response.status });
    }

    const data = await response.json();

    if (data.result === 'error') {
      return NextResponse.json({ error: data['error-type'] || 'An unknown API error occurred.' }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: 'An internal server error occurred.' }, { status: 500 });
  }
}
