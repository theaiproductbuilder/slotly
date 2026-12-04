import { MarketingHome } from "@/components/marketing/home";

export const metadata = { title: "Design V3", robots: { index: false } };

export default function Page() {
  return <MarketingHome basePath="/v3" />;
}
