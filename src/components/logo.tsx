import { cn } from "@/lib/utils";

export const SpaceStudyLogo = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={cn("flex items-center space-x-2", className)} {...props}>
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-primary">
        <path d="M12 2L9.46 8.54L2 9.46L7.46 14.46L6.08 22L12 18.54L17.92 22L16.54 14.46L22 9.46L14.54 8.54L12 2Z" fill="currentColor"/>
        <path d="M5 5L3.5 8L2 5L3.5 2L5 5Z" fill="currentColor" fillOpacity="0.7"/>
        <path d="M19 8L17.5 11L16 8L17.5 5L19 8Z" fill="currentColor" fillOpacity="0.7"/>
      </svg>
      <span className="text-2xl font-bold text-foreground font-headline">Space Study</span>
    </div>
);
