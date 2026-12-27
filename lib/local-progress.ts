"use client";
import {useSyncExternalStore} from "react";
import type {Progress} from "./curriculum";
const KEY="diglic-lpx-pilot-v1";
const EVENT="diglic-progress";
const EMPTY:Progress={};
let lastRaw:string|null=null,cache:Progress=EMPTY;
function read(){try{const raw=localStorage.getItem(KEY);if(raw!==lastRaw){lastRaw=raw;cache=raw?JSON.parse(raw):EMPTY;if(!cache||typeof cache!=="object")cache=EMPTY;}return cache;}catch{return EMPTY;}}
function subscribe(fn:()=>void){window.addEventListener("storage",fn);window.addEventListener(EVENT,fn);return()=>{window.removeEventListener("storage",fn);window.removeEventListener(EVENT,fn);};}
export function useProgress(){return useSyncExternalStore(subscribe,read,()=>EMPTY);}
export function getLocalProgress(){return read();}
export function saveProgress(p:Progress){try{localStorage.setItem(KEY,JSON.stringify(p));window.dispatchEvent(new Event(EVENT));return true;}catch{return false;}}
export function resetProgress(){try{localStorage.removeItem(KEY);window.dispatchEvent(new Event(EVENT));return true;}catch{return false;}}
