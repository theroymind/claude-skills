import type { WorkspaceStatus } from '../../api';
import { Banner } from '../../ui/Banner';
import { IconButton } from '../../ui/IconButton';

type Props = { incident: NonNullable<WorkspaceStatus['incident']>; onDismiss: () => void };

export function IncidentBanner({ incident, onDismiss }: Props) {
  return (
    <Banner tone="warning">
      {incident.summary}
      <a href={incident.url}>Status page</a>
      <IconButton icon="close" aria-label="Dismiss" onClick={onDismiss} />
    </Banner>
  );
}
