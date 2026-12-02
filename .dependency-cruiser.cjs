const domain = '^src/modules/[^/]+/.*\\.(domain|types|errors|events)\\.ts$';
const application = '^src/modules/[^/]+/.*\\.(service|policy|repository|port)\\.ts$';
const outerLayers =
  '^src/(?:(?:infrastructure|middlewares|routes|config|jobs|core/http)/|(?:app|container|main|worker)\\.ts$)';

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'domain-is-isolated',
      comment: 'The domain does not depend on other layers.',
      severity: 'error',
      from: { path: domain },
      to: { path: `${outerLayers}|^src/modules/`, pathNot: domain },
    },
    {
      name: 'domain-no-frameworks',
      comment: 'The domain remains independent of Express, Prisma, and DTO validation.',
      severity: 'error',
      from: { path: domain },
      to: { path: 'node_modules/(express|@prisma|prisma|pg|zod)/' },
    },
    {
      name: 'application-depends-on-ports',
      comment: 'Application uses ports; adapters implement them.',
      severity: 'error',
      from: { path: application },
      to: {
        path: `${outerLayers}|^src/modules/`,
        pathNot: `${domain}|${application}|^src/modules/[^/]+/index\\.ts$`,
      },
    },
    {
      name: 'application-no-http-or-orm',
      comment: 'Use cases are independent of Express and the Prisma client.',
      severity: 'error',
      from: { path: application },
      to: { path: 'node_modules/(express|@prisma|prisma|pg)/' },
    },
    {
      name: 'core-is-independent',
      comment: 'Shared code has no knowledge of business modules or infrastructure adapters.',
      severity: 'error',
      from: { path: '^src/core/' },
      to: { path: '^src/(modules|infrastructure)/' },
    },
    {
      name: 'modules-use-public-entrypoints',
      comment: 'Modules access other modules through their public entry points.',
      severity: 'error',
      from: { path: '^src/modules/([^/]+)/' },
      to: { path: '^src/modules/', pathNot: '^src/modules/(?:$1/|[^/]+/index\\.ts$)' },
    },
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'not-to-unresolvable',
      severity: 'error',
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: 'not-to-dev-dep',
      comment: 'Production code does not import development dependencies.',
      severity: 'error',
      from: { path: '^src/', pathNot: '\\.test\\.ts$' },
      to: { dependencyTypes: ['npm-dev'], dependencyTypesNot: ['type-only'] },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      extensions: ['.ts', '.js'],
    },
  },
};
