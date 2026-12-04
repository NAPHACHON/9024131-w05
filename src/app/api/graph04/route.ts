import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

type Row = { bucket: number; avg_opening: number; movie_count: number };

// รายได้เปิดตัวเฉลี่ย แยกตามช่วงจำนวนโรงที่ฉาย
export async function GET() {
  try {
    const rows = await executeQuery<Row>(
      `SELECT LEAST(FLOOR(theaters / 500), 9) AS bucket,
              AVG(opening) AS avg_opening,
              COUNT(*) AS movie_count
       FROM topopening
       GROUP BY bucket
       ORDER BY bucket`
    );
    const labels = (b: number) => (b <= 3 ? 'ต่ำกว่า 2,000' : b === 9 ? '4,500+' : `${(b * 500).toLocaleString('en-US')}–${(b * 500 + 499).toLocaleString('en-US')}`);
    // รวมช่วงต่ำกว่า 2,000 (bucket 0-3) เป็นช่วงเดียว
    const merged = new Map<string, { total: number; count: number; order: number }>();
    for (const r of rows) {
      const b = Number(r.bucket);
      const key = labels(b);
      const cur = merged.get(key) ?? { total: 0, count: 0, order: b };
      cur.total += Number(r.avg_opening) * Number(r.movie_count);
      cur.count += Number(r.movie_count);
      cur.order = Math.min(cur.order, b);
      merged.set(key, cur);
    }
    const result = [...merged.entries()]
      .sort((a, b) => a[1].order - b[1].order)
      .map(([range, v]) => ({ range, avg_opening: Math.round(v.total / v.count), movie_count: v.count }));
    return NextResponse.json(result);
  } catch (error) {
    console.error('Graph04 API error:', error);
    return NextResponse.json({ message: 'ไม่สามารถดึงข้อมูลกราฟได้' }, { status: 500 });
  }
}
