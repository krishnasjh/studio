'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { SplashScreen } from '@/components/splash-screen';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SignInForm } from '@/components/auth/sign-in-form';
import { SignUpForm } from '@/components/auth/sign-up-form';
import StardustBackground from '@/components/stardust-background';
import { SpaceStudyLogo } from '@/components/logo';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Rocket } from 'lucide-react';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  const [password, setPassword] = useState('');
  const [isAdminDialogOpen, setIsAdminDialogOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 1000); // Reduced splash screen time

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isUserLoading && user) {
      router.replace('/home');
    }
  }, [user, isUserLoading, router]);


  const handleAdminLogin = () => {
    // Simple password check
    if (password === '8858825412') {
      toast({ title: 'Success', description: 'Welcome, Admin!' });
      setIsAdminDialogOpen(false);
      router.push('/admin');
    } else {
      toast({ variant: 'destructive', title: 'Error', description: 'Incorrect password.' });
    }
    setPassword('');
  };

  // While checking auth state or showing splash, show the splash screen
  if (loading || isUserLoading) {
    return <SplashScreen />;
  }

  // If user is logged in, they will be redirected by the useEffect, so we can return null here to avoid flicker.
  if (user) {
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
        <div className="flex flex-col items-center justify-center mb-8">
            <div className="relative p-4 bg-primary rounded-full mb-4">
                <Rocket className="relative z-10 text-primary-foreground h-10 w-10" />
            </div>
            <span className="text-4xl font-bold text-foreground font-headline">Space Study</span>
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
        <div className="text-center mt-4">
          <Dialog open={isAdminDialogOpen} onOpenChange={setIsAdminDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="link">Admin Panel</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>Admin Access</DialogTitle>
                <DialogDescription>Enter the password to access the admin panel.</DialogDescription>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleAdminLogin();
                }}
                className="grid gap-4 py-4"
              >
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="password" className="text-right">
                    Password
                  </Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="col-span-3"
                  />
                </div>
                 <DialogFooter>
                    <Button type="submit">Login</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </main>
  );
}
