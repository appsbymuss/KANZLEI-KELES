export type ClassValue =
  | string
  | number
  | false
  | null
  | undefined
  | Record<string, boolean | null | undefined>;

export function cn(...values: ClassValue[]): string {
  const classes: string[] = [];
  for (const value of values) {
    if (!value && value !== 0) continue;
    if (typeof value === "string" || typeof value === "number") {
      classes.push(String(value));
      continue;
    }
    if (typeof value === "object") {
      for (const [name, active] of Object.entries(value)) {
        if (active) classes.push(name);
      }
    }
  }
  return classes.join(" ");
}
