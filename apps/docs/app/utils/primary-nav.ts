import { guideNav, utilityNav, type NavItem } from '~/utils/navigation'

export interface PrimaryLink {
  label: string
  to: string
  /** Whether a route path belongs to this section. */
  match: (path: string) => boolean
}

const installation = '/guides/installation'
const firstLinked = (items: NavItem[], skip?: string) =>
  items.find((item) => item.to && item.to !== skip)?.to

const firstGuide = firstLinked(guideNav, installation)
const firstUtility = firstLinked(utilityNav)

/** The sections linked from the site header and the mobile menu. */
export const primaryNav: PrimaryLink[] = [
  {
    label: 'Docs',
    to: installation,
    match: (path) => path === installation || path.startsWith('/overview'),
  },
  {
    label: 'Components',
    to: '/components',
    match: (path) => path === '/components' || path.startsWith('/components/'),
  },
  ...(firstGuide
    ? [
        {
          label: 'Guides',
          to: firstGuide,
          match: (path: string) => path.startsWith('/guides/') && path !== installation,
        },
      ]
    : []),
  ...(firstUtility
    ? [
        {
          label: 'Utilities',
          to: firstUtility,
          match: (path: string) => path.startsWith('/utilities/'),
        },
      ]
    : []),
]
