import { useCallback, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '@/app/hooks'
import { useClickOutside } from '@/shared/hooks'
import { NotificationList } from '../components/NotificationList'
import {
  allNotificationsRead,
  notificationRead,
  notificationsCleared,
  selectAllNotifications,
  selectUnreadCount,
} from '../model/notificationsSlice'

export function NotificationBell() {
  const dispatch = useAppDispatch()
  const items = useAppSelector(selectAllNotifications)
  const unread = useAppSelector(selectUnreadCount)
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const close = useCallback(() => setOpen(false), [])
  useClickOutside(ref, close, open)

  return (
    <div className="bell" ref={ref}>
      <button
        type="button"
        className="icon-btn"
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 0 1-3.46 0" />
        </svg>
        {unread > 0 && <span className="bell__badge">{unread > 9 ? '9+' : unread}</span>}
      </button>

      {open && (
        <div className="bell__panel" role="dialog" aria-label="Notifications">
          <div className="bell__header">
            <strong>Notifications</strong>
            <div className="bell__actions">
              <button type="button" className="link-btn" onClick={() => dispatch(allNotificationsRead())} disabled={!unread}>
                Mark all read
              </button>
              <button type="button" className="link-btn" onClick={() => dispatch(notificationsCleared())} disabled={!items.length}>
                Clear
              </button>
            </div>
          </div>
          <NotificationList
            items={items}
            onItemClick={(id) => {
              dispatch(notificationRead(id))
              setOpen(false)
            }}
          />
        </div>
      )}
    </div>
  )
}
