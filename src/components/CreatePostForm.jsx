import { useRef, useState } from "react";

function CreatePostForm({ onAddPost }) {
  const [author, setAuthor] = useState("");
  const [avatar, setAvatar] = useState("");
  const [content, setContent] = useState("");
  const fileInputRef = useRef(null);

  const previewInitial = (author.trim() || "Bạn").charAt(0).toUpperCase();

  function handleFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  function handleClearAvatar() {
    setAvatar("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) return;

    const trimmedAuthor = author.trim() || "Bạn";
    onAddPost(trimmedAuthor, trimmedContent, avatar.trim());
    setAuthor("");
    setContent("");
    handleClearAvatar();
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

      <div className="avatar-picker-row">
        {avatar ? (
          <img className="avatar-preview-img" src={avatar} alt="Avatar xem trước" />
        ) : (
          <span className="post-avatar" aria-hidden="true">{previewInitial}</span>
        )}

        <label className="avatar-upload-btn">
          📷 Chọn ảnh avatar
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            hidden
          />
        </label>

        <input
          type="url"
          className="form-input avatar-url-input"
          placeholder="Hoặc dán link ảnh avatar..."
          value={avatar.startsWith("data:") ? "" : avatar}
          onChange={(e) => setAvatar(e.target.value)}
        />

        {avatar && (
          <button
            type="button"
            className="avatar-clear-btn"
            onClick={handleClearAvatar}
          >
            Xóa ảnh
          </button>
        )}
      </div>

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
