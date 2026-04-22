import { get, set, del, keys } from 'idb-keyval';

const STORAGE_KEY = 'neko-warehouse-items';
const SETTINGS_KEY = 'neko-warehouse-settings';

export async function loadItems() {
  try {
    const data = await get(STORAGE_KEY);
    return data || [];
  } catch {
    return [];
  }
}

export async function saveItems(items) {
  await set(STORAGE_KEY, items);
}

export async function loadSettings() {
  try {
    const data = await get(SETTINGS_KEY);
    return data || getDefaultSettings();
  } catch {
    return getDefaultSettings();
  }
}

export async function saveSettings(settings) {
  await set(SETTINGS_KEY, settings);
}

export function getDefaultSettings() {
  return {
    notificationsEnabled: false,
    notificationThreshold: 0.25,
    restockAlertDays: 7,
  };
}

export async function exportAllData() {
  const items = await loadItems();
  const settings = await loadSettings();
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    items,
    settings,
  };
}

export async function importAllData(data) {
  if (!data || !data.items || !Array.isArray(data.items)) {
    throw new Error('Invalid data format');
  }
  await saveItems(data.items);
  if (data.settings) {
    await saveSettings(data.settings);
  }
}
