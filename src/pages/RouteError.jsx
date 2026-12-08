import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { Button } from '../components/Button'
import { buttonClass } from '../components/buttonClass'
import { StatusMessage } from '../components/StatusMessage'

/**
 * Error boundary for the routes. If a component throws while rendering, the
 * user sees this message instead of a blank white screen.
 */
export default function RouteError() {
  const error = useRouteError()
  if (import.meta.env.DEV) console.error(error)

  const message = isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : 'An unexpected error occurred. Please try again.'

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <StatusMessage
        variant="error"
        title="Something went wrong"
        description={message}
        action={
          <div className="flex flex-wrap justify-center gap-3">
            <Button onClick={() => window.location.reload()}>Reload page</Button>
            <Link to="/" className={buttonClass('secondary')}>
              Go to products
            </Link>
          </div>
        }
      />
    </div>
  )
}
