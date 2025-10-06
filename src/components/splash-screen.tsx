import { SpaceStudyLogo } from '@/components/logo';

export function SplashScreen() {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
      <div className="animate-in zoom-in-150 spin-in-6 duration-1000">
        <SpaceStudyLogo />
      </div>
    </div>
  );
}
