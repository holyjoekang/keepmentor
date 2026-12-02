'use client';

// 필터·선택용 토글 칩. 선택 상태를 보조기기에 알린다(aria-pressed).
export function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={`chip-btn${on ? ' on' : ''}`}>
      {children}
    </button>
  );
}
