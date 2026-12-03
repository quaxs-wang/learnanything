import defaultCatalog from 'virtual:portal-catalog';
import { HomeView } from './components/HomeView';
import type { OnOpenCatalogItem } from './components/TopicSection';
import { resolvePortalPath } from './lib/paths';
import type { PortalCatalog } from './types/catalog';

export { resolvePortalPath };
export type { CatalogItem, OnOpenCatalogItem } from './components/TopicSection';

export interface AppProps {
  catalog?: PortalCatalog;
  baseUrl?: string;
  onOpenItem?: OnOpenCatalogItem;
}

export function App({
  catalog = defaultCatalog,
  baseUrl = import.meta.env.BASE_URL,
  onOpenItem,
}: AppProps) {
  return <HomeView catalog={catalog} baseUrl={baseUrl} onOpenItem={onOpenItem} />;
}

export default App;
