import { Brand } from "@/components/brand";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <><header className="container site-header"><Brand /></header><main className="auth-wrap container">{children}</main></>;
}
