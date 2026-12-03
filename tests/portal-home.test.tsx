// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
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
      zhTitle: 'AP 微积分 BC',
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
        {
          kind: 'lesson',
          slug: '0002-partial-fractions',
          number: 2,
          code: '0002',
          title: 'Partial Fractions',
          zhTitle: '部分分式',
          href: 'ap-calculus-bc/lessons/0002-partial-fractions.html',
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
      slug: 'ap-microeconomics',
      title: 'AP Microeconomics',
      missionSummary: {
        en: 'Master Unit 5: Factor Markets.',
        zh: '掌握第五单元：要素市场。',
      },
      lessons: [
        {
          kind: 'lesson',
          slug: '0001-intro-to-factor-markets',
          number: 1,
          code: '0001',
          title: 'Introduction to Factor Markets & Derived Demand',
          zhTitle: '要素市场与派生需求导论',
          href: 'ap-microeconomics/lessons/0001-intro-to-factor-markets.html',
        },
      ],
      referenceSheets: [
        {
          kind: 'reference',
          slug: 'unit-5-factor-markets',
          title: 'Unit 5: Factor Markets — Formulas, Graphs & Glossary',
          zhTitle: '第五单元：要素市场公式、图像与术语表',
          href: 'ap-microeconomics/reference/unit-5-factor-markets.html',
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

    expect(screen.getByRole('heading', { name: /AP Calculus BC/i })).toBeInTheDocument();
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

  it('groups bilingual topic title, mission summary, numbered lessons, reference sheets, and empty state within each topic region', () => {
    render(<App catalog={FIXTURE_CATALOG} baseUrl="/learnanything/" />);

    const calcSection = screen.getByRole('region', { name: /AP Calculus BC/i });
    expect(within(calcSection).getByText('AP 微积分 BC')).toBeInTheDocument();
    expect(within(calcSection).getByText('Prepare for the May 2027 exam.')).toBeInTheDocument();
    expect(within(calcSection).getByText('目标：备考 2027 年 5 月考试。')).toBeInTheDocument();

    const calcLessonsList = within(calcSection).getByRole('list', { name: /lessons/i });
    const calcLessonItems = within(calcLessonsList).getAllByRole('listitem');
    expect(calcLessonItems).toHaveLength(2);
    expect(calcLessonItems[0]).toHaveTextContent('0001');
    expect(calcLessonItems[0]).toHaveTextContent('Integration by Long Division');
    expect(calcLessonItems[0]).toHaveTextContent('用长除法积分');
    expect(calcLessonItems[1]).toHaveTextContent('0002');
    expect(calcLessonItems[1]).toHaveTextContent('Partial Fractions');
    expect(calcLessonItems[1]).toHaveTextContent('部分分式');

    const calcRefList = within(calcSection).getByRole('list', { name: /reference sheets/i });
    expect(within(calcRefList).getByRole('link', { name: /Integration by Long Division/i })).toBeInTheDocument();

    const microSection = screen.getByRole('region', { name: /AP Microeconomics/i });
    expect(within(microSection).getByText('Master Unit 5: Factor Markets.')).toBeInTheDocument();
    expect(
      within(microSection).getByRole('link', { name: /Unit 5: Factor Markets/i }),
    ).toBeInTheDocument();

    const physicsSection = screen.getByRole('region', { name: /AP Physics C/i });
    expect(within(physicsSection).getByText(/No lessons published yet/i)).toBeInTheDocument();
    expect(within(physicsSection).getByText(/暂未发布课程/)).toBeInTheDocument();
  });

  it('filters lessons and reference sheets by keyword across topics and hides non-matching topics', () => {
    render(<App catalog={FIXTURE_CATALOG} baseUrl="/learnanything/" />);

    const searchInput = screen.getByRole('searchbox', { name: /filter|search/i });
    fireEvent.change(searchInput, { target: { value: 'partial' } });

    const calcSection = screen.getByRole('region', { name: /AP Calculus BC/i });
    expect(within(calcSection).getByRole('link', { name: /Partial Fractions/i })).toBeInTheDocument();
    expect(
      within(calcSection).queryByRole('link', { name: /Integration by Long Division/i }),
    ).not.toBeInTheDocument();

    expect(screen.queryByRole('region', { name: /AP Microeconomics/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /AP Physics C/i })).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'Glossary' } });

    expect(screen.queryByRole('region', { name: /AP Calculus BC/i })).not.toBeInTheDocument();
    const microSection = screen.getByRole('region', { name: /AP Microeconomics/i });
    expect(
      within(microSection).getByRole('link', { name: /Formulas, Graphs & Glossary/i }),
    ).toBeInTheDocument();
    expect(
      within(microSection).queryByRole('link', { name: /Derived Demand/i }),
    ).not.toBeInTheDocument();
  });

  it('supports Chinese keyword filtering and shows a clear empty-filter state with reset action', () => {
    render(<App catalog={FIXTURE_CATALOG} baseUrl="/learnanything/" />);

    const searchInput = screen.getByRole('searchbox', { name: /filter|search/i });

    fireEvent.change(searchInput, { target: { value: '要素市场' } });
    expect(screen.getByRole('region', { name: /AP Microeconomics/i })).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /AP Calculus BC/i })).not.toBeInTheDocument();

    fireEvent.change(searchInput, { target: { value: 'quantum' } });
    expect(screen.queryByRole('region', { name: /AP Calculus BC/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /AP Microeconomics/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /AP Physics C/i })).not.toBeInTheDocument();

    expect(screen.getByText(/No lessons or reference sheets match/i)).toBeInTheDocument();
    expect(screen.getByText(/没有找到匹配的课程或速查表/)).toBeInTheDocument();

    const clearButton = screen.getByRole('button', { name: /clear|清空/i });
    fireEvent.click(clearButton);

    expect(searchInput).toHaveValue('');
    expect(screen.getByRole('region', { name: /AP Calculus BC/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /AP Microeconomics/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /AP Physics C/i })).toBeInTheDocument();
  });

  it('provides topic quick-jump navigation, filters by lesson code, and handles empty catalogs gracefully', () => {
    render(<App catalog={FIXTURE_CATALOG} baseUrl="/learnanything/" />);

    const topicNav = screen.getByRole('navigation', { name: /topics|主题/i });
    const calcJump = within(topicNav).getByRole('link', { name: /AP Calculus BC/i });
    expect(calcJump).toHaveAttribute('href', '#topic-ap-calculus-bc');
    expect(
      within(topicNav).getByRole('link', { name: /AP Microeconomics/i }),
    ).toHaveAttribute('href', '#topic-ap-microeconomics');

    const searchInput = screen.getByRole('searchbox', { name: /filter|search/i });
    fireEvent.change(searchInput, { target: { value: '  0002  ' } });

    expect(screen.getByRole('link', { name: /0002.*Partial Fractions/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /0001/i })).not.toBeInTheDocument();
    // Quick-jump nav is omitted when narrowed to a single topic
    expect(screen.queryByRole('navigation', { name: /topics|主题/i })).not.toBeInTheDocument();

    cleanup();
    render(<App catalog={{ topics: [] }} baseUrl="/learnanything/" />);
    expect(screen.getByText(/No topics discovered yet/i)).toBeInTheDocument();
    expect(screen.getByText(/暂未发现任何学习主题/)).toBeInTheDocument();
  });
});
