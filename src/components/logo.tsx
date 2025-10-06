import { cn } from "@/lib/utils";
import { Rocket } from "lucide-react";

export const SpaceStudyLogo = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={cn("flex items-center space-x-3", className)} {...props}>
      <div className="relative p-2 bg-primary rounded-full">
        <Rocket className="relative z-10 text-primary-foreground" />
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-4 bg-orange-500 rounded-full blur-[3px] animate-pulse"></div>
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-3 bg-yellow-300 rounded-full blur-[4px] animate-pulse delay-100"></div>
      </div>
      <span className="text-2xl font-bold text-foreground font-headline">Space Study</span>
    </div>
);
