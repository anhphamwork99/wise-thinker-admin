import type { FormHTMLAttributes, ReactNode } from "react";

import Link from "next/link";
import { Card, Grid, Text } from "@radix-ui/themes";
import { MetricCard, Panel } from "@/components/admin/SurfacePrimitives";

interface DetailItem {
  label: string;
  value: ReactNode;
}

interface MetricStripItem {
  key: string;
  label: ReactNode;
  value: ReactNode;
  meta?: ReactNode;
  className?: string;
}

interface TimelineItem {
  key: string | number;
  badges?: ReactNode;
  title: ReactNode;
  meta?: ReactNode;
  body?: ReactNode;
}

type FormAction = string | ((formData: FormData) => void | Promise<void>);

export function DetailHeader({
  backHref,
  backLabel,
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  backHref: string;
  backLabel: string;
  eyebrow: string;
  title: ReactNode;
  subtitle: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <section className="page-head">
      <div>
        <Link className="back-link" href={backHref}>
          {backLabel}
        </Link>
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="page-title">{title}</h1>
        <p className="page-subtitle">{subtitle}</p>
      </div>
      {actions}
    </section>
  );
}

export function MetricStrip({ items }: { items: MetricStripItem[] }) {
  return (
    <section className="metric-grid">
      {items.map((item) => (
        <MetricCard
          className={item.className}
          key={item.key}
          label={item.label}
          meta={item.meta}
          value={item.value}
        />
      ))}
    </section>
  );
}

export function DefinitionList({ items }: { items: DetailItem[] }) {
  return (
    <Grid className="detail-grid" columns={{ initial: "1", sm: "2" }} gap="3">
      {items.map((item) => (
        <Card className="detail-card" key={item.label} size="2">
          <p className="detail-term">{item.label}</p>
          <div className="detail-value">{item.value}</div>
        </Card>
      ))}
    </Grid>
  );
}

export function TimelineList({
  items,
  emptyCopy,
}: {
  items: TimelineItem[];
  emptyCopy: string;
}) {
  if (items.length === 0) {
    return (
      <Text className="empty-note" color="gray" size="2">
        {emptyCopy}
      </Text>
    );
  }

  return (
    <div className="timeline">
      {items.map((item) => (
        <div className="timeline-row" key={item.key}>
          {item.badges ? <div className="timeline-meta">{item.badges}</div> : null}
          <div className="timeline-content">
            <p className="timeline-message">{item.title}</p>
            {item.meta}
            {item.body ? <div className="timeline-body">{item.body}</div> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function InfoCallout({ children }: { children: ReactNode }) {
  return <section className="info-callout">{children}</section>;
}

export function FormPanel({
  action,
  title,
  description,
  formProps,
  children,
}: {
  action: FormAction;
  title: ReactNode;
  description?: ReactNode;
  formProps?: Omit<FormHTMLAttributes<HTMLFormElement>, "action" | "children" | "className">;
  children: ReactNode;
}) {
  return (
    <Panel description={description} title={title}>
      <form action={action} className="control-stack" {...formProps}>
        {children}
      </form>
    </Panel>
  );
}

export function JsonBlock({
  title,
  value,
  emptyCopy,
}: {
  title: string;
  value: string | null;
  emptyCopy: string;
}) {
  return (
    <Panel title={title}>
      {value ? (
        <pre className="json-block">{value}</pre>
      ) : (
        <Text className="empty-note" color="gray" size="2">
          {emptyCopy}
        </Text>
      )}
    </Panel>
  );
}
