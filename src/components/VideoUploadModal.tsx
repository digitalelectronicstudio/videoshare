'use client';

import { useState, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { UploadCompletionChecklist } from './UploadCompletionChecklist';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  Loader2, 
  Upload, 
  Film, 
  Clock, 
  FileVideo,
  X,
  Link,
  Globe,
  ExternalLink,
  CheckCircle,
  PlayCircle
} from 'lucide-react';

const uploadSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
});

const urlSchema = z.object({
  videoUrl: z.string().url('Please enter a valid video URL'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
});

type UploadFormData = z.infer<typeof uploadSchema>;
type UrlFormData = z.infer<typeof urlSchema>;

interface VideoFile {
  file: File;
  url: string;
  duration: number;
  thumbnail: string;
}

interface VideoUrl {
  url: string;
  title: string;
  isValid: boolean;
}

interface VideoUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: () => void;
  currentUser: {
    id: string;
    username: string;
    displayName: string;
  } | null;
}

export function VideoUploadModal({ 
  isOpen, 
  onClose, 
  onUploadSuccess, 
  currentUser 
}: VideoUploadModalProps): JSX.Element {
  const [activeTab, setActiveTab] = useState<string>('file');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [error, setError] = useState<string>('');
  const [videoFile, setVideoFile] = useState<VideoFile | null>(null);
  const [videoUrl, setVideoUrl] = useState<VideoUrl | null>(null);
  const [isDragOver, setIsDragOver] = useState<boolean>(false);
  const [isProcessingVideo, setIsProcessingVideo] = useState<boolean>(false);
  const [isValidatingUrl, setIsValidatingUrl] = useState<boolean>(false);
  const [showCompletion, setShowCompletion] = useState<boolean>(false);
  const [isShort, setIsShort] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoPreviewRef = useRef<HTMLVideoElement>(null);

  const fileForm = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
  });

  const urlForm = useForm<UrlFormData>({
    resolver: zodResolver(urlSchema),
  });

  // Generate thumbnail from video
  const generateThumbnail = (video: HTMLVideoElement): string => {
    const canvas = document.createElement('canvas');
    canvas.width = 320;
    canvas.height = 180;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', 0.8);
    }
    return '';
  };

  // Validate YouTube URL specifically
  const validateYouTubeUrl = useCallback(async (url: string): Promise<boolean> => {
    setIsValidatingUrl(true);
    setError('');

    try {
      // Basic URL validation
      new URL(url);
      
      // Check if it's a YouTube URL
      const youtubePatterns = [
        /youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/,
        /youtu\.be\/([a-zA-Z0-9_-]+)/,
        /youtube\.com\/embed\/([a-zA-Z0-9_-]+)/,
        /youtube\.com\/v\/([a-zA-Z0-9_-]+)/
      ];
      
      const isYouTubeUrl = youtubePatterns.some(pattern => pattern.test(url.toLowerCase()));
      
      if (!isYouTubeUrl) {
        throw new Error('Please enter a valid YouTube URL (youtube.com/watch or youtu.be)');
      }

      return true;
    } catch (err: any) {
      setError(err.message || 'Invalid YouTube URL');
      return false;
    } finally {
      setIsValidatingUrl(false);
    }
  }, []);

  // Handle URL validation and preview
  const handleUrlChange = useCallback(async (url: string): Promise<void> => {
    if (!url.trim()) {
      setVideoUrl(null);
      return;
    }

    const isValid = await validateYouTubeUrl(url);
    
    if (isValid) {
      // Extract title from URL
      const urlObj = new URL(url);
      const pathname = urlObj.pathname;
      const filename = pathname.split('/').pop() || '';
      const titleFromUrl = filename.replace(/\.[^/.]+$/, '') || 'Video from URL';
      
      setVideoUrl({
        url,
        title: titleFromUrl,
        isValid: true
      });

      // Auto-fill title if empty
      if (!urlForm.getValues('title')) {
        urlForm.setValue('title', titleFromUrl);
      }
    } else {
      setVideoUrl(null);
    }
  }, [validateYouTubeUrl, urlForm]);

  // Process video file
  const processVideoFile = useCallback(async (file: File): Promise<void> => {
    setIsProcessingVideo(true);
    setError('');

    try {
      // Validate file type
      if (!file.type.startsWith('video/')) {
        throw new Error('Please select a valid video file');
      }

      // Validate file size (100MB limit for regular videos, 50MB for shorts)
      const maxSize = isShort ? 50 * 1024 * 1024 : 100 * 1024 * 1024;
      if (file.size > maxSize) {
        throw new Error(`File size must be less than ${isShort ? '50MB for Shorts' : '100MB'}`);
      }

      const videoUrl = URL.createObjectURL(file);
      const video = document.createElement('video');
      
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => {
          try {
            const duration = Math.floor(video.duration);
            
            // Validate duration for shorts (max 60 seconds)
            if (isShort && duration > 60) {
              reject(new Error('Shorts must be 60 seconds or less'));
              return;
            }
            
            const thumbnail = generateThumbnail(video);
            
            setVideoFile({
              file,
              url: videoUrl,
              duration,
              thumbnail
            });
            
            // Auto-fill title if empty
            if (!fileForm.getValues('title')) {
              const nameWithoutExt = file.name.replace(/\.[^/.]+$/, '');
              fileForm.setValue('title', nameWithoutExt);
            }
            
            resolve();
          } catch (err) {
            reject(new Error('Failed to process video'));
          }
        };
        
        video.onerror = () => reject(new Error('Invalid video file'));
        video.src = videoUrl;
      });
      
    } catch (err: any) {
      setError(err.message);
      if (videoFile?.url) {
        URL.revokeObjectURL(videoFile.url);
      }
      setVideoFile(null);
    } finally {
      setIsProcessingVideo(false);
    }
  }, [fileForm, videoFile?.url, isShort]);

  // Handle file selection
  const handleFileSelect = useCallback((files: FileList | null): void => {
    if (files && files.length > 0) {
      processVideoFile(files[0]);
    }
  }, [processVideoFile]);

  // Trigger file browser
  const triggerFileBrowser = useCallback((e?: React.MouseEvent): void => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }, []);

  // Drag and drop handlers
  const handleDragEnter = useCallback((e: React.DragEvent): void => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent): void => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent): void => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent): void => {
    e.preventDefault();
    setIsDragOver(false);
    handleFileSelect(e.dataTransfer.files);
  }, [handleFileSelect]);

  // Remove video file
  const removeVideoFile = useCallback((): void => {
    if (videoFile?.url) {
      URL.revokeObjectURL(videoFile.url);
    }
    setVideoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [videoFile?.url]);

  // Remove video URL
  const removeVideoUrl = useCallback((): void => {
    setVideoUrl(null);
    urlForm.setValue('videoUrl', '');
  }, [urlForm]);

  // Upload video from file
  const handleFileUpload = async (data: UploadFormData): Promise<void> => {
    if (!currentUser) {
      setError('You must be logged in to upload videos');
      return;
    }

    if (!videoFile) {
      setError('Please select a video file');
      return;
    }

    setIsUploading(true);
    setError('');
    setUploadProgress(0);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('videoFile', videoFile.file);
      formData.append('title', data.title);
      formData.append('description', data.description || '');
      formData.append('thumbnailUrl', videoFile.thumbnail);
      formData.append('duration', videoFile.duration.toString());
      formData.append('userId', currentUser.id);
      formData.append('isFileUpload', 'true');
      formData.append('isShort', isShort.toString());

      // Simulate realistic upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + Math.random() * 15; // More realistic progress
        });
      }, 300);

      // Upload the actual video file
      const response = await fetch('/api/videos/upload', {
        method: 'POST',
        body: formData, // Send FormData with actual file
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to upload video');
      }

      const result = await response.json();
      console.log('Video uploaded successfully:', result);

      // Show the beautiful completion checklist
      setTimeout(() => {
        setShowCompletion(true);
      }, 500);

    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Failed to upload video. Please try again.');
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  // Upload video from URL
  const handleUrlUpload = async (data: UrlFormData): Promise<void> => {
    if (!currentUser) {
      setError('You must be logged in to upload videos');
      return;
    }

    if (!videoUrl?.isValid) {
      setError('Please enter a valid video URL');
      return;
    }

    setIsUploading(true);
    setError('');
    setUploadProgress(0);

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return 90;
          }
          return prev + 10;
        });
      }, 200);

      const uploadData = {
        title: data.title,
        description: data.description || '',
        videoUrl: data.videoUrl,
        thumbnailUrl: '', // URL videos don't have auto-generated thumbnails
        duration: 0, // URL videos don't have duration info
        userId: currentUser.id,
      };

      const response = await fetch('/api/videos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(uploadData),
      });

      clearInterval(progressInterval);
      setUploadProgress(100);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to upload video');
      }

      // Show the beautiful completion checklist
      setTimeout(() => {
        setShowCompletion(true);
      }, 500);

    } catch (err: any) {
      setError(err.message);
      setUploadProgress(0);
    } finally {
      setIsUploading(false);
    }
  };

  const resetAllForms = (): void => {
    fileForm.reset();
    urlForm.reset();
    setError('');
    setUploadProgress(0);
    removeVideoFile();
    removeVideoUrl();
    setActiveTab('file');
    setShowCompletion(false);
    setIsShort(false);
  };

  const handleCompletionFinished = (): void => {
    setShowCompletion(false);
    fileForm.reset();
    urlForm.reset();
    removeVideoFile();
    removeVideoUrl();
    setUploadProgress(0);
    onUploadSuccess();
    onClose();
  };

  return (
    <>
      {/* Upload Completion Checklist Animation */}
      <UploadCompletionChecklist 
        isVisible={showCompletion}
        onComplete={handleCompletionFinished}
        uploadType={activeTab as 'file' | 'url'}
      />
      
      <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl bg-white dark:bg-gray-900 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center text-gray-900 dark:text-white flex items-center justify-center gap-2">
            <Upload className="w-6 h-6" />
            Upload Video
          </DialogTitle>
        </DialogHeader>

        {!currentUser ? (
          <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
            <AlertDescription className="text-red-800 dark:text-red-200">
              You must be logged in to upload videos.
            </AlertDescription>
          </Alert>
        ) : (
          <>
            {error && (
              <Alert className="border-red-200 bg-red-50 dark:border-red-800 dark:bg-red-900/20">
                <AlertDescription className="text-red-800 dark:text-red-200">{error}</AlertDescription>
              </Alert>
            )}

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="file" className="flex items-center gap-2">
                  <FileVideo className="w-4 h-4" />
                  Upload File
                </TabsTrigger>
                <TabsTrigger value="url" className="flex items-center gap-2">
                  <Link className="w-4 h-4" />
                  YouTube URL
                </TabsTrigger>
              </TabsList>

              {/* File Upload Tab */}
              <TabsContent value="file" className="space-y-6 mt-6">
                <form onSubmit={fileForm.handleSubmit(handleFileUpload)} className="space-y-6">
                  
                  {/* File Upload Area */}
                  {!videoFile && (
                    <div className="space-y-4">
                      {/* Drag and Drop Area */}
                      <div
                        className={`
                          relative border-2 border-dashed rounded-lg p-8 text-center transition-all duration-200
                          ${isDragOver 
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                          }
                          ${isProcessingVideo ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
                        `}
                        onDragEnter={handleDragEnter}
                        onDragLeave={handleDragLeave}
                        onDragOver={handleDragOver}
                        onDrop={handleDrop}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          triggerFileBrowser();
                        }}
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="video/*,video/mp4,video/webm,video/avi,video/mov,video/quicktime"
                          className="hidden"
                          onChange={(e) => handleFileSelect(e.target.files)}
                          disabled={isProcessingVideo}
                        />
                        
                        {isProcessingVideo ? (
                          <div className="space-y-4">
                            <Loader2 className="mx-auto h-12 w-12 animate-spin text-blue-500" />
                            <p className="text-lg font-medium text-gray-700 dark:text-gray-300">Processing video...</p>
                          </div>
                        ) : (
                          <div className="space-y-6">
                            <FileVideo className="mx-auto h-16 w-16 text-gray-400" />
                            <div className="space-y-3">
                              <p className="text-xl font-medium text-gray-700 dark:text-gray-300">
                                {isDragOver ? 'Drop your video here' : 'Upload your video'}
                              </p>
                              <p className="text-sm text-gray-500 dark:text-gray-400">
                                Drag and drop or use the button below
                              </p>
                              <p className="text-xs text-gray-400 dark:text-gray-500">
                                Supports MP4, WebM, AVI, MOV (max 100MB)
                              </p>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Browse Button - Like Profile/Banner Upload */}
                      <div className="flex justify-center">
                        <Button 
                          type="button" 
                          variant="outline"
                          size="lg"
                          className="flex items-center gap-2 px-6 py-3"
                          onClick={(e) => {
                            triggerFileBrowser(e);
                          }}
                          disabled={isProcessingVideo}
                        >
                          <Upload className="w-5 h-5" />
                          Browse Video Files
                        </Button>
                      </div>
                      
                      {/* File Type Info */}
                      <div className="text-center">
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Click the button above or drag files directly into the upload area
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Video Preview */}
                  {videoFile && (
                    <div className="space-y-4">
                      <div className="relative bg-black rounded-lg overflow-hidden">
                        <video
                          ref={videoPreviewRef}
                          src={videoFile.url}
                          className="w-full max-h-64 object-contain"
                          controls
                          preload="metadata"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="absolute top-2 right-2 bg-white/90 hover:bg-white dark:bg-black/90 dark:hover:bg-black"
                          onClick={removeVideoFile}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center gap-1">
                          <FileVideo className="h-4 w-4" />
                          <span>{videoFile.file.name}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-4 w-4" />
                          <span>{Math.floor(videoFile.duration / 60)}:{(videoFile.duration % 60).toString().padStart(2, '0')}</span>
                        </div>
                        <div className="text-gray-500 dark:text-gray-400">
                          {(videoFile.file.size / (1024 * 1024)).toFixed(1)} MB
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Upload Progress */}
                  {isUploading && activeTab === 'file' && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Uploading video...</span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">{uploadProgress}%</span>
                      </div>
                      <Progress value={uploadProgress} className="h-2" />
                    </div>
                  )}

                  {/* Shorts Toggle */}
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 rounded-lg border border-pink-200 dark:border-pink-800">
                    <div className="flex items-center gap-3">
                      <div className="bg-gradient-to-br from-pink-500 to-purple-500 p-2 rounded-lg">
                        <PlayCircle className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <Label htmlFor="short-toggle" className="text-sm font-semibold text-gray-900 dark:text-white cursor-pointer">
                          Upload as Short
                        </Label>
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                          Vertical video, max 60 seconds
                        </p>
                      </div>
                    </div>
                    <Switch
                      id="short-toggle"
                      checked={isShort}
                      onCheckedChange={(checked) => {
                        setIsShort(checked);
                        // If video is already selected, reprocess it with new isShort value
                        if (videoFile) {
                          processVideoFile(videoFile.file);
                        }
                      }}
                      disabled={isUploading}
                    />
                  </div>

                  {isShort && (
                    <Alert className="border-purple-200 bg-purple-50 dark:border-purple-800 dark:bg-purple-900/20">
                      <PlayCircle className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                      <AlertDescription className="text-purple-800 dark:text-purple-200">
                        <strong>Shorts Requirements:</strong> Maximum 60 seconds, vertical format recommended (9:16), max 50MB
                      </AlertDescription>
                    </Alert>
                  )}

                  {/* File Upload Form Fields */}
                  <div className="space-y-4">
                    {/* Title */}
                    <div className="space-y-2">
                      <Label htmlFor="file-title" className="text-gray-700 dark:text-gray-300 font-medium">
                        Video Title *
                      </Label>
                      <div className="relative">
                        <Film className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="file-title"
                          placeholder="Enter your video title"
                          className="pl-10 border-gray-300 dark:border-gray-600"
                          {...fileForm.register('title')}
                        />
                      </div>
                      {fileForm.formState.errors.title && (
                        <p className="text-sm text-red-600 dark:text-red-400">
                          {fileForm.formState.errors.title.message}
                        </p>
                      )}
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                      <Label htmlFor="file-description" className="text-gray-700 dark:text-gray-300 font-medium">
                        Description
                      </Label>
                      <Textarea
                        id="file-description"
                        placeholder="Tell viewers about your video..."
                        className="border-gray-300 dark:border-gray-600 min-h-24"
                        {...fileForm.register('description')}
                      />
                    </div>
                  </div>

                  {/* File Upload Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        resetAllForms();
                        onClose();
                      }}
                      disabled={isUploading || isProcessingVideo}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                      disabled={isUploading || isProcessingVideo || !videoFile}
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="mr-2 h-4 w-4" />
                          Upload Video
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </TabsContent>

              {/* URL Upload Tab */}
              <TabsContent value="url" className="space-y-6 mt-6">
                <form onSubmit={urlForm.handleSubmit(handleUrlUpload)} className="space-y-6">
                  
                  {/* URL Input */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="video-url" className="text-gray-700 dark:text-gray-300 font-medium">
                        Video URL *
                      </Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="video-url"
                          type="url"
                          placeholder="https://youtube.com/watch?v=... or https://youtu.be/..."
                          className="pl-10 border-gray-300 dark:border-gray-600"
                          {...urlForm.register('videoUrl')}
                          onChange={(e) => {
                            urlForm.setValue('videoUrl', e.target.value);
                            handleUrlChange(e.target.value);
                          }}
                        />
                        {isValidatingUrl && (
                          <Loader2 className="absolute right-3 top-3 h-4 w-4 animate-spin text-blue-500" />
                        )}
                        {videoUrl?.isValid && !isValidatingUrl && (
                          <CheckCircle className="absolute right-3 top-3 h-4 w-4 text-green-500" />
                        )}
                      </div>
                      {urlForm.formState.errors.videoUrl && (
                        <p className="text-sm text-red-600 dark:text-red-400">
                          {urlForm.formState.errors.videoUrl.message}
                        </p>
                      )}
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Paste a YouTube video URL (youtube.com/watch or youtu.be)
                      </p>
                    </div>

                    {/* URL Preview */}
                    {videoUrl?.isValid && (
                      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                          <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                          <div className="flex-1">
                            <p className="text-sm font-medium text-green-800 dark:text-green-200">
                              Valid video URL detected
                            </p>
                            <p className="text-xs text-green-600 dark:text-green-300 mt-1 break-all">
                              {videoUrl.url}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={removeVideoUrl}
                            className="text-green-600 hover:text-green-700 dark:text-green-400"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Upload Progress */}
                  {isUploading && activeTab === 'url' && (
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Uploading video...</span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">{uploadProgress}%</span>
                      </div>
                      <Progress value={uploadProgress} className="h-2" />
                    </div>
                  )}

                  {/* URL Upload Form Fields */}
                  <div className="space-y-4">
                    {/* Title */}
                    <div className="space-y-2">
                      <Label htmlFor="url-title" className="text-gray-700 dark:text-gray-300 font-medium">
                        Video Title *
                      </Label>
                      <div className="relative">
                        <Film className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="url-title"
                          placeholder="Enter your video title"
                          className="pl-10 border-gray-300 dark:border-gray-600"
                          {...urlForm.register('title')}
                        />
                      </div>
                      {urlForm.formState.errors.title && (
                        <p className="text-sm text-red-600 dark:text-red-400">
                          {urlForm.formState.errors.title.message}
                        </p>
                      )}
                    </div>

                    {/* Description */}
                    <div className="space-y-2">
                      <Label htmlFor="url-description" className="text-gray-700 dark:text-gray-300 font-medium">
                        Description
                      </Label>
                      <Textarea
                        id="url-description"
                        placeholder="Tell viewers about your video..."
                        className="border-gray-300 dark:border-gray-600 min-h-24"
                        {...urlForm.register('description')}
                      />
                    </div>
                  </div>

                  {/* URL Upload Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        resetAllForms();
                        onClose();
                      }}
                      disabled={isUploading || isValidatingUrl}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="flex-1 bg-blue-600 hover:bg-blue-700"
                      disabled={isUploading || isValidatingUrl || !videoUrl?.isValid}
                    >
                      {isUploading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <ExternalLink className="mr-2 h-4 w-4" />
                          Upload from URL
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
          </>
        )}
      </DialogContent>
    </Dialog>\n    </>
  );
}