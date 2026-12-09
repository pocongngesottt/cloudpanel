import Dashboard from "@/components/dashboard";
import { getCurrentUser } from "@/lib/session";

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) return null; // The protected route-group layout redirects unauthenticated requests.
  return <Dashboard user={user} />;
}
