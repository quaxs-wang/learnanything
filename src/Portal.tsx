import defaultCatalog from 'virtual:portal-catalog';
import { HomeView } from './components/HomeView';
import type { PortalCatalog } from './types/catalog';

export interface PortalProps {
  catalog?: PortalCatalog;
  baseUrl?: string;
}

export function Portal({
  catalog = defaultCatalog,
  baseUrl = import.meta.env.BASE_URL,
}: PortalProps) {
  return <HomeView catalog={catalog} baseUrl={baseUrl} />;
}

export default Portal;
