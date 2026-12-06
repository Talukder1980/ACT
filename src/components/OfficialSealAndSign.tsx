import React, { useEffect, useState } from 'react';
import {
  OFFICIAL_SEAL_PATH,
  PRESIDENT_SIGN_PATH,
  getClearStampDataUrl,
  StampKind,
} from '../utils/clearStampProcessor';

function useClearStamp(kind: StampKind): { src: string; isProcessed: boolean } {
  const rawPath = kind === 'seal' ? OFFICIAL_SEAL_PATH : PRESIDENT_SIGN_PATH;
  const [resolvedUrl, setResolvedUrl] = useState<string>(rawPath);
  const [isProcessed, setIsProcessed] = useState(false);

  useEffect(() => {
    let active = true;
    getClearStampDataUrl(kind).then((url) => {
      if (active && url && url !== rawPath) {
        setResolvedUrl(url);
        setIsProcessed(true);
      }
    });
    return () => {
      active = false;
    };
  }, [kind, rawPath]);

  return { src: resolvedUrl, isProcessed };
}

interface OfficialSealProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const OfficialSeal: React.FC<OfficialSealProps> = ({
  size = 'md',
  className = '',
}) => {
  const { src, isProcessed } = useClearStamp('seal');

  const sizeMap: Record<NonNullable<OfficialSealProps['size']>, string> = {
    xs: 'w-12 h-12',
    sm: 'w-16 h-16',
    md: 'w-20 h-20',
    lg: 'w-24 h-24',
    xl: 'w-28 h-28',
  };

  return (
    <img
      src={src}
      alt="Afzal Charitable Trust Official Seal (Est. 2026)"
      decoding="async"
      onError={(e) => {
        if (e.currentTarget.src !== window.location.origin + OFFICIAL_SEAL_PATH) {
          e.currentTarget.src = OFFICIAL_SEAL_PATH;
        }
      }}
      className={`${sizeMap[size]} object-contain select-none pointer-events-none shrink-0 ${
        isProcessed
          ? 'drop-shadow-[0_1px_1px_rgba(30,27,75,0.10)]'
          : 'mix-blend-multiply brightness-125 contrast-150 scale-125'
      } ${className}`}
    />
  );
};

interface PresidentSignatureProps {
  size?: 'xs' | 'sm' | 'md' | 'lg';
  signerName?: string;
  title?: string;
  align?: 'left' | 'center' | 'right';
  className?: string;
}

export const PresidentSignature: React.FC<PresidentSignatureProps> = ({
  size = 'md',
  signerName = 'Sanower Hossain Talukder',
  title = 'President, Board of Trustees',
  align = 'center',
  className = '',
}) => {
  const { src, isProcessed } = useClearStamp('signature');

  const heightMap: Record<NonNullable<PresidentSignatureProps['size']>, string> = {
    xs: 'h-8 max-w-[110px]',
    sm: 'h-10 max-w-[140px]',
    md: 'h-12 max-w-[175px]',
    lg: 'h-14 max-w-[205px]',
  };

  const alignClasses =
    align === 'right'
      ? 'items-end text-right'
      : align === 'left'
      ? 'items-start text-left'
      : 'items-center text-center';

  return (
    <div className={`inline-flex flex-col ${alignClasses} ${className}`}>
      <img
        src={src}
        alt="President Signature - Sanower Hossain Talukder"
        decoding="async"
        onError={(e) => {
          if (e.currentTarget.src !== window.location.origin + PRESIDENT_SIGN_PATH) {
            e.currentTarget.src = PRESIDENT_SIGN_PATH;
          }
        }}
        className={`${heightMap[size]} w-auto object-contain select-none pointer-events-none ${
          isProcessed
            ? 'drop-shadow-[0_0_2px_rgba(250,249,245,0.95)]'
            : 'mix-blend-multiply brightness-125 contrast-150'
        }`}
      />
      <div className="w-full min-w-[165px] border-t border-stone-500 mt-0.5 pt-1 text-stone-900">
        <div className="font-serif font-bold text-[11px] sm:text-xs leading-tight whitespace-nowrap">
          {signerName}
        </div>
        <div className="text-[9px] font-bold uppercase tracking-wider leading-tight mt-0.5 text-stone-600">
          {title}
        </div>
      </div>
    </div>
  );
};

interface OfficialAuthorizationBlockProps {
  size?: 'sm' | 'md' | 'lg';
  signerName?: string;
  signerTitle?: string;
  className?: string;
}

export const OfficialAuthorizationBlock: React.FC<OfficialAuthorizationBlockProps> = ({
  size = 'md',
  signerName = 'Sanower Hossain Talukder',
  signerTitle = 'President, Board of Trustees',
  className = '',
}) => {
  const { src: signSrc, isProcessed: signProcessed } = useClearStamp('signature');

  const containerSizeMap = {
    sm: 'h-16 min-w-[165px]',
    md: 'h-20 min-w-[185px]',
    lg: 'h-24 min-w-[205px]',
  };

  const sealSizeMap: Record<'sm' | 'md' | 'lg', 'sm' | 'md' | 'lg'> = {
    sm: 'sm',
    md: 'md',
    lg: 'lg',
  };

  const signHeightMap = {
    sm: 'h-10 max-w-[140px]',
    md: 'h-12 max-w-[170px]',
    lg: 'h-14 max-w-[195px]',
  };

  return (
    <div className={`inline-flex flex-col items-center text-center select-none ${className}`}>
      {/* Layered Official Seal Behind Signature */}
      <div className={`relative flex items-center justify-center ${containerSizeMap[size]}`}>
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-80">
          <OfficialSeal size={sealSizeMap[size]} className="-rotate-3" />
        </div>
        <img
          src={signSrc}
          alt={`President Signature - ${signerName}`}
          decoding="async"
          onError={(e) => {
            if (e.currentTarget.src !== window.location.origin + PRESIDENT_SIGN_PATH) {
              e.currentTarget.src = PRESIDENT_SIGN_PATH;
            }
          }}
          className={`relative z-10 ${signHeightMap[size]} w-auto object-contain pointer-events-none ${
            signProcessed
              ? 'drop-shadow-[0_0_2px_rgba(250,249,245,0.95)]'
              : 'mix-blend-multiply brightness-125 contrast-150'
          }`}
        />
      </div>

      {/* Signatory Line & Name */}
      <div className="relative z-10 w-full min-w-[170px] border-t border-stone-500 pt-1 px-2 text-stone-900">
        <div className="font-serif font-bold text-[11px] sm:text-xs leading-tight whitespace-nowrap">
          {signerName}
        </div>
        <div className="text-[9px] font-bold uppercase tracking-wider leading-tight mt-0.5 text-stone-600">
          {signerTitle}
        </div>
      </div>
    </div>
  );
};
