import { motion } from 'framer-motion';
import { ChevronUp } from 'lucide-react';
import { Button } from '@/components/ui/button';

type Props = {
  onClick: () => void;
};

export function ScrollToTopButton({ onClick }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ type: 'spring', stiffness: 400, damping: 25 }}
      className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(1rem,env(safe-area-inset-right))] z-[1000]"
    >
      <Button
        size="icon"
        className="h-11 w-11 rounded-full shadow-lg bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        onClick={onClick}
        aria-label="scroll to top"
      >
        <ChevronUp className="h-5 w-5 shrink-0" strokeWidth={2} />
      </Button>
    </motion.div>
  );
}
