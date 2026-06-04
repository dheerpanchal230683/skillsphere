import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext.js";
import { Post } from "../types.js";
import { motion, AnimatePresence } from "motion/react";
import { MessageSquare, ThumbsUp, Send, Sparkles, User, AlertCircle, Share2, Tag, CheckCircle, ChevronDown, Code, Terminal } from "lucide-react";

export const FeedPage: React.FC = () => {
  const { user, token } = useAuth();

  // Feed states
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  // New post states
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [category, setCategory] = useState("Technical Swap Help");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(["study-partner"]);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [activeFilter, setActiveFilter] = useState("All Feed");

  // Comments state indexes map (postId -> currentTypedCommentText)
  const [commentTexts, setCommentTexts] = useState<{ [postId: string]: string }>({});

  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3500);
  };

  const pullPosts = async () => {
    try {
      const res = await fetch("/api/posts", {
        headers: token ? { "Authorization": `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        setPosts(data.posts);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    pullPosts();
  }, [token]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !title || !content) {
      triggerToast("Please provide title and post content blocks.");
      return;
    }

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          content,
          category,
          tags
        })
      });

      if (res.ok) {
        triggerToast("🎉 Update broadcasted to SkillSphere community feed!");
        setTitle("");
        setContent("");
        pullPosts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleToggleLike = async (postId: string) => {
    if (!token) {
      triggerToast("🔐 Authenticated login required to support post likes.");
      return;
    }
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (res.ok) {
        pullPosts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddComment = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    const commentContent = commentTexts[postId];
    if (!token || !commentContent?.trim()) return;

    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ content: commentContent })
      });

      if (res.ok) {
        setCommentTexts({ ...commentTexts, [postId]: "" });
        pullPosts();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput("");
    }
  };

  const handleRemoveTag = (index: number) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-[#0c0a0f] min-h-screen text-gray-100 bg-grid-ambient pb-16">
      {/* Toast box */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -50 }}
            className="fixed top-5 right-5 z-50 bg-[#161225] border border-cyan-400/40 text-cyan-200 px-5 py-3 rounded-xl text-xs font-mono shadow-xl flex items-center space-x-2"
          >
            <CheckCircle className="w-4 h-4 text-cyan-400" />
            <span>{toastMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-left">
        {/* Header summary info */}
        <div className="mb-5">
          <h1 className="font-display font-extrabold text-3xl text-white tracking-tight">Ecosystem Community Feed</h1>
          <p className="text-xs text-gray-400">Share achievements, project collaborations proposals, and request general assistance</p>
        </div>

        {/* Horizontal Category filter tabs */}
        <div className="flex space-x-2 p-1 bg-[#100e17] border border-purple-500/10 rounded-2xl mb-8 max-w-full overflow-x-auto scrollbar-none font-mono">
          {[
            { id: "All Feed", label: "All Feed" },
            { id: "Technical Help", label: "Technical Help" },
            { id: "Team Building", label: "Team Building" },
            { id: "Achievements", label: "Achievements" }
          ].map(tab => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveFilter(tab.id)}
                className={`relative px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all uppercase whitespace-nowrap outline-none ${
                  isActive 
                    ? "text-cyan-300 bg-cyan-950/20 border border-cyan-400/20" 
                    : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeFeedTabGlow"
                    className="absolute inset-0 bg-cyan-400/5 rounded-xl -z-10 shadow-[0_0_15px_rgba(34,211,238,0.15)]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Feed panel (Spans 2 columns) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Create Post Deck */}
            {token && (
              <div className="glass-panel p-6 sm:p-7 rounded-3xl border border-purple-500/10 text-left bg-[#0c0a12]">
                <div className="flex items-center space-x-2.5 mb-4">
                  <Sparkles className="w-4.5 h-4.5 text-cyan-400" />
                  <h3 className="font-display font-bold text-white text-base">Post to community</h3>
                </div>

                <form onSubmit={handleCreatePost} className="space-y-4 text-xs font-sans">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] uppercase tracking-wide font-mono text-purple-300">Broadcast Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Looking for Next.js peer mentor"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-[#07050a] border border-purple-500/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/10 rounded-xl py-2.5 px-3.5 font-semibold text-white outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-1.5 relative select-none">
                      <label className="text-[10px] uppercase tracking-wide font-mono text-purple-300">Category Tag</label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => setIsCategoryDropdownOpen(!isCategoryDropdownOpen)}
                          className="w-full bg-[#07050a] border border-purple-500/20 hover:border-purple-500/40 rounded-xl py-2.5 px-3.5 text-xs text-left text-gray-200 flex justify-between items-center transition-all outline-none"
                        >
                          <span className="font-semibold">{category}</span>
                          <ChevronDown className={`w-4 h-4 text-purple-400 transition-transform duration-200 ${isCategoryDropdownOpen ? "rotate-180" : ""}`} />
                        </button>
                        
                        <AnimatePresence>
                          {isCategoryDropdownOpen && (
                            <>
                              <div className="fixed inset-0 z-10" onClick={() => setIsCategoryDropdownOpen(false)} />
                              <motion.div
                                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, y: 5, scale: 0.95 }}
                                transition={{ duration: 0.15 }}
                                className="absolute left-0 right-0 mt-1.5 bg-[#13111a] border border-purple-500/35 rounded-xl shadow-2xl z-20 overflow-hidden text-left"
                              >
                                {[
                                  "Technical Swap Help",
                                  "General Collaboration Announcements",
                                  "Hackathon Team Building",
                                  "Accomplishment / Graduation"
                                ].map((opt) => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => {
                                      setCategory(opt);
                                      setIsCategoryDropdownOpen(false);
                                    }}
                                    className={`w-full text-left px-4 py-2.5 text-xs transition-colors font-sans block ${
                                      category === opt
                                        ? "bg-purple-950/60 text-cyan-400 font-bold border-l-2 border-cyan-400"
                                        : "text-gray-300 hover:bg-cyan-950/40 hover:text-cyan-300 font-medium"
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </motion.div>
                            </>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>

                  {/* Post Content with Code Snippet supports */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="text-[10px] uppercase tracking-wide font-mono text-purple-300">Post Content</label>
                      <button
                        type="button"
                        onClick={() => {
                          setContent(prev => prev + (prev ? "\n" : "") + "```javascript\n// Paste or type your code here\n```\n");
                        }}
                        className="inline-flex items-center space-x-1.5 border border-purple-500/25 hover:border-purple-500 bg-purple-950/20 hover:bg-purple-950/60 text-purple-300 hover:text-white text-[10px] font-mono px-2.5 py-1 rounded-lg transition-all"
                        title="Insert Code Snippet Block"
                      >
                        <Code className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Insert Code Block</span>
                      </button>
                    </div>
                    <div className="relative">
                      <textarea
                        required
                        placeholder="Explain what project ideas you have or what skills you can swap..."
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="w-full bg-[#07050a] border border-purple-500/20 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-500/10 rounded-xl p-3 h-28 resize-none text-xs text-white outline-none transition-all font-sans"
                      />
                      <div className="absolute bottom-2 right-3 flex items-center space-x-1 font-mono text-[9px] text-gray-400 pointer-events-none">
                        <Terminal className="w-3 h-3 text-cyan-400" />
                        <span>Markdown Supported</span>
                      </div>
                    </div>
                  </div>

                  {/* Tag Selector: Streamlined tokenized/pill selector */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] uppercase tracking-wide font-mono text-purple-300">Tags lists (Press Enter or Comma to save tag)</label>
                    <div 
                      onClick={() => document.getElementById("tokenized-tag-input")?.focus()}
                      className="w-full bg-[#07050a] border border-purple-500/20 focus-within:border-cyan-400/80 focus-within:ring-1 focus-within:ring-cyan-500/10 rounded-xl p-2.5 flex flex-wrap gap-2 items-center cursor-text transition-all min-h-[42px]"
                    >
                      {tags.map((tg, idx) => (
                        <span key={idx} className="inline-flex items-center space-x-1 bg-purple-950/80 border border-purple-500/35 text-purple-200 text-[10px] font-mono px-2 py-0.5 rounded-lg">
                          <span>#{tg}</span>
                          <button 
                            type="button" 
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveTag(idx);
                            }} 
                            className="text-purple-400 hover:text-white font-bold ml-1 text-xs"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      <input
                        id="tokenized-tag-input"
                        type="text"
                        placeholder={tags.length === 0 ? "e.g. study-group, design, python" : ""}
                        value={tagInput}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value.endsWith(",")) {
                            const clean = value.slice(0, -1).trim();
                            if (clean && !tags.includes(clean)) {
                              setTags([...tags, clean]);
                            }
                            setTagInput("");
                          } else {
                            setTagInput(value);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === ",") {
                            e.preventDefault();
                            const clean = tagInput.trim();
                            if (clean && !tags.includes(clean)) {
                              setTags([...tags, clean]);
                            }
                            setTagInput("");
                          } else if (e.key === "Backspace" && !tagInput && tags.length > 0) {
                            setTags(tags.slice(0, -1));
                          }
                        }}
                        className="bg-transparent border-none outline-none text-xs text-white placeholder-gray-500 flex-1 min-w-[120px] focus:ring-0 focus:outline-none p-0"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-2.5 px-6 rounded-xl transition-all shadow shadow-purple-500/10 font-mono text-[10.5px] uppercase tracking-wider block"
                  >
                    Broadcast Feed Update
                  </button>
                </form>
              </div>
            )}

            {/* Posts Cabinet */}
            {loading ? (
              <div className="space-y-6 animate-pulse">
                {[1, 2].map(n => <div key={n} className="h-44 bg-white/5 border border-white/5 rounded-3xl" />)}
              </div>
            ) : (() => {
              const filteredPosts = posts.filter((post) => {
                if (activeFilter === "All Feed") return true;
                if (activeFilter === "Technical Help") return post.category === "Technical Swap Help";
                if (activeFilter === "Team Building") return post.category === "Hackathon Team Building";
                if (activeFilter === "Achievements") return post.category === "Accomplishment / Graduation";
                return true;
              });

              if (filteredPosts.length === 0) {
                return (
                  <div className="text-center py-20 bg-[#0c0a0f]/55 border border-white/5 rounded-3xl animate-fade-in">
                    <AlertCircle className="w-8 h-8 text-cyan-500/40 mx-auto mb-2" />
                    <p className="text-gray-400 text-xs text-center">No announcements recorded yet in Category: <span className="text-cyan-400">"{activeFilter}"</span>.</p>
                  </div>
                );
              }

              return (
                <div className="space-y-6 animate-fade-in">
                  {filteredPosts.map((post) => (
                    <div
                      key={post.id}
                      className="glass-panel p-5 sm:p-7 rounded-3xl border border-purple-500/10 text-left space-y-4 bg-[#0d0c15]"
                    >
                      {/* Topper heading */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <img
                            src={post.author?.profilePhoto}
                            alt={post.author?.name}
                            className="w-10 h-10 rounded-full border border-purple-500/25 object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <h4 className="text-sm font-bold text-white">{post.author?.name}</h4>
                            <p className="text-[10px] text-purple-400 font-mono truncate max-w-[170px] sm:max-w-xs">{post.author?.college}</p>
                          </div>
                        </div>

                        <span className="text-[9px] bg-purple-950 text-purple-300 font-semibold font-mono uppercase px-2.5 py-0.5 rounded border border-purple-500/20">
                          {post.category}
                        </span>
                      </div>

                      {/* Content block: with precise backticks formatting code extractor support */}
                      <div className="space-y-1.5 pt-1">
                        <h3 className="font-display font-semibold text-white text-base leading-snug">{post.title}</h3>
                        <div className="text-xs text-gray-300 leading-relaxed font-sans whitespace-pre-line">
                          {post.content.includes("```") ? (
                            post.content.split("```").map((part, index) => {
                              if (index % 2 === 1) {
                                // It is a backtick code snippet!
                                const lines = part.split("\n");
                                const language = lines[0] ? lines[0].trim() : "";
                                const code = lines.slice(1).join("\n").trim();
                                return (
                                  <div key={index} className="my-3 bg-[#060408] border border-purple-500/20 rounded-xl p-3.5 font-mono text-[11px] text-cyan-300 overflow-x-auto relative shadow-inner">
                                    {language && (
                                      <div className="text-[9px] uppercase tracking-wider text-purple-400 font-bold mb-1.5 border-b border-purple-500/10 pb-1 flex justify-between items-center">
                                        <span>{language}</span>
                                        <Code className="w-3 h-3 text-cyan-400" />
                                      </div>
                                    )}
                                    <pre className="whitespace-pre">{code}</pre>
                                  </div>
                                );
                              }
                              return <span key={index}>{part}</span>;
                            })
                          ) : (
                            <span>{post.content}</span>
                          )}
                        </div>
                      </div>

                      {/* Tag chips */}
                      {post.tags && post.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                          {post.tags.map((t) => (
                            <span key={t} className="text-cyan-400 bg-cyan-950/20 px-2 py-0.5 rounded border border-cyan-500/10">
                              #{t}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Action indicators footer (like, comments clickers) */}
                      <div className="flex items-center space-x-6 border-t border-white/5 pt-3.5 text-xs text-gray-400 font-mono">
                        <button
                          onClick={() => handleToggleLike(post.id)}
                          className={`flex items-center space-x-1.5 hover:text-white transition-colors ${
                            user && post.likes?.includes(user.id) ? "text-purple-400" : ""
                          }`}
                        >
                          <ThumbsUp className="w-4 h-4" />
                          <span>{post.likes?.length || 0} Likes</span>
                        </button>

                        <div className="flex items-center space-x-1.5">
                          <MessageSquare className="w-4 h-4" />
                          <span>{post.comments?.length || 0} Comments</span>
                        </div>
                      </div>

                      {/* Comments List nested stack */}
                      {post.comments && post.comments.length > 0 && (
                        <div className="bg-[#0c0a0f]/80 p-3.5 rounded-2xl space-y-3 border border-white/5 text-xs">
                          {post.comments.map((cm, idx) => (
                            <div key={idx} className="flex items-start space-x-2.5 pb-2.5 border-b border-white/5 last:border-none last:pb-0">
                              <img
                                src={cm.authorPhoto}
                                alt={cm.authorName}
                                className="w-5 h-5 rounded-full mt-0.5"
                                referrerPolicy="no-referrer"
                              />
                              <div className="space-y-0.5">
                                <p className="font-bold text-white font-mono text-[10px]">{cm.authorName}</p>
                                <p className="text-gray-300 leading-normal">{cm.content}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Add Inline comment Form */}
                      {token && (
                        <form
                          onSubmit={(e) => handleAddComment(e, post.id)}
                          className="flex space-x-2 pt-1"
                        >
                          <input
                            type="text"
                            required
                            placeholder="Write a warm, constructive comment update..."
                            value={commentTexts[post.id] || ""}
                            onChange={(e) => setCommentTexts({ ...commentTexts, [post.id]: e.target.value })}
                            className="flex-1 bg-[#07050a] border border-purple-500/20 focus:border-cyan-400 rounded-xl py-2 px-3 text-xs text-white outline-none transition-all"
                          />
                          <button
                            type="submit"
                            className="bg-purple-950 hover:bg-purple-900 text-purple-300 border border-purple-500/30 font-bold font-mono px-3 rounded-xl hover:text-white transition-colors"
                          >
                            Send
                          </button>
                        </form>
                      )}
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>

          {/* Guidelines info card (Spans 1 column) */}
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-3xl border border-purple-500/10 text-left">
              <h3 className="font-display font-black text-white text-base mb-4">Feed Etiquette</h3>
              <div className="space-y-3.5 text-xs text-gray-300 leading-relaxed font-sans">
                <p>💡 Help coordinate study sessions clearly in your topics line.</p>
                <p>🤝 Maintain constructive and professional collaboration loops.</p>
                <p>🚀 Avoid unsolicited commercial solicitations, spam or self-praising hype.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
