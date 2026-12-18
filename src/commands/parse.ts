const INVISIBLE_CHARS = /[\u00AD\u200B-\u200D\u2060\uFEFF]/g;

export const normalizeText = (raw: string): string =>
  raw
    .replace(/<at>.*?<\/at>/gi, "")
    .replace(INVISIBLE_CHARS, "")
    .trim();

export const parseCommand = (text: string): { command: string; rest: string } => {
  const trimmed = text.trim();
  if (!trimmed) {
    return { command: "", rest: "" };
  }

  const separatorIndex = trimmed.search(/\s/);
  const token = separatorIndex === -1 ? trimmed : trimmed.slice(0, separatorIndex);
  const rest = separatorIndex === -1 ? "" : trimmed.slice(separatorIndex + 1).trim();

  return { command: token.replace(/@.*$/, "").toLowerCase(), rest };
};
