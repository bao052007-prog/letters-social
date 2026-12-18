import { useEffect, useState } from "react";
import Header from "./components/Header";
import CreatePostForm from "./components/CreatePostForm";
import NewsFeed from "./components/NewsFeed";
import Footer from "./components/Footer";
import { initialPosts } from "./data/posts";

function formatCurrentTime() {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");
  return `${hours}:${minutes}`;
}

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  console.log("Render App");

  function handleLike(id) {
    setPosts(prev => prev.map(post =>
      post.id === id
        ? {
            ...post,
            liked: !post.liked,
            likes: post.liked ? post.likes - 1 : post.likes + 1,
          }
        : post
    ));
  }

  function handleAddPost(author, content, avatar = "") {
    const newPost = {
      id: Date.now(),
      author,
      avatar,
      time: formatCurrentTime(),
      content,
      likes: 0,
      liked: false,
      comments: [],
    };
    setPosts(prev => [newPost, ...prev]);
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

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  return (
    <>
      <Header />
      <main className="page">
        <CreatePostForm onAddPost={handleAddPost} />
        <button className="toggle-btn" onClick={() => setShowFeed(prev => !prev)}>
          {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
        </button>
        {showFeed && (
          <NewsFeed
            posts={posts}
            onLike={handleLike}
            onDelete={handleDeletePost}
            onAddComment={handleAddComment}
          />
        )}
      </main>
      <Footer />
    </>
  );
}
export default App;
