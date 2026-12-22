import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import { analysisTranslations } from './analysis'
import { assistantTranslations } from './assistant'

// Define Danish and English translations
const resources = {
  da: {
    translation: {
      appName: 'Contract Intelligence',
      prototype: 'Uafhængig prototype',
      workspace: 'Arbejdsområde',
      dashboard: 'Overblik',
      analysis: 'Rapportanalyse',
      assistant: 'Kontraktassistent',
      documents: 'Kontraktbibliotek',
      history: 'Analysehistorik',
      settings: 'Systemstatus',

      welcome: 'Kontraktoverblik',
      description: 'Fra operatørrapport til dokumenteret beslutningsgrundlag.',

      violations: 'Potentielle afvigelser',
      compliant: 'Overholdte krav',
      uncertain: 'Kræver afklaring',
      pages: 'Kontraktsider',

      newAnalysis: 'Ny rapportanalyse',
      startAnalysis: 'Start analyse',
      analysisDescription: 'Identificér potentielle kontraktafvigelser med dokumenterede kilder.',

      humanReview: 'Manuel gennemgang påkrævet',
      historicalContract: 'Historisk kontrakt A19X',
      demoNotice: 'Demonstrationsprototype baseret på offentligt kontraktmateriale.',
      noAnalysis: 'Ingen analyser endnu',

      ...analysisTranslations.da,
      ...assistantTranslations.da,
    },
  },

  en: {
    translation: {
      appName: 'Contract Intelligence',
      prototype: 'Independent prototype',
      workspace: 'Workspace',
      dashboard: 'Overview',
      analysis: 'Report Analysis',
      assistant: 'Contract Assistant',
      documents: 'Contract Library',
      history: 'Analysis History',
      settings: 'System Status',

      welcome: 'Contract Overview',
      description: 'From operator reports to evidence-based decisions.',

      violations: 'Potential violations',
      compliant: 'Compliant findings',
      uncertain: 'Requires clarification',
      pages: 'Contract pages',

      newAnalysis: 'New report analysis',
      startAnalysis: 'Start analysis',
      analysisDescription: 'Identify potential contract violations with documented evidence.',

      humanReview: 'Human review required',
      historicalContract: 'Historical contract A19X',
      demoNotice: 'Demonstration prototype based on public contract documents.',
      noAnalysis: 'No analyses yet',

      ...analysisTranslations.en,
      ...assistantTranslations.en,
    },
  },
}

// Restore the preferred interface language
const savedLanguage = localStorage.getItem('movia-language')
const language = savedLanguage === 'en' ? 'en' : 'da'

// Initialize translations
void i18n.use(initReactI18next).init({
  resources,
  lng: language,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
})

// Persist language changes
document.documentElement.lang = language

i18n.on('languageChanged', (language) => {
  localStorage.setItem('movia-language', language)
  document.documentElement.lang = language
})

export default i18n
