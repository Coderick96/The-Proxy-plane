// Physical inches at the export boundary; matching Studio controls are shown in mm.
export const DEFAULT_SILHOUETTE={inset:15.875,length:20,thickness:0.5,square:5};
export const SILHOUETTE_LIMITS={inset:[10,40],length:[5,30],thickness:[0.3,1.5],square:[3,8]};
export const isSilhouette=value=>value==='silhouette'||value==='silhouette-alpha';
export const registrationValue=value=>isSilhouette(value)?value:value===true;
export const registrationMode=value=>isSilhouette(value)?value:value===true?'crosshair':'off';
export function silhouetteSettings(value={}){
 const result={};for(const [key,range] of Object.entries(SILHOUETTE_LIMITS)){const n=value[key]??DEFAULT_SILHOUETTE[key];if(!Number.isFinite(n)||n<range[0]||n>range[1])throw new Error(`Silhouette ${key} must be ${range[0]}–${range[1]} mm.`);result[key]=n;}return result;
}
export const silhouetteProfile=value=>{const c=silhouetteSettings(value);return {silhouetteInset:c.inset,silhouetteLength:c.length,silhouetteThickness:c.thickness,silhouetteSquare:c.square};};
export function silhouetteFromProfile(profile){const result={};for(const [key,[min,max]] of Object.entries(SILHOUETTE_LIMITS)){const field='silhouette'+key[0].toUpperCase()+key.slice(1),value=profile[field];result[key]=Number.isFinite(value)&&value>=min&&value<=max?value:DEFAULT_SILHOUETTE[key];}return result;}
export function registrationSafeMargin(registration,config){return isSilhouette(registration)?silhouetteSettings(config).inset/25.4:0;}
const overlaps=(a,b)=>a.x<b.x+b.width-1e-8&&a.x+a.width>b.x+1e-8&&a.y<b.y+b.height-1e-8&&a.y+a.height>b.y+1e-8;
export function registrationCollision(cell,geometry,pad=0){return geometry.zones.some(zone=>overlaps({x:cell.x-pad,y:cell.y-pad,width:cell.width+2*pad,height:cell.height+2*pad},zone));}
export function registrationFits(width,height,layout,registration,config,offsets={}){
 if(!layout.capacity||layout.fits===false)return false;
 const geometry=isSilhouette(registration)?silhouetteGeometry(width,height,config,registration):null;
 for(const [dx,dy] of [[offsets.frontX||0,offsets.frontY||0],[offsets.backX||0,offsets.backY||0]]){
  const box={x:(width-layout.gridWidth)/2+dx,y:(height-layout.gridHeight)/2+dy,width:layout.gridWidth,height:layout.gridHeight};
  if(box.x< -1e-8||box.y< -1e-8||box.x+box.width>width+1e-8||box.y+box.height>height+1e-8||geometry&&registrationCollision(box,geometry,offsets.guidePad||0))return false;
 }
 return true;
}
export function silhouetteGeometry(width,height,config,mode='silhouette'){
 const c=silhouetteSettings(config),inset=c.inset/25.4,length=c.length/25.4,thickness=c.thickness/25.4,square=c.square/25.4,alpha=mode==='silhouette-alpha';
 const rects=[],zones=[];
 for(const [right,bottom] of [[false,false],[true,false],[false,true],...(alpha?[[true,true]]:[])]){
  const size=!right&&!bottom&&!alpha?square:length,x=right?width-inset-size:inset,y=bottom?height-inset-size:inset;
  // Reserve only the corner scan region, plus 2 mm of clear optical space.
  zones.push({x:x-2/25.4,y:y-2/25.4,width:size+4/25.4,height:size+4/25.4});
  if(!right&&!bottom&&!alpha)rects.push({x,y,width:square,height:square});
  else rects.push({x,y:bottom?y+length-thickness:y,width:length,height:thickness},{x:right?x+length-thickness:x,y,width:thickness,height:length});
 }
 return {mode,settings:c,rects,zones};
}
