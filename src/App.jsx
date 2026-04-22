import { useState, useCallback, useEffect } from 'react';
import { useItems, useSettings } from './hooks/useStorage';
import { CATEGORIES } from './constants/presets';
import { estimateDaysLeft } from './lib/estimation';
import { checkAndNotify } from './lib/notifications';
import { loadItems } from './lib/storage';
import ItemCard from './components/ItemCard';
import AddModal from './components/AddModal';
import DetailModal from './components/DetailModal';
import ShoppingList from './components/ShoppingList';
import Dashboard from './components/Dashboard';
import SettingsPanel from './components/SettingsPanel';
import AIImport from './components/AIImport';
import Toast from './components/Toast';
import './styles/global.css';

export default function App() {
  const { items, loading, save } = useItems();
  const { settings, save: saveSettings } = useSettings();
  const [activeTab, setActiveTab] = useState('inventory');
  const [showAdd, setShowAdd] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showAIImport, setShowAIImport] = useState(false);
  const [filter, setFilter] = useState('all');
  const [toast, setToast] = useState(null);

  const showToast = useCallback((msg, type = "info") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2500);
  }, []);

  // Check notifications on load
  useEffect(() => {
    if (settings?.notificationsEnabled && items.length > 0) {
      checkAndNotify(items, settings.notificationThreshold);
    }
  }, [settings?.notificationsEnabled, items.length]);

  const addItem = useCallback((newItem) => {
    save([newItem, ...items]);
    showToast("✓ 已添加", "success");
  }, [items, save, showToast]);

  const startUsing = useCallback((id) => {
    save(items.map(i => i.id === id ? { ...i, startDate: Date.now() } : i));
    setShowDetail(null);
    showToast("▶ 已开始计时", "success");
  }, [items, save, showToast]);

  const markFinished = useCallback((id) => {
    const item = items.find(i => i.id === id);
    if (!item || !item.startDate) return;
    const days = Math.max(1, Math.round((Date.now() - item.startDate) / (1000 * 60 * 60 * 24)));
    const ratePerDay = item.quantity / days;
    const newHistory = [...(item.history || []), { ratePerDay, date: Date.now(), days }].slice(-10);
    save(items.map(i => i.id === id ? { ...i, startDate: null, history: newHistory } : i));
    setShowDetail(null);
    showToast("✓ 已记录", "success");
  }, [items, save, showToast]);

  const repurchase = useCallback((id) => {
    const item = items.find(i => i.id === id);
    if (!item) return;
    if (item.startDate) {
      const days = Math.max(1, Math.round((Date.now() - item.startDate) / (1000 * 60 * 60 * 24)));
      const ratePerDay = item.quantity / days;
      const newHistory = [...(item.history || []), { ratePerDay, date: Date.now(), days }].slice(-10);
      save(items.map(i => i.id === id ? { ...i, startDate: Date.now(), history: newHistory } : i));
    } else {
      save(items.map(i => i.id === id ? { ...i, startDate: Date.now() } : i));
    }
    setShowDetail(null);
    showToast("🔄 已重新开始", "success");
  }, [items, save, showToast]);

  const deleteItem = useCallback((id) => {
    save(items.filter(i => i.id !== id));
    setShowDetail(null);
    showToast("已删除", "info");
  }, [items, save, showToast]);

  const handleDataImported = useCallback(async () => {
    const freshItems = await loadItems();
    save(freshItems);
  }, [save]);

  const filtered = filter === 'all' ? items : items.filter(i => i.category === filter);
  const alertCount = items.filter(i => {
    const est = estimateDaysLeft(i);
    return est && i.startDate && est.daysLeft / est.totalEstimate <= 0.25;
  }).length;
  const detailItem = showDetail ? items.find(i => i.id === showDetail) : null;

  if (loading) {
    return <div className="loading">加载中...</div>;
  }

  return (
    <div className="app">
      <Toast toast={toast} />

      {/* Header */}
      <div className="header">
        <div className="header-top">
          <div>
            <h1 className="app-title">猫猫的小仓库</h1>
            <p className="app-subtitle">
              {items.length} 件物品
              {alertCount > 0 && <span className="alert-badge">{alertCount} 件该补货</span>}
            </p>
          </div>
          <div className="header-actions">
            <button className="btn-settings" onClick={() => setShowSettings(true)}>⚙️</button>
            {activeTab === 'inventory' && (
              <button className="btn-add" onClick={() => setShowAdd(true)}>+</button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div className="tab-bar">
          <button className={`tab ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventory')}>📦 仓库</button>
          <button className={`tab ${activeTab === 'shopping' ? 'active' : ''}`}
            onClick={() => setActiveTab('shopping')}>
            🛒 补货{alertCount > 0 && <span className="tab-badge">{alertCount}</span>}
          </button>
          <button className={`tab ${activeTab === 'dashboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('dashboard')}>📊 总览</button>
        </div>

        {/* Category filter (inventory tab only) */}
        {activeTab === 'inventory' && (
          <div className="filter-bar">
            <button className={`filter-chip ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}>全部</button>
            {CATEGORIES.map(c => (
              <button key={c.id}
                className={`filter-chip ${filter === c.id ? 'active' : ''}`}
                onClick={() => setFilter(c.id)}>
                {c.emoji} {c.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="content">
        {activeTab === 'inventory' && (
          <>
            {filtered.length === 0 && (
              <div className="empty-state">
                <div className="empty-emoji">🐾</div>
                <div className="empty-text">
                  {items.length === 0 ? "还没有添加任何物品" : "这个分类下还没有物品"}
                </div>
                {items.length === 0 && (
                  <div className="empty-sub">点击右上角 + 开始管理吧</div>
                )}
              </div>
            )}
            {filtered.map(item => (
              <ItemCard
                key={item.id}
                item={item}
                onClick={setShowDetail}
                onMarkFinished={markFinished}
                onRepurchase={repurchase}
              />
            ))}
          </>
        )}

        {activeTab === 'shopping' && (
          <ShoppingList items={items} onRepurchase={repurchase} />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard items={items} onSwitchToShopping={() => setActiveTab('shopping')} />
        )}
      </div>

      {/* Modals */}
      <AddModal
        show={showAdd}
        onClose={() => setShowAdd(false)}
        onAdd={addItem}
        existingNames={items.map(i => i.name)}
      />

      <DetailModal
        item={detailItem}
        onClose={() => setShowDetail(null)}
        onStartUsing={startUsing}
        onMarkFinished={markFinished}
        onRepurchase={repurchase}
        onDelete={deleteItem}
      />

      <SettingsPanel
        show={showSettings}
        onClose={() => setShowSettings(false)}
        settings={settings}
        onSaveSettings={saveSettings}
        onDataImported={handleDataImported}
        showToast={showToast}
        onOpenAIImport={() => { setShowSettings(false); setShowAIImport(true); }}
      />

      <AIImport
        show={showAIImport}
        onClose={() => setShowAIImport(false)}
        onDataImported={handleDataImported}
        showToast={showToast}
      />
    </div>
  );
}
