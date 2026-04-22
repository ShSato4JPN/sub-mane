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
  datasource: {
    // マイグレーションはダイレクト接続（pgbouncer 不可）
    url: env("DIRECT_URL"),
  },
  migrations: {
    path: "prisma/migrations",
  },
});
