"use client";

import Link from "next/link";
import { PanelLeft, Star } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useSidebar } from "@/components/dashboard/sidebar-provider";
import { UserMenu } from "@/components/dashboard/user-menu";
import { getTypeIcon, itemTypeSlug } from "@/lib/icon-map";
import type { CollectionCardData } from "@/lib/db/collections";
import type { ItemTypeWithCount } from "@/lib/db/items";
import type { SessionUser } from "@/types/user";

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const PRO_TYPE_NAMES = new Set(["file", "image"]);

function isProType(name: string) {
  return PRO_TYPE_NAMES.has(name.toLowerCase());
}

export function SidebarContent({
  collapsed,
  onNavigate,
  itemTypes,
  favoriteCollections,
  recentCollections,
  user,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
  itemTypes: ItemTypeWithCount[];
  favoriteCollections: CollectionCardData[];
  recentCollections: CollectionCardData[];
  user: SessionUser | null;
}) {
  const { toggleSidebar } = useSidebar();

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex items-center border-b border-border p-3",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        {!collapsed && (
          <span className="text-sm font-medium">Navigation</span>
        )}
        <Button
          variant="ghost"
          size="icon"
          aria-label="Toggle sidebar"
          onClick={toggleSidebar}
        >
          <PanelLeft className="size-4" />
        </Button>
      </div>
      <nav className="flex-1 overflow-y-auto p-3">
        <div>
          {!collapsed && (
            <h3 className="px-2 text-xs font-medium text-muted-foreground">
              Types
            </h3>
          )}
          <ul className="mt-1 space-y-0.5">
            {itemTypes.map((type) => {
              const Icon = getTypeIcon(type.icon);
              return (
                <li key={type.id}>
                  <Link
                    href={`/items/${itemTypeSlug(type.name)}`}
                    onClick={onNavigate}
                    title={collapsed ? capitalize(type.name) : undefined}
                    className={cn(
                      "flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground",
                      collapsed && "justify-center"
                    )}
                  >
                    <Icon
                      className="size-4 shrink-0"
                      style={{ color: type.color }}
                    />
                    {!collapsed && (
                      <>
                        <span className="flex-1 truncate">
                          {capitalize(type.name)}s
                        </span>
                        {isProType(type.name) && (
                          <Badge
                            variant="outline"
                            className="h-4 px-1 text-[0.6rem] font-medium tracking-wide text-amber-500"
                          >
                            PRO
                          </Badge>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {type.count}
                        </span>
                      </>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>

        {!collapsed && (
          <div className="mt-6">
            <h3 className="px-2 text-xs font-medium text-muted-foreground">
              Collections
            </h3>

            {favoriteCollections.length > 0 && (
              <div className="mt-1">
                <p className="px-2 py-1 text-[0.65rem] font-medium tracking-wide text-muted-foreground/70">
                  FAVORITES
                </p>
                <ul className="space-y-0.5">
                  {favoriteCollections.map((collection) => (
                    <li key={collection.id}>
                      <Link
                        href={`/collections/${collection.id}`}
                        onClick={onNavigate}
                        className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
                      >
                        <span className="flex-1 truncate">{collection.name}</span>
                        <Star className="size-3.5 shrink-0 fill-yellow-400 text-yellow-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {recentCollections.length > 0 && (
              <div className="mt-3">
                <p className="px-2 py-1 text-[0.65rem] font-medium tracking-wide text-muted-foreground/70">
                  RECENT
                </p>
                <ul className="space-y-0.5">
                  {recentCollections.map((collection) => (
                    <li key={collection.id}>
                      <Link
                        href={`/collections/${collection.id}`}
                        onClick={onNavigate}
                        className="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-sm hover:bg-accent hover:text-accent-foreground"
                      >
                        <span className="flex-1 truncate">{collection.name}</span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-2.5 shrink-0 rounded-full",
                            !collection.dominantColor && "bg-muted-foreground/40"
                          )}
                          style={
                            collection.dominantColor
                              ? { backgroundColor: collection.dominantColor }
                              : undefined
                          }
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <Link
              href="/collections"
              onClick={onNavigate}
              className="mt-3 block rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            >
              View all collections
            </Link>
          </div>
        )}
      </nav>

      {user && (
        <div className="border-t border-border p-1.5">
          <UserMenu user={user} collapsed={collapsed} onNavigate={onNavigate} />
        </div>
      )}
    </div>
  );
}
