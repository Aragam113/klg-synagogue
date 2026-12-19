/** Links from community prose remain stable even when editable program UUIDs change. */
export const PROGRAM_GUIDES = [
  { key: 'kolel', index: 0, test: /колель.*тора|kol[e]?l.*torah|כולל תורה/i },
  { key: 'stars', index: 1, test: /stars|старс|סטארס/i },
  { key: 'bereshit', index: 2, test: /воскресн|sunday|берешит|bereshit|בראשית|יום ראשון/i },
  { key: 'enerjew', index: 3, test: /enerjew|энерджу|אנרג/i },
] as const;
