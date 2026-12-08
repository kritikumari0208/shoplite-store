import { AlertIcon, PackageIcon } from './icons'

/** Shared layout for error and empty states. */
export function StatusMessage({ variant, title, description, action }) {
  const isError = variant === 'error'
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-16 text-center dark:border-zinc-700 dark:bg-zinc-900"
    >
      <div
        className={`mb-4 flex size-12 items-center justify-center rounded-full text-2xl ${
          isError
            ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400'
            : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
        }`}
      >
        {isError ? <AlertIcon /> : <PackageIcon />}
      </div>
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-zinc-500 dark:text-zinc-400">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
