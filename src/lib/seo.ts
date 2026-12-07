// Search results show about 160 characters of a page description and about 60
// of a title; anything longer is cut off (and Bing flags it). Page-type
// templates build text from exam names, so clip as a safety net.
export function clipDescription(text: string, max = 158) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  // Prefer ending on a sentence or clause, then on a whole word.
  const stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("; "), cut.lastIndexOf(", "), cut.lastIndexOf(": "));
  const end = stop > max * 0.6 ? stop : cut.lastIndexOf(" ");
  return cut.slice(0, end).replace(/[,;:\s]+$/, "") + ".";
}
