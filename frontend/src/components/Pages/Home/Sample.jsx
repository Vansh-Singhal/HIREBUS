import { useEffect, useRef, useState } from 'react';
import { LuCheck, LuX } from 'react-icons/lu';
import labSlots from '../../../assets/work/lab-slots.webp';
import messMenu from '../../../assets/work/mess-menu.webp';
import monsoon from '../../../assets/work/monsoon.webp';
import shopSales from '../../../assets/work/shop-sales.webp';
import sketches from '../../../assets/work/sketches.webp';
import { animate, isStill } from '../../../utils/motion.js';
import Button from '../../ui/Button.jsx';

// Made-up people who show what a profile and a review look like.
const PEOPLE = [
  { name: 'Asha Verma', bio: 'Final-year computer science student. I build small things people in my hostel actually use.', skills: ['React', 'JavaScript', 'CSS', 'Node.js'], work: messMenu },
  { name: 'Jonas Weber', bio: 'Product design student. I prototype quickly and test with real people early.', skills: ['Figma', 'User research', 'Prototyping'], work: sketches },
  { name: 'Lin Zhao', bio: 'Statistics graduate moving into data engineering.', skills: ['Python', 'SQL', 'Airflow'], work: monsoon },
  { name: 'Omar Haddad', bio: 'Business student. I ran a shop for three weeks and learned to love a stock sheet.', skills: ['Excel', 'Shopify', 'Instagram ads'], work: shopSales },
];
const [ASHA] = PEOPLE;

// A resume and two pieces of work, that lean with the pointer.
export const ProfilePile = () => {
  const ref = useRef(null);

  useEffect(() => {
    const lean = ({ pointerType, clientX, clientY }) => {
      if (pointerType === 'touch' || isStill()) return;
      const box = ref.current.getBoundingClientRect();
      if (box.bottom < 0 || box.top > window.innerHeight) return;
      const x = (clientX - box.left) / box.width - 0.5;
      const y = (clientY - box.top) / box.height - 0.5;
      [...ref.current.children].forEach((item, index) => {
        const depth = (index + 1) * -12;
        item.style.transform = `translate(${x * depth}px, ${y * depth}px) rotateY(${x * 7}deg) rotateX(${y * -7}deg)`;
      });
    };
    document.addEventListener('pointermove', lean, { passive: true });
    return () => document.removeEventListener('pointermove', lean);
  }, []);

  return (
    <div ref={ref} className="pile" aria-hidden="true">
      <div className="paper">
        <b>{ASHA.name}</b>{ASHA.bio}
        <p className="mt-4 font-semibold">Skills</p>{ASHA.skills.join(', ')}
        <p className="mt-4 font-semibold">Selected work</p>Mess Menu<br />Lab slot booking
      </div>
      <img src={messMenu} alt="" loading="lazy" />
      <img src={labSlots} alt="" loading="lazy" />
    </div>
  );
};

// A recruiter's desk to try out. Nothing here is saved or sent.
export const ReviewDesk = () => {
  const [index, setIndex] = useState(0);
  const [decisions, setDecisions] = useState({});
  const card = useRef(null);
  const from = useRef(0);
  const person = PEOPLE[index];
  const decision = decisions[index];
  const first = person.name.split(' ')[0];

  useEffect(() => {
    const direction = Math.sign(index - from.current);
    from.current = index;
    if (direction) animate(card.current, [{ opacity: 0, transform: `translateX(${direction * 46}px)` }, { opacity: 1, transform: 'none' }], { duration: 520 });
  }, [index]);

  // Shows the answer for a moment, then the next person who has none.
  useEffect(() => {
    const next = PEOPLE.findIndex((_, position) => !decisions[position]);
    if (!decisions[index] || next === -1) return undefined;
    const timer = setTimeout(setIndex, 1300, next);
    return () => clearTimeout(timer);
    // Only a new decision moves on, not looking back at an older one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decisions]);

  const decide = (answer) => setDecisions({ ...decisions, [index]: answer });

  return (
    <div className="desk tone-base">
      <div className="people" role="group" aria-label="Example applicants">
        {PEOPLE.map(({ name }, position) => {
          const Icon = { accepted: LuCheck, rejected: LuX }[decisions[position]];
          return (
            <button key={name} type="button" aria-pressed={position === index} onClick={() => setIndex(position)}>
              {name.split(' ')[0]}{Icon && <Icon aria-hidden="true" className="ml-1 inline size-4" />}
            </button>
          );
        })}
      </div>
      <div ref={card} className="person">
        <div>
          <h3 className="text-[1.75rem]">{person.name}</h3>
          <p className="mt-3 text-muted">{person.bio}</p>
          <p className="mt-3 font-medium">{person.skills.join(', ')}</p>
        </div>
        <img src={person.work} alt="" loading="lazy" />
        <div className="answer" role="status">
          {decision ? (
            <p className="answered rise">{decision === 'accepted' ? `${first} is accepted` : `${first} is marked as not selected`}</p>
          ) : (
            <>
              <Button icon={LuCheck} onClick={() => decide('accepted')}>Accept</Button>
              <Button variant="soft" icon={LuX} onClick={() => decide('rejected')}>Not selected</Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
