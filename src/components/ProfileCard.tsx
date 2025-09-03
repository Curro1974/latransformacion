import React, { useState, useEffect, useRef, useCallback } from 'react';

const StatItem: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between text-base">
    <span className="text-slate-400">{label}</span>
    <span className="font-semibold text-slate-100">{value}</span>
  </div>
);

const PhotoUpload: React.FC<{
  label: string;
  image: string | null;
  onUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}> = ({ label, image, onUpload, onRemove }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleClick = () => {
    inputRef.current?.click();
  };

  return (
    <div className="text-center">
      <label className="text-sm font-medium text-slate-400">{label}</label>
      <div className="relative mt-1 group">
        <div
          onClick={handleClick}
          className="aspect-square rounded-lg border-2 border-dashed border-slate-600 flex items-center justify-center bg-slate-700/50 hover:border-blue-500 hover:bg-slate-700 transition-colors cursor-pointer overflow-hidden"
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') handleClick(); }}
          aria-label={`Upload ${label} photo`}
        >
          {image ? (
            <img src={image} alt={label} className="w-full h-full object-cover rounded-lg group-hover:opacity-75 transition-opacity" />
          ) : (
            <div className="text-slate-500">
              <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
              </svg>
              <span className="text-xs">Add Photo</span>
            </div>
          )}
        </div>
         {image && (
          <button
            onClick={(e) => {
              e.stopPropagation(); // Prevent triggering file upload
              onRemove();
            }}
            aria-label={`Remove ${label} photo`}
            className="absolute top-2 right-2 z-10 p-1 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity focus:opacity-100 hover:bg-black/75"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
      <input
        type="file"
        ref={inputRef}
        onChange={onUpload}
        accept="image/*"
        className="hidden"
      />
    </div>
  );
};

const ImageCompareModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  beforeImage: string | null;
  afterImage: string | null;
}> = ({ isOpen, onClose, beforeImage, afterImage }) => {
  const [sliderPosition, setSliderPosition] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);

  const handlePointerMove = useCallback((clientX: number) => {
    if (!isDragging.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const percent = (x / rect.width) * 100;
    setSliderPosition(percent);
  }, []);

  const handleMouseMove = useCallback((event: MouseEvent) => {
    handlePointerMove(event.clientX);
  }, [handlePointerMove]);

  const handleTouchMove = useCallback((event: TouchEvent) => {
    handlePointerMove(event.touches[0].clientX);
  }, [handlePointerMove]);

  const handlePointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  useEffect(() => {
    if (isOpen) {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('touchmove', handleTouchMove);
        window.addEventListener('mouseup', handlePointerUp);
        window.addEventListener('touchend', handlePointerUp);
    }
    
    return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('mouseup', handlePointerUp);
        window.removeEventListener('touchend', handlePointerUp);
    };
  }, [isOpen, handleMouseMove, handleTouchMove, handlePointerUp]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);


  if (!isOpen || !beforeImage || !afterImage) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="relative max-w-4xl w-full max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
        ref={containerRef}
      >
        <img src={beforeImage} alt="Before" className="w-full h-auto object-contain rounded-lg select-none" />
        <div 
          className="absolute top-0 left-0 h-full w-full overflow-hidden select-none"
          style={{ clipPath: `inset(0 ${100 - sliderPosition}% 0 0)` }}
        >
            <img src={afterImage} alt="After" className="w-full h-auto object-contain rounded-lg select-none" />
        </div>
        <div 
          className="absolute top-0 h-full w-1.5 cursor-ew-resize"
          style={{ left: `calc(${sliderPosition}% - 3px)` }}
          onMouseDown={() => isDragging.current = true}
          onTouchStart={() => isDragging.current = true}
        >
            <div className="h-full w-full bg-white/50"></div>
            <div className="absolute top-1/2 -translate-y-1/2 -left-4 p-2 bg-white/50 rounded-full shadow-lg backdrop-blur-sm">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                </svg>
            </div>
        </div>
      </div>
      <button onClick={onClose} className="absolute top-4 right-4 text-white text-3xl">&times;</button>
    </div>
  );
};


export const ProfileCard: React.FC = () => {
  const [beforeImage, setBeforeImage] = useState<string | null>(null);
  const [afterImage, setAfterImage] = useState<string | null>(null);
  const [isComparerOpen, setIsComparerOpen] = useState(false);

  useEffect(() => {
    const savedBefore = localStorage.getItem('beforeImage');
    const savedAfter = localStorage.getItem('afterImage');
    if (savedBefore) setBeforeImage(savedBefore);
    if (savedAfter) setAfterImage(savedAfter);
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'before' | 'after') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        if (type === 'before') {
          setBeforeImage(base64String);
          localStorage.setItem('beforeImage', base64String);
        } else {
          setAfterImage(base64String);
          localStorage.setItem('afterImage', base64String);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleImageRemove = (type: 'before' | 'after') => {
    if (window.confirm('Are you sure you want to remove this photo?')) {
      if (type === 'before') {
        setBeforeImage(null);
        localStorage.removeItem('beforeImage');
      } else {
        setAfterImage(null);
        localStorage.removeItem('afterImage');
      }
    }
  };


  return (
    <>
      <div className="bg-slate-800/50 rounded-xl shadow-lg p-6 border border-slate-700 h-full flex flex-col">
        <div className="flex items-center space-x-4 mb-4">
          <div className="p-2 bg-slate-700 rounded-full">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
          </div>
          <div>
              <h2 className="text-2xl font-bold text-white">Your Mission</h2>
              <p className="text-slate-400">For Chloe. For Life.</p>
          </div>
        </div>

        <div className="space-y-3 mb-6">
          <h3 className="text-lg font-semibold text-slate-300 border-b border-slate-700 pb-2">Starting Point</h3>
          <StatItem label="Weight" value="81 kg" />
          <StatItem label="Height" value="1.78 m" />
          <StatItem label="Body Fat" value="~25%" />
        </div>

        <div className="space-y-3 mb-6">
          <h3 className="text-lg font-semibold text-slate-300 border-b border-slate-700 pb-2">1-Year Goal</h3>
          <StatItem label="Target Body Fat" value="11-13%" />
          <StatItem label="Target Muscle Gain" value="+8 kg" />
          <StatItem label="Physique" value="V-Shape Power" />
        </div>
        
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-slate-300 border-b border-slate-700 pb-2">Progress Photos</h3>
          <div className="grid grid-cols-2 gap-4">
              <PhotoUpload 
                  label="Before (Month 1)" 
                  image={beforeImage} 
                  onUpload={(e) => handleImageUpload(e, 'before')} 
                  onRemove={() => handleImageRemove('before')}
              />
              <PhotoUpload 
                  label="After (Month 12)" 
                  image={afterImage} 
                  onUpload={(e) => handleImageUpload(e, 'after')}
                  onRemove={() => handleImageRemove('after')}
              />
          </div>
          {beforeImage && afterImage && (
            <div className="mt-4">
              <button
                onClick={() => setIsComparerOpen(true)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-900 focus:ring-blue-500"
              >
                Compare Photos
              </button>
            </div>
          )}
        </div>


        <div className="mt-auto pt-6 text-center">
          <p className="text-slate-400 italic">"The mountain is waiting. Let's get strong enough to climb it together."</p>
        </div>
      </div>
      <ImageCompareModal 
        isOpen={isComparerOpen}
        onClose={() => setIsComparerOpen(false)}
        beforeImage={beforeImage}
        afterImage={afterImage}
      />
    </>
  );
};
