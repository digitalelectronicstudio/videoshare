/**
 * Thumbnail generation utilities for video uploads
 */

// Import enhanced thumbnail generation
import { generateEnhancedGradientThumbnail, generateAutoStyledThumbnail } from './enhanced-thumbnail';

/**
 * Extract YouTube video ID from various YouTube URL formats
 */
export function extractYouTubeVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/
  ];
  
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  
  return null;
}

/**
 * Generate YouTube thumbnail URL from video ID
 */
export function generateYouTubeThumbnail(videoId: string, quality: 'default' | 'medium' | 'high' | 'standard' | 'maxres' = 'high'): string {
  const qualityMap = {
    'default': 'default.jpg',     // 120x90
    'medium': 'mqdefault.jpg',    // 320x180
    'high': 'hqdefault.jpg',      // 480x360
    'standard': 'sddefault.jpg',  // 640x480
    'maxres': 'maxresdefault.jpg' // 1280x720
  };
  
  return `https://img.youtube.com/vi/${videoId}/${qualityMap[quality]}`;
}

/**
 * Generate thumbnail from YouTube URL
 */
export function generateYouTubeThumbnailFromUrl(url: string, quality: 'default' | 'medium' | 'high' | 'standard' | 'maxres' = 'high'): string | null {
  const videoId = extractYouTubeVideoId(url);
  if (!videoId) return null;
  
  return generateYouTubeThumbnail(videoId, quality);
}

/**
 * Generate a gradient thumbnail with play icon (base64 data URL)
 */
export function generateGradientThumbnail(title: string, width: number = 320, height: number = 180): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return '';
  
  // Generate gradient colors based on title hash
  const hash = title.split('').reduce((a, b) => {
    a = ((a << 5) - a) + b.charCodeAt(0);
    return a & a;
  }, 0);
  
  const hue1 = Math.abs(hash) % 360;
  const hue2 = (hue1 + 60) % 360;
  
  // Create gradient
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, `hsl(${hue1}, 70%, 50%)`);
  gradient.addColorStop(1, `hsl(${hue2}, 70%, 30%)`);
  
  // Fill background with gradient
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  
  // Add subtle overlay
  const overlayGradient = ctx.createLinearGradient(0, 0, 0, height);
  overlayGradient.addColorStop(0, 'rgba(0, 0, 0, 0.1)');
  overlayGradient.addColorStop(1, 'rgba(0, 0, 0, 0.3)');
  ctx.fillStyle = overlayGradient;
  ctx.fillRect(0, 0, width, height);
  
  // Draw play icon in center
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 1)';
  ctx.lineWidth = 2;
  
  const centerX = width / 2;
  const centerY = height / 2;
  const playSize = Math.min(width, height) * 0.2;
  
  // Draw circle background for play button
  ctx.beginPath();
  ctx.arc(centerX, centerY, playSize * 1.2, 0, 2 * Math.PI);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
  ctx.fill();
  ctx.stroke();
  
  // Draw play triangle
  ctx.beginPath();
  ctx.moveTo(centerX - playSize * 0.5, centerY - playSize * 0.7);
  ctx.lineTo(centerX - playSize * 0.5, centerY + playSize * 0.7);
  ctx.lineTo(centerX + playSize * 0.8, centerY);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.fill();
  
  // Add video title at bottom
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = 'bold 14px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  
  // Truncate title if too long
  let displayTitle = title;
  if (title.length > 30) {
    displayTitle = title.substring(0, 27) + '...';
  }
  
  // Add text shadow for better readability
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillText(displayTitle, centerX + 1, height - 15 + 1);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.fillText(displayTitle, centerX, height - 15);
  
  return canvas.toDataURL('image/jpeg', 0.8);
}

/**
 * Check if a URL is a YouTube URL
 */
export function isYouTubeUrl(url: string): boolean {
  const youtubePatterns = [
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]+)/,
    /youtu\.be\/([a-zA-Z0-9_-]+)/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]+)/,
    /youtube\.com\/v\/([a-zA-Z0-9_-]+)/
  ];
  
  return youtubePatterns.some(pattern => pattern.test(url.toLowerCase()));
}

/**
 * Generate video thumbnail from video element
 */
export function generateThumbnailFromVideo(video: HTMLVideoElement, width: number = 320, height: number = 180): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return '';
  
  // Ensure video is at a good frame (2 seconds in or 25% through video)
  const seekTime = Math.min(2, video.duration * 0.25);
  if (video.currentTime < seekTime && video.duration > seekTime) {
    video.currentTime = seekTime;
  }
  
  ctx.drawImage(video, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

/**
 * Get or generate thumbnail for any video URL or title
 */
export function getVideoThumbnail(videoUrl: string, title: string): string {
  // Try YouTube thumbnail first
  if (isYouTubeUrl(videoUrl)) {
    const youtubeThumbnail = generateYouTubeThumbnailFromUrl(videoUrl, 'high');
    if (youtubeThumbnail) return youtubeThumbnail;
  }
  
  // Fallback to enhanced gradient thumbnail
  return generateEnhancedGradientThumbnail(title);
}

// Re-export enhanced functions
export { generateEnhancedGradientThumbnail, generateAutoStyledThumbnail };