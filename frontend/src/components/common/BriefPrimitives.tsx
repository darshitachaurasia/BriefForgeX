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
}: {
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
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="row wrap">{actions}</div>
      </div>
    </>
  );
}
