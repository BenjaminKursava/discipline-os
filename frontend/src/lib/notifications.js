/**
 * Thin wrapper around the Web Notifications API. Permission is requested
 * lazily on first use; calls are no-ops when unsupported or denied.
 */
export function notificationsSupported() {
  return typeof window !== 'undefined' && 'Notification' in window
}

export async function ensureNotificationPermission() {
  if (!notificationsSupported()) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  const result = await Notification.requestPermission()
  return result === 'granted'
}

export async function notify(title, options = {}) {
  const ok = await ensureNotificationPermission()
  if (!ok) return null
  try {
    return new Notification(title, { ...options })
  } catch {
    return null
  }
}
