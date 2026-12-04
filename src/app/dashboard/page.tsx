import { LineChart01 } from '@/components/line-chart-01';
import { TopMoviesChart, DistributorChart, TheatersScatterChart, MonthChart } from '@/components/more-charts';

export default function Dashboard() {
  return (
    <main className="dashboard">
      <section className="chart-card">
        <div className="section-heading"><div><h2>รายได้ภาพยนตร์ตามปี</h2><p>ผลรวมรายได้ทั่วโลก (Total Gross) แบ่งตามปีที่เข้าฉาย</p></div></div>
        <LineChart01 />
      </section>
      <div className="chart-grid">
        <TopMoviesChart />
        <DistributorChart />
        <TheatersScatterChart />
        <MonthChart />
      </div>
    </main>
  );
}
