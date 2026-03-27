export const siteName = "G検定模擬テスト";
export const siteDescription =
  "G検定の基礎問題を1問ずつ解き、すぐに正誤と要点を確認できる非公式の学習サイトです。";

export function withBase(path: string) {
  const base = import.meta.env.BASE_URL;
  const normalizedPath = path.startsWith("/") ? path.slice(1) : path;

  return `${base}${normalizedPath}`.replace(/\/{2,}/g, "/");
}
