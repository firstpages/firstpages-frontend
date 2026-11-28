import { useStudio } from '@/app/store'
import { WelcomeScreen } from '@/features/auth/WelcomeScreen'
import { TemplateCatalog } from '@/features/templates/components/TemplateCatalog'

export default function HomePage() {
  const { user } = useStudio()
  return user ? <TemplateCatalog /> : <WelcomeScreen />
}
