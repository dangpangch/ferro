// Search helpers shared by the dialog and on-page highlights ----------------
export const normalizeSearchText = (value) => String(value || "").toLowerCase();
export const searchTermsOf = (value) =>
  normalizeSearchText(value)
    .split(/[\s,，、;；:：!！?？()（）[\]{}<>《》|/\\]+/)
    .filter(Boolean);
export const uniqueSearchTerms = (value) => [...new Set(searchTermsOf(value))];
export const searchHighlightClass =
  "rounded-sm bg-blue-200 px-0.5 text-blue-950 dark:bg-blue-800 dark:text-blue-100";
export const searchMatchRanges = (text, terms) => {
  const lower = text.toLowerCase();
  const ranges = [];
  for (const term of terms) {
    let start = 0;
    while ((start = lower.indexOf(term, start)) !== -1) {
      ranges.push([start, start + term.length]);
      start += term.length;
    }
  }
  if (!ranges.length) return [];
  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged = [];
  for (const range of ranges) {
    const last = merged[merged.length - 1];
    if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
    else merged.push([...range]);
  }
  return merged;
};
