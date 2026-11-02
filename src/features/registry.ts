import type { AstroComponentFactory } from 'astro/runtime/server/index.js';

// Add a page-specific Astro component here when its functionality is built.
// Example: import BuyerQuiz from './BuyerQuiz.astro';
// Then add: 'buyer-quiz': BuyerQuiz,
// Page IDs stay in the content collection; this registry adds optional behavior.
export const pageFeatures: Partial<Record<string, AstroComponentFactory>> = {};
