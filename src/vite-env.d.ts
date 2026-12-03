/// <reference types="vite/client" />

declare module 'virtual:portal-catalog' {
  import type { PortalCatalog } from './types/catalog';
  const catalog: PortalCatalog;
  export default catalog;
}
