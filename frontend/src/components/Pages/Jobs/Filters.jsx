import { useState } from 'react';
import { LuSlidersHorizontal } from 'react-icons/lu';
import { JOB_TYPES, lineFor, OTHER_TYPE } from '../../../utils/constants.js';
import Button from '../../ui/Button.jsx';
import { SelectField } from '../../ui/Field.jsx';

const Filters = ({ filters, typeCounts, activeCount, onChange, onClear }) => {
  const [open, setOpen] = useState(false);
  const counts = new Map((typeCounts ?? []).map(({ type, count }) => [type, count]));

  const hasOther = counts.has(OTHER_TYPE) || filters.jobType.includes(OTHER_TYPE);
  const types = [...Object.keys(JOB_TYPES), ...(hasOther ? [OTHER_TYPE] : [])];

  const toggleType = (type) => onChange({
    jobType: filters.jobType.includes(type) ? filters.jobType.filter((name) => name !== type) : [...filters.jobType, type],
  });

  return (
    <aside aria-label="Filters" className="lg:sticky lg:top-24 lg:self-start">
      <Button
        icon={LuSlidersHorizontal}
        aria-expanded={open}
        aria-controls="filters"
        onClick={() => setOpen(!open)}
        className="w-full lg:hidden"
      >
        Filters{activeCount > 0 && ` (${activeCount})`}
      </Button>
      <div id="filters" className={`${open ? '' : 'max-lg:hidden'} grid gap-6 max-lg:mt-4 max-lg:rounded-panel max-lg:border-2 max-lg:border-hairline max-lg:bg-surface max-lg:p-5`}>
        <fieldset>
          <legend className="mb-2 font-bold">Job type</legend>
          {types.map((type) => (
            <label key={type} className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                name="jobType"
                checked={filters.jobType.includes(type)}
                onChange={() => toggleType(type)}
                className="size-5 accent-ink"
              />
              <span aria-hidden="true" className={`${lineFor(type).bg} h-2 w-6 rounded-full`} />
              <span className="grow">{type}</span>
              <span className="text-small text-muted tabular-nums">
                <span className="sr-only">, jobs: </span>{counts.get(type) ?? 0}
              </span>
            </label>
          ))}
        </fieldset>
        <SelectField
          label="Posted"
          name="postedWithin"
          value={filters.postedWithin}
          onChange={({ target }) => onChange({ postedWithin: target.value })}
        >
          <option value="">Any time</option>
          <option value="1">Last 24 hours</option>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
        </SelectField>
        {activeCount > 0 && <Button variant="quiet" className="justify-self-start underline" onClick={onClear}>Clear filters</Button>}
      </div>
    </aside>
  );
};

export default Filters;
