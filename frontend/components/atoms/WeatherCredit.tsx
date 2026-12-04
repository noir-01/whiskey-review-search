import { useState } from "react";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Link from "@mui/material/Link";
import Popover from "@mui/material/Popover";
import AcUnitIcon from "@mui/icons-material/AcUnit";
import WaterDropIcon from "@mui/icons-material/WaterDrop";
import { useWeatherStore } from "@/store/Weather";

// 눈·비 효과가 있을 때 화면 오른쪽 아래 구석에 띄우는 작은 버튼.
// 누르면 날씨 데이터 출처(Open-Meteo, CC BY 4.0)를 보여줌.
const WeatherCredit = () => {
  const weather = useWeatherStore((state) => state.weather);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  if (weather === "clear") return null;
  const Icon = weather === "snow" ? AcUnitIcon : WaterDropIcon;

  return (
    <>
      <IconButton
        aria-label="날씨 정보 출처"
        size="small"
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{
          position: "fixed",
          right: 12,
          // 바닥에 쌓인 눈(18px) 위
          bottom: 24,
          zIndex: 6,
          color: "rgba(255, 255, 255, 0.55)",
          backgroundColor: "rgba(0, 0, 0, 0.15)",
          ":hover": {
            color: "rgba(255, 255, 255, 0.9)",
            backgroundColor: "rgba(0, 0, 0, 0.25)",
          },
          svg: { fontSize: 16 },
        }}
      >
        <Icon />
      </IconButton>
      <Popover
        open={Boolean(anchor)}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
        transformOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Box sx={{ px: 1.5, py: 1, fontSize: 12, color: "#555" }}>
          Weather data by{" "}
          <Link
            href="https://open-meteo.com/"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ color: "var(--accent, #755139)" }}
          >
            Open-Meteo.com
          </Link>{" "}
          (
          <Link
            href="https://creativecommons.org/licenses/by/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            sx={{ color: "var(--accent, #755139)" }}
          >
            CC BY 4.0
          </Link>
          )
        </Box>
      </Popover>
    </>
  );
};

export default WeatherCredit;
