import { ArrowUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppSidebar } from './app-sidebar'
import { Button } from './ui/button'
import { SidebarInset, SidebarProvider, SidebarTrigger } from './ui/sidebar'
import { TooltipProvider } from './ui/tooltip'
import { useTranslation } from '../contexts/language-context'

export function AppLayout() {
  const { pathname } = useLocation()
  const { t } = useTranslation()
  const [showScrollTop, setShowScrollTop] = useState(false)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const updateScrollPosition = () => setShowScrollTop(window.scrollY > 400)

    updateScrollPosition()
    window.addEventListener('scroll', updateScrollPosition, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollPosition)
  }, [])

  return (
    <TooltipProvider>
      <SidebarProvider>
        <AppSidebar />
        <SidebarInset className="bg-transparent">
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border bg-background px-4 md:hidden">
            <SidebarTrigger />
            <span className="font-display font-bold">Meow budget</span>
          </header>
          <div className="flex-1 p-5 sm:p-8 lg:p-10">
            <Outlet />
          </div>
        </SidebarInset>
        {showScrollTop && (
          <Button
            type="button"
            size="icon-lg"
            className="fixed bottom-6 right-6 z-50 size-12 rounded-full bg-white shadow-lg hover:bg-white"
            aria-label={t('Back to top')}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <ArrowUp aria-hidden="true" className="text-muted-foreground" />
          </Button>
        )}
      </SidebarProvider>
    </TooltipProvider>
  )
}
