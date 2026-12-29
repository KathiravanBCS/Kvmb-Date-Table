/** Sample data used by the guide. Copy it next to your component to run any example. */
export interface Person {
  id: string;
  name: string;
  role: string;
  department: string;
  city: string;
  salary: number;
  bonus: number;
  startDate: string;
  active: boolean;
  about: string;
}

const NAMES = ['Asha Raman', 'Ben Carter', 'Chloe Martin', 'Diego Santos', 'Elif Kaya', 'Farid Nouri', 'Grace Kim', 'Hugo Weber'];
const ROLES = ['Engineer', 'Designer', 'Manager', 'Analyst'];
const DEPARTMENTS = ['Product', 'Sales', 'Finance'];
const CITIES = ['Chennai', 'Berlin', 'Toronto', 'Tokyo', 'Lisbon'];
const ABOUT = [
  'Leads the onboarding project and mentors two new team members.',
  'Works on the design system.',
  'Looks after customer accounts in three regions and writes the monthly summary that goes to the whole company.',
];

/** Builds the same rows every time, so examples are predictable. */
export function makePeople(count: number): Person[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `p${i + 1}`,
    name: i < NAMES.length ? NAMES[i] : `${NAMES[i % NAMES.length]} ${Math.floor(i / NAMES.length) + 1}`,
    role: ROLES[(i * 3) % ROLES.length],
    department: DEPARTMENTS[i % DEPARTMENTS.length],
    city: CITIES[(i * 2) % CITIES.length],
    salary: 42000 + ((i * 7919) % 58) * 1000,
    bonus: ((i * 5) % 12) / 100,
    startDate: `20${16 + (i % 9)}-${String((i % 12) + 1).padStart(2, '0')}-${String(((i * 5) % 27) + 1).padStart(2, '0')}`,
    active: i % 4 !== 3,
    about: ABOUT[i % ABOUT.length],
  }));
}

export const people = makePeople(8);
export const manyPeople = makePeople(200);
