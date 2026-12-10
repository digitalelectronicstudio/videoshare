'use client';

import { useState, useEffect, useCallback } from 'react';
import { CheckCircle, Loader2, Upload, FileVideo, Palette, Globe, Sparkles } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSound } from '@/contexts/SoundContext';

interface ChecklistStep {
  id: string;
  translationKey: string;
  icon: React.ComponentType<{ className?: string }>;
  duration: number;
}

interface UploadCompletionChecklistProps {
  isVisible: boolean;
  onComplete: () => void;
  uploadType: 'file' | 'url';
}

const checklistSteps: ChecklistStep[] = [
  {
    id: 'processing', 
    translationKey: 'upload.checklist.processing',
    icon: FileVideo,
    duration: 1200
  },
  {
    id: 'thumbnail',
    translationKey: 'upload.checklist.thumbnail', 
    icon: Palette,
    duration: 800
  },
  {
    id: 'optimizing',
    translationKey: 'upload.checklist.optimizing',
    icon: Sparkles,
    duration: 1000
  },
  {
    id: 'publishing',
    translationKey: 'upload.checklist.publishing',
    icon: Globe,
    duration: 600
  },
  {
    id: 'complete',
    translationKey: 'upload.checklist.complete',
    icon: CheckCircle,
    duration: 500
  }
];

export function UploadCompletionChecklist({ 
  isVisible, 
  onComplete,
  uploadType 
}: UploadCompletionChecklistProps): JSX.Element {
  const { t } = useLanguage();
  const { playSelect, playSuccess } = useSound();
  const [currentStep, setCurrentStep] = useState<number>(-1);
  const [completedSteps, setCompletedSteps] = useState<Set<number>>(new Set());

  const completeStep = useCallback((stepIndex: number) => {
    setCompletedSteps(prev => new Set([...prev, stepIndex]));
    playSuccess();
    
    // Animate to next step after a brief delay
    setTimeout(() => {
      if (stepIndex < checklistSteps.length - 1) {
        setCurrentStep(stepIndex + 1);
      } else {
        // All steps complete
        setTimeout(() => {
          playSuccess();
          onComplete();
        }, 800);
      }
    }, 200);
  }, [playSuccess, onComplete]);

  // Start the checklist animation sequence
  useEffect(() => {
    if (isVisible && currentStep === -1) {
      playSelect();
      setTimeout(() => {
        setCurrentStep(0);
      }, 500);
    }
  }, [isVisible, currentStep, playSelect]);

  // Handle step progression
  useEffect(() => {
    if (currentStep >= 0 && currentStep < checklistSteps.length) {
      const step = checklistSteps[currentStep];
      const timer = setTimeout(() => {
        completeStep(currentStep);
      }, step.duration);

      return () => clearTimeout(timer);
    }
  }, [currentStep, completeStep]);

  // Reset when not visible
  useEffect(() => {
    if (!isVisible) {
      setCurrentStep(-1);
      setCompletedSteps(new Set());
    }
  }, [isVisible]);

  if (!isVisible) {
    return <></>;
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-8 max-w-md w-full mx-4 transform animate-in fade-in slide-in-from-bottom-8 duration-500">
        
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Upload className="w-8 h-8 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            {t('upload.checklist.title')}
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            {t('upload.checklist.subtitle')}
          </p>
        </div>

        {/* Checklist Steps */}
        <div className="space-y-4">
          {checklistSteps.map((step, index) => {
            const isCompleted = completedSteps.has(index);
            const isCurrent = currentStep === index;
            const isPending = index > currentStep;
            const Icon = step.icon;

            return (
              <div
                key={step.id}
                className={`
                  flex items-center gap-4 p-4 rounded-xl transition-all duration-500 transform
                  ${isCompleted 
                    ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 scale-105' 
                    : isCurrent 
                    ? 'bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 scale-105 shadow-lg' 
                    : 'bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 opacity-60'
                  }
                `}
                style={{
                  animationDelay: `${index * 100}ms`
                }}
              >
                {/* Step Icon/Checkbox */}
                <div className={`
                  relative w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 transform
                  ${isCompleted 
                    ? 'bg-green-500 text-white scale-110' 
                    : isCurrent 
                    ? 'bg-blue-500 text-white scale-110 animate-pulse' 
                    : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400'
                  }
                `}>
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5 animate-in zoom-in duration-300" />
                  ) : isCurrent ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Icon className="w-4 h-4" />
                  )}
                  
                  {/* Success ring animation */}
                  {isCompleted && (
                    <div className="absolute inset-0 rounded-full border-2 border-green-500 animate-ping opacity-75" />
                  )}
                </div>

                {/* Step Content */}
                <div className="flex-1">
                  <p className={`
                    font-medium transition-colors duration-300
                    ${isCompleted 
                      ? 'text-green-700 dark:text-green-300' 
                      : isCurrent 
                      ? 'text-blue-700 dark:text-blue-300' 
                      : 'text-gray-500 dark:text-gray-400'
                    }
                  `}>
                    {t(step.translationKey)}
                  </p>
                  
                  {/* Progress indicator for current step */}
                  {isCurrent && (
                    <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full animate-pulse"
                        style={{
                          animation: `progressBar ${step.duration}ms ease-out forwards`
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* Completion checkmark animation */}
                {isCompleted && (
                  <div className="text-green-500 animate-in zoom-in duration-300">
                    <CheckCircle className="w-6 h-6" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Progress Summary */}
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
            <span>{t('upload.checklist.progress')}</span>
            <span className="font-medium">
              {completedSteps.size} / {checklistSteps.length}
            </span>
          </div>
          
          {/* Overall progress bar */}
          <div className="mt-2 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-green-400 to-blue-500 rounded-full transition-all duration-500 ease-out"
              style={{ 
                width: `${(completedSteps.size / checklistSteps.length) * 100}%` 
              }}
            />
          </div>
        </div>
      </div>

      {/* Custom CSS for progress bar animation */}
      <style jsx>{`
        @keyframes progressBar {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}