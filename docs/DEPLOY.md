# Yayınlama ve dağıtım

Repo: [github.com/owuzan/base-vui](https://github.com/owuzan/base-vui) (public). İki çıktı üretir:

- `packages/vue-base`: npm'e yayınlanan kütüphane ([`base-vui-core`](https://www.npmjs.com/package/base-vui-core); kütüphanenin adı base-vui, npm paket adı base-vui-core).
- `apps/docs`: Nuxt 4 dokümantasyon sitesi. `nuxt generate` ile tamamen statik üretilir (`nitro.preset: 'static'`) ve Cloudflare Pages'te [base-vui.dev](https://base-vui.dev) adresinde yayınlanır.

Hepsi ücretsiz katmanlarda çalışır: Cloudflare Pages (ayda 500 build, sınırsız istek ve bant genişliği), GitHub Actions (public repolarda ücretsiz) ve npm (public paketler ücretsiz).

## GitHub Actions

- `.github/workflows/ci.yml`: `main`'e her push'ta ve her pull request'te lint, format, kütüphane build'i, typecheck, Vitest (Chromium browser mode ve SSR), paket içeriği kontrolü, `nuxt generate` ve docs e2e testlerini; ayrı bir job'da kütüphane e2e testlerini çalıştırır. Site dağıtımı CI'da yapılmaz, Cloudflare Pages Git entegrasyonu kendisi build eder.
- `.github/workflows/release.yml`: `v*` tag'i push'lanınca çalışır (aşağıda "Sürüm çıkarma").

## Cloudflare Pages

1. Cloudflare panelinde **Workers & Pages → Create → Pages → Connect to Git** seçin ve `owuzan/base-vui` reposunu bağlayın.
2. Build ayarları:

   | Ayar                   | Değer                      |
   | ---------------------- | -------------------------- |
   | Production branch      | `main`                     |
   | Build system version   | v3                         |
   | Framework preset       | None                       |
   | Root directory         | _(boş, repo kökü)_         |
   | Build command          | `pnpm docs:build`          |
   | Build output directory | `apps/docs/.output/public` |

   `pnpm docs:build` önce kütüphaneyi derler (`pnpm build`), sonra `apps/docs` içinde `nuxt generate` ile tüm sayfaları prerender eder. Cloudflare kökteki `pnpm-lock.yaml` dosyasını görüp bağımlılıkları pnpm ile kurar.

3. **Settings → Variables and Secrets** (Production ve Preview):

   | Değişken               | Değer                                                           |
   | ---------------------- | --------------------------------------------------------------- |
   | `NODE_VERSION`         | `24`                                                            |
   | `PNPM_VERSION`         | kök `package.json` içindeki `packageManager` sürümü (`10.18.2`) |
   | `NUXT_PUBLIC_SITE_URL` | `https://base-vui.dev` (yalnızca Production)                    |

   `NUXT_PUBLIC_SITE_URL` canonical, Open Graph, sitemap ve `robots.txt` adreslerini belirler; ayrıntılar `apps/docs/SEO.md` içinde. `packageManager` güncellendiğinde `PNPM_VERSION` de güncellenmelidir.

4. Kaydedin. Her `main` push'u production'a, diğer branch'ler ve pull request'ler preview URL'lerine dağıtılır.

Yerelde aynı çıktıyı görmek için: `pnpm docs:build`, ardından `node apps/docs/e2e/serve.mjs 6201` ve `http://localhost:6201`.

### Alan adı (base-vui.dev)

Alan adı Squarespace'te kayıtlı, DNS Cloudflare'de yönetilir (Squarespace'te nameserver'lar Cloudflare'in verdiği nameserver'lara çevrilir).

1. Pages projesinde **Custom domains → Set up a custom domain**: `base-vui.dev` ekleyin. Cloudflare gerekli CNAME kaydını ve sertifikayı kendisi oluşturur.
2. Aynı şekilde `www.base-vui.dev` ekleyin.
3. `www`'yu köke yönlendirin: `base-vui.dev` zone'unda **Rules → Redirect Rules → Create rule**:
   - Koşul: `Hostname equals www.base-vui.dev`
   - Aksiyon: Dynamic redirect, ifade `concat("https://base-vui.dev", http.request.uri.path)`, durum kodu `301`, query string korunur.
4. `*.pages.dev` adresi de çalışmaya devam eder; canonical etiketleri `base-vui.dev`'i gösterdiği için arama motorları kök alan adını kullanır.

## npm

### İlk yayın: token

1. npmjs.com'da `owuzan` hesabıyla giriş yapın.
2. **Access Tokens → Generate New Token → Granular Access Token**: paketler için **Read and write** yetkisi verin (paket henüz yoksa "All packages" seçin), 2FA'yı bypass edecek şekilde (automation) oluşturun.
3. GitHub reposunda **Settings → Secrets and variables → Actions → New repository secret**: adı `NPM_TOKEN`, değeri bu token.

### Sonrası: trusted publishing (OIDC)

Paket npm'de oluştuktan sonra token'a gerek kalmaz:

1. npmjs.com'da paket sayfası → **Settings → Trusted publishing → GitHub Actions**: organization/user `owuzan`, repository `base-vui`, workflow `release.yml`, environment boş.
2. GitHub'daki `NPM_TOKEN` secret'ını silin ve npm'deki token'ı iptal edin. İsteğe bağlı olarak paket ayarlarında token ile yayını kapatın ("Require two-factor authentication and disallow tokens").

İş akışı npm 11.5.1+ kurar ve `id-token: write` iznine sahiptir; token yoksa npm OIDC ile kimlik doğrular, iş akışında değişiklik gerekmez. Provenance her iki yöntemde de `--provenance` ile eklenir (repo public olmalıdır).

## Sürüm çıkarma

1. `packages/vue-base/package.json` içindeki `version` alanını artırın (ör. `0.2.0`) ve `CHANGELOG.md` dosyasına aynı sürümle bir `## 0.2.0` bölümü ekleyin. Commit'leyip `main`'e alın.
2. `main` üzerindeki bu commit'i tag'leyip push'layın:

   ```sh
   git tag v0.2.0
   git push origin v0.2.0
   ```

3. `Release` iş akışı:
   - tag'lenen commit'in `main` içinde olduğunu ve tag'in `package.json` sürümüyle aynı olduğunu doğrular,
   - `CHANGELOG.md` içinde o sürümün bölümü yoksa durur,
   - lint, format, typecheck ve testleri çalıştırır,
   - paketi derleyip npm'e provenance ile yayınlar (`-` içeren sürümler, ör. `v0.2.0-beta.1`, `next` dist-tag'i ile),
   - changelog bölümünü not olarak kullanıp GitHub Release oluşturur.

Paket adını değiştirmek için: `node scripts/rename-package.mjs @yeni/ad` ve ardından `pnpm install`. Betik yalnızca paket kimliğini (import'lar, kurulum komutları, npm URL'leri, workspace bağımlılığı, alias'lar) değiştirir; site adı, base-vui.dev alan adı ve GitHub repo adresi olduğu gibi kalır. Paketi kasteden düz metinleri (ör. "published to npm as") sonra `git grep` ile elle kontrol edin.
