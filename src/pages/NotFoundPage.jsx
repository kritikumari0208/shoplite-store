import { Link } from 'react-router-dom'
import { buttonClass } from '../components/buttonClass'
import { StatusMessage } from '../components/StatusMessage'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <StatusMessage
        variant="empty"
        title="404 · Page not found"
        description="The page you are looking for does not exist."
        action={
          <Link to="/" className={buttonClass('primary')}>
            Go to products
          </Link>
        }
      />
    </div>
  )
}
