import { useEffect, useRef, useState } from 'react'
import { useModal } from '../../hooks/useModal'

import { Button } from '../Button'
import { CubeIcon, ExpandIcon, RotateIcon, XIcon } from '../icons'
import { createViewer, isWebGLAvailable } from './createViewer'

/**
 * "View in 3D" modal. This file, and Three.js with it, is lazy-loaded, so it is
 * downloaded only when the button is clicked and the main bundle stays the same size.
 */
export default function ModelViewerDialog({ model, productTitle, onClose }) {
  const panelRef = useRef(null)
  const canvasHostRef = useRef(null)
  const viewerRef = useRef(null)
  useModal(true, panelRef, onClose)

  const [webgl] = useState(isWebGLAvailable)
  const [attempt, setAttempt] = useState(0)
  const [status, setStatus] = useState({ kind: 'loading', progress: null })
  const [variants, setVariants] = useState([])
  const [activeVariant, setActiveVariant] = useState(null)
  const [autoRotate, setAutoRotate] = useState(true)
  const [showHint, setShowHint] = useState(true)

  useEffect(() => {
    const host = canvasHostRef.current
    if (!host || !webgl) return
    const viewer = createViewer(host, model.src, {
      onProgress: (progress) => setStatus({ kind: 'loading', progress }),
      onLoad: ({ variants }) => {
        setStatus({ kind: 'ready' })
        setVariants(variants)
        setActiveVariant(variants[0] ?? null)
      },
      onError: (message) => setStatus({ kind: 'error', message }),
      onInteract: () => {
        setAutoRotate(false)
        setShowHint(false)
      },
    })
    viewerRef.current = viewer
    return () => {
      viewer.dispose()
      viewerRef.current = null
    }
  }, [model.src, attempt, webgl])

  useEffect(() => {
    viewerRef.current?.setAutoRotate(autoRotate)
  }, [autoRotate])

  const retry = () => {
    setStatus({ kind: 'loading', progress: null })
    setAutoRotate(true)
    setAttempt((a) => a + 1)
  }

  const chooseVariant = (name) => {
    setActiveVariant(name)
    void viewerRef.current?.selectVariant(name)
  }

  const error = !webgl
    ? 'Your browser or device does not support 3D (WebGL), so the 3D view is not available.'
    : status.kind === 'error'
      ? status.message
      : null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center sm:p-6">
      <div
        className="animate-fade-in absolute inset-0 bg-zinc-950/60 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="viewer-title"
        aria-describedby="viewer-help"
        tabIndex={-1}
        className="animate-fade-in relative flex h-full w-full flex-col overflow-hidden bg-white shadow-2xl outline-none sm:h-[min(88vh,780px)] sm:max-w-5xl sm:rounded-3xl dark:bg-zinc-900"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="min-w-0">
            <h2 id="viewer-title" className="flex items-center gap-2 text-lg font-semibold">
              <CubeIcon className="text-indigo-600 dark:text-indigo-400" />
              View in 3D
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                Demo model
              </span>
            </h2>
            <p className="mt-0.5 truncate text-sm text-zinc-500 dark:text-zinc-400">
              {productTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close 3D viewer"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-xl text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-white"
          >
            <XIcon />
          </button>
        </div>

        {/* Canvas */}
        <div className="relative min-h-0 flex-1 bg-[radial-gradient(ellipse_at_center,var(--color-white)_0%,var(--color-zinc-100)_70%)] dark:bg-[radial-gradient(ellipse_at_center,var(--color-zinc-800)_0%,var(--color-zinc-950)_75%)]">
          <div
            ref={canvasHostRef}
            className={`absolute inset-0 cursor-grab active:cursor-grabbing transition-opacity duration-500 ${status.kind === 'ready' ? 'opacity-100' : 'opacity-0'}`}
            role="img"
            aria-label={`Interactive 3D model of ${model.name}. Drag to rotate, scroll or pinch to zoom.`}
          />

          {status.kind === 'loading' && webgl && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-4"
              role="status"
            >
              <CubeIcon className="size-10 animate-pulse text-indigo-500" />
              <div className="w-48">
                <div className="h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-700">
                  <div
                    className={`h-full rounded-full bg-indigo-600 transition-[width] duration-200 dark:bg-indigo-400 ${status.progress === null ? 'w-1/3 animate-pulse' : ''}`}
                    style={status.progress === null ? undefined : { width: `${status.progress}%` }}
                  />
                </div>
                <p className="mt-2 text-center text-xs text-zinc-500 dark:text-zinc-400">
                  Loading 3D model{status.progress !== null ? ` · ${status.progress}%` : '…'}
                </p>
              </div>
            </div>
          )}

          {error && (
            <div
              className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-6 text-center"
              role="alert"
            >
              <p className="max-w-sm text-sm text-zinc-600 dark:text-zinc-300">{error}</p>
              {webgl && <Button onClick={retry}>Try again</Button>}
            </div>
          )}

          {status.kind === 'ready' && (
            <p
              id="viewer-help"
              className={`pointer-events-none absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full bg-zinc-900/75 px-4 py-2 text-xs whitespace-nowrap text-white backdrop-blur transition-opacity duration-700 ${showHint ? 'opacity-100' : 'opacity-0'}`}
            >
              <ExpandIcon /> Drag to rotate · Scroll or pinch to zoom
            </p>
          )}
        </div>

        {/* Controls */}
        <div className="space-y-3 border-t border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {variants.length > 1 ? (
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Colour">
                <span className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                  Colour:
                </span>
                {variants.map((v) => (
                  <button
                    key={v}
                    type="button"
                    aria-pressed={v === activeVariant}
                    onClick={() => chooseVariant(v)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      v === activeVariant
                        ? 'border-indigo-600 bg-indigo-600 text-white dark:border-indigo-500 dark:bg-indigo-500'
                        : 'border-zinc-300 text-zinc-700 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300 dark:hover:border-zinc-500'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            ) : (
              <span />
            )}

            <div className="flex gap-2">
              <Button
                variant="secondary"
                aria-pressed={autoRotate}
                disabled={status.kind !== 'ready'}
                onClick={() => setAutoRotate((a) => !a)}
                className="h-9 px-3"
              >
                <RotateIcon className={autoRotate ? 'animate-spin [animation-duration:3s]' : ''} />
                Auto-rotate
              </Button>
              <Button
                variant="secondary"
                disabled={status.kind !== 'ready'}
                onClick={() => viewerRef.current?.resetView()}
                className="h-9 px-3"
              >
                Reset view
              </Button>
            </div>
          </div>

          <p className="text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
            Illustrative model, which may differ from the actual product. “{model.name}” by{' '}
            {model.author},{' '}
            <a
              href={model.licenseUrl}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-zinc-600 dark:hover:text-zinc-300"
            >
              {model.license}
            </a>
            , via the{' '}
            <a
              href={model.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="underline hover:text-zinc-600 dark:hover:text-zinc-300"
            >
              Khronos glTF Sample Assets
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  )
}
