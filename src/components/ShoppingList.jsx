import { CATEGORIES } from '../constants/presets';
import { estimateDaysLeft, getStatusColor } from '../lib/estimation';

export default function ShoppingList({ items, onRepurchase }) {
  const lowItems = items
    .filter(item => {
      if (!item.startDate) return false;
      const est = estimateDaysLeft(item);
      return est && est.daysLeft / est.totalEstimate <= 0.3;
    })
    .sort((a, b) => {
      const ea = estimateDaysLeft(a);
      const eb = estimateDaysLeft(b);
      return (ea?.daysLeft || 0) - (eb?.daysLeft || 0);
    });

  const copyList = () => {
    const text = lowItems.map(item => {
      const est = estimateDaysLeft(item);
      return `· ${item.name}（约剩${est?.daysLeft || 0}天）`;
    }).join('\n');
    const header = `🛒 需要补货（${lowItems.length}件）\n`;
    navigator.clipboard.writeText(header + text).catch(() => {});
  };

  if (lowItems.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-emoji">✨</div>
        <div className="empty-text">全部充足，不用补货！</div>
        <div className="empty-sub">猫猫好棒 🐾</div>
      </div>
    );
  }

  return (
    <div className="shopping-list">
      <div className="shopping-header">
        <span className="shopping-count">{lowItems.length} 件需要补货</span>
        <button className="btn-copy" onClick={copyList}>📋 复制清单</button>
      </div>
      {lowItems.map(item => {
        const est = estimateDaysLeft(item);
        const status = getStatusColor(est, item);
        const cat = CATEGORIES.find(c => c.id === item.category);
        return (
          <div key={item.id} className="shopping-item">
            <div className="item-icon" style={{ background: status.bg }}>
              {cat?.emoji || "📦"}
            </div>
            <div className="shopping-info">
              <div className="item-name">{item.name}</div>
              <div className="shopping-urgency" style={{ color: status.text }}>
                {est?.daysLeft === 0 ? "已经用完了" : `约剩 ${est?.daysLeft} 天`}
              </div>
            </div>
            <button className="btn-purchased" onClick={() => onRepurchase(item.id)}>
              已买 ✓
            </button>
          </div>
        );
      })}
    </div>
  );
}
