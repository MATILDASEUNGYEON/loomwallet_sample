export async function http<T = unknown>({
  url,
  method = 'GET',
  headers,
  body,
}: {
  url: string;
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
}): Promise<T> {

  const fullUrl = url;

  const res = await fetch(fullUrl, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(headers ?? {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let detail: unknown;
    try {
      detail = await res.json();
    } catch {
      
    }
    throw new Error(`HTTP ${res.status} ${res.statusText} - ${JSON.stringify(detail)}`);
  }

  if (res.status === 204) return undefined as T;

  return res.json() as Promise<T>;
}