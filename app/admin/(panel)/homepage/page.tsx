import FixedPageEditor from "@/components/admin/FixedPageEditor";

export const dynamic = "force-dynamic";
export const metadata = { title: "Homepage — Beheer" };

export default function AdminHomepage() {
  return <FixedPageEditor pageKey="home" />;
}
