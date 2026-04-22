import { CATEGORIES } from '../constants/presets';
import { estimateDaysLeft, getStatusColor } from '../lib/estimation';

export default function Dashboard({ items, onSwitchToShopping }) {
  const activeItems = items.filter(i => i.startDate);
  const getGroup = (item) => {
    const est = estimateDaysLeft(item);
    if (!est) return null;
    if (est.daysLeft <= 7) return 'week';
    if (est.daysLeft <= 14) return 'twoWeeks';
    if (est.daysLeft <= 30) return 'month';
    return 'safe';
  };

  const groups = { week: [], twoWeeks: [], month: [], safe: [] };
  activeItems.forEach(item => {
    const g = getGroup(item);
    if (g) groups[g].push(item);
  });

  // Sort each group by urgency
  Object.values(groups).forEach(arr =>
    arr.sort((a, b) => (estimateDaysLeft(a)?.daysLeft || 0) - (estimateDaysLeft(b)?.daysLeft || 0))
  );

  const urgentCount = groups.week.length + groups.twoWeeks.length;

  const renderGroup = (title, color, items) => {
    if (items.length === 0) return null;
    return (
      <div className="dash-group">
        <div className="dash-group-title" style={{ color }}>{title}</div>
        {items.map(item => {
          const est = estimateDaysLeft(item);
          const cat = CATEGORIES.find(c => c.id === item.category);
          const status = getStatusColor(est, item);
          return (
            <div key={item.id} className="dash-item">
              <span className="dash-item-icon">{cat?.emoji || "📦"}</span>
              <span className="dash-item-name">{item.name}</span>
              <span className="dash-item-days" style={{ color: status.text }}>
                {est?.daysLeft === 0 ? "用完了" : `${est?.daysLeft}天`}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="dashboard">
      {/* Summary Card */}
      {urgentCount > 0 ? (
        <button className="dash-alert-card" onClick={onSwitchToShopping}>
          <div className="dash-alert-number">{urgentCount}</div>
          <div className="dash-alert-text">件物品需要关注</div>
          <div className="dash-alert-hint">点击查看补货清单 →</div>
        </button>
      ) : (
        <div className="dash-ok-card">
          <div className="dash-ok-emoji">😸</div>
          <div className="dash-ok-text">全部充足！</div>
        </div>
      )}

      {renderGroup("🔴 本周内", "#a03030", groups.week)}
      {renderGroup("🟡 两周内", "#8a6914", groups.twoWeeks)}
      {renderGroup("🟢 本月内", "#3a6a3a", groups.month)}

      {activeItems.length === 0 && (
        <div className="empty-state">
          <div className="empty-emoji">📦</div>
          <div className="empty-text">还没有启用的物品</div>
          <div className="empty-sub">去仓库里点"开始使用"吧</div>
        </div>
      )}
    </div>
  );
}
