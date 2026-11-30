import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function AuthCard({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return <main className="flex min-h-screen items-center justify-center bg-muted/30 p-4 sm:p-8">
    <div className="w-full max-w-md space-y-6">
      <p className="text-center text-xl font-semibold text-primary">Toshcon</p>
      <Card><CardHeader><CardTitle className="text-2xl"><h1>{title}</h1></CardTitle><CardDescription>{description}</CardDescription></CardHeader><CardContent className="space-y-5">{children}</CardContent></Card>
    </div>
  </main>;
}
