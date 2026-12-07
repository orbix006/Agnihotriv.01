export type DbStatus = 'new' | 'in_progress' | 'closed';
export type UiStatus = 'New' | 'In Progress' | 'Closed';

export function mapUiToDbStatus(uiStatus: UiStatus): DbStatus {
  switch (uiStatus) {
    case 'New':
      return 'new';
    case 'In Progress':
      return 'in_progress';
    case 'Closed':
      return 'closed';
  }
}

export function mapDbToUiStatus(dbStatus: string | null | undefined): UiStatus {
  if (dbStatus === 'in_progress') return 'In Progress';
  if (dbStatus === 'closed') return 'Closed';
  return 'New';
}
