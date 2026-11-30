import { CustomerHomeExperience } from "@/components/b2c/CustomerHomeExperience";

export const dynamic = "force-dynamic";

export default async function UserDashboard({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const resolved = searchParams ? await searchParams : {};
  const tab = resolved?.tab;
  const validTab =
    tab === "home" || tab === "sell" || tab === "pickups" || tab === "wallet" || tab === "profile"
      ? tab
      : undefined;

  return <CustomerHomeExperience initialTab={validTab} />;
}
