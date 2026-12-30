import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export interface ButtonProps {
  children: ReactNode;
  onClick?: () => void;
  primary?: boolean;
  small?: boolean;
  danger?: boolean;
  disabled?: boolean;
  extraClassName?: string;
  type?: "button" | "submit";
}

export function Button({
  children,
  onClick,
  primary,
  small,
  danger,
  disabled,
  extraClassName = "",
  type = "button",
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`btn${primary ? " primary" : ""}${small ? " sm" : ""}${danger ? " danger" : ""} ${extraClassName}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

export function Pill({
  children,
  kind = "",
}: {
  children: ReactNode;
  kind?: "open" | "done" | "";
}) {
  return (
    <span className={`pill ${kind}`}>
      <span className="dot" />
      {children}
    </span>
  );
}

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="field">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}

export function PageHeading({
  label,
  title,
  description,
  actions,
  badge,
}: {
  badge?: ReactNode;
  label: string;
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <>
      <div className="crumb">
        <a href="#projects">Workspace</a>
        <span> / </span>
        <span>{label}</span>
      </div>
      <div className="heading">
        <div>
          {badge ? (
            <div className="row wrap">
              <h1>{title}</h1>
              {badge}
            </div>
          ) : (
            <h1>{title}</h1>
          )}
          {description && <p>{description}</p>}
        </div>
        <div className="row wrap">{actions}</div>
      </div>
    </>
  );
}

export function Panel({
  icon: Icon,
  title,
  status,
  children,
  collapsible = false,
}: {
  icon: LucideIcon;
  title: ReactNode;
  status?: ReactNode;
  collapsible?: boolean;
  children: ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const id = useId();
  const heading = (
    <>
      <Icon size={19} />
      {title}
    </>
  );
  return (
    <section className="panel content-panel">
      <header className="panel-head">
        <h2 className="icon-heading">
          {collapsible ? (
            <button
              className="panel-toggle icon-heading"
              aria-expanded={expanded}
              aria-controls={id}
              onClick={() => setExpanded(!expanded)}
            >
              {heading}
              <ChevronDown size={16} />
            </button>
          ) : (
            heading
          )}
        </h2>
        {status}
      </header>
      <div
        id={id}
        className={
          collapsible && !expanded ? "panel-body collapsed-panel" : "panel-body"
        }
      >
        {children}
      </div>
    </section>
  );
}
