// A game's description, read by src/games/registry.js. The spirit level is
// the platform's demo and the example to copy: a new game is a folder like
// this one, src/games/<slug>/ (lowercase words joined by -), with this file
// and GameScreen.vue (the skill .claude/skills/add-a-game has the steps).
export default {
  name: 'Spirit level',
  note: 'a tiny demo: keep the bubble in the ring',
  order: 100,
  controls: ['tilt'],
};
