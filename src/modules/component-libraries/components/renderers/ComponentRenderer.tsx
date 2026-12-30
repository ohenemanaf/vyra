import React from 'react';
import type { ComponentCategory, ViewportMode } from '@/types/schema';
import { NavigationPreview } from '../../navigation/NavigationPreview';
import { BadgePreview, ButtonPreview, IconSystemPreview } from './ActionsAndMeta';
import { CardPreview, FooterPreview, HeroPreview } from './LayoutSections';
import { FormPreview, ModalPreview, NotificationPreview, TablePreview } from './DataAndOverlays';
import { LandingSectionPreview } from './LandingSectionPreviews';
import { AppInterfacePreview, AuthPreview } from './AppAndAuthPreviews';
import { ChartPreview } from './ChartPreviews';
import { ContentPreview, StatePreview } from './ContentAndStatePreviews';

export interface ComponentRendererProps {
  category: ComponentCategory;
  variantId: string;
  props: Record<string, unknown>;
  viewport?: ViewportMode;
  compact?: boolean;
  onTriggerCommand?: () => void;
}

export const ComponentRenderer: React.FC<ComponentRendererProps> = ({
  category,
  variantId,
  props,
  viewport = 'desktop',
  compact = false,
  onTriggerCommand,
}) => {
  switch (category) {
    case 'navigation':
      return (
        <NavigationPreview
          variantId={variantId}
          props={props}
          viewport={viewport}
          compact={compact}
          onTriggerCommand={onTriggerCommand}
        />
      );
    case 'buttons':
      return <ButtonPreview variantId={variantId} props={props} viewport={viewport} />;
    case 'badges':
      return <BadgePreview variantId={variantId} props={props} />;
    case 'icons':
      return <IconSystemPreview variantId={variantId} props={props} />;
    case 'heroes':
      return <HeroPreview variantId={variantId} props={props} viewport={viewport} compact={compact} />;
    case 'sections':
      return <LandingSectionPreview variantId={variantId} props={props} viewport={viewport} compact={compact} />;
    case 'cards':
      return <CardPreview variantId={variantId} props={props} />;
    case 'footers':
      return <FooterPreview variantId={variantId} props={props} viewport={viewport} />;
    case 'forms':
      return <FormPreview variantId={variantId} props={props} viewport={viewport} />;
    case 'tables':
      return <TablePreview variantId={variantId} props={props} />;
    case 'modals':
      return <ModalPreview variantId={variantId} props={props} />;
    case 'notifications':
      return <NotificationPreview variantId={variantId} props={props} />;
    case 'auth':
      return <AuthPreview variantId={variantId} props={props} />;
    case 'apps':
      return <AppInterfacePreview variantId={variantId} props={props} viewport={viewport} />;
    case 'charts':
      return <ChartPreview variantId={variantId} props={props} viewport={viewport} />;
    case 'content':
      return <ContentPreview variantId={variantId} props={props} />;
    case 'states':
      return <StatePreview variantId={variantId} props={props} />;
  }
};
