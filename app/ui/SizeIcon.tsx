import React from "react";
const SizeIcon = (props: any) => (
  <svg
    width={30}
    height={30}
    viewBox="0 0 24 24"
    data-name="Flat Line"
    xmlns="http://www.w3.org/2000/svg"
    className="icon flat-line"
    {...props}
  >
    <path
      d="M9 9 3.29 3.29M15 9l5.71-5.71M9 15l-5.71 5.71m17.42 0L15 15"
      style={{
        fill: "none",
        stroke: "#000",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        strokeWidth: 2,
      }}
    />
    <path
      data-name="primary"
      d="M3 8V4a1 1 0 0 1 1-1h4m8 0h4a1 1 0 0 1 1 1v4M8 21H4a1 1 0 0 1-1-1v-4m18 0v4a1 1 0 0 1-1 1h-4"
      style={{
        fill: "none",
        stroke: "#000",
        strokeLinecap: "round",
        strokeLinejoin: "round",
        strokeWidth: 2,
      }}
    />
  </svg>
);
export default SizeIcon;
