import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LuSearch } from 'react-icons/lu';
import { isLeaving } from '../../../utils/navigation.js';
import Button from '../../ui/Button.jsx';

const WAIT = 350;

// Puts text that is still waiting into the address, so it is there after going back. This
// changes nothing on the page, or the link being clicked could move away.
const keepInAddress = (text) => {
  const url = new URL(window.location.href);
  if (text) url.searchParams.set('keyword', text);
  else url.searchParams.delete('keyword');
  url.searchParams.delete('page');
  window.history.replaceState(window.history.state, '', url);
};

const LABEL = 'Role, skill, company or city';

// Searches while you type. Clearing the box clears the search.
const SearchBar = ({ value, onSearch }) => {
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
    const keep = ({ target }) => target.closest('a[href]') && !isLeaving(pathname) && keepInAddress(text.trim());
    document.addEventListener('click', keep, true);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('click', keep, true);
    };
  }, [text, value, onSearch, pathname]);

  return (
    <form role="search" onSubmit={(event) => event.preventDefault()} className="search">
      <LuSearch aria-hidden="true" />
      <input
        ref={input}
        type="text"
        enterKeyHint="search"
        autoComplete="off"
        maxLength={100}
        value={text}
        aria-label={LABEL}
        placeholder={LABEL}
        onChange={({ target }) => setText(target.value)}
      />
      {text && (
        <Button
          variant="plain"
          size="sm"
          aria-label={`Clear ${LABEL.toLowerCase()}`}
          onClick={() => {
            setText('');
            onSearch('');
            input.current.focus();
          }}
        >
          Clear
        </Button>
      )}
    </form>
  );
};

export default SearchBar;
