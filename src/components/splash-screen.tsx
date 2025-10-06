import { SpaceStudyLogo } from '@/components/logo';
import { Loader2 } from 'lucide-react';

export function SplashScreen() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background overflow-hidden">
      {/* Animation container */}
      <div className="animate-in fade-in-0 zoom-in-75 duration-1000">
         <div className="relative">
            {/* The rocket will animate from bottom to top */}
            <div className="animate-in slide-in-from-bottom-24 duration-1000">
                <SpaceStudyLogo />
            </div>
         </div>
      </div>
       {/* Optional: Add a subtle loading indicator if needed */}
       <Loader2 className="w-6 h-6 animate-spin text-primary absolute bottom-10" />
    </div>
  );
}
