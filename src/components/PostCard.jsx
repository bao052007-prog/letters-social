import { useState } from "react";

function PostCard({ post, onLike, onDelete, onAddComment }) {
  console.log("Render PostCard:", post.id);
  const [commentAuthor, setCommentAuthor] = useState("");
  const [commentText, setCommentText] = useState("");
  const [imgError, setImgError] = useState(false);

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
          <strong>{post.author}</strong>
        </div>
        <div className="post-meta-right">
          <span className="post-time">{post.time}</span>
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

      <p className="post-content">{post.content}</p>

      <div className="post-actions">
        <div className="post-stats">
          <span className="post-likes">❤️ {post.likes} lượt thích</span>
          <span className="post-comments-count">💬 {comments.length} bình luận</span>
        </div>
        <button
          type="button"
          className={`like-btn ${post.liked ? "liked" : ""}`}
          onClick={() => onLike(post.id)}
        >
          {post.liked ? "❤️ Đã thích" : "🤍 Thích"}
        </button>
      </div>

      <div className="comments-section">
        {comments.length > 0 && (
          <ul className="comments-list">
            {comments.map(comment => (
              <li key={comment.id} className="comment-item">
                <div className="comment-header">
                  <strong>{comment.author}</strong>
                  <span className="comment-time">{comment.time}</span>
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
