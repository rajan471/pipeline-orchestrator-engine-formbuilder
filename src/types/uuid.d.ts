// `uuid` ships its own types but `tsconfig.json` narrows automatic discovery
// to vite/client. Tiny shim so `import { v4 } from 'uuid'` typechecks cleanly.
declare module 'uuid' {
  export function v4(): string;
}
