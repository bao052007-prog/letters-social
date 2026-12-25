import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";

const POSTS_STORAGE_KEY = "letters-social-posts";
const DARK_STORAGE_KEY = "letters-social-dark";

function loadSavedPosts() {
  try {
    const raw = localStorage.getItem(POSTS_STORAGE_KEY);
    if (!raw) return initialPosts;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : initialPosts;
  } catch {
    return initialPosts;
  }
}

function loadSavedDarkMode() {
  try {
    return localStorage.getItem(DARK_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function formatCurrentTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function mergeUniqueApiPosts(current, apiPosts) {
  const existingIds = new Set(current.map(post => post.id));
  const freshApiPosts = apiPosts.filter(post => !existingIds.has(post.id));
  return [...current, ...freshApiPosts];
}

function App() {
  const [posts, setPosts] = useState(loadSavedPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [darkMode, setDarkMode] = useState(loadSavedDarkMode);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadingApi, setReloadingApi] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");
  console.log("Render App");

  useEffect(() => {
    const controller = new AbortController();
    async function loadPosts() {
      try {
        setLoading(true);
        setError("");
        const apiPosts = await getPosts(controller.signal);
        setPosts(current => mergeUniqueApiPosts(current, apiPosts));
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadPosts();
    return () => controller.abort();
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPosts = posts
    .filter(post =>
      (selectedTopic === "Tất cả" || post.topic === selectedTopic)
      && (!likedOnly || post.liked)
      && (!normalizedQuery
        || post.author.toLowerCase().includes(normalizedQuery)
        || post.content.toLowerCase().includes(normalizedQuery))
    )
    .sort((a, b) => {
      if (Boolean(a.pinned) !== Boolean(b.pinned)) {
        return a.pinned ? -1 : 1;
      }
      if (sortBy === "most-liked") {
        return b.likes - a.likes;
      }
      if (sortBy === "most-commented") {
        return (b.comments?.length || 0) - (a.comments?.length || 0);
      }
      return 0;
    });

  const hasActiveFilter =
    selectedTopic !== "Tất cả"
    || likedOnly
    || normalizedQuery !== ""
    || sortBy !== "newest";

  const apiCount = posts.filter(post => String(post.id).startsWith("api-")).length;
  const localCount = posts.length - apiCount;

  function handleLike(id) {
    setPosts(current => current.map(post =>
      post.id === id
        ? {
            ...post,
            liked: !post.liked,
            likes: post.likes + (post.liked ? -1 : 1),
          }
        : post
    ));
  }

  function handleTogglePin(id) {
    setPosts(prev => prev.map(post =>
      post.id === id ? { ...post, pinned: !post.pinned } : post
    ));
  }

  async function handleAddPost(newPost) {
    try {
      setSending(true);
      setSendError("");
      await sendPost(newPost);
      const localPost = {
        id: `local-${Date.now()}`,
        avatar: "",
        image: "",
        ...newPost,
        time: formatCurrentTime(),
        likes: 0,
        liked: false,
        pinned: false,
        comments: [],
      };
      setPosts(current => [localPost, ...current]);
      setShowForm(false);
      setShowFeed(true);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      return true;
    } catch (err) {
      setSendError(err.message);
      return false;
    } finally {
      setSending(false);
    }
  }

  async function handleReloadFromApi() {
    try {
      setReloadingApi(true);
      setError("");
      const apiPosts = await getPosts();
      setPosts(current => mergeUniqueApiPosts(current, apiPosts));
    } catch (err) {
      setError(err.message);
    } finally {
      setReloadingApi(false);
    }
  }

  function handleEditPost(id, newContent) {
    setPosts(prev => prev.map(post =>
      post.id === id ? { ...post, content: newContent, edited: true } : post
    ));
  }

  function handleDeletePost(id) {
    setPosts(prev => prev.filter(post => post.id !== id));
  }

  function handleAddComment(postId, author, text) {
    const newComment = {
      id: Date.now(),
      author,
      text,
      time: formatCurrentTime(),
    };
    setPosts(prev => prev.map(post =>
      post.id === postId
        ? { ...post, comments: [...(post.comments || []), newComment] }
        : post
    ));
  }

  function handleDeleteComment(postId, commentId) {
    setPosts(prev => prev.map(post =>
      post.id === postId
        ? {
            ...post,
            comments: (post.comments || []).filter(comment => comment.id !== commentId),
          }
        : post
    ));
  }

  function handleResetFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSearchQuery("");
    setSortBy("newest");
  }

  function handleResetSampleData() {
    setPosts(initialPosts);
    handleResetFilters();
  }

  useEffect(() => {
    document.title = `Letters Social Mini - ${posts.length} bài viết`;
    try {
      localStorage.setItem(POSTS_STORAGE_KEY, JSON.stringify(posts));
    } catch {
      // Ignore storage quota errors
    }
  }, [posts]);

  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
    try {
      localStorage.setItem(DARK_STORAGE_KEY, String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  return (
    <>
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(prev => !prev)}
      />
      <main className="page">
        <div className="top-actions">
          <button type="button" onClick={() => setShowForm(v => !v)}>
            {showForm ? "Đóng biểu mẫu" : "Tạo bài viết"}
          </button>
          <button
            type="button"
            className="toggle-btn"
            onClick={() => setShowFeed(prev => !prev)}
          >
            {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
          </button>
          <button
            type="button"
            className="reload-api-btn"
            onClick={handleReloadFromApi}
            disabled={reloadingApi || loading}
          >
            {reloadingApi ? "⏳ Đang tải lại API..." : "🔄 Tải lại từ API"}
          </button>
          <button
            type="button"
            className="reset-data-btn"
            onClick={handleResetSampleData}
            title="Khôi phục lại 5 bài viết mẫu ban đầu"
          >
            ↺ Khôi phục dữ liệu mẫu
          </button>
        </div>

        {showForm && (
          <div>
            {sending && <p className="status-msg" role="status">Đang gửi bài viết...</p>}
            {sendError && <p className="error-msg" role="alert">{sendError}</p>}
            <CreatePostForm onAddPost={handleAddPost} sending={sending} />
          </div>
        )}

        <div className="filter-bar">
          <div className="search-row">
            <input
              type="search"
              className="form-input search-input"
              placeholder="🔍 Tìm kiếm theo tác giả hoặc nội dung..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-bottom-row">
            <div className="filter-controls">
              <label htmlFor="topic-filter">Chủ đề: </label>
              <select
                id="topic-filter"
                value={selectedTopic}
                onChange={e => setSelectedTopic(e.target.value)}
              >
                <option>Tất cả</option>
                <option>Học tập</option>
                <option>Công nghệ</option>
                <option>Chia sẻ</option>
              </select>

              <label htmlFor="sort-filter">Sắp xếp: </label>
              <select
                id="sort-filter"
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
              >
                <option value="newest">Mới nhất</option>
                <option value="most-liked">Nhiều thích nhất</option>
                <option value="most-commented">Nhiều bình luận nhất</option>
              </select>

              <label className="liked-filter-label">
                <input
                  type="checkbox"
                  checked={likedOnly}
                  onChange={e => setLikedOnly(e.target.checked)}
                />
                Chỉ xem bài đã thích
              </label>

              {hasActiveFilter && (
                <button
                  type="button"
                  className="clear-filter-btn"
                  onClick={handleResetFilters}
                >
                  Xóa bộ lọc
                </button>
              )}
            </div>
            <span className="filter-count">
              Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
              {posts.length > 0 && (
                <span className="source-counts">
                  {" "}(Cục bộ: {localCount} · API: {apiCount})
                </span>
              )}
            </span>
          </div>
        </div>

        {loading && <p className="status-msg" role="status">Đang tải bài viết từ API...</p>}
        {error && <p className="error-msg" role="alert">{error}. Đang dùng dữ liệu mẫu.</p>}

        {showFeed && (
          <NewsFeed
            posts={filteredPosts}
            onLike={handleLike}
            onTogglePin={handleTogglePin}
            onEdit={handleEditPost}
            onDelete={handleDeletePost}
            onAddComment={handleAddComment}
            onDeleteComment={handleDeleteComment}
          />
        )}
      </main>
      <Footer />
    </>
  );
}
export default App;
