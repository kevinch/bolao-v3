import '@testing-library/jest-dom/vitest'
import { vi } from 'vitest'
import en from '../messages/en.json'

// Stable secret so invite-token signing/verification is deterministic in tests.
process.env.INVITE_LINK_SECRET = process.env.INVITE_LINK_SECRET || 'test-invite-secret'

// Helper to get nested translation value
function getNestedValue(obj: Record<string, any>, path: string): string {
  const result = path.split('.').reduce((acc, key) => acc?.[key], obj)
  return typeof result === 'string' ? result : path
}

function interpolate(
  template: string,
  values?: Record<string, string | number | Date>
): string {
  if (!values) return template
  return Object.entries(values).reduce(
    (acc, [k, v]) => acc.replaceAll(`{${k}}`, String(v)),
    template
  )
}

// Mock next-intl (client-side)
vi.mock('next-intl', () => {
  const React = require('react')
  return {
    useTranslations: (namespace?: string) => {
      const t = (
        key: string,
        values?: Record<string, string | number | Date>
      ) => {
        const fullPath = namespace ? `${namespace}.${key}` : key
        return interpolate(getNestedValue(en, fullPath), values)
      }
      t.rich = (key: string, values?: Record<string, any>) => {
        const fullPath = namespace ? `${namespace}.${key}` : key
        return interpolate(getNestedValue(en, fullPath), values)
      }
      return t
    },
    useLocale: () => 'en',
    NextIntlClientProvider: ({ children }: { children: React.ReactNode }) => children,
  }
})

// Mock next-intl/server (server-side)
vi.mock('next-intl/server', () => {
  return {
    getTranslations: async (namespace?: string) => {
      const t = (
        key: string,
        values?: Record<string, string | number | Date>
      ) => {
        const fullPath = namespace ? `${namespace}.${key}` : key
        return interpolate(getNestedValue(en, fullPath), values)
      }
      t.rich = (key: string, values?: Record<string, any>) => {
        const fullPath = namespace ? `${namespace}.${key}` : key
        return interpolate(getNestedValue(en, fullPath), values)
      }
      return t
    },
    getLocale: vi.fn(async () => 'en'),
    getMessages: async () => en,
  }
})

// Mock next/link
vi.mock('next/link', () => {
  const React = require('react')
  return {
    default: ({ children, href, ...props }: { children: any; href: string; [key: string]: any }) => {
      return React.createElement('a', { href, ...props }, children)
    },
  }
})

// Mock next/navigation
vi.mock('next/navigation', () => {
  return {
    useRouter: () => ({
      push: vi.fn(),
      replace: vi.fn(),
      prefetch: vi.fn(),
      back: vi.fn(),
    }),
    useSearchParams: () => ({
      get: vi.fn(),
    }),
    usePathname: () => '/',
  }
})

// Mock next/server
vi.mock('next/server', () => {
  return {
    redirect: vi.fn(),
  }
})

// Mock next-themes
vi.mock('next-themes', () => {
  return {
    ThemeProvider: ({ children }: { children: any }) => children,
    useTheme: () => ({
      theme: 'light',
      setTheme: vi.fn(),
      resolvedTheme: 'light',
    }),
  }
})

// Mock window.matchMedia
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  })
}

