import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Clock } from 'lucide-react';
import api, { formatDate } from '../lib/api';
import SafeImage from '../components/SafeImage';

export default function BlogPage() {
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState('All');

  useEffect(() => {
    api
      .get('/blogs')
      .then((res) => setPosts(res.data.posts || []))
      .catch(() => setPosts([]));
  }, []);

  const cats = ['All', ...new Set(posts.map((p) => p.category).filter(Boolean))];
  const filtered = category === 'All' ? posts : posts.filter((p) => p.category === category);

  return (
    <div className="section-container py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="badge-eyebrow mb-3">Arihant Editorial</span>
        <h1 className="font-serif text-5xl font-semibold text-emeraldDeep">The Gifting Journal</h1>
        <p className="text-muted mt-3">
          Stories, gifting etiquette, corporate curation ideas, and guides to thoughtful celebrations.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            className={`rounded-full px-5 py-2 text-xs font-semibold transition ${
              category === c
                ? 'bg-emeraldDark text-ivory shadow-soft'
                : 'border border-sand bg-white text-ink hover:border-gold'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
        {filtered.map((post) => (
          <Link
            key={post._id}
            to={`/blog/${post.slug}`}
            className="group card-luxury bg-white overflow-hidden hover:shadow-elevated flex flex-col"
          >
            <div className="aspect-[16/10] bg-cream overflow-hidden">
              <SafeImage
                src={post.coverImage}
                alt={post.title}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-goldDark mb-2">
                <span>{post.category}</span>
                <span className="inline-flex items-center gap-1 text-muted font-normal normal-case tracking-normal">
                  <Clock className="h-3 w-3" /> {post.readTimeMinutes || 4} min
                </span>
              </div>
              <h2 className="font-serif text-2xl font-semibold text-emeraldDeep group-hover:text-goldDark transition leading-snug">
                {post.title}
              </h2>
              <p className="text-sm text-muted mt-2 line-clamp-3 flex-1">{post.excerpt}</p>
              <div className="mt-4 pt-3 border-t border-sand/60 flex items-center justify-between text-xs">
                <span className="text-muted">{formatDate(post.publishedAt)}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-emeraldDark">
                  Read More <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
