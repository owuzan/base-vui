const github = 'https://github.com/owuzan/base-vui'
const sourceRoot = `${github}/tree/main/packages/vue-base/src`

export const site = {
  name: 'base-vui',
  packageName: 'base-vui-core',
  description: 'Unstyled, accessible Vue 3 components. An unofficial Vue port of Base UI.',
  /** Production origin. Override at build time with `NUXT_PUBLIC_SITE_URL`, see SEO.md. */
  url: 'https://base-vui.dev',
  github,
  issues: `${github}/issues`,
  releases: `${github}/releases`,
  license: `${github}/blob/main/LICENSE`,
  npm: 'https://www.npmjs.com/package/base-vui-core',
  baseUi: 'https://base-ui.com',
  floatingUi: 'https://floating-ui.com',
  /** The library's `src` folder; GitHub redirects file paths under it to the blob view. */
  sourceRoot,
  sourceBase: `${sourceRoot}/components`,
  baseUiDocs: 'https://base-ui.com/react/components',
  baseUiUtils: 'https://base-ui.com/react/utils',
}
