
import { redirect } from "next/navigation";
import Dashboard from "@/components/dashboard";
import { getCurrentUser } from "@/lib/session";

export default async function Home() {
  // Ambil data pengguna dari session
  const user = await getCurrentUser();

  // Jika belum login, arahkan ke halaman login
  if (!user) {
    redirect("/login");
  }

  // Kirim data user ke Dashboard
  return <Dashboard user={user} />;
}
