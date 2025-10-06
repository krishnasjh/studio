"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { SplashScreen } from '@/components/splash-screen';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SignInForm } from '@/components/auth/sign-in-form';
import { SignUpForm } from '@/components/auth/sign-up-form';
import StardustBackground from '@/components/stardust-background';
import { SpaceStudyLogo } from '@/components/logo';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    // Firebase auth persistence handles keeping the user logged in.
    // This effect handles the initial loading screen and redirection.
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000); // Show splash screen for 2 seconds

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isUserLoading && user) {
      // If user is loaded and exists, redirect to home.
      // The `onAuthStateChanged` listener in FirebaseProvider handles this mostly,
      // but this is a fallback for when the component mounts with a user already in state.
      if (!user.displayName) {
        router.replace('/create-profile');
      } else {
        router.replace('/home');
      }
    }
  }, [user, isUserLoading, router]);

  if (loading || isUserLoading) {
    return <SplashScreen />;
  }
  
  // If user object exists, it means we are in the process of redirecting.
  // Render nothing to avoid a flash of the login page.
  if (user) {
    return null;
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
            <CardTitle className="text-2xl font-headline">Welcome to the Cosmos</CardTitle>
            <CardDescription>Sign in or create an account to begin your journey</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="signin" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Sign In</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>
              <TabsContent value="signin" className="pt-6">
                <SignInForm />
              </TabsContent>
              <TabsContent value="signup" className="pt-6">
                <SignUpForm />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
