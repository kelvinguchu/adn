'use client'

import React, { useState } from 'react'
import { ChevronRight, AlertCircle, Loader2 } from 'lucide-react'

interface FootballProps {
  selectedCompetition: string | null
  onSelectCompetition: (id: string) => void
}

const Football: React.FC<FootballProps> = ({ selectedCompetition, onSelectCompetition }) => {
  const [isLoading, setIsLoading] = useState(false)
  const [hasError, setHasError] = useState(false)

  const competitions = [
    { id: 'premier-league', name: 'Premier League', widgetId: 'b3186', apiId: '8' },
    { id: 'laliga', name: 'La Liga', widgetId: '53857', apiId: '564' },
    { id: 'serie-a', name: 'Serie A', widgetId: 'c41b3', apiId: '384' },
    { id: 'bundesliga', name: 'Bundesliga', widgetId: '8fe17', apiId: '82' },
    { id: 'ligue-1', name: 'Ligue 1', widgetId: 'a7f7a', apiId: '301' },
    { id: 'champions-league', name: 'UEFA Champions League', widgetId: '1c85e', apiId: '2' },
    { id: 'europa-league', name: 'Europa League', widgetId: '88b8c', apiId: '5' },
    { id: 'conference-league', name: 'Europa Conference League', widgetId: 'eae09', apiId: '2286' },
    { id: 'saudi-pro-league', name: 'Saudi Pro League', widgetId: 'e84b1', apiId: '944' },
    { id: 'mls', name: 'USA Major League Soccer', widgetId: 'f1413', apiId: '779' },
  ]

  // Reset loading/error states when competition changes
  React.useEffect(() => {
    if (selectedCompetition) {
      setIsLoading(true)
      setHasError(false)
    }
  }, [selectedCompetition])

  // If no competition is selected, show the list of competitions
  if (!selectedCompetition) {
    return (
      <div className="w-full h-full">
        <ul className="grid grid-cols-1 gap-2">
          {competitions.map((competition) => (
            <li key={competition.id}>
              <button
                onClick={() => onSelectCompetition(competition.id)}
                className="group flex w-full items-center justify-between rounded-[3px] border border-gray-200 border-l-[3px] border-l-transparent bg-white px-4 py-2.5 text-left transition-all hover:border-l-[#fd5202] hover:bg-[#f4f4f7]"
              >
                <span className="font-serif font-bold text-[#1a166b] transition-colors group-hover:text-[#fd5202]">
                  {competition.name}
                </span>
                <ChevronRight className="h-4 w-4 text-gray-400 transition-transform group-hover:translate-x-1 group-hover:text-[#fd5202]" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  // If a competition is selected, show its data
  const selectedComp = competitions.find((c) => c.id === selectedCompetition)

  if (!selectedComp) return null

  const handleIframeLoad = () => {
    setIsLoading(false)
  }

  const handleIframeError = () => {
    setIsLoading(false)
    setHasError(true)
  }

  return (
    <div className="w-full h-full">
      <div
        id={`scoreaxis-widget-${selectedComp.widgetId}`}
        className="relative h-full w-full rounded-[3px] border border-gray-200 bg-white"
      >
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 bg-opacity-80 z-10">
            <div className="flex flex-col items-center">
              <Loader2 className="h-8 w-8 text-[#fd5202] animate-spin mb-2" />
              <p className="text-gray-600">Loading standings...</p>
            </div>
          </div>
        )}

        {hasError && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-50 z-10">
            <div className="flex flex-col items-center max-w-md mx-auto text-center p-6">
              <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
              <h3 className="mb-1 font-serif text-lg font-bold text-[#1a166b]">
                Failed to load standings
              </h3>
              <p className="text-gray-600 mb-4">
                We couldn&apos;t load the standings for {selectedComp.name}. Please check your
                internet connection and try again.
              </p>
              <button
                onClick={() => {
                  setIsLoading(true)
                  setHasError(false)
                  // Force iframe to reload by changing the key
                  const iframe = document.getElementById(
                    `football-iframe-${selectedComp.widgetId}`,
                  ) as HTMLIFrameElement
                  if (iframe) {
                    const src = iframe.src
                    iframe.src = ''
                    setTimeout(() => {
                      iframe.src = src
                    }, 100)
                  }
                }}
                className="rounded-[3px] bg-[#fd5202] px-4 py-2 font-display text-xs font-bold uppercase tracking-wide text-white transition-colors hover:bg-[#c43d02]"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        <iframe
          id={`football-iframe-${selectedComp.widgetId}`}
          src={`https://www.scoreaxis.com/widget/standings-widget/${selectedComp.apiId}?autoHeight=1&inst=${selectedComp.widgetId}`}
          className="w-full h-full border-none"
          title={`${selectedComp.name} Standings`}
          onLoad={handleIframeLoad}
          onError={handleIframeError}
        />
      </div>
    </div>
  )
}

export default Football
