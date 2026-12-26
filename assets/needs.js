// The starting list of equipment. Once an admin saves the list on the dashboard, that one is used instead.
import { db } from './sro.js';
const start = {
  Filming: ['Camera', 'Lenses', 'Tripod', 'Phone gimbal', 'Memory cards', 'Spare batteries'],
  Lighting: ['Softbox or LED panel lights', 'Light stands', 'Backdrop'],
  Sound: ['Wireless microphones', 'Audio recorder or mixer', 'Headphones'],
  Phone: ['A good phone for our social media'],
  Editing: ['Laptop or desktop', 'External hard drives', 'Editing software'],
  'Going live': ['Capture card', 'Internet router and data'],
  Power: ['Power bank or inverter', 'Extension boxes'],
  'Outreach and camps': ['Projector and screen', 'Speakers']
};
export const loadNeeds = async () => {
  const d = await db.get('site', 'needs').catch(() => null);
  try { if (d) return JSON.parse(d.list); } catch {}
  return Object.entries(start).map(([title, items]) => ({ title, items: items.map(name => ({ name, got: false })) }));
};
