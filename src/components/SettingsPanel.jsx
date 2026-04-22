import { useRef } from 'react';
import { canNotify, requestPermission, getPermissionState } from '../lib/notifications';
import { downloadBackup, uploadBackup } from '../lib/exportImport';
import Modal from './Modal';

export default function SettingsPanel({ show, onClose, settings, onSaveSettings, onDataImported, showToast, onOpenAIImport }) {
  const fileRef = useRef(null);

  if (!settings) return null;

  const handleNotifToggle = async () => {
    if (!settings.notificationsEnabled) {
      const perm = await requestPermission();
      if (perm === 'granted') {
        onSaveSettings({ ...settings, notificationsEnabled: true });
        showToast("✓ 提醒已开启", "success");
      } else {
        showToast("⚠️ 未获得通知权限", "error");
      }
    } else {
      onSaveSettings({ ...settings, notificationsEnabled: false });
      showToast("提醒已关闭", "info");
    }
  };

  const handleExport = async () => {
    try {
      await downloadBackup();
      showToast("✓ 备份已下载", "success");
    } catch {
      showToast("⚠️ 导出失败", "error");
    }
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const count = await uploadBackup(file);
      onDataImported();
      showToast(`✓ 已导入 ${count} 件物品`, "success");
    } catch {
      showToast("⚠️ 导入失败，格式不正确", "error");
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const thresholdOptions = [
    { value: 0.1, label: "10%" },
    { value: 0.25, label: "25%" },
    { value: 0.5, label: "50%" },
  ];

  return (
    <Modal show={show} onClose={onClose}>
      <h2 className="modal-title">设置</h2>

      {/* Notifications */}
      <div className="settings-section">
        <div className="settings-section-title">🔔 补货提醒</div>
        <div className="settings-row">
          <span>开启提醒</span>
          <button
            className={`toggle ${settings.notificationsEnabled ? 'on' : ''}`}
            onClick={handleNotifToggle}
          >
            <div className="toggle-thumb" />
          </button>
        </div>
        {!canNotify() && (
          <div className="settings-note">当前浏览器不支持通知，请将 app 添加到主屏幕后再试</div>
        )}
        {settings.notificationsEnabled && (
          <div className="settings-row">
            <span>提醒阈值</span>
            <div className="threshold-options">
              {thresholdOptions.map(opt => (
                <button key={opt.value}
                  className={`threshold-btn ${settings.notificationThreshold === opt.value ? 'active' : ''}`}
                  onClick={() => onSaveSettings({ ...settings, notificationThreshold: opt.value })}>
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* AI Import */}
      <div className="settings-section">
        <div className="settings-section-title">🤖 快速录入</div>
        <button className="btn-primary full-width" onClick={onOpenAIImport}>
          AI 帮你录入库存
        </button>
        <div className="settings-note">让 AI 通过对话帮你整理库存，一次性导入</div>
      </div>

      {/* Backup */}
      <div className="settings-section">
        <div className="settings-section-title">💾 数据备份</div>
        <button className="btn-secondary full-width" onClick={handleExport}>
          📤 导出备份
        </button>
        <button className="btn-secondary full-width" onClick={() => fileRef.current?.click()}>
          📥 导入备份
        </button>
        <input ref={fileRef} type="file" accept=".json" onChange={handleImport}
          style={{ display: 'none' }} />
      </div>

      {/* About */}
      <div className="settings-section">
        <div className="settings-about">
          猫猫的小仓库 v1.0<br />
          <span className="settings-about-sub">用心管理每一件小东西 🐾</span>
        </div>
      </div>
    </Modal>
  );
}
