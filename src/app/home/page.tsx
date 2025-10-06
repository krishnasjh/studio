'use client';

import { useAuth, useUser } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';
import { Home, Search, User as UserIcon, LogOut, MoreVertical } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import StardustBackground from '@/components/stardust-background';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SpaceStudyLogo } from '@/components/logo';

export default function HomePage() {
  const { user, isUserLoading } = useUser();
  const auth = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('home');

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

  const renderContent = () => {
    switch (activeTab) {
      case 'home':
        return <HomeContent />;
      case 'search':
        return <SearchContent />;
      case 'profile':
        return <ProfileContent user={user} onSignOut={handleSignOut} />;
      default:
        return <HomeContent />;
    }
  };

  if (isUserLoading || !user) {
    return null; // Or a loading spinner
  }

  return (
    <div className="flex h-screen w-full flex-col bg-background">
      <StardustBackground />
      <header className="flex items-center justify-between p-4 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10">
        <SpaceStudyLogo />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || ''} />
                <AvatarFallback>{user?.displayName?.charAt(0) || user?.email?.charAt(0)}</AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">{user?.displayName}</p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user?.email}
                </p>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleSignOut}>
              <LogOut className="mr-2 h-4 w-4" />
              <span>Log out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="animate-in fade-in-0 slide-in-from-bottom-10 duration-700">
         {renderContent()}
        </div>
      </main>

      <footer className="sticky bottom-0 w-full border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10">
        <nav className="flex items-center justify-around h-16">
          <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center space-y-1 ${activeTab === 'home' ? 'text-primary' : 'text-muted-foreground'}`}>
            <Home />
            <span className="text-xs">Home</span>
          </button>
          <button onClick={() => setActiveTab('search')} className={`flex flex-col items-center space-y-1 ${activeTab === 'search' ? 'text-primary' : 'text-muted-foreground'}`}>
            <Search />
            <span className="text-xs">Search</span>
          </button>
          <button onClick={() => setActiveTab('profile')} className={`flex flex-col items-center space-y-1 ${activeTab === 'profile' ? 'text-primary' : 'text-muted-foreground'}`}>
            <UserIcon />
            <span className="text-xs">Profile</span>
          </button>
        </nav>
      </footer>
    </div>
  );
}


function HomeContent() {
  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-2xl font-bold">Welcome Home, Explorer!</h2>
        <p className="text-muted-foreground mt-2">This is your mission control. Check out the latest updates from across the galaxy.</p>
      </CardContent>
    </Card>
  )
}

function SearchContent() {
  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-2xl font-bold">Search the Cosmos</h2>
        <p className="text-muted-foreground mt-2">Find new planets, stars, and galaxies. The universe is at your fingertips.</p>
      </CardContent>
    </Card>
  )
}

function ProfileContent({ user, onSignOut }: { user: any, onSignOut: () => void }) {
  return (
    <Card>
      <CardContent className="p-6 flex flex-col">
        <div className="flex justify-between items-start">
            <div className="flex flex-col items-center text-center w-full">
              <Avatar className="h-24 w-24 mb-4">
                <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || ''} />
                <AvatarFallback className="text-4xl">{user?.displayName?.charAt(0) || user?.email?.charAt(0)}</AvatarFallback>
              </Avatar>
              <h2 className="text-2xl font-bold">{user?.displayName}</h2>
              <p className="text-muted-foreground">{user?.email}</p>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => { /* TODO: Create Post */ }}>
                  Create Post
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onSignOut} className="text-destructive">
                  Log Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  )
}
