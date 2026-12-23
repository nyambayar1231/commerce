// Client preset with `documentMode: "string"`, as the storefront (ARCHITECTURE §10.6): each query
// becomes a typed string. The generated `src/gql/` is committed and checked for drift.
import type { CodegenConfig } from "@graphql-codegen/cli";

const config: CodegenConfig = {
  schema: "../api/schema.graphql",
  // Explicit `.ts` extensions in the generated imports, as our Node code imports (Node runs TS).
  importExtension: ".ts",
  documents: ["src/graphql/**/*.graphql"],
  generates: {
    "src/gql/": {
      preset: "client",
      presetConfig: { fragmentMasking: false },
      config: {
        documentMode: "string",
        enumsAsTypes: true,
        useTypeImports: true,
        strictScalars: true,
        scalars: {
          DateTime: "string",
          Decimal: "number",
          JSON: "unknown",
          JSONString: "string",
          UUID: "string",
          Upload: "never",
        },
      },
    },
  },
};

export default config;
