export const ISSUE_TYPES = [
  { value: 'illegal_mining', label: 'Illegal Mining' },
  { value: 'environmental_damage', label: 'Environmental Damage' },
  { value: 'unsafe_operations', label: 'Unsafe Operations' },
  { value: 'other', label: 'Other' },
] as const;

export const SITE_STATUSES = [
  { value: 'active', label: 'Active', color: 'bg-green-500' },
  { value: 'closed', label: 'Closed', color: 'bg-red-500' },
  { value: 'review', label: 'Under Review', color: 'bg-yellow-500' },
] as const;

export const SITE_CONDITIONS = [
  { value: 'safe', label: 'Safe', color: 'bg-blue-500' },
  { value: 'risky', label: 'Risky', color: 'bg-orange-500' },
  { value: 'illegal', label: 'Illegal', color: 'bg-purple-500' },
] as const;

export const REPORT_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'bg-gray-500' },
  { value: 'investigating', label: 'Investigating', color: 'bg-blue-500' },
  { value: 'resolved', label: 'Resolved', color: 'bg-green-500' },
] as const;
