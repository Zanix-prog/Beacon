import { redirect } from 'next/navigation'
import { verifyAdmin } from '@/lib/admin/admin-auth'
import { Sidebar } from './components/sidebar'
import { AdminSmoothScroll } from './components/smooth-scroll'
import '../admin.css'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const admin = await verifyAdmin()
  if (!admin) redirect('/')

  return (
    <AdminSmoothScroll>
      <div className="admin-root">
        <Sidebar role={admin.role} email={admin.email} />
        <main className="admin-main">
          <div className="admin-content">
            {children}
          </div>
        </main>
      </div>
    </AdminSmoothScroll>
  )
}
