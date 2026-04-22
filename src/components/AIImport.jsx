import { useState } from 'react';
import { importAllData } from '../lib/storage';
import Modal from './Modal';

const AI_PROMPT = `You are a household supply inventory assistant. Help the user create a JSON inventory of their daily-use products.

Chat with the user in their preferred language. Ask them to describe what supplies they have at home — skincare, bath products, oral care, hair care, period products, and other household items. For each item, figure out:
- Product name
- Category (one of: skincare, bath, oral, hair, period, other)
- Total quantity/volume (e.g., 500ml, 30 pieces)
- Unit (ml, g, or 个)
- Estimated daily usage rate
- Whether it's currently in use (opened) or still sealed

Be conversational and helpful. Ask follow-up questions if needed. For example:
- "你平时用什么洗面奶？大概多大一瓶？"
- "护发的产品有哪些呀？"
- "有没有已经开封在用的？大概用了多久了？"

After collecting enough info, output a JSON block in this exact format:

\`\`\`json
{
  "version": 1,
  "items": [
    {
      "id": "1",
      "name": "洗面奶",
      "category": "skincare",
      "quantity": 150,
      "unit": "ml",
      "dailyRate": 2.0,
      "notes": "芙丽芳丝",
      "startDate": 1713744000000,
      "history": [],
      "createdAt": 1713744000000
    }
  ]
}
\`\`\`

Rules for the JSON:
- "id" should be unique strings ("1", "2", "3"...)
- "category" must be one of: skincare, bath, oral, hair, period, other
- "unit" must be one of: ml, g, 个
- "dailyRate" is the estimated daily consumption in the same unit
- "startDate" should be a Unix timestamp in milliseconds if the item is currently in use (opened), or null if sealed/not started
- "createdAt" should be the current timestamp in milliseconds
- "history" should be an empty array []
- "notes" can include brand name or other details

Make sure the JSON is valid and complete. Wrap it in a \`\`\`json code block so the user can easily copy it.`;

export default function AIImport({ show, onClose, onDataImported, showToast }) {
  const [step, setStep] = useState('intro'); // intro, prompt, paste
  const [pasteText, setPasteText] = useState('');

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(AI_PROMPT).then(() => {
      showToast("✓ Prompt 已复制", "success");
      setStep('paste');
    }).catch(() => {
      showToast("⚠️ 复制失败，请手动复制", "error");
    });
  };

  const handleImport = async () => {
    try {
      // Extract JSON from the pasted text (might be wrapped in ```json ... ```)
      let jsonStr = pasteText.trim();
      const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
      if (jsonMatch) {
        jsonStr = jsonMatch[1].trim();
      }

      const data = JSON.parse(jsonStr);

      // Validate
      if (!data.items || !Array.isArray(data.items)) {
        throw new Error('Invalid format: missing items array');
      }

      // Ensure all items have required fields
      const validItems = data.items.map((item, i) => ({
        id: item.id || Date.now().toString() + i,
        name: item.name || '未命名',
        category: ['skincare', 'bath', 'oral', 'hair', 'period', 'other'].includes(item.category) ? item.category : 'other',
        quantity: parseFloat(item.quantity) || 100,
        unit: ['ml', 'g', '个'].includes(item.unit) ? item.unit : 'ml',
        dailyRate: parseFloat(item.dailyRate) || 1.0,
        notes: item.notes || '',
        startDate: item.startDate || null,
        history: Array.isArray(item.history) ? item.history : [],
        createdAt: item.createdAt || Date.now(),
      }));

      await importAllData({ ...data, items: validItems });
      onDataImported();
      showToast(`✓ 成功导入 ${validItems.length} 件物品`, "success");
      setPasteText('');
      setStep('intro');
      onClose();
    } catch (err) {
      showToast("⚠️ JSON 格式不对，检查一下再试", "error");
    }
  };

  const handleClose = () => {
    setStep('intro');
    setPasteText('');
    onClose();
  };

  return (
    <Modal show={show} onClose={handleClose}>
      {step === 'intro' && (
        <>
          <h2 className="modal-title">🤖 AI 帮你录入</h2>
          <div className="ai-import-desc">
            不想一个个手动录？让 AI 帮你！
          </div>
          <div className="ai-import-steps">
            <div className="ai-step">
              <span className="ai-step-num">1</span>
              <span>复制 prompt 到任意 AI 对话（Claude、ChatGPT 等）</span>
            </div>
            <div className="ai-step">
              <span className="ai-step-num">2</span>
              <span>跟 AI 聊你家里有哪些日用品</span>
            </div>
            <div className="ai-step">
              <span className="ai-step-num">3</span>
              <span>AI 会生成 JSON，复制粘贴回这里导入</span>
            </div>
          </div>
          <button className="btn-primary full-width" onClick={handleCopyPrompt}>
            📋 复制 Prompt
          </button>
        </>
      )}

      {step === 'paste' && (
        <>
          <button className="btn-back" onClick={() => setStep('intro')}>← 返回</button>
          <h2 className="modal-title">粘贴 AI 生成的 JSON</h2>
          <div className="ai-import-desc">
            跟 AI 聊完后，把它输出的 JSON 粘贴到下面
          </div>
          <textarea
            className="ai-paste-area"
            value={pasteText}
            onChange={e => setPasteText(e.target.value)}
            placeholder={'把 AI 输出的 JSON 粘贴在这里...\n\n支持直接粘贴带 ```json 标记的内容'}
            rows={10}
          />
          <button
            className="btn-primary full-width"
            onClick={handleImport}
            style={{ opacity: pasteText.trim() ? 1 : 0.4 }}
          >
            导入到小仓库
          </button>
        </>
      )}
    </Modal>
  );
}
