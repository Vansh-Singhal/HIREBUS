import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LuMapPin, LuSearch, LuX } from 'react-icons/lu';
import { isLeaving } from '../../../utils/navigation.js';

const WAIT = 350;

// Puts text that is still waiting into the address, so it is there after going back. This
// changes nothing on the page, or the link being clicked could move away.
const keepInAddress = (name, text) => {
  const url = new URL(window.location.href);
  if (text) url.searchParams.set(name, text);
  else url.searchParams.delete(name);
  url.searchParams.delete('page');
  window.history.replaceState(window.history.state, '', url);
};

const SearchInput = ({ name, label, icon: Icon, placeholder, value, onSearch, className }) => {
  const [text, setText] = useState(value);
  const [known, setKnown] = useState(value);
  const input = useRef(null);
  const { pathname } = useLocation();

  // The address changed some other way, such as the back button or "Clear".
  if (value !== known) {
    setKnown(value);
    if (value !== text.trim()) setText(value);
  }

  useEffect(() => {
    if (text.trim() === value) return undefined;
    let timer;
    const search = () => {
      // Searching now would call off the page that somebody chose.
      if (isLeaving(pathname)) timer = setTimeout(search, WAIT);
      else onSearch(text.trim());
    };
    timer = setTimeout(search, WAIT);
    const keep = ({ target }) => target.closest('a[href]') && !isLeaving(pathname) && keepInAddress(name, text.trim());
    document.addEventListener('click', keep, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', keep, true);
    };
  }, [name, text, value, onSearch, pathname]);

  return (
    <label className={`relative flex items-center ${className}`}>
      <span className="sr-only">{label}</span>
      <Icon aria-hidden="true" className="pointer-events-none absolute left-3.5 size-5 text-muted" />
      <input
        ref={input}
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={100}
        value={text}
        placeholder={placeholder}
        onChange={({ target }) => setText(target.value)}
        className="h-13 w-full rounded-control border-2 border-edge bg-surface pr-12 pl-11 placeholder:text-muted hover:border-ink"
      />
      {text && (
        <button
          type="button"
          aria-label={`Clear ${label.toLowerCase()}`}
          onClick={() => {
            setText('');
            onSearch('');
            input.current.focus();
          }}
          className="absolute right-1 grid size-11 place-items-center rounded-control text-muted hover:text-ink"
        >
          <LuX aria-hidden="true" className="size-5" />
        </button>
      )}
    </label>
  );
};

// Searches while you type. Clearing a box clears the search.
const SearchBar = ({ keyword, location, onKeyword, onLocation }) => (
  <form role="search" onSubmit={(event) => event.preventDefault()} className="grid gap-3 sm:grid-cols-[3fr_2fr]">
    <SearchInput name="keyword" label="Role, skill or company" placeholder="Role, skill or company" icon={LuSearch} value={keyword} onSearch={onKeyword} />
    <SearchInput name="location" label="Location" placeholder="City" icon={LuMapPin} value={location} onSearch={onLocation} />
  </form>
);

export default SearchBar;
