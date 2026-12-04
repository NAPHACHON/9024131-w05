import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

type Row = { movie_name: string; total_gross: number };

// Top 10 หนังที่มีรายได้รวมสูงสุด
export async function GET() {
  try {
    const rows = await executeQuery<Row>(
      'SELECT movie_name, total_gross FROM topopening ORDER BY total_gross DESC LIMIT 10'
    );
    return NextResponse.json(rows.map((r) => ({ movie_name: r.movie_name, total_gross: Number(r.total_gross) })));
  } catch (error) {
    console.error('Graph02 API error:', error);
    return NextResponse.json({ message: 'ไม่สามารถดึงข้อมูลกราฟได้' }, { status: 500 });
  }
}
