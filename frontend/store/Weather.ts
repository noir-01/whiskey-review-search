import { create } from "zustand";

export type Weather = "clear" | "snow" | "rain";

// 날씨별 배경색, 글자색, 강조색(버튼·선택 표시), 연한 바탕색(카드 안 묶음 칸 등).
// clear는 평소 디자인. 강조색·바탕색은 index 페이지에서 CSS 변수 --accent, --surface로 내려 줌
export const WEATHER_THEME: Record<
  Weather,
  {
    background: string;
    text: string;
    accent: string;
    surface: string;
    isDark: boolean;
  }
> = {
  clear: {
    background: "#F2EDD7",
    text: "#755139",
    accent: "#755139",
    surface: "#F2EDD7",
    isDark: false,
  },
  snow: {
    background: "#6E655C",
    text: "#F2EDD7",
    accent: "#755139",
    surface: "#F2EDD7",
    isDark: true,
  },
  rain: {
    background: "#5B6168",
    text: "#EEF0EC",
    accent: "#36495C",
    surface: "#E4E8EC",
    isDark: true,
  },
};

interface WeatherStore {
  weather: Weather;
  setWeather: (weather: Weather) => void;
}

// 눈·비 오는 날에만 날씨 디자인을 보여주기 위한 상태
export const useWeatherStore = create<WeatherStore>((set) => ({
  weather: "clear",
  setWeather: (weather) => set({ weather }),
}));

export const useWeatherTheme = () =>
  WEATHER_THEME[useWeatherStore((state) => state.weather)];
