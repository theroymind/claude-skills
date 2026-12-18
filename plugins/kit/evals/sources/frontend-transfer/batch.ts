import type { useStation } from "./useStation";

export function boardOrders(stations: Record<string, ReturnType<typeof useStation>>) {
  const members = Object.values(stations);
  const metres = members.reduce((sum, station) => sum + station.metres, 0);
  const skeins = members.reduce((sum, station) => sum + station.skeins, 0);

  async function orderAll() {
    for (const station of members) await station.order();
  }

  return { metres, skeins, orderAll };
}
