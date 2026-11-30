import { ImageResponse } from "next/og";

export const alt = "R CUBE — Everything has another life";
export const size = {
  width: 180,
  height: 180,
};
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#0F1613",
          borderRadius: "36px",
        }}
      >
        <svg width="110" height="110" viewBox="0 0 40 40" fill="none">
          <polygon
            points="20,4 34,12 20,20 6,12"
            fill="#C8F35B"
            stroke="#0F1613"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <polygon
            points="6,12 20,20 20,36 6,28"
            fill="#D7E6DC"
            stroke="#0F1613"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <polygon
            points="34,12 20,20 20,36 34,28"
            fill="#F8F6F0"
            stroke="#0F1613"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M13 16L20 12L27 16"
            stroke="#0F1613"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
