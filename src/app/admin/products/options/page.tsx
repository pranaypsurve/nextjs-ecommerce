import { redirect } from "next/navigation";

export default function LegacyOptionsRedirect() {
  redirect("/admin/product-options");
}