import "@/app/bwm.css";
import "@/app/access-improvements.css";
import { PortalExperience } from "@/components/portal-experience";

export const dynamic = "force-dynamic";

export default async function PortalPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string }>;
}) {
  const params = await searchParams;
  const initialRole = params?.role === "vendor" ? "vendor" : "user";
  return <PortalExperience initialRole={initialRole} />;
}
