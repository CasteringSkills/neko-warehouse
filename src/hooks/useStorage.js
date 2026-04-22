import { useState, useEffect, useCallback } from 'react';
import { loadItems, saveItems, loadSettings, saveSettings } from '../lib/storage';

export function useItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadItems().then(data => {
      setItems(data);
      setLoading(false);
    });
  }, []);

  const save = useCallback(async (newItems) => {
    setItems(newItems);
    await saveItems(newItems);
  }, []);

  return { items, loading, save };
}

export function useSettings() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    loadSettings().then(setSettings);
  }, []);

  const save = useCallback(async (newSettings) => {
    setSettings(newSettings);
    await saveSettings(newSettings);
  }, []);

  return { settings, save };
}
