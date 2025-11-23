import { ReactNode } from 'react'
import './Layout.css'

interface LayoutProps {
  children: ReactNode
}

const Layout = ({ children }: LayoutProps) => {
  return (
    <div className="layout">
      <main className="layout-main">
        {children}
      </main>
    </div>
  )
}

export default Layout

