"use client";

import {type ReactNode, type PointerEvent} from "react";
import {isMotionReduced} from "@/shared/lib/motion-preference";

export function Magnetic({children,className,strength=.18}:{children:ReactNode;className?:string;strength?:number}) {
 function follow(event:PointerEvent<HTMLDivElement>){
   if(event.pointerType!=="mouse"||isMotionReduced())return
   const el=event.currentTarget
   const box=el.getBoundingClientRect()
   const offset=(v:number)=>Math.max(-7,Math.min(7,v*strength))
   el.style.setProperty("--magnet-x",offset(event.clientX-box.left-box.width/2)+"px")
   el.style.setProperty("--magnet-y",offset(event.clientY-box.top-box.height/2)+"px")
 }
 function reset(event:PointerEvent<HTMLDivElement>){
  event.currentTarget.style.removeProperty("--magnet-x")
  event.currentTarget.style.removeProperty("--magnet-y")
 }
 return <div className={`magnetic-lite ${className??""}`} onPointerMove={follow} onPointerLeave={reset} onPointerCancel={reset}>{children}</div>
}
