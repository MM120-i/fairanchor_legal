export function englishPath(path: string) {
  return path.replace(/^\/bengali(?=\/|$)/, "") || "/";
}
export function bengaliPath(path: string) {
  return "/bengali" + englishPath(path);
}
export function isBengali(path: string) {
  return englishPath(path) !== path;
}
