import { ReactNode } from "react";
import { SelectProps } from "@mui/material/Select";

export type ElementType = { name: string; value: number };

export interface ReviewSliderProps {
  title: string;
  value: number;
  onClick: (value: string) => void;
  handleChangeElementValue: (id: string, newValue: number) => void;
}

export type DropDownOptionProps = SelectProps & {
  optionList: { value: string; content: string }[];
};

export interface ElementPartBoxProps {
  title: string;
  nameList: string[];
  list: string[];
  addElement: (selectElement: ElementType) => void;
}

export interface ElementChartProps {
  id: string;
  nameList: string[];
  valueList: number[];
  isHideLabel?: boolean;
  // 지정하면 날씨와 상관없이 이 색으로 그림 (저장 이미지용)
  color?: string;
}

export interface ResultStepProps {
  handleBack: () => void;
  handleReset: () => void;
}

export interface CustomDialogProps {
  content: ReactNode;
  open: boolean;
  onClose: () => void;
  onClick: () => void;
}
