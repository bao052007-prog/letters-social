import { useState } from "react";

const REACTIONS = [
  { emoji: "❤️", label: "Tim" },
  { emoji: "👍", label: "Thích" },
  { emoji: "😂", label: "Haha" },
  { emoji: "😮", label: "Wow" },
  { emoji: "😢", label: "Buồn" },
];

function PostCard({ post, onReact, onEdit, onDelete, onAddComment, onDeleteComment }) {
  console.log("Render PostCard:", post.id);
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentText, setCommentText] = useState("");
  const [imgError, setImgError] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(post.content);

  const initial = post.author.trim().charAt(0).toUpperCase();
  const comments = post.comments || [];
  const showAvatarImg = Boolean(post.avatar) && !imgError;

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
    <article className="post-card">
      <div className="post-meta">
        <div className="post-author">
          {showAvatarImg ? (
            <img
              className="post-avatar-img"
              src={post.avatar}
              alt={post.author}
              onError={() => setImgError(true)}
            />
          ) : (
            <span className="post-avatar" aria-hidden="true">{initial}</span>
          )}
          <div>
            <strong>{post.author}</strong>
            {post.edited && <span className="post-edited"> · đã chỉnh sửa</span>}
          </div>
        </div>
        <div className="post-meta-right">
          <span className="post-time">{post.time}</span>
          {!isEditing && (
            <button
              type="button"
              className="edit-btn"
              onClick={handleStartEdit}
              title="Chỉnh sửa bài viết"
            >
              ✏️ Sửa
            </button>
          )}
          <button
            type="button"
            className="delete-btn"
            onClick={() => onDelete(post.id)}
            title="Xóa bài viết"
          >
            🗑️ Xóa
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
        <p className="post-content">{post.content}</p>
      )}

      <div className="post-actions">
        <div className="post-stats">
          <span className="post-likes">
            {post.userReaction || "❤️"} {post.likes} cảm xúc
          </span>
          <span className="post-comments-count">💬 {comments.length} bình luận</span>
        </div>

        <div className="reaction-bar" role="group" aria-label="Thả cảm xúc">
          {REACTIONS.map(({ emoji, label }) => {
            const isActive = post.userReaction === emoji;
            return (
              <button
                key={emoji}
                type="button"
                className={`reaction-btn ${isActive ? "active" : ""}`}
                onClick={() => onReact(post.id, emoji)}
                title={isActive ? `Bỏ ${label}` : label}
                aria-pressed={isActive}
              >
                {emoji}
              </button>
            );
          })}
        </div>
      </div>

      <div className="comments-section">
        {comments.length > 0 && (
          <ul className="comments-list">
            {comments.map(comment => (
              <li key={comment.id} className="comment-item">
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
              </li>
            ))}
          </ul>
        )}

        <form className="comment-form" onSubmit={handleCommentSubmit}>
          <input
            type="text"
            className="comment-author-input"
            placeholder="Tên (mặc định: Bạn)"
            value={commentAuthor}
            onChange={(e) => setCommentAuthor(e.target.value)}
          />
          <input
            type="text"
            className="comment-text-input"
            placeholder="Viết bình luận..."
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
