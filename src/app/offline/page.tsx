import Link from "next/link";
import { WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function OfflinePage() {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <Card className="w-full max-w-md text-center">
        <CardContent className="py-10">
          <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
            <WifiOff className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-semibold text-slate-950">You are offline</h1>
          <p className="mt-2 text-sm text-slate-500">
            Milad Dairy Invoice Manager will reconnect automatically when internet access returns.
          </p>
          <Button asChild className="mt-6">
            <Link href="/dashboard">Back to Dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
