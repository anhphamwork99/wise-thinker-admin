import type { CSSProperties, ReactNode } from "react";

import { Card, Flex, Heading, Table, Text } from "@radix-ui/themes";

function joinClasses(...values: Array<string | false | null | undefined>) {
  return values.filter(Boolean).join(" ");
}

export function Panel({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
  size = "3",
}: {
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  size?: "1" | "2" | "3" | "4" | "5";
}) {
  return (
    <Card className={joinClasses("panel", className)} size={size}>
      {title || description || actions ? (
        <div className="panel-head">
          <div>
            {typeof title === "string" ? (
              <Heading className="panel-title" size="4">
                {title}
              </Heading>
            ) : (
              title
            )}
            {description ? (
              typeof description === "string" ? (
                <Text as="p" className="panel-copy" color="gray" size="2">
                  {description}
                </Text>
              ) : (
                description
              )
            ) : null}
          </div>
          {actions}
        </div>
      ) : null}
      <div className={joinClasses("panel-body", bodyClassName)}>{children}</div>
    </Card>
  );
}

export function MetricCard({
  label,
  value,
  meta,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  meta?: ReactNode;
  className?: string;
}) {
  return (
    <Card className={joinClasses("metric-card", className)} size="2" variant="surface">
      <Flex direction="column" gap="3">
        <Text as="p" className="metric-label" color="gray" size="2">
          {label}
        </Text>
        <div className="metric-value">{value}</div>
        {meta ? (
          <Text as="p" className="cell-supporting" color="gray" size="1">
            {meta}
          </Text>
        ) : null}
      </Flex>
    </Card>
  );
}

type DataTableRootProps = {
  children: ReactNode;
  className?: string;
  minWidth?: number | string;
  size?: "1" | "2" | "3";
  variant?: "ghost" | "surface";
  layout?: "auto" | "fixed";
};

function DataTableRoot({
  children,
  className,
  minWidth,
  size = "2",
  variant = "ghost",
  layout = "auto",
}: DataTableRootProps) {
  const style = minWidth
    ? ({
        ["--admin-table-min-width" as string]:
          typeof minWidth === "number" ? `${minWidth}px` : minWidth,
      } as CSSProperties)
    : undefined;

  return (
    <Table.Root
      className={joinClasses("admin-table", className)}
      layout={layout}
      size={size}
      style={style}
      variant={variant}
    >
      {children}
    </Table.Root>
  );
}

export const DataTable = Object.assign(DataTableRoot, {
  Header: Table.Header,
  Body: Table.Body,
  Row: Table.Row,
  Cell: Table.Cell,
  ColumnHeaderCell: Table.ColumnHeaderCell,
  RowHeaderCell: Table.RowHeaderCell,
});

export function CellStack({
  primary,
  secondary,
  supporting,
  primaryMono = false,
  secondaryMono = false,
  supportingMono = false,
  className,
}: {
  primary: ReactNode;
  secondary?: ReactNode;
  supporting?: ReactNode;
  primaryMono?: boolean;
  secondaryMono?: boolean;
  supportingMono?: boolean;
  className?: string;
}) {
  return (
    <Flex className={joinClasses("cell-stack", className)} direction="column" gap="1">
      <div className={joinClasses(primaryMono && "mono")}>{primary}</div>
      {secondary ? (
        <div className={joinClasses("cell-secondary", secondaryMono && "mono")}>{secondary}</div>
      ) : null}
      {supporting ? (
        <div className={joinClasses("cell-supporting", supportingMono && "mono")}>
          {supporting}
        </div>
      ) : null}
    </Flex>
  );
}
