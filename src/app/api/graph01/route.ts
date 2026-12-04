import { NextResponse } from 'next/server';
import { executeQuery } from '@/lib/db';

type YearGross = { release_year: number; sum_total_gross: number };

export async function GET() {
  try {
    const rows = await executeQuery<YearGross>(
      'SELECT YEAR(release_date) AS release_year, SUM(total_gross) AS sum_total_gross FROM topopening GROUP BY YEAR(release_date) ORDER BY YEAR(release_date)'
    );
    return NextResponse.json(
      rows.map((row) => ({
        release_year: Number(row.release_year),
        sum_total_gross: Number(row.sum_total_gross),
      }))
    );
  } catch (error) {
    console.error('Graph API error:', error);
    return NextResponse.json({ message: 'ไม่สามารถดึงข้อมูลกราฟได้ กรุณาตรวจสอบฐานข้อมูลและตาราง topopening' }, { status: 500 });
  }
}
