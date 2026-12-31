// Site: finds components by what a person or an assistant says they need. No index and no service: the headers are the text.

import type { Item } from "./registry";

/** Words people use for things the library calls something else. */
const ALSO: Record<string, string> = {
  modal: "dialog", popup: "popover dialog", dropdown: "dropdown-menu select", autocomplete: "combobox", typeahead: "combobox", datepicker: "date-picker calendar", table: "data-grid table", datagrid: "data-grid", spreadsheet: "data-grid",
  toast: "toast notification", snackbar: "toast", navbar: "header navigation", drawer: "sheet", chat: "conversation message composer", chatbot: "conversation message composer", kanban: "board", stepper: "steps", wizard: "steps", loader: "spinner skeleton",
  code: "code-block", syntax: "code-block", upload: "file dropzone", dropzone: "file", graph: "chart", accordion: "accordion collapsible", tag: "badge chip", pill: "badge chip", photo: "image gallery", video: "player", audio: "player", tree: "tree",
};
const wordsOf = (text: string): string[] => text.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length > 1 && !["the", "a", "an", "for", "with", "and", "or", "of", "to", "in", "component", "react"].includes(word));
const stem = (word: string): string => word.replace(/(ies)$/, "y").replace(/([^s])s$/, "$1");

export function find(all: readonly Item[], query: string, category?: string): Item[] {
  const asked = wordsOf(query).map(stem);
  const also = asked.flatMap((word) => (ALSO[word] ? wordsOf(ALSO[word]) : [])).map(stem);
  const inside = category ? all.filter((entry) => entry.category === category) : [...all];
  if (asked.length === 0) return inside;
  const score = (entry: Item): number => {
    const name = wordsOf(entry.name).map(stem), says = new Set(wordsOf(entry.description).map(stem)), when = new Set(wordsOf(entry.when).map(stem));
    const one = (word: string, weight: number): number => weight * ((name.includes(word) ? 10 : name.some((part) => part.startsWith(word)) ? 5 : 0) + (says.has(word) ? 3 : 0) + (when.has(word) ? 1 : 0));
    const whole = name.join(" ") === asked.join(" ") ? 40 : 0;
    // A helper is rarely what is asked for by a word it shares with a component.
    return (whole + asked.reduce((sum, word) => sum + one(word, 1), 0) + also.reduce((sum, word) => sum + one(word, 0.8), 0)) * (entry.category === "lib" ? 0.6 : 1);
  };
  return inside.map((entry) => ({ entry, score: score(entry) })).filter((found) => found.score > 0).sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name)).map((found) => found.entry);
}
