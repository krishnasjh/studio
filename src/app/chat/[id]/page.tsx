'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, where, getDocs, doc, setDoc, addDoc, serverTimestamp, orderBy, limit, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Send, ArrowLeft } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardHeader, CardContent, CardFooter } from '@/components/ui/card';
import StardustBackground from '@/components/stardust-background';

// Helper to generate a consistent chat ID
const getChatId = (uid1: string, uid2: string) => {
  return uid1 < uid2 ? `${uid1}_${uid2}` : `${uid2}_${uid1}`;
};

export default function ChatPage() {
  const router = useRouter();
  const params = useParams();
  const otherUserId = params.id as string;

  const firestore = useFirestore();
  const { user: currentUser, isUserLoading } = useUser();

  const [otherUser, setOtherUser] = useState<any>(null);
  const [chatId, setChatId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    if (currentUser && otherUserId) {
      const determinedChatId = getChatId(currentUser.uid, otherUserId);
      setChatId(determinedChatId);
      
      const userDocRef = doc(firestore, 'users', otherUserId);
      getDocs(query(collection(firestore, 'users'), where('uid', '==', otherUserId))).then(snapshot => {
        if (!snapshot.empty) {
          setOtherUser({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() });
        }
      });
    }
  }, [currentUser, otherUserId, firestore]);

  const messagesQuery = useMemoFirebase(() => {
    if (!chatId) return null;
    return query(collection(firestore, 'chats', chatId, 'messages'), orderBy('createdAt', 'asc'), limit(50));
  }, [chatId, firestore]);

  const { data: messages, isLoading: isLoadingMessages } = useCollection(messagesQuery);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !currentUser || !chatId || !otherUser) return;

    setIsSending(true);

    const chatDocRef = doc(firestore, 'chats', chatId);
    const messagesColRef = collection(chatDocRef, 'messages');
    
    const newMessage = {
      content: message,
      senderId: currentUser.uid,
      createdAt: serverTimestamp(),
    };

    try {
      // Add the message
      await addDoc(messagesColRef, newMessage);

      // Update the chat document with the last message
      await setDoc(chatDocRef, {
        participants: [currentUser.uid, otherUserId],
        participantDetails: [
          { uid: currentUser.uid, displayName: currentUser.displayName, photoURL: currentUser.photoURL },
          { uid: otherUser.uid, displayName: otherUser.displayName, photoURL: otherUser.photoURL },
        ],
        lastMessage: message,
        lastMessageAt: serverTimestamp(),
      }, { merge: true });

      setMessage('');
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsSending(false);
    }
  };
  
  if (isUserLoading || !otherUser) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col bg-background">
        <StardustBackground />
        <header className="flex items-center gap-4 p-4 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10 sticky top-0">
            <Button variant="ghost" size="icon" onClick={() => router.back()}>
                <ArrowLeft />
            </Button>
             <Avatar>
                <AvatarImage src={otherUser.photoURL || ''} alt={otherUser.displayName || ''} />
                <AvatarFallback>{otherUser.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
            </Avatar>
            <h1 className="text-xl font-bold">{otherUser.displayName}</h1>
        </header>

        <main className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
            {isLoadingMessages && <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-primary"/></div>}
            
            {messages?.map(msg => (
                <div key={msg.id} className={`flex items-end gap-2 ${msg.senderId === currentUser?.uid ? 'justify-end' : 'justify-start'}`}>
                    {msg.senderId !== currentUser?.uid && (
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={otherUser.photoURL || ''} />
                            <AvatarFallback>{otherUser.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                    )}
                    <div className={`max-w-xs md:max-w-md rounded-lg px-4 py-2 ${msg.senderId === currentUser?.uid ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                        <p>{msg.content}</p>
                    </div>
                     {msg.senderId === currentUser?.uid && (
                        <Avatar className="h-8 w-8">
                            <AvatarImage src={currentUser?.photoURL || ''} />
                            <AvatarFallback>{currentUser?.displayName?.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                    )}
                </div>
            ))}
            <div ref={messagesEndRef} />
        </main>

        <footer className="sticky bottom-0 w-full border-t border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10 p-4">
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
                <Input 
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    placeholder="Type a message..."
                    autoComplete="off"
                    disabled={isSending}
                />
                <Button type="submit" size="icon" disabled={!message.trim() || isSending}>
                    {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                </Button>
            </form>
        </footer>
    </div>
  );
}