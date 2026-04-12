import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";
import type {
  AuthResponse,
  LoginPayload,
  RegisterPayload,
} from "./auth.service";
import { clearAuthSession } from "./auth.service";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  "https://appifylab-assignment-aw2s-ohpj1z7aa.vercel.app";

type ApiErrorBody = {
  message?: string | string[];
};

export interface CurrentUserResponse {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
}

export interface LogoutResponse {
  message: string;
}

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === "object" && error !== null && "status" in error;
}

function hasMessageField(data: unknown): data is ApiErrorBody {
  return typeof data === "object" && data !== null && "message" in data;
}

export function getAuthApiErrorMessage(error: unknown): string {
  if (isFetchBaseQueryError(error) && hasMessageField(error.data)) {
    const { message } = error.data;

    if (Array.isArray(message)) {
      return message.join(", ");
    }

    if (typeof message === "string" && message.length > 0) {
      return message;
    }
  }

  const serializedError = error as SerializedError;
  if (
    typeof serializedError?.message === "string" &&
    serializedError.message.length > 0
  ) {
    return serializedError.message;
  }

  return "Something went wrong. Please try again.";
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
  prepareHeaders: (headers) => {
    headers.set("Content-Type", "application/json");

    return headers;
  },
});

const baseQueryWithAuthRedirect: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  const url = typeof args === "string" ? args : args.url;
  const isPublicAuthEndpoint =
    url === "/auth/login" || url === "/auth/register";

  if (result.error?.status === 401 && !isPublicAuthEndpoint) {
    clearAuthSession();
    if (window.location.pathname !== "/login") {
      window.location.replace("/login");
    }
  }

  return result;
};

export const authApi = createApi({
  reducerPath: "authApi",
  baseQuery: baseQueryWithAuthRedirect,
  endpoints: (builder) => ({
    login: builder.mutation<AuthResponse, LoginPayload>({
      query: (payload) => ({
        url: "/auth/login",
        method: "POST",
        body: payload,
      }),
    }),
    register: builder.mutation<AuthResponse, RegisterPayload>({
      query: (payload) => ({
        url: "/auth/register",
        method: "POST",
        body: payload,
      }),
    }),
    getCurrentUser: builder.query<CurrentUserResponse, void>({
      query: () => ({
        url: "/users/me",
        method: "GET",
      }),
    }),
    logout: builder.mutation<LogoutResponse, void>({
      query: () => ({
        url: "/auth/logout",
        method: "POST",
      }),
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetCurrentUserQuery,
  useLogoutMutation,
} = authApi;
