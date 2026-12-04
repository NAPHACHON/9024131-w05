# W05 - Movie Revenue Dashboard

โปรเจกต์ Workshop 05 ตามเอกสาร: Next.js + MySQL + REST API + Chart.js

## 1. เตรียมฐานข้อมูล
1. เปิด XAMPP และ Start MySQL
2. เข้า phpMyAdmin แล้วเลือกฐานข้อมูล `ws_db` (สร้างฐานข้อมูลนี้หากยังไม่มี)
3. Import ไฟล์ `database/topopening.sql`
4. หมายเหตุ: ไฟล์ SQL ต้นฉบับระบุฐานข้อมูล `dv-w08` ในคอมเมนต์ แต่การตั้งค่าตามเอกสาร W05 ใช้ `ws_db` ให้ Import ตาราง `topopening` เข้า `ws_db` โดยตรง

## 2. ติดตั้งและรัน
```bash
npm install
npm run dev
```
เปิด http://localhost:3000/dashboard

## 3. ทดสอบ API ใน Thunder Client
- Method: GET
- URL: http://localhost:3000/api/graph01

ควรได้ข้อมูล `release_year` และ `sum_total_gross` กลับมาเป็น JSON

## 4. การตั้งค่าฐานข้อมูล
ตรวจสอบ `.env.local` ให้ตรงกับ MySQL ในเครื่อง หากมีรหัสผ่านให้ใส่ที่ `MYSQL_PASSWORD` และ Restart dev server หลังแก้ไข

## โครงสร้างสำคัญ
- `src/lib/db.ts` เชื่อมต่อ MySQL ด้วย connection pool
- `src/app/api/graph01/route.ts` API สำหรับข้อมูลกราฟ
- `src/components/line-chart-01.tsx` ดึง API และแสดง Line Chart
- `src/app/dashboard/page.tsx` หน้า Dashboard
- `database/topopening.sql` ข้อมูลภาพยนตร์สำหรับ Import
