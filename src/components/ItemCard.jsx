import { CATEGORIES } from '../constants/presets';
import { estimateDaysLeft, getStatusColor, formatUnit, estDays } from '../lib/estimation';
import SwipeableItem from './SwipeableItem';

export default function ItemCard({ item, onClick, onMarkFinished, onRepurchase }) {
  const est = estimateDaysLeft(item);
  const status = getStatusColor(est, item);
  const cat = CATEGORIES.find(c => c.id === item.category);

  return (
    <SwipeableItem
      onSwipeLeft={() => onMarkFinished(item.id)}
      onSwipeRight={() => onRepurchase(item.id)}
    >
      <button className="item-card" onClick={() => onClick(item.id)}>
        <div className="item-icon" style={{ background: status.bg }}>
          {cat?.emoji || "📦"}
        </div>
        <div className="item-info">
          <div className="item-name-row">
            <span className="item-name">{item.name}</span>
            <span className="item-qty">{formatUnit(item.quantity, item.unit)}</span>
          </div>
          <div className="item-status-row">
            {!item.startDate ? (
              <span>约可用 {estDays(item.quantity, item.dailyRate)}天 · 未启用</span>
            ) : est ? (
              <>
                <span style={{ color: status.text, fontWeight: 500 }}>{status.label}</span>
                {est.daysLeft > 0 && <span> · 约剩 {est.daysLeft} 天</span>}
                {(est.confidence === "learned" || est.confidence === "high" || est.confidence === "medium") && est.confidence !== "default" && (
                  <span className={`confidence-badge confidence-${est.confidence}`}>
                    {est.confidence === "high" ? "靠谱" : est.confidence === "medium" ? "还行" : "已学习"}
                  </span>
                )}
              </>
            ) : null}
          </div>
        </div>
        <div className="item-chevron">›</div>
      </button>
    </SwipeableItem>
  );
}
