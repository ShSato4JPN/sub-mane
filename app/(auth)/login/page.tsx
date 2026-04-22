import { LoginForm } from "@/components/auth/login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const initialError =
    error === "auth_callback_failed"
      ? "ログインリンクが無効または期限切れです。再度お試しください。"
      : undefined;

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-2 text-center">
          <h1 className="text-2xl font-bold tracking-tight">sub-mane</h1>
          <p className="text-sm text-muted-foreground">
            サブスクリプション管理アプリ
          </p>
        </div>
        <LoginForm initialError={initialError} />
      </div>
    </main>
  );
}
