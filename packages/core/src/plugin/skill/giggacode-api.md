## [API](https://giggacode.ai/docs/build/api)

GiggaCode exposes an HTTP API from its server.

Use your built-in tools first (including `tools.giggacode.*` and other Code Mode
namespaces in `search(...)`). Only fall back to `fetch("giggacode:///api/...")`
for things they do not cover. It reaches this GiggaCode server,
already signed in, and uses the session's directory. The `sessionID` global
holds the calling session's ID:

```js
const session = await (await fetch(`giggacode:///api/session/${sessionID}`)).json()
```

Read `skill://giggacode/api.md` for the available endpoints, then the file it
points to for the group you need. Only the curated subset listed there is
exposed over `giggacode://`, and string request bodies default to
`Content-Type: application/json`.
