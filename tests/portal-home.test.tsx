// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from '../src/App';
import type { PortalCatalog } from '../src/types/catalog';

afterEach(() => {
  cleanup();
});

const FIXTURE_CATALOG: PortalCatalog = {
  topics: [
    {
      slug: 'ap-calculus-bc',
      title: 'AP Calculus BC',
      missionSummary: {
        en: 'Prepare for the May 2027 exam.',
        zh: '目标：备考 2027 年 5 月考试。',
      },
      lessons: [
        {
          kind: 'lesson',
          slug: '0001-integration-by-long-division',
          number: 1,
          code: '0001',
          title: 'Integration by Long Division',
          zhTitle: '用长除法积分',
          href: 'ap-calculus-bc/lessons/0001-integration-by-long-division.html',
        },
      ],
      referenceSheets: [
        {
          kind: 'reference',
          slug: 'long-division-integration',
          title: 'Integration by Long Division',
          zhTitle: '用长除法积分',
          href: 'ap-calculus-bc/reference/long-division-integration.html',
        },
      ],
    },
    {
      slug: 'ap-physics-c',
      title: 'AP Physics C',
      lessons: [],
      referenceSheets: [],
    },
  ],
};

describe('Portal home view', () => {
  it('renders discovered topics, lessons, and reference sheets with GitHub Pages base path links', () => {
    render(<App catalog={FIXTURE_CATALOG} baseUrl="/learnanything/" />);

    expect(screen.getByRole('heading', { name: 'AP Calculus BC' })).toBeInTheDocument();
    expect(screen.getByText('Prepare for the May 2027 exam.')).toBeInTheDocument();
    expect(screen.getByText('目标：备考 2027 年 5 月考试。')).toBeInTheDocument();

    const lessonLink = screen.getByRole('link', { name: /0001.*Integration by Long Division/i });
    expect(lessonLink).toHaveAttribute(
      'href',
      '/learnanything/ap-calculus-bc/lessons/0001-integration-by-long-division.html',
    );

    const refLinks = screen.getAllByRole('link', { name: /Integration by Long Division/i });
    expect(refLinks[1]).toHaveAttribute(
      'href',
      '/learnanything/ap-calculus-bc/reference/long-division-integration.html',
    );

    expect(screen.getByRole('heading', { name: 'AP Physics C' })).toBeInTheDocument();
    expect(screen.getByText(/No lessons published yet/i)).toBeInTheDocument();
  });
});
