import { create } from "zustand";

interface WeatherStore {
  isSnowing: boolean;
  setIsSnowing: (isSnowing: boolean) => void;
}

// 눈 오는 날에만 겨울 디자인을 보여주기 위한 상태
export const useWeatherStore = create<WeatherStore>((set) => ({
  isSnowing: false,
  setIsSnowing: (isSnowing) => set({ isSnowing }),
}));
