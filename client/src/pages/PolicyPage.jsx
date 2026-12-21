import { useStore } from '../context/AppContext';
import { renderSimpleMarkdown } from './BlogDetailPage';

const POLICY_META = {
  privacy: { title: 'Privacy Policy', eyebrow: 'Legal & Trust' },
  shipping: { title: 'Shipping & Delivery Policy', eyebrow: 'Pan-India Dispatch' },
  returns: { title: 'Return & Replacement Policy', eyebrow: 'Quality Promise' },
  refunds: { title: 'Refund & Cancellation Policy', eyebrow: 'Customer Assurance' },
  terms: { title: 'Terms & Conditions', eyebrow: 'Store Guidelines' },
};

export default function PolicyPage({ type = 'privacy' }) {
  const { settings } = useStore();
  const meta = POLICY_META[type] || POLICY_META.privacy;
  const content =
    settings?.policies?.[type] ||
    `This policy is managed dynamically from the Arihant Admin Dashboard under Website Settings. For assistance, write to ${settings?.email || 'concierge@arihantgifts.com'}.`;

  return (
    <div className="section-container py-12 sm:py-16 max-w-4xl">
      <div className="text-center mb-10">
        <span className="badge-eyebrow mb-3">{meta.eyebrow}</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-emeraldDeep">
          {meta.title}
        </h1>
      </div>
      <div className="card-luxury bg-white p-7 sm:p-12 space-y-4">
        {renderSimpleMarkdown(content)}
      </div>
    </div>
  );
}
