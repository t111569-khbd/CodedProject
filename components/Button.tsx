import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps } from "react";

type Look = "solid" | "line" | "quiet" | "danger";

export function Button({ look = "solid", className = "", ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { look?: Look }) {
  return <button type="button" className={`btn btn-${look} ${className}`} {...rest} />;
}

export function ButtonLink({ look = "solid", className = "", ...rest }: ComponentProps<typeof Link> & { look?: Look }) {
  return <Link className={`btn btn-${look} ${className}`} {...rest} />;
}
