/**
 * Prose for the API tables shared by every component. Per-component prose lives in
 * `descriptions/<slug>.ts`; types and defaults come from the library source (see `plugin.ts`).
 */
export type PropDoc = string | { description?: string; type?: string; default?: string }

export const commonProps: Record<string, PropDoc> = {
  disabled: 'Whether the part ignores user interaction.',
  required: 'Whether a value must be chosen before the owning form can be submitted.',
  id: 'Id of the rendered element. Generated when omitted.',
  anchor: 'Element, virtual element or ref to position against. Defaults to the trigger.',
  side: 'Side of the anchor to place the popup on.',
  align: 'Alignment of the popup along the chosen side.',
  sideOffset: {
    description: 'Gap between the anchor and the popup in px, or a function that returns it.',
    default: '0',
  },
  alignOffset: {
    description: 'Shift along the alignment axis in px, or a function that returns it.',
    default: '0',
  },
  collisionPadding: {
    description: 'Space in px kept between the popup and the edges of the collision boundary.',
    default: '5',
  },
  collisionBoundary: {
    description: 'Element or area the popup is kept inside of.',
    default: "'clippingAncestors'",
  },
  collisionAvoidance: {
    description: 'How the popup avoids collisions on each axis: flip, shift or none.',
    type: "{ side?: 'flip' | 'shift' | 'none', align?: 'flip' | 'shift' | 'none', fallbackAxisSide?: 'start' | 'end' | 'none' }",
    default: "{ side: 'flip', align: 'flip', fallbackAxisSide: 'end' }",
  },
  sticky: {
    description: 'Keep the popup in view while its anchor scrolls out of the boundary.',
    default: 'false',
  },
  arrowPadding: {
    description: 'Minimum space in px between the arrow and the edges of the popup.',
    default: '5',
  },
  positionMethod: { description: 'CSS position used to place the popup.', default: "'absolute'" },
  as: { type: 'string | Component' },
}

export const commonEvents: Record<string, string> = {
  openChange: 'Emitted when the popup opens or closes, with the reason and the event.',
  openChangeComplete: 'Emitted after the open or close transition has finished.',
}

export interface ComponentDocs {
  parts: Record<string, string>
  props?: Record<string, Record<string, PropDoc>>
  events?: Record<string, Record<string, string>>
}
