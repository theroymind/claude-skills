import { reactive, ref, toRefs } from "vue";
import { useStation } from "./useStation";

export function useBirchStation() {
  const station = useStation("Birch", "wool");
  const calibrated = ref(false);

  function toggleCalibration() {
    calibrated.value = !calibrated.value;
  }

  async function order() {
    if (calibrated.value) await station.order();
  }

  return reactive({ ...toRefs(station), calibrated, toggleCalibration, order });
}
