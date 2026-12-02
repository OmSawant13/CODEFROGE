/** Interactive lessons by concept id (see components/lesson). Each lesson maps plan days to pages. */
import programmingBasics from './programmingBasics.js';
import complexity from './complexity.js';
import hashmaps from './hashmaps.js';
import twoPointers from './twoPointers.js';

const ALL = [programmingBasics, complexity, hashmaps, twoPointers];

export const LESSONS = Object.fromEntries(ALL.map((l) => [l.id, l]));
