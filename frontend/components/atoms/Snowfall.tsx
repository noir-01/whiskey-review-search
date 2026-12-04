import { useEffect, useState } from "react";
import ReactSnowfall from "react-snowfall";

// 가장자리가 부드럽게 번지는 동그란 눈 이미지
const createSoftFlake = (stops: [number, number][]) => {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const half = size / 2;
  const gradient = ctx.createRadialGradient(half, half, 0, half, half, half);
  stops.forEach(([offset, alpha]) =>
    gradient.addColorStop(offset, `rgba(255, 255, 255, ${alpha})`)
  );
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  return canvas;
};

const layerStyle: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  width: "100vw",
  height: "100vh",
  zIndex: 5,
  pointerEvents: "none",
};

// 화면 전체에 눈이 내리는 장식. 클릭을 막지 않음.
// 먼 눈(작고 또렷, 느림) + 가까운 눈(크고 흐릿, 빠름) 두 겹으로 원근감을 줌
const Snowfall = () => {
  const [images, setImages] = useState<{
    far: CanvasImageSource[];
    near: CanvasImageSource[];
  } | null>(null);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    setReduceMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
    setImages({
      far: [
        createSoftFlake([
          [0, 1],
          [0.55, 0.95],
          [1, 0],
        ]),
      ],
      near: [
        createSoftFlake([
          [0, 0.7],
          [0.3, 0.45],
          [1, 0],
        ]),
      ],
    });
  }, []);

  if (!images || reduceMotion) return null;

  return (
    <>
      <ReactSnowfall
        images={images.far}
        snowflakeCount={110}
        radius={[2.5, 6]}
        speed={[0.4, 1.2]}
        wind={[-0.4, 0.8]}
        rotationSpeed={[0, 0]}
        opacity={[0.6, 1]}
        style={layerStyle}
      />
      <ReactSnowfall
        images={images.near}
        snowflakeCount={20}
        radius={[10, 20]}
        speed={[1.4, 2.4]}
        wind={[-0.6, 1.4]}
        rotationSpeed={[0, 0]}
        opacity={[0.35, 0.6]}
        style={layerStyle}
      />
    </>
  );
};

export default Snowfall;
