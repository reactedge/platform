# ReactEdge website quote

Import Widget from the named exports of @reactedge/websitequote and load @reactedge/websitequote/styles.css.
Pass a container, contract and bootstrap value. For server previews use WidgetComponent from @reactedge/websitequote/ssr.

See public/default.json in the source for a sample contract. All prices are whole pounds.
The percentage discount applies once to the build, including extras. Annual hosting is added afterwards.
The full payment includes the starting fee. Configure data.termsUrl with an HTTPS link to your full terms.
Submit quotes through the matching ReactEdge websitequote API. Serve /websitequote/quotes on the same origin. The API stores the quote and renders a PDF. A human must approve the brief before Stripe Checkout becomes available. The browser keeps a private access token in local storage to reopen the project.
