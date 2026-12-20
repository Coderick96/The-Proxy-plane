// Physical inches at the export boundary; matching Studio controls are shown in mm.
export const DEFAULT_SILHOUETTE={inset:15.875,length:20,thickness:0.5,square:5};
export const SILHOUETTE_LIMITS={inset:[10,40],length:[10,30],thickness:[0.3,1.5],square:[3,8]};
export const registrationValue=value=>value==='silhouette'?'silhouette':value===true;
export const registrationMode=value=>value==='silhouette'?'silhouette':value===true?'crosshair':'off';
export function silhouetteSettings(value={}){
 const result={};for(const [key,range] of Object.entries(SILHOUETTE_LIMITS)){const n=value[key]??DEFAULT_SILHOUETTE[key];if(!Number.isFinite(n)||n<range[0]||n>range[1])throw new Error(`Silhouette ${key} must be ${range[0]}–${range[1]} mm.`);result[key]=n;}return result;
}
export const silhouetteProfile=value=>{const c=silhouetteSettings(value);return {silhouetteInset:c.inset,silhouetteLength:c.length,silhouetteThickness:c.thickness,silhouetteSquare:c.square};};
export function silhouetteFromProfile(profile){const result={};for(const [key,[min,max]] of Object.entries(SILHOUETTE_LIMITS)){const field='silhouette'+key[0].toUpperCase()+key.slice(1),value=profile[field];result[key]=Number.isFinite(value)&&value>=min&&value<=max?value:DEFAULT_SILHOUETTE[key];}return result;}
export function registrationSafeMargin(registration,config){if(registrationMode(registration)!=='silhouette')return 0;const c=silhouetteSettings(config);return (c.inset+Math.max(c.length,c.square)+2)/25.4;}
export function registrationFits(width,height,layout,registration,config,offsets={}){
 const reserve=registrationSafeMargin(registration,config),maxX=Math.max(Math.abs(offsets.frontX||0),Math.abs(offsets.backX||0)),maxY=Math.max(Math.abs(offsets.frontY||0),Math.abs(offsets.backY||0));
 return layout.gridWidth+2*(reserve+maxX)<=width+1e-8&&layout.gridHeight+2*(reserve+maxY)<=height+1e-8;
}
export function silhouetteGeometry(width,height,config){
 const c=silhouetteSettings(config),inset=c.inset/25.4,length=c.length/25.4,thickness=c.thickness/25.4,square=c.square/25.4;
 // Solid ink boxes give square caps and a stable optical silhouette at every DPI.
 return {mode:'silhouette',safeMargin:registrationSafeMargin('silhouette',c),settings:c,rects:[
  {x:inset,y:inset,width:square,height:square},
  {x:width-inset-length,y:inset,width:length,height:thickness},
  {x:width-inset-thickness,y:inset,width:thickness,height:length},
  {x:inset,y:height-inset-thickness,width:length,height:thickness},
  {x:inset,y:height-inset-length,width:thickness,height:length},
 ]};
}
