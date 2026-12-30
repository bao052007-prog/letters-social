import { useEffect, useRef, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import MapView from "./components/MapView";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";
import { getPosts, sendPost } from "./services/postService";

const POSTS_STORAGE_KEY = "letters-social-posts";
const DARK_STORAGE_KEY = "letters-social-dark";
const TOPICS = [
  { name: "Tất cả", icon: "🏠" },
  { name: "Học tập", icon: "📚" },
  { name: "Công nghệ", icon: "💻" },
  { name: "Chia sẻ", icon: "💬" },
];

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
  const [showMap, setShowMap] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [focusLocation, setFocusLocation] = useState(null);
  const [attachLocation, setAttachLocation] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState("Tất cả");
  const [likedOnly, setLikedOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [darkMode, setDarkMode] = useState(loadSavedDarkMode);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadingApi, setReloadingApi] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  const [toast, setToast] = useState("");
  const [lightboxImage, setLightboxImage] = useState("");
  const [showScrollTop, setShowScrollTop] = useState(false);
  const toastTimerRef = useRef(null);
  console.log("Render App");

  function showToast(message) {
    setToast(message);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = setTimeout(() => {
      setToast("");
    }, 2800);
  }

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") setLightboxImage("");
    }
    if (lightboxImage) {
      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }
  }, [lightboxImage]);

  useEffect(() => {
    function onScroll() {
      setShowScrollTop(window.scrollY > 320);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
      && (!savedOnly || post.saved)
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
    || savedOnly
    || normalizedQuery !== ""
    || sortBy !== "newest";

  const apiCount = posts.filter(post => String(post.id).startsWith("api-")).length;
  const localCount = posts.length - apiCount;
  const totalLikes = posts.reduce((sum, post) => sum + (post.likes || 0), 0);
  const totalComments = posts.reduce((sum, post) => sum + (post.comments?.length || 0), 0);
  const savedCount = posts.filter(post => post.saved).length;
  const likedCount = posts.filter(post => post.liked).length;
  const postLocations = posts.filter(post => post.location && typeof post.location.lat === "number");

  const authorMap = {};
  for (const post of posts) {
    const name = post.author || "Ẩn danh";
    if (!authorMap[name]) {
      authorMap[name] = { name, posts: 0, likes: 0 };
    }
    authorMap[name].posts += 1;
    authorMap[name].likes += post.likes || 0;
  }
  const topAuthors = Object.values(authorMap)
    .sort((a, b) => (b.likes + b.posts * 2) - (a.likes + a.posts * 2))
    .slice(0, 4);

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
    const target = posts.find(p => p.id === id);
    setPosts(prev => prev.map(post =>
      post.id === id ? { ...post, pinned: !post.pinned } : post
    ));
    showToast(target?.pinned ? "Đã bỏ ghim bài viết" : "📌 Đã ghim bài viết lên đầu");
  }

  function handleToggleSave(id) {
    const target = posts.find(p => p.id === id);
    setPosts(prev => prev.map(post =>
      post.id === id ? { ...post, saved: !post.saved } : post
    ));
    showToast(target?.saved ? "Đã bỏ lưu bài viết" : "🔖 Đã lưu bài viết!");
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
        location: attachLocation && selectedLocation ? selectedLocation : null,
        time: formatCurrentTime(),
        likes: 0,
        liked: false,
        pinned: false,
        saved: false,
        comments: [],
      };
      setPosts(current => [localPost, ...current]);
      setAttachLocation(false);
      setShowForm(false);
      setShowFeed(true);
      setSelectedTopic("Tất cả");
      setLikedOnly(false);
      setSavedOnly(false);
      showToast("✅ Đã đăng bài viết mới!");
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
      showToast("🔄 Đã đồng bộ bài viết từ API!");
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
    showToast("✏️ Đã cập nhật bài viết!");
  }

  function handleDeletePost(id) {
    setPosts(prev => prev.filter(post => post.id !== id));
    showToast("🗑️ Đã xóa bài viết");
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

  function handleViewLocation(location) {
    setShowMap(true);
    setSelectedLocation(location);
    setFocusLocation({ ...location });
    setTimeout(() => {
      document.getElementById("community-map")?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }

  async function handleSharePost(post) {
    const text = `${post.author} (${post.topic || "Bài viết"}): ${post.content}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
        showToast("🔗 Đã sao chép nội dung bài viết!");
      } else {
        showToast("Trình duyệt không hỗ trợ sao chép tự động");
      }
    } catch {
      showToast("Không thể sao chép vào clipboard");
    }
  }

  function handleResetFilters() {
    setSelectedTopic("Tất cả");
    setLikedOnly(false);
    setSavedOnly(false);
    setSearchQuery("");
    setSortBy("newest");
  }

  function handleResetSampleData() {
    setPosts(initialPosts);
    handleResetFilters();
    showToast("↺ Đã khôi phục 5 bài viết mẫu!");
  }

  function handleSelectFeedTab() {
    setShowFeed(true);
    setShowMap(false);
    setSavedOnly(false);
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
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        showFeed={showFeed}
        showMap={showMap}
        savedOnly={savedOnly}
        onSelectFeedTab={handleSelectFeedTab}
        onToggleMap={() => setShowMap(v => !v)}
        onToggleSavedTab={() => {
          setShowFeed(true);
          setSavedOnly(v => !v);
        }}
        onToggleForm={() => setShowForm(v => !v)}
      />

      <main className="fb-layout">
        {/* Left Navigation Sidebar (Facebook Style) */}
        <aside className="fb-left-sidebar" aria-label="Menu nhanh">
          <div className="fb-menu-group">
            <div className="fb-menu-title">Bảng tin & Chủ đề</div>
            {TOPICS.map(t => {
              const count = t.name === "Tất cả"
                ? posts.length
                : posts.filter(p => p.topic === t.name).length;
              return (
                <button
                  key={t.name}
                  type="button"
                  className={`fb-menu-item ${selectedTopic === t.name && !likedOnly && !savedOnly ? "active" : ""}`}
                  onClick={() => {
                    setSelectedTopic(t.name);
                    setLikedOnly(false);
                    setSavedOnly(false);
                    setShowFeed(true);
                  }}
                >
                  <span className="fb-menu-icon">{t.icon}</span>
                  <span className="fb-menu-label">{t.name}</span>
                  <span className="fb-menu-badge">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="fb-menu-divider" />

          <div className="fb-menu-group">
            <div className="fb-menu-title">Tiện ích của bạn</div>
            <button
              type="button"
              className={`fb-menu-item ${likedOnly ? "active" : ""}`}
              onClick={() => {
                setLikedOnly(v => !v);
                setShowFeed(true);
              }}
            >
              <span className="fb-menu-icon">❤️</span>
              <span className="fb-menu-label">Bài đã thích</span>
              <span className="fb-menu-badge">{likedCount}</span>
            </button>
            <button
              type="button"
              className={`fb-menu-item ${savedOnly ? "active" : ""}`}
              onClick={() => {
                setSavedOnly(v => !v);
                setShowFeed(true);
              }}
            >
              <span className="fb-menu-icon">🔖</span>
              <span className="fb-menu-label">Bài đã lưu</span>
              <span className="fb-menu-badge">{savedCount}</span>
            </button>
            <button
              type="button"
              className={`fb-menu-item ${showMap ? "active" : ""}`}
              onClick={() => setShowMap(v => !v)}
            >
              <span className="fb-menu-icon">🗺️</span>
              <span className="fb-menu-label">{showMap ? "Ẩn bản đồ" : "Bản đồ cộng đồng"}</span>
            </button>
            <button
              type="button"
              className="fb-menu-item"
              onClick={handleReloadFromApi}
              disabled={reloadingApi || loading}
            >
              <span className="fb-menu-icon">🔄</span>
              <span className="fb-menu-label">
                {reloadingApi ? "Đang tải API..." : "Tải lại từ API"}
              </span>
            </button>
            <button
              type="button"
              className="fb-menu-item"
              onClick={handleResetSampleData}
            >
              <span className="fb-menu-icon">↺</span>
              <span className="fb-menu-label">Khôi phục mẫu</span>
            </button>
          </div>
        </aside>

        {/* Center NewsFeed Column */}
        <section className="fb-center-col">
          {/* Facebook "What's on your mind?" Composer Box */}
          <div className="fb-composer-card">
            <div className="fb-composer-top">
              <span className="post-avatar" aria-hidden="true">B</span>
              <button
                type="button"
                className="fb-composer-trigger"
                onClick={() => setShowForm(v => !v)}
              >
                {showForm ? "Đóng biểu mẫu đăng bài" : "Bạn đang nghĩ gì thế?"}
              </button>
            </div>
            <div className="fb-composer-actions">
              <button
                type="button"
                className="fb-composer-action"
                onClick={() => setShowForm(v => !v)}
              >
                {showForm ? "✕ Đóng biểu mẫu" : "✍️ Tạo bài viết"}
              </button>
              <button
                type="button"
                className="fb-composer-action"
                onClick={() => setShowMap(v => !v)}
              >
                {showMap ? "🗺️ Ẩn bản đồ" : "📍 Check-in bản đồ"}
              </button>
              <button
                type="button"
                className="fb-composer-action"
                onClick={() => setShowFeed(prev => !prev)}
              >
                {showFeed ? "👁️ Ẩn bảng tin" : "👁️ Hiện bảng tin"}
              </button>
            </div>
          </div>

          {showForm && (
            <div>
              {attachLocation && selectedLocation && (
                <p className="status-msg">
                  📍 Bài đăng mới sẽ đính kèm tọa độ: {selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)}
                </p>
              )}
              {sending && <p className="status-msg" role="status">Đang gửi bài viết...</p>}
              {sendError && <p className="error-msg" role="alert">{sendError}</p>}
              <CreatePostForm onAddPost={handleAddPost} sending={sending} />
            </div>
          )}

          {/* Filter & Sort Card */}
          <div className="filter-bar">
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

          {loading && (
            <>
              <p className="status-msg" role="status">Đang tải bài viết từ API...</p>
              <div className="skeleton-card" aria-hidden="true">
                <div className="skeleton-line short" />
                <div className="skeleton-line" />
                <div className="skeleton-line medium" />
              </div>
            </>
          )}
          {error && <p className="error-msg" role="alert">{error}. Đang dùng dữ liệu mẫu.</p>}

          {showFeed && (
            <NewsFeed
              posts={filteredPosts}
              onLike={handleLike}
              onTogglePin={handleTogglePin}
              onToggleSave={handleToggleSave}
              onEdit={handleEditPost}
              onDelete={handleDeletePost}
              onAddComment={handleAddComment}
              onDeleteComment={handleDeleteComment}
              onViewLocation={handleViewLocation}
              onPreviewImage={setLightboxImage}
              onShare={handleSharePost}
            />
          )}
        </section>

        {/* Right Sidebar (Facebook Contacts / Stats Style) */}
        <aside className="fb-right-sidebar">
          <section className="stats-card">
            <h3>Thống kê cộng đồng</h3>
            <div className="stats-grid">
              <div className="stat-box">
                <span className="stat-value">{posts.length}</span>
                <span className="stat-label">Bài viết</span>
              </div>
              <div className="stat-box">
                <span className="stat-value">{totalLikes}</span>
                <span className="stat-label">Lượt thích</span>
              </div>
              <div className="stat-box">
                <span className="stat-value">{totalComments}</span>
                <span className="stat-label">Bình luận</span>
              </div>
              <div className="stat-box">
                <span className="stat-value">{postLocations.length}</span>
                <span className="stat-label">Check-in</span>
              </div>
            </div>
            <div className="stats-breakdown">
              <span>📦 Cục bộ: <strong>{localCount}</strong></span>
              <span>🌐 Từ API: <strong>{apiCount}</strong></span>
            </div>
          </section>

          <section className="leaderboard-card">
            <h3>Thành viên nổi bật</h3>
            <ul className="leaderboard-list">
              {topAuthors.map(author => (
                <li key={author.name} className="leaderboard-item">
                  <div className="fb-contact-avatar">
                    <span>{author.name.trim().charAt(0).toUpperCase()}</span>
                    <span className="fb-online-dot" aria-hidden="true" />
                  </div>
                  <div className="rank-info">
                    <strong>{author.name}</strong>
                    <span>{author.posts} bài · 👍 {author.likes}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <section className="tips-card">
            <h3>Lối tắt hữu ích</h3>
            <ul>
              <li>Bấm <strong>Check-in bản đồ</strong> để tìm địa điểm hoặc gắn tọa độ vào bài viết.</li>
              <li>Nhấn vào ảnh trong bài viết để mở chế độ xem phóng to.</li>
              <li>Dữ liệu được tự động lưu vào <code>localStorage</code>.</li>
            </ul>
          </section>
        </aside>
      </main>

      {showScrollTop && (
        <button
          type="button"
          className="scroll-top-btn"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Lên đầu trang"
          title="Lên đầu trang"
        >
          ⬆️
        </button>
      )}

      {toast && (
        <div className="toast-banner" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {lightboxImage && (
        <div
          className="lightbox-backdrop"
          onClick={() => setLightboxImage("")}
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh phóng to"
        >
          <button
            type="button"
            className="lightbox-close"
            onClick={() => setLightboxImage("")}
            aria-label="Đóng xem ảnh"
          >
            ✕
          </button>
          <img
            className="lightbox-img"
            src={lightboxImage}
            alt="Ảnh phóng to"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}

      <footer className="site-bottom-section">
        <div className={`bottom-grid ${showMap ? "" : "single-col"}`}>
          <div className="bottom-left-info">
            <Footer />
          </div>

          {showMap && (
            <div id="community-map" className="bottom-right-col">
              <section className="map-panel bottom-right-map">
                <div className="map-panel-header">
                  <h2>Bản đồ cộng đồng Letters Social Mini</h2>
                  {selectedLocation && (
                    <button
                      type="button"
                      className={`attach-loc-btn ${attachLocation ? "active" : ""}`}
                      onClick={() => {
                        const next = !attachLocation;
                        setAttachLocation(next);
                        if (next) {
                          setShowForm(true);
                          showToast("📍 Đã chọn vị trí cho bài đăng mới!");
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }
                      }}
                    >
                      {attachLocation
                        ? "✅ Đã gắn vị trí vào bài đăng"
                        : "📍 Sử dụng vị trí này cho bài đăng"}
                    </button>
                  )}
                </div>
                <MapView
                  onLocationChange={setSelectedLocation}
                  focusLocation={focusLocation}
                  postLocations={postLocations}
                />
                <p className="map-coords">
                  {selectedLocation
                    ? `Đã chọn: ${selectedLocation.lat.toFixed(5)}, ${selectedLocation.lng.toFixed(5)}`
                    : "Nhấn vào bản đồ hoặc tìm địa điểm để chọn vị trí."}
                </p>
              </section>
            </div>
          )}
        </div>
      </footer>
    </>
  );
}
export default App;
