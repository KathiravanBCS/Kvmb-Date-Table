import { useEffect, useState } from 'react';
import { DataGrid, type GridDensity } from '@kvmb/react-data-grid';
import type { Person } from '../../guide/data';
import { loadProjects, projectColumns, type Project } from '../../guide/projects';

/** Inner table that loads its rows when it is opened. Keep in step with `projectsPanelCode`. */
export function ProjectsPanel({ person, density }: { person: Person; density: GridDensity }) {
  const [rows, setRows] = useState<Project[] | null>(null);
  useEffect(() => {
    let current = true;
    void loadProjects(person.id).then((result) => current && setRows(result));
    return () => {
      current = false;
    };
  }, [person.id]);
  return (
    <div style={{ padding: 12 }}>
      <DataGrid
        data={rows ?? []}
        loading={!rows}
        skeletonRows={2}
        columns={projectColumns}
        density={density}
        enableToolbar={false}
        aria-label={`Projects of ${person.name}`}
      />
    </div>
  );
}

export const projectsPanelCode = (density: string) => `function ProjectsPanel({ person }: { person: Person }) {
  const [rows, setRows] = useState<Project[] | null>(null);

  useEffect(() => {
    let current = true;
    loadProjects(person.id).then((result) => current && setRows(result));
    return () => {
      current = false; // the panel was closed before the answer arrived
    };
  }, [person.id]);

  return (
    <DataGrid
      data={rows ?? []}
      loading={!rows}
      skeletonRows={2}
      columns={projectColumns}
      density="${density}"
      enableToolbar={false}
      aria-label={\`Projects of \${person.name}\`}
    />
  );
}`;
