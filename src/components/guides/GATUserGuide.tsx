'use client';

import React, { useState, useCallback, useEffect } from 'react';
import { BookOpen, Search as SearchIcon, Sparkles, ArrowRight, RefreshCw } from 'lucide-react';
import { SearchBar } from '@/components/ui/SearchBar';
import { CategoryFilter, InterfaceFilter } from '@/components/ui/CategoryFilter';
import { GuideCard } from './GuideCard';
import { SupportContacts } from './SupportContacts';
import { useSearch } from '@/hooks';
import { categories } from '@/data';

export function GATUserGuide() {
  const { query, results, suggestions, selectedCategory, selectedInterface, showSuggestions, allGuides, setQuery, search, setSelectedCategory, setSelectedInterface, clearSearch, handleSuggestionSelect, setShowSuggestions } = useSearch();

  const [expandedGuideId, setExpandedGuideId] = useState<string | null>(null);
  const [showAllGuides, setShowAllGuides] = useState(false);
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== query) {
        setQuery(searchInput);
        if (searchInput.length >= 2) search(searchInput);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, query, setQuery, search]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    if (!value) setExpandedGuideId(null);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchInput('');
    clearSearch();
    setExpandedGuideId(null);
  }, [clearSearch]);

  const handleSearch = useCallback((q: string) => {
    search(q);
    setShowSuggestions(false);
  }, [search, setShowSuggestions]);

  const displayGuides = searchInput.length >= 2 ? results.map((r) => r.guide) : showAllGuides ? allGuides : [];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center"><BookOpen className="w-6 h-6" /></div>
            <div>
              <h1 className="text-3xl font-bold">GAT Brukerveiledning</h1>
              <p className="text-blue-100">Finnmarkssykehuset HF</p>
            </div>
          </div>
          <p className="text-blue-100 mb-8 max-w-2xl">Søk etter hjelp med MinGat og GatGo. Finn veiledninger for innlogging, vaktbytte, timeregistrering og mer.</p>

          <SearchBar
            value={searchInput}
            onChange={handleSearchChange}
            onSearch={handleSearch}
            onClear={handleClearSearch}
            suggestions={suggestions}
            showSuggestions={showSuggestions}
            onSuggestionSelect={(s) => { handleSuggestionSelect(s); if (s.guideId) { setSearchInput(s.text); search(s.text); } }}
            onShowSuggestionsChange={setShowSuggestions}
          />

          {!searchInput && (
            <div className="mt-4 flex flex-wrap gap-2">
              <span className="text-blue-200 text-sm">Populære søk:</span>
              {['hjemmekontor', 'GatGo oppsett', 'vaktbytte', 'timeliste'].map((term) => (
                <button key={term} onClick={() => { setSearchInput(term); search(term); }} className="px-3 py-1 bg-white/10 hover:bg-white/20 rounded-full text-sm text-white">{term}</button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <CategoryFilter categories={categories} selected={selectedCategory} onSelect={(c) => { setSelectedCategory(c); if (searchInput) search(searchInput); }} />
            <InterfaceFilter selected={selectedInterface} onSelect={(i) => { setSelectedInterface(i); if (searchInput) search(searchInput); }} />
          </div>
        </div>

        {searchInput.length >= 2 ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">{results.length} resultat{results.length !== 1 && 'er'} for "{searchInput}"</h2>
              <button onClick={handleClearSearch} className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"><RefreshCw className="w-4 h-4" />Tøm søk</button>
            </div>
            {results.length > 0 ? (
              <div className="space-y-4">{displayGuides.map((g) => <GuideCard key={g.id} guide={g} isExpanded={expandedGuideId === g.id} onToggle={() => setExpandedGuideId(expandedGuideId === g.id ? null : g.id)} />)}</div>
            ) : (
              <div className="text-center py-12 bg-white rounded-xl border-2 border-gray-200">
                <SearchIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Ingen resultater</h3>
                <p className="text-gray-600 mb-4">Prøv andre søkeord.</p>
                <button onClick={() => { handleClearSearch(); setShowAllGuides(true); }} className="text-blue-600 hover:text-blue-700 font-medium">Vis alle veiledninger</button>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            {!showAllGuides ? (
              <>
                <div className="text-center">
                  <Sparkles className="w-8 h-8 text-blue-500 mx-auto mb-3" />
                  <h2 className="text-xl font-semibold text-gray-900 mb-2">Hva trenger du hjelp med?</h2>
                  <p className="text-gray-600">Bruk søkefeltet eller velg en kategori.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  {categories.map((cat) => {
                    const Icon = cat.icon;
                    const count = allGuides.filter((g) => g.category === cat.id).length;
                    return (
                      <button key={cat.id} onClick={() => { setSelectedCategory(cat.id); setShowAllGuides(true); }} className="bg-white rounded-xl border-2 border-gray-200 p-6 text-left hover:border-gray-300 hover:shadow-md group">
                        <div className="flex items-start gap-4">
                          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${cat.color}15` }}><Icon className="w-6 h-6" style={{ color: cat.color }} /></div>
                          <div className="flex-1">
                            <h3 className="font-semibold text-gray-900 mb-1 group-hover:text-blue-600">{cat.nameNo}</h3>
                            <p className="text-sm text-gray-600 mb-2">{cat.descriptionNo}</p>
                            <span className="text-xs text-gray-400">{count} veiledning{count !== 1 && 'er'}</span>
                          </div>
                          <ArrowRight className="w-5 h-5 text-gray-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="text-center">
                  <button onClick={() => setShowAllGuides(true)} className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium">Vis alle veiledninger ({allGuides.length})</button>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-900">{selectedCategory === 'all' ? 'Alle veiledninger' : categories.find((c) => c.id === selectedCategory)?.nameNo} ({displayGuides.length})</h2>
                  <button onClick={() => { setShowAllGuides(false); setSelectedCategory('all'); }} className="text-sm text-blue-600 hover:text-blue-700">← Tilbake</button>
                </div>
                <div className="space-y-4">{displayGuides.map((g) => <GuideCard key={g.id} guide={g} isExpanded={expandedGuideId === g.id} onToggle={() => setExpandedGuideId(expandedGuideId === g.id ? null : g.id)} />)}</div>
              </>
            )}
          </div>
        )}

        <div className="mt-12"><SupportContacts /></div>
        <footer className="mt-12 pt-8 border-t border-gray-200 text-center text-sm text-gray-500">
          <p>GAT Brukerveiledning for Finnmarkssykehuset HF</p>
          <p className="mt-1">MinGat • GatGo • Vaktplanlegging • Timeregistrering</p>
        </footer>
      </div>
    </div>
  );
}
