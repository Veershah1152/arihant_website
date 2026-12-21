import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, MessageCircle, Instagram, Facebook, Linkedin } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { useStore } from '../context/AppContext';

export default function Footer() {
  const { settings, categories } = useStore();
  const whatsappUrl = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
        'Hello Arihant! I would love help selecting a thoughtful gift.'
      )}`
    : null;

  return (
    <footer className="no-print bg-emeraldDeep text-ivory/85 border-t border-gold/25">
      <div className="section-container pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-ivory/10">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">
            <BrandLogo variant="light" size="lg" />
            <p className="text-sm leading-relaxed text-ivory/70 max-w-sm">
              {settings?.footerAboutText ||
                'Arihant curates thoughtful, heirloom-quality gifts for every milestone — crafted with artisanal care, bespoke personalization, and timeless presentation.'}
            </p>
            <div className="flex items-center gap-3 pt-1">
              {settings?.socialLinks?.instagram && (
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="h-9 w-9 rounded-full border border-ivory/20 flex items-center justify-center hover:border-gold hover:text-goldLight transition"
                  aria-label="Instagram"
                >
                  <Instagram className="h-4 w-4" />
                </a>
              )}
              {settings?.socialLinks?.facebook && (
                <a
                  href={settings.socialLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="h-9 w-9 rounded-full border border-ivory/20 flex items-center justify-center hover:border-gold hover:text-goldLight transition"
                  aria-label="Facebook"
                >
                  <Facebook className="h-4 w-4" />
                </a>
              )}
              {settings?.socialLinks?.linkedin && (
                <a
                  href={settings.socialLinks.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="h-9 w-9 rounded-full border border-ivory/20 flex items-center justify-center hover:border-gold hover:text-goldLight transition"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              )}
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold/15 px-3.5 py-2 text-xs font-semibold text-goldLight hover:bg-gold hover:text-emeraldDeep transition"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Concierge
                </a>
              )}
            </div>
          </div>

          {/* Categories */}
          <div className="lg:col-span-3">
            <h4 className="font-serif text-lg font-semibold text-goldLight mb-4 tracking-wide">
              Gift Collections
            </h4>
            <ul className="space-y-2.5 text-sm">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat._id}>
                  <Link
                    to={`/shop?category=${cat.slug}`}
                    className="text-ivory/70 hover:text-goldLight transition"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Explore & Policies */}
          <div className="lg:col-span-2">
            <h4 className="font-serif text-lg font-semibold text-goldLight mb-4 tracking-wide">
              Arihant House
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/about" className="text-ivory/70 hover:text-goldLight transition">
                  Our Story
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="text-ivory/70 hover:text-goldLight transition">
                  Gifting Gallery
                </Link>
              </li>
              <li>
                <Link to="/blog" className="text-ivory/70 hover:text-goldLight transition">
                  Gifting Journal
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="text-ivory/70 hover:text-goldLight transition">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/contact?type=corporate_gifting" className="text-ivory/70 hover:text-goldLight transition">
                  Corporate Concierge
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-ivory/70 hover:text-goldLight transition">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Concierge Contact */}
          <div className="lg:col-span-3 space-y-3">
            <h4 className="font-serif text-lg font-semibold text-goldLight mb-4 tracking-wide">
              Visit & Connect
            </h4>
            <div className="flex items-start gap-2.5 text-sm text-ivory/75">
              <MapPin className="h-4 w-4 text-goldLight shrink-0 mt-0.5" />
              <span>{settings?.address || '14 Heritage Arcade, MG Road, Pune, India'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-ivory/75">
              <Phone className="h-4 w-4 text-goldLight shrink-0" />
              <span>{settings?.phone || '+91 98200 12345'}</span>
            </div>
            <div className="flex items-center gap-2.5 text-sm text-ivory/75">
              <Mail className="h-4 w-4 text-goldLight shrink-0" />
              <span>{settings?.email || 'concierge@arihantgifts.com'}</span>
            </div>
            <p className="text-xs text-ivory/55 pt-1">
              {settings?.businessHours || 'Mon – Sat, 10:00 AM – 7:30 PM IST'}
            </p>
          </div>
        </div>

        {/* Bottom Legal Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/55">
          <p>© {new Date().getFullYear()} Arihant Gifting. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <Link to="/privacy-policy" className="hover:text-goldLight transition">
              Privacy Policy
            </Link>
            <Link to="/shipping-policy" className="hover:text-goldLight transition">
              Shipping Policy
            </Link>
            <Link to="/return-policy" className="hover:text-goldLight transition">
              Return Policy
            </Link>
            <Link to="/refund-policy" className="hover:text-goldLight transition">
              Refund Policy
            </Link>
            <Link to="/terms" className="hover:text-goldLight transition">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>

      {/* Floating WhatsApp Concierge Button */}
      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with Arihant Concierge on WhatsApp"
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full bg-emeraldDark text-ivory border border-gold/50 px-4 py-2.5 text-xs font-semibold shadow-elevated hover:bg-emeraldSoft hover:scale-105 transition"
        >
          <MessageCircle className="h-4 w-4 text-goldLight" />
          <span className="hidden sm:inline">Gift Concierge</span>
        </a>
      )}
    </footer>
  );
}
