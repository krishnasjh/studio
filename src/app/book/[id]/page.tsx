
'use client';

import { useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useFirestore, useUser, useDoc, useMemoFirebase, addDocumentNonBlocking, useCollection } from '@/firebase';
import { doc, collection, query, orderBy } from 'firebase/firestore';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Loader2, Star, ExternalLink, ArrowLeft } from 'lucide-react';
import StardustBackground from '@/components/stardust-background';
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

export default function BookPage() {
    const router = useRouter();
    const params = useParams();
    const bookId = params.id as string;
    const { toast } = useToast();

    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();

    const [userRating, setUserRating] = useState(0);
    const [userComment, setUserComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const bookDocRef = useMemoFirebase(() => {
        if (!firestore || !bookId) return null;
        return doc(firestore, 'books', bookId);
    }, [firestore, bookId]);

    const { data: book, isLoading: isBookLoading } = useDoc(bookDocRef);

    const reviewsQuery = useMemoFirebase(() => {
        if (!firestore || !bookId) return null;
        return query(collection(firestore, 'books', bookId, 'reviews'), orderBy('createdAt', 'desc'));
    }, [firestore, bookId]);

    const { data: reviews, isLoading: areReviewsLoading } = useCollection(reviewsQuery);


    const handleOpenLink = () => {
        if (book?.link) {
            window.open(book.link, '_blank', 'noopener,noreferrer');
        }
    };

    const handleSubmitReview = () => {
        if (!user || !firestore) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to submit a review.' });
            return;
        }
        if (userRating === 0) {
            toast({ variant: 'destructive', title: 'Error', description: 'Please provide a rating.' });
            return;
        }
        
        setIsSubmitting(true);
        const reviewCollectionRef = collection(firestore, 'books', bookId, 'reviews');
        
        const newReview = {
            userId: user.uid,
            rating: userRating,
            comment: userComment,
            createdAt: new Date(),
            author: {
                displayName: user.displayName,
                photoURL: user.photoURL,
            }
        };

        addDocumentNonBlocking(reviewCollectionRef, newReview).then(() => {
            toast({ title: 'Success', description: 'Your review has been submitted!' });
            setUserRating(0);
            setUserComment('');
        }).catch((error) => {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not submit review.' });
            console.error(error);
        }).finally(() => {
            setIsSubmitting(false);
        });
    };

    if (isBookLoading || isUserLoading) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
                <Loader2 className="h-12 w-12 animate-spin" />
            </div>
        );
    }
    
    if (!book) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-background">
                <div className="text-center">
                    <p className="text-xl font-semibold">Book not found</p>
                    <Button onClick={() => router.back()} className="mt-4">Go Back</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background text-foreground">
            <StardustBackground />
            <header className="sticky top-0 z-20 flex items-center gap-4 p-4 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                <Button variant="ghost" size="icon" onClick={() => router.back()}>
                    <ArrowLeft />
                </Button>
                <h1 className="text-xl font-bold truncate">{book.name}</h1>
            </header>
            <main className="container mx-auto p-4 md:p-6 animate-in fade-in-0 slide-in-from-bottom-10 duration-700">
                <Card className="overflow-hidden bg-card/80 backdrop-blur-sm border-border/20">
                    {book.photoLink && (
                        <div className="mx-auto w-full max-w-[400px] aspect-[2/3] relative">
                            <Image 
                                src={book.photoLink} 
                                alt={book.name} 
                                fill
                                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                className="object-contain"
                            />
                        </div>
                    )}
                    <CardHeader>
                        <CardTitle className="text-3xl font-headline">{book.name}</CardTitle>
                        <CardDescription className="text-lg">by {book.author}</CardDescription>
                    </CardHeader>
                    <CardContent className="p-6 pt-0 space-y-6">
                        <div>
                             <div className="flex justify-between items-center mb-2">
                                <h3 className="font-semibold text-lg">Summary</h3>
                                <Button onClick={handleOpenLink} size="sm">
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Get Book
                                </Button>
                            </div>
                            <p className="text-muted-foreground leading-relaxed">{book.bio}</p>
                        </div>

                        {typeof book.rating === 'number' && book.rating > 0 && (
                            <div>
                                <h3 className="font-semibold text-lg mb-2">Admin's Review</h3>
                                <div className="flex items-center gap-2">
                                    {[...Array(5)].map((_, i) => (
                                        <Star key={i} className={`h-5 w-5 ${i < book.rating ? 'text-yellow-400 fill-current' : 'text-gray-500'}`} />
                                    ))}
                                    <span className="text-sm text-muted-foreground">({book.rating.toFixed(1)})</span>
                                </div>
                                {book.comment && (
                                    <blockquote className="mt-2 border-l-2 pl-4 italic text-muted-foreground">
                                        "{book.comment}"
                                    </blockquote>
                                )}
                            </div>
                        )}

                        <Separator />

                        <div>
                             <h3 className="font-semibold text-lg mb-4">Leave Your Review</h3>
                             <div className="space-y-4">
                                <div>
                                    <Label className="mb-2 block">Your Rating</Label>
                                    <div className="flex items-center gap-1">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                            <Star
                                                key={star}
                                                className={`h-8 w-8 cursor-pointer transition-colors ${userRating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600 hover:text-gray-400'}`}
                                                onClick={() => setUserRating(star)}
                                            />
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <Label htmlFor="userComment" className="mb-2 block">Your Comment</Label>
                                     <Textarea
                                        id="userComment"
                                        value={userComment}
                                        onChange={(e) => setUserComment(e.target.value)}
                                        placeholder="Share your thoughts about this book..."
                                        rows={4}
                                    />
                                </div>
                                <Button onClick={handleSubmitReview} disabled={isSubmitting || userRating === 0}>
                                    {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                                    Submit Review
                                </Button>
                             </div>
                        </div>

                        <Separator />

                        <div>
                            <h3 className="font-semibold text-lg mb-4">Community Reviews</h3>
                            {areReviewsLoading ? (
                                <div className="flex items-center justify-center p-4">
                                    <Loader2 className="h-8 w-8 animate-spin" />
                                </div>
                            ) : reviews && reviews.length > 0 ? (
                                <div className="space-y-6">
                                    {reviews.map((review) => (
                                        <div key={review.id} className="flex gap-4">
                                            <Avatar className="h-10 w-10">
                                                <AvatarImage src={review.author?.photoURL || ''} alt={review.author?.displayName || ''} />
                                                <AvatarFallback>{(review.author?.displayName || 'U').charAt(0).toUpperCase()}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1">
                                                <div className="flex items-center justify-between">
                                                    <p className="font-semibold">{review.author?.displayName}</p>
                                                    <div className="flex items-center gap-1">
                                                        {[...Array(5)].map((_, i) => (
                                                            <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-500'}`} />
                                                        ))}
                                                    </div>
                                                </div>
                                                <p className="text-muted-foreground mt-1">{review.comment}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-muted-foreground text-center py-4">No reviews yet. Be the first to leave one!</p>
                            )}
                        </div>


                    </CardContent>
                </Card>
            </main>
        </div>
    );
}
