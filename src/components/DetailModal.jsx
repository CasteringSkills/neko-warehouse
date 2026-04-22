import { CATEGORIES } from '../constants/presets';
import { estimateDaysLeft, getStatusColor, formatUnit, estDays, formatDate, getConfidenceLabel } from '../lib/estimation';
import Modal from './Modal';

export default function DetailModal({ item, onClose, onStartUsing, onMarkFinished, onRepurchase, onDelete }) {
  if (!item) return null;

  const est = estimateDaysLeft(item);
  const status = getStatusColor(est, item);
  const cat = CATEGORIES.find(c => c.id === item.category);

  return (
    <Modal show={!!item} onClose={onClose}>
      <div className="detail-header">
        <div className="item-icon large" style={{ background: status.bg }}>
          {cat?.emoji || "📦"}
        </div>
        <div>
          <h2 className="modal-title no-margin">{item.name}</h2>
          <p className="detail-meta">{formatUnit(item.quantity, item.unit)} · {cat?.label}</p>
        </div>
      </div>

      <div className="status-card" style={{ background: status.bg }}>
        <div className="status-label" style={{ color: status.text }}>{status.label}</div>
        {item.startDate && est ? (
          <div className="status-detail" style={{ color: status.text }}>
            启用于 {formatDate(item.startDate)}<br />
            预计还能用 <strong>{est.daysLeft}</strong> 天（共约 {est.totalEstimate} 天）
            {est.confidence !== "default" && (
              <><br />📊 {getConfidenceLabel(est.confidence)}：每天约 {est.ratePerDay.toFixed(1)}{item.unit}</>
            )}
            {est.confidence === "default" && (
              <><br />⏳ 智能估计中，用完一次后更准</>
            )}
          </div>
        ) : (
          <div className="status-detail-muted">
            预计可用 {estDays(item.quantity, item.dailyRate)} 天 · 点击下方开始计时
          </div>
        )}
      </div>

      {item.startDate && est && (
        <div className="progress-track">
          <div className="progress-fill" style={{
            background: status.text,
            width: `${Math.max(2, (est.daysLeft / est.totalEstimate) * 100)}%`
          }} />
        </div>
      )}

      {item.history && item.history.length > 0 && (
        <div className="history-section">
          <div className="section-label">使用记录</div>
          {item.history.map((h, i) => (
            <div key={i} className="history-row">
              第{i + 1}次 · {h.days}天用完 · 每天{h.ratePerDay.toFixed(1)}{item.unit} · {formatDate(h.date)}
            </div>
          ))}
        </div>
      )}

      {item.notes && (
        <div className="notes-box">📝 {item.notes}</div>
      )}

      <div className="detail-actions">
        {!item.startDate && (
          <button className="btn-primary full-width" onClick={() => onStartUsing(item.id)}>
            ▶ 开始使用
          </button>
        )}
        {item.startDate && (
          <button className="btn-primary full-width" onClick={() => onMarkFinished(item.id)}>
            ✓ 用完了
          </button>
        )}
        <button className="btn-secondary full-width" onClick={() => onRepurchase(item.id)}>
          🔄 已补货，重新开始
        </button>
        <button className="btn-danger full-width" onClick={() => onDelete(item.id)}>
          删除
        </button>
      </div>
    </Modal>
  );
}
