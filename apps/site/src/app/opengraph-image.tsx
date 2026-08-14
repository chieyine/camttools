import { ImageResponse } from "next/og";

export const alt = "CAMT Tools — private ISO 20022 account-reporting tools";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(<div style={{ alignItems: "flex-start", background: "#071c19", color: "#e8f4ef", display: "flex", flexDirection: "column", height: "100%", justifyContent: "center", padding: 80, width: "100%" }}><div style={{ color: "#74dfbd", display: "flex", fontSize: 28, fontWeight: 700, letterSpacing: 4, textTransform: "uppercase" }}>Local-first ISO 20022</div><div style={{ display: "flex", fontSize: 86, fontWeight: 800, letterSpacing: -4, marginTop: 24 }}>CAMT Tools</div><div style={{ color: "#b3c9c2", display: "flex", fontSize: 36, lineHeight: 1.35, marginTop: 24, maxWidth: 930 }}>Understand account-reporting XML without uploading financial data.</div><div style={{ border: "2px solid #397f6d", borderRadius: 999, color: "#bff3e2", display: "flex", fontSize: 24, marginTop: 44, padding: "14px 22px" }}>View · validate · reconcile · compare · export</div></div>, size);
}
