export interface TokenPayload {
  id: string;
  email: string;
  storeId?: string | null;
  iat?: number;
  exp?: number;
}

export type MaybeTokenPayload = TokenPayload | null;
