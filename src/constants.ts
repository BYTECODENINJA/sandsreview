export const ISSUE_TYPES = [
  { value: 'illegal_mining', label: 'Illegal Mining' },
  { value: 'environmental_damage', label: 'Environmental Damage' },
  { value: 'unsafe_operations', label: 'Unsafe Operations' },
  { value: 'other', label: 'Other' },
] as const;

export const SITE_STATUSES = [
  { value: 'ACTIVE', label: 'Active', color: 'bg-green-500' },
  { value: 'CLOSED', label: 'Closed', color: 'bg-red-500' },
  { value: 'REVIEW', label: 'Under Review', color: 'bg-yellow-500' },
] as const;

export const SITE_CONDITIONS = [
  { value: 'safe', label: 'Safe', color: 'bg-blue-500' },
  { value: 'risky', label: 'Risky', color: 'bg-orange-500' },
  { value: 'illegal', label: 'Illegal', color: 'bg-purple-500' },
] as const;

export const REPORT_STATUSES = [
  { value: 'OPEN', label: 'Pending', color: 'bg-gray-500' },
  { value: 'IN_PROGRESS', label: 'Investigating', color: 'bg-blue-500' },
  { value: 'RESOLVED', label: 'Resolved', color: 'bg-green-500' },
] as const;
