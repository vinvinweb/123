import { NextResponse } from "next/server";
import type { ApiErrorResponse, ApiSuccessResponse } from "@/lib/types";

export function apiSuccess<T>(data: T, init?: ResponseInit) {
  return NextResponse.json<ApiSuccessResponse<T>>(
    {
      ok: true,
      data
    },
    init
  );
}

export function apiError(message: string, details?: unknown, init?: ResponseInit) {
  return NextResponse.json<ApiErrorResponse>(
    {
      ok: false,
      error: {
        message,
        details
      }
    },
    init
  );
}
