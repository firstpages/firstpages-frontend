import { accountPolicies } from '@/features/account/account-policies'
import { privacyPolicy } from '@/features/account/privacy-policy'
import { serviceTerms } from '@/features/account/service-terms'
import '@/features/account/account.css'

export function TermsPage() {
  return <article className="account-policy-page account-terms page-content">
    <header>
      <h1>{accountPolicies.terms.title}</h1>
      <p>시행일 <time dateTime="2026-12-01">2026년 12월 1일</time></p>
    </header>
    {serviceTerms.map((chapter, chapterIndex) => {
      const precedingArticles = serviceTerms.slice(0, chapterIndex).reduce((count, item) => count + item.articles.length, 0)

      return <section className="account-terms-chapter" key={chapter.title}>
        <h2>제{chapterIndex + 1}장 {chapter.title}</h2>
        {chapter.articles.map((article, index) => <section className="account-terms-article" key={article.title}>
          <h3>제{precedingArticles + index + 1}조 ({article.title})</h3>
          {article.paragraphs?.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
          {article.items && <ol>{article.items.map(item => <li key={typeof item === 'string' ? item : item.emphasis}>
            {typeof item === 'string' ? item : <>{item.lead}<strong>{item.emphasis}</strong>{item.rest}</>}
          </li>)}</ol>}
        </section>)}
        {chapterIndex === serviceTerms.length - 1 && <section className="account-terms-article">
          <h3>제13조 (운영자 및 문의처)</h3>
          <p>운영 주체 <strong>첫장</strong></p>
          <p>서비스 문의 및 권리 침해 신고 <a href="mailto:7aehoon@gmail.com">7aehoon@gmail.com</a></p>
        </section>}
      </section>
    })}
  </article>
}

export function PrivacyPage() {
  return <article className="account-policy-page account-terms page-content">
    <header>
      <h1>{accountPolicies.privacy.title}</h1>
      <p>시행일 <time dateTime="2026-12-01">2026년 12월 1일</time></p>
    </header>
    <p>첫장은 모바일 청첩장 서비스에서 개인정보를 어떻게 처리하는지 아래와 같이 안내해요.</p>
    {privacyPolicy.map((section, index) => <section className="account-terms-article" key={section.title}>
      <h2>{index + 1}. {section.title}</h2>
      {section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
    </section>)}
    <section className="account-terms-article">
      <h2>{privacyPolicy.length + 1}. 개인정보 문의처</h2>
      <p>운영 주체 <strong>첫장</strong></p>
      <p>개인정보 문의 및 권리 행사 <a href="mailto:7aehoon@gmail.com">7aehoon@gmail.com</a></p>
    </section>
  </article>
}
