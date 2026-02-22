import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  // If the user is already authenticated, redirect them to the dashboard
  // so they cannot access the login or register pages.
  if (session) {
    redirect("/dashboard");
  }

  return <>{children}</>;
}
