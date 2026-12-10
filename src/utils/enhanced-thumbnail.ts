/**
 * Enhanced gradient thumbnail generation with multiple beautiful styles
 */

export interface ThumbnailOptions {
  width?: number;
  height?: number;
  style?: 'modern' | 'vibrant' | 'cosmic' | 'sunset' | 'ocean' | 'forest' | 'neon' | 'pastel';
  showTitle?: boolean;
  showPlayIcon?: boolean;
}

/**
 * Color palettes for different gradient styles
 */
const colorPalettes = {
  modern: [
    ['#667eea', '#764ba2'],
    ['#f093fb', '#f5576c'],
    ['#4facfe', '#00f2fe'],
    ['#43e97b', '#38f9d7'],
    ['#fa709a', '#fee140'],
  ],
  vibrant: [
    ['#ff9a9e', '#fecfef', '#fecfef'],
    ['#a8edea', '#fed6e3'],
    ['#fad0c4', '#ffd1ff'],
    ['#ffecd2', '#fcb69f'],
    ['#ff8a80', '#ff80ab'],
  ],
  cosmic: [
    ['#2c1810', '#8b4cb8', '#e4a972'],
    ['#1a1a2e', '#16213e', '#0f3460'],
    ['#232526', '#414345'],
    ['#134e5e', '#71b280'],
    ['#1e3c72', '#2a5298'],
  ],
  sunset: [
    ['#ff7e5f', '#feb47b'],
    ['#ff6b6b', '#ffa726'],
    ['#ff5722', '#ff9800'],
    ['#e91e63', '#ff5722'],
    ['#ff4081', '#ff6ec7'],
  ],
  ocean: [
    ['#74b9ff', '#0984e3'],
    ['#00b894', '#00cec9'],
    ['#74b9ff', '#a29bfe'],
    ['#00cec9', '#55a3ff'],
    ['#0984e3', '#6c5ce7'],
  ],
  forest: [
    ['#56ab2f', '#a8e6cf'],
    ['#2d5016', '#538b2f'],
    ['#8dc26f', '#76b900'],
    ['#606c88', '#3f4c6b'],
    ['#a8e6cf', '#dcedc1'],
  ],
  neon: [
    ['#00f5ff', '#ff00ff'],
    ['#ff006e', '#8338ec'],
    ['#06ffa5', '#3d5af1'],
    ['#f72585', '#4cc9f0'],
    ['#7209b7', '#f72585'],
  ],
  pastel: [
    ['#ffeaa7', '#fab1a0'],
    ['#fd79a8', '#fdcb6e'],
    ['#a29bfe', '#fd79a8'],
    ['#74b9ff', '#0984e3'],
    ['#00b894', '#55a3ff'],
  ],
};

/**
 * Generate a hash from string for consistent randomization
 */
function generateHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
}

/**
 * Create a modern gradient thumbnail with enhanced visuals
 */
export function generateEnhancedGradientThumbnail(
  title: string, 
  options: ThumbnailOptions = {}
): string {
  const {
    width = 480,
    height = 270,
    style = 'modern',
    showTitle = true,
    showPlayIcon = true
  } = options;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  
  if (!ctx) return '';

  const hash = generateHash(title);
  const palette = colorPalettes[style];
  const selectedColors = palette[hash % palette.length];

  // Create base gradient
  createBaseGradient(ctx, selectedColors, width, height, style);
  
  // Add texture and effects
  addVisualEffects(ctx, width, height, style);
  
  // Add play icon
  if (showPlayIcon) {
    drawEnhancedPlayIcon(ctx, width, height, style);
  }
  
  // Add title
  if (showTitle) {
    drawStyledTitle(ctx, title, width, height, style);
  }
  
  // Add final polish
  addFinalPolish(ctx, width, height);

  return canvas.toDataURL('image/jpeg', 0.9);
}

/**
 * Create the base gradient background
 */
function createBaseGradient(
  ctx: CanvasRenderingContext2D, 
  colors: string[], 
  width: number, 
  height: number, 
  style: string
): void {
  let gradient: CanvasGradient;
  
  switch (style) {
    case 'cosmic':
    case 'neon':
      // Radial gradient for cosmic/neon effects
      gradient = ctx.createRadialGradient(width * 0.3, height * 0.3, 0, width * 0.7, height * 0.7, width);
      break;
      
    case 'ocean':
    case 'forest':
      // Diagonal gradient
      gradient = ctx.createLinearGradient(0, 0, width, height);
      break;
      
    default:
      // Standard linear gradient
      gradient = ctx.createLinearGradient(0, 0, width * 0.8, height);
      break;
  }

  if (colors.length === 2) {
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(1, colors[1]);
  } else if (colors.length === 3) {
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(0.5, colors[1]);
    gradient.addColorStop(1, colors[2]);
  }

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Add visual effects and textures
 */
function addVisualEffects(
  ctx: CanvasRenderingContext2D, 
  width: number, 
  height: number, 
  style: string
): void {
  // Add subtle noise/texture
  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;
  
  for (let i = 0; i < data.length; i += 4) {
    const noise = (Math.random() - 0.5) * 10;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));     // Red
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise)); // Green
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise)); // Blue
  }
  
  ctx.putImageData(imageData, 0, 0);

  // Add overlay effects based on style
  switch (style) {
    case 'neon':
      addNeonGlow(ctx, width, height);
      break;
    case 'cosmic':
      addCosmicStars(ctx, width, height);
      break;
    case 'sunset':
    case 'vibrant':
      addLightRays(ctx, width, height);
      break;
    default:
      addSubtleOverlay(ctx, width, height);
      break;
  }
}

/**
 * Add neon glow effect
 */
function addNeonGlow(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.globalCompositeOperation = 'screen';
  
  const glowGradient = ctx.createRadialGradient(
    width * 0.5, height * 0.5, 0,
    width * 0.5, height * 0.5, width * 0.8
  );
  glowGradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
  glowGradient.addColorStop(0.5, 'rgba(255, 0, 255, 0.05)');
  glowGradient.addColorStop(1, 'rgba(0, 255, 255, 0.02)');
  
  ctx.fillStyle = glowGradient;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * Add cosmic stars effect
 */
function addCosmicStars(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  
  for (let i = 0; i < 30; i++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const size = Math.random() * 3 + 1;
    
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Add light rays effect
 */
function addLightRays(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.globalCompositeOperation = 'overlay';
  
  const rayGradient = ctx.createLinearGradient(0, 0, width, 0);
  rayGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
  rayGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.1)');
  rayGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
  
  ctx.fillStyle = rayGradient;
  ctx.fillRect(0, 0, width, height);
  ctx.globalCompositeOperation = 'source-over';
}

/**
 * Add subtle overlay
 */
function addSubtleOverlay(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const overlayGradient = ctx.createLinearGradient(0, 0, 0, height);
  overlayGradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
  overlayGradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.05)');
  overlayGradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
  
  ctx.fillStyle = overlayGradient;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Draw enhanced play icon with modern styling
 */
function drawEnhancedPlayIcon(
  ctx: CanvasRenderingContext2D, 
  width: number, 
  height: number,
  style: string
): void {
  const centerX = width / 2;
  const centerY = height / 2;
  const baseSize = Math.min(width, height) * 0.15;
  
  // Draw glow effect for neon style
  if (style === 'neon') {
    ctx.shadowColor = '#ff00ff';
    ctx.shadowBlur = 20;
  }
  
  // Draw outer circle with glassmorphism effect
  ctx.beginPath();
  ctx.arc(centerX, centerY, baseSize * 1.8, 0, 2 * Math.PI);
  
  const circleGradient = ctx.createRadialGradient(
    centerX - baseSize * 0.5, centerY - baseSize * 0.5, 0,
    centerX, centerY, baseSize * 1.8
  );
  circleGradient.addColorStop(0, 'rgba(255, 255, 255, 0.25)');
  circleGradient.addColorStop(1, 'rgba(255, 255, 255, 0.1)');
  
  ctx.fillStyle = circleGradient;
  ctx.fill();
  
  // Draw border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();
  
  // Draw play triangle
  ctx.beginPath();
  ctx.moveTo(centerX - baseSize * 0.5, centerY - baseSize * 0.8);
  ctx.lineTo(centerX - baseSize * 0.5, centerY + baseSize * 0.8);
  ctx.lineTo(centerX + baseSize * 0.9, centerY);
  ctx.closePath();
  
  const playGradient = ctx.createLinearGradient(
    centerX - baseSize, centerY,
    centerX + baseSize, centerY
  );
  playGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
  playGradient.addColorStop(1, 'rgba(255, 255, 255, 0.8)');
  
  ctx.fillStyle = playGradient;
  ctx.fill();
  
  // Reset shadow
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
}

/**
 * Draw styled title text
 */
function drawStyledTitle(
  ctx: CanvasRenderingContext2D, 
  title: string, 
  width: number, 
  height: number,
  style: string
): void {
  const fontSize = Math.max(16, Math.min(24, width * 0.04));
  ctx.font = `bold ${fontSize}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  
  // Truncate title if too long
  let displayTitle = title;
  const maxLength = Math.floor(width / (fontSize * 0.6));
  if (title.length > maxLength) {
    displayTitle = title.substring(0, maxLength - 3) + '...';
  }
  
  const textY = height - 20;
  
  // Add text background for better readability
  const textMetrics = ctx.measureText(displayTitle);
  const textWidth = textMetrics.width;
  const padding = 20;
  
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(
    (width - textWidth) / 2 - padding / 2,
    textY - fontSize - 10,
    textWidth + padding,
    fontSize + 15
  );
  
  // Add text shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
  ctx.fillText(displayTitle, width / 2 + 2, textY + 2);
  
  // Add main text
  if (style === 'neon') {
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#ff00ff';
    ctx.lineWidth = 1;
    ctx.strokeText(displayTitle, width / 2, textY);
  } else {
    ctx.fillStyle = '#ffffff';
  }
  
  ctx.fillText(displayTitle, width / 2, textY);
}

/**
 * Add final polish and effects
 */
function addFinalPolish(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  // Add subtle vignette
  const vignetteGradient = ctx.createRadialGradient(
    width / 2, height / 2, 0,
    width / 2, height / 2, Math.max(width, height) * 0.7
  );
  vignetteGradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vignetteGradient.addColorStop(1, 'rgba(0, 0, 0, 0.2)');
  
  ctx.fillStyle = vignetteGradient;
  ctx.fillRect(0, 0, width, height);
}

/**
 * Generate thumbnail with automatic style selection based on title
 */
export function generateAutoStyledThumbnail(title: string, options: Partial<ThumbnailOptions> = {}): string {
  const styles = Object.keys(colorPalettes) as Array<keyof typeof colorPalettes>;
  const hash = generateHash(title);
  const selectedStyle = styles[hash % styles.length];
  
  return generateEnhancedGradientThumbnail(title, {
    ...options,
    style: selectedStyle
  });
}