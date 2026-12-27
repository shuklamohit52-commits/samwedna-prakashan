import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, 
  Database, 
  PlusCircle, 
  CheckCircle2, 
  Upload, 
  FileText, 
  Video, 
  HelpCircle, 
  Package, 
  Truck, 
  TrendingUp, 
  Key, 
  Copy, 
  Check, 
  RefreshCw,
  Sparkles,
  Layers,
  BookOpen,
  AlertCircle,
  ShieldAlert,
  Lock,
  LogOut,
  User,
  Users,
  Search,
  Filter,
  Download,
  ExternalLink,
  Edit3,
  Trash2,
  Image as ImageIcon,
  Eye,
  MapPin,
  Phone,
  Mail,
  Award,
  X,
  FileSpreadsheet,
  GraduationCap,
  Briefcase,
  Share2,
  Loader2
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { 
  testSupabaseConnection, 
  saveSupabaseConfig, 
  getStoredSupabaseConfig, 
  isSupabaseConfigured,
  hasEnvSupabaseConfig,
  setSupabasePublicSharedFlag,
  getSupabaseSchemaSql,
  syncAllDataToSupabase,
  uploadPdfToSupabaseStorage
} from '../services/supabase';
import { signInWithGoogle, savePublicSettingToFirestore } from '../services/firebase';
import { ExamLogo } from '../components/ExamLogo';
import { ExamSubItem } from '../data/examsData';
import { getBookDigitalPrice, getBookGallerySlides, getBookProductType } from '../utils/bookHelpers';
import { extractYouTubeVideoId, getYouTubeEmbedUrl } from '../utils/youtubeHelpers';
import {
  CURRENT_AFFAIRS_TOPICS,
  getTopicDefinition,
  normalizeCurrentAffairCategory
} from '../utils/currentAffairsTopics';
import { TopicIconGlyph } from '../components/TopicLogo';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;
import { 
  CurrentAffairArticle, 
  FreePdfResource, 
  StudyMaterialItem, 
  VideoLecture, 
  TestSeriesExam, 
  Book, 
  CBTQuestion,
  ExamCategory,
  UserProfile,
  PromoVideoBannerConfig
} from '../types';

export const AdminPanelView: React.FC = () => {
  const { 
    user,
    isAdmin,
    firebaseAuthEmail,
    isFirebaseAdminReady,
    isSupabaseReady,
    supabaseShareMode,
    refreshSupabaseState,
    syncAllLocalContentToCloud,
    refreshPublicCloudData,
    setCurrentView,
    logoutUser,
    adminAuthenticated, 
    setAdminAuthenticated, 
    orders, 
    updateOrderStatus, 
    studentScores, 
    currentAffairs, 
    addCurrentAffair,
    updateCurrentAffair,
    deleteCurrentAffair,
    studentsList,
    updateStudentDetails,
    freePdfs,
    addFreePdf,
    deleteFreePdf,
    setReadingPdf,
    videoLectures,
    addVideoLecture,
    promoVideoBanner,
    updatePromoVideoBanner,
    homeImageBanners,
    addHomeImageBanner,
    deleteHomeImageBanner,
    resetHomeImageBannersToDefaults,
    testSeriesList,
    addTestSeries,
    booksCatalog,
    addBookToCatalog,
    updateBookInCatalog,
    deleteBookFromCatalog,
    openBookPdfReader,
    shareBookLink,
    examsCategories,
    addOrUpdateExam,
    deleteExamFromState,
    showToast 
  } = useApp();

  const [isVerifyingGoogleAdmin, setIsVerifyingGoogleAdmin] = useState(false);
  const [isSyncingFirestore, setIsSyncingFirestore] = useState(false);

  const [adminPasscode, setAdminPasscode] = useState('');
  const [activeAdminTab, setActiveAdminTab] = useState<'analytics' | 'banners' | 'students' | 'current-affairs' | 'quiz' | 'pdfs' | 'videos' | 'books' | 'exams' | 'supabase'>(() => {
    try {
      const target = sessionStorage.getItem('samwedna_admin_target_tab');
      if (target) {
        sessionStorage.removeItem('samwedna_admin_target_tab');
        const allowed = ['analytics', 'banners', 'students', 'current-affairs', 'quiz', 'pdfs', 'videos', 'books', 'exams', 'supabase'];
        if (allowed.includes(target)) {
          return target as any;
        }
      }
    } catch { /* ignore */ }
    return 'analytics';
  });

  // Top Image Banners Manager State
  const [bannerUrlInput, setBannerUrlInput] = useState('');
  const [bannerTitleInput, setBannerTitleInput] = useState('');
  const [bannerLinkInput, setBannerLinkInput] = useState('');
  const [bannerUploadFileName, setBannerUploadFileName] = useState('');
  const [isUploadingBannerImage, setIsUploadingBannerImage] = useState(false);
  const [isSavingBanner, setIsSavingBanner] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activeAdminTab]);

  // Device file upload states
  const [pdfFileName, setPdfFileName] = useState('');
  const [pdfFileLoading, setPdfFileLoading] = useState(false);
  const [caImageFileName, setCaImageFileName] = useState('');
  const [bookCoverFileName, setBookCoverFileName] = useState('');

  // Supabase Config State
  const initialConfig = getStoredSupabaseConfig();
  const [supabaseUrl, setSupabaseUrl] = useState(initialConfig.url);
  const [supabaseKey, setSupabaseKey] = useState(initialConfig.anonKey);
  const [isTestingSupabase, setIsTestingSupabase] = useState(false);
  const [supabaseStatusMsg, setSupabaseStatusMsg] = useState<{ success: boolean; message: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [isSyncingSupabase, setIsSyncingSupabase] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<{ success: boolean; message: string } | null>(null);

  // Exam Management State
  const [examFormCategory, setExamFormCategory] = useState<string>('ssc');
  const [examId, setExamId] = useState('');
  const [examName, setExamName] = useState('');
  const [examHindiName, setExamHindiName] = useState('');
  const [examFullName, setExamFullName] = useState('');
  const [examOfficialBoard, setExamOfficialBoard] = useState('Staff Selection Commission (SSC)');
  const [examLogoUrl, setExamLogoUrl] = useState('');
  const [examBadge, setExamBadge] = useState('Tier 1 & 2 • 2026');
  const [examVacancies, setExamVacancies] = useState('3,500+ Posts');
  const [examEligibility, setExamEligibility] = useState('Graduation in any discipline');
  const [examPattern, setExamPattern] = useState('Tier 1 (CBT) + Tier 2 (CBT)');
  const [examTotalMarks, setExamTotalMarks] = useState('200 Marks');
  const [examNegativeMarking, setExamNegativeMarking] = useState('-0.50 Marks');
  const [examDescription, setExamDescription] = useState('');
  const [examHindiDescription, setExamHindiDescription] = useState('');
  const [editingExamId, setEditingExamId] = useState<string | null>(null);
  const [examSearchFilter, setExamSearchFilter] = useState('');

  // Student Tracking & Management State
  const [studentSearch, setStudentSearch] = useState('');
  const [studentFilterExam, setStudentFilterExam] = useState('All');
  const [studentFilterStatus, setStudentFilterStatus] = useState('All');
  const [dossierStudent, setDossierStudent] = useState<UserProfile | null>(null);
  const [editStudentModal, setEditStudentModal] = useState<UserProfile | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editExam, setEditExam] = useState('');
  const [editPlan, setEditPlan] = useState<'free' | 'monthly' | 'yearly'>('yearly');
  const [editCity, setEditCity] = useState('');
  const [editState, setEditState] = useState('');
  const [editStreet, setEditStreet] = useState('');

  // Form states for creating content:
  // 1. Quiz / CBT Test
  const [quizTitle, setQuizTitle] = useState('');
  const [quizHindiTitle, setQuizHindiTitle] = useState('');
  const [quizCategory, setQuizCategory] = useState<ExamCategory>('All SSC Exam');
  const [quizHindiCategory, setQuizHindiCategory] = useState('');
  const [quizDuration, setQuizDuration] = useState('60');
  const [quizMarks, setQuizMarks] = useState('200');
  const [quizNegativeMarking, setQuizNegativeMarking] = useState('0.50');
  const [quizDifficulty, setQuizDifficulty] = useState<'Easy' | 'Moderate' | 'Hard' | 'Exam Pattern'>('Exam Pattern');
  const [quizLanguage, setQuizLanguage] = useState<'Bilingual' | 'Hindi' | 'English'>('Bilingual');
  const [quizSyllabus, setQuizSyllabus] = useState('General Studies, Current Affairs, Reasoning, Quantitative Aptitude');
  const [quizHindiSyllabus, setQuizHindiSyllabus] = useState('सामान्य अध्ययन, समसामयिकी, तार्किक क्षमता, संख्यात्मक अभियोग्यता');
  const [quizQText, setQuizQText] = useState('');
  const [quizHindiQText, setQuizHindiQText] = useState('');
  const [quizOptA, setQuizOptA] = useState('');
  const [quizHindiOptA, setQuizHindiOptA] = useState('');
  const [quizOptB, setQuizOptB] = useState('');
  const [quizHindiOptB, setQuizHindiOptB] = useState('');
  const [quizOptC, setQuizOptC] = useState('');
  const [quizHindiOptC, setQuizHindiOptC] = useState('');
  const [quizOptD, setQuizOptD] = useState('');
  const [quizHindiOptD, setQuizHindiOptD] = useState('');
  const [quizCorrectIdx, setQuizCorrectIdx] = useState(0);
  const [quizExplanation, setQuizExplanation] = useState('');
  const [quizHindiExplanation, setQuizHindiExplanation] = useState('');

  // 2. Current Affairs & Topic Banner
  const [caTitle, setCaTitle] = useState('');
  const [caHindiTitle, setCaHindiTitle] = useState('');
  const [caDate, setCaDate] = useState('14 October 2026');
  const [caCategory, setCaCategory] = useState('National & Polity Affairs');
  const [caListFilterTopic, setCaListFilterTopic] = useState<string>('All');
  const [caSummary, setCaSummary] = useState('');
  const [caHindiSummary, setCaHindiSummary] = useState('');
  const [caFullContent, setCaFullContent] = useState('');
  const [caHindiFullContent, setCaHindiFullContent] = useState('');
  const [caKeyPoints, setCaKeyPoints] = useState('');
  const [caHindiKeyPoints, setCaHindiKeyPoints] = useState('');
  const [caImageUrl, setCaImageUrl] = useState('https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80');
  const [editingCaId, setEditingCaId] = useState<string | null>(null);
  const [caHtmlTab, setCaHtmlTab] = useState<'editor' | 'preview'>('editor');
  const [caMcqQuestion, setCaMcqQuestion] = useState('');
  const [caMcqHindiQuestion, setCaMcqHindiQuestion] = useState('');
  const [caMcqOpt1, setCaMcqOpt1] = useState('');
  const [caMcqHindiOpt1, setCaMcqHindiOpt1] = useState('');
  const [caMcqOpt2, setCaMcqOpt2] = useState('');
  const [caMcqHindiOpt2, setCaMcqHindiOpt2] = useState('');
  const [caMcqOpt3, setCaMcqOpt3] = useState('');
  const [caMcqHindiOpt3, setCaMcqHindiOpt3] = useState('');
  const [caMcqOpt4, setCaMcqOpt4] = useState('');
  const [caMcqHindiOpt4, setCaMcqHindiOpt4] = useState('');
  const [caMcqCorrect, setCaMcqCorrect] = useState(0);
  const [caMcqExp, setCaMcqExp] = useState('');
  const [caMcqHindiExp, setCaMcqHindiExp] = useState('');

  // 3. Free PDF
  const [pdfTitle, setPdfTitle] = useState('');
  const [pdfHindiTitle, setPdfHindiTitle] = useState('');
  const [pdfCategory, setPdfCategory] = useState<ExamCategory>('Teaching & UGC NET');
  const [pdfSubject, setPdfSubject] = useState('');
  const [pdfHindiSubject, setPdfHindiSubject] = useState('');
  const [pdfSize, setPdfSize] = useState('12.5 MB');
  const [pdfPages, setPdfPages] = useState('84');
  const [pdfUrl, setPdfUrl] = useState('/samples/sample.pdf');
  const [pdfDesc, setPdfDesc] = useState('');
  const [pdfHindiDesc, setPdfHindiDesc] = useState('');
  const [pdfLanguage, setPdfLanguage] = useState<'Bilingual' | 'Hindi' | 'English'>('Bilingual');

  // 4. Video Lecture
  const [vidTitle, setVidTitle] = useState('');
  const [vidHindiTitle, setVidHindiTitle] = useState('');
  const [vidSubject, setVidSubject] = useState('');
  const [vidHindiSubject, setVidHindiSubject] = useState('');
  const [vidInstructor, setVidInstructor] = useState('Samwedna Academic Faculty');
  const [vidDuration, setVidDuration] = useState('1 hr 30 min');
  const [vidExam, setVidExam] = useState('All Competitive Exams');
  const [vidYoutubeId, setVidYoutubeId] = useState('');

  // Front Page Course Advertising Video Banner State
  const [promoEnabled, setPromoEnabled] = useState<boolean>(promoVideoBanner.enabled);
  const [promoYoutubeUrl, setPromoYoutubeUrl] = useState<string>(promoVideoBanner.youtubeUrl);
  const [promoKicker, setPromoKicker] = useState<string>(promoVideoBanner.kicker);
  const [promoTitle, setPromoTitle] = useState<string>(promoVideoBanner.title);
  const [promoHindiTitle, setPromoHindiTitle] = useState<string>(promoVideoBanner.hindiTitle || '');
  const [promoDesc, setPromoDesc] = useState<string>(promoVideoBanner.description);
  const [promoHindiDesc, setPromoHindiDesc] = useState<string>(promoVideoBanner.hindiDescription || '');
  const [promoHighlights, setPromoHighlights] = useState<string>((promoVideoBanner.highlights || []).join('\n'));
  const [promoCtaLabel, setPromoCtaLabel] = useState<string>(promoVideoBanner.ctaLabel);
  const [promoCtaTarget, setPromoCtaTarget] = useState<PromoVideoBannerConfig['ctaTarget']>(promoVideoBanner.ctaTarget);

  useEffect(() => {
    setPromoEnabled(promoVideoBanner.enabled);
    setPromoYoutubeUrl(promoVideoBanner.youtubeUrl);
    setPromoKicker(promoVideoBanner.kicker);
    setPromoTitle(promoVideoBanner.title);
    setPromoHindiTitle(promoVideoBanner.hindiTitle || '');
    setPromoDesc(promoVideoBanner.description);
    setPromoHindiDesc(promoVideoBanner.hindiDescription || '');
    setPromoHighlights((promoVideoBanner.highlights || []).join('\n'));
    setPromoCtaLabel(promoVideoBanner.ctaLabel);
    setPromoCtaTarget(promoVideoBanner.ctaTarget);
  }, [promoVideoBanner]);
  const [vidDesc, setVidDesc] = useState('');
  const [vidHindiDesc, setVidHindiDesc] = useState('');

  // 5. BooksBoon Hard Copy Book / E-Book / Magazine
  const [editingBookId, setEditingBookId] = useState<string | null>(null);
  const [bookProductType, setBookProductType] = useState<'hardcopy' | 'ebook' | 'magazine' | 'both'>('both');
  const [bookTitle, setBookTitle] = useState('');
  const [bookHindiTitle, setBookHindiTitle] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookHindiAuthor, setBookHindiAuthor] = useState('');
  const [bookPrice, setBookPrice] = useState('395');
  const [bookOrigPrice, setBookOrigPrice] = useState('480');
  const [bookEbookPrice, setBookEbookPrice] = useState('19');
  const [bookPreviewLimit, setBookPreviewLimit] = useState('5');
  const [bookCategory, setBookCategory] = useState<ExamCategory>('Teaching & UGC NET');
  const [bookCoverUrl, setBookCoverUrl] = useState('');
  const [bookBackCoverUrl, setBookBackCoverUrl] = useState('');
  const [bookBackCoverFileName, setBookBackCoverFileName] = useState('');
  const [bookGalleryImages, setBookGalleryImages] = useState<string[]>([]);
  const [bookGalleryUrlInput, setBookGalleryUrlInput] = useState('');
  const [bookPdfUrl, setBookPdfUrl] = useState('');
  const [bookPdfFileName, setBookPdfFileName] = useState('');
  const [bookPdfUploading, setBookPdfUploading] = useState(false);
  const [bookPages, setBookPages] = useState('450');
  const [bookStock, setBookStock] = useState('150');
  const [bookDesc, setBookDesc] = useState('Authentic hard copy edition printed with high-grade thermal binding.');
  const [bookHindiDesc, setBookHindiDesc] = useState('प्रामाणिक मुद्रित संस्करण, उच्च गुणवत्ता थर्मल बाइंडिंग और स्पीड पोस्ट डिलीवरी के साथ।');
  const [bookLanguage, setBookLanguage] = useState<'Hindi' | 'English' | 'Bilingual'>('Hindi');
  const [bookCatalogSearch, setBookCatalogSearch] = useState('');

  // Admin authentication bypass or login
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasscode.trim() === 'admin123' || adminPasscode.trim() === 'samwedna2026' || adminPasscode.trim() === 'samvedna2026' || adminPasscode.trim() === 'booksboon') {
      setAdminAuthenticated(true);
      localStorage.setItem('samwedna_admin_auth', 'true');
      showToast('Admin mode authenticated successfully!', 'success');
    } else {
      showToast('Invalid passcode. (Hint: Use "admin123")', 'error');
    }
  };

  const handleVerifyGoogleAdmin = async () => {
    setIsVerifyingGoogleAdmin(true);
    const { user: fbUser, error } = await signInWithGoogle();
    if (error || !fbUser) {
      setIsVerifyingGoogleAdmin(false);
      showToast(error || 'Google verification cancelled.', 'error');
      return;
    }
    const syncRes = await syncAllLocalContentToCloud();
    setIsVerifyingGoogleAdmin(false);
    if (syncRes.ok) {
      showToast(`Verified (${fbUser.email}) & ${syncRes.summary}`, 'success');
    } else {
      showToast(`Verified as ${fbUser.email}, but sync reported: ${syncRes.summary}`, 'error');
    }
  };

  const handleSyncAllToFirestore = async () => {
    setIsSyncingFirestore(true);
    const res = await syncAllLocalContentToCloud();
    setIsSyncingFirestore(false);
    showToast(res.summary, res.ok ? 'success' : 'error');
  };

  const handleTestSupabase = async () => {
    setIsTestingSupabase(true);
    setSupabaseStatusMsg(null);
    const result = await testSupabaseConnection(supabaseUrl, supabaseKey);
    if (result.success) {
      const cleanUrl = supabaseUrl.trim();
      const cleanKey = supabaseKey.trim();
      saveSupabaseConfig(cleanUrl, cleanKey);
      const publicRes = await savePublicSettingToFirestore('supabase', { url: cleanUrl, anonKey: cleanKey });
      setSupabasePublicSharedFlag(publicRes.ok);
      refreshSupabaseState();
      refreshPublicCloudData().catch(() => {});

      const finalMsg = hasEnvSupabaseConfig()
        ? `${result.message} Global build variables (VITE_SUPABASE_*) are active — every visitor on all devices sees Supabase data automatically.`
        : publicRes.ok
        ? `${result.message} Shared globally via Firebase public_settings so all visitors can connect.`
        : `${result.message} Note: Saved in THIS browser only — add VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY to Cloudflare Build Variables and redeploy so other visitors (on other phones) also see your Supabase articles.`;

      setSupabaseStatusMsg({ success: true, message: finalMsg });
      showToast(result.message, 'success');
    } else {
      setSupabaseStatusMsg(result);
      showToast(result.message, 'error');
    }
    setIsTestingSupabase(false);
  };

  const copySupabaseEnvVars = () => {
    const cleanUrl = supabaseUrl.trim() || 'https://YOUR_PROJECT_REF.supabase.co';
    const cleanKey = supabaseKey.trim() || 'YOUR_SUPABASE_ANON_KEY';
    const snippet = `VITE_SUPABASE_URL=${cleanUrl}\nVITE_SUPABASE_ANON_KEY=${cleanKey}`;
    navigator.clipboard.writeText(snippet);
    setCopiedEnv(true);
    showToast('Copied VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY for Cloudflare / .env!', 'success');
    setTimeout(() => setCopiedEnv(false), 3000);
  };

  // Handlers for submitting new items
  const handleCreateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizTitle.trim()) {
      showToast('Please provide a test title', 'error');
      return;
    }

    const newQuestion: CBTQuestion = {
      id: Date.now(),
      section: 'General Section',
      questionText: quizQText || `Sample high-yield question for ${quizTitle}`,
      hindiQuestionText: quizHindiQText.trim() || undefined,
      options: [quizOptA || 'Option A', quizOptB || 'Option B', quizOptC || 'Option C', quizOptD || 'Option D'],
      hindiOptions: quizHindiOptA.trim() ? [quizHindiOptA, quizHindiOptB || '', quizHindiOptC || '', quizHindiOptD || ''] : undefined,
      correctIndex: quizCorrectIdx,
      explanation: quizExplanation || 'Detailed conceptual explanation based on standard exam syllabus.',
      hindiExplanation: quizHindiExplanation.trim() || undefined
    };

    const syllabusArray = quizSyllabus ? quizSyllabus.split(',').map(s => s.trim()).filter(Boolean) : [quizCategory];
    const hindiSyllabusArray = quizHindiSyllabus ? quizHindiSyllabus.split(',').map(s => s.trim()).filter(Boolean) : undefined;

    const newTest: TestSeriesExam = {
      id: `ts-${Date.now()}`,
      title: quizTitle,
      hindiTitle: quizHindiTitle.trim() || undefined,
      category: quizCategory,
      hindiCategory: quizHindiCategory.trim() || undefined,
      totalQuestions: 1,
      durationMinutes: parseInt(quizDuration) || 60,
      totalMarks: parseInt(quizMarks) || 200,
      negativeMarking: parseFloat(quizNegativeMarking) || 0.50,
      difficulty: quizDifficulty,
      language: quizLanguage,
      enrolledStudents: 1,
      isFreeDemo: true,
      syllabusCovered: syllabusArray,
      hindiSyllabusCovered: hindiSyllabusArray,
      lastUpdated: 'Just now',
      questions: [newQuestion]
    };

    await addTestSeries(newTest);
    setQuizTitle('');
    setQuizHindiTitle('');
    setQuizQText('');
    setQuizHindiQText('');
    setQuizOptA('');
    setQuizHindiOptA('');
    setQuizOptB('');
    setQuizHindiOptB('');
    setQuizOptC('');
    setQuizHindiOptC('');
    setQuizOptD('');
    setQuizHindiOptD('');
    setQuizExplanation('');
    setQuizHindiExplanation('');
  };

  const handleEditCurrentAffair = (article: CurrentAffairArticle) => {
    setEditingCaId(article.id);
    setCaTitle(article.title);
    setCaHindiTitle(article.hindiTitle || '');
    setCaDate(article.date);
    setCaCategory(normalizeCurrentAffairCategory(article.category));
    setCaSummary(article.summary);
    setCaHindiSummary(article.hindiSummary || '');
    setCaFullContent(article.fullContent || article.summary);
    setCaHindiFullContent(article.hindiFullContent || article.hindiSummary || '');
    setCaKeyPoints(article.keyPoints.join('\n'));
    setCaHindiKeyPoints((article.hindiKeyPoints || []).join('\n'));
    setCaImageUrl(article.imageUrl || article.bannerImage || '');
    if (article.relatedMcq) {
      setCaMcqQuestion(article.relatedMcq.question);
      setCaMcqHindiQuestion(article.relatedMcq.hindiQuestion || '');
      setCaMcqOpt1(article.relatedMcq.options[0] || '');
      setCaMcqHindiOpt1(article.relatedMcq.hindiOptions?.[0] || '');
      setCaMcqOpt2(article.relatedMcq.options[1] || '');
      setCaMcqHindiOpt2(article.relatedMcq.hindiOptions?.[1] || '');
      setCaMcqOpt3(article.relatedMcq.options[2] || '');
      setCaMcqHindiOpt3(article.relatedMcq.hindiOptions?.[2] || '');
      setCaMcqOpt4(article.relatedMcq.options[3] || '');
      setCaMcqHindiOpt4(article.relatedMcq.hindiOptions?.[3] || '');
      setCaMcqCorrect(article.relatedMcq.correctIndex);
      setCaMcqExp(article.relatedMcq.explanation);
      setCaMcqHindiExp(article.relatedMcq.hindiExplanation || '');
    }
    showToast(`Loaded "${article.title}" into editor for updating banner and content`, 'info');
    window.scrollTo({ top: 400, behavior: 'smooth' });
  };

  const handleCancelEditCa = () => {
    setEditingCaId(null);
    setCaTitle('');
    setCaHindiTitle('');
    setCaSummary('');
    setCaHindiSummary('');
    setCaFullContent('');
    setCaHindiFullContent('');
    setCaKeyPoints('');
    setCaHindiKeyPoints('');
    setCaImageUrl('https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80');
    setCaMcqQuestion('');
    setCaMcqHindiQuestion('');
    setCaMcqOpt1('');
    setCaMcqHindiOpt1('');
    setCaMcqOpt2('');
    setCaMcqHindiOpt2('');
    setCaMcqOpt3('');
    setCaMcqHindiOpt3('');
    setCaMcqOpt4('');
    setCaMcqHindiOpt4('');
    setCaMcqExp('');
    setCaMcqHindiExp('');
  };

  const handleCreateCurrentAffair = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caTitle.trim() || !caSummary.trim()) {
      showToast('Please fill title and summary', 'error');
      return;
    }

    const keyPointsArray = caKeyPoints
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const hindiKeyPointsArray = caHindiKeyPoints
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const banner = caImageUrl.trim() || 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80';

    const articleData: CurrentAffairArticle = {
      id: editingCaId || `ca-${Date.now()}`,
      title: caTitle.trim(),
      hindiTitle: caHindiTitle.trim() || undefined,
      date: caDate,
      category: caCategory,
      tags: [caCategory, 'Daily Update', 'Exam Preparation'],
      readTime: '4 min read',
      summary: caSummary.trim(),
      hindiSummary: caHindiSummary.trim() || undefined,
      keyPoints: keyPointsArray.length > 0 ? keyPointsArray : ['Key exam takeaway on policy, institutions and governance.'],
      hindiKeyPoints: hindiKeyPointsArray.length > 0 ? hindiKeyPointsArray : undefined,
      fullContent: caFullContent.trim() || caSummary.trim(),
      hindiFullContent: caHindiFullContent.trim() || caHindiSummary.trim() || undefined,
      isHtmlFormatted: true,
      imageUrl: banner,
      bannerImage: banner,
      relatedMcq: caMcqQuestion.trim() ? {
        question: caMcqQuestion.trim(),
        hindiQuestion: caMcqHindiQuestion.trim() || undefined,
        options: [caMcqOpt1 || 'Option A', caMcqOpt2 || 'Option B', caMcqOpt3 || 'Option C', caMcqOpt4 || 'Option D'],
        hindiOptions: caMcqHindiOpt1.trim() ? [caMcqHindiOpt1, caMcqHindiOpt2 || '', caMcqHindiOpt3 || '', caMcqHindiOpt4 || ''] : undefined,
        correctIndex: caMcqCorrect,
        explanation: caMcqExp || 'Official solution explanation.',
        hindiExplanation: caMcqHindiExp.trim() || undefined
      } : undefined
    };

    if (editingCaId) {
      await updateCurrentAffair(articleData);
      setEditingCaId(null);
    } else {
      await addCurrentAffair(articleData);
    }

    setCaTitle('');
    setCaHindiTitle('');
    setCaSummary('');
    setCaHindiSummary('');
    setCaFullContent('');
    setCaHindiFullContent('');
    setCaKeyPoints('');
    setCaHindiKeyPoints('');
    setCaImageUrl('https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80');
    setCaMcqQuestion('');
    setCaMcqHindiQuestion('');
    setCaMcqOpt1('');
    setCaMcqHindiOpt1('');
    setCaMcqOpt2('');
    setCaMcqHindiOpt2('');
    setCaMcqOpt3('');
    setCaMcqHindiOpt3('');
    setCaMcqOpt4('');
    setCaMcqHindiOpt4('');
    setCaMcqExp('');
    setCaMcqHindiExp('');
  };

  const handleOpenEditStudent = (student: UserProfile) => {
    setEditStudentModal(student);
    setEditName(student.name);
    setEditPhone(student.phone);
    setEditExam(student.targetExam);
    setEditPlan(student.subscription?.planId || 'yearly');
    setEditCity(student.address?.city || '');
    setEditState(student.address?.state || '');
    setEditStreet(student.address?.street || '');
  };

  const handleSaveStudentEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editStudentModal) return;

    updateStudentDetails(editStudentModal.id, {
      name: editName.trim(),
      phone: editPhone.trim(),
      targetExam: editExam,
      subscription: {
        ...editStudentModal.subscription,
        planId: editPlan,
        planName: editPlan === 'yearly' ? 'Yearly Elite Scholar' : (editPlan === 'monthly' ? 'Monthly Aspirant Pro' : 'Student Free Pass')
      },
      address: {
        ...editStudentModal.address,
        street: editStreet.trim(),
        city: editCity.trim(),
        state: editState.trim(),
      }
    });

    setEditStudentModal(null);
    showToast(`Updated student profile for ${editName}`, 'success');
  };

  const handleExportStudentsCsv = () => {
    const headers = ['Roll Number', 'Full Name', 'Email', 'Phone', 'Target Exam', 'Membership Tier', 'Tests Taken', 'Orders Placed', 'Joined Date'];
    const rows = studentsList.map(s => [
      `"${s.rollNumber || ''}"`,
      `"${s.name || ''}"`,
      `"${s.email || ''}"`,
      `"${s.phone || ''}"`,
      `"${s.targetExam || ''}"`,
      `"${s.subscription?.planName || s.subscription?.planId || 'Free'}"`,
      (s.testScores || []).length,
      (s.orders || []).length,
      `"${(s as any).createdAt || '2026'}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `samwedna_students_roster_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Students roster CSV exported successfully!', 'success');
  };

  const handlePdfFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
      showToast('Please select a valid PDF file (.pdf)', 'error');
      return;
    }

    setPdfFileLoading(true);
    const sizeInMb = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
    setPdfSize(sizeInMb);
    setPdfFileName(file.name);
    if (!pdfTitle.trim()) {
      setPdfTitle(file.name.replace(/\.pdf$/i, ''));
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPdfUrl(reader.result);
        setPdfFileLoading(false);
        showToast(`PDF "${file.name}" loaded from device (${sizeInMb})`, 'success');
      }
    };
    reader.onerror = () => {
      setPdfFileLoading(false);
      showToast('Failed to read PDF file from device', 'error');
    };
    reader.readAsDataURL(file);
  };

  const compressImageDataUrl = (file: File, maxWidth = 1100): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Failed to read image'));
      reader.onload = () => {
        const raw = typeof reader.result === 'string' ? reader.result : '';
        if (!raw) return reject(new Error('Empty image data'));
        const img = new Image();
        img.onerror = () => resolve(raw);
        img.onload = () => {
          const scale = img.width > maxWidth ? maxWidth / img.width : 1;
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) return resolve(raw);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.78);
          resolve(compressed.length < raw.length ? compressed : raw);
        };
        img.src = raw;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleCaImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file', 'error');
      return;
    }

    setCaImageFileName(file.name);
    try {
      const optimized = await compressImageDataUrl(file);
      setCaImageUrl(optimized);
      showToast(`Topic banner "${file.name}" optimized & ready for cloud broadcast`, 'success');
    } catch {
      showToast('Failed to load image file from device', 'error');
    }
  };

  const handleBookCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file', 'error');
      return;
    }

    setBookCoverFileName(file.name);
    try {
      const optimized = await compressImageDataUrl(file, 900);
      setBookCoverUrl(optimized);
      showToast(`Front cover "${file.name}" optimized & ready`, 'success');
    } catch {
      showToast('Failed to load book cover from device', 'error');
    }
  };

  const handleBookBackCoverFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select a valid image file for Back Cover', 'error');
      return;
    }
    setBookBackCoverFileName(file.name);
    try {
      const optimized = await compressImageDataUrl(file, 900);
      setBookBackCoverUrl(optimized);
      showToast(`Back cover "${file.name}" uploaded & optimized!`, 'success');
    } catch {
      showToast('Failed to load back cover image', 'error');
    }
  };

  const handleBookGalleryFilesChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 4 - bookGalleryImages.length;
    if (remainingSlots <= 0) {
      showToast('Maximum 4 interior book page images allowed. Remove one to add another.', 'info');
      return;
    }

    const selectedFiles = files.slice(0, remainingSlots);
    const newlyOptimized: string[] = [];
    for (const file of selectedFiles) {
      if (!file.type.startsWith('image/')) continue;
      try {
        const optimized = await compressImageDataUrl(file, 900);
        newlyOptimized.push(optimized);
      } catch {
        // skip broken file
      }
    }

    if (newlyOptimized.length > 0) {
      setBookGalleryImages(prev => [...prev, ...newlyOptimized].slice(0, 4));
      showToast(`Added ${newlyOptimized.length} interior book page photo(s)!`, 'success');
    }
    e.target.value = '';
  };

  const handleAddBookGalleryUrl = () => {
    const clean = bookGalleryUrlInput.trim();
    if (!clean) return;
    if (bookGalleryImages.length >= 4) {
      showToast('Maximum 4 additional page images allowed.', 'info');
      return;
    }
    setBookGalleryImages(prev => [...prev, clean]);
    setBookGalleryUrlInput('');
    showToast('Interior page image URL added!', 'success');
  };

  const handleBookPdfFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      showToast('Please select a valid PDF (.pdf) document', 'error');
      return;
    }

    setBookPdfUploading(true);
    setBookPdfFileName(file.name);

    try {
      // Try detecting exact page count via PDF.js
      try {
        const arrayBuf = await file.arrayBuffer();
        const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuf) });
        const pdfDoc = await loadingTask.promise;
        if (pdfDoc.numPages > 0) {
          setBookPages(String(pdfDoc.numPages));
        }
        loadingTask.destroy().catch(() => {});
      } catch {
        // ignore page count detection errors
      }

      // Attempt uploading to Supabase Storage 'ebooks' bucket first (ideal for large PDFs)
      if (isSupabaseConfigured()) {
        const storageRes = await uploadPdfToSupabaseStorage(file);
        if (storageRes.url) {
          setBookPdfUrl(storageRes.url);
          setBookPdfUploading(false);
          showToast(`PDF "${file.name}" uploaded to Supabase Storage & ready!`, 'success');
          return;
        }
      }

      // Fallback: embed directly as Base64 Data URL (works immediately with zero storage setup for files <= 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setBookPdfUploading(false);
        showToast(
          'PDF is larger than 5 MB. Run the updated SQL Schema in the Supabase tab to enable the "ebooks" storage bucket, or paste a direct PDF link below.',
          'error'
        );
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setBookPdfUrl(reader.result);
          showToast(`PDF "${file.name}" attached! Students will see first ${bookPreviewLimit || 5} pages free; Admin & buyers see all pages.`, 'success');
        }
        setBookPdfUploading(false);
      };
      reader.onerror = () => {
        setBookPdfUploading(false);
        showToast('Failed to read PDF file from device', 'error');
      };
      reader.readAsDataURL(file);
    } catch {
      setBookPdfUploading(false);
      showToast('Could not process PDF file', 'error');
    }
  };

  const resetBookForm = () => {
    setEditingBookId(null);
    setBookProductType('both');
    setBookTitle('');
    setBookHindiTitle('');
    setBookAuthor('');
    setBookHindiAuthor('');
    setBookPrice('395');
    setBookOrigPrice('480');
    setBookEbookPrice('19');
    setBookPreviewLimit('5');
    setBookCoverUrl('');
    setBookCoverFileName('');
    setBookBackCoverUrl('');
    setBookBackCoverFileName('');
    setBookGalleryImages([]);
    setBookGalleryUrlInput('');
    setBookPdfUrl('');
    setBookPdfFileName('');
    setBookPages('350');
    setBookStock('100');
  };

  const handleLoadBookForEdit = (book: Book) => {
    setEditingBookId(book.id);
    setBookProductType(getBookProductType(book));
    setBookTitle(book.title || '');
    setBookHindiTitle(book.hindiTitle || '');
    setBookAuthor(book.author || '');
    setBookHindiAuthor(book.hindiAuthor || '');
    setBookPrice(String(book.paperbackPrice || 0));
    setBookOrigPrice(String(book.originalPrice || book.paperbackPrice || 199));
    setBookEbookPrice(String(getBookDigitalPrice(book)));
    setBookPreviewLimit(String(book.previewPagesLimit || 5));
    setBookCategory(book.category || 'Teaching & UGC NET');
    setBookCoverUrl(book.bannerImage || '');
    setBookCoverFileName(book.bannerImage ? 'Loaded from catalog' : '');
    setBookBackCoverUrl(book.backCoverImage || '');
    setBookBackCoverFileName(book.backCoverImage ? 'Loaded from catalog' : '');
    setBookGalleryImages(Array.isArray(book.galleryImages) ? book.galleryImages.slice(0, 4) : []);
    setBookPdfUrl(book.pdfUrl || '');
    setBookPdfFileName(book.pdfFileName || (book.pdfUrl ? 'Attached PDF' : ''));
    setBookPages(String(book.pages || 300));
    setBookStock(String(book.stockCount ?? 100));
    setBookDesc(book.description || '');
    setBookHindiDesc(book.hindiDescription || '');
    setBookLanguage(book.language || 'Hindi');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast(`Editing "${book.title}". Update images, PDF, or price and click Save Changes.`, 'info');
  };

  const handleCreatePdf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pdfTitle.trim()) {
      showToast('Please enter PDF title', 'error');
      return;
    }

    const newPdf: FreePdfResource = {
      id: `pdf-${Date.now()}`,
      title: pdfTitle.trim(),
      hindiTitle: pdfHindiTitle.trim() || undefined,
      category: pdfCategory,
      subject: pdfSubject.trim() || 'General Studies',
      hindiSubject: pdfHindiSubject.trim() || undefined,
      fileSize: pdfSize,
      pages: parseInt(pdfPages) || 50,
      downloadUrl: pdfUrl || '/samples/sample.pdf',
      downloadsCount: 1,
      description: pdfDesc.trim() || 'Free high-yield exam preparation notes prepared by Samwedna Institute.',
      hindiDescription: pdfHindiDesc.trim() || undefined,
      language: pdfLanguage,
      dateAdded: 'Today',
      isTrending: true
    };

    await addFreePdf(newPdf);
    setPdfTitle('');
    setPdfHindiTitle('');
    setPdfSubject('');
    setPdfHindiSubject('');
    setPdfDesc('');
    setPdfHindiDesc('');
    setPdfFileName('');
    setPdfUrl('/samples/sample.pdf');
  };

  const handleCreateVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vidTitle.trim()) {
      showToast('Please enter video title', 'error');
      return;
    }

    const newVid: VideoLecture = {
      id: `vid-${Date.now()}`,
      title: vidTitle.trim(),
      hindiTitle: vidHindiTitle.trim() || undefined,
      subject: vidSubject.trim() || 'General Studies',
      hindiSubject: vidHindiSubject.trim() || undefined,
      instructor: vidInstructor,
      duration: vidDuration,
      views: '1.2K views',
      exam: vidExam,
      thumbnailGradient: 'from-blue-900 to-indigo-950',
      description: vidDesc.trim() || 'Comprehensive video lecture with exam notes.',
      hindiDescription: vidHindiDesc.trim() || undefined,
      youtubeId: vidYoutubeId || undefined
    };

    await addVideoLecture(newVid);
    setVidTitle('');
    setVidHindiTitle('');
    setVidSubject('');
    setVidHindiSubject('');
    setVidDesc('');
    setVidHindiDesc('');
  };

  const handleSavePromoBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    const extractedId = extractYouTubeVideoId(promoYoutubeUrl);
    if (!extractedId) {
      showToast('Please paste a valid YouTube video URL or ID (e.g. https://youtu.be/...)', 'error');
      return;
    }
    const parsedHighlights = promoHighlights
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    await updatePromoVideoBanner({
      enabled: promoEnabled,
      youtubeUrl: promoYoutubeUrl.trim(),
      kicker: promoKicker.trim() || 'Featured Course Announcement · Samwedna Institute',
      title: promoTitle.trim() || 'Complete Course Launch & Preparation Guide',
      hindiTitle: promoHindiTitle.trim() || undefined,
      description: promoDesc.trim() || 'Watch our official course overview video.',
      hindiDescription: promoHindiDesc.trim() || undefined,
      highlights: parsedHighlights.length > 0 ? parsedHighlights : ['Complete Syllabus & Batch Strategy'],
      ctaLabel: promoCtaLabel.trim() || 'Explore Books & Course Material',
      ctaTarget: promoCtaTarget || 'product'
    });
  };

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookTitle.trim()) {
      showToast('Please enter book / e-book / magazine title', 'error');
      return;
    }

    const isHardCopyOnly = bookProductType === 'hardcopy';
    const isDigitalEnabled = bookProductType === 'ebook' || bookProductType === 'magazine' || bookProductType === 'both' || Boolean(bookPdfUrl.trim());
    const isMag = bookProductType === 'magazine' || bookCategory === 'Magazines & Periodicals';
    const parsedEbookPrice = Math.max(1, parseInt(bookEbookPrice, 10) || 19);
    const parsedHardCopyPrice = bookProductType === 'ebook' || (bookProductType === 'magazine' && (!bookPrice || Number(bookPrice) <= 0))
      ? parsedEbookPrice
      : (parseInt(bookPrice, 10) || 395);
    const parsedOrigPrice = parseInt(bookOrigPrice, 10) || Math.max(parsedHardCopyPrice, parsedEbookPrice);
    const parsedPreviewLimit = Math.max(1, parseInt(bookPreviewLimit, 10) || 5);

    const existingBook = editingBookId ? booksCatalog.find(b => b.id === editingBookId) : undefined;

    const bookPayload: Book = {
      id: editingBookId || `book-${Date.now()}`,
      title: bookTitle.trim(),
      hindiTitle: bookHindiTitle.trim() || undefined,
      category: isMag ? 'Magazines & Periodicals' : bookCategory,
      subject: existingBook?.subject || (isMag ? 'Monthly Magazine' : 'Exam Special'),
      author: bookAuthor.trim() || 'Samwedna Editorial Board',
      hindiAuthor: bookHindiAuthor.trim() || undefined,
      paperbackPrice: parsedHardCopyPrice,
      originalPrice: parsedOrigPrice,
      ebookAvailable: isDigitalEnabled,
      ebookPrice: isDigitalEnabled ? parsedEbookPrice : undefined,
      pdfUrl: bookPdfUrl.trim() || undefined,
      pdfFileName: bookPdfFileName.trim() || (bookPdfUrl.trim() ? `${bookTitle.trim()}.pdf` : undefined),
      previewPagesLimit: parsedPreviewLimit,
      productType: bookProductType,
      isHardCopyOnly,
      isMagazine: isMag,
      rating: existingBook?.rating || 4.9,
      reviewsCount: existingBook?.reviewsCount || 120,
      pages: parseInt(bookPages, 10) || 350,
      language: bookLanguage,
      badge: existingBook?.badge || 'New & Upcoming',
      description: bookDesc.trim() || 'Authentic Samwedna publication.',
      hindiDescription: bookHindiDesc.trim() || undefined,
      features: existingBook?.features || (
        isDigitalEnabled && bookProductType !== 'hardcopy'
          ? [`First ${parsedPreviewLimit} pages free preview`, 'Instant online reading & offline PDF download after purchase']
          : ['Genuine hard copy', 'Fast courier delivery via India Post']
      ),
      tableOfContents: existingBook?.tableOfContents || ['Chapter 1: Foundations', 'Chapter 2: Solved Papers'],
      samplePdfUrl: bookPdfUrl.trim() || existingBook?.samplePdfUrl || '/samples/sample.pdf',
      coverGradient: existingBook?.coverGradient || 'from-indigo-900 to-slate-900',
      coverIcon: existingBook?.coverIcon || 'BookOpen',
      patternYear: existingBook?.patternYear || '2026 Edition',
      bannerImage: bookCoverUrl.trim() || undefined,
      backCoverImage: bookBackCoverUrl.trim() || undefined,
      galleryImages: bookGalleryImages.slice(0, 4),
      inStock: true,
      stockCount: parseInt(bookStock, 10) || 100,
      createdAt: existingBook?.createdAt || Date.now()
    };

    if (editingBookId) {
      await updateBookInCatalog(bookPayload);
    } else {
      await addBookToCatalog(bookPayload);
    }
    resetBookForm();
  };

  const copySqlSchema = () => {
    const sql = getSupabaseSchemaSql();
    navigator.clipboard.writeText(sql);
    setCopiedSql(true);
    showToast('Complete Supabase SQL Schema (with Exams & all tables) copied to clipboard!', 'success');
    setTimeout(() => setCopiedSql(false), 3000);
  };

  const handleSyncAllToSupabase = async () => {
    if (!isSupabaseConfigured()) {
      showToast('Please configure and test your Supabase URL & Anon Key first.', 'error');
      return;
    }

    setIsSyncingSupabase(true);
    setSyncStatusMsg(null);

    // Flatten all exams
    const allExamsFlat = examsCategories.flatMap(cat => 
      cat.exams.map(exam => ({
        id: exam.id,
        name: exam.name,
        hindiName: exam.hindiName || null,
        fullName: exam.fullName,
        category: cat.id,
        officialBoard: exam.officialBoard || null,
        logoUrl: exam.logoUrl || null,
        badge: exam.badge || null,
        vacancies: exam.vacancies || null,
        eligibility: exam.eligibility,
        pattern: exam.pattern,
        totalMarks: exam.totalMarks,
        negativeMarking: exam.negativeMarking || null,
        description: exam.description,
        hindiDescription: exam.hindiDescription || null,
        gradientBorder: exam.gradientBorder || null
      }))
    );

    const res = await syncAllDataToSupabase({
      orders,
      currentAffairs,
      freePdfs,
      videoLectures,
      books: booksCatalog,
      exams: allExamsFlat,
      testSeries: testSeriesList
    });

    setIsSyncingSupabase(false);
    if (res.success) {
      setSyncStatusMsg({
        success: true,
        message: `Sync Completed: ${res.details}`
      });
      showToast('All app data successfully synced with Supabase cloud database!', 'success');
    } else {
      setSyncStatusMsg({
        success: false,
        message: res.details
      });
      showToast(`Supabase Sync Notice: ${res.details}`, 'error');
    }
  };

  const handleCreateOrUpdateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!examName.trim() || !examFullName.trim()) {
      showToast('Please provide Exam Name and Official Board / Full Name', 'error');
      return;
    }

    const finalId = editingExamId || (
      examId.trim() 
        ? examId.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-') 
        : `${examFormCategory}-${examName.toLowerCase().replace(/[^a-z0-9]/g, '-')}`
    );

    const examItem: ExamSubItem = {
      id: finalId,
      name: examName.trim(),
      hindiName: examHindiName.trim() || undefined,
      fullName: examFullName.trim(),
      officialBoard: examOfficialBoard.trim() || 'Official Commission / Board',
      logoUrl: examLogoUrl.trim() || undefined,
      badge: examBadge.trim() || 'Official Exam Hub 2026',
      vacancies: examVacancies.trim() || undefined,
      eligibility: examEligibility.trim() || 'As per commission notification',
      pattern: examPattern.trim() || 'Computer Based Test (CBT)',
      totalMarks: examTotalMarks.trim() || '200 Marks',
      negativeMarking: examNegativeMarking.trim() || '-0.25 Marks',
      description: examDescription.trim() || `Complete syllabus, previous year papers, BooksBoon publications and CBT mock tests for ${examName}.`,
      hindiDescription: examHindiDescription.trim() || undefined,
      syllabusHighlights: [
        'Section 1: General Intelligence, Reasoning & Logical Aptitude',
        'Section 2: Quantitative Aptitude & Numerical Ability',
        'Section 3: General Awareness & Current Affairs Takeaways',
        'Section 4: Language Proficiency & Comprehension'
      ],
      gradientBorder: 'from-blue-600 via-indigo-600 to-purple-600'
    };

    await addOrUpdateExam(examFormCategory, examItem);

    // Reset form
    setEditingExamId(null);
    setExamId('');
    setExamName('');
    setExamHindiName('');
    setExamFullName('');
    setExamLogoUrl('');
    setExamVacancies('');
    setExamEligibility('Graduation in any discipline');
    setExamPattern('Tier 1 (CBT) + Tier 2 (CBT)');
    setExamTotalMarks('200 Marks');
    setExamNegativeMarking('-0.50 Marks');
    setExamDescription('');
    setExamHindiDescription('');
  };

  const handleStartEditExam = (catId: string, exam: ExamSubItem) => {
    setEditingExamId(exam.id);
    setExamFormCategory(catId);
    setExamId(exam.id);
    setExamName(exam.name);
    setExamHindiName(exam.hindiName || '');
    setExamFullName(exam.fullName);
    setExamOfficialBoard(exam.officialBoard || '');
    setExamLogoUrl(exam.logoUrl || '');
    setExamBadge(exam.badge || 'Official Exam Hub 2026');
    setExamVacancies(exam.vacancies || '');
    setExamEligibility(exam.eligibility);
    setExamPattern(exam.pattern);
    setExamTotalMarks(exam.totalMarks);
    setExamNegativeMarking(exam.negativeMarking || '-0.25 Marks');
    setExamDescription(exam.description);
    setExamHindiDescription(exam.hindiDescription || '');
    showToast(`Loaded "${exam.name}" into exam editor`, 'info');
  };

  const handleDeleteExam = (examIdToDelete: string, examNameToDelete: string) => {
    if (confirm(`Are you sure you want to delete "${examNameToDelete}" from the examinations hub?`)) {
      deleteExamFromState(examIdToDelete);
      showToast(`Deleted exam "${examNameToDelete}"`, 'info');
      if (editingExamId === examIdToDelete) {
        setEditingExamId(null);
      }
    }
  };

  // Security Check 1: User is not logged in at all
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6 animate-fadeIn">
        <div className="w-16 h-16 rounded-3xl bg-slate-900 text-rose-500 flex items-center justify-center mx-auto shadow-xl border border-rose-500/30">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-black tracking-widest text-rose-600 uppercase bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
            Protected Administrator Console
          </span>
          <h2 className="text-2xl font-black text-slate-900 font-display">
            Administrator Authentication Required
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            This console is strictly restricted. Only users logged in with authorized administrator email addresses can access publishing tools and order fulfillment.
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-left space-y-2.5">
          <p className="text-xs font-bold text-slate-800">Authorized Administrator Accounts:</p>
          <ul className="text-xs text-slate-600 space-y-1.5 font-mono">
            <li className="flex items-center gap-2 text-indigo-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>shukla.mohit52@gmail.com</span>
            </li>
            <li className="flex items-center gap-2 text-indigo-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>booksboon17@gmail.com</span>
            </li>
            <li className="flex items-center gap-2 text-indigo-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>sgi181069@gmail.com</span>
            </li>
            <li className="flex items-center gap-2 text-indigo-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>spiindia181069@gmail.com</span>
            </li>
            <li className="flex items-center gap-2 text-indigo-700 font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
              <span>archanashuklashukla58@gmail.com</span>
            </li>
          </ul>
        </div>

        <button
          onClick={() => setCurrentView('signin')}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
        >
          <Key className="w-4 h-4" />
          <span>Login with Authorized Admin Email</span>
        </button>
      </div>
    );
  }

  // Security Check 2: User is logged in, but not an authorized admin
  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-6 animate-fadeIn">
        <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto shadow-xl border border-amber-300">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="text-[10px] font-black tracking-widest text-amber-700 uppercase bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
            Access Restricted
          </span>
          <h2 className="text-2xl font-black text-slate-900 font-display">
            Administrator Access Denied
          </h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            You are currently signed in as <strong className="text-slate-900 font-mono">{user.email}</strong>, which does not have administrator privileges.
          </p>
        </div>

        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-left space-y-2 text-xs">
          <p className="font-bold text-slate-700">Required Administrator Accounts:</p>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Please log in using your primary account (<span className="font-mono text-indigo-700">shukla.mohit52@gmail.com</span>) or one of the institutional administrative IDs (<span className="font-mono text-indigo-700">booksboon17@gmail.com</span>, <span className="font-mono text-indigo-700">sgi181069@gmail.com</span>, <span className="font-mono text-indigo-700">spiindia181069@gmail.com</span>).
          </p>
        </div>

        <div className="flex flex-col gap-2 pt-2">
          <button
            onClick={() => {
              logoutUser();
              setCurrentView('signin');
            }}
            className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Key className="w-3.5 h-3.5" />
            <span>Switch Account to Authorized Admin</span>
          </button>

          <button
            onClick={() => setCurrentView('home')}
            className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all cursor-pointer"
          >
            Return to Store & Student Portal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 animate-fadeIn">
      
      {/* Admin HUD Header */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 border border-indigo-900/60 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="hidden sm:flex items-center -space-x-3 shrink-0 mt-1">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-amber-300 p-0.5 shadow-md z-10">
                <img 
                  src="/logo.jpg" 
                  alt="BooksBoon" 
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-white border border-indigo-300 p-0.5 shadow-md z-0">
                <img 
                  src="/sjgj.jpg" 
                  alt="Samwedna" 
                  className="w-full h-full object-contain rounded-lg"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[10px] font-bold text-cyan-300 tracking-wider uppercase">
                  ADMIN CONSOLE ACTIVE
                </span>
                <span className="text-slate-400 text-xs">•</span>
                <span className="text-xs text-slate-300">
                  Supabase: {isSupabaseReady ? 'Connected (Active)' : 'Not Configured'}
                </span>
                <span className="text-slate-400 text-xs">•</span>
                <span className="text-xs text-slate-300">
                  Firestore: {isFirebaseAdminReady ? 'Auth Verified' : 'Optional'}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black font-display tracking-tight text-white">
                Central Management & Content Publishing
              </h1>
              <p className="text-xs text-slate-300 max-w-xl">
                Upload Daily Current Affairs, manage CBT Mock Test series, publish Free PDFs, add Video Lectures, and handle BooksBoon hard copy order fulfillment.
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-xs text-slate-200">
              <span className="text-[10px] text-cyan-300 font-bold uppercase block">Authenticated Administrator:</span>
              <span className="font-mono font-bold text-white text-xs">{user?.email}</span>
            </div>
            <button
              onClick={() => {
                setCurrentView('home');
                showToast('Returned to Store & Student Portal', 'info');
              }}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Exit Admin Console</span>
            </button>
          </div>
        </div>

        {/* Global Stats HUD */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 pt-6 mt-6 border-t border-white/10 text-center">
          <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Total Tests</span>
            <span className="text-lg font-black text-amber-300">{testSeriesList.length}</span>
          </div>

          <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Current Affairs</span>
            <span className="text-lg font-black text-cyan-300">{currentAffairs.length}</span>
          </div>

          <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Free PDFs</span>
            <span className="text-lg font-black text-emerald-300">{freePdfs.length}</span>
          </div>

          <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Books Catalog</span>
            <span className="text-lg font-black text-purple-300">{booksCatalog.length}</span>
          </div>

          <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Registered Students</span>
            <span className="text-lg font-black text-emerald-300">{studentsList.length}</span>
          </div>

          <div className="bg-white/5 rounded-xl p-2.5 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Govt Exams Hub</span>
            <span className="text-lg font-black text-amber-300">
              {examsCategories.reduce((sum, cat) => sum + cat.exams.length, 0)}
            </span>
          </div>

          <div className="bg-white/5 rounded-xl p-2.5 border border-white/5 col-span-2 sm:col-span-1">
            <span className="text-[10px] text-slate-400 uppercase font-semibold block">Orders Placed</span>
            <span className="text-lg font-black text-rose-300">{orders.length}</span>
          </div>
        </div>
      </div>

      {/* Live Public Broadcast Status Banner */}
      {isSupabaseReady && supabaseShareMode === 'local-only' ? (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs sm:text-sm font-black text-amber-950">
                Supabase Connected on THIS Phone/Browser Only — Other Visitors Cannot Connect to Supabase Yet!
              </p>
              <p className="text-[11px] sm:text-xs text-amber-900 leading-relaxed">
                Your {currentAffairs.length} articles are stored in Supabase, but other users (like another visitor&apos;s phone) don&apos;t have your Supabase URL &amp; Anon Key in their browser yet. Click <strong>Copy VITE_SUPABASE Env Vars</strong>, add them to your <strong>Cloudflare Build Environment Variables</strong> (or <code>.env</code>), and redeploy so EVERY visitor sees all {currentAffairs.length} articles automatically.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={copySupabaseEnvVars}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {copiedEnv ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedEnv ? 'Copied Env Vars!' : 'Copy VITE_SUPABASE Env Vars'}</span>
            </button>
            <button
              type="button"
              onClick={handleSyncAllToFirestore}
              disabled={isSyncingFirestore}
              className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingFirestore ? 'animate-spin' : ''}`} />
              <span>{isSyncingFirestore ? 'Syncing...' : 'Sync All Content'}</span>
            </button>
          </div>
        </div>
      ) : isSupabaseReady ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-emerald-900">
                Supabase Global Broadcast Active ({supabaseShareMode === 'env' ? 'Built-in Env Vars' : 'Shared Public Config'}){isFirebaseAdminReady ? ` + Firebase (${firebaseAuthEmail})` : ''}
              </p>
              <p className="text-[11px] text-emerald-700">
                All Current Affairs, PDFs, Tests, Books, Exams &amp; Videos publish directly to Supabase so EVERY visitor (logged in with any ID or logged out, on any device) sees them immediately.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleSyncAllToFirestore}
            disabled={isSyncingFirestore}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shrink-0 flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncingFirestore ? 'animate-spin' : ''}`} />
            <span>{isSyncingFirestore ? 'Syncing...' : 'Push All Content to Supabase Now'}</span>
          </button>
        </div>
      ) : isFirebaseAdminReady ? (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700 shrink-0">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-indigo-950">
                Firebase Session Verified ({firebaseAuthEmail}) — Supabase Recommended for Standalone Sync
              </p>
              <p className="text-[11px] text-indigo-800">
                If Firestore denies permission (e.g., if live Firebase Console rules were only published for the Firebase project owner), connect Supabase once in the Supabase Database tab to publish globally without Firestore.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveAdminTab('supabase')}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-indigo-100 text-indigo-800 border border-indigo-300 font-bold text-xs cursor-pointer"
            >
              Use Supabase Instead
            </button>
            <button
              type="button"
              onClick={handleSyncAllToFirestore}
              disabled={isSyncingFirestore}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-xs disabled:opacity-60"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncingFirestore ? 'animate-spin' : ''}`} />
              <span>{isSyncingFirestore ? 'Syncing...' : 'Push All Content to Cloud'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-700 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h3 className="text-sm font-black text-amber-950">
                Action Required: Connect Supabase (or Verify Google Admin) to Publish Globally
              </h3>
              <p className="text-xs text-amber-900 leading-relaxed">
                No cloud database is connected on this browser yet. Connect your Supabase URL &amp; Anon Key (recommended — works for all visitors without Firebase rule limits) or verify your Firebase Admin session so uploads appear to everyone.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveAdminTab('supabase')}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-md"
            >
              <Database className="w-4 h-4" />
              <span>Connect Supabase</span>
            </button>
            <button
              type="button"
              onClick={handleVerifyGoogleAdmin}
              disabled={isVerifyingGoogleAdmin}
              className="px-4 py-2.5 rounded-xl bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isVerifyingGoogleAdmin ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              <span>{isVerifyingGoogleAdmin ? 'Verifying...' : 'Verify Google Admin'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Admin Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1">
        {[
          { id: 'analytics', label: 'Overview & Orders' },
          { id: 'banners', label: `Image Banners (${homeImageBanners.length})` },
          { id: 'students', label: `Students Directory (${studentsList.length})` },
          { id: 'current-affairs', label: 'Daily Current Affairs' },
          { id: 'quiz', label: 'CBT Test Series' },
          { id: 'pdfs', label: 'Free PDFs & Notes' },
          { id: 'videos', label: 'Video Lectures' },
          { id: 'books', label: 'BooksBoon Store' },
          { id: 'exams', label: `Exams & Syllabus Hub (${examsCategories.reduce((sum, cat) => sum + cat.exams.length, 0)})` },
          { id: 'supabase', label: 'Supabase Database' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveAdminTab(tab.id as typeof activeAdminTab)}
            className={`px-4 py-2.5 text-xs font-bold whitespace-nowrap rounded-t-xl transition-colors cursor-pointer ${
              activeAdminTab === tab.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & ORDERS */}
      {activeAdminTab === 'analytics' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent BooksBoon Orders & Fulfillment</h2>
            <span className="text-xs text-slate-500">{orders.length} total customer orders</span>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3">Order ID</th>
                    <th className="p-3">Customer</th>
                    <th className="p-3">City & State</th>
                    <th className="p-3">Items</th>
                    <th className="p-3">Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((ord) => (
                    <tr key={ord.orderId} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-indigo-700">{ord.orderId}</td>
                      <td className="p-3">
                        <span className="font-semibold text-slate-900 block">{ord.studentName}</span>
                        <span className="text-[11px] text-slate-500">{ord.phone}</span>
                      </td>
                      <td className="p-3 text-slate-600">{ord.address.city}, {ord.address.state}</td>
                      <td className="p-3 text-slate-700">
                        {ord.items.map(it => `${it.title} (${it.quantity})`).join(', ')}
                      </td>
                      <td className="p-3 font-bold text-slate-900">₹{ord.totalAmount}</td>
                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          ord.shippingStatus === 'Delivered' 
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {ord.shippingStatus}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <select
                          value={ord.shippingStatus}
                          onChange={(e) => updateOrderStatus(ord.orderId, e.target.value as typeof ord.shippingStatus)}
                          className="px-2 py-1 rounded-lg border border-slate-300 text-[11px] bg-white font-semibold"
                        >
                          <option value="Processing">Processing</option>
                          <option value="Packed">Packed</option>
                          <option value="Dispatched via Courier">Dispatched</option>
                          <option value="In Transit">In Transit</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: STUDENTS DIRECTORY & TRACKING */}
      {activeAdminTab === 'students' && (
        <div className="space-y-6">
          {/* Top Header & Export */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900 font-display flex items-center gap-2">
                <Users className="w-5 h-5 text-indigo-600" />
                <span>Student Aspirants Roster & Academic Tracking</span>
              </h2>
              <p className="text-xs text-slate-500">
                Track enrolled students, contact info, target examinations, CBT mock test scores, and physical book orders.
              </p>
            </div>

            <button
              onClick={handleExportStudentsCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Export Students Roster (CSV)</span>
            </button>
          </div>

          {/* Student KPIs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Enrolled</span>
              <span className="text-2xl font-extrabold text-slate-900 mt-1 block font-mono">{studentsList.length}</span>
              <span className="text-[11px] text-emerald-600 font-semibold">Active Student Profiles</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Yearly Elite Scholars</span>
              <span className="text-2xl font-extrabold text-indigo-600 mt-1 block font-mono">
                {studentsList.filter(s => s.subscription?.planId === 'yearly').length}
              </span>
              <span className="text-[11px] text-indigo-600 font-semibold">₹0 Scholarship Active</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Total Test Attempts</span>
              <span className="text-2xl font-extrabold text-amber-600 mt-1 block font-mono">
                {studentsList.reduce((acc, s) => acc + (s.testScores?.length || 0), 0)}
              </span>
              <span className="text-[11px] text-slate-500">All-India CBT Simulations</span>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Hard Copy Orders</span>
              <span className="text-2xl font-extrabold text-teal-600 mt-1 block font-mono">
                {studentsList.reduce((acc, s) => acc + (s.orders?.length || 0), 0)}
              </span>
              <span className="text-[11px] text-slate-500">BooksBoon Deliveries</span>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search by name, email, roll no, phone, city..."
                className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs bg-slate-50 focus:bg-white focus:outline-hidden focus:border-indigo-600"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-semibold">Exam:</span>
                <select
                  value={studentFilterExam}
                  onChange={(e) => setStudentFilterExam(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-medium"
                >
                  <option value="All">All Exams</option>
                  <option value="UPSC Civil Services (IAS / IPS)">UPSC Civil Services</option>
                  <option value="SSC CGL & Railway NTPC">SSC CGL & Railway</option>
                  <option value="Banking PO & Clerk (IBPS / SBI)">Banking PO & Clerk</option>
                  <option value="Teaching & UGC NET (Hindi Sahitya)">Teaching & UGC NET</option>
                  <option value="State PSC (UPPSC, BPSC, MPPSC)">State PSC</option>
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-slate-500 font-semibold">Tier:</span>
                <select
                  value={studentFilterStatus}
                  onChange={(e) => setStudentFilterStatus(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white text-xs font-medium"
                >
                  <option value="All">All Tiers</option>
                  <option value="yearly">Yearly Elite Scholar (₹0)</option>
                  <option value="free">Free Forever Pass</option>
                </select>
              </div>

              {(studentSearch || studentFilterExam !== 'All' || studentFilterStatus !== 'All') && (
                <button
                  onClick={() => {
                    setStudentSearch('');
                    setStudentFilterExam('All');
                    setStudentFilterStatus('All');
                  }}
                  className="px-2.5 py-1.5 text-xs text-rose-600 hover:text-rose-800 font-semibold cursor-pointer underline"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Students Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[10px]">
                  <tr>
                    <th className="p-3.5">Student Details</th>
                    <th className="p-3.5">Contact</th>
                    <th className="p-3.5">Target Examination</th>
                    <th className="p-3.5">Membership Pass</th>
                    <th className="p-3.5">CBT Tests</th>
                    <th className="p-3.5">Books Ordered</th>
                    <th className="p-3.5">Registered</th>
                    <th className="p-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentsList
                    .filter(s => {
                      const q = studentSearch.toLowerCase().trim();
                      const matchSearch = !q || 
                        (s.name && s.name.toLowerCase().includes(q)) ||
                        (s.email && s.email.toLowerCase().includes(q)) ||
                        (s.phone && s.phone.toLowerCase().includes(q)) ||
                        (s.rollNumber && s.rollNumber.toLowerCase().includes(q)) ||
                        (s.address?.city && s.address.city.toLowerCase().includes(q));

                      const matchExam = studentFilterExam === 'All' || s.targetExam === studentFilterExam;
                      const matchStatus = studentFilterStatus === 'All' || 
                        (studentFilterStatus === 'yearly' && s.subscription?.planId === 'yearly') ||
                        (studentFilterStatus === 'free' && s.subscription?.planId === 'free');

                      return matchSearch && matchExam && matchStatus;
                    })
                    .map((student) => {
                      const testsCount = (student.testScores || []).length;
                      const avgAccuracy = testsCount > 0 
                        ? Math.round((student.testScores || []).reduce((acc, t) => acc + (t.accuracyPercentage || 75), 0) / testsCount)
                        : null;
                      const ordersCount = (student.orders || []).length;
                      const totalSpend = (student.orders || []).reduce((acc, o) => acc + (o.totalAmount || 0), 0);

                      return (
                        <tr key={student.id} className="hover:bg-slate-50/80 transition-colors">
                          {/* Student name & roll */}
                          <td className="p-3.5">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0 shadow-2xs">
                                {student.avatar ? (
                                  <img src={student.avatar} alt={student.name} className="w-full h-full rounded-xl object-cover" />
                                ) : (
                                  <span>{student.name.substring(0, 2).toUpperCase()}</span>
                                )}
                              </div>
                              <div>
                                <span className="font-bold text-slate-900 block">{student.name}</span>
                                <span className="text-[10px] text-indigo-600 font-mono font-semibold">
                                  {student.rollNumber || `SAM-2026-${student.id.slice(-4)}`}
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Contact */}
                          <td className="p-3.5 space-y-0.5">
                            <a href={`mailto:${student.email}`} className="text-slate-800 hover:text-indigo-600 hover:underline block truncate max-w-[180px]">
                              {student.email}
                            </a>
                            <a href={`tel:${student.phone}`} className="text-[11px] text-slate-500 hover:text-slate-700 block font-mono">
                              {student.phone}
                            </a>
                            {student.address?.city && (
                              <span className="text-[10px] text-slate-400 block">
                                {student.address.city}, {student.address.state}
                              </span>
                            )}
                          </td>

                          {/* Target Exam */}
                          <td className="p-3.5">
                            <span className="inline-block px-2.5 py-1 rounded-lg bg-indigo-50 border border-indigo-100 text-indigo-900 text-[11px] font-semibold max-w-[170px] truncate">
                              {student.targetExam}
                            </span>
                          </td>

                          {/* Subscription */}
                          <td className="p-3.5">
                            <div className="space-y-0.5">
                              <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                student.subscription?.planId === 'yearly'
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                  : 'bg-slate-100 text-slate-700'
                              }`}>
                                {student.subscription?.planName || 'Free Student Pass'}
                              </span>
                              <span className="text-[10px] text-emerald-700 font-semibold block">
                                ₹0 Fees (100% Scholarship)
                              </span>
                            </div>
                          </td>

                          {/* Tests */}
                          <td className="p-3.5">
                            {testsCount > 0 ? (
                              <div>
                                <span className="font-bold text-slate-900 block">{testsCount} Tests Taken</span>
                                <span className="text-[10px] text-emerald-700 font-semibold">
                                  Avg Accuracy: {avgAccuracy}%
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-[11px]">0 Tests</span>
                            )}
                          </td>

                          {/* Orders */}
                          <td className="p-3.5">
                            {ordersCount > 0 ? (
                              <div>
                                <span className="font-bold text-slate-900 block">{ordersCount} Orders</span>
                                <span className="text-[10px] text-indigo-600 font-semibold">
                                  Total: ₹{totalSpend}
                                </span>
                              </div>
                            ) : (
                              <span className="text-slate-400 text-[11px]">No orders</span>
                            )}
                          </td>

                          {/* Joined */}
                          <td className="p-3.5 text-slate-500 text-[11px]">
                            {(student as any).createdAt || '15 Jan 2026'}
                          </td>

                          {/* Actions */}
                          <td className="p-3.5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => setDossierStudent(student)}
                                className="px-2.5 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1"
                                title="View Complete Academic Dossier & Activity"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Dossier</span>
                              </button>

                              <button
                                onClick={() => handleOpenEditStudent(student)}
                                className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-colors cursor-pointer"
                                title="Edit Student Profile Details"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: CURRENT AFFAIRS UPLOAD */}
      {/* TAB 2: CURRENT AFFAIRS & TOPIC BANNER UPLOAD */}
      {activeAdminTab === 'current-affairs' && (
        <div className="space-y-8">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-2">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-indigo-600" />
                  <span>{editingCaId ? 'Update Current Affairs Article & Topic Banner' : 'Publish Daily Current Affairs Article & Topic Banner'}</span>
                </h2>
                <p className="text-xs text-slate-500">
                  Topic banners are displayed prominently on the Current Affairs page and student digests.
                </p>
              </div>

              {editingCaId && (
                <button
                  type="button"
                  onClick={handleCancelEditCa}
                  className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                >
                  Cancel Edit (Create New)
                </button>
              )}
            </div>

            <form onSubmit={handleCreateCurrentAffair} className="space-y-5 text-xs">
              {/* Title & Date (Bilingual) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="block font-semibold text-slate-700">Article Title (English) *</label>
                  <input
                    type="text"
                    required
                    value={caTitle}
                    onChange={(e) => setCaTitle(e.target.value)}
                    placeholder="e.g. India Inaugurates Deep Ocean Mission Submersible"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Date *</label>
                  <input
                    type="text"
                    required
                    value={caDate}
                    onChange={(e) => setCaDate(e.target.value)}
                    placeholder="14 October 2026"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Hindi Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Hindi Title / हिन्दी शीर्षक (Optional)</label>
                  <input
                    type="text"
                    value={caHindiTitle}
                    onChange={(e) => setCaHindiTitle(e.target.value)}
                    placeholder="उदा. भारत ने गहरे समुद्र मिशन 'मत्स्य 6000' का सफल परीक्षण किया"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 bg-amber-50/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Current Affairs Topic (15 Exam Topics) *</label>
                  <select
                    value={caCategory}
                    onChange={(e) => {
                      const nextTopic = e.target.value;
                      setCaCategory(nextTopic);
                      if (!editingCaId && !caImageFileName) {
                        const topicDef = getTopicDefinition(nextTopic);
                        setCaImageUrl(topicDef.defaultBanner);
                      }
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 bg-white font-semibold text-slate-800"
                  >
                    {CURRENT_AFFAIRS_TOPICS.map((topic) => (
                      <option key={topic.id} value={topic.name}>
                        {topic.name} ({topic.hindiName})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Quick Visual Topic Picker */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-semibold text-slate-500 block">
                  Quick-select Topic:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CURRENT_AFFAIRS_TOPICS.map((topic) => {
                    const isSelected = caCategory === topic.name;
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => {
                          setCaCategory(topic.name);
                          if (!editingCaId && !caImageFileName) {
                            setCaImageUrl(topic.defaultBanner);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        <TopicIconGlyph
                          iconKey={topic.iconKey}
                          className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : topic.iconColor}`}
                        />
                        <span>{topic.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TOPIC BANNER IMAGE INPUT & PRESETS */}
              <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-indigo-600" />
                    <span>Topic Image Banner URL *</span>
                  </label>
                  <span className="text-[10px] text-slate-500">Live preview below</span>
                </div>

                <input
                  type="url"
                  required
                  value={caImageUrl}
                  onChange={(e) => setCaImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/... or upload from device below"
                  className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs font-mono focus:ring-2 focus:ring-indigo-500"
                />

                {/* Direct Banner Image Upload from Device */}
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-indigo-300 text-indigo-700 hover:bg-indigo-50 font-bold text-xs cursor-pointer shadow-2xs transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Banner Image from Device</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCaImageFileChange}
                      className="hidden"
                    />
                  </label>
                  {caImageFileName && (
                    <span className="text-[11px] text-emerald-700 font-semibold truncate max-w-xs flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{caImageFileName}</span>
                    </span>
                  )}
                </div>

                {/* Quick Presets */}
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                    Or select curated topic banner preset:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      { name: '🏛️ Polity & Parliament', url: 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80' },
                      { name: '🚀 Science & Space', url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80' },
                      { name: '📈 Economy & RBI', url: 'https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80' },
                      { name: '🌿 Climate & Forests', url: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=1200&q=80' },
                      { name: '🛡️ Defense & Borders', url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1200&q=80' },
                      { name: '⚡ Tech & AI', url: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80' }
                    ].map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => setCaImageUrl(preset.url)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                          caImageUrl === preset.url
                            ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                            : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Live Banner Preview */}
                {caImageUrl && (
                  <div className="relative w-full h-36 rounded-xl overflow-hidden border border-indigo-200 shadow-inner bg-slate-900 group">
                    <img 
                      src={caImageUrl} 
                      alt="Banner Preview" 
                      className="w-full h-full object-cover" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1541872703-74c5e44368f9?auto=format&fit=crop&w=1200&q=80';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
                    <div className="absolute bottom-2 left-3 text-white text-[11px]">
                      <span className="font-bold block">{caTitle || 'Topic Banner Preview'}</span>
                      <span className="text-slate-300 text-[10px]">{caCategory} · Samwedna Editorial</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Brief Summaries (English & Hindi) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Article Summary (English) *</label>
                  <textarea
                    required
                    rows={3}
                    value={caSummary}
                    onChange={(e) => setCaSummary(e.target.value)}
                    placeholder="High-yield 2-3 line summary describing the event..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">हिन्दी सारांश / Hindi Summary</label>
                  <textarea
                    rows={3}
                    value={caHindiSummary}
                    onChange={(e) => setCaHindiSummary(e.target.value)}
                    placeholder="परीक्षा उपयोगी 2-3 पंक्तियों का मुख्य सारांश..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 bg-amber-50/20"
                  />
                </div>
              </div>

              {/* HTML FORMATTED EDITORIAL CONTENT WITH TOOLBAR & LIVE PREVIEW */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span className="font-bold text-slate-900">HTML-Supportive Full Editorial Content</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      HTML Allowed
                    </span>
                  </div>

                  {/* Mode switcher: Editor vs Preview */}
                  <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setCaHtmlTab('editor')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        caHtmlTab === 'editor' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      HTML Editor
                    </button>
                    <button
                      type="button"
                      onClick={() => setCaHtmlTab('preview')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        caHtmlTab === 'preview' ? 'bg-indigo-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Live Visual Preview</span>
                    </button>
                  </div>
                </div>

                {caHtmlTab === 'editor' ? (
                  <div className="space-y-3">
                    {/* HTML Quick Insertion Toolbar */}
                    <div className="flex flex-wrap items-center gap-1.5 p-2 bg-white rounded-xl border border-slate-200">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-1">Insert HTML:</span>
                      
                      <button
                        type="button"
                        onClick={() => setCaFullContent(prev => prev + ' <b>Bold Key Term</b>')}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded font-bold text-[11px] cursor-pointer"
                        title="Insert Bold tag"
                      >
                        &lt;b&gt; Bold
                      </button>

                      <button
                        type="button"
                        onClick={() => setCaFullContent(prev => prev + '\n<h3 class="text-base font-bold text-indigo-900 mt-4 mb-2">Section Subheading</h3>\n')}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded font-bold text-[11px] cursor-pointer"
                        title="Insert Heading tag"
                      >
                        &lt;h3&gt; Heading
                      </button>

                      <button
                        type="button"
                        onClick={() => setCaFullContent(prev => prev + '\n<ul class="list-disc pl-5 space-y-1 my-2">\n  <li>Important syllabus point 1</li>\n  <li>Important syllabus point 2</li>\n</ul>\n')}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded font-bold text-[11px] cursor-pointer"
                        title="Insert Bullet list"
                      >
                        &lt;ul&gt; Bullet List
                      </button>

                      <button
                        type="button"
                        onClick={() => setCaFullContent(prev => prev + '\n<div class="p-3.5 my-3 rounded-xl bg-amber-50 border-l-4 border-amber-500 text-amber-950 font-medium">\n  <strong>Exam Takeaway:</strong> Add critical prelims fact here.\n</div>\n')}
                        className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 rounded font-bold text-[11px] cursor-pointer"
                        title="Insert Highlight Callout Box"
                      >
                        Highlight Box
                      </button>

                      <button
                        type="button"
                        onClick={() => setCaFullContent(prev => prev + '\n<table class="w-full text-xs border border-slate-300 my-3">\n  <thead class="bg-slate-100">\n    <tr><th class="p-2 border">Parameter</th><th class="p-2 border">Exam Details</th></tr>\n  </thead>\n  <tbody>\n    <tr><td class="p-2 border font-bold">Nodal Ministry</td><td class="p-2 border">Ministry of Earth Sciences</td></tr>\n    <tr><td class="p-2 border font-bold">Total Outlay</td><td class="p-2 border">₹4,077 Crore</td></tr>\n  </tbody>\n</table>\n')}
                        className="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded font-bold text-[11px] cursor-pointer"
                        title="Insert HTML Table"
                      >
                        &lt;table&gt; Comparison Table
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1">
                        <label className="block font-semibold text-slate-700">English Full Content (HTML Supported)</label>
                        <textarea
                          rows={6}
                          value={caFullContent}
                          onChange={(e) => setCaFullContent(e.target.value)}
                          placeholder="<p>Full editorial analysis with <b>rich HTML tags</b>, headings, tables, and highlighted takeaways...</p>"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-indigo-500 bg-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block font-semibold text-slate-700">हिन्दी पूर्ण सामग्री / Hindi Full Content (HTML Supported)</label>
                        <textarea
                          rows={6}
                          value={caHindiFullContent}
                          onChange={(e) => setCaHindiFullContent(e.target.value)}
                          placeholder="<p>हिन्दी में सम्पूर्ण विश्लेषण <b>महत्वपूर्ण तथ्यों</b>, उपशीर्षकों, सूचियों और परीक्षा बिंदुओं के साथ...</p>"
                          className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-indigo-500 bg-amber-50/20"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-100 text-[11px] text-slate-500">
                      <span className="font-bold text-slate-700">Rendered Student Visual View:</span>
                      <span>Formatted using HTML</span>
                    </div>

                    <div 
                      className="prose prose-sm max-w-none text-slate-800 leading-relaxed space-y-2 text-xs sm:text-sm"
                      dangerouslySetInnerHTML={{ 
                        __html: caFullContent || caSummary || '<p class="text-slate-400 italic">No content typed yet. Type HTML in the editor tab to see live preview.</p>' 
                      }}
                    />

                    {caHindiFullContent && (
                      <div className="pt-4 border-t border-slate-200 space-y-2">
                        <span className="text-xs font-bold text-amber-800 block">हिन्दी प्रारूप पूर्वावलोकन (Hindi HTML Preview):</span>
                        <div 
                          className="prose prose-sm max-w-none text-slate-800 leading-relaxed text-xs sm:text-sm"
                          dangerouslySetInnerHTML={{ __html: caHindiFullContent }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Key Exam Points (Bilingual) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Key Takeaways (English, one per line)</label>
                  <textarea
                    rows={3}
                    value={caKeyPoints}
                    onChange={(e) => setCaKeyPoints(e.target.value)}
                    placeholder="Nodal agency: NIOT Chennai&#10;Key constitutional article: 341&#10;Exam relevance: UPSC Prelims Paper-I"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 font-mono bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">मुख्य परीक्षा बिंदु (हिन्दी, प्रति पंक्ति एक)</label>
                  <textarea
                    rows={3}
                    value={caHindiKeyPoints}
                    onChange={(e) => setCaHindiKeyPoints(e.target.value)}
                    placeholder="नोडल एजेंसी: राष्ट्रीय महासागर प्रौद्योगिकी संस्थान चेन्नई&#10;महत्वपूर्ण संवैधानिक अनुच्छेद: 341&#10;परीक्षा उपयोगिता: सिविल सेवा प्रारंभिक परीक्षा"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 font-mono bg-amber-50/20"
                  />
                </div>
              </div>

              {/* Attached Bilingual Retention MCQ */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900 block flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-indigo-600" />
                    <span>Attached Practice MCQ (Bilingual English + Hindi)</span>
                  </span>
                  <span className="text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                    Instant student self-check
                  </span>
                </div>

                {/* Questions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-700">Question (English)</label>
                    <input
                      type="text"
                      value={caMcqQuestion}
                      onChange={(e) => setCaMcqQuestion(e.target.value)}
                      placeholder="e.g. Which ministry launched this mission?"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-slate-700">प्रश्न (हिन्दी / Hindi)</label>
                    <input
                      type="text"
                      value={caMcqHindiQuestion}
                      onChange={(e) => setCaMcqHindiQuestion(e.target.value)}
                      placeholder="उदा. किस मंत्रालय ने इस मिशन का शुभारंभ किया?"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                    />
                  </div>
                </div>

                {/* Options A, B, C, D Bilingual */}
                <div className="space-y-2">
                  <span className="text-[11px] font-bold text-slate-600">Options (English &amp; Hindi):</span>
                  
                  {/* Option A */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={caMcqOpt1}
                      onChange={(e) => setCaMcqOpt1(e.target.value)}
                      placeholder="Option A (English)"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={caMcqHindiOpt1}
                      onChange={(e) => setCaMcqHindiOpt1(e.target.value)}
                      placeholder="विकल्प A (हिन्दी)"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-amber-50/20"
                    />
                  </div>

                  {/* Option B */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={caMcqOpt2}
                      onChange={(e) => setCaMcqOpt2(e.target.value)}
                      placeholder="Option B (English)"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={caMcqHindiOpt2}
                      onChange={(e) => setCaMcqHindiOpt2(e.target.value)}
                      placeholder="विकल्प B (हिन्दी)"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-amber-50/20"
                    />
                  </div>

                  {/* Option C */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={caMcqOpt3}
                      onChange={(e) => setCaMcqOpt3(e.target.value)}
                      placeholder="Option C (English)"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={caMcqHindiOpt3}
                      onChange={(e) => setCaMcqHindiOpt3(e.target.value)}
                      placeholder="विकल्प C (हिन्दी)"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-amber-50/20"
                    />
                  </div>

                  {/* Option D */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={caMcqOpt4}
                      onChange={(e) => setCaMcqOpt4(e.target.value)}
                      placeholder="Option D (English)"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={caMcqHindiOpt4}
                      onChange={(e) => setCaMcqHindiOpt4(e.target.value)}
                      placeholder="विकल्प D (हिन्दी)"
                      className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-amber-50/20"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <label className="font-semibold text-slate-700">Correct Option:</label>
                  <select
                    value={caMcqCorrect}
                    onChange={(e) => setCaMcqCorrect(parseInt(e.target.value))}
                    className="px-3 py-1 rounded-lg border border-slate-300 text-xs bg-white font-bold text-indigo-700"
                  >
                    <option value={0}>Option A</option>
                    <option value={1}>Option B</option>
                    <option value={2}>Option C</option>
                    <option value={3}>Option D</option>
                  </select>
                </div>

                {/* Explanations */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={caMcqExp}
                    onChange={(e) => setCaMcqExp(e.target.value)}
                    placeholder="Official solution explanation in English..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={caMcqHindiExp}
                    onChange={(e) => setCaMcqHindiExp(e.target.value)}
                    placeholder="विस्तृत व्याख्या हिन्दी में..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-xs flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{editingCaId ? 'Save & Update Topic Banner & Article' : 'Publish Daily Current Affairs & Banner'}</span>
                </button>

                {editingCaId && (
                  <button
                    type="button"
                    onClick={handleCancelEditCa}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Published Articles List with Topic Filter & Banner Previews */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">
                  Published Current Affairs &amp; Topic Banners ({currentAffairs.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Filter by any of the 15 topics, edit article copy or topic assignment, or replace banner images.
                </p>
              </div>

              <select
                value={caListFilterTopic}
                onChange={(e) => setCaListFilterTopic(e.target.value)}
                aria-label="Filter published articles by topic"
                className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500"
              >
                <option value="All">All Topics ({currentAffairs.length})</option>
                {CURRENT_AFFAIRS_TOPICS.map((topic) => {
                  const count = currentAffairs.filter(
                    (a) => normalizeCurrentAffairCategory(a.category) === topic.name
                  ).length;
                  return (
                    <option key={topic.id} value={topic.name}>
                      {topic.name} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            {(() => {
              const visibleCaList = currentAffairs.filter(
                (a) =>
                  caListFilterTopic === 'All' ||
                  normalizeCurrentAffairCategory(a.category) === caListFilterTopic
              );

              if (visibleCaList.length === 0) {
                return (
                  <div className="p-8 text-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 space-y-2">
                    <p className="text-sm font-semibold text-slate-700">
                      No articles published in &ldquo;{caListFilterTopic}&rdquo; yet.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (caListFilterTopic !== 'All') {
                          setCaCategory(caListFilterTopic);
                          const def = getTopicDefinition(caListFilterTopic);
                          if (!editingCaId && !caImageFileName) {
                            setCaImageUrl(def.defaultBanner);
                          }
                        }
                        window.scrollTo({ top: 320, behavior: 'smooth' });
                      }}
                      className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                    >
                      Upload into {caListFilterTopic}
                    </button>
                  </div>
                );
              }

              return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {visibleCaList.map((article) => {
                    const canonicalTopic = normalizeCurrentAffairCategory(article.category);
                    const topicDef = getTopicDefinition(canonicalTopic);
                    const bannerSrc = article.imageUrl || article.bannerImage || topicDef.defaultBanner;
                    return (
                      <div
                        key={article.id}
                        className="border border-slate-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow flex flex-col justify-between bg-white"
                      >
                        {/* Topic Banner Thumbnail */}
                        <div className="relative w-full h-32 bg-slate-900">
                          <img
                            src={bannerSrc}
                            alt={article.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                          <div className="absolute top-2 left-2">
                            <span className="px-2 py-0.5 rounded-md bg-indigo-600/90 text-white text-[10px] font-bold">
                              {canonicalTopic}
                            </span>
                          </div>
                          <div className="absolute bottom-2 left-3 right-3 text-white text-xs">
                            <span className="text-[10px] text-slate-300 block">{article.date}</span>
                            <h4 className="font-bold text-xs truncate text-white">{article.title}</h4>
                          </div>
                        </div>

                        {/* Content Excerpt & Controls */}
                        <div className="p-4 space-y-3">
                          {article.hindiTitle && (
                            <p className="text-[11px] text-slate-500 line-clamp-1 italic font-medium">
                              {article.hindiTitle}
                            </p>
                          )}
                          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                            {article.summary}
                          </p>

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                            <span className="text-[10px] text-slate-400 font-mono">ID: {article.id}</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleEditCurrentAffair(article)}
                                className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Edit3 className="w-3 h-3" />
                                <span>Edit Article</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  if (confirm(`Delete article "${article.title}"?`)) {
                                    deleteCurrentAffair(article.id);
                                  }
                                }}
                                className="p-1 text-slate-400 hover:text-rose-600 rounded-lg cursor-pointer transition-colors"
                                title="Delete Article"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* TAB 3: QUIZ / CBT TEST UPLOAD */}
      {activeAdminTab === 'quiz' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Create All-India CBT Mock Test</h2>
            <p className="text-xs text-slate-500">Configure timer, marks, negative marking, and questions for realistic exam simulation</p>
          </div>

          <form onSubmit={handleCreateQuiz} className="space-y-4 text-xs">
            {/* Titles Bilingual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Test Title (English) *</label>
                <input
                  type="text"
                  required
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  placeholder="e.g. SSC CGL Tier-1 All India Live CBT Mock #05"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">हिन्दी टेस्ट शीर्षक / Hindi Test Title</label>
                <input
                  type="text"
                  value={quizHindiTitle}
                  onChange={(e) => setQuizHindiTitle(e.target.value)}
                  placeholder="उदा. कर्मचारी चयन आयोग संयुक्त स्नातक स्तरीय अखिल भारतीय मॉक टेस्ट #05"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 bg-amber-50/20"
                />
              </div>
            </div>

            {/* Category, Medium, Difficulty */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Exam Category</label>
                <select
                  value={quizCategory}
                  onChange={(e) => setQuizCategory(e.target.value as ExamCategory)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 bg-white"
                >
                  <option value="All SSC Exam">All SSC Exam</option>
                  <option value="Teaching & UGC NET">Teaching & UGC NET</option>
                  <option value="UPSC & Civil Services">UPSC & Civil Services</option>
                  <option value="All Railway Exam">All Railway Exam</option>
                  <option value="All Bank Exam">All Bank Exam</option>
                  <option value="All State Exam">All State Exam</option>
                  <option value="All Defence Exam">All Defence Exam</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Test Medium / भाषा</label>
                <select
                  value={quizLanguage}
                  onChange={(e) => setQuizLanguage(e.target.value as 'Bilingual' | 'Hindi' | 'English')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-bold text-indigo-700"
                >
                  <option value="Bilingual">द्विभाषी / Bilingual (Hindi + English)</option>
                  <option value="Hindi">हिन्दी माध्यम / Hindi Medium Only</option>
                  <option value="English">English Medium Only</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Difficulty Pattern</label>
                <select
                  value={quizDifficulty}
                  onChange={(e) => setQuizDifficulty(e.target.value as typeof quizDifficulty)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value="Exam Pattern">Official Exam Pattern</option>
                  <option value="Hard">Advanced / Hard</option>
                  <option value="Moderate">Moderate High-Yield</option>
                  <option value="Easy">Foundation / Easy</option>
                </select>
              </div>
            </div>

            {/* Test Metrics: Duration, Marks, Negative Marking */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Duration (Minutes)</label>
                <input
                  type="number"
                  value={quizDuration}
                  onChange={(e) => setQuizDuration(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Total Marks</label>
                <input
                  type="number"
                  value={quizMarks}
                  onChange={(e) => setQuizMarks(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Negative Marking (Marks)</label>
                <input
                  type="text"
                  value={quizNegativeMarking}
                  onChange={(e) => setQuizNegativeMarking(e.target.value)}
                  placeholder="0.50"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            {/* Key Syllabus Chips Bilingual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Syllabus Covered (English, comma-separated)</label>
                <input
                  type="text"
                  value={quizSyllabus}
                  onChange={(e) => setQuizSyllabus(e.target.value)}
                  placeholder="General Studies, Current Affairs, Quantitative Aptitude"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">पाठ्यक्रम (हिन्दी, अल्पविराम द्वारा अलग)</label>
                <input
                  type="text"
                  value={quizHindiSyllabus}
                  onChange={(e) => setQuizHindiSyllabus(e.target.value)}
                  placeholder="सामान्य अध्ययन, समसामयिकी, संख्यात्मक अभियोग्यता"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                />
              </div>
            </div>

            {/* Question Builder Bilingual */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
              <span className="font-bold text-slate-900 block flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Add Simulation Question (Bilingual English + Hindi)</span>
              </span>

              {/* Question Text */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">Question Text (English)</label>
                  <textarea
                    rows={2}
                    value={quizQText}
                    onChange={(e) => setQuizQText(e.target.value)}
                    placeholder="Type authentic question in English..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-700">प्रश्न (हिन्दी / Hindi)</label>
                  <textarea
                    rows={2}
                    value={quizHindiQText}
                    onChange={(e) => setQuizHindiQText(e.target.value)}
                    placeholder="हिन्दी में प्रामाणिक प्रश्न टाइप करें..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                  />
                </div>
              </div>

              {/* Options A, B, C, D */}
              <div className="space-y-2">
                <span className="text-[11px] font-bold text-slate-600">Options (English &amp; Hindi):</span>
                
                {/* Option A */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={quizOptA}
                    onChange={(e) => setQuizOptA(e.target.value)}
                    placeholder="Option A (English)"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={quizHindiOptA}
                    onChange={(e) => setQuizHindiOptA(e.target.value)}
                    placeholder="विकल्प A (हिन्दी)"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-amber-50/20"
                  />
                </div>

                {/* Option B */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={quizOptB}
                    onChange={(e) => setQuizOptB(e.target.value)}
                    placeholder="Option B (English)"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={quizHindiOptB}
                    onChange={(e) => setQuizHindiOptB(e.target.value)}
                    placeholder="विकल्प B (हिन्दी)"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-amber-50/20"
                  />
                </div>

                {/* Option C */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={quizOptC}
                    onChange={(e) => setQuizOptC(e.target.value)}
                    placeholder="Option C (English)"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={quizHindiOptC}
                    onChange={(e) => setQuizHindiOptC(e.target.value)}
                    placeholder="विकल्प C (हिन्दी)"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-amber-50/20"
                  />
                </div>

                {/* Option D */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={quizOptD}
                    onChange={(e) => setQuizOptD(e.target.value)}
                    placeholder="Option D (English)"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={quizHindiOptD}
                    onChange={(e) => setQuizHindiOptD(e.target.value)}
                    placeholder="विकल्प D (हिन्दी)"
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs bg-amber-50/20"
                  />
                </div>
              </div>

              {/* Correct Option */}
              <div className="flex items-center gap-3">
                <label className="font-semibold text-slate-700">Correct Option:</label>
                <select
                  value={quizCorrectIdx}
                  onChange={(e) => setQuizCorrectIdx(parseInt(e.target.value))}
                  className="px-3 py-1 rounded-lg border border-slate-300 text-xs bg-white font-bold text-indigo-700"
                >
                  <option value={0}>Option A</option>
                  <option value={1}>Option B</option>
                  <option value={2}>Option C</option>
                  <option value={3}>Option D</option>
                </select>
              </div>

              {/* Explanations */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={quizExplanation}
                  onChange={(e) => setQuizExplanation(e.target.value)}
                  placeholder="Official conceptual explanation in English..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
                <input
                  type="text"
                  value={quizHindiExplanation}
                  onChange={(e) => setQuizHindiExplanation(e.target.value)}
                  placeholder="विस्तृत व्याख्या एवं संदर्भ हिन्दी में..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-xs flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save &amp; Launch CBT Test Series</span>
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: FREE PDFS & NOTES */}
      {activeAdminTab === 'pdfs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Upload Free PDF Study Material / E-Book (Bilingual)</h2>
            <p className="text-xs text-slate-500">Add notes, NCERT summaries, or formula books for free student access in Hindi &amp; English</p>
          </div>

          <form onSubmit={handleCreatePdf} className="space-y-4 text-xs">
            {/* Title Bilingual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">PDF Resource Title (English) *</label>
                <input
                  type="text"
                  required
                  value={pdfTitle}
                  onChange={(e) => setPdfTitle(e.target.value)}
                  placeholder="e.g. Indian Polity 100 Most Expected Articles"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">हिन्दी पीडीएफ शीर्षक / Hindi PDF Title</label>
                <input
                  type="text"
                  value={pdfHindiTitle}
                  onChange={(e) => setPdfHindiTitle(e.target.value)}
                  placeholder="उदा. भारतीय राजव्यवस्था के 100 महत्वपूर्ण अनुच्छेद एवं सार संग्रह"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 bg-amber-50/20"
                />
              </div>
            </div>

            {/* Category & Medium */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Exam Category</label>
                <select
                  value={pdfCategory}
                  onChange={(e) => setPdfCategory(e.target.value as ExamCategory)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                >
                  <option value="Teaching & UGC NET">Teaching & UGC NET</option>
                  <option value="UPSC & Civil Services">UPSC & Civil Services</option>
                  <option value="All SSC Exam">All SSC Exam</option>
                  <option value="All Railway Exam">All Railway Exam</option>
                  <option value="All Bank Exam">All Bank Exam</option>
                  <option value="All State Exam">All State Exam</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Medium / भाषा</label>
                <select
                  value={pdfLanguage}
                  onChange={(e) => setPdfLanguage(e.target.value as 'Bilingual' | 'Hindi' | 'English')}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-bold text-indigo-700"
                >
                  <option value="Bilingual">द्विभाषी / Bilingual (Hindi + English)</option>
                  <option value="Hindi">हिन्दी माध्यम / Hindi Medium</option>
                  <option value="English">English Medium</option>
                </select>
              </div>
            </div>

            {/* Subject Bilingual, File Size, Total Pages */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Subject (English)</label>
                <input
                  type="text"
                  value={pdfSubject}
                  onChange={(e) => setPdfSubject(e.target.value)}
                  placeholder="e.g. Indian Polity"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">विषय (हिन्दी)</label>
                <input
                  type="text"
                  value={pdfHindiSubject}
                  onChange={(e) => setPdfHindiSubject(e.target.value)}
                  placeholder="उदा. भारतीय संविधान व राजव्यवस्था"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">File Size</label>
                <input
                  type="text"
                  value={pdfSize}
                  onChange={(e) => setPdfSize(e.target.value)}
                  placeholder="e.g. 14.5 MB"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Total Pages</label>
                <input
                  type="number"
                  value={pdfPages}
                  onChange={(e) => setPdfPages(e.target.value)}
                  placeholder="64"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            {/* Direct Device PDF File Picker */}
            <div className="p-4 bg-indigo-50/70 rounded-2xl border-2 border-dashed border-indigo-200 text-center space-y-2">
              <div className="flex flex-col items-center justify-center gap-1">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shadow-2xs">
                  <Upload className="w-5 h-5" />
                </div>
                <span className="font-bold text-slate-900 text-sm">
                  Upload PDF Document from Device
                </span>
                <p className="text-[11px] text-slate-500 max-w-sm">
                  Select study material, previous year question paper, or formula sheet PDF from your computer or phone.
                </p>
              </div>

              <div className="pt-1 flex flex-col sm:flex-row items-center justify-center gap-3">
                <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer shadow-xs transition-all">
                  <FileText className="w-4 h-4" />
                  <span>Choose PDF File</span>
                  <input
                    type="file"
                    accept="application/pdf"
                    onChange={handlePdfFileChange}
                    className="hidden"
                  />
                </label>

                {pdfFileName && (
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="truncate max-w-[220px] font-mono">{pdfFileName}</span>
                    <span className="text-[10px] text-emerald-600 font-bold">({pdfSize})</span>
                  </div>
                )}
                {pdfFileLoading && (
                  <span className="text-xs text-indigo-600 animate-pulse font-semibold">Reading PDF...</span>
                )}
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Download / Sample URL or Data Path</label>
              <input
                type="text"
                value={pdfUrl}
                onChange={(e) => setPdfUrl(e.target.value)}
                placeholder="/samples/sample.pdf or direct storage link or uploaded data URL"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
              />
            </div>

            {/* Descriptions Bilingual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Description (English)</label>
                <textarea
                  rows={2}
                  value={pdfDesc}
                  onChange={(e) => setPdfDesc(e.target.value)}
                  placeholder="High-yield notes for rapid revision before exam..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">हिन्दी विवरण / Hindi Description</label>
                <textarea
                  rows={2}
                  value={pdfHindiDesc}
                  onChange={(e) => setPdfHindiDesc(e.target.value)}
                  placeholder="परीक्षा से पहले त्वरित पुनरावृत्ति हेतु प्रामाणिक सामग्री..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-xs flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Publish Free PDF Resource</span>
            </button>
          </form>

          {/* Published PDFs & Study Materials List */}
          <div className="pt-6 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">
                  Published Free PDFs &amp; Study Notes ({freePdfs.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Uploaded PDF materials live on the website for all students.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {freePdfs.map((pdf) => (
                <div
                  key={pdf.id}
                  className="p-4 rounded-2xl border border-slate-200 bg-white hover:border-indigo-300 hover:shadow-xs transition-all flex flex-col justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                          {pdf.category}
                        </span>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {pdf.subject}
                        </span>
                      </div>
                      <h4 className="font-bold text-slate-900 text-xs sm:text-sm mt-1 line-clamp-1">
                        {pdf.title}
                      </h4>
                      {pdf.hindiTitle && (
                        <p className="text-[11px] text-slate-600 font-medium line-clamp-1 italic">
                          {pdf.hindiTitle}
                        </p>
                      )}
                      <p className="text-slate-500 text-[11px] line-clamp-2 mt-0.5 leading-relaxed">
                        {pdf.description}
                      </p>
                      <div className="flex items-center gap-3 text-[10px] text-slate-400 mt-2 font-mono">
                        <span>{pdf.fileSize}</span>
                        <span>•</span>
                        <span>{pdf.pages} Pages</span>
                        <span>•</span>
                        <span>{pdf.downloadsCount} Downloads</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                    <button
                      type="button"
                      onClick={() => {
                        setReadingPdf({
                          title: pdf.title,
                          url: pdf.downloadUrl,
                          pages: pdf.pages
                        });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>

                    <div className="flex items-center gap-2">
                      <a
                        href={pdf.downloadUrl}
                        download={`${pdf.title}.pdf`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirm(`Delete PDF "${pdf.title}" from website?`)) {
                            deleteFreePdf(pdf.id);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer transition-colors"
                        title="Delete PDF"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: VIDEO LECTURES & FRONT COURSE PROMO VIDEO BANNER */}
      {activeAdminTab === 'videos' && (
        <div className="space-y-6">
          {/* Front Course Advertising Video Banner Editor */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-sm">
            <div className="pb-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  Front Page Course Advertising Video Banner
                </h2>
                <p className="text-xs text-slate-500">
                  Displayed prominently at the very top of the home page for every visitor
                </p>
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={promoEnabled}
                  onChange={(e) => setPromoEnabled(e.target.checked)}
                  className="accent-indigo-600 w-4 h-4"
                />
                <span>Show Video Banner on Front Page</span>
              </label>
            </div>

            <form onSubmit={handleSavePromoBanner} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <div className="space-y-1">
                    <label className="block font-semibold text-slate-700">YouTube Course Advertising Video URL *</label>
                    <input
                      type="text"
                      required
                      value={promoYoutubeUrl}
                      onChange={(e) => setPromoYoutubeUrl(e.target.value)}
                      placeholder="https://youtu.be/WMghJdWStUk?si=..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">Banner Headline (English) *</label>
                      <input
                        type="text"
                        required
                        value={promoTitle}
                        onChange={(e) => setPromoTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">Hindi Headline / हिन्दी शीर्षक</label>
                      <input
                        type="text"
                        value={promoHindiTitle}
                        onChange={(e) => setPromoHindiTitle(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">Description (English)</label>
                      <textarea
                        rows={2}
                        value={promoDesc}
                        onChange={(e) => setPromoDesc(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">Key Highlights (1 per line)</label>
                      <textarea
                        rows={2}
                        value={promoHighlights}
                        onChange={(e) => setPromoHighlights(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">Kicker Label</label>
                      <input
                        type="text"
                        value={promoKicker}
                        onChange={(e) => setPromoKicker(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">Primary Button Text</label>
                      <input
                        type="text"
                        value={promoCtaLabel}
                        onChange={(e) => setPromoCtaLabel(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block font-semibold text-slate-700">Button Destination</label>
                      <select
                        value={promoCtaTarget}
                        onChange={(e) => setPromoCtaTarget(e.target.value as PromoVideoBannerConfig['ctaTarget'])}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                      >
                        <option value="product">BooksBoon Store</option>
                        <option value="test-series">CBT Test Series</option>
                        <option value="current-affairs">Current Affairs</option>
                        <option value="free-pdfs">Free PDFs</option>
                        <option value="video-lectures">Video Lectures</option>
                        <option value="exams">Exams Hub</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black cursor-pointer shadow-xs inline-flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Save Front Course Video Banner</span>
                  </button>
                </div>

                {/* Live Video Preview */}
                <div className="lg:col-span-5 space-y-2">
                  <span className="block font-semibold text-slate-700">Live Player Preview</span>
                  <div className="aspect-video w-full rounded-2xl overflow-hidden bg-slate-950 border border-slate-200">
                    <iframe
                      src={getYouTubeEmbedUrl(promoYoutubeUrl, false)}
                      title="Course Video Banner Preview"
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                </div>
              </div>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-base font-bold text-slate-900">Upload Video Lecture Link &amp; Details (Bilingual)</h2>
            <p className="text-xs text-slate-500">Embed YouTube or MP4 video lecture with subject notes in Hindi and English</p>
          </div>

          <form onSubmit={handleCreateVideo} className="space-y-4 text-xs">
            {/* Title Bilingual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Lecture Title (English) *</label>
                <input
                  type="text"
                  required
                  value={vidTitle}
                  onChange={(e) => setVidTitle(e.target.value)}
                  placeholder="e.g. Indian Constitution Article 1 to 51A Masterclass"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">हिन्दी वीडियो शीर्षक / Hindi Title</label>
                <input
                  type="text"
                  value={vidHindiTitle}
                  onChange={(e) => setVidHindiTitle(e.target.value)}
                  placeholder="उदा. भारतीय संविधान अनुच्छेद 1 से 51A संपूर्ण मास्टरक्लास"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                />
              </div>
            </div>

            {/* Subject Bilingual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Subject (English)</label>
                <input
                  type="text"
                  value={vidSubject}
                  onChange={(e) => setVidSubject(e.target.value)}
                  placeholder="e.g. Indian Polity"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">विषय (हिन्दी / Hindi)</label>
                <input
                  type="text"
                  value={vidHindiSubject}
                  onChange={(e) => setVidHindiSubject(e.target.value)}
                  placeholder="उदा. भारतीय राजव्यवस्था"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Faculty / Instructor</label>
                <input
                  type="text"
                  value={vidInstructor}
                  onChange={(e) => setVidInstructor(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Duration</label>
                <input
                  type="text"
                  value={vidDuration}
                  onChange={(e) => setVidDuration(e.target.value)}
                  placeholder="1 hr 45 min"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">YouTube Video ID / URL</label>
                <input
                  type="text"
                  value={vidYoutubeId}
                  onChange={(e) => setVidYoutubeId(e.target.value)}
                  placeholder="e.g. dQw4w9WgXcQ"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                />
              </div>
            </div>

            {/* Descriptions Bilingual */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Description (English)</label>
                <textarea
                  rows={2}
                  value={vidDesc}
                  onChange={(e) => setVidDesc(e.target.value)}
                  placeholder="Key conceptual notes covered in this lecture..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">हिन्दी विवरण / Hindi Description</label>
                <textarea
                  rows={2}
                  value={vidHindiDesc}
                  onChange={(e) => setVidHindiDesc(e.target.value)}
                  placeholder="इस व्याख्यान में कवर किए गए प्रमुख बिंदु..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-xs flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save Video Lecture</span>
            </button>
          </form>
          </div>
        </div>
      )}

      {/* TAB: TOP IMAGE BANNERS MANAGER */}
      {activeAdminTab === 'banners' && (
        <div className="space-y-6">
          {/* Add New Banner Form */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="pb-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-indigo-600" />
                  <span>Top Switching Image Banners</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Add or delete promotional banners that auto-rotate at the very top of the home page for all visitors.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await resetHomeImageBannersToDefaults();
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Restore Default 4 Banners</span>
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!bannerUrlInput.trim()) {
                  showToast('Please paste a banner image URL or upload an image from your device.', 'error');
                  return;
                }
                setIsSavingBanner(true);
                try {
                  await addHomeImageBanner({
                    imageUrl: bannerUrlInput.trim(),
                    title: bannerTitleInput.trim() || undefined,
                    linkUrl: bannerLinkInput.trim() || undefined
                  });
                  setBannerUrlInput('');
                  setBannerTitleInput('');
                  setBannerLinkInput('');
                  setBannerUploadFileName('');
                } finally {
                  setIsSavingBanner(false);
                }
              }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              <div className="lg:col-span-7 space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 block">
                    Banner Image URL *
                  </label>
                  <input
                    type="text"
                    value={bannerUrlInput}
                    onChange={(e) => {
                      setBannerUrlInput(e.target.value);
                      if (!e.target.value.startsWith('data:')) setBannerUploadFileName('');
                    }}
                    placeholder="https://cdn.jsdelivr.net/gh/.../banner.png"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                  />
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs cursor-pointer border border-indigo-200 transition-colors">
                      {isUploadingBannerImage ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{isUploadingBannerImage ? 'Processing...' : 'Or Upload Image from Device'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setIsUploadingBannerImage(true);
                          const reader = new FileReader();
                          reader.onload = () => {
                            const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
                            if (!rawDataUrl) {
                              setIsUploadingBannerImage(false);
                              return;
                            }
                            const img = new Image();
                            img.onload = () => {
                              try {
                                const maxW = 1280;
                                const scale = img.width > maxW ? maxW / img.width : 1;
                                const canvas = document.createElement('canvas');
                                canvas.width = Math.max(1, Math.round(img.width * scale));
                                canvas.height = Math.max(1, Math.round(img.height * scale));
                                const ctx = canvas.getContext('2d');
                                if (ctx) {
                                  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                                  const compressed = canvas.toDataURL('image/jpeg', 0.78);
                                  setBannerUrlInput(compressed);
                                } else {
                                  setBannerUrlInput(rawDataUrl);
                                }
                                setBannerUploadFileName(file.name);
                              } catch {
                                setBannerUrlInput(rawDataUrl);
                                setBannerUploadFileName(file.name);
                              } finally {
                                setIsUploadingBannerImage(false);
                              }
                            };
                            img.onerror = () => {
                              setBannerUrlInput(rawDataUrl);
                              setBannerUploadFileName(file.name);
                              setIsUploadingBannerImage(false);
                            };
                            img.src = rawDataUrl;
                          };
                          reader.onerror = () => {
                            setIsUploadingBannerImage(false);
                            showToast('Could not read the selected image file.', 'error');
                          };
                          reader.readAsDataURL(file);
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {bannerUploadFileName && (
                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg truncate max-w-[220px]">
                        {bannerUploadFileName}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    For fastest loading across all devices, use a direct HTTPS image link (jsDelivr, Imgur, etc.). Uploaded images are automatically compressed.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Banner Title / Alt Label (Optional)
                    </label>
                    <input
                      type="text"
                      value={bannerTitleInput}
                      onChange={(e) => setBannerTitleInput(e.target.value)}
                      placeholder="e.g., SSC CGL 2026 New Batch"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 block">
                      Click Link URL (Optional)
                    </label>
                    <input
                      type="text"
                      value={bannerLinkInput}
                      onChange={(e) => setBannerLinkInput(e.target.value)}
                      placeholder="https://... (opens when clicked)"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSavingBanner || isUploadingBannerImage || !bannerUrlInput.trim()}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs cursor-pointer shadow-xs inline-flex items-center gap-2"
                >
                  {isSavingBanner ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <PlusCircle className="w-4 h-4" />
                  )}
                  <span>{isSavingBanner ? 'Publishing Banner...' : 'Add Banner to Top Carousel'}</span>
                </button>
              </div>

              {/* Live Preview Box */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-2">
                <span className="text-xs font-bold text-slate-700">Live Preview</span>
                <div className="relative w-full aspect-[16/9] rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 flex items-center justify-center">
                  {bannerUrlInput.trim() ? (
                    <>
                      <img
                        src={bannerUrlInput.trim()}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-35 pointer-events-none"
                      />
                      <img
                        src={bannerUrlInput.trim()}
                        alt={bannerTitleInput || 'Banner preview'}
                        referrerPolicy="no-referrer"
                        className="relative z-10 w-full h-full object-contain"
                      />
                    </>
                  ) : (
                    <div className="text-center p-6 text-slate-400 space-y-2">
                      <ImageIcon className="w-8 h-8 mx-auto opacity-60" />
                      <p className="text-xs font-medium">Paste a URL or upload an image to preview it here.</p>
                    </div>
                  )}
                </div>
                <p className="text-[11px] text-slate-500">
                  Banners auto-switch every 4.5 seconds on the Home page with full artwork preserved (no text cropping).
                </p>
              </div>
            </form>
          </div>

          {/* Current Active Banners List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Active Top Banners ({homeImageBanners.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Deleting or adding a banner updates immediately for all website visitors.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCurrentView('home')}
                className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>View on Home Page</span>
              </button>
            </div>

            {homeImageBanners.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-slate-200 p-10 text-center space-y-3">
                <ImageIcon className="w-10 h-10 text-slate-300 mx-auto" />
                <p className="text-sm font-bold text-slate-700">No top image banners active</p>
                <p className="text-xs text-slate-500">
                  Add a new banner above or restore the default 4 banners.
                </p>
                <button
                  type="button"
                  onClick={() => resetHomeImageBannersToDefaults()}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer"
                >
                  Restore Default 4 Banners
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {homeImageBanners.map((banner, idx) => (
                  <div
                    key={banner.id}
                    className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col"
                  >
                    <div className="relative w-full aspect-[16/9] bg-slate-900 overflow-hidden">
                      <img
                        src={banner.imageUrl}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover blur-xl scale-110 opacity-35 pointer-events-none"
                      />
                      <img
                        src={banner.imageUrl}
                        alt={banner.title || `Banner ${idx + 1}`}
                        referrerPolicy="no-referrer"
                        className="relative z-10 w-full h-full object-contain"
                      />
                      <span className="absolute top-2.5 left-2.5 z-20 px-2.5 py-1 rounded-full bg-slate-950/80 text-white text-[11px] font-bold">
                        Banner #{idx + 1}
                      </span>
                    </div>

                    <div className="p-3.5 flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-0.5">
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {banner.title || `Featured Banner ${idx + 1}`}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate">
                          {banner.imageUrl.startsWith('data:')
                            ? 'Uploaded from device'
                            : banner.imageUrl}
                        </p>
                        {banner.linkUrl && (
                          <a
                            href={banner.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 truncate max-w-full"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{banner.linkUrl}</span>
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={async () => {
                          await deleteHomeImageBanner(banner.id);
                        }}
                        className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-600 text-rose-700 hover:text-white border border-rose-200 font-bold text-xs inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: BOOKSBOON CATALOG (Hard Copy Gallery + E-Book/Magazine PDF + Pricing + Share Links) */}
      {activeAdminTab === 'books' && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="pb-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">
                  {editingBookId ? 'Edit Publication in BooksBoon.com' : 'Add Hard Copy Book, E-Book or Magazine to BooksBoon.com'}
                </h2>
                <p className="text-xs text-slate-500">
                  Upload Front Cover, Back Cover, up to 4 interior book pages, and full PDFs for E-Books/Magazines (5-page preview for students, full view for Admin &amp; buyers)
                </p>
              </div>
              {editingBookId && (
                <button
                  type="button"
                  onClick={resetBookForm}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Cancel Edit / Add New
                </button>
              )}
            </div>

            <form onSubmit={handleCreateBook} className="space-y-5 text-xs">
              {/* Product Format Selector */}
              <div className="space-y-1.5">
                <label className="block font-bold text-slate-800">1. Product Type / Format *</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'hardcopy', label: 'Hard Copy Only', desc: 'Printed book + gallery photos' },
                    { id: 'ebook', label: 'E-Book (PDF)', desc: '5p preview + ₹9/₹19 PDF' },
                    { id: 'magazine', label: 'Magazine (PDF)', desc: '5p preview + ₹9/₹19 PDF' },
                    { id: 'both', label: 'Hard Copy + E-Book', desc: 'Both printed & PDF edition' }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setBookProductType(opt.id as any);
                        if (opt.id === 'magazine') setBookCategory('Magazines & Periodicals');
                      }}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        bookProductType === opt.id
                          ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-500/20'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <span className={`block font-black text-xs ${bookProductType === opt.id ? 'text-indigo-800' : 'text-slate-900'}`}>
                        {opt.label}
                      </span>
                      <span className="text-[10px] text-slate-500">{opt.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Title Bilingual */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Book / E-Book / Magazine Title (English) *</label>
                  <input
                    type="text"
                    required
                    value={bookTitle}
                    onChange={(e) => setBookTitle(e.target.value)}
                    placeholder="e.g. Monthly Current Affairs Magazine / Nirvachan Loktantra"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">हिन्दी पुस्तक शीर्षक / Hindi Title</label>
                  <input
                    type="text"
                    value={bookHindiTitle}
                    onChange={(e) => setBookHindiTitle(e.target.value)}
                    placeholder="उदा. निर्वाचन लोकतंत्र का आधार / समवेदना मासिक पत्रिका"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                  />
                </div>
              </div>

              {/* Author, Category & Medium */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Author / Editor (English)</label>
                  <input
                    type="text"
                    value={bookAuthor}
                    onChange={(e) => setBookAuthor(e.target.value)}
                    placeholder="e.g. Arun Kumar Singh"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">लेखक / संपादक (हिन्दी)</label>
                  <input
                    type="text"
                    value={bookHindiAuthor}
                    onChange={(e) => setBookHindiAuthor(e.target.value)}
                    placeholder="उदा. अरुण कुमार सिंह"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Exam Category</label>
                  <select
                    value={bookCategory}
                    onChange={(e) => setBookCategory(e.target.value as ExamCategory)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold text-slate-800"
                  >
                    <option value="Teaching & UGC NET">Teaching &amp; UGC NET</option>
                    <option value="All SSC Exam">All SSC Exam</option>
                    <option value="All Bank Exam">All Bank Exam</option>
                    <option value="All Railway Exam">All Railway Exam</option>
                    <option value="All Defence Exam">All Defence Exam</option>
                    <option value="All State Exam">All State Exam</option>
                    <option value="UPSC & Civil Services">UPSC &amp; Civil Services</option>
                    <option value="Magazines & Periodicals">Magazines &amp; Periodicals</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Book Medium / भाषा</label>
                  <select
                    value={bookLanguage}
                    onChange={(e) => setBookLanguage(e.target.value as 'Hindi' | 'English' | 'Bilingual')}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-bold text-indigo-700"
                  >
                    <option value="Hindi">हिन्दी माध्यम / Hindi</option>
                    <option value="English">English Medium</option>
                    <option value="Bilingual">द्विभाषी / Bilingual</option>
                  </select>
                </div>
              </div>

              {/* Pricing, Pages & Stock */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {bookProductType !== 'ebook' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Hard Copy Price (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={bookPrice}
                      onChange={(e) => setBookPrice(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>
                )}

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">MRP / Original Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={bookOrigPrice}
                    onChange={(e) => setBookOrigPrice(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Total Pages</label>
                  <input
                    type="number"
                    min={1}
                    value={bookPages}
                    onChange={(e) => setBookPages(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>

                {bookProductType !== 'ebook' && (
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">Physical Stock Count</label>
                    <input
                      type="number"
                      min={0}
                      value={bookStock}
                      onChange={(e) => setBookStock(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                    />
                  </div>
                )}
              </div>

              {/* E-BOOK / MAGAZINE PDF UPLOAD & ADMIN PRICING SECTION */}
              {bookProductType !== 'hardcopy' && (
                <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-indigo-600" />
                        <span>E-Book / Magazine PDF &amp; Digital Pricing</span>
                      </h3>
                      <p className="text-[11px] text-indigo-700">
                        Students see only the first {bookPreviewLimit || 5} pages free. Admin sees the complete PDF. Buyers unlock full online reading + offline PDF download.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block font-bold text-slate-800">E-Book / Magazine Price (₹) *</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min={1}
                          value={bookEbookPrice}
                          onChange={(e) => setBookEbookPrice(e.target.value)}
                          placeholder="9 or 19"
                          className="w-28 px-3 py-2 rounded-xl border border-indigo-300 bg-white text-xs font-black text-indigo-900 font-mono"
                        />
                        <div className="flex flex-wrap gap-1">
                          {['9', '19', '29', '49', '99'].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setBookEbookPrice(preset)}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold cursor-pointer transition-colors ${
                                bookEbookPrice === preset
                                  ? 'bg-indigo-600 text-white'
                                  : 'bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-100'
                              }`}
                            >
                              ₹{preset}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-bold text-slate-800">Free Student Preview Limit (Pages)</label>
                      <input
                        type="number"
                        min={1}
                        max={25}
                        value={bookPreviewLimit}
                        onChange={(e) => setBookPreviewLimit(e.target.value)}
                        className="w-28 px-3 py-2 rounded-xl border border-indigo-300 bg-white text-xs font-bold font-mono"
                      />
                      <span className="text-[10px] text-slate-500 block">Default is 5 pages for students (Admin always has full access).</span>
                    </div>
                  </div>

                  {/* Upload PDF from Device OR Paste Direct URL */}
                  <div className="space-y-2">
                    <label className="block font-bold text-slate-800">Upload Complete PDF File (from Device) or Paste Direct PDF URL</label>
                    <div className="flex flex-wrap items-center gap-3">
                      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors">
                        {bookPdfUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                        <span>{bookPdfUploading ? 'Uploading PDF...' : 'Upload Complete PDF from Device'}</span>
                        <input
                          type="file"
                          accept="application/pdf,.pdf"
                          onChange={handleBookPdfFileChange}
                          className="hidden"
                        />
                      </label>

                      {bookPdfUrl && (
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-bold">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span className="truncate max-w-[220px]">{bookPdfFileName || 'PDF Attached'}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setBookPdfUrl('');
                              setBookPdfFileName('');
                            }}
                            className="text-rose-600 hover:text-rose-800 ml-1 cursor-pointer"
                            title="Remove PDF"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <input
                      type="text"
                      value={bookPdfUrl.startsWith('data:') ? '' : bookPdfUrl}
                      onChange={(e) => {
                        setBookPdfUrl(e.target.value);
                        if (!bookPdfFileName && e.target.value) setBookPdfFileName('External PDF URL');
                      }}
                      placeholder={
                        bookPdfUrl.startsWith('data:')
                          ? 'PDF file embedded directly from device (or paste an external https://...pdf URL to replace)'
                          : 'Or paste direct PDF URL (https://.../magazine.pdf)'
                      }
                      className="w-full px-3 py-2 rounded-xl border border-indigo-200 bg-white text-xs font-mono"
                    />
                  </div>
                </div>
              )}

              {/* HARD COPY & PRODUCT IMAGES GALLERY (Front Cover + Back Cover + 3–4 Additional Book Pages) */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-5">
                <div>
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-amber-600" />
                    <span>Book Images Gallery (Front Cover, Back Cover &amp; Up to 4 Inside Book Pages)</span>
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    All uploaded photos are automatically compressed for fast loading on mobile and desktop.
                  </p>
                </div>

                {/* Front Cover + Back Cover Side by Side */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Front Cover */}
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5">
                    <label className="block font-bold text-slate-800">Front Cover Page</label>
                    <input
                      type="text"
                      value={bookCoverUrl.startsWith('data:') ? '' : bookCoverUrl}
                      onChange={(e) => setBookCoverUrl(e.target.value)}
                      placeholder={bookCoverUrl.startsWith('data:') ? 'Front cover uploaded from device' : 'Paste Front Cover URL or upload below'}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                    />
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Front Cover</span>
                        <input type="file" accept="image/*" onChange={handleBookCoverFileChange} className="hidden" />
                      </label>
                      {bookCoverUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setBookCoverUrl('');
                            setBookCoverFileName('');
                          }}
                          className="text-[11px] text-rose-600 hover:underline font-semibold cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {bookCoverUrl && (
                      <div className="flex items-center gap-3 pt-1">
                        <img src={bookCoverUrl} alt="Front cover preview" className="w-16 h-20 object-cover rounded-lg border border-slate-200 shadow-xs" />
                        <span className="text-[11px] text-emerald-700 font-semibold truncate">{bookCoverFileName || 'Front cover ready'}</span>
                      </div>
                    )}
                  </div>

                  {/* Back Cover */}
                  <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5">
                    <label className="block font-bold text-slate-800">Back Cover Page (Hard Copy)</label>
                    <input
                      type="text"
                      value={bookBackCoverUrl.startsWith('data:') ? '' : bookBackCoverUrl}
                      onChange={(e) => setBookBackCoverUrl(e.target.value)}
                      placeholder={bookBackCoverUrl.startsWith('data:') ? 'Back cover uploaded from device' : 'Paste Back Cover URL or upload below'}
                      className="w-full px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                    />
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>Upload Back Cover</span>
                        <input type="file" accept="image/*" onChange={handleBookBackCoverFileChange} className="hidden" />
                      </label>
                      {bookBackCoverUrl && (
                        <button
                          type="button"
                          onClick={() => {
                            setBookBackCoverUrl('');
                            setBookBackCoverFileName('');
                          }}
                          className="text-[11px] text-rose-600 hover:underline font-semibold cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    {bookBackCoverUrl && (
                      <div className="flex items-center gap-3 pt-1">
                        <img src={bookBackCoverUrl} alt="Back cover preview" className="w-16 h-20 object-cover rounded-lg border border-slate-200 shadow-xs" />
                        <span className="text-[11px] text-emerald-700 font-semibold truncate">{bookBackCoverFileName || 'Back cover ready'}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Additional 3–4 Interior Book Pages Images */}
                <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <label className="block font-bold text-slate-800">
                        Additional Interior Book Page Photos ({bookGalleryImages.length}/4 Uploaded)
                      </label>
                      <span className="text-[11px] text-slate-500">
                        Upload 3–4 photos of index, chapter layouts, or print quality pages so buyers can inspect the book before ordering.
                      </span>
                    </div>
                    <label
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-bold text-[11px] cursor-pointer transition-colors ${
                        bookGalleryImages.length >= 4
                          ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                          : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-xs'
                      }`}
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Book Page Photos (Max 4)</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={bookGalleryImages.length >= 4}
                        onChange={handleBookGalleryFilesChange}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Optional URL paste for additional page image */}
                  {bookGalleryImages.length < 4 && (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={bookGalleryUrlInput}
                        onChange={(e) => setBookGalleryUrlInput(e.target.value)}
                        placeholder="Or paste an interior page image URL and click Add..."
                        className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-mono"
                      />
                      <button
                        type="button"
                        onClick={handleAddBookGalleryUrl}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white font-bold text-[11px] cursor-pointer"
                      >
                        Add URL
                      </button>
                    </div>
                  )}

                  {/* Uploaded Interior Page Thumbnails */}
                  {bookGalleryImages.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                      {bookGalleryImages.map((imgUrl, idx) => (
                        <div key={idx} className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50 group">
                          <img src={imgUrl} alt={`Inside Page ${idx + 1}`} className="w-full h-28 object-cover" />
                          <div className="px-2 py-1 bg-slate-900/90 text-white text-[10px] font-bold flex items-center justify-between">
                            <span>Page {idx + 1}</span>
                            <button
                              type="button"
                              onClick={() => setBookGalleryImages(prev => prev.filter((_, i) => i !== idx))}
                              className="text-rose-300 hover:text-rose-100 cursor-pointer"
                              title="Remove Page Image"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Description Bilingual */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Description (English)</label>
                  <textarea
                    rows={2}
                    value={bookDesc}
                    onChange={(e) => setBookDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">पुस्तक विवरण (हिन्दी / Hindi)</label>
                  <textarea
                    rows={2}
                    value={bookHindiDesc}
                    onChange={(e) => setBookHindiDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="submit"
                  disabled={bookPdfUploading}
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-xs disabled:opacity-60"
                >
                  {editingBookId ? 'Save Changes & Sync Live' : 'Publish to BooksBoon.com'}
                </button>
                {editingBookId && (
                  <button
                    type="button"
                    onClick={resetBookForm}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Existing BooksBoon Catalog Manager (Edit, Admin Full PDF View, Share Link, Delete) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  Manage BooksBoon Store Catalog ({booksCatalog.length} Publications)
                </h3>
                <p className="text-xs text-slate-500">
                  Edit any book to add Back Cover, 3–4 page photos, or E-Book PDF. Admins can preview the complete PDF &amp; copy direct shareable links.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={bookCatalogSearch}
                  onChange={(e) => setBookCatalogSearch(e.target.value)}
                  placeholder="Filter catalog..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs"
                />
              </div>
            </div>

            <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
              {booksCatalog
                .filter((b) => {
                  if (!bookCatalogSearch.trim()) return true;
                  const q = bookCatalogSearch.toLowerCase();
                  return (
                    b.title.toLowerCase().includes(q) ||
                    (b.hindiTitle || '').toLowerCase().includes(q) ||
                    b.author.toLowerCase().includes(q)
                  );
                })
                .map((b) => {
                  const slidesCount = getBookGallerySlides(b).length;
                  const pType = getBookProductType(b);
                  const ePrice = getBookDigitalPrice(b);
                  return (
                    <div
                      key={b.id}
                      className="p-3.5 rounded-2xl border border-slate-200 hover:border-indigo-300 bg-slate-50/60 flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-16 rounded-lg overflow-hidden shrink-0 bg-slate-900 border border-slate-200 flex items-center justify-center text-white text-[10px] font-bold">
                          {b.bannerImage ? (
                            <img src={b.bannerImage} alt={b.title} className="w-full h-full object-cover" />
                          ) : (
                            'BOOK'
                          )}
                        </div>
                        <div className="min-w-0 space-y-1">
                          <h4 className="font-bold text-xs text-slate-900 truncate">{b.title}</h4>
                          <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                            <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-800 font-bold uppercase">
                              {pType}
                            </span>
                            {pType !== 'ebook' && (
                              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-bold tabular-nums">
                                Hard Copy ₹{b.paperbackPrice}
                              </span>
                            )}
                            {(pType !== 'hardcopy' || b.pdfUrl) && (
                              <span className="px-2 py-0.5 rounded bg-indigo-100 text-indigo-800 font-bold tabular-nums">
                                Digital ₹{ePrice}
                              </span>
                            )}
                            {b.backCoverImage && (
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                                Back Cover ✓
                              </span>
                            )}
                            {slidesCount > 1 && (
                              <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-800 font-bold">
                                {slidesCount} Photos
                              </span>
                            )}
                            {b.pdfUrl && (
                              <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold">
                                Full PDF Attached ✓
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleLoadBookForEdit(b)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-indigo-500 text-slate-700 hover:text-indigo-700 text-[11px] font-bold cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>

                        {(b.pdfUrl || pType !== 'hardcopy') && (
                          <button
                            type="button"
                            onClick={() => openBookPdfReader(b)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-bold cursor-pointer"
                            title="Read Complete PDF (Admin Full Access)"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Admin Full PDF</span>
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => shareBookLink(b)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold cursor-pointer"
                          title="Copy Direct Product Share Link"
                        >
                          <Share2 className="w-3.5 h-3.5" />
                          <span>Share Link</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => deleteBookFromCatalog(b.id)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                          title="Remove from Catalog"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 8: EXAMS & SYLLABUS HUB MANAGEMENT */}
      {activeAdminTab === 'exams' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-indigo-800/40 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-wider">
                  Official Board Hub
                </span>
                <span className="text-xs text-indigo-300 font-bold">
                  {examsCategories.reduce((sum, cat) => sum + cat.exams.length, 0)} Active Examinations
                </span>
              </div>
              <h2 className="text-2xl font-black font-display tracking-tight text-white">
                Government Exams &amp; Syllabus Hub Management
              </h2>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                Add, customize, and maintain official government examinations across SSC, Railways (RRB), Banking (SBI/IBPS/RBI), Teaching, Civil Services (UPSC), Defence, and Police. Configure vacancies, eligibility, exam patterns, board insignia logos, and bilingual descriptions.
              </p>
            </div>

            {editingExamId && (
              <div className="bg-amber-400/20 border border-amber-300/40 rounded-2xl p-4 text-xs text-amber-200 flex items-center justify-between gap-3">
                <span>Editing: <strong className="text-white">{examName}</strong></span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingExamId(null);
                    setExamName('');
                    setExamHindiName('');
                    setExamFullName('');
                    setExamLogoUrl('');
                  }}
                  className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white rounded-lg font-bold"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Exam Creation & Edit Form */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
            <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {editingExamId ? `Edit Examination: ${examName}` : 'Add New Government Examination to Hub'}
                </h3>
                <p className="text-xs text-slate-500">Provide official details, syllabus highlights, and real board insignia</p>
              </div>
              <span className="text-[11px] font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
                Bilingual &amp; Real Logo Supported
              </span>
            </div>

            <form onSubmit={handleCreateOrUpdateExam} className="space-y-5 text-xs">
              {/* Category & Board Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Exam Category Section *</label>
                  <select
                    value={examFormCategory}
                    onChange={(e) => setExamFormCategory(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs bg-white font-medium"
                  >
                    {examsCategories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name} ({cat.exams.length} exams)</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Official Board / Commission Name *</label>
                  <input
                    type="text"
                    required
                    value={examOfficialBoard}
                    onChange={(e) => setExamOfficialBoard(e.target.value)}
                    placeholder="e.g. Staff Selection Commission (SSC) or Railway Recruitment Board (RRB)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              {/* Exam Name Bilingual */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Exam Short Name (English) *</label>
                  <input
                    type="text"
                    required
                    value={examName}
                    onChange={(e) => setExamName(e.target.value)}
                    placeholder="e.g. SSC CGL or RRB NTPC"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">परीक्षा का संक्षिप्त नाम (हिन्दी / Hindi)</label>
                  <input
                    type="text"
                    value={examHindiName}
                    onChange={(e) => setExamHindiName(e.target.value)}
                    placeholder="उदा. एसएससी सीजीएल या रेलवे एनटीपीसी"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20 font-bold"
                  />
                </div>
              </div>

              {/* Full Official Title */}
              <div className="space-y-1">
                <label className="block font-semibold text-slate-700">Full Official Examination Name *</label>
                <input
                  type="text"
                  required
                  value={examFullName}
                  onChange={(e) => setExamFullName(e.target.value)}
                  placeholder="e.g. Staff Selection Commission Combined Graduate Level Examination"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                />
              </div>

              {/* Logo URL & Logo Preview */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2 space-y-1">
                  <label className="block font-semibold text-slate-700">Official Logo URL (Optional, otherwise built-in real vector insignia is used)</label>
                  <input
                    type="text"
                    value={examLogoUrl}
                    onChange={(e) => setExamLogoUrl(e.target.value)}
                    placeholder="https://... or leave empty to use built-in official board vector emblem"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Board Insignia Preview</label>
                  <div className="h-10 flex items-center gap-2 px-3 bg-slate-50 rounded-xl border border-slate-200">
                    <ExamLogo 
                      examId={editingExamId || examName.toLowerCase().replace(/[^a-z0-9]/g, '-')} 
                      logoUrl={examLogoUrl || undefined}
                      size="sm"
                    />
                    <span className="text-[11px] font-bold text-slate-600 truncate">
                      {examOfficialBoard || 'Board Insignia'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Vacancies, Badge, Eligibility, Pattern */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Vacancies / Posts</label>
                  <input
                    type="text"
                    value={examVacancies}
                    onChange={(e) => setExamVacancies(e.target.value)}
                    placeholder="e.g. 17,727+ Posts"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Exam Badge</label>
                  <input
                    type="text"
                    value={examBadge}
                    onChange={(e) => setExamBadge(e.target.value)}
                    placeholder="e.g. Tier 1 & 2 • 2026"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Total Marks</label>
                  <input
                    type="text"
                    value={examTotalMarks}
                    onChange={(e) => setExamTotalMarks(e.target.value)}
                    placeholder="e.g. 200 Marks"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-amber-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Negative Marking</label>
                  <input
                    type="text"
                    value={examNegativeMarking}
                    onChange={(e) => setExamNegativeMarking(e.target.value)}
                    placeholder="e.g. -0.50 Marks"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold text-rose-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Eligibility Criteria *</label>
                  <input
                    type="text"
                    required
                    value={examEligibility}
                    onChange={(e) => setExamEligibility(e.target.value)}
                    placeholder="e.g. Graduation in any stream from recognized university"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Exam Scheme / Pattern *</label>
                  <input
                    type="text"
                    required
                    value={examPattern}
                    onChange={(e) => setExamPattern(e.target.value)}
                    placeholder="e.g. Tier 1 (CBT Prelims) + Tier 2 (CBT Mains) + Data Entry"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>

              {/* Descriptions Bilingual */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">Description &amp; Overview (English)</label>
                  <textarea
                    rows={3}
                    value={examDescription}
                    onChange={(e) => setExamDescription(e.target.value)}
                    placeholder="Comprehensive overview of exam stages, syllabus, BooksBoon study materials and mock tests..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-slate-700">विवरण व मुख्य बातें (हिन्दी / Hindi)</label>
                  <textarea
                    rows={3}
                    value={examHindiDescription}
                    onChange={(e) => setExamHindiDescription(e.target.value)}
                    placeholder="परीक्षा प्रारूप, पात्रता, बुक्सबून प्रकाशन पुस्तकें एवं अखिल भारतीय मॉक टेस्ट विवरण..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-amber-50/20"
                  />
                </div>
              </div>

              {/* High-Tech Card Live Preview */}
              <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 text-white space-y-2">
                <span className="text-[10px] font-bold text-cyan-300 uppercase tracking-widest block">
                  High-Tech HD Gradient Card Preview (Student View)
                </span>
                <div className="p-[1.5px] rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-lg max-w-sm">
                  <div className="bg-slate-950 p-4 rounded-[14.5px] space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <ExamLogo 
                          examId={editingExamId || examName.toLowerCase().replace(/[^a-z0-9]/g, '-')} 
                          logoUrl={examLogoUrl || undefined}
                          size="md"
                        />
                        <div>
                          <h4 className="font-bold text-white text-sm">{examName || 'Exam Name'}</h4>
                          <span className="text-[10px] text-slate-400 block truncate max-w-[170px]">{examOfficialBoard}</span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold">
                        {examVacancies || 'Vacancies'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-300 pt-2 border-t border-slate-800">
                      <div><span className="text-slate-500 block">Marks:</span> <strong className="text-amber-400">{examTotalMarks || '200 Marks'}</strong></div>
                      <div><span className="text-slate-500 block">Pattern:</span> <strong className="text-white truncate block">{examPattern || 'CBT 1 & 2'}</strong></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-md transition-all flex items-center gap-2"
                >
                  <Briefcase className="w-4 h-4" />
                  <span>{editingExamId ? 'Save & Update Examination' : 'Publish Examination to Hub'}</span>
                </button>

                {editingExamId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingExamId(null);
                      setExamName('');
                      setExamHindiName('');
                      setExamFullName('');
                      setExamLogoUrl('');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                  >
                    Cancel Edit
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Existing Examinations Directory with High-Tech HD Cards */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Configured Examinations Across All Boards</h3>
                <p className="text-xs text-slate-500">Edit syllabus, change board insignias, or remove obsolete exam categories</p>
              </div>

              {/* Search Filter */}
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={examSearchFilter}
                  onChange={(e) => setExamSearchFilter(e.target.value)}
                  placeholder="Filter exams by name or board..."
                  className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                />
              </div>
            </div>

            <div className="space-y-6">
              {examsCategories.map((categoryGroup) => {
                const filteredExams = categoryGroup.exams.filter(e => 
                  !examSearchFilter || 
                  e.name.toLowerCase().includes(examSearchFilter.toLowerCase()) ||
                  e.fullName.toLowerCase().includes(examSearchFilter.toLowerCase()) ||
                  (e.officialBoard && e.officialBoard.toLowerCase().includes(examSearchFilter.toLowerCase()))
                );

                if (filteredExams.length === 0) return null;

                return (
                  <div key={categoryGroup.id} className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-3 h-3 rounded-full bg-indigo-600" />
                        <h4 className="font-extrabold text-sm text-slate-900 font-display">
                          {categoryGroup.name}
                        </h4>
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-bold text-[10px] border border-indigo-200">
                          {filteredExams.length} Exams
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400 font-medium">{categoryGroup.hindiName}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {filteredExams.map((exam) => (
                        <div
                          key={exam.id}
                          className="p-[1.5px] rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 shadow-xs hover:shadow-md transition-all group"
                        >
                          <div className="bg-white rounded-[14.5px] p-4 flex flex-col justify-between h-full space-y-3">
                            <div className="space-y-2">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2.5">
                                  <ExamLogo 
                                    examId={exam.id} 
                                    logoUrl={exam.logoUrl} 
                                    size="md" 
                                  />
                                  <div>
                                    <h5 className="font-bold text-slate-900 text-xs sm:text-sm group-hover:text-indigo-600 transition-colors">
                                      {exam.name}
                                    </h5>
                                    {exam.hindiName && (
                                      <span className="text-[11px] font-semibold text-amber-700 block">
                                        {exam.hindiName}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {exam.vacancies && (
                                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold shrink-0">
                                    {exam.vacancies}
                                  </span>
                                )}
                              </div>

                              <p className="text-[11px] text-slate-500 font-medium line-clamp-1" title={exam.fullName}>
                                {exam.fullName}
                              </p>

                              <div className="bg-slate-50 rounded-xl p-2.5 text-[10px] space-y-1 text-slate-600 border border-slate-100">
                                <div><strong className="text-slate-800">Board:</strong> {exam.officialBoard || 'Official Commission'}</div>
                                <div><strong className="text-slate-800">Pattern:</strong> {exam.pattern}</div>
                                <div><strong className="text-slate-800">Total Marks:</strong> <span className="font-bold text-amber-600">{exam.totalMarks}</span> (Neg: {exam.negativeMarking || '-0.25'})</div>
                              </div>
                            </div>

                            <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                              <button
                                type="button"
                                onClick={() => handleStartEditExam(categoryGroup.id, exam)}
                                className="px-3 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Edit Details</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteExam(exam.id, exam.name)}
                                className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold cursor-pointer transition-colors"
                                title="Delete Examination"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 9: SUPABASE DATABASE INTEGRATION & LIVE SYNC */}
      {activeAdminTab === 'supabase' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm animate-fadeIn">
          <div className="pb-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">Supabase Cloud Database &amp; Real-time Reflection</h2>
              <p className="text-xs text-slate-500">Configure your Supabase credentials to automatically synchronize every update (Current Affairs, PDFs, Exams, Orders, Mock Tests) across all student devices</p>
            </div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${
              isSupabaseConfigured() ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-amber-50 text-amber-700 border-amber-300'
            }`}>
              <Database className="w-3.5 h-3.5" />
              <span>{isSupabaseConfigured() ? 'Cloud Synced' : 'Offline / Local Store'}</span>
            </div>
          </div>

          <div className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Supabase Project URL *
              </label>
              <input
                type="text"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                placeholder="https://xyzabcdefg.supabase.co"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Supabase Public Anon Key *
              </label>
              <input
                type="password"
                value={supabaseKey}
                onChange={(e) => setSupabaseKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-mono focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleTestSupabase}
                disabled={isTestingSupabase}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50 shadow-xs"
              >
                {isTestingSupabase ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Testing Connection...</span>
                  </>
                ) : (
                  <>
                    <Database className="w-3.5 h-3.5" />
                    <span>Test &amp; Save Supabase Connection</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={copySqlSchema}
                className="px-4 py-2.5 rounded-xl border border-indigo-200 bg-indigo-50/70 hover:bg-indigo-100 text-indigo-900 font-bold flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
                title="Copies complete SQL with ALTER TABLE ADD COLUMN and GRANT permissions"
              >
                {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedSql ? 'SQL Migration Copied!' : 'Copy 1-Click Fix & Schema SQL'}</span>
              </button>

              <button
                type="button"
                onClick={handleSyncAllToSupabase}
                disabled={isSyncingSupabase}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50 shadow-xs transition-all"
              >
                {isSyncingSupabase ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Syncing Everything to Cloud...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Sync All Portal Data to Supabase Now</span>
                  </>
                )}
              </button>
            </div>

            {supabaseStatusMsg && (
              <div className={`p-4 rounded-xl border text-xs font-medium ${
                supabaseStatusMsg.success 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300' 
                  : 'bg-rose-50 text-rose-800 border-rose-300'
              }`}>
                {supabaseStatusMsg.message}
              </div>
            )}

            {syncStatusMsg && (
              <div className={`p-4 rounded-xl border text-xs font-medium ${
                syncStatusMsg.success 
                  ? 'bg-indigo-50 text-indigo-900 border-indigo-300' 
                  : 'bg-rose-50 text-rose-800 border-rose-300'
              }`}>
                {syncStatusMsg.message}
              </div>
            )}

              <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-xs text-indigo-950 space-y-2.5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="font-bold text-indigo-950 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span>Use Supabase Without Firestore on booksboon.com (For All Visitors):</span>
                  </span>
                  <button
                    type="button"
                    onClick={copySupabaseEnvVars}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] flex items-center gap-1.5 cursor-pointer shrink-0"
                  >
                    {copiedEnv ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedEnv ? 'Copied Env Vars!' : 'Copy VITE_SUPABASE Env Vars'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-indigo-900 leading-relaxed">
                  Entering your URL &amp; Anon Key above saves them in this browser immediately. To make <strong>every visitor on booksboon.com</strong> automatically load Current Affairs, PDFs, Tests, Books &amp; Videos from Supabase with <strong>zero Firestore dependency</strong>, add <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code> in your Cloudflare Workers/Pages <strong>Build Environment Variables</strong> (or <code>.env</code> before running <code>npm run build</code>) and redeploy.
                </p>
              </div>

              {/* Quick SQL schema instructions */}
            <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 text-xs text-slate-600 space-y-3 mt-4">
              <span className="font-bold text-slate-800 block text-sm flex items-center gap-2">
                <Database className="w-4 h-4 text-indigo-600" />
                <span>How to Setup / Fix Supabase Tables &amp; Permissions (1-Click):</span>
              </span>
              <ol className="list-decimal list-inside space-y-2 leading-relaxed">
                <li>Click <strong>&quot;Copy 1-Click Fix &amp; Schema SQL&quot;</strong> above.</li>
                <li>Open your Supabase Project dashboard and navigate to <strong>SQL Editor</strong> (<a href="https://supabase.com/dashboard/project/_/sql" target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline font-semibold">supabase.com/dashboard/project/_/sql</a>).</li>
                <li>Paste the copied script and click <strong>&quot;RUN&quot;</strong>. This creates all tables (<code>current_affairs</code>, <code>free_pdfs</code>, <code>books</code>, <code>exams</code>, <code>test_series</code>, <code>video_lectures</code>, <code>orders</code>, <code>test_scores</code>, <code>app_settings</code>) and grants public read/write policies.</li>
                <li>Return here, click <strong>&quot;Test &amp; Save Supabase Connection&quot;</strong>, then click <strong>&quot;Sync All Portal Data to Supabase Now&quot;</strong>.</li>
              </ol>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 1: STUDENT ACADEMIC DOSSIER & TRACKING DETAILS */}
      {dossierStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto space-y-6 animate-scaleUp">
            
            {/* Modal Header */}
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white font-extrabold text-base flex items-center justify-center shadow-md">
                  {dossierStudent.avatar ? (
                    <img src={dossierStudent.avatar} alt={dossierStudent.name} className="w-full h-full rounded-2xl object-cover" />
                  ) : (
                    dossierStudent.name.substring(0, 2).toUpperCase()
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold text-slate-900 font-display">{dossierStudent.name}</h3>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">
                      {dossierStudent.subscription?.planName || 'Active Student'}
                    </span>
                  </div>
                  <p className="text-xs text-indigo-600 font-mono font-bold mt-0.5">
                    Roll Number: {dossierStudent.rollNumber || `SAM-2026-${dossierStudent.id.slice(-4)}`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setDossierStudent(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Student Info Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Contact Details</span>
                <span className="font-semibold text-slate-900 block mt-1">{dossierStudent.email}</span>
                <span className="text-slate-600 block mt-0.5 font-mono">{dossierStudent.phone}</span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Target Competitive Exam</span>
                <span className="font-semibold text-indigo-900 block mt-1">{dossierStudent.targetExam}</span>
                <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">
                  Scholarship: 100% Free (₹0 Fees)
                </span>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] font-bold text-slate-500 uppercase block">Delivery Address</span>
                <span className="text-slate-700 block mt-1 leading-snug">
                  {dossierStudent.address?.street}, {dossierStudent.address?.city}, {dossierStudent.address?.state} - {dossierStudent.address?.pinCode}
                </span>
                {dossierStudent.address?.landmark && (
                  <span className="text-[10px] text-slate-400 block mt-0.5">Landmark: {dossierStudent.address.landmark}</span>
                )}
              </div>
            </div>

            {/* CBT Test Scores History */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>CBT Mock Test Performance History ({dossierStudent.testScores?.length || 0})</span>
                </h4>
              </div>

              {(!dossierStudent.testScores || dossierStudent.testScores.length === 0) ? (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                  No CBT mock test attempts recorded for this student yet.
                </div>
              ) : (
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[10px] font-bold uppercase">
                      <tr>
                        <th className="p-2.5">Test Title</th>
                        <th className="p-2.5">Date</th>
                        <th className="p-2.5">Score</th>
                        <th className="p-2.5">Accuracy</th>
                        <th className="p-2.5">AIR Rank</th>
                        <th className="p-2.5">Percentile</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dossierStudent.testScores.map((score) => (
                        <tr key={score.id} className="hover:bg-slate-50">
                          <td className="p-2.5 font-semibold text-slate-900">{score.testTitle}</td>
                          <td className="p-2.5 text-slate-500">{score.dateAttempted}</td>
                          <td className="p-2.5 font-bold text-indigo-700">
                            {score.scoreObtained} / {score.totalMarks}
                          </td>
                          <td className="p-2.5 font-semibold text-emerald-700">
                            {score.accuracyPercentage}%
                          </td>
                          <td className="p-2.5 font-bold text-amber-700 font-mono">
                            #{score.rank}
                          </td>
                          <td className="p-2.5 text-slate-700 font-mono">
                            {score.percentile}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* BooksBoon Orders History */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Package className="w-4 h-4 text-indigo-600" />
                  <span>BooksBoon Physical Orders ({dossierStudent.orders?.length || 0})</span>
                </h4>
              </div>

              {(!dossierStudent.orders || dossierStudent.orders.length === 0) ? (
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
                  No hard copy book orders placed yet.
                </div>
              ) : (
                <div className="border border-slate-200 rounded-2xl overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[10px] font-bold uppercase">
                      <tr>
                        <th className="p-2.5">Order ID</th>
                        <th className="p-2.5">Tracking Number</th>
                        <th className="p-2.5">Items</th>
                        <th className="p-2.5">Amount</th>
                        <th className="p-2.5">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {dossierStudent.orders.map((ord) => (
                        <tr key={ord.orderId} className="hover:bg-slate-50">
                          <td className="p-2.5 font-mono font-bold text-indigo-700">{ord.orderId}</td>
                          <td className="p-2.5 text-slate-600 font-mono text-[11px]">{ord.trackingId}</td>
                          <td className="p-2.5 text-slate-800">
                            {ord.items.map(i => `${i.title} (${i.quantity})`).join(', ')}
                          </td>
                          <td className="p-2.5 font-bold text-slate-900">₹{ord.totalAmount}</td>
                          <td className="p-2.5">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              {ord.shippingStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setDossierStudent(null)}
                className="px-5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl cursor-pointer"
              >
                Close Dossier
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: EDIT STUDENT PROFILE DETAILS */}
      {editStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 font-display">Edit Student Profile</h3>
                <p className="text-xs text-slate-500">Update academic details and delivery address records</p>
              </div>
              <button
                type="button"
                onClick={() => setEditStudentModal(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudentEdit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Mobile / WhatsApp *</label>
                  <input
                    type="tel"
                    required
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Target Examination</label>
                <select
                  value={editExam}
                  onChange={(e) => setEditExam(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="UPSC Civil Services (IAS / IPS)">UPSC Civil Services (IAS / IPS)</option>
                  <option value="SSC CGL & Railway NTPC">SSC CGL & Railway NTPC</option>
                  <option value="Banking PO & Clerk (IBPS / SBI)">Banking PO & Clerk (IBPS / SBI)</option>
                  <option value="Teaching & UGC NET (Hindi Sahitya)">Teaching & UGC NET (Hindi Sahitya)</option>
                  <option value="State PSC (UPPSC, BPSC, MPPSC)">State PSC (UPPSC, BPSC, MPPSC)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Membership Plan</label>
                <select
                  value={editPlan}
                  onChange={(e) => setEditPlan(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                >
                  <option value="yearly">Yearly Elite Scholar (₹0 Free Scholarship)</option>
                  <option value="free">Free Forever Pass</option>
                  <option value="monthly">Monthly Aspirant Pro</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Street Address</label>
                <input
                  type="text"
                  value={editStreet}
                  onChange={(e) => setEditStreet(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">City / Town</label>
                  <input
                    type="text"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">State</label>
                  <input
                    type="text"
                    value={editState}
                    onChange={(e) => setEditState(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditStudentModal(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer shadow-xs"
                >
                  Save Changes
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
};
