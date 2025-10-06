'use client';

import { useAuth, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';
import { Home, Search, User as UserIcon, LogOut, MoreVertical, Book, MessageCircle } from 'lucide-react';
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
import { collection, query } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import Image from 'next/image';
import { Input } from '@/components/ui/input';

// Helper function to generate a random HSL color
const getRandomHslColor = (text: string) => {
  const getHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return hash;
  };

  const hash = getHash(text);
  const h = hash % 360;
  // Keep saturation and lightness in a pleasant range
  return `hsl(${h}, 50%, 60%)`;
};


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
      case 'books':
        return <BooksContent />;
      case 'search':
        return <SearchContent />;
       case 'chat':
        return <ChatContent />;
      case 'profile':
        return <ProfileContent user={user} onSignOut={handleSignOut} />;
      default:
        return <HomeContent />;
    }
  };

  if (isUserLoading || !user) {
    return null; // Or a loading spinner
  }

  const userInitial = user?.displayName?.charAt(0) || user?.email?.charAt(0) || '';
  const avatarColor = userInitial ? getRandomHslColor(userInitial) : 'hsl(var(--muted))';


  return (
    <div className="flex h-screen w-full flex-col bg-background">
      <StardustBackground />
      <header className="flex items-center justify-between p-4 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10">
        <SpaceStudyLogo />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="relative h-8 w-8 rounded-full">
               <Avatar className="h-9 w-9">
                <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || ''} />
                <AvatarFallback style={{ backgroundColor: avatarColor }}>
                  {userInitial.toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-56" align="end" forceMount>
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
          <button onClick={() => setActiveTab('books')} className={`flex flex-col items-center space-y-1 ${activeTab === 'books' ? 'text-primary' : 'text-muted-foreground'}`}>
            <Book />
            <span className="text-xs">Books</span>
          </button>
           <button onClick={() => setActiveTab('chat')} className={`flex flex-col items-center space-y-1 ${activeTab === 'chat' ? 'text-primary' : 'text-muted-foreground'}`}>
            <MessageCircle />
            <span className="text-xs">Chat</span>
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

function BooksContent() {
  const firestore = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');
  
  const booksQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'books'));
  }, [firestore]);

  const { data: books, isLoading } = useCollection(booksQuery);

  const filteredBooks = books?.filter(book => 
    book.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    book.author.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search for books or authors..."
          className="pl-10 w-full bg-muted border-0 focus-visible:ring-primary focus-visible:ring-2 focus-visible:ring-offset-0"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      {isLoading && <div className="text-center"><p>Loading books...</p></div>}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredBooks?.map(book => (
          <Card key={book.id} className="overflow-hidden">
             <a href={book.link} target="_blank" rel="noopener noreferrer">
              <div className="aspect-[4/3] relative">
                <Image 
                  src={book.photoLink} 
                  alt={book.name} 
                  fill
                  className="object-cover"
                />
              </div>
              <CardContent className="p-4">
                <h3 className="font-bold text-lg truncate">{book.name}</h3>
                <p className="text-sm text-muted-foreground">by {book.author}</p>
                <p className="text-sm mt-2 line-clamp-3">{book.bio}</p>
              </CardContent>
            </a>
          </Card>
        ))}
      </div>
       {filteredBooks && filteredBooks.length === 0 && !isLoading && (
        <div className="text-center text-muted-foreground mt-8">
          <p>No books found. Try a different search term.</p>
        </div>
      )}
    </div>
  )
}

function ChatContent() {
  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-2xl font-bold">Your Cosmic Conversations</h2>
        <p className="text-muted-foreground mt-2">Connect with fellow explorers across the galaxy.</p>
      </CardContent>
    </Card>
  )
}

function SearchContent() {
  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-2xl font-bold">Search the Cosmos</h2>
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search for users, posts, and more..."
            className="pl-10 w-full bg-muted border-0 focus-visible:ring-primary focus-visible:ring-2 focus-visible:ring-offset-0"
          />
        </div>
      </CardContent>
    </Card>
  )
}

function ProfileContent({ user, onSignOut }: { user: any, onSignOut: () => void }) {
  
  const userInitial = user?.displayName?.charAt(0) || user?.email?.charAt(0) || '';
  const avatarColor = userInitial ? getRandomHslColor(userInitial) : 'hsl(var(--muted))';

  return (
    <Card>
      <CardContent className="p-6 flex flex-col items-center">
        <div className="w-full flex justify-center relative">
          <div className="absolute top-0 right-0">
             <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreVertical className="h-5 w-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => { /* TODO: Change Profile */ }}>
                  Change Profile
                </DropdownMenuItem>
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
        </div>
        <Avatar className="h-24 w-24 mb-4 mt-8">
          <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || ''} />
          <AvatarFallback className="text-3xl" style={{ backgroundColor: avatarColor }}>
            {userInitial.toUpperCase()}
            </AvatarFallback>
        </Avatar>
        <h2 className="text-2xl font-bold">{user?.displayName}</h2>
        <p className="text-muted-foreground">{user?.email}</p>
      </CardContent>
    </Card>
  )
}
