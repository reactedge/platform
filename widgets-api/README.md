# ReactEdge APIs

This directory contains API repositories installed for the ReactEdge platform.

Install a versioned API repository with:

```bash
mise run api-install -- <api-name> <version>
```

Remove an installed API with:

```bash
mise run api-remove -- <api-name>
```

Publish an API update and create its version tag with:

```bash
mise run api-update -- <api-name> <version>
```

API repositories are expected at `git@github.com:reactedge/api-<api-name>.git`.
