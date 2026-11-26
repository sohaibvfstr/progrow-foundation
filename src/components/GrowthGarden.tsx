import { useId, useReducer, useState, type CSSProperties, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, RotateCcw } from 'lucide-react';
import '../garden-controls.css';

type CauseId = 'learn' | 'earn' | 'thrive' | 'uplift';
type Plant = { id: number; x: number; height: number; cause: CauseId; lean: number };
const causes: { id: CauseId; name: string; description: string; color: string; petals: number; radiusX: number; radiusY: number; offset: number }[] = [
  { id: 'learn', name: 'Learn', description: 'Education and skills', color: '#d4df8d', petals: 9, radiusX: 9, radiusY: 24, offset: 23 },
  { id: 'earn', name: 'Earn', description: 'Livelihoods and women’s enterprise', color: '#ef610e', petals: 6, radiusX: 16, radiusY: 25, offset: 21 },
  { id: 'thrive', name: 'Thrive', description: 'Health and well-being', color: '#87cbd0', petals: 8, radiusX: 12, radiusY: 19, offset: 22 },
  { id: 'uplift', name: 'Uplift', description: 'Communities and defence families', color: '#f5adbb', petals: 5, radiusX: 20, radiusY: 20, offset: 21 },
];
const initialPlants: Plant[] = [
  { id: 0, x: 88, height: 155, cause: 'learn', lean: -12 },
  { id: 1, x: 170, height: 258, cause: 'earn', lean: 10 },
  { id: 2, x: 275, height: 193, cause: 'uplift', lean: -12 },
  { id: 3, x: 385, height: 285, cause: 'thrive', lean: -10 },
  { id: 4, x: 480, height: 180, cause: 'earn', lean: 12 },
];
const maximumPlants = 22;
type GardenState = { plants: Plant[]; message: string };
type GardenAction = { type: 'plant'; cause: CauseId; x?: number } | { type: 'reset' };
function gardenReducer(state: GardenState, action: GardenAction): GardenState {
  if (action.type === 'reset') return { plants: initialPlants, message: 'Your illustration is reset. Ready for a fresh start.' };
  if (state.plants.length >= maximumPlants) return { ...state, message: 'Your garden is full. Reset it to plant again.' };
  const id = state.plants.length;
  const nextPlant: Plant = {
    id, cause: action.cause, x: action.x ?? 65 + ((id * 137.5) % 470),
    height: 100 + ((id * 61) % 195), lean: (id % 2 ? -1 : 1) * 14,
  };
  const count = id - initialPlants.length + 1;
  const name = causes.find(cause => cause.id === action.cause)!.name;
  return {
    plants: [...state.plants, nextPlant],
    message: id + 1 === maximumPlants
      ? `${name} flower planted. Your garden is full — reset to grow again.`
      : `${name} flower planted. ${count} new ${count === 1 ? 'flower' : 'flowers'} in your illustration.`,
  };
}
function FlowerHead({ causeId }: { causeId: CauseId }) {
  const cause = causes.find(item => item.id === causeId)!;
  return <>
    {Array.from({ length: cause.petals }, (_, i) => <ellipse key={i} cx="0" cy={-cause.offset} rx={cause.radiusX} ry={cause.radiusY} transform={`rotate(${i * 360 / cause.petals})`} fill={cause.color} />)}
    <circle r="13" fill="#103e49" /><circle r="6" fill="#f5e2b5" />
  </>;
}

export function GrowthGarden() {
  const [selectedCause, setSelectedCause] = useState<CauseId>('learn');
  const [{ plants, message }, dispatch] = useReducer(gardenReducer, { plants: initialPlants, message: 'Your own little illustration. Choose a seed to grow.' });
  const componentId = useId();
  const descriptionId = `${componentId}-description`;
  const patternId = `${componentId}-dots`;
  const selected = causes.find(cause => cause.id === selectedCause)!;
  const isFull = plants.length >= maximumPlants;
  const addPlant = (x?: number) => dispatch({ type: 'plant', cause: selectedCause, x });
  const plantAtPointer = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.detail === 0) { addPlant(); return; }
    const rect = event.currentTarget.getBoundingClientRect();
    addPlant(Math.max(55, Math.min(545, (event.clientX - rect.left) / rect.width * 600)));
  };

  return <div className="growth-garden cause-garden reveal">
    <div className="garden-top">
      <span><span className="garden-status" /> THE POSSIBILITY GARDEN</span>
      <button type="button" onClick={() => dispatch({ type: 'reset' })} aria-label="Reset the possibility garden" title="Start fresh"><RotateCcw size={17} aria-hidden="true" /></button>
    </div>
    <fieldset className="garden-seeds">
      <legend className="sr-only">Choose a cause for your next flower</legend>
      {causes.map(cause => <button key={cause.id} type="button" className="garden-seed" aria-pressed={selectedCause === cause.id} aria-label={`${cause.name}: ${cause.description}`} onClick={() => setSelectedCause(cause.id)} style={{ '--seed-color': cause.color } as CSSProperties}>
        <svg viewBox="-50 -50 100 100" aria-hidden="true"><FlowerHead causeId={cause.id} /></svg>
        <span>{cause.name}</span>
      </button>)}
    </fieldset>
    <button type="button" className="garden-canvas" onClick={plantAtPointer} disabled={isFull} aria-label={`Plant a flower for ${selected.name}. Click, tap, or press Enter.`} aria-describedby={descriptionId}>
      <svg viewBox="0 0 600 400" aria-hidden="true">
        <defs><pattern id={patternId} width="25" height="25" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#ffffff" opacity=".09" /></pattern></defs>
        <rect width="600" height="400" fill={`url(#${patternId})`} />
        <circle cx="510" cy="72" r="32" fill="none" stroke="#a5b6a4" strokeWidth="1" opacity=".45" />
        <circle cx="510" cy="72" r="22" fill="#d4df8d" opacity=".85" />
        <path d="M0 375Q180 365 300 376T600 375" fill="none" stroke="#a5b6a4" strokeWidth="1" />
        {plants.map(plant => <g key={plant.id} transform={`translate(${plant.x} 374)`}>
          <g className="garden-plant" style={{ '--sway-delay': `${-plant.id * 0.7}s`, '--plant-lean': `${plant.lean / 4}deg` } as CSSProperties}>
            <path d={`M0 0 Q${plant.lean * 2} ${-plant.height / 2} ${plant.lean} ${-plant.height}`} fill="none" stroke="#a6b999" strokeWidth="2.5" />
            <path d={`M${plant.lean / 2} ${-plant.height * .34}q-48-5-43-45q43 2 43 45`} fill="#809a76" />
            <path d={`M${plant.lean / 2} ${-plant.height * .58}q40-1 39-36q-36-1-39 36`} fill="#a5b78d" />
            <g transform={`translate(${plant.lean} ${-plant.height})`}><g className="garden-bloom"><FlowerHead causeId={plant.cause} /></g></g>
          </g>
        </g>)}
        <path d="M34 82h14m-7-7v14M316 45h10m-5-5v10M557 216h14m-7-7v14" stroke="#f5e2b5" strokeWidth="1.5" opacity=".6" />
      </svg>
    </button>
    <div className="garden-bottom">
      <div className="garden-cause-actions">
        <button type="button" className="garden-add" onClick={() => addPlant()} disabled={isFull}>Plant a seed <Plus size={16} aria-hidden="true" /></button>
        <Link className="garden-cause-link" to={`/focus-areas#${selected.id}`}>Explore {selected.name.toLowerCase()} <ArrowUpRight size={15} aria-hidden="true" /></Link>
      </div>
      <p id={descriptionId} role="status" aria-live="polite" aria-atomic="true">{message}</p>
    </div>
  </div>;
}
