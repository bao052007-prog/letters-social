import { useState } from "react";

function CreatePostForm({ onAddPost }) {
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) return;

    const trimmedAuthor = author.trim() || "Bạn";
    onAddPost(trimmedAuthor, trimmedContent);
    setAuthor("");
    setContent("");
  }

  return (
    <form className="create-post-form" onSubmit={handleSubmit}>
      <h3>Đăng bài viết mới</h3>
      <input
        type="text"
        className="form-input"
        placeholder="Tên của bạn (mặc định: Bạn)"
        value={author}
        onChange={(e) => setAuthor(e.target.value)}
      />
      <textarea
        className="form-textarea"
        rows={3}
        placeholder="Bạn đang nghĩ gì thế?"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        required
      />
      <div className="form-actions">
        <button type="submit" disabled={!content.trim()}>
          Đăng bài
        </button>
      </div>
    </form>
  );
}

export default CreatePostForm;
