# G検定模擬テスト

GitHub Pages で公開することを前提にした、G検定向けの非公式模擬テストサイトです。Astro で静的生成し、クイズ進行部分だけ React で動かします。

## Scripts

```bash
npm run dev
npm run build
npm run preview
npm run check
npm run test
npm run lint
```

## Data

- 問題データは `src/data/` の静的 JSON です。
- `scripts/extract_note_quiz.py` で `note` の HTML から問題 JSON を生成できます。

## Deploy

- `.github/workflows/deploy.yml` を使って GitHub Pages に自動デプロイします。
- `GITHUB_REPOSITORY` が設定されている CI 上では Astro の `base` が自動で `/<repo>/` に切り替わります。
