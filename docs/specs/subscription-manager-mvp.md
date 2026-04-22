# サブスクリプション管理アプリ MVP — 開発指示書

- 最終更新: 2026-04-21
- ステータス: ✅ 確定（開発着手可）
- 作成者: consultant-squad
- 担当: dev-squad → test-squad

---

## 1. 目的・背景

家族・少数の招待者がそれぞれ加入しているサブスクリプションを登録・可視化し、**月々にかかっているコストを把握する**ためのクローズド向けWebアプリケーション。

## 2. スコープ

### 2.1 含む（MVP）
- サブスクリプションの CRUD（登録・編集・削除・一覧）
- 今月のコスト合計表示（月額＋年額の月平均を合算）
- カテゴリ・タグ付け（ユーザーが自由に作成）
- ユーザー認証（Email / Google）
- ユーザーごとのデータ分離
- 週次バッチによる月次スナップショット保存
- 直近3年（36ヶ月）の履歴表示（グラフ＋表）

### 2.2 含まない（MVP外）
- 次回請求日のアラート・通知
- 複数通貨対応（JPYのみ）
- 複数家族グループ機能
- 週額・四半期・半年などイレギュラーな支払い周期
- 支払い履歴の細かな内訳（決済履歴等）

## 3. 機能要件

### 3.1 認証
- Supabase Auth を使用、Email / Google プロバイダを有効化
- 未認証ユーザーはランディング以外のページにアクセス不可（リダイレクト）
- ログアウト機能

### 3.2 サブスクリプション管理
- 登録項目:
  - サービス名（必須）
  - 金額（必須、JPY整数）
  - 支払い周期（`monthly` / `yearly`、必須）
  - カテゴリ（任意、複数タグ可）
  - メモ（任意、テキスト）
- 一覧画面: 登録済みサブスクをリスト表示、編集・削除可能
- フォーム: 登録／編集の追加・更新

### 3.3 今月のコスト表示
- ダッシュボードに「今月のコスト合計」を大きく表示
- 計算: `sum(月額) + sum(年額) / 12`
- カテゴリ別の内訳も表示（円グラフ等、shadcn/charts）

### 3.4 週次バッチ
- Vercel Cron Jobs を使用し、週1回 Route Handler を起動
  - 推奨スケジュール: 毎週月曜 00:00 JST
  - エンドポイント例: `app/api/cron/snapshot/route.ts`
- 処理内容:
  1. 全ユーザーの現在のサブスクから当月コストを再計算
  2. `monthly_snapshots` テーブルに「当月」のレコードを `upsert`（1ユーザー × 1月につき1レコード）
- セキュリティ: `CRON_SECRET` ヘッダで認可、Supabase Service Role Keyはサーバー専用環境変数から読む

### 3.5 履歴表示
- 別画面 or ダッシュボード下部に「直近3年（36ヶ月）」の履歴を表示
- **グラフ**（折れ線）と**表**の両方を並列表示
- データがない月は **0円として表示**（グラフも表も36スロット固定）
- 表示対象は今月を含む直近36ヶ月

### 3.6 カテゴリ・タグ
- ユーザーが自由に作成可能（プリセットなし）
- 登録時に既存タグからサジェストする or 自由入力
- カテゴリは別テーブル or サブスクテーブルの配列カラム（実装簡素化のため後者を推奨）

## 4. 非機能要件

- **認証・認可**: Supabase RLS（Row Level Security）で `auth.uid() = user_id` を全テーブルに適用
- **秘匿情報**: `.env.local`（gitignore済）で管理、`.env.local.example` 配備済み
- **アクセシビリティ**: セマンティックHTML、ARIA属性、キーボード操作対応、コントラスト比AA
- **レスポンシブ**: モバイル〜デスクトップ対応（Tailwindのブレークポイント活用）
- **ダークモード**: メインに据える。`next-themes` 等でユーザー切替可能にしておくと親切（MVPでは常時ダークでも可）

## 5. 技術設計

### 5.1 技術スタック

| レイヤ | 採用技術 |
| --- | --- |
| フレームワーク | Next.js 16.2.4 (App Router) |
| UIライブラリ | React 19.2.4 |
| コンポーネント | **shadcn/ui** |
| スタイリング | Tailwind CSS v4（`@theme` in `app/globals.css`） |
| 言語 | TypeScript (strict) |
| DB / 認証 | Supabase |
| Supabaseクライアント | `@supabase/ssr`（サーバー・クライアント両対応） |
| グラフ | shadcn/charts（Recharts ベース） |
| デプロイ | Vercel |
| バッチ | Vercel Cron Jobs |

### 5.2 ディレクトリ構成（提案）

```
app/
  (auth)/
    login/page.tsx           # ログイン画面
    auth/callback/route.ts   # Supabase OAuth コールバック
  (dashboard)/
    layout.tsx               # 認証必須レイアウト
    page.tsx                 # ダッシュボード（今月のコスト + 履歴）
    subscriptions/
      page.tsx               # 一覧
      new/page.tsx           # 新規登録
      [id]/edit/page.tsx     # 編集
  api/
    cron/snapshot/route.ts   # 週次バッチエンドポイント
components/
  ui/                        # shadcn生成コンポーネント
  subscriptions/             # ドメイン固有コンポーネント
  charts/                    # グラフコンポーネント
lib/
  supabase/
    server.ts                # Server Component / Route Handler 用クライアント
    client.ts                # Client Component 用クライアント
    middleware.ts            # middleware 用
  calc.ts                    # 月額換算ロジック
middleware.ts                # 認証ガード
```

### 5.3 データベース設計（Supabase / Postgres）

```sql
-- profiles: 認証ユーザーのメタ情報（必要最小限）
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz default now()
);

-- subscriptions: サブスクリプション本体
create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  amount integer not null check (amount >= 0),       -- JPY
  billing_cycle text not null check (billing_cycle in ('monthly', 'yearly')),
  tags text[] default '{}',
  note text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- monthly_snapshots: 月次スナップショット（週次バッチが upsert）
create table monthly_snapshots (
  user_id uuid not null references auth.users(id) on delete cascade,
  year_month text not null,                          -- 'YYYY-MM'
  total_amount integer not null,                     -- JPY
  updated_at timestamptz default now(),
  primary key (user_id, year_month)
);

-- RLS
alter table subscriptions enable row level security;
alter table monthly_snapshots enable row level security;

create policy "own_subscriptions" on subscriptions
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own_snapshots" on monthly_snapshots
  using (auth.uid() = user_id) with check (auth.uid() = user_id);
```

### 5.4 月額計算ロジック

```ts
// lib/calc.ts
export function monthlyEquivalent(amount: number, cycle: 'monthly' | 'yearly'): number {
  return cycle === 'monthly' ? amount : Math.round(amount / 12);
}
```

### 5.5 Route Handler（週次バッチ）

- `Authorization: Bearer ${CRON_SECRET}` を検証
- Supabase Service Role Key を使用し全ユーザーの snapshot を作成
- `vercel.json` に cron 設定を追加

### 5.6 セキュリティ

- Supabase Service Role Key は **Server Component / Route Handler 内でのみ使用**、Client には絶対出さない
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` は公開前提、RLSで守る
- `CRON_SECRET` は Vercel 環境変数にのみ設定、コード・コミットに含めない
- ユーザー入力は Zod でバリデーション

## 6. 受け入れ基準（テスト部隊への検証観点）

- [ ] 未ログインで `/subscriptions` にアクセスするとログイン画面にリダイレクトされる
- [ ] 自分のサブスクのみ表示・編集・削除できる（他ユーザーのデータは見えない）
- [ ] 月額合計が「月額サブスクの合計 + 年額サブスクの月平均合計」で正しく表示される
- [ ] カテゴリタグを自由に追加・削除できる
- [ ] `/api/cron/snapshot` は `CRON_SECRET` なしでは 401 を返す
- [ ] バッチ実行後、`monthly_snapshots` に当月のレコードが upsert される
- [ ] 履歴表示で直近36ヶ月が欠損なく（データがない月は0円として）表示される
- [ ] ダークモードでコントラスト比がAA以上
- [ ] モバイル幅（375px）で崩れない
- [ ] フォームは不正入力（金額文字列、マイナス等）を拒否する
- [ ] `CRON_SECRET` / Supabase Service Role Key がクライアントバンドルに含まれていない

## 7. 開発部隊（dev-squad）への指示

### 参照必須
- **SKILL**: `vercel-react-best-practices`, `nextjs-app-router-patterns`, `nextjs-best-practices`
- **公式ドキュメント**: `node_modules/next/dist/docs/` の以下セクション
  - App Router
  - Route Handlers
  - Middleware
  - `revalidatePath` / `revalidateTag`（キャッシュ戦略）
  - Vercel Cron の設定方法
- **Supabase**: `@supabase/ssr` の公式サンプル（Server/Client の使い分け）

### 実装順序（推奨）
1. shadcn/ui の初期化（`npx shadcn@latest init`）
2. Supabase クライアント設定（`lib/supabase/*`）
3. DBマイグレーション（Supabase MCP経由で適用）
4. middleware.ts で認証ガード
5. ログイン・認証コールバック
6. サブスク CRUD（Server Actions推奨）
7. ダッシュボード（今月のコスト表示）
8. 履歴表示（グラフ＋表）
9. `/api/cron/snapshot` Route Handler + `vercel.json` 設定

### コミット
- 1機能 = 1コミット程度の粒度（例: `feat(auth): ログインフォームを追加`, `feat(db): subscriptions テーブルを作成`）
- Conventional Commits 日本語版に準拠

## 8. テスト部隊（test-squad）への指示

### 重点検証
- **認可**: 他ユーザーのデータが RLS で確実にブロックされているか（別アカウントで試す）
- **秘匿情報**: Service Role Key / CRON_SECRET / 個人情報のコミット・クライアント露出チェック（Grep必須）
- **バッチ保護**: `CRON_SECRET` なし・誤ったシークレットで401が返るか
- **入力バリデーション**: 負数、巨大な金額、SQLインジェクション風文字列
- **エッジケース**: サブスク0件時の表示、36ヶ月未満のユーザーの表示
- **パフォーマンス**: Server Component でのN+1クエリ発生チェック
- **アクセシビリティ**: Lighthouse で accessibility スコア90+

## 9. 既知の課題・将来拡張

- 通貨対応（USD等）→ Phase 2
- 複数家族グループ・共有 → Phase 2
- 次回請求日アラート → Phase 2
- 支払い変動（値上げ・キャンペーン価格）の履歴 → Phase 2
