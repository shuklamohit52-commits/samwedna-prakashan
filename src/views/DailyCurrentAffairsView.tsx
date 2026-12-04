import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Calendar,
  Bookmark,
  Check,
  Share2,
  Download,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  BookOpen,
  Languages,
  FileText,
  Search,
  LayoutGrid,
  List,
  PlusCircle,
  X
} from 'lucide-react';
import { TopicLogo, TopicIconGlyph } from '../components/TopicLogo';
import {
  CURRENT_AFFAIRS_TOPICS,
  getTopicDefinition,
  normalizeCurrentAffairCategory
} from '../utils/currentAffairsTopics';

export const DailyCurrentAffairsView: React.FC = () => {
  const {
    currentAffairs,
    user,
    isAdmin,
    setCurrentView,
    bookmarkCurrentAffair,
    showToast,
    appLanguage,
    setAppLanguage,
    selectedCaArticleId,
    setSelectedCaArticleId
  } = useApp();

  // 'topics' shows the 15-topic directory; 'all' shows all latest articles chronologically
  const [browseMode, setBrowseMode] = useState<'topics' | 'all'>('topics');
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [showExplanation, setShowExplanation] = useState<Record<string, boolean>>({});

  // Selected article for full reading view
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(selectedCaArticleId);

  useEffect(() => {
    if (selectedCaArticleId) {
      setSelectedArticleId(selectedCaArticleId);
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [selectedCaArticleId]);

  // Count articles per canonical topic (including normalized legacy categories)
  const topicArticleCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const topic of CURRENT_AFFAIRS_TOPICS) {
      counts[topic.name] = 0;
    }
    for (const article of currentAffairs) {
      const canonical = normalizeCurrentAffairCategory(article.category);
      counts[canonical] = (counts[canonical] || 0) + 1;
    }
    return counts;
  }, [currentAffairs]);

  // Unique dates from current affairs (scoped to selected topic if one is active)
  const availableDates = useMemo(() => {
    const scoped = selectedTopic
      ? currentAffairs.filter(a => normalizeCurrentAffairCategory(a.category) === selectedTopic)
      : currentAffairs;
    return Array.from(new Set(scoped.map(a => a.date)));
  }, [currentAffairs, selectedTopic]);

  const trimmedSearch = searchQuery.trim().toLowerCase();

  // Filtered articles for active topic, "all" feed, or global search
  const filteredArticles = useMemo(() => {
    return currentAffairs.filter(article => {
      const canonical = normalizeCurrentAffairCategory(article.category);
      const matchTopic = !selectedTopic || canonical === selectedTopic;
      const matchDate = selectedDate === 'All' || article.date === selectedDate;
      const matchSearch =
        !trimmedSearch ||
        article.title.toLowerCase().includes(trimmedSearch) ||
        (article.hindiTitle || '').toLowerCase().includes(trimmedSearch) ||
        article.summary.toLowerCase().includes(trimmedSearch) ||
        canonical.toLowerCase().includes(trimmedSearch);
      return matchTopic && matchDate && matchSearch;
    });
  }, [currentAffairs, selectedTopic, selectedDate, trimmedSearch]);

  const activeArticle = selectedArticleId
    ? currentAffairs.find(a => a.id === selectedArticleId) || null
    : null;

  const activeTopicDef = selectedTopic ? getTopicDefinition(selectedTopic) : null;

  const handleSelectMcq = (articleId: string, optionIdx: number) => {
    setSelectedAnswers(prev => ({ ...prev, [articleId]: optionIdx }));
    setShowExplanation(prev => ({ ...prev, [articleId]: true }));
  };

  const openArticleDetail = (articleId: string) => {
    setSelectedArticleId(articleId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = (topicName: string) => {
    setSelectedTopic(topicName);
    setSelectedDate('All');
    setSelectedArticleId(null);
    setSelectedCaArticleId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToTopics = () => {
    setSelectedTopic(null);
    setSelectedDate('All');
    setBrowseMode('topics');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isHindiPreferred = appLanguage === 'HI';
  const isBilingual = appLanguage === 'BILINGUAL';

  const showingArticleList = browseMode === 'all' || Boolean(selectedTopic) || Boolean(trimmedSearch);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-10 border border-indigo-900/60 shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold text-cyan-300 tracking-wide">
              Samwedna Institute Daily Exam Capsule · 15 Core Exam Topics
            </p>

            <h1 className="text-3xl sm:text-4xl font-black font-display tracking-tight text-white leading-tight text-balance">
              Daily Current Affairs
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Topic-wise current affairs for UPSC, State PCS, SSC, Banking, Railway, Defence, and Teaching exams — complete with bilingual notes and practice MCQs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Medium Selector */}
            <div className="flex items-center gap-1 bg-white/10 p-1 rounded-xl border border-white/15 text-xs font-bold">
              <span className="px-2 text-slate-300 flex items-center gap-1 whitespace-nowrap">
                <Languages className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Medium:</span>
              </span>
              <button
                type="button"
                onClick={() => setAppLanguage('BILINGUAL')}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  appLanguage === 'BILINGUAL'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Bilingual
              </button>
              <button
                type="button"
                onClick={() => setAppLanguage('HI')}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  appLanguage === 'HI'
                    ? 'bg-amber-400 text-slate-950 font-black'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
              <button
                type="button"
                onClick={() => setAppLanguage('EN')}
                className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  appLanguage === 'EN'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                English
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                showToast('Today’s Current Affairs digest is ready for review!', 'success');
              }}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              <span>PDF Digest</span>
            </button>
          </div>
        </div>
      </div>

      {/* DETAILED ARTICLE VIEW (When an article is clicked) */}
      {activeArticle ? (
        (() => {
          const articleTopic = getTopicDefinition(activeArticle.category);
          return (
            <div className="space-y-6 animate-fadeIn">
              {/* Top Navigation Bar */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedArticleId(null);
                    setSelectedCaArticleId(null);
                    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
                  }}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{selectedTopic ? `Back to ${selectedTopic}` : 'Back to Current Affairs'}</span>
                </button>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500 font-medium tabular-nums">
                    {activeArticle.date} · {activeArticle.readTime}
                  </span>

                  <button
                    type="button"
                    onClick={() => bookmarkCurrentAffair(activeArticle.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      user?.savedCurrentAffairs?.includes(activeArticle.id)
                        ? 'bg-amber-100 text-amber-800 border border-amber-300'
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <Bookmark
                      className={`w-3.5 h-3.5 ${
                        user?.savedCurrentAffairs?.includes(activeArticle.id)
                          ? 'fill-amber-600 text-amber-600'
                          : ''
                      }`}
                    />
                    <span>{user?.savedCurrentAffairs?.includes(activeArticle.id) ? 'Saved' : 'Save'}</span>
                  </button>
                </div>
              </div>

              {/* Complete Article Card */}
              <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-10 space-y-8">
                {/* Clean Inline Metadata */}
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
                  <button
                    type="button"
                    onClick={() => handleSelectTopic(articleTopic.name)}
                    className="font-bold text-indigo-700 hover:underline cursor-pointer"
                  >
                    {articleTopic.name}
                  </button>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.date}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeArticle.readTime}</span>
                </div>

                {/* High-Resolution Banner Image */}
                {(activeArticle.imageUrl || activeArticle.bannerImage) && (
                  <div className="relative w-full h-60 sm:h-96 md:h-[420px] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
                    <img
                      src={activeArticle.imageUrl || activeArticle.bannerImage}
                      alt={activeArticle.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-white text-xs">
                      <span className="font-semibold">
                        {articleTopic.name}
                      </span>
                      <span className="text-slate-200 font-medium">
                        Samwedna Institute Research Desk
                      </span>
                    </div>
                  </div>
                )}

                {/* Complete Title with Topic Logo */}
                <div className="flex items-start gap-4 sm:gap-5">
                  <TopicLogo
                    imageUrl={activeArticle.imageUrl || activeArticle.bannerImage}
                    category={articleTopic.name}
                    title={activeArticle.title}
                    size="lg"
                  />
                  <div className="space-y-2 min-w-0 flex-1">
                    {(isHindiPreferred || isBilingual) && activeArticle.hindiTitle ? (
                      <>
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-display leading-snug">
                          {activeArticle.hindiTitle}
                        </h2>
                        <p className="text-sm sm:text-base text-slate-600 font-medium">
                          {activeArticle.title}
                        </p>
                      </>
                    ) : (
                      <>
                        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 font-display leading-snug">
                          {activeArticle.title}
                        </h2>
                        {activeArticle.hindiTitle && (
                          <p className="text-sm sm:text-base text-slate-500 font-medium">
                            {activeArticle.hindiTitle}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Summary Section */}
                <div className="space-y-4">
                  {(isHindiPreferred || isBilingual) && activeArticle.hindiSummary && (
                    <div className="bg-amber-50/60 p-5 rounded-2xl border border-amber-200/80 text-sm sm:text-base text-amber-950 leading-relaxed">
                      <p className="text-xs font-bold text-amber-800 mb-1.5">
                        हिन्दी सारांश (Key Summary)
                      </p>
                      <p>{activeArticle.hindiSummary}</p>
                    </div>
                  )}

                  {(!isHindiPreferred || isBilingual || !activeArticle.hindiSummary) && (
                    <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-sm sm:text-base text-slate-800 leading-relaxed">
                      <p className="text-xs font-bold text-indigo-800 mb-1.5">
                        Executive Summary (English)
                      </p>
                      <p>{activeArticle.summary}</p>
                    </div>
                  )}
                </div>

                {/* Full In-Depth Editorial Content */}
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-600" />
                    <span>In-Depth Editorial Analysis</span>
                  </h3>

                  {(isHindiPreferred || isBilingual) && activeArticle.hindiFullContent && (
                    <div className="bg-amber-50/30 p-6 sm:p-8 rounded-2xl border border-amber-200/70 space-y-3">
                      <p className="text-xs font-bold text-amber-900">
                        सम्पूर्ण विश्लेषण (हिन्दी माध्यम)
                      </p>
                      <div
                        className="prose prose-slate max-w-none text-slate-800 leading-relaxed text-sm sm:text-base"
                        dangerouslySetInnerHTML={{ __html: activeArticle.hindiFullContent }}
                      />
                    </div>
                  )}

                  {(!isHindiPreferred || isBilingual || !activeArticle.hindiFullContent) && (
                    <div className="bg-slate-50/70 p-6 sm:p-8 rounded-2xl border border-slate-200 space-y-3">
                      {isBilingual && (
                        <p className="text-xs font-bold text-indigo-900">
                          Comprehensive Editorial (English Medium)
                        </p>
                      )}
                      <div
                        className="prose prose-slate max-w-none text-slate-800 leading-relaxed text-sm sm:text-base"
                        dangerouslySetInnerHTML={{
                          __html: activeArticle.fullContent || activeArticle.summary
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Key Takeaways / Exam Points */}
                <div className="space-y-4 pt-2 border-t border-slate-100">
                  <h3 className="text-base font-bold text-slate-900">
                    Key Exam Takeaways &amp; Facts
                  </h3>

                  {(isHindiPreferred || isBilingual) &&
                    activeArticle.hindiKeyPoints &&
                    activeArticle.hindiKeyPoints.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-bold text-amber-900">मुख्य परीक्षा बिंदु (हिन्दी)</p>
                        <ul className="space-y-2.5">
                          {activeArticle.hindiKeyPoints.map((pt, i) => (
                            <li
                              key={i}
                              className="flex items-start gap-3 text-sm text-slate-800 leading-relaxed bg-amber-50/40 p-3.5 rounded-xl border border-amber-200/70"
                            >
                              <CheckCircle2 className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                  {(!isHindiPreferred || isBilingual || !activeArticle.hindiKeyPoints) && (
                    <div className="space-y-2">
                      {isBilingual && (
                        <p className="text-xs font-bold text-indigo-900">
                          Key Facts &amp; Data Points (English)
                        </p>
                      )}
                      <ul className="space-y-2.5">
                        {activeArticle.keyPoints.map((pt, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200/70"
                          >
                            <CheckCircle2 className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {/* Practice Retention MCQ */}
                {activeArticle.relatedMcq && (
                  <div className="p-6 rounded-2xl bg-indigo-50/50 border border-indigo-200/80 space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-indigo-950 flex items-center gap-2">
                        <BookOpen className="w-4 h-4 text-indigo-600" />
                        <span>Practice MCQ for This Topic</span>
                      </span>
                      <span className="text-xs font-medium text-slate-500">Exam Standard</span>
                    </div>

                    <div className="space-y-1">
                      {(isHindiPreferred || isBilingual) && activeArticle.relatedMcq.hindiQuestion && (
                        <p className="text-sm font-bold text-slate-900">
                          {activeArticle.relatedMcq.hindiQuestion}
                        </p>
                      )}
                      {(!isHindiPreferred || isBilingual || !activeArticle.relatedMcq.hindiQuestion) && (
                        <p
                          className={`text-sm text-slate-900 ${
                            isBilingual ? 'text-slate-600' : 'font-bold'
                          }`}
                        >
                          {activeArticle.relatedMcq.question}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeArticle.relatedMcq.options.map((opt, optIdx) => {
                        const hindiOpt = activeArticle.relatedMcq?.hindiOptions?.[optIdx];
                        const isChosen = selectedAnswers[activeArticle.id] === optIdx;
                        const isCorrect = optIdx === activeArticle.relatedMcq?.correctIndex;
                        const showExp = showExplanation[activeArticle.id];

                        let btnStyle = 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700';
                        if (showExp) {
                          if (isCorrect) {
                            btnStyle = 'bg-emerald-100 border-emerald-400 text-emerald-900 font-bold';
                          } else if (isChosen) {
                            btnStyle = 'bg-rose-100 border-rose-400 text-rose-900 font-bold';
                          }
                        } else if (isChosen) {
                          btnStyle = 'bg-indigo-100 border-indigo-500 text-indigo-900 font-bold';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleSelectMcq(activeArticle.id, optIdx)}
                            className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm transition-colors flex items-start gap-2.5 cursor-pointer ${btnStyle}`}
                          >
                            <span className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold shrink-0">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                            <div className="flex-1 space-y-0.5">
                              {(isHindiPreferred || isBilingual) && hindiOpt ? (
                                <>
                                  <span className="block font-semibold">{hindiOpt}</span>
                                  {isBilingual && (
                                    <span className="block text-[11px] text-slate-500">{opt}</span>
                                  )}
                                </>
                              ) : (
                                <span>{opt}</span>
                              )}
                            </div>
                            {showExp && isCorrect && (
                              <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {showExplanation[activeArticle.id] && (
                      <div className="p-4 bg-white rounded-xl border border-indigo-200 text-xs sm:text-sm text-slate-700 space-y-2">
                        <div className="font-bold text-indigo-950 flex items-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>Detailed Solution &amp; Explanation</span>
                        </div>
                        {activeArticle.relatedMcq?.hindiExplanation && (
                          <p className="leading-relaxed font-medium text-amber-950 bg-amber-50/50 p-2.5 rounded-lg border border-amber-200">
                            {activeArticle.relatedMcq.hindiExplanation}
                          </p>
                        )}
                        {activeArticle.relatedMcq?.explanation && (
                          <p className="leading-relaxed">{activeArticle.relatedMcq.explanation}</p>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Bottom Controls */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedArticleId(null);
                      setSelectedCaArticleId(null);
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>{selectedTopic ? `Back to ${selectedTopic}` : 'Return to Current Affairs'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.share) {
                        navigator
                          .share({
                            title: activeArticle.title,
                            text: activeArticle.summary,
                            url: window.location.href
                          })
                          .catch(() => {});
                      } else if (navigator.clipboard) {
                        navigator.clipboard.writeText(window.location.href).catch(() => {});
                        showToast('Article link copied to clipboard!', 'info');
                      }
                    }}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 font-bold text-xs cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>Share Article</span>
                  </button>
                </div>
              </article>
            </div>
          );
        })()
      ) : (
        /* TOPICS DIRECTORY OR ARTICLES STREAM */
        <div className="space-y-6">
          {/* Control Bar: Segmented Switch + Search + Date Filter */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => {
                    setBrowseMode('topics');
                    setSelectedTopic(null);
                    setSelectedDate('All');
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    browseMode === 'topics' && !selectedTopic
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <LayoutGrid className="w-3.5 h-3.5" />
                  <span>Topics ({CURRENT_AFFAIRS_TOPICS.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setBrowseMode('all');
                    setSelectedTopic(null);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    browseMode === 'all' && !selectedTopic
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <List className="w-3.5 h-3.5" />
                  <span className="tabular-nums">All Latest ({currentAffairs.length})</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search Box */}
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search topics or articles..."
                  className="w-full pl-9 pr-8 py-2 rounded-xl text-xs border border-slate-300 bg-white text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Date Archive Selector (visible when browsing articles) */}
              {showingArticleList && (
                <div className="flex items-center gap-2 shrink-0">
                  <Calendar className="w-4 h-4 text-slate-500" />
                  <select
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    aria-label="Filter by date"
                    className="px-3 py-2 rounded-xl text-xs font-semibold border border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="All">All Dates</option>
                    {availableDates.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>

          {/* VIEW A: 15-TOPIC DIRECTORY GRID (Matches requested topic taxonomy) */}
          {!showingArticleList ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base sm:text-lg font-bold text-slate-900 font-display">
                  Browse by Exam Topic
                </h2>
                <span className="text-xs text-slate-500 tabular-nums">
                  {currentAffairs.length} {currentAffairs.length === 1 ? 'article' : 'articles'} across {CURRENT_AFFAIRS_TOPICS.length} topics
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {CURRENT_AFFAIRS_TOPICS.map((topic) => {
                  const count = topicArticleCounts[topic.name] || 0;
                  const countLabel =
                    count === 1 ? '1 article' : `${count} articles`;

                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => handleSelectTopic(topic.name)}
                      className="w-full text-left bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all p-4 flex items-center justify-between gap-3.5 group cursor-pointer"
                    >
                      <div className="flex items-center gap-3.5 min-w-0 flex-1">
                        <div
                          className={`w-12 h-12 rounded-xl ${topic.iconBg} ${topic.iconColor} border ${topic.ringColor} flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105`}
                        >
                          <TopicIconGlyph iconKey={topic.iconKey} className="w-5 h-5" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm sm:text-[15px] font-bold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug truncate">
                            {isHindiPreferred ? topic.hindiName : topic.name}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5 tabular-nums truncate">
                            {isBilingual ? `${topic.hindiName} · ${countLabel}` : countLabel}
                          </p>
                        </div>
                      </div>

                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition-all shrink-0" />
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            /* VIEW B: SELECTED TOPIC ARTICLES OR ALL LATEST ARTICLES */
            <div className="space-y-5">
              {/* Active Topic Header Bar */}
              {activeTopicDef && (
                <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    <button
                      type="button"
                      onClick={handleBackToTopics}
                      className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer shrink-0"
                      title="Back to All Topics"
                      aria-label="Back to All Topics"
                    >
                      <ArrowLeft className="w-4 h-4" />
                    </button>

                    <div
                      className={`w-12 h-12 rounded-xl ${activeTopicDef.iconBg} ${activeTopicDef.iconColor} border ${activeTopicDef.ringColor} flex items-center justify-center shrink-0`}
                    >
                      <TopicIconGlyph iconKey={activeTopicDef.iconKey} className="w-5 h-5" />
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 font-display truncate">
                        {isHindiPreferred ? activeTopicDef.hindiName : activeTopicDef.name}
                      </h2>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {isBilingual && `${activeTopicDef.hindiName} · `}
                        {filteredArticles.length}{' '}
                        {filteredArticles.length === 1 ? 'article' : 'articles'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleBackToTopics}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-bold text-slate-700 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      All 15 Topics
                    </button>
                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => setCurrentView('admin')}
                        className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <PlusCircle className="w-3.5 h-3.5" />
                        <span>Upload Article</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Quick Topic Switcher Strip when inside a topic or All Articles */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTopic(null);
                    setBrowseMode('all');
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    !selectedTopic
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  All ({currentAffairs.length})
                </button>
                {CURRENT_AFFAIRS_TOPICS.map((topic) => {
                  const count = topicArticleCounts[topic.name] || 0;
                  const isActive = selectedTopic === topic.name;
                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => handleSelectTopic(topic.name)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer tabular-nums ${
                        isActive
                          ? 'bg-indigo-600 text-white'
                          : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                      }`}
                    >
                      {topic.name} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Articles List */}
              <div className="space-y-3">
                {filteredArticles.length === 0 ? (
                  <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
                    <p className="text-sm font-semibold text-slate-800">
                      {selectedTopic
                        ? `No articles published in "${selectedTopic}" yet.`
                        : 'No articles found matching your filter.'}
                    </p>
                    <p className="text-xs text-slate-500">
                      {isAdmin
                        ? 'You can upload an article directly into this topic from Admin Panel → Current Affairs.'
                        : 'Check back soon or browse other Current Affairs topics.'}
                    </p>
                    <div className="flex items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleBackToTopics}
                        className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                      >
                        Browse All 15 Topics
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => setCurrentView('admin')}
                          className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Upload in Admin Panel
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  filteredArticles.map((article) => {
                    const canonicalTopic = normalizeCurrentAffairCategory(article.category);
                    return (
                      <div
                        key={article.id}
                        onClick={() => openArticleDetail(article.id)}
                        className="bg-white rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-sm transition-all p-4 sm:p-5 flex items-center justify-between gap-4 group cursor-pointer"
                      >
                        <div className="flex items-center gap-4 min-w-0 flex-1">
                          <TopicLogo
                            imageUrl={article.imageUrl || article.bannerImage}
                            category={canonicalTopic}
                            title={article.title}
                            size="md"
                          />

                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 font-medium">
                              <span className="font-semibold text-indigo-700">
                                {canonicalTopic}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{article.date}</span>
                              <span aria-hidden="true">·</span>
                              <span>{article.readTime}</span>
                            </div>

                            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug">
                              {isHindiPreferred && article.hindiTitle
                                ? article.hindiTitle
                                : article.title}
                            </h3>
                          </div>
                        </div>

                        <div className="shrink-0 flex items-center gap-2">
                          <span className="hidden sm:inline text-xs font-bold text-indigo-600 group-hover:text-indigo-700 whitespace-nowrap">
                            Read Analysis
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-slate-100 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center text-slate-500 transition-colors">
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
