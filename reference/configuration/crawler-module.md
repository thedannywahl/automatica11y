---
url: /reference/configuration/crawler-module.md
---
# Crawler config module

A crawler config module is a local JavaScript file that lets a [site audit](/guide/site-discovery) sign in to a site. Pass it with `--crawler-config ./crawler.config.mjs` or `options.crawlerConfig` in the [configuration file](/reference/configuration/). The Action takes it as `crawler-config`.

The module runs with your process privileges. Review it as trusted code, and never run an untrusted pull request's module with secrets in the environment.

It must default-export an object. Unknown keys are an error.

```js
export default {
  contextOptions: {
    storageState: process.env.A11Y_STORAGE_STATE_PATH,
  },
  async setupContext(context) {
    // Runs on each fresh browser context.
  },
  async verifyPage(page) {
    if (await page.locator("[data-login-form]").count()) {
      throw new Error("Authentication required");
    }
  },
};
```

## Fields

| Field | Type | Required | What it holds |
|---|---|---|---|
| `verifyPage(page)` | async function | Yes | Throws when the page isn't the signed-in application. The audit runs this on every page. |
| `contextOptions` | object | No | [Playwright context options](https://playwright.dev/docs/api/class-browser#browser-new-context), such as `storageState`, `httpCredentials`, or `extraHTTPHeaders`. |
| `setupContext(context)` | async function | No | Prepares each fresh context, for the crawler and for the extra contexts the checks open. |
| `loginOrigins` | array of strings | No | Exact additional origins, such as `https://login.example.com`, that sign-in redirects through. They aren't crawled or audited. |
| `sitemapHeaders(url)` | async function | No | Returns headers for fetching a private sitemap at `url`. |
| `preNavigationHooks`, `postNavigationHooks` | arrays of functions | No | [Crawlee](https://crawlee.dev/) hooks, run for crawler requests only. |
| `browserPoolOptions` | object | No | Crawlee's browser pool hooks: `preLaunchHooks`, `postLaunchHooks`, `prePageCreateHooks`, `postPageCreateHooks`, `prePageCloseHooks`, and `postPageCloseHooks`. |

Crawlee defines the signatures of the pass-through hooks. The tool owns the queue, the request handlers, the limits, and its own guards.

## How verification works

`verifyPage` is mandatory because the tool can't recognize a login page that answers with HTTP 200. An HTTP 401 or 403, or a `verifyPage` that throws, causes a bounded number of retries.

## What carries into each page's checks

The tool reopens each discovered page in a separate context for the rule engines and checks. That context gets `contextOptions`, the cookies and `localStorage` captured from the signed-in crawler page, and a run of `setupContext`. It doesn't get `sessionStorage`, so use `setupContext` to restore it. Navigation hooks don't run for these extra contexts.

## Sign-in redirects

A hook can sign in before the page continues, and a repeated run can refresh expired credentials. A hook must not loop forever. The page must return to the audited scope before verification. `Authorization` and any configured extra headers are removed from requests that leave the site's origin, including redirects. `httpCredentials` without an explicit `origin` apply to the site's origin only.

## Private sitemaps

Fetching a sitemap uses cookies from `contextOptions` or `setupContext`, `httpCredentials`, `extraHTTPHeaders`, and the headers `sitemapHeaders` returns. Navigation hooks don't run for it, and a token in `localStorage` doesn't become an `Authorization` header on its own.

## Keeping secrets out

Read secrets from the environment or a local file. Don't put credentials in a command-line URL, the YAML file, a checked-in module, or a saved plan. A plan records the module's path but not its returned settings, storage state, or credentials. The module controls its own logging, so never log a secret. Findings on signed-in pages can hold sensitive content. Screenshots are opt-in, and report artifacts need restricted access and retention.
