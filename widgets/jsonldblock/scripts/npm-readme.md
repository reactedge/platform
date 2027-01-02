# @reactedge/jsonldblock

Render the WebSite identity once on the homepage. Set `data.siteUrl` in the
default contract to your public HTTP(S) origin. Replace the sample fields
and choose a unique `data.structured.blockId` for the editor.

```tsx
import { WidgetComponent } from "@reactedge/jsonldblock/ssr";
import contract from "./default.json";

<WidgetComponent contract={contract} />
```

For a host that supplies the origin separately, use the smaller contract
in `examples/website.json` with the standalone renderer.

```tsx
import { WebsiteJsonLd } from "@reactedge/jsonldblock/ssr";
import website from "./website.json";

<WebsiteJsonLd contract={website} siteUrl="https://example.com" />
```

Declare a plain text name and optionally description and inLanguage in both
fields and initialContent. Both renderers use only local values. They ignore
CMS revisions and emit one escaped script without visible markup.

## Organisation identity

Pass `public/organization.json` to `WidgetComponent` to render an Organization.
The website URL in `initialContent.url` supplies the organisation URL and
identifier. Leave the logo empty to omit it from the JSON-LD, or supply an
absolute HTTP(S) image URL. Open `/?contract=organization` in the local
editor to preview this contract. The default route still edits WebSite.

## Page metadata

Pass `public/page-home.json`, `public/page-contact.json` or `public/page-privacy.json`
to `WidgetComponent`. Open the matching contract in the local editor with
`/?contract=page-home`, `/?contract=page-contact` or `/?contract=page-privacy`.
WebPage JSON-LD uses the page title as `name` and includes the description.
Set `image` to an HTTP(S) URL or a root-relative path such as `/5409710.webp`.
The host serves the image. Leave the field empty to omit it from JSON-LD.

## Browser editor

Mount the editor separately from the server script in a trusted editing
environment. For local development, copy `examples/reactedge-runtime.json` to
`public/reactedge-runtime.json`. Import `Widget` from `@reactedge/jsonldblock` and the stylesheet
from `@reactedge/jsonldblock/styles.css`. Pass `container`, `contract`,
`bootstrap: undefined` and `runtime` to Widget. Set
`runtime.integrations.cmsblockApi.api` to the existing CMS Block service URL
(locally `http://127.0.0.1:4191` in `public/reactedge-runtime.json`).

The editor loads and saves the fields as JSON text in source.content.
A missing record starts with initialContent. Use a separate block ID from HTML
blocks. To publish changes, copy the saved fields into the host contract’s
initialContent and redeploy the page.
