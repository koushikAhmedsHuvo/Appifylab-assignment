import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type {
  BaseQueryFn,
  FetchArgs,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";
import { clearAuthSession } from "../../auth/services/auth.service";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ??
  "https://appifylab-assignment-aw2s-ohpj1z7aa.vercel.app";

export interface CreatePostPayload {
  content: string;
  imageFile?: File;
  mediaId?: string;
  visibility?: "PUBLIC" | "PRIVATE";
}

export interface CreatePostResponse {
  id: string;
  content: string;
  imageUrl: string | null;
  visibility: "PUBLIC" | "PRIVATE";
  createdAt: string;
  reactionCount?: number;
  commentCount?: number;
  shareCount?: number;
  author: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    createdAt: string;
  };
}

export type FeedPost = CreatePostResponse;

export interface FeedPageResponse {
  items: FeedPost[];
  nextCursor: string | null;
}

export interface PostCommentAuthor {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  createdAt: string;
}

export interface PostComment {
  id: string;
  content: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  createdAt: string;
  author: PostCommentAuthor;
  replies: PostComment[];
}

export interface CreateCommentPayload {
  postId: string;
  content: string;
  parentId?: string;
}

export type ReactionValue =
  | "LIKE"
  | "LOVE"
  | "CARE"
  | "HAHA"
  | "WOW"
  | "SAD"
  | "ANGRY";

export interface MyReactionRecord {
  targetId: string;
  reactionType: ReactionValue;
}

export interface ReactionCountRecord {
  targetId: string;
  reactionType: ReactionValue;
  count: number;
}

export interface PostReactorRecord {
  userId: string;
  firstName: string;
  lastName: string;
  reactionType: ReactionValue;
  createdAt: string;
}

export interface ToggleReactionPayload {
  targetId: string;
  reactionType: ReactionValue;
}

export interface ToggleReactionResponse {
  reacted: boolean;
  reactionType: ReactionValue | null;
}

export interface CreateImageUploadSessionPayload {
  purpose?: "post" | "comment";
}

export interface CreateImageUploadSessionResponse {
  mediaId: string;
  uploadUrl: string;
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
}

export interface FinalizeImageUploadPayload {
  mediaId: string;
}

export interface FinalizeImageUploadResponse {
  id: string;
  secureUrl: string;
  format: string | null;
  bytes: number | null;
  width: number | null;
  height: number | null;
  status: "READY" | "PENDING" | "FAILED";
}

type ApiErrorBody = {
  message?: string | string[];
};

function isFetchBaseQueryError(error: unknown): error is FetchBaseQueryError {
  return typeof error === "object" && error !== null && "status" in error;
}

function hasMessageField(data: unknown): data is ApiErrorBody {
  return typeof data === "object" && data !== null && "message" in data;
}

export function getPostApiErrorMessage(error: unknown): string {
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
    if (serializedError.message === "Failed to fetch") {
      return "Cannot connect to backend server. Please check the backend is running.";
    }

    return serializedError.message;
  }

  return "Something went wrong. Please try again.";
}

const rawBaseQuery = fetchBaseQuery({
  baseUrl: API_BASE_URL,
  credentials: "include",
});

const baseQueryWithAuthRedirect: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  if (result.error?.status === 401) {
    clearAuthSession();
    if (window.location.pathname !== "/login") {
      window.location.replace("/login");
    }
  }

  return result;
};

export const postApi = createApi({
  reducerPath: "postApi",
  tagTypes: ["Posts", "Comments", "Reactions"],
  baseQuery: baseQueryWithAuthRedirect,
  endpoints: (builder) => ({
    getPosts: builder.query<
      FeedPageResponse,
      { limit?: number; cursor?: string } | void
    >({
      query: (params) => ({
        url: "/posts",
        method: "GET",
        params: {
          limit: params?.limit ?? 20,
          ...(params?.cursor ? { cursor: params.cursor } : {}),
        },
      }),
      providesTags: (result) => {
        if (!result?.items) {
          return [{ type: "Posts", id: "LIST" }];
        }

        return [
          { type: "Posts", id: "LIST" },
          ...result.items.map((post) => ({
            type: "Posts" as const,
            id: post.id,
          })),
        ];
      },
    }),
    createPost: builder.mutation<CreatePostResponse, CreatePostPayload>({
      query: (payload) => {
        const formData = new FormData();
        formData.append("content", payload.content);

        if (payload.visibility) {
          formData.append("visibility", payload.visibility);
        }

        if (payload.mediaId) {
          formData.append("mediaId", payload.mediaId);
        }

        if (payload.imageFile) {
          formData.append("image", payload.imageFile);
        }

        return {
          url: "/posts",
          method: "POST",
          body: formData,
        };
      },
      invalidatesTags: [{ type: "Posts", id: "LIST" }],
    }),
    createImageUploadSession: builder.mutation<
      CreateImageUploadSessionResponse,
      CreateImageUploadSessionPayload | void
    >({
      query: (payload) => ({
        url: "/uploads/image/session",
        method: "POST",
        body: payload ?? {},
      }),
    }),
    finalizeImageUpload: builder.mutation<
      FinalizeImageUploadResponse,
      FinalizeImageUploadPayload
    >({
      query: (payload) => ({
        url: "/uploads/image/finalize",
        method: "POST",
        body: payload,
      }),
    }),
    getCommentsByPost: builder.query<PostComment[], string>({
      query: (postId) => ({
        url: `/comments/${postId}`,
        method: "GET",
      }),
      providesTags: (_result, _error, postId) => [
        { type: "Comments", id: postId },
      ],
    }),
    createComment: builder.mutation<PostComment, CreateCommentPayload>({
      query: (payload) => ({
        url: "/comments",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: (_result, _error, payload) => [
        { type: "Comments", id: payload.postId },
        { type: "Posts", id: "LIST" },
        { type: "Posts", id: payload.postId },
      ],
    }),
    getMyPostReactions: builder.query<MyReactionRecord[], string[]>({
      query: (postIds) => ({
        url: "/likes/my-reactions",
        method: "GET",
        params: {
          targetType: "POST",
          targetIds: postIds.join(","),
        },
      }),
      providesTags: (result) => {
        if (!result) {
          return [{ type: "Reactions", id: "LIST" }];
        }

        return [
          { type: "Reactions", id: "LIST" },
          ...result.map((reaction) => ({
            type: "Reactions" as const,
            id: reaction.targetId,
          })),
        ];
      },
    }),
    getMyCommentReactions: builder.query<MyReactionRecord[], string[]>({
      query: (commentIds) => ({
        url: "/likes/my-reactions",
        method: "GET",
        params: {
          targetType: "COMMENT",
          targetIds: commentIds.join(","),
        },
      }),
      providesTags: (result) => {
        if (!result) {
          return [{ type: "Reactions", id: "LIST" }];
        }

        return [
          { type: "Reactions", id: "LIST" },
          ...result.map((reaction) => ({
            type: "Reactions" as const,
            id: reaction.targetId,
          })),
        ];
      },
    }),
    getCommentReactionCounts: builder.query<ReactionCountRecord[], string[]>({
      query: (commentIds) => ({
        url: "/likes/counts",
        method: "GET",
        params: {
          targetType: "COMMENT",
          targetIds: commentIds.join(","),
        },
      }),
      providesTags: (result) => {
        if (!result) {
          return [{ type: "Reactions", id: "LIST" }];
        }

        return [
          { type: "Reactions", id: "LIST" },
          ...result.map((reaction) => ({
            type: "Reactions" as const,
            id: reaction.targetId,
          })),
        ];
      },
    }),
    getPostReactors: builder.query<PostReactorRecord[], string>({
      query: (postId) => ({
        url: "/likes/users",
        method: "GET",
        params: {
          targetType: "POST",
          targetId: postId,
        },
      }),
      providesTags: (_result, _error, postId) => [
        { type: "Reactions", id: postId },
      ],
    }),
    togglePostReaction: builder.mutation<
      ToggleReactionResponse,
      ToggleReactionPayload
    >({
      query: (payload) => ({
        url: "/likes/toggle",
        method: "POST",
        body: {
          targetId: payload.targetId,
          targetType: "POST",
          reactionType: payload.reactionType,
        },
      }),
      invalidatesTags: (_result, _error, payload) => [
        { type: "Posts", id: "LIST" },
        { type: "Posts", id: payload.targetId },
        { type: "Reactions", id: "LIST" },
        { type: "Reactions", id: payload.targetId },
      ],
    }),
    toggleCommentReaction: builder.mutation<
      ToggleReactionResponse,
      ToggleReactionPayload
    >({
      query: (payload) => ({
        url: "/likes/toggle",
        method: "POST",
        body: {
          targetId: payload.targetId,
          targetType: "COMMENT",
          reactionType: payload.reactionType,
        },
      }),
      invalidatesTags: (_result, _error, payload) => [
        { type: "Comments", id: "LIST" },
        { type: "Reactions", id: "LIST" },
        { type: "Reactions", id: payload.targetId },
      ],
    }),
  }),
});

export const {
  useGetPostsQuery,
  useCreatePostMutation,
  useCreateImageUploadSessionMutation,
  useFinalizeImageUploadMutation,
  useGetCommentsByPostQuery,
  useCreateCommentMutation,
  useGetMyPostReactionsQuery,
  useGetMyCommentReactionsQuery,
  useGetCommentReactionCountsQuery,
  useGetPostReactorsQuery,
  useTogglePostReactionMutation,
  useToggleCommentReactionMutation,
} = postApi;
