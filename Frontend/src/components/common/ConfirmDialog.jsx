import Modal from './Modal'
import { Btn } from './FormField'
import styles from './ConfirmDialog.module.css'

export default function ConfirmDialog({ message, onConfirm, onClose, loading }) {
  return (
    <Modal title="Confirm Delete" onClose={onClose}>
      <p className={styles.msg}>{message}</p>
      <div className={styles.actions}>
        <Btn variant="secondary" onClick={onClose}>Cancel</Btn>
        <Btn variant="danger" onClick={onConfirm} loading={loading}>Delete</Btn>
      </div>
    </Modal>
  )
}