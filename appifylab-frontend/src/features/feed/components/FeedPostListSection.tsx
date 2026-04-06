import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import {
  useCreateImageUploadSessionMutation,
  getPostApiErrorMessage,
  type FeedPost,
  type PostComment,
  type ReactionValue,
  useCreateCommentMutation,
  useGetCommentReactionCountsQuery,
  useFinalizeImageUploadMutation,
  useGetCommentsByPostQuery,
  useGetPostReactorsQuery,
  useGetMyCommentReactionsQuery,
  useGetMyPostReactionsQuery,
  useGetPostsQuery,
  useToggleCommentReactionMutation,
  useTogglePostReactionMutation,
} from "../../post/services/post.api";
import { uploadImageToCloudinaryDirect } from "../../post/services/media-upload";
import "./FeedPostListSection.css";

const REACTIONS: Array<{ value: ReactionValue; label: string; emoji: string }> =
  [
    { value: "LIKE", label: "Like", emoji: "👍" },
    { value: "LOVE", label: "Love", emoji: "❤️" },
    { value: "CARE", label: "Care", emoji: "🤗" },
    { value: "HAHA", label: "Haha", emoji: "😆" },
    { value: "WOW", label: "Wow", emoji: "😮" },
    { value: "SAD", label: "Sad", emoji: "😢" },
    { value: "ANGRY", label: "Angry", emoji: "😡" },
  ];

function formatRelativeTime(dateString: string): string {
  const now = Date.now();
  const target = new Date(dateString).getTime();
  const diffMs = Math.max(0, now - target);

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) {
    return "Just now";
  }

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

function formatCompactRelativeTime(dateString: string): string {
  const now = Date.now();
  const target = new Date(dateString).getTime();
  const diffMs = Math.max(0, now - target);

  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) {
    return "1m";
  }

  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h`;
  }

  const days = Math.floor(hours / 24);
  return `${days}d`;
}

function getAuthorDisplayName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim() || "User";
}

function getCommentCount(comments: PostComment[]): number {
  let total = 0;

  for (const comment of comments) {
    total += 1;
    if (comment.replies.length > 0) {
      total += getCommentCount(comment.replies);
    }
  }

  return total;
}

function collectCommentIds(comments: PostComment[]): string[] {
  const ids: string[] = [];

  function walk(nodes: PostComment[]) {
    for (const node of nodes) {
      ids.push(node.id);
      if (node.replies.length > 0) {
        walk(node.replies);
      }
    }
  }

  walk(comments);
  return ids;
}

function extractCommentTextAndImage(content: string): {
  text: string;
  imageUrl: string | null;
} {
  const urlMatches = content.match(/https?:\/\/\S+/g) ?? [];
  const imageUrlCandidate =
    [...urlMatches]
      .reverse()
      .find(
        (url) =>
          /\.(png|jpe?g|gif|webp)(\?|$)/i.test(url) ||
          url.includes("/image/upload/"),
      ) ?? null;

  if (!imageUrlCandidate) {
    return {
      text: content,
      imageUrl: null,
    };
  }

  const text = content.replace(imageUrlCandidate, "").trim();
  return {
    text,
    imageUrl: imageUrlCandidate,
  };
}

function buildCommentContent(text: string, imageUrl: string | null): string {
  const trimmedText = text.trim();
  if (trimmedText && imageUrl) {
    return `${trimmedText}\n${imageUrl}`;
  }

  if (trimmedText) {
    return trimmedText;
  }

  return imageUrl ?? "";
}

type CommentThreadItemProps = {
  comment: PostComment;
  depth: number;
  openReplyId: string | null;
  replyDraftByCommentId: Record<string, string>;
  selectedReactionByCommentId: Record<string, ReactionValue | undefined>;
  serverReactionByCommentId: Record<string, ReactionValue>;
  isReactingByCommentId: Record<string, boolean>;
  reactionSummaryByCommentId: Record<
    string,
    { total: number; types: ReactionValue[] }
  >;
  hoveredReactionCommentId: string | null;
  isSubmittingReply: boolean;
  onOpenCommentReactionPicker: (commentId: string) => void;
  onCloseCommentReactionPickerWithDelay: (commentId: string) => void;
  onSelectCommentReaction: (
    commentId: string,
    reactionValue: ReactionValue,
  ) => Promise<void>;
  onToggleReply: (commentId: string) => void;
  onReplyDraftChange: (commentId: string, value: string) => void;
  onReplySubmit: (commentId: string) => Promise<void>;
};

function CommentThreadItem({
  comment,
  depth,
  openReplyId,
  replyDraftByCommentId,
  selectedReactionByCommentId,
  serverReactionByCommentId,
  isReactingByCommentId,
  reactionSummaryByCommentId,
  hoveredReactionCommentId,
  isSubmittingReply,
  onOpenCommentReactionPicker,
  onCloseCommentReactionPickerWithDelay,
  onSelectCommentReaction,
  onToggleReply,
  onReplyDraftChange,
  onReplySubmit,
}: CommentThreadItemProps) {
  const isReplyOpen = openReplyId === comment.id;
  const replyDraft = replyDraftByCommentId[comment.id] ?? "";
  const { text, imageUrl } = extractCommentTextAndImage(comment.content);
  const isNestedReply = depth > 0;
  const selectedReaction = Object.prototype.hasOwnProperty.call(
    selectedReactionByCommentId,
    comment.id,
  )
    ? selectedReactionByCommentId[comment.id]
    : serverReactionByCommentId[comment.id];
  const selectedReactionOption = REACTIONS.find(
    (reaction) => reaction.value === selectedReaction,
  );
  const isLiked = Boolean(selectedReactionOption);
  const isReacting = Boolean(isReactingByCommentId[comment.id]);
  const reactionSummary = reactionSummaryByCommentId[comment.id];
  const reactionTotal = reactionSummary?.total ?? 0;
  const displayReactionCount = isLiked
    ? Math.max(1, reactionTotal)
    : reactionTotal;
  const displayedReactionTypes = reactionSummary?.types ?? [];

  return (
    <div
      className={
        isNestedReply
          ? "feed-comment-thread feed-comment-thread-reply"
          : "feed-comment-thread"
      }
      style={{ marginLeft: `${Math.min(depth, 2) * 26}px` }}
    >
      <div className="feed-comment-row">
        <img
          src="/assets/images/comment_img.png"
          alt="Comment profile"
          className="feed-comment-thread-avatar"
        />

        <div className="feed-comment-content">
          <div className="feed-comment-bubble">
            <strong className="feed-comment-author">
              {getAuthorDisplayName(
                comment.author.firstName,
                comment.author.lastName,
              )}
            </strong>
            {text ? <p className="feed-comment-text">{text}</p> : null}
          </div>

          {imageUrl ? (
            <div className="feed-comment-image-block">
              <img
                src={imageUrl}
                alt="Comment attachment"
                className="feed-comment-image"
              />
            </div>
          ) : null}

          <div className="feed-comment-meta-row">
            <div
              style={{ position: "relative" }}
              onMouseEnter={() => onOpenCommentReactionPicker(comment.id)}
              onMouseLeave={() =>
                onCloseCommentReactionPickerWithDelay(comment.id)
              }
            >
              <button
                type="button"
                className={
                  isLiked
                    ? "feed-comment-link feed-comment-link-active"
                    : "feed-comment-link"
                }
                onClick={() => {
                  void onSelectCommentReaction(
                    comment.id,
                    selectedReaction ?? "LIKE",
                  );
                }}
                disabled={isReacting}
              >
                {isLiked ? "Liked" : "Like"}
              </button>

              {hoveredReactionCommentId === comment.id ? (
                <div
                  style={{
                    position: "absolute",
                    bottom: "calc(100% + 6px)",
                    left: "-2px",
                    background: "#fff",
                    borderRadius: "999px",
                    boxShadow: "0 8px 20px rgba(17,32,50,0.18)",
                    padding: "6px 8px",
                    display: "flex",
                    gap: "6px",
                    zIndex: 5,
                  }}
                >
                  {REACTIONS.map((reaction) => (
                    <button
                      key={reaction.value}
                      type="button"
                      title={reaction.label}
                      aria-label={reaction.label}
                      onClick={() => {
                        void onSelectCommentReaction(
                          comment.id,
                          reaction.value,
                        );
                      }}
                      disabled={isReacting}
                      style={{
                        width: "30px",
                        height: "30px",
                        borderRadius: "50%",
                        border: 0,
                        background: "transparent",
                        fontSize: "18px",
                        lineHeight: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {reaction.emoji}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => onToggleReply(comment.id)}
              className="feed-comment-link"
            >
              Reply
            </button>
            <button type="button" className="feed-comment-link">
              Share
            </button>
            <span className="feed-comment-time">
              {formatCompactRelativeTime(comment.createdAt)}
            </span>
          </div>

          {displayReactionCount > 0 ? (
            <div className="feed-comment-reaction-side">
              <span
                className="feed-comment-reaction-icons"
                aria-label={`${displayReactionCount} reactions`}
              >
                {displayedReactionTypes.map((reactionType, index) => {
                  const reactionEmoji =
                    REACTIONS.find(
                      (reaction) => reaction.value === reactionType,
                    )?.emoji ?? "👍";
                  return (
                    <span
                      key={`${comment.id}-${reactionType}`}
                      className={
                        index === 0
                          ? "feed-comment-reaction-icon"
                          : "feed-comment-reaction-icon feed-comment-reaction-icon-overlap"
                      }
                    >
                      {reactionEmoji}
                    </span>
                  );
                })}
              </span>
            </div>
          ) : null}

          {isReplyOpen ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void onReplySubmit(comment.id);
              }}
              className="feed-comment-reply-form"
            >
              <img
                src="/assets/images/comment_img.png"
                alt="Reply profile"
                className="feed-comment-composer-avatar feed-comment-avatar-small"
              />
              <input
                type="text"
                className="feed-comment-composer-input"
                placeholder="Write a comment"
                value={replyDraft}
                onChange={(event) =>
                  onReplyDraftChange(comment.id, event.target.value)
                }
                disabled={isSubmittingReply}
              />
              <button
                type="button"
                className="feed-comment-icon-btn"
                aria-label="Voice comment"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    d="M12 3v10"
                  />
                  <rect
                    x="8"
                    y="2"
                    width="8"
                    height="14"
                    rx="4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    d="M5 11a7 7 0 0014 0M12 18v3M9 21h6"
                  />
                </svg>
              </button>
              <button
                type="button"
                className="feed-comment-icon-btn"
                aria-label="Add image"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="18"
                  height="18"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="16"
                    rx="4"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <circle
                    cx="9"
                    cy="10"
                    r="2"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  />
                  <path
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M21 16l-5.5-5.5L8 18"
                  />
                </svg>
              </button>
              <button
                type="submit"
                className="feed-hidden-submit"
                disabled={isSubmittingReply || replyDraft.trim().length === 0}
              >
                Reply
              </button>
            </form>
          ) : null}
        </div>
      </div>

      {comment.replies.map((reply) => (
        <CommentThreadItem
          key={reply.id}
          comment={reply}
          depth={depth + 1}
          openReplyId={openReplyId}
          replyDraftByCommentId={replyDraftByCommentId}
          selectedReactionByCommentId={selectedReactionByCommentId}
          serverReactionByCommentId={serverReactionByCommentId}
          isReactingByCommentId={isReactingByCommentId}
          reactionSummaryByCommentId={reactionSummaryByCommentId}
          hoveredReactionCommentId={hoveredReactionCommentId}
          isSubmittingReply={isSubmittingReply}
          onOpenCommentReactionPicker={onOpenCommentReactionPicker}
          onCloseCommentReactionPickerWithDelay={
            onCloseCommentReactionPickerWithDelay
          }
          onSelectCommentReaction={onSelectCommentReaction}
          onToggleReply={onToggleReply}
          onReplyDraftChange={onReplyDraftChange}
          onReplySubmit={onReplySubmit}
        />
      ))}
    </div>
  );
}

type FeedPostCardProps = {
  post: FeedPost;
  selectedReactionByPostId: Record<string, ReactionValue | undefined>;
  serverReactionByPostId: Record<string, ReactionValue>;
  isReacting: boolean;
  hoveredReactionPostId: string | null;
  onOpenReactionPicker: (postId: string) => void;
  onCloseReactionPickerWithDelay: (postId: string) => void;
  onSelectReaction: (
    postId: string,
    reactionValue: ReactionValue,
  ) => Promise<void>;
};

function FeedPostCard({
  post,
  selectedReactionByPostId,
  serverReactionByPostId,
  isReacting,
  hoveredReactionPostId,
  onOpenReactionPicker,
  onCloseReactionPickerWithDelay,
  onSelectReaction,
}: FeedPostCardProps) {
  const authorName = getAuthorDisplayName(
    post.author.firstName,
    post.author.lastName,
  );
  const reactionCount = post.reactionCount ?? 0;
  const fallbackCommentCount = post.commentCount ?? 0;
  const shareCount = post.shareCount ?? 0;
  const selectedReaction = Object.prototype.hasOwnProperty.call(
    selectedReactionByPostId,
    post.id,
  )
    ? selectedReactionByPostId[post.id]
    : serverReactionByPostId[post.id];
  const selectedReactionOption = REACTIONS.find(
    (reaction) => reaction.value === selectedReaction,
  );
  const effectiveReactionCount = selectedReactionOption
    ? Math.max(1, reactionCount)
    : reactionCount;
  const reactionCountLabel =
    effectiveReactionCount > 9 ? "9+" : String(effectiveReactionCount);
  const reactionButtonLabel = selectedReactionOption?.label ?? "Like";
  const reactionButtonEmoji = selectedReactionOption?.emoji;

  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [isLikersHovered, setIsLikersHovered] = useState(false);
  const [commentDraft, setCommentDraft] = useState("");
  const [commentImageFile, setCommentImageFile] = useState<File | null>(null);
  const [commentImagePreviewUrl, setCommentImagePreviewUrl] = useState<
    string | null
  >(null);
  const [isUploadingCommentImage, setIsUploadingCommentImage] = useState(false);
  const [replyDraftByCommentId, setReplyDraftByCommentId] = useState<
    Record<string, string>
  >({});
  const [openReplyId, setOpenReplyId] = useState<string | null>(null);
  const [selectedReactionByCommentId, setSelectedReactionByCommentId] =
    useState<Record<string, ReactionValue | undefined>>({});
  const [isReactingByCommentId, setIsReactingByCommentId] = useState<
    Record<string, boolean>
  >({});
  const [hoveredReactionCommentId, setHoveredReactionCommentId] = useState<
    string | null
  >(null);
  const commentHoverCloseTimeoutRef = useRef<number | null>(null);
  const [showAllComments, setShowAllComments] = useState(false);
  const [isPostMenuOpen, setIsPostMenuOpen] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const postMenuRef = useRef<HTMLDivElement | null>(null);
  const commentImageInputRef = useRef<HTMLInputElement | null>(null);
  const likerHoverCloseTimeoutRef = useRef<number | null>(null);

  const {
    data: comments = [],
    isFetching: isFetchingComments,
    isError: isCommentsError,
  } = useGetCommentsByPostQuery(post.id, {
    skip: !isCommentsOpen,
  });

  const { data: fallbackComments = [] } = useGetCommentsByPostQuery(post.id, {
    // Some posts can have stale commentCount=0 from feed payload.
    // Probe real comments only when panel is closed and count is zero.
    skip: isCommentsOpen || fallbackCommentCount > 0,
  });

  const [createComment, { isLoading: isSubmittingComment }] =
    useCreateCommentMutation();
  const [createImageUploadSession] = useCreateImageUploadSessionMutation();
  const [finalizeImageUpload] = useFinalizeImageUploadMutation();

  const commentCount = isCommentsOpen
    ? getCommentCount(comments)
    : fallbackCommentCount > 0
      ? fallbackCommentCount
      : getCommentCount(fallbackComments);
  const commentIds = collectCommentIds(comments);
  const hiddenCommentsCount = Math.max(0, comments.length - 1);
  const visibleComments = showAllComments ? comments : comments.slice(-1);

  const { data: myCommentReactions = [] } = useGetMyCommentReactionsQuery(
    commentIds,
    {
      skip: !isCommentsOpen || commentIds.length === 0,
    },
  );

  const { data: commentReactionCounts = [] } = useGetCommentReactionCountsQuery(
    commentIds,
    {
      skip: !isCommentsOpen || commentIds.length === 0,
    },
  );

  const [toggleCommentReaction] = useToggleCommentReactionMutation();
  const {
    data: postReactors = [],
    isFetching: isFetchingPostReactors,
    isError: isPostReactorsError,
  } = useGetPostReactorsQuery(post.id, {
    skip: !isLikersHovered || effectiveReactionCount === 0,
  });

  function openLikersTooltip() {
    if (likerHoverCloseTimeoutRef.current) {
      window.clearTimeout(likerHoverCloseTimeoutRef.current);
      likerHoverCloseTimeoutRef.current = null;
    }

    setIsLikersHovered(true);
  }

  function closeLikersTooltipWithDelay() {
    if (likerHoverCloseTimeoutRef.current) {
      window.clearTimeout(likerHoverCloseTimeoutRef.current);
    }

    likerHoverCloseTimeoutRef.current = window.setTimeout(() => {
      setIsLikersHovered(false);
    }, 180);
  }

  const serverReactionByCommentId = myCommentReactions.reduce<
    Record<string, ReactionValue>
  >((acc, reaction) => {
    acc[reaction.targetId] = reaction.reactionType;
    return acc;
  }, {});

  const reactionSummaryByCommentId = commentReactionCounts.reduce<
    Record<string, { total: number; types: ReactionValue[] }>
  >((acc, reaction) => {
    if (!acc[reaction.targetId]) {
      acc[reaction.targetId] = {
        total: 0,
        types: [],
      };
    }

    acc[reaction.targetId].total += reaction.count;
    if (!acc[reaction.targetId].types.includes(reaction.reactionType)) {
      acc[reaction.targetId].types.push(reaction.reactionType);
    }

    return acc;
  }, {});

  for (const summary of Object.values(reactionSummaryByCommentId)) {
    summary.types.sort((left, right) => {
      const leftIndex = REACTIONS.findIndex(
        (reaction) => reaction.value === left,
      );
      const rightIndex = REACTIONS.findIndex(
        (reaction) => reaction.value === right,
      );
      return leftIndex - rightIndex;
    });
    if (summary.types.length > 3) {
      summary.types = summary.types.slice(0, 3);
    }
  }

  useEffect(() => {
    if (!commentImageFile) {
      setCommentImagePreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(commentImageFile);
    setCommentImagePreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [commentImageFile]);

  async function uploadCommentImage(file: File): Promise<string> {
    const uploadSession = await createImageUploadSession({
      purpose: "comment",
    }).unwrap();
    await uploadImageToCloudinaryDirect(uploadSession, file);
    const finalizedUpload = await finalizeImageUpload({
      mediaId: uploadSession.mediaId,
    }).unwrap();

    if (!finalizedUpload.secureUrl) {
      throw new Error("Image upload failed.");
    }

    return finalizedUpload.secureUrl;
  }

  async function submitComment() {
    const textContent = commentDraft.trim();
    if (!textContent && !commentImageFile) {
      return;
    }

    setCommentError(null);

    try {
      let imageUrl: string | null = null;
      if (commentImageFile) {
        setIsUploadingCommentImage(true);
        imageUrl = await uploadCommentImage(commentImageFile);
      }

      const content = buildCommentContent(textContent, imageUrl);
      await createComment({
        postId: post.id,
        content,
      }).unwrap();

      setCommentDraft("");
      setCommentImageFile(null);
    } catch (error) {
      setCommentError(getPostApiErrorMessage(error));
    } finally {
      setIsUploadingCommentImage(false);
    }
  }

  async function submitReply(parentId: string) {
    const content = (replyDraftByCommentId[parentId] ?? "").trim();
    if (!content) {
      return;
    }

    setCommentError(null);

    try {
      await createComment({
        postId: post.id,
        content,
        parentId,
      }).unwrap();

      setReplyDraftByCommentId((current) => ({
        ...current,
        [parentId]: "",
      }));
      setOpenReplyId(null);
    } catch (error) {
      setCommentError(getPostApiErrorMessage(error));
    }
  }

  function openCommentReactionPicker(commentId: string) {
    if (commentHoverCloseTimeoutRef.current) {
      window.clearTimeout(commentHoverCloseTimeoutRef.current);
      commentHoverCloseTimeoutRef.current = null;
    }

    setHoveredReactionCommentId(commentId);
  }

  function closeCommentReactionPickerWithDelay(commentId: string) {
    if (commentHoverCloseTimeoutRef.current) {
      window.clearTimeout(commentHoverCloseTimeoutRef.current);
    }

    commentHoverCloseTimeoutRef.current = window.setTimeout(() => {
      setHoveredReactionCommentId((current) =>
        current === commentId ? null : current,
      );
    }, 220);
  }

  async function handleSelectCommentReaction(
    commentId: string,
    reactionValue: ReactionValue,
  ): Promise<void> {
    if (isReactingByCommentId[commentId]) {
      return;
    }

    setHoveredReactionCommentId(null);

    setIsReactingByCommentId((current) => ({
      ...current,
      [commentId]: true,
    }));

    try {
      const currentReaction = Object.prototype.hasOwnProperty.call(
        selectedReactionByCommentId,
        commentId,
      )
        ? selectedReactionByCommentId[commentId]
        : serverReactionByCommentId[commentId];

      const result = await toggleCommentReaction({
        targetId: commentId,
        reactionType: reactionValue ?? currentReaction ?? "LIKE",
      }).unwrap();

      setSelectedReactionByCommentId((current) => ({
        ...current,
        [commentId]: result.reactionType ?? undefined,
      }));
    } catch (error) {
      toast.error(getPostApiErrorMessage(error));
    } finally {
      setIsReactingByCommentId((current) => ({
        ...current,
        [commentId]: false,
      }));
    }
  }

  useEffect(() => {
    if (!isPostMenuOpen) {
      return;
    }

    function onPointerDown(event: MouseEvent | TouchEvent) {
      const target = event.target;
      if (!(target instanceof Node)) {
        return;
      }

      if (postMenuRef.current?.contains(target)) {
        return;
      }

      setIsPostMenuOpen(false);
    }

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);

    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
    };
  }, [isPostMenuOpen]);

  return (
    <div
      key={post.id}
      className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16"
    >
      <div className="_feed_inner_timeline_content _padd_r24 _padd_l24">
        <div className="_feed_inner_timeline_post_top">
          <div className="_feed_inner_timeline_post_box">
            <div className="_feed_inner_timeline_post_box_image">
              <img
                src="/assets/images/post_img.png"
                alt="Post author"
                className="_post_img"
              />
            </div>
            <div className="_feed_inner_timeline_post_box_txt">
              <h4 className="_feed_inner_timeline_post_box_title">
                {authorName}
              </h4>
              <p className="_feed_inner_timeline_post_box_para">
                {formatRelativeTime(post.createdAt)} .{" "}
                <a href="#0">{post.visibility}</a>
              </p>
            </div>
          </div>

          <div
            className="_feed_inner_timeline_post_box_dropdown"
            ref={postMenuRef}
          >
            <div className="_feed_timeline_post_dropdown">
              <button
                type="button"
                className="_feed_timeline_post_dropdown_link"
                aria-label="Post options"
                onClick={() => setIsPostMenuOpen((current) => !current)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="4"
                  height="17"
                  fill="none"
                  viewBox="0 0 4 17"
                >
                  <circle cx="2" cy="2" r="2" fill="#C4C4C4" />
                  <circle cx="2" cy="8" r="2" fill="#C4C4C4" />
                  <circle cx="2" cy="15" r="2" fill="#C4C4C4" />
                </svg>
              </button>
            </div>

            <div
              className={
                isPostMenuOpen
                  ? "_feed_timeline_dropdown _timeline_dropdown show"
                  : "_feed_timeline_dropdown _timeline_dropdown"
              }
            >
              <ul className="_feed_timeline_dropdown_list">
                <li className="_feed_timeline_dropdown_item">
                  <button
                    type="button"
                    className="_feed_timeline_dropdown_link"
                    onClick={() => setIsPostMenuOpen(false)}
                  >
                    <span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        fill="none"
                        viewBox="0 0 18 18"
                      >
                        <path
                          stroke="#1890FF"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.2"
                          d="M14.25 15.75L9 12l-5.25 3.75v-12a1.5 1.5 0 011.5-1.5h7.5a1.5 1.5 0 011.5 1.5v12z"
                        />
                      </svg>
                    </span>
                    Save Post
                  </button>
                </li>
                <li className="_feed_timeline_dropdown_item">
                  <button
                    type="button"
                    className="_feed_timeline_dropdown_link"
                    onClick={() => setIsPostMenuOpen(false)}
                  >
                    <span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="22"
                        fill="none"
                        viewBox="0 0 20 22"
                      >
                        <path
                          fill="#377DFF"
                          fillRule="evenodd"
                          d="M7.547 19.55c.533.59 1.218.915 1.93.915.714 0 1.403-.324 1.938-.916a.777.777 0 011.09-.056c.318.284.344.77.058 1.084-.832.917-1.927 1.423-3.086 1.423h-.002c-1.155-.001-2.248-.506-3.077-1.424a.762.762 0 01.057-1.083.774.774 0 011.092.057zM9.527 0c4.58 0 7.657 3.543 7.657 6.85 0 1.702.436 2.424.899 3.19.457.754.976 1.612.976 3.233-.36 4.14-4.713 4.478-9.531 4.478-4.818 0-9.172-.337-9.528-4.413-.003-1.686.515-2.544.973-3.299l.161-.27c.398-.679.737-1.417.737-2.918C1.871 3.543 4.948 0 9.528 0zm0 1.535c-3.6 0-6.11 2.802-6.11 5.316 0 2.127-.595 3.11-1.12 3.978-.422.697-.755 1.247-.755 2.444.173 1.93 1.455 2.944 7.986 2.944 6.494 0 7.817-1.06 7.988-3.01-.003-1.13-.336-1.681-.757-2.378-.526-.868-1.12-1.851-1.12-3.978 0-2.514-2.51-5.316-6.111-5.316z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                    Turn On Notification
                  </button>
                </li>
                <li className="_feed_timeline_dropdown_item">
                  <button
                    type="button"
                    className="_feed_timeline_dropdown_link"
                    onClick={() => setIsPostMenuOpen(false)}
                  >
                    <span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        fill="none"
                        viewBox="0 0 18 18"
                      >
                        <path
                          stroke="#1890FF"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.2"
                          d="M14.25 2.25H3.75a1.5 1.5 0 00-1.5 1.5v10.5a1.5 1.5 0 001.5 1.5h10.5a1.5 1.5 0 001.5-1.5V3.75a1.5 1.5 0 00-1.5-1.5zM6.75 6.75l4.5 4.5M11.25 6.75l-4.5 4.5"
                        />
                      </svg>
                    </span>
                    Hide
                  </button>
                </li>
                <li className="_feed_timeline_dropdown_item">
                  <button
                    type="button"
                    className="_feed_timeline_dropdown_link"
                    onClick={() => setIsPostMenuOpen(false)}
                  >
                    <span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        fill="none"
                        viewBox="0 0 18 18"
                      >
                        <path
                          stroke="#1890FF"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.2"
                          d="M8.25 3H3a1.5 1.5 0 00-1.5 1.5V15A1.5 1.5 0 003 16.5h10.5A1.5 1.5 0 0015 15V9.75"
                        />
                        <path
                          stroke="#1890FF"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.2"
                          d="M13.875 1.875a1.591 1.591 0 112.25 2.25L9 11.25 6 12l.75-3 7.125-7.125z"
                        />
                      </svg>
                    </span>
                    Edit Post
                  </button>
                </li>
                <li className="_feed_timeline_dropdown_item">
                  <button
                    type="button"
                    className="_feed_timeline_dropdown_link"
                    onClick={() => setIsPostMenuOpen(false)}
                  >
                    <span>
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="18"
                        height="18"
                        fill="none"
                        viewBox="0 0 18 18"
                      >
                        <path
                          stroke="#1890FF"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="1.2"
                          d="M2.25 4.5h13.5M6 4.5V3a1.5 1.5 0 011.5-1.5h3A1.5 1.5 0 0112 3v1.5m2.25 0V15a1.5 1.5 0 01-1.5 1.5h-7.5a1.5 1.5 0 01-1.5-1.5V4.5h10.5zM7.5 8.25v4.5M10.5 8.25v4.5"
                        />
                      </svg>
                    </span>
                    Delete Post
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {post.content ? (
          <h4 className="_feed_inner_timeline_post_title">{post.content}</h4>
        ) : null}

        {post.imageUrl ? (
          <div className="_feed_inner_timeline_image">
            <img src={post.imageUrl} alt="Post media" className="_time_img" />
          </div>
        ) : null}
      </div>

      <div className="_feed_inner_timeline_total_reacts _padd_r24 _padd_l24 _mar_b26">
        <div className="_feed_inner_timeline_total_reacts_image">
          <img
            src="/assets/images/react_img1.png"
            alt="Reaction"
            className="_react_img1"
          />
          <img
            src="/assets/images/react_img2.png"
            alt="Reaction"
            className="_react_img"
          />
          <img
            src="/assets/images/react_img3.png"
            alt="Reaction"
            className="_react_img _rect_img_mbl_none"
          />
          <img
            src="/assets/images/react_img4.png"
            alt="Reaction"
            className="_react_img _rect_img_mbl_none"
          />
          <img
            src="/assets/images/react_img5.png"
            alt="Reaction"
            className="_react_img _rect_img_mbl_none"
          />
          <div
            className="feed-post-likes-hover-wrap"
            onMouseEnter={openLikersTooltip}
            onMouseLeave={closeLikersTooltipWithDelay}
          >
            <button
              type="button"
              className="feed-post-likes-count feed-post-likes-trigger"
              disabled={effectiveReactionCount === 0}
              aria-label={`Show users who reacted (${effectiveReactionCount})`}
              onFocus={openLikersTooltip}
              onBlur={closeLikersTooltipWithDelay}
            >
              {reactionCountLabel}
            </button>

            {isLikersHovered && effectiveReactionCount > 0 ? (
              <div
                className="feed-post-likers-tooltip"
                onMouseEnter={openLikersTooltip}
                onMouseLeave={closeLikersTooltipWithDelay}
              >
                <p className="feed-post-likers-tooltip-title">
                  People who reacted
                </p>

                {isFetchingPostReactors ? (
                  <p className="feed-post-likers-empty">Loading...</p>
                ) : null}

                {!isFetchingPostReactors && isPostReactorsError ? (
                  <p className="feed-post-likers-empty text-danger">
                    Unable to load users right now.
                  </p>
                ) : null}

                {!isFetchingPostReactors &&
                !isPostReactorsError &&
                postReactors.length === 0 ? (
                  <p className="feed-post-likers-empty">No reactions yet.</p>
                ) : null}

                {!isFetchingPostReactors && !isPostReactorsError
                  ? postReactors.slice(0, 10).map((reactor) => {
                      const reactionEmoji =
                        REACTIONS.find(
                          (reaction) => reaction.value === reactor.reactionType,
                        )?.emoji ?? "👍";

                      return (
                        <div
                          className="feed-post-liker-item"
                          key={`${post.id}-${reactor.userId}`}
                        >
                          <div className="feed-post-liker-user">
                            {reactor.firstName} {reactor.lastName}
                          </div>
                          <div className="feed-post-liker-reaction">
                            <span>{reactionEmoji}</span>
                            <span>
                              {REACTIONS.find(
                                (reaction) =>
                                  reaction.value === reactor.reactionType,
                              )?.label ?? "Like"}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  : null}

                {!isFetchingPostReactors &&
                !isPostReactorsError &&
                postReactors.length > 10 ? (
                  <p className="feed-post-likers-empty">
                    +{postReactors.length - 10} more
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
        <div className="_feed_inner_timeline_total_reacts_txt">
          <p className="_feed_inner_timeline_total_reacts_para1">
            <button
              type="button"
              onClick={() => setIsCommentsOpen((current) => !current)}
              style={{ border: 0, background: "transparent", padding: 0 }}
            >
              <span>{commentCount}</span> Comment
            </button>
          </p>
          <p className="_feed_inner_timeline_total_reacts_para2">
            <span>{shareCount}</span> Share
          </p>
        </div>
      </div>

      <div className="_feed_inner_timeline_reaction">
        <div
          className="_feed_inner_timeline_reaction_emoji _feed_reaction"
          style={{ position: "relative" }}
          onMouseEnter={() => onOpenReactionPicker(post.id)}
          onMouseLeave={() => onCloseReactionPickerWithDelay(post.id)}
        >
          <button
            type="button"
            className={
              selectedReaction
                ? "_feed_reaction _feed_reaction_active"
                : "_feed_reaction"
            }
            style={{ width: "100%" }}
            disabled={isReacting}
            onClick={() => {
              void onSelectReaction(post.id, selectedReaction ?? "LIKE");
            }}
          >
            <span className="_feed_inner_timeline_reaction_link">
              <span className="_feed_inner_timeline_reaction_content">
                {reactionButtonEmoji ? (
                  <span style={{ fontSize: "18px", lineHeight: 1 }}>
                    {reactionButtonEmoji}
                  </span>
                ) : (
                  <svg
                    className="_reaction_svg"
                    xmlns="http://www.w3.org/2000/svg"
                    width={18}
                    height={18}
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke="currentColor"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M14 9V5a3 3 0 0 0-3-3l-4 9v11h11.28a2 2 0 0 0 2-1.7l1.38-9a2 2 0 0 0-2-2.3zM7 22H4a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2h3"
                    />
                  </svg>
                )}
                {reactionButtonLabel}
              </span>
            </span>
          </button>

          {hoveredReactionPostId === post.id ? (
            <div
              style={{
                position: "absolute",
                bottom: "calc(100% + 4px)",
                left: "8px",
                background: "#fff",
                borderRadius: "999px",
                boxShadow: "0 8px 20px rgba(17,32,50,0.18)",
                padding: "6px 8px",
                display: "flex",
                gap: "6px",
                zIndex: 5,
              }}
            >
              {REACTIONS.map((reaction) => (
                <button
                  key={reaction.value}
                  type="button"
                  title={reaction.label}
                  aria-label={reaction.label}
                  onClick={() => {
                    void onSelectReaction(post.id, reaction.value);
                  }}
                  disabled={isReacting}
                  style={{
                    width: "32px",
                    height: "32px",
                    borderRadius: "50%",
                    border: 0,
                    background: "transparent",
                    fontSize: "20px",
                    lineHeight: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {reaction.emoji}
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <button
          type="button"
          className="_feed_inner_timeline_reaction_comment _feed_reaction"
          onClick={() => setIsCommentsOpen((current) => !current)}
        >
          <span className="_feed_inner_timeline_reaction_link">
            <span className="_feed_inner_timeline_reaction_content">
              <svg
                className="_reaction_svg"
                xmlns="http://www.w3.org/2000/svg"
                width={21}
                height={21}
                fill="none"
                viewBox="0 0 21 21"
              >
                <path
                  stroke="#000"
                  d="M1 10.5c0-.464 0-.696.009-.893A9 9 0 019.607 1.01C9.804 1 10.036 1 10.5 1v0c.464 0 .696 0 .893.009a9 9 0 018.598 8.598c.009.197.009.429.009.893v6.046c0 1.36 0 2.041-.317 2.535a2 2 0 01-.602.602c-.494.317-1.174.317-2.535.317H10.5c-.464 0-.696 0-.893-.009a9 9 0 01-8.598-8.598C1 11.196 1 10.964 1 10.5v0z"
                />
                <path
                  stroke="#000"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.938 9.313h7.125M10.5 14.063h3.563"
                />
              </svg>
              Comment
            </span>
          </span>
        </button>

        <button
          type="button"
          className="_feed_inner_timeline_reaction_share _feed_reaction"
        >
          <span className="_feed_inner_timeline_reaction_link">
            <span className="_feed_inner_timeline_reaction_content">
              <svg
                className="_reaction_svg"
                xmlns="http://www.w3.org/2000/svg"
                width={24}
                height={21}
                fill="none"
                viewBox="0 0 24 21"
              >
                <path
                  stroke="#000"
                  strokeLinejoin="round"
                  d="M23 10.5L12.917 1v5.429C3.267 6.429 1 13.258 1 20c2.785-3.52 5.248-5.429 11.917-5.429V20L23 10.5z"
                />
              </svg>
              Share
            </span>
          </span>
        </button>
      </div>

      {isCommentsOpen ? (
        <div className="_feed_inner_timeline_cooment_area">
          <div className="feed-comment-panel">
            <form
              className="feed-comment-composer"
              onSubmit={(event) => {
                event.preventDefault();
                void submitComment();
              }}
            >
              <input
                ref={commentImageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="d-none"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    setCommentImageFile(file);
                  }
                  event.target.value = "";
                }}
              />

              <div className="feed-comment-composer-input-wrap">
                <img
                  src="/assets/images/comment_img.png"
                  alt="Comment profile"
                  className="feed-comment-composer-avatar"
                />

                <input
                  type="text"
                  className="feed-comment-composer-input"
                  placeholder="Write a comment"
                  value={commentDraft}
                  onChange={(event) => setCommentDraft(event.target.value)}
                  disabled={isSubmittingComment}
                />

                <div className="feed-comment-composer-actions">
                  <button
                    type="button"
                    className="feed-comment-icon-btn"
                    aria-label="Voice comment"
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        d="M12 3v10"
                      />
                      <rect
                        x="8"
                        y="2"
                        width="8"
                        height="14"
                        rx="4"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        d="M5 11a7 7 0 0014 0M12 18v3M9 21h6"
                      />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="feed-comment-icon-btn"
                    aria-label="Add image"
                    onClick={() => commentImageInputRef.current?.click()}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="18"
                      height="18"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <rect
                        x="3"
                        y="4"
                        width="18"
                        height="16"
                        rx="4"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <circle
                        cx="9"
                        cy="10"
                        r="2"
                        stroke="currentColor"
                        strokeWidth="1.8"
                      />
                      <path
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M21 16l-5.5-5.5L8 18"
                      />
                    </svg>
                  </button>
                  <button
                    type="submit"
                    className="feed-hidden-submit"
                    disabled={
                      isSubmittingComment ||
                      isUploadingCommentImage ||
                      (commentDraft.trim().length === 0 && !commentImageFile)
                    }
                  >
                    Post
                  </button>
                </div>
              </div>
            </form>

            {commentImagePreviewUrl ? (
              <div className="feed-comment-image-preview-wrap">
                <img
                  src={commentImagePreviewUrl}
                  alt="Selected comment image"
                  className="feed-comment-image-preview"
                />
                <button
                  type="button"
                  className="feed-comment-image-remove"
                  aria-label="Remove selected image"
                  onClick={() => setCommentImageFile(null)}
                  disabled={isSubmittingComment || isUploadingCommentImage}
                >
                  x
                </button>
              </div>
            ) : null}

            {isUploadingCommentImage ? (
              <p
                className="_feed_inner_timeline_post_details_para"
                style={{ marginTop: "8px" }}
              >
                Uploading image...
              </p>
            ) : null}

            {commentError ? (
              <p className="text-danger" style={{ marginTop: "8px" }}>
                {commentError}
              </p>
            ) : null}

            {isFetchingComments ? (
              <p
                className="_feed_inner_timeline_post_details_para"
                style={{ marginTop: "10px" }}
              >
                Loading comments...
              </p>
            ) : null}

            {!isFetchingComments && isCommentsError ? (
              <p className="text-danger" style={{ marginTop: "10px" }}>
                Unable to load comments right now.
              </p>
            ) : null}

            {!isFetchingComments &&
            !isCommentsError &&
            hiddenCommentsCount > 0 &&
            !showAllComments ? (
              <button
                type="button"
                className="feed-comment-show-previous"
                onClick={() => setShowAllComments(true)}
              >
                View {hiddenCommentsCount} previous comment
                {hiddenCommentsCount === 1 ? "" : "s"}
              </button>
            ) : null}

            {!isFetchingComments && !isCommentsError
              ? visibleComments.map((comment) => (
                  <CommentThreadItem
                    key={comment.id}
                    comment={comment}
                    depth={0}
                    openReplyId={openReplyId}
                    replyDraftByCommentId={replyDraftByCommentId}
                    selectedReactionByCommentId={selectedReactionByCommentId}
                    serverReactionByCommentId={serverReactionByCommentId}
                    isReactingByCommentId={isReactingByCommentId}
                    reactionSummaryByCommentId={reactionSummaryByCommentId}
                    hoveredReactionCommentId={hoveredReactionCommentId}
                    isSubmittingReply={isSubmittingComment}
                    onOpenCommentReactionPicker={openCommentReactionPicker}
                    onCloseCommentReactionPickerWithDelay={
                      closeCommentReactionPickerWithDelay
                    }
                    onSelectCommentReaction={handleSelectCommentReaction}
                    onToggleReply={(commentId) => {
                      setOpenReplyId((current) =>
                        current === commentId ? null : commentId,
                      );
                    }}
                    onReplyDraftChange={(commentId, value) => {
                      setReplyDraftByCommentId((current) => ({
                        ...current,
                        [commentId]: value,
                      }));
                    }}
                    onReplySubmit={submitReply}
                  />
                ))
              : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function FeedPostListSection() {
  const {
    data: feedPage,
    isLoading,
    isError,
  } = useGetPostsQuery({ limit: 20 });
  const [hoveredReactionPostId, setHoveredReactionPostId] = useState<
    string | null
  >(null);
  const hoverCloseTimeoutRef = useRef<number | null>(null);
  const [selectedReactionByPostId, setSelectedReactionByPostId] = useState<
    Record<string, ReactionValue | undefined>
  >({});
  const [isReactingByPostId, setIsReactingByPostId] = useState<
    Record<string, boolean>
  >({});

  const posts = feedPage?.items ?? [];
  const postIds = posts.map((post) => post.id);

  const { data: myPostReactions = [] } = useGetMyPostReactionsQuery(postIds, {
    skip: postIds.length === 0,
  });

  const [togglePostReaction] = useTogglePostReactionMutation();

  const serverReactionByPostId = myPostReactions.reduce<
    Record<string, ReactionValue>
  >((acc, reaction) => {
    acc[reaction.targetId] = reaction.reactionType;
    return acc;
  }, {});

  function openReactionPicker(postId: string) {
    if (hoverCloseTimeoutRef.current) {
      window.clearTimeout(hoverCloseTimeoutRef.current);
      hoverCloseTimeoutRef.current = null;
    }

    setHoveredReactionPostId(postId);
  }

  function closeReactionPickerWithDelay(postId: string) {
    if (hoverCloseTimeoutRef.current) {
      window.clearTimeout(hoverCloseTimeoutRef.current);
    }

    hoverCloseTimeoutRef.current = window.setTimeout(() => {
      setHoveredReactionPostId((current) =>
        current === postId ? null : current,
      );
    }, 220);
  }

  async function handleSelectReaction(
    postId: string,
    reactionValue: ReactionValue,
  ): Promise<void> {
    if (isReactingByPostId[postId]) {
      return;
    }

    setHoveredReactionPostId(null);
    setIsReactingByPostId((current) => ({
      ...current,
      [postId]: true,
    }));

    try {
      const result = await togglePostReaction({
        targetId: postId,
        reactionType: reactionValue,
      }).unwrap();

      setSelectedReactionByPostId((current) => ({
        ...current,
        [postId]: result.reactionType ?? undefined,
      }));
    } catch (error) {
      toast.error(getPostApiErrorMessage(error));
    } finally {
      setIsReactingByPostId((current) => ({
        ...current,
        [postId]: false,
      }));
    }
  }

  if (isLoading) {
    return (
      <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16 _padd_r24 _padd_l24">
        <p className="_feed_inner_timeline_post_details_para">
          Loading posts...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16 _padd_r24 _padd_l24">
        <p className="text-danger">Unable to load posts right now.</p>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="_feed_inner_timeline_post_area _b_radious6 _padd_b24 _padd_t24 _mar_b16 _padd_r24 _padd_l24">
        <p className="_feed_inner_timeline_post_details_para">No posts yet.</p>
      </div>
    );
  }

  return (
    <>
      {posts.map((post) => (
        <FeedPostCard
          key={post.id}
          post={post}
          selectedReactionByPostId={selectedReactionByPostId}
          serverReactionByPostId={serverReactionByPostId}
          isReacting={Boolean(isReactingByPostId[post.id])}
          hoveredReactionPostId={hoveredReactionPostId}
          onOpenReactionPicker={openReactionPicker}
          onCloseReactionPickerWithDelay={closeReactionPickerWithDelay}
          onSelectReaction={handleSelectReaction}
        />
      ))}
    </>
  );
}
