import { useLocation } from 'react-router-dom'
import styles from './Navbar.module.css'

const titles = {
  '/': 'Dashboard',
  '/products': 'Products',
  '/customers': 'Customers',
  '/orders': 'Orders',
}

export default function Navbar({ search, onSearch, placeholder }) {
  const { pathname } = useLocation()
  const title = titles[pathname] || 'Inventory'

  return (
    <header className={styles.navbar}>
      <div className={styles.left}>
        <h1 className={styles.title}>{title}</h1>
      </div>
      {onSearch && (
        <div className={styles.searchWrap}>
          <span className={styles.searchIcon}>⌕</span>
          <input
            className={styles.search}
            type="text"
            placeholder={placeholder || 'Search...'}
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        </div>
      )}
    </header>
  )
}