function BrandLogo() {
  return (
    <svg
      className="brand-logo"
      width="40"
      height="40"
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fb-ls-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#0EA5E9" />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill="url(#fb-ls-grad)" />
      <rect x="10" y="14" width="28" height="20" rx="5" fill="white" />
      <path
        d="M12.5 17L24 25.5L35.5 17"
        stroke="#2563EB"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Header({
  darkMode,
  onToggleDarkMode,
  searchQuery,
  onSearchChange,
  showFeed,
  showMap,
  savedOnly,
  onSelectFeedTab,
  onToggleMap,
  onToggleSavedTab,
  onToggleForm,
}) {
  return (
    <header className="fb-header">
      <div className="fb-header-left">
        <button
          type="button"
          className="fb-brand-btn"
          onClick={onSelectFeedTab}
          title="Về bảng tin chính"
        >
          <BrandLogo />
          <span className="fb-brand-name">Letters Social</span>
        </button>
        <div className="fb-search-box">
          <span className="fb-search-icon" aria-hidden="true">🔍</span>
          <input
            type="search"
            className="fb-search-input"
            placeholder="Tìm kiếm trên Letters Social..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Tìm kiếm bài viết"
          />
        </div>
      </div>

      <nav className="fb-header-center" aria-label="Điều hướng chính">
        <button
          type="button"
          className={`fb-nav-tab ${showFeed && !savedOnly && !showMap ? "active" : ""}`}
          onClick={onSelectFeedTab}
          title="Bảng tin"
        >
          🏠 <span>Bảng tin</span>
        </button>
        <button
          type="button"
          className={`fb-nav-tab ${showMap ? "active" : ""}`}
          onClick={onToggleMap}
          title="Bản đồ cộng đồng"
        >
          🗺️ <span>Bản đồ</span>
        </button>
        <button
          type="button"
          className={`fb-nav-tab ${savedOnly ? "active" : ""}`}
          onClick={onToggleSavedTab}
          title="Bài đã lưu"
        >
          🔖 <span>Đã lưu</span>
        </button>
      </nav>

      <div className="fb-header-right">
        <button
          type="button"
          className="fb-icon-btn"
          onClick={onToggleForm}
          title="Tạo bài viết mới"
          aria-label="Tạo bài viết mới"
        >
          ✍️
        </button>
        <button
          type="button"
          className="fb-icon-btn"
          onClick={onToggleDarkMode}
          title={darkMode ? "Chuyển sang chế độ sáng" : "Chuyển sang chế độ tối"}
          aria-label="Chuyển chế độ sáng tối"
        >
          {darkMode ? "☀️" : "🌙"}
        </button>
      </div>
    </header>
  );
}

export default Header;
