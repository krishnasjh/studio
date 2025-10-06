'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useAuth, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { updateProfile } from 'firebase/auth';
import { doc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import StardustBackground from '@/components/stardust-background';
import { SpaceStudyLogo } from '@/components/logo';


export default function CreateProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [displayName, setDisplayName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    // If user is not logged in, redirect to home
    if (!isUserLoading && !user) {
      router.replace('/');
    }
    // If user already has a display name, redirect to home
    if (!isUserLoading && user && user.displayName) {
        router.replace('/home');
    }
  }, [user, isUserLoading, router]);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !auth || !firestore) {
        toast({ variant: "destructive", title: "Error", description: "You must be logged in to create a profile." });
        return;
    }
    if (displayName.length < 3) {
        toast({ variant: "destructive", title: "Error", description: "Display name must be at least 3 characters long." });
        return;
    }

    setIsSubmitting(true);

    try {
      // 1. Update Firebase Auth user profile
      await updateProfile(user, { displayName });

      // 2. Create user document in Firestore
      const userDocRef = doc(firestore, 'users', user.uid);
      const userProfileData = {
          email: user.email,
          displayName: displayName,
          photoURL: user.photoURL,
          displayName_lowercase: displayName.toLowerCase()
      };
      
      // Using non-blocking update
      setDocumentNonBlocking(userDocRef, userProfileData, { merge: true });

      toast({
        title: "Profile Created!",
        description: "Welcome to Space Study!",
      });

      router.push('/home');

    } catch (error: any) {
      console.error("Error creating profile:", error);
      toast({
        variant: "destructive",
        title: "Profile Creation Failed",
        description: error.message || "An unexpected error occurred.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isUserLoading || !user || user.displayName) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 overflow-hidden">
      <StardustBackground />
      <div className="w-full max-w-md animate-in fade-in-0 slide-in-from-top-10 duration-1000">
        <div className="flex justify-center mb-8">
          <SpaceStudyLogo />
        </div>
        <Card className="shadow-2xl shadow-primary/10 bg-card/80 backdrop-blur-sm border-0">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-headline">One Last Step</CardTitle>
            <CardDescription>Choose a display name for your cosmic adventures.</CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="displayName">Display Name</Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g., CosmicExplorer"
                  required
                  minLength={3}
                />
              </div>
              <div className="space-y-2">
                 <Label htmlFor="email">Email</Label>
                 <Input id="email" value={user?.email || ''} disabled />
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Create Profile & Enter
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </main>
  );
}
