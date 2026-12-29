import { useRef } from 'react';
import { LuUpload } from 'react-icons/lu';
import Button from './Button.jsx';

// A normal button that opens the file picker.
const FileButton = ({ accept, onPick, label, inputLabel = label, ...props }) => {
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
      <Button icon={LuUpload} {...props} onClick={() => ref.current.click()}>{label}</Button>
    </>
  );
};

export default FileButton;
