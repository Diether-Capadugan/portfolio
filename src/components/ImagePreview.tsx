import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

type ImagePreviewProps = {
  src: string;
  alt: string;
  loading?: 'eager' | 'lazy';
};

export default function ImagePreview({
  src,
  alt,
  loading = 'lazy',
}: ImagePreviewProps) {
  const [isOpen, setIsOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  const closePreview = () => {
    setIsOpen(false);
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closePreview();
      }
    };

    const handleOutsidePress = (event: PointerEvent) => {
      if (
        popoverRef.current &&
        event.target instanceof Node &&
        !popoverRef.current.contains(event.target)
      ) {
        closePreview();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('pointerdown', handleOutsidePress);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('pointerdown', handleOutsidePress);
    };
  }, [isOpen]);

  return (
    <>
      <span
        className="image-preview-trigger"
        onClick={(event) => {
          event.stopPropagation();
          setIsOpen(true);
        }}
      >
        <img src={src} alt={alt} loading={loading} />
      </span>
      {isOpen &&
        createPortal(
          <div className="image-preview-layer">
            <div
              className="image-preview-popover"
              ref={popoverRef}
              role="dialog"
              aria-modal="false"
              aria-label={`${alt} preview`}
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="image-preview-close"
                aria-label="Close image preview"
                onClick={closePreview}
              >
                ×
              </button>
              <img src={src} alt={alt} />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
