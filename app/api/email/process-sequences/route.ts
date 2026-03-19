import { NextRequest, NextResponse } from 'next/server';
import { processSequences } from '@/lib/email/processor';

export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const result = await processSequences();
    return NextResponse.json({ ok: true, ...result });
  } catch (err: any) {
    console.error('Sequence processing error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  return POST(request);
}
