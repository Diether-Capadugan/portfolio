import { useEffect, useRef } from 'react';

type DitherScatterProps = {
  src: string;
  alt?: string;
  radius?: number;
  gap?: number;
  forceMultiplier?: number;
  ease?: number;
  className?: string;
  headRegion?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  lookStrength?: number;
};

type Particle = {
  originX: number;
  originY: number;
  x: number;
  y: number;
  color: string;
};

type PointerPosition = {
  clientX: number;
  clientY: number;
};

const scatterClickEvent = 'dither-scatter-click';

export default function DitherScatter({
  src,
  alt,
  radius = 90,
  gap = 2,
  forceMultiplier = 15,
  ease = 0.08,
  className,
  headRegion,
  lookStrength = 14,
}: DitherScatterProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) {
      console.error('DitherScatter could not create a 2D canvas context.');
      return;
    }

    let disposed = false;
    let animationFrame = 0;
    let clickTimeout: number | null = null;
    let cursor: { x: number; y: number } | null = null;
    let clickBurst: { x: number; y: number } | null = null;
    let particles: Particle[] = [];
    const scatterEventTarget =
      canvas.closest<HTMLElement>('[data-dither-scatter-group]') ??
      canvas.closest<HTMLElement>('.portfolio-section') ??
      canvas.parentElement;

    const drawParticles = () => {
      context.clearRect(0, 0, canvas.width, canvas.height);
      let previousColor = '';

      for (const particle of particles) {
        if (particle.color !== previousColor) {
          context.fillStyle = particle.color;
          previousColor = particle.color;
        }
        context.fillRect(particle.x, particle.y, sampleGap, sampleGap);
      }
    };

    const sampleGap = Number.isFinite(gap) ? Math.max(1, Math.floor(gap)) : 2;
    const interactionRadius = Number.isFinite(radius)
      ? Math.max(0, radius)
      : 90;
    const repulsion = Number.isFinite(forceMultiplier)
      ? Math.max(0, forceMultiplier)
      : 15;
    const clickRadius = interactionRadius * 2.5;
    const clickForce = repulsion * 12;
    const headLookStrength = Number.isFinite(lookStrength)
      ? Math.max(0, lookStrength)
      : 14;
    const easing = Number.isFinite(ease)
      ? Math.min(1, Math.max(0.001, ease))
      : 0.08;

    const animate = () => {
      animationFrame = 0;
      let hasDisplacedParticles = false;
      let headLook: {
        left: number;
        top: number;
        width: number;
        height: number;
        pivotX: number;
        pivotY: number;
        cosine: number;
        sine: number;
        offsetX: number;
        offsetY: number;
      } | null = null;

      if (cursor && headRegion && headLookStrength > 0) {
        const left = headRegion.x * canvas.width;
        const top = headRegion.y * canvas.height;
        const width = headRegion.width * canvas.width;
        const height = headRegion.height * canvas.height;
        const centerX = left + width / 2;
        const centerY = top + height / 2;
        const lookX = Math.max(
          -1,
          Math.min(1, (cursor.x - centerX) / (width * 1.2)),
        );
        const lookY = Math.max(
          -1,
          Math.min(1, (cursor.y - centerY) / (height * 1.2)),
        );
        const rotation = lookX * 0.055;

        headLook = {
          left,
          top,
          width,
          height,
          pivotX: centerX,
          pivotY: top + height * 0.88,
          cosine: Math.cos(rotation),
          sine: Math.sin(rotation),
          offsetX: lookX * headLookStrength,
          offsetY: lookY * headLookStrength * 0.45,
        };
      }

      for (const particle of particles) {
        let targetX = particle.originX;
        let targetY = particle.originY;

        if (headLook) {
          const normalizedX =
            (particle.originX - headLook.left) / headLook.width;
          const normalizedY =
            (particle.originY - headLook.top) / headLook.height;

          if (
            normalizedX >= 0 &&
            normalizedX <= 1 &&
            normalizedY >= 0 &&
            normalizedY <= 1
          ) {
            const edgeDistance = Math.min(
              normalizedX,
              1 - normalizedX,
              normalizedY,
              1 - normalizedY,
            );
            const feather = Math.min(1, edgeDistance / 0.14);
            const influence = feather * feather * (3 - 2 * feather);
            const offsetX = particle.originX - headLook.pivotX;
            const offsetY = particle.originY - headLook.pivotY;
            const movedX =
              headLook.pivotX +
              offsetX * headLook.cosine -
              offsetY * headLook.sine;
            const movedY =
              headLook.pivotY +
              offsetX * headLook.sine +
              offsetY * headLook.cosine;

            targetX +=
              (movedX - particle.originX + headLook.offsetX) * influence;
            targetY +=
              (movedY - particle.originY + headLook.offsetY) * influence;
          }
        }

        if (cursor && interactionRadius > 0) {
          const dx = particle.originX - cursor.x;
          const dy = particle.originY - cursor.y;
          const distance = Math.hypot(dx, dy);

          if (distance < interactionRadius && distance > 0) {
            const strength =
              ((interactionRadius - distance) / interactionRadius) *
              repulsion;
            targetX += (dx / distance) * strength;
            targetY += (dy / distance) * strength;
          }
        }

        if (clickBurst && clickRadius > 0 && clickForce > 0) {
          let dx = particle.originX - clickBurst.x;
          let dy = particle.originY - clickBurst.y;
          let distance = Math.hypot(dx, dy);

          if (distance < clickRadius) {
            if (distance === 0) {
              const angle =
                ((particle.originX * 12.9898 + particle.originY * 78.233) %
                  360) *
                (Math.PI / 180);
              dx = Math.cos(angle);
              dy = Math.sin(angle);
              distance = 1;
            }

            const strength =
              ((clickRadius - distance) / clickRadius) * clickForce;
            targetX += (dx / distance) * strength;
            targetY += (dy / distance) * strength;
          }
        }

        const remainingX = targetX - particle.x;
        const remainingY = targetY - particle.y;

        if (Math.abs(remainingX) < 0.05 && Math.abs(remainingY) < 0.05) {
          particle.x = targetX;
          particle.y = targetY;
        } else {
          particle.x += remainingX * easing;
          particle.y += remainingY * easing;
          hasDisplacedParticles = true;
        }
      }

      drawParticles();

      if (hasDisplacedParticles) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    };

    const scheduleAnimation = () => {
      if (!animationFrame && particles.length > 0) {
        animationFrame = window.requestAnimationFrame(animate);
      }
    };

    const getCanvasPosition = ({ clientX, clientY }: PointerPosition) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return null;

      const objectFit = window.getComputedStyle(canvas).objectFit;
      if (objectFit === 'contain' || objectFit === 'cover') {
        const scale =
          objectFit === 'cover'
            ? Math.max(
                rect.width / canvas.width,
                rect.height / canvas.height,
              )
            : Math.min(
                rect.width / canvas.width,
                rect.height / canvas.height,
              );
        const offsetX = (rect.width - canvas.width * scale) / 2;
        const offsetY = (rect.height - canvas.height * scale) / 2;

        return {
          x: (clientX - rect.left - offsetX) / scale,
          y: (clientY - rect.top - offsetY) / scale,
        };
      }

      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY,
      };
    };

    const handleScatterMove = (event: Event) => {
      const position = getCanvasPosition(event as PointerEvent);
      if (!position) return;

      cursor = position;
      scheduleAnimation();
    };

    const handleScatterLeave = (event: Event) => {
      cursor = null;
      if ((event as PointerEvent).pointerType !== 'touch') {
        clickBurst = null;
      }
      scheduleAnimation();
    };

    const handleScatterClick = (event: Event) => {
      const position = getCanvasPosition(
        (event as CustomEvent<PointerPosition>).detail,
      );
      if (!position) return;

      cursor = position;
      clickBurst = position;
      if (clickTimeout !== null) {
        window.clearTimeout(clickTimeout);
      }
      clickTimeout = window.setTimeout(() => {
        clickBurst = null;
        clickTimeout = null;
        scheduleAnimation();
      }, 650);
      scheduleAnimation();
    };

    const broadcastClick = (event: MouseEvent) => {
      scatterEventTarget?.dispatchEvent(
        new CustomEvent<PointerPosition>(scatterClickEvent, {
          detail: { clientX: event.clientX, clientY: event.clientY },
        }),
      );
    };

    const image = new Image();
    image.decoding = 'async';
    image.crossOrigin = 'anonymous';
    image.onload = () => {
      if (disposed) return;

      try {
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        context.drawImage(image, 0, 0);
        const { data } = context.getImageData(
          0,
          0,
          canvas.width,
          canvas.height,
        );

        particles = [];
        for (let y = 0; y < canvas.height; y += sampleGap) {
          for (let x = 0; x < canvas.width; x += sampleGap) {
            const index = (y * canvas.width + x) * 4;
            const red = data[index];
            const green = data[index + 1];
            const blue = data[index + 2];
            const alpha = data[index + 3];

            if (
              alpha > 128 &&
              (red > 15 || green > 15 || blue > 15)
            ) {
              particles.push({
                originX: x,
                originY: y,
                x,
                y,
                color: `rgb(${red}, ${green}, ${blue})`,
              });
            }
          }
        }

        drawParticles();
      } catch (error) {
        console.error('DitherScatter could not read image pixels.', error);
      }
    };
    image.onerror = () => {
      console.error(`DitherScatter could not load image: ${src}`);
    };

    scatterEventTarget?.addEventListener('pointermove', handleScatterMove);
    scatterEventTarget?.addEventListener('pointerleave', handleScatterLeave);
    scatterEventTarget?.addEventListener('click', broadcastClick);
    scatterEventTarget?.addEventListener(scatterClickEvent, handleScatterClick);
    image.src = src;

    return () => {
      disposed = true;
      image.onload = null;
      image.onerror = null;
      scatterEventTarget?.removeEventListener('pointermove', handleScatterMove);
      scatterEventTarget?.removeEventListener(
        'pointerleave',
        handleScatterLeave,
      );
      scatterEventTarget?.removeEventListener('click', broadcastClick);
      scatterEventTarget?.removeEventListener(
        scatterClickEvent,
        handleScatterClick,
      );
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }
      if (clickTimeout !== null) {
        window.clearTimeout(clickTimeout);
      }
    };
  }, [src, radius, gap, forceMultiplier, ease, headRegion, lookStrength]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
    />
  );
}
