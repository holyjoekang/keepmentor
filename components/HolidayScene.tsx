'use client';

import { useEffect, useState } from 'react';

const start = Date.parse('2026-12-20T00:00:00+09:00');
const newYear = Date.parse('2027-01-01T00:00:00+09:00');
const end = Date.parse('2027-01-16T00:00:00+09:00');

export function useSunrise() {
  const [edition, setEdition] = useState('');
  useEffect(() => {
    let timer: number;
    function refresh() {
      clearTimeout(timer);
      const now = Date.now();
      setEdition(now < start || now >= end ? '' :
        now < newYear ? 'GOODBYE 2026 · WELCOME 2027' : 'HAPPY NEW YEAR 2027');
      const next = [start, newYear, end].find(t => t > now);
      if (next) timer = window.setTimeout(refresh, Math.min(next - now, 86400000));
    }
    refresh();
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, []);
  return edition;
}

export function HolidayScene() {
  return (
    <figure className="kh-scene">
      <img src="/assets/pics/mentor-sunrise.webp" alt="히말라야의 겹겹이 쌓인 운해 위로 비추는 아침 해" fetchPriority="high" />
      <figcaption>
        <span>히말라야</span>
        <a href="https://commons.wikimedia.org/wiki/File:Sunrise_in_the_clouds.jpg" target="_blank" rel="noopener noreferrer" aria-label="사진 원본과 이용 조건 · Karunakar Rayker · CC BY 2.0">Karunakar Rayker · CC BY 2.0 ↗</a>
      </figcaption>
    </figure>
  );
}
