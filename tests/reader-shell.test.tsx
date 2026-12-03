// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Portal } from '../src/Portal';
import type { PortalCatalog } from '../src/types/catalog';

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
        {
          kind: 'lesson',
          slug: '0002-integration-by-parts-basics',
          number: 2,
          code: '0002',
          title: 'Integration by Parts, Part 1',
          zhTitle: '分部积分（一）',
          href: 'ap-calculus-bc/lessons/0002-integration-by-parts-basics.html',
        },
        {
          kind: 'lesson',
          slug: '0003-integration-by-parts-tabular',
          number: 3,
          code: '0003',
          title: 'Integration by Parts, Part 2',
          zhTitle: '分部积分（二）',
          href: 'ap-calculus-bc/lessons/0003-integration-by-parts-tabular.html',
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
      lessons: [
        {
          kind: 'lesson',
          slug: '0001-intro-to-factor-markets',
          number: 1,
          code: '0001',
          title: 'Intro to Factor Markets',
          zhTitle: '要素市场入门',
          href: 'ap-microeconomics/lessons/0001-intro-to-factor-markets.html',
        },
      ],
      referenceSheets: [],
    },
  ],
};

beforeEach(() => {
  window.history.replaceState(null, '', '/learnanything/');
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Portal URL-synced reader shell', () => {
  it('opens a Lesson in the reading shell, syncs the URL without localStorage, and returns to the Portal', () => {
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem');

    render(<Portal catalog={FIXTURE_CATALOG} baseUrl="/learnanything/" />);

    const lessonLink = screen.getByRole('link', {
      name: /0001.*Integration by Long Division/i,
    });
    fireEvent.click(lessonLink);

    expect(window.location.pathname).toBe('/learnanything/');
    expect(new URLSearchParams(window.location.search).get('view')).toBe(
      'ap-calculus-bc/lessons/0001-integration-by-long-division.html',
    );

    const frame = screen.getByTitle(/AP Calculus BC.*Integration by Long Division/i);
    expect(frame.tagName).toBe('IFRAME');
    expect(frame).toHaveAttribute(
      'src',
      '/learnanything/ap-calculus-bc/lessons/0001-integration-by-long-division.html',
    );

    expect(screen.getByText('AP Calculus BC')).toBeInTheDocument();
    expect(screen.getByText(/Integration by Long Division/)).toBeInTheDocument();
    expect(screen.getByText('用长除法积分')).toBeInTheDocument();

    const backButton = screen.getByRole('button', { name: /Back to Portal/i });
    expect(backButton).toHaveTextContent(/返回目录/);

    fireEvent.click(backButton);

    expect(window.location.search).toBe('');
    expect(screen.getByRole('heading', { name: 'Bilingual Study Portal' })).toBeInTheDocument();
    expect(setItemSpy).not.toHaveBeenCalled();
  });

  it('navigates Previous and Next Lessons sequentially within a Topic and omits Lesson controls on a Reference Sheet', () => {
    render(<Portal catalog={FIXTURE_CATALOG} baseUrl="/" />);

    fireEvent.click(screen.getByRole('link', { name: /0001.*Integration by Long Division/i }));

    const prevButton = () => screen.getByRole('button', { name: /Previous/i });
    const nextButton = () => screen.getByRole('button', { name: /Next/i });

    expect(prevButton()).toBeDisabled();
    expect(nextButton()).toBeEnabled();

    fireEvent.click(nextButton());
    expect(new URLSearchParams(window.location.search).get('view')).toBe(
      'ap-calculus-bc/lessons/0002-integration-by-parts-basics.html',
    );
    expect(screen.getByText(/Integration by Parts, Part 1/)).toBeInTheDocument();
    expect(prevButton()).toBeEnabled();
    expect(nextButton()).toBeEnabled();

    fireEvent.click(nextButton());
    expect(new URLSearchParams(window.location.search).get('view')).toBe(
      'ap-calculus-bc/lessons/0003-integration-by-parts-tabular.html',
    );
    expect(prevButton()).toBeEnabled();
    expect(nextButton()).toBeDisabled();

    fireEvent.click(prevButton());
    expect(new URLSearchParams(window.location.search).get('view')).toBe(
      'ap-calculus-bc/lessons/0002-integration-by-parts-basics.html',
    );

    fireEvent.click(screen.getByRole('button', { name: /Back to Portal/i }));

    // Open a Reference Sheet from the Portal
    const refLinks = screen.getAllByRole('link', { name: /Integration by Long Division/i });
    fireEvent.click(refLinks[1]);

    expect(new URLSearchParams(window.location.search).get('view')).toBe(
      'ap-calculus-bc/reference/long-division-integration.html',
    );
    expect(screen.getByText(/Reference · 速查表/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Previous/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Next/i })).not.toBeInTheDocument();
  });

  it('supports direct deep-linking on initial load and browser popstate back/forward navigation', () => {
    window.history.replaceState(
      null,
      '',
      '/learnanything/?view=ap-calculus-bc/lessons/0002-integration-by-parts-basics.html',
    );

    render(<Portal catalog={FIXTURE_CATALOG} baseUrl="/learnanything/" />);

    expect(screen.getByText(/Integration by Parts, Part 1/)).toBeInTheDocument();
    const frame = screen.getByTitle(/AP Calculus BC.*Integration by Parts, Part 1/i);
    expect(frame).toHaveAttribute(
      'src',
      '/learnanything/ap-calculus-bc/lessons/0002-integration-by-parts-basics.html',
    );
    expect(screen.getByRole('button', { name: /Previous/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Next/i })).toBeEnabled();

    // Simulate browser Back to Portal index via popstate
    window.history.replaceState(null, '', '/learnanything/');
    fireEvent(window, new PopStateEvent('popstate'));

    expect(screen.getByRole('heading', { name: 'Bilingual Study Portal' })).toBeInTheDocument();

    // Simulate browser Forward to a Reference Sheet via popstate
    window.history.replaceState(
      null,
      '',
      '/learnanything/?view=ap-calculus-bc/reference/long-division-integration.html',
    );
    fireEvent(window, new PopStateEvent('popstate'));

    expect(screen.getByText(/Reference · 速查表/)).toBeInTheDocument();
    expect(
      screen.getByTitle(/AP Calculus BC.*Integration by Long Division/i),
    ).toHaveAttribute(
      'src',
      '/learnanything/ap-calculus-bc/reference/long-division-integration.html',
    );
  });

  it('synchronizes the shell when clicking same-origin links inside the iframe and marks external links target="_blank"', () => {
    window.history.replaceState(
      null,
      '',
      '/learnanything/?view=ap-calculus-bc/lessons/0001-integration-by-long-division.html',
    );

    render(<Portal catalog={FIXTURE_CATALOG} baseUrl="/learnanything/" />);

    const frame = screen.getByTitle(
      /AP Calculus BC.*Integration by Long Division/i,
    ) as HTMLIFrameElement;
    const doc = frame.contentDocument!;
    doc.open();
    doc.write(`<!doctype html><html><body>
      <a href="../reference/long-division-integration.html">one-page reference sheet</a>
      <a href="0002-integration-by-parts-basics.html#intro">Lesson 0002</a>
      <a href="#spot">Jump to section</a>
      <a href="https://web.ma.utexas.edu/users/m408s/CurrentWeb/LM7-4-8.php">UT Austin notes</a>
    </body></html>`);
    doc.close();

    fireEvent.load(frame);

    const externalLink = doc.querySelector('a[href^="https://"]')!;
    expect(externalLink).toHaveAttribute('target', '_blank');
    expect(externalLink).toHaveAttribute('rel', expect.stringContaining('noopener'));
    expect(externalLink).toHaveAttribute('rel', expect.stringContaining('noreferrer'));

    // In-page hash link leaves the active lesson unchanged
    const hashLink = doc.querySelector('a[href="#spot"]')!;
    fireEvent.click(hashLink);
    expect(new URLSearchParams(window.location.search).get('view')).toBe(
      'ap-calculus-bc/lessons/0001-integration-by-long-division.html',
    );

    // Same-origin link to Reference Sheet updates shell, hides lesson prev/next, and updates URL
    const refLink = doc.querySelector('a[href="../reference/long-division-integration.html"]')!;
    fireEvent.click(refLink);

    expect(new URLSearchParams(window.location.search).get('view')).toBe(
      'ap-calculus-bc/reference/long-division-integration.html',
    );
    expect(screen.getByText(/Reference · 速查表/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Previous/i })).not.toBeInTheDocument();
    expect(frame).toHaveAttribute(
      'src',
      '/learnanything/ap-calculus-bc/reference/long-division-integration.html',
    );

    // Now inside the Reference Sheet iframe, clicking a link to Lesson 0002 with a hash syncs back to Lesson view
    const doc2 = frame.contentDocument!;
    doc2.open();
    doc2.write(
      `<!doctype html><html><body><a href="../lessons/0002-integration-by-parts-basics.html#intro">Lesson 0002</a></body></html>`,
    );
    doc2.close();
    fireEvent.load(frame);

    const lesson2Link = doc2.querySelector('a[href="../lessons/0002-integration-by-parts-basics.html#intro"]')!;
    fireEvent.click(lesson2Link);

    expect(new URLSearchParams(window.location.search).get('view')).toBe(
      'ap-calculus-bc/lessons/0002-integration-by-parts-basics.html',
    );
    expect(window.location.hash).toBe('#intro');
    expect(screen.getByText(/Integration by Parts, Part 1/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Previous/i })).toBeEnabled();
    expect(screen.getByRole('button', { name: /Next/i })).toBeEnabled();
    expect(frame).toHaveAttribute(
      'src',
      '/learnanything/ap-calculus-bc/lessons/0002-integration-by-parts-basics.html#intro',
    );

    // Also syncs if the iframe navigates directly and fires load with an updated contentWindow.location
    Object.defineProperty(frame, 'contentWindow', {
      configurable: true,
      value: {
        location: new URL(
          'http://localhost:3000/learnanything/ap-calculus-bc/lessons/0003-integration-by-parts-tabular.html',
        ),
      },
    });
    fireEvent.load(frame);

    expect(new URLSearchParams(window.location.search).get('view')).toBe(
      'ap-calculus-bc/lessons/0003-integration-by-parts-tabular.html',
    );
    expect(screen.getByText(/Integration by Parts, Part 2/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Next/i })).toBeDisabled();
  });

  it('ignores modified clicks and falls back to Portal index when ?view= is missing or unknown', () => {
    window.history.replaceState(null, '', '/learnanything/?item=ap-calculus-bc/lessons/0001-integration-by-long-division.html');
    render(<Portal catalog={FIXTURE_CATALOG} baseUrl="/learnanything/" />);
    expect(screen.getByRole('heading', { name: 'Bilingual Study Portal' })).toBeInTheDocument();
    cleanup();

    window.history.replaceState(null, '', '/learnanything/?view=nonexistent/lessons/9999.html');

    render(<Portal catalog={FIXTURE_CATALOG} baseUrl="/learnanything/" />);

    expect(screen.getByRole('heading', { name: 'Bilingual Study Portal' })).toBeInTheDocument();

    const lessonLink = screen.getByRole('link', {
      name: /0001.*Integration by Long Division/i,
    });
    let preventedByPortal = false;
    const stopJsdomNav = (event: MouseEvent) => {
      preventedByPortal = event.defaultPrevented;
      event.preventDefault();
    };
    document.addEventListener('click', stopJsdomNav, { once: true });
    fireEvent.click(lessonLink, { ctrlKey: true });

    expect(preventedByPortal).toBe(false);
    expect(screen.getByRole('heading', { name: 'Bilingual Study Portal' })).toBeInTheDocument();
  });
});
