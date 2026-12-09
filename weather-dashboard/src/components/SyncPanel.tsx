'use client'

import { useState, useRef, useEffect } from 'react'
import type { LinkResult } from '../hooks/useFavorites'

interface SyncPanelProps {
  syncCode: string | null
  offline: boolean
  onLinkCode: (code: string) => Promise<LinkResult>
}

const MESSAGES: Record<Exclude<LinkResult, 'ok'>, string> = {
  invalid: 'That doesn’t look like a sync code.',
  'not-found': 'No favorites found for that code.',
  error: 'Couldn’t reach the server. Try again.',
}

const linkButton = 'underline-offset-2 hover:underline hover:text-white transition-colors duration-150'

// One quiet line under the saved cities: this device's sync code, or a field to enter another.
export function SyncPanel({ syncCode, offline, onLinkCode }: SyncPanelProps) {
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState('')
  const [message, setMessage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (editing) inputRef.current?.focus()
  }, [editing])

  useEffect(() => {
    if (!copied) return
    const t = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(t)
  }, [copied])

  const copy = async () => {
    if (!syncCode) return
    await navigator.clipboard.writeText(syncCode)
    setCopied(true)
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusy(true)
    const result = await onLinkCode(value)
    setBusy(false)
    if (result === 'ok') {
      setEditing(false)
      setValue('')
      setMessage(null)
    } else {
      setMessage(MESSAGES[result])
    }
  }

  if (editing) {
    return (
      <form onSubmit={submit} className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/75">
        <label htmlFor="sync-code-input">Sync code</label>
        <input
          id="sync-code-input"
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="XXXX-XXXX"
          autoComplete="off"
          spellCheck={false}
          className="w-32 h-8 px-2.5 rounded-md bg-white/10 text-white placeholder:text-white/40 font-semibold tracking-wider uppercase"
        />
        <button type="submit" disabled={busy} className="h-8 px-3 rounded-md bg-white text-navy font-semibold disabled:opacity-60">
          {busy ? 'Loading…' : 'Load favorites'}
        </button>
        <button type="button" onClick={() => { setEditing(false); setMessage(null) }} className={linkButton}>
          Cancel
        </button>
        {message && <p role="alert" className="w-full text-white">{message}</p>}
      </form>
    )
  }

  if (!syncCode) {
    return offline ? <p className="text-sm text-white/75">Favorites are saved on this device only.</p> : null
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/75">
      <span>
        Sync code <span className="font-semibold tracking-wider text-white">{syncCode}</span>
      </span>
      <button type="button" onClick={copy} className={linkButton}>
        {copied ? 'Copied' : 'Copy'}
      </button>
      <span aria-hidden="true">·</span>
      <button type="button" onClick={() => setEditing(true)} className={linkButton}>
        Use another code
      </button>
      {offline && <span className="text-white/60">Offline: changes are saved on this device.</span>}
    </div>
  )
}
