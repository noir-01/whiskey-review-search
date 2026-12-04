import { useEffect, useMemo } from "react";
import {
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  LineElement,
  LinearScale,
  PointElement,
  RadarController,
  RadialLinearScale,
} from "chart.js";

import { useWeatherTheme } from "@/store/Weather";
import type { ElementChartProps } from "@/types/review";

const ElementChart = ({
  id,
  nameList,
  valueList,
  isHideLabel,
  color,
}: ElementChartProps) => {
  const isBarType = useMemo(() => nameList.length < 3, [nameList.length]);
  // 캔버스라 CSS 변수를 못 쓰므로 날씨 강조색을 직접 넘김
  const { accent: themeAccent } = useWeatherTheme();
  const accent = color ?? themeAccent;

  useEffect(() => {
    Chart.register(
      RadarController,
      BarController,
      RadialLinearScale,
      LinearScale,
      LineElement,
      BarElement,
      PointElement,
      CategoryScale
    );

    var myChart = new Chart(id, {
      type: isBarType ? "bar" : "radar",
      data: {
        labels: nameList,
        datasets: [
          {
            data: valueList,
            label: "Applied",
            borderColor: accent,
            // 강조색 30% 투명도
            backgroundColor: `${accent}4D`,
            borderWidth: 2,
            pointBackgroundColor: "rgb(255, 99, 132)",
            pointBorderColor: "#fff",
            pointHoverBorderColor: "rgb(255, 99, 132)",
          },
        ],
      },
      options: {
        ...(isHideLabel && { animation: false }),
        scales: {
          r: {
            suggestedMin: 0,
            suggestedMax: 5,
            ticks: { stepSize: 1, display: isHideLabel ? false : true },
          },
          ...(isBarType && {
            y: {
              suggestedMin: 0,
              suggestedMax: 6,
              ticks: { stepSize: 1, display: isHideLabel ? false : true },
            },
          }),
        },
      },
    });

    return () => myChart.destroy();
  }, [id, isBarType, isHideLabel, nameList, valueList, accent]);

  return <canvas id={id}></canvas>;
};
export default ElementChart;
