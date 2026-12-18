import { afterEach, describe, expect, it, vi } from 'vitest'
import { platform, setPlatformOverride } from '.'

describe('platform', () => {
  afterEach(() => {
    setPlatformOverride(null)
    vi.unstubAllGlobals()
  })

  it('detects Gecko from the user agent', () => {
    expect(platform.gecko).toBe(false)
    vi.stubGlobal('navigator', {
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64; rv:128.0) Gecko/20100101 Firefox/128.0',
      platform: 'Linux x86_64',
      maxTouchPoints: 0,
    })
    expect(platform.gecko).toBe(true)
    expect(platform.webkit).toBe(false)
  })

  it('detects macOS desktop but not iPadOS reporting as MacIntel', () => {
    vi.stubGlobal('navigator', { userAgent: '', platform: 'MacIntel', maxTouchPoints: 0 })
    expect(platform.mac).toBe(true)
    vi.stubGlobal('navigator', { userAgent: '', platform: 'MacIntel', maxTouchPoints: 5 })
    expect(platform.mac).toBe(false)
    vi.stubGlobal('navigator', { userAgent: '', platform: 'Win32', maxTouchPoints: 0 })
    expect(platform.mac).toBe(false)
  })

  it('follows the override', () => {
    setPlatformOverride({ gecko: true })
    expect(platform.gecko).toBe(true)
  })
})
