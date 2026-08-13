// app/dashboard/page.tsx

import Header from './Header'
import Stats from './Stats'
import { Menu } from './Menu'
import TaskDashboard from './TaskDashboard'

export default async function DashboardPage() {
  return (
    <>
      <Header />

      <Menu />

      <main className="px-4 py-5 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl space-y-5">

          {/* Statistik utama */}
          <Stats />

          {/* Dashboard tugas dikontrol oleh setting */}
          <TaskDashboard />

        </div>
      </main>
    </>
  )
}