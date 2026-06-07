import { NavLink } from 'react-router-dom'
import styles from './Sidebar.module.css'

const links = [
  { to: '/', label: 'Dashboard', icon: '▦' },
  { to: '/products', label: 'Products', icon: '⬡' },
  { to: '/customers', label: 'Customers', icon: '◎' },
  { to: '/orders', label: 'Orders', icon: '◈' },
]

export default function Sidebar() {
  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>
        <span className={styles.logo}>INV</span>
        <span className={styles.brandName}>Inventory</span>
      </div>
      <nav className={styles.nav}>
        {links.map(({ to, label, icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.active : ''}`
            }
          >
            <span className={styles.icon}>{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className={styles.footer}>
        <div className={styles.status}>
          <span className={styles.dot} />
          API Connected
        </div>
      </div>
    </aside>
  )
}