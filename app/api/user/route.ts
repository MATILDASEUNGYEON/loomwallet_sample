import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get('Authorization') || '';
    const body = await req.json().catch(() => null);

    const upstreamResponse = await fetch('http://121.67.187.148:5000/api/v1/user', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': authHeader
      },
      body: body ? JSON.stringify(body) : null,
    });

    const data = await upstreamResponse.json().catch(() => ({}));

    return NextResponse.json(data, { status: upstreamResponse.status });

  } catch (error) {
    console.error('Error in API route:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}