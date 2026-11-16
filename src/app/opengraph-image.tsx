import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Applin Carreiras — Guias Práticos de Currículo e Emprego";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function OpenGraphImage() { return new ImageResponse(<div style={{ background: "#101828", color: "white", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontWeight: 700 }}>Applin Carreiras</div>, size); }
