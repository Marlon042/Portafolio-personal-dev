'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { useLanguage } from '@/context/LanguageContext'
import useOutsideClick from '@/hooks/useOutsideClick'
import { CheckIcon, CloseIcon } from '@/utils/icons'

interface ThemeItem {
  name: string
  colors: string[]
}

const ThemeMenu = () => {
  const [theme, setTheme] = useState('dark')
  const [themes, setThemes] = useState<ThemeItem[]>([])
  const [showThemeMenu, setShowThemeMenu] = useState(false)
  const { t } = useLanguage()
  const pathname = usePathname()
  const menuRef = useOutsideClick(() => setShowThemeMenu(false))

  useEffect(() => {
    if (pathname.startsWith('/admin')) return

    const init = async () => {
      const { data } = await supabase.from('themes').select('name, colors')
      setThemes(data ?? [])

      if (window) {
        const saved = localStorage.getItem('theme')
        if (saved) setTheme(saved)
      }
    }

    init()
  }, [pathname])

  useEffect(() => {
    if (window) document.documentElement.setAttribute('data-theme', theme)
  }, [theme])

  const changeTheme = (theme: string) => {
    if (window) {
      setTheme(theme)
      localStorage.setItem('theme', theme)
    }
  }

  if (pathname.startsWith('/admin')) return null

  return (
    <div ref={menuRef} className="fixed right-6 bottom-4 z-50 md:right-6 md:bottom-11">
      <button
        type="button"
        onClick={() => setShowThemeMenu(!showThemeMenu)}
        aria-label={t('theme.select')}
        aria-expanded={showThemeMenu}
        className="flex items-center justify-center gap-2 rounded-full bg-secondary/90 px-3 py-2 text-primary-content shadow-lg shadow-black/20 backdrop-blur-md transition hover:bg-secondary hover:text-accent hover:shadow-[0_0_18px_rgba(24,242,229,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <svg
          aria-hidden="true"
          className="size-4 text-accent md:size-5"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.45-3.38 1.5 1.5 0 0 1 1.1-2.57H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9Z" />
          <circle cx="7.5" cy="10" r="1" fill="#18f2e5" stroke="none" />
          <circle cx="11" cy="7.5" r="1" fill="#5565e8" stroke="none" />
          <circle cx="15" cy="8.5" r="1" fill="#BAA32B" stroke="none" />
          <circle cx="7.5" cy="14" r="1" fill="#50B359" stroke="none" />
        </svg>
        <span className="text-xs font-medium md:text-sm">{t('theme.button')}</span>
      </button>

      {showThemeMenu && (
        <div className="bg-secondary animate-fade-in border-border absolute right-0 bottom-full mb-5 space-y-3 rounded-xl border p-3 md:space-y-4 md:p-5">
          <div className="text-primary-content border-border flex items-center justify-between border-b pb-3 md:pb-4">
            <span className="text-sm md:text-base">{t('theme.select')}</span>
            <CloseIcon
              onClick={() => setShowThemeMenu(false)}
              className="h-3 w-3 cursor-pointer md:h-4 md:w-4"
            />
          </div>

          {themes.map(({ name, colors }) => (
            <div
              key={name}
              onClick={() => changeTheme(name.toLowerCase())}
              style={{ background: colors[0], color: colors[1] }}
              className="flex min-w-48 cursor-pointer items-center justify-between rounded-lg p-2 md:min-w-60 md:rounded-xl md:p-4">
              <div className="flex items-end gap-1.5">
                <CheckIcon className={name.toLowerCase() === theme ? 'block' : 'hidden'} />
                <span className="text-sm md:text-base">{name}</span>
              </div>
              <div className="flex items-center gap-1.5">
                {colors.slice(1).map((color, idx) => (
                  <div
                    key={color + idx}
                    style={{ background: color }}
                    className="size-2 rounded-full md:size-3"></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ThemeMenu
