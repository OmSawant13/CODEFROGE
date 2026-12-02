/** Interactive lessons by concept id (see components/lesson). Each lesson maps plan days to pages. */
import programmingBasics from './programmingBasics.js';
import complexity from './complexity.js';
import hashmaps from './hashmaps.js';
import twoPointers from './twoPointers.js';
import slidingWindow from './slidingWindow.js';
import prefixSum from './prefixSum.js';
import kadane from './kadane.js';

const ALL = [programmingBasics, complexity, hashmaps, twoPointers, slidingWindow, prefixSum, kadane];

export const LESSONS = Object.fromEntries(ALL.map((l) => [l.id, l]));
