import { Game } from './game/game';

const canvas = document.querySelector<HTMLCanvasElement>('#app');
const hudRoot = document.querySelector<HTMLElement>('#hud');
if (!canvas) throw new Error('canvas #app not found');
if (!hudRoot) throw new Error('#hud root not found');

new Game(canvas, hudRoot);
