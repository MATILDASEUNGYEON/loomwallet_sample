// lib/apis/auth.ts

import { http } from "@/lib/http";

export const issueApiKey = async <T>(data: any) => {
  return http<T>({
    url : '/api/issue-key',
    method: 'POST',
    body: data,
  });
};

export interface IssueApiKeyResponse {
    createdAt: string;
    expiresAt: string | null;
    id: string;
    status: string;
    updatedAt: string;
}