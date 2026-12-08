import { useId } from 'react';

type Props = { label: string; isChecked: boolean; onChange: (isChecked: boolean) => void };

export function Checkbox({ label, isChecked, onChange }: Props) {
  const id = useId();
  return (
    <span className="checkbox">
      <input id={id} type="checkbox" checked={isChecked} onChange={(event) => onChange(event.target.checked)} />
      <label htmlFor={id}>{label}</label>
    </span>
  );
}
