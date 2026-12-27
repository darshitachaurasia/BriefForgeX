export type Health = { status: "ok" };
export type ApiResponse<T> =
  { data: T } | { error: { code: string; message: string } };
