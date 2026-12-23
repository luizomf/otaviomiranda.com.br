// tokyo-night colors under WCAG AA's 4.5:1 on its own background: comments were
// 2.5:1, unreadable on a phone in daylight. Same hues, lighter.
export const READABLE_CODE_COLORS = {
  '#51597d': '#7f87b0', // comments: 4.9:1
  '#ba3c97': '#d06ab2', // invalid / template expressions: 5.1:1
  '#5a638c': '#7e87ac', // names inside doc comments: 4.8:1
  '#646e9c': '#7e87ad', // types inside doc comments: 4.8:1
  '#914c54': '#b8777e', // removed lines in a diff: 4.9:1
  '#6183bb': '#6889be', // changed lines in a diff: 4.8:1
  '#4e5579': '#8087ad', // markdown punctuation: 4.9:1
  '#747ca1': '#8087a9', // sixth-level markdown heading: 4.8:1
  '#db4b4b': '#df5e5e', // errors: 4.8:1
};
