"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Badge, Card, Flex, Heading, Text } from "@radix-ui/themes";
import {
  Activity,
  Blocks,
  Database,
  FolderKanban,
  Gauge,
  RadioTower,
  Server,
  ShieldCheck,
  TriangleAlert,
  Users,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/overview", label: "Overview", icon: Gauge },
  { href: "/users", label: "Users", icon: Users },
  { href: "/workspaces", label: "Workspaces", icon: FolderKanban },
  { href: "/assets", label: "Assets", icon: Database },
  { href: "/requests", label: "Requests", icon: RadioTower },
  { href: "/runs", label: "Runs", icon: Activity },
  { href: "/errors", label: "Errors", icon: TriangleAlert },
  { href: "/audit", label: "Audit", icon: ShieldCheck },
  { href: "/system", label: "System", icon: Server },
  { href: "/catalog/models", label: "Catalog", icon: Blocks, matchPrefix: "/catalog" },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="admin-shell">
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <aside className="sidebar">
        <Card className="brand-block" size="4">
          <Flex direction="column" gap="3">
            <Badge color="indigo" radius="full" variant="surface">
              Wise Thinker
            </Badge>
            <Heading className="brand-title" size="7">
              Control Plane
            </Heading>
            <Text className="brand-copy" color="gray" size="2">
              Internal operations surface for support, tracing, and runtime governance.
            </Text>
          </Flex>
        </Card>

        <div className="sidebar-scroll">
          <nav className="nav-stack" aria-label="Admin navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                ((item.matchPrefix ?? item.href) !== "/overview" &&
                  pathname.startsWith(item.matchPrefix ?? item.href));

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="nav-link"
                  data-active={active ? "true" : "false"}
                >
                  <Icon size={16} />
                  <Flex direction="column" gap="1">
                    <Text size="2" weight="medium">
                      {item.label}
                    </Text>
                  </Flex>
                </Link>
              );
            })}
          </nav>
        </div>
      </aside>

      <main className="main-pane" id="main-content" tabIndex={-1}>
        {children}
      </main>
    </div>
  );
}
