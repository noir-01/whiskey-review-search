import { useEffect } from "react";
import { useWeatherStore, type Weather } from "@/store/Weather";

// 서울 시청 좌표
const SEOUL = { latitude: 37.5665, longitude: 126.978 };

// WMO 날씨 코드
// 눈: 71·73·75 눈, 77 싸락눈, 85·86 소낙눈
const SNOW_CODES = new Set([71, 73, 75, 77, 85, 86]);
// 비: 51~57 이슬비, 61~67 비(어는 비 포함), 80~82 소나기, 95~99 뇌우
const RAIN_CODES = new Set([
  51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82, 95, 96, 99,
]);

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast" +
  `?latitude=${SEOUL.latitude}&longitude=${SEOUL.longitude}` +
  "&current=weather_code,snowfall,rain,showers&timezone=Asia%2FSeoul";

const toWeather = (current: any): Weather => {
  const code = current?.weather_code;
  if (SNOW_CODES.has(code) || (current?.snowfall ?? 0) > 0) return "snow";
  if (
    RAIN_CODES.has(code) ||
    (current?.rain ?? 0) > 0 ||
    (current?.showers ?? 0) > 0
  )
    return "rain";
  return "clear";
};

const parseOverride = (): Weather | null => {
  const params = new URLSearchParams(window.location.search);
  const weather = params.get("weather");
  if (weather === "snow" || weather === "rain" || weather === "clear")
    return weather;
  const snow = params.get("snow");
  if (snow === "1") return "snow";
  if (snow === "0") return "clear";
  return null;
};

// 서울에 지금 눈·비가 오는지 확인해서 store에 반영.
// 실패하면 평소 디자인을 유지함.
// 확인용: 주소 뒤에 ?weather=snow / ?weather=rain / ?weather=clear
// (예전 ?snow=1, ?snow=0 도 동작)
const useWeatherCheck = () => {
  const setWeather = useWeatherStore((state) => state.setWeather);

  useEffect(() => {
    const override = parseOverride();
    if (override) {
      setWeather(override);
      return;
    }

    const controller = new AbortController();
    fetch(WEATHER_URL, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then((data) => setWeather(toWeather(data?.current)))
      .catch(() => {});

    return () => controller.abort();
  }, [setWeather]);
};

export default useWeatherCheck;
