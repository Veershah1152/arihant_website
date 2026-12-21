import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Calendar } from 'lucide-react';
import api, { formatDate } from '../lib/api';
import SafeImage from '../components/SafeImage';

export const renderSimpleMarkdown = (text = '') =>
  text.split('\n\n').map((block, i) => {
    const trimmed = block.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('### ')) {
      return (
        <h3 key={i} className="font-serif text-2xl sm:text-3xl font-semibold text-emeraldDeep mt-7 mb-2">
          {trimmed.replace(/^###\s+/, '')}
        </h3>
      );
    }
    if (trimmed.startsWith('- ')) {
      return (
        <ul key={i} className="list-disc pl-6 space-y-1.5 text-ink/85 leading-relaxed">
          {trimmed.split('\n').map((line, j) => (
            <li key={j} dangerouslySetInnerHTML={{ __html: formatInline(line.replace(/^-\s+/, '')) }} />
          ))}
        </ul>
      );
    }
    return (
      <p
        key={i}
        className="text-base text-ink/85 leading-relaxed"
        dangerouslySetInnerHTML={{ __html: formatInline(trimmed) }}
      />
    );
  });

const formatInline = (str = '') =>
  str
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-emeraldDeep">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em class="italic">$1</em>');

export default function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get(`/blogs/${slug}`)
      .then((res) => setPost(res.data.post))
      .catch(() => setPost(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return <div className="section-container py-20 text-center text-muted">Loading article...</div>;
  }

  if (!post) {
    return (
      <div className="section-container py-24 text-center">
        <h2 className="font-serif text-4xl text-emeraldDeep mb-4">Article Not Found</h2>
        <Link to="/blog" className="btn-primary">Back to Journal</Link>
      </div>
    );
  }

  return (
    <article className="section-container py-10 sm:py-14 max-w-4xl">
      <Link to="/blog" className="inline-flex items-center gap-2 text-xs font-semibold text-goldDark hover:underline mb-6">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Gifting Journal
      </Link>

      <div className="space-y-4 mb-8">
        <span className="badge-eyebrow">{post.category}</span>
        <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-emeraldDeep leading-tight">
          {post.title}
        </h1>
        <div className="flex flex-wrap items-center gap-4 text-xs text-muted">
          <span>By <strong className="text-ink">{post.author}</strong></span>
          <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {formatDate(post.publishedAt)}</span>
          <span className="inline-flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> {post.readTimeMinutes || 4} min read</span>
        </div>
      </div>

      <div className="aspect-[16/9] rounded-3xl overflow-hidden bg-cream shadow-soft mb-10">
        <SafeImage src={post.coverImage} alt={post.title} className="h-full w-full object-cover" />
      </div>

      <div className="card-luxury bg-white p-7 sm:p-12 space-y-5">
        {renderSimpleMarkdown(post.content)}
      </div>
    </article>
  );
}
