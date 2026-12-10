'use client';

import { Heart, Code, Github } from 'lucide-react';

export default function Footer(): JSX.Element {
  return (
    <footer className="border-t bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Left side - Platform info */}
          <div className="flex flex-col md:flex-row items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-foreground">VideoShare</span>
              <span>•</span>
              <span>Professional Video Social Platform</span>
            </div>
          </div>

          {/* Right side - Developer attribution */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-2 text-muted-foreground">
              <span>Created with</span>
              <Heart className="w-4 h-4 text-red-500 fill-current" />
              <span>by</span>
              <span className="font-semibold text-foreground">F Developer</span>
            </div>
            
            <div className="flex items-center gap-2 text-muted-foreground">
              <Code className="w-4 h-4" />
              <span className="hidden sm:inline">Built with Next.js</span>
            </div>
          </div>
        </div>

        {/* Bottom section - Copyright and links */}
        <div className="mt-4 pt-4 border-t flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-4">
            <span>© 2024 VideoShare by F Developer. All rights reserved.</span>
          </div>
          
          <div className="flex items-center gap-4">
            <span>v1.0.0</span>
            <span>•</span>
            <span>TypeScript</span>
            <span>•</span>
            <span>Prisma</span>
          </div>
        </div>
      </div>
    </footer>
  );
}