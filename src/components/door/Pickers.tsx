import type { Option } from '../../data/doorOptions';
import { DoorCorner } from './DoorStage';
import { WOOD_CHIPS, type DoorLook } from './draw';

const frame = (selected: boolean, invalid?: boolean) =>
  `border transition-colors ${selected ? 'border-royal-gold bg-royal-gold/10 text-white' : `${invalid ? 'border-red-400/60' : 'border-royal-border'} text-gray-200 hover:border-royal-gold/70`}`;

interface PickerProps { label: string; options: Option[]; value: string; onChange: (v: string) => void; invalid?: boolean }

// Door and panel styles, each drawn as a corner of the customer's own door.
export function ShapePicker({ label, options, value, onChange, invalid, lookFor }: PickerProps & { lookFor: (v: string) => DoorLook }) {
  return (
    <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label={label} aria-invalid={invalid || undefined}>
      {options.filter(o => o.value !== 'Other').map(o => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} aria-label={o.label} onClick={() => onChange(o.value)} className={`text-left ${frame(value === o.value, invalid)}`}>
          <DoorCorner look={lookFor(o.value)} />
          <span className="block px-3 pt-2.5 pb-3">
            <span className="block text-base font-semibold leading-tight">{o.label}</span>
            {o.hint && <span className="block text-sm text-royal-text-muted mt-1 leading-snug">{o.hint}</span>}
          </span>
        </button>
      ))}
      {options.some(o => o.value === 'Other') && (
        <button type="button" role="radio" aria-checked={value === 'Other'} aria-label="Something else" onClick={() => onChange('Other')}
          className={`px-3 py-3 min-h-12 text-left ${options.length % 2 ? 'col-span-2' : ''} ${frame(value === 'Other', invalid)}`}>
          <span className="block text-base font-semibold leading-tight">Something else</span>
          <span className="block text-sm text-royal-text-muted mt-1 leading-snug">Describe it in your own words</span>
        </button>
      )}
    </div>
  );
}

export function WoodPicker({ label, options, value, onChange, invalid }: PickerProps) {
  return (
    <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={label} aria-invalid={invalid || undefined}>
      {options.map(o => {
        const i = WOOD_CHIPS.indexOf(o.value);
        return (
          <button key={o.value} type="button" role="radio" aria-checked={value === o.value} aria-label={o.label} onClick={() => onChange(o.value)}
            className={`flex items-stretch min-h-14 text-left ${frame(value === o.value, invalid)}`}>
            {i >= 0 && <span aria-hidden className="w-14 shrink-0 bg-cover" style={{ backgroundImage: 'url(/door/chips.webp)', backgroundSize: '1000% auto', backgroundPosition: `${(i / 9) * 100}% 50%` }} />}
            <span className="px-3 py-2 self-center text-base leading-tight">{o.label.replace(' (for painted doors)', '')}</span>
          </button>
        );
      })}
    </div>
  );
}

// Each edge cut through, seen from the end of the door. Same shapes as EDGES in scripts/door/light.py.
const CUTS: Record<string, string> = {
  Square: 'V4.8 Q4 4 4.8 4',
  Eased: 'V9.2 A5.2 5.2 0 0 1 9.2 4',
  'Bevel / Chamfer': 'V14 L14.4 4',
  Ogee: 'V15.6 L5.2 14.8 A5 4.8 0 0 0 10.2 10 A5 4.8 0 0 1 15.2 5.2 H17.4 L17.6 4',
  Cove: 'V14.8 L6 14.6 A9.6 9.4 0 0 0 15.6 5.2 L16.2 4',
  Bead: 'V9.6 A5.2 5 0 0 1 14.4 9.6 L16 10 L17 4',
};

export function EdgePicker({ label, options, value, onChange, invalid }: PickerProps) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3 gap-2" role="radiogroup" aria-label={label} aria-invalid={invalid || undefined}>
      {options.map(o => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} aria-label={o.label} onClick={() => onChange(o.value)}
          className={`flex items-center gap-3 px-3 py-2 min-h-14 text-left ${o.value === 'Other' ? 'col-span-full' : ''} ${frame(value === o.value, invalid)}`}>
          {CUTS[o.value] && (
            <svg viewBox="0 0 34 26" className="w-10 shrink-0" aria-hidden>
              <path d={`M4 26 ${CUTS[o.value]} H34 V26 Z`} fill="#c9a47a" fillOpacity={value === o.value ? 1 : 0.55} />
            </svg>
          )}
          <span className="text-base leading-tight">{o.label.replace(' (light round-over)', '').replace('Bevel / Chamfer', 'Bevel')}</span>
        </button>
      ))}
    </div>
  );
}
