export { ALPHABET_LIST } from "./alphabet";
export { CONSONANT_LIST } from "./consonants";
export { LONG_VOWEL_LIST } from "./longVowels";
export { OTHER_LIST } from "./other";
export { SHORT_VOWEL_LIST } from "./shortVowels";
export type { Phonics,Word } from "./types";

import { ALPHABET_LIST } from "./alphabet";
import { CONSONANT_LIST } from "./consonants";
import { LONG_VOWEL_LIST } from "./longVowels";
import { OTHER_LIST } from "./other";
import { SHORT_VOWEL_LIST } from "./shortVowels";

export const PHONICS_LIST = [
  ...ALPHABET_LIST,
  ...SHORT_VOWEL_LIST,
  ...LONG_VOWEL_LIST,
  ...CONSONANT_LIST,
  ...OTHER_LIST,
];
