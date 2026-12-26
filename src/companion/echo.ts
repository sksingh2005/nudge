const wordsOf = (text: string) =>
  text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);

/**
 * The microphone is open while the companion speaks, so a phone may record a
 * little of its voice before the learner's. This removes those words from the
 * start. Three in the same order are needed, so that a learner who repeats a
 * word from the line is still heard.
 */
export function withoutEcho(heard: string, spoken: string) {
  const said = wordsOf(spoken);
  let rest = heard.trim();
  for (;;) {
    const words = wordsOf(rest);
    let length = 0;
    for (let from = 0; from < said.length; from++) {
      let run = 0;
      while (run < words.length && words[run] === said[from + run]) run++;
      length = Math.max(length, run);
    }
    if (length < 3) return rest;
    const pieces = rest.split(/\s+/);
    // A piece may be only a mark, which is not a word.
    let kept = 0;
    for (let left = length; left > 0 && kept < pieces.length; kept++) left -= wordsOf(pieces[kept]).length;
    rest = pieces.slice(kept).join(' ').replace(/^[^\p{L}\p{N}]+/u, '');
  }
}
