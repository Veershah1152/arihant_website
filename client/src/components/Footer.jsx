import { Link } from 'react-router-dom';
import { Camera, MessageCircle, Mail } from 'lucide-react';
import { useStore } from '../context/AppContext';

export default function Footer() {
  const { settings } = useStore();
  const whatsappUrl = settings?.whatsappNumber
    ? `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
        'Hello Arihant! I would love assistance choosing a thoughtful gift.'
      )}`
    : null;

  return (
    <footer
      id="footer"
      className="no-print bg-light-inverse-surface text-light-inverse-on-surface pt-section-lg pb-gutter-xl"
    >
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-page-margin">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-gutter-xl pb-section-sm border-b border-light-inverse-on-surface/15">
          {/* Brand Intro */}
          <div className="lg:col-span-2 flex flex-col gap-gutter-md">
            <Link
              to="/"
              className="font-headline text-headline-md text-light-inverse-on-surface tracking-wider w-fit"
            >
              ARIHANT
            </Link>
            <p className="font-body text-body-md text-light-inverse-on-surface/80 max-w-sm text-pretty">
              {settings?.footerAboutText ||
                'A modern Indian gifting atelier crafting thoughtful keepsakes, personalized hampers, and celebratory experiences for life’s defining moments.'}
            </p>
            <div className="flex items-center gap-gutter-md pt-gutter-xs">
              <a
                href={settings?.socialLinks?.instagram || '#'}
                target="_blank"
                rel="noreferrer"
                aria-label="Arihant Instagram"
                className="text-light-inverse-on-surface/80 hover:text-accent transition-colors"
              >
                <Camera className="h-5 w-5" strokeWidth={1.75} />
              </a>
              {whatsappUrl && (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Arihant WhatsApp Concierge"
                  className="text-light-inverse-on-surface/80 hover:text-accent transition-colors"
                >
                  <MessageCircle className="h-5 w-5" strokeWidth={1.75} />
                </a>
              )}
              <a
                href={`mailto:${settings?.email || 'concierge@arihantgifts.com'}`}
                aria-label="Arihant Email"
                className="text-light-inverse-on-surface/80 hover:text-accent transition-colors"
              >
                <Mail className="h-5 w-5" strokeWidth={1.75} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-accent uppercase tracking-widest mb-gutter-xs">
              Quick Links
            </h3>
            <Link
              to="/about"
              className="font-body text-body-sm text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface transition-colors"
            >
              About Us
            </Link>
            <Link
              to="/shop"
              className="font-body text-body-sm text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface transition-colors"
            >
              Curated Collections
            </Link>
            <Link
              to="/shop?customizable=true"
              className="font-body text-body-sm text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface transition-colors"
            >
              Personalization Studio
            </Link>
            <Link
              to="/contact?type=corporate_gifting"
              className="font-body text-body-sm text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface transition-colors"
            >
              Corporate Gifting
            </Link>
            <Link
              to="/track-order"
              className="font-body text-body-sm text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface transition-colors"
            >
              Track Your Order
            </Link>
          </div>

          {/* Shop Categories */}
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-accent uppercase tracking-widest mb-gutter-xs">
              Shop Categories
            </h3>
            <Link
              to="/shop?category=birthday-gifts"
              className="font-body text-body-sm text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface transition-colors"
            >
              Birthday &amp; Anniversary
            </Link>
            <Link
              to="/shop?category=wedding-gifts"
              className="font-body text-body-sm text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface transition-colors"
            >
              Wedding Trousseau
            </Link>
            <Link
              to="/shop?category=festival-gifts"
              className="font-body text-body-sm text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface transition-colors"
            >
              Festive Hampers
            </Link>
            <Link
              to="/shop?category=home-decor-gifts"
              className="font-body text-body-sm text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface transition-colors"
            >
              Home Decor Gifts
            </Link>
            <Link
              to="/shop?category=gift-hampers"
              className="font-body text-body-sm text-light-inverse-on-surface/80 hover:text-light-inverse-on-surface transition-colors"
            >
              Gourmet Gift Boxes
            </Link>
          </div>

          {/* Concierge & Policies */}
          <div className="flex flex-col gap-gutter-sm">
            <h3 className="font-label text-label-md text-accent uppercase tracking-widest mb-gutter-xs">
              Concierge &amp; Policies
            </h3>
            <p className="font-body text-body-sm text-light-inverse-on-surface/80">
              {settings?.email || 'concierge@arihantgifts.com'}
            </p>
            <p className="font-body text-body-sm text-light-inverse-on-surface/80 tabular-nums">
              {settings?.phone || '+91 98200 12345'}
            </p>
            <p className="font-body text-body-sm text-light-inverse-on-surface/70">
              {settings?.address || '14 Heritage Arcade, MG Road, Pune, India'}
            </p>
            <div className="flex flex-wrap gap-x-gutter-md gap-y-gutter-xs pt-gutter-xs">
              <Link
                to="/shipping-policy"
                className="font-body text-body-sm text-light-inverse-on-surface/70 hover:text-light-inverse-on-surface transition-colors"
              >
                Shipping Policy
              </Link>
              <Link
                to="/return-policy"
                className="font-body text-body-sm text-light-inverse-on-surface/70 hover:text-light-inverse-on-surface transition-colors"
              >
                Returns &amp; Refunds
              </Link>
              <Link
                to="/privacy-policy"
                className="font-body text-body-sm text-light-inverse-on-surface/70 hover:text-light-inverse-on-surface transition-colors"
              >
                Privacy
              </Link>
              <Link
                to="/terms"
                className="font-body text-body-sm text-light-inverse-on-surface/70 hover:text-light-inverse-on-surface transition-colors"
              >
                Terms
              </Link>
            </div>
          </div>
        </div>

        <div className="pt-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-md">
          <p className="font-body text-body-sm text-light-inverse-on-surface/70">
            © {new Date().getFullYear()} Arihant Gifting Atelier. All rights reserved.
          </p>
          <p className="font-body text-body-sm text-light-inverse-on-surface/70">
            Secure Payments via Razorpay • Cash on Delivery Available
          </p>
        </div>
      </div>

      {/* Floating WhatsApp Concierge */}
      {whatsappUrl && (
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat with Arihant Concierge on WhatsApp"
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full bg-light-primary text-light-on-primary border border-accent/40 px-4 py-2.5 font-label text-label-md shadow-elevated hover:bg-light-on-primary-container transition-colors"
        >
          <MessageCircle className="h-4 w-4 text-accent" />
          <span className="hidden sm:inline">Concierge</span>
        </a>
      )}
    </footer>
  );
}
