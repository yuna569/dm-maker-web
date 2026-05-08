import Link from "next/link";

interface ContactInfo {
  icon: string;
  value: string;
}

interface BusinessCardProps {
  name: string;
  category: string;
  location: string;
  contacts: ContactInfo[];
  href: string;
}

export default function BusinessCard({
  name,
  category,
  location,
  contacts,
  href,
}: BusinessCardProps) {
  return (
    <Link
      href={href}
      className="bg-white border border-[#d9d7cf] p-4 rounded-lg hover:border-[#111111]/20 transition-all cursor-pointer block"
    >
      <div className="flex justify-between items-start mb-2 gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-lg font-semibold text-[#111111]">{name}</h3>
            <span className="bg-[#9bf1c4] text-[#0f714c] px-2 py-0.5 rounded text-xs font-semibold">
              BUSINESS
            </span>
          </div>
          <p className="text-sm text-[#444748]">
            {category} • {location}
          </p>
        </div>
        <button
          className="material-symbols-outlined text-[#747878] hover:text-[#111111]"
          onClick={(e) => e.preventDefault()}
        >
          more_vert
        </button>
      </div>
      <div className="flex flex-wrap gap-2 sm:gap-4 mt-4 pt-4 border-t border-[#d9d7cf]/30">
        {contacts.map((contact) => (
          <div key={contact.value} className="flex items-center gap-1">
            <span className="material-symbols-outlined text-sm text-[#747878]">
              {contact.icon}
            </span>
            <span className="text-sm text-[#111111]">{contact.value}</span>
          </div>
        ))}
      </div>
    </Link>
  );
}
