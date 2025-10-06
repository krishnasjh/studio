'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser, useFirestore, setDocumentNonBlocking } from '@/firebase';
import { updateProfile } from 'firebase/auth';
import { doc, collection, query, where, getDocs } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import StardustBackground from '@/components/stardust-background';

export default function CreateProfilePage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();
  
  const [username, setUsername] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/');
    }
  }, [user, isUserLoading, router]);

  const checkUsernameUniqueness = async (name: string) => {
    if (!firestore) return false;
    const usersRef = collection(firestore, 'users');
    const q = query(usersRef, where("displayName_lowercase", "==", name.toLowerCase()));
    const querySnapshot = await getDocs(q);
    return querySnapshot.empty;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!user || !firestore) {
      toast({ variant: 'destructive', title: 'Error', description: 'You are not logged in or database is not ready.' });
      return;
    }
    if (!username.trim()) {
      setError('Please enter a username.');
      return;
    }
     if (username.length < 3) {
      setError('Username must be at least 3 characters long.');
      return;
    }

    setIsSubmitting(true);
    
    const isUnique = await checkUsernameUniqueness(username);
    if (!isUnique) {
      setError('This username is already taken. Please choose another.');
      setIsSubmitting(false);
      return;
    }

    try {
        await updateProfile(user, {
            displayName: username,
        });

        const userDocRef = doc(firestore, 'users', user.uid);
        const userProfileData = {
            displayName: username,
            displayName_lowercase: username.toLowerCase(),
            email: user.email,
            photoURL: user.photoURL,
        };
        
        // Use the non-blocking set function with integrated contextual error handling.
        setDocumentNonBlocking(userDocRef, userProfileData, { merge: true });

        // Optimistically navigate. The global error handler will catch permission issues.
        toast({ title: 'Success', description: 'Profile created successfully!' });
        router.push('/home');

    } catch (e: any) {
        // This will catch errors from updateProfile or other unexpected issues.
        console.error("An unexpected error occurred:", e);
        setError('An unexpected error occurred. Please try again.');
        setIsSubmitting(false);
    }
  };

  if (isUserLoading || !user) {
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
        <Card className="shadow-2xl shadow-primary/10 bg-card/80 backdrop-blur-sm border-0">
          <CardHeader>
            <CardTitle className="text-2xl text-center">Create Your Cosmic ID</CardTitle>
            <CardDescription className="text-center">Choose a unique username to represent you in the galaxy.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g., StarLord"
                  required
                />
                {error && <p className="text-sm font-medium text-destructive">{error}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Launch into Space
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
