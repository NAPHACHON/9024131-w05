'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineController,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Chart, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, BarElement, BarController, LineController, ArcElement, PointElement, LineElement, Title, Tooltip, Legend);

const usd = (v: string | number) => '$' + Number(v).toLocaleString('en-US');
const COLORS = ['#2563eb', '#f97316', '#10b981', '#8b5cf6', '#ef4444', '#eab308', '#94a3b8'];
const MONTHS = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'];

function useData<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error('โหลดข้อมูลไม่สำเร็จ');
        return res.json();
      })
      .then(setData)
      .catch((e: Error) => setError(e.message));
  }, [url]);
  return { data, error };
}

function Card({ title, desc, children }: { title: string; desc: string; children: ReactNode }) {
  return (
    <section className="chart-card">
      <div className="section-heading"><div><h2>{title}</h2><p>{desc}</p></div></div>
      {children}
    </section>
  );
}

function State<T>({ data, error, children }: { data: T | null; error: string; children: (d: T) => ReactNode }) {
  if (error) return <p className="message error">{error}</p>;
  if (!data) return <p className="message">กำลังโหลดข้อมูลกราฟ...</p>;
  return <div className="chart-area">{children(data)}</div>;
}

// 1) Horizontal bar: Top 10 รายได้รวม
export function TopMoviesChart() {
  const { data, error } = useData<{ movie_name: string; total_gross: number }[]>('/api/graph02');
  return (
    <Card title="10 อันดับหนังที่ทำรายได้รวมสูงสุด" desc="Total Gross แยกตามเรื่อง (Bar Chart)">
      <State data={data} error={error}>
        {(rows) => (
          <Bar
            data={{
              labels: rows.map((r) => r.movie_name),
              datasets: [{ label: 'รายได้รวม (USD)', data: rows.map((r) => r.total_gross), backgroundColor: '#2563eb', borderRadius: 4 }],
            }}
            options={{
              indexAxis: 'y',
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => usd(c.parsed.x ?? 0) } } },
              scales: { x: { ticks: { callback: usd } } },
            }}
          />
        )}
      </State>
    </Card>
  );
}

// 2) Doughnut: ส่วนแบ่งตามค่าย
export function DistributorChart() {
  const { data, error } = useData<{ distributor_name: string; sum_total_gross: number }[]>('/api/graph03');
  return (
    <Card title="ส่วนแบ่งรายได้ตามค่ายหนัง" desc="สัดส่วนรายได้รวมของแต่ละ Distributor (Doughnut Chart)">
      <State data={data} error={error}>
        {(rows) => (
          <Doughnut
            data={{
              labels: rows.map((r) => r.distributor_name),
              datasets: [{ data: rows.map((r) => r.sum_total_gross), backgroundColor: COLORS, borderWidth: 2 }],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: { legend: { position: 'right' }, tooltip: { callbacks: { label: (c) => `${c.label}: ${usd(c.parsed)}` } } },
            }}
          />
        )}
      </State>
    </Card>
  );
}

// 3) Bar: รายได้เปิดตัวเฉลี่ยตามช่วงจำนวนโรง
export function TheatersScatterChart() {
  const { data, error } = useData<{ range: string; avg_opening: number; movie_count: number }[]>('/api/graph04');
  return (
    <Card title="จำนวนโรงที่ฉาย vs รายได้เปิดตัวเฉลี่ย" desc="แบ่งหนังตามช่วงจำนวนโรง ดูค่าเฉลี่ยรายได้เปิดตัวของแต่ละช่วง (Bar Chart)">
      <State data={data} error={error}>
        {(rows) => (
          <Bar
            data={{
              labels: rows.map((r) => `${r.range} โรง`),
              datasets: [{
                label: 'รายได้เปิดตัวเฉลี่ย (USD)',
                data: rows.map((r) => r.avg_opening),
                backgroundColor: ['#c4b5fd', '#a78bfa', '#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6'],
                borderRadius: 4,
              }],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: {
                  callbacks: {
                    label: (c) => `เฉลี่ย ${usd(c.parsed.y ?? 0)} (${rows[c.dataIndex].movie_count} เรื่อง)`,
                  },
                },
              },
              scales: {
                x: { title: { display: true, text: 'จำนวนโรงที่ฉาย' } },
                y: { title: { display: true, text: 'รายได้เปิดตัวเฉลี่ย (ล้านดอลลาร์)' }, ticks: { callback: (v) => '$' + Number(v) / 1e6 + 'M' } },
              },
            }}
          />
        )}
      </State>
    </Card>
  );
}

// 4) Combo bar + line: เดือนที่เข้าฉาย
export function MonthChart() {
  const { data, error } = useData<{ release_month: number; movie_count: number; avg_opening: number }[]>('/api/graph05');
  return (
    <Card title="เดือนที่เข้าฉาย: จำนวนหนังและรายได้เปิดตัวเฉลี่ย" desc="แท่ง = จำนวนหนัง, เส้น = ค่าเฉลี่ยรายได้เปิดตัว (Combo Chart)">
      <State data={data} error={error}>
        {(rows) => (
          <Chart
            type="bar"
            data={{
              labels: rows.map((r) => MONTHS[r.release_month - 1]),
              datasets: [
                { type: 'bar' as const, label: 'จำนวนหนัง', data: rows.map((r) => r.movie_count), backgroundColor: 'rgba(16, 185, 129, 0.6)', yAxisID: 'y', borderRadius: 4 },
                { type: 'line' as const, label: 'รายได้เปิดตัวเฉลี่ย (USD)', data: rows.map((r) => r.avg_opening), borderColor: '#f97316', backgroundColor: '#f97316', tension: 0.3, yAxisID: 'y1' },
              ],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              scales: {
                y: { position: 'left', title: { display: true, text: 'จำนวนหนัง' } },
                y1: { position: 'right', grid: { drawOnChartArea: false }, ticks: { callback: usd } },
              },
            }}
          />
        )}
      </State>
    </Card>
  );
}
