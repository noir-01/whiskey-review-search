import Box from "@mui/material/Box";

const TREE = String.raw`        ★
       /o\
      /*~*\
     /o~*~o\
    /~*~o~*~\
   /o~*~o~*~o\
  /*~o~*~o~*~o\
       |_|
  ~~ Merry Whisky-mas ~~`;

// 눈 오는 날 화면 왼쪽 아래 구석에 띄우는 아스키 트리 장식. 클릭을 막지 않음.
// 화면이 좁은 모바일에서는 내용과 겹치므로 숨김.
const ChristmasTree = () => (
  <Box
    component="pre"
    aria-hidden
    sx={{
      display: { xs: "none", md: "block" },
      position: "fixed",
      left: 24,
      bottom: 16,
      zIndex: 4,
      m: 0,
      pointerEvents: "none",
      userSelect: "none",
      fontFamily: "monospace",
      fontSize: 13,
      lineHeight: 1.25,
      color: "#F2EDD7",
      opacity: 0.85,
    }}
  >
    {TREE}
  </Box>
);

export default ChristmasTree;
