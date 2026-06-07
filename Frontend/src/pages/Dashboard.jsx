import { useState, useEffect } from 'react'
import { getProducts, getCustomers, getOrders } from '../api/client'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Badge from '../components/common/Badge'
import styles from './Dashboard.module.css'

function StatCard({ label, value, sub, color, to }) {
  const navigate = useNavigate()
  return (
    <div
      className={styles.stat}
      style={{ '--card-color': color }}
      onClick={() => to && navigate(to)}
      role={to ? 'button' : undefined}
      tabIndex={to ? 0 : undefined}
    >
      <div className={styles.statValue}>{value ?? '—'}</div>
      <div className={styles.statLabel}>{label}</div>
      {sub && <div className={styles.statSub}>{sub}</div>}
    </div>
  )
}

export default function Dashboard() {
  const [products, setProducts]   = useState([])
  const [customers, setCustomers] = useState([])
  const [orders, setOrders]       = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  useEffect(() => {
    Promise.all([getProducts(), getCustomers(), getOrders()])
      .then(([p, c, o]) => {
        setProducts(p.data)
        setCustomers(c.data)
        setOrders(o.data)
      })
      .catch(() => setError('Could not connect to backend. Is FastAPI running on port 8000?'))
      .finally(() => setLoading(false))
  }, [])

  const lowStock     = products.filter(p => p.stock_quantity <= 5)
  const outOfStock   = products.filter(p => p.stock_quantity === 0)
  const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total_amount), 0)

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.content}>
        {loading && <div className={styles.loading}>Connecting to backend...</div>}

        {error && (
          <div className={styles.errorBanner}>
            <span>⚠ {error}</span>
          </div>
        )}

        {!loading && !error && (
          <>
            {/* ── Stat Cards ── */}
            <div className={styles.grid}>
              <StatCard
                label="Total Products" value={products.length}
                sub={`${outOfStock.length} out of stock`}
                color="var(--accent)" to="/products"
              />
              <StatCard
                label="Total Customers" value={customers.length}
                sub="Registered accounts"
                color="var(--blue)" to="/customers"
              />
              <StatCard
                label="Total Orders" value={orders.length}
                sub="All time"
                color="var(--green)" to="/orders"
              />
              <StatCard
                label="Revenue"
                value={`₹${totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                sub="Across all orders"
                color="var(--yellow)"
              />
            </div>

            {/* ── Low Stock Alert ── */}
            <div className={styles.section}>
              <div className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>Low Stock Alert</h2>
                <span className={styles.alertBadge}>{lowStock.length} items</span>
              </div>
              {lowStock.length === 0 ? (
                <div className={styles.empty}>All products are well stocked ✓</div>
              ) : (
                <div className={styles.tableWrap}>
                  {/* FIX: explicit 5-col grid defined here */}
                  <div className={`${styles.tHead} ${styles.cols5}`}>
                    <span>Product</span>
                    <span>SKU</span>
                    <span>Price</span>
                    <span>Stock</span>
                    <span>Status</span>
                  </div>
                  {lowStock.map(p => (
                    <div key={p.id} className={`${styles.tRow} ${styles.cols5}`}>
                      <span className={styles.name}>{p.name}</span>
                      <span className={styles.mono}>{p.sku}</span>
                      <span>₹{Number(p.price).toLocaleString('en-IN')}</span>
                      <span>{p.stock_quantity}</span>
                      <span><Badge qty={p.stock_quantity} /></span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ── Recent Orders ── */}
            <div className={styles.section}>
              <div className={styles.sectionHead}>
                <h2 className={styles.sectionTitle}>Recent Orders</h2>
                <span className={styles.mutedBadge}>{Math.min(orders.length, 5)} shown</span>
              </div>
              {orders.length === 0 ? (
                <div className={styles.empty}>No orders yet — go place one!</div>
              ) : (
                <div className={styles.tableWrap}>
                  {/* FIX: explicit 4-col grid */}
                  <div className={`${styles.tHead} ${styles.cols4}`}>
                    <span>Order #</span>
                    <span>Customer ID</span>
                    <span>Items</span>
                    <span>Total</span>
                  </div>
                  {[...orders].reverse().slice(0, 5).map(o => (
                    <div key={o.id} className={`${styles.tRow} ${styles.cols4}`}>
                      <span className={styles.mono}>#{o.id}</span>
                      <span>Customer #{o.customer_id}</span>
                      <span>{o.items?.length ?? 0} items</span>
                      <span>₹{Number(o.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}