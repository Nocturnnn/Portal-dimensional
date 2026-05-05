import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

const PARTICLE_COLORS = [
  { spark: '#f4feff', trail: 'rgba(244, 254, 255, 0.78)' },
  { spark: '#53e8ff', trail: 'rgba(83, 232, 255, 0.72)' },
  { spark: '#5886ff', trail: 'rgba(88, 134, 255, 0.64)' },
  { spark: '#9a6cff', trail: 'rgba(154, 108, 255, 0.68)' },
  { spark: '#cf5cff', trail: 'rgba(207, 92, 255, 0.52)' },
];

const random = (min, max) => min + Math.random() * (max - min);

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

const getParticleCount = () => {
  const width = window.innerWidth;

  if (width < 560) {
    return 88;
  }

  if (width < 980) {
    return 124;
  }

  return 156;
};

const resetParticle = (particle, dimensions, center, origin = 'edge') => {
  const padding = 120;
  let x = center.x;
  let y = center.y;

  if (origin === 'center') {
    const angle = random(0, Math.PI * 2);
    const radius = random(12, 90);
    x += Math.cos(angle) * radius;
    y += Math.sin(angle) * radius;
  } else {
    const edge = Math.floor(random(0, 4));

    if (edge === 0) {
      x = random(-padding, dimensions.width + padding);
      y = random(-padding, -24);
    } else if (edge === 1) {
      x = dimensions.width + random(24, padding);
      y = random(-padding, dimensions.height + padding);
    } else if (edge === 2) {
      x = random(-padding, dimensions.width + padding);
      y = dimensions.height + random(24, padding);
    } else {
      x = random(-padding, -24);
      y = random(-padding, dimensions.height + padding);
    }
  }

  const angleToCenter = Math.atan2(center.y - y, center.x - x);
  const color = PARTICLE_COLORS[Math.floor(random(0, PARTICLE_COLORS.length))];

  particle.x = x;
  particle.y = y;
  particle.prevX = x;
  particle.prevY = y;
  particle.vx = Math.cos(angleToCenter) * random(0.16, 0.72);
  particle.vy = Math.sin(angleToCenter) * random(0.16, 0.72);
  particle.size = random(0.72, 2.55);
  particle.alpha = origin === 'center' ? random(0.36, 0.86) : random(0, 0.1);
  particle.maxAlpha = random(0.36, 0.92);
  particle.pull = random(0.72, 1.42);
  particle.orbit = random(-1.15, 1.15);
  particle.tail = random(7, 30);
  particle.eventHorizon = random(13, 34);
  particle.color = color;

  return particle;
};

export default function PortalIntro() {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const portalRef = useRef(null);
  const coreRef = useRef(null);
  const auraRef = useRef(null);
  const distortionRef = useRef(null);
  const outerRingRef = useRef(null);
  const innerRingRef = useRef(null);
  const shockwaveRef = useRef(null);
  const flashRef = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d', { alpha: true });
    const center = { x: 0, y: 0 };
    const dimensions = { width: 0, height: 0, dpr: 1 };
    const particles = [];
    const animationState = {
      phase: 'dark',
      pullStrength: 0,
      haze: 0,
      spin: 0,
    };

    let hazeGradient = null;
    let rafId = 0;
    let resizeRafId = 0;
    const steadyTweens = [];
    let running = !reducedMotion;
    let lastFrame = performance.now();

    const resizeCanvas = () => {
      dimensions.width = window.innerWidth;
      dimensions.height = window.innerHeight;
      dimensions.dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      center.x = dimensions.width / 2;
      center.y = dimensions.height / 2;

      canvas.width = Math.floor(dimensions.width * dimensions.dpr);
      canvas.height = Math.floor(dimensions.height * dimensions.dpr);
      canvas.style.width = `${dimensions.width}px`;
      canvas.style.height = `${dimensions.height}px`;
      context.setTransform(dimensions.dpr, 0, 0, dimensions.dpr, 0, 0);
      context.lineCap = 'round';
      context.lineJoin = 'round';

      hazeGradient = context.createRadialGradient(
        center.x,
        center.y,
        4,
        center.x,
        center.y,
        Math.max(dimensions.width, dimensions.height) * 0.68,
      );
      hazeGradient.addColorStop(0, 'rgba(241, 254, 255, 0.58)');
      hazeGradient.addColorStop(0.14, 'rgba(83, 232, 255, 0.2)');
      hazeGradient.addColorStop(0.34, 'rgba(139, 92, 255, 0.11)');
      hazeGradient.addColorStop(0.7, 'rgba(33, 85, 180, 0.035)');
      hazeGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

      particles.length = 0;

      for (let index = 0; index < getParticleCount(); index += 1) {
        particles.push(resetParticle({}, dimensions, center));
      }
    };

    const requestResize = () => {
      cancelAnimationFrame(resizeRafId);
      resizeRafId = requestAnimationFrame(resizeCanvas);
    };

    const triggerBurst = () => {
      animationState.phase = 'burst';

      particles.forEach((particle) => {
        resetParticle(particle, dimensions, center, 'center');

        const angle = Math.atan2(particle.y - center.y, particle.x - center.x) + random(-0.38, 0.38);
        const speed = random(8.5, 18.5);

        particle.prevX = particle.x;
        particle.prevY = particle.y;
        particle.vx = Math.cos(angle) * speed;
        particle.vy = Math.sin(angle) * speed;
        particle.size = random(1, 3.8);
        particle.tail = random(18, 62);
        particle.alpha = random(0.62, 1);
        particle.maxAlpha = particle.alpha;
      });
    };

    const settleIntoPortalFlow = () => {
      animationState.phase = 'orbit';

      particles.forEach((particle) => {
        resetParticle(particle, dimensions, center);
        particle.alpha = random(0.04, 0.2);
      });
    };

    const moveParticle = (particle, delta) => {
      particle.prevX = particle.x;
      particle.prevY = particle.y;

      if (animationState.phase === 'burst') {
        particle.vx *= 0.972;
        particle.vy *= 0.972;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.alpha *= 0.965;
        particle.size *= 0.996;
        return;
      }

      if (animationState.phase === 'dark') {
        particle.alpha *= 0.94;
        return;
      }

      const dx = center.x - particle.x;
      const dy = center.y - particle.y;
      const distance = Math.max(Math.hypot(dx, dy), 1);
      const normalX = dx / distance;
      const normalY = dy / distance;
      const orbitalFalloff = clamp((distance - 26) / 440, 0, 1);
      const gravity = (0.036 + 24 / (distance + 240)) * particle.pull * animationState.pullStrength;
      const orbit = particle.orbit * orbitalFalloff * animationState.spin * 0.118;

      particle.vx += (normalX * gravity - normalY * orbit) * delta;
      particle.vy += (normalY * gravity + normalX * orbit) * delta;
      particle.vx *= animationState.phase === 'orbit' ? 0.989 : 0.984;
      particle.vy *= animationState.phase === 'orbit' ? 0.989 : 0.984;
      particle.x += particle.vx * delta;
      particle.y += particle.vy * delta;
      particle.alpha += (particle.maxAlpha - particle.alpha) * 0.026 * delta;

      if (distance < particle.eventHorizon) {
        resetParticle(particle, dimensions, center);
      }
    };

    const drawParticles = (delta) => {
      if (animationState.haze > 0.01 && hazeGradient) {
        context.globalCompositeOperation = 'source-over';
        context.globalAlpha = animationState.haze;
        context.fillStyle = hazeGradient;
        context.fillRect(0, 0, dimensions.width, dimensions.height);
      }

      context.globalCompositeOperation = 'lighter';

      particles.forEach((particle) => {
        moveParticle(particle, delta);

        if (particle.alpha < 0.012) {
          return;
        }

        const velocity = Math.hypot(particle.vx, particle.vy);
        const tailScale = clamp(velocity * particle.tail, 8, 88);
        const tailX = particle.x - particle.vx * tailScale * 0.08;
        const tailY = particle.y - particle.vy * tailScale * 0.08;

        context.globalAlpha = particle.alpha * 0.78;
        context.strokeStyle = particle.color.trail;
        context.lineWidth = particle.size;
        context.beginPath();
        context.moveTo(tailX, tailY);
        context.lineTo(particle.x, particle.y);
        context.stroke();

        context.globalAlpha = particle.alpha;
        context.fillStyle = particle.color.spark;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.size * 0.76, 0, Math.PI * 2);
        context.fill();
      });

      context.globalAlpha = 1;
      context.globalCompositeOperation = 'source-over';
    };

    const render = (now) => {
      if (!running) {
        return;
      }

      const delta = Math.min((now - lastFrame) / 16.67, 2);
      lastFrame = now;

      context.clearRect(0, 0, dimensions.width, dimensions.height);
      drawParticles(delta);

      rafId = requestAnimationFrame(render);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(rafId);
        return;
      }

      if (!reducedMotion && !running) {
        running = true;
        lastFrame = performance.now();
        rafId = requestAnimationFrame(render);
      }
    };

    resizeCanvas();
    window.addEventListener('resize', requestResize);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const gsapContext = gsap.context(() => {
      gsap.set(stageRef.current, { autoAlpha: 1 });
      gsap.set(canvasRef.current, { autoAlpha: reducedMotion ? 0 : 0 });
      gsap.set(portalRef.current, {
        autoAlpha: reducedMotion ? 1 : 0,
        scale: reducedMotion ? 1 : 0.12,
        rotate: reducedMotion ? 0 : -18,
        filter: reducedMotion ? 'blur(0px)' : 'blur(9px)',
      });
      gsap.set(coreRef.current, { autoAlpha: reducedMotion ? 1 : 0, scale: reducedMotion ? 1 : 0.2 });
      gsap.set(auraRef.current, { autoAlpha: reducedMotion ? 0.82 : 0, scale: reducedMotion ? 1 : 0.32 });
      gsap.set(distortionRef.current, { autoAlpha: reducedMotion ? 0.78 : 0, scale: reducedMotion ? 1 : 0.46 });
      gsap.set([outerRingRef.current, innerRingRef.current], {
        autoAlpha: reducedMotion ? 1 : 0,
        scale: reducedMotion ? 1 : 0.58,
      });
      gsap.set(shockwaveRef.current, { autoAlpha: 0, scale: 0.42 });
      gsap.set(flashRef.current, { autoAlpha: 0, scale: 0.44 });

      if (reducedMotion) {
        return;
      }

      rafId = requestAnimationFrame(render);

      const timeline = gsap.timeline({ defaults: { ease: 'power3.out' } });

      timeline
        .to(coreRef.current, {
          autoAlpha: 1,
          scale: 0.86,
          duration: 0.72,
          ease: 'sine.out',
        })
        .to(
          auraRef.current,
          {
            autoAlpha: 0.68,
            scale: 0.72,
            duration: 0.95,
            ease: 'sine.inOut',
          },
          0.18,
        )
        .to(
          portalRef.current,
          {
            autoAlpha: 1,
            scale: 0.64,
            rotate: 0,
            filter: 'blur(0px)',
            duration: 1.02,
          },
          0.42,
        )
        .to(
          [outerRingRef.current, innerRingRef.current],
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.72,
            stagger: 0.06,
          },
          0.9,
        )
        .to(
          distortionRef.current,
          {
            autoAlpha: 0.82,
            scale: 1,
            duration: 0.86,
            ease: 'sine.out',
          },
          1.04,
        )
        .to(
          canvasRef.current,
          {
            autoAlpha: 1,
            duration: 0.48,
          },
          1.08,
        )
        .call(
          () => {
            animationState.phase = 'suction';
          },
          null,
          1.1,
        )
        .to(
          animationState,
          {
            pullStrength: 1,
            haze: 0.72,
            spin: 1,
            duration: 2.35,
            ease: 'sine.inOut',
          },
          1.12,
        )
        .to(
          outerRingRef.current,
          {
            rotate: 920,
            duration: 3.35,
            ease: 'none',
          },
          0.94,
        )
        .to(
          innerRingRef.current,
          {
            rotate: -780,
            duration: 3.35,
            ease: 'none',
          },
          0.94,
        )
        .to(
          portalRef.current,
          {
            scale: 1.08,
            duration: 1.8,
            ease: 'sine.inOut',
          },
          1.46,
        )
        .to(
          coreRef.current,
          {
            scale: 1.5,
            duration: 0.28,
            yoyo: true,
            repeat: 1,
            ease: 'power2.inOut',
          },
          3.12,
        )
        .to(
          distortionRef.current,
          {
            scale: 1.24,
            autoAlpha: 1,
            duration: 0.42,
            ease: 'power2.inOut',
          },
          3.2,
        )
        .call(triggerBurst, null, 3.5)
        .to(
          flashRef.current,
          {
            autoAlpha: 1,
            scale: 1,
            duration: 0.13,
            ease: 'power1.out',
          },
          3.52,
        )
        .to(
          shockwaveRef.current,
          {
            autoAlpha: 0.88,
            scale: 1,
            duration: 0.18,
            ease: 'power1.out',
          },
          3.54,
        )
        .to(
          portalRef.current,
          {
            scale: 1.62,
            filter: 'blur(2px)',
            duration: 0.5,
            ease: 'power3.out',
          },
          3.58,
        )
        .to(
          flashRef.current,
          {
            autoAlpha: 0,
            scale: 1.8,
            duration: 0.82,
            ease: 'sine.out',
          },
          3.66,
        )
        .to(
          shockwaveRef.current,
          {
            autoAlpha: 0,
            scale: 3.4,
            duration: 1.1,
            ease: 'power2.out',
          },
          3.7,
        )
        .to(
          portalRef.current,
          {
            scale: 1,
            filter: 'blur(0px)',
            duration: 0.9,
            ease: 'elastic.out(1, 0.62)',
          },
          4.08,
        )
        .to(
          animationState,
          {
            pullStrength: 0.72,
            haze: 0.48,
            spin: 0.82,
            duration: 0.8,
            ease: 'sine.out',
          },
          4.18,
        )
        .call(settleIntoPortalFlow, null, 4.36)
        .add(() => {
          steadyTweens.push(
            gsap.to(outerRingRef.current, {
              rotate: '+=360',
              duration: 8.5,
              ease: 'none',
              repeat: -1,
            }),
            gsap.to(innerRingRef.current, {
              rotate: '-=360',
              duration: 6.8,
              ease: 'none',
              repeat: -1,
            }),
            gsap.to(portalRef.current, {
              scale: 1.06,
              duration: 2.35,
              yoyo: true,
              repeat: -1,
              ease: 'sine.inOut',
            }),
            gsap.to(auraRef.current, {
              autoAlpha: 0.92,
              scale: 1.08,
              duration: 2.8,
              yoyo: true,
              repeat: -1,
              ease: 'sine.inOut',
            }),
            gsap.to(animationState, {
              pullStrength: 0.92,
              haze: 0.58,
              duration: 3.2,
              yoyo: true,
              repeat: -1,
              ease: 'sine.inOut',
            }),
          );
        }, 4.72);
    }, stageRef);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      cancelAnimationFrame(resizeRafId);
      window.removeEventListener('resize', requestResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      steadyTweens.forEach((tween) => tween.kill());
      gsapContext.revert();
    };
  }, []);

  return (
    <main className="portal-intro" ref={stageRef} aria-label="Portal Dimensional">
      <canvas className="portal-particles" ref={canvasRef} />
      <div className="portal-nebula" />
      <div className="intro-vignette" />
      <div className="portal-field" ref={portalRef}>
        <div className="portal-distortion" ref={distortionRef} />
        <div className="portal-aura" ref={auraRef} />
        <div className="portal-ring portal-ring-outer" ref={outerRingRef} />
        <div className="portal-ring portal-ring-inner" ref={innerRingRef} />
        <div className="portal-core" ref={coreRef} />
        <div className="portal-lens" />
      </div>
      <div className="portal-shockwave" ref={shockwaveRef} />
      <div className="portal-flash" ref={flashRef} />
      <div className="portal-scanline" />
    </main>
  );
}
