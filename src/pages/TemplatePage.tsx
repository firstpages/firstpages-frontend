import { useParams } from 'react-router'
import { TemplateDetail } from '@/features/templates/components/TemplateDetail'

export default function TemplatePage() { const { id = '' } = useParams(); return <TemplateDetail templateId={id} /> }
