'use client'

import { useLanguage } from '@/context/LanguageContext'
import { languages } from '@/i18n/translations'
import { useState, useRef, useEffect } from 'react'
import { GlobeIcon } from '@/utils/icons'

interface LanguageSwitcherProps {
  variant?: 'floating' | 'inline'
}

const LanguageSwitcher = ({ variant = 'floating' }: LanguageSwitcherProps) => {
  const { lang, setLang, t } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const current = languages.find((l) => l.code === lang)

  return (
    <div ref={ref} className={variant === 'floating' ? 'fixed right-6 bottom-20 z-50 md:right-6 md:bottom-26' : 'relative z-50'}>
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={t('language.change')}
        className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition ${
          variant === 'floating'
            ? 'cursor-pointer rounded-full bg-secondary/90 px-3 py-2 text-primary-content shadow-lg shadow-black/20 backdrop-blur-md hover:bg-secondary hover:text-accent hover:shadow-[0_0_18px_rgba(24,242,229,0.2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
            : 'cursor-pointer border border-[#607b96]/40 bg-[#1e2d50] text-white hover:bg-[#2a3d6b]'
        }`}>
        {variant === 'floating' ? (
          <>
            <GlobeIcon className="size-4 text-accent md:size-5" />
            <span className="text-xs font-medium md:text-sm">{current?.label || 'ES'}</span>
          </>
        ) : (
          <>
            <GlobeIcon className="size-4 shrink-0" />
            <span>{current?.label || 'ES'}</span>
          </>
        )}
      </button>
      {open && (
        <div className={`z-50 min-w-[140px] rounded-lg border border-[#607b96]/30 bg-[#0d1a3b] py-1 shadow-lg ${
          variant === 'floating'
            ? 'absolute bottom-full left-0 mb-2'
            : 'absolute bottom-full left-0 mb-2'
        }`}>
          {languages.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                setLang(l.code)
                setOpen(false)
              }}
              className={`w-full cursor-pointer px-4 py-2 text-left text-sm transition-colors duration-150 ${
                lang === l.code
                  ? 'text-[#5565e8] cursor-default'
                  : 'text-[#a0b3cc] hover:bg-[#1e2d50] hover:text-white'
              }`}>
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default LanguageSwitcher
