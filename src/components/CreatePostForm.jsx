import { useRef, useState } from "react";

function readFileAsDataUrl(file, onSuccess) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === "string") {
      onSuccess(reader.result);
    }
  };
  reader.readAsDataURL(file);
}

function CreatePostForm({ onAddPost, sending = false }) {
  const [author, setAuthor] = useState("");
  const [topic, setTopic] = useState("Học tập");
  const [avatar, setAvatar] = useState("");
  const [image, setImage] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const avatarInputRef = useRef(null);
  const imageInputRef = useRef(null);

  const previewInitial = (author.trim() || "Bạn").charAt(0).toUpperCase();

  function handleClearAvatar() {
    setAvatar("");
    if (avatarInputRef.current) {
      avatarInputRef.current.value = "";
    }
  }

  function handleClearImage() {
    setImage("");
    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanContent = content.trim();
    if (!cleanContent) {
      setError("Vui lòng nhập nội dung bài viết!");
      return;
    }

    const cleanAuthor = author.trim() || "Bạn";
    setError("");

    const isSuccess = await onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
      avatar: avatar.trim(),
      image: image.trim(),
    });

    // Chỉ reset Form sau khi gửi thành công (Bài 7B).
    if (isSuccess !== false) {
      setAuthor("");
      setTopic("Học tập");
      setContent("");
      handleClearAvatar();
      handleClearImage();
    }
  }

  return (
    <form className="create-post-form" onSubmit={handleSubmit} noValidate>
      <h3>Đăng bài viết mới</h3>
      <div className="form-row">
        <input
          type="text"
          className="form-input"
          placeholder="Tên của bạn (mặc định: Bạn)"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
        <select
          className="form-select"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          aria-label="Chủ đề bài viết"
        >
          <option value="Học tập">Học tập</option>
          <option value="Công nghệ">Công nghệ</option>
          <option value="Chia sẻ">Chia sẻ</option>
        </select>
      </div>

      <div className="avatar-picker-row">
        {avatar ? (
          <img className="avatar-preview-img" src={avatar} alt="Avatar xem trước" />
        ) : (
          <span className="post-avatar" aria-hidden="true">{previewInitial}</span>
        )}

        <label className="avatar-upload-btn">
          📷 Chọn ảnh avatar
          <input
            ref={avatarInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => readFileAsDataUrl(e.target.files?.[0], setAvatar)}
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
        onChange={(e) => {
          setContent(e.target.value);
          if (error) setError("");
        }}
      />

      <div className="avatar-picker-row">
        <label className="avatar-upload-btn">
          🖼️ Đính kèm ảnh bài viết
          <input
            ref={imageInputRef}
            type="file"
            accept="image/*"
            onChange={(e) => readFileAsDataUrl(e.target.files?.[0], setImage)}
            hidden
          />
        </label>

        <input
          type="url"
          className="form-input avatar-url-input"
          placeholder="Hoặc dán link ảnh minh họa..."
          value={image.startsWith("data:") ? "" : image}
          onChange={(e) => setImage(e.target.value)}
        />

        {image && (
          <button
            type="button"
            className="avatar-clear-btn"
            onClick={handleClearImage}
          >
            Gỡ ảnh
          </button>
        )}
      </div>

      {image && (
        <div className="post-image-preview-wrap">
          <img className="post-image-preview" src={image} alt="Ảnh đính kèm xem trước" />
        </div>
      )}

      {error && <p className="form-error">{error}</p>}
      <div className="form-actions">
        <button type="submit" disabled={sending}>
          {sending ? "Đang gửi..." : "Đăng bài"}
        </button>
      </div>
    </form>
  );
}

export default CreatePostForm;
