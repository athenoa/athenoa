import { ambienceMuted, playSound } from './sound';

// The solstice's night around the form (Maria, 16 December 2026: "lets add an evening peaceful soundscape with the
// occasional owl in the booking page, also can we add some motion to the deep and glistening starry sky?").
//
// The sky: stars of many sizes in crème and pale blue, each glistening at its own pace, the brightest with a small
// four-pointed glint, the whole field drifting very slowly westward, and now and then a shooting star. Still, and
// with no shooting stars, for a visitor whose device asks for less motion.
//
// The sound (Maria, the same day: "do not include the music please, or find some alternative ambient beautiful
// mellow ethereal calm sounds from epidemic"): in place of the site's music, «Plegaria» by Ecovillage
// (Epidemic Sound), levelled to the site's music, played by the site's own player (each page's data-music-track), and
// the owl now and then. Both wait for the visitor's first click, tap or key press and follow the sound button.

type Star = { x: number; y: number; r: number; a: number; speed: number; phase: number; blue: boolean; glint: boolean };
type Meteor = { x: number; y: number; dx: number; dy: number; born: number; life: number };

let cleanup: Array<() => void> = [];

function sky(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DRIFT = 2.2; // px a second, westward
  let w = 0;
  let h = 0;
  let stars: Star[] = [];
  let meteor: Meteor | null = null;
  let nextMeteor = performance.now() + 9000 + Math.random() * 14000;

  const make = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(520, Math.round((w * h) / 2600));
    stars = Array.from({ length: count }, () => {
      const big = Math.random() < 0.06;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: big ? 1 + Math.random() * 0.9 : 0.25 + Math.random() ** 2 * 0.9,
        a: big ? 0.75 + Math.random() * 0.25 : 0.2 + Math.random() * 0.6,
        speed: 0.4 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        blue: Math.random() < 0.3,
        glint: big && Math.random() < 0.6,
      };
    });
  };

  const draw = (now: number) => {
    ctx.clearRect(0, 0, w, h);
    const t = now / 1000;
    const shift = still ? 0 : t * DRIFT;
    for (const s of stars) {
      const x = (((s.x - shift) % w) + w) % w;
      const twinkle = still ? 1 : 0.55 + 0.45 * Math.sin(t * s.speed + s.phase);
      const alpha = s.a * twinkle;
      ctx.fillStyle = s.blue ? `rgba(196, 214, 255, ${alpha})` : `rgba(248, 240, 220, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      if (s.glint && twinkle > 0.8) {
        // the four-pointed glint, at the height of its glistening
        const len = s.r * 5 * (twinkle - 0.8) * 5;
        ctx.strokeStyle = `rgba(248, 240, 220, ${alpha * 0.55})`;
        ctx.lineWidth = 0.6;
        ctx.beginPath();
        ctx.moveTo(x - len, s.y);
        ctx.lineTo(x + len, s.y);
        ctx.moveTo(x, s.y - len);
        ctx.lineTo(x, s.y + len);
        ctx.stroke();
      }
    }
    if (still) return;
    // now and then a shooting star, high in the sky, gone in under a second
    if (!meteor && now > nextMeteor) {
      const angle = Math.PI * (0.78 + Math.random() * 0.12);
      const speed = 520 + Math.random() * 260;
      meteor = { x: w * (0.3 + Math.random() * 0.6), y: h * Math.random() * 0.35, dx: Math.cos(angle) * speed, dy: Math.sin(angle) * speed, born: now, life: 650 + Math.random() * 350 };
      nextMeteor = now + 14000 + Math.random() * 22000;
    }
    if (meteor) {
      const age = (now - meteor.born) / meteor.life;
      if (age >= 1) meteor = null;
      else {
        const k = (now - meteor.born) / 1000;
        const x = meteor.x + meteor.dx * k;
        const y = meteor.y + meteor.dy * k;
        const fade = Math.sin(Math.PI * age);
        const tail = ctx.createLinearGradient(x, y, x - meteor.dx * 0.16, y - meteor.dy * 0.16);
        tail.addColorStop(0, `rgba(248, 240, 220, ${0.85 * fade})`);
        tail.addColorStop(1, 'rgba(248, 240, 220, 0)');
        ctx.strokeStyle = tail;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - meteor.dx * 0.16, y - meteor.dy * 0.16);
        ctx.stroke();
      }
    }
  };

  make();
  let frame = 0;
  const loop = (now: number) => {
    draw(now);
    frame = requestAnimationFrame(loop);
  };
  if (still) draw(performance.now());
  else frame = requestAnimationFrame(loop);
  const onResize = () => {
    make();
    if (still) draw(performance.now());
  };
  window.addEventListener('resize', onResize);
  cleanup.push(() => {
    cancelAnimationFrame(frame);
    window.removeEventListener('resize', onResize);
  });
}

// The owl of the footer's night, far off, every 25 to 60 seconds while the sound is on and the page in view. (The
// music is the site's own player, given this page's piece by data-music-track: BackgroundMusic.astro.)
function owl() {
  const OWL = 0.1;
  let timer = 0;
  const call = () => {
    timer = window.setTimeout(() => {
      if (!document.hidden && !ambienceMuted()) void playSound('/audio/owl.mp3', OWL);
      call();
    }, 25000 + Math.random() * 35000);
  };
  call();
  cleanup.push(() => window.clearTimeout(timer));
}

function stop() {
  cleanup.forEach((fn) => fn());
  cleanup = [];
}

function setupNight() {
  stop();
  const canvas = document.querySelector<HTMLCanvasElement>('[data-sky]');
  if (!canvas) return;
  sky(canvas);
  owl();
}

// Each solstice page calls this once (Maria, 18 December 2026: the registration page too, "and the music and the
// glowing stars. same as the original form").
let listening = false;
export function night() {
  if (listening) return;
  listening = true;
  document.addEventListener('astro:page-load', setupNight);
  document.addEventListener('astro:before-swap', stop);
  // the script can first arrive with a page change, after that page's astro:page-load
  setupNight();
}
