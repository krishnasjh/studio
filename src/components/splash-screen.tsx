import { SpaceStudyLogo } from '@/components/logo';

export function SplashScreen() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background overflow-hidden">
      <div className="animate-in fade-in-0 slide-in-from-bottom-24 zoom-in-75 duration-1000">
        <SpaceStudyLogo />
      </div>
    </div>
  );
}
