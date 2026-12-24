import { apiClient } from "@/lib/api-client";

export async function deleteStore(slug: string): Promise<void> {
  await apiClient<void>(`/store/${encodeURIComponent(slug)}`, {
    method: "DELETE",
    authenticated: true,
    credentials: "include",
  });
}
