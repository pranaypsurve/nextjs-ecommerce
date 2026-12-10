import { redirect } from "next/navigation";

export default function LegacyCollectionsRedirect() {
  redirect("/admin/collections");
}