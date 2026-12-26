import { useEffect, useRef } from 'react';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const ease = (t: number) => t * t * (3 - 2 * t);

type Point = { x: number; y: number };

export function useStory() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = ref.current!;
    const main = page.querySelector('main')!;
    const thread = main.querySelector<SVGSVGElement>('[data-thread]')!;
    const path = thread.querySelector('path')!;
    const dot = thread.querySelector('circle')!;
    const start = main.querySelector('header circle')!;
    const ending = main.querySelector<HTMLElement>('[data-chapter=end]')!;
    const finish = ending.querySelector('circle')!;
    const stops = [...main.querySelectorAll<HTMLElement>('[data-stop]')];
    const scenes = [...main.querySelectorAll<HTMLElement>('[data-scene]')];
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    let frame = 0;
    let points: Point[] = [];
    let centers: number[] = [];
    let beats: number[] = [];
    let pinned = false;
    let radius = 8;
    let slideProgress = 0;
    let lastFrame = 0;

    // Cache document coordinates. Scrolling then only needs the scroll offset.
    function measure() {
      page.toggleAttribute('data-motion', motion.matches);
      if (!motion.matches) return;
      const origin = main.getBoundingClientRect();
      const center = (element: Element) => {
        const box = element.getBoundingClientRect();
        return { x: box.left - origin.left + box.width / 2, y: box.top - origin.top + box.height / 2 };
      };
      pinned = getComputedStyle(scenes[0]).display === 'contents';
      centers = scenes.map(scene => center(pinned ? scene.firstElementChild! : scene.lastElementChild!).y);
      radius = Math.min(9, origin.width * .018);
      const edge = Math.max(radius + 2, origin.width * .028);
      const first = center(start);
      const last = center(finish);
      points = [first, { x: edge, y: first.y + 80 }];
      beats = [first.y];
      for (const stop of stops) {
        const box = stop.getBoundingClientRect();
        const left = box.left - origin.left;
        const top = box.top - origin.top;
        const near = left - radius - 6;
        const far = Math.max(edge, left - 106);
        const y = center(stop.firstElementChild!).y;
        // A short detour in the whitespace above each stacked example keeps
        // the trail away from the text, even when there's almost no margin.
        if (!pinned && stop.parentElement?.hasAttribute('data-scene')) {
          points.push({ x: far, y: top - 38 }, { x: left + 20, y: top - 20 });
        }
        points.push({ x: far, y: top }, { x: near, y }, { x: far, y: top + box.height });
        beats.push(y);
      }
      beats.push(last.y);
      points.push({ x: edge, y: ending.getBoundingClientRect().top - origin.top }, last);
      // Cubic controls at one and two thirds make y linear and x smoothstep.
      let d = 'M' + first.x + ' ' + first.y;
      for (const [i, point] of points.entries()) {
        if (!i) continue;
        const prev = points[i - 1];
        const dy = (point.y - prev.y) / 3;
        d += ` C${prev.x} ${prev.y + dy} ${point.x} ${point.y - dy} ${point.x} ${point.y}`;
      }
      path.setAttribute('d', d);
      update(true);
    }

    function update(reset = false) {
      if (!motion.matches) return;
      const height = page.clientHeight;
      const scroll = page.scrollTop;
      const mid = scroll + height / 2;
      const last = points[points.length - 1];
      // Leave the logo gradually and reach the closing mark even on a tall display.
      const remaining = page.scrollHeight - height - scroll;
      let target = mid;
      if (!pinned) {
        // Slow beside a caption, then catch up on the way to the next one.
        const next = beats.findIndex(beat => beat > mid);
        if (next > 0) {
          const from = beats[next - 1];
          const span = beats[next] - from;
          const progress = (mid - from) / span;
          target += (ease(progress) - progress) * Math.min(span, height * 1.2);
        }
      }
      const y = Math.min(last.y, Math.max(target, last.y - remaining * 2),
        points[0].y + scroll * 2.5);
      const i = points.findIndex((p, index) => index > 0 && p.y >= y);
      const a = points[i - 1];
      const b = points[i];
      const t = ease(clamp((y - a.y) / (b.y - a.y)));
      const x = a.x + (b.x - a.x) * t;
      const arrival = i === points.length - 1 ? t : 0;
      const size = radius + (6.4 - radius) * (1 - clamp(scroll / 60)) + (21.6 - radius) * arrival;
      dot.style.transform = `translate(${x}px,${y}px) scale(${size / 8})`;
      ending.style.setProperty('--roll', String(ease(clamp((arrival - .82) / .18))));

      let position = 0;
      if (pinned) {
        // Keep the midpoint aligned with the text, with more room to glide.
        let desired = 0;
        for (let j = 1; j < centers.length; j++) {
          const gap = centers[j] - centers[j - 1];
          const halfway = centers[j - 1] + gap / 2;
          const travel = Math.min(gap * .64, height * .48);
          desired += clamp(.5 + (mid - halfway) / travel);
        }

        // Smooth wheel steps on one shared timeline so the two sheets stay
        // touching. Skip interpolation on resize and jumps across chapters.
        const now = performance.now();
        const elapsed = Math.min(now - lastFrame, 24);
        lastFrame = now;
        const delta = desired - slideProgress;
        if (reset || Math.abs(delta) > 1 || Math.abs(delta) < .0005) {
          slideProgress = desired;
        } else {
          slideProgress += delta * (1 - Math.exp(-elapsed / 34));
          schedule();
        }
        const chapter = Math.floor(slideProgress);
        position = chapter + ease(slideProgress - chapter);
      }
      scenes.forEach((scene, j) => {
        const distance = mid - centers[j];
        scene.toggleAttribute('data-fixed', distance > height * .13);
        if (pinned) {
          const offset = Math.max(-1, Math.min(1, j - position));
          scene.style.setProperty('--offset', `${offset * 100}%`);
        } else {
          scene.style.setProperty('--rise', `${32 * ease(clamp(-distance / height * 2))}px`);
        }
      });
    }

    function schedule() {
      if (!frame && motion.matches) frame = requestAnimationFrame(() => {
        frame = 0;
        update();
      });
    }
    const resize = new ResizeObserver(measure);
    [page, main, ...stops].forEach(element => resize.observe(element));
    motion.addEventListener('change', measure);
    page.addEventListener('scroll', schedule, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      motion.removeEventListener('change', measure);
      page.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}
