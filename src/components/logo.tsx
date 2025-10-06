import { cn } from "@/lib/utils";
import { Rocket } from "lucide-react";

export const SpaceStudyLogo = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
    <div className={cn("flex items-center space-x-3", className)} {...props}>
      <div className="relative p-2 bg-primary rounded-full">
        <Rocket className="relative z-10 text-primary-foreground" />
      </div>
      <span className="text-2xl font-bold text-foreground font-headline">Space Study</span>
    </div>
);
