# サブスクリプション価格更新

DBに登録されているサブスクリプションの月額・年額を最新の公式価格に更新する。

## 手順

1. `lib/supabase/server.ts` と `.env.local` を読み、Supabase 接続情報を確認する

2. 以下の Node.js スクリプトを Bash で実行し、現在 DB に登録されているサブスクリプションの一覧（id, name, amount, billing_cycle）を取得する：

```bash
node -e "
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { autoRefreshToken: false, persistSession: false } });
sb.from('subscriptions').select('id, name, amount, billing_cycle').then(({ data }) => console.log(JSON.stringify(data, null, 2)));
"
```

3. 取得した各サブスクリプションについて、WebSearch で **日本国内の現在の公式料金（JPY・税込）** を調べる。
   - 検索クエリ例：`"<サービス名> 料金 日本 円 <現在の年月>"`
   - 公式サイト・信頼できるメディアの情報を優先する
   - billing_cycle が `yearly` のものは年額を調べる
   - 価格が見つからない・不明な場合は **変更しない**

4. 現在の金額と調査した金額を比較し、**差異があるもののみ** 更新対象にリストアップして、変更内容を以下の形式でユーザーに提示する：

```
## 価格変更の確認

| サービス名 | 現在の金額 | 新しい金額 | 周期 | 情報源 |
|---|---|---|---|---|
| Spotify Premium | ¥980 | ¥1,080 | monthly | spotify.com/jp/premium |
...

変更してよいですか？
```

5. ユーザーの確認を得てから、変更があるサブスクリプションのみ以下のスクリプトで更新する（`UPDATES` は実際のデータに置き換える）：

```bash
node -e "
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });
const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, { auth: { autoRefreshToken: false, persistSession: false } });

const updates = [
  { id: '<UUID>', amount: <新金額> },
  // ...
];

Promise.all(
  updates.map(({ id, amount }) =>
    sb.from('subscriptions').update({ amount, updated_at: new Date().toISOString() }).eq('id', id)
  )
).then(() => console.log('更新完了'));
"
```

6. 更新完了後、再度一覧を取得して変更が正しく反映されているか確認する。

## 注意事項

- 価格が不明・公式情報が見つからないサービスは **スキップ**（変更しない）
- USD 建てのサービスは **JPY 換算せず** そのまま USD 価格をユーザーに提示し、換算レートを確認してから更新する
- `updated_at` は必ず `new Date().toISOString()` で更新する
- ユーザー確認なしに DB を更新しない
