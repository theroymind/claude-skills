import { Button } from "./Button";
import type { useBirchStation } from "./useBirchStation";

type Props = { station: ReturnType<typeof useBirchStation>; label: string };

export function BirchCalibration({ station, label }: Props) {
  return (
    <div>
      <span>Birch calibration · {station.calibrated ? "Ready" : "Required"}</span>
      <Button label={label} aria-pressed={station.calibrated} onClick={station.toggleCalibration} />
    </div>
  );
}
