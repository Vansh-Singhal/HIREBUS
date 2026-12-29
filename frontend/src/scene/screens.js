const font = (weight, size) => `${weight} ${size}px "Funnel Display", "Funnel Sans", system-ui, sans-serif`;

// Makes the letters smaller until the text fits, then shortens it.
const fit = (context, text, width, size, smallest) => {
  let fitted = text;
  let current = size;
  context.font = font(500, current);
  while (context.measureText(fitted).width > width && current > smallest) {
    current -= 2;
    context.font = font(500, current);
  }
  while (context.measureText(fitted).width > width && fitted.length > 4) fitted = fitted.replace(/.…?$/u, '…');
  return fitted;
};

const box = (context, x, y, width, height, radius) => {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  context.fill();
};

const drawBoard = ({ context, canvas, texture }, { rows, heading, flip }, [background, text, quiet, accent, onAccent]) => {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = background;
  box(context, 0, 0, 1200, 1000, 70);
  context.textBaseline = 'alphabetic';
  context.fillStyle = text;
  context.font = font(600, 70);
  context.fillText('Next jobs', 70, 130);
  context.textAlign = 'right';
  context.fillStyle = quiet;
  context.font = font(500, 50);
  context.fillText(heading, 1130, 128);
  context.textAlign = 'left';
  rows.forEach(({ title, place, salary }, index) => {
    const y = 190 + index * 262;
    context.save();
    // New rows slide in one after another.
    context.globalAlpha = Math.max(0, Math.min(1, flip * 1.8 - index * 0.3));
    context.translate(0, (1 - Math.min(1, flip * 1.5)) * 40);
    if (!index) {
      context.fillStyle = accent;
      box(context, 36, y, 1128, 240, 56);
    }
    context.fillStyle = index ? text : onAccent;
    context.fillText(fit(context, title, 1040, 94, 66), 78, y + 112);
    context.fillStyle = index ? quiet : onAccent;
    context.font = font(400, 56);
    context.textAlign = 'right';
    context.fillText(salary, 1122, y + 190);
    const room = 1000 - context.measureText(salary).width;
    context.textAlign = 'left';
    const short = fit(context, place, room, 56, 40);
    context.font = context.font.replace('500', '400');
    context.fillText(short, 78, y + 190);
    context.restore();
  });
  texture.needsUpdate = true;
};

const drawLine = ({ context, canvas, texture }, text, { color, background, align = 'center', size }) => {
  context.clearRect(0, 0, canvas.width, canvas.height);
  if (background) {
    context.fillStyle = background;
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.fillStyle = color;
  context.textAlign = align;
  context.textBaseline = 'middle';
  const fitted = fit(context, text, canvas.width - 40, size, 40);
  context.fillText(fitted, align === 'center' ? canvas.width / 2 : 20, canvas.height * 0.54);
  texture.needsUpdate = true;
};

const drawName = ({ context, canvas, texture }) => {
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#ffffff';
  box(context, 20, 72, 130, 58, 29);
  context.font = font(600, 132);
  context.textBaseline = 'middle';
  context.fillText('NextStop', 185, 106);
  texture.needsUpdate = true;
};

// Writes the departure board, the sign at the stop, and the words on the bus.
const writeScreens = (screens, { rows, heading, side, plate, flip }, colours) => {
  const [, text, , accent, onAccent] = colours;
  drawBoard(screens.board, { rows, heading, flip }, colours);
  drawLine(screens.side, side ?? rows[0]?.title ?? '', { color: text, align: 'left', size: 104 });
  drawLine(screens.front, rows[0]?.place ?? '', { color: text, size: 112 });
  drawLine(screens.plate, plate ?? rows[0]?.place ?? '', { color: onAccent, background: accent, size: 88 });
  drawName(screens.name);
};

export default writeScreens;
