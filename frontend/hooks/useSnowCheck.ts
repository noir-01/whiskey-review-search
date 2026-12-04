import { useEffect } from "react";
import { useWeatherStore } from "@/store/Weather";

// 서울 시청 좌표
const SEOUL = { latitude: 37.5665, longitude: 126.978 };

// WMO 날씨 코드 중 눈: 71·73·75 눈, 77 싸락눈, 85·86 소낙눈
const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast" +
  `?latitude=${SEOUL.latitude}&longitude=${SEOUL.longitude}` +
  "&current=weather_code,snowfall&timezone=Asia%2FSeoul";

// 서울에 지금 눈이 오는지 확인해서 store에 반영.
// 실패하면 평소 디자인을 유지함.
// 확인용: 주소 뒤에 ?snow=1 (강제로 켬) / ?snow=0 (강제로 끔)
const useSnowCheck = () => {
  const setIsSnowing = useWeatherStore((state) => state.setIsSnowing);

  useEffect(() => {
    const override = new URLSearchParams(window.location.search).get("snow");
    if (override === "1" || override === "0") {
      setIsSnowing(override === "1");
      return;
    }

    const controller = new AbortController();
    fetch(WEATHER_URL, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => {
        const code = data?.current?.weather_code;
        const snowfall = data?.current?.snowfall ?? 0;
        setIsSnowing(SNOW_CODES.has(code) || snowfall > 0);
      })
      .catch(() => {});

    return () => controller.abort();
  }, [setIsSnowing]);
};

export default useSnowCheck;
