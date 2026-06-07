import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'react-toastify'
import { getCustomers, createCustomer, updateCustomer, deleteCustomer } from '../api/client'
import Navbar from '../components/layout/Navbar'
import Modal from '../components/common/Modal'
import ConfirmDialog from '../components/common/ConfirmDialog'
import { FormField, Input, Btn } from '../components/common/FormField'
import styles from './TablePage.module.css'

// FIX: isEdit disables email field — backend CustomerUpdate doesn't accept email changes
function CustomerForm({ defaultValues, onSubmit, onClose, loading, isEdit = false }) {
  const { register, handleSubmit, formState: { errors } } = useForm({ defaultValues })
  return (
    <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
      <FormField label="Full Name">
        <Input placeholder="e.g. Rahul Sharma" {...register('name')} />
      </FormField>
      <FormField label={isEdit ? 'Email (cannot change)' : 'Email'} error={errors.email?.message}>
        <Input
          type="email"
          placeholder="rahul@example.com"
          disabled={isEdit}
          style={isEdit ? { opacity: 0.5, cursor: 'not-allowed' } : {}}
          error={errors.email}
          {...register('email', { required: !isEdit && 'Email is required' })}
        />
      </FormField>
      <div className={styles.formGrid}>
        <FormField label="Phone">
          <Input placeholder="+91 98765 43210" {...register('phone')} />
        </FormField>
        <FormField label="Address">
          <Input placeholder="City, State" {...register('address')} />
        </FormField>
      </div>
      <div className={styles.formActions}>
        <Btn variant="secondary" type="button" onClick={onClose}>Cancel</Btn>
        <Btn type="submit" loading={loading}>Save Customer</Btn>
      </div>
    </form>
  )
}

export default function Customers() {
  const [customers, setCustomers]   = useState([])
  const [filtered, setFiltered]     = useState([])
  const [search, setSearch]         = useState('')
  const [loading, setLoading]       = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [showAdd, setShowAdd]       = useState(false)
  const [editItem, setEditItem]     = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)

  const load = () => {
    setLoading(true)
    getCustomers()
      .then(r => { setCustomers(r.data); setFiltered(r.data) })
      .catch(() => toast.error('Failed to load customers'))
      .finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  useEffect(() => {
    const q = search.toLowerCase()
    setFiltered(
      customers.filter(c =>
        (c.name || '').toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
      )
    )
  }, [search, customers])

  const handleAdd = async (data) => {
    setSubmitting(true)
    try {
      await createCustomer({
        name: data.name || null,
        email: data.email,
        phone: data.phone || null,
        address: data.address || null
      })
      toast.success('Customer created')
      setShowAdd(false)
      load()
    } catch (e) {
      toast.error(e.message || 'Failed to create customer')
    } finally { setSubmitting(false) }
  }

  const handleEdit = async (data) => {
    setSubmitting(true)
    try {
      // FIX: only send CustomerUpdate fields — no email
      await updateCustomer(editItem.id, {
        name: data.name || null,
        phone: data.phone || null,
        address: data.address || null
      })
      toast.success('Customer updated')
      setEditItem(null)
      load()
    } catch (e) {
      toast.error(e.message || 'Failed to update customer')
    } finally { setSubmitting(false) }
  }

  const handleDelete = async () => {
    setSubmitting(true)
    try {
      await deleteCustomer(deleteItem.id)
      toast.success('Customer deleted')
      setDeleteItem(null)
      load()
    } catch (e) {
      toast.error(e.message || 'Failed to delete customer')
    } finally { setSubmitting(false) }
  }

  return (
    <div className={styles.page}>
      <Navbar search={search} onSearch={setSearch} placeholder="Search customers..." />
      <div className={styles.content}>
        <div className={styles.toolbar}>
          <span className={styles.count}>{filtered.length} customers</span>
          <Btn onClick={() => setShowAdd(true)}>+ Add Customer</Btn>
        </div>

        {loading ? (
          <div className={styles.loading}>Loading...</div>
        ) : (
          <div className={styles.table}>
            <div className={`${styles.thead} ${styles.customerHead}`}>
              <span>Name</span>
              <span>Email</span>
              <span>Phone</span>
              <span>Address</span>
              <span>Actions</span>
            </div>
            {filtered.length === 0 ? (
              <div className={styles.empty}>
                {search ? `No customers matching "${search}"` : 'No customers yet — add one!'}
              </div>
            ) : (
              filtered.map(c => (
                <div key={c.id} className={`${styles.trow} ${styles.customerRow}`}>
                  <span className={styles.primary}>{c.name || '—'}</span>
                  <span>{c.email}</span>
                  <span>{c.phone || '—'}</span>
                  <span>{c.address || '—'}</span>
                  <span className={styles.actions}>
                    <button className={styles.editBtn} onClick={() => setEditItem(c)}>Edit</button>
                    <button className={styles.delBtn} onClick={() => setDeleteItem(c)}>Delete</button>
                  </span>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {showAdd && (
        <Modal title="Add Customer" onClose={() => setShowAdd(false)}>
          <CustomerForm
            onSubmit={handleAdd}
            onClose={() => setShowAdd(false)}
            loading={submitting}
          />
        </Modal>
      )}

      {editItem && (
        <Modal title="Edit Customer" onClose={() => setEditItem(null)}>
          <CustomerForm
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
          message={`Delete customer "${deleteItem.name || deleteItem.email}"? This cannot be undone.`}
          onConfirm={handleDelete}
          onClose={() => setDeleteItem(null)}
          loading={submitting}
        />
      )}
    </div>
  )
}