import styles from './FormField.module.css'

export function FormField({ label, error, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>{label}</label>
      {children}
      {error && <span className={styles.error}>{error}</span>}
    </div>
  )
}

export function Input({ error, ...props }) {
  return (
    <input
      className={`${styles.input} ${error ? styles.inputError : ''}`}
      {...props}
    />
  )
}

export function Select({ error, children, ...props }) {
  return (
    <select
      className={`${styles.input} ${error ? styles.inputError : ''}`}
      {...props}
    >
      {children}
    </select>
  )
}

// FIX: destructure `loading` so it never reaches the DOM as an unknown prop
export function Btn({ variant = 'primary', loading = false, children, ...props }) {
  return (
    <button
      className={`${styles.btn} ${styles[variant]}`}
      disabled={loading || props.disabled}
      {...props}
    >
      {loading ? <span className={styles.spinner} /> : children}
    </button>
  )
}