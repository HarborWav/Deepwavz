import { jsx as _jsx } from "react/jsx-runtime";
export function Button({ className = "", children, ...props }) {
    return (_jsx("button", { className: `px-4 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white transition ${className}`, ...props, children: children }));
}
