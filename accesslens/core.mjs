function rgb(hex){if(!/^#[0-9a-f]{6}$/i.test(hex))throw Error("Invalid hex");return [1,3,5].map(i=>parseInt(hex.slice(i,i+2),16));}

function luminance(hex){return rgb(hex).map(v=>{v/=255;return v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4;}).reduce((s,v,i)=>s+v*[0.2126,0.7152,0.0722][i],0);}

function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);}

function suggest(fg,bg,target){if(contrast(fg,bg)>=target)return fg.toUpperCase();const orig=rgb(fg),candidates=[];for(const end of [0,255]){for(let i=1;i<=255;i++){const v=orig.map(x=>Math.round(x+(end-x)*i/255));const h="#"+v.map(x=>x.toString(16).padStart(2,"0")).join("");if(contrast(h,bg)>=target){candidates.push({h,d:v.reduce((s,x,j)=>s+(x-orig[j])**2,0)});break;}}}return candidates.sort((a,b)=>a.d-b.d)[0]?.h.toUpperCase()??null;}
export {rgb,luminance,contrast,suggest};
