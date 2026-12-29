import { useState } from 'react';
import { LuX } from 'react-icons/lu';
import useDraft from '../../../hooks/useDraft.js';
import useUser from '../../../hooks/useUser.js';
import { useUpdateProfileMutation } from '../../../redux/userApi.js';
import { IconButton } from '../../ui/Button.jsx';
import { TextField } from '../../ui/Field.jsx';

// The server has the same limits.
const MOST = 30;
const LONGEST = 40;

// Each skill is saved as soon as it is added or removed.
const SkillsEditor = () => {
  const { user } = useUser();
  const [update] = useUpdateProfileMutation();
  const [draft, change] = useDraft((list) => update({ skills: list }).unwrap(), user.profile.skills);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const skills = draft ?? user.profile.skills;

  const add = (event) => {
    event.preventDefault();
    const next = [...skills];
    for (const skill of text.split(',').map((part) => part.trim()).filter(Boolean)) {
      if (skill.length > LONGEST) {
        setError(`Keep each skill under ${LONGEST} characters.`);
        return;
      }
      if (!next.some((known) => known.toLowerCase() === skill.toLowerCase())) next.push(skill);
    }
    if (next.length > MOST) {
      setError(`You can list up to ${MOST} skills. Remove one to add another.`);
      return;
    }
    setText('');
    setError('');
    if (next.length > skills.length) change(next);
  };

  return (
    <div>
      {skills.length > 0 && (
        <ul className="skill-chips mb-4" aria-label="Your skills">
          {skills.map((skill) => (
            <li key={skill} className="rise">
              <span className="min-w-0">{skill}</span>
              <IconButton label={`Remove ${skill}`} icon={LuX} onClick={() => change(skills.filter((other) => other !== skill))} />
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={add} noValidate>
        <TextField
          label="Add a skill"
          name="skill"
          autoComplete="off"
          enterKeyHint="done"
          maxLength={400}
          value={text}
          onChange={({ target }) => {
            setText(target.value);
            setError('');
          }}
          error={error}
          hint={`Press Enter after each one, or separate them with commas. Up to ${MOST}.`}
          inside={<button type="submit" className="inside">Add</button>}
        />
      </form>
    </div>
  );
};

export default SkillsEditor;
