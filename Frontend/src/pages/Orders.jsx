import { useState, useEffect } from 'react'
import { toast } from 'react-toastify'
import { getOrders, getCustomers, getProducts, createOrder } from '../api/client'
import Navbar from '../components/layout/Navbar'
import Modal from '../components/common/Modal'
import Badge from '../components/common/Badge'
import { FormField, Select, Btn } from '../components/common/FormField'
import styles from './TablePage.module.css'
import oStyles from './Orders.module.css'

function OrderForm({ onClose, onSuccess }) {
  const [customers, setCustomers] = useState([])
  const [products, setProducts]   = useState([])
  const [customerId, setCustomerId] = useState('')
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }])
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    Promise.all([getCustomers(), getProducts()])
      .then(([c, p]) => {
        setCustomers(c.data)
        setProducts(p.data)
      })
      .catch(() => toast.error('Failed to load data'))
  }, [])

  const addItem = () => setItems([...items, { product_id: '', quantity: 1 }])

  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i))

  // FIX: reset quantity to 1 when product changes to avoid stale over-stock quantity
  const updateItem = (i, key, val) => {
    const next = [...items]
    if (key === 'product_id') {
      next[i] = { product_id: val, quantity: 1 }
    } else {
      next[i] = { ...next[i], [key]: val }
    }
    setItems(next)
  }

  const getProduct = (id) => products.find(p => p.id === Number(id))

  // FIX: already-selected product_ids so we can grey them out in other rows
  const selectedIds = items.map(it => Number(it.product_id)).filter(Boolean)

  const total = items.reduce((sum, item) => {
    const p = getProduct(item.product_id)
    return sum + (p ? Number(p.price) * Number(item.quantity || 0) : 0)
  }, 0)

  const handleSubmit = async () => {
    if (!customerId) return toast.error('Please select a customer')

    for (const item of items) {
      if (!item.product_id) return toast.error('Select a product for all rows')
      if (!item.quantity || Number(item.quantity) < 1)
        return toast.error('Quantity must be at least 1')
      const p = getProduct(item.product_id)
      if (p && Number(item.quantity) > p.stock_quantity)
        return toast.error(`Insufficient stock for "${p.name}" — only ${p.stock_quantity} available`)
    }

    // FIX: check for duplicate product_ids before sending
    const ids = items.map(it => Number(it.product_id))
    const hasDupes = ids.length !== new Set(ids).size
    if (hasDupes) return toast.error('Same product selected twice — remove the duplicate row')

    setSubmitting(true)
    try {
      await createOrder({
        customer_id: Number(customerId),
        items: items.map(it => ({
          product_id: Number(it.product_id),
          quantity:   Number(it.quantity)
        }))
      })
      toast.success('Order placed successfully!')
      onSuccess()
      onClose()
    } catch (e) {
      toast.error(e.message || 'Failed to place order')
    } finally { setSubmitting(false) }
  }

  return (
    <div className={oStyles.orderForm}>
      <FormField label="Customer">
        <Select value={customerId} onChange={e => setCustomerId(e.target.value)}>
          <option value="">Select customer...</option>
          {customers.map(c => (
            <option key={c.id} value={c.id}>
              {c.name || c.email} (#{c.id})
            </option>
          ))}
        </Select>
      </FormField>

      <div className={oStyles.itemsLabel}>
        <span>Order Items</span>
        <button className={oStyles.addRow} onClick={addItem}>+ Add Row</button>
      </div>

      {items.map((item, i) => {
        const prod = getProduct(item.product_id)
        return (
          <div key={i} className={oStyles.itemRow}>
            <div className={oStyles.itemSelect}>
              <Select
                value={item.product_id}
                onChange={e => updateItem(i, 'product_id', e.target.value)}
              >
                <option value="">Select product...</option>
                {products.map(p => {
                  // FIX: disable product if out of stock OR already selected in another row
                  const isThisRow   = Number(item.product_id) === p.id
                  const selectedElsewhere = !isThisRow && selectedIds.includes(p.id)
                  const outOfStock  = p.stock_quantity === 0
                  return (
                    <option
                      key={p.id}
                      value={p.id}
                      disabled={outOfStock || selectedElsewhere}
                    >
                      {p.name} — ₹{Number(p.price).toLocaleString('en-IN')}
                      {' '}(stock: {p.stock_quantity})
                      {selectedElsewhere ? ' — already added' : ''}
                      {outOfStock ? ' — out of stock' : ''}
                    </option>
                  )
                })}
              </Select>
              {prod && <Badge qty={prod.stock_quantity} />}
            </div>

            <input
              className={oStyles.qtyInput}
              type="number"
              min="1"
              max={prod?.stock_quantity || 999}
              value={item.quantity}
              onChange={e => updateItem(i, 'quantity', e.target.value)}
            />

            {items.length > 1 && (
              <button className={oStyles.removeRow} onClick={() => removeItem(i)}>✕</button>
            )}
          </div>
        )
      })}

      <div className={oStyles.summary}>
        <span className={oStyles.summaryLabel}>Order Total</span>
        <span className={oStyles.summaryTotal}>
          ₹{total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      </div>

      <div className={styles.formActions}>
        <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
        <Btn onClick={handleSubmit} loading={submitting}>Place Order</Btn>
      </div>
    </div>
  )
}

export default function Orders() {
  const [orders, setOrders]       = useState([])
  const [customers, setCustomers] = useState([])
  const [loading, setLoading]     = useState(true)
  const [showAdd, setShowAdd]     = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([getOrders(), getCustomers()])
      .then(([o, c]) => {
        setOrders(o.data)
        setCustomers(c.data)
      })
      .catch(() => toast.error('Failed to load orders'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const getCustomerName = (id) => {
    const c = customers.find(x => x.id === id)
    return c ? (c.name || c.email) : `Customer #${id}`
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.content}>
        <div className={styles.toolbar}>
          <span className={styles.count}>{orders.length} orders</span>
          <Btn onClick={() => setShowAdd(true)}>+ New Order</Btn>
        </div>

        {loading ? (
          <div className={styles.loading}>Loading...</div>
        ) : (
          <div className={styles.table}>
            <div className={`${styles.thead} ${styles.orderHead}`}>
              <span>Order #</span>
              <span>Customer</span>
              <span>Items</span>
              <span>Total</span>
              <span>Products</span>
            </div>
            {orders.length === 0 ? (
              <div className={styles.empty}>No orders yet — place one!</div>
            ) : (
              [...orders].reverse().map(o => (
                <div key={o.id} className={`${styles.trow} ${styles.orderRow}`}>
                  <span className={styles.mono}>#{o.id}</span>
                  <span className={styles.primary}>{getCustomerName(o.customer_id)}</span>
                  <span>{o.items?.length ?? 0} items</span>
                  <span>₹{Number(o.total_amount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
                  <span className={oStyles.itemList}>
                    {o.items?.map(it => (
                      <span key={it.id} className={oStyles.itemChip}>
                        #{it.product_id} × {it.quantity}
                      </span>
                    ))}
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* FIX: wide prop so order modal is 620px — fits multi-row order form */}
      {showAdd && (
        <Modal title="New Order" onClose={() => setShowAdd(false)} wide>
          <OrderForm onClose={() => setShowAdd(false)} onSuccess={load} />
        </Modal>
      )}
    </div>
  )
}