// lib/apis/user.ts

import { http } from "@/lib/http";

export const createUser = async <T>(data: any, apiKey: string) => {
  return http<T>({
    url: '/api/user',
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
    },
    body: data,
  });
};

export interface CreateUserResponse {
  id: string;
  apiKey: string;
  organizationId: string;
  affiliation: string;
  createdAt: string;
  updatedAt: string;
  userIdentity?: {
    identity: {
      credentials: {
        certificate: string;
        privateKey: string;
      }
    }
  }
}