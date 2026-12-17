import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { listShowcases, listUsers } from "@/lib/storage";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") {
    redirect("/login");
  }

  const [showcases, users] = await Promise.all([listShowcases(), listUsers()]);

  const safeShowcases = showcases.map(
    ({ accessPasscodeHash: _removed, ...rest }) => {
      void _removed;
      return rest;
    }
  );

  const safeUsers = users.map(({ passwordHash: _removed, ...rest }) => {
    void _removed;
    return rest;
  });

  return (
    <AdminDashboard
      initialShowcases={safeShowcases}
      initialUsers={safeUsers}
      adminName={user.name}
    />
  );
}

