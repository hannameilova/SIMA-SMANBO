import { apiRequest } from "@/lib/api";

/**
 * Mengambil seluruh data ringkasan dan analitik dashboard.
 * Endpoint: GET /api/dashboard
 */
export async function getDashboardData(signal) {
  const response = await apiRequest("/api/dashboard", {
    method: "GET",
    signal,
  });

  return response?.data ?? null;
}