"use client";
import type { AccountField, FormState } from "@/lib/account";
import { t } from "@/lib/dictionary";
import type { Entry } from "@/lib/library";
import type { Lang } from "@/lib/types";
import { Field } from "./Field";

type Props = { lang: Lang; state: FormState };

function readProblem({ lang, state }: Props, field: AccountField) {
  const problem = state.fields?.[field];
  return { text: problem && t(lang).fieldProblems[problem], input: { name: field, required: true, "aria-invalid": !!problem } };
}

export function EmailField(props: Props) {
  const { text, input } = readProblem(props, "email");
  return (
    <Field label={t(props.lang).email} problem={text}>
      <input {...input} type="email" dir="ltr" autoComplete="email" maxLength={254} />
    </Field>
  );
}

export function PasswordField({ isNew, ...props }: Props & { isNew?: boolean }) {
  const d = t(props.lang);
  const { text, input } = readProblem(props, "password");
  return (
    <Field label={d.password} hint={isNew ? d.passwordHint : undefined} problem={text}>
      <input {...input} type="password" dir="ltr" autoComplete={isNew ? "new-password" : "current-password"} />
    </Field>
  );
}

export function NameField({ value, ...props }: Props & { value?: string }) {
  const { text, input } = readProblem(props, "name");
  return (
    <Field label={t(props.lang).fullName} problem={text}>
      <input {...input} dir="auto" autoComplete="name" maxLength={100} defaultValue={value} />
    </Field>
  );
}

export function DepartmentField({ value = "", departments, ...props }: Props & { value?: string; departments: Entry[] }) {
  const d = t(props.lang);
  const { text, input } = readProblem(props, "department");
  return (
    <Field label={d.department} problem={text}>
      <select {...input} defaultValue={value}>
        <option value="" disabled>{d.chooseDepartment}</option>
        {departments.map((x) => <option key={x.id} value={x.id}>{x[props.lang]}</option>)}
      </select>
    </Field>
  );
}

export function PhoneField({ value, ...props }: Props & { value?: string }) {
  const d = t(props.lang);
  const { text, input } = readProblem(props, "phone");
  return (
    <Field label={d.phone} hint={d.phoneHint} problem={text}>
      <input {...input} type="tel" dir="ltr" autoComplete="tel-national" maxLength={20} defaultValue={value} />
    </Field>
  );
}
