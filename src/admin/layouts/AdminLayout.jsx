import AdminSidebar from '../components/AdminSidebar'

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-surface flex">
      <AdminSidebar />
      <main className="flex-1 min-h-screen overflow-y-auto lg:ml-60">
        <div className="max-w-6xl mx-auto px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
          {children}
        </div>
      </main>
    </div>
  )
}
