function Footer() {
  return (
    <div className="project-info-card">
      <div className="project-info-badge">Môn Ứng dụng Web · Phiên bản 4.1</div>
      <h2>Giới thiệu dự án Letters Social Mini</h2>
      <p className="project-info-desc">
        Ứng dụng mạng xã hội mini được xây dựng từng bước từ Buổi 5 đến Buổi 9,
        kết hợp giao diện bảng tin 3 cột hiện đại, kết nối REST API và bản đồ cộng đồng Mapbox.
      </p>

      <div className="project-info-section">
        <h4>Công nghệ sử dụng</h4>
        <div className="tech-tags">
          <span className="tech-tag">React 19</span>
          <span className="tech-tag">Vite</span>
          <span className="tech-tag">REST API (Fetch)</span>
          <span className="tech-tag">Mapbox GL JS</span>
          <span className="tech-tag">Mapbox Geocoder</span>
          <span className="tech-tag">LocalStorage</span>
        </div>
      </div>

      <div className="project-info-section">
        <h4>Tính năng chính</h4>
        <ul className="project-features-list">
          <li>Đăng, chỉnh sửa, xóa, ghim và lưu bài viết kèm avatar &amp; ảnh minh họa.</li>
          <li>Tải &amp; gửi bài viết qua REST API (JSONPlaceholder) kèm trạng thái Loading/Error.</li>
          <li>Tìm kiếm theo tác giả/nội dung, lọc chủ đề, sắp xếp và lọc bài đã thích/đã lưu.</li>
          <li>Bản đồ Mapbox chọn vị trí, tìm địa điểm, định vị GPS và gắn tọa độ vào bài đăng.</li>
          <li>Hỗ trợ chế độ Sáng / Tối, phóng to ảnh (Lightbox) và tự động lưu dữ liệu.</li>
        </ul>
      </div>
    </div>
  );
}

export default Footer;
