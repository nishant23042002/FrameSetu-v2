/** Choices shown as pills with a tick: any number of them, or one at a time when `single` names a radio group. */
export function Chips<T extends string>({ options, selected, onToggle, single, first, label }: {
  options: readonly T[];
  selected: readonly string[];
  onToggle: (option: T, on: boolean) => void;
  single?: string;
  /** Given to the first box, so the bar at the bottom can take someone there. */
  first?: string;
  /** What to show for an option that is stored as an id. */
  label?: (option: T) => string;
}) {
  return (
    <div className="apply-chips">
      {options.map((option, index) => (
        <label key={option}>
          <input id={index ? undefined : first} type={single ? "radio" : "checkbox"} name={single}
            checked={selected.includes(option)} onChange={event => onToggle(option, event.target.checked)} />
          <i aria-hidden="true" />
          {label ? label(option) : option}
        </label>
      ))}
    </div>
  );
}
