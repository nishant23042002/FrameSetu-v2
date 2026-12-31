import { useId, useState } from "react";
import { placeName, placeKey } from "@framesetu/contracts/locations";
import { PinIcon } from "../header/icons";
import "./add-place.css";

export function AddPlace({ label, options, selected, onAdd }: {
  label: string;
  options: readonly string[];
  selected: readonly string[];
  onAdd: (place: string) => void;
}) {
  const id = useId();
  const [value, setValue] = useState("");
  const [message, setMessage] = useState("");
  function add() {
    const parsed = placeName.safeParse(value);
    if (!parsed.success) {
      setMessage("Enter a town, village or locality. Add the district after a comma if needed.");
      return;
    }
    const key = placeKey(parsed.data);
    const place = options.find(option => placeKey(option) === key) ?? parsed.data;
    if (selected.some(item => placeKey(item) === key)) {
      setMessage(place + " is already selected.");
      return;
    }
    if (selected.length >= 30) {
      setMessage("You can select up to 30 places. Remove one before adding another.");
      return;
    }
    onAdd(place);
    setValue("");
    setMessage(place + " selected.");
  }

  return (
    <details className="add-place">
      <summary><PinIcon />{label}</summary>
      <div>
        <input aria-label={label} type="text" maxLength={70} placeholder="Town or village"
          value={value} onChange={event => { setValue(event.target.value); setMessage(""); }}
          aria-describedby={id} onKeyDown={event => {
            if (event.key === "Enter" && !event.nativeEvent.isComposing) {
              event.preventDefault();
              add();
            }
          }} />
        <button type="button" onClick={add}>Add</button>
      </div>
      <p id={id} role="status">{message || "Add a district after a comma if needed. FrameSetu checks new places during review."}</p>
    </details>
  );
}
