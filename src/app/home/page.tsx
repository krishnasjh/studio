'use client';

import { useAuth, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { signOut } from 'firebase/auth';
import { Home, Book, User as UserIcon, Loader2, Star, MoreVertical, Search, MessageSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import StardustBackground from '@/components/stardust-background';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SpaceStudyLogo } from '@/components/logo';
import { collection, query, where, orderBy } from 'firebase/firestore';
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
    } else if (!isUserLoading && user && !user.displayName) {
      router.replace('/create-profile');
    }
  }, [user, isUserLoading, router]);

  const handleSignOut = async () => {
    if (!auth) return;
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
        return <ChatListContent />;
      case 'profile':
        return <ProfileContent user={user} />;
      default:
        return <HomeContent />;
    }
  };

  if (isUserLoading || !user || !user.displayName) {
    return (
       <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  const userInitial = user?.displayName?.charAt(0) || user?.email?.charAt(0) || '';
  const avatarColor = userInitial ? getRandomHslColor(userInitial) : 'hsl(var(--muted))';


  return (
    <div className="flex h-screen w-full flex-col bg-background">
      <StardustBackground />
      <header className="flex items-center justify-between p-4 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10">
        <SpaceStudyLogo />
        <div className="flex items-center gap-4">
           <span className="text-sm font-medium hidden sm:inline">{user.displayName}</span>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreVertical className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setActiveTab('profile')}>
                Profile
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={handleSignOut} className="text-destructive">
                Log Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Avatar className="h-9 w-9">
            <AvatarImage src={user?.photoURL || ''} alt={user?.displayName || ''} />
            <AvatarFallback style={{ backgroundColor: avatarColor }} className="text-sm">
              {userInitial.toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </div>
      </header>

      <main className="flex-1 overflow-y-auto p-4 md:p-6 mb-16">
        <div className="animate-in fade-in-0 slide-in-from-bottom-10 duration-700">
         {renderContent()}
        </div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 w-full border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10">
        <nav className="flex items-center justify-around h-16">
          <button onClick={() => setActiveTab('home')} className={`flex flex-col items-center space-y-1 ${activeTab === 'home' ? 'text-primary' : 'text-muted-foreground'}`}>
            <Home />
            <span className="text-xs">Home</span>
          </button>
          <button onClick={() => setActiveTab('books')} className={`flex flex-col items-center space-y-1 ${activeTab === 'books' ? 'text-primary' : 'text-muted-foreground'}`}>
            <Book />
            <span className="text-xs">Books</span>
          </button>
          <button onClick={() => setActiveTab('search')} className={`flex flex-col items-center space-y-1 ${activeTab === 'search' ? 'text-primary' : 'text-muted-foreground'}`}>
            <Search />
            <span className="text-xs">Search</span>
          </button>
          <button onClick={() => setActiveTab('chat')} className={`flex flex-col items-center space-y-1 ${activeTab === 'chat' ? 'text-primary' : 'text-muted-foreground'}`}>
            <MessageSquare />
            <span className="text-xs">Chat</span>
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
  const { user } = useUser();
  return (
    <Card>
      <CardHeader>
        <CardTitle>Welcome Home, {user?.displayName || 'Explorer'}!</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">This is your mission control. Check out the latest updates from across the galaxy.</p>
      </CardContent>
    </Card>
  )
}

function BooksContent() {
  const firestore = useFirestore();
  const router = useRouter();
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
  
  const handleBookClick = (bookId: string) => {
    // This will be built out in a future step.
    // router.push(`/books/${bookId}`);
    console.log(`Navigating to book ${bookId}`);
  };

  return (
    <div className="space-y-4">
       <div className="relative">
        <Input
          type="search"
          placeholder="Search for books or authors..."
          className="pl-4 w-full bg-background/50 border-2 border-primary/20 focus-visible:ring-primary focus-visible:ring-2 focus-visible:ring-offset-background focus-visible:ring-offset-2 h-12 rounded-full"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      {isLoading && <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div>}
      <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {filteredBooks?.map(book => (
          <Card key={book.id} className="overflow-hidden bg-card/80 backdrop-blur-sm border-border/20 hover:border-primary/50 transition-all cursor-pointer group grid grid-cols-3 gap-3" onClick={() => handleBookClick(book.id)}>
              <div className="aspect-w-3 aspect-h-4 relative col-span-1">
                 <Image 
                  src={book.photoLink} 
                  alt={book.name} 
                  fill
                  className="object-cover rounded-l-lg"
                />
              </div>
              <CardContent className="p-3 col-span-2">
                <h3 className="font-bold text-sm truncate group-hover:text-primary">{book.name}</h3>
                <p className="text-xs text-muted-foreground">by {book.author}</p>
                 <div className="flex items-center gap-1 mt-2">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 text-yellow-400 fill-current" />
                    ))}
                     <span className="text-xs text-muted-foreground ml-1">(4.5)</span>
                </div>
              </CardContent>
          </Card>
        ))}
      </div>
       {filteredBooks && filteredBooks.length === 0 && !isLoading && (
        <div className="text-center text-muted-foreground mt-8 py-10 border-2 border-dashed rounded-lg">
          <Book className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No Books Found</h3>
          <p className="mt-1 text-sm">No books match your search. Try another term or add a book from the admin panel.</p>
        </div>
      )}
    </div>
  )
}

function ProfileContent({ user }: { user: any }) {
  
  const userInitial = user?.displayName?.charAt(0) || user?.email?.charAt(0) || '';
  const avatarColor = userInitial ? getRandomHslColor(userInitial) : 'hsl(var(--muted))';

  return (
    <Card className="bg-card/80 backdrop-blur-sm border-border/20">
      <CardContent className="p-6 flex flex-col items-center">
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

function SearchContent() {
  const firestore = useFirestore();
  const { user: currentUser } = useUser();
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');

  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'));
  }, [firestore]);

  const { data: users, isLoading } = useCollection(usersQuery);

  const filteredUsers = users?.filter(user =>
    user.id !== currentUser?.uid && (
      user.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );
  
  const handleUserClick = (userId: string) => {
    router.push(`/chat/${userId}`);
  };

  const userInitial = (user: any) => user?.displayName?.charAt(0) || user?.email?.charAt(0) || '';
  
  return (
    <div className="space-y-4">
      <div className="relative">
        <Input
          type="search"
          placeholder="Search for users..."
          className="pl-4 w-full bg-background/50 border-2 border-primary/20 focus-visible:ring-primary focus-visible:ring-2 focus-visible:ring-offset-background focus-visible:ring-offset-2 h-12 rounded-full"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      {isLoading && <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div>}
      <div className="space-y-2">
        {filteredUsers?.map(user => (
          <Card key={user.id} className="bg-card/80 backdrop-blur-sm border-border/20 hover:border-primary/50 transition-all cursor-pointer" onClick={() => handleUserClick(user.id)}>
            <CardContent className="p-3 flex items-center gap-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                <AvatarFallback style={{ backgroundColor: getRandomHslColor(userInitial(user)) }}>
                  {userInitial(user).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-semibold">{user.displayName}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
      {filteredUsers && filteredUsers.length === 0 && !isLoading && (
        <div className="text-center text-muted-foreground mt-8 py-10 border-2 border-dashed rounded-lg">
          <UserIcon className="mx-auto h-12 w-12 text-muted-foreground" />
          <h3 className="mt-4 text-lg font-semibold">No Users Found</h3>
          <p className="mt-1 text-sm">No users match your search.</p>
        </div>
      )}
    </div>
  );
}

function ChatListContent() {
  const firestore = useFirestore();
  const { user: currentUser } = useUser();
  const router = useRouter();

  const chatsQuery = useMemoFirebase(() => {
    if (!firestore || !currentUser?.uid) return null;
    return query(
      collection(firestore, 'chats'), 
      where('participants', 'array-contains', currentUser.uid),
      orderBy('lastMessageAt', 'desc')
    );
  }, [firestore, currentUser?.uid]);

  const { data: chats, isLoading } = useCollection(chatsQuery);

  const getOtherParticipant = (chat: any) => {
    if (!currentUser) return null;
    return chat.participantDetails.find((p: any) => p.uid !== currentUser.uid);
  };
  
  const handleChatClick = (otherUserId: string) => {
    router.push(`/chat/${otherUserId}`);
  }

  if (isLoading) {
    return <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div>;
  }
  
  return (
    <div className="space-y-2">
      <Card>
        <CardHeader>
          <CardTitle>Chats</CardTitle>
          <CardDescription>Your recent conversations.</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="space-y-1">
            {chats && chats.length > 0 ? (
              chats.map(chat => {
                const otherParticipant = getOtherParticipant(chat);
                if (!otherParticipant) return null;
                const avatarInitial = otherParticipant.displayName?.charAt(0) || otherParticipant.email?.charAt(0) || 'U';

                return (
                  <div key={chat.id} onClick={() => handleChatClick(otherParticipant.uid)} className="flex items-center gap-4 p-3 hover:bg-muted/50 cursor-pointer rounded-lg mx-2 transition-colors">
                    <Avatar className="h-12 w-12">
                       <AvatarImage src={otherParticipant.photoURL || ''} alt={otherParticipant.displayName || ''} />
                       <AvatarFallback style={{ backgroundColor: getRandomHslColor(avatarInitial) }}>
                         {avatarInitial.toUpperCase()}
                       </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 truncate">
                       <p className="font-semibold truncate">{otherParticipant.displayName || otherParticipant.email}</p>
                       <p className="text-sm text-muted-foreground truncate">{chat.lastMessage}</p>
                    </div>
                  </div>
                )
              })
            ) : (
               <div className="text-center text-muted-foreground p-10">
                 <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground" />
                 <h3 className="mt-4 text-lg font-semibold">No Chats Yet</h3>
                 <p className="mt-1 text-sm">Start a conversation from the Search tab.</p>
               </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
