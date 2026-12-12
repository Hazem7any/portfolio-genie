
export interface AccountUser {
  id: string;
  name: string;
  email: string;
  role?: "user" | "admin";
}

export interface AuthResponse {
  message?: string;
  user?: AccountUser;
  verificationRequired?: boolean;
  verificationEmailSent?: boolean;
}

export class AuthError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export async function authRequest(
  endpoint: string,
  method = "GET",
  body?: object
): Promise<AuthResponse> {
  let response: Response;

  try {
    response = await fetch(`/api/auth/${endpoint}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      ...(body ? {
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      } : {}),
    });
  } catch {
    throw new AuthError("NETWORK_ERROR", 0);
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || !data) {
    throw new AuthError(
      data?.error || "REQUEST_FAILED",
      response.status,
      data?.code
    );
  }

  return data;
}
