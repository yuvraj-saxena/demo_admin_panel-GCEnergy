import { ImageResponse } from "next/og";

export async function GET(_: Request, { params }: { params: Promise<{ size: string }> }) {
  const size = (await params).size === "512" ? 512 : 192;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center",
      justifyContent: "center", background: "#0b6e5a", color: "white", fontSize: size / 2 }}>BP</div>,
    { width: size, height: size },
  );
}