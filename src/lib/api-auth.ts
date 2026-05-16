import { auth } from "@/lib/auth";
import { apiError } from "@/lib/utils";

export async function requireSession() {
  const session = await auth();
  if (!session?.user?.id) {
    return { session: null, response: apiError("Unauthorized", 401) };
  }
  return { session, response: null };
}
