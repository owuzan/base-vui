# Yayınlama ve dağıtım

Bu repo iki şey üretir:

- `packages/vue-base`: npm'e yayınlanan kütüphane (`base-vui`).
- `apps/docs`: Nuxt 4 sitesi. `nuxt generate` ile tamamen statik olarak üretilir ve Cloudflare Pages'te barındırılır.

Hepsi ücretsiz katmanlarda çalışır: Cloudflare Pages (statik site, ayda 500 build, sınırsız istek ve bant genişliği), GitHub Actions (public repolarda ücretsiz, private repolarda ayda 2000 dakika) ve npm (public paketler ücretsiz).

## Cloudflare Pages

1. Cloudflare panelinde **Workers & Pages → Create → Pages → Connect to Git** seçin ve GitHub reposunu bağlayın.
2. Build ayarları:

   | Ayar                   | Değer                      |
   | ---------------------- | -------------------------- |
   | Production branch      | `main`                     |
   | Build system version   | v3                         |
   | Framework preset       | None                       |
   | Root directory         | _(boş bırakın, repo kökü)_ |
   | Build command          | `pnpm docs:build`          |
   | Build output directory | `apps/docs/.output/public` |

   `pnpm docs:build` önce kütüphaneyi derler (`pnpm build`), sonra `apps/docs` içinde `nuxt generate` çalıştırır ve tüm sayfaları prerender eder.

   Build system v3 (Node 22+ ve güncel pnpm destekler) seçili olmalı; eski projelerde **Settings → Build → Build system version** altından değiştirilir. Production branch `main` olmalı; diğer branch'ler preview olarak dağıtılır.

   Öneri: Nuxt, Cloudflare ortamını algılayınca Nitro preset'ini otomatik olarak `cloudflare-pages`'e çevirebilir ve çıktıya `_worker.js` ekleyebilir. Site tamamen statik olduğu için `apps/docs/nuxt.config.ts` içinde preset'i `nitro: { preset: 'static' }` olarak sabitleyin (bu değişiklik henüz yapılmadı, docs sitesiyle birlikte yapılacak).

3. **Settings → Environment variables** (Production ve Preview için):

   | Değişken       | Değer     |
   | -------------- | --------- |
   | `NODE_VERSION` | `24`      |
   | `PNPM_VERSION` | `10.18.2` |

   Alan adı kesinleştiğinde Production için `NUXT_PUBLIC_SITE_URL` (örn. `https://base-vui.dev`) ekleyin: canonical, Open Graph ve sitemap adresleri buradan üretilir. Ayrıntılar `apps/docs/SEO.md` içinde.

   Cloudflare kökteki `pnpm-lock.yaml` dosyasını görüp bağımlılıkları pnpm ile kurar.

4. Kaydedin. Her `main` push'u production'a, her pull request bir preview URL'ine dağıtılır.

Yerelde aynı çıktıyı görmek için: `pnpm docs:build`, ardından `node apps/docs/e2e/serve.mjs 6201` ve `http://localhost:6201`.

## npm token

1. npmjs.com'da `owuzan` hesabıyla (ya da paketin scope'una sahip hesapla) giriş yapın.
2. **Access Tokens → Generate New Token → Granular Access Token**: paket için **Read and write** yetkisi verin (ilk yayından önce paket henüz yoksa scope için yetki verin).
3. GitHub reposunda **Settings → Secrets and variables → Actions → New repository secret**: adı `NPM_TOKEN`, değeri bu token.

Yayın, `release.yml` iş akışında `npm publish --provenance` ile yapılır; provenance için ek ayar gerekmez (iş akışı `id-token: write` iznine sahiptir). Provenance için repo public olmalıdır.

## Sürüm çıkarma

1. `packages/vue-base/package.json` içindeki `version` alanını artırın (ör. `0.1.0`) ve commit'leyin.
2. Aynı sürümle bir tag oluşturup push'layın:

   ```sh
   git tag v0.1.0
   git push origin main --tags
   ```

3. `Release` iş akışı tag'lenen commit'in `main` içinde olduğunu doğrular, lint, typecheck ve testleri çalıştırır, tag'in `package.json` sürümüyle aynı olduğunu kontrol eder, paketi derler ve npm'e yayınlar.

Paket adını değiştirmek için: `node scripts/rename-package.mjs @yeni/ad` ve ardından `pnpm install`.
