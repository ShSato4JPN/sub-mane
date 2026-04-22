import { defineConfig, env } from "prisma/config";
import { config } from "dotenv";

// Next.js の慣習に合わせ .env.local を優先してロードする
config({ path: ".env.local" });
config();

// Prisma 7 からデータソース URL は schema.prisma ではなく
// このファイルで管理する。マイグレーション系コマンドで参照される接続先。
// 本番ランタイムは lib/prisma.ts で PrismaPg アダプタ経由で pooler に接続する。
export default defineConfig({
  schema: "prisma/schema.prisma",
  // DIRECT_URL は migrate/studio 時のみ必要。prisma generate では不要のため省略可能にする。
  ...(process.env.DIRECT_URL
    ? {
        datasource: { url: env("DIRECT_URL") },
        migrations: { path: "prisma/migrations" },
      }
    : {}),
});
