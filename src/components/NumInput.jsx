import { useState, useEffect } from 'react';

export default function NumInput({ value, onChange, unit, placeholder }) {
  const [text, setText] = useState(String(value));
  useEffect(() => { setText(String(value)); }, [value]);

  return (
    <div className="num-input-group">
      <input
        type="text"
        inputMode="decimal"
        value={text}
        onChange={e => {
          const v = e.target.value;
          if (v === "" || /^\d*\.?\d*$/.test(v)) {
            setText(v);
            const n = parseFloat(v);
            if (!isNaN(n)) onChange(n);
          }
        }}
        onBlur={() => {
          const n = parseFloat(text);
          if (isNaN(n) || n <= 0) setText(String(value));
        }}
        placeholder={placeholder || ""}
        className="num-input"
      />
      {unit && <span className="num-unit">{unit}</span>}
    </div>
  );
}
