type BrandSymbolProps = {
  size?: number
  className?: string
}

function BrandHeartArtwork() {
  return <>
    <path d="M32 51.5c-2.7-1.8-10-7.2-10-12.2 0-5.3 6.5-7.1 10-2.7 3.5-4.4 10-2.6 10 2.7 0 5-7.3 10.4-10 12.2Z" fill="var(--brand-symbol)" />
    <path d="M25.5 39.5c0-1.5 1.1-2.3 2.3-2" stroke="var(--brand-symbol-highlight)" strokeWidth="1.7" strokeLinecap="round" />
  </>
}

export function BrandHeart({ size = 28, className }: BrandSymbolProps) {
  return <svg className={className} width={size} height={size} viewBox="20 32 24 22" fill="none" aria-hidden="true" focusable="false"><BrandHeartArtwork /></svg>
}

/** The mascot's invitation envelope, kept simple enough for the app wordmark. */
export function BrandSymbol({ size = 32, className }: BrandSymbolProps) {
  return <svg className={className} width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false">
    <path d="M9 29.5 28.5 13a5.5 5.5 0 0 1 7 0L55 29.5V50H9Z" fill="var(--brand-symbol-soft)" stroke="var(--brand-symbol-line)" strokeWidth="1.7" strokeLinejoin="round" />
    <rect x="15" y="8" width="34" height="39" rx="3.5" fill="#FFFBF5" stroke="#DFCEB9" strokeWidth="1.7" />
    <path d="M23 17h18M23 22h12" stroke="#DFCEB9" strokeWidth="1.7" strokeLinecap="round" />
    <path d="M8 29.5 29.1 43a5.5 5.5 0 0 0 5.8 0L56 29.5V51a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5Z" fill="#F8EBD9" stroke="#D9C4A9" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="m10 53 15-12m29 12L39 41" stroke="#D9C4A9" strokeWidth="1.7" strokeLinecap="round" />
    <BrandHeartArtwork />
  </svg>
}
