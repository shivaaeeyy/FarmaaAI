import React, { useState } from 'react';
import { CheckCircle2, MessageSquarePlus, Send, Users } from 'lucide-react';
import { useFarmaa } from '../context/FarmaaContext';

export const CommunityView: React.FC = () => {
  const { farmProfile, communityPosts, addCommunityPost, addCommunityReply } = useFarmaa();
  const [title, setTitle] = useState('');
  const [cropTag, setCropTag] = useState('Tomato');
  const [body, setBody] = useState('');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    addCommunityPost({
      id: `POST_${Date.now()}`,
      author: farmProfile.farmerName,
      location: `${farmProfile.district}, ${farmProfile.state}`,
      cropTag,
      title: title.trim(),
      body: body.trim(),
      createdAt: 'Just now',
      isExpertVerified: false,
      replies: [],
    });
    setTitle('');
    setBody('');
  };

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-2xl bg-white border border-[#DDE5DA]">
        <div className="text-xs font-semibold text-[#15803D] flex items-center gap-1.5">
          <Users className="w-4 h-4" />
          <span>Farmer Community & Agronomist Q&A</span>
        </div>
        <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#142017] mt-1">
          Peer Discussions & Expert Consultation Desk
        </h1>
        <p className="text-xs text-[#445648] mt-1">
          Share field observations, ask questions on low-confidence leaf scans, and read vetted KVK agronomy replies.
        </p>
      </div>

      {/* Ask Community / Expert Form */}
      <form
        onSubmit={handleCreatePost}
        className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3 text-xs"
      >
        <div className="font-display font-bold text-sm text-[#142017] flex items-center gap-1.5">
          <MessageSquarePlus className="w-4 h-4 text-[#15803D]" />
          <span>Post a Question to Farmers & Agronomists</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Question title (e.g. Yellow spots on lower leaves)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="sm:col-span-3 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
            required
          />
          <input
            type="text"
            placeholder="Crop tag"
            value={cropTag}
            onChange={(e) => setCropTag(e.target.value)}
            className="rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
          />
        </div>
        <textarea
          rows={2}
          placeholder="Describe symptoms, crop age, weather, or recent sprays..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
          required
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-xl bg-[#14532D] hover:bg-[#166534] text-white font-semibold cursor-pointer"
        >
          Publish Question
        </button>
      </form>

      {/* Posts Feed */}
      <div className="space-y-4">
        {communityPosts.map((post) => (
          <div
            key={post.id}
            className="p-5 rounded-2xl bg-white border border-[#DDE5DA] space-y-3 text-xs"
          >
            <div className="flex items-start justify-between gap-3 border-b border-[#E4EBE1] pb-3">
              <div>
                <div className="text-[11px] text-[#5A6B5E]">
                  <strong className="text-[#15803D]">{post.cropTag}</strong> · {post.author} ({post.location}) · {post.createdAt}
                </div>
                <h3 className="font-display text-base font-bold text-[#142017] mt-1">
                  {post.title}
                </h3>
              </div>
              {post.isExpertVerified && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#15803D] shrink-0">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Agronomist Replied</span>
                </span>
              )}
            </div>

            <p className="text-[#2C3E30] leading-relaxed">{post.body}</p>

            {post.replies.length > 0 && (
              <div className="space-y-2 pt-2">
                {post.replies.map((rep) => (
                  <div
                    key={rep.id}
                    className={`p-3 rounded-xl border ${
                      rep.role === 'Agronomist'
                        ? 'bg-[#F0FDF4] border-[#BBF7D0]'
                        : 'bg-[#FAFBF9] border-[#E4EBE1]'
                    }`}
                  >
                    <div className="font-bold text-[#142017]">
                      {rep.author} · <span className="text-[#15803D]">{rep.role}</span> ·{' '}
                      <span className="font-normal text-[#5A6B5E]">{rep.createdAt}</span>
                    </div>
                    <p className="mt-1 text-[#2C3E30]">{rep.text}</p>
                  </div>
                ))}
              </div>
            )}

            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                placeholder="Write a helpful reply..."
                value={replyDrafts[post.id] || ''}
                onChange={(e) =>
                  setReplyDrafts({ ...replyDrafts, [post.id]: e.target.value })
                }
                className="flex-1 rounded-xl border border-[#DDE5DA] bg-[#FAFBF9] px-3 py-2"
              />
              <button
                onClick={() => {
                  const txt = (replyDrafts[post.id] || '').trim();
                  if (!txt) return;
                  addCommunityReply(post.id, txt);
                  setReplyDrafts({ ...replyDrafts, [post.id]: '' });
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#14532D] text-white font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Reply</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
