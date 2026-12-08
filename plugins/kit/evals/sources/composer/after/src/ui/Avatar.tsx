import type { ReactNode } from 'react';

type Props = { src: string; children?: ReactNode };

/** A decorative picture; the name beside it is its label. Children overlay it, such as a `PresenceDot`. */
export function Avatar({ src, children }: Props) {
  return (
    <span className="avatar">
      <img src={src} alt="" />
      {children}
    </span>
  );
}
