import './globals.css'
import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Milk Collection App',
  description: 'Manage farmers, milk collections, payments and reports',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gray-50 text-gray-900">
        <div className="max-w-6xl mx-auto p-4">
          <header className="flex items-center justify-between gap-4 py-4">
            <h1 className="text-xl font-semibold">Milk Collection</h1>
            <nav className="flex gap-3 text-sm">
              <Link href="/" className="hover:underline">Dashboard</Link>
              <Link href="/farmers" className="hover:underline">Farmers</Link>
              <Link href="/collections" className="hover:underline">Collections</Link>
              <Link href="/payments" className="hover:underline">Payments</Link>
              <Link href="/reports" className="hover:underline">Reports</Link>
            </nav>
          </header>
          <main>{children}</main>
          <footer className="mt-10 text-xs text-gray-500">© {new Date().getFullYear()} Milk Collection</footer>
        </div>
      </body>
    </html>
  )
}
