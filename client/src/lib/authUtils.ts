export function isUnauthorizedError(error: any) {
  return error?.status === 401 || error?.message?.includes("Unauthorized");
}