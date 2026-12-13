import PROHIBITED_WORDS from "../config/prohibited-words.js";

export const containsProhibitedWord = (comment: string): boolean => {
  const normalizedComment = comment
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک");

  return PROHIBITED_WORDS.some((word) =>
    normalizedComment.includes(
      word.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک"),
    ),
  );
};