import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SyncPanel } from '../src/components/SyncPanel'

describe('SyncPanel', () => {
  it('shows the sync code and copies it', async () => {
    const user = userEvent.setup()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()
    render(<SyncPanel syncCode="K7QM-3XRD" offline={false} onLinkCode={vi.fn()} />)

    expect(screen.getByText('K7QM-3XRD')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /copy/i }))
    expect(writeText).toHaveBeenCalledWith('K7QM-3XRD')
    expect(screen.getByRole('button', { name: /copied/i })).toBeInTheDocument()
  })

  it('submits a code from another device', async () => {
    const user = userEvent.setup()
    const onLinkCode = vi.fn().mockResolvedValue('ok')
    render(<SyncPanel syncCode="K7QM-3XRD" offline={false} onLinkCode={onLinkCode} />)

    await user.click(screen.getByRole('button', { name: /use another code/i }))
    await user.type(screen.getByRole('textbox', { name: /sync code/i }), 'ab12 cd34{Enter}')
    expect(onLinkCode).toHaveBeenCalledWith('ab12 cd34')
    expect(screen.queryByRole('textbox', { name: /sync code/i })).not.toBeInTheDocument()
  })

  it.each([
    ['invalid', 'That doesn’t look like a sync code.'],
    ['not-found', 'No favorites found for that code.'],
    ['error', 'Couldn’t reach the server. Try again.'],
  ])('explains a %s result and keeps the input open', async (result, message) => {
    const user = userEvent.setup()
    render(<SyncPanel syncCode="K7QM-3XRD" offline={false} onLinkCode={vi.fn().mockResolvedValue(result)} />)

    await user.click(screen.getByRole('button', { name: /use another code/i }))
    await user.type(screen.getByRole('textbox', { name: /sync code/i }), 'zzzz-zzzz{Enter}')
    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: /sync code/i })).toBeInTheDocument()
  })

  it('says favorites are saved on this device only while offline', () => {
    render(<SyncPanel syncCode={null} offline onLinkCode={vi.fn()} />)
    expect(screen.getByText(/saved on this device only/i)).toBeInTheDocument()
  })
})
