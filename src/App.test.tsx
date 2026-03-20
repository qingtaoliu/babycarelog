import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import * as shareModule from './lib/share'

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear()
    vi.restoreAllMocks()
  })

  it('adds a feeding record from the quick action entry', async () => {
    const user = userEvent.setup()

    render(<App />)

    await user.click(screen.getByRole('button', { name: /记吃奶/i }))
    await user.click(screen.getByRole('button', { name: '保存记录' }))

    expect(screen.getByText('母乳亲喂')).toBeInTheDocument()
    expect(within(screen.getByTestId('summary-feeding')).getByText('1')).toBeInTheDocument()
  })

  it('edits and deletes an existing record', async () => {
    window.localStorage.setItem(
      'babycarelog.records.v1',
      JSON.stringify([
        {
          id: 'poop-1',
          type: 'poop',
          timestamp: new Date().toISOString(),
          operator: '妈妈',
          poopStatus: '正常',
          color: '黄',
        },
      ]),
    )

    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(true)
    const user = userEvent.setup()

    render(<App />)

    await user.click(screen.getByText('正常 · 黄色'))
    await user.click(screen.getByRole('button', { name: '稀' }))
    await user.click(screen.getByRole('button', { name: '更新记录' }))

    expect(screen.getByText('稀 · 黄色')).toBeInTheDocument()

    await user.click(screen.getByText('稀 · 黄色'))
    await user.click(screen.getByRole('button', { name: '删除记录' }))

    expect(confirmSpy).toHaveBeenCalled()
    expect(screen.getByText('今天还没有记录')).toBeInTheDocument()
  })

  it('exports today summary by copying when system share is unavailable', async () => {
    window.localStorage.setItem(
      'babycarelog.records.v1',
      JSON.stringify([
        {
          id: 'feed-1',
          type: 'feeding',
          timestamp: new Date().toISOString(),
          operator: '妈妈',
          feedingMode: '瓶喂',
          amount: 120,
        },
      ]),
    )

    const shareSpy = vi.spyOn(shareModule, 'shareTodayText').mockResolvedValue('copied')

    const user = userEvent.setup()
    render(<App />)

    await user.click(screen.getByRole('button', { name: '导出分享' }))

    await waitFor(() => expect(shareSpy).toHaveBeenCalledTimes(1))
    expect(shareSpy.mock.calls[0][0]).toContain('今日护理记录')
    expect(shareSpy.mock.calls[0][1]).toContain('今日汇总：吃奶 1 次')
    expect(screen.getByRole('status')).toHaveTextContent('已复制今日汇总')
  })
})
