import { useRef, useState } from "react";

function PostCard({
  post,
  onLike,
  onTogglePin,
  onToggleSave,
  onEdit,
  onDelete,
  onAddComment,
  onDeleteComment,
  onViewLocation,
  onPreviewImage,
  onShare,
}) {
  console.log("Render PostCard:", post.id);
  const [expanded, setExpanded] = useState(false);
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentText, setCommentText] = useState("");
  const [avatarError, setAvatarError] = useState(false);
  const [postImageError, setPostImageError] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);
  const commentInputRef = useRef(null);

  const isLongPost = post.content.length > 120;
  const initial = post.author.trim().charAt(0).toUpperCase();
  const comments = post.comments || [];
  const showAvatarImg = Boolean(post.avatar) && !avatarError;
  const showPostImage = Boolean(post.image) && !postImageError;

  function handleCommentSubmit(e) {
    e.preventDefault();
    const trimmedText = commentText.trim();
    if (!trimmedText) return;

    const trimmedAuthor = commentAuthor.trim() || "Bạn";
    onAddComment(post.id, trimmedAuthor, trimmedText);
    setCommentText("");
  }

  function handleStartEdit() {
    setEditText(post.content);
    setIsEditing(true);
  }

  function handleSaveEdit(e) {
    e.preventDefault();
    const trimmed = editText.trim();
    if (!trimmed) return;
    onEdit(post.id, trimmed);
    setIsEditing(false);
  }

  return (
    <article className={`post-card ${post.pinned ? "pinned" : ""}`}>
      <div className="post-meta">
        <div className="post-author">
          {showAvatarImg ? (
            <img
              className="post-avatar-img"
              src={post.avatar}
              alt={post.author}
              onError={() => setAvatarError(true)}
            />
          ) : (
            <span className="post-avatar" aria-hidden="true">{initial}</span>
          )}
          <div className="post-author-info">
            <div className="post-author-line">
              <strong>{post.author}</strong>
              {post.pinned && <span className="post-pinned-badge">📌 Đã ghim</span>}
            </div>
            <div className="post-submeta">
              <span>{post.time}</span>
              {post.topic && (
                <>
                  <span>·</span>
                  <span className="post-topic">{post.topic}</span>
                </>
              )}
              {post.edited && (
                <>
                  <span>·</span>
                  <span className="post-edited">đã chỉnh sửa</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="post-meta-right">
          <button
            type="button"
            className={`fb-subtle-btn ${post.pinned ? "active" : ""}`}
            onClick={() => onTogglePin(post.id)}
            title={post.pinned ? "Bỏ ghim bài viết" : "Ghim lên đầu"}
          >
            📌
          </button>
          {!isEditing && (
            <button
              type="button"
              className="fb-subtle-btn"
              onClick={handleStartEdit}
              title="Chỉnh sửa bài viết"
            >
              ✏️
            </button>
          )}
          <button
            type="button"
            className="fb-subtle-btn danger"
            onClick={() => onDelete(post.id)}
            title="Xóa bài viết"
          >
            🗑️
          </button>
        </div>
      </div>

      {isEditing ? (
        <form className="edit-post-form" onSubmit={handleSaveEdit}>
          <textarea
            className="form-textarea"
            rows={3}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            required
          />
          <div className="edit-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={() => setIsEditing(false)}
            >
              Hủy
            </button>
            <button type="submit" disabled={!editText.trim()}>
              Lưu
            </button>
          </div>
        </form>
      ) : (
        <div className="post-body">
          <p className="post-content">
            {expanded || !isLongPost
              ? post.content
              : post.content.slice(0, 120) + "..."}
          </p>
          {isLongPost && (
            <button
              type="button"
              className="expand-btn"
              onClick={() => setExpanded(v => !v)}
            >
              {expanded ? "Thu gọn" : "Xem thêm"}
            </button>
          )}
          {post.location && (
            <div>
              <button
                type="button"
                className="post-location-btn"
                onClick={() => onViewLocation?.(post.location)}
                title="Nhấn để xem trên bản đồ"
              >
                📍 Có vị trí đính kèm ({post.location.lat.toFixed(4)}, {post.location.lng.toFixed(4)}) · Xem bản đồ
              </button>
            </div>
          )}
          {showPostImage && (
            <div className="post-image-wrap">
              <img
                className="post-image clickable"
                src={post.image}
                alt={`Ảnh bài viết của ${post.author}`}
                onClick={() => onPreviewImage?.(post.image)}
                onError={() => setPostImageError(true)}
                title="Nhấn để phóng to ảnh"
              />
            </div>
          )}
        </div>
      )}

      <div className="fb-stats-row">
        <span className="fb-like-summary">
          <span className="fb-like-circle" aria-hidden="true">👍</span>
          {post.likes} lượt thích
        </span>
        <span className="fb-comment-summary">{comments.length} bình luận</span>
      </div>

      <div className="fb-action-bar">
        <button
          type="button"
          className={`fb-action-btn ${post.liked ? "liked" : ""}`}
          onClick={() => onLike(post.id)}
        >
          {post.liked ? "❤️ Đã thích" : "♡ Thích"} ({post.likes})
        </button>
        <button
          type="button"
          className="fb-action-btn"
          onClick={() => commentInputRef.current?.focus()}
        >
          💬 Bình luận
        </button>
        <button
          type="button"
          className="fb-action-btn"
          onClick={() => onShare?.(post)}
        >
          ↗️ Chia sẻ
        </button>
        <button
          type="button"
          className={`fb-action-btn ${post.saved ? "saved" : ""}`}
          onClick={() => onToggleSave?.(post.id)}
        >
          {post.saved ? "🔖 Đã lưu" : "🔖 Lưu"}
        </button>
      </div>

      <div className="comments-section">
        {comments.length > 0 && (
          <ul className="comments-list">
            {comments.map(comment => (
              <li key={comment.id} className="comment-item">
                <span className="comment-avatar" aria-hidden="true">
                  {comment.author.trim().charAt(0).toUpperCase()}
                </span>
                <div className="comment-bubble">
                  <div className="comment-header">
                    <strong>{comment.author}</strong>
                    <div className="comment-header-right">
                      <span className="comment-time">{comment.time}</span>
                      <button
                        type="button"
                        className="comment-delete-btn"
                        onClick={() => onDeleteComment(post.id, comment.id)}
                        title="Xóa bình luận"
                        aria-label="Xóa bình luận"
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                  <p className="comment-text">{comment.text}</p>
                </div>
              </li>
            ))}
          </ul>
        )}

        <form className="comment-form" onSubmit={handleCommentSubmit}>
          <input
            type="text"
            className="comment-author-input"
            placeholder="Tên (Bạn)"
            value={commentAuthor}
            onChange={(e) => setCommentAuthor(e.target.value)}
          />
          <input
            ref={commentInputRef}
            type="text"
            className="comment-text-input"
            placeholder="Viết bình luận công khai..."
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
          />
          <button type="submit" className="comment-submit-btn" disabled={!commentText.trim()}>
            Gửi
          </button>
        </form>
      </div>
    </article>
  );
}

export default PostCard;
