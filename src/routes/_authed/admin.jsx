import { createFileRoute } from "@tanstack/react-router";
import AdminShell from "@/components/admin/AdminShell";

export const Route = createFileRoute("/_authed/admin")({
  head: () => ({ meta: [{ title: "لوحة التحكم — NOVA STORE" }] }),
  component: AdminShell,
});