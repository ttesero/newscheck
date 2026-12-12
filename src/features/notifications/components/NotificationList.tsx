import { Link } from 'react-router-dom'
import { formatRelativeTime } from '@/shared/lib/format'
import type { AppNotification } from '../model/notificationsSlice'

interface NotificationListProps {
  items: AppNotification[]
  onItemClick: (id: string) => void
}

export function NotificationList({ items, onItemClick }: NotificationListProps) {
  if (items.length === 0) return <p className="notif-empty">No notifications yet</p>

  return (
    <ul className="notif-list">
      {items.map((n) => {
        const body = (
          <>
            <span className={`notif__dot notif__dot--${n.type}`} aria-hidden="true" />
            <span className="notif__content">
              <span className="notif__title">{n.title}</span>
              <span className="notif__message">{n.message}</span>
              <span className="notif__time">{formatRelativeTime(n.createdAt)}</span>
            </span>
          </>
        )
        return (
          <li key={n.id} className={`notif ${n.read ? '' : 'notif--unread'}`}>
            {n.link ? (
              <Link to={n.link} className="notif__inner" onClick={() => onItemClick(n.id)}>
                {body}
              </Link>
            ) : (
              <button type="button" className="notif__inner" onClick={() => onItemClick(n.id)}>
                {body}
              </button>
            )}
          </li>
        )
      })}
    </ul>
  )
}
