import { create } from "zustand";

export type Weather = "clear" | "snow" | "rain";

// 날씨별 배경색과 글자색. clear는 평소 디자인
export const WEATHER_THEME: Record<
  Weather,
  { background: string; text: string; isDark: boolean }
> = {
  clear: { background: "#F2EDD7", text: "#755139", isDark: false },
  snow: { background: "#6E655C", text: "#F2EDD7", isDark: true },
  rain: { background: "#5B6168", text: "#EEF0EC", isDark: true },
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
