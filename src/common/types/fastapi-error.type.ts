export interface FastApiError {
  detail: string;
}

export function isFastApiError(value: unknown): value is FastApiError {
  return (
    typeof value === 'object' &&
    value !== null &&
    'detail' in value &&
    typeof (value as Record<string, unknown>).detail === 'string'
  );
}
