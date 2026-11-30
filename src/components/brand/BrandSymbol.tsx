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

export function BrandSymbol({ size = 32, className }: BrandSymbolProps) {
  return <img className={className} width={size} height={size} src="/images/mascot/favicon.png" alt="" />
}
