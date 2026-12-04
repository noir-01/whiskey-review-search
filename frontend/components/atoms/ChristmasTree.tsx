import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import snowBurst from "@/utils/snowBurst";

const TREE = String.raw`        ★
       /o\
      /*~*\
     /o~*~o\
    /~*~o~*~\
   /o~*~o~*~o\
  /*~o~*~o~*~o\
       |_|`;

const ORNAMENTS = new Set(["o", "*"]);
const TWINKLE_MS = 1000;
const LIT_RATIO = 0.4;

// 장식(o, *)마다 고유 번호를 붙여 둠
const LINES = (() => {
  let id = 0;
  return TREE.split("\n").map((line) =>
    Array.from(line).map((char) => ({
      char,
      id: ORNAMENTS.has(char) ? id++ : -1,
    }))
  );
})();
const ORNAMENT_COUNT = LINES.flat().filter((c) => c.id >= 0).length;

const pickLit = () => {
  const lit = new Set<number>();
  for (let i = 0; i < ORNAMENT_COUNT; i++) {
    if (Math.random() < LIT_RATIO) lit.add(i);
  }
  return lit;
};

// 눈 오는 날 화면 왼쪽 아래 구석에 띄우는 아스키 트리 장식. 누르면 눈이 튀김.
// 1초마다 장식 일부가 금색으로 반짝이고, 꼭대기 별은 천천히 깜빡임.
// 화면이 좁은 모바일에서는 내용과 겹치므로 숨김.
const ChristmasTree = () => {
  const [lit, setLit] = useState<Set<number>>(() => new Set());

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setLit(pickLit());
    const timer = window.setInterval(() => setLit(pickLit()), TWINKLE_MS);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <Box
      component="pre"
      aria-hidden
      onClick={(e) => snowBurst(e.clientX, e.clientY)}
      sx={{
        display: { xs: "none", md: "block" },
        position: "absolute",
        left: 24,
        bottom: 28,
        zIndex: 4,
        m: 0,
        cursor: "pointer",
        userSelect: "none",
        fontFamily: "monospace",
        fontSize: 13,
        lineHeight: 1.25,
        color: "rgba(242, 237, 215, 0.85)",
        ".ornament": {
          transition: "color 0.4s ease, text-shadow 0.4s ease",
        },
        ".ornament.lit": {
          color: "#FFD966",
          textShadow: "0 0 6px rgba(255, 217, 102, 0.9)",
        },
        ".star": {
          color: "#FFD966",
          textShadow: "0 0 8px rgba(255, 217, 102, 0.9)",
          animation: "tree-star 2s ease-in-out infinite",
        },
        "@keyframes tree-star": {
          "0%, 100%": { opacity: 1 },
          "50%": { opacity: 0.55 },
        },
        "@media (prefers-reduced-motion: reduce)": {
          ".star": { animation: "none" },
        },
      }}
    >
      {LINES.map((line, row) => (
        <span key={row}>
          {line.map(({ char, id }, col) =>
            char === "★" ? (
              <span key={col} className="star">
                {char}
              </span>
            ) : id >= 0 ? (
              <span
                key={col}
                className={lit.has(id) ? "ornament lit" : "ornament"}
              >
                {char}
              </span>
            ) : (
              char
            )
          )}
          {row < LINES.length - 1 && "\n"}
        </span>
      ))}
    </Box>
  );
};

export default ChristmasTree;
