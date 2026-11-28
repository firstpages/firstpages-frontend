import type { ReactNode, RefObject } from 'react'
import { ScrollFade } from './scroll-fade'
import './bottom-action.css'

export function BottomAction({ targetRef, children }: { targetRef?: RefObject<HTMLElement | null>; children: ReactNode }) {
  return <footer className="bottom-action">
    {targetRef && <ScrollFade targetRef={targetRef} />}
    {children}
  </footer>
}
