import { useEffect, useRef } from 'react';

const STOPS = [
  { title: 'Applied', text: 'Your profile, resume and portfolio go to the recruiter together.' },
  { title: 'Viewed', text: 'You see the day the recruiter first opened it.' },
  { title: 'Decided', text: 'Accepted or not selected, as soon as they choose.' },
];
const NARROW = 760;

// The road, for a screen of this size, and where on it the three stops are.
const roadFor = (width, height) => {
  const y = (part) => height * part;
  const x = (part) => width * part;
  return width < NARROW ? {
    path: `M34 ${y(0.3)}V${y(0.44)}C34 ${y(0.5)} 56 ${y(0.5)} 56 ${y(0.56)}S34 ${y(0.64)} 34 ${y(0.7)}V${height + 60}`,
    stops: [0.36, 0.53, 0.73].map(y), axis: 'y', road: 8, bus: 20, length: 44,
  } : {
    path: `M-60 ${y(0.76)}H${x(0.16)}C${x(0.3)} ${y(0.76)} ${x(0.3)} ${y(0.5)} ${x(0.44)} ${y(0.5)}H${x(0.52)}C${x(0.66)} ${y(0.5)} ${x(0.62)} ${y(0.3)} ${x(0.76)} ${y(0.3)}H${width + 90}`,
    stops: [0.07, 0.42, 0.755].map(x), axis: 'x', road: 12, bus: 30, length: 92,
  };
};

// How far along the road it reaches `value` on that axis. Both only ever grow.
const distanceTo = (path, axis, value) => {
  let [low, high] = [0, path.getTotalLength()];
  for (let step = 0; step < 24; step += 1) {
    const middle = (low + high) / 2;
    if (path.getPointAtLength(middle)[axis] < value) low = middle;
    else high = middle;
  }
  return low;
};

// An application's three stops. Scrolling drives the bus from one to the next.
const Journey = () => {
  const ref = useRef(null);

  useEffect(() => {
    const section = ref.current;
    const wrap = section.querySelector('.wrap');
    const svg = section.querySelector('svg');
    const [ground, driven, bus] = svg.children;
    const items = [...section.querySelectorAll('li')];
    let drive = () => {};

    const lay = () => {
      const { clientWidth: width, clientHeight: height } = wrap;
      const { path, stops, axis, road, bus: thickness, length } = roadFor(width, height);
      svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
      for (const line of svg.children) line.setAttribute('d', path);
      ground.style.strokeWidth = road;
      driven.style.strokeWidth = road;
      bus.style.strokeWidth = thickness;
      const total = ground.getTotalLength();
      driven.style.strokeDasharray = `${total} ${total}`;
      bus.style.strokeDasharray = `${length} ${total * 2}`;

      const places = stops.map((value, index) => {
        const distance = distanceTo(ground, axis, value);
        const point = ground.getPointAtLength(distance);
        Object.assign(items[index].style, axis === 'y'
          ? { left: '5.5rem', right: '1.25rem', top: `${point.y - 20}px` }
          : { left: `${point.x}px`, right: '', top: `${point.y + 44}px` });
        return distance;
      });

      const start = places[0] * 0.35;
      const end = Math.min(total - length, places[2] + length);
      drive = () => {
        const box = section.getBoundingClientRect();
        const progress = Math.max(0, Math.min(1, (-box.top / (box.height - window.innerHeight)) * 1.08));
        const at = start + (end - start) * progress;
        driven.style.strokeDashoffset = total - at;
        bus.style.strokeDashoffset = -at;
        items.forEach((item, index) => item.classList.toggle('is-reached', at + length >= places[index]));
      };
      drive();
    };

    let frame = 0;
    const onScroll = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        drive();
      });
    };
    const observer = new ResizeObserver(lay);
    observer.observe(wrap);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={ref} className="journey tone-deep">
      <div className="pin">
        <div className="wrap">
          <svg aria-hidden="true" fill="none" strokeLinecap="round">
            <path stroke="var(--line)" /><path stroke="var(--accent)" /><path stroke="var(--ink)" />
          </svg>
          <h2 className="text-section">Always know where you stand</h2>
          <ol>
            {STOPS.map(({ title, text }) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
        </div>
      </div>
    </section>
  );
};

export default Journey;
