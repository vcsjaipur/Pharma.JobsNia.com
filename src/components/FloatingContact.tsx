import { MessageCircle, Phone } from 'lucide-react';
import { BRAND } from '../data/jobs';

export function FloatingContact() {
  const waHref = `https://wa.me/${BRAND.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${BRAND.name}, I would like assistance regarding corporate pharma job openings.`
  )}`;
  return (
    <div
      className="fixed bottom-20 lg:bottom-4 right-4 z-30 flex items-center gap-2"
      aria-label="Contact VCS Pharma Jobs"
    >
      <a
        href={waHref}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#16A34A] text-white text-[12px] font-semibold shadow-card-hover hover:bg-[#15803D] transition-colors whitespace-nowrap"
        title="WhatsApp VCS Pharma Jobs"
      >
        <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">WhatsApp</span>
      </a>
      <a
        href={`tel:${BRAND.phoneIntl}`}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1D6FD8] text-white text-[12px] font-semibold shadow-card-hover hover:bg-[#1558B0] transition-colors whitespace-nowrap tabular-nums"
        title={`Call Now ${BRAND.phone}`}
      >
        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Call {BRAND.phone}</span>
      </a>
    </div>
  );
}
