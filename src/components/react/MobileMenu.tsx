import { useState } from 'react';
import Icon from 'astro-iconset/react';
import type { NavItem } from '@data/site';

interface MobileMenuProps {
  navigation: readonly NavItem[];
  currentPathname: string;
  ctaHref: string;
  ctaLabel: string;
}

export default function MobileMenu({
  navigation,
  currentPathname,
  ctaHref,
  ctaLabel,
}: MobileMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 hover:text-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500"
        aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={isOpen}
      >
        {isOpen ? (
          <Icon name="lucide:x" className="h-6 w-6" />
        ) : (
          <Icon name="lucide:menu" className="h-6 w-6" />
        )}
      </button>

      {isOpen && (
        <div className="fixed inset-x-0 top-20 bottom-0 z-50 overflow-y-auto border-t border-slate-200 bg-white px-4 py-6 shadow-xl">
          <nav aria-label="Mobile Navigation" className="space-y-4">
            {navigation.map((item) => {
              const active =
                item.href === '/'
                  ? currentPathname === '/'
                  : currentPathname.startsWith(item.href);

              return (
                <div key={item.href} className="border-b border-slate-100 pb-3">
                  <a
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className={`block rounded-lg px-3 py-2 text-base font-semibold ${
                      active
                        ? 'bg-brand-50 text-brand-700'
                        : 'text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    {item.name}
                  </a>
                  {item.children && item.children.length > 0 && (
                    <div className="mt-1 space-y-1 pl-4">
                      {item.children.map((child) => (
                        <a
                          key={child.href}
                          href={child.href}
                          onClick={() => setIsOpen(false)}
                          className="block rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-brand-600"
                        >
                          {child.name}
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="pt-3">
              <a
                href={ctaHref}
                onClick={() => setIsOpen(false)}
                className="block w-full rounded-lg bg-brand-600 px-6 py-3 text-center text-base font-semibold text-white shadow-sm hover:bg-brand-700"
              >
                {ctaLabel}
              </a>
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
