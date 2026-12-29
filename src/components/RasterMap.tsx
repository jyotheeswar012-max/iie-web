'use client';
/* eslint-disable @next/next/no-img-element -- Direct OSM raster tiles preserve browser cache and referrer. */
import { useEffect, useRef, useState } from 'react';
import { MapPin, Minus, Plus, LocateFixed } from 'lucide-react';

const TILE=256;
function project(lat:number,lon:number,zoom:number){
  const size=TILE*2**zoom,sin=Math.sin(lat*Math.PI/180);
  return {x:(lon+180)/360*size,y:(.5-Math.log((1+sin)/(1-sin))/(4*Math.PI))*size};
}
export function RasterMap({lat,lon,district}:{lat:number;lon:number;district:string}){
  const box=useRef<HTMLDivElement>(null);
  const pointer=useRef<{x:number;y:number;id:number}|null>(null);
  const [size,setSize]=useState({w:0,h:0});
  const [zoom,setZoom]=useState(12);
  const [offset,setOffset]=useState({x:0,y:0});
  const [drag,setDrag]=useState({x:0,y:0});
  const [failed,setFailed]=useState(false);
  useEffect(()=>{
    if(!box.current)return;
    const observe=new ResizeObserver(([entry])=>setSize({w:entry.contentRect.width,h:entry.contentRect.height}));
    observe.observe(box.current);return()=>observe.disconnect();
  },[]);
  const point=project(lat,lon,zoom),scale=2**zoom;
  const left=point.x+offset.x-size.w/2,top=point.y+offset.y-size.h/2;
  const tiles:{key:string;url:string;left:number;top:number}[]=[];
  if(size.w>0&&size.h>0){
    for(let x=Math.floor(left/TILE);x<=Math.floor((left+size.w-1)/TILE);x++){
      for(let y=Math.floor(top/TILE);y<=Math.floor((top+size.h-1)/TILE);y++){
        if(y<0||y>=scale)continue;
        const wrapped=((x%scale)+scale)%scale;
        tiles.push({key:zoom+'/'+x+'/'+y,url:'https://tile.openstreetmap.org/'+zoom+'/'+wrapped+'/'+y+'.png',left:x*TILE-left,top:y*TILE-top});
      }
    }
  }
  function changeZoom(z:number){setZoom(z);setOffset({x:0,y:0});setFailed(false);}
  function start(e:React.PointerEvent<HTMLDivElement>){
    if(e.button!==0)return;
    pointer.current={x:e.clientX,y:e.clientY,id:e.pointerId};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function move(e:React.PointerEvent<HTMLDivElement>){
    const p=pointer.current;if(p&&p.id===e.pointerId)setDrag({x:e.clientX-p.x,y:e.clientY-p.y});
  }
  function end(e:React.PointerEvent<HTMLDivElement>,apply:boolean){
    const p=pointer.current;if(!p||p.id!==e.pointerId)return;
    if(apply){const dx=e.clientX-p.x,dy=e.clientY-p.y;setOffset(v=>({x:Math.max(-2048,Math.min(2048,v.x-dx)),y:Math.max(-2048,Math.min(2048,v.y-dy))}));setFailed(false);}
    pointer.current=null;setDrag({x:0,y:0});if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
  }
  return <div className="v6-raster-map" aria-label={'Interactive street map of '+district}>
    <div className="v6-map-view" ref={box} onPointerDown={start} onPointerMove={move} onPointerUp={e=>end(e,true)} onPointerCancel={e=>end(e,false)}>
      <div className="v6-map-tiles" style={{transform:'translate('+drag.x+'px,'+drag.y+'px)'}}>
        {/* Direct browser requests load only tiles currently in view; browser caching is preserved. */}
        {tiles.map(tile=><img key={tile.key} src={tile.url} alt="" aria-hidden="true" width={256} height={256} draggable={false} referrerPolicy="strict-origin-when-cross-origin" onError={()=>setFailed(true)} style={{left:tile.left,top:tile.top}}/>)}
        <span className="v6-map-marker" title={district} style={{left:point.x-left,top:point.y-top}}><MapPin size={25} fill="#d0f77c" stroke="#214c34"/></span>
      </div>
    </div>
    <div className="v6-map-controls"><button type="button" onClick={()=>changeZoom(zoom+1)} disabled={zoom>=15} aria-label="Zoom in"><Plus size={17}/></button><button type="button" onClick={()=>changeZoom(zoom-1)} disabled={zoom<=10} aria-label="Zoom out"><Minus size={17}/></button><button type="button" onClick={()=>{setOffset({x:0,y:0});setFailed(false);}} aria-label="Recenter the map"><LocateFixed size={17}/></button></div>
    <span className="v6-map-help">Drag to explore</span>
    <a className="v6-map-attribution" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a>
    {failed&&<div className="v6-map-error" role="status">Some map tiles are unavailable. Use the OpenStreetMap link below.</div>}
  </div>;
}
