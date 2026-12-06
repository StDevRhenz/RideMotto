import React from 'react';
import {Composition} from 'remotion';
import {Campaign, type CampaignProps} from './Campaign';
export const Root:React.FC=()=> <>
  {(['commercial','mobile','admin'] as const).map((variant)=><Composition key={variant} id={variant==='commercial'?'RideMottoCommercial':variant==='mobile'?'RideMottoMobile':'RideMottoAdmin'} component={Campaign} width={1920} height={1080} fps={60} durationInFrames={variant==='commercial'?3600:1800} defaultProps={{variant,musicVolume:0.8,sfxVolume:0.65} satisfies CampaignProps}/>)}
</>;
