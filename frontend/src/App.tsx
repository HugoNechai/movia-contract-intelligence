import { useState } from 'react'

import Sidebar from './components/Sidebar'
import Header from './components/Header'

import Dashboard from './pages/Dashboard'
import ReportAnalysis from './pages/ReportAnalysis'
import ContractAssistant from './pages/ContractAssistant'
import ContractLibrary from './pages/ContractLibrary'
import AnalysisHistory from './pages/AnalysisHistory'
import SystemStatus from './pages/SystemStatus'

import type { Page } from './types/navigation'

const STORAGE_KEY = 'movia-active-page'

const VALID_PAGES: Page[] = [
  'dashboard',
  'analysis',
  'assistant',
  'documents',
  'history',
  'settings',
]

// Restore the active page after a browser refresh
function getInitialPage(): Page {
  try {
    const savedPage = sessionStorage.getItem(STORAGE_KEY)

    if (savedPage && VALID_PAGES.includes(savedPage as Page)) {
      return savedPage as Page
    }
  } catch {
    // Fall back to the dashboard if storage is unavailable
  }

  return 'dashboard'
}

export default function App() {
  const [activePage, setActivePage] = useState<Page>(getInitialPage)

  // Navigate and persist the selected workspace page
  function navigate(page: Page) {
    setActivePage(page)

    try {
      sessionStorage.setItem(STORAGE_KEY, page)
    } catch {
      // Navigation remains available without browser storage
    }

    window.scrollTo({ top: 0 })
  }

  return (
    <div className="flex min-h-screen flex-col bg-canvas md:flex-row">

      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
      />

      <div className="flex min-w-0 flex-1 flex-col">

        <Header activePage={activePage} />

        <main className="flex-1 p-5 md:p-8">

          {/* Dashboard */}
          {activePage === 'dashboard' && (
            <Dashboard onNavigate={navigate} />
          )}

          {/* Preserve report analysis state */}
          <div hidden={activePage !== 'analysis'}>
            <ReportAnalysis />
          </div>

          {/* Preserve assistant conversation state */}
          <div hidden={activePage !== 'assistant'}>
            <ContractAssistant />
          </div>

          {/* Contract document library */}
          {activePage === 'documents' && (
            <ContractLibrary />
          )}

          {/* Saved analysis history */}
          {activePage === 'history' && (
            <AnalysisHistory />
          )}

          {/* System diagnostics */}
          {activePage === 'settings' && (
            <SystemStatus />
          )}

        </main>
      </div>
    </div>
  )
}
