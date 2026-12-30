// Gizmo, the FreshLease mascot, in the "Ask Gizmo for help" section: swaps the still image for the live 3D Gizmo, who jumps, dances and sprays.
// Skipped for people who prefer reduced motion, and if the browser can't draw 3D. The still image stays then.
const box = document.querySelector('[data-mascot]');
if (box && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  try {
    // He's near the bottom of the page, so load him only when someone scrolls close
    await new Promise(go => {
      const io = new IntersectionObserver(seen => { if (seen.some(s => s.isIntersecting)) { io.disconnect(); go(); } }, { rootMargin: '600px 0px' });
      io.observe(box);
    });
    await document.fonts.load('800 40px Montserrat');          // his name badge and bottle label use Montserrat
    const { createAvatar } = await import('../mascot/gizmo-cleaner.js');
    const stage = box.querySelector('.mascot-stage');
    let gizmo = null;
    gizmo = createAvatar(stage, {
      camAngle: .3,
      cam: { y: 2.5, d: 11.6, look: 2.2 },                     // pulled back so jumps and flips stay in frame
      pixelRatio: Math.min(Math.max(devicePixelRatio || 1, 1) * 1.25, 2),
      onClick: () => {
        const chat = document.querySelector('[data-chat]');
        if (chat && !chat.hidden) window.dispatchEvent(new Event('gizmo:ask'));   // open "Ask Gizmo"
        else if (gizmo) gizmo.move(Math.random() < .5 ? 'flip' : 'hop');
      },
    });
    if (gizmo) {
      requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add('is-live')));
      const routine = ['hop', 'spray', 'dance', 'spin', 'spray', 'skip', 'flip', 'spray', 'moonwalk', 'wave', 'shimmy', 'spray'];
      const wait = ms => new Promise(r => setTimeout(r, ms));
      let i = 0;
      // He waves when someone opens the chat
      window.addEventListener('gizmo:wave', () => { if (!gizmo.isBusy()) gizmo.move('wave'); });
      (async () => {
        await wait(900);
        for (;;) {
          if (!document.hidden) await gizmo.move(routine[i++ % routine.length]);
          await wait(1100 + Math.random() * 1500);
        }
      })();
    }
  } catch (e) {
    // keep the still image
  }
}
