import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { X, ArrowRight } from 'lucide-react';
import api from '../lib/api';
import SafeImage from '../components/SafeImage';

export default function GalleryPage() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('All');
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    api
      .get('/gallery')
      .then((res) => setItems(res.data.items || []))
      .catch(() => setItems([]));
  }, []);

  const cats = ['All', 'Hampers', 'Weddings', 'Corporate', 'Festivals', 'Personalized', 'Unboxing', 'Home Decor'];
  const visible = filter === 'All' ? items : items.filter((i) => i.category === filter);

  return (
    <div className="section-container py-12 sm:py-16">
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="badge-eyebrow mb-3">Visual Inspiration</span>
        <h1 className="font-serif text-5xl font-semibold text-emeraldDeep">Arihant Gallery</h1>
        <p className="text-muted mt-3">
          Real unboxing moments, bespoke wedding hampers, executive corporate suites, and handcrafted festive editions.
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-2 mb-10">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              filter === c
                ? 'bg-emeraldDark text-ivory shadow-soft'
                : 'border border-sand bg-white text-ink hover:border-gold'
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((item) => (
          <button
            key={item._id}
            onClick={() => setLightbox(item)}
            className="group relative aspect-[4/4] rounded-3xl overflow-hidden bg-cream shadow-soft hover:shadow-elevated text-left"
          >
            <SafeImage
              src={item.image}
              alt={item.title}
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-emeraldDeep/85 via-transparent to-transparent flex flex-col justify-end p-6">
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-goldLight">
                {item.category}
              </span>
              <h3 className="font-serif text-2xl font-semibold text-ivory">{item.title}</h3>
              {item.caption && <p className="text-xs text-ivory/80 mt-1 line-clamp-2">{item.caption}</p>}
            </div>
          </button>
        ))}
      </div>

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-[80] bg-emeraldDeep/85 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-3xl w-full bg-ivory rounded-3xl overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2"
          >
            <button
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 z-10 h-9 w-9 rounded-full bg-white/90 flex items-center justify-center hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>
            <SafeImage src={lightbox.image} alt={lightbox.title} className="w-full h-full object-cover aspect-square" />
            <div className="p-8 flex flex-col justify-center space-y-4">
              <span className="badge-eyebrow w-fit">{lightbox.category}</span>
              <h3 className="font-serif text-3xl font-semibold text-emeraldDeep">{lightbox.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{lightbox.caption}</p>
              {lightbox.productLink && (
                <Link to={lightbox.productLink} className="btn-primary w-fit mt-2">
                  Shop This Look <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
