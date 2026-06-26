import "./globals.css";

export const metadata = {
  title: "AXIOM · Investment Intelligence",
  description: "AI-powered investment research agent. Enter any company, get an instant invest or pass verdict.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}