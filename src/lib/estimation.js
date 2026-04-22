/**
 * Exponential Moving Average estimation algorithm.
 * Weights recent usage records more heavily for better predictions.
 */

const EMA_ALPHA = 0.3;

export function estimateDaysLeft(item) {
  if (!item.startDate) return null;

  const now = Date.now();
  const elapsed = (now - item.startDate) / (1000 * 60 * 60 * 24);

  if (item.history && item.history.length > 0) {
    // Use EMA instead of simple average
    const rates = item.history.map(h => h.ratePerDay);
    const emaRate = computeEMA(rates);
    const totalDays = item.quantity / emaRate;
    const remaining = totalDays - elapsed;
    const confidence = getConfidence(item.history);

    return {
      daysLeft: Math.max(0, Math.round(remaining)),
      totalEstimate: Math.round(totalDays),
      confidence,
      ratePerDay: emaRate,
    };
  }

  // Default estimation from dailyRate
  const rate = item.dailyRate || 1.0;
  const totalDays = item.quantity / rate;
  const remaining = totalDays - elapsed;

  return {
    daysLeft: Math.max(0, Math.round(remaining)),
    totalEstimate: Math.round(totalDays),
    confidence: "default",
    ratePerDay: rate,
  };
}

export function computeEMA(values) {
  if (!values || values.length === 0) return 1.0;
  let ema = values[0];
  for (let i = 1; i < values.length; i++) {
    ema = EMA_ALPHA * values[i] + (1 - EMA_ALPHA) * ema;
  }
  return ema;
}

export function getConfidence(history) {
  if (!history || history.length === 0) return "default";
  if (history.length < 2) return "low";
  if (history.length < 5) return "medium";

  // Check consistency via coefficient of variation
  const rates = history.map(h => h.ratePerDay);
  const mean = rates.reduce((s, v) => s + v, 0) / rates.length;
  const variance = rates.reduce((s, v) => s + (v - mean) ** 2, 0) / rates.length;
  const cv = Math.sqrt(variance) / mean;

  return cv < 0.3 ? "high" : "medium";
}

export function getConfidenceLabel(confidence) {
  switch (confidence) {
    case "high": return "靠谱";
    case "medium": return "还行";
    case "low": return "估计中";
    case "learned": return "已学习"; // backward compat
    default: return "预估";
  }
}

export function estDays(qty, rate) {
  const q = parseFloat(qty);
  const r = parseFloat(rate);
  if (!q || !r || q <= 0 || r <= 0) return "—";
  return Math.round(q / r);
}

export function getStatusColor(est, item) {
  if (!est || !item.startDate) return { bg: "#f0ebe3", text: "#8a7e72", label: "未启用" };
  const pct = est.daysLeft / est.totalEstimate;
  if (pct <= 0.1) return { bg: "#f4c2c2", text: "#a03030", label: "快没了！" };
  if (pct <= 0.25) return { bg: "#fce4b8", text: "#8a6914", label: "该补货了" };
  return { bg: "#d4e6d4", text: "#3a6a3a", label: "充足" };
}

export function formatUnit(amount, unit) {
  if (unit === "个") return `${amount}个`;
  if (unit === "g" && amount >= 1000) return `${(amount / 1000).toFixed(1)}kg`;
  if (unit === "ml" && amount >= 1000) return `${(amount / 1000).toFixed(1)}L`;
  return `${amount}${unit}`;
}

export function formatDate(ts) {
  if (!ts) return "";
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}
