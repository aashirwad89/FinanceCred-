import React, { useEffect, useId, useRef } from 'react';
import { LuX } from 'react-icons/lu';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  size?: 'md' | 'lg';
  children: React.ReactNode;
  footer?: React.ReactNode;
}

/**
 * Native <dialog> modal following Modern Web Guidance:
 * - Uses showModal() for top-layer focus containment, inert background, and Esc handling
 * - Uses closedby="any" with pointerdown/pointerup outside fallback for cross-browser light dismiss
 * - No redundant role="dialog" or aria-modal attributes
 */
export const ModalDialog: React.FC<ModalDialogProps> = ({
  open,
  onClose,
  title,
  subtitle,
  size = 'md',
  children,
  footer,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutsideRef.current = isOutside(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutsideRef.current && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener('close', handleClose);
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', handlePointerDown);
      dialog.addEventListener('pointerup', handlePointerUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      {...({ closedby: 'any' } as Record<string, string>)}
      className={`fc-dialog ${size === 'lg' ? 'fc-dialog-lg' : ''}`}
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#ECEAE2] bg-[#FAFAF7]/70 px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h1
            id={titleId}
            className="font-display text-lg font-semibold tracking-tight text-[#0B172A]"
          >
            {title}
          </h1>
          {subtitle && (
            <p className="mt-0.5 text-xs text-[#5E6C80] sm:text-sm">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-[#5E6C80] transition-colors hover:border-[#E6E4DC] hover:bg-white hover:text-[#0B172A] focus-visible:outline-2 focus-visible:outline-[#20B99A]"
        >
          <LuX className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>

      {footer && (
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#ECEAE2] bg-[#FAFAF7]/70 px-5 py-3.5 sm:px-6">
          {footer}
        </div>
      )}
    </dialog>
  );
};
