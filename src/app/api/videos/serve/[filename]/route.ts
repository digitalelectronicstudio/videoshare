import { NextRequest, NextResponse } from 'next/server';
import { readFile, stat } from 'fs/promises';
import { join } from 'path';

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
): Promise<NextResponse> {
  try {
    const filename = params.filename;
    
    // Security check - prevent directory traversal
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return new NextResponse('Invalid filename', { status: 400 });
    }

    const filePath = join(process.cwd(), 'public', 'uploads', 'videos', filename);
    
    try {
      // Check if file exists and get stats
      const fileStats = await stat(filePath);
      const fileBuffer = await readFile(filePath);
      
      // Get file extension to determine MIME type
      const extension = filename.split('.').pop()?.toLowerCase();
      let mimeType = 'video/mp4'; // default
      
      switch (extension) {
        case 'mp4':
          mimeType = 'video/mp4';
          break;
        case 'webm':
          mimeType = 'video/webm';
          break;
        case 'avi':
          mimeType = 'video/x-msvideo';
          break;
        case 'mov':
          mimeType = 'video/quicktime';
          break;
        case 'mkv':
          mimeType = 'video/x-matroska';
          break;
        default:
          mimeType = 'video/mp4';
      }

      // Handle range requests for video streaming
      const range = request.headers.get('range');
      const fileSize = fileStats.size;

      if (range) {
        // Parse range header (e.g., "bytes=0-1023")
        const match = range.match(/bytes=(\d+)-(\d*)/);
        if (match) {
          const start = parseInt(match[1]);
          const end = match[2] ? parseInt(match[2]) : fileSize - 1;
          const chunkSize = end - start + 1;
          
          const chunk = fileBuffer.slice(start, end + 1);
          
          return new NextResponse(chunk, {
            status: 206, // Partial Content
            headers: {
              'Content-Range': `bytes ${start}-${end}/${fileSize}`,
              'Accept-Ranges': 'bytes',
              'Content-Length': chunkSize.toString(),
              'Content-Type': mimeType,
              'Cache-Control': 'public, max-age=3600',
            },
          });
        }
      }

      // Return full file if no range requested
      return new NextResponse(fileBuffer, {
        status: 200,
        headers: {
          'Content-Type': mimeType,
          'Content-Length': fileSize.toString(),
          'Accept-Ranges': 'bytes',
          'Cache-Control': 'public, max-age=3600',
        },
      });

    } catch (fileError) {
      console.error('File not found:', filePath);
      return new NextResponse('Video not found', { status: 404 });
    }

  } catch (error) {
    console.error('Error serving video:', error);
    return new NextResponse('Internal server error', { status: 500 });
  }
}