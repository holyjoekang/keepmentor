'use client';

import { useEffect, useRef } from 'react';

/** The seasonal scene stays local to this page and releases WebGL on navigation. */
export function HolidayScene() {
  const sceneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = sceneRef.current;
    if (!element) return;
    let active = true;
    let dispose: (() => void) | undefined;
    const moduleUrl = '/assets/js/holiday-3d.js?v=snowglobe-20261215';

    import(/* webpackIgnore: true */ moduleUrl)
      .then((module) => {
        if (active && element.isConnected) {
          dispose = module.mountHolidayScene(element, { variant: 'mentor' });
        }
      })
      .catch(() => { /* The illustrated fallback remains available offline. */ });

    return () => { active = false; dispose?.(); };
  }, []);

  return (
    <>
      <link rel="stylesheet" href="/assets/css/holiday-3d.css?v=snowglobe-20261215" precedence="holiday" />
      <div ref={sceneRef} className="kh-scene" data-holiday-scene="mentor" role="group" aria-label="눈 내리는 유리 스노볼과 산타·루돌프 썰매로 꾸민 KeepMentor 크리스마스">
        <div className="kh-fallback" aria-hidden="true">
          <span className="kh-fallback-star">✦</span>
          <span className="kh-fallback-tree" />
          <span className="kh-fallback-gift" />
          <span className="kh-fallback-snow" />
        </div>
      </div>
    </>
  );
}
