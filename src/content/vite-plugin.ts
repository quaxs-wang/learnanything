import { cpSync, existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { buildPortalCatalog } from './indexer';

const VIRTUAL_CATALOG_ID = 'virtual:portal-catalog';
const RESOLVED_VIRTUAL_CATALOG_ID = `\0${VIRTUAL_CATALOG_ID}`;

function copyDirectoryWithoutDotfiles(srcDir: string, destDir: string): void {
  if (!existsSync(srcDir) || !statSync(srcDir).isDirectory()) return;

  const entries = readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;

    const srcPath = join(srcDir, entry.name);
    const destPath = join(destDir, entry.name);

    if (entry.isDirectory()) {
      copyDirectoryWithoutDotfiles(srcPath, destPath);
    } else if (entry.isFile()) {
      mkdirSync(destDir, { recursive: true });
      cpSync(srcPath, destPath);
    }
  }
}

export function portalContentPlugin(): Plugin {
  let rootDir = process.cwd();

  return {
    name: 'learnanything-portal-content',

    configResolved(config) {
      rootDir = config.root;
    },

    resolveId(id) {
      if (id === VIRTUAL_CATALOG_ID) {
        return RESOLVED_VIRTUAL_CATALOG_ID;
      }
      return undefined;
    },

    load(id) {
      if (id === RESOLVED_VIRTUAL_CATALOG_ID) {
        const catalog = buildPortalCatalog(rootDir);
        return `export default ${JSON.stringify(catalog)};`;
      }
      return undefined;
    },

    configureServer(server) {
      const invalidateAndReload = (filePath: string) => {
        const normalized = filePath.replace(/\\/g, '/');
        if (
          normalized.endsWith('/MISSION.md') ||
          normalized.includes('/lessons/') ||
          normalized.includes('/reference/')
        ) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_CATALOG_ID);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
          }
          server.ws.send({ type: 'full-reload' });
        }
      };

      server.watcher.on('add', invalidateAndReload);
      server.watcher.on('unlink', invalidateAndReload);
      server.watcher.on('change', invalidateAndReload);
    },

    writeBundle(outputOptions) {
      const outDir = outputOptions.dir ? resolve(outputOptions.dir) : resolve(rootDir, 'dist');

      // Preserve shared static assets at <outDir>/assets/
      const sharedAssetsDir = join(rootDir, 'assets');
      copyDirectoryWithoutDotfiles(sharedAssetsDir, join(outDir, 'assets'));

      // Preserve discovered Topic lessons/ and reference/ static HTML files at matching relative depths
      const catalog = buildPortalCatalog(rootDir);
      for (const topic of catalog.topics) {
        const topicSrc = join(rootDir, topic.slug);
        const topicDest = join(outDir, topic.slug);
        copyDirectoryWithoutDotfiles(join(topicSrc, 'lessons'), join(topicDest, 'lessons'));
        copyDirectoryWithoutDotfiles(join(topicSrc, 'reference'), join(topicDest, 'reference'));
      }
    },
  };
}
