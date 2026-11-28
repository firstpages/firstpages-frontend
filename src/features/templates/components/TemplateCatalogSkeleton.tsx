import { PreviewCardGrid } from '@/components/ui/preview-card'
import { Skeleton } from '@/components/ui/skeleton'

export function TemplateCatalogSkeleton() {
  return <div className="catalog-skeleton" role="status">
    <span className="sr-only">디자인을 펼치고 있어요</span>
    <div aria-hidden="true" aria-busy="true">
      <PreviewCardGrid className="template-grid catalog-skeleton-grid">
        {[0, 1, 2, 3].map(index => {
          const sequence = Math.floor(index / 2)
          return <article className="preview-card" key={index}>
            <div className="preview-card-cover"><Skeleton className="catalog-skeleton-cover" sequence={sequence} /></div>
            <div className="preview-card-heading">
              <Skeleton className="catalog-skeleton-title" sequence={sequence} />
            </div>
            <div className="preview-card-subtitle catalog-skeleton-subtitle"><Skeleton sequence={sequence} /></div>
            <div className="preview-card-meta catalog-skeleton-meta"><Skeleton sequence={sequence} /><Skeleton sequence={sequence} /></div>
          </article>
        })}
      </PreviewCardGrid>
    </div>
  </div>
}
