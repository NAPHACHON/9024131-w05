import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

type Row = { distributor_name: string; sum_total_gross: number };

// ส่วนแบ่งรายได้ตามค่ายหนัง (รวมชื่อที่ซ้ำกัน และรวมค่ายเล็กเป็น "อื่นๆ")
export async function GET() {
  try {
    const rows = await executeQuery<Row>(
      `SELECT CASE
          WHEN distributor LIKE '%Fox%' OR distributor LIKE '20th Century%' THEN 'Fox / 20th Century'
          WHEN distributor LIKE 'DreamWorks%' THEN 'DreamWorks'
          WHEN distributor LIKE 'Walt Disney%' THEN 'Disney'
          WHEN distributor LIKE 'Universal%' THEN 'Universal'
          WHEN distributor LIKE 'Sony%' OR distributor LIKE 'Columbia%' THEN 'Sony / Columbia'
          WHEN distributor LIKE 'Warner%' THEN 'Warner Bros.'
          ELSE distributor
        END AS distributor_name,
        SUM(total_gross) AS sum_total_gross
       FROM topopening
       WHERE distributor <> '-'
       GROUP BY distributor_name
       ORDER BY sum_total_gross DESC`
    );
    const data = rows.map((r) => ({ distributor_name: r.distributor_name, sum_total_gross: Number(r.sum_total_gross) }));
    const top = data.slice(0, 6);
    const others = data.slice(6).reduce((sum, r) => sum + r.sum_total_gross, 0);
    if (others > 0) top.push({ distributor_name: 'อื่นๆ', sum_total_gross: others });
    return NextResponse.json(top);
  } catch (error) {
    console.error('Graph03 API error:', error);
    return NextResponse.json({ message: 'ไม่สามารถดึงข้อมูลกราฟได้' }, { status: 500 });
  }
}
