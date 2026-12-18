export interface Platform {
  /** iPhone, iPad (including iPadOS reporting as `MacIntel`) and iPod. */
  ios: boolean
  /** Android phones, tablets and embedded Android browsers. */
  android: boolean
  /** macOS desktop (excludes iPadOS reporting as `MacIntel`). */
  mac: boolean
  /** Safari and every iOS browser. */
  webkit: boolean
  /** Firefox (Gecko engine). */
  gecko: boolean
}

let override: Partial<Platform> | null = null

function navigatorData() {
  if (typeof navigator === 'undefined') return { userAgent: '', platform: '', maxTouchPoints: 0 }
  return {
    userAgent: navigator.userAgent.toLowerCase(),
    platform: (navigator.platform ?? '').toLowerCase(),
    maxTouchPoints: navigator.maxTouchPoints ?? 0,
  }
}

function detectIOS() {
  const { userAgent, platform, maxTouchPoints } = navigatorData()
  return (
    /^i(os$|p)/.test(platform) ||
    /ip(hone|ad|od)/.test(userAgent) ||
    (platform === 'macintel' && maxTouchPoints > 1)
  )
}

function detectAndroid() {
  const { userAgent, platform } = navigatorData()
  return platform === 'android' || userAgent.includes('android')
}

function detectMac() {
  return !detectIOS() && navigatorData().platform.startsWith('mac')
}

function detectWebKit() {
  const { userAgent } = navigatorData()
  return /applewebkit/.test(userAgent) && !/chrome|chromium|edg|android/.test(userAgent)
}

function detectGecko() {
  const { userAgent } = navigatorData()
  return /firefox|fxios/.test(userAgent) && !/applewebkit/.test(userAgent)
}

/** Platform flags, read from `navigator` on access so they follow overrides and mocks. */
export const platform: Readonly<Platform> = {
  get ios() {
    return override?.ios ?? detectIOS()
  },
  get android() {
    return override?.android ?? detectAndroid()
  },
  get mac() {
    return override?.mac ?? detectMac()
  },
  get webkit() {
    return override?.webkit ?? detectWebKit()
  },
  get gecko() {
    return override?.gecko ?? detectGecko()
  },
}

/** Overrides platform detection (tests, embedded WebViews). Pass `null` to restore detection. */
export function setPlatformOverride(value: Partial<Platform> | null) {
  override = value
}
