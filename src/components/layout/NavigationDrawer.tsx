import { Dialog } from '@base-ui/react/dialog'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { NavLink } from 'react-router'
import './navigation-drawer.css'

export function NavigationDrawer({ homePath }: { homePath: string }) {
  return <Dialog.Root>
    <Dialog.Trigger className="icon-button" aria-label="메뉴 열기"><Menu strokeWidth={1.6} aria-hidden="true" /></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Backdrop className="navigation-drawer-backdrop" />
      <div className="navigation-drawer-frame">
        <Dialog.Popup className="navigation-drawer">
          <header className="app-header navigation-drawer-header">
            <Dialog.Title>메뉴</Dialog.Title>
            <Dialog.Close className="icon-button" aria-label="메뉴 닫기"><X strokeWidth={1.6} aria-hidden="true" /></Dialog.Close>
          </header>
          <nav className="navigation-drawer-links" aria-label="메인 메뉴">
            <NavLink to={homePath} end>홈<ArrowUpRight className="navigation-drawer-link-arrow" aria-hidden="true" /></NavLink>
            <NavLink to="/invitations">내 청첩장<ArrowUpRight className="navigation-drawer-link-arrow" aria-hidden="true" /></NavLink>
            <NavLink to="/account">마이페이지<ArrowUpRight className="navigation-drawer-link-arrow" aria-hidden="true" /></NavLink>
          </nav>
        </Dialog.Popup>
      </div>
    </Dialog.Portal>
  </Dialog.Root>
}
