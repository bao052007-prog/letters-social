import { useEffect } from "react";
import PostCard from "./PostCard";

function NewsFeed({ posts, onLike, onDelete, onAddComment }) {
  console.log("Render NewsFeed");
  useEffect(() => {
    console.log("NewsFeed: effect setup");
    return () => console.log("NewsFeed: effect cleanup");
  }, []);

  return (
    <section className="feed">
      <h2>Bảng tin ({posts.length} bài viết)</h2>
      {posts.length === 0 ? (
        <p className="empty-feed">Chưa có bài viết nào. Hãy đăng bài đầu tiên nhé!</p>
      ) : (
        posts.map(post => (
          <PostCard
            key={post.id}
            post={post}
            onLike={onLike}
            onDelete={onDelete}
            onAddComment={onAddComment}
          />
        ))
      )}
    </section>
  );
}

export default NewsFeed;
