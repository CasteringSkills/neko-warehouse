import { estimateDaysLeft } from './estimation';

export function canNotify() {
  return 'Notification' in window;
}

export async function requestPermission() {
  if (!canNotify()) return 'denied';
  const result = await Notification.requestPermission();
  return result;
}

export function getPermissionState() {
  if (!canNotify()) return 'denied';
  return Notification.permission;
}

export function checkAndNotify(items, threshold = 0.25) {
  if (getPermissionState() !== 'granted') return;

  const lowItems = items.filter(item => {
    if (!item.startDate) return false;
    const est = estimateDaysLeft(item);
    if (!est) return false;
    return est.daysLeft / est.totalEstimate <= threshold;
  });

  if (lowItems.length === 0) return;

  const names = lowItems.map(i => i.name).join('、');
  const title = lowItems.length === 1 ? `${lowItems[0].name} 快用完了` : `${lowItems.length} 件物品该补货了`;
  const body = lowItems.length === 1
    ? `预计还能用 ${estimateDaysLeft(lowItems[0])?.daysLeft || 0} 天`
    : names;

  new Notification(title, {
    body,
    icon: '/icon-192.png',
    tag: 'neko-restock',
  });
}
