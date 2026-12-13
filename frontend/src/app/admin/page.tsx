import { AdminApp } from "@/features/admin/AdminApp";

/** Rendered in the browser only: it talks to the admin API with the owner's session. */
export default function AdminPage() {
  return <AdminApp />;
}
