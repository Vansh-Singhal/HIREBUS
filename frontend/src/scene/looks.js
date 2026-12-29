// The colours of the 3D bus stop in each palette. `screen` is the departure board:
// background, text, quieter text, the highlighted row, and the text on it.
const LOOKS = {
  midnight: {
    bus: '#3b93d0', trim: '#dff2ff', roof: '#bbe1fa', frame: '#e6f5ff', slab: '#0f4c75', seat: '#3282b8',
    glass: '#9fd4f7', pane: '#04121e', glow: '#cdeaff',
    road: ['#3282b8', '#bbe1fa', '#0f4c75', '#3282b8'],
    screen: ['#061a2a', '#f1f9ff', '#a3cdea', '#bbe1fa', '#082338'],
    shade: 0.42, light: 1,
  },
  harbour: {
    bus: '#3f72af', trim: '#ffffff', roof: '#112d4e', frame: '#24476f', slab: '#dbe2ef', seat: '#3f72af',
    glass: '#7fa6d8', pane: '#0b1f38', glow: '#ffffff',
    road: ['#3f72af', '#112d4e', '#a9c0e2', '#3f72af'],
    screen: ['#112d4e', '#ffffff', '#b9c9e2', '#dbe2ef', '#112d4e'],
    shade: 0.2, light: 1.05,
  },
  pulse: {
    bus: '#ff2e63', trim: '#ffffff', roof: '#08d9d6', frame: '#e8fbfb', slab: '#24345f', seat: '#08d9d6',
    glass: '#7feeec', pane: '#0a1020', glow: '#d9ffff',
    road: ['#08d9d6', '#ff2e63', '#2b3c6b', '#08d9d6'],
    screen: ['#0b1122', '#f3fbfb', '#a5d3d6', '#08d9d6', '#121a2e'],
    shade: 0.45, light: 1,
  },
};

export default LOOKS;
