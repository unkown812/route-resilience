# Contributing

The canonical contribution guide is [`../CONTRIBUTING.md`](../CONTRIBUTING.md). It covers branches,
commits, and the pull-request checklist.

In short:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

All four must pass before a pull request is reviewed. Follow the conventions in
[`Development.md`](Development.md), especially the rule that road-network data comes from
`src/lib/network.ts` and maps are mounted only through `MapContainer`.
