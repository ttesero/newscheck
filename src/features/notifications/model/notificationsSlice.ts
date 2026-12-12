import { createEntityAdapter, createSlice, nanoid, type PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '@/app/store'

export type NotificationType = 'success' | 'error' | 'warning' | 'info'

export interface AppNotification {
  id: string
  type: NotificationType
  title: string
  message: string
  createdAt: string
  read: boolean
  /** optional in-app link, e.g. to the analysis report */
  link?: string
}

const adapter = createEntityAdapter<AppNotification>({
  sortComparer: (a, b) => b.createdAt.localeCompare(a.createdAt),
})

const MAX_STORED = 30

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState: adapter.getInitialState({ toastIds: [] as string[] }),
  reducers: {
    notificationAdded: {
      reducer(state, action: PayloadAction<AppNotification>) {
        adapter.addOne(state, action.payload)
        state.toastIds.push(action.payload.id)
        // keep the list bounded
        const overflow = state.ids.slice(MAX_STORED)
        adapter.removeMany(state, overflow)
      },
      prepare(input: Pick<AppNotification, 'type' | 'title' | 'message' | 'link'>) {
        return { payload: { ...input, id: nanoid(), createdAt: new Date().toISOString(), read: false } }
      },
    },
    toastDismissed(state, action: PayloadAction<string>) {
      state.toastIds = state.toastIds.filter((id) => id !== action.payload)
    },
    notificationRead(state, action: PayloadAction<string>) {
      adapter.updateOne(state, { id: action.payload, changes: { read: true } })
    },
    allNotificationsRead(state) {
      adapter.updateMany(
        state,
        state.ids.map((id) => ({ id, changes: { read: true } })),
      )
    },
    notificationsCleared(state) {
      adapter.removeAll(state)
      state.toastIds = []
    },
  },
})

export const { notificationAdded, toastDismissed, notificationRead, allNotificationsRead, notificationsCleared } =
  notificationsSlice.actions
export const notificationsReducer = notificationsSlice.reducer

export const { selectAll: selectAllNotifications, selectById: selectNotificationById } = adapter.getSelectors(
  (state: RootState) => state.notifications,
)
export const selectUnreadCount = (state: RootState) =>
  state.notifications.ids.filter((id) => !state.notifications.entities[id].read).length
export const selectToastIds = (state: RootState) => state.notifications.toastIds
