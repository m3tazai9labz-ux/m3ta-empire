import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../lib/supabaseServer";
import DashboardClient from "./DashboardClient";

const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    redirect("/");
  }

  const isAdmin = session.user?.email
    ? adminEmails.includes(session.user.email.toLowerCase())
    : false;

  if (adminEmails.length > 0 && !isAdmin) {
    redirect("/");
  }

  return <DashboardClient session={session} />;
}
