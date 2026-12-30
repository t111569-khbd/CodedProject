/** Several choices from a list. */
export function CheckList({ name, label, options, chosen }: { name: string; label: string; options: { id: string; label: string }[]; chosen: string[] }) {
  return (
    <fieldset className="field field-wide">
      <legend className="field-label">{label}</legend>
      <div className="chips">
        {options.map((x) => (
          <label key={x.id} className="chip chip-check">
            <input type="checkbox" name={name} value={x.id} defaultChecked={chosen.includes(x.id)} />
            {x.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
