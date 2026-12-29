import { useSyncExternalStore } from 'react';
import { choosePalette, currentPalette, PALETTES, subscribe } from '../../utils/theme.js';
import Popover from '../ui/Popover.jsx';

const Colours = ({ list, as: Tag }) => list.map((colour) => <Tag key={colour} style={{ background: colour }} />);

export const PaletteList = () => {
  const current = useSyncExternalStore(subscribe, currentPalette);
  return (
    <div role="group" aria-label="Colours">
      {PALETTES.map(({ name, label, text, dots }) => (
        <button key={name} type="button" className="swatch" aria-pressed={name === current} onClick={() => choosePalette(name)}>
          <span className="colours" aria-hidden="true"><Colours list={dots} as="i" /></span>
          <span>
            <span className="block font-semibold">{label}</span>
            <span className="block text-small text-muted">{text}</span>
          </span>
        </button>
      ))}
    </div>
  );
};

const PalettePicker = () => {
  const current = useSyncExternalStore(subscribe, currentPalette);
  const { dots } = PALETTES.find(({ name }) => name === current);
  return (
    <Popover id="palettes" label="Choose colours" className="palette" buttonClass="dots" button={<Colours list={dots} as="span" />}>
      {() => <PaletteList />}
    </Popover>
  );
};

export default PalettePicker;
