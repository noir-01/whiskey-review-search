import { useEffect, useRef, useState } from "react";

const DROP_COUNT = 90;
// 바람에 살짝 기울어진 빗줄기 (x 이동량 / y 이동량)
const SLANT = 0.18;

type Drop = { x: number; y: number; length: number; speed: number; alpha: number };

const createDrop = (width: number, height: number, startAbove = false): Drop => ({
  x: Math.random() * (width + height * SLANT) - height * SLANT,
  y: startAbove ? -Math.random() * 40 : Math.random() * height,
  length: 10 + Math.random() * 14,
  speed: 7 + Math.random() * 6,
  alpha: 0.2 + Math.random() * 0.25,
});

// 화면 전체에 가는 빗줄기가 내리는 장식. 클릭을 막지 않음.
// 동작 줄이기 설정 사용자에게는 보이지 않음.
const Rainfall = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [reduceMotion, setReduceMotion] = useState(true);

  useEffect(() => {
    setReduceMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const drops = Array.from({ length: DROP_COUNT }, () =>
      createDrop(width, height)
    );

    let frame = 0;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      ctx.lineCap = "round";
      drops.forEach((drop, i) => {
        ctx.strokeStyle = `rgba(225, 235, 245, ${drop.alpha})`;
        ctx.beginPath();
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x + drop.length * SLANT, drop.y + drop.length);
        ctx.stroke();

        drop.y += drop.speed;
        drop.x += drop.speed * SLANT;
        if (drop.y > height) drops[i] = createDrop(width, height, true);
      });
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [reduceMotion]);

  if (reduceMotion) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 5,
        pointerEvents: "none",
      }}
    />
  );
};

export default Rainfall;
