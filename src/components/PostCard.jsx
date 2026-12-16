function PostCard({ post, onLike }) {
  console.log("Render PostCard:", post.id);
  const initial = post.author.trim().charAt(0).toUpperCase();

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="post-author">
          <span className="post-avatar" aria-hidden="true">{initial}</span>
          <strong>{post.author}</strong>
        </div>
        <span className="post-time">{post.time}</span>
      </div>
      <p className="post-content">{post.content}</p>
      <div className="post-actions">
        <span className="post-likes">❤️ {post.likes} lượt thích</span>
        <button className="like-btn" onClick={() => onLike(post.id)}>
          👍 Thích
        </button>
      </div>
    </article>
  );
}
export default PostCard;
