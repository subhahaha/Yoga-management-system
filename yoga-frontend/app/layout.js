import "./globals.css";
import AuthProvider from "@/components/AuthProvider";

export const metadata = { title: "Morning Yoga", description: "Ward and society yoga community" };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
