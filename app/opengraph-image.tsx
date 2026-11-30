import { ImageResponse } from "next/og";

export const alt = "Sacrament Meeting Planner";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center",
                    padding: 80,
                    background: "#1e3a8a",
                    color: "#ffffff",
                }}
            >
                <div style={{ fontSize: 40, opacity: 0.85 }}>Lagos Ikeja Ward</div>
                <div style={{ fontSize: 88, fontWeight: 700, marginTop: 16 }}>
                    Sacrament Meeting Planner
                </div>
                <div style={{ fontSize: 36, marginTop: 24, opacity: 0.9 }}>
                    Plan, review, and print weekly programs
                </div>
            </div>
        ),
        size,
    );
}