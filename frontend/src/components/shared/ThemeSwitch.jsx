import { useState } from 'react';
import { LuMonitor, LuMoon, LuSun } from 'react-icons/lu';
import { savedTheme, saveTheme } from '../../utils/theme.js';

const OPTIONS = [
  { theme: 'light', label: 'Light', icon: LuSun },
  { theme: 'system', label: 'Same as device', icon: LuMonitor },
  { theme: 'dark', label: 'Dark', icon: LuMoon },
];

const ThemeSwitch = () => {
  const [current, setCurrent] = useState(savedTheme);

  const choose = (theme) => {
    saveTheme(theme);
    setCurrent(theme);
  };

  return (
    <div role="group" aria-label="Theme" className="flex rounded-full border-2 border-panel-line p-0.5">
      {OPTIONS.map(({ theme, label, icon: Icon }) => (
        <button
          key={theme}
          type="button"
          aria-pressed={current === theme}
          aria-label={label}
          title={label}
          onClick={() => choose(theme)}
          className="grid size-8 place-items-center rounded-full text-panel-muted transition-colors hover:text-panel-ink aria-pressed:bg-panel-line aria-pressed:text-panel-ink"
        >
          <Icon aria-hidden="true" className="size-4" />
        </button>
      ))}
    </div>
  );
};

export default ThemeSwitch;
