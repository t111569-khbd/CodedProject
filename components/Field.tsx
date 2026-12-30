import type { ReactNode } from "react";

export function Field({ label, hint, problem, children, wide }: { label: string; hint?: string; problem?: string; children: ReactNode; wide?: boolean }) {
  return (
    <label className={`field${wide ? " field-wide" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
      {problem && <span className="field-hint field-problem">{problem}</span>}
      {hint && !problem && <span className="field-hint">{hint}</span>}
    </label>
  );
}

export type Option = { value: string; label: string };

export function SelectField({ name, label, value, options, onChange }: {
  name?: string; label: string; value: string; options: Option[]; onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <select name={name} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}
