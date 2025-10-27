
import React from "react";
import Dashboard from "../../components/dashboard/index";
import { getServerUser } from "@/lib/auth";

// App Router page: async server component
export default async function DashboardIndex() {
  // Fetch user from server session/cookie
  const { user } = await getServerUser();
  // Normalize tier from all possible sources (DB, SSR, fallback)
  const userTier =
    user?.Tier?.name ||
    user?.tier?.name ||
    user?.tier_id ||
    user?.userTier ||
    user?.tier ||
    'Free';
  return <Dashboard user={user} userTier={userTier} />;
}


// Accept SSR user and userTier as props from layout
// ...existing code...