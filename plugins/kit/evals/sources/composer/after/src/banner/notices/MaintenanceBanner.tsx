import { Banner } from '../../ui/Banner';

type Props = { at: Date };

export function MaintenanceBanner({ at }: Props) {
  return <Banner tone="info">Scheduled maintenance at {at.toLocaleTimeString()}.</Banner>;
}
