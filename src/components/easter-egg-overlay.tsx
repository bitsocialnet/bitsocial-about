import { AnimatePresence, m } from "framer-motion";
import { useEffect } from "react";
import { createPortal } from "react-dom";

type EasterEggOverlayProps = {
  alt: string;
  imageSrc: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export default function EasterEggOverlay({
  alt,
  imageSrc,
  open,
  onOpenChange,
}: EasterEggOverlayProps) {
  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }

      event.preventDefault();
      onOpenChange(false);
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onOpenChange, open]);

  const overlay = (
    <AnimatePresence>
      {open && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          onClick={() => onOpenChange(false)}
        >
          <m.div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            className="max-h-[90vh] max-w-[90vw] cursor-pointer"
            onMouseDown={(e) => {
              e.stopPropagation();
              e.preventDefault();
            }}
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              onOpenChange(false);
            }}
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3 }}
          >
            <img src={imageSrc} alt={alt} className="max-h-[90vh] max-w-[90vw]" />
          </m.div>
        </m.div>
      )}
    </AnimatePresence>
  );

  if (typeof document === "undefined") {
    return overlay;
  }

  return createPortal(overlay, document.body);
}
