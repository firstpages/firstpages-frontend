import { WelcomeScreen } from '@/features/auth/WelcomeScreen'

// Legacy email/signup/recovery URLs intentionally resolve to Kakao-only welcome.
export default function AuthPage() { return <WelcomeScreen /> }
