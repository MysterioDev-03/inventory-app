import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import { getProducts, createProduct, updateProduct, deleteProduct } from '../api/client'
import Navbar from '../components/layout/Navbar'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Badge from '../components/common/Badge'
import { FormField, Input, Btn } from '../components/common/FormField'
import styles from './TablePage.module.css'

// FIX: isEdit prop disables SKU field (backend doesn't allow SKU change via PUT)
function ProductForm({ defaultValues, onSubmit, onClose, loading, isEdit = false }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
      <div className={styles.formGrid}>
        <FormField label="Product Name" error={errors.name?.message}>
          <Input
            placeholder="e.g. Wireless Mouse"
            error={errors.name}
            {...register('name', { required: 'Name is required' })}
          />
        </FormField>
        <FormField label={isEdit ? 'SKU (cannot change)' : 'SKU'} error={errors.sku?.message}>
          <Input
            placeholder="e.g. WM-001"
            error={errors.sku}
            disabled={isEdit}
            style={isEdit ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
            {...register('sku', { required: !isEdit && 'SKU is required' })}
          />
        </FormField>
        <FormField label="Price (₹)" error={errors.price?.message}>
          <Input
            type="number"
            step="0.01"
            placeholder="0.00"
            error={errors.price}
            {...register('price', {
              required: 'Price is required',
              min: { value: 0, message: 'Must be positive' }
            })}
          />
        </FormField>
        <FormField label="Stock Quantity" error={errors.stock_quantity?.message}>
          <Input
            type="number"
            placeholder="0"
            error={errors.stock_quantity}
            {...register('stock_quantity', {
              required: 'Stock is required',
              min: { value: 0, message: 'Must be 0 or more' }
            })}
          />
        </FormField>
      </div>
      <FormField label="Description">
        <Input placeholder="Optional description" {...register('description')} />
      </FormField>
      <div className={styles.formActions}>
        <Btn variant="secondary" type="button" onClick={onClose}>Cancel</Btn>
        <Btn type="submit" loading={loading}>Save Product</Btn>
      </div>
    </form>
  )
}

export default function Products() {
  const [products, setProducts]   = useState([])
  const [filtered, setFiltered]   = useState([])
  const [search, setSearch]       = useState('')
  const [loading, setLoading]     = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showAdd, setShowAdd]     = useState(false)
  const [editItem, setEditItem]   = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)

  const load = () => {
    setLoading(true)
    getProducts()
      .then(r => { setProducts(r.data); setFiltered(r.data) })
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(
      products.filter(p =>
        p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      )
    )
  }, [search, products])

  const handleAdd = async (data) => {
    setSubmitting(true)
    try {
      await createProduct({
        name: data.name,
        sku: data.sku,
        description: data.description || null,
        price: Number(data.price),
        stock_quantity: Number(data.stock_quantity)
      })
      toast.success('Product created')
      setShowAdd(false)
      load()
    } catch (e) {
      toast.error(e.message || 'Failed to create product')
    } finally { setSubmitting(false) }
  }

  const handleEdit = async (data) => {
    setSubmitting(true)
    try {
      // FIX: only send fields that ProductUpdate accepts — no sku, id, created_at
      await updateProduct(editItem.id, {
        name: data.name,
        description: data.description || null,
        price: Number(data.price),
        stock_quantity: Number(data.stock_quantity)
      })
      toast.success('Product updated')
      setEditItem(null)
      load()
    } catch (e) {
      toast.error(e.message || 'Failed to update product')
    } finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    setSubmitting(true)
    try {
      await deleteProduct(deleteItem.id)
      toast.success('Product deleted')
      setDeleteItem(null)
      load()
    } catch (e) {
      toast.error(e.message || 'Failed to delete product')
    } finally { setSubmitting(false) }
  }

  return (
    <div className={styles.page}>
      <Navbar search={search} onSearch={setSearch} placeholder="Search products..." />
      <div className={styles.content}>
        <div className={styles.toolbar}>
          <span className={styles.count}>{filtered.length} products</span>
          <Btn onClick={() => setShowAdd(true)}>+ Add Product</Btn>
        </div>

        {loading ? (
          <div className={styles.loading}>Loading...</div>
        ) : (
          <div className={styles.table}>
            <div className={`${styles.thead} ${styles.productHead}`}>
              <span>Name</span>
              <span>SKU</span>
              <span>Price</span>
              <span>Stock</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            {filtered.length === 0 ? (
              <div className={styles.empty}>
                {search ? `No products matching "${search}"` : 'No products yet — add one!'}
              </div>
            ) : (
              filtered.map(p => (
                <div key={p.id} className={`${styles.trow} ${styles.productRow}`}>
                  <span className={styles.primary}>{p.name}</span>
                  <span className={styles.mono}>{p.sku}</span>
                  <span>₹{Number(p.price).toLocaleString('en-IN')}</span>
                  <span>{p.stock_quantity}</span>
                  <span><Badge qty={p.stock_quantity} /></span>
                  <span className={styles.actions}>
                    <button className={styles.editBtn} onClick={() => setEditItem(p)}>Edit</button>
                    <button className={styles.delBtn} onClick={() => setDeleteItem(p)}>Delete</button>
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {showAdd && (
        <Modal title="Add Product" onClose={() => setShowAdd(false)}>
          <ProductForm
            onSubmit={handleAdd}
            onClose={() => setShowAdd(false)}
            loading={submitting}
          />
        </Modal>
      )}

      {editItem && (
        <Modal title="Edit Product" onClose={() => setEditItem(null)}>
          <ProductForm
            defaultValues={editItem}
            onSubmit={handleEdit}
            onClose={() => setEditItem(null)}
            loading={submitting}
            isEdit={true}
          />
        </Modal>
      )}

      {deleteItem && (
        <ConfirmDialog
          message={`Delete "${deleteItem.name}" (SKU: ${deleteItem.sku})? This cannot be undone.`}
          onConfirm={handleDelete}
          onClose={() => setDeleteItem(null)}
          loading={submitting}
        />
      )}
    </div>
  )
}