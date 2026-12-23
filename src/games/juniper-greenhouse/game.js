import './game.css';
import { createApp } from './flow.js';

export function mount(root, api) {
  return createApp(root, api);
}
