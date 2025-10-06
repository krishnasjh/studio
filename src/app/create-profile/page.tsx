'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth, useUser } from '@/firebase';
import { updateProfile } from 'firebase/auth';
import { getStorage, ref, uploadString, getDownloadURL } from 'firebase/storage';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, User as UserIcon } from 'lucide-react';
import StardustBackground from '@/components/stardust-background';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function CreateProfilePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  
  const [username, setUsername] = useState('');
  const [profilePic, setProfilePic] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/');
    }
  }, [user, isUserLoading, router]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfilePic(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({ variant: 'destructive', title: 'Error', description: 'You are not logged in.' });
      return;
    }
    if (!username.trim()) {
      toast({ variant: 'destructive', title: 'Error', description: 'Please enter a username.' });
      return;
    }

    setIsSubmitting(true);
    try {
      let photoURL = user.photoURL;

      if (profilePic && profilePic.startsWith('data:')) {
        const storage = getStorage();
        const storageRef = ref(storage, `profile-pictures/${user.uid}`);
        await uploadString(storageRef, profilePic, 'data_url');
        photoURL = await getDownloadURL(storageRef);
      }
      
      await updateProfile(user, {
        displayName: username,
        photoURL: photoURL,
      });

      toast({ title: 'Success', description: 'Profile created successfully!' });
      router.push('/home');

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Profile creation failed',
        description: error.message,
      });
    } finally {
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
            <CardDescription className="text-center">Choose a username and a profile picture to represent you in the galaxy.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex justify-center">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept="image/*"
                  className="hidden"
                />
                <Avatar className="h-24 w-24 cursor-pointer" onClick={handleAvatarClick}>
                  <AvatarImage src={profilePic || user.photoURL || undefined} alt="Profile picture" />
                  <AvatarFallback className="text-4xl">
                    <UserIcon />
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g., StarLord"
                  required
                />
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
