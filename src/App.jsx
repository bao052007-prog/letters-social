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
  const [darkMode, setDarkMode] = useState(false);
  console.log("Render App");

  function handleReact(id, emoji) {
    setPosts(prev => prev.map(post => {
      if (post.id !== id) return post;
      const isSameReaction = post.userReaction === emoji;
      const nextLikes = isSameReaction
        ? post.likes - 1
        : post.userReaction === null
          ? post.likes + 1
          : post.likes;
      return {
        ...post,
        userReaction: isSameReaction ? null : emoji,
        likes: nextLikes,
      };
    }));
  }

  function handleAddPost(author, content, avatar = "") {
    const newPost = {
      id: Date.now(),
      author,
      avatar,
      time: formatCurrentTime(),
      content,
      likes: 0,
      userReaction: null,
      comments: [],
    };
    setPosts(prev => [newPost, ...prev]);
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

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`;
  }, [posts.length]);

  useEffect(() => {
    document.body.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <>
      <Header
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(prev => !prev)}
      />
      <main className="page">
        <CreatePostForm onAddPost={handleAddPost} />
        <button className="toggle-btn" onClick={() => setShowFeed(prev => !prev)}>
          {showFeed ? "Ẩn bảng tin" : "Hiện bảng tin"}
        </button>
        {showFeed && (
          <NewsFeed
            posts={posts}
            onReact={handleReact}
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
