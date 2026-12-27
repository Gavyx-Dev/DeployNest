import "./globals.css";
export const metadata = { title: "DeployNest", description: "Build. Deploy. Go Live." };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
