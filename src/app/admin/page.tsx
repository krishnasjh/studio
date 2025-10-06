'use client';

import { useState, useEffect } from 'react';
import { useFirestore, useAuth, useUser, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Star, ExternalLink } from 'lucide-react';
import { addDocumentNonBlocking } from '@/firebase';
import { initiateAnonymousSignIn } from '@/firebase/non-blocking-login';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';


export default function AdminPage() {
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  
  useEffect(() => {
    // When the page loads, if there is no user, sign in anonymously.
    if (!isUserLoading && !user && auth) {
      initiateAnonymousSignIn(auth);
    }
  }, [auth, user, isUserLoading]);
  
  if (isUserLoading) {
    return (
       <div className="flex min-h-screen items-center justify-center p-4">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-4xl">
        <CardHeader>
          <CardTitle>Admin Panel</CardTitle>
          <CardDescription>Manage your Space Study application.</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="add-book">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="add-book">Add Book</TabsTrigger>
              <TabsTrigger value="all-users">All Users</TabsTrigger>
            </TabsList>
            <TabsContent value="add-book" className="pt-6">
              <AddBookForm />
            </TabsContent>
            <TabsContent value="all-users" className="pt-6">
              <AllUsersList />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}


function AddBookForm() {
    const firestore = useFirestore();
    const { user } = useUser();
    const { toast } = useToast();

    const [bookName, setBookName] = useState('');
    const [bookBio, setBookBio] = useState('');
    const [bookAuthor, setBookAuthor] = useState('');
    const [bookLink, setBookLink] = useState('');
    const [bookPhotoLink, setBookPhotoLink] = useState('');
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const booksCollectionRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return collection(firestore, 'books');
    }, [firestore]);

    const handleOpenLink = () => {
        if (bookLink) {
            window.open(bookLink, '_blank', 'noopener,noreferrer');
        } else {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Please enter a book link first.',
            });
        }
    }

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
        
        if (!user || !booksCollectionRef) {
            toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'Not authenticated or database not ready. Please wait a moment and try again.',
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
            rating: rating,
            comment: comment,
        };

        addDocumentNonBlocking(booksCollectionRef, newBook).then(() => {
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
            setRating(0);
            setComment('');
        }).catch((error: any) => {
             toast({
                variant: 'destructive',
                title: 'Uh oh! Something went wrong.',
                description: error.message || 'Could not add book.',
            });
        }).finally(() => {
            setIsSubmitting(false);
        });
    };

    return (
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
              <div className="flex items-center gap-2">
                <Input
                    id="bookLink"
                    type="url"
                    value={bookLink}
                    onChange={(e) => setBookLink(e.target.value)}
                    placeholder="https://example.com/book"
                    required
                />
                <Button type="button" variant="outline" size="icon" onClick={handleOpenLink} aria-label="Open link in new tab">
                    <ExternalLink className="h-4 w-4"/>
                </Button>
              </div>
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
            <div className="space-y-2">
                <Label>Rating</Label>
                <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                        key={star}
                        className={`h-6 w-6 cursor-pointer ${rating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-400'}`}
                        onClick={() => setRating(star)}
                        />
                    ))}
                </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="comment">Comment</Label>
              <Textarea
                id="comment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Add a comment about the book..."
              />
            </div>
            <Button type="submit" className="w-full" disabled={isSubmitting || !user}>
              {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Add Book
            </Button>
        </form>
    )
}

function AllUsersList() {
  const firestore = useFirestore();
  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'users'));
  }, [firestore]);

  const { data: users, isLoading } = useCollection(usersQuery);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="border rounded-md">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Avatar</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>User ID</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users && users.length > 0 ? (
            users.map((user) => (
              <TableRow key={user.id}>
                <TableCell>
                  <Avatar className="h-9 w-9">
                    <AvatarImage src={user.photoURL || ''} alt={user.email || ''} />
                    <AvatarFallback>{(user.email || 'U').charAt(0).toUpperCase()}</AvatarFallback>
                  </Avatar>
                </TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell className="font-mono text-xs">{user.id}</TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={3} className="h-24 text-center">
                No users found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
