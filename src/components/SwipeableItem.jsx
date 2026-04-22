import { useRef, useState } from 'react';

const THRESHOLD = 70;

export default function SwipeableItem({ children, onSwipeLeft, onSwipeRight, leftLabel = "用完了", rightLabel = "已补货" }) {
  const startX = useRef(0);
  const startY = useRef(0);
  const [offsetX, setOffsetX] = useState(0);
  const [swiping, setSwiping] = useState(false);
  const locked = useRef(false); // lock direction after initial move

  const handleStart = (e) => {
    const touch = e.touches[0];
    startX.current = touch.clientX;
    startY.current = touch.clientY;
    locked.current = false;
    setSwiping(true);
  };

  const handleMove = (e) => {
    if (!swiping) return;
    const touch = e.touches[0];
    const dx = touch.clientX - startX.current;
    const dy = touch.clientY - startY.current;

    // Lock direction on first significant move
    if (!locked.current && (Math.abs(dx) > 8 || Math.abs(dy) > 8)) {
      locked.current = true;
      if (Math.abs(dy) > Math.abs(dx)) {
        // Vertical scroll, abort swipe
        setSwiping(false);
        setOffsetX(0);
        return;
      }
    }

    if (locked.current) {
      setOffsetX(dx * 0.6); // dampen
    }
  };

  const handleEnd = () => {
    if (offsetX < -THRESHOLD && onSwipeLeft) {
      onSwipeLeft();
    } else if (offsetX > THRESHOLD && onSwipeRight) {
      onSwipeRight();
    }
    setOffsetX(0);
    setSwiping(false);
  };

  return (
    <div className="swipeable-wrapper">
      {/* Background actions */}
      <div className="swipe-bg-left">
        <span>{rightLabel}</span>
      </div>
      <div className="swipe-bg-right">
        <span>{leftLabel}</span>
      </div>

      {/* Foreground content */}
      <div
        className="swipeable-content"
        style={{
          transform: `translateX(${offsetX}px)`,
          transition: swiping ? 'none' : 'transform 0.25s ease',
        }}
        onTouchStart={handleStart}
        onTouchMove={handleMove}
        onTouchEnd={handleEnd}
      >
        {children}
      </div>
    </div>
  );
}
