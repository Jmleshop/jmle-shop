import { SOCIAL_NETWORKS, type BusinessInfo, type SocialNetwork } from "@/lib/business-info";
import { cn } from "@/lib/cn";

const LABELS: Record<SocialNetwork, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  facebook: "Facebook",
};

/** Schlichte einfarbige Symbole; TikTok fehlt in lucide. */
const PATHS: Record<SocialNetwork, React.ReactNode> = {
  instagram: (
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.2 6.8h.01" />
    </g>
  ),
  tiktok: (
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M13.5 3v12.2a3.9 3.9 0 1 1-3.9-3.9M13.5 3c.4 3 2.4 4.9 5.5 5.1"
    />
  ),
  facebook: (
    <path
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16.5 3.5H15a4 4 0 0 0-4 4V21M7.5 12h7.5"
    />
  ),
};

const iconClass =
  "inline-flex h-11 w-11 items-center justify-center rounded-full border border-orange-200 bg-white text-brand-red";

/** Alle Netzwerke als Icon; verlinkt erst, wenn im Admin ein Konto hinterlegt ist. */
export default function SocialLinks({
  business,
  className,
}: {
  business: BusinessInfo;
  className?: string;
}) {
  return (
    <ul className={cn("flex flex-wrap gap-2", className)}>
      {SOCIAL_NETWORKS.map((network) => {
        const url = business[network];
        const icon = (
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
            {PATHS[network]}
          </svg>
        );
        return (
          <li key={network}>
            {url ? (
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={LABELS[network]}
                title={LABELS[network]}
                className={cn(
                  iconClass,
                  "transition-colors hover:border-brand-orange hover:text-brand-orange focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-orange"
                )}
              >
                {icon}
              </a>
            ) : (
              <span role="img" aria-label={LABELS[network]} className={iconClass}>
                {icon}
              </span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
