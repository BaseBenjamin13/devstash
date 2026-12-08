import { auth } from "@/auth";
import { getSidebarCollections } from "@/lib/db/collections";
import { getItemTypesWithCounts } from "@/lib/db/items";
import { SidebarShell } from "@/components/dashboard/sidebar-shell";
import type { SessionUser } from "@/types/user";

const RECENT_COLLECTIONS_LIMIT = 5;

export async function DashboardSidebar() {
  const [itemTypes, sidebarCollections, session] = await Promise.all([
    getItemTypesWithCounts(),
    getSidebarCollections(),
    auth(),
  ]);

  const favoriteCollections = sidebarCollections.filter((c) => c.isFavorite);
  const recentCollections = sidebarCollections
    .filter((c) => !c.isFavorite)
    .slice(0, RECENT_COLLECTIONS_LIMIT);

  const user: SessionUser | null = session?.user
    ? {
        name: session.user.name ?? null,
        email: session.user.email ?? null,
        image: session.user.image ?? null,
      }
    : null;

  return (
    <SidebarShell
      itemTypes={itemTypes}
      favoriteCollections={favoriteCollections}
      recentCollections={recentCollections}
      user={user}
    />
  );
}
