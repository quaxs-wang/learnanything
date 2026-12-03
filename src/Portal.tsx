import { useCallback, useEffect, useState } from 'react';
import defaultCatalog from 'virtual:portal-catalog';
import { HomeView } from './components/HomeView';
import { ReaderShell } from './components/ReaderShell';
import type { OnOpenCatalogItem } from './components/TopicSection';
import {
  buildPortalUrl,
  findCatalogSelection,
  isUnmodifiedPrimaryClick,
  readPortalRouteFromLocation,
  type PortalRouteState,
} from './lib/portal-route';
import type { PortalCatalog } from './types/catalog';

export interface PortalProps {
  catalog?: PortalCatalog;
  baseUrl?: string;
}

const DEFAULT_DOCUMENT_TITLE = 'LearnAnything · 双语学习门户';

export function Portal({
  catalog = defaultCatalog,
  baseUrl = import.meta.env.BASE_URL,
}: PortalProps) {
  const [route, setRoute] = useState<PortalRouteState | null>(() =>
    readPortalRouteFromLocation(window.location.search, window.location.hash),
  );

  const selection = route
    ? findCatalogSelection(catalog, route.itemHref, baseUrl)
    : null;

  useEffect(() => {
    const handlePopState = () => {
      setRoute(
        readPortalRouteFromLocation(window.location.search, window.location.hash),
      );
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (selection) {
      document.title = `${selection.item.title} · ${selection.topic.title} — LearnAnything`;
    } else {
      document.title = DEFAULT_DOCUMENT_TITLE;
    }
  }, [selection]);

  const navigateToItem = useCallback((itemHref: string, hash = '') => {
    const nextUrl = buildPortalUrl(window.location.href, itemHref, hash);
    window.history.pushState({ view: itemHref }, '', nextUrl);
    setRoute({ itemHref, hash });
  }, []);

  const navigateToPortal = useCallback(() => {
    const nextUrl = buildPortalUrl(window.location.href, null);
    window.history.pushState({ view: null }, '', nextUrl);
    setRoute(null);
  }, []);

  const handleOpenHomeItem: OnOpenCatalogItem = useCallback(
    (item, _topic, event) => {
      if (!isUnmodifiedPrimaryClick(event)) return;
      event.preventDefault();
      navigateToItem(item.href);
    },
    [navigateToItem],
  );

  if (selection) {
    return (
      <ReaderShell
        selection={selection}
        catalog={catalog}
        baseUrl={baseUrl}
        iframeHash={route?.hash ?? ''}
        onBackToPortal={navigateToPortal}
        onSelectItem={navigateToItem}
      />
    );
  }

  return (
    <HomeView
      catalog={catalog}
      baseUrl={baseUrl}
      onOpenItem={handleOpenHomeItem}
    />
  );
}

export default Portal;
