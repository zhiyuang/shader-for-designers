export function localize(chinese: string, english: string) {
  return document.documentElement.lang === "en" ? english : chinese;
}
