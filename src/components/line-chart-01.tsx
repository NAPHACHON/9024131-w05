'use client';

import { useEffect, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

type ChartRow = { release_year: number; sum_total_gross: number };

const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { position: 'top' as const },
    title: { display: true, text: 'รายได้รวมของภาพยนตร์แยกตามปีที่เข้าฉาย' },
    tooltip: { callbacks: { label: (context: { parsed: { y: number | null } }) => `รายได้รวม: $${(context.parsed.y ?? 0).toLocaleString('en-US')}` } },
  },
  scales: {
    y: { ticks: { callback: (value: string | number) => '$' + Number(value).toLocaleString('en-US') } },
  },
};

export function LineChart01() {
  const [rows, setRows] = useState<ChartRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('/api/graph01')
      .then(async (res) => {
        if (!res.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ');
        return res.json();
      })
      .then((data: ChartRow[]) => setRows(data))
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="message">กำลังโหลดข้อมูลกราฟ...</p>;
  if (error) return <p className="message error">{error}</p>;
  if (!rows.length) return <p className="message">ไม่พบข้อมูลในตาราง topopening</p>;

  const data = {
    labels: rows.map((item) => String(item.release_year)),
    datasets: [{
      label: 'รายได้รวม (USD)',
      data: rows.map((item) => Number(item.sum_total_gross)),
      borderColor: 'rgb(59, 130, 246)',
      backgroundColor: 'rgba(59, 130, 246, 0.15)',
      pointBackgroundColor: 'rgb(37, 99, 235)',
      pointRadius: 4,
      tension: 0.3,
      fill: true,
    }],
  };

  return <div className="chart-area"><Line options={options} data={data} /></div>;
}
