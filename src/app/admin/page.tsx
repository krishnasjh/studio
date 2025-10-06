'use client';

import { useState, useEffect } from 'react';
import { useFirestore, useAuth, useUser } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';

export default function AdminPage() {
  const firestore = useFirestore();
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const [bookName, setBookName] = useState('');
  const [bookBio, setBookBio] = useState('');
  const [bookAuthor, setBookAuthor] = useState('');
  const [bookLink, setBookLink] = useState('');
  const [bookPhotoLink, setBookPhotoLink] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    // When the page loads, if there is no user, sign in anonymously.
    if (!isUserLoading && !user) {
      initiateAnonymousSignIn(auth);
    }
  }, [auth, user, isUserLoading]);
  
  const booksCollection = collection(firestore, 'books');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookName || !bookBio || !bookAuthor || !bookLink || !bookPhotoLink) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Please fill out all fields.',
      });
      return;
    }
    
    // Ensure we have a user before submitting.
    if (!user) {
        toast({
        variant: 'destructive',
        title: 'Authentication Error',
        description: 'Not authenticated. Please wait a moment and try again.',
      });
      return;
    }

    setIsSubmitting(true);
    
    const newBook = {
      name: bookName,
      bio: bookBio,
      author: bookAuthor,
      link: bookLink,
      photoLink: bookPhotoLink,
    };

    try {
      addDocumentNonBlocking(booksCollection, newBook);

      toast({
        title: 'Success',
        description: 'Book added successfully!',
      });
      // Clear form
      setBookName('');
      setBookBio('');
      setBookAuthor('');
      setBookLink('');
      setBookPhotoLink('');
    } catch (error: any) {
       toast({
        variant: 'destructive',
        title: 'Uh oh! Something went wrong.',
        description: error.message || 'Could not add book.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (isUserLoading) {
    return (
       <div className="flex min-h-screen items-center justify-center p-4">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>Admin Panel</CardTitle>
          <CardDescription>Add a new book to the Space Study library.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="bookName">Book Name</Label>
              <Input
                id="bookName"
                value={bookName}
                onChange={(e) => setBookName(e.target.value)}
                placeholder="e.g., The Hitchhiker's Guide to the Galaxy"
                required
              />
            </div>
             <div className="space-y-2">
              <Label htmlFor="bookAuthor">Author</Label>
              <Input
                id="bookAuthor"
                value={bookAuthor}
                onChange={(e) => setBookAuthor(e.target.value)}
                placeholder="e.g., Douglas Adams"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bookBio">Book Bio</Label>
              <Textarea
                id="bookBio"
                value={bookBio}
                onChange={(e) => setBookBio(e.target.value)}
                placeholder="A brief summary of the book..."
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bookLink">Book Link</Label>
              <Input
                id="bookLink"
                type="url"
                value={bookLink}
                onChange={(e) => setBookLink(e.target.value)}
                placeholder="https://example.com/book"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="bookPhotoLink">Book Photo Link</Label>
              <Input
                id="bookPhotoLink"
                type="url"
                value={bookPhotoLink}
                onChange={(e) => setBookPhotoLink(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting || !user}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Add Book
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
