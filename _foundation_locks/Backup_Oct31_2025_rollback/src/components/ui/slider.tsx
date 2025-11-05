import * as React from "react";

export function Slider({
  value,
  onValueChange,
  min = 0,
  max = 10,
  step = 1,
  className = "",
}: {
  value: number[];
  onValueChange: (value: number[]) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
}) {
  return (
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value[0]}
      onChange={(e) => onValueChange([Number(e.target.value)])}
      className={`w-full accent-blue-400 ${className}`}
    />
  );
}
