import type { ReactNode } from 'react';

type Props = { size?: 'sm' | 'md' | 'lg'; children: ReactNode };

/** A row of media, text and actions. Compose it with `Avatar`, `CardBody` and `CardActions`. */
export function Card({ size = 'md', children }: Props) {
  return <div className={`card card-${size}`}>{children}</div>;
}
