import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RecordEditor } from './RecordEditor'
import { createEmptyDraft } from '../lib/draft'

describe('RecordEditor', () => {
  it('renders each record branch and wires primary actions', async () => {
    const user = userEvent.setup()
    const onChange = vi.fn()
    const onClose = vi.fn()
    const onSubmit = vi.fn()
    const onDelete = vi.fn()

    const { rerender } = render(
      <RecordEditor
        draft={createEmptyDraft('feeding')}
        mode="create"
        onChange={onChange}
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    )

    expect(screen.getByText('吃奶方式')).toBeInTheDocument()
    await user.click(screen.getByRole('tab', { name: '拉屎' }))
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ type: 'poop' }))

    rerender(
      <RecordEditor
        draft={createEmptyDraft('poop')}
        mode="create"
        onChange={onChange}
        onClose={onClose}
        onSubmit={onSubmit}
      />,
    )
    expect(screen.getByText('便便状态')).toBeInTheDocument()

    rerender(
      <RecordEditor
        draft={createEmptyDraft('pumping')}
        mode="edit"
        onChange={onChange}
        onClose={onClose}
        onSubmit={onSubmit}
        onDelete={onDelete}
      />,
    )

    expect(screen.getByText('吸奶侧别')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: '关闭' }))
    await user.click(screen.getByRole('button', { name: '更新记录' }))
    await user.click(screen.getByRole('button', { name: '删除记录' }))

    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onDelete).toHaveBeenCalledTimes(1)
  })
})
