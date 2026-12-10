'use client';

import { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'en' | 'id' | 'de';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// Translation data
const translations = {
  en: {
    // Header
    'header.home': 'Home',
    'header.trending': 'Trending',
    'header.subscriptions': 'Subscriptions',
    'header.search.placeholder': 'Search videos...',
    'header.guide': 'Guide',
    'header.upload': 'Upload',
    'header.profile': 'Profile',
    'header.achievements': 'Achievements',
    'header.settings': 'Settings',
    'header.signOut': 'Sign Out',
    'header.signIn': 'Sign In',
    'header.guideTitle': 'How to upload videos',
    
    // Main page
    'home.latestVideos': 'Latest Videos',
    'home.trendingVideos': 'Trending Videos',
    'home.subscriptions': 'Your Subscriptions',
    'home.videos': 'videos',
    'home.trendingCount': 'trending videos',
    'home.subscriptionCount': 'videos from subscriptions',
    'home.noVideos': 'No videos yet. Be the first to upload and share your content!',
    'home.noTrending': 'No trending videos yet. Upload and get likes to trend!',
    'home.noSubscriptions': '🎯 Explore videos and follow creators you like!',
    
    // Auth Modal
    'auth.welcome': 'Welcome to VideoShare',
    'auth.signIn': 'Sign In',
    'auth.signUp': 'Sign Up',
    'auth.emailOrUsername': 'Email or Username',
    'auth.email': 'Email',
    'auth.username': 'Username',
    'auth.displayName': 'Display Name',
    'auth.bio': 'Bio (Optional)',
    'auth.bioPlaceholder': 'Tell us about yourself...',
    'auth.emailPlaceholder': 'Enter your email',
    'auth.usernamePlaceholder': 'Choose a username',
    'auth.displayNamePlaceholder': 'Your display name',
    'auth.identifierPlaceholder': 'Enter your email or username',
    'auth.signingIn': 'Signing In...',
    'auth.creatingAccount': 'Creating Account...',
    'auth.createAccount': 'Create Account',
    
    // Upload Modal
    'upload.title': 'Upload Video',
    'upload.uploadFile': 'Upload File',
    'upload.youtubeUrl': 'YouTube URL',
    'upload.selectVideo': 'Select video to upload',
    'upload.dropVideo': 'Drop video here',
    'upload.dragDrop': 'Drag and drop or click to browse',
    'upload.supportedFormats': 'Supports MP4, WebM, AVI, MOV (max 100MB)',
    'upload.processing': 'Processing video...',
    'upload.videoTitle': 'Video Title',
    'upload.videoTitlePlaceholder': 'Enter your video title',
    'upload.description': 'Description',
    'upload.descriptionPlaceholder': 'Tell viewers about your video...',
    'upload.videoUrl': 'Video URL',
    'upload.videoUrlPlaceholder': 'https://youtube.com/watch?v=... or https://youtu.be/...',
    'upload.urlHelp': 'Paste a YouTube video URL (youtube.com/watch or youtu.be)',
    'upload.validUrl': 'Valid video URL detected',
    'upload.uploading': 'Uploading video...',
    'upload.uploadProgress': 'Uploading...',
    'upload.cancel': 'Cancel',
    'upload.uploadVideo': 'Upload Video',
    'upload.uploadFromUrl': 'Upload from URL',
    'upload.loginRequired': 'You must be logged in to upload videos.',
    
    // Upload Checklist
    'upload.checklist.title': 'Processing Your Video',
    'upload.checklist.subtitle': 'Please wait while we prepare your content',
    'upload.checklist.processing': 'Processing video file',
    'upload.checklist.thumbnail': 'Generating thumbnail',
    'upload.checklist.optimizing': 'Optimizing quality',
    'upload.checklist.publishing': 'Publishing video',
    'upload.checklist.complete': 'Upload complete!',
    'upload.checklist.progress': 'Progress',
    
    // Settings
    'settings.title': 'Settings',
    'settings.profile': 'Profile',
    'settings.account': 'Account',
    'settings.notifications': 'Notifications',
    'settings.privacy': 'Privacy',
    'settings.about': 'About',
    'settings.language': 'Language',
    'settings.profileInfo': 'Profile Information',
    'settings.changeBanner': 'Change Banner',
    'settings.bannerInfo': 'JPG, PNG, or GIF. Max size 10MB. Recommended: 1584x396 pixels',
    'settings.bannerUpload': 'Upload Banner',
    'settings.removeBanner': 'Remove Banner',
    'settings.changeAvatar': 'Change Avatar',
    'settings.avatarHelp': 'JPG, PNG, or GIF. Max size 5MB.',
    'settings.displayName': 'Display Name',
    'settings.location': 'Location',
    'settings.website': 'Website',
    'settings.bio': 'Bio',
    'settings.bioHelp': 'characters',
    'settings.saveChanges': 'Save Changes',
    'settings.saving': 'Saving...',
    'settings.accountInfo': 'Account Information',
    'settings.cannotChange': 'Cannot be changed',
    'settings.changePassword': 'Change Password',
    'settings.currentPassword': 'Current Password',
    'settings.newPassword': 'New Password',
    'settings.confirmPassword': 'Confirm New Password',
    'settings.updatePassword': 'Update Password',
    'settings.updating': 'Updating...',
    'settings.notificationPrefs': 'Notification Preferences',
    'settings.emailNotifications': 'Email Notifications',
    'settings.emailNotificationsDesc': 'Receive notifications via email',
    'settings.activityNotifications': 'Activity Notifications',
    'settings.newSubscribers': 'New Subscribers',
    'settings.newSubscribersDesc': 'When someone subscribes to your channel',
    'settings.newComments': 'New Comments',
    'settings.newCommentsDesc': 'When someone comments on your videos',
    'settings.newLikes': 'New Likes',
    'settings.newLikesDesc': 'When someone likes your videos',
    'settings.videoProcessing': 'Video Processing',
    'settings.videoProcessingDesc': 'When your uploaded videos are ready',
    'settings.saveNotifications': 'Save Notification Settings',
    'settings.privacySettings': 'Privacy Settings',
    'settings.publicProfile': 'Public Profile',
    'settings.publicProfileDesc': 'Allow others to view your profile',
    'settings.showSubscriptions': 'Show Subscriptions',
    'settings.showSubscriptionsDesc': 'Display your subscriptions publicly',
    'settings.showLikedVideos': 'Show Liked Videos',
    'settings.showLikedVideosDesc': 'Display your liked videos publicly',
    'settings.savePrivacy': 'Save Privacy Settings',
    'settings.aboutVideoShare': 'About VideoShare',
    'settings.platformFeatures': 'Platform Features',
    'settings.coreFeatures': 'Core Features',
    'settings.advancedFeatures': 'Advanced Features',
    'settings.techStack': 'Technology Stack',
    'settings.accessDenied': 'Access Denied',
    'settings.pleaseSignIn': 'Please sign in to access settings.',
    'settings.loadingSettings': 'Loading settings...',
    'settings.profileSaved': 'Profile updated successfully!',
    'settings.passwordSaved': 'Password updated successfully!',
    'settings.passwordMismatch': 'New passwords do not match',
    'settings.passwordTooShort': 'Password must be at least 6 characters long',
    'settings.errorProfile': 'Failed to update profile',
    'settings.errorPassword': 'Failed to update password',
    'settings.errorLoading': 'Failed to load user data',
    
    // Language names
    'language.english': 'English',
    'language.indonesian': 'Indonesian',
    'language.german': 'German',
    
    // Common
    'common.loading': 'Loading...',
    'common.error': 'Error',
    'common.success': 'Success',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.edit': 'Edit',
    'common.search': 'Search',
    'common.upload': 'Upload',
    'common.download': 'Download',
    'common.share': 'Share',
    'common.like': 'Like',
    'common.unlike': 'Unlike',
    'common.subscribe': 'Subscribe',
    'common.unsubscribe': 'Unsubscribe',
    'common.views': 'views',
    'common.likes': 'likes',
    'common.comments': 'comments',
    'common.subscribers': 'subscribers',
    'common.required': 'required',
    'common.optional': 'optional',
    
    // Scroll to top
    'scrollToTop': 'Back to top',
    'scrollProgress': 'Scroll progress',
    
    // Share functionality
    'share.copyLink': 'Copy link',
    'share.linkCopied': 'Link copied to clipboard!',
    'share.linkCopiedDesc': 'Video link has been copied and ready to share',
    'share.copyFailed': 'Failed to copy link',
    'share.copyFailedDesc': 'Please try again or manually copy the URL',
    'share.shareVideo': 'Share this video',
    
    // YouTube labels
    'youtube.label': 'YouTube',
    'youtube.originalVideo': 'Original on YouTube',
    'youtube.linkVideo': 'YouTube Link',
    'youtube.watchOn': 'Watch on YouTube',
    
    // YouTube labels
    'youtube.label': 'YouTube',
    'youtube.originalVideo': 'Original on YouTube',
    'youtube.linkVideo': 'YouTube Link',
    'youtube.watchOn': 'Watch on YouTube',
  },
  
  id: {
    // Header
    'header.home': 'Beranda',
    'header.trending': 'Trending',
    'header.subscriptions': 'Langganan',
    'header.search.placeholder': 'Cari video...',
    'header.guide': 'Panduan',
    'header.upload': 'Unggah',
    'header.profile': 'Profil',
    'header.achievements': 'Pencapaian',
    'header.settings': 'Pengaturan',
    'header.signOut': 'Keluar',
    'header.signIn': 'Masuk',
    'header.guideTitle': 'Cara mengunggah video',
    
    // Main page
    'home.latestVideos': 'Video Terbaru',
    'home.trendingVideos': 'Video Trending',
    'home.subscriptions': 'Langganan Anda',
    'home.videos': 'video',
    'home.trendingCount': 'video trending',
    'home.subscriptionCount': 'video dari langganan',
    'home.noVideos': 'Belum ada video. Jadilah yang pertama mengunggah dan berbagi konten!',
    'home.noTrending': 'Belum ada video trending. Unggah dan dapatkan like untuk trending!',
    'home.noSubscriptions': '🎯 Jelajahi video dan ikuti kreator yang Anda suka!',
    
    // Auth Modal
    'auth.welcome': 'Selamat Datang di VideoShare',
    'auth.signIn': 'Masuk',
    'auth.signUp': 'Daftar',
    'auth.emailOrUsername': 'Email atau Username',
    'auth.email': 'Email',
    'auth.username': 'Username',
    'auth.displayName': 'Nama Tampilan',
    'auth.bio': 'Bio (Opsional)',
    'auth.bioPlaceholder': 'Ceritakan tentang diri Anda...',
    'auth.emailPlaceholder': 'Masukkan email Anda',
    'auth.usernamePlaceholder': 'Pilih username',
    'auth.displayNamePlaceholder': 'Nama tampilan Anda',
    'auth.identifierPlaceholder': 'Masukkan email atau username Anda',
    'auth.signingIn': 'Sedang Masuk...',
    'auth.creatingAccount': 'Membuat Akun...',
    'auth.createAccount': 'Buat Akun',
    
    // Upload Modal
    'upload.title': 'Unggah Video',
    'upload.uploadFile': 'Unggah File',
    'upload.youtubeUrl': 'URL YouTube',
    'upload.selectVideo': 'Pilih video untuk diunggah',
    'upload.dropVideo': 'Jatuhkan video di sini',
    'upload.dragDrop': 'Seret dan jatuhkan atau klik untuk menelusuri',
    'upload.supportedFormats': 'Mendukung MP4, WebM, AVI, MOV (maks 100MB)',
    'upload.processing': 'Memproses video...',
    'upload.videoTitle': 'Judul Video',
    'upload.videoTitlePlaceholder': 'Masukkan judul video Anda',
    'upload.description': 'Deskripsi',
    'upload.descriptionPlaceholder': 'Ceritakan kepada penonton tentang video Anda...',
    'upload.videoUrl': 'URL Video',
    'upload.videoUrlPlaceholder': 'https://youtube.com/watch?v=... atau https://youtu.be/...',
    'upload.urlHelp': 'Tempel URL video YouTube (youtube.com/watch atau youtu.be)',
    'upload.validUrl': 'URL video yang valid terdeteksi',
    'upload.uploading': 'Mengunggah video...',
    'upload.uploadProgress': 'Mengunggah...',
    'upload.cancel': 'Batal',
    'upload.uploadVideo': 'Unggah Video',
    'upload.uploadFromUrl': 'Unggah dari URL',
    'upload.loginRequired': 'Anda harus masuk untuk mengunggah video.',
    
    // Upload Checklist
    'upload.checklist.title': 'Memproses Video Anda',
    'upload.checklist.subtitle': 'Mohon tunggu sementara kami menyiapkan konten',
    'upload.checklist.processing': 'Memproses file video',
    'upload.checklist.thumbnail': 'Membuat thumbnail',
    'upload.checklist.optimizing': 'Mengoptimalkan kualitas',
    'upload.checklist.publishing': 'Mempublikasikan video',
    'upload.checklist.complete': 'Upload selesai!',
    'upload.checklist.progress': 'Progres',
    
    // Settings
    'settings.title': 'Pengaturan',
    'settings.profile': 'Profil',
    'settings.account': 'Akun',
    'settings.notifications': 'Notifikasi',
    'settings.privacy': 'Privasi',
    'settings.about': 'Tentang',
    'settings.language': 'Bahasa',
    'settings.profileInfo': 'Informasi Profil',
    'settings.changeBanner': 'Ubah Banner',
    'settings.bannerInfo': 'JPG, PNG, atau GIF. Ukuran maks 10MB. Rekomendasi: 1584x396 piksel',
    'settings.bannerUpload': 'Upload Banner',
    'settings.removeBanner': 'Hapus Banner',
    'settings.changeAvatar': 'Ubah Avatar',
    'settings.avatarHelp': 'JPG, PNG, atau GIF. Ukuran maks 5MB.',
    'settings.displayName': 'Nama Tampilan',
    'settings.location': 'Lokasi',
    'settings.website': 'Website',
    'settings.bio': 'Bio',
    'settings.bioHelp': 'karakter',
    'settings.saveChanges': 'Simpan Perubahan',
    'settings.saving': 'Menyimpan...',
    'settings.accountInfo': 'Informasi Akun',
    'settings.cannotChange': 'Tidak dapat diubah',
    'settings.changePassword': 'Ubah Password',
    'settings.currentPassword': 'Password Saat Ini',
    'settings.newPassword': 'Password Baru',
    'settings.confirmPassword': 'Konfirmasi Password Baru',
    'settings.updatePassword': 'Perbarui Password',
    'settings.updating': 'Memperbarui...',
    'settings.notificationPrefs': 'Preferensi Notifikasi',
    'settings.emailNotifications': 'Notifikasi Email',
    'settings.emailNotificationsDesc': 'Terima notifikasi melalui email',
    'settings.activityNotifications': 'Notifikasi Aktivitas',
    'settings.newSubscribers': 'Pelanggan Baru',
    'settings.newSubscribersDesc': 'Ketika seseorang berlangganan channel Anda',
    'settings.newComments': 'Komentar Baru',
    'settings.newCommentsDesc': 'Ketika seseorang mengomentari video Anda',
    'settings.newLikes': 'Like Baru',
    'settings.newLikesDesc': 'Ketika seseorang menyukai video Anda',
    'settings.videoProcessing': 'Pemrosesan Video',
    'settings.videoProcessingDesc': 'Ketika video yang Anda unggah siap',
    'settings.saveNotifications': 'Simpan Pengaturan Notifikasi',
    'settings.privacySettings': 'Pengaturan Privasi',
    'settings.publicProfile': 'Profil Publik',
    'settings.publicProfileDesc': 'Izinkan orang lain melihat profil Anda',
    'settings.showSubscriptions': 'Tampilkan Langganan',
    'settings.showSubscriptionsDesc': 'Tampilkan langganan Anda secara publik',
    'settings.showLikedVideos': 'Tampilkan Video yang Disukai',
    'settings.showLikedVideosDesc': 'Tampilkan video yang Anda sukai secara publik',
    'settings.savePrivacy': 'Simpan Pengaturan Privasi',
    'settings.aboutVideoShare': 'Tentang VideoShare',
    'settings.platformFeatures': 'Fitur Platform',
    'settings.coreFeatures': 'Fitur Inti',
    'settings.advancedFeatures': 'Fitur Lanjutan',
    'settings.techStack': 'Stack Teknologi',
    'settings.accessDenied': 'Akses Ditolak',
    'settings.pleaseSignIn': 'Silakan masuk untuk mengakses pengaturan.',
    'settings.loadingSettings': 'Memuat pengaturan...',
    'settings.profileSaved': 'Profil berhasil diperbarui!',
    'settings.passwordSaved': 'Password berhasil diperbarui!',
    'settings.passwordMismatch': 'Password baru tidak cocok',
    'settings.passwordTooShort': 'Password harus minimal 6 karakter',
    'settings.errorProfile': 'Gagal memperbarui profil',
    'settings.errorPassword': 'Gagal memperbarui password',
    'settings.errorLoading': 'Gagal memuat data pengguna',
    
    // Language names
    'language.english': 'English',
    'language.indonesian': 'Bahasa Indonesia',
    'language.german': 'Deutsch',
    
    // Common
    'common.loading': 'Memuat...',
    'common.error': 'Error',
    'common.success': 'Berhasil',
    'common.save': 'Simpan',
    'common.cancel': 'Batal',
    'common.delete': 'Hapus',
    'common.edit': 'Edit',
    'common.search': 'Cari',
    'common.upload': 'Unggah',
    'common.download': 'Unduh',
    'common.share': 'Bagikan',
    'common.like': 'Suka',
    'common.unlike': 'Batal Suka',
    'common.subscribe': 'Berlangganan',
    'common.unsubscribe': 'Berhenti Berlangganan',
    'common.views': 'tayangan',
    'common.likes': 'suka',
    'common.comments': 'komentar',
    'common.subscribers': 'pelanggan',
    'common.required': 'wajib',
    'common.optional': 'opsional',
    
    // Scroll to top
    'scrollToTop': 'Kembali ke atas',
    'scrollProgress': 'Progres scroll',
    
    // Share functionality
    'share.copyLink': 'Salin tautan',
    'share.linkCopied': 'Tautan disalin ke clipboard!',
    'share.linkCopiedDesc': 'Tautan video telah disalin dan siap dibagikan',
    'share.copyFailed': 'Gagal menyalin tautan',
    'share.copyFailedDesc': 'Silakan coba lagi atau salin URL secara manual',
    'share.shareVideo': 'Bagikan video ini',
    
    // YouTube labels
    'youtube.label': 'YouTube',
    'youtube.originalVideo': 'Asli di YouTube',
    'youtube.linkVideo': 'Link YouTube',
    'youtube.watchOn': 'Tonton di YouTube',
  },
  
  de: {
    // Header
    'header.home': 'Startseite',
    'header.trending': 'Trends',
    'header.subscriptions': 'Abonnements',
    'header.search.placeholder': 'Videos suchen...',
    'header.guide': 'Anleitung',
    'header.upload': 'Hochladen',
    'header.profile': 'Profil',
    'header.achievements': 'Erfolge',
    'header.settings': 'Einstellungen',
    'header.signOut': 'Abmelden',
    'header.signIn': 'Anmelden',
    'header.guideTitle': 'So laden Sie Videos hoch',
    
    // Main page
    'home.latestVideos': 'Neueste Videos',
    'home.trendingVideos': 'Trending Videos',
    'home.subscriptions': 'Ihre Abonnements',
    'home.videos': 'Videos',
    'home.trendingCount': 'Trending Videos',
    'home.subscriptionCount': 'Videos von Abonnements',
    'home.noVideos': 'Noch keine Videos. Seien Sie der Erste, der Inhalte hochlädt und teilt!',
    'home.noTrending': 'Noch keine Trending Videos. Laden Sie hoch und erhalten Sie Likes für Trends!',
    'home.noSubscriptions': '🎯 Entdecken Sie Videos und folgen Sie Creators, die Ihnen gefallen!',
    
    // Auth Modal
    'auth.welcome': 'Willkommen bei VideoShare',
    'auth.signIn': 'Anmelden',
    'auth.signUp': 'Registrieren',
    'auth.emailOrUsername': 'E-Mail oder Benutzername',
    'auth.email': 'E-Mail',
    'auth.username': 'Benutzername',
    'auth.displayName': 'Anzeigename',
    'auth.bio': 'Bio (Optional)',
    'auth.bioPlaceholder': 'Erzählen Sie uns von sich...',
    'auth.emailPlaceholder': 'Geben Sie Ihre E-Mail ein',
    'auth.usernamePlaceholder': 'Wählen Sie einen Benutzernamen',
    'auth.displayNamePlaceholder': 'Ihr Anzeigename',
    'auth.identifierPlaceholder': 'Geben Sie Ihre E-Mail oder Ihren Benutzernamen ein',
    'auth.signingIn': 'Anmelden...',
    'auth.creatingAccount': 'Konto wird erstellt...',
    'auth.createAccount': 'Konto erstellen',
    
    // Upload Modal
    'upload.title': 'Video hochladen',
    'upload.uploadFile': 'Datei hochladen',
    'upload.youtubeUrl': 'YouTube URL',
    'upload.selectVideo': 'Video zum Hochladen auswählen',
    'upload.dropVideo': 'Video hier ablegen',
    'upload.dragDrop': 'Ziehen und Ablegen oder Klicken zum Durchsuchen',
    'upload.supportedFormats': 'Unterstützt MP4, WebM, AVI, MOV (max. 100MB)',
    'upload.processing': 'Video wird verarbeitet...',
    'upload.videoTitle': 'Video Titel',
    'upload.videoTitlePlaceholder': 'Geben Sie Ihren Video-Titel ein',
    'upload.description': 'Beschreibung',
    'upload.descriptionPlaceholder': 'Erzählen Sie den Zuschauern von Ihrem Video...',
    'upload.videoUrl': 'Video URL',
    'upload.videoUrlPlaceholder': 'https://youtube.com/watch?v=... oder https://youtu.be/...',
    'upload.urlHelp': 'Fügen Sie eine YouTube Video URL ein (youtube.com/watch oder youtu.be)',
    'upload.validUrl': 'Gültige Video URL erkannt',
    'upload.uploading': 'Video wird hochgeladen...',
    'upload.uploadProgress': 'Hochladen...',
    'upload.cancel': 'Abbrechen',
    'upload.uploadVideo': 'Video hochladen',
    'upload.uploadFromUrl': 'Von URL hochladen',
    'upload.loginRequired': 'Sie müssen angemeldet sein, um Videos hochzuladen.',
    
    // Upload Checklist
    'upload.checklist.title': 'Ihr Video wird verarbeitet',
    'upload.checklist.subtitle': 'Bitte warten Sie, während wir Ihren Inhalt vorbereiten',
    'upload.checklist.processing': 'Video-Datei wird verarbeitet',
    'upload.checklist.thumbnail': 'Thumbnail wird generiert',
    'upload.checklist.optimizing': 'Qualität wird optimiert',
    'upload.checklist.publishing': 'Video wird veröffentlicht',
    'upload.checklist.complete': 'Upload abgeschlossen!',
    'upload.checklist.progress': 'Fortschritt',
    
    // Settings
    'settings.title': 'Einstellungen',
    'settings.profile': 'Profil',
    'settings.account': 'Konto',
    'settings.notifications': 'Benachrichtigungen',
    'settings.privacy': 'Datenschutz',
    'settings.about': 'Über',
    'settings.language': 'Sprache',
    'settings.profileInfo': 'Profilinformationen',
    'settings.changeBanner': 'Banner ändern',
    'settings.bannerInfo': 'JPG, PNG oder GIF. Max. 10MB. Empfohlen: 1584x396 Pixel',
    'settings.bannerUpload': 'Banner hochladen',
    'settings.removeBanner': 'Banner entfernen',
    'settings.changeAvatar': 'Avatar ändern',
    'settings.avatarHelp': 'JPG, PNG oder GIF. Max. Größe 5MB.',
    'settings.displayName': 'Anzeigename',
    'settings.location': 'Standort',
    'settings.website': 'Website',
    'settings.bio': 'Bio',
    'settings.bioHelp': 'Zeichen',
    'settings.saveChanges': 'Änderungen speichern',
    'settings.saving': 'Speichern...',
    'settings.accountInfo': 'Kontoinformationen',
    'settings.cannotChange': 'Kann nicht geändert werden',
    'settings.changePassword': 'Passwort ändern',
    'settings.currentPassword': 'Aktuelles Passwort',
    'settings.newPassword': 'Neues Passwort',
    'settings.confirmPassword': 'Neues Passwort bestätigen',
    'settings.updatePassword': 'Passwort aktualisieren',
    'settings.updating': 'Aktualisieren...',
    'settings.notificationPrefs': 'Benachrichtigungseinstellungen',
    'settings.emailNotifications': 'E-Mail-Benachrichtigungen',
    'settings.emailNotificationsDesc': 'Benachrichtigungen per E-Mail erhalten',
    'settings.activityNotifications': 'Aktivitätsbenachrichtigungen',
    'settings.newSubscribers': 'Neue Abonnenten',
    'settings.newSubscribersDesc': 'Wenn jemand Ihren Kanal abonniert',
    'settings.newComments': 'Neue Kommentare',
    'settings.newCommentsDesc': 'Wenn jemand Ihre Videos kommentiert',
    'settings.newLikes': 'Neue Likes',
    'settings.newLikesDesc': 'Wenn jemand Ihre Videos mag',
    'settings.videoProcessing': 'Video-Verarbeitung',
    'settings.videoProcessingDesc': 'Wenn Ihre hochgeladenen Videos bereit sind',
    'settings.saveNotifications': 'Benachrichtigungseinstellungen speichern',
    'settings.privacySettings': 'Datenschutzeinstellungen',
    'settings.publicProfile': 'Öffentliches Profil',
    'settings.publicProfileDesc': 'Anderen erlauben, Ihr Profil zu sehen',
    'settings.showSubscriptions': 'Abonnements anzeigen',
    'settings.showSubscriptionsDesc': 'Ihre Abonnements öffentlich anzeigen',
    'settings.showLikedVideos': 'Gelikte Videos anzeigen',
    'settings.showLikedVideosDesc': 'Ihre gelikten Videos öffentlich anzeigen',
    'settings.savePrivacy': 'Datenschutzeinstellungen speichern',
    'settings.aboutVideoShare': 'Über VideoShare',
    'settings.platformFeatures': 'Plattform-Features',
    'settings.coreFeatures': 'Kern-Features',
    'settings.advancedFeatures': 'Erweiterte Features',
    'settings.techStack': 'Technologie-Stack',
    'settings.accessDenied': 'Zugriff verweigert',
    'settings.pleaseSignIn': 'Bitte melden Sie sich an, um auf die Einstellungen zuzugreifen.',
    'settings.loadingSettings': 'Einstellungen werden geladen...',
    'settings.profileSaved': 'Profil erfolgreich aktualisiert!',
    'settings.passwordSaved': 'Passwort erfolgreich aktualisiert!',
    'settings.passwordMismatch': 'Neue Passwörter stimmen nicht überein',
    'settings.passwordTooShort': 'Passwort muss mindestens 6 Zeichen lang sein',
    'settings.errorProfile': 'Profil konnte nicht aktualisiert werden',
    'settings.errorPassword': 'Passwort konnte nicht aktualisiert werden',
    'settings.errorLoading': 'Benutzerdaten konnten nicht geladen werden',
    
    // Language names
    'language.english': 'English',
    'language.indonesian': 'Bahasa Indonesia',
    'language.german': 'Deutsch',
    
    // Common
    'common.loading': 'Laden...',
    'common.error': 'Fehler',
    'common.success': 'Erfolg',
    'common.save': 'Speichern',
    'common.cancel': 'Abbrechen',
    'common.delete': 'Löschen',
    'common.edit': 'Bearbeiten',
    'common.search': 'Suchen',
    'common.upload': 'Hochladen',
    'common.download': 'Herunterladen',
    'common.share': 'Teilen',
    'common.like': 'Gefällt mir',
    'common.unlike': 'Gefällt mir nicht mehr',
    'common.subscribe': 'Abonnieren',
    'common.unsubscribe': 'Abonnement kündigen',
    'common.views': 'Aufrufe',
    'common.likes': 'Likes',
    'common.comments': 'Kommentare',
    'common.subscribers': 'Abonnenten',
    'common.required': 'erforderlich',
    'common.optional': 'optional',
    
    // Scroll to top
    'scrollToTop': 'Nach oben',
    'scrollProgress': 'Scroll-Fortschritt',
    
    // Share functionality
    'share.copyLink': 'Link kopieren',
    'share.linkCopied': 'Link in Zwischenablage kopiert!',
    'share.linkCopiedDesc': 'Video-Link wurde kopiert und ist bereit zum Teilen',
    'share.copyFailed': 'Link kopieren fehlgeschlagen',
    'share.copyFailedDesc': 'Bitte versuchen Sie es erneut oder kopieren Sie die URL manuell',
    'share.shareVideo': 'Dieses Video teilen',
    
    // YouTube labels
    'youtube.label': 'YouTube',
    'youtube.originalVideo': 'Original auf YouTube',
    'youtube.linkVideo': 'YouTube Link',
    'youtube.watchOn': 'Auf YouTube ansehen',
  }
};

interface LanguageProviderProps {
  children: React.ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps): JSX.Element {
  const [language, setLanguageState] = useState<Language>('en');

  useEffect(() => {
    // Load language preference from localStorage
    const savedLanguage = localStorage.getItem('language') as Language;
    if (savedLanguage && ['en', 'id', 'de'].includes(savedLanguage)) {
      setLanguageState(savedLanguage);
    } else {
      // Try to detect browser language
      const browserLang = navigator.language.split('-')[0];
      if (['en', 'id', 'de'].includes(browserLang)) {
        setLanguageState(browserLang as Language);
      }
    }
  }, []);

  const setLanguage = (lang: Language): void => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    const langTranslations = translations[language] as Record<string, string>;
    let translation = langTranslations[key] || key;
    
    // Replace parameters if provided
    if (params) {
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        translation = translation.replace(`{{${paramKey}}}`, String(paramValue));
      });
    }
    
    return translation;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}