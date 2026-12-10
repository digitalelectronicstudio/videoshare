'use client';

import { useState } from 'react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Upload, 
  Play, 
  FileVideo2, 
  Image, 
  Type, 
  CheckCircle, 
  ChevronLeft, 
  ChevronRight,
  MousePointer,
  Eye,
  ThumbsUp,
  MessageCircle
} from 'lucide-react';

interface VideoGuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface GuideStep {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  details: string[];
  tip?: string;
}

const guideSteps: GuideStep[] = [
  {
    id: 1,
    title: "Click Upload Button",
    description: "Start by clicking the Upload button in the top navigation bar",
    icon: <Upload className="w-8 h-8 text-blue-500" />,
    details: [
      "Look for the Upload button in the header",
      "Make sure you're signed in to your account",
      "The button is available on every page"
    ],
    tip: "You need to be logged in to upload videos!"
  },
  {
    id: 2,
    title: "Select Your Video File",
    description: "Choose a video file from your device or drag and drop it",
    icon: <FileVideo2 className="w-8 h-8 text-green-500" />,
    details: [
      "Click the upload area to browse files",
      "Or drag and drop your video directly",
      "Supported formats: MP4, WebM, AVI, MOV",
      "Maximum file size: 100MB"
    ],
    tip: "Drag and drop is the fastest way to upload!"
  },
  {
    id: 3,
    title: "Auto-Generated Thumbnail",
    description: "The system automatically creates a thumbnail from your video",
    icon: <Image className="w-8 h-8 text-purple-500" />,
    details: [
      "Thumbnail generated from video frame",
      "Shows video duration automatically",
      "Preview your video before uploading",
      "File information is displayed"
    ],
    tip: "The thumbnail helps viewers decide if they want to watch your video!"
  },
  {
    id: 4,
    title: "Add Video Details",
    description: "Fill in the title and description for your video",
    icon: <Type className="w-8 h-8 text-orange-500" />,
    details: [
      "Title is auto-filled from filename",
      "Add a compelling description",
      "Use keywords for better discovery",
      "Make your title engaging and clear"
    ],
    tip: "Good titles and descriptions help people find your content!"
  },
  {
    id: 5,
    title: "Upload Your Video",
    description: "Click upload and watch the progress bar as your video uploads",
    icon: <CheckCircle className="w-8 h-8 text-green-600" />,
    details: [
      "Real-time upload progress shown",
      "Don't close the window while uploading",
      "Video will be available immediately",
      "You'll be redirected to your new video"
    ],
    tip: "Keep the page open until upload completes!"
  },
  {
    id: 6,
    title: "Share & Engage",
    description: "Your video is now live! Share it and engage with viewers",
    icon: <Eye className="w-8 h-8 text-blue-600" />,
    details: [
      "Video appears on the homepage",
      "Share the link with friends",
      "Respond to comments from viewers",
      "Check your video analytics"
    ],
    tip: "Engage with your audience to build a community!"
  }
];

export function VideoGuideModal({ isOpen, onClose }: VideoGuideModalProps): JSX.Element {
  const [currentStep, setCurrentStep] = useState<number>(0);

  const nextStep = (): void => {
    if (currentStep < guideSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = (): void => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const goToStep = (stepIndex: number): void => {
    setCurrentStep(stepIndex);
  };

  const currentGuideStep = guideSteps[currentStep];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">
            📹 How to Upload Videos on VideoShare
          </DialogTitle>
          <p className="text-center text-muted-foreground">
            Follow this step-by-step guide to share your amazing content!
          </p>
        </DialogHeader>

        <div className="flex flex-col lg:flex-row gap-6 h-full">
          {/* Step Navigation Sidebar */}
          <div className="lg:w-1/3 space-y-2">
            <h3 className="font-semibold mb-4 text-lg">Steps Overview</h3>
            {guideSteps.map((step, index) => (
              <Card 
                key={step.id}
                className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
                  currentStep === index 
                    ? 'ring-2 ring-blue-500 bg-blue-50 dark:bg-blue-950' 
                    : 'hover:bg-accent'
                }`}
                onClick={() => goToStep(index)}
              >
                <CardContent className="p-3">
                  <div className="flex items-center space-x-3">
                    <div className="flex-shrink-0">
                      {step.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium truncate ${
                        currentStep === index ? 'text-blue-700 dark:text-blue-300' : ''
                      }`}>
                        {step.title}
                      </p>
                      <Badge 
                        variant={currentStep === index ? 'default' : 'secondary'}
                        className="text-xs mt-1"
                      >
                        Step {step.id}
                      </Badge>
                    </div>
                    {currentStep === index && (
                      <MousePointer className="w-4 h-4 text-blue-500" />
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Main Content Area */}
          <div className="lg:w-2/3 space-y-6">
            {/* Current Step Display */}
            <Card className="border-2 border-dashed border-blue-200 dark:border-blue-800">
              <CardContent className="p-6">
                <div className="text-center space-y-4">
                  <div className="flex justify-center">
                    {currentGuideStep.icon}
                  </div>
                  
                  <Badge variant="outline" className="text-lg px-3 py-1">
                    Step {currentGuideStep.id} of {guideSteps.length}
                  </Badge>
                  
                  <h2 className="text-2xl font-bold">
                    {currentGuideStep.title}
                  </h2>
                  
                  <p className="text-lg text-muted-foreground">
                    {currentGuideStep.description}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Step Details */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-500" />
                  What to do:
                </h3>
                
                <ul className="space-y-2">
                  {currentGuideStep.details.map((detail, index) => (
                    <li key={index} className="flex items-start space-x-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm">{detail}</span>
                    </li>
                  ))}
                </ul>

                {currentGuideStep.tip && (
                  <div className="bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4 mt-4">
                    <div className="flex items-start space-x-2">
                      <div className="text-yellow-600 dark:text-yellow-400">💡</div>
                      <div>
                        <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                          Pro Tip:
                        </p>
                        <p className="text-sm text-yellow-700 dark:text-yellow-300">
                          {currentGuideStep.tip}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Sample Engagement Icons */}
            {currentStep === 5 && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Engagement Features</h3>
                  <div className="flex justify-center space-x-8">
                    <div className="text-center">
                      <div className="w-12 h-12 bg-red-100 dark:bg-red-900 rounded-full flex items-center justify-center mb-2 mx-auto">
                        <Eye className="w-6 h-6 text-red-600" />
                      </div>
                      <p className="text-sm">Views</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center mb-2 mx-auto">
                        <ThumbsUp className="w-6 h-6 text-blue-600" />
                      </div>
                      <p className="text-sm">Likes</p>
                    </div>
                    <div className="text-center">
                      <div className="w-12 h-12 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center mb-2 mx-auto">
                        <MessageCircle className="w-6 h-6 text-green-600" />
                      </div>
                      <p className="text-sm">Comments</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Navigation Controls */}
        <div className="flex justify-between items-center pt-4 border-t">
          <Button 
            variant="outline" 
            onClick={prevStep}
            disabled={currentStep === 0}
            className="flex items-center space-x-2"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </Button>

          <div className="flex space-x-2">
            {guideSteps.map((_, index) => (
              <div
                key={index}
                className={`w-3 h-3 rounded-full cursor-pointer transition-all duration-200 ${
                  currentStep === index 
                    ? 'bg-blue-500 scale-125' 
                    : 'bg-gray-300 dark:bg-gray-600 hover:bg-gray-400'
                }`}
                onClick={() => goToStep(index)}
              />
            ))}
          </div>

          {currentStep === guideSteps.length - 1 ? (
            <Button 
              onClick={onClose}
              className="flex items-center space-x-2"
            >
              <CheckCircle className="w-4 h-4" />
              <span>Got it!</span>
            </Button>
          ) : (
            <Button 
              onClick={nextStep}
              className="flex items-center space-x-2"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}