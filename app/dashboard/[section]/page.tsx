import { notFound } from "next/navigation";
import { Empty } from "../../../components/ui";
const s: Record<string,string> = { deployments:"No deployments. Publishing starts in Phase 3.", domains:"No domains. DNS verification and HTTPS arrive in Phase 5.", analytics:"No data. There is no hosted traffic to measure yet.", settings:"Set NEXT_PUBLIC_ROOT_DOMAIN in .env.local to choose your root domain." };
export default async function Section({ params }: { params: Promise<{section:string}> }) {
  const key = (await params).section; if (!Object.hasOwn(s,key)) notFound();
  return <Empty title={key[0].toUpperCase()+key.slice(1)} text={s[key]}/>;
}
