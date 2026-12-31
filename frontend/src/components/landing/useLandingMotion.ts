import { useEffect, useRef } from 'react';

// Leave the document readable even without observers or when motion is disabled.
export function useLandingMotion() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const page = root.current;
    if (!page || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const node = entry.target;
        if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
          node.removeAttribute('data-waiting');
          node.setAttribute('data-arrived','');
          observer.unobserve(node);
        } else {
          node.setAttribute('data-waiting','');
        }
      }
    }, {rootMargin:'0px 0px -64px 0px'});
    page.querySelectorAll([
      '.hero-text', '.trace-instrument', 'main > section > .eyebrow',
      'main > section > h2', '.reconstruction', '.cap-grid article',
      '.engine > div:first-child', '.engine article', '.sample-dossier', '.conversion',
    ].join(',')).forEach(node => observer.observe(node));

    let frame = 0;
    const update = () => {
      frame = 0;
      const range = document.documentElement.scrollHeight - window.innerHeight;
      page.style.setProperty('--read',String(range > 0 ? Math.min(1,Math.max(0,scrollY/range)) : 0));
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll',schedule);
      window.removeEventListener('resize',schedule);
    };
  },[]);
  return root;
}
