import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { EventItem, NotifyOffset } from './models';

const CHANNEL_ID = 'hushnote-reminders';
const canNotify = Platform.OS === 'ios' || Platform.OS === 'android';

export function configureNotifications(): void {
  if (!canNotify) return;
  try {
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: true,
        shouldSetBadge: false,
      }),
    });

    if (Platform.OS === 'android') {
      void Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Reminders & Important Days',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [0, 180, 120, 180],
        lightColor: '#C95A33',
      }).catch(() => undefined);
    }
  } catch {
    // Graceful no-op in unsupported environments
  }
}

export async function ensureNotificationPermission(): Promise<boolean> {
  if (!canNotify) return false;
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  } catch {
    return false;
  }
}

export async function cancelNotification(id?: string): Promise<void> {
  if (!canNotify || !id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // Ignore if already delivered/cancelled
  }
}

export async function cancelNotifications(ids?: string[]): Promise<void> {
  if (!canNotify || !ids || ids.length === 0) return;
  await Promise.all(ids.map((id) => cancelNotification(id)));
}

export async function scheduleTaskReminder(
  taskText: string,
  triggerDate: Date
): Promise<string | null> {
  if (!canNotify) return null;
  if (triggerDate.getTime() <= Date.now() + 5000) return null;

  const granted = await ensureNotificationPermission();
  if (!granted) return null;

  try {
    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: 'HushNote reminder',
        body: taskText,
        sound: true,
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: triggerDate,
        channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
      },
    });
    return id;
  } catch {
    return null;
  }
}

function offsetLabel(offset: NotifyOffset, title: string): { heading: string; body: string } {
  if (offset === 0) return { heading: 'Today is the day', body: title };
  if (offset === 1) return { heading: 'Tomorrow', body: `${title} is coming up tomorrow` };
  if (offset === 7) return { heading: '1 week away', body: `${title} is in 7 days` };
  return { heading: `${offset} days away`, body: `${title} is coming up in ${offset} days` };
}

export async function scheduleEventReminders(event: EventItem): Promise<string[]> {
  if (!canNotify || event.notifyOffsets.length === 0) return [];
  const granted = await ensureNotificationPermission();
  if (!granted) return [];

  const [y, m, d] = event.date.split('-').map((n) => parseInt(n, 10));
  if (!y || !m || !d) return [];

  const ids: string[] = [];
  for (const offset of event.notifyOffsets) {
    // Schedule at 9:00 AM local time, `offset` days before the event
    const triggerDate = new Date(y, m - 1, d - offset, 9, 0, 0, 0);
    if (triggerDate.getTime() <= Date.now() + 5000) continue;

    const copy = offsetLabel(offset, event.title);
    try {
      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: `HushNote · ${copy.heading}`,
          body: event.note?.trim() ? `${copy.body} — ${event.note.trim()}` : copy.body,
          sound: true,
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: triggerDate,
          channelId: Platform.OS === 'android' ? CHANNEL_ID : undefined,
        },
      });
      ids.push(id);
    } catch {
      // Skip failing individual trigger
    }
  }
  return ids;
}

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function daysUntilDate(dateKey: string): number {
  const [y, m, d] = dateKey.split('-').map((n) => parseInt(n, 10));
  if (!y || !m || !d) return 9999;
  const target = new Date(y, m - 1, d, 0, 0, 0, 0);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatReminderShort(iso: string): string {
  try {
    const date = new Date(iso);
    const now = new Date();
    const todayStr = now.toDateString();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const timeStr = date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    if (date.toDateString() === todayStr) return `Today · ${timeStr}`;
    if (date.toDateString() === tomorrow.toDateString()) return `Tmrw · ${timeStr}`;
    const dayStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return `${dayStr} · ${timeStr}`;
  } catch {
    return 'Reminder set';
  }
}

export function formatEventDateLabel(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map((n) => parseInt(n, 10));
  if (!y || !m || !d) return dateKey;
  return new Date(y, m - 1, d).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}
