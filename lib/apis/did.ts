// lib/apis/did.ts

import { http } from "@/lib/http";

export const createDid = async <T>(data: any) => {
  return http<T>({
    url: '/did',
    method: 'POST',
    body: data,
  });
};

export type DidCreateResponse = {
  success: boolean;
  data: {
    did: string;
    didDocument: {
      id: string;
      controller: string;
      verificationMethod: Array<{
        id: string;
        type: string;
        controller: string;
        publicKeyMultibase: string;
      }>;
    };
  };
  timestamp: string;
};