import { LoginContainer } from '@/features/auth'
import { AuthLayout } from '@/layouts/AuthLayout'
import { useDocumentTitle } from '@/shared/hooks'

export default function LoginPage() {
  useDocumentTitle('Sign in')
  return (
    <AuthLayout>
      <LoginContainer />
    </AuthLayout>
  )
}
