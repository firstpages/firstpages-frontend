import { ArrowRight, HeartHandshake, Mail } from 'lucide-react'
import { Link } from 'react-router'

export function AccountPrompt({ next, title = '우리의 첫 장을 함께 만들어요', description = '로그인하면 청첩장을 만들고 관리할 수 있어요.', headingLevel: Heading = 'h1' }: { next: string; title?: string; description?: string; headingLevel?: 'h1' | 'h2' }) {
  return <div className="account-prompt"><div className="account-prompt-art"><Mail size={47} strokeWidth={1} /><HeartHandshake size={23} strokeWidth={1.2} /></div><span className="account-kicker">소중한 시작을 위한 준비</span><Heading>{title}</Heading><p>{description}</p><Link className="button primary" to={`/login?${new URLSearchParams({ next })}`}>로그인하고 시작하기<ArrowRight size={17} /></Link></div>
}
