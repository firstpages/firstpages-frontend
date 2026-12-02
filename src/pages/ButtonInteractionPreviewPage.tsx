import { useState } from 'react'
import { motion, useReducedMotion, useSpring } from 'motion/react'
import { buttonPressSpring, pressedButtonScale } from '@/lib/button-press'
import { Button } from '@/components/ui/button'
import './button-interaction-preview.css'

function PressPreviewButton({ label, variant, onClick }: {
  label: string
  variant?: 'secondary'
  onClick: () => void
}) {
  const [pressed, setPressed] = useState(false)
  const reducedMotion = useReducedMotion()
  const scale = useSpring(1, buttonPressSpring)

  function updatePress(nextPressed: boolean) {
    setPressed(nextPressed)
    if (reducedMotion) scale.jump(1)
    else scale.set(nextPressed ? pressedButtonScale : 1)
  }

  return <Button
      variant={variant}
      className="press-demo-button"
      data-pressed={pressed || undefined}
      onPointerDown={(event) => {
        if (event.isPrimary && event.button === 0) updatePress(true)
      }}
      onPointerUp={() => updatePress(false)}
      onPointerCancel={() => updatePress(false)}
      onPointerLeave={() => updatePress(false)}
      onKeyDown={(event) => {
        if (!event.repeat && (event.key === ' ' || event.key === 'Enter')) updatePress(true)
      }}
      onKeyUp={(event) => {
        if (event.key === ' ' || event.key === 'Enter') updatePress(false)
      }}
      onBlur={() => updatePress(false)}
      onClick={onClick}
    >
      <motion.span className="press-demo-surface" style={{ scale }}>{label}</motion.span>
    </Button>
}

export default function ButtonInteractionPreviewPage() {
  const [result, setResult] = useState('')

  return <main className="mobile-wrapper button-interaction-preview">
    <h1>버튼 눌림 효과</h1>
    <p>버튼을 짧게 누르거나 누른 채 잠깐 기다렸다가 떼어 보세요.</p>

    <PressPreviewButton label="확인" onClick={() => setResult('단일 확인 버튼을 눌렀어요')} />

    <div className="button-interaction-pair" role="group" aria-label="취소와 확인">
      <PressPreviewButton label="취소" variant="secondary" onClick={() => setResult('취소 버튼을 눌렀어요')} />
      <PressPreviewButton label="확인" onClick={() => setResult('나란히 배치된 확인 버튼을 눌렀어요')} />
    </div>

    <p className="button-interaction-result" role="status">{result}</p>
  </main>
}
