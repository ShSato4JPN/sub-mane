@AGENTS.md

# CLAUDE.md

このファイルは、本リポジトリで作業する Claude Code (claude.ai/code) のためのガイドです。

## コマンド

```bash
npm run dev                # 開発サーバー起動 (http://localhost:3000)
npm run build              # 本番ビルド
npm run start              # ビルド済みアプリを起動
npm run lint               # ESLint (flat config, eslint.config.mjs)

# Prisma (Supabase Postgres)
npm run db:generate        # Prisma Client 生成
npm run db:migrate         # マイグレーション作成・適用（開発）
npm run db:migrate:deploy  # 本番マイグレーション適用
npm run db:studio          # Prisma Studio 起動
npm run db:rls             # RLS ポリシー適用（prisma/rls.sql）
```

テストランナーは未導入。ユーザーの確認なしに追加しないこと。

## 技術スタック

- **Next.js 16.2.4** / App Router (`app/` ディレクトリ)。旧バージョンから破壊的変更あり（上部 `@AGENTS.md` 参照）。非自明な実装の前に `node_modules/next/dist/docs/` を必ず確認する。
- **React 19.2.4** — 新APIを活用（`use` フック、Actions、デフォルト Server Components）。
- **Tailwind CSS v4** / `@tailwindcss/postcss` 経由。**`tailwind.config.ts` は存在しない**。テーマは `app/globals.css` の `@theme` で定義する。
- **TypeScript strict mode** / パスエイリアス `@/*` → リポジトリルート。
- **Supabase** — Auth + Postgres。`.mcp.json` に Management API MCP 設定済み。
- **Prisma** — Postgres のスキーマ管理・マイグレーション・バッチジョブで使用。RLS付きのユーザークエリは Supabase JS を使う「分担型」。

## データアクセス方針（重要）

- **Supabase JS（`lib/supabase/{server,client,middleware}.ts`）**: ユーザーリクエスト由来のクエリ。publishable key 使用、RLS が効く。
- **Prisma（`lib/prisma.ts`）**: 週次バッチ等の管理処理で使用。Supabase pooler 経由（`DATABASE_URL`）で接続。RLS はバイパスするため `user_id` 絞り込みはコード側で必ず行う。
- **`SUPABASE_SECRET_KEY`** / `SUPABASE_ACCESS_TOKEN` は **絶対に `NEXT_PUBLIC_*` プレフィックスを付けない**。ブラウザに露出する。
- Prisma は auth スキーマを扱えないため、FK制約・RLSポリシー・トリガーは `prisma/rls.sql` で別管理。`npm run db:rls` で適用。

## UIコンポーネント

- **shadcn/ui を使用する**。独自コンポーネントを自作する前に、shadcn のレジストリから追加できないかを検討すること。
- 追加コマンド例: `npx shadcn@latest add <component>`
- shadcn コンポーネントはコピーベース（`components/ui/` 等に配置）のため、プロジェクト内で自由に改変して良い。

## エージェント部隊

`.claude/agents/` に以下の3つのプロジェクト専用サブエージェントを定義済み。新規機能・改修依頼では、原則この連携フローを経由すること。

1. **`consultant-squad`** — Q&Aで要件をヒアリングし、開発指示書を作成する。すべての起点。
2. **`dev-squad`** — 指示書に沿って実装する。インストール済みSKILL（`vercel-react-best-practices` / `nextjs-app-router-patterns` / `nextjs-best-practices`）と `node_modules/next/dist/docs/` の参照が必須。
3. **`test-squad`** — テスト生成＋バグ・セキュリティレビュー（OWASP観点、秘匿文字列のGrep必須）。本番コードは直接変更せず、修正案を `dev-squad` に返す。

## コミット規約

- コミットメッセージは**日本語**で書く。
- [Conventional Commits v1.0.0（日本語版）](https://www.conventionalcommits.org/ja/v1.0.0/) を遵守する。
- 形式: `<type>[任意のスコープ]: <説明>`
  - `feat:` 新機能、`fix:` バグ修正、`docs:` ドキュメント、`refactor:`、`test:`、`chore:` など
  - 破壊的変更は `!` を付ける、または本文に `BREAKING CHANGE:` を記載

例:
```
feat(auth): ログイン画面を追加
fix(page): モバイルでヘッダーが崩れる問題を修正
refactor!: APIレスポンス形式を変更
```

### コミット粒度

- **なるべく細かく分割する**。レビュアーが1コミットを見れば変更意図を把握できる粒度を目安にする。
- 1つのコミットに複数の目的（例: 新機能追加＋無関係なリファクタ＋typo修正）を混ぜない。
- 論理的に独立した変更は別コミットに分ける。機能追加とスタイル調整、ロジック修正と依存追加なども分離する。
- 関連しない変更を巻き込まないよう、`git add -p` 等でステージングを選別すること。

## リポジトリ制約

- **GitHubで公開管理される**。APIキー・個人情報・社内固有名詞・内部URLをコミットしない。`test-squad` がGrepでチェックするが、そもそも書かない。
- `.claude/settings.local.json` はローカル専用。共有挙動には依存しないこと。
