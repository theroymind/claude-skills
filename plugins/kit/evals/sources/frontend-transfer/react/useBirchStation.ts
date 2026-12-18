import { useState } from "react";
import { useStation } from "./useStation";

export function useBirchStation() {
  const station = useStation("Birch", "wool");
  const [calibrated, setCalibrated] = useState(false);

  function toggleCalibration() {
    setCalibrated(current => !current);
  }

  async function order() {
    if (calibrated) await station.order();
  }

  return { ...station, calibrated, toggleCalibration, order };
}
