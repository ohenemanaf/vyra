import React from 'react';
import type { DesignIdentity } from '@/types/schema';
import { buildPreviewCssVariables } from '@/modules/design-identity/tokens';

interface PreviewFrameProps {
  identity: DesignIdentity;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

export const PreviewFrame: React.FC<PreviewFrameProps> = ({
  identity,
  className = '',
  style,
  children,
}) => {
  const vars = buildPreviewCssVariables(identity) as React.CSSProperties;
  return (
    <div
      className={`vp-preview-scope ${className}`}
      style={{
        ...vars,
        ...style,
      }}
    >
      {children}
    </div>
  );
};
