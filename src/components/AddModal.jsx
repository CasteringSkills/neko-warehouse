import { useState } from 'react';
import { CATEGORIES, PRESETS } from '../constants/presets';
import { estDays, formatUnit } from '../lib/estimation';
import NumInput from './NumInput';
import Modal from './Modal';

export default function AddModal({ show, onClose, onAdd, existingNames }) {
  const [addMode, setAddMode] = useState("preset");
  const [selectedCat, setSelectedCat] = useState("skincare");
  const [presetEditing, setPresetEditing] = useState(null);
  const [customForm, setCustomForm] = useState({ name: "", unit: "ml", quantity: 200, dailyRate: 2.0, notes: "" });

  const alreadyAdded = new Set(existingNames);

  const addFromPreset = (preset) => {
    setPresetEditing({
      name: preset.name, category: selectedCat, unit: preset.unit,
      quantity: preset.defaultQty, dailyRate: preset.dailyRate, tip: preset.tip, notes: "",
    });
  };

  const confirmPresetAdd = () => {
    if (!presetEditing) return;
    const qty = parseFloat(presetEditing.quantity);
    const rate = parseFloat(presetEditing.dailyRate);
    if (isNaN(qty) || qty <= 0 || isNaN(rate) || rate <= 0) return;
    onAdd({
      id: Date.now().toString(), name: presetEditing.name, category: presetEditing.category,
      quantity: qty, unit: presetEditing.unit, dailyRate: rate,
      notes: presetEditing.notes, startDate: null, history: [], createdAt: Date.now(),
    });
    setPresetEditing(null);
  };

  const addCustomItem = () => {
    if (!customForm.name.trim()) return;
    const qty = parseFloat(customForm.quantity);
    const rate = parseFloat(customForm.dailyRate);
    if (isNaN(qty) || qty <= 0 || isNaN(rate) || rate <= 0) return;
    onAdd({
      id: Date.now().toString(), name: customForm.name.trim(), category: selectedCat,
      quantity: qty, unit: customForm.unit, dailyRate: rate,
      notes: customForm.notes, startDate: null, history: [], createdAt: Date.now(),
    });
    setCustomForm({ name: "", unit: "ml", quantity: 200, dailyRate: 2.0, notes: "" });
    onClose();
  };

  const handleClose = () => {
    setPresetEditing(null);
    onClose();
  };

  return (
    <Modal show={show} onClose={handleClose}>
      {presetEditing ? (
        <>
          <button className="btn-back" onClick={() => setPresetEditing(null)}>← 返回列表</button>
          <h2 className="modal-title">{presetEditing.name}</h2>
          {presetEditing.tip && <p className="preset-tip">���� {presetEditing.tip}</p>}

          <label className="field-label">容量 / 数量</label>
          <NumInput value={presetEditing.quantity} unit={presetEditing.unit}
            onChange={v => setPresetEditing({ ...presetEditing, quantity: v })} />

          <label className="field-label">每天用量（可调整）</label>
          <NumInput value={presetEditing.dailyRate} unit={`${presetEditing.unit}/天`}
            onChange={v => setPresetEditing({ ...presetEditing, dailyRate: v })} />

          <div className="est-box">
            📊 预计可用 <strong>{estDays(presetEditing.quantity, presetEditing.dailyRate)}</strong> 天
          </div>

          <label className="field-label">备注（选填）</label>
          <textarea value={presetEditing.notes}
            onChange={e => setPresetEditing({ ...presetEditing, notes: e.target.value })}
            placeholder="例如：XX牌的" rows={2} className="textarea" />

          <button className="btn-primary full-width" onClick={confirmPresetAdd}>添加到小仓库</button>
        </>
      ) : (
        <>
          <h2 className="modal-title">添加物品</h2>
          <div className="mode-tabs">
            <button className={`mode-tab ${addMode === "preset" ? "active" : ""}`}
              onClick={() => setAddMode("preset")}>📋 从列表选</button>
            <button className={`mode-tab ${addMode === "custom" ? "active" : ""}`}
              onClick={() => setAddMode("custom")}>✏️ 自定义</button>
          </div>

          <div className="cat-chips">
            {CATEGORIES.map(c => (
              <button key={c.id}
                className={`cat-chip ${selectedCat === c.id ? "active" : ""}`}
                onClick={() => setSelectedCat(c.id)}>
                {c.emoji} {c.label}
              </button>
            ))}
          </div>

          {addMode === "preset" ? (
            <div className="preset-list">
              {(PRESETS[selectedCat] || []).map((p, i) => {
                const added = alreadyAdded.has(p.name);
                return (
                  <button key={i} className={`preset-item ${added ? "disabled" : ""}`}
                    onClick={() => !added && addFromPreset(p)} disabled={added}>
                    <div>
                      <div className="preset-name">
                        {p.name}{added && <span className="already-added">已添加</span>}
                      </div>
                      <div className="preset-meta">{formatUnit(p.defaultQty, p.unit)} · 约{estDays(p.defaultQty, p.dailyRate)}天</div>
                    </div>
                    {!added && <span className="preset-plus">+</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <label className="field-label">名称</label>
              <input value={customForm.name}
                onChange={e => setCustomForm({ ...customForm, name: e.target.value })}
                placeholder="输入物品名称" className="text-input" />

              <label className="field-label">计量方式</label>
              <div className="unit-tabs">
                {["ml", "g", "个"].map(u => (
                  <button key={u}
                    className={`unit-tab ${customForm.unit === u ? "active" : ""}`}
                    onClick={() => setCustomForm({ ...customForm, unit: u })}>
                    {u}
                  </button>
                ))}
              </div>

              <label className="field-label">容量 / 数量</label>
              <NumInput value={customForm.quantity} unit={customForm.unit}
                onChange={v => setCustomForm({ ...customForm, quantity: v })} />

              <label className="field-label">每天用量</label>
              <NumInput value={customForm.dailyRate} unit={`${customForm.unit}/天`}
                onChange={v => setCustomForm({ ...customForm, dailyRate: v })} />

              <div className="est-box">
                📊 预计可用 <strong>{estDays(customForm.quantity, customForm.dailyRate)}</strong> 天
              </div>

              <button className="btn-primary full-width"
                onClick={addCustomItem}
                style={{ opacity: customForm.name.trim() ? 1 : 0.4 }}>
                添加
              </button>
            </>
          )}
        </>
      )}
    </Modal>
  );
}
