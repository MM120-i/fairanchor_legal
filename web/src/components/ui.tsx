import { LocalizedLink as Link } from "@/components/language";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";

type ContainerProps = {
  children: ReactNode;
  className?: string;
};

export const Container = ({ children, className = "" }: ContainerProps) => {
  return <div className={`container ${className}`}>{children}</div>;
};

type Variant = "primary" | "secondary";

const buttonClasses = (variant: Variant, className: string) => {
  return `button button-${variant} ${className}`;
};

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: Variant;
};

export const ButtonLink = ({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonLinkProps) => {
  return (
    <Link
      prefetch={false}
      {...props}
      className={buttonClasses(variant, className)}
    >
      {children}
    </Link>
  );
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
};

export const Button = ({
  variant = "primary",
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) => {
  return (
    <button
      {...props}
      type={type}
      className={buttonClasses(variant, className)}
    >
      {children}
    </button>
  );
};
