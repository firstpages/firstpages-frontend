import { useId } from 'react'
import { QRCodeSVG } from 'qrcode.react'

const heartOutline = 'M104 194 C75 176 8 133 7 77 C6 24 63 4 104 49 C145 4 202 24 201 77 C200 133 133 176 104 194 Z'

function makeDecoration() {
  const modules: string[] = []
  let seed = 417
  for (let y = 0; y < 208; y += 4) {
    for (let x = 0; x < 208; x += 4) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      if (seed < 0x80000000) modules.push(`M${x} ${y}h4v4h-4Z`)
    }
  }
  return modules.join('')
}

const decorativeModules = makeDecoration()

export function InvitationHeartQr({ url }: { url: string }) {
  const clipId = useId()

  return <svg className="dashboard-qr-heart" viewBox="0 0 208 208" role="img" aria-label="청첩장 공유 주소 QR 코드">
    <defs>
      <clipPath id={clipId}><path d={heartOutline} /></clipPath>
    </defs>
    <g clipPath={`url(#${clipId})`}>
      <path fill="currentColor" d={decorativeModules} />
      <QRCodeSVG value={url} x={44} y={43} size={120} marginSize={1} level="M" fgColor="currentColor" aria-hidden="true" />
    </g>
    <path d={heartOutline} fill="none" stroke="currentColor" strokeWidth={2} />
  </svg>
}
