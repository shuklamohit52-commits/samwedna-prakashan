import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  PageView, 
  AccountTab, 
  PortalMode,
  Book, 
  CartItem, 
  UserProfile, 
  DownloadedBook,
  CurrentAffairArticle,
  FreePdfResource,
  StudyMaterialItem,
  VideoLecture,
  TestSeriesExam,
  UserTestScore,
  HardCopyOrder,
  AppLanguage,
  ReadingPdfSession,
  PromoVideoBannerConfig,
  HomeImageBanner
} from '../types';
import {
  getBookUnitPrice,
  getBookDigitalPrice,
  getDigitalFormatForBook,
  getBookShareUrl
} from '../utils/bookHelpers';
import { 
  BOOKS_DATA, 
  INITIAL_USER, 
  TEST_SERIES_DATA, 
  USER_TEST_SCORES_DATA,
  DAILY_CURRENT_AFFAIRS,
  FREE_PDFS_DATA,
  STUDY_MATERIALS_DATA,
  VIDEO_LECTURES,
  INITIAL_ORDERS,
  INITIAL_STUDENTS
} from '../data/mockData';
import { ExamSubItem, ExamCategoryGroup, getExamById, getStoredExamsData, upsertExam, removeExam, saveExamsDataToStorage } from '../data/examsData';
import { 
  OrdersService, 
  TestScoresService,
  CurrentAffairsService,
  FreePdfsService,
  BooksService,
  ExamsService,
  TestSeriesService,
  VideoLecturesService,
  AppSettingsService,
  syncAllDataToSupabase,
  isSupabaseConfigured,
  getSupabaseShareMode,
  setSupabasePublicSharedFlag,
  subscribeToSupabaseChanges,
  saveSupabaseConfig,
  initSupabaseClient
} from '../services/supabase';
import { 
  auth, 
  onAuthStateChanged, 
  logOutUser, 
  persistOrderToFirestore, 
  persistTestScoreToFirestore,
  saveCurrentAffairToFirestore,
  deleteCurrentAffairFromFirestore,
  fetchCurrentAffairsFromFirestore,
  subscribeToCurrentAffairs,
  saveFreePdfToFirestore,
  deleteFreePdfFromFirestore,
  fetchFreePdfsFromFirestore,
  subscribeToFreePdfs,
  saveTestSeriesToFirestore,
  fetchTestSeriesFromFirestore,
  subscribeToTestSeries,
  saveVideoLectureToFirestore,
  fetchVideoLecturesFromFirestore,
  subscribeToVideoLectures,
  saveBookToFirestore,
  deleteBookFromFirestore,
  fetchBooksFromFirestore,
  subscribeToBooks,
  saveExamToFirestore,
  deleteExamFromFirestore,
  subscribeToExams,
  savePublicSettingToFirestore,
  subscribeToPublicSetting,
  extractTimestampMs,
  getAllUsersFromFirestore,
  getUserProfileFromFirestore,
  syncUserProfile,
  saveUserProfileToFirestore
} from '../services/firebase';

interface AppContextType {
  portalMode: PortalMode;
  setPortalMode: (mode: PortalMode) => void;
  currentView: PageView;
  setCurrentView: (view: PageView) => void;
  accountTab: AccountTab;
  setAccountTab: (tab: AccountTab) => void;
  user: UserProfile | null;
  updateUserProfile: (data: Partial<UserProfile>) => void;
  cart: CartItem[];
  addToCart: (book: Book, format?: 'Paperback' | 'E-Book' | 'Magazine') => void;
  removeFromCart: (bookId: string) => void;
  updateCartQuantity: (bookId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartSubtotal: number;
  selectedBook: Book | null;
  setSelectedBook: (book: Book | null) => void;
  
  // Selected Exam for Dedicated Exam Detail Hub
  selectedExam: ExamSubItem | null;
  setSelectedExam: (exam: ExamSubItem | null) => void;
  selectExamById: (examId: string) => void;
  examsCategories: ExamCategoryGroup[];
  addOrUpdateExam: (categoryId: string, exam: ExamSubItem) => void;
  deleteExamFromState: (examId: string) => void;

  // Institute Test Series & CBT
  testSeriesList: TestSeriesExam[];
  addTestSeries: (test: TestSeriesExam) => void;
  activeTestExam: TestSeriesExam | null;
  setActiveTestExam: (test: TestSeriesExam | null) => void;
  studentScores: UserTestScore[];
  saveStudentTestScore: (score: UserTestScore) => void;

  // Institute Current Affairs
  currentAffairs: CurrentAffairArticle[];
  selectedCaArticleId: string | null;
  setSelectedCaArticleId: (id: string | null) => void;
  addCurrentAffair: (article: CurrentAffairArticle) => void;
  updateCurrentAffair: (article: CurrentAffairArticle) => void;
  deleteCurrentAffair: (id: string) => void;
  bookmarkCurrentAffair: (id: string) => void;

  // Institute Free PDFs & Study Material
  freePdfs: FreePdfResource[];
  addFreePdf: (pdf: FreePdfResource) => void;
  deleteFreePdf: (id: string) => void;
  bookmarkPdf: (id: string) => void;
  studyMaterials: StudyMaterialItem[];
  addStudyMaterial: (item: StudyMaterialItem) => void;
  readingPdf: ReadingPdfSession | null;
  setReadingPdf: (val: ReadingPdfSession | null) => void;

  // Stubs for course brochure dialogs
  isBrochureOpen: boolean;
  setIsBrochureOpen: (open: boolean) => void;
  activeBrochureCourse: any;
  setActiveBrochureCourse: (c: any) => void;
  leadModal: { open: boolean; course: any; type: 'syllabus' | 'fees' };
  setLeadModal: (val: { open: boolean; course: any; type: 'syllabus' | 'fees' }) => void;

  // Institute Video Lectures & Front Course Promo Banner
  videoLectures: VideoLecture[];
  addVideoLecture: (lecture: VideoLecture) => void;
  activeVideo: VideoLecture | null;
  setActiveVideo: (v: VideoLecture | null) => void;
  promoVideoBanner: PromoVideoBannerConfig;
  updatePromoVideoBanner: (config: PromoVideoBannerConfig) => Promise<void>;
  homeImageBanners: HomeImageBanner[];
  addHomeImageBanner: (banner: Omit<HomeImageBanner, 'id' | 'createdAt'>) => Promise<void>;
  deleteHomeImageBanner: (id: string) => Promise<void>;
  resetHomeImageBannersToDefaults: () => Promise<void>;

  // BooksBoon Catalog & Orders
  booksCatalog: Book[];
  addBookToCatalog: (book: Book) => Promise<void>;
  updateBookInCatalog: (book: Book) => Promise<void>;
  deleteBookFromCatalog: (id: string) => Promise<void>;
  hasPurchasedBook: (bookId: string) => boolean;
  openBookPdfReader: (book: Book) => void;
  buyDigitalBookNow: (book: Book) => void;
  shareBookLink: (book: Book) => Promise<void>;
  orders: HardCopyOrder[];
  placeOrder: (order: HardCopyOrder) => Promise<HardCopyOrder>;
  updateOrderStatus: (orderId: string, status: HardCopyOrder['shippingStatus'], trackingId?: string) => Promise<void>;

  // Ebook reader & library
  readingEbook: DownloadedBook | null;
  setReadingEbook: (book: DownloadedBook | null) => void;
  downloadBookToLibrary: (book: Book) => { success: boolean; reason?: string };

  // Auth & Admin & Students Directory
  isAdmin: boolean;
  firebaseAuthEmail: string | null;
  isFirebaseAdminReady: boolean;
  isSupabaseReady: boolean;
  supabaseShareMode: 'env' | 'firestore' | 'local-only' | 'none';
  refreshSupabaseState: () => void;
  syncAllLocalContentToCloud: () => Promise<{ ok: boolean; summary: string }>;
  refreshPublicCloudData: () => Promise<void>;
  studentsList: UserProfile[];
  isRegisteredStudent: (email: string) => boolean;
  verifyStudentCredentials: (email: string, password: string) => { valid: boolean; reason?: 'not_found' | 'wrong_password' | 'admin' };
  updateStudentDetails: (studentId: string, data: Partial<UserProfile>) => void;
  loginUser: (email: string, name?: string, phone?: string, provider?: 'email' | 'google' | 'facebook', avatar?: string, targetExam?: string) => void;
  logoutUser: () => void;
  registerUser: (data: Partial<UserProfile>, planId: 'free' | 'monthly' | 'yearly', password?: string) => void;
  adminAuthenticated: boolean;
  setAdminAuthenticated: (auth: boolean) => void;

  // Global UI & Filters
  toast: { message: string; type: 'success' | 'info' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  filterCategory: string;
  setFilterCategory: (cat: string) => void;
  appLanguage: AppLanguage;
  setAppLanguage: (lang: AppLanguage) => void;
}

// Authorized Administrator Gmail Accounts
export const AUTHORIZED_ADMIN_EMAILS = [
  'shukla.mohit52@gmail.com',
  'booksboon17@gmail.com',
  'sgi181069@gmail.com',
  'spiindia181069@gmail.com',
  'archanashuklashukla58@gmail.com'
] as const;

export const DEFAULT_PROMO_VIDEO_BANNER: PromoVideoBannerConfig = {
  enabled: true,
  youtubeUrl: 'https://youtu.be/WMghJdWStUk?si=CJ-VXA7_LZOJYIvi',
  kicker: 'Edu-Teck "Phygital" Learning Initiative · Since Feb 2022',
  title: 'Books Meet Digital Mastery: Edu-Teck Phygital Education Plan',
  hindiTitle: 'एडू-टेक "फिजिटल" एजुकेशन प्लान — पुस्तकें और डिजिटल शिक्षा का संगम',
  description: 'A heartfelt, award-winning home-learning initiative founded by Mr. Nilesh Khedekar that unites printed QR-code workbooks with 24/7 animated lessons, instant test feedback, and live mentor support—helping students across India build confidence and retain up to 80% through reading, watching, and writing.',
  hindiDescription: 'श्री नीलेश खेडेकर द्वारा स्थापित और पूर्व राष्ट्रपति प्रतिभा पाटिल जी द्वारा शुभारंभ की गई यह पुरस्कार-विजेता पहल QR-कोड प्रिंटेड वर्कबुक्स को 24/7 एनिमेटेड वीडियो पाठ, डिजिटल टेस्ट और लाइव डाउट क्लासेस से जोड़कर घर बैठे आत्मविश्वासपूर्ण शिक्षा देती है।',
  highlights: [
    'Doorstep QR-Code Workbooks + 24/7 Animated Video Lessons & Unlimited Revision',
    'School Curriculum (Classes 1–10 CBSE/NCERT & State Board) + Skill & Career Courses',
    'Weekly Live Doubt Clearing, Interactive Quizzes & Multilingual Shrimad Bhagavad Gita'
  ],
  ctaLabel: 'Explore Books & Course Material',
  ctaTarget: 'product'
};

export const DEFAULT_HOME_IMAGE_BANNERS: HomeImageBanner[] = [
  {
    id: 'default-banner-main',
    imageUrl: 'https://cdn.jsdelivr.net/gh/luckymohittiwari52-oss/quiz-assets@main/images/Main.png',
    title: 'Featured Highlight Banner',
    createdAt: 1730000000001
  },
  {
    id: 'default-banner-1',
    imageUrl: 'https://cdn.jsdelivr.net/gh/luckymohittiwari52-oss/quiz-assets@main/images/file_00000000342891f8ae86f03b1450ec65.png',
    title: 'Promotional Banner 2',
    createdAt: 1730000000002
  },
  {
    id: 'default-banner-2',
    imageUrl: 'https://cdn.jsdelivr.net/gh/luckymohittiwari52-oss/quiz-assets@main/images/file_000000001484920b974ea685e99a6e3d.png',
    title: 'Promotional Banner 3',
    createdAt: 1730000000003
  },
  {
    id: 'default-banner-3',
    imageUrl: 'https://cdn.jsdelivr.net/gh/luckymohittiwari52-oss/quiz-assets@main/images/IMG-20261104-WA0000.jpg',
    title: 'Promotional Banner 4',
    createdAt: 1730000000004
  }
];

export const isAuthorizedAdmin = (email?: string | null): boolean => {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  return AUTHORIZED_ADMIN_EMAILS.some(adminEmail => adminEmail.toLowerCase() === clean);
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [portalMode, setPortalMode] = useState<PortalMode>('booksboon');
  const [currentView, setCurrentViewState] = useState<PageView>('home');
  const [accountTab, setAccountTab] = useState<AccountTab>('dashboard');

  const setCurrentView = (view: PageView) => {
    setCurrentViewState(view);
    try {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } catch {
      // ignore
    }
  };
  
  // Persisted user: defaults to null (no one is pre-logged in)
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const activeSession = localStorage.getItem('samwedna_active_session_user');
      if (activeSession) {
        const parsed = JSON.parse(activeSession);
        if (parsed && parsed.email) return parsed;
      }
      // Purge old pre-login keys so no user is automatically pre-logged in
      localStorage.removeItem('samwedna_user');
      return null;
    } catch {
      return null;
    }
  });

  // Calculate whether current user is an authorized administrator
  const isAdmin = Boolean(user && isAuthorizedAdmin(user.email));

  // Admin authentication (active only when logged in with an authorized administrator email)
  const [adminAuthenticated, setAdminAuthenticated] = useState<boolean>(() => {
    try {
      const activeSession = localStorage.getItem('samwedna_active_session_user');
      if (activeSession) {
        const parsed = JSON.parse(activeSession);
        return Boolean(parsed && isAuthorizedAdmin(parsed.email));
      }
      return false;
    } catch {
      return false;
    }
  });

  // Keep adminAuthenticated in sync with authorized administrator account
  useEffect(() => {
    if (isAdmin) {
      setAdminAuthenticated(true);
    } else {
      setAdminAuthenticated(false);
    }
  }, [isAdmin]);

  // Track actual Firebase Auth user (independent of local fallback user profile)
  const [firebaseAuthUser, setFirebaseAuthUser] = useState<{
    uid: string;
    email: string | null;
    emailVerified: boolean;
  } | null>(() =>
    auth.currentUser
      ? {
          uid: auth.currentUser.uid,
          email: auth.currentUser.email,
          emailVerified: auth.currentUser.emailVerified
        }
      : null
  );

  const firebaseAuthEmail = firebaseAuthUser?.email || null;
  const isFirebaseAdminReady = Boolean(firebaseAuthEmail && isAuthorizedAdmin(firebaseAuthEmail));
  const [isSupabaseReady, setIsSupabaseReady] = useState<boolean>(() => isSupabaseConfigured());
  const [supabaseShareMode, setSupabaseShareMode] = useState<'env' | 'firestore' | 'local-only' | 'none'>(() => getSupabaseShareMode());
  const refreshSupabaseState = () => {
    setIsSupabaseReady(isSupabaseConfigured());
    setSupabaseShareMode(getSupabaseShareMode());
  };

  // Remote cloud buffers so Firestore + Supabase + defaults merge cleanly without wiping each other
  const remoteBuffersRef = React.useRef<{
    caFirestore: CurrentAffairArticle[];
    caSupabase: CurrentAffairArticle[];
    pdfsFirestore: FreePdfResource[];
    pdfsSupabase: FreePdfResource[];
    testsFirestore: TestSeriesExam[];
    testsSupabase: TestSeriesExam[];
    videosFirestore: VideoLecture[];
    videosSupabase: VideoLecture[];
    booksFirestore: Book[];
    booksSupabase: Book[];
    examsFirestore: any[];
    examsSupabase: any[];
    deletedIds: { ca: string[]; pdfs: string[]; exams: string[]; books?: string[] };
  }>({
    caFirestore: [],
    caSupabase: [],
    pdfsFirestore: [],
    pdfsSupabase: [],
    testsFirestore: [],
    testsSupabase: [],
    videosFirestore: [],
    videosSupabase: [],
    booksFirestore: [],
    booksSupabase: [],
    examsFirestore: [],
    examsSupabase: [],
    deletedIds: (() => {
      try {
        const raw = localStorage.getItem('samwedna_deleted_ids');
        if (raw) {
          const parsed = JSON.parse(raw);
          return { ca: [], pdfs: [], exams: [], books: [], ...parsed };
        }
      } catch {
        // ignore
      }
      return { ca: [], pdfs: [], exams: [], books: [] };
    })()
  });

  const getCreationRank = (item: { id?: string; createdAt?: number | string }): number => {
    if (typeof item.createdAt === 'number' && !Number.isNaN(item.createdAt) && item.createdAt > 0) {
      return item.createdAt;
    }
    if (typeof item.createdAt === 'string') {
      const parsed = Date.parse(item.createdAt);
      if (!Number.isNaN(parsed) && parsed > 0) return parsed;
    }
    if (item.id) {
      const match = item.id.match(/-(\d{12,14})$/);
      if (match) {
        const n = Number(match[1]);
        if (!Number.isNaN(n)) return n;
      }
    }
    return 0;
  };

  const mergeAndSortDatasets = <T extends { id: string; createdAt?: number | string }>(
    defaults: T[],
    currentLocal: T[],
    supabaseItems: T[],
    firestoreItems: T[],
    deletedIds: string[]
  ): T[] => {
    const deletedSet = new Set(deletedIds);
    const defaultIds = new Set(defaults.map(d => d.id));
    const map = new Map<string, T>();

    defaults.forEach(item => {
      if (!deletedSet.has(item.id)) map.set(item.id, item);
    });

    // Preserve locally-created non-default items so admin drafts aren't lost prior to cloud sync
    currentLocal.forEach(item => {
      if (!deletedSet.has(item.id) && (!defaultIds.has(item.id) || getCreationRank(item) > 0)) {
        map.set(item.id, item);
      }
    });

    // Remote Supabase overrides local/defaults
    supabaseItems.forEach(item => {
      if (item && item.id && !deletedSet.has(item.id)) {
        map.set(item.id, item);
      }
    });

    // Remote Firestore adds items not in Supabase or newer than Supabase
    firestoreItems.forEach(item => {
      if (item && item.id && !deletedSet.has(item.id)) {
        const existing = map.get(item.id);
        const existingIsFromSupabase = supabaseItems.some(s => s.id === item.id);
        if (!existing || !existingIsFromSupabase || getCreationRank(item) > getCreationRank(existing)) {
          map.set(item.id, item);
        }
      }
    });

    const combined = Array.from(map.values());
    return combined.sort((a, b) => {
      const rankA = getCreationRank(a);
      const rankB = getCreationRank(b);
      if (rankA !== rankB) {
        return rankB - rankA;
      }
      return 0;
    });
  };

  const mergeExamCategories = (baseCategories: ExamCategoryGroup[], remoteFlatExams: any[], deletedIds: string[]): ExamCategoryGroup[] => {
    const deletedSet = new Set(deletedIds);
    const cloned: ExamCategoryGroup[] = baseCategories.map(cat => ({
      ...cat,
      exams: cat.exams.filter(ex => !deletedSet.has(ex.id))
    }));

    remoteFlatExams.forEach(raw => {
      if (!raw || !raw.id || deletedSet.has(raw.id)) return;
      const catId = raw.categoryId || raw.category || 'ssc';
      const examObj: ExamSubItem = {
        id: raw.id,
        name: raw.name,
        hindiName: raw.hindiName || undefined,
        fullName: raw.fullName || raw.name,
        officialBoard: raw.officialBoard || undefined,
        logoUrl: raw.logoUrl || undefined,
        badge: raw.badge || undefined,
        vacancies: raw.vacancies || undefined,
        eligibility: raw.eligibility || 'As per official notification',
        pattern: raw.pattern || 'CBT',
        totalMarks: raw.totalMarks || '200 Marks',
        negativeMarking: raw.negativeMarking || undefined,
        description: raw.description || '',
        hindiDescription: raw.hindiDescription || undefined,
        syllabusHighlights: raw.syllabusHighlights,
        recommendedBookIds: raw.recommendedBookIds,
        mockTestIds: raw.mockTestIds,
        freePdfIds: raw.freePdfIds,
        gradientBorder: raw.gradientBorder || 'from-blue-600 via-indigo-600 to-purple-600'
      };

      // Remove existing copy from any category before inserting updated one
      cloned.forEach(c => {
        c.exams = c.exams.filter(ex => ex.id !== examObj.id);
      });
      const targetGroup = cloned.find(c => c.id === catId) || cloned[0];
      if (targetGroup) {
        targetGroup.exams.unshift(examObj);
      }
    });

    return cloned;
  };

  const recomputeMergedState = () => {
    const buf = remoteBuffersRef.current;

    setCurrentAffairs(prev => {
      const merged = mergeAndSortDatasets(DAILY_CURRENT_AFFAIRS, prev, buf.caSupabase, buf.caFirestore, buf.deletedIds.ca);
      try { localStorage.setItem('samwedna_ca', JSON.stringify(merged)); } catch { /* ignore */ }
      return merged;
    });

    setFreePdfs(prev => {
      const merged = mergeAndSortDatasets(FREE_PDFS_DATA, prev, buf.pdfsSupabase, buf.pdfsFirestore, buf.deletedIds.pdfs);
      try { localStorage.setItem('samwedna_pdfs', JSON.stringify(merged)); } catch { /* ignore */ }
      return merged;
    });

    setTestSeriesList(prev => {
      const merged = mergeAndSortDatasets(TEST_SERIES_DATA, prev, buf.testsSupabase, buf.testsFirestore, []);
      try { localStorage.setItem('samwedna_tests', JSON.stringify(merged)); } catch { /* ignore */ }
      return merged;
    });

    setVideoLectures(prev => {
      const merged = mergeAndSortDatasets(VIDEO_LECTURES, prev, buf.videosSupabase, buf.videosFirestore, []);
      try { localStorage.setItem('samwedna_videos', JSON.stringify(merged)); } catch { /* ignore */ }
      return merged;
    });

    setBooksCatalog(prev => {
      const merged = mergeAndSortDatasets(BOOKS_DATA, prev, buf.booksSupabase, buf.booksFirestore, buf.deletedIds.books || []);
      try { localStorage.setItem('samwedna_books', JSON.stringify(merged)); } catch { /* ignore */ }
      return merged;
    });

    if (buf.examsSupabase.length > 0 || buf.examsFirestore.length > 0 || buf.deletedIds.exams.length > 0) {
      setExamsCategories(prev => {
        const merged = mergeExamCategories(prev, [...buf.examsSupabase, ...buf.examsFirestore], buf.deletedIds.exams);
        saveExamsDataToStorage(merged);
        return merged;
      });
    }
  };

  const fetchAllFromSupabase = async () => {
    const configured = isSupabaseConfigured();
    setIsSupabaseReady(configured);
    if (!configured) return;
    try {
      const [ca, pdfs, tests, videos, books, exams, deletedRemote, remoteOrders, remotePromoBanner, remoteImageBanners] = await Promise.all([
        CurrentAffairsService.fetchAll(),
        FreePdfsService.fetchAll(),
        TestSeriesService.fetchAll(),
        VideoLecturesService.fetchAll(),
        BooksService.fetchAll(),
        ExamsService.fetchAll(),
        AppSettingsService.getSetting('deleted_items'),
        OrdersService.getOrders(),
        AppSettingsService.getSetting('promo_video_banner'),
        AppSettingsService.getSetting('top_image_banners')
      ]);
      remoteBuffersRef.current.caSupabase = ca || [];
      remoteBuffersRef.current.pdfsSupabase = pdfs || [];
      remoteBuffersRef.current.testsSupabase = tests || [];
      remoteBuffersRef.current.videosSupabase = videos || [];
      remoteBuffersRef.current.booksSupabase = books || [];
      remoteBuffersRef.current.examsSupabase = exams || [];
      if (remotePromoBanner && typeof remotePromoBanner.youtubeUrl === 'string') {
        const mergedPromo: PromoVideoBannerConfig = {
          ...DEFAULT_PROMO_VIDEO_BANNER,
          ...remotePromoBanner,
          highlights: Array.isArray(remotePromoBanner.highlights) && remotePromoBanner.highlights.length > 0
            ? remotePromoBanner.highlights
            : DEFAULT_PROMO_VIDEO_BANNER.highlights
        };
        setPromoVideoBanner(mergedPromo);
        try { localStorage.setItem('samwedna_promo_video_banner', JSON.stringify(mergedPromo)); } catch { /* ignore */ }
      }
      if (remoteImageBanners && Array.isArray(remoteImageBanners.items) && (remoteImageBanners.initialized === true || remoteImageBanners.items.length > 0)) {
        const sanitized: HomeImageBanner[] = remoteImageBanners.items.filter(
          (b: any) => b && typeof b.id === 'string' && typeof b.imageUrl === 'string' && b.imageUrl.trim().length > 0
        );
        setHomeImageBanners(sanitized);
        try {
          localStorage.setItem('samwedna_top_image_banners', JSON.stringify({ items: sanitized, initialized: true }));
        } catch { /* ignore */ }
      }
      if (deletedRemote) {
        remoteBuffersRef.current.deletedIds = {
          ca: Array.from(new Set([...(remoteBuffersRef.current.deletedIds.ca || []), ...(Array.isArray(deletedRemote.ca) ? deletedRemote.ca : [])])),
          pdfs: Array.from(new Set([...(remoteBuffersRef.current.deletedIds.pdfs || []), ...(Array.isArray(deletedRemote.pdfs) ? deletedRemote.pdfs : [])])),
          exams: Array.from(new Set([...(remoteBuffersRef.current.deletedIds.exams || []), ...(Array.isArray(deletedRemote.exams) ? deletedRemote.exams : [])])),
          books: Array.from(new Set([...(remoteBuffersRef.current.deletedIds.books || []), ...(Array.isArray(deletedRemote.books) ? deletedRemote.books : [])]))
        };
        try { localStorage.setItem('samwedna_deleted_ids', JSON.stringify(remoteBuffersRef.current.deletedIds)); } catch { /* ignore */ }
      }
      if (Array.isArray(remoteOrders) && remoteOrders.length > 0) {
        setOrders(remoteOrders);
      }
      recomputeMergedState();
    } catch (err) {
      console.warn('Supabase public fetch notice:', err);
    }
  };

  const refreshPublicCloudData = async () => {
    try {
      const [ca, pdfs, tests, videos, books] = await Promise.all([
        fetchCurrentAffairsFromFirestore(),
        fetchFreePdfsFromFirestore(),
        fetchTestSeriesFromFirestore(),
        fetchVideoLecturesFromFirestore(),
        fetchBooksFromFirestore()
      ]);
      if (ca) remoteBuffersRef.current.caFirestore = ca;
      if (pdfs) remoteBuffersRef.current.pdfsFirestore = pdfs;
      if (tests) remoteBuffersRef.current.testsFirestore = tests;
      if (videos) remoteBuffersRef.current.videosFirestore = videos;
      if (books) remoteBuffersRef.current.booksFirestore = books;
      recomputeMergedState();
    } catch (err) {
      console.warn('Firestore initial fetch notice:', err);
    }
    await fetchAllFromSupabase();
  };

  // Listen to Firebase Auth state changes with remote profile synchronization
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setFirebaseAuthUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          emailVerified: firebaseUser.emailVerified
        });
        const userEmail = firebaseUser.email || '';
        const userIsAdmin = isAuthorizedAdmin(userEmail);
        
        let remoteProfile: any = null;
        try {
          remoteProfile = await getUserProfileFromFirestore(firebaseUser.uid);
        } catch (e) {
          console.warn('Could not fetch remote profile:', e);
        }

        const resolvedUser: UserProfile = {
          ...INITIAL_USER,
          id: firebaseUser.uid,
          email: userEmail,
          name: remoteProfile?.displayName || remoteProfile?.name || firebaseUser.displayName || (userEmail ? userEmail.split('@')[0] : 'Learner'),
          phone: remoteProfile?.phone || firebaseUser.phoneNumber || '+91 97929 03247',
          authProvider: firebaseUser.providerData[0]?.providerId.includes('google')
            ? 'google'
            : firebaseUser.providerData[0]?.providerId.includes('facebook')
            ? 'facebook'
            : 'email',
          avatar: remoteProfile?.photoURL || firebaseUser.photoURL || undefined,
          targetExam: remoteProfile?.targetExam || 'SSC CGL & Railway NTPC',
          rollNumber: remoteProfile?.rollNumber || `SAM-2026-${firebaseUser.uid.slice(0, 4)}`,
          isAdmin: userIsAdmin
        };

        setUser(resolvedUser);
        try {
          localStorage.setItem('samwedna_active_session_user', JSON.stringify(resolvedUser));
        } catch (e) {
          console.error(e);
        }
      } else {
        setFirebaseAuthUser(null);
      }
    });
    return () => unsubscribe();
  }, []);

  // Real-time Firestore + Supabase subscriptions for live reflections across ALL visitors (logged in or logged out)
  useEffect(() => {
    // Perform immediate one-shot fetch for fast cold-start rendering
    refreshPublicCloudData();

    const unsubCa = subscribeToCurrentAffairs((articles) => {
      remoteBuffersRef.current.caFirestore = articles || [];
      recomputeMergedState();
    });

    const unsubPdfs = subscribeToFreePdfs((pdfs) => {
      remoteBuffersRef.current.pdfsFirestore = pdfs || [];
      recomputeMergedState();
    });

    const unsubTests = subscribeToTestSeries((tests) => {
      remoteBuffersRef.current.testsFirestore = tests || [];
      recomputeMergedState();
    });

    const unsubVideos = subscribeToVideoLectures((videos) => {
      remoteBuffersRef.current.videosFirestore = videos || [];
      recomputeMergedState();
    });

    const unsubBooks = subscribeToBooks((books) => {
      remoteBuffersRef.current.booksFirestore = books || [];
      recomputeMergedState();
    });

    const unsubExams = subscribeToExams((exams) => {
      remoteBuffersRef.current.examsFirestore = exams || [];
      recomputeMergedState();
    });

    const unsubDeleted = subscribeToPublicSetting('deleted_items', (data) => {
      if (data) {
        remoteBuffersRef.current.deletedIds = {
          ca: Array.isArray(data.ca) ? data.ca : [],
          pdfs: Array.isArray(data.pdfs) ? data.pdfs : [],
          exams: Array.isArray(data.exams) ? data.exams : [],
          books: Array.isArray(data.books) ? data.books : []
        };
        try {
          localStorage.setItem('samwedna_deleted_ids', JSON.stringify(remoteBuffersRef.current.deletedIds));
        } catch { /* ignore */ }
        recomputeMergedState();
      }
    });

    const unsubPromoVideo = subscribeToPublicSetting('promo_video_banner', (data) => {
      if (data && typeof data.youtubeUrl === 'string') {
        const syncedPromo: PromoVideoBannerConfig = {
          ...DEFAULT_PROMO_VIDEO_BANNER,
          ...data,
          highlights: Array.isArray(data.highlights) && data.highlights.length > 0
            ? data.highlights
            : DEFAULT_PROMO_VIDEO_BANNER.highlights
        };
        setPromoVideoBanner(syncedPromo);
        try { localStorage.setItem('samwedna_promo_video_banner', JSON.stringify(syncedPromo)); } catch { /* ignore */ }
      }
    });

    const unsubTopBanners = subscribeToPublicSetting('top_image_banners', (data) => {
      if (data && Array.isArray(data.items) && (data.initialized === true || data.items.length > 0)) {
        const sanitized: HomeImageBanner[] = data.items.filter(
          (b: any) => b && typeof b.id === 'string' && typeof b.imageUrl === 'string' && b.imageUrl.trim().length > 0
        );
        setHomeImageBanners(sanitized);
        try {
          localStorage.setItem('samwedna_top_image_banners', JSON.stringify({ items: sanitized, initialized: true }));
        } catch { /* ignore */ }
      }
    });

    const unsubSupabasePublic = subscribeToPublicSetting('supabase', (data) => {
      if (data && typeof data.url === 'string' && typeof data.anonKey === 'string' && data.url.startsWith('https://')) {
        setSupabasePublicSharedFlag(true);
        if (!isSupabaseConfigured()) {
          saveSupabaseConfig(data.url, data.anonKey);
          initSupabaseClient(data.url, data.anonKey);
        }
        setIsSupabaseReady(true);
        setSupabaseShareMode(getSupabaseShareMode());
        fetchAllFromSupabase();
      }
    });

    const unsubSupabaseRealtime = subscribeToSupabaseChanges(() => {
      fetchAllFromSupabase();
    });

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible' && isSupabaseConfigured()) {
        fetchAllFromSupabase();
      }
    };
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    const pollInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible' && isSupabaseConfigured()) {
        fetchAllFromSupabase();
      }
    }, 25000);

    // Real Registered Users from Firestore
    getAllUsersFromFirestore().then((remoteUsers) => {
      if (remoteUsers && remoteUsers.length > 0) {
        setStudentsList(prev => {
          const map = new Map<string, UserProfile>();
          remoteUsers.forEach(u => map.set(u.email.toLowerCase(), u));
          prev.forEach(u => {
            if (!map.has(u.email.toLowerCase())) {
              map.set(u.email.toLowerCase(), u);
            }
          });
          return Array.from(map.values());
        });
      }
    }).catch(console.warn);

    return () => {
      unsubCa && unsubCa();
      unsubPdfs && unsubPdfs();
      unsubTests && unsubTests();
      unsubVideos && unsubVideos();
      unsubBooks && unsubBooks();
      unsubExams && unsubExams();
      unsubDeleted && unsubDeleted();
      unsubPromoVideo && unsubPromoVideo();
      unsubTopBanners && unsubTopBanners();
      unsubSupabasePublic && unsubSupabasePublic();
      unsubSupabaseRealtime && unsubSupabaseRealtime();
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearInterval(pollInterval);
    };
  }, []);

  // Persisted cart
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('samwedna_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Dynamic datasets with local storage persistence & sync
  const [booksCatalog, setBooksCatalog] = useState<Book[]>(() => {
    try {
      const saved = localStorage.getItem('samwedna_books');
      return saved ? JSON.parse(saved) : BOOKS_DATA;
    } catch {
      return BOOKS_DATA;
    }
  });

  const [testSeriesList, setTestSeriesList] = useState<TestSeriesExam[]>(() => {
    try {
      const saved = localStorage.getItem('samwedna_tests');
      return saved ? JSON.parse(saved) : TEST_SERIES_DATA;
    } catch {
      return TEST_SERIES_DATA;
    }
  });

  const [currentAffairs, setCurrentAffairs] = useState<CurrentAffairArticle[]>(() => {
    try {
      const saved = localStorage.getItem('samwedna_ca');
      return saved ? JSON.parse(saved) : DAILY_CURRENT_AFFAIRS;
    } catch {
      return DAILY_CURRENT_AFFAIRS;
    }
  });

  const [selectedCaArticleId, setSelectedCaArticleId] = useState<string | null>(null);

  const [freePdfs, setFreePdfs] = useState<FreePdfResource[]>(() => {
    try {
      const saved = localStorage.getItem('samwedna_pdfs');
      return saved ? JSON.parse(saved) : FREE_PDFS_DATA;
    } catch {
      return FREE_PDFS_DATA;
    }
  });

  const [studyMaterials, setStudyMaterials] = useState<StudyMaterialItem[]>(() => {
    try {
      const saved = localStorage.getItem('samwedna_materials');
      return saved ? JSON.parse(saved) : STUDY_MATERIALS_DATA;
    } catch {
      return STUDY_MATERIALS_DATA;
    }
  });

  const [videoLectures, setVideoLectures] = useState<VideoLecture[]>(() => {
    try {
      const saved = localStorage.getItem('samwedna_videos');
      return saved ? JSON.parse(saved) : VIDEO_LECTURES;
    } catch {
      return VIDEO_LECTURES;
    }
  });

  const [promoVideoBanner, setPromoVideoBanner] = useState<PromoVideoBannerConfig>(() => {
    try {
      const saved = localStorage.getItem('samwedna_promo_video_banner');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (
          parsed &&
          typeof parsed.youtubeUrl === 'string' &&
          parsed.title !== 'Complete Course Launch & Preparation Guide'
        ) {
          return { ...DEFAULT_PROMO_VIDEO_BANNER, ...parsed };
        }
      }
    } catch { /* ignore */ }
    return DEFAULT_PROMO_VIDEO_BANNER;
  });

  const [homeImageBanners, setHomeImageBanners] = useState<HomeImageBanner[]>(() => {
    try {
      const saved = localStorage.getItem('samwedna_top_image_banners');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && Array.isArray(parsed.items) && (parsed.initialized === true || parsed.items.length > 0)) {
          return parsed.items.filter(
            (b: any) => b && typeof b.id === 'string' && typeof b.imageUrl === 'string' && b.imageUrl.trim().length > 0
          );
        }
      }
    } catch { /* ignore */ }
    return DEFAULT_HOME_IMAGE_BANNERS;
  });

  const [orders, setOrders] = useState<HardCopyOrder[]>(() => {
    try {
      const saved = localStorage.getItem('booksboon_orders');
      return saved ? JSON.parse(saved) : INITIAL_ORDERS;
    } catch {
      return INITIAL_ORDERS;
    }
  });

  const [studentScores, setStudentScores] = useState<UserTestScore[]>(() => {
    try {
      const email = user?.email || 'shukla.mohit52@gmail.com';
      const saved = localStorage.getItem(`student_scores_${email}`);
      return saved ? JSON.parse(saved) : USER_TEST_SCORES_DATA;
    } catch {
      return USER_TEST_SCORES_DATA;
    }
  });

  // Students Directory for Admin Tracking & Session Persistence
  const [studentsList, setStudentsList] = useState<UserProfile[]>(() => {
    try {
      const saved = localStorage.getItem('samwedna_students');
      return saved ? JSON.parse(saved) : INITIAL_STUDENTS;
    } catch {
      return INITIAL_STUDENTS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('samwedna_students', JSON.stringify(studentsList));
    } catch (e) {
      console.error(e);
    }
  }, [studentsList]);

  const isRegisteredStudent = (email: string): boolean => {
    if (!email) return false;
    const clean = email.trim().toLowerCase();
    if (isAuthorizedAdmin(clean)) return true;
    return studentsList.some(s => s.email.toLowerCase() === clean);
  };

  // Dedicated credentials verification to prevent unverified automatic logins
  const verifyStudentCredentials = (email: string, pass: string): { valid: boolean; reason?: 'not_found' | 'wrong_password' | 'admin' } => {
    if (!email) return { valid: false, reason: 'not_found' };
    const cleanEmail = email.trim().toLowerCase();

    // Check if authorized admin
    if (isAuthorizedAdmin(cleanEmail)) {
      if (pass.length < 6) return { valid: false, reason: 'wrong_password' };
      return { valid: true, reason: 'admin' };
    }

    // Retrieve locally registered passwords
    let registeredAccounts: Record<string, string> = {
      'shukla.mohit52@gmail.com': 'samwedna2026',
      'ananya.ias2026@gmail.com': 'upsc2026',
      'rahul.ssc2026@gmail.com': 'ssccgl2026',
      'priya.patel.upsc@gmail.com': 'iasaspirant'
    };

    try {
      const stored = localStorage.getItem('samwedna_student_accounts');
      if (stored) {
        registeredAccounts = { ...registeredAccounts, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error(e);
    }

    const studentRecord = studentsList.find(s => s.email.toLowerCase() === cleanEmail);
    const hasRegisteredPassword = Boolean(registeredAccounts[cleanEmail]);

    // If neither accounts store nor students list has this email, it does NOT exist!
    if (!hasRegisteredPassword && !studentRecord) {
      return { valid: false, reason: 'not_found' };
    }

    // If password is registered, check strict match
    if (hasRegisteredPassword) {
      if (registeredAccounts[cleanEmail] !== pass) {
        return { valid: false, reason: 'wrong_password' };
      }
      return { valid: true };
    }

    // If in initial student list, accept minimum 6 chars
    if (pass.length < 6) {
      return { valid: false, reason: 'wrong_password' };
    }

    return { valid: true };
  };

  const updateStudentDetails = (studentId: string, data: Partial<UserProfile>) => {
    setStudentsList(prev => {
      const updated = prev.map(s => s.id === studentId ? { ...s, ...data } : s);
      const student = updated.find(s => s.id === studentId);
      if (student) {
        saveUserProfileToFirestore(student).catch(console.warn);
      }
      return updated;
    });
    if (user && user.id === studentId) {
      setUser(prev => prev ? { ...prev, ...data } : null);
    }
    showToast('Student record updated successfully', 'success');
  };

  const [selectedBook, setSelectedBookState] = useState<Book | null>(null);
  const handledDeepLinkBookIdRef = React.useRef<string | null>(null);

  const setSelectedBook = (book: Book | null) => {
    setSelectedBookState(book);
    try {
      const url = new URL(window.location.href);
      if (book) {
        url.searchParams.set('book', book.id);
      } else {
        url.searchParams.delete('book');
      }
      window.history.replaceState({}, '', url.toString());
    } catch {
      // ignore history errors in sandboxed iframes
    }
  };

  // Handle direct shareable product links (?book=<bookId>) on initial load & when cloud catalog arrives
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const bookIdParam = params.get('book');
      if (!bookIdParam) return;
      if (handledDeepLinkBookIdRef.current === bookIdParam) return;
      const matched = booksCatalog.find(b => b.id === bookIdParam);
      if (matched) {
        handledDeepLinkBookIdRef.current = bookIdParam;
        setCurrentViewState('product');
        setSelectedBookState(matched);
      }
    } catch {
      // ignore
    }
  }, [booksCatalog]);

  const [examsCategories, setExamsCategories] = useState<ExamCategoryGroup[]>(() => {
    return getStoredExamsData();
  });

  const [selectedExam, setSelectedExam] = useState<ExamSubItem | null>(() => {
    return getExamById('ssc-cgl') || null;
  });

  const selectExamById = (examId: string) => {
    for (const group of examsCategories) {
      const foundInState = group.exams.find(e => e.id === examId);
      if (foundInState) {
        setSelectedExam(foundInState);
        setCurrentView('exam-detail');
        return;
      }
    }
    const found = getExamById(examId);
    if (found) {
      setSelectedExam(found);
      setCurrentView('exam-detail');
    }
  };

  const addOrUpdateExam = async (categoryId: string, exam: ExamSubItem) => {
    const updated = upsertExam(categoryId, exam);
    setExamsCategories([...updated]);
    if (selectedExam && selectedExam.id === exam.id) {
      setSelectedExam(exam);
    }
    const [fbRes, sbRes] = await Promise.all([
      saveExamToFirestore(categoryId, exam),
      ExamsService.upsert({ ...exam, category: categoryId })
    ]);
    if (sbRes.success || fbRes.ok) {
      showToast(`Exam "${exam.name}" synced live across website!`, 'success');
    } else {
      const errDetail = isSupabaseConfigured()
        ? (sbRes.message || fbRes.error || 'Cloud sync failed')
        : (fbRes.error || sbRes.message || 'Configure Supabase or Firebase Admin Auth');
      showToast(`Exam "${exam.name}" saved locally only (${errDetail}).`, 'error');
    }
  };

  const deleteExamFromState = async (examId: string) => {
    const updated = removeExam(examId);
    setExamsCategories([...updated]);
    if (selectedExam && selectedExam.id === examId) {
      setSelectedExam(getExamById('ssc-cgl') || null);
    }
    if (!remoteBuffersRef.current.deletedIds.exams.includes(examId)) {
      remoteBuffersRef.current.deletedIds.exams = [...remoteBuffersRef.current.deletedIds.exams, examId];
      try { localStorage.setItem('samwedna_deleted_ids', JSON.stringify(remoteBuffersRef.current.deletedIds)); } catch { /* ignore */ }
    }
    await Promise.all([
      deleteExamFromFirestore(examId),
      ExamsService.delete(examId),
      savePublicSettingToFirestore('deleted_items', remoteBuffersRef.current.deletedIds),
      AppSettingsService.saveSetting('deleted_items', remoteBuffersRef.current.deletedIds)
    ]);
    showToast('Exam removed successfully', 'info');
  };

  const [activeTestExam, setActiveTestExam] = useState<TestSeriesExam | null>(null);
  const [readingPdf, setReadingPdf] = useState<ReadingPdfSession | null>(null);
  const [activeVideo, setActiveVideo] = useState<VideoLecture | null>(null);
  const [readingEbook, setReadingEbook] = useState<DownloadedBook | null>(null);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('All');

  // Persistent Bilingual Language Selector: 'BILINGUAL' | 'HI' | 'EN'
  const [appLanguage, setAppLanguageState] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem('samwedna_app_lang');
      return (saved as AppLanguage) || 'BILINGUAL';
    } catch {
      return 'BILINGUAL';
    }
  });

  const setAppLanguage = (lang: AppLanguage) => {
    setAppLanguageState(lang);
    try {
      localStorage.setItem('samwedna_app_lang', lang);
    } catch (e) {
      console.error(e);
    }
  };

  // Keep active user session in localStorage so user remains logged in across browser restarts
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('samwedna_active_session_user', JSON.stringify(user));
      }
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  // Keep students directory synchronized in localStorage
  useEffect(() => {
    try {
      localStorage.setItem('samwedna_students', JSON.stringify(studentsList));
    } catch (e) {
      console.error(e);
    }
  }, [studentsList]);

  useEffect(() => {
    try {
      localStorage.setItem('samwedna_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3800);
  };

  const addToCart = (book: Book, format: 'Paperback' | 'E-Book' | 'Magazine' = 'Paperback') => {
    setCart((prev) => {
      const existingIndex = prev.findIndex(item => item.book.id === book.id && item.format === format);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += 1;
        return updated;
      }
      return [...prev, { book, format, quantity: 1 }];
    });
    showToast(`Added "${book.title}" (${format}) to BooksBoon Cart!`, 'success');
  };

  const removeFromCart = (bookId: string) => {
    setCart(prev => prev.filter(item => item.book.id !== bookId));
    showToast('Item removed from cart', 'info');
  };

  const updateCartQuantity = (bookId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(bookId);
      return;
    }
    setCart(prev => prev.map(item => item.book.id === bookId ? { ...item, quantity } : item));
  };

  const clearCart = () => {
    setCart([]);
  };

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const cartSubtotal = cart.reduce((acc, item) => {
    const price = getBookUnitPrice(item.book, item.format);
    return acc + (price * item.quantity);
  }, 0);

  const hasPurchasedBook = (bookId: string): boolean => {
    if (!bookId) return false;
    if (user?.purchasedBookIds?.includes(bookId)) return true;
    // Check paid digital orders for current user email (cross-device via Supabase/Firestore orders!)
    const userEmail = user?.email?.trim().toLowerCase();
    const checkOrders = [...(orders || []), ...(user?.orders || [])];
    if (userEmail) {
      const paidDigital = checkOrders.some(
        o =>
          o.studentEmail?.trim().toLowerCase() === userEmail &&
          o.paymentStatus === 'Paid' &&
          Array.isArray(o.items) &&
          o.items.some(
            it =>
              it.bookId === bookId &&
              (it.format === 'E-Book' || it.format === 'Magazine')
          )
      );
      if (paidDigital) return true;
    }
    // Also check locally unlocked guest/student purchases in this browser
    try {
      const localUnlocked = JSON.parse(localStorage.getItem('booksboon_purchased_ebooks') || '[]');
      if (Array.isArray(localUnlocked) && localUnlocked.includes(bookId)) return true;
    } catch {
      // ignore
    }
    return false;
  };

  const openBookPdfReader = (book: Book) => {
    const purchased = hasPurchasedBook(book.id);
    const fullUnlocked = Boolean(isAdmin || purchased);
    const digitalFormat = getDigitalFormatForBook(book);
    const digitalPrice = getBookDigitalPrice(book);
    const pdfSource = book.pdfUrl || book.samplePdfUrl || '/samples/sample.pdf';

    setReadingPdf({
      title: book.title,
      author: book.author,
      url: pdfSource,
      pages: book.pages || 50,
      bookId: book.id,
      book,
      maxPreviewPages: fullUnlocked ? undefined : (book.previewPagesLimit || 5),
      isFullUnlocked: fullUnlocked,
      allowDownload: fullUnlocked,
      isAdminView: Boolean(isAdmin),
      format: digitalFormat,
      price: digitalPrice,
      fileName: book.pdfFileName || `${book.title}.pdf`
    });
  };

  const buyDigitalBookNow = (book: Book) => {
    const digitalFormat = getDigitalFormatForBook(book);
    setCart((prev) => {
      const exists = prev.some(item => item.book.id === book.id && item.format === digitalFormat);
      if (exists) return prev;
      return [...prev, { book, format: digitalFormat, quantity: 1 }];
    });
    setReadingPdf(null);
    setSelectedBook(null);
    setCurrentView('checkout');
    showToast(`Added "${book.title}" (${digitalFormat} · ₹${getBookDigitalPrice(book)}) for instant digital checkout!`, 'success');
  };

  const shareBookLink = async (book: Book) => {
    const shareUrl = getBookShareUrl(book.id);
    const shareTitle = book.hindiTitle ? `${book.title} (${book.hindiTitle})` : book.title;
    const shareText = `Check out "${shareTitle}" on BooksBoon.com (Samwedna Publications):`;

    try {
      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: shareUrl
        });
        showToast('Product link shared!', 'success');
        return;
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      showToast('Direct product link copied! Paste anywhere to share.', 'success');
    } catch {
      // Fallback copy via temporary input
      try {
        const input = document.createElement('input');
        input.value = shareUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
        showToast('Direct product link copied! Paste anywhere to share.', 'success');
      } catch {
        showToast(`Share URL: ${shareUrl}`, 'info');
      }
    }
  };

  const placeOrder = async (order: HardCopyOrder): Promise<HardCopyOrder> => {
    const created = await OrdersService.createOrder(order);
    try {
      await persistOrderToFirestore(created);
    } catch (err) {
      console.warn('Firestore order sync notice:', err);
    }
    setOrders(prev => [created, ...prev]);
    clearCart();

    // Unlock any paid E-Book or Magazine PDFs immediately for online reading & offline download
    const unlockedDigitalItems =
      created.paymentStatus === 'Paid'
        ? (created.items || []).filter(it => it.format === 'E-Book' || it.format === 'Magazine')
        : [];
    const unlockedIds = unlockedDigitalItems.map(it => it.bookId);

    if (unlockedIds.length > 0) {
      try {
        const prevLocal = JSON.parse(localStorage.getItem('booksboon_purchased_ebooks') || '[]');
        const mergedLocal = Array.from(new Set([...(Array.isArray(prevLocal) ? prevLocal : []), ...unlockedIds]));
        localStorage.setItem('booksboon_purchased_ebooks', JSON.stringify(mergedLocal));
      } catch {
        // ignore
      }
    }

    // Also attach to user orders, purchasedBookIds, and E-Library
    if (user) {
      const updatedUserOrders = [created, ...(user.orders || [])];
      const existingPurchased = user.purchasedBookIds || [];
      const updatedPurchasedIds = Array.from(new Set([...existingPurchased, ...unlockedIds]));

      const newLibraryEntries: DownloadedBook[] = [];
      unlockedDigitalItems.forEach(item => {
        const alreadyInLib = (user.library || []).some(l => l.bookId === item.bookId);
        if (!alreadyInLib) {
          const catalogBook = booksCatalog.find(b => b.id === item.bookId);
          newLibraryEntries.push({
            id: `lib_${Date.now()}_${item.bookId}`,
            bookId: item.bookId,
            title: catalogBook?.title || item.title,
            author: catalogBook?.author || 'Samwedna Editorial Board',
            downloadedAt: new Date().toISOString().split('T')[0],
            fileSize: catalogBook?.pdfUrl ? 'Full PDF Ready' : 'Digital Edition',
            totalPages: catalogBook?.pages || 100,
            lastReadPage: 1,
            category: catalogBook?.category || 'E-Book',
            coverGradient: catalogBook?.coverGradient || 'from-indigo-900 to-slate-900',
            pdfUrl: catalogBook?.pdfUrl || catalogBook?.samplePdfUrl,
            pdfFileName: catalogBook?.pdfFileName,
            format: item.format === 'Magazine' ? 'Magazine' : 'E-Book'
          });
        }
      });

      const updatedUser: UserProfile = {
        ...user,
        orders: updatedUserOrders,
        purchasedBookIds: updatedPurchasedIds,
        library: [...newLibraryEntries, ...(user.library || [])]
      };
      setUser(updatedUser);
      setStudentsList(prev =>
        prev.map(s =>
          s.email.toLowerCase() === user.email.toLowerCase()
            ? {
                ...s,
                orders: [created, ...(s.orders || [])],
                purchasedBookIds: updatedPurchasedIds,
                library: [...newLibraryEntries, ...(s.library || [])]
              }
            : s
        )
      );
      saveUserProfileToFirestore(updatedUser).catch(console.warn);
    }

    if (unlockedIds.length > 0) {
      showToast(`Payment verified! Your E-Book/Magazine PDF is unlocked for online reading & offline download.`, 'success');
    } else {
      showToast(`Order #${order.orderId} placed successfully!`, 'success');
    }
    return created;
  };

  const updateOrderStatus = async (orderId: string, status: HardCopyOrder['shippingStatus'], trackingId?: string) => {
    await OrdersService.updateOrderStatus(orderId, status, trackingId);
    setOrders(prev => prev.map(o => o.orderId === orderId ? { 
      ...o, 
      shippingStatus: status,
      ...(trackingId ? { trackingId } : {})
    } : o));
    setStudentsList(prev => prev.map(s => ({
      ...s,
      orders: s.orders?.map(o => o.orderId === orderId ? { ...o, shippingStatus: status, ...(trackingId ? { trackingId } : {}) } : o)
    })));
    showToast(`Order status updated to "${status}"`, 'info');
  };

  const saveStudentTestScore = (score: UserTestScore) => {
    const email = user?.email || 'shukla.mohit52@gmail.com';
    TestScoresService.saveScore(score, email);
    try {
      persistTestScoreToFirestore(score);
    } catch (err) {
      console.warn('Firestore test score sync notice:', err);
    }
    setStudentScores(prev => [score, ...prev]);
    if (user) {
      setUser({
        ...user,
        testScores: [score, ...(user.testScores || [])]
      });
      setStudentsList(prev => prev.map(s => s.email.toLowerCase() === user.email.toLowerCase() ? {
        ...s,
        testScores: [score, ...(s.testScores || [])]
      } : s));
    }
    showToast(`Test submitted! You scored ${score.scoreObtained}/${score.totalMarks} (AIR Rank: #${score.rank})`, 'success');
  };

  const bookmarkCurrentAffair = (id: string) => {
    if (!user) {
      showToast('Please Sign In to save articles to your Student Dashboard', 'info');
      setCurrentView('signin');
      return;
    }
    const current = user.savedCurrentAffairs || [];
    const exists = current.includes(id);
    const updated = exists ? current.filter(x => x !== id) : [...current, id];
    setUser({ ...user, savedCurrentAffairs: updated });
    showToast(exists ? 'Article removed from your saved list' : 'Article bookmarked to Student Dashboard!', 'success');
  };

  const bookmarkPdf = (id: string) => {
    if (!user) {
      showToast('Please Sign In to bookmark PDFs to your Student Dashboard', 'info');
      setCurrentView('signin');
      return;
    }
    const current = user.bookmarkedPdfs || [];
    const exists = current.includes(id);
    const updated = exists ? current.filter(x => x !== id) : [...current, id];
    setUser({ ...user, bookmarkedPdfs: updated });
    showToast(exists ? 'PDF removed from bookmarks' : 'PDF saved to your Student Library!', 'success');
  };

  // Admin creators & managers with dual Firestore + Supabase cloud synchronization
  const addCurrentAffair = async (article: CurrentAffairArticle) => {
    const enriched: CurrentAffairArticle = {
      ...article,
      createdAt: article.createdAt || Date.now()
    };
    const updated = [enriched, ...currentAffairs.filter(a => a.id !== enriched.id)];
    setCurrentAffairs(updated);
    try {
      localStorage.setItem('samwedna_ca', JSON.stringify(updated));
    } catch (e) { console.error(e); }

    const [fbRes, sbRes] = await Promise.all([
      saveCurrentAffairToFirestore(enriched),
      CurrentAffairsService.upsert(enriched)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast('Current Affairs published & synced live to ALL users and visitors!', 'success');
    } else {
      const reason = isSupabaseConfigured() ? (sbRes.message || fbRes.error) : (fbRes.error || sbRes.message);
      showToast(`Saved on this device only — NOT visible to others yet! ${reason || ''}`, 'error');
    }
  };

  const updateCurrentAffair = async (article: CurrentAffairArticle) => {
    const enriched: CurrentAffairArticle = {
      ...article,
      createdAt: article.createdAt || Date.now()
    };
    const updated = currentAffairs.map(a => a.id === enriched.id ? enriched : a);
    setCurrentAffairs(updated);
    try {
      localStorage.setItem('samwedna_ca', JSON.stringify(updated));
    } catch (e) { console.error(e); }

    const [fbRes, sbRes] = await Promise.all([
      saveCurrentAffairToFirestore(enriched),
      CurrentAffairsService.upsert(enriched)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast('Current Affairs article updated & synced live for everyone!', 'success');
    } else {
      const reason = isSupabaseConfigured() ? (sbRes.message || fbRes.error) : (fbRes.error || sbRes.message);
      showToast(`Updated locally only — NOT visible to others yet! ${reason || ''}`, 'error');
    }
  };

  const deleteCurrentAffair = async (id: string) => {
    const updated = currentAffairs.filter(a => a.id !== id);
    setCurrentAffairs(updated);
    try {
      localStorage.setItem('samwedna_ca', JSON.stringify(updated));
    } catch (e) { console.error(e); }

    if (!remoteBuffersRef.current.deletedIds.ca.includes(id)) {
      remoteBuffersRef.current.deletedIds.ca = [...remoteBuffersRef.current.deletedIds.ca, id];
      try { localStorage.setItem('samwedna_deleted_ids', JSON.stringify(remoteBuffersRef.current.deletedIds)); } catch { /* ignore */ }
    }

    const [fbRes, sbRes] = await Promise.all([
      deleteCurrentAffairFromFirestore(id),
      CurrentAffairsService.delete(id),
      savePublicSettingToFirestore('deleted_items', remoteBuffersRef.current.deletedIds),
      AppSettingsService.saveSetting('deleted_items', remoteBuffersRef.current.deletedIds)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast('Current affairs article deleted across website', 'info');
    } else {
      showToast(`Deleted locally only (${sbRes.message || fbRes.error || 'Connect Supabase or Google Admin Session to remove globally'}).`, 'error');
    }
  };

  const addFreePdf = async (pdf: FreePdfResource) => {
    const enriched: FreePdfResource = {
      ...pdf,
      createdAt: pdf.createdAt || Date.now()
    };
    const updated = [enriched, ...freePdfs.filter(p => p.id !== enriched.id)];
    setFreePdfs(updated);
    try {
      localStorage.setItem('samwedna_pdfs', JSON.stringify(updated));
    } catch (e) { console.error(e); }

    const [fbRes, sbRes] = await Promise.all([
      saveFreePdfToFirestore(enriched),
      FreePdfsService.upsert(enriched)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast('Free PDF uploaded & synced live for ALL website visitors!', 'success');
    } else {
      const reason = isSupabaseConfigured() ? (sbRes.message || fbRes.error) : (fbRes.error || sbRes.message);
      showToast(`PDF saved locally only — NOT visible to others yet! ${reason || ''}`, 'error');
    }
  };

  const deleteFreePdf = async (id: string) => {
    const updated = freePdfs.filter(p => p.id !== id);
    setFreePdfs(updated);
    try {
      localStorage.setItem('samwedna_pdfs', JSON.stringify(updated));
    } catch (e) { console.error(e); }

    if (!remoteBuffersRef.current.deletedIds.pdfs.includes(id)) {
      remoteBuffersRef.current.deletedIds.pdfs = [...remoteBuffersRef.current.deletedIds.pdfs, id];
      try { localStorage.setItem('samwedna_deleted_ids', JSON.stringify(remoteBuffersRef.current.deletedIds)); } catch { /* ignore */ }
    }

    const [fbRes, sbRes] = await Promise.all([
      deleteFreePdfFromFirestore(id),
      FreePdfsService.delete(id),
      savePublicSettingToFirestore('deleted_items', remoteBuffersRef.current.deletedIds),
      AppSettingsService.saveSetting('deleted_items', remoteBuffersRef.current.deletedIds)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast('PDF study resource deleted across website', 'info');
    } else {
      showToast(`Deleted locally only (${sbRes.message || fbRes.error || 'Connect Supabase or Google Admin Session to remove globally'}).`, 'error');
    }
  };

  const addStudyMaterial = (item: StudyMaterialItem) => {
    const updated = [item, ...studyMaterials];
    setStudyMaterials(updated);
    localStorage.setItem('samwedna_materials', JSON.stringify(updated));
    showToast('Study Material note published successfully!', 'success');
  };

  const addVideoLecture = async (lecture: VideoLecture) => {
    const enriched: VideoLecture = {
      ...lecture,
      createdAt: lecture.createdAt || Date.now()
    };
    const updated = [enriched, ...videoLectures.filter(v => v.id !== enriched.id)];
    setVideoLectures(updated);
    try {
      localStorage.setItem('samwedna_videos', JSON.stringify(updated));
    } catch (e) { console.error(e); }

    const [fbRes, sbRes] = await Promise.all([
      saveVideoLectureToFirestore(enriched),
      VideoLecturesService.upsert(enriched)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast('Video Lecture synced live for ALL website visitors!', 'success');
    } else {
      const reason = isSupabaseConfigured() ? (sbRes.message || fbRes.error) : (fbRes.error || sbRes.message);
      showToast(`Video saved locally only — NOT visible to others yet! ${reason || ''}`, 'error');
    }
  };

  const updatePromoVideoBanner = async (config: PromoVideoBannerConfig) => {
    const cleanConfig: PromoVideoBannerConfig = {
      ...DEFAULT_PROMO_VIDEO_BANNER,
      ...config,
      updatedAt: Date.now()
    };
    setPromoVideoBanner(cleanConfig);
    try {
      localStorage.setItem('samwedna_promo_video_banner', JSON.stringify(cleanConfig));
    } catch (e) { console.error(e); }

    const [fbRes, sbRes] = await Promise.all([
      savePublicSettingToFirestore('promo_video_banner', cleanConfig),
      AppSettingsService.saveSetting('promo_video_banner', cleanConfig)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast('Front Course Video Banner updated live for all visitors!', 'success');
    } else {
      showToast('Video banner updated on this browser (connect Supabase or Firebase Admin to broadcast globally).', 'info');
    }
  };

  const persistHomeImageBanners = async (nextBanners: HomeImageBanner[], successMsg: string) => {
    setHomeImageBanners(nextBanners);
    const payload = { items: nextBanners, initialized: true, updatedAt: Date.now() };
    try {
      localStorage.setItem('samwedna_top_image_banners', JSON.stringify(payload));
    } catch (e) { console.error(e); }

    const [fbRes, sbRes] = await Promise.all([
      savePublicSettingToFirestore('top_image_banners', payload),
      AppSettingsService.saveSetting('top_image_banners', payload)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast(successMsg, 'success');
    } else {
      showToast('Banners updated on this browser (connect Supabase or Firebase Admin to broadcast globally).', 'info');
    }
  };

  const addHomeImageBanner = async (banner: Omit<HomeImageBanner, 'id' | 'createdAt'>) => {
    const cleanUrl = (banner.imageUrl || '').trim();
    if (!cleanUrl) {
      showToast('Please provide a valid banner image URL or upload an image.', 'error');
      return;
    }
    const newBanner: HomeImageBanner = {
      id: `banner-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      imageUrl: cleanUrl,
      title: banner.title?.trim() || undefined,
      linkUrl: banner.linkUrl?.trim() || undefined,
      createdAt: Date.now()
    };
    const next = [...homeImageBanners, newBanner];
    await persistHomeImageBanners(next, 'New banner added & synced live for all visitors!');
  };

  const deleteHomeImageBanner = async (id: string) => {
    const next = homeImageBanners.filter(b => b.id !== id);
    await persistHomeImageBanners(next, 'Banner deleted & synced live for all visitors.');
  };

  const resetHomeImageBannersToDefaults = async () => {
    await persistHomeImageBanners(DEFAULT_HOME_IMAGE_BANNERS, 'Default 4 banners restored & synced live!');
  };

  const addTestSeries = async (test: TestSeriesExam) => {
    const enriched: TestSeriesExam = {
      ...test,
      createdAt: test.createdAt || Date.now()
    };
    const updated = [enriched, ...testSeriesList.filter(t => t.id !== enriched.id)];
    setTestSeriesList(updated);
    try {
      localStorage.setItem('samwedna_tests', JSON.stringify(updated));
    } catch (e) { console.error(e); }

    const [fbRes, sbRes] = await Promise.all([
      saveTestSeriesToFirestore(enriched),
      TestSeriesService.upsert(enriched)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast(`CBT Mock Test "${enriched.title}" synced live for everyone!`, 'success');
    } else {
      const reason = isSupabaseConfigured() ? (sbRes.message || fbRes.error) : (fbRes.error || sbRes.message);
      showToast(`Test saved locally only — NOT visible to others yet! ${reason || ''}`, 'error');
    }
  };

  const addBookToCatalog = async (book: Book) => {
    const enriched: Book = {
      ...book,
      createdAt: book.createdAt || Date.now()
    };
    const updated = [enriched, ...booksCatalog.filter(b => b.id !== enriched.id)];
    setBooksCatalog(updated);
    try {
      localStorage.setItem('samwedna_books', JSON.stringify(updated));
    } catch (e) { console.error(e); }

    const [fbRes, sbRes] = await Promise.all([
      saveBookToFirestore(enriched),
      BooksService.upsert(enriched)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast(`"${enriched.title}" synced live to BooksBoon store!`, 'success');
    } else {
      const reason = isSupabaseConfigured() ? (sbRes.message || fbRes.error) : (fbRes.error || sbRes.message);
      showToast(`Book saved locally only — NOT visible to others yet! ${reason || ''}`, 'error');
    }
  };

  const updateBookInCatalog = async (book: Book) => {
    const enriched: Book = {
      ...book,
      createdAt: book.createdAt || Date.now()
    };
    const updated = booksCatalog.map(b => (b.id === enriched.id ? enriched : b));
    setBooksCatalog(updated);
    if (selectedBook && selectedBook.id === enriched.id) {
      setSelectedBookState(enriched);
    }
    try {
      localStorage.setItem('samwedna_books', JSON.stringify(updated));
    } catch (e) { console.error(e); }

    const [fbRes, sbRes] = await Promise.all([
      saveBookToFirestore(enriched),
      BooksService.upsert(enriched)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast(`"${enriched.title}" updated & synced live across BooksBoon!`, 'success');
    } else {
      const reason = isSupabaseConfigured() ? (sbRes.message || fbRes.error) : (fbRes.error || sbRes.message);
      showToast(`Updated locally only (${reason || 'Cloud sync unavailable'}).`, 'error');
    }
  };

  const deleteBookFromCatalog = async (id: string) => {
    const updated = booksCatalog.filter(b => b.id !== id);
    setBooksCatalog(updated);
    if (selectedBook && selectedBook.id === id) {
      setSelectedBook(null);
    }
    try {
      localStorage.setItem('samwedna_books', JSON.stringify(updated));
    } catch (e) { console.error(e); }

    const currentDeletedBooks = remoteBuffersRef.current.deletedIds.books || [];
    if (!currentDeletedBooks.includes(id)) {
      remoteBuffersRef.current.deletedIds.books = [...currentDeletedBooks, id];
      try { localStorage.setItem('samwedna_deleted_ids', JSON.stringify(remoteBuffersRef.current.deletedIds)); } catch { /* ignore */ }
    }

    const [fbRes, sbRes] = await Promise.all([
      deleteBookFromFirestore(id),
      BooksService.delete(id),
      savePublicSettingToFirestore('deleted_items', remoteBuffersRef.current.deletedIds),
      AppSettingsService.saveSetting('deleted_items', remoteBuffersRef.current.deletedIds)
    ]);

    if (sbRes.success || fbRes.ok) {
      showToast('Publication removed from BooksBoon store', 'info');
    } else {
      showToast('Removed locally from catalog', 'info');
    }
  };

  const syncAllLocalContentToCloud = async (): Promise<{ ok: boolean; summary: string }> => {
    const supabaseConfigured = isSupabaseConfigured();
    setIsSupabaseReady(supabaseConfigured);

    let supabaseOk = false;
    let supabaseDetails = '';

    // 1. Sync to Supabase directly when configured (does NOT require Firestore at all!)
    if (supabaseConfigured) {
      const allExamsFlat = examsCategories.flatMap(cat =>
        cat.exams.map(exam => ({
          ...exam,
          category: cat.id
        }))
      );
      const sbRes = await syncAllDataToSupabase({
        orders,
        currentAffairs,
        freePdfs,
        videoLectures,
        books: booksCatalog,
        exams: allExamsFlat,
        testSeries: testSeriesList
      });
      await AppSettingsService.saveSetting('deleted_items', remoteBuffersRef.current.deletedIds);
      supabaseOk = sbRes.success;
      supabaseDetails = sbRes.details;
    }

    // 2. Also sync to Firestore if Firebase Admin is signed in (optional when Supabase succeeds)
    let firestoreSyncedCount = 0;
    const firestoreErrors: string[] = [];

    if (isFirebaseAdminReady || !supabaseConfigured) {
      for (const art of currentAffairs) {
        const res = await saveCurrentAffairToFirestore({
          ...art,
          createdAt: art.createdAt || extractTimestampMs(art) || Date.now()
        });
        if (res.ok) firestoreSyncedCount++;
        else if (res.error && !firestoreErrors.includes(res.error)) firestoreErrors.push(res.error);
      }
      for (const pdf of freePdfs) {
        const res = await saveFreePdfToFirestore({
          ...pdf,
          createdAt: pdf.createdAt || extractTimestampMs(pdf) || Date.now()
        });
        if (res.ok) firestoreSyncedCount++;
        else if (res.error && !firestoreErrors.includes(res.error)) firestoreErrors.push(res.error);
      }
      for (const test of testSeriesList) {
        const res = await saveTestSeriesToFirestore({
          ...test,
          createdAt: test.createdAt || extractTimestampMs(test) || Date.now()
        });
        if (res.ok) firestoreSyncedCount++;
        else if (res.error && !firestoreErrors.includes(res.error)) firestoreErrors.push(res.error);
      }
      for (const vid of videoLectures) {
        const res = await saveVideoLectureToFirestore({
          ...vid,
          createdAt: vid.createdAt || extractTimestampMs(vid) || Date.now()
        });
        if (res.ok) firestoreSyncedCount++;
        else if (res.error && !firestoreErrors.includes(res.error)) firestoreErrors.push(res.error);
      }
      for (const book of booksCatalog) {
        const res = await saveBookToFirestore({
          ...book,
          createdAt: book.createdAt || extractTimestampMs(book) || Date.now()
        });
        if (res.ok) firestoreSyncedCount++;
        else if (res.error && !firestoreErrors.includes(res.error)) firestoreErrors.push(res.error);
      }
    }

    if (supabaseOk && firestoreSyncedCount > 0) {
      return {
        ok: true,
        summary: `Synced live to both Supabase (${supabaseDetails}) & Firestore (${firestoreSyncedCount} items)!`
      };
    }

    if (supabaseOk) {
      return {
        ok: true,
        summary: `Synced live to Supabase for all visitors (${supabaseDetails})`
      };
    }

    if (firestoreSyncedCount > 0) {
      return {
        ok: true,
        summary: `Synced ${firestoreSyncedCount} items live to Firebase cloud for all visitors${firestoreErrors.length > 0 ? ` (${firestoreErrors[0]})` : '!'}`
      };
    }

    if (supabaseConfigured && !supabaseOk) {
      return {
        ok: false,
        summary: `Supabase sync error: ${supabaseDetails}`
      };
    }

    return {
      ok: false,
      summary: firestoreErrors[0] || 'Configure Supabase in the "Supabase Database" tab (no Firebase rules needed) or sign in with an authorized Firebase project owner account.'
    };
  };

  const downloadBookToLibrary = (book: Book): { success: boolean; reason?: string } => {
    if (!user) {
      showToast('Please Sign In to download PDF study material', 'error');
      setCurrentView('signin');
      return { success: false, reason: 'auth_required' };
    }

    const alreadyDownloaded = user.library.some(b => b.bookId === book.id);
    if (alreadyDownloaded) {
      showToast(`"${book.title}" is already in your Student Library!`, 'info');
      setCurrentView('account');
      setAccountTab('library');
      return { success: true };
    }

    const newDownload: DownloadedBook = {
      id: `lib_${Date.now()}`,
      bookId: book.id,
      title: book.title,
      author: book.author,
      downloadedAt: new Date().toISOString().split('T')[0],
      fileSize: `${(Math.random() * 15 + 10).toFixed(1)} MB`,
      totalPages: book.pages,
      lastReadPage: 1,
      category: book.category,
      coverGradient: book.coverGradient
    };

    setUser({
      ...user,
      library: [newDownload, ...user.library]
    });

    showToast(`"${book.title}" saved to your Student Library!`, 'success');
    return { success: true };
  };

  const loginUser = (
    email: string, 
    name?: string, 
    phone?: string, 
    provider: 'email' | 'google' | 'facebook' = 'email',
    avatar?: string,
    targetExam?: string
  ) => {
    const defaultRoll = `SAM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const userIsAdmin = isAuthorizedAdmin(email);

    // Auto-resolve realistic administrator names if not passed
    let resolvedName = name;
    if (!resolvedName) {
      const cleanEmail = email.toLowerCase().trim();
      if (cleanEmail === 'shukla.mohit52@gmail.com') {
        resolvedName = 'Mohit Shukla';
      } else if (cleanEmail === 'booksboon17@gmail.com') {
        resolvedName = 'BooksBoon Administrator';
      } else if (cleanEmail === 'sgi181069@gmail.com') {
        resolvedName = 'Samwedna Institute Administrator';
      } else if (cleanEmail === 'spiindia181069@gmail.com') {
        resolvedName = 'Samwedna Prakashan Administrator';
      } else if (cleanEmail === 'archanashuklashukla58@gmail.com') {
        resolvedName = 'Archana Shukla';
      } else {
        resolvedName = email.split('@')[0].toUpperCase() || 'Learner';
      }
    }

    // Check if student exists in persistent students directory
    const existingStudent = studentsList.find(s => s.email.toLowerCase() === email.trim().toLowerCase());
    const loggedInUser: UserProfile = existingStudent ? {
      ...existingStudent,
      name: name || existingStudent.name || resolvedName,
      phone: phone || existingStudent.phone || '+91 97929 03247',
      authProvider: provider,
      avatar: avatar || existingStudent.avatar || undefined,
      isAdmin: userIsAdmin
    } : {
      ...INITIAL_USER,
      id: `std_${Date.now()}`,
      email: email.trim(),
      name: resolvedName,
      phone: phone || '+91 97929 03247',
      authProvider: provider,
      avatar: avatar || undefined,
      rollNumber: defaultRoll,
      targetExam: targetExam || 'SSC CGL & Railway NTPC',
      isAdmin: userIsAdmin
    };

    setUser(loggedInUser);
    try {
      localStorage.setItem('samwedna_active_session_user', JSON.stringify(loggedInUser));
    } catch (e) {
      console.error(e);
    }
    if (userIsAdmin) {
      setAdminAuthenticated(true);
      showToast(`Welcome Administrator, ${loggedInUser.name}! Admin console unlocked.`, 'success');
    } else {
      showToast(`Welcome back, ${loggedInUser.name}! (${provider === 'google' ? 'Google / Gmail' : (provider === 'facebook' ? 'Facebook' : 'Email')} verified)`, 'success');
    }
    setCurrentView('student-dashboard');
    setAccountTab('dashboard');
  };

  const logoutUser = async () => {
    try {
      await logOutUser();
    } catch (e) {
      console.warn('Firebase logout notice:', e);
    }
    setUser(null);
    setAdminAuthenticated(false);
    try {
      localStorage.removeItem('samwedna_active_session_user');
      localStorage.removeItem('samwedna_user');
      localStorage.removeItem('samwedna_admin_auth');
    } catch (e) {
      console.error(e);
    }
    showToast('You have been logged out successfully', 'info');
    setCurrentView('home');
  };

  const updateUserProfile = (data: Partial<UserProfile>) => {
    if (user) {
      const updated = { ...user, ...data };
      setUser(updated);
      try {
        localStorage.setItem('samwedna_active_session_user', JSON.stringify(updated));
      } catch (e) {
        console.error(e);
      }
      setStudentsList(prev => prev.map(s => s.id === user.id ? { ...s, ...data } : s));
      showToast('Profile updated successfully!', 'success');
    }
  };

  const registerUser = (data: Partial<UserProfile>, planId: 'free' | 'monthly' | 'yearly', password?: string) => {
    const planNameMap = {
      free: 'Student Free Pass',
      monthly: 'Monthly Aspirant Pro',
      yearly: 'Yearly Elite Scholar'
    };

    const userEmail = (data.email || 'student@samwedna.org').trim().toLowerCase();

    // Persist registered credentials for login verification
    if (password) {
      try {
        let accounts: Record<string, string> = {};
        const stored = localStorage.getItem('samwedna_student_accounts');
        if (stored) {
          accounts = JSON.parse(stored);
        }
        accounts[userEmail] = password;
        localStorage.setItem('samwedna_student_accounts', JSON.stringify(accounts));
      } catch (e) {
        console.error(e);
      }
    }

    const newUser: UserProfile = {
      id: `std_${Date.now()}`,
      rollNumber: `SAM-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      name: data.name || 'New Aspirant',
      email: userEmail,
      phone: data.phone || '+91 97929 03247',
      address: data.address || {
        street: 'Main Road',
        city: 'New Delhi',
        state: 'Delhi',
        pinCode: '110001',
        landmark: 'Near Metro Station'
      },
      targetExam: data.targetExam || 'SSC CGL & Railway NTPC',
      subscription: {
        planId,
        planName: planNameMap[planId],
        startDate: new Date().toISOString().split('T')[0],
        expiryDate: planId === 'yearly' ? '2027-10-14' : (planId === 'monthly' ? '2026-11-14' : '2099-12-31'),
        status: 'Active'
      },
      library: INITIAL_USER.library.slice(0, 1),
      savedCurrentAffairs: ['ca-2026-10-14-01'],
      bookmarkedPdfs: ['pdf-01', 'pdf-02'],
      testScores: USER_TEST_SCORES_DATA.slice(0, 2),
      orders: INITIAL_ORDERS,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
    };

    setUser(newUser);
    try {
      localStorage.setItem('samwedna_active_session_user', JSON.stringify(newUser));
    } catch (e) {
      console.error(e);
    }
    setStudentsList(prev => {
      const filtered = prev.filter(s => s.email.toLowerCase() !== newUser.email.toLowerCase());
      return [newUser, ...filtered];
    });

    // Sync new student profile to Firestore
    syncUserProfile(
      auth.currentUser || ({ uid: newUser.id, email: newUser.email, displayName: newUser.name } as any),
      'email',
      { displayName: newUser.name, phone: newUser.phone, targetExam: newUser.targetExam }
    ).catch(console.warn);
    saveUserProfileToFirestore(newUser).catch(console.warn);

    showToast(`Welcome to Samwedna! Your Student ID is ${newUser.rollNumber}`, 'success');
    setCurrentView('student-dashboard');
    setAccountTab('dashboard');
  };

  return (
    <AppContext.Provider
      value={{
        portalMode,
        setPortalMode,
        currentView,
        setCurrentView,
        accountTab,
        setAccountTab,
        user,
        updateUserProfile,
        cart,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        cartCount,
        cartSubtotal,
        selectedBook,
        setSelectedBook,

        // Selected Exam for Dedicated Exam Hub
        selectedExam,
        setSelectedExam,
        selectExamById,
        examsCategories,
        addOrUpdateExam,
        deleteExamFromState,

        // Test Series & CBT
        testSeriesList,
        addTestSeries,
        activeTestExam,
        setActiveTestExam,
        studentScores,
        saveStudentTestScore,

        // Current Affairs
        currentAffairs,
        selectedCaArticleId,
        setSelectedCaArticleId,
        addCurrentAffair,
        updateCurrentAffair,
        deleteCurrentAffair,
        bookmarkCurrentAffair,

        // PDFs & Study Material
        freePdfs,
        addFreePdf,
        deleteFreePdf,
        bookmarkPdf,
        studyMaterials,
        addStudyMaterial,
        readingPdf,
        setReadingPdf,

        // Brochure stubs
        isBrochureOpen: false,
        setIsBrochureOpen: () => {},
        activeBrochureCourse: null,
        setActiveBrochureCourse: () => {},
        leadModal: { open: false, course: null, type: 'syllabus' },
        setLeadModal: () => {},

        // Video Lectures & Front Promo Banner
        videoLectures,
        addVideoLecture,
        activeVideo,
        setActiveVideo,
        promoVideoBanner,
        updatePromoVideoBanner,
        homeImageBanners,
        addHomeImageBanner,
        deleteHomeImageBanner,
        resetHomeImageBannersToDefaults,

        // BooksBoon
        booksCatalog,
        addBookToCatalog,
        updateBookInCatalog,
        deleteBookFromCatalog,
        hasPurchasedBook,
        openBookPdfReader,
        buyDigitalBookNow,
        shareBookLink,
        orders,
        placeOrder,
        updateOrderStatus,

        // Library & Ebook
        readingEbook,
        setReadingEbook,
        downloadBookToLibrary,

        // Auth & Admin & Students Directory
        isAdmin,
        firebaseAuthEmail,
        isFirebaseAdminReady,
        isSupabaseReady,
        supabaseShareMode,
        refreshSupabaseState,
        syncAllLocalContentToCloud,
        refreshPublicCloudData,
        studentsList,
        isRegisteredStudent,
        verifyStudentCredentials,
        updateStudentDetails,
        loginUser,
        logoutUser,
        registerUser,
        adminAuthenticated,
        setAdminAuthenticated,

        // UI
        toast,
        showToast,
        searchQuery,
        setSearchQuery,
        filterCategory,
        setFilterCategory,
        appLanguage,
        setAppLanguage
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
