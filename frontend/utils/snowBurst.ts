// 누른 자리에서 눈송이가 "폭!" 하고 튀어 오르는 효과.
// 화면에 잠깐 눈송이를 붙였다가 애니메이션이 끝나면 지움.
const FLAKE_COUNT = 14;
const DURATION_MS = 700;

const snowBurst = (x: number, y: number) => {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  for (let i = 0; i < FLAKE_COUNT; i++) {
    const flake = document.createElement("span");
    const size = 3 + Math.random() * 4;
    Object.assign(flake.style, {
      position: "fixed",
      left: `${x - size / 2}px`,
      top: `${y - size / 2}px`,
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: "50%",
      background: "#FFFFFF",
      boxShadow: "0 0 3px rgba(255, 255, 255, 0.8)",
      pointerEvents: "none",
      zIndex: "9999",
    });
    document.body.appendChild(flake);

    // 위쪽 반원 방향으로 흩어진 뒤 살짝 떨어짐
    const angle = Math.PI + Math.random() * Math.PI;
    const distance = 25 + Math.random() * 35;
    const dx = Math.cos(angle) * distance;
    const dy = Math.sin(angle) * distance;
    const animation = flake.animate(
      [
        { transform: "translate(0, 0) scale(1)", opacity: 1 },
        {
          transform: `translate(${dx}px, ${dy}px) scale(1)`,
          opacity: 1,
          offset: 0.6,
        },
        {
          transform: `translate(${dx * 1.2}px, ${dy + 18}px) scale(0.6)`,
          opacity: 0,
        },
      ],
      {
        duration: DURATION_MS * (0.8 + Math.random() * 0.4),
        easing: "cubic-bezier(0.2, 0.8, 0.4, 1)",
      }
    );
    animation.onfinish = () => flake.remove();
  }
};

export default snowBurst;
