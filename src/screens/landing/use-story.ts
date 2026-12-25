import { useEffect, useRef } from 'react';

export function useStory() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = ref.current!;
    const scenes = [...page.querySelectorAll<HTMLElement>('[data-scene]')];
    const ending = page.querySelector<HTMLElement>('[data-chapter=end]')!;
    const motion = matchMedia('(prefers-reduced-motion: no-preference)');
    let frame = 0;

    function update() {
      frame = 0;
      const mid = page.getBoundingClientRect().top + page.clientHeight / 2;
      const distances = scenes.map(scene => {
        // In the stacked layout the phone reaches the reader after its text.
        const target = scene.offsetHeight ? scene.lastElementChild : scene.firstElementChild;
        const box = target!.getBoundingClientRect();
        return mid - box.top - box.height / 2;
      });
      const nearest = distances.map(Math.abs).indexOf(Math.min(...distances.map(Math.abs)));
      const roll = Math.min(1, Math.max(0, (mid * 2 - ending.getBoundingClientRect().top) / mid));
      scenes.forEach((scene, i) => {
        scene.toggleAttribute('data-current', i === nearest);
        scene.toggleAttribute('data-fixed', distances[i] > page.clientHeight * .15);
      });
      ending.style.setProperty('--roll', String(roll));
      page.toggleAttribute('data-motion', motion.matches);
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const resize = new ResizeObserver(schedule);
    resize.observe(page);
    resize.observe(page.querySelector('main')!);
    motion.addEventListener('change', schedule);
    page.addEventListener('scroll', schedule, { passive: true });
    update();
    return () => {
      resize.disconnect();
      motion.removeEventListener('change', schedule);
      page.removeEventListener('scroll', schedule);
      cancelAnimationFrame(frame);
    };
  }, []);
  return ref;
}
