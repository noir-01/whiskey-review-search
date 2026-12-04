import { useEffect, useState } from "react";
import router from "next/router";
import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";

import ReviewBox from "@/components/templates/ReviewBox";
import SearchBox from "@/components/templates/SearchBox";
import NoticeBar from "@/components/atoms/NoticeBar";
import Snowfall from "@/components/atoms/Snowfall";
import ChristmasTree from "@/components/atoms/ChristmasTree";
import Rainfall from "@/components/atoms/Rainfall";
import SnowPile from "@/components/atoms/SnowPile";
import WeatherCredit from "@/components/atoms/WeatherCredit";
import useWeatherCheck from "@/hooks/useWeatherCheck";
import { useWeatherStore, useWeatherTheme } from "@/store/Weather";

import BorderColorIcon from "@mui/icons-material/BorderColor";
import SearchIcon from "@mui/icons-material/Search";

import * as gtag from "../utils/gtag";

export default function Home() {
  const [isSearchBox, setIsSearchBox] = useState(true);
  const [noticeHeight, setNoticeHeight] = useState(0);
  const weather = useWeatherStore((state) => state.weather);
  const theme = useWeatherTheme();
  useWeatherCheck();

  // 버튼 등 강조색과 연한 바탕색을 날씨에 맞춤.
  // 다이얼로그처럼 body에 붙는 요소도 받도록 html에 설정
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--accent", theme.accent);
    root.style.setProperty("--surface", theme.surface);
    return () => {
      root.style.removeProperty("--accent");
      root.style.removeProperty("--surface");
    };
  }, [theme.accent, theme.surface]);

  useEffect(() => {
    window.onbeforeunload = async (event) => {
      event.preventDefault();
      return "";
    };

    return () => {
      window.onbeforeunload = null;
    };

    const handleRouteChange = (url: URL) => {
      gtag.pageview(url);
    };

    router.events.on("routeChangeComplete", handleRouteChange);
    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [router]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "var(--app-height, 100dvh)",
        "--notice-height": `${noticeHeight}px`,
        "--content-height":
          "calc(var(--app-height, 100dvh) - var(--notice-height))",
        backgroundColor: theme.background,
        overflow: "hidden",
      }}
    >
      {weather === "snow" && (
        <>
          <Snowfall />
          <SnowPile />
        </>
      )}
      {weather === "rain" && <Rainfall />}
      <WeatherCredit />
      <NoticeBar onHeightChange={setNoticeHeight} />

      {/* 스크롤 영역. 안쪽 Box가 내용 전체 높이를 가지므로 트리가 내용 맨 아래에 붙어 함께 스크롤됨 */}
      <Box sx={{ flex: 1, minHeight: 0, overflow: "auto" }}>
        <Box
          sx={{
            position: "relative",
            minHeight: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {weather === "snow" && <ChristmasTree />}
          <Grid
            container
            sx={{
              display: "flex",
              backgroundColor: theme.background,
              width: "100%",
              flex: 1,
              justifyContent: "space-evenly",
            }}
          >
            <Grid
              item
              xs={0}
              md={5.5}
              sx={{
                display: { xs: !isSearchBox ? "none" : "flex", md: "flex" },
                justifyContent: "center",
              }}
            >
              <SearchBox />
            </Grid>
            <Grid
              item
              xs={11}
              md={5.5}
              sx={{
                display: { xs: isSearchBox ? "none" : "flex", md: "flex" },
                justifyContent: "center",
              }}
            >
              <ReviewBox />
            </Grid>

            <Box
              onClick={() => setIsSearchBox(!isSearchBox)}
              sx={{
                display: { xs: "block", md: "none" },
                position: "fixed",
                top: "calc(var(--notice-height) + 16px)",
                right: "20px",
                backgroundColor: "var(--surface, #F2EDD7)",
                cursor: "pointer",
                zIndex: 10,
                p: 1,
                borderRadius: 10,
                boxShadow: "2px 2px 6px 2px rgba(0, 0, 0, 0.25)",
                transition: "top 0.3s ease",

                ":hover": { backgroundColor: "var(--surface, #F2EDD7)" },
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  gap: 0.5,
                  fontSize: "12px",
                  fontWeight: 700,
                  alignItems: "center",
                  color: "var(--accent, #755139)",
                  svg: { fontSize: "16px", color: "var(--accent, #755139)" },
                }}
              >
                {isSearchBox ? <BorderColorIcon /> : <SearchIcon />}
                {isSearchBox ? "리뷰 작성하기" : "리뷰 검색하기"}
              </Box>
            </Box>
          </Grid>
        </Box>
      </Box>
    </Box>
  );
}
