import styles from './Badge.module.css'

export default function Badge({ qty }) {
  if (qty === 0) return <span className={`${styles.badge} ${styles.out}`}>Out of Stock</span>
  if (qty <= 5) return <span className={`${styles.badge} ${styles.low}`}>Low Stock</span>
  return <span className={`${styles.badge} ${styles.in}`}>In Stock</span>
}