import { resetMetrics } from './typeset.js'; import { allFonts } from '../engine/fonts.js';
let p; export const loadBookFonts = () => p ||= allFonts().then(resetMetrics);
