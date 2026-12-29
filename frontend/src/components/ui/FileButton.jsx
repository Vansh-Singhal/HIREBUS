import { useRef } from 'react';
import Button from './Button.jsx';

// A normal button that opens the file picker. `as` can be another component than Button.
const FileButton = ({ accept, onPick, label, inputLabel = label, as: Component = Button, children = label, ...props }) => {
  const ref = useRef(null);
  return (
    <>
      <input
        ref={ref}
        type="file"
        accept={accept}
        aria-label={inputLabel}
        tabIndex={-1}
        className="sr-only"
        onChange={({ target }) => {
          const [file] = target.files;
          // So that choosing the same file again still counts as a change.
          target.value = '';
          if (file) onPick(file);
        }}
      />
      <Component variant="soft" {...props} onClick={() => ref.current.click()}>{children}</Component>
    </>
  );
};

export default FileButton;
