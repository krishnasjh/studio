'use client';

import { useAuth, useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { SpaceStudyLogo } from '@/components/logo';
import StardustBackground from '@/components/stardust-background';
import { signOut } from 'firebase/auth';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/');
    }
  }, [user, isUserLoading, router]);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.replace('/');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (isUserLoading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 overflow-hidden">
      <StardustBackground />
      <div className="w-full max-w-md animate-in fade-in-0 slide-in-from-top-10 duration-1000 text-center">
        <div className="flex justify-center mb-8">
          <SpaceStudyLogo />
        </div>
        <h1 className="text-3xl font-bold mb-4">Welcome, {user?.email || 'Explorer'}!</h1>
        <p className="text-muted-foreground mb-8">You have successfully logged into your space station.</p>
        <Button onClick={handleSignOut}>Sign Out</Button>
      </div>
    </main>
  );
}
