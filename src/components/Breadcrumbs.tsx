import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { PageRoute, PAGE_METADATA_MAP } from '../types/routes';

interface BreadcrumbsProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute) => void;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ currentRoute, onNavigate }) => {
  const meta = PAGE_METADATA_MAP[currentRoute] || PAGE_METADATA_MAP.studio;

  return (
    <nav
      aria-label="Breadcrumb"
      className="max-w-[1600px] 2xl:max-w-[1800px] mx-auto w-full px-4 md:px-6 lg:px-8 py-2.5 text-xs font-medium text-[var(--text-muted)]"
    >
      <ol
        className="flex items-center flex-wrap gap-1.5 list-none p-0 m-0"
        itemScope
        itemType="https://schema.org/BreadcrumbList"
      >
        <li
          itemProp="itemListElement"
          itemScope
          itemType="https://schema.org/ListItem"
          className="inline-flex items-center gap-1.5"
        >
          <button
            onClick={() => onNavigate('studio')}
            className="flex items-center gap-1 hover:text-[var(--accent-color)] text-[var(--text-primary)] transition-colors"
            title="Return to Home Studio"
          >
            <Home className="h-3.5 w-3.5 text-[var(--accent-color)]" />
            <span itemProp="name">Home</span>
          </button>
          <meta itemProp="position" content="1" />
        </li>

        {currentRoute !== 'studio' && (
          <li
            itemProp="itemListElement"
            itemScope
            itemType="https://schema.org/ListItem"
            className="inline-flex items-center gap-1.5"
          >
            <ChevronRight className="h-3 w-3 text-[var(--text-subtle)]" />
            <span
              className="text-[var(--accent-color)] font-bold"
              itemProp="name"
              aria-current="page"
            >
              {meta.breadcrumbs[1]?.name || meta.title}
            </span>
            <meta itemProp="position" content="2" />
          </li>
        )}
      </ol>
    </nav>
  );
};
