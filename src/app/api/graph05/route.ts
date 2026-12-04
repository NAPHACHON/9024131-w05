import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

type Row = { release_month: number; movie_count: number; avg_opening: number };

// จำนวนหนังและรายได้เปิดตัวเฉลี่ย แยกตามเดือนที่เข้าฉาย
export async function GET() {
  try {
    const rows = await executeQuery<Row>(
      `SELECT MONTH(release_date) AS release_month, COUNT(*) AS movie_count, AVG(opening) AS avg_opening
       FROM topopening GROUP BY MONTH(release_date) ORDER BY release_month`
    );
    return NextResponse.json(
      rows.map((r) => ({
        release_month: Number(r.release_month),
        movie_count: Number(r.movie_count),
        avg_opening: Math.round(Number(r.avg_opening)),
      }))
    );
  } catch (error) {
    console.error('Graph05 API error:', error);
    return NextResponse.json({ message: 'ไม่สามารถดึงข้อมูลกราฟได้' }, { status: 500 });
  }
}
