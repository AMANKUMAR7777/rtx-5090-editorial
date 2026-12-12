/**
 * Lightweight 2D diagonal vector grid — architectural texture without WebGL cost.
 */
export function mountVectorGrid(
  canvas: HTMLCanvasElement,
  strokeStyle = 'rgba(118, 185, 0, 0.12)',
  spacing = 72,
): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => undefined;

  const draw = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(1, rect.width);
    const height = Math.max(1, rect.height);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 1;
    ctx.beginPath();

    const diag = width + height;
    for (let x = -height; x < diag; x += spacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.moveTo(x + height, 0);
      ctx.lineTo(x, height);
    }
    ctx.stroke();
  };

  draw();
  const observer = new ResizeObserver(() => draw());
  observer.observe(canvas);
  window.addEventListener('resize', draw, { passive: true });

  return () => {
    observer.disconnect();
    window.removeEventListener('resize', draw);
  };
}
