import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"button">, "children"> & { label: string };

export function Button({ label, type = "button", ...props }: Props) {
  return <button type={type} {...props}>{label}</button>;
}
