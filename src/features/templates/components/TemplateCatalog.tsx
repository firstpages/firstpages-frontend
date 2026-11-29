import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router'
import { Button } from '@/components/ui/button'
import { ListSortToggle } from '@/components/ui/list-sort-toggle'
import { PreviewCard, PreviewCardGrid } from '@/components/ui/preview-card'
import { PageHeading } from '@/components/layout/PageHeading'
import { centerHorizontalItem } from '@/lib/horizontal-scroll'
import { templateListQuery } from '../api'
import { rememberCatalogPosition, restoreCatalogPosition } from '../navigation'
import { TemplateCover } from './TemplateCover'
import { TemplateCatalogSkeleton } from './TemplateCatalogSkeleton'
import '../templates.css'

export function TemplateCatalog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const style = searchParams.get('style') || '전체'
  const location = useLocation()
  const [sort, setSort] = useState<'latest' | 'name'>('latest')
  const sortLabel = sort === 'latest' ? '최신순' : '이름순'
  const nextSortLabel = sort === 'latest' ? '이름순' : '최신순'
  const filterList = useRef<HTMLDivElement>(null)
  const { data, isPending, isError, refetch } = useQuery(templateListQuery)
  const filters = ['전체', ...new Set((data ?? []).flatMap(template => template.tags))]
  const catalogPath = `${location.pathname}${location.search}`

  useEffect(() => { if (!isPending) restoreCatalogPosition(catalogPath) }, [catalogPath, isPending])

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const list = filterList.current
      const selected = list?.querySelector<HTMLButtonElement>('[aria-pressed=true]')
      if (list && selected) centerHorizontalItem(list, selected)
    })
    return () => cancelAnimationFrame(frame)
  }, [data, style])

  useEffect(() => {
    const list = filterList.current
    if (!list) return
    let width = list.clientWidth
    const resize = new ResizeObserver(() => {
      if (width === list.clientWidth) return
      width = list.clientWidth
      const target = list.querySelector<HTMLButtonElement>(':focus-visible') ?? list.querySelector<HTMLButtonElement>('[aria-pressed=true]')
      if (target) centerHorizontalItem(list, target, 'instant')
    })
    resize.observe(list)
    return () => resize.disconnect()
  }, [])

  function changeFilter(nextStyle: string) {
    if (nextStyle === style) return
    const params = new URLSearchParams(searchParams)
    if (nextStyle === '전체') params.delete('style'); else params.set('style', nextStyle)
    setSearchParams(params, { replace: true })
  }

  const visible = (data ?? [])
    .filter(template => style === '전체' || template.tags.includes(style))
    .sort((a, b) => sort === 'name'
      ? a.name.localeCompare(b.name, 'ko') || b.templateId - a.templateId
      : b.templateId - a.templateId)

  return (
    <div className="catalog-page">
      <section className="catalog-designs page-content" aria-labelledby="designs-heading">
        <PageHeading title="어떤 첫 장을 펼칠까요?" subtitle="마음에 닿는 디자인" titleId="designs-heading" />
        <div className="catalog-filter-line">
          <div ref={filterList} className="catalog-filter-scroll" role="group" aria-label="디자인 스타일">
            {filters.map((filter) => <button key={filter} type="button" className={`chip ${style === filter ? 'active' : ''}`} aria-pressed={style === filter} onFocus={event => { if (filterList.current && event.currentTarget.matches(':focus-visible')) centerHorizontalItem(filterList.current, event.currentTarget) }} onClick={event => { if (filterList.current) centerHorizontalItem(filterList.current, event.currentTarget); changeFilter(filter) }}>{filter}</button>)}
          </div>
        </div>
        <div className="catalog-results-bar">
          <ListSortToggle label={sortLabel} nextLabel={nextSortLabel} onToggle={() => setSort(previous => previous === 'latest' ? 'name' : 'latest')} />
        </div>

        {isPending ? <TemplateCatalogSkeleton /> : isError ? <div className="empty-state"><h3>디자인을 불러오지 못했어요</h3><p>잠시 후 다시 시도해 주세요.</p><Button variant="secondary" onClick={() => void refetch()}>다시 불러오기</Button></div> : visible.length === 0 ? <div className="empty-state"><h3>{style === '전체' ? '선택할 수 있는 디자인이 없어요' : '이 스타일의 디자인을 준비 중이에요'}</h3>{style !== '전체' && <Button variant="secondary" onClick={() => changeFilter('전체')}>전체 디자인 보기</Button>}</div> : <PreviewCardGrid className="template-grid">
          {visible.map((template) => <PreviewCard
            key={template.id}
            className="template-card"
            to={`/templates/${template.id}`}
            state={{ catalogPath }}
            onNavigate={() => rememberCatalogPosition(catalogPath)}
            title={template.name}
            linkLabel={`${template.name} 디자인 자세히 보기`}
            cover={<TemplateCover template={template} thumbnail />}
            subtitle={template.subtitle}
            meta={template.tags.map(tag => <span className="preview-card-tag" key={tag}>{tag}</span>)}
          />)}
        </PreviewCardGrid>}
      </section>
    </div>
  )
}
