import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { selectNotificationById, selectToastIds, toastDismissed } from '../model/notificationsSlice'

const TOAST_LIFETIME_MS = 5000

function Toast({ id }: { id: string }) {
  const dispatch = useAppDispatch()
  const notification = useAppSelector((state) => selectNotificationById(state, id))

  useEffect(() => {
    const timer = window.setTimeout(() => dispatch(toastDismissed(id)), TOAST_LIFETIME_MS)
    return () => window.clearTimeout(timer)
  }, [dispatch, id])

  if (!notification) return null

  return (
    <div className={`toast toast--${notification.type}`} role={notification.type === 'error' ? 'alert' : 'status'}>
      <div className="toast__body">
        <strong>{notification.title}</strong>
        <span>{notification.message}</span>
        {notification.link && (
          <Link className="link small" to={notification.link} onClick={() => dispatch(toastDismissed(id))}>
            View report →
          </Link>
        )}
      </div>
      <button type="button" className="toast__close" aria-label="Dismiss" onClick={() => dispatch(toastDismissed(id))}>
        ×
      </button>
    </div>
  )
}

/** Shows the latest notifications as temporary pop-ups in the corner. */
export function ToastStack() {
  const ids = useAppSelector(selectToastIds)
  return (
    <div className="toasts" aria-live="polite">
      {ids.slice(-3).map((id) => (
        <Toast key={id} id={id} />
      ))}
    </div>
  )
}
