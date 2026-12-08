/** A titled group inside the filter panel; the group is named by its heading for screen readers. */
export function FilterSection({ title, id, action, children }) {
  return (
    <section
      role="group"
      aria-labelledby={id}
      className="border-b border-zinc-200 py-5 first:pt-0 last:border-b-0 dark:border-zinc-800"
    >
      <div className="mb-3 flex min-h-5 items-center justify-between">
        <h3 id={id} className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          {title}
        </h3>
        {action}
      </div>
      {children}
    </section>
  )
}

export const linkButtonClass =
  'text-xs font-medium text-indigo-600 hover:text-indigo-800 hover:underline dark:text-indigo-400 dark:hover:text-indigo-300'
