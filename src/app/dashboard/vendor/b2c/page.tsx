import { VendorB2COperationsApp } from "@/components/vendor-b2c/VendorB2COperationsApp";

export const dynamic = "force-dynamic";

export default async function B2CDashboard({
  searchParams,
}: {
  searchParams?: Promise<{ tab?: string }>;
}) {
  const resolved = searchParams ? await searchParams : {};
  const tab = resolved?.tab;
  const validTab =
    tab === "dispatch" || tab === "fleet" || tab === "earnings" || tab === "profile"
      ? tab
      : undefined;

  return <VendorB2COperationsApp initialTab={validTab} />;
}
