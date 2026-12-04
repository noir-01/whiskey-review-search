import Box from "@mui/material/Box";
import snowBurst from "@/utils/snowBurst";

// 다 쌓였을 때 높이. 화면 맨 아래 내용을 가리지 않을 정도로 낮게 유지
const MAX_HEIGHT = 18;
// 0에서 최대 높이까지 쌓이는 데 걸리는 시간
const PILE_SECONDS = 60;

// 울퉁불퉁한 눈더미 윗면
const PILE_PATH =
  "M0 40 L0 22 C60 10 110 14 170 18 C240 23 280 8 350 10 C420 12 450 22 520 20" +
  " C600 18 640 6 720 9 C790 12 830 22 900 19 C970 16 1010 7 1080 11" +
  " C1130 14 1170 20 1200 16 L1200 40 Z";

// 눈 오는 날 화면 바닥에 눈이 천천히 쌓이는 장식. 눈더미를 누르면 눈이 튀고,
// 눈더미 위 빈 곳은 클릭을 막지 않음.
// 동작 줄이기 설정 사용자에게는 처음부터 다 쌓인 상태로 보임.
const SnowPile = () => (
  <Box
    aria-hidden
    sx={{
      position: "fixed",
      left: 0,
      right: 0,
      bottom: 0,
      height: MAX_HEIGHT,
      zIndex: 4,
      pointerEvents: "none",
      transformOrigin: "bottom",
      animation: `snow-pile ${PILE_SECONDS}s ease-out forwards`,
      filter: "drop-shadow(0 -1px 2px rgba(0, 0, 0, 0.12))",
      "@keyframes snow-pile": {
        from: { transform: "scaleY(0)" },
        to: { transform: "scaleY(1)" },
      },
      "@media (prefers-reduced-motion: reduce)": { animation: "none" },
    }}
  >
    <svg
      width="100%"
      height="100%"
      viewBox="0 0 1200 40"
      preserveAspectRatio="none"
      style={{ display: "block" }}
    >
      <path
        d={PILE_PATH}
        fill="#FFFFFF"
        fillOpacity={0.92}
        onClick={(e) => snowBurst(e.clientX, e.clientY)}
        style={{ pointerEvents: "visiblePainted", cursor: "pointer" }}
      />
    </svg>
  </Box>
);

export default SnowPile;
