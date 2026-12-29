import type { ColumnDef } from '@tanstack/react-table';

export interface Project {
  id: string;
  name: string;
  hours: number;
}

export const projectColumns: ColumnDef<Project>[] = [
  { accessorKey: 'name', header: 'Project' },
  { accessorKey: 'hours', header: 'Hours', meta: { filterVariant: 'number' } },
];

/** The projects of one person. */
export function projects(person: { id: string }): Project[] {
  const count = 1 + (Number(person.id.slice(1)) % 3);
  return ['Website', 'Mobile app', 'Training'].slice(0, count).map((name, i) => ({ id: `${person.id}-${i}`, name, hours: 12 + i * 9 }));
}

/** The same from a slow server. Replace it with your own request. */
export const loadProjects = (id: string): Promise<Project[]> => new Promise((resolve) => setTimeout(() => resolve(projects({ id })), 900));
