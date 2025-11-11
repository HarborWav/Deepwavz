import { jsx as _jsx } from "react/jsx-runtime";
export function Slider({ value, onValueChange, min = 0, max = 10, step = 1, className = "", }) {
    return (_jsx("input", { type: "range", min: min, max: max, step: step, value: value[0], onChange: (e) => onValueChange([Number(e.target.value)]), className: `w-full accent-blue-400 ${className}` }));
}
