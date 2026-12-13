var EmberScene=(()=>{var Lu=Object.defineProperty;var C_=Object.getOwnPropertyDescriptor;var P_=Object.getOwnPropertyNames;var I_=Object.prototype.hasOwnProperty;var D_=(s,e)=>{for(var t in e)Lu(s,t,{get:e[t],enumerable:!0})},L_=(s,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let i of P_(e))!I_.call(s,i)&&i!==t&&Lu(s,i,{get:()=>e[i],enumerable:!(n=C_(e,i))||n.enumerable});return s};var N_=s=>L_(Lu({},"__esModule",{value:!0}),s);var r2={};D_(r2,{PRESET_DEFAULT_THEME:()=>yg,THEME_CATALOG:()=>_g,createTurntable:()=>Vg,createViewer:()=>s2,disposeAssets:()=>gg,flatTerrain:()=>QS,getAssetState:()=>ou,getCastState:()=>qf,getUndeadState:()=>Yf,objectForProp:()=>af,portraitCell:()=>JS,prepareAssets:()=>mg,propCell:()=>e2,resolveCastKey:()=>Qi});/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var $s={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Zs={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},T0=0,bd=1,A0=2;var Ir=1,R0=2,Uo=3,Bi=0,Qn=1,Sn=2,jn=0,Js=1,Pn=2,Md=3,Sd=4,nh=5;var zi=100,C0=101,P0=102,I0=103,D0=104,Dr=200,L0=201,N0=202,U0=203,Ed=204,wd=205,nl=206,H0=207,il=208,O0=209,F0=210,k0=211,B0=212,z0=213,G0=214,Rc=0,Cc=1,Pc=2,ho=3,Ic=4,Dc=5,Lc=6,Nc=7,ih=0,V0=1,W0=2,ls=0,sl=1,rl=2,ol=3,Ds=4,al=5,ll=6,cl=7,ld="attached",X0="detached",Td=300,Lr=301,Ho=302,sh=303,rh=304,kn=1e3,pi=1001,uo=1002,_n=1003,oh=1004;var Nr=1005;var Bn=1006,Oo=1007;var Gi=1008;var $n=1009,Ad=1010,Rd=1011,Fo=1012,ah=1013,$i=1014,Ci=1015,Tn=1016,lh=1017,ch=1018,Ls=1020,Cd=35902,Pd=35899,Id=1021,Dd=1022,xi=1023,Ss=1026,Zi=1027,ko=1028,hh=1029,Qs=1030,uh=1031;var dh=1033,hl=33776,ul=33777,dl=33778,fl=33779,fh=35840,ph=35841,mh=35842,gh=35843,_h=36196,yh=37492,xh=37496,vh=37488,bh=37489,pl=37490,Mh=37491,Sh=37808,Eh=37809,wh=37810,Th=37811,Ah=37812,Rh=37813,Ch=37814,Ph=37815,Ih=37816,Dh=37817,Lh=37818,Nh=37819,Uh=37820,Hh=37821,Oh=36492,Fh=36494,kh=36495,Bh=36283,zh=36284,ml=36285,Gh=36286,Vh=2200,q0=2201,Y0=2202,gr=2300,_r=2301,Tc=2302,cd=2303,fr=2400,pr=2401,Ea=2402,Wh=2500,K0=2501,Ld=0,gl=1,Bo=2,j0=3200;var zo=0,$0=1,Ns="",nn="srgb",ci="srgb-linear",wa="linear",rn="srgb";var Ac=7680;var Z0=519,J0=512,Q0=513,em=514,Nd=515,tm=516,nm=517,Ud=518,Hd=519,Od=35044;var Fd="300 es",Ui=2e3,fo=2001;function U_(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function H_(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function po(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function im(){let s=po("canvas");return s.style.display="block",s}var Pp={},mo=null;function Ta(...s){let e="THREE."+s.shift();mo?mo("log",e,...s):console.log(e,...s)}function sm(s){let e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=s[1];t&&t.isStackTrace?s[0]+=" "+t.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Pt(...s){s=sm(s);let e="THREE."+s.shift();if(mo)mo("warn",e,...s);else{let t=s[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...s)}}function Ot(...s){s=sm(s);let e="THREE."+s.shift();if(mo)mo("error",e,...s);else{let t=s[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...s)}}function mr(...s){let e=s.join(" ");e in Pp||(Pp[e]=!0,Pt(...s))}function rm(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var om={[Rc]:Rc,[Pc]:Lc,[Ic]:Ic,[ho]:Dc,[Cc]:Cc,[Lc]:Pc,[Nc]:Nc,[Dc]:ho},Hi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,e);e.target=null}}},ti=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],Ip=1234567,va=Math.PI/180,yr=180/Math.PI;function Ji(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ti[s&255]+ti[s>>8&255]+ti[s>>16&255]+ti[s>>24&255]+"-"+ti[e&255]+ti[e>>8&255]+"-"+ti[e>>16&15|64]+ti[e>>24&255]+"-"+ti[t&63|128]+ti[t>>8&255]+"-"+ti[t>>16&255]+ti[t>>24&255]+ti[n&255]+ti[n>>8&255]+ti[n>>16&255]+ti[n>>24&255]).toLowerCase()}function Vt(s,e,t){return Math.max(e,Math.min(t,s))}function kd(s,e){return(s%e+e)%e}function O_(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function F_(s,e,t){return s!==e?(t-s)/(e-s):0}function ba(s,e,t){return(1-t)*s+t*e}function k_(s,e,t,n){return ba(s,e,1-Math.exp(-t*n))}function B_(s,e=1){return e-Math.abs(kd(s,e*2)-e)}function z_(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function G_(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function V_(s,e){return s+Math.floor(Math.random()*(e-s+1))}function W_(s,e){return s+Math.random()*(e-s)}function X_(s){return s*(.5-Math.random())}function q_(s){s!==void 0&&(Ip=s);let e=Ip+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function Y_(s){return s*va}function K_(s){return s*yr}function j_(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function $_(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Bd(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function Z_(s,e,t,n,i){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),f=o((e-n)/2),d=r((n-e)/2),p=o((n-e)/2);switch(i){case"XYX":s.set(a*h,l*u,l*f,a*c);break;case"YZY":s.set(l*f,a*h,l*u,a*c);break;case"ZXZ":s.set(l*u,l*f,a*h,a*c);break;case"XZX":s.set(a*h,l*p,l*d,a*c);break;case"YXY":s.set(l*d,a*h,l*p,a*c);break;case"ZYZ":s.set(l*p,l*d,a*h,a*c);break;default:Pt("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Xh(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function zd(s,e){if(e.constructor===Float32Array)return s;let t=Xh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/t,-1)}function Gd(s,e){if(e.constructor===Float32Array)return s;let t=Xh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*t)}var bn={DEG2RAD:va,RAD2DEG:yr,generateUUID:Ji,clamp:Vt,euclideanModulo:kd,mapLinear:O_,inverseLerp:F_,lerp:ba,damp:k_,pingpong:B_,smoothstep:z_,smootherstep:G_,randInt:V_,randFloat:W_,randFloatSpread:X_,seededRandom:q_,degToRad:Y_,radToDeg:K_,isPowerOfTwo:j_,ceilPowerOfTwo:$_,floorPowerOfTwo:Bd,setQuaternionFromProperEuler:Z_,normalize:Gd,denormalize:zd},_e=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Vt(this.x,e.x,t.x),this.y=Vt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Vt(this.x,e,t),this.y=Vt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Vt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*i+e.x,this.y=r*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},gn=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,o,a){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],f=r[o+0],d=r[o+1],p=r[o+2],x=r[o+3];if(u!==x||l!==f||c!==d||h!==p){let g=l*f+c*d+h*p+u*x;g<0&&(f=-f,d=-d,p=-p,x=-x,g=-g);let m=1-a;if(g<.9995){let y=Math.acos(g),M=Math.sin(y);m=Math.sin(m*y)/M,a=Math.sin(a*y)/M,l=l*m+f*a,c=c*m+d*a,h=h*m+p*a,u=u*m+x*a}else{l=l*m+f*a,c=c*m+d*a,h=h*m+p*a,u=u*m+x*a;let y=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=y,c*=y,h*=y,u*=y}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,r,o){let a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return e[t]=a*p+h*u+l*d-c*f,e[t+1]=l*p+h*f+c*u-a*d,e[t+2]=c*p+h*d+a*f-l*u,e[t+3]=h*p-a*u-l*f-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),u=a(r/2),f=l(n/2),d=l(i/2),p=l(r/2);switch(o){case"XYZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"YXZ":this._x=f*h*u+c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"ZXY":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u-f*d*p;break;case"ZYX":this._x=f*h*u-c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u+f*d*p;break;case"YZX":this._x=f*h*u+c*d*p,this._y=c*d*u+f*h*p,this._z=c*h*p-f*d*u,this._w=c*h*u-f*d*p;break;case"XZY":this._x=f*h*u-c*d*p,this._y=c*d*u-f*h*p,this._z=c*h*p+f*d*u,this._w=c*h*u+f*d*p;break;default:Pt("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-l)*d,this._y=(r-c)*d,this._z=(o-i)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-l)/d,this._x=.25*d,this._y=(i+o)/d,this._z=(r+c)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-c)/d,this._x=(i+o)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-i)/d,this._x=(r+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Vt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+i*c-r*l,this._y=i*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-i*a,this._w=o*h-n*a-i*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,i=-i,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Dp.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Dp.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*i-a*n),h=2*(a*t-r*i),u=2*(r*n-o*t);return this.x=t+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=i+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Vt(this.x,e.x,t.x),this.y=Vt(this.y,e.y,t.y),this.z=Vt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Vt(this.x,e,t),this.y=Vt(this.y,e,t),this.z=Vt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=i*l-r*a,this.y=r*o-n*l,this.z=n*a-i*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Nu.copy(this).projectOnVector(e),this.sub(Nu)}reflect(e){return this.sub(Nu.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Vt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Nu=new U,Dp=new gn,zt=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,i,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,l,c)}set(e,t,n,i,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=i,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],f=n[2],d=n[5],p=n[8],x=i[0],g=i[3],m=i[6],y=i[1],M=i[4],v=i[7],C=i[2],R=i[5],S=i[8];return r[0]=o*x+a*y+l*C,r[3]=o*g+a*M+l*R,r[6]=o*m+a*v+l*S,r[1]=c*x+h*y+u*C,r[4]=c*g+h*M+u*R,r[7]=c*m+h*v+u*S,r[2]=f*x+d*y+p*C,r[5]=f*g+d*M+p*R,r[8]=f*m+d*v+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+i*r*c-i*o*l}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,f=a*l-h*r,d=c*r-o*l,p=t*u+n*f+i*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return e[0]=u*x,e[1]=(i*c-h*n)*x,e[2]=(a*n-i*o)*x,e[3]=f*x,e[4]=(h*t-i*l)*x,e[5]=(i*r-a*t)*x,e[6]=d*x,e[7]=(n*l-c*t)*x,e[8]=(o*t-n*r)*x,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-i*c,i*l,-i*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return mr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Uu.makeScale(e,t)),this}rotate(e){return mr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Uu.makeRotation(-e)),this}translate(e,t){return mr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Uu.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Uu=new zt,Lp=new zt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Np=new zt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function J_(){let s={enabled:!0,workingColorSpace:ci,spaces:{},convert:function(i,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===rn&&(i.r=Ms(i.r),i.g=Ms(i.g),i.b=Ms(i.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===rn&&(i.r=co(i.r),i.g=co(i.g),i.b=co(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ns?wa:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,o){return i.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[ci]:{primaries:e,whitePoint:n,transfer:wa,toXYZ:Lp,fromXYZ:Np,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:nn},outputColorSpaceConfig:{drawingBufferColorSpace:nn}},[nn]:{primaries:e,whitePoint:n,transfer:rn,toXYZ:Lp,fromXYZ:Np,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:nn}}}),s}var Xt=J_();function Ms(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function co(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Xr,Uc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Xr===void 0&&(Xr=po("canvas")),Xr.width=e.width,Xr.height=e.height;let i=Xr.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Xr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=po("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=Ms(r[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(Ms(t[n]/255)*255):t[n]=Ms(t[n]);return{data:t,width:e.width,height:e.height}}else return Pt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},Q_=0,go=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Q_++}),this.uuid=Ji(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(Hu(i[o].image)):r.push(Hu(i[o]))}else r=Hu(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function Hu(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Uc.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Pt("Texture: Unable to serialize Texture."),{})}var ey=0,Ou=new U,In=class s extends Hi{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,n=pi,i=pi,r=Bn,o=Gi,a=xi,l=$n,c=s.DEFAULT_ANISOTROPY,h=Ns){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:ey++}),this.uuid=Ji(),this.name="",this.source=new go(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new _e(0,0),this.repeat=new _e(1,1),this.center=new _e(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new zt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ou).x}get height(){return this.source.getSize(Ou).y}get depth(){return this.source.getSize(Ou).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Pt(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){Pt(`Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Td)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case kn:e.x=e.x-Math.floor(e.x);break;case pi:e.x=e.x<0?0:1;break;case uo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case kn:e.y=e.y-Math.floor(e.y);break;case pi:e.y=e.y<0?0:1;break;case uo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};In.DEFAULT_IMAGE=null;In.DEFAULT_MAPPING=Td;In.DEFAULT_ANISOTROPY=1;var on=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r,l=e.elements,c=l[0],h=l[4],u=l[8],f=l[1],d=l[5],p=l[9],x=l[2],g=l[6],m=l[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(p+g)<.1&&Math.abs(c+d+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let M=(c+1)/2,v=(d+1)/2,C=(m+1)/2,R=(h+f)/4,S=(u+x)/4,A=(p+g)/4;return M>v&&M>C?M<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(M),i=R/n,r=S/n):v>C?v<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(v),n=R/i,r=A/i):C<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(C),n=S/r,i=A/r),this.set(n,i,r,t),this}let y=Math.sqrt((g-p)*(g-p)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(y)<.001&&(y=1),this.x=(g-p)/y,this.y=(u-x)/y,this.z=(f-h)/y,this.w=Math.acos((c+d+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Vt(this.x,e.x,t.x),this.y=Vt(this.y,e.y,t.y),this.z=Vt(this.z,e.z,t.z),this.w=Vt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Vt(this.x,e,t),this.y=Vt(this.y,e,t),this.z=Vt(this.z,e,t),this.w=Vt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Vt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Hc=class extends Hi{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Bn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new on(0,0,e,t),this.scissorTest=!1,this.viewport=new on(0,0,e,t),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new In({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Bn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new go(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},xn=class extends Hc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Aa=class extends In{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=_n,this.minFilter=_n,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Oc=class extends In{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=_n,this.minFilter=_n,this.wrapR=pi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var Tt=class s{static{this.prototype.isMatrix4=!0}constructor(e,t,n,i,r,o,a,l,c,h,u,f,d,p,x,g){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,l,c,h,u,f,d,p,x,g)}set(e,t,n,i,r,o,a,l,c,h,u,f,d,p,x,g){let m=this.elements;return m[0]=e,m[4]=t,m[8]=n,m[12]=i,m[1]=r,m[5]=o,m[9]=a,m[13]=l,m[2]=c,m[6]=h,m[10]=u,m[14]=f,m[3]=d,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,i=1/qr.setFromMatrixColumn(e,0).length(),r=1/qr.setFromMatrixColumn(e,1).length(),o=1/qr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let f=o*h,d=o*u,p=a*h,x=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=d+p*c,t[5]=f-x*c,t[9]=-a*l,t[2]=x-f*c,t[6]=p+d*c,t[10]=o*l}else if(e.order==="YXZ"){let f=l*h,d=l*u,p=c*h,x=c*u;t[0]=f+x*a,t[4]=p*a-d,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=d*a-p,t[6]=x+f*a,t[10]=o*l}else if(e.order==="ZXY"){let f=l*h,d=l*u,p=c*h,x=c*u;t[0]=f-x*a,t[4]=-o*u,t[8]=p+d*a,t[1]=d+p*a,t[5]=o*h,t[9]=x-f*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let f=o*h,d=o*u,p=a*h,x=a*u;t[0]=l*h,t[4]=p*c-d,t[8]=f*c+x,t[1]=l*u,t[5]=x*c+f,t[9]=d*c-p,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let f=o*l,d=o*c,p=a*l,x=a*c;t[0]=l*h,t[4]=x-f*u,t[8]=p*u+d,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=d*u+p,t[10]=f-x*u}else if(e.order==="XZY"){let f=o*l,d=o*c,p=a*l,x=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=f*u+x,t[5]=o*h,t[9]=d*u-p,t[2]=p*u-d,t[6]=a*h,t[10]=x*u+f}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ty,e,ny)}lookAt(e,t,n){let i=this.elements;return Ei.subVectors(e,t),Ei.lengthSq()===0&&(Ei.z=1),Ei.normalize(),ks.crossVectors(n,Ei),ks.lengthSq()===0&&(Math.abs(n.z)===1?Ei.x+=1e-4:Ei.z+=1e-4,Ei.normalize(),ks.crossVectors(n,Ei)),ks.normalize(),$l.crossVectors(Ei,ks),i[0]=ks.x,i[4]=$l.x,i[8]=Ei.x,i[1]=ks.y,i[5]=$l.y,i[9]=Ei.y,i[2]=ks.z,i[6]=$l.z,i[10]=Ei.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],f=n[9],d=n[13],p=n[2],x=n[6],g=n[10],m=n[14],y=n[3],M=n[7],v=n[11],C=n[15],R=i[0],S=i[4],A=i[8],k=i[12],I=i[1],B=i[5],F=i[9],G=i[13],O=i[2],q=i[6],oe=i[10],Y=i[14],ye=i[3],j=i[7],me=i[11],De=i[15];return r[0]=o*R+a*I+l*O+c*ye,r[4]=o*S+a*B+l*q+c*j,r[8]=o*A+a*F+l*oe+c*me,r[12]=o*k+a*G+l*Y+c*De,r[1]=h*R+u*I+f*O+d*ye,r[5]=h*S+u*B+f*q+d*j,r[9]=h*A+u*F+f*oe+d*me,r[13]=h*k+u*G+f*Y+d*De,r[2]=p*R+x*I+g*O+m*ye,r[6]=p*S+x*B+g*q+m*j,r[10]=p*A+x*F+g*oe+m*me,r[14]=p*k+x*G+g*Y+m*De,r[3]=y*R+M*I+v*O+C*ye,r[7]=y*S+M*B+v*q+C*j,r[11]=y*A+M*F+v*oe+C*me,r[15]=y*k+M*G+v*Y+C*De,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],f=e[10],d=e[14],p=e[3],x=e[7],g=e[11],m=e[15],y=l*d-c*f,M=a*d-c*u,v=a*f-l*u,C=o*d-c*h,R=o*f-l*h,S=o*u-a*h;return t*(x*y-g*M+m*v)-n*(p*y-g*C+m*R)+i*(p*M-x*C+m*S)-r*(p*v-x*R+g*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-n*(r*h-a*l)+i*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],f=e[10],d=e[11],p=e[12],x=e[13],g=e[14],m=e[15],y=t*a-n*o,M=t*l-i*o,v=t*c-r*o,C=n*l-i*a,R=n*c-r*a,S=i*c-r*l,A=h*x-u*p,k=h*g-f*p,I=h*m-d*p,B=u*g-f*x,F=u*m-d*x,G=f*m-d*g,O=y*G-M*F+v*B+C*I-R*k+S*A;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let q=1/O;return e[0]=(a*G-l*F+c*B)*q,e[1]=(i*F-n*G-r*B)*q,e[2]=(x*S-g*R+m*C)*q,e[3]=(f*R-u*S-d*C)*q,e[4]=(l*I-o*G-c*k)*q,e[5]=(t*G-i*I+r*k)*q,e[6]=(g*v-p*S-m*M)*q,e[7]=(h*S-f*v+d*M)*q,e[8]=(o*F-a*I+c*A)*q,e[9]=(n*I-t*F-r*A)*q,e[10]=(p*R-x*v+m*y)*q,e[11]=(u*v-h*R-d*y)*q,e[12]=(a*k-o*B-l*A)*q,e[13]=(t*B-n*k+i*A)*q,e[14]=(x*M-p*C-g*y)*q,e[15]=(h*C-u*M+f*y)*q,this}scale(e){let t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*o,0,c*l-i*a,h*l+i*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,o){return this.set(1,n,r,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,f=r*c,d=r*h,p=r*u,x=o*h,g=o*u,m=a*u,y=l*c,M=l*h,v=l*u,C=n.x,R=n.y,S=n.z;return i[0]=(1-(x+m))*C,i[1]=(d+v)*C,i[2]=(p-M)*C,i[3]=0,i[4]=(d-v)*R,i[5]=(1-(f+m))*R,i[6]=(g+y)*R,i[7]=0,i[8]=(p+M)*S,i[9]=(g-y)*S,i[10]=(1-(f+x))*S,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=qr.set(i[0],i[1],i[2]).length(),a=qr.set(i[4],i[5],i[6]).length(),l=qr.set(i[8],i[9],i[10]).length();r<0&&(o=-o),Xi.copy(this);let c=1/o,h=1/a,u=1/l;return Xi.elements[0]*=c,Xi.elements[1]*=c,Xi.elements[2]*=c,Xi.elements[4]*=h,Xi.elements[5]*=h,Xi.elements[6]*=h,Xi.elements[8]*=u,Xi.elements[9]*=u,Xi.elements[10]*=u,t.setFromRotationMatrix(Xi),n.x=o,n.y=a,n.z=l,this}makePerspective(e,t,n,i,r,o,a=Ui,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-i),f=(t+e)/(t-e),d=(n+i)/(n-i),p,x;if(l)p=r/(o-r),x=o*r/(o-r);else if(a===Ui)p=-(o+r)/(o-r),x=-2*o*r/(o-r);else if(a===fo)p=-o/(o-r),x=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=f,c[12]=0,c[1]=0,c[5]=u,c[9]=d,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,r,o,a=Ui,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-i),f=-(t+e)/(t-e),d=-(n+i)/(n-i),p,x;if(l)p=1/(o-r),x=o/(o-r);else if(a===Ui)p=-2/(o-r),x=-(o+r)/(o-r);else if(a===fo)p=-1/(o-r),x=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=f,c[1]=0,c[5]=u,c[9]=0,c[13]=d,c[2]=0,c[6]=0,c[10]=p,c[14]=x,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},qr=new U,Xi=new Tt,ty=new U(0,0,0),ny=new U(1,1,1),ks=new U,$l=new U,Ei=new U,Up=new Tt,Hp=new gn,Oi=class s{constructor(e=0,t=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,r=i[0],o=i[4],a=i[8],l=i[1],c=i[5],h=i[9],u=i[2],f=i[6],d=i[10];switch(t){case"XYZ":this._y=Math.asin(Vt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Vt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Vt(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Vt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Vt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-Vt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:Pt("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Up.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Up,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Hp.setFromEuler(this),this.setFromQuaternion(Hp,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Oi.DEFAULT_ORDER="XYZ";var _o=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},iy=0,Op=new U,Yr=new gn,ms=new Tt,Zl=new U,aa=new U,sy=new U,ry=new gn,Fp=new U(1,0,0),kp=new U(0,1,0),Bp=new U(0,0,1),zp={type:"added"},oy={type:"removed"},Kr={type:"childadded",child:null},Fu={type:"childremoved",child:null},tn=class s extends Hi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:iy++}),this.uuid=Ji(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new U,t=new Oi,n=new gn,i=new U(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new Tt},normalMatrix:{value:new zt}}),this.matrix=new Tt,this.matrixWorld=new Tt,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new _o,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Yr.setFromAxisAngle(e,t),this.quaternion.multiply(Yr),this}rotateOnWorldAxis(e,t){return Yr.setFromAxisAngle(e,t),this.quaternion.premultiply(Yr),this}rotateX(e){return this.rotateOnAxis(Fp,e)}rotateY(e){return this.rotateOnAxis(kp,e)}rotateZ(e){return this.rotateOnAxis(Bp,e)}translateOnAxis(e,t){return Op.copy(e).applyQuaternion(this.quaternion),this.position.add(Op.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Fp,e)}translateY(e){return this.translateOnAxis(kp,e)}translateZ(e){return this.translateOnAxis(Bp,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ms.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Zl.copy(e):Zl.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),aa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ms.lookAt(aa,Zl,this.up):ms.lookAt(Zl,aa,this.up),this.quaternion.setFromRotationMatrix(ms),i&&(ms.extractRotation(i.matrixWorld),Yr.setFromRotationMatrix(ms),this.quaternion.premultiply(Yr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ot("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(zp),Kr.child=e,this.dispatchEvent(Kr),Kr.child=null):Ot("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(oy),Fu.child=e,this.dispatchEvent(Fu),Fu.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ms.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ms.multiply(e.parent.matrixWorld)),e.applyMatrix4(ms),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(zp),Kr.child=e,this.dispatchEvent(Kr),Kr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(aa,e,sy),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(aa,ry,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,i=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*i,r[13]+=n-r[1]*t-r[5]*n-r[9]*i,r[14]+=i-r[2]*t-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));i.material=a}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];i.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),f=o(e.skeletons),d=o(e.animations),p=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=i,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};tn.DEFAULT_UP=new U(0,1,0);tn.DEFAULT_MATRIX_AUTO_UPDATE=!0;tn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var tt=class extends tn{constructor(){super(),this.isGroup=!0,this.type="Group"}},ay={type:"move"},yo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new tt,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new tt,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new tt,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let x of e.hand.values()){let g=t.getJointPose(x,n),m=this._getHandJoint(c,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.quaternion,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,p=.005;c.inputState.pinching&&f>d+p?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&f<=d-p&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(ay)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new tt;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},am={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Bs={h:0,s:0,l:0},Jl={h:0,s:0,l:0};function ku(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var st=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=nn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Xt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=Xt.workingColorSpace){return this.r=e,this.g=t,this.b=n,Xt.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=Xt.workingColorSpace){if(e=kd(e,1),t=Vt(t,0,1),n=Vt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=ku(o,r,e+1/3),this.g=ku(o,r,e),this.b=ku(o,r,e-1/3)}return Xt.colorSpaceToWorking(this,i),this}setStyle(e,t=nn){function n(r){r!==void 0&&parseFloat(r)<1&&Pt("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Pt("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Pt("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=nn){let n=am[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Pt("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ms(e.r),this.g=Ms(e.g),this.b=Ms(e.b),this}copyLinearToSRGB(e){return this.r=co(e.r),this.g=co(e.g),this.b=co(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=nn){return Xt.workingToColorSpace(ni.copy(this),e),Math.round(Vt(ni.r*255,0,255))*65536+Math.round(Vt(ni.g*255,0,255))*256+Math.round(Vt(ni.b*255,0,255))}getHexString(e=nn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Xt.workingColorSpace){Xt.workingToColorSpace(ni.copy(this),t);let n=ni.r,i=ni.g,r=ni.b,o=Math.max(n,i,r),a=Math.min(n,i,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Xt.workingColorSpace){return Xt.workingToColorSpace(ni.copy(this),t),e.r=ni.r,e.g=ni.g,e.b=ni.b,e}getStyle(e=nn){Xt.workingToColorSpace(ni.copy(this),e);let t=ni.r,n=ni.g,i=ni.b;return e!==nn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Bs),this.setHSL(Bs.h+e,Bs.s+t,Bs.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Bs),e.getHSL(Jl);let n=ba(Bs.h,Jl.h,t),i=ba(Bs.s,Jl.s,t),r=ba(Bs.l,Jl.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ni=new st;st.NAMES=am;var xr=class extends tn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Oi,this.environmentIntensity=1,this.environmentRotation=new Oi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},qi=new U,gs=new U,Bu=new U,_s=new U,jr=new U,$r=new U,Gp=new U,zu=new U,Gu=new U,Vu=new U,Wu=new on,Xu=new on,qu=new on,bs=class s{constructor(e=new U,t=new U,n=new U){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),qi.subVectors(e,t),i.cross(qi);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){qi.subVectors(i,t),gs.subVectors(n,t),Bu.subVectors(e,t);let o=qi.dot(qi),a=qi.dot(gs),l=qi.dot(Bu),c=gs.dot(gs),h=gs.dot(Bu),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(c*l-a*h)*f,p=(o*h-a*l)*f;return r.set(1-d-p,p,d)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,_s)===null?!1:_s.x>=0&&_s.y>=0&&_s.x+_s.y<=1}static getInterpolation(e,t,n,i,r,o,a,l){return this.getBarycoord(e,t,n,i,_s)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,_s.x),l.addScaledVector(o,_s.y),l.addScaledVector(a,_s.z),l)}static getInterpolatedAttribute(e,t,n,i,r,o){return Wu.setScalar(0),Xu.setScalar(0),qu.setScalar(0),Wu.fromBufferAttribute(e,t),Xu.fromBufferAttribute(e,n),qu.fromBufferAttribute(e,i),o.setScalar(0),o.addScaledVector(Wu,r.x),o.addScaledVector(Xu,r.y),o.addScaledVector(qu,r.z),o}static isFrontFacing(e,t,n,i){return qi.subVectors(n,t),gs.subVectors(e,t),qi.cross(gs).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return qi.subVectors(this.c,this.b),gs.subVectors(this.a,this.b),qi.cross(gs).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,r=this.c,o,a;jr.subVectors(i,n),$r.subVectors(r,n),zu.subVectors(e,n);let l=jr.dot(zu),c=$r.dot(zu);if(l<=0&&c<=0)return t.copy(n);Gu.subVectors(e,i);let h=jr.dot(Gu),u=$r.dot(Gu);if(h>=0&&u<=h)return t.copy(i);let f=l*u-h*c;if(f<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(n).addScaledVector(jr,o);Vu.subVectors(e,r);let d=jr.dot(Vu),p=$r.dot(Vu);if(p>=0&&d<=p)return t.copy(r);let x=d*c-l*p;if(x<=0&&c>=0&&p<=0)return a=c/(c-p),t.copy(n).addScaledVector($r,a);let g=h*p-d*u;if(g<=0&&u-h>=0&&d-p>=0)return Gp.subVectors(r,i),a=(u-h)/(u-h+(d-p)),t.copy(i).addScaledVector(Gp,a);let m=1/(g+x+f);return o=x*m,a=f*m,t.copy(n).addScaledVector(jr,o).addScaledVector($r,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Cn=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Yi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Yi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Yi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Yi):Yi.fromBufferAttribute(r,o),Yi.applyMatrix4(e.matrixWorld),this.expandByPoint(Yi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),Ql.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ql.copy(n.boundingBox)),Ql.applyMatrix4(e.matrixWorld),this.union(Ql)}let i=e.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Yi),Yi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(la),ec.subVectors(this.max,la),Zr.subVectors(e.a,la),Jr.subVectors(e.b,la),Qr.subVectors(e.c,la),zs.subVectors(Jr,Zr),Gs.subVectors(Qr,Jr),cr.subVectors(Zr,Qr);let t=[0,-zs.z,zs.y,0,-Gs.z,Gs.y,0,-cr.z,cr.y,zs.z,0,-zs.x,Gs.z,0,-Gs.x,cr.z,0,-cr.x,-zs.y,zs.x,0,-Gs.y,Gs.x,0,-cr.y,cr.x,0];return!Yu(t,Zr,Jr,Qr,ec)||(t=[1,0,0,0,1,0,0,0,1],!Yu(t,Zr,Jr,Qr,ec))?!1:(tc.crossVectors(zs,Gs),t=[tc.x,tc.y,tc.z],Yu(t,Zr,Jr,Qr,ec))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Yi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Yi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(ys[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ys[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ys[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ys[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ys[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ys[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ys[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ys[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ys),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ys=[new U,new U,new U,new U,new U,new U,new U,new U],Yi=new U,Ql=new Cn,Zr=new U,Jr=new U,Qr=new U,zs=new U,Gs=new U,cr=new U,la=new U,ec=new U,tc=new U,hr=new U;function Yu(s,e,t,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){hr.fromArray(s,r);let a=i.x*Math.abs(hr.x)+i.y*Math.abs(hr.y)+i.z*Math.abs(hr.z),l=e.dot(hr),c=t.dot(hr),h=n.dot(hr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var Nn=new U,nc=new _e,ly=0,Zn=class extends Hi{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ly++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Od,this.updateRanges=[],this.gpuType=Ci,this.version=0,this._normalizationScale=e!==void 0?Xh(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)nc.fromBufferAttribute(this,t),nc.applyMatrix3(e),this.setXY(t,nc.x,nc.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Nn.fromBufferAttribute(this,t),Nn.applyMatrix3(e),this.setXYZ(t,Nn.x,Nn.y,Nn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Nn.fromBufferAttribute(this,t),Nn.applyMatrix4(e),this.setXYZ(t,Nn.x,Nn.y,Nn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Nn.fromBufferAttribute(this,t),Nn.applyNormalMatrix(e),this.setXYZ(t,Nn.x,Nn.y,Nn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Nn.fromBufferAttribute(this,t),Nn.transformDirection(e),this.setXYZ(t,Nn.x,Nn.y,Nn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):zd(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Gd(e,this.array)}};var Ra=class extends Zn{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Ca=class extends Zn{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var Rt=class extends Zn{constructor(e,t,n){super(new Float32Array(e),t,n)}},cy=new Cn,ca=new U,Ku=new U,mi=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):cy.setFromPoints(e).getCenter(n);let i=0;for(let r=0,o=e.length;r<o;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ca.subVectors(e,this.center);let t=ca.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(ca,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Ku.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ca.copy(e.center).add(Ku)),this.expandByPoint(ca.copy(e.center).sub(Ku))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},hy=0,Ni=new Tt,ju=new tn,eo=new U,wi=new Cn,ha=new Cn,Kn=new U,Zt=class s extends Hi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:hy++}),this.uuid=Ji(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(U_(e)?Ca:Ra)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new zt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Ni.makeRotationFromQuaternion(e),this.applyMatrix4(Ni),this}rotateX(e){return Ni.makeRotationX(e),this.applyMatrix4(Ni),this}rotateY(e){return Ni.makeRotationY(e),this.applyMatrix4(Ni),this}rotateZ(e){return Ni.makeRotationZ(e),this.applyMatrix4(Ni),this}translate(e,t,n){return Ni.makeTranslation(e,t,n),this.applyMatrix4(Ni),this}scale(e,t,n){return Ni.makeScale(e,t,n),this.applyMatrix4(Ni),this}lookAt(e){return ju.lookAt(e),ju.updateMatrix(),this.applyMatrix4(ju.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(eo).negate(),this.translate(eo.x,eo.y,eo.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,r=e.length;i<r;i++){let o=e[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Rt(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&Pt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Cn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ot("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let r=t[n];wi.setFromBufferAttribute(r),this.morphTargetsRelative?(Kn.addVectors(this.boundingBox.min,wi.min),this.boundingBox.expandByPoint(Kn),Kn.addVectors(this.boundingBox.max,wi.max),this.boundingBox.expandByPoint(Kn)):(this.boundingBox.expandByPoint(wi.min),this.boundingBox.expandByPoint(wi.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ot('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new mi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ot("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new U,1/0);return}if(e){let n=this.boundingSphere.center;if(wi.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];ha.setFromBufferAttribute(a),this.morphTargetsRelative?(Kn.addVectors(wi.min,ha.min),wi.expandByPoint(Kn),Kn.addVectors(wi.max,ha.max),wi.expandByPoint(Kn)):(wi.expandByPoint(ha.min),wi.expandByPoint(ha.max))}wi.getCenter(n);let i=0;for(let r=0,o=e.count;r<o;r++)Kn.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared(Kn));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)Kn.fromBufferAttribute(a,c),l&&(eo.fromBufferAttribute(e,c),Kn.add(eo)),i=Math.max(i,n.distanceToSquared(Kn))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Ot('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ot("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new Zn(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let k=0;k<n.count;k++)a[k]=new U,l[k]=new U;let h=new U,u=new U,f=new U,d=new _e,p=new _e,x=new _e,g=new U,m=new U;function y(k,I,B){c[k]=c[I]=c[B]=1,h.fromBufferAttribute(n,k),u.fromBufferAttribute(n,I),f.fromBufferAttribute(n,B),d.fromBufferAttribute(r,k),p.fromBufferAttribute(r,I),x.fromBufferAttribute(r,B),u.sub(h),f.sub(h),p.sub(d),x.sub(d);let F=1/(p.x*x.y-x.x*p.y);isFinite(F)&&(g.copy(u).multiplyScalar(x.y).addScaledVector(f,-p.y).multiplyScalar(F),m.copy(f).multiplyScalar(p.x).addScaledVector(u,-x.x).multiplyScalar(F),a[k].add(g),a[I].add(g),a[B].add(g),l[k].add(m),l[I].add(m),l[B].add(m))}let M=this.groups;M.length===0&&(M=[{start:0,count:e.count}]);for(let k=0,I=M.length;k<I;++k){let B=M[k],F=B.start,G=B.count;for(let O=F,q=F+G;O<q;O+=3)y(e.getX(O+0),e.getX(O+1),e.getX(O+2))}let v=new U,C=new U,R=new U,S=new U;function A(k){R.fromBufferAttribute(i,k),S.copy(R);let I=a[k];v.copy(I),v.sub(R.multiplyScalar(R.dot(I))).normalize(),C.crossVectors(S,I);let F=C.dot(l[k])<0?-1:1;o.setXYZW(k,v.x,v.y,v.z,F)}for(let k=0,I=n.count;k<I;++k)c[k]&&A(k);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new Zn(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let i=new U,r=new U,o=new U,a=new U,l=new U,c=new U,h=new U,u=new U;if(e)for(let f=0,d=e.count;f<d;f+=3){let p=e.getX(f+0),x=e.getX(f+1),g=e.getX(f+2);i.fromBufferAttribute(t,p),r.fromBufferAttribute(t,x),o.fromBufferAttribute(t,g),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),a.fromBufferAttribute(n,p),l.fromBufferAttribute(n,x),c.fromBufferAttribute(n,g),a.add(h),l.add(h),c.add(h),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(x,l.x,l.y,l.z),n.setXYZ(g,c.x,c.y,c.z)}else for(let f=0,d=t.count;f<d;f+=3)i.fromBufferAttribute(t,f+0),r.fromBufferAttribute(t,f+1),o.fromBufferAttribute(t,f+2),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Kn.fromBufferAttribute(e,t),Kn.normalize(),e.setXYZ(t,Kn.x,Kn.y,Kn.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,f=new c.constructor(l.length*h),d=0,p=0;for(let x=0,g=l.length;x<g;x++){a.isInterleavedBufferAttribute?d=l[x]*a.data.stride+a.offset:d=l[x]*h;for(let m=0;m<h;m++)f[p++]=c[d++]}return new Zn(f,h,u)}if(this.index===null)return Pt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,n=this.index.array,i=this.attributes;for(let a in i){let l=i[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let f=c[h],d=e(f,n);l.push(d)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,f=c.length;u<f;u++){let d=c[u];h.push(d.toJSON(e.data))}h.length>0&&(i[l]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},vr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Od,this.updateRanges=[],this.version=0,this.uuid=Ji()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Vp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Vp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Vp(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=Ji()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var ai=new U,Xs=class s{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i,this._normalizationScale=e!==void 0?Xh(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)ai.fromBufferAttribute(this,t),ai.applyMatrix4(e),this.setXYZ(t,ai.x,ai.y,ai.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ai.fromBufferAttribute(this,t),ai.applyNormalMatrix(e),this.setXYZ(t,ai.x,ai.y,ai.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ai.fromBufferAttribute(this,t),ai.transformDirection(e),this.setXYZ(t,ai.x,ai.y,ai.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Ta("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new Zn(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Ta("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):zd(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Gd(e,this.data.array)}},$u=new U,uy=new U,dy=new zt,li=class{constructor(e=new U(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=$u.subVectors(n,t).cross(uy.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let i=e.delta($u),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(i,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||dy.getNormalMatrix(e),i=this.coplanarPoint($u).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},fy=0,Jn=class extends Hi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:fy++}),this.uuid=Ji(),this.name="",this.type="Material",this.blending=Js,this.side=Bi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ed,this.blendDst=wd,this.blendEquation=zi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new st(0,0,0),this.blendAlpha=0,this.depthFunc=ho,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Z0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ac,this.stencilZFail=Ac,this.stencilZPass=Ac,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Pt(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){Pt(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=i(e.textures),o=i(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new st().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new li().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new _e().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new _e().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Ti=class extends Jn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new st(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},to,ua=new U,no=new U,io=new U,so=new _e,da=new _e,lm=new Tt,ic=new U,fa=new U,sc=new U,Wp=new _e,Zu=new _e,Xp=new _e,Fi=class extends tn{constructor(e=new Ti){if(super(),this.isSprite=!0,this.type="Sprite",to===void 0){to=new Zt;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new vr(t,5);to.setIndex([0,1,2,0,2,3]),to.setAttribute("position",new Xs(n,3,0,!1)),to.setAttribute("uv",new Xs(n,2,3,!1))}this.geometry=to,this.material=e,this.center=new _e(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Ot('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),no.setFromMatrixScale(this.matrixWorld),lm.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),io.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&no.multiplyScalar(-io.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let o=this.center;rc(ic.set(-.5,-.5,0),io,o,no,i,r),rc(fa.set(.5,-.5,0),io,o,no,i,r),rc(sc.set(.5,.5,0),io,o,no,i,r),Wp.set(0,0),Zu.set(1,0),Xp.set(1,1);let a=e.ray.intersectTriangle(ic,fa,sc,!1,ua);if(a===null&&(rc(fa.set(-.5,.5,0),io,o,no,i,r),Zu.set(0,1),a=e.ray.intersectTriangle(ic,sc,fa,!1,ua),a===null))return;let l=e.ray.origin.distanceTo(ua);l<e.near||l>e.far||t.push({distance:l,point:ua.clone(),uv:bs.getInterpolation(ua,ic,fa,sc,Wp,Zu,Xp,new _e),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function rc(s,e,t,n,i,r){so.subVectors(s,t).addScalar(.5).multiply(n),i!==void 0?(da.x=r*so.x-i*so.y,da.y=i*so.x+r*so.y):da.copy(so),s.copy(e),s.x+=da.x,s.y+=da.y,s.applyMatrix4(lm)}var xs=new U,Ju=new U,oc=new U,ac=new U,ss=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,xs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=xs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(xs.copy(this.origin).addScaledVector(this.direction,t),xs.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Ju.copy(e).add(t).multiplyScalar(.5),oc.copy(t).sub(e).normalize(),ac.copy(this.origin).sub(Ju);let r=e.distanceTo(t)*.5,o=-this.direction.dot(oc),a=ac.dot(this.direction),l=-ac.dot(oc),c=ac.lengthSq(),h=Math.abs(1-o*o),u,f,d,p;if(h>0)if(u=o*l-a,f=o*a-l,p=r*h,u>=0)if(f>=-p)if(f<=p){let x=1/h;u*=x,f*=x,d=u*(u+o*f+2*a)+f*(o*u+f+2*l)+c}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;else f<=-p?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c):f<=p?(u=0,f=Math.min(Math.max(-r,-l),r),d=f*(f+2*l)+c):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-l),r),d=-u*u+f*(f+2*l)+c);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Ju).addScaledVector(oc,f),d}intersectSphere(e,t){if(e.radius<0)return null;xs.subVectors(e.center,this.origin);let n=xs.dot(this.direction),i=xs.dot(xs)-n*n,r=e.radius*e.radius;if(i>r)return null;let o=Math.sqrt(r-i),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return c>=0?(n=(e.min.x-f.x)*c,i=(e.max.x-f.x)*c):(n=(e.max.x-f.x)*c,i=(e.min.x-f.x)*c),h>=0?(r=(e.min.y-f.y)*h,o=(e.max.y-f.y)*h):(r=(e.max.y-f.y)*h,o=(e.min.y-f.y)*h),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),u>=0?(a=(e.min.z-f.z)*u,l=(e.max.z-f.z)*u):(a=(e.max.z-f.z)*u,l=(e.min.z-f.z)*u),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,xs)!==null}intersectTriangle(e,t,n,i,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=e.x-o.x,f=e.y-o.y,d=e.z-o.z,p=t.x-o.x,x=t.y-o.y,g=t.z-o.z,m=n.x-o.x,y=n.y-o.y,M=n.z-o.z,v=Math.abs(l),C=Math.abs(c),R=Math.abs(h),S,A,k,I,B,F,G,O,q,oe,Y,ye;if(v>=C&&v>=R?(k=l,F=u,q=p,ye=m,l>=0?(S=c,A=h,I=f,B=d,G=x,O=g,oe=y,Y=M):(S=h,A=c,I=d,B=f,G=g,O=x,oe=M,Y=y)):C>=R?(k=c,F=f,q=x,ye=y,c>=0?(S=h,A=l,I=d,B=u,G=g,O=p,oe=M,Y=m):(S=l,A=h,I=u,B=d,G=p,O=g,oe=m,Y=M)):(k=h,F=d,q=g,ye=M,h>=0?(S=l,A=c,I=u,B=f,G=p,O=x,oe=m,Y=y):(S=c,A=l,I=f,B=u,G=x,O=p,oe=y,Y=m)),k===0)return null;let j=S/k,me=A/k,De=1/k,Ke=I-j*F,ot=B-me*F,ne=G-j*q,Ae=O-me*q,et=oe-j*ye,$e=Y-me*ye,Ie=et*Ae-$e*ne,J=Ke*$e-ot*et,Re=ne*ot-Ae*Ke;if(i){if(Ie<0||J<0||Re<0)return null}else if((Ie<0||J<0||Re<0)&&(Ie>0||J>0||Re>0))return null;let Ce=Ie+J+Re;if(Ce===0)return null;let ke=De*(Ie*F+J*q+Re*ye);return(Ce>0?ke<0:ke>0)?null:this.at(ke/Ce,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},$t=class extends Jn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new st(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oi,this.combine=ih,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},qp=new Tt,ur=new ss,lc=new mi,Yp=new U,cc=new U,hc=new U,uc=new U,Qu=new U,dc=new U,Kp=new U,fc=new U,Wt=class extends tn{constructor(e=new Zt,t=new $t){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let a=this.morphTargetInfluences;if(r&&a){dc.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(Qu.fromBufferAttribute(u,e),o?dc.addScaledVector(Qu,h):dc.addScaledVector(Qu.sub(t),h))}t.add(dc)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),lc.copy(n.boundingSphere),lc.applyMatrix4(r),ur.copy(e.ray).recast(e.near),!(lc.containsPoint(ur.origin)===!1&&(ur.intersectSphere(lc,Yp)===null||ur.origin.distanceToSquared(Yp)>(e.far-e.near)**2))&&(qp.copy(r).invert(),ur.copy(e.ray).applyMatrix4(qp),!(n.boundingBox!==null&&ur.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ur)))}_computeIntersections(e,t,n){let i,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let g=f[p],m=o[g.materialIndex],y=Math.max(g.start,d.start),M=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let v=y,C=M;v<C;v+=3){let R=a.getX(v),S=a.getX(v+1),A=a.getX(v+2);i=pc(this,m,e,n,c,h,u,R,S,A),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{let p=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=a.getX(g),M=a.getX(g+1),v=a.getX(g+2);i=pc(this,o,e,n,c,h,u,y,M,v),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let g=f[p],m=o[g.materialIndex],y=Math.max(g.start,d.start),M=Math.min(l.count,Math.min(g.start+g.count,d.start+d.count));for(let v=y,C=M;v<C;v+=3){let R=v,S=v+1,A=v+2;i=pc(this,m,e,n,c,h,u,R,S,A),i&&(i.faceIndex=Math.floor(v/3),i.face.materialIndex=g.materialIndex,t.push(i))}}else{let p=Math.max(0,d.start),x=Math.min(l.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let y=g,M=g+1,v=g+2;i=pc(this,o,e,n,c,h,u,y,M,v),i&&(i.faceIndex=Math.floor(g/3),t.push(i))}}}};function py(s,e,t,n,i,r,o,a){let l;if(e.side===Qn?l=n.intersectTriangle(o,r,i,!0,a):l=n.intersectTriangle(i,r,o,e.side===Bi,a),l===null)return null;fc.copy(a),fc.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(fc);return c<t.near||c>t.far?null:{distance:c,point:fc.clone(),object:s}}function pc(s,e,t,n,i,r,o,a,l,c){s.getVertexPosition(a,cc),s.getVertexPosition(l,hc),s.getVertexPosition(c,uc);let h=py(s,e,t,n,cc,hc,uc,Kp);if(h){let u=new U;bs.getBarycoord(Kp,cc,hc,uc,u),i&&(h.uv=bs.getInterpolatedAttribute(i,a,l,c,u,new _e)),r&&(h.uv1=bs.getInterpolatedAttribute(r,a,l,c,u,new _e)),o&&(h.normal=bs.getInterpolatedAttribute(o,a,l,c,u,new U),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:l,c,normal:new U,materialIndex:0};bs.getNormal(cc,hc,uc,f.normal),h.face=f,h.barycoord=u}return h}var pa=new on,jp=new on,$p=new on,my=new on,Zp=new Tt,mc=new U,ed=new mi,Jp=new Tt,td=new ss,Pa=class extends Wt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=ld,this.bindMatrix=new Tt,this.bindMatrixInverse=new Tt,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Cn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,mc),this.boundingBox.expandByPoint(mc)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new mi),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,mc),this.boundingSphere.expandByPoint(mc)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ed.copy(this.boundingSphere),ed.applyMatrix4(i),e.ray.intersectsSphere(ed)!==!1&&(Jp.copy(i).invert(),td.copy(e.ray).applyMatrix4(Jp),!(this.boundingBox!==null&&td.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,td)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new on,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===ld?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===X0?this.bindMatrixInverse.copy(this.bindMatrix).invert():Pt("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;jp.fromBufferAttribute(i.attributes.skinIndex,e),$p.fromBufferAttribute(i.attributes.skinWeight,e),t.isVector4?(pa.copy(t),t.set(0,0,0,0)):(pa.set(t.x,t.y,t.z,1),t.set(0,0,0)),pa.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=$p.getComponent(r);if(o!==0){let a=jp.getComponent(r);Zp.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(my.copy(pa).applyMatrix4(Zp),o)}}return t.isVector4&&(t.w=pa.w),t.applyMatrix4(this.bindMatrixInverse)}},xo=class extends tn{constructor(){super(),this.isBone=!0,this.type="Bone"}},gi=class extends In{constructor(e=null,t=1,n=1,i,r,o,a,l,c=_n,h=_n,u,f){super(null,o,a,l,c,h,i,r,u,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Qp=new Tt,gy=new Tt,Ia=class s{constructor(e=[],t=[]){this.uuid=Ji(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Pt("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new Tt)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new Tt;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:gy;Qp.multiplyMatrices(a,t[r]),Qp.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new gi(t,e,e,xi,Ci);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let r=e.bones[n],o=t[r];o===void 0&&(Pt("Skeleton: No bone found with UUID:",r),o=new xo),this.bones.push(o),this.boneInverses.push(new Tt().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){let o=t[i];e.bones.push(o.uuid);let a=n[i];e.boneInverses.push(a.toArray())}return e}},Es=class extends Zn{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ro=new Tt,e0=new Tt,gc=[],t0=new Cn,_y=new Tt,ma=new Wt,ga=new mi,vn=class extends Wt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Es(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,_y)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Cn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ro),t0.copy(e.boundingBox).applyMatrix4(ro),this.boundingBox.union(t0)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new mi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ro),ga.copy(e.boundingSphere).applyMatrix4(ro),this.boundingSphere.union(ga)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(ma.geometry=this.geometry,ma.material=this.material,ma.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ga.copy(this.boundingSphere),ga.applyMatrix4(n),e.ray.intersectsSphere(ga)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,ro),e0.multiplyMatrices(n,ro),ma.matrixWorld=e0,ma.raycast(e,gc);for(let o=0,a=gc.length;o<a;o++){let l=gc[o];l.instanceId=r,l.object=this,t.push(l)}gc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Es(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new gi(new Float32Array(i*this.count),i,this.count,ko,Ci));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=i*e;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},dr=new mi,yy=new _e(.5,.5),_c=new U,qs=class{constructor(e=new li,t=new li,n=new li,i=new li,r=new li,o=new li){this.planes=[e,t,n,i,r,o]}set(e,t,n,i,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ui,n=!1){let i=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],f=r[6],d=r[7],p=r[8],x=r[9],g=r[10],m=r[11],y=r[12],M=r[13],v=r[14],C=r[15];if(i[0].setComponents(c-o,d-h,m-p,C-y).normalize(),i[1].setComponents(c+o,d+h,m+p,C+y).normalize(),i[2].setComponents(c+a,d+u,m+x,C+M).normalize(),i[3].setComponents(c-a,d-u,m-x,C-M).normalize(),n)i[4].setComponents(l,f,g,v).normalize(),i[5].setComponents(c-l,d-f,m-g,C-v).normalize();else if(i[4].setComponents(c-l,d-f,m-g,C-v).normalize(),t===Ui)i[5].setComponents(c+l,d+f,m+g,C+v).normalize();else if(t===fo)i[5].setComponents(l,f,g,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),dr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),dr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(dr)}intersectsSprite(e){dr.center.set(0,0,0);let t=yy.distanceTo(e.center);return dr.radius=.7071067811865476+t,dr.applyMatrix4(e.matrixWorld),this.intersectsSphere(dr)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(_c.x=i.normal.x>0?e.max.x:e.min.x,_c.y=i.normal.y>0?e.max.y:e.min.y,_c.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(_c)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},n0=new Tt,Fc=class s{constructor(){this.coordinateSystem=Ui,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let i=0;i<t.length;i++){let r=t[i];n0.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new qs),n[i].setFromProjectionMatrix(n0,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let i=0;i<e._count;i++)t[i]===void 0&&(t[i]=new qs),t[i].copy(n[i]);return this._count=e._count,this}clone(){return new s().copy(this)}};var vo=class extends Jn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new st(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},kc=new U,Bc=new U,i0=new Tt,_a=new ss,yc=new mi,nd=new U,s0=new U,br=class extends tn{constructor(e=new Zt,t=new vo){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)kc.fromBufferAttribute(t,i-1),Bc.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=kc.distanceTo(Bc);e.setAttribute("lineDistance",new Rt(n,1))}else Pt("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),yc.copy(n.boundingSphere),yc.applyMatrix4(i),yc.radius+=r,e.ray.intersectsSphere(yc)===!1)return;i0.copy(i).invert(),_a.copy(e.ray).applyMatrix4(i0);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),p=Math.min(h.count,o.start+o.count);for(let x=d,g=p-1;x<g;x+=c){let m=h.getX(x),y=h.getX(x+1),M=xc(this,e,_a,l,m,y,x);M&&t.push(M)}if(this.isLineLoop){let x=h.getX(p-1),g=h.getX(d),m=xc(this,e,_a,l,x,g,p-1);m&&t.push(m)}}else{let d=Math.max(0,o.start),p=Math.min(f.count,o.start+o.count);for(let x=d,g=p-1;x<g;x+=c){let m=xc(this,e,_a,l,x,x+1,x);m&&t.push(m)}if(this.isLineLoop){let x=xc(this,e,_a,l,p-1,d,p-1);x&&t.push(x)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function xc(s,e,t,n,i,r,o){let a=s.geometry.attributes.position;if(kc.fromBufferAttribute(a,i),Bc.fromBufferAttribute(a,r),t.distanceSqToSegment(kc,Bc,nd,s0)>n)return;nd.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(nd);if(!(c<e.near||c>e.far))return{distance:c,point:s0.clone().applyMatrix4(s.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:s}}var r0=new U,o0=new U,Da=class extends br{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)r0.fromBufferAttribute(t,i),o0.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+r0.distanceTo(o0);e.setAttribute("lineDistance",new Rt(n,1))}else Pt("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},La=class extends br{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},bo=class extends Jn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new st(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},a0=new Tt,hd=new ss,vc=new mi,bc=new U,Na=class extends tn{constructor(e=new Zt,t=new bo){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),vc.copy(n.boundingSphere),vc.applyMatrix4(i),vc.radius+=r,e.ray.intersectsSphere(vc)===!1)return;a0.copy(i).invert(),hd.copy(e.ray).applyMatrix4(a0);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let f=Math.max(0,o.start),d=Math.min(c.count,o.start+o.count);for(let p=f,x=d;p<x;p++){let g=c.getX(p);bc.fromBufferAttribute(u,g),l0(bc,g,l,i,e,t,this)}}else{let f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let p=f,x=d;p<x;p++)bc.fromBufferAttribute(u,p),l0(bc,p,l,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function l0(s,e,t,n,i,r,o){let a=hd.distanceSqToPoint(s);if(a<t){let l=new U;hd.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Ua=class extends In{constructor(e=[],t=Lr,n,i,r,o,a,l,c,h){super(e,t,n,i,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},hi=class extends In{constructor(e,t,n,i,r,o,a,l,c){super(e,t,n,i,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Ki=class extends In{constructor(e,t,n=$i,i,r,o,a=_n,l=_n,c,h=Ss,u=1){if(h!==Ss&&h!==Zi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let f={width:e,height:t,depth:u};super(f,i,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new go(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ha=class extends Ki{constructor(e,t=$i,n=Lr,i,r,o=_n,a=_n,l,c=Ss){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,i,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Oa=class extends In{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},_i=class s extends Zt{constructor(e=1,t=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};let a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],f=0,d=0;p("z","y","x",-1,-1,n,t,e,o,r,0),p("z","y","x",1,-1,n,t,-e,o,r,1),p("x","z","y",1,1,e,n,t,i,o,2),p("x","z","y",1,-1,e,n,-t,i,o,3),p("x","y","z",1,-1,e,t,n,i,r,4),p("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new Rt(c,3)),this.setAttribute("normal",new Rt(h,3)),this.setAttribute("uv",new Rt(u,2));function p(x,g,m,y,M,v,C,R,S,A,k){let I=v/S,B=C/A,F=v/2,G=C/2,O=R/2,q=S+1,oe=A+1,Y=0,ye=0,j=new U;for(let me=0;me<oe;me++){let De=me*B-G;for(let Ke=0;Ke<q;Ke++){let ot=Ke*I-F;j[x]=ot*y,j[g]=De*M,j[m]=O,c.push(j.x,j.y,j.z),j[x]=0,j[g]=0,j[m]=R>0?1:-1,h.push(j.x,j.y,j.z),u.push(Ke/S),u.push(1-me/A),Y+=1}}for(let me=0;me<A;me++)for(let De=0;De<S;De++){let Ke=f+De+q*me,ot=f+De+q*(me+1),ne=f+(De+1)+q*(me+1),Ae=f+(De+1)+q*me;l.push(Ke,ot,Ae),l.push(ot,ne,Ae),ye+=6}a.addGroup(d,ye,k),d+=ye,f+=Y}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var Mo=class s extends Zt{constructor(e=1,t=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);let r=[],o=[],a=[],l=[],c=new U,h=new _e;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,f=3;u<=t;u++,f+=3){let d=n+u/t*i;c.x=e*Math.cos(d),c.y=e*Math.sin(d),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[f]/e+1)/2,h.y=(o[f+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Rt(o,3)),this.setAttribute("normal",new Rt(a,3)),this.setAttribute("uv",new Rt(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Dn=class s extends Zt{constructor(e=1,t=1,n=1,i=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],f=[],d=[],p=0,x=[],g=n/2,m=0;y(),o===!1&&(e>0&&M(!0),t>0&&M(!1)),this.setIndex(h),this.setAttribute("position",new Rt(u,3)),this.setAttribute("normal",new Rt(f,3)),this.setAttribute("uv",new Rt(d,2));function y(){let v=new U,C=new U,R=0,S=(t-e)/n;for(let A=0;A<=r;A++){let k=[],I=A/r,B=I*(t-e)+e;for(let F=0;F<=i;F++){let G=F/i,O=G*l+a,q=Math.sin(O),oe=Math.cos(O);C.x=B*q,C.y=-I*n+g,C.z=B*oe,u.push(C.x,C.y,C.z),v.set(q,S,oe).normalize(),f.push(v.x,v.y,v.z),d.push(G,1-I),k.push(p++)}x.push(k)}for(let A=0;A<i;A++)for(let k=0;k<r;k++){let I=x[k][A],B=x[k+1][A],F=x[k+1][A+1],G=x[k][A+1];(e>0||k!==0)&&(h.push(I,B,G),R+=3),(t>0||k!==r-1)&&(h.push(B,F,G),R+=3)}c.addGroup(m,R,0),m+=R}function M(v){let C=p,R=new _e,S=new U,A=0,k=v===!0?e:t,I=v===!0?1:-1;for(let F=1;F<=i;F++)u.push(0,g*I,0),f.push(0,I,0),d.push(.5,.5),p++;let B=p;for(let F=0;F<=i;F++){let O=F/i*l+a,q=Math.cos(O),oe=Math.sin(O);S.x=k*oe,S.y=g*I,S.z=k*q,u.push(S.x,S.y,S.z),f.push(0,I,0),R.x=q*.5+.5,R.y=oe*.5*I+.5,d.push(R.x,R.y),p++}for(let F=0;F<i;F++){let G=C+F,O=B+F;v===!0?h.push(O,O+1,G):h.push(O+1,O,G),A+=3}c.addGroup(m,A,v===!0?1:2),m+=A}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},ws=class s extends Dn{constructor(e=1,t=1,n=32,i=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,i,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new s(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},So=class s extends Zt{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};let r=[],o=[];a(i),c(n),h(),this.setAttribute("position",new Rt(r,3)),this.setAttribute("normal",new Rt(r.slice(),3)),this.setAttribute("uv",new Rt(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(y){let M=new U,v=new U,C=new U;for(let R=0;R<t.length;R+=3)d(t[R+0],M),d(t[R+1],v),d(t[R+2],C),l(M,v,C,y)}function l(y,M,v,C){let R=C+1,S=[];for(let A=0;A<=R;A++){S[A]=[];let k=y.clone().lerp(v,A/R),I=M.clone().lerp(v,A/R),B=R-A;for(let F=0;F<=B;F++)F===0&&A===R?S[A][F]=k:S[A][F]=k.clone().lerp(I,F/B)}for(let A=0;A<R;A++)for(let k=0;k<2*(R-A)-1;k++){let I=Math.floor(k/2);k%2===0?(f(S[A][I+1]),f(S[A+1][I]),f(S[A][I])):(f(S[A][I+1]),f(S[A+1][I+1]),f(S[A+1][I]))}}function c(y){let M=new U;for(let v=0;v<r.length;v+=3)M.x=r[v+0],M.y=r[v+1],M.z=r[v+2],M.normalize().multiplyScalar(y),r[v+0]=M.x,r[v+1]=M.y,r[v+2]=M.z}function h(){let y=new U;for(let M=0;M<r.length;M+=3){y.x=r[M+0],y.y=r[M+1],y.z=r[M+2];let v=g(y)/2/Math.PI+.5,C=m(y)/Math.PI+.5;o.push(v,1-C)}p(),u()}function u(){for(let y=0;y<o.length;y+=6){let M=o[y+0],v=o[y+2],C=o[y+4],R=Math.max(M,v,C),S=Math.min(M,v,C);R>.9&&S<.1&&(M<.2&&(o[y+0]+=1),v<.2&&(o[y+2]+=1),C<.2&&(o[y+4]+=1))}}function f(y){r.push(y.x,y.y,y.z)}function d(y,M){let v=y*3;M.x=e[v+0],M.y=e[v+1],M.z=e[v+2]}function p(){let y=new U,M=new U,v=new U,C=new U,R=new _e,S=new _e,A=new _e;for(let k=0,I=0;k<r.length;k+=9,I+=6){y.set(r[k+0],r[k+1],r[k+2]),M.set(r[k+3],r[k+4],r[k+5]),v.set(r[k+6],r[k+7],r[k+8]),R.set(o[I+0],o[I+1]),S.set(o[I+2],o[I+3]),A.set(o[I+4],o[I+5]),C.copy(y).add(M).add(v).divideScalar(3);let B=g(C);x(R,I+0,y,B),x(S,I+2,M,B),x(A,I+4,v,B)}}function x(y,M,v,C){C<0&&y.x===1&&(o[M]=y.x-1),v.x===0&&v.z===0&&(o[M]=C/2/Math.PI+.5)}function g(y){return Math.atan2(y.z,-y.x)}function m(y){return Math.atan2(-y.y,Math.sqrt(y.x*y.x+y.z*y.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.vertices,e.indices,e.radius,e.detail)}},Mr=class s extends So{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new s(e.radius,e.detail)}};var Ai=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Pt("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(i),t.push(r),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),i=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(i=Math.floor(a+(l-a)/2),c=n[i]-o,c<0)a=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===o)return i/(r-1);let h=n[i],f=n[i+1]-h,d=(o-h)/f;return(i+d)/(r-1)}getTangent(e,t){let i=e-1e-4,r=e+1e-4;i<0&&(i=0),r>1&&(r=1);let o=this.getPoint(i),a=this.getPoint(r),l=t||(o.isVector2?new _e:new U);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new U,i=[],r=[],o=[],a=new U,l=new Tt;for(let d=0;d<=e;d++){let p=d/e;i[d]=this.getTangentAt(p,new U)}r[0]=new U,o[0]=new U;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),f=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),f<=c&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],a),o[0].crossVectors(i[0],r[0]);for(let d=1;d<=e;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(i[d-1],i[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(Vt(i[d-1].dot(i[d]),-1,1));r[d].applyMatrix4(l.makeRotationAxis(a,p))}o[d].crossVectors(i[d],r[d])}if(t===!0){let d=Math.acos(Vt(r[0].dot(r[e]),-1,1));d/=e,i[0].dot(a.crossVectors(r[0],r[e]))>0&&(d=-d);for(let p=1;p<=e;p++)r[p].applyMatrix4(l.makeRotationAxis(i[p],d*p)),o[p].crossVectors(i[p],r[p])}return{tangents:i,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Eo=class extends Ai{constructor(e=0,t=0,n=1,i=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new _e){let n=t,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(o?r=0:r=i),this.aClockwise===!0&&!o&&(r===i?r=-i:r=r-i);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),f=l-this.aX,d=c-this.aY;l=f*h-d*u+this.aX,c=f*u+d*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},zc=class extends Eo{constructor(e,t,n,i,r,o){super(e,t,n,n,i,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function Vd(){let s=0,e=0,t=0,n=0;function i(r,o,a,l){s=r,e=a,t=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){i(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let f=(o-r)/c-(a-r)/(c+h)+(a-o)/h,d=(a-o)/h-(l-o)/(h+u)+(l-a)/u;f*=h,d*=h,i(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return s+e*r+t*o+n*a}}}var c0=new U,h0=new U,id=new Vd,sd=new Vd,rd=new Vd,wo=class extends Ai{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new U){let n=t,i=this.points,r=i.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=i[(a-1)%r]:(h0.subVectors(i[0],i[1]).add(i[0]),c=h0);let u=i[a%r],f=i[(a+1)%r];if(this.closed||a+2<r?h=i[(a+2)%r]:(c0.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=c0),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(c.distanceToSquared(u),d),x=Math.pow(u.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(h),d);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),id.initNonuniformCatmullRom(c.x,u.x,f.x,h.x,p,x,g),sd.initNonuniformCatmullRom(c.y,u.y,f.y,h.y,p,x,g),rd.initNonuniformCatmullRom(c.z,u.z,f.z,h.z,p,x,g)}else this.curveType==="catmullrom"&&(id.initCatmullRom(c.x,u.x,f.x,h.x,this.tension),sd.initCatmullRom(c.y,u.y,f.y,h.y,this.tension),rd.initCatmullRom(c.z,u.z,f.z,h.z,this.tension));return n.set(id.calc(l),sd.calc(l),rd.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new U().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function u0(s,e,t,n,i){let r=(n-e)*.5,o=(i-t)*.5,a=s*s,l=s*a;return(2*t-2*n+r+o)*l+(-3*t+3*n-2*r-o)*a+r*s+t}function xy(s,e){let t=1-s;return t*t*e}function vy(s,e){return 2*(1-s)*s*e}function by(s,e){return s*s*e}function Ma(s,e,t,n){return xy(s,e)+vy(s,t)+by(s,n)}function My(s,e){let t=1-s;return t*t*t*e}function Sy(s,e){let t=1-s;return 3*t*t*s*e}function Ey(s,e){return 3*(1-s)*s*s*e}function wy(s,e){return s*s*s*e}function Sa(s,e,t,n,i){return My(s,e)+Sy(s,t)+Ey(s,n)+wy(s,i)}var Fa=class extends Ai{constructor(e=new _e,t=new _e,n=new _e,i=new _e){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new _e){let n=t,i=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Sa(e,i.x,r.x,o.x,a.x),Sa(e,i.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Gc=class extends Ai{constructor(e=new U,t=new U,n=new U,i=new U){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new U){let n=t,i=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Sa(e,i.x,r.x,o.x,a.x),Sa(e,i.y,r.y,o.y,a.y),Sa(e,i.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ka=class extends Ai{constructor(e=new _e,t=new _e){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new _e){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new _e){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Vc=class extends Ai{constructor(e=new U,t=new U){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new U){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new U){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ba=class extends Ai{constructor(e=new _e,t=new _e,n=new _e){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new _e){let n=t,i=this.v0,r=this.v1,o=this.v2;return n.set(Ma(e,i.x,r.x,o.x),Ma(e,i.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Sr=class extends Ai{constructor(e=new U,t=new U,n=new U){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new U){let n=t,i=this.v0,r=this.v1,o=this.v2;return n.set(Ma(e,i.x,r.x,o.x),Ma(e,i.y,r.y,o.y),Ma(e,i.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},za=class extends Ai{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new _e){let n=t,i=this.points,r=(i.length-1)*e,o=Math.floor(r),a=r-o,l=i[o===0?o:o-1],c=i[o],h=i[o>i.length-2?i.length-1:o+1],u=i[o>i.length-3?i.length-1:o+2];return n.set(u0(a,l.x,c.x,h.x,u.x),u0(a,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new _e().fromArray(i))}return this}},Wc=Object.freeze({__proto__:null,ArcCurve:zc,CatmullRomCurve3:wo,CubicBezierCurve:Fa,CubicBezierCurve3:Gc,EllipseCurve:Eo,LineCurve:ka,LineCurve3:Vc,QuadraticBezierCurve:Ba,QuadraticBezierCurve3:Sr,SplineCurve:za}),Xc=class extends Ai{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Wc[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let o=i[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let i=0,r=this.curves;i<r.length;i++){let o=r[i],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(new Wc[i.type]().fromJSON(i))}return this.cacheLengths=null,this}},Ys=class extends Xc{constructor(e){super(),this.type="Path",this.currentPoint=new _e,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new ka(this.currentPoint.clone(),new _e(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){let r=new Ba(this.currentPoint.clone(),new _e(e,t),new _e(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,r,o){let a=new Fa(this.currentPoint.clone(),new _e(e,t),new _e(n,i),new _e(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new za(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,n,i,r,o),this}absarc(e,t,n,i,r,o){return this.absellipse(e,t,n,n,i,r,o),this}ellipse(e,t,n,i,r,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,i,r,o,a,l),this}absellipse(e,t,n,i,r,o,a,l){let c=new Eo(e,t,n,i,r,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},rs=class extends Ys{constructor(e){super(e),this.uuid=Ji(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(new Ys().fromJSON(i))}return this}};function Ty(s,e,t=2){let n=e&&e.length,i=n?e[0]*t:s.length,r=cm(s,0,i,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=Iy(s,e,r,t)),s.length>80*t){a=s[0],l=s[1];let h=a,u=l;for(let f=t;f<i;f+=t){let d=s[f],p=s[f+1];d<a&&(a=d),p<l&&(l=p),d>h&&(h=d),p>u&&(u=p)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return Ga(r,o,t,a,l,c,0),o}function cm(s,e,t,n,i){let r;if(i===Gy(s,e,t,n)>0)for(let o=e;o<t;o+=n)r=d0(o/n|0,s[o],s[o+1],r);else for(let o=t-n;o>=e;o-=n)r=d0(o/n|0,s[o],s[o+1],r);return r&&To(r,r.next)&&(Wa(r),r=r.next),r}function Er(s,e){if(!s)return s;e||(e=s);let t=s,n;do if(n=!1,!t.steiner&&(To(t,t.next)||wn(t.prev,t,t.next)===0)){if(Wa(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function Ga(s,e,t,n,i,r,o){if(!s)return;!o&&r&&Hy(s,n,i,r);let a=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?Ry(s,n,i,r):Ay(s)){e.push(l.i,s.i,c.i),Wa(s),s=c.next,a=c.next;continue}if(s=c,s===a){o?o===1?(s=Cy(Er(s),e),Ga(s,e,t,n,i,r,2)):o===2&&Py(s,e,t,n,i,r):Ga(Er(s),e,t,n,i,r,1);break}}}function Ay(s){let e=s.prev,t=s,n=s.next;if(wn(e,t,n)>=0)return!1;let i=e.x,r=t.x,o=n.x,a=e.y,l=t.y,c=n.y,h=Math.min(i,r,o),u=Math.min(a,l,c),f=Math.max(i,r,o),d=Math.max(a,l,c),p=n.next;for(;p!==e;){if(p.x>=h&&p.x<=f&&p.y>=u&&p.y<=d&&ya(i,a,r,l,o,c,p.x,p.y)&&wn(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function Ry(s,e,t,n){let i=s.prev,r=s,o=s.next;if(wn(i,r,o)>=0)return!1;let a=i.x,l=r.x,c=o.x,h=i.y,u=r.y,f=o.y,d=Math.min(a,l,c),p=Math.min(h,u,f),x=Math.max(a,l,c),g=Math.max(h,u,f),m=ud(d,p,e,t,n),y=ud(x,g,e,t,n),M=s.prevZ,v=s.nextZ;for(;M&&M.z>=m&&v&&v.z<=y;){if(M.x>=d&&M.x<=x&&M.y>=p&&M.y<=g&&M!==i&&M!==o&&ya(a,h,l,u,c,f,M.x,M.y)&&wn(M.prev,M,M.next)>=0||(M=M.prevZ,v.x>=d&&v.x<=x&&v.y>=p&&v.y<=g&&v!==i&&v!==o&&ya(a,h,l,u,c,f,v.x,v.y)&&wn(v.prev,v,v.next)>=0))return!1;v=v.nextZ}for(;M&&M.z>=m;){if(M.x>=d&&M.x<=x&&M.y>=p&&M.y<=g&&M!==i&&M!==o&&ya(a,h,l,u,c,f,M.x,M.y)&&wn(M.prev,M,M.next)>=0)return!1;M=M.prevZ}for(;v&&v.z<=y;){if(v.x>=d&&v.x<=x&&v.y>=p&&v.y<=g&&v!==i&&v!==o&&ya(a,h,l,u,c,f,v.x,v.y)&&wn(v.prev,v,v.next)>=0)return!1;v=v.nextZ}return!0}function Cy(s,e){let t=s;do{let n=t.prev,i=t.next.next;!To(n,i)&&um(n,t,t.next,i)&&Va(n,i)&&Va(i,n)&&(e.push(n.i,t.i,i.i),Wa(t),Wa(t.next),t=s=i),t=t.next}while(t!==s);return Er(t)}function Py(s,e,t,n,i,r){let o=s;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&ky(o,a)){let l=dm(o,a);o=Er(o,o.next),l=Er(l,l.next),Ga(o,e,t,n,i,r,0),Ga(l,e,t,n,i,r,0);return}a=a.next}o=o.next}while(o!==s)}function Iy(s,e,t,n){let i=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,l=r<o-1?e[r+1]*n:s.length,c=cm(s,a,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Fy(c))}i.sort(Dy);for(let r=0;r<i.length;r++)t=Ly(i[r],t);return t}function Dy(s,e){let t=s.x-e.x;if(t===0&&(t=s.y-e.y,t===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(e.next.y-e.y)/(e.next.x-e.x);t=n-i}return t}function Ly(s,e){let t=Ny(s,e);if(!t)return e;let n=dm(t,s);return Er(n,n.next),Er(t,t.next)}function Ny(s,e){let t=e,n=s.x,i=s.y,r=-1/0,o;if(To(s,t))return t;do{if(To(s,t.next))return t.next;if(i<=t.y&&i>=t.next.y&&t.next.y!==t.y){let u=t.x+(i-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=l&&n!==t.x&&hm(i<c?n:r,i,l,c,i<c?r:n,i,t.x,t.y)){let u=Math.abs(i-t.y)/(n-t.x);Va(t,s)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&Uy(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function Uy(s,e){return wn(s.prev,s,e.prev)<0&&wn(e.next,s,s.next)<0}function Hy(s,e,t,n){let i=s;do i.z===0&&(i.z=ud(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Oy(i)}function Oy(s){let e,t=1;do{let n=s,i;s=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(i=n,n=n.nextZ,a--):(i=o,o=o.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=o}r.nextZ=null,t*=2}while(e>1);return s}function ud(s,e,t,n,i){return s=(s-t)*i|0,e=(e-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function Fy(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function hm(s,e,t,n,i,r,o,a){return(i-o)*(e-a)>=(s-o)*(r-a)&&(s-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(i-o)*(n-a)}function ya(s,e,t,n,i,r,o,a){return!(s===o&&e===a)&&hm(s,e,t,n,i,r,o,a)}function ky(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!By(s,e)&&(Va(s,e)&&Va(e,s)&&zy(s,e)&&(wn(s.prev,s,e.prev)||wn(s,e.prev,e))||To(s,e)&&wn(s.prev,s,s.next)>0&&wn(e.prev,e,e.next)>0)}function wn(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function To(s,e){return s.x===e.x&&s.y===e.y}function um(s,e,t,n){let i=Sc(wn(s,e,t)),r=Sc(wn(s,e,n)),o=Sc(wn(t,n,s)),a=Sc(wn(t,n,e));return!!(i!==r&&o!==a||i===0&&Mc(s,t,e)||r===0&&Mc(s,n,e)||o===0&&Mc(t,s,n)||a===0&&Mc(t,e,n))}function Mc(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function Sc(s){return s>0?1:s<0?-1:0}function By(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&um(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function Va(s,e){return wn(s.prev,s,s.next)<0?wn(s,e,s.next)>=0&&wn(s,s.prev,e)>=0:wn(s,e,s.prev)<0||wn(s,s.next,e)<0}function zy(s,e){let t=s,n=!1,i=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&i<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==s);return n}function dm(s,e){let t=dd(s.i,s.x,s.y),n=dd(e.i,e.x,e.y),i=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=i,i.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function d0(s,e,t,n){let i=dd(s,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Wa(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function dd(s,e,t){return{i:s,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function Gy(s,e,t,n){let i=0;for(let r=e,o=t-n;r<t;r+=n)i+=(s[o]-s[r])*(s[r+1]+s[o+1]),o=r;return i}var fd=class{static triangulate(e,t,n=2){return Ty(e,t,n)}},ns=class s{static area(e){let t=e.length,n=0;for(let i=t-1,r=0;r<t;i=r++)n+=e[i].x*e[r].y-e[r].x*e[i].y;return n*.5}static isClockWise(e){return s.area(e)<0}static triangulateShape(e,t){let n=[],i=[],r=[];f0(e),p0(n,e);let o=e.length;t.forEach(f0);for(let l=0;l<t.length;l++)i.push(o),o+=t[l].length,p0(n,t[l]);let a=fd.triangulate(n,i);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function f0(s){let e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function p0(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}var Xa=class s extends Zt{constructor(e=new rs([new _e(.5,.5),new _e(-.5,.5),new _e(-.5,-.5),new _e(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,i=[],r=[];for(let a=0,l=e.length;a<l;a++){let c=e[a];o(c)}this.setAttribute("position",new Rt(i,3)),this.setAttribute("uv",new Rt(r,2)),this.computeVertexNormals();function o(a){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,u=t.depth!==void 0?t.depth:1,f=t.bevelEnabled!==void 0?t.bevelEnabled:!0,d=t.bevelThickness!==void 0?t.bevelThickness:.2,p=t.bevelSize!==void 0?t.bevelSize:d-.1,x=t.bevelOffset!==void 0?t.bevelOffset:0,g=t.bevelSegments!==void 0?t.bevelSegments:3,m=t.extrudePath,y=t.UVGenerator!==void 0?t.UVGenerator:Vy,M,v=!1,C,R,S,A;if(m){M=m.getSpacedPoints(h),v=!0,f=!1;let de=m.isCatmullRomCurve3?m.closed:!1;C=m.computeFrenetFrames(h,de),R=new U,S=new U,A=new U}f||(g=0,d=0,p=0,x=0);let k=a.extractPoints(c),I=k.shape,B=k.holes;if(!ns.isClockWise(I)){I=I.reverse();for(let de=0,ve=B.length;de<ve;de++){let Ye=B[de];ns.isClockWise(Ye)&&(B[de]=Ye.reverse())}}function G(de){let Ye=10000000000000001e-36,it=de[0];for(let Qe=1;Qe<=de.length;Qe++){let Ct=Qe%de.length,ie=de[Ct],Me=ie.x-it.x,Oe=ie.y-it.y,Fe=Me*Me+Oe*Oe,z=Math.max(Math.abs(ie.x),Math.abs(ie.y),Math.abs(it.x),Math.abs(it.y)),ut=Ye*z*z;if(Fe<=ut){de.splice(Ct,1),Qe--;continue}it=ie}}G(I),B.forEach(G);let O=B.length,q=I;for(let de=0;de<O;de++){let ve=B[de];I=I.concat(ve)}function oe(de,ve,Ye){return ve||Ot("ExtrudeGeometry: vec does not exist"),de.clone().addScaledVector(ve,Ye)}let Y=I.length;function ye(de,ve,Ye){let it,Qe,Ct,ie=de.x-ve.x,Me=de.y-ve.y,Oe=Ye.x-de.x,Fe=Ye.y-de.y,z=ie*ie+Me*Me,ut=ie*Fe-Me*Oe;if(Math.abs(ut)>Number.EPSILON){let qe=Math.sqrt(z),ht=Math.sqrt(Oe*Oe+Fe*Fe),Pe=ve.x-Me/qe,at=ve.y+ie/qe,We=Ye.x-Fe/ht,Ve=Ye.y+Oe/ht,H=((We-Pe)*Fe-(Ve-at)*Oe)/(ie*Fe-Me*Oe);it=Pe+ie*H-de.x,Qe=at+Me*H-de.y;let P=it*it+Qe*Qe;if(P<=2)return new _e(it,Qe);Ct=Math.sqrt(P/2)}else{let qe=!1;ie>Number.EPSILON?Oe>Number.EPSILON&&(qe=!0):ie<-Number.EPSILON?Oe<-Number.EPSILON&&(qe=!0):Math.sign(Me)===Math.sign(Fe)&&(qe=!0),qe?(it=-Me,Qe=ie,Ct=Math.sqrt(z)):(it=ie,Qe=Me,Ct=Math.sqrt(z/2))}return new _e(it/Ct,Qe/Ct)}let j=[];for(let de=0,ve=q.length,Ye=ve-1,it=de+1;de<ve;de++,Ye++,it++)Ye===ve&&(Ye=0),it===ve&&(it=0),j[de]=ye(q[de],q[Ye],q[it]);let me=[],De,Ke=j.concat();for(let de=0,ve=O;de<ve;de++){let Ye=B[de];De=[];for(let it=0,Qe=Ye.length,Ct=Qe-1,ie=it+1;it<Qe;it++,Ct++,ie++)Ct===Qe&&(Ct=0),ie===Qe&&(ie=0),De[it]=ye(Ye[it],Ye[Ct],Ye[ie]);me.push(De),Ke=Ke.concat(De)}let ot;if(g===0)ot=ns.triangulateShape(q,B);else{let de=[],ve=[];for(let Ye=0;Ye<g;Ye++){let it=Ye/g,Qe=d*Math.cos(it*Math.PI/2),Ct=p*Math.sin(it*Math.PI/2)+x;for(let ie=0,Me=q.length;ie<Me;ie++){let Oe=oe(q[ie],j[ie],Ct);J(Oe.x,Oe.y,-Qe),it===0&&de.push(Oe)}for(let ie=0,Me=O;ie<Me;ie++){let Oe=B[ie];De=me[ie];let Fe=[];for(let z=0,ut=Oe.length;z<ut;z++){let qe=oe(Oe[z],De[z],Ct);J(qe.x,qe.y,-Qe),it===0&&Fe.push(qe)}it===0&&ve.push(Fe)}}ot=ns.triangulateShape(de,ve)}let ne=ot.length,Ae=p+x;for(let de=0;de<Y;de++){let ve=f?oe(I[de],Ke[de],Ae):I[de];v?(S.copy(C.normals[0]).multiplyScalar(ve.x),R.copy(C.binormals[0]).multiplyScalar(ve.y),A.copy(M[0]).add(S).add(R),J(A.x,A.y,A.z)):J(ve.x,ve.y,0)}for(let de=1;de<=h;de++)for(let ve=0;ve<Y;ve++){let Ye=f?oe(I[ve],Ke[ve],Ae):I[ve];v?(S.copy(C.normals[de]).multiplyScalar(Ye.x),R.copy(C.binormals[de]).multiplyScalar(Ye.y),A.copy(M[de]).add(S).add(R),J(A.x,A.y,A.z)):J(Ye.x,Ye.y,u/h*de)}for(let de=g-1;de>=0;de--){let ve=de/g,Ye=d*Math.cos(ve*Math.PI/2),it=p*Math.sin(ve*Math.PI/2)+x;for(let Qe=0,Ct=q.length;Qe<Ct;Qe++){let ie=oe(q[Qe],j[Qe],it);J(ie.x,ie.y,u+Ye)}for(let Qe=0,Ct=B.length;Qe<Ct;Qe++){let ie=B[Qe];De=me[Qe];for(let Me=0,Oe=ie.length;Me<Oe;Me++){let Fe=oe(ie[Me],De[Me],it);v?J(Fe.x,Fe.y+M[h-1].y,M[h-1].x+Ye):J(Fe.x,Fe.y,u+Ye)}}}et(),$e();function et(){let de=i.length/3;if(f){let ve=0,Ye=Y*ve;for(let it=0;it<ne;it++){let Qe=ot[it];Re(Qe[2]+Ye,Qe[1]+Ye,Qe[0]+Ye)}ve=h+g*2,Ye=Y*ve;for(let it=0;it<ne;it++){let Qe=ot[it];Re(Qe[0]+Ye,Qe[1]+Ye,Qe[2]+Ye)}}else{for(let ve=0;ve<ne;ve++){let Ye=ot[ve];Re(Ye[2],Ye[1],Ye[0])}for(let ve=0;ve<ne;ve++){let Ye=ot[ve];Re(Ye[0]+Y*h,Ye[1]+Y*h,Ye[2]+Y*h)}}n.addGroup(de,i.length/3-de,0)}function $e(){let de=i.length/3,ve=0;Ie(q,ve),ve+=q.length;for(let Ye=0,it=B.length;Ye<it;Ye++){let Qe=B[Ye];Ie(Qe,ve),ve+=Qe.length}n.addGroup(de,i.length/3-de,1)}function Ie(de,ve){let Ye=de.length;for(;--Ye>=0;){let it=Ye,Qe=Ye-1;Qe<0&&(Qe=de.length-1);for(let Ct=0,ie=h+g*2;Ct<ie;Ct++){let Me=Y*Ct,Oe=Y*(Ct+1),Fe=ve+it+Me,z=ve+Qe+Me,ut=ve+Qe+Oe,qe=ve+it+Oe;Ce(Fe,z,ut,qe)}}}function J(de,ve,Ye){l.push(de),l.push(ve),l.push(Ye)}function Re(de,ve,Ye){ke(de),ke(ve),ke(Ye);let it=i.length/3,Qe=y.generateTopUV(n,i,it-3,it-2,it-1);ct(Qe[0]),ct(Qe[1]),ct(Qe[2])}function Ce(de,ve,Ye,it){ke(de),ke(ve),ke(it),ke(ve),ke(Ye),ke(it);let Qe=i.length/3,Ct=y.generateSideWallUV(n,i,Qe-6,Qe-3,Qe-2,Qe-1);ct(Ct[0]),ct(Ct[1]),ct(Ct[3]),ct(Ct[1]),ct(Ct[2]),ct(Ct[3])}function ke(de){i.push(l[de*3+0]),i.push(l[de*3+1]),i.push(l[de*3+2])}function ct(de){r.push(de.x),r.push(de.y)}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes,n=this.parameters.options;return Wy(t,n,e)}static fromJSON(e,t){let n=[];for(let r=0,o=e.shapes.length;r<o;r++){let a=t[e.shapes[r]];n.push(a)}let i=e.options.extrudePath;return i!==void 0&&(e.options.extrudePath=new Wc[i.type]().fromJSON(i)),new s(n,e.options)}},Vy={generateTopUV:function(s,e,t,n,i){let r=e[t*3],o=e[t*3+1],a=e[n*3],l=e[n*3+1],c=e[i*3],h=e[i*3+1];return[new _e(r,o),new _e(a,l),new _e(c,h)]},generateSideWallUV:function(s,e,t,n,i,r){let o=e[t*3],a=e[t*3+1],l=e[t*3+2],c=e[n*3],h=e[n*3+1],u=e[n*3+2],f=e[i*3],d=e[i*3+1],p=e[i*3+2],x=e[r*3],g=e[r*3+1],m=e[r*3+2];return Math.abs(a-h)<Math.abs(o-c)?[new _e(o,1-l),new _e(c,1-u),new _e(f,1-p),new _e(x,1-m)]:[new _e(a,1-l),new _e(h,1-u),new _e(d,1-p),new _e(g,1-m)]}};function Wy(s,e,t){if(t.shapes=[],Array.isArray(s))for(let n=0,i=s.length;n<i;n++){let r=s[n];t.shapes.push(r.uuid)}else t.shapes.push(s.uuid);return t.options=Object.assign({},e),e.extrudePath!==void 0&&(t.options.extrudePath=e.extrudePath.toJSON()),t}var Ts=class s extends So{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new s(e.radius,e.detail)}},wr=class s extends Zt{constructor(e=[new _e(0,-.5),new _e(.5,0),new _e(0,.5)],t=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=Vt(i,0,Math.PI*2);let r=[],o=[],a=[],l=[],c=[],h=1/t,u=new U,f=new _e,d=new U,p=new U,x=new U,g=0,m=0;for(let y=0;y<=e.length-1;y++)switch(y){case 0:g=e[y+1].x-e[y].x,m=e[y+1].y-e[y].y,d.x=m*1,d.y=-g,d.z=m*0,x.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case e.length-1:x.normalize(),l.push(x.x,x.y,x.z);break;default:g=e[y+1].x-e[y].x,m=e[y+1].y-e[y].y,d.x=m*1,d.y=-g,d.z=m*0,p.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),l.push(d.x,d.y,d.z),x.copy(p)}for(let y=0;y<=t;y++){let M=n+y*h*i,v=Math.sin(M),C=Math.cos(M);for(let R=0;R<=e.length-1;R++){u.x=e[R].x*v,u.y=e[R].y,u.z=e[R].x*C,o.push(u.x,u.y,u.z),f.x=y/t,f.y=R/(e.length-1),a.push(f.x,f.y);let S=l[3*R+0]*v,A=l[3*R+1],k=l[3*R+0]*C;c.push(S,A,k)}}for(let y=0;y<t;y++)for(let M=0;M<e.length-1;M++){let v=M+y*e.length,C=v,R=v+e.length,S=v+e.length+1,A=v+1;r.push(C,R,A),r.push(S,A,R)}this.setIndex(r),this.setAttribute("position",new Rt(o,3)),this.setAttribute("uv",new Rt(a,2)),this.setAttribute("normal",new Rt(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.points,e.segments,e.phiStart,e.phiLength)}},fn=class s extends So{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new s(e.radius,e.detail)}},ii=class s extends Zt{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(i),c=a+1,h=l+1,u=e/a,f=t/l,d=[],p=[],x=[],g=[];for(let m=0;m<h;m++){let y=m*f-o;for(let M=0;M<c;M++){let v=M*u-r;p.push(v,-y,0),x.push(0,0,1),g.push(M/a),g.push(1-m/l)}}for(let m=0;m<l;m++)for(let y=0;y<a;y++){let M=y+c*m,v=y+c*(m+1),C=y+1+c*(m+1),R=y+1+c*m;d.push(M,v,R),d.push(v,C,R)}this.setIndex(d),this.setAttribute("position",new Rt(p,3)),this.setAttribute("normal",new Rt(x,3)),this.setAttribute("uv",new Rt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}},si=class s extends Zt{constructor(e=.5,t=1,n=32,i=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:o},n=Math.max(3,n),i=Math.max(1,i);let a=[],l=[],c=[],h=[],u=e,f=(t-e)/i,d=new U,p=new _e;for(let x=0;x<=i;x++){for(let g=0;g<=n;g++){let m=r+g/n*o;d.x=u*Math.cos(m),d.y=u*Math.sin(m),l.push(d.x,d.y,d.z),c.push(0,0,1),p.x=(d.x/t+1)/2,p.y=(d.y/t+1)/2,h.push(p.x,p.y)}u+=f}for(let x=0;x<i;x++){let g=x*(n+1);for(let m=0;m<n;m++){let y=m+g,M=y,v=y+n+1,C=y+n+2,R=y+1;a.push(M,v,R),a.push(v,C,R)}}this.setIndex(a),this.setAttribute("position",new Rt(l,3)),this.setAttribute("normal",new Rt(c,3)),this.setAttribute("uv",new Rt(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Ao=class s extends Zt{constructor(e=new rs([new _e(0,.5),new _e(-.5,-.5),new _e(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],i=[],r=[],o=[],a=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(a,l,h),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new Rt(i,3)),this.setAttribute("normal",new Rt(r,3)),this.setAttribute("uv",new Rt(o,2));function c(h){let u=i.length/3,f=h.extractPoints(t),d=f.shape,p=f.holes;ns.isClockWise(d)===!1&&(d=d.reverse());for(let g=0,m=p.length;g<m;g++){let y=p[g];ns.isClockWise(y)===!0&&(p[g]=y.reverse())}let x=ns.triangulateShape(d,p);for(let g=0,m=p.length;g<m;g++){let y=p[g];d=d.concat(y)}for(let g=0,m=d.length;g<m;g++){let y=d[g];i.push(y.x,y.y,0),r.push(0,0,1),o.push(y.x,y.y)}for(let g=0,m=x.length;g<m;g++){let y=x[g],M=y[0]+u,v=y[1]+u,C=y[2]+u;n.push(M,v,C),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return Xy(t,e)}static fromJSON(e,t){let n=[];for(let i=0,r=e.shapes.length;i<r;i++){let o=t[e.shapes[i]];n.push(o)}return new s(n,e.curveSegments)}};function Xy(s,e){if(e.shapes=[],Array.isArray(s))for(let t=0,n=s.length;t<n;t++){let i=s[t];e.shapes.push(i.uuid)}else e.shapes.push(s.uuid);return e}var Tr=class s extends Zt{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new U,f=new U,d=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let y=[],M=m/n,v=o+M*a,C=e*Math.cos(v),R=Math.sqrt(e*e-C*C),S=0;m===0&&o===0?S=.5/t:m===n&&l===Math.PI&&(S=-.5/t);for(let A=0;A<=t;A++){let k=A/t,I=i+k*r;u.x=-R*Math.cos(I),u.y=C,u.z=R*Math.sin(I),p.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),g.push(k+S,1-M),y.push(c++)}h.push(y)}for(let m=0;m<n;m++)for(let y=0;y<t;y++){let M=h[m][y+1],v=h[m][y],C=h[m+1][y],R=h[m+1][y+1];(m!==0||o>0)&&d.push(M,v,R),(m!==n-1||l<Math.PI)&&d.push(v,C,R)}this.setIndex(d),this.setAttribute("position",new Rt(p,3)),this.setAttribute("normal",new Rt(x,3)),this.setAttribute("uv",new Rt(g,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Lt=class s extends Zt{constructor(e=1,t=.4,n=12,i=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),i=Math.floor(i);let l=[],c=[],h=[],u=[],f=new U,d=new U,p=new U;for(let x=0;x<=n;x++){let g=o+x/n*a;for(let m=0;m<=i;m++){let y=m/i*r;d.x=(e+t*Math.cos(g))*Math.cos(y),d.y=(e+t*Math.cos(g))*Math.sin(y),d.z=t*Math.sin(g),c.push(d.x,d.y,d.z),f.x=e*Math.cos(y),f.y=e*Math.sin(y),p.subVectors(d,f).normalize(),h.push(p.x,p.y,p.z),u.push(m/i),u.push(x/n)}}for(let x=1;x<=n;x++)for(let g=1;g<=i;g++){let m=(i+1)*x+g-1,y=(i+1)*(x-1)+g-1,M=(i+1)*(x-1)+g,v=(i+1)*x+g;l.push(m,y,v),l.push(y,M,v)}this.setIndex(l),this.setAttribute("position",new Rt(c,3)),this.setAttribute("normal",new Rt(h,3)),this.setAttribute("uv",new Rt(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var Ro=class s extends Zt{constructor(e=new Sr(new U(-1,-1,0),new U(-1,1,0),new U(1,1,0)),t=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new U,l=new U,c=new _e,h=new U,u=[],f=[],d=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Rt(u,3)),this.setAttribute("normal",new Rt(f,3)),this.setAttribute("uv",new Rt(d,2));function x(){for(let M=0;M<t;M++)g(M);g(r===!1?t:0),y(),m()}function g(M){h=e.getPointAt(M/t,h);let v=o.normals[M],C=o.binormals[M];for(let R=0;R<=i;R++){let S=R/i*Math.PI*2,A=Math.sin(S),k=-Math.cos(S);l.x=k*v.x+A*C.x,l.y=k*v.y+A*C.y,l.z=k*v.z+A*C.z,l.normalize(),f.push(l.x,l.y,l.z),a.x=h.x+n*l.x,a.y=h.y+n*l.y,a.z=h.z+n*l.z,u.push(a.x,a.y,a.z)}}function m(){for(let M=1;M<=t;M++)for(let v=1;v<=i;v++){let C=(i+1)*(M-1)+(v-1),R=(i+1)*M+(v-1),S=(i+1)*M+v,A=(i+1)*(M-1)+v;p.push(C,R,A),p.push(R,S,A)}}function y(){for(let M=0;M<=t;M++)for(let v=0;v<=i;v++)c.x=M/t,c.y=v/i,d.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new s(new Wc[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function Ur(s){let e={};for(let t in s){e[t]={};for(let n in s[t]){let i=s[t][n];if(m0(i))i.isRenderTargetTexture?(Pt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone();else if(Array.isArray(i))if(m0(i[0])){let r=[];for(let o=0,a=i.length;o<a;o++)r[o]=i[o].clone();e[t][n]=r}else e[t][n]=i.slice();else e[t][n]=i}}return e}function ri(s){let e={};for(let t=0;t<s.length;t++){let n=Ur(s[t]);for(let i in n)e[i]=n[i]}return e}function m0(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function qy(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function Wd(s){let e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:Xt.workingColorSpace}var di={clone:Ur,merge:ri},Yy=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ky=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,pn=class extends Jn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Yy,this.fragmentShader=Ky,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ur(e.uniforms),this.uniformsGroups=qy(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let o=this.uniforms[i].value;o&&o.isTexture?t.uniforms[i]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[i]={type:"m4",value:o.toArray()}:t.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new st().setHex(i.value);break;case"v2":this.uniforms[n].value=new _e().fromArray(i.value);break;case"v3":this.uniforms[n].value=new U().fromArray(i.value);break;case"v4":this.uniforms[n].value=new on().fromArray(i.value);break;case"m3":this.uniforms[n].value=new zt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new Tt().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Co=class extends pn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},Qt=class extends Jn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new st(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new st(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=zo,this.normalScale=new _e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ui=class extends Qt{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new _e(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Vt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new st(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new st(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new st(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return mr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){mr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var qa=class extends Jn{constructor(e){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=zo,this.normalScale=new _e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}},Po=class extends Jn{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new st(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new st(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=zo,this.normalScale=new _e(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oi,this.combine=ih,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},qc=class extends Jn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=j0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Yc=class extends Jn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ws(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function xa(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function jy(s){function e(i,r){return s[i]-s[r]}let t=s.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function g0(s,e,t){let n=s.length,i=new s.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let l=0;l!==e;++l)i[o++]=s[a+l]}return i}function $y(s,e,t,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=s[i++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=s[i++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=s[i++];while(r!==void 0)}var os=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],r=t[n-1];e:{t:{let o;n:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=t[++n],e<i)break t}o=t.length;break n}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=t[--n-1],e>=r)break t}o=n,n=0;break n}break e}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let o=0;o!==i;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Kc=class extends os{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:fr,endingEnd:fr}}intervalChanged_(e,t,n){let i=this.parameterPositions,r=e-2,o=e+1,a=i[r],l=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case pr:r=e,a=2*t-n;break;case Ea:r=i.length-2,a=t+i[r]-i[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case pr:o=e,l=2*n-t;break;case Ea:o=1,l=n+i[1]-i[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-t)/(i-t),x=p*p,g=x*p,m=-f*g+2*f*x-f*p,y=(1+f)*g+(-1.5-2*f)*x+(-.5+f)*p+1,M=(-1-d)*g+(1.5+d)*x+.5*p,v=d*g-d*x;for(let C=0;C!==a;++C)r[C]=m*o[h+C]+y*o[c+C]+M*o[l+C]+v*o[u+C];return r}},Ya=class extends os{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(i-t),u=1-h;for(let f=0;f!==a;++f)r[f]=o[c+f]*u+o[l+f]*h;return r}},jc=class extends os{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},$c=class extends os{interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let p=(n-t)/(i-t),x=1-p;for(let g=0;g!==a;++g)r[g]=o[c+g]*x+o[l+g]*p;return r}let f=a*2,d=e-1;for(let p=0;p!==a;++p){let x=o[c+p],g=o[l+p],m=d*f+p*2,y=u[m],M=u[m+1],v=e*f+p*2,C=h[v],R=h[v+1],S=Jy(n,t,y,C,i);r[p]=fm(S,x,M,R,g)}return r}};function fm(s,e,t,n,i){let r=1-s;return r*r*r*e+3*r*r*s*t+3*r*s*s*n+s*s*s*i}function Zy(s,e,t,n,i){let r=1-s;return 3*r*r*(t-e)+6*r*s*(n-t)+3*s*s*(i-n)}function Jy(s,e,t,n,i){let r=(s-e)/(i-e);for(let o=0;o<8;o++){let a=fm(r,e,t,n,i)-s;if(Math.abs(a)<1e-10)break;let l=Zy(r,e,t,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var yi=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ws(t,this.TimeBufferType),this.values=Ws(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ws(e.times,Array),values:Ws(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i),xa(e.settings)&&(n.settings={inTangents:Ws(e.settings.inTangents,Array),outTangents:Ws(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new jc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ya(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Kc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new $c(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case gr:t=this.InterpolantFactoryMethodDiscrete;break;case _r:t=this.InterpolantFactoryMethodLinear;break;case Tc:t=this.InterpolantFactoryMethodSmooth;break;case cd:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Pt("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return gr;case this.InterpolantFactoryMethodLinear:return _r;case this.InterpolantFactoryMethodSmooth:return Tc;case this.InterpolantFactoryMethodBezier:return cd}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e;xa(this.settings)&&(_0(this.settings.inTangents,e),_0(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e;xa(this.settings)&&(y0(this.settings.inTangents,e),y0(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,i=n.length,r=0,o=i-1;for(;r!==i&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ot("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Ot("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){Ot("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Ot("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(i!==void 0&&H_(i))for(let a=0,l=i.length;a!==l;++a){let c=i[a];if(isNaN(c)){Ot("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Tc,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(i)l=!0;else{let u=a*n,f=u-n,d=u+n;for(let p=0;p!==n;++p){let x=t[u+p];if(x!==t[f+p]||x!==t[d+p]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)t[f+d]=t[u+d]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,xa(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function _0(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]+=e}function y0(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]*=e}yi.prototype.ValueTypeName="";yi.prototype.TimeBufferType=Float32Array;yi.prototype.ValueBufferType=Float32Array;yi.prototype.DefaultInterpolation=_r;var As=class extends yi{constructor(e,t,n){super(e,t,n)}};As.prototype.ValueTypeName="bool";As.prototype.ValueBufferType=Array;As.prototype.DefaultInterpolation=gr;As.prototype.InterpolantFactoryMethodLinear=void 0;As.prototype.InterpolantFactoryMethodSmooth=void 0;var Ka=class extends yi{constructor(e,t,n,i){super(e,t,n,i)}};Ka.prototype.ValueTypeName="color";var Rs=class extends yi{constructor(e,t,n,i){super(e,t,n,i)}};Rs.prototype.ValueTypeName="number";var Zc=class extends os{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(i-t),c=e*a;for(let h=c+a;c!==h;c+=4)gn.slerpFlat(r,0,o,c-a,o,c,l);return r}},Cs=class extends yi{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new Zc(this.times,this.values,this.getValueSize(),e)}};Cs.prototype.ValueTypeName="quaternion";Cs.prototype.InterpolantFactoryMethodSmooth=void 0;var Ps=class extends yi{constructor(e,t,n){super(e,t,n)}};Ps.prototype.ValueTypeName="string";Ps.prototype.ValueBufferType=Array;Ps.prototype.DefaultInterpolation=gr;Ps.prototype.InterpolantFactoryMethodLinear=void 0;Ps.prototype.InterpolantFactoryMethodSmooth=void 0;var Ks=class extends yi{constructor(e,t,n,i){super(e,t,n,i)}};Ks.prototype.ValueTypeName="vector";var Ar=class{constructor(e="",t=-1,n=[],i=Wh){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=Ji(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(ex(n[o]).scale(i));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(yi.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let h=jy(l);l=g0(l,1,h),c=g0(c,1,h),!i&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new Rs(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],h=c.name.match(r);if(h&&h.length>1){let u=h[1],f=i[u];f||(i[u]=f=[]),f.push(c)}}let o=[];for(let a in i)o.push(this.CreateFromMorphTargetSequence(a,i[a],t,n));return o}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Qy(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return Rs;case"vector":case"vector2":case"vector3":case"vector4":return Ks;case"color":return Ka;case"quaternion":return Cs;case"bool":case"boolean":return As;case"string":return Ps}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function ex(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Qy(s.type);if(s.times===void 0){let n=[],i=[];$y(s.keys,n,i,"value"),s.times=n,s.values=i}let t;return e.parse!==void 0?t=e.parse(s):t=new e(s.name,s.times,s.values,s.interpolation),xa(s.settings)&&(t.settings={inTangents:Ws(s.settings.inTangents,Float32Array),outTangents:Ws(s.settings.outTangents,Float32Array)}),t}var is={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(x0(s)||(this.files[s]=e))},get:function(s){if(this.enabled!==!1&&!x0(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function x0(s){try{let e=s.slice(s.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var js=class{constructor(e,t,n){let i=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&i.onStart!==void 0&&i.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,a),o===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=c.length;u<f;u+=2){let d=c[u],p=c[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return p}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},pm=new js,as=class{constructor(e){this.manager=e!==void 0?e:pm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};as.DEFAULT_MATERIAL_NAME="__DEFAULT";var vs={},pd=class extends Error{constructor(e,t){super(e),this.response=t}},Io=class extends as{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=is.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(vs[e]!==void 0){vs[e].push({onLoad:t,onProgress:n,onError:i});return}vs[e]=[],vs[e].push({onLoad:t,onProgress:n,onError:i});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Pt("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=vs[e],u=c.body.getReader(),f=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),d=f?parseInt(f):0,p=d!==0,x=0,g=new ReadableStream({start(m){y();function y(){u.read().then(({done:M,value:v})=>{if(M)m.close();else{x+=v.byteLength;let C=new ProgressEvent("progress",{lengthComputable:p,loaded:x,total:d});for(let R=0,S=h.length;R<S;R++){let A=h[R];A.onProgress&&A.onProgress(C)}m.enqueue(v),y()}},M=>{m.error(M)})}}});return new Response(g)}else throw new pd(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return c.json();default:if(a==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),f=u&&u[1]?u[1].toLowerCase():void 0,d=new TextDecoder(f);return c.arrayBuffer().then(p=>d.decode(p))}}}).then(c=>{is.add(`file:${e}`,c);let h=vs[e];delete vs[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onLoad&&d.onLoad(c)}}).catch(c=>{let h=vs[e];if(h===void 0)throw this.manager.itemError(e),c;delete vs[e];for(let u=0,f=h.length;u<f;u++){let d=h[u];d.onError&&d.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var oo=new WeakMap,Jc=class extends as{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=is.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let u=oo.get(o);u===void 0&&(u=[],oo.set(o,u)),u.push({onLoad:t,onError:i})}return o}let a=po("img");function l(){h(),t&&t(this);let u=oo.get(this)||[];for(let f=0;f<u.length;f++){let d=u[f];d.onLoad&&d.onLoad(this)}oo.delete(this),r.manager.itemEnd(e)}function c(u){h(),i&&i(u),is.remove(`image:${e}`);let f=oo.get(this)||[];for(let d=0;d<f.length;d++){let p=f[d];p.onError&&p.onError(u)}oo.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),is.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var ja=class extends as{constructor(e){super(e)}load(e,t,n,i){let r=new In,o=new Jc(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},Rr=class extends tn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new st(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Cr=class extends Rr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new st(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},od=new Tt,v0=new U,b0=new U,Do=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new _e(512,512),this.mapType=$n,this.map=null,this.mapPass=null,this.matrix=new Tt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new qs,this._frameExtents=new _e(1,1),this._viewportCount=1,this._viewports=[new on(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;v0.setFromMatrixPosition(e.matrixWorld),t.position.copy(v0),b0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(b0),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){od.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(od,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=i?i.z/r.x:1,a=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;e.coordinateSystem===fo||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(od)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Ec=new U,wc=new gn,ts=new U,$a=class extends tn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Tt,this.projectionMatrix=new Tt,this.projectionMatrixInverse=new Tt,this.coordinateSystem=Ui,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Ec,wc,ts),ts.x===1&&ts.y===1&&ts.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ec,wc,ts.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Ec,wc,ts),ts.x===1&&ts.y===1&&ts.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Ec,wc,ts.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Vs=new U,M0=new _e,S0=new _e,Un=class extends $a{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=yr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(va*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return yr*2*Math.atan(Math.tan(va*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Vs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Vs.x,Vs.y).multiplyScalar(-e/Vs.z),Vs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Vs.x,Vs.y).multiplyScalar(-e/Vs.z)}getViewSize(e,t){return this.getViewBounds(e,M0,S0),t.subVectors(S0,M0)}setViewOffset(e,t,n,i,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(va*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*i/l,t-=o.offsetY*n/c,i*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},md=class extends Do{constructor(){super(new Un(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=yr*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Pr=class extends Rr{constructor(e,t,n=0,i=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.target=new tn,this.distance=n,this.angle=i,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new md}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},gd=class extends Do{constructor(){super(new Un(90,1,.5,500)),this.isPointLightShadow=!0}},Ri=class extends Rr{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new gd}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},ji=class extends $a{constructor(e=-1,t=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-e,o=n+e,a=i+t,l=i-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},_d=class extends Do{constructor(){super(new ji(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ki=class extends Rr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.target=new tn,this.shadow=new _d}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Is=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var ad=new WeakMap,Za=class extends as{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Pt("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Pt("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=is.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{ad.has(o)===!0?(i&&i(ad.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return is.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){i&&i(c),ad.set(l,c),is.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});is.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var ao=-90,lo=1,Lo=class extends tn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Un(ao,lo,e,t);i.layers=this.layers,this.add(i);let r=new Un(ao,lo,e,t);r.layers=this.layers,this.add(r);let o=new Un(ao,lo,e,t);o.layers=this.layers,this.add(o);let a=new Un(ao,lo,e,t);a.layers=this.layers,this.add(a);let l=new Un(ao,lo,e,t);l.layers=this.layers,this.add(l);let c=new Un(ao,lo,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Ui)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===fo)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),f=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let x=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let g=!1;e.isWebGLRenderer===!0?g=e.state.buffers.depth.getReversed():g=e.reversedDepthBuffer,e.setRenderTarget(n,0,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=x,e.setRenderTarget(n,5,i),g&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,f,d),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Qc=class extends Un{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Ja=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=tx.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function tx(){this._document.hidden===!1&&this.reset()}var eh=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let i,r,o;switch(t){case"quaternion":i=this._slerp,r=this._slerpAdditive,o=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,r=this._select,o=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,r=this._lerpAdditive,o=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=r,this._setIdentity=o,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,i=this.valueSize,r=e*i+i,o=this.cumulativeWeight;if(o===0){for(let a=0;a!==i;++a)n[r+a]=n[a];o=t}else{o+=t;let a=t/o;this._mixBufferRegion(n,r,0,a,i)}this.cumulativeWeight=o}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,i,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,i=e*t+t,r=this.cumulativeWeight,o=this.cumulativeWeightAdditive,a=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=t*this._origIndex;this._mixBufferRegion(n,i,l,1-r,t)}o>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){a.setValue(n,i);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,i=n*this._origIndex;e.getValue(t,i);for(let r=n,o=i;r!==o;++r)t[r]=t[i+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,i,r){if(i>=.5)for(let o=0;o!==r;++o)e[t+o]=e[n+o]}_slerp(e,t,n,i){gn.slerpFlat(e,t,e,t,e,n,i)}_slerpAdditive(e,t,n,i,r){let o=this._workIndex*r;gn.multiplyQuaternionsFlat(e,o,e,t,e,n),gn.slerpFlat(e,t,e,t,e,o,i)}_lerp(e,t,n,i,r){let o=1-i;for(let a=0;a!==r;++a){let l=t+a;e[l]=e[l]*o+e[n+a]*i}}_lerpAdditive(e,t,n,i,r){for(let o=0;o!==r;++o){let a=t+o;e[a]=e[a]+e[n+o]*i}}},Xd="\\[\\]\\.:\\/",nx=new RegExp("["+Xd+"]","g"),qd="[^"+Xd+"]",ix="[^"+Xd.replace("\\.","")+"]",sx=/((?:WC+[\/:])*)/.source.replace("WC",qd),rx=/(WCOD+)?/.source.replace("WCOD",ix),ox=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",qd),ax=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",qd),lx=new RegExp("^"+sx+rx+ox+ax+"$"),cx=["material","materials","bones","map"],yd=class{constructor(e,t,n){let i=n||dn.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},dn=class s{constructor(e,t,n){this.path=t,this.parsedPath=n||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,n):new s(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(nx,"")}static parseTrackName(e){let t=lx.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);cx.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Pt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){Ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ot("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ot("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ot("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ot("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ot("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){Ot("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[i];if(o===void 0){let c=t.nodeName;Ot("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){Ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ot("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};dn.Composite=yd;dn.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};dn.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};dn.prototype.GetterByBindingType=[dn.prototype._getValue_direct,dn.prototype._getValue_array,dn.prototype._getValue_arrayElement,dn.prototype._getValue_toArray];dn.prototype.SetterByBindingTypeAndVersioning=[[dn.prototype._setValue_direct,dn.prototype._setValue_direct_setNeedsUpdate,dn.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[dn.prototype._setValue_array,dn.prototype._setValue_array_setNeedsUpdate,dn.prototype._setValue_array_setMatrixWorldNeedsUpdate],[dn.prototype._setValue_arrayElement,dn.prototype._setValue_arrayElement_setNeedsUpdate,dn.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[dn.prototype._setValue_fromArray,dn.prototype._setValue_fromArray_setNeedsUpdate,dn.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var th=class{constructor(e,t,n=null,i=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=i;let r=t.tracks,o=r.length,a=new Array(o),l={endingStart:fr,endingEnd:fr};for(let c=0;c!==o;++c){let h=r[c].createInterpolant(null);a[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=a,this._propertyBindings=new Array(o),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=q0,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let i=this._clip.duration,r=e._clip.duration,o=r/i,a=i/r;e._restoreTimeScale=e.timeScale,this._restoreTimeScale=this.timeScale,e.warp(1,o,t),this.warp(a,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let i=this._mixer,r=i.time,o=this.timeScale,a=this._timeScaleInterpolant;a===null&&(a=i._lendControlInterpolant(),this._timeScaleInterpolant=a);let l=a.parameterPositions,c=a.sampleValues;return l[0]=r,l[1]=r+n,c[0]=e/o,c[1]=t/o,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,i){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let l=(e-r)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);let o=this._updateTime(t),a=this._updateWeight(e);if(a>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case K0:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(o),c[h].accumulateAdditive(a);break;case Wh:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(o),c[h].accumulate(i,a)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(t===0?this.paused=!0:(this._restoreTimeScale!==null&&(t=this._restoreTimeScale),this.timeScale=t),this.stopWarping())}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,i=this.time+e,r=this._loopCount,o=n===Y0;if(e===0)return r===-1?i:o&&(r&1)===1?t-i:i;if(n===Vh){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(i>=t)i=t;else if(i<0)i=0;else{this.time=i;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,o)):this._setEndings(this.repetitions===0,!0,o)),i>=t||i<0){let a=Math.floor(i/t);i-=t*a,r+=Math.abs(a);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=e>0?t:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,o)}else this._setEndings(!1,!1,o);this._loopCount=r,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:a})}}else this._loopCount=r,this.time=i;if(o&&(r&1)===1)return t-i}return i}_setEndings(e,t,n){let i=this._interpolantSettings;n?(i.endingStart=pr,i.endingEnd=pr):(e?i.endingStart=this.zeroSlopeAtStart?pr:fr:i.endingStart=Ea,t?i.endingEnd=this.zeroSlopeAtEnd?pr:fr:i.endingEnd=Ea)}_scheduleFading(e,t,n){let i=this._mixer,r=i.time,o=this._weightInterpolant;o===null&&(o=i._lendControlInterpolant(),this._weightInterpolant=o);let a=o.parameterPositions,l=o.sampleValues;return a[0]=r,l[0]=t,a[1]=r+e,l[1]=n,this}},hx=new Float32Array(1),Qa=class extends Hi{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(e,t){let n=e._localRoot||this._root,i=e._clip.tracks,r=i.length,o=e._propertyBindings,a=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let u=0;u!==r;++u){let f=i[u],d=f.name,p=h[d];if(p!==void 0)++p.referenceCount,o[u]=p;else{if(p=o[u],p!==void 0){p._cacheIndex===null&&(++p.referenceCount,this._addInactiveBinding(p,l,d));continue}let x=t&&t._propertyBindings[u].binding.parsedPath;p=new eh(dn.create(n,d,x),f.ValueTypeName,f.getValueSize()),++p.referenceCount,this._addInactiveBinding(p,l,d),o[u]=p}a[u].resultBuffer=p.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,i=e._clip.uuid,r=this._actionsByClip[i];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,i,n)}let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let i=this._actions,r=this._actionsByClip,o=r[t];if(o===void 0)o={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=o;else{let a=o.knownActions;e._byClipCacheIndex=a.length,a.push(e)}e._cacheIndex=i.length,i.push(e),o.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],i=e._cacheIndex;n._cacheIndex=i,t[i]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,o=this._actionsByClip,a=o[r],l=a.knownActions,c=l[l.length-1],h=e._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),e._byClipCacheIndex=null;let u=a.actionByRoot,f=(e._localRoot||this._root).uuid;delete u[f],l.length===0&&delete o[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,i=this._nActiveActions++,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,i=--this._nActiveActions,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let i=this._bindingsByRootAndName,r=this._bindings,o=i[t];o===void 0&&(o={},i[t]=o),o[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,i=n.rootNode.uuid,r=n.path,o=this._bindingsByRootAndName,a=o[i],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete a[r],Object.keys(a).length===0&&delete o[i]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,i=this._nActiveBindings++,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,i=--this._nActiveBindings,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new Ya(new Float32Array(2),new Float32Array(2),1,hx),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,i=--this._nActiveControlInterpolants,r=t[i];e.__cacheIndex=i,t[i]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let i=t||this._root,r=i.uuid,o=typeof e=="string"?Ar.findByName(i,e):e,a=o!==null?o.uuid:e,l=this._actionsByClip[a],c=null;if(n===void 0&&(o!==null?n=o.blendMode:n=Wh),l!==void 0){let u=l.actionByRoot[r];if(u!==void 0&&u.blendMode===n)return u;c=l.knownActions[0],o===null&&(o=c._clip)}if(o===null)return null;let h=new th(this,o,t,n);return this._bindAction(h,c),this._addInactiveAction(h,a,r),h}existingAction(e,t){let n=t||this._root,i=n.uuid,r=typeof e=="string"?Ar.findByName(n,e):e,o=r?r.uuid:e,a=this._actionsByClip[o];return a!==void 0&&a.actionByRoot[i]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,i=this.time+=e,r=Math.sign(e),o=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(i,e,r,o);let a=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)a[c].apply(o);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,i=this._actionsByClip,r=i[n];if(r!==void 0){let o=r.knownActions;for(let a=0,l=o.length;a!==l;++a){let c=o[a];this._deactivateAction(c);let h=c._cacheIndex,u=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,t[h]=u,t.pop(),this._removeInactiveBindingsForAction(c)}delete i[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let o in n){let a=n[o].actionByRoot,l=a[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let i=this._bindingsByRootAndName,r=i[t];if(r!==void 0)for(let o in r){let a=r[o];a.restoreOriginalState(),this._removeInactiveBinding(a)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var E0=new Tt,el=class{constructor(e,t,n=0,i=1/0){this.ray=new ss(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new _o,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ot("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return E0.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(E0),this}intersectObject(e,t=!0,n=[]){return xd(e,this,n,t),n.sort(w0),n}intersectObjects(e,t=!0,n=[]){for(let i=0,r=e.length;i<r;i++)xd(e[i],this,n,t);return n.sort(w0),n}};function w0(s,e){return s.distance-e.distance}function xd(s,e,t,n){let i=!0;if(s.layers.test(e.layers)&&s.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let o=0,a=r.length;o<a;o++)xd(r[o],e,t,!0)}}var No=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Vt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(Vt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var vd=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,i){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=i,this}};var tl=class extends Hi{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Yd(s,e,t,n){let i=ux(n);switch(t){case Id:return s*e;case ko:return s*e/i.components*i.byteLength;case hh:return s*e/i.components*i.byteLength;case Qs:return s*e*2/i.components*i.byteLength;case uh:return s*e*2/i.components*i.byteLength;case Dd:return s*e*3/i.components*i.byteLength;case xi:return s*e*4/i.components*i.byteLength;case dh:return s*e*4/i.components*i.byteLength;case hl:case ul:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case dl:case fl:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case ph:case gh:return Math.max(s,16)*Math.max(e,8)/4;case fh:case mh:return Math.max(s,8)*Math.max(e,8)/2;case _h:case yh:case vh:case bh:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case xh:case pl:case Mh:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Sh:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case Eh:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case wh:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case Th:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case Ah:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case Rh:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case Ch:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case Ph:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case Ih:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case Dh:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case Lh:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case Nh:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case Uh:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case Hh:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case Oh:case Fh:case kh:return Math.ceil(s/4)*Math.ceil(e/4)*16;case Bh:case zh:return Math.ceil(s/4)*Math.ceil(e/4)*8;case ml:case Gh:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ux(s){switch(s){case $n:case Ad:return{byteLength:1,components:1};case Fo:case Rd:case Tn:return{byteLength:2,components:1};case lh:case ch:return{byteLength:2,components:4};case $i:case ah:case Ci:return{byteLength:4,components:1};case Cd:case Pd:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Pt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Hm(){let s=null,e=!1,t=null,n=null;function i(r,o){n=s.requestAnimationFrame(i),t(r,o)}return{start:function(){e!==!0&&t!==null&&s!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function fx(s){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,f=s.createBuffer();s.bindBuffer(l,f),s.bufferData(l,c,h),a.onUploadCallback();let d;if(c instanceof Float32Array)d=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)d=s.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?d=s.HALF_FLOAT:d=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=s.SHORT;else if(c instanceof Uint32Array)d=s.UNSIGNED_INT;else if(c instanceof Int32Array)d=s.INT;else if(c instanceof Int8Array)d=s.BYTE;else if(c instanceof Uint8Array)d=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)d=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:f,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(s.bindBuffer(c,a),u.length===0)s.bufferSubData(c,0,h);else{u.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<u.length;d++){let p=u[f],x=u[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,p=u.length;d<p;d++){let x=u[d];s.bufferSubData(c,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(s.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:i,remove:r,update:o}}var px=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,mx=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,gx=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,_x=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,yx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,xx=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,vx=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,bx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Mx=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,Sx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Ex=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,wx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Tx=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,Ax=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,Rx=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,Cx=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,Px=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Ix=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Dx=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Lx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Nx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Ux=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Hx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,Ox=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,Fx=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,kx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Bx=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,zx=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Gx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Vx="gl_FragColor = linearToOutputTexel( gl_FragColor );",Wx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Xx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,qx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Yx=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,Kx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,jx=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,$x=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Zx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Jx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Qx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,e1=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,t1=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,n1=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,i1=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,s1=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,r1=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,o1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,a1=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,l1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,c1=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,h1=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,u1=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN

	sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );

	float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );

	float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );

	irradiance *= sheenEnergyComp;

	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,d1=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,f1=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,p1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,m1=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,g1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,_1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,y1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,x1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,v1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,b1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,M1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,S1=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,E1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,w1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,T1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,A1=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,R1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,C1=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,P1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,I1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,D1=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,L1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,N1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,U1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,H1=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,O1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,F1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,k1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,B1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,z1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,G1=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER

		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {

	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,V1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,W1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,X1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,q1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Y1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,K1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,j1=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif

				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,$1=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Z1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,J1=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Q1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ev=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,tv=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,nv=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,iv=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,sv=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,rv=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,ov=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,av=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,lv=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,cv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,hv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,dv=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,fv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,pv=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,gv=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,_v=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,yv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,xv=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,vv=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,bv=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,Mv=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,Sv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ev=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,wv=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Tv=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Av=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,Rv=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Cv=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Pv=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Iv=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,Dv=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Lv=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,Nv=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Uv=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Hv=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ov=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Fv=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN

		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;

	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,kv=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Bv=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,zv=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Gv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Vv=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Wv=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Xv=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,qv=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,qt={alphahash_fragment:px,alphahash_pars_fragment:mx,alphamap_fragment:gx,alphamap_pars_fragment:_x,alphatest_fragment:yx,alphatest_pars_fragment:xx,aomap_fragment:vx,aomap_pars_fragment:bx,batching_pars_vertex:Mx,batching_vertex:Sx,begin_vertex:Ex,beginnormal_vertex:wx,bsdfs:Tx,iridescence_fragment:Ax,bumpmap_pars_fragment:Rx,clipping_planes_fragment:Cx,clipping_planes_pars_fragment:Px,clipping_planes_pars_vertex:Ix,clipping_planes_vertex:Dx,color_fragment:Lx,color_pars_fragment:Nx,color_pars_vertex:Ux,color_vertex:Hx,common:Ox,defaultnormal_vertex:Fx,displacementmap_pars_vertex:kx,displacementmap_vertex:Bx,emissivemap_fragment:zx,emissivemap_pars_fragment:Gx,colorspace_fragment:Vx,colorspace_pars_fragment:Wx,envmap_fragment:Xx,envmap_common_pars_fragment:qx,envmap_pars_fragment:Yx,envmap_pars_vertex:Kx,envmap_physical_pars_fragment:r1,envmap_vertex:jx,fog_vertex:$x,fog_pars_vertex:Zx,fog_fragment:Jx,fog_pars_fragment:Qx,gradientmap_pars_fragment:e1,lightmap_pars_fragment:t1,lights_lambert_fragment:n1,lights_lambert_pars_fragment:i1,lights_pars_begin:s1,lights_toon_fragment:o1,lights_toon_pars_fragment:a1,lights_phong_fragment:l1,lights_phong_pars_fragment:c1,lights_physical_fragment:h1,lights_physical_pars_fragment:u1,lights_fragment_begin:d1,lights_fragment_maps:f1,lights_fragment_end:p1,lightprobes_pars_fragment:m1,logdepthbuf_fragment:g1,logdepthbuf_pars_fragment:_1,logdepthbuf_pars_vertex:y1,logdepthbuf_vertex:x1,map_fragment:v1,map_pars_fragment:b1,map_particle_fragment:M1,map_particle_pars_fragment:S1,metalnessmap_fragment:E1,metalnessmap_pars_fragment:w1,morphinstance_vertex:T1,morphcolor_vertex:A1,morphnormal_vertex:R1,morphtarget_pars_vertex:C1,morphtarget_vertex:P1,normal_fragment_begin:I1,normal_fragment_maps:D1,normal_pars_fragment:L1,normal_pars_vertex:N1,normal_vertex:U1,normalmap_pars_fragment:H1,clearcoat_normal_fragment_begin:O1,clearcoat_normal_fragment_maps:F1,clearcoat_pars_fragment:k1,iridescence_pars_fragment:B1,opaque_fragment:z1,packing:G1,premultiplied_alpha_fragment:V1,project_vertex:W1,dithering_fragment:X1,dithering_pars_fragment:q1,roughnessmap_fragment:Y1,roughnessmap_pars_fragment:K1,shadowmap_pars_fragment:j1,shadowmap_pars_vertex:$1,shadowmap_vertex:Z1,shadowmask_pars_fragment:J1,skinbase_vertex:Q1,skinning_pars_vertex:ev,skinning_vertex:tv,skinnormal_vertex:nv,specularmap_fragment:iv,specularmap_pars_fragment:sv,tonemapping_fragment:rv,tonemapping_pars_fragment:ov,transmission_fragment:av,transmission_pars_fragment:lv,uv_pars_fragment:cv,uv_pars_vertex:hv,uv_vertex:uv,worldpos_vertex:dv,background_vert:fv,background_frag:pv,backgroundCube_vert:mv,backgroundCube_frag:gv,cube_vert:_v,cube_frag:yv,depth_vert:xv,depth_frag:vv,distance_vert:bv,distance_frag:Mv,equirect_vert:Sv,equirect_frag:Ev,linedashed_vert:wv,linedashed_frag:Tv,meshbasic_vert:Av,meshbasic_frag:Rv,meshlambert_vert:Cv,meshlambert_frag:Pv,meshmatcap_vert:Iv,meshmatcap_frag:Dv,meshnormal_vert:Lv,meshnormal_frag:Nv,meshphong_vert:Uv,meshphong_frag:Hv,meshphysical_vert:Ov,meshphysical_frag:Fv,meshtoon_vert:kv,meshtoon_frag:Bv,points_vert:zv,points_frag:Gv,shadow_vert:Vv,shadow_frag:Wv,sprite_vert:Xv,sprite_frag:qv},yt={common:{diffuse:{value:new st(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new zt},alphaMap:{value:null},alphaMapTransform:{value:new zt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new zt}},envmap:{envMap:{value:null},envMapRotation:{value:new zt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new zt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new zt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new zt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new zt},normalScale:{value:new _e(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new zt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new zt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new zt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new zt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new st(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new st(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new zt},alphaTest:{value:0},uvTransform:{value:new zt}},sprite:{diffuse:{value:new st(16777215)},opacity:{value:1},center:{value:new _e(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new zt},alphaMap:{value:null},alphaMapTransform:{value:new zt},alphaTest:{value:0}}},hs={basic:{uniforms:ri([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.fog]),vertexShader:qt.meshbasic_vert,fragmentShader:qt.meshbasic_frag},lambert:{uniforms:ri([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new st(0)},envMapIntensity:{value:1}}]),vertexShader:qt.meshlambert_vert,fragmentShader:qt.meshlambert_frag},phong:{uniforms:ri([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new st(0)},specular:{value:new st(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:qt.meshphong_vert,fragmentShader:qt.meshphong_frag},standard:{uniforms:ri([yt.common,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.roughnessmap,yt.metalnessmap,yt.fog,yt.lights,{emissive:{value:new st(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:qt.meshphysical_vert,fragmentShader:qt.meshphysical_frag},toon:{uniforms:ri([yt.common,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.gradientmap,yt.fog,yt.lights,{emissive:{value:new st(0)}}]),vertexShader:qt.meshtoon_vert,fragmentShader:qt.meshtoon_frag},matcap:{uniforms:ri([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,{matcap:{value:null}}]),vertexShader:qt.meshmatcap_vert,fragmentShader:qt.meshmatcap_frag},points:{uniforms:ri([yt.points,yt.fog]),vertexShader:qt.points_vert,fragmentShader:qt.points_frag},dashed:{uniforms:ri([yt.common,yt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:qt.linedashed_vert,fragmentShader:qt.linedashed_frag},depth:{uniforms:ri([yt.common,yt.displacementmap]),vertexShader:qt.depth_vert,fragmentShader:qt.depth_frag},normal:{uniforms:ri([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,{opacity:{value:1}}]),vertexShader:qt.meshnormal_vert,fragmentShader:qt.meshnormal_frag},sprite:{uniforms:ri([yt.sprite,yt.fog]),vertexShader:qt.sprite_vert,fragmentShader:qt.sprite_frag},background:{uniforms:{uvTransform:{value:new zt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:qt.background_vert,fragmentShader:qt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new zt}},vertexShader:qt.backgroundCube_vert,fragmentShader:qt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:qt.cube_vert,fragmentShader:qt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:qt.equirect_vert,fragmentShader:qt.equirect_frag},distance:{uniforms:ri([yt.common,yt.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:qt.distance_vert,fragmentShader:qt.distance_frag},shadow:{uniforms:ri([yt.lights,yt.fog,{color:{value:new st(0)},opacity:{value:1}}]),vertexShader:qt.shadow_vert,fragmentShader:qt.shadow_frag}};hs.physical={uniforms:ri([hs.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new zt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new zt},clearcoatNormalScale:{value:new _e(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new zt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new zt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new zt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new zt},sheen:{value:0},sheenColor:{value:new st(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new zt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new zt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new zt},transmissionSamplerSize:{value:new _e},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new zt},attenuationDistance:{value:0},attenuationColor:{value:new st(0)},specularColor:{value:new st(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new zt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new zt},anisotropyVector:{value:new _e},anisotropyMap:{value:null},anisotropyMapTransform:{value:new zt}}]),vertexShader:qt.meshphysical_vert,fragmentShader:qt.meshphysical_frag};var qh={r:0,b:0,g:0},Yv=new Tt,Om=new zt;Om.set(-1,0,0,0,1,0,0,0,1);function Kv(s,e,t,n,i,r){let o=new st(0),a=i===!0?0:1,l,c,h=null,u=0,f=null;function d(y){let M=y.isScene===!0?y.background:null;if(M&&M.isTexture){let v=y.backgroundBlurriness>0;M=e.get(M,v)}return M}function p(y){let M=!1,v=d(y);v===null?g(o,a):v&&v.isColor&&(g(v,1),M=!0);let C=s.xr.getEnvironmentBlendMode();C==="additive"?t.buffers.color.setClear(0,0,0,1,r):C==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(s.autoClear||M)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function x(y,M){let v=d(M);v&&v.isCubeTexture?(c===void 0&&(c=new Wt(new _i(1,1,1),new pn({name:"BackgroundCubeMaterial",uniforms:Ur(hs.backgroundCube.uniforms),vertexShader:hs.backgroundCube.vertexShader,fragmentShader:hs.backgroundCube.fragmentShader,side:Qn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(C,R,S){this.matrixWorld.copyPosition(S.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=v,c.material.uniforms.backgroundBlurriness.value=M.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Yv.makeRotationFromEuler(M.backgroundRotation)).transpose(),v.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Om),c.material.toneMapped=Xt.getTransfer(v.colorSpace)!==rn,(h!==v||u!==v.version||f!==s.toneMapping)&&(c.material.needsUpdate=!0,h=v,u=v.version,f=s.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):v&&v.isTexture&&(l===void 0&&(l=new Wt(new ii(2,2),new pn({name:"BackgroundMaterial",uniforms:Ur(hs.background.uniforms),vertexShader:hs.background.vertexShader,fragmentShader:hs.background.fragmentShader,side:Bi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=v,l.material.uniforms.backgroundIntensity.value=M.backgroundIntensity,l.material.toneMapped=Xt.getTransfer(v.colorSpace)!==rn,v.matrixAutoUpdate===!0&&v.updateMatrix(),l.material.uniforms.uvTransform.value.copy(v.matrix),(h!==v||u!==v.version||f!==s.toneMapping)&&(l.material.needsUpdate=!0,h=v,u=v.version,f=s.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}function g(y,M){y.getRGB(qh,Wd(s)),t.buffers.color.setClear(qh.r,qh.g,qh.b,M,r)}function m(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(y,M=1){o.set(y),a=M,g(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(y){a=y,g(o,a)},render:p,addToRenderList:x,dispose:m}}function jv(s,e){let t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=f(null),r=i,o=!1;function a(B,F,G,O,q){let oe=!1,Y=u(B,O,G,F);r!==Y&&(r=Y,c(r.object)),oe=d(B,O,G,q),oe&&p(B,O,G,q),q!==null&&e.update(q,s.ELEMENT_ARRAY_BUFFER),(oe||o)&&(o=!1,v(B,F,G,O),q!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(q).buffer))}function l(){return s.createVertexArray()}function c(B){return s.bindVertexArray(B)}function h(B){return s.deleteVertexArray(B)}function u(B,F,G,O){let q=O.wireframe===!0,oe=n[F.id];oe===void 0&&(oe={},n[F.id]=oe);let Y=B.isInstancedMesh===!0?B.id:0,ye=oe[Y];ye===void 0&&(ye={},oe[Y]=ye);let j=ye[G.id];j===void 0&&(j={},ye[G.id]=j);let me=j[q];return me===void 0&&(me=f(l()),j[q]=me),me}function f(B){let F=[],G=[],O=[];for(let q=0;q<t;q++)F[q]=0,G[q]=0,O[q]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:F,enabledAttributes:G,attributeDivisors:O,object:B,attributes:{},index:null}}function d(B,F,G,O){let q=r.attributes,oe=F.attributes,Y=0,ye=G.getAttributes();for(let j in ye)if(ye[j].location>=0){let De=q[j],Ke=oe[j];if(Ke===void 0&&(j==="instanceMatrix"&&B.instanceMatrix&&(Ke=B.instanceMatrix),j==="instanceColor"&&B.instanceColor&&(Ke=B.instanceColor)),De===void 0||De.attribute!==Ke||Ke&&De.data!==Ke.data)return!0;Y++}return r.attributesNum!==Y||r.index!==O}function p(B,F,G,O){let q={},oe=F.attributes,Y=0,ye=G.getAttributes();for(let j in ye)if(ye[j].location>=0){let De=oe[j];De===void 0&&(j==="instanceMatrix"&&B.instanceMatrix&&(De=B.instanceMatrix),j==="instanceColor"&&B.instanceColor&&(De=B.instanceColor));let Ke={};Ke.attribute=De,De&&De.data&&(Ke.data=De.data),q[j]=Ke,Y++}r.attributes=q,r.attributesNum=Y,r.index=O}function x(){let B=r.newAttributes;for(let F=0,G=B.length;F<G;F++)B[F]=0}function g(B){m(B,0)}function m(B,F){let G=r.newAttributes,O=r.enabledAttributes,q=r.attributeDivisors;G[B]=1,O[B]===0&&(s.enableVertexAttribArray(B),O[B]=1),q[B]!==F&&(s.vertexAttribDivisor(B,F),q[B]=F)}function y(){let B=r.newAttributes,F=r.enabledAttributes;for(let G=0,O=F.length;G<O;G++)F[G]!==B[G]&&(s.disableVertexAttribArray(G),F[G]=0)}function M(B,F,G,O,q,oe,Y){Y===!0?s.vertexAttribIPointer(B,F,G,q,oe):s.vertexAttribPointer(B,F,G,O,q,oe)}function v(B,F,G,O){x();let q=O.attributes,oe=G.getAttributes(),Y=F.defaultAttributeValues;for(let ye in oe){let j=oe[ye];if(j.location>=0){let me=q[ye];if(me===void 0&&(ye==="instanceMatrix"&&B.instanceMatrix&&(me=B.instanceMatrix),ye==="instanceColor"&&B.instanceColor&&(me=B.instanceColor)),me!==void 0){let De=me.normalized,Ke=me.itemSize,ot=e.get(me);if(ot===void 0)continue;let ne=ot.buffer,Ae=ot.type,et=ot.bytesPerElement,$e=Ae===s.INT||Ae===s.UNSIGNED_INT||me.gpuType===ah;if(me.isInterleavedBufferAttribute){let Ie=me.data,J=Ie.isInterleavedBuffer===!0?Ie.stride:Ie.itemSize,Re=me.offset;if(Ie.isInstancedInterleavedBuffer||Ie.isInstancedBufferAttribute){for(let Ce=0;Ce<j.locationSize;Ce++)m(j.location+Ce,Ie.meshPerAttribute);B.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=Ie.meshPerAttribute*Ie.count)}else for(let Ce=0;Ce<j.locationSize;Ce++)g(j.location+Ce);s.bindBuffer(s.ARRAY_BUFFER,ne);for(let Ce=0;Ce<j.locationSize;Ce++)M(j.location+Ce,Ke/j.locationSize,Ae,De,J*et,(Re+Ke/j.locationSize*Ce)*et,$e)}else{if(me.isInstancedBufferAttribute){for(let Ie=0;Ie<j.locationSize;Ie++)m(j.location+Ie,me.meshPerAttribute);B.isInstancedMesh!==!0&&O._maxInstanceCount===void 0&&(O._maxInstanceCount=me.meshPerAttribute*me.count)}else for(let Ie=0;Ie<j.locationSize;Ie++)g(j.location+Ie);s.bindBuffer(s.ARRAY_BUFFER,ne);for(let Ie=0;Ie<j.locationSize;Ie++)M(j.location+Ie,Ke/j.locationSize,Ae,De,Ke*et,Ke/j.locationSize*Ie*et,$e)}}else if(Y!==void 0){let De=Y[ye];if(De!==void 0)switch(De.length){case 2:s.vertexAttrib2fv(j.location,De);break;case 3:s.vertexAttrib3fv(j.location,De);break;case 4:s.vertexAttrib4fv(j.location,De);break;default:s.vertexAttrib1fv(j.location,De)}}}}y()}function C(){k();for(let B in n){let F=n[B];for(let G in F){let O=F[G];for(let q in O){let oe=O[q];for(let Y in oe)h(oe[Y].object),delete oe[Y];delete O[q]}}delete n[B]}}function R(B){if(n[B.id]===void 0)return;let F=n[B.id];for(let G in F){let O=F[G];for(let q in O){let oe=O[q];for(let Y in oe)h(oe[Y].object),delete oe[Y];delete O[q]}}delete n[B.id]}function S(B){for(let F in n){let G=n[F];for(let O in G){let q=G[O];if(q[B.id]===void 0)continue;let oe=q[B.id];for(let Y in oe)h(oe[Y].object),delete oe[Y];delete q[B.id]}}}function A(B){for(let F in n){let G=n[F],O=B.isInstancedMesh===!0?B.id:0,q=G[O];if(q!==void 0){for(let oe in q){let Y=q[oe];for(let ye in Y)h(Y[ye].object),delete Y[ye];delete q[oe]}delete G[O],Object.keys(G).length===0&&delete n[F]}}}function k(){I(),o=!0,r!==i&&(r=i,c(r.object))}function I(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:k,resetDefaultState:I,dispose:C,releaseStatesOfGeometry:R,releaseStatesOfObject:A,releaseStatesOfProgram:S,initAttributes:x,enableAttribute:g,disableUnusedAttributes:y}}function $v(s,e,t){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),t.update(c,n,1)}function o(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let f=0;for(let d=0;d<h;d++)f+=c[d];t.update(f,n,1)}this.setMode=i,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function Zv(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){let S=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(S.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(S){return!(S!==xi&&n.convert(S)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(S){let A=S===Tn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(S!==$n&&S!==Ci&&!A&&n.convert(S)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(S){if(S==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";S="mediump"}return S==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Pt("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),f=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Pt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Pt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),p=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=s.getParameter(s.MAX_TEXTURE_SIZE),g=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),m=s.getParameter(s.MAX_VERTEX_ATTRIBS),y=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),M=s.getParameter(s.MAX_VARYING_VECTORS),v=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),C=s.getParameter(s.MAX_SAMPLES),R=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:f,reversedDepthBuffer:u,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:y,maxVaryings:M,maxFragmentUniforms:v,maxSamples:C,samples:R}}function Jv(s){let e=this,t=null,n=0,i=!1,r=!1,o=new li,a=new zt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||i;return i=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){t=h(u,f,0)},this.setState=function(u,f,d){let p=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,m=s.get(u);if(!i||p===null||p.length===0||r&&!g)r?h(null):c();else{let y=r?0:n,M=y*4,v=m.clippingState||null;l.value=v,v=h(p,f,M,d);for(let C=0;C!==M;++C)v[C]=t[C];m.clippingState=v,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=y}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,f,d,p){let x=u!==null?u.length:0,g=null;if(x!==0){if(g=l.value,p!==!0||g===null){let m=d+x*4,y=f.matrixWorldInverse;a.getNormalMatrix(y),(g===null||g.length<m)&&(g=new Float32Array(m));for(let M=0,v=d;M!==x;++M,v+=4)o.copy(u[M]).applyMatrix4(y,a),o.normal.toArray(g,v),g[v+3]=o.constant}l.value=g,l.needsUpdate=!0}return e.numPlanes=x,e.numIntersection=0,g}}var xl=class extends xn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Ua(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},i=new _i(5,5,5),r=new pn({name:"CubemapFromEquirect",uniforms:Ur(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:Qn,blending:jn});r.uniforms.tEquirect.value=t;let o=new Wt(i,r),a=t.minFilter;return t.minFilter===Gi&&(t.minFilter=Bn),new Lo(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,i);e.setRenderTarget(r)}},mm=256,Qv=3,eb=20,Fm=256,km=16,tb=3,nb=new U,ib=new st,Kh=class s{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Lo(1,10,null),this._boxMesh=new Wt(new _i(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,i=100,r={}){let{size:o=256,position:a=nb}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,f=l.autoClearColor,d=l.autoClearDepth,p=l.autoClearStencil,x=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,x===null&&(e.background=l.getClearColor(ib));let g=new Lo(n,i,h);return g.position.copy(a),g.update(l,e),l.autoClear=u,l.autoClearColor=f,l.autoClearDepth=d,l.autoClearStencil=p,e.background=x,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ym(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_m(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(mm,Bd(e))}_fromTexture(e,t){e.mapping===Lr||e.mapping===Ho?this._setSize(e.image.length===0?mm:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=gm(e,!1,!1),n=Math.log2(e)-Qv;for(let i=0;i<=n;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=gm(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Lr||e.mapping===Ho?(this._cubemapMaterial===null&&(this._cubemapMaterial=ym()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=_m()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=sb(),this._integrationMaterial=rb());let t=this._cubeSize,n=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/km);for(let o=0;o<=n;o++){let a=s.lodToRoughness(o,n);if(o>n-tb)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(Fm*Math.pow(a,4)))+.5:0;i.roughness.value=a,i.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=ob());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._renderCube(e,0,n),i.envMap.value=e.texture,this._renderCube(r,0,n)}};function gm(s,e,t){return new xl(s,{minFilter:Gi,generateMipmaps:e,type:Tn,colorSpace:ci,depthBuffer:t})}function vl(s,e,t){return new pn({name:s,uniforms:e,vertexShader:qt.cube_vert,fragmentShader:t,side:Qn,blending:jn,depthTest:!1,depthWrite:!1})}function sb(){return vl("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Fm}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function rb(){return vl("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:km}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function ob(){return vl("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${eb}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function _m(){return vl("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function ym(){return vl("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function ab(s){let e=new WeakMap,t=new WeakMap,n=null;function i(f,d=!1){return f==null?null:d?o(f):r(f)}function r(f){if(f&&f.isTexture){let d=f.mapping;if(d===sh||d===rh)if(e.has(f)){let p=e.get(f).texture;return a(p,f.mapping)}else{let p=f.image;if(p&&p.height>0){let x=new xl(p.height);return x.fromEquirectangularTexture(s,f),e.set(f,x),f.addEventListener("dispose",c),a(x.texture,f.mapping)}else return null}}return f}function o(f){if(f&&f.isTexture&&f.isPMREMTexture!==!0){let d=f.mapping,p=d===sh||d===rh,x=d===Lr||d===Ho;if(p||x){let g=t.get(f),m=g!==void 0?g.texture.pmremVersion:0;if(f.isRenderTargetTexture&&f.pmremVersion!==m)return n===null&&(n=new Kh(s)),g=p?n.fromEquirectangular(f,g):n.fromCubemap(f,g),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),g.texture;if(g!==void 0)return g.texture;{let y=f.image;return p&&y&&y.height>0||x&&y&&l(y)?(n===null&&(n=new Kh(s)),g=p?n.fromEquirectangular(f):n.fromCubemap(f),g.texture.pmremVersion=f.pmremVersion,t.set(f,g),f.addEventListener("dispose",h),g.texture):null}}}return f}function a(f,d){return d===sh?f.mapping=Lr:d===rh&&(f.mapping=Ho),f}function l(f){let d=0,p=6;for(let x=0;x<p;x++)f[x]!==void 0&&d++;return d===p}function c(f){let d=f.target;d.removeEventListener("dispose",c);let p=e.get(d);p!==void 0&&(e.delete(d),p.dispose())}function h(f){let d=f.target;d.removeEventListener("dispose",h);let p=t.get(d);p!==void 0&&(t.delete(d),p.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function lb(s){let e={};function t(n){if(e[n]!==void 0)return e[n];let i=s.getExtension(n);return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let i=t(n);return i===null&&mr("WebGLRenderer: "+n+" extension not supported."),i}}}function cb(s,e,t,n){let i={},r=new WeakMap,o=new FinalizationRegistry(p=>delete i[p]);function a(p){l(p.target)}function l(p){p.index!==null&&e.remove(p.index);for(let g in p.attributes)e.remove(p.attributes[g]);p.removeEventListener("dispose",a),delete i[p.id],o.unregister(p);let x=r.get(p);x&&(e.remove(x),r.delete(p)),n.releaseStatesOfGeometry(p),p.isInstancedBufferGeometry===!0&&delete p._maxInstanceCount,t.memory.geometries--}function c(p,x){return i[x.id]!==void 0||(x.addEventListener("dispose",a),i[x.id]=new WeakRef(x),o.register(x,x.id,x),t.memory.geometries++),x}function h(p){let x=p.attributes;for(let g in x)e.update(x[g],s.ARRAY_BUFFER)}function u(p){let x=p.index,g=p.attributes.position,m=0;if(g===void 0)return;let y=x!==null?x.array.length:g.array.length/3-1,M=g.count>=65535?Ca:Ra,v=new M(Math.ceil(y/3)*6,1),C=v.array;if(x!==null){let S=x.array;m=x.version;for(let A=0,k=0;A<y;A+=3){let I=S[A+0],B=S[A+1],F=S[A+2];C[k++]=I,C[k++]=B,C[k++]=B,C[k++]=F,C[k++]=F,C[k++]=I}}else{m=g.version;for(let S=0,A=0;S<y;S+=3){let k=S+0,I=S+1,B=S+2;C[A++]=k,C[A++]=I,C[A++]=I,C[A++]=B,C[A++]=B,C[A++]=k}}v.version=m;let R=r.get(p);R&&e.remove(R),r.set(p,v)}function f(p){let x=r.get(p);if(x){let g=p.index;g!==null&&x.version<g.version&&u(p)}else u(p);return r.get(p)}function d(){for(let p in i){let x=i[p].deref();x!==void 0&&l(x)}}return{get:c,update:h,getWireframeAttribute:f,dispose:d}}function hb(s,e,t){let n;function i(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,f){s.drawElements(n,f,r,u*o),t.update(f,n,1)}function c(u,f,d){d!==0&&(s.drawElementsInstanced(n,f,r,u*o,d),t.update(f,n,d))}function h(u,f,d){if(d===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,f,0,r,u,0,d);let x=0;for(let g=0;g<d;g++)x+=f[g];t.update(x,n,1)}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function ub(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case s.TRIANGLES:t.triangles+=a*(r/3);break;case s.LINES:t.lines+=a*(r/2);break;case s.LINE_STRIP:t.lines+=a*(r-1);break;case s.LINE_LOOP:t.lines+=a*r;break;case s.POINTS:t.points+=a*r;break;default:Ot("WebGLInfo: Unknown draw mode:",o);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function db(s,e,t){let n=new WeakMap,i=new on;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let k=function(){S.dispose(),n.delete(a),a.removeEventListener("dispose",k)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],y=a.morphAttributes.color||[],M=0;d===!0&&(M=1),p===!0&&(M=2),x===!0&&(M=3);let v=a.attributes.position.count*M,C=1;v>e.maxTextureSize&&(C=Math.ceil(v/e.maxTextureSize),v=e.maxTextureSize);let R=new Float32Array(v*C*4*u),S=new Aa(R,v,C,u);S.type=Ci,S.needsUpdate=!0;let A=M*4;for(let I=0;I<u;I++){let B=g[I],F=m[I],G=y[I],O=v*C*4*I;for(let q=0;q<B.count;q++){let oe=q*A;d===!0&&(i.fromBufferAttribute(B,q),R[O+oe+0]=i.x,R[O+oe+1]=i.y,R[O+oe+2]=i.z,R[O+oe+3]=0),p===!0&&(i.fromBufferAttribute(F,q),R[O+oe+4]=i.x,R[O+oe+5]=i.y,R[O+oe+6]=i.z,R[O+oe+7]=0),x===!0&&(i.fromBufferAttribute(G,q),R[O+oe+8]=i.x,R[O+oe+9]=i.y,R[O+oe+10]=i.z,R[O+oe+11]=G.itemSize===4?i.w:1)}}f={count:u,texture:S,size:new _e(v,C)},n.set(a,f),a.addEventListener("dispose",k)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,t);else{let d=0;for(let x=0;x<c.length;x++)d+=c[x];let p=a.morphTargetsRelative?1:1-d;l.getUniforms().setValue(s,"morphTargetBaseInfluence",p),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",f.texture,t),l.getUniforms().setValue(s,"morphTargetsTextureSize",f.size)}return{update:r}}function fb(s,e,t,n,i){let r=new WeakMap;function o(c){let h=i.render.frame,u=c.geometry,f=e.get(c,u);if(r.get(f)!==h&&(e.update(f),r.set(f,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let d=c.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return f}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var pb={[sl]:"LINEAR_TONE_MAPPING",[rl]:"REINHARD_TONE_MAPPING",[ol]:"CINEON_TONE_MAPPING",[Ds]:"ACES_FILMIC_TONE_MAPPING",[ll]:"AGX_TONE_MAPPING",[cl]:"NEUTRAL_TONE_MAPPING",[al]:"CUSTOM_TONE_MAPPING"};function mb(s,e,t,n,i,r){let o=new xn(e,t,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new Zt;h.setAttribute("position",new Rt([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new Rt([0,2,0,0,2,0],2));let u=new Co({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),f=new Wt(h,u),d=new ji(-1,1,1,-1,0,1),p=null,x=null,g=!1,m,y=null,M=[],v=!1;this.setSize=function(C,R){o.setSize(C,R),a!==null&&a.setSize(C,R),l!==null&&l.setSize(C,R);for(let S=0;S<M.length;S++){let A=M[S];A.setSize&&A.setSize(C,R)}},this.setEffects=function(C){M=C,v=M.length>0&&M[0].isRenderPass===!0;let R=o.width,S=o.height;M.length>0&&a===null&&(a=new xn(R,S,{type:Tn,depthBuffer:!1,stencilBuffer:!1}),l=new xn(R,S,{type:Tn,depthBuffer:!1,stencilBuffer:!1}));let A=i===!0&&M.some(k=>k.needsDepthTexture===!0);A!==(o.depthTexture!==null)&&(A===!0&&c===null&&(c=new Ki(R,S),r===!0&&(c.format=Zi,c.type=Ls)),o.dispose(),o.depthTexture=A?c:null,o.resolveDepthBuffer=A,o.storeMultisampledDepthBuffer=A);for(let k=0;k<M.length;k++){let I=M[k];I.setSize&&I.setSize(R,S),A&&I.needsDepthTexture===!0&&I.setDepthTexture&&I.setDepthTexture(c)}},this.begin=function(C,R){if(g||C.toneMapping===ls&&M.length===0)return!1;if(y=R,R!==null){let S=R.width,A=R.height;(o.width!==S||o.height!==A)&&this.setSize(S,A)}return v===!1&&C.setRenderTarget(o),m=C.toneMapping,C.toneMapping=ls,!0},this.hasRenderPass=function(){return v},this.end=function(C,R){C.toneMapping=m,g=!0;let S=o,A=a;for(let k=0;k<M.length;k++){let I=M[k];I.enabled!==!1&&(I.render(C,A,S,R),I.needsSwap!==!1&&(S=A,A=A===a?l:a))}if(p!==C.outputColorSpace||x!==C.toneMapping){p=C.outputColorSpace,x=C.toneMapping,u.defines={},Xt.getTransfer(p)===rn&&(u.defines.SRGB_TRANSFER="");let k=pb[x];k&&(u.defines[k]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=S.texture,C.setRenderTarget(y),C.render(f,d),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Bm=new In,zm=new Ki(1,1),Gm=new Ha(1),Vm=new Aa,Wm=new Oc,Xm=new Ua,xm=[],vm=[],bm=new Float32Array(16),Mm=new Float32Array(9),Sm=new Float32Array(4);function Wo(s,e,t){let n=s[0];if(n<=0||n>0)return s;let i=e*t,r=xm[i];if(r===void 0&&(r=new Float32Array(i),xm[i]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,s[o].toArray(r,a)}return r}function zn(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function Gn(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function jh(s,e){let t=vm[e];t===void 0&&(t=new Int32Array(e),vm[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function gb(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function _b(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zn(t,e))return;s.uniform2fv(this.addr,e),Gn(t,e)}}function yb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(zn(t,e))return;s.uniform3fv(this.addr,e),Gn(t,e)}}function xb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zn(t,e))return;s.uniform4fv(this.addr,e),Gn(t,e)}}function vb(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(zn(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Gn(t,e)}else{if(zn(t,n))return;Sm.set(n),s.uniformMatrix2fv(this.addr,!1,Sm),Gn(t,n)}}function bb(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(zn(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Gn(t,e)}else{if(zn(t,n))return;Mm.set(n),s.uniformMatrix3fv(this.addr,!1,Mm),Gn(t,n)}}function Mb(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(zn(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Gn(t,e)}else{if(zn(t,n))return;bm.set(n),s.uniformMatrix4fv(this.addr,!1,bm),Gn(t,n)}}function Sb(s,e){let t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function Eb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zn(t,e))return;s.uniform2iv(this.addr,e),Gn(t,e)}}function wb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zn(t,e))return;s.uniform3iv(this.addr,e),Gn(t,e)}}function Tb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zn(t,e))return;s.uniform4iv(this.addr,e),Gn(t,e)}}function Ab(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function Rb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(zn(t,e))return;s.uniform2uiv(this.addr,e),Gn(t,e)}}function Cb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(zn(t,e))return;s.uniform3uiv(this.addr,e),Gn(t,e)}}function Pb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(zn(t,e))return;s.uniform4uiv(this.addr,e),Gn(t,e)}}function $h(s){return s.version===0&&(s.compareFunction=Hd,s.needsUpdate=!0),s}function Ib(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=$h(zm):r=Bm,t.setTexture2D(e||r,i)}function Db(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||Wm,i)}function Lb(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=$h(Gm):r=Xm,t.setTextureCube(e||r,i)}function Nb(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||Vm,i)}function Ub(s){switch(s){case 5126:return gb;case 35664:return _b;case 35665:return yb;case 35666:return xb;case 35674:return vb;case 35675:return bb;case 35676:return Mb;case 5124:case 35670:return Sb;case 35667:case 35671:return Eb;case 35668:case 35672:return wb;case 35669:case 35673:return Tb;case 5125:return Ab;case 36294:return Rb;case 36295:return Cb;case 36296:return Pb;case 35678:case 36198:case 36298:case 36306:case 35682:return Ib;case 35679:case 36299:case 36307:return Db;case 35680:case 36300:case 36308:case 36293:return Lb;case 36289:case 36303:case 36311:case 36292:return Nb}}function Hb(s,e){s.uniform1fv(this.addr,e)}function Ob(s,e){let t=Wo(e,this.size,2);s.uniform2fv(this.addr,t)}function Fb(s,e){let t=Wo(e,this.size,3);s.uniform3fv(this.addr,t)}function kb(s,e){let t=Wo(e,this.size,4);s.uniform4fv(this.addr,t)}function Bb(s,e){let t=Wo(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function zb(s,e){let t=Wo(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function Gb(s,e){let t=Wo(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function Vb(s,e){s.uniform1iv(this.addr,e)}function Wb(s,e){s.uniform2iv(this.addr,e)}function Xb(s,e){s.uniform3iv(this.addr,e)}function qb(s,e){s.uniform4iv(this.addr,e)}function Yb(s,e){s.uniform1uiv(this.addr,e)}function Kb(s,e){s.uniform2uiv(this.addr,e)}function jb(s,e){s.uniform3uiv(this.addr,e)}function $b(s,e){s.uniform4uiv(this.addr,e)}function Zb(s,e,t){let n=this.cache,i=e.length,r=jh(t,i);zn(n,r)||(s.uniform1iv(this.addr,r),Gn(n,r));let o;this.type===s.SAMPLER_2D_SHADOW?o=$h(zm):o=Bm;for(let a=0;a!==i;++a)t.setTexture2D(e[a]||o,r[a])}function Jb(s,e,t){let n=this.cache,i=e.length,r=jh(t,i);zn(n,r)||(s.uniform1iv(this.addr,r),Gn(n,r));for(let o=0;o!==i;++o)t.setTexture3D(e[o]||Wm,r[o])}function Qb(s,e,t){let n=this.cache,i=e.length,r=jh(t,i);zn(n,r)||(s.uniform1iv(this.addr,r),Gn(n,r));let o;this.type===s.SAMPLER_CUBE_SHADOW?o=$h(Gm):o=Xm;for(let a=0;a!==i;++a)t.setTextureCube(e[a]||o,r[a])}function eM(s,e,t){let n=this.cache,i=e.length,r=jh(t,i);zn(n,r)||(s.uniform1iv(this.addr,r),Gn(n,r));for(let o=0;o!==i;++o)t.setTexture2DArray(e[o]||Vm,r[o])}function tM(s){switch(s){case 5126:return Hb;case 35664:return Ob;case 35665:return Fb;case 35666:return kb;case 35674:return Bb;case 35675:return zb;case 35676:return Gb;case 5124:case 35670:return Vb;case 35667:case 35671:return Wb;case 35668:case 35672:return Xb;case 35669:case 35673:return qb;case 5125:return Yb;case 36294:return Kb;case 36295:return jb;case 36296:return $b;case 35678:case 36198:case 36298:case 36306:case 35682:return Zb;case 35679:case 36299:case 36307:return Jb;case 35680:case 36300:case 36308:case 36293:return Qb;case 36289:case 36303:case 36311:case 36292:return eM}}var $d=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Ub(t.type)}},Zd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=tM(t.type)}},Jd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let r=0,o=i.length;r!==o;++r){let a=i[r];a.setValue(e,t[a.id],n)}}},Kd=/(\w+)(\])?(\[|\.)?/g;function Em(s,e){s.seq.push(e),s.map[e.id]=e}function nM(s,e,t){let n=s.name,i=n.length;for(Kd.lastIndex=0;;){let r=Kd.exec(n),o=Kd.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===i){Em(t,c===void 0?new $d(a,s,e):new Zd(a,s,e));break}else{let u=t.map[a];u===void 0&&(u=new Jd(a),Em(t,u)),t=u}}}var Go=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);nM(a,l,this)}let i=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(o):r.push(o);i.length>0&&(this.seq=i.concat(r))}setValue(e,t,n,i){let r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,r=e.length;i!==r;++i){let o=e[i];o.id in t&&n.push(o)}return n}};function wm(s,e,t){let n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}var iM=37297,sM=0;function rM(s,e){let t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=i;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var Tm=new zt;function oM(s){Xt._getMatrix(Tm,Xt.workingColorSpace,s);let e=`mat3( ${Tm.elements.map(t=>t.toFixed(4))} )`;switch(Xt.getTransfer(s)){case wa:return[e,"LinearTransferOETF"];case rn:return[e,"sRGBTransferOETF"];default:return Pt("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function Am(s,e,t){let n=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+rM(s.getShaderSource(e),a)}else return r}function aM(s,e){let t=oM(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var lM={[sl]:"Linear",[rl]:"Reinhard",[ol]:"Cineon",[Ds]:"ACESFilmic",[ll]:"AgX",[cl]:"Neutral",[al]:"Custom"};function cM(s,e){let t=lM[e];return t===void 0?(Pt("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Yh=new U;function hM(){Xt.getLuminanceCoefficients(Yh);let s=Yh.x.toFixed(4),e=Yh.y.toFixed(4),t=Yh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function uM(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(yl).join(`
`)}function dM(s){let e=[];for(let t in s){let n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function fM(s,e){let t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(e,i),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:s.getAttribLocation(e,o),locationSize:a}}return t}function yl(s){return s!==""}function Rm(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Cm(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var pM=/^[ \t]*#include +<([\w\d./]+)>/gm;function Qd(s){return s.replace(pM,mM)}function mM(s,e){let t=qt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return Qd(t)}var gM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Pm(s){return s.replace(gM,_M)}function _M(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function Im(s){let e=`precision ${s.precision} float;
	precision ${s.precision} int;
	precision ${s.precision} sampler2D;
	precision ${s.precision} samplerCube;
	precision ${s.precision} sampler3D;
	precision ${s.precision} sampler2DArray;
	precision ${s.precision} sampler2DShadow;
	precision ${s.precision} samplerCubeShadow;
	precision ${s.precision} sampler2DArrayShadow;
	precision ${s.precision} isampler2D;
	precision ${s.precision} isampler3D;
	precision ${s.precision} isamplerCube;
	precision ${s.precision} isampler2DArray;
	precision ${s.precision} usampler2D;
	precision ${s.precision} usampler3D;
	precision ${s.precision} usamplerCube;
	precision ${s.precision} usampler2DArray;
	`;return s.precision==="highp"?e+=`
#define HIGH_PRECISION`:s.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:s.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}var yM={[Ir]:"SHADOWMAP_TYPE_PCF",[Uo]:"SHADOWMAP_TYPE_VSM"};function xM(s){return yM[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var vM={[Ho]:"ENVMAP_MODE_REFRACTION"};function bM(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":vM[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var MM={[ih]:"ENVMAP_BLENDING_MULTIPLY",[V0]:"ENVMAP_BLENDING_MIX",[W0]:"ENVMAP_BLENDING_ADD"};function SM(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":MM[s.combine]||"ENVMAP_BLENDING_NONE"}function EM(s,e,t,n){let i=s.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=xM(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=bM(t),u=SM(t),f=uM(t),d=dM(r),p=i.createProgram(),x,g,m=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(x=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(yl).join(`
`),x.length>0&&(x+=`
`),g=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d].filter(yl).join(`
`),g.length>0&&(g+=`
`)):(x=[Im(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(yl).join(`
`),g=[Im(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,d,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ls?"#define TONE_MAPPING":"",t.toneMapping!==ls?qt.tonemapping_pars_fragment:"",t.toneMapping!==ls?cM("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",qt.colorspace_pars_fragment,aM("linearToOutputTexel",t.outputColorSpace),hM(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(yl).join(`
`)),o=Qd(o),o=Rm(o,t),o=Cm(o,t),a=Qd(a),a=Rm(a,t),a=Cm(a,t),o=Pm(o),a=Pm(a),t.isRawShaderMaterial!==!0&&(m=`#version 300 es
`,x=[f,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+x,g=["#define varying in",t.glslVersion===Fd?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Fd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+g);let y=m+x+o,M=m+g+a,v=wm(i,i.VERTEX_SHADER,y),C=wm(i,i.FRAGMENT_SHADER,M);i.attachShader(p,v),i.attachShader(p,C),t.index0AttributeName!==void 0?i.bindAttribLocation(p,0,t.index0AttributeName):t.hasPositionAttribute===!0&&i.bindAttribLocation(p,0,"position"),i.linkProgram(p);function R(I){if(s.debug.checkShaderErrors){let B=i.getProgramInfoLog(p)||"",F=i.getShaderInfoLog(v)||"",G=i.getShaderInfoLog(C)||"",O=B.trim(),q=F.trim(),oe=G.trim(),Y=!0,ye=!0;if(i.getProgramParameter(p,i.LINK_STATUS)===!1)if(Y=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,p,v,C);else{let j=Am(i,v,"vertex"),me=Am(i,C,"fragment");Ot("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(p,i.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+O+`
`+j+`
`+me)}else O!==""?Pt("WebGLProgram: Program Info Log:",O):(q===""||oe==="")&&(ye=!1);ye&&(I.diagnostics={runnable:Y,programLog:O,vertexShader:{log:q,prefix:x},fragmentShader:{log:oe,prefix:g}})}i.deleteShader(v),i.deleteShader(C),S=new Go(i,p),A=fM(i,p)}let S;this.getUniforms=function(){return S===void 0&&R(this),S};let A;this.getAttributes=function(){return A===void 0&&R(this),A};let k=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return k===!1&&(k=i.getProgramParameter(p,iM)),k},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(p),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=sM++,this.cacheKey=e,this.usedTimes=1,this.program=p,this.vertexShader=v,this.fragmentShader=C,this}var wM=0,ef=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new tf(e),t.set(e,n)),n}},tf=class{constructor(e){this.id=wM++,this.code=e,this.usedTimes=0}};function TM(s){return s===Qs||s===pl||s===ml}function AM(s,e,t,n,i,r){let o=new _o,a=new ef,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,f={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(S){return l.add(S),S===0?"uv":`uv${S}`}function p(S,A,k,I,B,F){let G=I.fog,O=B.geometry,q=S.isMeshStandardMaterial||S.isMeshLambertMaterial||S.isMeshPhongMaterial?I.environment:null,oe=S.isMeshStandardMaterial||S.isMeshLambertMaterial&&!S.envMap||S.isMeshPhongMaterial&&!S.envMap,Y=e.get(S.envMap||q,oe),ye=f[S.type],j=n.precision;S.precision!==null&&(j=n.getMaxPrecision(S.precision),j!==S.precision&&Pt("WebGLProgram.getParameters:",S.precision,"not supported, using",j,"instead."));let me=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,De=me!==void 0?me.length:0,Ke=0;O.morphAttributes.position!==void 0&&(Ke=1),O.morphAttributes.normal!==void 0&&(Ke=2),O.morphAttributes.color!==void 0&&(Ke=3);let ot,ne,Ae,et;if(ye){let Je=hs[ye];ot=Je.vertexShader,ne=Je.fragmentShader}else{ot=S.vertexShader,ne=S.fragmentShader;let Je=a.getVertexShaderStage(S),Gt=a.getFragmentShaderStage(S);a.update(S,Je,Gt),Ae=Je.id,et=Gt.id}let $e=s.getRenderTarget(),Ie=s.state.buffers.depth.getReversed(),J=B.isInstancedMesh===!0,Re=B.isBatchedMesh===!0,Ce=!!S.map,ke=!!S.matcap,ct=!!Y,de=ct&&Y.isPMREMTexture===!0,ve=!!S.aoMap,Ye=!!S.lightMap,it=!!S.bumpMap&&S.wireframe===!1,Qe=!!S.normalMap,Ct=!!S.displacementMap,ie=!!S.emissiveMap,Me=!!S.metalnessMap,Oe=!!S.roughnessMap,Fe=S.anisotropy>0,z=S.clearcoat>0,ut=S.diffuseRoughness>0,qe=S.dispersion>0,ht=S.retroreflectivity>0,Pe=S.iridescence>0,at=S.sheen>0,We=S.transmission>0,Ve=Fe&&!!S.anisotropyMap,H=z&&!!S.clearcoatMap,P=z&&!!S.clearcoatNormalMap,K=z&&!!S.clearcoatRoughnessMap,be=ut&&!!S.diffuseRoughnessMap,te=Pe&&!!S.iridescenceMap,we=Pe&&!!S.iridescenceThicknessMap,Ue=at&&!!S.sheenColorMap,ce=at&&!!S.sheenRoughnessMap,ue=!!S.specularMap,Xe=!!S.specularColorMap,X=!!S.specularIntensityMap,he=We&&!!S.transmissionMap,$=We&&!!S.thicknessMap,ae=!!S.gradientMap,Se=!!S.alphaMap,je=S.alphaTest>0,gt=!!S.alphaHash,It=!!S.extensions,pe=ls;S.toneMapped&&($e===null||$e.isXRRenderTarget===!0)&&(pe=s.toneMapping);let He=de?Y.isCompressedCubeTexture?Y.image[0].mipmaps:Y.mipmaps:null,St={shaderID:ye,shaderType:S.type,shaderName:S.name,vertexShader:ot,fragmentShader:ne,defines:S.defines,customVertexShaderID:Ae,customFragmentShaderID:et,isRawShaderMaterial:S.isRawShaderMaterial===!0,glslVersion:S.glslVersion,precision:j,batching:Re,batchingColor:Re&&B._colorsTexture!==null,instancing:J,instancingColor:J&&B.instanceColor!==null,instancingMorph:J&&B.morphTexture!==null,outputColorSpace:$e===null?s.outputColorSpace:$e.isXRRenderTarget===!0?$e.texture.colorSpace:Xt.workingColorSpace,alphaToCoverage:!!S.alphaToCoverage,map:Ce,matcap:ke,envMap:ct,envMapMode:ct&&Y.mapping,envMapPMREM:de,envMapMaxLod:de?He.length-1:null,envMapSize:de?He[0].width:null,aoMap:ve,lightMap:Ye,bumpMap:it,normalMap:Qe,displacementMap:Ct,emissiveMap:ie,normalMapObjectSpace:Qe&&S.normalMapType===$0,normalMapTangentSpace:Qe&&S.normalMapType===zo,packedNormalMap:Qe&&S.normalMapType===zo&&TM(S.normalMap.format),metalnessMap:Me,roughnessMap:Oe,anisotropy:Fe,anisotropyMap:Ve,clearcoat:z,clearcoatMap:H,clearcoatNormalMap:P,clearcoatRoughnessMap:K,diffuseRoughness:ut,diffuseRoughnessMap:be,dispersion:qe,retroreflection:ht,iridescence:Pe,iridescenceMap:te,iridescenceThicknessMap:we,sheen:at,sheenColorMap:Ue,sheenRoughnessMap:ce,specularMap:ue,specularColorMap:Xe,specularIntensityMap:X,transmission:We,transmissionMap:he,thicknessMap:$,gradientMap:ae,opaque:S.transparent===!1&&S.blending===Js&&S.alphaToCoverage===!1,alphaMap:Se,alphaTest:je,alphaHash:gt,combine:S.combine,mapUv:Ce&&d(S.map.channel),aoMapUv:ve&&d(S.aoMap.channel),lightMapUv:Ye&&d(S.lightMap.channel),bumpMapUv:it&&d(S.bumpMap.channel),normalMapUv:Qe&&d(S.normalMap.channel),displacementMapUv:Ct&&d(S.displacementMap.channel),emissiveMapUv:ie&&d(S.emissiveMap.channel),metalnessMapUv:Me&&d(S.metalnessMap.channel),roughnessMapUv:Oe&&d(S.roughnessMap.channel),anisotropyMapUv:Ve&&d(S.anisotropyMap.channel),clearcoatMapUv:H&&d(S.clearcoatMap.channel),clearcoatNormalMapUv:P&&d(S.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:K&&d(S.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:be&&d(S.diffuseRoughnessMap.channel),iridescenceMapUv:te&&d(S.iridescenceMap.channel),iridescenceThicknessMapUv:we&&d(S.iridescenceThicknessMap.channel),sheenColorMapUv:Ue&&d(S.sheenColorMap.channel),sheenRoughnessMapUv:ce&&d(S.sheenRoughnessMap.channel),specularMapUv:ue&&d(S.specularMap.channel),specularColorMapUv:Xe&&d(S.specularColorMap.channel),specularIntensityMapUv:X&&d(S.specularIntensityMap.channel),transmissionMapUv:he&&d(S.transmissionMap.channel),thicknessMapUv:$&&d(S.thicknessMap.channel),alphaMapUv:Se&&d(S.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(Qe||Fe),vertexNormals:!!O.attributes.normal,vertexColors:S.vertexColors,vertexAlphas:S.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!O.attributes.uv&&(Ce||Se),fog:!!G,useFog:S.fog===!0,fogExp2:!!G&&G.isFogExp2,flatShading:S.wireframe===!1&&(S.flatShading===!0||O.attributes.normal===void 0&&Qe===!1&&(S.isMeshLambertMaterial||S.isMeshPhongMaterial||S.isMeshStandardMaterial||S.isMeshPhysicalMaterial)),sizeAttenuation:S.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:Ie,skinning:B.isSkinnedMesh===!0,hasPositionAttribute:O.attributes.position!==void 0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:De,morphTextureStride:Ke,numSunLights:A.sun.length,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numSunLightShadows:A.sunShadowMap.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numLightProbeGrids:F.filter(Je=>Je.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:S.dithering,shadowMapEnabled:s.shadowMap.enabled&&k.length>0,shadowMapType:s.shadowMap.type,toneMapping:pe,decodeVideoTexture:Ce&&S.map.isVideoTexture===!0&&Xt.getTransfer(S.map.colorSpace)===rn,decodeVideoTextureEmissive:ie&&S.emissiveMap.isVideoTexture===!0&&Xt.getTransfer(S.emissiveMap.colorSpace)===rn,premultipliedAlpha:S.premultipliedAlpha,doubleSided:S.side===Sn,flipSided:S.side===Qn,useDepthPacking:S.depthPacking>=0,depthPacking:S.depthPacking||0,index0AttributeName:S.index0AttributeName,extensionClipCullDistance:It&&S.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(It&&S.extensions.multiDraw===!0||Re)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:S.customProgramCacheKey()};return St.vertexUv1s=l.has(1),St.vertexUv2s=l.has(2),St.vertexUv3s=l.has(3),l.clear(),St}function x(S){let A=[];if(S.shaderID?A.push(S.shaderID):(A.push(S.customVertexShaderID),A.push(S.customFragmentShaderID)),S.defines!==void 0)for(let k in S.defines)A.push(k),A.push(S.defines[k]);return S.isRawShaderMaterial===!1&&(g(A,S),m(A,S),A.push(s.outputColorSpace)),A.push(S.customProgramCacheKey),A.join()}function g(S,A){S.push(A.precision),S.push(A.outputColorSpace),S.push(A.envMapMode),S.push(A.envMapPMREM),S.push(A.envMapMaxLod),S.push(A.envMapSize),S.push(A.mapUv),S.push(A.alphaMapUv),S.push(A.lightMapUv),S.push(A.aoMapUv),S.push(A.bumpMapUv),S.push(A.normalMapUv),S.push(A.displacementMapUv),S.push(A.emissiveMapUv),S.push(A.metalnessMapUv),S.push(A.roughnessMapUv),S.push(A.anisotropyMapUv),S.push(A.clearcoatMapUv),S.push(A.clearcoatNormalMapUv),S.push(A.clearcoatRoughnessMapUv),S.push(A.diffuseRoughnessMapUv),S.push(A.iridescenceMapUv),S.push(A.iridescenceThicknessMapUv),S.push(A.sheenColorMapUv),S.push(A.sheenRoughnessMapUv),S.push(A.specularMapUv),S.push(A.specularColorMapUv),S.push(A.specularIntensityMapUv),S.push(A.transmissionMapUv),S.push(A.thicknessMapUv),S.push(A.combine),S.push(A.fogExp2),S.push(A.sizeAttenuation),S.push(A.morphTargetsCount),S.push(A.numSunLights),S.push(A.numDirLights),S.push(A.numPointLights),S.push(A.numSpotLights),S.push(A.numSpotLightMaps),S.push(A.numHemiLights),S.push(A.numRectAreaLights),S.push(A.numSunLightShadows),S.push(A.numDirLightShadows),S.push(A.numPointLightShadows),S.push(A.numSpotLightShadows),S.push(A.numSpotLightShadowsWithMaps),S.push(A.numLightProbes),S.push(A.numLightProbeGrids),S.push(A.shadowMapType),S.push(A.toneMapping),S.push(A.numClippingPlanes),S.push(A.numClipIntersection),S.push(A.depthPacking)}function m(S,A){o.disableAll(),A.instancing&&o.enable(0),A.instancingColor&&o.enable(1),A.instancingMorph&&o.enable(2),A.matcap&&o.enable(3),A.envMap&&o.enable(4),A.normalMapObjectSpace&&o.enable(5),A.normalMapTangentSpace&&o.enable(6),A.clearcoat&&o.enable(7),A.iridescence&&o.enable(8),A.alphaTest&&o.enable(9),A.vertexColors&&o.enable(10),A.vertexAlphas&&o.enable(11),A.vertexUv1s&&o.enable(12),A.vertexUv2s&&o.enable(13),A.vertexUv3s&&o.enable(14),A.vertexTangents&&o.enable(15),A.anisotropy&&o.enable(16),A.alphaHash&&o.enable(17),A.batching&&o.enable(18),A.dispersion&&o.enable(19),A.retroreflection&&o.enable(24),A.diffuseRoughness&&o.enable(25),A.batchingColor&&o.enable(20),A.gradientMap&&o.enable(21),A.packedNormalMap&&o.enable(22),A.vertexNormals&&o.enable(23),S.push(o.mask),o.disableAll(),A.fog&&o.enable(0),A.useFog&&o.enable(1),A.flatShading&&o.enable(2),A.logarithmicDepthBuffer&&o.enable(3),A.reversedDepthBuffer&&o.enable(4),A.skinning&&o.enable(5),A.morphTargets&&o.enable(6),A.morphNormals&&o.enable(7),A.morphColors&&o.enable(8),A.premultipliedAlpha&&o.enable(9),A.shadowMapEnabled&&o.enable(10),A.doubleSided&&o.enable(11),A.flipSided&&o.enable(12),A.useDepthPacking&&o.enable(13),A.dithering&&o.enable(14),A.transmission&&o.enable(15),A.sheen&&o.enable(16),A.opaque&&o.enable(17),A.pointsUvs&&o.enable(18),A.decodeVideoTexture&&o.enable(19),A.decodeVideoTextureEmissive&&o.enable(20),A.alphaToCoverage&&o.enable(21),A.numLightProbeGrids>0&&o.enable(22),A.hasPositionAttribute&&o.enable(23),S.push(o.mask)}function y(S){let A=f[S.type],k;if(A){let I=hs[A];k=di.clone(I.uniforms)}else k=S.uniforms;return k}function M(S,A){let k=h.get(A);return k!==void 0?++k.usedTimes:(k=new EM(s,A,S,i),c.push(k),h.set(A,k)),k}function v(S){if(--S.usedTimes===0){let A=c.indexOf(S);c[A]=c[c.length-1],c.pop(),h.delete(S.cacheKey),S.destroy()}}function C(S){a.remove(S)}function R(){a.dispose()}return{getParameters:p,getProgramCacheKey:x,getUniforms:y,acquireProgram:M,releaseProgram:v,releaseShaderCache:C,programs:c,dispose:R}}function RM(){let s=new WeakMap;function e(o){return s.has(o)}function t(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function n(o){s.delete(o)}function i(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function CM(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function Dm(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function Lm(){let s=[],e=0,t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function o(f){let d=0;return f.isInstancedMesh&&(d+=2),f.isSkinnedMesh&&(d+=1),d}function a(f,d,p,x,g,m){let y=s[e];return y===void 0?(y={id:f.id,object:f,geometry:d,material:p,materialVariant:o(f),groupOrder:x,renderOrder:f.renderOrder,z:g,group:m},s[e]=y):(y.id=f.id,y.object=f,y.geometry=d,y.material=p,y.materialVariant=o(f),y.groupOrder=x,y.renderOrder=f.renderOrder,y.z=g,y.group=m),e++,y}function l(f,d,p,x,g,m,y){y.reversedDepth===!0&&(g=-g);let M=a(f,d,p,x,g,m);p.transmission>0?n.push(M):p.transparent===!0?i.push(M):t.push(M)}function c(f,d,p,x,g,m){let y=a(f,d,p,x,g,m);p.transmission>0?n.unshift(y):p.transparent===!0?i.unshift(y):t.unshift(y)}function h(f,d){t.length>1&&t.sort(f||CM),n.length>1&&n.sort(d||Dm),i.length>1&&i.sort(d||Dm)}function u(){for(let f=e,d=s.length;f<d;f++){let p=s[f];if(p.id===null)break;p.id=null,p.object=null,p.geometry=null,p.material=null,p.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:u,sort:h}}function PM(){let s=new WeakMap;function e(n,i){let r=s.get(n),o;return r===void 0?(o=new Lm,s.set(n,[o])):i>=r.length?(o=new Lm,r.push(o)):o=r[i],o}function t(){s=new WeakMap}return{get:e,dispose:t}}function IM(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new U,color:new st};break;case"SpotLight":t={position:new U,direction:new U,color:new st,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new U,color:new st,distance:0,decay:0};break;case"HemisphereLight":t={direction:new U,skyColor:new st,groundColor:new st};break;case"RectAreaLight":t={color:new st,position:new U,halfWidth:new U,halfHeight:new U};break}return s[e.id]=t,t}}}function DM(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new _e,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var LM=0;function NM(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function UM(s){let e=new IM,t=DM(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new U);let i=new U,r=new Tt,o=new Tt;function a(c){let h=0,u=0,f=0;for(let F=0;F<9;F++)n.probe[F].set(0,0,0);let d=0,p=0,x=0,g=0,m=0,y=0,M=0,v=0,C=0,R=0,S=0,A=0,k=0,I=0;c.sort(NM);for(let F=0,G=c.length;F<G;F++){let O=c[F],q=O.color,oe=O.intensity,Y=O.distance,ye=null;if(O.shadow&&O.shadow.map&&(O.shadow.map.texture.format===Qs?ye=O.shadow.map.texture:ye=O.shadow.map.depthTexture||O.shadow.map.texture),O.isAmbientLight)h+=q.r*oe,u+=q.g*oe,f+=q.b*oe;else if(O.isLightProbe){for(let j=0;j<9;j++)n.probe[j].addScaledVector(O.sh.coefficients[j],oe);I++}else if(O.isSunLight){let j=e.get(O);if(j.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let me=O.shadow,De=t.get(O);De.shadowIntensity=me.intensity,De.shadowBias=me.bias,De.shadowNormalBias=me.normalBias,De.shadowRadius=me.radius,De.shadowMapSize.copy(me.mapSize).multiply(me.getFrameExtents()),n.sunShadow[p]=De,n.sunShadowMap[p]=ye;let Ke=me.getViewportCount();for(let ot=0;ot<Ke;ot++)n.sunShadowMatrix[x+ot]=me.getMatrix(ot),n.sunShadowCascade[x+ot]=me._cascadeData[ot];x+=Ke,p++}n.sun[d]=j,d++}else if(O.isDirectionalLight){let j=e.get(O);if(j.color.copy(O.color).multiplyScalar(O.intensity),O.castShadow){let me=O.shadow,De=t.get(O);De.shadowIntensity=me.intensity,De.shadowBias=me.bias,De.shadowNormalBias=me.normalBias,De.shadowRadius=me.radius,De.shadowMapSize=me.mapSize,n.directionalShadow[g]=De,n.directionalShadowMap[g]=ye,n.directionalShadowMatrix[g]=O.shadow.matrix,C++}n.directional[g]=j,g++}else if(O.isSpotLight){let j=e.get(O);j.position.setFromMatrixPosition(O.matrixWorld),j.color.copy(q).multiplyScalar(oe),j.distance=Y,j.coneCos=Math.cos(O.angle),j.penumbraCos=Math.cos(O.angle*(1-O.penumbra)),j.decay=O.decay,n.spot[y]=j;let me=O.shadow;if(O.map&&(n.spotLightMap[A]=O.map,A++,me.updateMatrices(O),O.castShadow&&k++),n.spotLightMatrix[y]=me.matrix,O.castShadow){let De=t.get(O);De.shadowIntensity=me.intensity,De.shadowBias=me.bias,De.shadowNormalBias=me.normalBias,De.shadowRadius=me.radius,De.shadowMapSize=me.mapSize,n.spotShadow[y]=De,n.spotShadowMap[y]=ye,S++}y++}else if(O.isRectAreaLight){let j=e.get(O);j.color.copy(q).multiplyScalar(oe),j.halfWidth.set(O.width*.5,0,0),j.halfHeight.set(0,O.height*.5,0),n.rectArea[M]=j,M++}else if(O.isPointLight){let j=e.get(O);if(j.color.copy(O.color).multiplyScalar(O.intensity),j.distance=O.distance,j.decay=O.decay,O.castShadow){let me=O.shadow,De=t.get(O);De.shadowIntensity=me.intensity,De.shadowBias=me.bias,De.shadowNormalBias=me.normalBias,De.shadowRadius=me.radius,De.shadowMapSize=me.mapSize,De.shadowCameraNear=me.camera.near,De.shadowCameraFar=me.camera.far,n.pointShadow[m]=De,n.pointShadowMap[m]=ye,n.pointShadowMatrix[m]=O.shadow.matrix,R++}n.point[m]=j,m++}else if(O.isHemisphereLight){let j=e.get(O);j.skyColor.copy(O.color).multiplyScalar(oe),j.groundColor.copy(O.groundColor).multiplyScalar(oe),n.hemi[v]=j,v++}}M>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=yt.LTC_FLOAT_1,n.rectAreaLTC2=yt.LTC_FLOAT_2):(n.rectAreaLTC1=yt.LTC_HALF_1,n.rectAreaLTC2=yt.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let B=n.hash;(B.sunLength!==d||B.directionalLength!==g||B.pointLength!==m||B.spotLength!==y||B.rectAreaLength!==M||B.hemiLength!==v||B.numSunShadows!==p||B.numDirectionalShadows!==C||B.numPointShadows!==R||B.numSpotShadows!==S||B.numSpotMaps!==A||B.numLightProbes!==I)&&(n.sun.length=d,n.directional.length=g,n.spot.length=y,n.rectArea.length=M,n.point.length=m,n.hemi.length=v,n.sunShadow.length=p,n.sunShadowMap.length=p,n.sunShadowMatrix.length=x,n.sunShadowCascade.length=x,n.directionalShadow.length=C,n.directionalShadowMap.length=C,n.directionalShadowMatrix.length=C,n.pointShadow.length=R,n.pointShadowMap.length=R,n.pointShadowMatrix.length=R,n.spotShadow.length=S,n.spotShadowMap.length=S,n.spotLightMatrix.length=S+A-k,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=k,n.numLightProbes=I,B.sunLength=d,B.directionalLength=g,B.pointLength=m,B.spotLength=y,B.rectAreaLength=M,B.hemiLength=v,B.numSunShadows=p,B.numDirectionalShadows=C,B.numPointShadows=R,B.numSpotShadows=S,B.numSpotMaps=A,B.numLightProbes=I,n.version=LM++)}function l(c,h){let u=0,f=0,d=0,p=0,x=0,g=0,m=h.matrixWorldInverse;for(let y=0,M=c.length;y<M;y++){let v=c[y];if(v.isSunLight){let C=n.sun[u];C.direction.setFromMatrixPosition(v.matrixWorld),C.direction.transformDirection(m),u++}else if(v.isDirectionalLight){let C=n.directional[f];C.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),C.direction.sub(i),C.direction.transformDirection(m),f++}else if(v.isSpotLight){let C=n.spot[p];C.position.setFromMatrixPosition(v.matrixWorld),C.position.applyMatrix4(m),C.direction.setFromMatrixPosition(v.matrixWorld),i.setFromMatrixPosition(v.target.matrixWorld),C.direction.sub(i),C.direction.transformDirection(m),p++}else if(v.isRectAreaLight){let C=n.rectArea[x];C.position.setFromMatrixPosition(v.matrixWorld),C.position.applyMatrix4(m),o.identity(),r.copy(v.matrixWorld),r.premultiply(m),o.extractRotation(r),C.halfWidth.set(v.width*.5,0,0),C.halfHeight.set(0,v.height*.5,0),C.halfWidth.applyMatrix4(o),C.halfHeight.applyMatrix4(o),x++}else if(v.isPointLight){let C=n.point[d];C.position.setFromMatrixPosition(v.matrixWorld),C.position.applyMatrix4(m),d++}else if(v.isHemisphereLight){let C=n.hemi[g];C.direction.setFromMatrixPosition(v.matrixWorld),C.direction.transformDirection(m),g++}}}return{setup:a,setupView:l,state:n}}function Nm(s){let e=new UM(s),t=[],n=[],i=[];function r(u){h.camera=u,t.length=0,n.length=0,i.length=0}function o(u){u.isLightProbeGrid?i.push(u):t.push(u)}function a(u){n.push(u)}function l(){e.setup(t),i.sort((u,f)=>u.priority-f.priority||u.id-f.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function HM(s){let e=new WeakMap;function t(i,r=0){let o=e.get(i),a;return o===void 0?(a=new Nm(s),e.set(i,[a])):r>=o.length?(a=new Nm(s),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var OM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,FM=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,kM=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],BM=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],Um=new Tt,_l=new U,jd=new U;function zM(s,e,t){let n=new qs,i=new _e,r=new _e,o=new on,a=new qc,l=new Yc,c={},h=t.maxTextureSize,u={[Bi]:Qn,[Qn]:Bi,[Sn]:Sn},f=new pn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new _e},radius:{value:4}},vertexShader:OM,fragmentShader:FM}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new Zt;p.setAttribute("position",new Zn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new Wt(p,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ir;let m=this.type;this.render=function(R,S,A){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||R.length===0)return;this.type===R0&&(Pt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ir);let k=s.getRenderTarget(),I=s.getActiveCubeFace(),B=s.getActiveMipmapLevel(),F=s.state;F.setBlending(jn),F.buffers.depth.getReversed()===!0?F.buffers.color.setClear(0,0,0,0):F.buffers.color.setClear(1,1,1,1),F.buffers.depth.setTest(!0),F.setScissorTest(!1);let G=m!==this.type;G&&S.traverse(function(O){O.material&&(Array.isArray(O.material)?O.material.forEach(q=>q.needsUpdate=!0):O.material.needsUpdate=!0)});for(let O=0,q=R.length;O<q;O++){let oe=R[O],Y=oe.shadow;if(Y===void 0){Pt("WebGLShadowMap:",oe,"has no shadow.");continue}if(Y.autoUpdate===!1&&Y.needsUpdate===!1)continue;i.copy(Y.mapSize);let ye=Y.getFrameExtents();i.multiply(ye),r.copy(Y.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/ye.x),i.x=r.x*ye.x,Y.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/ye.y),i.y=r.y*ye.y,Y.mapSize.y=r.y));let j=s.state.buffers.depth.getReversed();if(Y.camera._reversedDepth=j,Y.map===null||G===!0){if(Y.map!==null&&(Y.map.depthTexture!==null&&(Y.map.depthTexture.dispose(),Y.map.depthTexture=null),Y.map.dispose()),this.type===Uo){if(oe.isPointLight){Pt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}Y.map=new xn(i.x,i.y,{format:Qs,type:Tn,minFilter:Bn,magFilter:Bn,generateMipmaps:!1}),Y.map.texture.name=oe.name+".shadowMap",Y.map.depthTexture=new Ki(i.x,i.y,Ci),Y.map.depthTexture.name=oe.name+".shadowMapDepth",Y.map.depthTexture.format=Ss,Y.map.depthTexture.compareFunction=null,Y.map.depthTexture.minFilter=_n,Y.map.depthTexture.magFilter=_n}else oe.isPointLight?(Y.map=new xl(i.x),Y.map.depthTexture=new Ha(i.x,$i)):(Y.map=new xn(i.x,i.y),Y.map.depthTexture=new Ki(i.x,i.y,$i)),Y.map.depthTexture.name=oe.name+".shadowMap",Y.map.depthTexture.format=Ss,this.type===Ir?(Y.map.depthTexture.compareFunction=j?Ud:Nd,Y.map.depthTexture.minFilter=Bn,Y.map.depthTexture.magFilter=Bn):(Y.map.depthTexture.compareFunction=null,Y.map.depthTexture.minFilter=_n,Y.map.depthTexture.magFilter=_n);Y.camera.updateProjectionMatrix()}Y.map.isWebGLCubeRenderTarget!==!0&&(Y.map.width!==i.x||Y.map.height!==i.y)&&Y.map.setSize(i.x,i.y);let me=Y.map.isWebGLCubeRenderTarget?6:Y.getViewportCount();oe.isPointLight!==!0&&Y.updateMatrices(oe,A);let De=(Y.camera.layers.mask&4294967294)!==0?Y.camera.layers:A.layers;for(let Ke=0;Ke<me;Ke++){let ot=Y.getCamera(Ke);if(oe.isPointLight){let ne=Y.camera,Ae=Y.matrix,et=oe.distance||ne.far;et!==ne.far&&(ne.far=et,ne.updateProjectionMatrix()),_l.setFromMatrixPosition(oe.matrixWorld),ne.position.copy(_l),jd.copy(ne.position),jd.add(kM[Ke]),ne.up.copy(BM[Ke]),ne.lookAt(jd),ne.updateMatrixWorld(),Ae.makeTranslation(-_l.x,-_l.y,-_l.z),Um.multiplyMatrices(ne.projectionMatrix,ne.matrixWorldInverse),Y._frustum.setFromProjectionMatrix(Um,ne.coordinateSystem,ne.reversedDepth)}if(Y.map.isWebGLCubeRenderTarget)s.setRenderTarget(Y.map,Ke),s.clear();else{Ke===0&&(s.setRenderTarget(Y.map),s.clear());let ne=Y.getViewport(Ke);o.set(r.x*ne.x,r.y*ne.y,r.x*ne.z,r.y*ne.w),F.viewport(o)}n=Y.getFrustum(Ke),v(S,A,ot,oe,De,this.type)}Y.isPointLightShadow!==!0&&this.type===Uo&&y(Y,A),Y.needsUpdate=!1}m=this.type,g.needsUpdate=!1,s.setRenderTarget(k,I,B)};function y(R,S){let A=e.update(x);f.defines.VSM_SAMPLES!==R.blurSamples&&(f.defines.VSM_SAMPLES=R.blurSamples,d.defines.VSM_SAMPLES=R.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),R.mapPass===null?R.mapPass=new xn(i.x,i.y,{format:Qs,type:Tn}):(R.mapPass.width!==R.map.width||R.mapPass.height!==R.map.height)&&R.mapPass.setSize(R.map.width,R.map.height),f.uniforms.shadow_pass.value=R.map.depthTexture,f.uniforms.resolution.value.set(R.map.width,R.map.height),f.uniforms.radius.value=R.radius,s.setRenderTarget(R.mapPass),s.clear(),s.renderBufferDirect(S,null,A,f,x,null),d.uniforms.shadow_pass.value=R.mapPass.texture,d.uniforms.resolution.value.set(R.map.width,R.map.height),d.uniforms.radius.value=R.radius,s.setRenderTarget(R.map),s.clear(),s.renderBufferDirect(S,null,A,d,x,null)}function M(R,S,A,k){let I=null,B=A.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(B!==void 0)I=B;else if(I=A.isPointLight===!0?l:a,s.localClippingEnabled&&S.clipShadows===!0&&Array.isArray(S.clippingPlanes)&&S.clippingPlanes.length!==0||S.displacementMap&&S.displacementScale!==0||S.alphaMap&&S.alphaTest>0||S.map&&S.alphaTest>0||S.alphaToCoverage===!0){let F=I.uuid,G=S.uuid,O=c[F];O===void 0&&(O={},c[F]=O);let q=O[G];q===void 0&&(q=I.clone(),O[G]=q,S.addEventListener("dispose",C)),I=q}if(I.visible=S.visible,I.wireframe=S.wireframe,k===Uo?I.side=S.shadowSide!==null?S.shadowSide:S.side:I.side=S.shadowSide!==null?S.shadowSide:u[S.side],I.alphaMap=S.alphaMap,I.alphaTest=S.alphaToCoverage===!0?.5:S.alphaTest,I.map=S.map,I.clipShadows=S.clipShadows,I.clippingPlanes=S.clippingPlanes,I.clipIntersection=S.clipIntersection,I.displacementMap=S.displacementMap,I.displacementScale=S.displacementScale,I.displacementBias=S.displacementBias,I.wireframeLinewidth=S.wireframeLinewidth,I.linewidth=S.linewidth,A.isPointLight===!0&&I.isMeshDistanceMaterial===!0){let F=s.properties.get(I);F.light=A}return I}function v(R,S,A,k,I,B){if(R.visible===!1)return;if(R.layers.test(I)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&B===Uo)&&(!R.frustumCulled||R.intersectsFrustum(n))){R.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,R.matrixWorld);let O=e.update(R),q=R.material;if(Array.isArray(q)){let oe=O.groups;for(let Y=0,ye=oe.length;Y<ye;Y++){let j=oe[Y],me=q[j.materialIndex];if(me&&me.visible){let De=M(R,me,k,B);R.onBeforeShadow(s,R,S,A,O,De,j),s.renderBufferDirect(A,null,O,De,R,j),R.onAfterShadow(s,R,S,A,O,De,j)}}}else if(q.visible){let oe=M(R,q,k,B);R.onBeforeShadow(s,R,S,A,O,oe,null),s.renderBufferDirect(A,null,O,oe,R,null),R.onAfterShadow(s,R,S,A,O,oe,null)}}let G=R.children;for(let O=0,q=G.length;O<q;O++)v(G[O],S,A,k,I,B)}function C(R){R.target.removeEventListener("dispose",C);for(let A in c){let k=c[A],I=R.target.uuid;I in k&&(k[I].dispose(),delete k[I])}}}function GM(s,e){function t(){let X=!1,he=new on,$=null,ae=new on(0,0,0,0);return{setMask:function(Se){$!==Se&&!X&&(s.colorMask(Se,Se,Se,Se),$=Se)},setLocked:function(Se){X=Se},setClear:function(Se,je,gt,It,pe){pe===!0&&(Se*=It,je*=It,gt*=It),he.set(Se,je,gt,It),ae.equals(he)===!1&&(s.clearColor(Se,je,gt,It),ae.copy(he))},reset:function(){X=!1,$=null,ae.set(-1,0,0,0)}}}function n(){let X=!1,he=!1,$=null,ae=null,Se=null;return{setReversed:function(je){if(he!==je){let gt=e.get("EXT_clip_control");je?gt.clipControlEXT(gt.LOWER_LEFT_EXT,gt.ZERO_TO_ONE_EXT):gt.clipControlEXT(gt.LOWER_LEFT_EXT,gt.NEGATIVE_ONE_TO_ONE_EXT),he=je;let It=Se;Se=null,this.setClear(It)}},getReversed:function(){return he},setTest:function(je){je?Ie(s.DEPTH_TEST):J(s.DEPTH_TEST)},setMask:function(je){$!==je&&!X&&(s.depthMask(je),$=je)},setFunc:function(je){if(he&&(je=om[je]),ae!==je){switch(je){case Rc:s.depthFunc(s.NEVER);break;case Cc:s.depthFunc(s.ALWAYS);break;case Pc:s.depthFunc(s.LESS);break;case ho:s.depthFunc(s.LEQUAL);break;case Ic:s.depthFunc(s.EQUAL);break;case Dc:s.depthFunc(s.GEQUAL);break;case Lc:s.depthFunc(s.GREATER);break;case Nc:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ae=je}},setLocked:function(je){X=je},setClear:function(je){Se!==je&&(Se=je,he&&(je=1-je),s.clearDepth(je))},reset:function(){X=!1,$=null,ae=null,Se=null,he=!1}}}function i(){let X=!1,he=null,$=null,ae=null,Se=null,je=null,gt=null,It=null,pe=null;return{setTest:function(He){X||(He?Ie(s.STENCIL_TEST):J(s.STENCIL_TEST))},setMask:function(He){he!==He&&!X&&(s.stencilMask(He),he=He)},setFunc:function(He,St,Je){($!==He||ae!==St||Se!==Je)&&(s.stencilFunc(He,St,Je),$=He,ae=St,Se=Je)},setOp:function(He,St,Je){(je!==He||gt!==St||It!==Je)&&(s.stencilOp(He,St,Je),je=He,gt=St,It=Je)},setLocked:function(He){X=He},setClear:function(He){pe!==He&&(s.clearStencil(He),pe=He)},reset:function(){X=!1,he=null,$=null,ae=null,Se=null,je=null,gt=null,It=null,pe=null}}}let r=new t,o=new n,a=new i,l={},c=new WeakMap,h={},u={},f={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,M=null,v=null,C=null,R=null,S=null,A=new st(0,0,0),k=0,I=!1,B=null,F=null,G=null,O=null,q=null,oe=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Y=!1,ye=0,j=s.getParameter(s.VERSION);j.indexOf("WebGL")!==-1?(ye=parseFloat(/^WebGL (\d)/.exec(j)[1]),Y=ye>=1):j.indexOf("OpenGL ES")!==-1&&(ye=parseFloat(/^OpenGL ES (\d)/.exec(j)[1]),Y=ye>=2);let me=null,De={},Ke=s.getParameter(s.SCISSOR_BOX),ot=s.getParameter(s.VIEWPORT),ne=new on().fromArray(Ke),Ae=new on().fromArray(ot);function et(X,he,$,ae){let Se=new Uint8Array(4),je=s.createTexture();s.bindTexture(X,je),s.texParameteri(X,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(X,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let gt=0;gt<$;gt++)X===s.TEXTURE_3D||X===s.TEXTURE_2D_ARRAY?s.texImage3D(he,0,s.RGBA,1,1,ae,0,s.RGBA,s.UNSIGNED_BYTE,Se):s.texImage2D(he+gt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Se);return je}let $e={};$e[s.TEXTURE_2D]=et(s.TEXTURE_2D,s.TEXTURE_2D,1),$e[s.TEXTURE_CUBE_MAP]=et(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),$e[s.TEXTURE_2D_ARRAY]=et(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),$e[s.TEXTURE_3D]=et(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),Ie(s.DEPTH_TEST),o.setFunc(ho),it(!1),Qe(bd),Ie(s.CULL_FACE),ve(jn);function Ie(X){h[X]!==!0&&(s.enable(X),h[X]=!0)}function J(X){h[X]!==!1&&(s.disable(X),h[X]=!1)}function Re(X,he){return f[X]!==he?(s.bindFramebuffer(X,he),f[X]=he,X===s.DRAW_FRAMEBUFFER&&(f[s.FRAMEBUFFER]=he),X===s.FRAMEBUFFER&&(f[s.DRAW_FRAMEBUFFER]=he),!0):!1}function Ce(X,he){let $=p,ae=!1;if(X){$=d.get(he),$===void 0&&($=[],d.set(he,$));let Se=X.textures;if($.length!==Se.length||$[0]!==s.COLOR_ATTACHMENT0){for(let je=0,gt=Se.length;je<gt;je++)$[je]=s.COLOR_ATTACHMENT0+je;$.length=Se.length,ae=!0}}else $[0]!==s.BACK&&($[0]=s.BACK,ae=!0);ae&&s.drawBuffers($)}function ke(X){return x!==X?(s.useProgram(X),x=X,!0):!1}let ct={[zi]:s.FUNC_ADD,[C0]:s.FUNC_SUBTRACT,[P0]:s.FUNC_REVERSE_SUBTRACT};ct[I0]=s.MIN,ct[D0]=s.MAX;let de={[Dr]:s.ZERO,[L0]:s.ONE,[N0]:s.SRC_COLOR,[Ed]:s.SRC_ALPHA,[F0]:s.SRC_ALPHA_SATURATE,[il]:s.DST_COLOR,[nl]:s.DST_ALPHA,[U0]:s.ONE_MINUS_SRC_COLOR,[wd]:s.ONE_MINUS_SRC_ALPHA,[O0]:s.ONE_MINUS_DST_COLOR,[H0]:s.ONE_MINUS_DST_ALPHA,[k0]:s.CONSTANT_COLOR,[B0]:s.ONE_MINUS_CONSTANT_COLOR,[z0]:s.CONSTANT_ALPHA,[G0]:s.ONE_MINUS_CONSTANT_ALPHA};function ve(X,he,$,ae,Se,je,gt,It,pe,He){if(X===jn){g===!0&&(J(s.BLEND),g=!1);return}if(g===!1&&(Ie(s.BLEND),g=!0),X!==nh){if(X!==m||He!==I){if((y!==zi||C!==zi)&&(s.blendEquation(s.FUNC_ADD),y=zi,C=zi),He)switch(X){case Js:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Pn:s.blendFunc(s.ONE,s.ONE);break;case Md:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case Sd:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Ot("WebGLState: Invalid blending: ",X);break}else switch(X){case Js:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case Pn:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case Md:Ot("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case Sd:Ot("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ot("WebGLState: Invalid blending: ",X);break}M=null,v=null,R=null,S=null,A.set(0,0,0),k=0,m=X,I=He}return}Se=Se||he,je=je||$,gt=gt||ae,(he!==y||Se!==C)&&(s.blendEquationSeparate(ct[he],ct[Se]),y=he,C=Se),($!==M||ae!==v||je!==R||gt!==S)&&(s.blendFuncSeparate(de[$],de[ae],de[je],de[gt]),M=$,v=ae,R=je,S=gt),(It.equals(A)===!1||pe!==k)&&(s.blendColor(It.r,It.g,It.b,pe),A.copy(It),k=pe),m=X,I=!1}function Ye(X,he){X.side===Sn?J(s.CULL_FACE):Ie(s.CULL_FACE);let $=X.side===Qn;he&&($=!$),it($),X.blending===Js&&X.transparent===!1?ve(jn):ve(X.blending,X.blendEquation,X.blendSrc,X.blendDst,X.blendEquationAlpha,X.blendSrcAlpha,X.blendDstAlpha,X.blendColor,X.blendAlpha,X.premultipliedAlpha),o.setFunc(X.depthFunc),o.setTest(X.depthTest),o.setMask(X.depthWrite),r.setMask(X.colorWrite);let ae=X.stencilWrite;a.setTest(ae),ae&&(a.setMask(X.stencilWriteMask),a.setFunc(X.stencilFunc,X.stencilRef,X.stencilFuncMask),a.setOp(X.stencilFail,X.stencilZFail,X.stencilZPass)),ie(X.polygonOffset,X.polygonOffsetFactor,X.polygonOffsetUnits),X.alphaToCoverage===!0?Ie(s.SAMPLE_ALPHA_TO_COVERAGE):J(s.SAMPLE_ALPHA_TO_COVERAGE)}function it(X){B!==X&&(X?s.frontFace(s.CW):s.frontFace(s.CCW),B=X)}function Qe(X){X!==T0?(Ie(s.CULL_FACE),X!==F&&(X===bd?s.cullFace(s.BACK):X===A0?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):J(s.CULL_FACE),F=X}function Ct(X){X!==G&&(Y&&s.lineWidth(X),G=X)}function ie(X,he,$){X?(Ie(s.POLYGON_OFFSET_FILL),(O!==he||q!==$)&&(O=he,q=$,o.getReversed()&&(he=-he,$=-$),s.polygonOffset(he,$))):J(s.POLYGON_OFFSET_FILL)}function Me(X){X?Ie(s.SCISSOR_TEST):J(s.SCISSOR_TEST)}function Oe(X){X===void 0&&(X=s.TEXTURE0+oe-1),me!==X&&(s.activeTexture(X),me=X)}function Fe(X,he,$){$===void 0&&(me===null?$=s.TEXTURE0+oe-1:$=me);let ae=De[$];ae===void 0&&(ae={type:void 0,texture:void 0},De[$]=ae),(ae.type!==X||ae.texture!==he)&&(me!==$&&(s.activeTexture($),me=$),s.bindTexture(X,he||$e[X]),ae.type=X,ae.texture=he)}function z(){let X=De[me];X!==void 0&&X.type!==void 0&&(s.bindTexture(X.type,null),X.type=void 0,X.texture=void 0)}function ut(){try{s.compressedTexImage2D(...arguments)}catch(X){Ot("WebGLState:",X)}}function qe(){try{s.compressedTexImage3D(...arguments)}catch(X){Ot("WebGLState:",X)}}function ht(){try{s.texSubImage2D(...arguments)}catch(X){Ot("WebGLState:",X)}}function Pe(){try{s.texSubImage3D(...arguments)}catch(X){Ot("WebGLState:",X)}}function at(){try{s.compressedTexSubImage2D(...arguments)}catch(X){Ot("WebGLState:",X)}}function We(){try{s.compressedTexSubImage3D(...arguments)}catch(X){Ot("WebGLState:",X)}}function Ve(){try{s.texStorage2D(...arguments)}catch(X){Ot("WebGLState:",X)}}function H(){try{s.texStorage3D(...arguments)}catch(X){Ot("WebGLState:",X)}}function P(){try{s.texImage2D(...arguments)}catch(X){Ot("WebGLState:",X)}}function K(){try{s.texImage3D(...arguments)}catch(X){Ot("WebGLState:",X)}}function be(X){return u[X]!==void 0?u[X]:s.getParameter(X)}function te(X,he){u[X]!==he&&(s.pixelStorei(X,he),u[X]=he)}function we(X){ne.equals(X)===!1&&(s.scissor(X.x,X.y,X.z,X.w),ne.copy(X))}function Ue(X){Ae.equals(X)===!1&&(s.viewport(X.x,X.y,X.z,X.w),Ae.copy(X))}function ce(X,he){let $=c.get(he);$===void 0&&($=new WeakMap,c.set(he,$));let ae=$.get(X);ae===void 0&&(ae=s.getUniformBlockIndex(he,X.name),s.uniformBlockBinding(he,ae,ae),$.set(X,ae))}function ue(X,he,$){let Se=c.get(he).get(X);l[Se]!==$&&(s.bindBufferBase(s.UNIFORM_BUFFER,Se,$),l[Se]=$)}function Xe(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},me=null,De={},f={},l={},d=new WeakMap,p=[],x=null,g=!1,m=null,y=null,M=null,v=null,C=null,R=null,S=null,A=new st(0,0,0),k=0,I=!1,B=null,F=null,G=null,O=null,q=null,ne.set(0,0,s.canvas.width,s.canvas.height),Ae.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:Ie,disable:J,bindFramebuffer:Re,drawBuffers:Ce,useProgram:ke,setBlending:ve,setMaterial:Ye,setFlipSided:it,setCullFace:Qe,setLineWidth:Ct,setPolygonOffset:ie,setScissorTest:Me,activeTexture:Oe,bindTexture:Fe,unbindTexture:z,compressedTexImage2D:ut,compressedTexImage3D:qe,texImage2D:P,texImage3D:K,pixelStorei:te,getParameter:be,updateUBOMapping:ce,uniformBlockBinding:ue,texStorage2D:Ve,texStorage3D:H,texSubImage2D:ht,texSubImage3D:Pe,compressedTexSubImage2D:at,compressedTexSubImage3D:We,scissor:we,viewport:Ue,reset:Xe}}function VM(s,e,t,n,i,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new _e,h=new WeakMap,u=new Set,f,d=new WeakMap,p=new Set,x=new FinalizationRegistry(H=>p.delete(H)),g=!1;try{g=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(H,P){return g?new OffscreenCanvas(H,P):po("canvas")}function y(H,P,K){let be=1,te=Ve(H);if((te.width>K||te.height>K)&&(be=K/Math.max(te.width,te.height)),be<1)if(typeof HTMLImageElement<"u"&&H instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&H instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&H instanceof ImageBitmap||typeof VideoFrame<"u"&&H instanceof VideoFrame){let we=Math.floor(be*te.width),Ue=Math.floor(be*te.height);f===void 0&&(f=m(we,Ue));let ce=P?m(we,Ue):f;return ce.width=we,ce.height=Ue,ce.getContext("2d").drawImage(H,0,0,we,Ue),Pt("WebGLRenderer: Texture has been resized from ("+te.width+"x"+te.height+") to ("+we+"x"+Ue+")."),ce}else return"data"in H&&Pt("WebGLRenderer: Image in DataTexture is too big ("+te.width+"x"+te.height+")."),H;return H}function M(H){return H.generateMipmaps}function v(H){s.generateMipmap(H)}function C(H){return H.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:H.isWebGL3DRenderTarget?s.TEXTURE_3D:H.isWebGLArrayRenderTarget||H.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function R(H,P,K,be,te,we=!1){if(H!==null){if(s[H]!==void 0)return s[H];Pt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+H+"'")}let Ue;be&&(Ue=e.get("EXT_texture_norm16"),Ue||Pt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ce=P;if(P===s.RED&&(K===s.FLOAT&&(ce=s.R32F),K===s.HALF_FLOAT&&(ce=s.R16F),K===s.UNSIGNED_BYTE&&(ce=s.R8),K===s.UNSIGNED_SHORT&&Ue&&(ce=Ue.R16_EXT),K===s.SHORT&&Ue&&(ce=Ue.R16_SNORM_EXT)),P===s.RED_INTEGER&&(K===s.UNSIGNED_BYTE&&(ce=s.R8UI),K===s.UNSIGNED_SHORT&&(ce=s.R16UI),K===s.UNSIGNED_INT&&(ce=s.R32UI),K===s.BYTE&&(ce=s.R8I),K===s.SHORT&&(ce=s.R16I),K===s.INT&&(ce=s.R32I)),P===s.RG&&(K===s.FLOAT&&(ce=s.RG32F),K===s.HALF_FLOAT&&(ce=s.RG16F),K===s.UNSIGNED_BYTE&&(ce=s.RG8),K===s.UNSIGNED_SHORT&&Ue&&(ce=Ue.RG16_EXT),K===s.SHORT&&Ue&&(ce=Ue.RG16_SNORM_EXT)),P===s.RG_INTEGER&&(K===s.UNSIGNED_BYTE&&(ce=s.RG8UI),K===s.UNSIGNED_SHORT&&(ce=s.RG16UI),K===s.UNSIGNED_INT&&(ce=s.RG32UI),K===s.BYTE&&(ce=s.RG8I),K===s.SHORT&&(ce=s.RG16I),K===s.INT&&(ce=s.RG32I)),P===s.RGB_INTEGER&&(K===s.UNSIGNED_BYTE&&(ce=s.RGB8UI),K===s.UNSIGNED_SHORT&&(ce=s.RGB16UI),K===s.UNSIGNED_INT&&(ce=s.RGB32UI),K===s.BYTE&&(ce=s.RGB8I),K===s.SHORT&&(ce=s.RGB16I),K===s.INT&&(ce=s.RGB32I)),P===s.RGBA_INTEGER&&(K===s.UNSIGNED_BYTE&&(ce=s.RGBA8UI),K===s.UNSIGNED_SHORT&&(ce=s.RGBA16UI),K===s.UNSIGNED_INT&&(ce=s.RGBA32UI),K===s.BYTE&&(ce=s.RGBA8I),K===s.SHORT&&(ce=s.RGBA16I),K===s.INT&&(ce=s.RGBA32I)),P===s.RGB&&(K===s.UNSIGNED_SHORT&&Ue&&(ce=Ue.RGB16_EXT),K===s.SHORT&&Ue&&(ce=Ue.RGB16_SNORM_EXT),K===s.UNSIGNED_INT_5_9_9_9_REV&&(ce=s.RGB9_E5),K===s.UNSIGNED_INT_10F_11F_11F_REV&&(ce=s.R11F_G11F_B10F)),P===s.RGBA){let ue=we?wa:Xt.getTransfer(te);K===s.FLOAT&&(ce=s.RGBA32F),K===s.HALF_FLOAT&&(ce=s.RGBA16F),K===s.UNSIGNED_BYTE&&(ce=ue===rn?s.SRGB8_ALPHA8:s.RGBA8),K===s.UNSIGNED_SHORT&&Ue&&(ce=Ue.RGBA16_EXT),K===s.SHORT&&Ue&&(ce=Ue.RGBA16_SNORM_EXT),K===s.UNSIGNED_SHORT_4_4_4_4&&(ce=s.RGBA4),K===s.UNSIGNED_SHORT_5_5_5_1&&(ce=s.RGB5_A1)}return(ce===s.R16F||ce===s.R32F||ce===s.RG16F||ce===s.RG32F||ce===s.RGBA16F||ce===s.RGBA32F)&&e.get("EXT_color_buffer_float"),ce}function S(H,P){let K;return H?P===null||P===$i||P===Ls?K=s.DEPTH24_STENCIL8:P===Ci?K=s.DEPTH32F_STENCIL8:P===Fo&&(K=s.DEPTH24_STENCIL8,Pt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):P===null||P===$i||P===Ls?K=s.DEPTH_COMPONENT24:P===Ci?K=s.DEPTH_COMPONENT32F:P===Fo&&(K=s.DEPTH_COMPONENT16),K}function A(H,P){return M(H)===!0||H.isFramebufferTexture&&H.minFilter!==_n&&H.minFilter!==Bn?Math.log2(Math.max(P.width,P.height))+1:H.mipmaps.length>0?H.mipmaps.length:H.isCompressedTexture&&Array.isArray(H.image)?P.mipmaps.length:1}function k(H){let P=new WeakRef(H);n.get(H).__ref=P,p.add(P),x.register(H,P,P)}function I(H){let P=n.get(H).__ref;P!==void 0&&(p.delete(P),x.unregister(P))}function B(H){G(H.target)}function F(H){O(H.target)}function G(H){H.removeEventListener("dispose",B),I(H),oe(H),H.isVideoTexture&&h.delete(H),H.isHTMLTexture&&u.delete(H)}function O(H){H.removeEventListener("dispose",F),I(H),ye(H)}function q(){for(let H of p){let P=H.deref();P!==void 0&&(P.isRenderTarget===!0?O(P):G(P))}p.clear(),u.clear()}function oe(H){let P=n.get(H);if(P.__webglInit===void 0)return;let K=H.source,be=d.get(K);if(be){let te=be[P.__cacheKey];te.usedTimes--,te.usedTimes===0&&Y(H),Object.keys(be).length===0&&d.delete(K)}n.remove(H)}function Y(H){let P=n.get(H);s.deleteTexture(P.__webglTexture);let K=H.source,be=d.get(K);delete be[P.__cacheKey],o.memory.textures--}function ye(H){let P=n.get(H);P.__depthDisposeCallback&&P.__depthDisposeCallback();let K=H.depthTexture;if(K&&K.renderTarget===H&&G(K),H.isWebGLCubeRenderTarget)for(let te=0;te<6;te++){if(Array.isArray(P.__webglFramebuffer[te]))for(let we=0;we<P.__webglFramebuffer[te].length;we++)s.deleteFramebuffer(P.__webglFramebuffer[te][we]);else s.deleteFramebuffer(P.__webglFramebuffer[te]);P.__webglDepthbuffer&&s.deleteRenderbuffer(P.__webglDepthbuffer[te])}else{if(Array.isArray(P.__webglFramebuffer))for(let te=0;te<P.__webglFramebuffer.length;te++)s.deleteFramebuffer(P.__webglFramebuffer[te]);else s.deleteFramebuffer(P.__webglFramebuffer);if(P.__webglDepthbuffer&&s.deleteRenderbuffer(P.__webglDepthbuffer),P.__webglMultisampledFramebuffer&&s.deleteFramebuffer(P.__webglMultisampledFramebuffer),P.__webglColorRenderbuffer)for(let te=0;te<P.__webglColorRenderbuffer.length;te++)P.__webglColorRenderbuffer[te]&&s.deleteRenderbuffer(P.__webglColorRenderbuffer[te]);P.__webglDepthRenderbuffer&&s.deleteRenderbuffer(P.__webglDepthRenderbuffer)}let be=H.textures;for(let te=0,we=be.length;te<we;te++){let Ue=n.get(be[te]);Ue.__webglTexture&&(s.deleteTexture(Ue.__webglTexture),o.memory.textures--),n.remove(be[te])}n.remove(H)}let j=0;function me(){j=0}function De(){return j}function Ke(H){j=H}function ot(){let H=j;return H>=i.maxTextures&&Pt("WebGLTextures: Trying to use "+(H+1)+" texture units while this GPU supports only "+i.maxTextures),j+=1,H}function ne(H){let P=[];return P.push(H.wrapS),P.push(H.wrapT),P.push(H.wrapR||0),P.push(H.magFilter),P.push(H.minFilter),P.push(H.anisotropy),P.push(H.internalFormat),P.push(H.format),P.push(H.type),P.push(H.generateMipmaps),P.push(H.mipmapsAutoUpdate),P.push(H.premultiplyAlpha),P.push(H.flipY),P.push(H.unpackAlignment),P.push(H.colorSpace),P.join()}function Ae(H,P){let K=n.get(H);if(H.isVideoTexture&&at(H),H.isRenderTargetTexture===!1&&H.isExternalTexture!==!0&&H.version>0&&K.__version!==H.version){let be=H.image;if(be===null)Pt("WebGLRenderer: Texture marked for update but no image data found.");else if(be.complete===!1)Pt("WebGLRenderer: Texture marked for update but image is incomplete");else{Ye(K,H,P);return}}else H.isExternalTexture&&(K.__webglTexture=H.sourceTexture?H.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,K.__webglTexture,s.TEXTURE0+P)}function et(H,P){let K=n.get(H);if(H.isRenderTargetTexture===!1&&H.version>0&&K.__version!==H.version){Ye(K,H,P);return}else H.isExternalTexture&&(K.__webglTexture=H.sourceTexture?H.sourceTexture:null);t.bindTexture(s.TEXTURE_2D_ARRAY,K.__webglTexture,s.TEXTURE0+P)}function $e(H,P){let K=n.get(H);if(H.isRenderTargetTexture===!1&&H.version>0&&K.__version!==H.version){Ye(K,H,P);return}t.bindTexture(s.TEXTURE_3D,K.__webglTexture,s.TEXTURE0+P)}function Ie(H,P){let K=n.get(H);if(H.version>0&&K.__version!==H.version){it(K,H,P);return}t.bindTexture(s.TEXTURE_CUBE_MAP,K.__webglTexture,s.TEXTURE0+P)}let J={[kn]:s.REPEAT,[pi]:s.CLAMP_TO_EDGE,[uo]:s.MIRRORED_REPEAT},Re={[_n]:s.NEAREST,[oh]:s.NEAREST_MIPMAP_NEAREST,[Nr]:s.NEAREST_MIPMAP_LINEAR,[Bn]:s.LINEAR,[Oo]:s.LINEAR_MIPMAP_NEAREST,[Gi]:s.LINEAR_MIPMAP_LINEAR},Ce={[J0]:s.NEVER,[Hd]:s.ALWAYS,[Q0]:s.LESS,[Nd]:s.LEQUAL,[em]:s.EQUAL,[Ud]:s.GEQUAL,[tm]:s.GREATER,[nm]:s.NOTEQUAL};function ke(H,P){if(P.type===Ci&&e.has("OES_texture_float_linear")===!1&&(P.magFilter===Bn||P.magFilter===Oo||P.magFilter===Nr||P.magFilter===Gi||P.minFilter===Bn||P.minFilter===Oo||P.minFilter===Nr||P.minFilter===Gi)&&Pt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(H,s.TEXTURE_WRAP_S,J[P.wrapS]),s.texParameteri(H,s.TEXTURE_WRAP_T,J[P.wrapT]),(H===s.TEXTURE_3D||H===s.TEXTURE_2D_ARRAY)&&s.texParameteri(H,s.TEXTURE_WRAP_R,J[P.wrapR]),s.texParameteri(H,s.TEXTURE_MAG_FILTER,Re[P.magFilter]),s.texParameteri(H,s.TEXTURE_MIN_FILTER,Re[P.minFilter]),P.compareFunction&&(s.texParameteri(H,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(H,s.TEXTURE_COMPARE_FUNC,Ce[P.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(P.magFilter===_n||P.minFilter!==Nr&&P.minFilter!==Gi||P.type===Ci&&e.has("OES_texture_float_linear")===!1)return;if(P.anisotropy>1||n.get(P).__currentAnisotropy){let K=e.get("EXT_texture_filter_anisotropic");s.texParameterf(H,K.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(P.anisotropy,i.getMaxAnisotropy())),n.get(P).__currentAnisotropy=P.anisotropy}}}function ct(H,P){let K=!1;H.__webglInit===void 0&&(H.__webglInit=!0,P.addEventListener("dispose",B),k(P));let be=P.source,te=d.get(be);te===void 0&&(te={},d.set(be,te));let we=ne(P);if(we!==H.__cacheKey){te[we]===void 0&&(te[we]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,K=!0),te[we].usedTimes++;let Ue=te[H.__cacheKey];Ue!==void 0&&(te[H.__cacheKey].usedTimes--,Ue.usedTimes===0&&Y(P)),H.__cacheKey=we,H.__webglTexture=te[we].texture}return K}function de(H,P,K){return Math.floor(Math.floor(H/K)/P)}function ve(H,P,K,be){let we=H.updateRanges;if(we.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,P.width,P.height,K,be,P.data);else{we.sort((X,he)=>X.start-he.start);let Ue=0;for(let X=1;X<we.length;X++){let he=we[Ue],$=we[X],ae=he.start+he.count,Se=de($.start,P.width,4),je=de(he.start,P.width,4);$.start<=ae+1&&Se===je&&de($.start+$.count-1,P.width,4)===Se?he.count=Math.max(he.count,$.start+$.count-he.start):(++Ue,we[Ue]=$)}we.length=Ue+1;let ce=t.getParameter(s.UNPACK_ROW_LENGTH),ue=t.getParameter(s.UNPACK_SKIP_PIXELS),Xe=t.getParameter(s.UNPACK_SKIP_ROWS);t.pixelStorei(s.UNPACK_ROW_LENGTH,P.width);for(let X=0,he=we.length;X<he;X++){let $=we[X],ae=Math.floor($.start/4),Se=Math.ceil($.count/4),je=ae%P.width,gt=Math.floor(ae/P.width),It=Se,pe=1;t.pixelStorei(s.UNPACK_SKIP_PIXELS,je),t.pixelStorei(s.UNPACK_SKIP_ROWS,gt),t.texSubImage2D(s.TEXTURE_2D,0,je,gt,It,pe,K,be,P.data)}H.clearUpdateRanges(),t.pixelStorei(s.UNPACK_ROW_LENGTH,ce),t.pixelStorei(s.UNPACK_SKIP_PIXELS,ue),t.pixelStorei(s.UNPACK_SKIP_ROWS,Xe)}}function Ye(H,P,K){let be=s.TEXTURE_2D;(P.isDataArrayTexture||P.isCompressedArrayTexture)&&(be=s.TEXTURE_2D_ARRAY),P.isData3DTexture&&(be=s.TEXTURE_3D);let te=ct(H,P),we=P.source;t.bindTexture(be,H.__webglTexture,s.TEXTURE0+K);let Ue=n.get(we);if(we.version!==Ue.__version||te===!0){if(t.activeTexture(s.TEXTURE0+K),(typeof ImageBitmap<"u"&&P.image instanceof ImageBitmap)===!1){let pe=Xt.getPrimaries(Xt.workingColorSpace),He=P.colorSpace===Ns?null:Xt.getPrimaries(P.colorSpace),St=P.colorSpace===Ns||pe===He?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,P.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,St)}t.pixelStorei(s.UNPACK_ALIGNMENT,P.unpackAlignment);let ue=y(P.image,!1,i.maxTextureSize);ue=We(P,ue);let Xe=r.convert(P.format,P.colorSpace),X=r.convert(P.type),he=R(P.internalFormat,Xe,X,P.normalized,P.colorSpace,P.isVideoTexture);ke(be,P);let $,ae=P.mipmaps,Se=P.isVideoTexture!==!0,je=Ue.__version===void 0||te===!0,gt=we.dataReady,It=A(P,ue);if(P.isDepthTexture)he=S(P.format===Zi,P.type),je&&(Se?t.texStorage2D(s.TEXTURE_2D,1,he,ue.width,ue.height):t.texImage2D(s.TEXTURE_2D,0,he,ue.width,ue.height,0,Xe,X,null));else if(P.isDataTexture)if(ae.length>0){Se&&je&&t.texStorage2D(s.TEXTURE_2D,It,he,ae[0].width,ae[0].height);for(let pe=0,He=ae.length;pe<He;pe++)$=ae[pe],Se?gt&&t.texSubImage2D(s.TEXTURE_2D,pe,0,0,$.width,$.height,Xe,X,$.data):t.texImage2D(s.TEXTURE_2D,pe,he,$.width,$.height,0,Xe,X,$.data);P.generateMipmaps=!1}else Se?(je&&t.texStorage2D(s.TEXTURE_2D,It,he,ue.width,ue.height),gt&&ve(P,ue,Xe,X)):t.texImage2D(s.TEXTURE_2D,0,he,ue.width,ue.height,0,Xe,X,ue.data);else if(P.isCompressedTexture)if(P.isCompressedArrayTexture){Se&&je&&t.texStorage3D(s.TEXTURE_2D_ARRAY,It,he,ae[0].width,ae[0].height,ue.depth);for(let pe=0,He=ae.length;pe<He;pe++)if($=ae[pe],P.format!==xi)if(Xe!==null)if(Se){if(gt)if(P.layerUpdates.size>0){let St=Yd($.width,$.height,P.format,P.type);for(let Je of P.layerUpdates){let Gt=$.data.subarray(Je*St/$.data.BYTES_PER_ELEMENT,(Je+1)*St/$.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,Je,$.width,$.height,1,Xe,Gt)}}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,0,$.width,$.height,ue.depth,Xe,$.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,pe,he,$.width,$.height,ue.depth,0,$.data,0,0);else Pt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Se?gt&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,pe,0,0,0,$.width,$.height,ue.depth,Xe,X,$.data):t.texImage3D(s.TEXTURE_2D_ARRAY,pe,he,$.width,$.height,ue.depth,0,Xe,X,$.data);P.layerUpdates.size>0&&P.clearLayerUpdates()}else{Se&&je&&t.texStorage2D(s.TEXTURE_2D,It,he,ae[0].width,ae[0].height);for(let pe=0,He=ae.length;pe<He;pe++)$=ae[pe],P.format!==xi?Xe!==null?Se?gt&&t.compressedTexSubImage2D(s.TEXTURE_2D,pe,0,0,$.width,$.height,Xe,$.data):t.compressedTexImage2D(s.TEXTURE_2D,pe,he,$.width,$.height,0,$.data):Pt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Se?gt&&t.texSubImage2D(s.TEXTURE_2D,pe,0,0,$.width,$.height,Xe,X,$.data):t.texImage2D(s.TEXTURE_2D,pe,he,$.width,$.height,0,Xe,X,$.data)}else if(P.isDataArrayTexture)if(Se){if(je&&t.texStorage3D(s.TEXTURE_2D_ARRAY,It,he,ue.width,ue.height,ue.depth),gt)if(P.layerUpdates.size>0){let pe=Yd(ue.width,ue.height,P.format,P.type);for(let He of P.layerUpdates){let St=ue.data.subarray(He*pe/ue.data.BYTES_PER_ELEMENT,(He+1)*pe/ue.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,He,ue.width,ue.height,1,Xe,X,St)}P.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,ue.width,ue.height,ue.depth,Xe,X,ue.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,he,ue.width,ue.height,ue.depth,0,Xe,X,ue.data);else if(P.isData3DTexture)Se?(je&&t.texStorage3D(s.TEXTURE_3D,It,he,ue.width,ue.height,ue.depth),gt&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,ue.width,ue.height,ue.depth,Xe,X,ue.data)):t.texImage3D(s.TEXTURE_3D,0,he,ue.width,ue.height,ue.depth,0,Xe,X,ue.data);else if(P.isFramebufferTexture){if(je)if(Se)t.texStorage2D(s.TEXTURE_2D,It,he,ue.width,ue.height);else{let pe=ue.width,He=ue.height;for(let St=0;St<It;St++)t.texImage2D(s.TEXTURE_2D,St,he,pe,He,0,Xe,X,null),pe>>=1,He>>=1}}else if(P.isHTMLTexture){if("texElementImage2D"in s){let pe=s.canvas;if(pe.hasAttribute("layoutsubtree")||pe.setAttribute("layoutsubtree","true"),ue.parentNode!==pe){pe.appendChild(ue),u.add(P),pe.onpaint=He=>{let St=He.changedElements;for(let Je of u)St.includes(Je.image)&&(Je.needsUpdate=!0)},pe.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,ue);else{let St=s.RGBA,Je=s.RGBA,Gt=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,St,Je,Gt,ue)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ae.length>0){if(Se&&je){let pe=Ve(ae[0]);t.texStorage2D(s.TEXTURE_2D,It,he,pe.width,pe.height)}for(let pe=0,He=ae.length;pe<He;pe++)$=ae[pe],Se?gt&&t.texSubImage2D(s.TEXTURE_2D,pe,0,0,Xe,X,$):t.texImage2D(s.TEXTURE_2D,pe,he,Xe,X,$);P.generateMipmaps=!1}else if(Se){if(je){let pe=Ve(ue);t.texStorage2D(s.TEXTURE_2D,It,he,pe.width,pe.height)}gt&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,Xe,X,ue)}else t.texImage2D(s.TEXTURE_2D,0,he,Xe,X,ue);M(P)&&P.mipmapsAutoUpdate===!0&&v(be),Ue.__version=we.version,P.onUpdate&&P.onUpdate(P)}H.__version=P.version}function it(H,P,K){if(P.image.length!==6)return;let be=ct(H,P),te=P.source;t.bindTexture(s.TEXTURE_CUBE_MAP,H.__webglTexture,s.TEXTURE0+K);let we=n.get(te);if(te.version!==we.__version||be===!0){t.activeTexture(s.TEXTURE0+K);let Ue=Xt.getPrimaries(Xt.workingColorSpace),ce=P.colorSpace===Ns?null:Xt.getPrimaries(P.colorSpace),ue=P.colorSpace===Ns||Ue===ce?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,P.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),t.pixelStorei(s.UNPACK_ALIGNMENT,P.unpackAlignment),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,ue);let Xe=P.isCompressedTexture||P.image[0].isCompressedTexture,X=P.image[0]&&P.image[0].isDataTexture,he=[];for(let Je=0;Je<6;Je++)!Xe&&!X?he[Je]=y(P.image[Je],!0,i.maxCubemapSize):he[Je]=X?P.image[Je].image:P.image[Je],he[Je]=We(P,he[Je]);let $=he[0],ae=r.convert(P.format,P.colorSpace),Se=r.convert(P.type),je=R(P.internalFormat,ae,Se,P.normalized,P.colorSpace),gt=P.isVideoTexture!==!0,It=we.__version===void 0||be===!0,pe=te.dataReady,He=A(P,$);ke(s.TEXTURE_CUBE_MAP,P);let St;if(P.isDepthTexture){if(je=S(P.format===Zi,P.type),It)if(gt)t.texStorage2D(s.TEXTURE_CUBE_MAP,1,je,$.width,$.height);else for(let Je=0;Je<6;Je++)t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,0,je,$.width,$.height,0,ae,Se,null)}else if(Xe){gt&&It&&t.texStorage2D(s.TEXTURE_CUBE_MAP,He,je,$.width,$.height);for(let Je=0;Je<6;Je++){St=he[Je].mipmaps;for(let Gt=0;Gt<St.length;Gt++){let Nt=St[Gt];P.format!==xi?ae!==null?gt?pe&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,Gt,0,0,Nt.width,Nt.height,ae,Nt.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,Gt,je,Nt.width,Nt.height,0,Nt.data):Pt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):gt?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,Gt,0,0,Nt.width,Nt.height,ae,Se,Nt.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,Gt,je,Nt.width,Nt.height,0,ae,Se,Nt.data)}}}else{if(St=P.mipmaps,gt&&It){St.length>0&&He++;let Je=Ve(he[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,He,je,Je.width,Je.height)}for(let Je=0;Je<6;Je++)if(X){gt?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,0,0,0,he[Je].width,he[Je].height,ae,Se,he[Je].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,0,je,he[Je].width,he[Je].height,0,ae,Se,he[Je].data);for(let Gt=0;Gt<St.length;Gt++){let Ii=St[Gt].image[Je].image;gt?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,Gt+1,0,0,Ii.width,Ii.height,ae,Se,Ii.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,Gt+1,je,Ii.width,Ii.height,0,ae,Se,Ii.data)}}else{gt?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,0,0,0,ae,Se,he[Je]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,0,je,ae,Se,he[Je]);for(let Gt=0;Gt<St.length;Gt++){let Nt=St[Gt];gt?pe&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,Gt+1,0,0,ae,Se,Nt.image[Je]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+Je,Gt+1,je,ae,Se,Nt.image[Je])}}}M(P)&&P.mipmapsAutoUpdate===!0&&v(s.TEXTURE_CUBE_MAP),we.__version=te.version,P.onUpdate&&P.onUpdate(P)}H.__version=P.version}function Qe(H,P,K,be,te,we){let Ue=r.convert(K.format,K.colorSpace),ce=r.convert(K.type),ue=R(K.internalFormat,Ue,ce,K.normalized,K.colorSpace),Xe=n.get(P),X=n.get(K);if(X.__renderTarget=P,!Xe.__hasExternalTextures){let he=Math.max(1,P.width>>we),$=Math.max(1,P.height>>we);te===s.TEXTURE_3D||te===s.TEXTURE_2D_ARRAY?t.texImage3D(te,we,ue,he,$,P.depth,0,Ue,ce,null):t.texImage2D(te,we,ue,he,$,0,Ue,ce,null)}t.bindFramebuffer(s.FRAMEBUFFER,H),Pe(P)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,be,te,X.__webglTexture,0,ht(P)):(te===s.TEXTURE_2D||te>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&te<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,be,te,X.__webglTexture,we),t.bindFramebuffer(s.FRAMEBUFFER,null)}function Ct(H,P,K){if(s.bindRenderbuffer(s.RENDERBUFFER,H),P.depthBuffer){let be=P.depthTexture,te=be&&be.isDepthTexture?be.type:null,we=S(P.stencilBuffer,te),Ue=P.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;Pe(P)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ht(P),we,P.width,P.height):K?s.renderbufferStorageMultisample(s.RENDERBUFFER,ht(P),we,P.width,P.height):s.renderbufferStorage(s.RENDERBUFFER,we,P.width,P.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,Ue,s.RENDERBUFFER,H)}else{let be=P.textures;for(let te=0;te<be.length;te++){let we=be[te],Ue=r.convert(we.format,we.colorSpace),ce=r.convert(we.type),ue=R(we.internalFormat,Ue,ce,we.normalized,we.colorSpace);Pe(P)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,ht(P),ue,P.width,P.height):K?s.renderbufferStorageMultisample(s.RENDERBUFFER,ht(P),ue,P.width,P.height):s.renderbufferStorage(s.RENDERBUFFER,ue,P.width,P.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function ie(H,P,K){let be=P.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(s.FRAMEBUFFER,H),!(P.depthTexture&&P.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let te=n.get(P.depthTexture);te.__renderTarget=P;let we=be?P.depthTexture.image[0]:P.depthTexture.image;(!te.__webglTexture||we.width!==P.width||we.height!==P.height)&&(we.width=P.width,we.height=P.height,P.depthTexture.needsUpdate=!0),be?Ie(P.depthTexture,0):Ae(P.depthTexture,0);let Ue=te.__webglTexture,ce=ht(P),ue=be?s.TEXTURE_CUBE_MAP_POSITIVE_X+K:s.TEXTURE_2D,Xe=P.depthTexture.format===Zi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(P.depthTexture.format===Ss)Pe(P)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Xe,ue,Ue,0,ce):s.framebufferTexture2D(s.FRAMEBUFFER,Xe,ue,Ue,0);else if(P.depthTexture.format===Zi)Pe(P)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Xe,ue,Ue,0,ce):s.framebufferTexture2D(s.FRAMEBUFFER,Xe,ue,Ue,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Me(H){let P=n.get(H),K=H.isWebGLCubeRenderTarget===!0;if(P.__boundDepthTexture!==H.depthTexture){let be=H.depthTexture;if(P.__depthDisposeCallback&&P.__depthDisposeCallback(),be){let te=()=>{delete P.__boundDepthTexture,delete P.__depthDisposeCallback,be.removeEventListener("dispose",te)};be.addEventListener("dispose",te),P.__depthDisposeCallback=te}P.__boundDepthTexture=be}if(H.depthTexture&&!P.__autoAllocateDepthBuffer)if(K)for(let be=0;be<6;be++)ie(P.__webglFramebuffer[be],H,be);else H.texture.mipmaps.length>0?ie(P.__webglFramebuffer[0],H,0):ie(P.__webglFramebuffer,H,0);else if(K){P.__webglDepthbuffer=[];for(let be=0;be<6;be++)if(t.bindFramebuffer(s.FRAMEBUFFER,P.__webglFramebuffer[be]),P.__webglDepthbuffer[be]===void 0)P.__webglDepthbuffer[be]=s.createRenderbuffer(),Ct(P.__webglDepthbuffer[be],H,!1);else{let te=H.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,we=P.__webglDepthbuffer[be];s.bindRenderbuffer(s.RENDERBUFFER,we),s.framebufferRenderbuffer(s.FRAMEBUFFER,te,s.RENDERBUFFER,we)}}else if(H.texture.mipmaps.length>0?t.bindFramebuffer(s.FRAMEBUFFER,P.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,P.__webglFramebuffer),P.__webglDepthbuffer===void 0)P.__webglDepthbuffer=s.createRenderbuffer(),Ct(P.__webglDepthbuffer,H,!1);else{let te=H.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,we=P.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,we),s.framebufferRenderbuffer(s.FRAMEBUFFER,te,s.RENDERBUFFER,we)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function Oe(H,P,K){let be=n.get(H);P!==void 0&&Qe(be.__webglFramebuffer,H,H.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),K!==void 0&&Me(H)}function Fe(H){let P=H.texture,K=n.get(H),be=n.get(P);H.addEventListener("dispose",F),k(H);let te=H.textures,we=H.isWebGLCubeRenderTarget===!0,Ue=te.length>1;if(Ue||(be.__webglTexture===void 0&&(be.__webglTexture=s.createTexture()),be.__version=P.version,o.memory.textures++),we){K.__webglFramebuffer=[];for(let ce=0;ce<6;ce++)if(P.mipmaps.length>0){K.__webglFramebuffer[ce]=[];for(let ue=0;ue<P.mipmaps.length;ue++)K.__webglFramebuffer[ce][ue]=s.createFramebuffer()}else K.__webglFramebuffer[ce]=s.createFramebuffer()}else{if(P.mipmaps.length>0){K.__webglFramebuffer=[];for(let ce=0;ce<P.mipmaps.length;ce++)K.__webglFramebuffer[ce]=s.createFramebuffer()}else K.__webglFramebuffer=s.createFramebuffer();if(Ue)for(let ce=0,ue=te.length;ce<ue;ce++){let Xe=n.get(te[ce]);Xe.__webglTexture===void 0&&(Xe.__webglTexture=s.createTexture(),o.memory.textures++)}if(H.samples>0&&Pe(H)===!1){K.__webglMultisampledFramebuffer=s.createFramebuffer(),K.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,K.__webglMultisampledFramebuffer);for(let ce=0;ce<te.length;ce++){let ue=te[ce];K.__webglColorRenderbuffer[ce]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,K.__webglColorRenderbuffer[ce]);let Xe=r.convert(ue.format,ue.colorSpace),X=r.convert(ue.type),he=R(ue.internalFormat,Xe,X,ue.normalized,ue.colorSpace,H.isXRRenderTarget===!0),$=ht(H);s.renderbufferStorageMultisample(s.RENDERBUFFER,$,he,H.width,H.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ce,s.RENDERBUFFER,K.__webglColorRenderbuffer[ce])}s.bindRenderbuffer(s.RENDERBUFFER,null),H.depthBuffer&&(K.__webglDepthRenderbuffer=s.createRenderbuffer(),Ct(K.__webglDepthRenderbuffer,H,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(we){t.bindTexture(s.TEXTURE_CUBE_MAP,be.__webglTexture),ke(s.TEXTURE_CUBE_MAP,P);for(let ce=0;ce<6;ce++)if(P.mipmaps.length>0)for(let ue=0;ue<P.mipmaps.length;ue++)Qe(K.__webglFramebuffer[ce][ue],H,P,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ce,ue);else Qe(K.__webglFramebuffer[ce],H,P,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ce,0);M(P)?v(s.TEXTURE_CUBE_MAP):P.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,P.mipmaps.length-1),t.unbindTexture()}else if(Ue){for(let ce=0,ue=te.length;ce<ue;ce++){let Xe=te[ce],X=n.get(Xe),he=s.TEXTURE_2D;(H.isWebGL3DRenderTarget||H.isWebGLArrayRenderTarget)&&(he=H.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(he,X.__webglTexture),ke(he,Xe),Qe(K.__webglFramebuffer,H,Xe,s.COLOR_ATTACHMENT0+ce,he,0),M(Xe)&&v(he)}t.unbindTexture()}else{let ce=s.TEXTURE_2D;if((H.isWebGL3DRenderTarget||H.isWebGLArrayRenderTarget)&&(ce=H.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(ce,be.__webglTexture),ke(ce,P),P.mipmaps.length>0)for(let ue=0;ue<P.mipmaps.length;ue++)Qe(K.__webglFramebuffer[ue],H,P,s.COLOR_ATTACHMENT0,ce,ue);else Qe(K.__webglFramebuffer,H,P,s.COLOR_ATTACHMENT0,ce,0);M(P)?v(ce):P.mipmaps.length>0&&s.texParameteri(ce,s.TEXTURE_MAX_LEVEL,P.mipmaps.length-1),t.unbindTexture()}H.depthBuffer&&Me(H)}function z(H){let P=H.textures;for(let K=0,be=P.length;K<be;K++){let te=P[K];if(M(te)&&te.mipmapsAutoUpdate===!0){let we=C(H),Ue=n.get(te).__webglTexture;t.bindTexture(we,Ue),v(we),t.unbindTexture()}}}let ut=[];function qe(H){if(H.samples>0){if(Pe(H)===!1){let P=H.textures,K=H.width,be=H.height,te=s.COLOR_BUFFER_BIT,we=H.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,Ue=n.get(H),ce=P.length>1;if(ce)for(let Xe=0;Xe<P.length;Xe++)t.bindFramebuffer(s.FRAMEBUFFER,Ue.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Xe,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,Ue.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Xe,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,Ue.__webglMultisampledFramebuffer),H.texture.mipmaps.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,Ue.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,Ue.__webglFramebuffer);for(let Xe=0;Xe<P.length;Xe++){if(H.resolveDepthBuffer&&(H.depthBuffer&&(te|=s.DEPTH_BUFFER_BIT),H.stencilBuffer&&H.resolveStencilBuffer&&(te|=s.STENCIL_BUFFER_BIT)),ce){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,Ue.__webglColorRenderbuffer[Xe]);let X=n.get(P[Xe]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,X,0)}s.blitFramebuffer(0,0,K,be,0,0,K,be,te,s.NEAREST),l===!0&&(ut.length=0,ut.push(s.COLOR_ATTACHMENT0+Xe),H.depthBuffer&&H.storeMultisampledDepthBuffer===!1&&ut.push(we),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,ut))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ce)for(let Xe=0;Xe<P.length;Xe++){t.bindFramebuffer(s.FRAMEBUFFER,Ue.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Xe,s.RENDERBUFFER,Ue.__webglColorRenderbuffer[Xe]);let X=n.get(P[Xe]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,Ue.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Xe,s.TEXTURE_2D,X,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,Ue.__webglMultisampledFramebuffer)}else if(H.depthBuffer&&H.storeMultisampledDepthBuffer===!1&&l){let P=H.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[P])}}}function ht(H){return Math.min(i.maxSamples,H.samples)}function Pe(H){let P=n.get(H);return H.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&P.__useRenderToTexture!==!1}function at(H){let P=o.render.frame;h.get(H)!==P&&(h.set(H,P),H.update())}function We(H,P){let K=H.colorSpace,be=H.format,te=H.type;return H.isCompressedTexture===!0||H.isVideoTexture===!0||K!==ci&&K!==Ns&&(Xt.getTransfer(K)===rn?(be!==xi||te!==$n)&&Pt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ot("WebGLTextures: Unsupported texture color space:",K)),P}function Ve(H){return typeof HTMLImageElement<"u"&&H instanceof HTMLImageElement?(c.width=H.naturalWidth||H.width,c.height=H.naturalHeight||H.height):typeof VideoFrame<"u"&&H instanceof VideoFrame?(c.width=H.displayWidth,c.height=H.displayHeight):(c.width=H.width,c.height=H.height),c}this.allocateTextureUnit=ot,this.resetTextureUnits=me,this.getTextureUnits=De,this.setTextureUnits=Ke,this.setTexture2D=Ae,this.setTexture2DArray=et,this.setTexture3D=$e,this.setTextureCube=Ie,this.rebindTextures=Oe,this.setupRenderTarget=Fe,this.updateRenderTargetMipmap=z,this.updateMultisampleRenderTarget=qe,this.setupDepthRenderbuffer=Me,this.setupFrameBufferTexture=Qe,this.useMultisampledRTT=Pe,this.dispose=q}function WM(s,e){function t(n,i=Ns){let r,o=Xt.getTransfer(i);if(n===$n)return s.UNSIGNED_BYTE;if(n===lh)return s.UNSIGNED_SHORT_4_4_4_4;if(n===ch)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Cd)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===Pd)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Ad)return s.BYTE;if(n===Rd)return s.SHORT;if(n===Fo)return s.UNSIGNED_SHORT;if(n===ah)return s.INT;if(n===$i)return s.UNSIGNED_INT;if(n===Ci)return s.FLOAT;if(n===Tn)return s.HALF_FLOAT;if(n===Id)return s.ALPHA;if(n===Dd)return s.RGB;if(n===xi)return s.RGBA;if(n===Ss)return s.DEPTH_COMPONENT;if(n===Zi)return s.DEPTH_STENCIL;if(n===ko)return s.RED;if(n===hh)return s.RED_INTEGER;if(n===Qs)return s.RG;if(n===uh)return s.RG_INTEGER;if(n===dh)return s.RGBA_INTEGER;if(n===hl||n===ul||n===dl||n===fl)if(o===rn)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===hl)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ul)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===dl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===fl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===hl)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ul)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===dl)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===fl)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===fh||n===ph||n===mh||n===gh)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===fh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ph)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===mh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===gh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===_h||n===yh||n===xh||n===vh||n===bh||n===pl||n===Mh)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===_h||n===yh)return o===rn?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===xh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===vh)return r.COMPRESSED_R11_EAC;if(n===bh)return r.COMPRESSED_SIGNED_R11_EAC;if(n===pl)return r.COMPRESSED_RG11_EAC;if(n===Mh)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Sh||n===Eh||n===wh||n===Th||n===Ah||n===Rh||n===Ch||n===Ph||n===Ih||n===Dh||n===Lh||n===Nh||n===Uh||n===Hh)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Sh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Eh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===wh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Th)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Ah)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Rh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Ch)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Ph)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Ih)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Dh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Lh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Nh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Uh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Hh)return o===rn?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Oh||n===Fh||n===kh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Oh)return o===rn?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Fh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===kh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Bh||n===zh||n===ml||n===Gh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Bh)return r.COMPRESSED_RED_RGTC1_EXT;if(n===zh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===ml)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Gh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ls?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}var XM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,qM=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,nf=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Oa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new pn({vertexShader:XM,fragmentShader:qM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Wt(new ii(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},sf=class extends Hi{constructor(e,t){super();let n=this,i=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,f=null,d=null,p=null,x=typeof XRWebGLBinding<"u",g=new nf,m={},y=t.getContextAttributes(),M=null,v=null,C=[],R=[],S=new _e,A=null,k=null,I=new Un;I.viewport=new on;let B=new Un;B.viewport=new on;let F=[I,B],G=new Qc,O=null,q=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(ne){let Ae=C[ne];return Ae===void 0&&(Ae=new yo,C[ne]=Ae),Ae.getTargetRaySpace()},this.getControllerGrip=function(ne){let Ae=C[ne];return Ae===void 0&&(Ae=new yo,C[ne]=Ae),Ae.getGripSpace()},this.getHand=function(ne){let Ae=C[ne];return Ae===void 0&&(Ae=new yo,C[ne]=Ae),Ae.getHandSpace()};function oe(ne){let Ae=R.indexOf(ne.inputSource);if(Ae===-1)return;let et=C[Ae];et!==void 0&&(et.update(ne.inputSource,ne.frame,c||o),et.dispatchEvent({type:ne.type,data:ne.inputSource}))}function Y(){i.removeEventListener("select",oe),i.removeEventListener("selectstart",oe),i.removeEventListener("selectend",oe),i.removeEventListener("squeeze",oe),i.removeEventListener("squeezestart",oe),i.removeEventListener("squeezeend",oe),i.removeEventListener("end",Y),i.removeEventListener("inputsourceschange",ye);for(let ne=0;ne<C.length;ne++){let Ae=R[ne];Ae!==null&&(R[ne]=null,C[ne].disconnect(Ae))}O=null,q=null,g.reset();for(let ne in m)delete m[ne];if(e.setRenderTarget(M),d=null,f=null,u=null,i=null,v=null,ot.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(S.width,S.height,!1),k!==null){let ne=k.camera;ne.fov=k.fov,ne.zoom=k.zoom,ne.updateProjectionMatrix(),k=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(ne){r=ne,n.isPresenting===!0&&Pt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(ne){a=ne,n.isPresenting===!0&&Pt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(ne){c=ne},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u===null&&x&&(u=new XRWebGLBinding(i,t)),u},this.getFrame=function(){return p},this.getSession=function(){return i},this.setSession=async function(ne){if(i=ne,i!==null){if(M=e.getRenderTarget(),i.addEventListener("select",oe),i.addEventListener("selectstart",oe),i.addEventListener("selectend",oe),i.addEventListener("squeeze",oe),i.addEventListener("squeezestart",oe),i.addEventListener("squeezeend",oe),i.addEventListener("end",Y),i.addEventListener("inputsourceschange",ye),y.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(S),x&&"createProjectionLayer"in XRWebGLBinding.prototype){let et=null,$e=null,Ie=null;y.depth&&(Ie=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,et=y.stencil?Zi:Ss,$e=y.stencil?Ls:$i);let J={colorFormat:t.RGBA8,depthFormat:Ie,scaleFactor:r};u=this.getBinding(),f=u.createProjectionLayer(J),i.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),v=new xn(f.textureWidth,f.textureHeight,{format:xi,type:$n,depthTexture:new Ki(f.textureWidth,f.textureHeight,$e,void 0,void 0,void 0,void 0,void 0,void 0,et),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let et={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(i,t,et),i.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new xn(d.framebufferWidth,d.framebufferHeight,{format:xi,type:$n,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await i.requestReferenceSpace(a),ot.setContext(i),ot.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return g.getDepthTexture()};function ye(ne){for(let Ae=0;Ae<ne.removed.length;Ae++){let et=ne.removed[Ae],$e=R.indexOf(et);$e>=0&&(R[$e]=null,C[$e].disconnect(et))}for(let Ae=0;Ae<ne.added.length;Ae++){let et=ne.added[Ae],$e=R.indexOf(et);if($e===-1){for(let J=0;J<C.length;J++)if(J>=R.length){R.push(et),$e=J;break}else if(R[J]===null){R[J]=et,$e=J;break}if($e===-1)break}let Ie=C[$e];Ie&&Ie.connect(et)}}function j(ne,Ae){Ae===null?ne.matrixWorld.copy(ne.matrix):ne.matrixWorld.multiplyMatrices(Ae.matrixWorld,ne.matrix),ne.matrixWorldInverse.copy(ne.matrixWorld).invert()}this.updateCamera=function(ne){if(i===null)return;let Ae=ne.near,et=ne.far;g.texture!==null&&(g.depthNear>0&&(Ae=g.depthNear),g.depthFar>0&&(et=g.depthFar)),G.near=B.near=I.near=Ae,G.far=B.far=I.far=et,(O!==G.near||q!==G.far)&&(i.updateRenderState({depthNear:G.near,depthFar:G.far}),O=G.near,q=G.far),G.layers.mask=ne.layers.mask|6,I.layers.mask=G.layers.mask&-5,B.layers.mask=G.layers.mask&-3;let $e=ne.parent,Ie=G.cameras;j(G,$e);for(let J=0;J<Ie.length;J++)j(Ie[J],$e);G.projectionMatrix.copy(I.projectionMatrix),G.projectionMatrixInverse.copy(I.projectionMatrixInverse),k===null&&ne.isPerspectiveCamera&&(k={camera:ne,fov:ne.fov,zoom:ne.zoom}),me(ne,G,$e)};function me(ne,Ae,et){et===null?ne.matrix.copy(Ae.matrixWorld):(ne.matrix.copy(et.matrixWorld),ne.matrix.invert(),ne.matrix.multiply(Ae.matrixWorld)),ne.matrix.decompose(ne.position,ne.quaternion,ne.scale),ne.updateMatrixWorld(!0),ne.projectionMatrix.copy(Ae.projectionMatrix),ne.projectionMatrixInverse.copy(Ae.projectionMatrixInverse),ne.isPerspectiveCamera&&(ne.fov=yr*2*Math.atan(1/ne.projectionMatrix.elements[5]),ne.zoom=1)}this.getCamera=function(){return G},this.getFoveation=function(){if(!(f===null&&d===null))return l},this.setFoveation=function(ne){l=ne,f!==null&&(f.fixedFoveation=ne),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=ne)},this.hasDepthSensing=function(){return g.texture!==null},this.getDepthSensingMesh=function(){return g.getMesh(G)},this.getCameraTexture=function(ne){return m[ne]};let De=null;function Ke(ne,Ae){if(h=Ae.getViewerPose(c||o),p=Ae,h!==null){let et=h.views;d!==null&&(e.setRenderTargetFramebuffer(v,d.framebuffer),e.setRenderTarget(v));let $e=!1;et.length!==G.cameras.length&&(G.cameras.length=0,$e=!0);for(let Ce=0;Ce<et.length;Ce++){let ke=et[Ce],ct=null;if(d!==null)ct=d.getViewport(ke);else{let ve=u.getViewSubImage(f,ke);ct=ve.viewport,Ce===0&&(e.setRenderTargetTextures(v,ve.colorTexture,ve.depthStencilTexture),e.setRenderTarget(v))}let de=F[Ce];de===void 0&&(de=new Un,de.layers.enable(Ce),de.viewport=new on,F[Ce]=de),de.matrix.fromArray(ke.transform.matrix),de.matrix.decompose(de.position,de.quaternion,de.scale),de.projectionMatrix.fromArray(ke.projectionMatrix),de.projectionMatrixInverse.copy(de.projectionMatrix).invert(),de.viewport.set(ct.x,ct.y,ct.width,ct.height),Ce===0&&(G.matrix.copy(de.matrix),G.matrix.decompose(G.position,G.quaternion,G.scale)),$e===!0&&G.cameras.push(de)}let Ie=i.enabledFeatures;if(Ie&&Ie.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&x){u=n.getBinding();let Ce=u.getDepthInformation(et[0]);Ce&&Ce.isValid&&Ce.texture&&g.init(Ce,i.renderState)}if(Ie&&Ie.includes("camera-access")&&x){e.state.unbindTexture(),u=n.getBinding();for(let Ce=0;Ce<et.length;Ce++){let ke=et[Ce].camera;if(ke){let ct=m[ke];ct||(ct=new Oa,m[ke]=ct);let de=u.getCameraImage(ke);ct.sourceTexture=de}}}}for(let et=0;et<C.length;et++){let $e=R[et],Ie=C[et];$e!==null&&Ie!==void 0&&Ie.update($e,Ae,c||o)}De&&De(ne,Ae),Ae.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Ae}),p=null}let ot=new Hm;ot.setAnimationLoop(Ke),this.setAnimationLoop=function(ne){De=ne},this.dispose=function(){}}},YM=new Tt,qm=new zt;qm.set(-1,0,0,0,1,0,0,0,1);function KM(s,e){function t(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,Wd(s)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function i(g,m,y,M,v){m.isNodeMaterial?m.uniformsNeedUpdate=!1:m.isMeshBasicMaterial?r(g,m):m.isMeshLambertMaterial?(r(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshToonMaterial?(r(g,m),u(g,m)):m.isMeshPhongMaterial?(r(g,m),h(g,m),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)):m.isMeshStandardMaterial?(r(g,m),f(g,m),m.isMeshPhysicalMaterial&&d(g,m,v)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(o(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?l(g,m,y,M):m.isSpriteMaterial?c(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,t(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===Qn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,t(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===Qn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,t(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,t(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,t(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let y=e.get(m),M=y.envMap,v=y.envMapRotation;M&&(g.envMap.value=M,g.envMapRotation.value.setFromMatrix4(YM.makeRotationFromEuler(v)).transpose(),M.isCubeTexture&&M.isRenderTargetTexture===!1&&g.envMapRotation.value.premultiply(qm),g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,t(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,t(m.aoMap,g.aoMapTransform))}function o(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function l(g,m,y,M){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*y,g.scale.value=M*.5,m.map&&(g.map.value=m.map,t(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function c(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,t(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,t(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function h(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function u(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,t(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,t(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,y){g.ior.value=m.ior,m.diffuseRoughness>0&&(g.diffuseRoughness.value=m.diffuseRoughness,m.diffuseRoughnessMap&&(g.diffuseRoughnessMap.value=m.diffuseRoughnessMap,t(m.diffuseRoughnessMap,g.diffuseRoughnessMapTransform))),m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,t(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,t(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,t(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,t(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,t(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===Qn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.retroreflectivity>0&&(g.retroreflectivity.value=m.retroreflectivity),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessMinimum,g.iridescenceThicknessMaximum.value=m.iridescenceThicknessMaximum,m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,t(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,t(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=y.texture,g.transmissionSamplerSize.value.set(y.width,y.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,t(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,t(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,t(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,t(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,t(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let y=e.get(m).light;g.referencePosition.value.setFromMatrixPosition(y.matrixWorld),g.nearDistance.value=y.shadow.camera.near,g.farDistance.value=y.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function jM(s,e,t,n){let i={},r={};function o(y,M){let v=M.program;n.uniformBlockBinding(y,v,i[y.id])}function a(y,M){let v=i[y.id];v===void 0&&(p(y),v=l(y),i[y.id]=v,y.addEventListener("dispose",g));let C=M.program;n.updateUBOMapping(y,C);let R=e.render.frame;r[y.id]!==R&&(c(y),r[y.id]=R)}function l(y){let M=s.createBuffer(),v=y.__size,C=y.usage;return s.bindBuffer(s.UNIFORM_BUFFER,M),s.bufferData(s.UNIFORM_BUFFER,v,C),s.bindBuffer(s.UNIFORM_BUFFER,null),M}function c(y){let M=i[y.id],v=y.uniforms,C=y.__cache;s.bindBuffer(s.UNIFORM_BUFFER,M);for(let R=0,S=v.length;R<S;R++){let A=v[R];if(Array.isArray(A))for(let k=0,I=A.length;k<I;k++)h(A[k],R,k,C);else h(A,R,0,C)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(y,M,v,C){if(f(y,M,v,C)===!0){let R=y.__offset,S=y.value;if(Array.isArray(S)){let A=0;for(let k=0;k<S.length;k++){let I=S[k],B=x(I,!0);u(I,y.__data,A),A+=B.storage/Float32Array.BYTES_PER_ELEMENT}}else u(S,y.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,R,y.__data)}}function u(y,M,v){typeof y=="number"||typeof y=="boolean"?M[v]=y:y.isMatrix3?(M[v]=y.elements[0],M[v+1]=y.elements[1],M[v+2]=y.elements[2],M[v+3]=0,M[v+4]=y.elements[3],M[v+5]=y.elements[4],M[v+6]=y.elements[5],M[v+7]=0,M[v+8]=y.elements[6],M[v+9]=y.elements[7],M[v+10]=y.elements[8],M[v+11]=0):ArrayBuffer.isView(y)?M.set(y.subarray(0,M.length-v),v):y.toArray(M,v)}function f(y,M,v,C){let R=y.value,S=M+"_"+v;if(Array.isArray(R)){C[S]===void 0&&(C[S]=[]);let A=C[S],k=!1;for(let I=0;I<R.length;I++)d(R[I],A,I)===!0&&(k=!0);return k}return d(R,C,S)}function d(y,M,v){if(M[v]===void 0)return typeof y=="number"||typeof y=="boolean"?M[v]=y:ArrayBuffer.isView(y)?M[v]=y.slice():M[v]=y.clone(),!0;{let C=M[v];if(typeof y=="number"||typeof y=="boolean"){if(C!==y)return M[v]=y,!0}else{if(ArrayBuffer.isView(y))return!0;if(C.equals(y)===!1)return C.copy(y),!0}}return!1}function p(y){let M=y.uniforms,v=0,C=16;for(let S=0,A=M.length;S<A;S++){let k=Array.isArray(M[S])?M[S]:[M[S]];for(let I=0,B=k.length;I<B;I++){let F=k[I],G=Array.isArray(F.value)?F.value:[F.value],O=Array.isArray(M[S])||Array.isArray(F.value),q=v;for(let Y=0,ye=G.length;Y<ye;Y++){let j=G[Y],me=x(j,O),De=v%C,Ke=De%me.boundary,ot=De+Ke;v+=Ke,ot!==0&&C-ot<me.storage&&(v+=C-ot),Y===0&&(q=v),v+=me.storage}let oe=F.type==="int"?Int32Array:F.type==="uint"?Uint32Array:Float32Array;F.__data=new oe((v-q)/Float32Array.BYTES_PER_ELEMENT),F.__offset=q}}let R=v%C;return R>0&&(v+=C-R),y.__size=v,y.__cache={},this}function x(y,M){let v={boundary:0,storage:0};return typeof y=="number"||typeof y=="boolean"?(v.boundary=4,v.storage=4):y.isVector2?(v.boundary=8,v.storage=8):y.isVector3||y.isColor?(v.boundary=16,v.storage=12):y.isVector4?(v.boundary=16,v.storage=16):y.isMatrix3?(v.boundary=16,v.storage=48):y.isMatrix4?(v.boundary=16,v.storage=64):y.isTexture?Pt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(y)?(v.boundary=16,v.storage=y.byteLength):Pt("WebGLRenderer: Unsupported uniform value type.",y),M===!0&&(v.boundary=16,v.storage=Math.ceil(v.storage/16)*16),v}function g(y){let M=y.target;M.removeEventListener("dispose",g),s.deleteBuffer(i[M.id]),delete i[M.id],delete r[M.id]}function m(){for(let y in i)s.deleteBuffer(i[y]);i={},r={}}return{bind:o,update:a,dispose:m}}var $M=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),cs=null;function ZM(){return cs===null&&(cs=new gi($M,16,16,Qs,Tn),cs.name="DFG_LUT",cs.minFilter=Bn,cs.magFilter=Bn,cs.wrapS=pi,cs.wrapT=pi,cs.generateMipmaps=!1,cs.needsUpdate=!0),cs}var Vo=class{constructor(e={}){let{canvas:t=im(),context:n=null,depth:i=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:f=!1,outputBufferType:d=$n}=e;this.isWebGLRenderer=!0;let p;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");p=n.getContextAttributes().alpha}else p=o;let x=d,g=new Set([dh,uh,hh]),m=new Set([$n,$i,Fo,Ls,lh,ch]),y=new Uint32Array(4),M=new Int32Array(4),v={textures:[],min:[],max:[],resolution:[]},C=null,R=null,S=[],A=[],k=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=ls,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,B=!1,F=null,G=null,O=null,q=null;this._outputColorSpace=nn;let oe=0,Y=0,ye=null,j=-1,me=null,De=new on,Ke=new on,ot=null,ne=new st(0),Ae=0,et=t.width,$e=t.height,Ie=1,J=null,Re=null,Ce=new on(0,0,et,$e),ke=new on(0,0,et,$e),ct=!1,de=new qs,ve=new Fc,Ye=!1,it=!1,Qe=new Tt,Ct=new U,ie=new on,Me={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Oe=!1;function Fe(){return ye===null?Ie:1}let z=n;function ut(D,ee){return t.getContext(D,ee)}let qe,ht,Pe,at,We,Ve,H,P,K,be,te,we,Ue,ce,ue,Xe,X,he,$,ae,Se,je,gt;try{let D={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",He,!1),t.addEventListener("webglcontextrestored",St,!1),t.addEventListener("webglcontextcreationerror",Je,!1),z===null){let ee="webgl2";if(z=ut(ee,D),z===null)throw ut(ee)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}It()}catch(D){throw t.removeEventListener("webglcontextlost",He,!1),t.removeEventListener("webglcontextrestored",St,!1),t.removeEventListener("webglcontextcreationerror",Je,!1),Ot("WebGLRenderer: "+D.message),D}function It(){qe=new lb(z),qe.init(),Se=new WM(z,qe),ht=new Zv(z,qe,e,Se),Pe=new GM(z,qe),ht.reversedDepthBuffer&&f&&Pe.buffers.depth.setReversed(!0),G=z.createFramebuffer(),O=z.createFramebuffer(),q=z.createFramebuffer(),at=new ub(z),We=new RM,Ve=new VM(z,qe,Pe,We,ht,Se,at),H=new ab(I),P=new fx(z),je=new jv(z,P),K=new cb(z,P,at,je),be=new fb(z,K,P,je,at),he=new db(z,ht,Ve),ue=new Jv(We),te=new AM(I,H,qe,ht,je,ue),we=new KM(I,We),Ue=new PM,ce=new HM(qe),X=new Kv(I,H,Pe,be,p,l),Xe=new zM(I,be,ht),gt=new jM(z,at,ht,Pe),$=new $v(z,qe,at),ae=new hb(z,qe,at),at.programs=te.programs,I.capabilities=ht,I.extensions=qe,I.properties=We,I.renderLists=Ue,I.shadowMap=Xe,I.state=Pe,I.info=at}x!==$n&&(k=new mb(x,t.width,t.height,a,i,r));let pe=new sf(I,z);this.xr=pe,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let D=qe.get("WEBGL_lose_context");D&&D.loseContext()},this.forceContextRestore=function(){let D=qe.get("WEBGL_lose_context");D&&D.restoreContext()},this.getPixelRatio=function(){return Ie},this.setPixelRatio=function(D){D!==void 0&&(Ie=D,this.setSize(et,$e,!1))},this.getSize=function(D){return D.set(et,$e)},this.setSize=function(D,ee,Te=!0){if(pe.isPresenting){Pt("WebGLRenderer: Can't change size while VR device is presenting.");return}et=D,$e=ee,t.width=Math.floor(D*Ie),t.height=Math.floor(ee*Ie),Te===!0&&(t.style.width=D+"px",t.style.height=ee+"px"),k!==null&&k.setSize(t.width,t.height),this.setViewport(0,0,D,ee)},this.getDrawingBufferSize=function(D){return D.set(et*Ie,$e*Ie).floor()},this.setDrawingBufferSize=function(D,ee,Te){et=D,$e=ee,Ie=Te,t.width=Math.floor(D*Te),t.height=Math.floor(ee*Te),this.setViewport(0,0,D,ee)},this.setEffects=function(D){if(x===$n){Ot("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(D){for(let ee=0;ee<D.length;ee++)if(D[ee].isOutputPass===!0){Pt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}k.setEffects(D||[])},this.getCurrentViewport=function(D){return D.copy(De)},this.getViewport=function(D){return D.copy(Ce)},this.setViewport=function(D,ee,Te,fe){D.isVector4?Ce.set(D.x,D.y,D.z,D.w):Ce.set(D,ee,Te,fe),Pe.viewport(De.copy(Ce).multiplyScalar(Fe()).round())},this.getScissor=function(D){return D.copy(ke)},this.setScissor=function(D,ee,Te,fe){D.isVector4?ke.set(D.x,D.y,D.z,D.w):ke.set(D,ee,Te,fe),Pe.scissor(Ke.copy(ke).multiplyScalar(Fe()).round())},this.getScissorTest=function(){return ct},this.setScissorTest=function(D){Pe.setScissorTest(ct=D)},this.setOpaqueSort=function(D){J=D},this.setTransparentSort=function(D){Re=D},this.getClearColor=function(D){return D.copy(X.getClearColor())},this.setClearColor=function(){X.setClearColor(...arguments)},this.getClearAlpha=function(){return X.getClearAlpha()},this.setClearAlpha=function(){X.setClearAlpha(...arguments)},this.clear=function(D=!0,ee=!0,Te=!0){let fe=0;if(D){let ge=!1;if(ye!==null){let dt=ye.texture.format;ge=g.has(dt)}if(ge){let dt=ye.texture.type,Mt=m.has(dt),lt=X.getClearColor(),_t=X.getClearAlpha(),At=lt.r,Ft=lt.g,Kt=lt.b;Mt?(y[0]=At,y[1]=Ft,y[2]=Kt,y[3]=_t,z.clearBufferuiv(z.COLOR,0,y)):(M[0]=At,M[1]=Ft,M[2]=Kt,M[3]=_t,z.clearBufferiv(z.COLOR,0,M))}else fe|=z.COLOR_BUFFER_BIT}ee&&(fe|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),Te&&(fe|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),fe!==0&&z.clear(fe)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(D){D.setRenderer(this),F=D},this.dispose=function(){t.removeEventListener("webglcontextlost",He,!1),t.removeEventListener("webglcontextrestored",St,!1),t.removeEventListener("webglcontextcreationerror",Je,!1),X.dispose(),Ue.dispose(),ce.dispose(),Ve.dispose(),We.dispose(),H.dispose(),be.dispose(),K.dispose(),je.dispose(),gt.dispose(),te.dispose(),pe.dispose(),pe.removeEventListener("sessionstart",Br),pe.removeEventListener("sessionend",xt),nt.stop()};function He(D){D.preventDefault(),Ta("WebGLRenderer: Context Lost."),B=!0}function St(){Ta("WebGLRenderer: Context Restored."),B=!1;let D=at.autoReset,ee=Xe.enabled,Te=Xe.autoUpdate,fe=Xe.needsUpdate,ge=Xe.type;It(),at.autoReset=D,Xe.enabled=ee,Xe.autoUpdate=Te,Xe.needsUpdate=fe,Xe.type=ge}function Je(D){Ot("WebGLRenderer: A WebGL context could not be created. Reason: ",D.statusMessage)}function Gt(D){let ee=D.target;ee.removeEventListener("dispose",Gt),Nt(ee)}function Nt(D){Ii(D),We.remove(D)}function Ii(D){let ee=We.get(D).programs;ee!==void 0&&(ee.forEach(function(Te){te.releaseProgram(Te)}),D.isShaderMaterial&&te.releaseShaderCache(D))}this.renderBufferDirect=function(D,ee,Te,fe,ge,dt){ee===null&&(ee=Me);let Mt=ge.isMesh&&ge.matrixWorld.determinantAffine()<0,lt=Fl(D,ee,Te,fe,ge);Pe.setMaterial(fe,Mt);let _t=Te.index,At=1;if(fe.wireframe===!0){if(_t=K.getWireframeAttribute(Te),_t===void 0)return;At=2}let Ft=Te.drawRange,Kt=Te.attributes.position,wt=Ft.start*At,jt=(Ft.start+Ft.count)*At;dt!==null&&(wt=Math.max(wt,dt.start*At),jt=Math.min(jt,(dt.start+dt.count)*At)),_t!==null?(wt=Math.max(wt,0),jt=Math.min(jt,_t.count)):Kt!=null&&(wt=Math.max(wt,0),jt=Math.min(jt,Kt.count));let Rn=jt-wt;if(Rn<0||Rn===1/0)return;je.setup(ge,fe,lt,Te,_t);let un,hn=$;if(_t!==null&&(un=P.get(_t),hn=ae,hn.setIndex(un)),ge.isMesh)fe.wireframe===!0?(Pe.setLineWidth(fe.wireframeLinewidth*Fe()),hn.setMode(z.LINES)):hn.setMode(z.TRIANGLES);else if(ge.isLine){let Xn=fe.linewidth;Xn===void 0&&(Xn=1),Pe.setLineWidth(Xn*Fe()),ge.isLineSegments?hn.setMode(z.LINES):ge.isLineLoop?hn.setMode(z.LINE_LOOP):hn.setMode(z.LINE_STRIP)}else ge.isPoints?hn.setMode(z.POINTS):ge.isSprite&&hn.setMode(z.TRIANGLES);if(ge.isBatchedMesh)if(qe.get("WEBGL_multi_draw"))hn.renderMultiDraw(ge._multiDrawStarts,ge._multiDrawCounts,ge._multiDrawCount);else{let Xn=ge._multiDrawStarts,Et=ge._multiDrawCounts,qn=ge._multiDrawCount,sn=_t?P.get(_t).bytesPerElement:1,Li=We.get(fe).currentProgram.getUniforms();for(let On=0;On<qn;On++)Li.setValue(z,"_gl_DrawID",On),hn.render(Xn[On]/sn,Et[On])}else if(ge.isInstancedMesh)hn.renderInstances(wt,Rn,ge.count);else if(Te.isInstancedBufferGeometry){let Xn=Te._maxInstanceCount!==void 0?Te._maxInstanceCount:1/0,Et=Math.min(Te.instanceCount,Xn);hn.renderInstances(wt,Rn,Et)}else hn.render(wt,Rn)};function Ul(D,ee,Te,fe){F!==null&&D.isNodeMaterial&&F.setObject(fe,D),Ye===!0&&ue.setState(D,Te,!1),D.transparent===!0&&D.side===Sn&&D.forceSinglePass===!1?(D.side=Qn,D.needsUpdate=!0,rr(D,ee,fe),D.side=Bi,D.needsUpdate=!0,rr(D,ee,fe),D.side=Sn):rr(D,ee,fe)}this.compile=function(D,ee,Te=null){Te===null&&(Te=D),F!==null&&F.renderStart(D,ee,Te),R=ce.get(Te),R.init(ee),A.push(R),Te.traverseVisible(function(ge){ge.isLight&&ge.layers.test(ee.layers)&&(R.pushLight(ge),ge.castShadow&&R.pushShadow(ge))}),D!==Te&&D.traverseVisible(function(ge){ge.isLight&&ge.layers.test(ee.layers)&&(R.pushLight(ge),ge.castShadow&&R.pushShadow(ge))}),R.setupLights(),F!==null&&F.updateLights(R.state.lightsArray),it=this.localClippingEnabled,Ye=ue.init(this.clippingPlanes,it),Ye===!0&&ue.setGlobalState(this.clippingPlanes,ee),F!==null&&Xe.render(R.state.shadowsArray,Te,ee);let fe=new Set;return D.traverse(function(ge){if(!(ge.isMesh||ge.isPoints||ge.isLine||ge.isSprite))return;let dt=ge.material;if(dt)if(Array.isArray(dt))for(let Mt=0;Mt<dt.length;Mt++){let lt=dt[Mt];Ul(lt,Te,ee,ge),fe.add(lt)}else Ul(dt,Te,ee,ge),fe.add(dt)}),R=A.pop(),F!==null&&F.renderEnd(),fe},this.compileAsync=function(D,ee,Te=null){let fe=this.compile(D,ee,Te);return new Promise(ge=>{function dt(){if(fe.forEach(function(Mt){let _t=We.get(Mt).currentProgram;(_t===void 0||_t.isReady())&&fe.delete(Mt)}),fe.size===0){ge(D);return}setTimeout(dt,10)}qe.get("KHR_parallel_shader_compile")!==null?dt():setTimeout(dt,10)})};let kr=null;function En(D){kr&&kr(D)}function Br(){nt.stop()}function xt(){nt.start()}let nt=new Hm;nt.setAnimationLoop(En),typeof self<"u"&&nt.setContext(self),this.setAnimationLoop=function(D){kr=D,pe.setAnimationLoop(D),D===null?nt.stop():nt.start()},pe.addEventListener("sessionstart",Br),pe.addEventListener("sessionend",xt),this.render=function(D,ee){if(ee!==void 0&&ee.isCamera!==!0){Ot("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(B===!0)return;F!==null&&F.renderStart(D,ee);let Te=pe.enabled===!0&&pe.isPresenting===!0,fe=k!==null&&(ye===null||Te)&&k.begin(I,ye);if(D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),ee.parent===null&&ee.matrixWorldAutoUpdate===!0&&ee.updateMatrixWorld(),pe.enabled===!0&&pe.isPresenting===!0&&(k===null||k.isCompositing()===!1)&&(pe.cameraAutoUpdate===!0&&pe.updateCamera(ee),ee=pe.getCamera()),D.isScene===!0&&D.onBeforeRender(I,D,ee,ye),R=ce.get(D,A.length),R.init(ee),R.state.textureUnits=Ve.getTextureUnits(),A.push(R),Qe.multiplyMatrices(ee.projectionMatrix,ee.matrixWorldInverse),ee.isArrayCamera?ve.setFromArrayCamera(ee):de.setFromProjectionMatrix(Qe,Ui,ee.reversedDepth),it=this.localClippingEnabled,Ye=ue.init(this.clippingPlanes,it),C=Ue.get(D,S.length),C.init(),S.push(C),this.info.render.frame++,pe.enabled===!0&&pe.isPresenting===!0){let Mt=I.xr.getDepthSensingMesh();Mt!==null&&Q(Mt,ee,-1/0,I.sortObjects)}Q(D,ee,0,I.sortObjects),C.finish(),F!==null&&F.updateLights(R.state.lightsArray),I.sortObjects===!0&&C.sort(J,Re),Oe=pe.enabled===!1||pe.isPresenting===!1||pe.hasDepthSensing()===!1,Oe&&X.addToRenderList(C,D),this.info.autoReset===!0&&this.info.reset(),Ye===!0&&ue.beginShadows();let ge=R.state.shadowsArray;if(Xe.render(ge,D,ee),Ye===!0&&ue.endShadows(),(fe&&k.hasRenderPass())===!1){let Mt=C.opaque,lt=C.transmissive;if(R.setupLights(),ee.isArrayCamera){let _t=ee.cameras;if(lt.length>0)for(let At=0,Ft=_t.length;At<Ft;At++){let Kt=_t[At];Di(Mt,lt,D,Kt)}Oe&&X.render(D);for(let At=0,Ft=_t.length;At<Ft;At++){let Kt=_t[At];ei(C,D,Kt,Kt.viewport)}}else lt.length>0&&Di(Mt,lt,D,ee),Oe&&X.render(D),ei(C,D,ee)}ye!==null&&Y===0&&(Ve.updateMultisampleRenderTarget(ye),Ve.updateRenderTargetMipmap(ye)),fe&&k.end(I),D.isScene===!0&&D.onAfterRender(I,D,ee),je.resetDefaultState(),j=-1,me=null,A.pop(),A.length>0?(R=A[A.length-1],Ve.setTextureUnits(R.state.textureUnits),Ye===!0&&ue.setGlobalState(I.clippingPlanes,R.state.camera)):R=null,S.pop(),S.length>0?C=S[S.length-1]:C=null,F!==null&&F.renderEnd()};function Q(D,ee,Te,fe){if(D.visible===!1)return;if(D.layers.test(ee.layers)){if(D.isGroup)Te=D.renderOrder;else if(D.isLOD)D.autoUpdate===!0&&D.update(ee);else if(D.isLight)R.pushLight(D),D.castShadow&&R.pushShadow(D);else if(D.isSprite){let Mt=ee.isArrayCamera?ve:de;if(!D.frustumCulled||D.intersectsFrustum(Mt)){fe&&ie.setFromMatrixPosition(D.matrixWorld).applyMatrix4(Qe);let lt=be.update(D),_t=D.material;_t.visible&&C.push(D,lt,_t,Te,ie.z,null,ee)}}else if(D.isMesh||D.isLine||D.isPoints){let Mt=ee.isArrayCamera?ve:de;if(!D.frustumCulled||D.intersectsFrustum(Mt)){let lt=be.update(D),_t=D.material;if(fe&&(D.boundingSphere!==void 0?(D.boundingSphere===null&&D.computeBoundingSphere(),ie.copy(D.boundingSphere.center)):(lt.boundingSphere===null&&lt.computeBoundingSphere(),ie.copy(lt.boundingSphere.center)),ie.applyMatrix4(D.matrixWorld).applyMatrix4(Qe)),Array.isArray(_t)){let At=lt.groups;for(let Ft=0,Kt=At.length;Ft<Kt;Ft++){let wt=At[Ft],jt=_t[wt.materialIndex];jt&&jt.visible&&C.push(D,lt,jt,Te,ie.z,wt,ee)}}else _t.visible&&C.push(D,lt,_t,Te,ie.z,null,ee)}}}let dt=D.children;for(let Mt=0,lt=dt.length;Mt<lt;Mt++)Q(dt[Mt],ee,Te,fe)}function ei(D,ee,Te,fe){let{opaque:ge,transmissive:dt,transparent:Mt}=D;R.setupLightsView(Te),Ye===!0&&ue.setGlobalState(I.clippingPlanes,Te),fe&&Pe.viewport(De.copy(fe)),ge.length>0&&zr(ge,ee,Te),dt.length>0&&zr(dt,ee,Te),Mt.length>0&&zr(Mt,ee,Te),Pe.buffers.depth.setTest(!0),Pe.buffers.depth.setMask(!0),Pe.buffers.color.setMask(!0),Pe.setPolygonOffset(!1)}function Di(D,ee,Te,fe){if((Te.isScene===!0?Te.overrideMaterial:null)!==null)return;if(R.state.transmissionRenderTarget[fe.id]===void 0){let wt=qe.has("EXT_color_buffer_half_float")||qe.has("EXT_color_buffer_float");R.state.transmissionRenderTarget[fe.id]=new xn(1,1,{generateMipmaps:!0,type:wt?Tn:$n,minFilter:Gi,samples:Math.max(4,ht.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Xt.workingColorSpace})}let dt=R.state.transmissionRenderTarget[fe.id],Mt=fe.viewport||De;dt.setSize(Mt.z*I.transmissionResolutionScale,Mt.w*I.transmissionResolutionScale);let lt=I.getRenderTarget(),_t=I.getActiveCubeFace(),At=I.getActiveMipmapLevel();I.setRenderTarget(dt),I.getClearColor(ne),Ae=I.getClearAlpha(),Ae<1&&I.setClearColor(16777215,.5),I.clear(),Oe&&X.render(Te);let Ft=I.toneMapping;I.toneMapping=ls;let Kt=fe.viewport;if(fe.viewport!==void 0&&(fe.viewport=void 0),R.setupLightsView(fe),Ye===!0&&ue.setGlobalState(I.clippingPlanes,fe),zr(D,Te,fe),Ve.updateMultisampleRenderTarget(dt),Ve.updateRenderTargetMipmap(dt),qe.has("WEBGL_multisampled_render_to_texture")===!1){let wt=!1;for(let jt=0,Rn=ee.length;jt<Rn;jt++){let un=ee[jt],{object:hn,geometry:Xn,material:Et,group:qn}=un;if(Et.side===Sn&&hn.layers.test(fe.layers)){let sn=Et.side;Et.side=Qn,Et.needsUpdate=!0,ps(hn,Te,fe,Xn,Et,qn),Et.side=sn,Et.needsUpdate=!0,wt=!0}}wt===!0&&(Ve.updateMultisampleRenderTarget(dt),Ve.updateRenderTargetMipmap(dt))}I.setRenderTarget(lt,_t,At),I.setClearColor(ne,Ae),Kt!==void 0&&(fe.viewport=Kt),I.toneMapping=Ft}function zr(D,ee,Te){let fe=ee.isScene===!0?ee.overrideMaterial:null;for(let ge=0,dt=D.length;ge<dt;ge++){let Mt=D[ge],{object:lt,geometry:_t,group:At}=Mt,Ft=Mt.material;Ft.allowOverride===!0&&fe!==null&&(Ft=fe),lt.layers.test(Te.layers)&&ps(lt,ee,Te,_t,Ft,At)}}function ps(D,ee,Te,fe,ge,dt){F!==null&&ge.isNodeMaterial&&F.setObject(D,ge),D.onBeforeRender(I,ee,Te,fe,ge,dt),D.modelViewMatrix.multiplyMatrices(Te.matrixWorldInverse,D.matrixWorld),D.normalMatrix.getNormalMatrix(D.modelViewMatrix),ge.onBeforeRender(I,ee,Te,fe,D,dt),ge.transparent===!0&&ge.side===Sn&&ge.forceSinglePass===!1?(ge.side=Qn,ge.needsUpdate=!0,I.renderBufferDirect(Te,ee,fe,ge,D,dt),ge.side=Bi,ge.needsUpdate=!0,I.renderBufferDirect(Te,ee,fe,ge,D,dt),ge.side=Sn):I.renderBufferDirect(Te,ee,fe,ge,D,dt),D.onAfterRender(I,ee,Te,fe,ge,dt)}function sr(D){let ee=0;for(let Te of D)Te.texture!==null&&ee++;return ee}function rr(D,ee,Te){ee.isScene!==!0&&(ee=Me);let fe=We.get(D),ge=R.state.lights,dt=R.state.shadowsArray,Mt=ge.state.version,lt=te.getParameters(D,ge.state,dt,ee,Te,R.state.lightProbeGridArray),_t=te.getProgramCacheKey(lt),At=fe.programs;fe.environment=D.isMeshStandardMaterial||D.isMeshLambertMaterial||D.isMeshPhongMaterial?ee.environment:null,fe.fog=ee.fog;let Ft=D.isMeshStandardMaterial||D.isMeshLambertMaterial&&!D.envMap||D.isMeshPhongMaterial&&!D.envMap;fe.envMap=H.get(D.envMap||fe.environment,Ft),fe.envMapRotation=fe.environment!==null&&D.envMap===null?ee.environmentRotation:D.envMapRotation,At===void 0&&(D.addEventListener("dispose",Gt),At=new Map,fe.programs=At,fe.programVariants=new Map);let Kt=At.get(_t);if(Kt!==void 0){if(fe.currentProgram===Kt&&fe.lightsStateVersion===Mt)return Ol(D,lt),Kt}else lt.uniforms=te.getUniforms(D),F!==null&&D.isNodeMaterial&&F.build(D,Te,lt),D.onBeforeCompile(lt,I),Kt=te.acquireProgram(lt,_t),At.set(_t,Kt),fe.uniforms=lt.uniforms;let wt=fe.uniforms;return(!D.isShaderMaterial&&!D.isRawShaderMaterial||D.clipping===!0)&&(wt.clippingPlanes=ue.uniform),Ol(D,lt),fe.needsLights=Su(D),fe.lightsStateVersion=Mt,fe.needsLights&&(wt.ambientLightColor.value=ge.state.ambient,wt.lightProbe.value=ge.state.probe,wt.sunLights.value=ge.state.sun,wt.sunLightShadows.value=ge.state.sunShadow,wt.directionalLights.value=ge.state.directional,wt.directionalLightShadows.value=ge.state.directionalShadow,wt.spotLights.value=ge.state.spot,wt.spotLightShadows.value=ge.state.spotShadow,wt.rectAreaLights.value=ge.state.rectArea,wt.ltc_1.value=ge.state.rectAreaLTC1,wt.ltc_2.value=ge.state.rectAreaLTC2,wt.pointLights.value=ge.state.point,wt.pointLightShadows.value=ge.state.pointShadow,wt.hemisphereLights.value=ge.state.hemi,wt.sunShadowMatrix.value=ge.state.sunShadowMatrix,wt.sunShadowCascade.value=ge.state.sunShadowCascade,wt.directionalShadowMatrix.value=ge.state.directionalShadowMatrix,wt.spotLightMatrix.value=ge.state.spotLightMatrix,wt.spotLightMap.value=ge.state.spotLightMap,wt.pointShadowMatrix.value=ge.state.pointShadowMatrix),fe.numLightProbeGrids=sr(R.state.lightProbeGridArray),fe.currentProgram=Kt,fe.uniformsList=null,Kt}function Mu(D,ee,Te,fe,ge){let dt=We.get(D),Mt=dt.currentProgram.id+","+fe+","+ge,lt=dt.programVariants.get(Mt);return lt===void 0?(lt=rr(D,ee,Te),dt.programVariants.set(Mt,lt)):(dt.currentProgram=lt,dt.uniformsList=null,dt.outputColorSpace=fe,dt.toneMapping=ge),lt}function Hl(D){if(D.uniformsList===null){let ee=D.currentProgram.getUniforms();D.uniformsList=Go.seqWithValue(ee.seq,D.uniforms)}return D.uniformsList}function Ol(D,ee){let Te=We.get(D);Te.outputColorSpace=ee.outputColorSpace,Te.batching=ee.batching,Te.batchingColor=ee.batchingColor,Te.instancing=ee.instancing,Te.instancingColor=ee.instancingColor,Te.instancingMorph=ee.instancingMorph,Te.skinning=ee.skinning,Te.morphTargets=ee.morphTargets,Te.morphNormals=ee.morphNormals,Te.morphColors=ee.morphColors,Te.morphTargetsCount=ee.morphTargetsCount,Te.numClippingPlanes=ee.numClippingPlanes,Te.numIntersection=ee.numClipIntersection,Te.vertexAlphas=ee.vertexAlphas,Te.vertexTangents=ee.vertexTangents,Te.toneMapping=ee.toneMapping}function Fl(D,ee,Te,fe,ge){ee.isScene!==!0&&(ee=Me),Ve.resetTextureUnits();let dt=ee.fog,Mt=fe.isMeshStandardMaterial||fe.isMeshLambertMaterial||fe.isMeshPhongMaterial?ee.environment:null,lt=ye===null?I.outputColorSpace:ye.isXRRenderTarget===!0?ye.texture.colorSpace:Xt.workingColorSpace,_t=fe.isMeshStandardMaterial||fe.isMeshLambertMaterial&&!fe.envMap||fe.isMeshPhongMaterial&&!fe.envMap,At=H.get(fe.envMap||Mt,_t),Ft=fe.vertexColors===!0&&!!Te.attributes.color&&Te.attributes.color.itemSize===4,Kt=!!Te.attributes.tangent&&(!!fe.normalMap||fe.anisotropy>0),wt=!!Te.morphAttributes.position,jt=!!Te.morphAttributes.normal,Rn=!!Te.morphAttributes.color,un=ls;fe.toneMapped&&(ye===null||ye.isXRRenderTarget===!0)&&(un=I.toneMapping);let hn=Te.morphAttributes.position||Te.morphAttributes.normal||Te.morphAttributes.color,Xn=hn!==void 0?hn.length:0,Et=We.get(fe),qn=R.state.lights;if(Ye===!0&&(it===!0||D!==me)){let yn=D===me&&fe.id===j;ue.setState(fe,D,yn)}let sn=!1,Li=!1;fe.version===Et.__version?Et.needsLights&&Et.lightsStateVersion!==qn.state.version||ge.isBatchedMesh&&Et.batching===!1||!ge.isBatchedMesh&&Et.batching===!0||ge.isBatchedMesh&&Et.batchingColor===!0&&ge._colorsTexture===null||ge.isBatchedMesh&&Et.batchingColor===!1&&ge._colorsTexture!==null||ge.isInstancedMesh&&Et.instancing===!1||!ge.isInstancedMesh&&Et.instancing===!0||ge.isSkinnedMesh&&Et.skinning===!1||!ge.isSkinnedMesh&&Et.skinning===!0||ge.isInstancedMesh&&Et.instancingColor===!0&&ge.instanceColor===null||ge.isInstancedMesh&&Et.instancingColor===!1&&ge.instanceColor!==null||ge.isInstancedMesh&&Et.instancingMorph===!0&&ge.morphTexture===null||ge.isInstancedMesh&&Et.instancingMorph===!1&&ge.morphTexture!==null||Et.envMap!==At||fe.fog===!0&&Et.fog!==dt||Et.numClippingPlanes!==void 0&&(Et.numClippingPlanes!==ue.numPlanes||Et.numIntersection!==ue.numIntersection)||Et.vertexAlphas!==Ft||Et.vertexTangents!==Kt||Et.morphTargets!==wt||Et.morphNormals!==jt||Et.morphColors!==Rn||Et.morphTargetsCount!==Xn||Et.numLightProbeGrids!==sr(R.state.lightProbeGridArray)?sn=!0:(Et.outputColorSpace!==lt||Et.toneMapping!==un)&&(Li=!0):(sn=!0,Et.__version=fe.version);let On=Et.currentProgram;(sn===!0||Li===!0)&&(On=Li===!0?Mu(fe,ee,ge,lt,un):rr(fe,ee,ge),F&&fe.isNodeMaterial&&F.onUpdateProgram(fe,On,Et));let Gr=!1,es=!1,Yn=!1,en=On.getUniforms(),Fn=Et.uniforms;if(Pe.useProgram(On.program)&&(Gr=!0,es=!0,Yn=!0),fe.id!==j&&(j=fe.id,es=!0),Gr||me!==D){Pe.buffers.depth.getReversed()&&D.reversedDepth!==!0&&(D._reversedDepth=!0,D.updateProjectionMatrix()),en.setValue(z,"projectionMatrix",D.projectionMatrix),en.setValue(z,"viewMatrix",D.matrixWorldInverse);let Ln=en.map.cameraPosition;Ln!==void 0&&Ln.setValue(z,Ct.setFromMatrixPosition(D.matrixWorld)),ht.logarithmicDepthBuffer&&en.setValue(z,"logDepthBufFC",2/(Math.log(D.far+1)/Math.LN2)),(fe.isMeshPhongMaterial||fe.isMeshToonMaterial||fe.isMeshLambertMaterial||fe.isMeshBasicMaterial||fe.isMeshStandardMaterial||fe.isShaderMaterial)&&en.setValue(z,"isOrthographic",D.isOrthographicCamera===!0),me!==D&&(me=D,es=!0,Yn=!0)}if(Et.needsLights&&(qn.state.sunShadowMap.length>0&&en.setValue(z,"sunShadowMap",qn.state.sunShadowMap,Ve),qn.state.directionalShadowMap.length>0&&en.setValue(z,"directionalShadowMap",qn.state.directionalShadowMap,Ve),qn.state.spotShadowMap.length>0&&en.setValue(z,"spotShadowMap",qn.state.spotShadowMap,Ve),qn.state.pointShadowMap.length>0&&en.setValue(z,"pointShadowMap",qn.state.pointShadowMap,Ve)),ge.isSkinnedMesh){en.setOptional(z,ge,"bindMatrix"),en.setOptional(z,ge,"bindMatrixInverse");let yn=ge.skeleton;yn&&(yn.boneTexture===null&&yn.computeBoneTexture(),en.setValue(z,"boneTexture",yn.boneTexture,Ve))}ge.isBatchedMesh&&(en.setOptional(z,ge,"batchingTexture"),en.setValue(z,"batchingTexture",ge._matricesTexture,Ve),en.setOptional(z,ge,"batchingIdTexture"),en.setValue(z,"batchingIdTexture",ge._indirectTexture,Ve),en.setOptional(z,ge,"batchingColorTexture"),ge._colorsTexture!==null&&en.setValue(z,"batchingColorTexture",ge._colorsTexture,Ve));let Mi=Te.morphAttributes;if((Mi.position!==void 0||Mi.normal!==void 0||Mi.color!==void 0)&&he.update(ge,Te,On),(es||Et.receiveShadow!==ge.receiveShadow)&&(Et.receiveShadow=ge.receiveShadow,en.setValue(z,"receiveShadow",ge.receiveShadow)),(fe.isMeshStandardMaterial||fe.isMeshLambertMaterial||fe.isMeshPhongMaterial)&&fe.envMap===null&&ee.environment!==null&&(Fn.envMapIntensity.value=ee.environmentIntensity),Fn.dfgLUT!==void 0&&(Fn.dfgLUT.value=ZM()),es){if(en.setValue(z,"toneMappingExposure",I.toneMappingExposure),Et.needsLights&&ea(Fn,Yn),dt&&fe.fog===!0&&we.refreshFogUniforms(Fn,dt),we.refreshMaterialUniforms(Fn,fe,Ie,$e,R.state.transmissionRenderTarget[D.id]),Et.needsLights&&Et.numLightProbeGrids>0){let yn=v,Ln=0;for(let Wi of R.state.lightProbeGridArray)Wi.texture!==null&&(yn.textures[Ln]=Wi.texture,yn.min[Ln]=Wi.boundingBox.min,yn.max[Ln]=Wi.boundingBox.max,yn.resolution[Ln]=Wi.resolution,Ln++);for(let Wi in yn)yn[Wi].length=Ln;Fn.probesSH.value=yn.textures,Fn.probesMin.value=yn.min,Fn.probesMax.value=yn.max,Fn.probesResolution.value=yn.resolution}Go.upload(z,Hl(Et),Fn,Ve)}if(fe.isShaderMaterial&&fe.uniformsNeedUpdate===!0&&(Go.upload(z,Hl(Et),Fn,Ve),fe.uniformsNeedUpdate=!1),fe.isSpriteMaterial&&en.setValue(z,"center",ge.center),en.setValue(z,"modelViewMatrix",ge.modelViewMatrix),en.setValue(z,"normalMatrix",ge.normalMatrix),en.setValue(z,"modelMatrix",ge.matrixWorld),fe.uniformsGroups!==void 0){let yn=fe.uniformsGroups;for(let Ln=0,Wi=yn.length;Ln<Wi;Ln++){let kl=yn[Ln];gt.update(kl,On),gt.bind(kl,On)}}return On}function ea(D,ee){D.ambientLightColor.needsUpdate=ee,D.lightProbe.needsUpdate=ee,D.sunLights.needsUpdate=ee,D.sunLightShadows.needsUpdate=ee,D.directionalLights.needsUpdate=ee,D.directionalLightShadows.needsUpdate=ee,D.pointLights.needsUpdate=ee,D.pointLightShadows.needsUpdate=ee,D.spotLights.needsUpdate=ee,D.spotLightShadows.needsUpdate=ee,D.rectAreaLights.needsUpdate=ee,D.hemisphereLights.needsUpdate=ee}function Su(D){return D.isMeshLambertMaterial||D.isMeshToonMaterial||D.isMeshPhongMaterial||D.isMeshStandardMaterial||D.isShadowMaterial||D.isShaderMaterial&&D.lights===!0}this.getActiveCubeFace=function(){return oe},this.getActiveMipmapLevel=function(){return Y},this.getRenderTarget=function(){return ye},this.setRenderTargetTextures=function(D,ee,Te){let fe=We.get(D);fe.__autoAllocateDepthBuffer=D.resolveDepthBuffer===!1,fe.__autoAllocateDepthBuffer===!1&&(fe.__useRenderToTexture=!1),We.get(D.texture).__webglTexture=ee,We.get(D.depthTexture).__webglTexture=fe.__autoAllocateDepthBuffer?void 0:Te,fe.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(D,ee){let Te=We.get(D);Te.__webglFramebuffer=ee,Te.__useDefaultFramebuffer=ee===void 0},this.setRenderTarget=function(D,ee=0,Te=0){ye=D,oe=ee,Y=Te;let fe=null,ge=!1,dt=!1;if(D){let lt=We.get(D);if(lt.__useDefaultFramebuffer!==void 0){Pe.bindFramebuffer(z.FRAMEBUFFER,lt.__webglFramebuffer),De.copy(D.viewport),Ke.copy(D.scissor),ot=D.scissorTest,Pe.viewport(De),Pe.scissor(Ke),Pe.setScissorTest(ot),j=-1;return}else if(lt.__webglFramebuffer===void 0)Ve.setupRenderTarget(D);else if(lt.__hasExternalTextures)Ve.rebindTextures(D,We.get(D.texture).__webglTexture,We.get(D.depthTexture).__webglTexture);else if(D.depthBuffer){let Ft=D.depthTexture;if(lt.__boundDepthTexture!==Ft){if(Ft!==null&&We.has(Ft)&&(D.width!==Ft.image.width||D.height!==Ft.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Ve.setupDepthRenderbuffer(D)}}let _t=D.texture;(_t.isData3DTexture||_t.isDataArrayTexture||_t.isCompressedArrayTexture)&&(dt=!0);let At=We.get(D).__webglFramebuffer;D.isWebGLCubeRenderTarget?(Array.isArray(At[ee])?fe=At[ee][Te]:fe=At[ee],ge=!0):D.samples>0&&Ve.useMultisampledRTT(D)===!1?fe=We.get(D).__webglMultisampledFramebuffer:Array.isArray(At)?fe=At[Te]:fe=At,De.copy(D.viewport),Ke.copy(D.scissor),ot=D.scissorTest}else De.copy(Ce).multiplyScalar(Ie).floor(),Ke.copy(ke).multiplyScalar(Ie).floor(),ot=ct;if(Te!==0&&(fe=G),Pe.bindFramebuffer(z.FRAMEBUFFER,fe)&&Pe.drawBuffers(D,fe),Pe.viewport(De),Pe.scissor(Ke),Pe.setScissorTest(ot),ge){let lt=We.get(D.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+ee,lt.__webglTexture,Te)}else if(dt){let lt=ee;for(let _t=0;_t<D.textures.length;_t++){let At=We.get(D.textures[_t]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+_t,At.__webglTexture,Te,lt)}}else if(D!==null&&Te!==0){let lt=We.get(D.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,lt.__webglTexture,Te)}j=-1};function ta(D){let ee=We.get(D);return(ee.__readFormat!==D.format||ee.__readType!==D.type)&&(ee.__readFormat=D.format,ee.__readType=D.type,ee.__formatReadable=ht.textureFormatReadable(D.format),ee.__typeReadable=ht.textureTypeReadable(D.type)),ee}this.readRenderTargetPixels=function(D,ee,Te,fe,ge,dt,Mt,lt=0){if(!(D&&D.isWebGLRenderTarget)){Ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let _t=We.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Mt!==void 0&&(_t=_t[Mt],Array.isArray(_t)&&(_t=_t[0])),_t){Pe.bindFramebuffer(z.FRAMEBUFFER,_t);try{let At=D.textures[lt],Ft=At.format,Kt=At.type;D.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+lt);let wt=ta(At);if(wt.__formatReadable===!1){Ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(wt.__typeReadable===!1){Ot("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}ee>=0&&ee<=D.width-fe&&Te>=0&&Te<=D.height-ge&&z.readPixels(ee,Te,fe,ge,Se.convert(Ft),Se.convert(Kt),dt)}finally{let At=ye!==null?We.get(ye).__webglFramebuffer:null;Pe.bindFramebuffer(z.FRAMEBUFFER,At)}}},this.readRenderTargetPixelsAsync=async function(D,ee,Te,fe,ge,dt,Mt,lt=0){if(!(D&&D.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let _t=We.get(D).__webglFramebuffer;if(D.isWebGLCubeRenderTarget&&Mt!==void 0&&(_t=_t[Mt],Array.isArray(_t)&&(_t=_t[0])),_t)if(ee>=0&&ee<=D.width-fe&&Te>=0&&Te<=D.height-ge){Pe.bindFramebuffer(z.FRAMEBUFFER,_t);let At=D.textures[lt],Ft=At.format,Kt=At.type;D.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+lt);let wt=ta(At);if(wt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(wt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let jt=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,jt),z.bufferData(z.PIXEL_PACK_BUFFER,dt.byteLength,z.STREAM_READ),z.readPixels(ee,Te,fe,ge,Se.convert(Ft),Se.convert(Kt),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null);let Rn=ye!==null?We.get(ye).__webglFramebuffer:null;Pe.bindFramebuffer(z.FRAMEBUFFER,Rn);let un=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await rm(z,un,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,jt),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,dt),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(jt),z.deleteSync(un),dt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(D,ee=null,Te=0){let fe=Math.pow(2,-Te),ge=Math.floor(D.image.width*fe),dt=Math.floor(D.image.height*fe),Mt=ee!==null?ee.x:0,lt=ee!==null?ee.y:0;Ve.setTexture2D(D,0),z.copyTexSubImage2D(z.TEXTURE_2D,Te,0,0,Mt,lt,ge,dt),Pe.unbindTexture()},this.copyTextureToTexture=function(D,ee,Te=null,fe=null,ge=0,dt=0){let Mt,lt,_t,At,Ft,Kt,wt,jt,Rn,un=D.isCompressedTexture?D.mipmaps[dt]:D.image;if(Te!==null)Mt=Te.max.x-Te.min.x,lt=Te.max.y-Te.min.y,_t=Te.isBox3?Te.max.z-Te.min.z:1,At=Te.min.x,Ft=Te.min.y,Kt=Te.isBox3?Te.min.z:0;else{let en=Math.pow(2,-ge);Mt=Math.floor(un.width*en),lt=Math.floor(un.height*en),D.isDataArrayTexture?_t=un.depth:D.isData3DTexture?_t=Math.floor(un.depth*en):_t=1,At=0,Ft=0,Kt=0}fe!==null?(wt=fe.x,jt=fe.y,Rn=fe.z):(wt=0,jt=0,Rn=0);let hn=Se.convert(ee.format),Xn=Se.convert(ee.type),Et;ee.isData3DTexture?(Ve.setTexture3D(ee,0),Et=z.TEXTURE_3D):ee.isDataArrayTexture||ee.isCompressedArrayTexture?(Ve.setTexture2DArray(ee,0),Et=z.TEXTURE_2D_ARRAY):(Ve.setTexture2D(ee,0),Et=z.TEXTURE_2D),Pe.activeTexture(z.TEXTURE0),Pe.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,ee.flipY),Pe.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,ee.premultiplyAlpha),Pe.pixelStorei(z.UNPACK_ALIGNMENT,ee.unpackAlignment);let qn=Pe.getParameter(z.UNPACK_ROW_LENGTH),sn=Pe.getParameter(z.UNPACK_IMAGE_HEIGHT),Li=Pe.getParameter(z.UNPACK_SKIP_PIXELS),On=Pe.getParameter(z.UNPACK_SKIP_ROWS),Gr=Pe.getParameter(z.UNPACK_SKIP_IMAGES);Pe.pixelStorei(z.UNPACK_ROW_LENGTH,un.width),Pe.pixelStorei(z.UNPACK_IMAGE_HEIGHT,un.height),Pe.pixelStorei(z.UNPACK_SKIP_PIXELS,At),Pe.pixelStorei(z.UNPACK_SKIP_ROWS,Ft),Pe.pixelStorei(z.UNPACK_SKIP_IMAGES,Kt);let es=D.isDataArrayTexture||D.isData3DTexture,Yn=ee.isDataArrayTexture||ee.isData3DTexture;if(D.isDepthTexture){let en=We.get(D),Fn=We.get(ee),Mi=We.get(en.__renderTarget),yn=We.get(Fn.__renderTarget);Pe.bindFramebuffer(z.READ_FRAMEBUFFER,Mi.__webglFramebuffer),Pe.bindFramebuffer(z.DRAW_FRAMEBUFFER,yn.__webglFramebuffer);for(let Ln=0;Ln<_t;Ln++)es&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,We.get(D).__webglTexture,ge,Kt+Ln),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,We.get(ee).__webglTexture,dt,Rn+Ln)),z.blitFramebuffer(At,Ft,At+Mt,Ft+lt,wt,jt,wt+Mt,jt+lt,z.DEPTH_BUFFER_BIT,z.NEAREST);Pe.bindFramebuffer(z.READ_FRAMEBUFFER,null),Pe.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(ge!==0||D.isRenderTargetTexture||We.has(D)){let en=We.get(D),Fn=We.get(ee);Pe.bindFramebuffer(z.READ_FRAMEBUFFER,O),Pe.bindFramebuffer(z.DRAW_FRAMEBUFFER,q);for(let Mi=0;Mi<_t;Mi++)es?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,en.__webglTexture,ge,Kt+Mi):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,en.__webglTexture,ge),Yn?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,Fn.__webglTexture,dt,Rn+Mi):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,Fn.__webglTexture,dt),ge!==0?z.blitFramebuffer(At,Ft,At+Mt,Ft+lt,wt,jt,wt+Mt,jt+lt,z.COLOR_BUFFER_BIT,z.NEAREST):Yn?z.copyTexSubImage3D(Et,dt,wt,jt,Rn+Mi,At,Ft,Mt,lt):z.copyTexSubImage2D(Et,dt,wt,jt,At,Ft,Mt,lt);Pe.bindFramebuffer(z.READ_FRAMEBUFFER,null),Pe.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else Yn?D.isDataTexture||D.isData3DTexture?z.texSubImage3D(Et,dt,wt,jt,Rn,Mt,lt,_t,hn,Xn,un.data):ee.isCompressedArrayTexture?z.compressedTexSubImage3D(Et,dt,wt,jt,Rn,Mt,lt,_t,hn,un.data):z.texSubImage3D(Et,dt,wt,jt,Rn,Mt,lt,_t,hn,Xn,un):D.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,dt,wt,jt,Mt,lt,hn,Xn,un.data):D.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,dt,wt,jt,un.width,un.height,hn,un.data):z.texSubImage2D(z.TEXTURE_2D,dt,wt,jt,Mt,lt,hn,Xn,un);Pe.pixelStorei(z.UNPACK_ROW_LENGTH,qn),Pe.pixelStorei(z.UNPACK_IMAGE_HEIGHT,sn),Pe.pixelStorei(z.UNPACK_SKIP_PIXELS,Li),Pe.pixelStorei(z.UNPACK_SKIP_ROWS,On),Pe.pixelStorei(z.UNPACK_SKIP_IMAGES,Gr),dt===0&&ee.generateMipmaps===!0&&ee.mipmapsAutoUpdate===!0&&z.generateMipmap(Et),Pe.unbindTexture()},this.initRenderTarget=function(D){We.get(D).__webglFramebuffer===void 0&&Ve.setupRenderTarget(D)},this.initTexture=function(D){D.isCubeTexture?Ve.setTextureCube(D,0):D.isData3DTexture?Ve.setTexture3D(D,0):D.isDataArrayTexture||D.isCompressedArrayTexture?Ve.setTexture2DArray(D,0):Ve.setTexture2D(D,0),Pe.unbindTexture()},this.resetState=function(){oe=0,Y=0,ye=null,Pe.reset(),je.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ui}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Xt._getDrawingBufferColorSpace(e),t.unpackColorSpace=Xt._getUnpackColorSpace()}};var Ym={type:"change"},of={type:"start"},jm={type:"end"},Zh=new ss,Km=new li,JM=Math.cos(70*bn.DEG2RAD),Vn=new U,vi=2*Math.PI,ln={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},rf=1e-6,Jh=class extends tl{constructor(e,t=null){super(e,t),this.state=ln.NONE,this.target=new U,this.cursor=new U,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:$s.ROTATE,MIDDLE:$s.DOLLY,RIGHT:$s.PAN},this.touches={ONE:Zs.ROTATE,TWO:Zs.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new U,this._lastQuaternion=new gn,this._lastTargetPosition=new U,this._quat=new gn().setFromUnitVectors(e.up,new U(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new No,this._sphericalDelta=new No,this._scale=1,this._panOffset=new U,this._rotateStart=new _e,this._rotateEnd=new _e,this._rotateDelta=new _e,this._panStart=new _e,this._panEnd=new _e,this._panDelta=new _e,this._dollyStart=new _e,this._dollyEnd=new _e,this._dollyDelta=new _e,this._dollyDirection=new U,this._mouse=new _e,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=eS.bind(this),this._onPointerDown=QM.bind(this),this._onPointerUp=tS.bind(this),this._onContextMenu=lS.bind(this),this._onMouseWheel=sS.bind(this),this._onKeyDown=rS.bind(this),this._onTouchStart=oS.bind(this),this._onTouchMove=aS.bind(this),this._onMouseDown=nS.bind(this),this._onMouseMove=iS.bind(this),this._interceptControlDown=cS.bind(this),this._interceptControlUp=hS.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=ln.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Ym),this.update(),this.state=ln.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;Vn.copy(t).sub(this.target),Vn.applyQuaternion(this._quat),this._spherical.setFromVector3(Vn),this.autoRotate&&this.state===ln.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,i=this.maxAzimuthAngle;isFinite(n)&&isFinite(i)&&(n<-Math.PI?n+=vi:n>Math.PI&&(n-=vi),i<-Math.PI?i+=vi:i>Math.PI&&(i-=vi),n<=i?this._spherical.theta=Math.max(n,Math.min(i,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+i)/2?Math.max(n,this._spherical.theta):Math.min(i,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(Vn.setFromSpherical(this._spherical),Vn.applyQuaternion(this._quatInverse),t.copy(this.target).add(Vn),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=Vn.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new U(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new U(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=Vn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(Zh.origin.copy(this.object.position),Zh.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(Zh.direction))<JM?this.object.lookAt(this.target):(Km.setFromNormalAndCoplanarPoint(this.object.up,this.target),Zh.intersectPlane(Km,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>rf||8*(1-this._lastQuaternion.dot(this.object.quaternion))>rf||this._lastTargetPosition.distanceToSquared(this.target)>rf?(this.dispatchEvent(Ym),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?vi/60*this.autoRotateSpeed*e:vi/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){Vn.setFromMatrixColumn(t,0),Vn.multiplyScalar(-e),this._panOffset.add(Vn)}_panUp(e,t){this.screenSpacePanning===!0?Vn.setFromMatrixColumn(t,1):(Vn.setFromMatrixColumn(t,0),Vn.crossVectors(this.object.up,Vn)),Vn.multiplyScalar(e),this._panOffset.add(Vn)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let i=this.object.position;Vn.copy(i).sub(this.target);let r=Vn.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),i=e-n.left,r=t-n.top,o=n.width,a=n.height;this._mouse.x=i/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(vi*this._rotateDelta.x/t.clientHeight),this._rotateUp(vi*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(vi*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-vi*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(vi*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-vi*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),i=.5*(e.pageY+t.y);this._rotateStart.set(n,i)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),i=.5*(e.pageY+t.y);this._panStart.set(n,i)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,i=e.pageY-t.y,r=Math.sqrt(n*n+i*i);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),i=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(i,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(vi*this._rotateDelta.x/t.clientHeight),this._rotateUp(vi*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),i=.5*(e.pageY+t.y);this._panEnd.set(n,i)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,i=e.pageY-t.y,r=Math.sqrt(n*n+i*i);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new _e,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function QM(s){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(s.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(s)&&(this._addPointer(s),s.pointerType==="touch"?this._onTouchStart(s):this._onMouseDown(s),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function eS(s){this.enabled!==!1&&(s.pointerType==="touch"?this._onTouchMove(s):this._onMouseMove(s))}function tS(s){switch(this._removePointer(s),this._pointers.length){case 0:this.domElement.releasePointerCapture(s.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(jm),this.state=ln.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function nS(s){let e;switch(s.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case $s.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(s),this.state=ln.DOLLY;break;case $s.ROTATE:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=ln.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=ln.ROTATE}break;case $s.PAN:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=ln.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=ln.PAN}break;default:this.state=ln.NONE}this.state!==ln.NONE&&this.dispatchEvent(of)}function iS(s){switch(this.state){case ln.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(s);break;case ln.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(s);break;case ln.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(s);break}}function sS(s){this.enabled===!1||this.enableZoom===!1||this.state!==ln.NONE||(s.preventDefault(),this.dispatchEvent(of),this._handleMouseWheel(this._customWheelEvent(s)),this.dispatchEvent(jm))}function rS(s){this.enabled!==!1&&this._handleKeyDown(s)}function oS(s){switch(this._trackPointer(s),this._pointers.length){case 1:switch(this.touches.ONE){case Zs.ROTATE:if(this.enableRotate===!1){this.state=ln.NONE;break}this._handleTouchStartRotate(s),this.state=ln.TOUCH_ROTATE;break;case Zs.PAN:if(this.enablePan===!1){this.state=ln.NONE;break}this._handleTouchStartPan(s),this.state=ln.TOUCH_PAN;break;default:this.state=ln.NONE}break;case 2:switch(this.touches.TWO){case Zs.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(s),this.state=ln.TOUCH_DOLLY_PAN;break;case Zs.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(s),this.state=ln.TOUCH_DOLLY_ROTATE;break;default:this.state=ln.NONE}break;default:this.state=ln.NONE}this.state!==ln.NONE&&this.dispatchEvent(of)}function aS(s){switch(this._trackPointer(s),this.state){case ln.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(s),this.update();break;case ln.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(s),this.update();break;case ln.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(s),this.update();break;case ln.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(s),this.update();break;default:this.state=ln.NONE}}function lS(s){this.enabled!==!1&&s.preventDefault()}function cS(s){s.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function hS(s){s.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function af(s,e=[]){return e.find(t=>t.id===s.id)||e.find(t=>t.kind===s.kind&&t.x===s.x&&t.y===s.y)}function lf(s,e,t){return e>=s.x&&t>=s.y&&e<s.x+(s.width||1)&&t<s.y+(s.depth||1)}var uS=20,bl=36,dS=1800,$m=new Set(["rotting_fist","dreadful_glare","necrotic","draining_swipe","healing_word","slash","arrow","firebolt","magic_missile","heal","generic","sorcerous_burst","life_drain","turn_undead","sacred_flame","guiding_bolt","divine_spark","cure_wounds","preserve_life","burning_hands","thunderwave","shatter","acid_splash","dragons_breath","chromatic_orb","ray_of_frost","scorching_ray","spiritual_weapon","buff","command","undead","touch","faerie_fire","see_invisibility","vicious_mockery","starry_wisp","poison_spray","ray_of_sickness","cutting_words"]),hf=new Set(["rotting_fist","dreadful_glare","necrotic","draining_swipe","healing_word","generic","life_drain","turn_undead","sacred_flame","guiding_bolt","divine_spark","cure_wounds","preserve_life","burning_hands","thunderwave","shatter","acid_splash","dragons_breath","chromatic_orb","ray_of_frost","scorching_ray","spiritual_weapon","buff","command","undead","touch","faerie_fire","see_invisibility","vicious_mockery","starry_wisp","poison_spray","ray_of_sickness","cutting_words"]),fS=new Set(["scorching_ray","ray_of_frost","chromatic_orb","dragons_breath","acid_splash","shatter","thunderwave","burning_hands","divine_spark","guiding_bolt","sacred_flame","generic","sorcerous_burst","vicious_mockery","starry_wisp","poison_spray","ray_of_sickness"]),Zm=new Set(["dragons_breath","acid_splash","shatter","thunderwave","burning_hands","preserve_life","turn_undead","magic_missile","scorching_ray","faerie_fire"]),Qh={fireball_burst:"#ff8b38",lightning:"#a8d7ff",ice_knife:"#8fe8ff",entangle:"#79d89e",fog_cloud:"#c4dfec",sleep:"#b2a1ff",lands_aid:"#b884eb",steam:"#c9ebe9",teleport:"#8bd5ff",wild_shape:"#e5c783"};for(let s of Object.keys(Qh))$m.add(s),hf.add(s),Zm.add(s);var cn={},pS={slash:"#fff0c1",arrow:"#f4dcb0",firebolt:"#ff842e",magic_missile:"#80eeff",heal:"#86f3ac",generic:"#e8e0c8",rotting_fist:"#d8b46a",dreadful_glare:"#ffbe3d",sorcerous_burst:"#c9a0ff",life_drain:"#9be07a",turn_undead:"#ffe9a0",touch:"#ffffff",necrotic:"#7d3fb8",draining_swipe:"#c9b8e8",undead:"#9bbf5a",command:"#e8d9a8",buff:"#ffffff",spiritual_weapon:"#bfe0ff",scorching_ray:"#ff842e",ray_of_frost:"#9fdcff",chromatic_orb:"#c9a0ff",dragons_breath:"#ff9a3c",acid_splash:"#b6f06a",shatter:"#c7b6ff",thunderwave:"#c7b6ff",burning_hands:"#ff842e",preserve_life:"#ffe7a3",healing_word:"#c9ffd9",cure_wounds:"#bfffd0",divine_spark:"#ffe9a0",guiding_bolt:"#fff2a8",sacred_flame:"#fff2a8",faerie_fire:"#cf80ff",see_invisibility:"#8cf5ff",vicious_mockery:"#ff7ec0",starry_wisp:"#fff2a8",poison_spray:"#8fd36a",ray_of_sickness:"#78d957",cutting_words:"#e496ff"},Jm={fire:"#ff842e",cold:"#9fdcff",lightning:"#fff08a",thunder:"#c7b6ff",acid:"#b6f06a",poison:"#8fd36a",necrotic:"#a07cd8",radiant:"#fff2a8",force:"#b9a4ff",psychic:"#ff9fe0",slashing:"#fff0c1",piercing:"#f4dcb0",bludgeoning:"#e8d8c0"},uf=new U(0,0,1),bt=bn.clamp;cn.sacred_flame=s=>{let{group:e,mat:t,mesh:n,geo:i,color:r,target:o,releaseAt:a,impactAt:l}=s,c=new tt;c.name="sacred-flame-column",e.add(c),c.position.set(o.x,0,o.z);let h=n(c,i.cylinder,t("#fff8d0",.85,!0),0,1.7,0,.12,3.4,.12);h.name="flame-core",n(c,i.cylinder,t(r,.32,!0),0,1.7,0,.3,3.4,.3).name="flame-glow";let u=[];for(let f=0;f<6;f++){let d=f*Math.PI/3,p=n(c,i.cone,t("#ffd877",.7,!0),Math.cos(d)*.2,.45,Math.sin(d)*.2,.09,.8,.09);p.name="flame-petal",p.userData.phase=d,u.push(p)}return(f,{elapsedImpact:d})=>{let p=bt((f-a)/Math.max(1,l-a),0,1);c.visible=f>=a&&d<520,c.position.y=(1-p)*(1-p)*3.4-.05;let x=d>0?1+Math.min(d/120,1)*.8-bt((d-150)/370,0,1)*1.6:1;c.scale.set(Math.max(.05,x),1,Math.max(.05,x)),u.forEach(g=>{g.scale.y=.8+.35*Math.sin(f*.03+g.userData.phase*3)})}};cn.guiding_bolt=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,color:a,releaseAt:l,impactAt:c,impact:h}=s,u=new tt;u.name="guiding-comet",e.add(u),n(u,i.sphere,t("#ffffff"),0,0,0,.15).name="comet-head",n(u,i.sphere,t(a,.55,!0),0,0,0,.3).name="comet-glow";let f=[];for(let m=0;m<8;m++){let y=n(e,i.sphere,t(m%2?"#ffe9a0":"#fff6cf",.7-m*.07,!0),0,0,0,.13-m*.012);y.name="comet-tail",f.push(y)}let d=new tt;d.name="guiding-mark",h.add(d);let p=n(d,s.own(new Lt(.42,.03,6,32)),t("#ffd75e",.95,!0),0,-.55,0);p.rotation.x=-Math.PI/2;let x=n(d,s.own(new fn(1)),t("#ffe27a",.95,!0),0,1.05,0,.1,.18,.1),g=m=>{let y=new U().lerpVectors(r,o,bt(m,0,1));return y.y+=Math.sin(bt(m,0,1)*Math.PI)*.35,y};return(m,{elapsedImpact:y})=>{let M=(m-l)/Math.max(1,c-l);u.visible=M>=0&&M<1,u.position.copy(g(M)),u.children[1].scale.setScalar(.3+.05*Math.sin(m*.05)),f.forEach((v,C)=>{v.visible=M>=0&&M<1.15,v.position.copy(g(M-(C+1)*.045))}),p.rotation.z=y*.004,x.rotation.y=y*.006,x.position.y=1.05+.06*Math.sin(y*.008)}};cn.divine_spark=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,direction:a,color:l,event:c,releaseAt:h,impactAt:u,span:f}=s,d=1+bt((2.5-f)/2.5,0,1),x=c.outcome==="heal"?"#9bffb8":l,g=n(e,i.cylinder,t(x,.7,!0),0,0,0,.07,.01,.07);g.name="spark-beam";let m=n(e,i.cylinder,t("#ffffff",.9,!0),0,0,0,.025,.01,.025);m.name="spark-core",g.quaternion.setFromUnitVectors(new U(0,1,0),a),m.quaternion.copy(g.quaternion);let y=new U().crossVectors(a,new U(0,1,0)).normalize(),M=new U().crossVectors(y,a).normalize(),v=[];for(let S=0;S<9;S++){let A=n(e,i.sphere,t(S%2?"#ffffff":x,.9,!0),0,0,0,.055);A.name="spark-helix",A.userData.phase=S/9,v.push(A)}let C=n(e,i.sphere,t(x,.6,!0),r.x,r.y,r.z,.22);C.name="spark-source";let R=new U;return(S,{phase:A})=>{let k=bt((S-h)/Math.max(1,u-h),0,1),I=S>=h;for(let F of[g,m,C])F.visible=I;let B=Math.max(.01,f*k);for(let F of[g,m])F.scale.y=B,F.position.copy(r).addScaledVector(a,B/2);g.scale.x=g.scale.z=.07*d*(1+.25*Math.sin(S*.04))*(1-A*.8),C.scale.setScalar(.22*d*(1+.3*Math.sin(S*.05))*(1-A*.7)),v.forEach(F=>{let G=((S-h)/600+F.userData.phase)%1;F.visible=I&&G*f<=B;let O=G*9+S*.012+F.userData.phase*6,q=.2*d*Math.sin(Math.PI*G);R.copy(r).addScaledVector(a,G*f).addScaledVector(y,Math.cos(O)*q).addScaledVector(M,Math.sin(O)*q),F.position.copy(R)})}};cn.cure_wounds=s=>{let{group:e,mat:t,mesh:n,geo:i,target:r,impactAt:o}=s,a=1+.8*bt((2.5-s.span)/2.5,0,1),l=new tt;l.name="cure-aura",e.add(l),l.position.set(r.x,0,r.z),n(l,i.cylinder,t("#bfffd0",.28,!0),0,.9,0,.42,1.8,.42).name="cure-pillar";let c=[];for(let h=0;h<3;h++){let u=new tt;u.name="cure-cross",l.add(u),n(u,i.box,t("#f2ffd8",.95,!0),0,0,0,.14,.04,.04),n(u,i.box,t("#f2ffd8",.95,!0),0,0,0,.04,.14,.04),u.userData.phase=h*2.1,c.push(u)}return h=>{let u=h-o+400;l.visible=u>=0;let f=bt(u/1100,0,1);l.children[0].scale.set(.42*a*(.6+f*.4),1.8*a,.42*a*(.6+f*.4)),c.forEach(d=>{let p=u*.005+d.userData.phase;d.position.set(Math.cos(p)*.38*a,.15+f*1.4*a*((d.userData.phase/2.1+1)/3),Math.sin(p)*.38*a),d.scale.setScalar(a),d.rotation.y=-p})}};cn.healing_word=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,releaseAt:a,impactAt:l,own:c}=s,h=bt((2.5-s.span)/2.5,0,1),u=1+h,f=[];for(let g=0;g<12;g++){let m=n(e,i.sphere,t(g%3?"#c9ffd9":"#ffffff",.9,!0),0,0,0,.06*u);m.name="word-mote",m.userData.phase=g/12,f.push(m)}let d=c(new Lt(1,.025,6,40)),p=[0,1].map(g=>{let m=n(e,d,t("#dfffe8",.8,!0),r.x,r.y,r.z,.2);return m.name="word-ring",m.userData.delay=g*160,m}),x=new U;return g=>{let m=bt((g-a)/Math.max(1,l-a),0,1.2);f.forEach(y=>{let M=bt(m-y.userData.phase*.35,0,1);y.visible=g>=a&&M>0&&M<1,x.lerpVectors(r,o,M),x.y+=Math.sin(M*Math.PI)*(.55+h*.9)+.08*Math.sin(g*.02+y.userData.phase*9),y.position.copy(x)}),p.forEach(y=>{let M=bt((g-a-y.userData.delay)/500,0,1);y.visible=M>0&&M<1,y.rotation.x=Math.PI/2,y.scale.setScalar((.2+M*.8)*u)})}};cn.preserve_life=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,releaseAt:a,impactAt:l,first:c,own:h}=s,u=[];for(let p=0;p<10;p++){let x=n(e,i.sphere,t(p%2?"#ffe7a3":"#fff9e0",.9,!0),0,0,0,.07);x.name="preserve-mote",x.userData.phase=p/10,u.push(x)}let f=null;if(c){f=new tt,f.name="preserve-seal",e.add(f),f.position.set(r.x,.1,r.z);let p=h(new Lt(1,.03,6,48)),x=n(f,p,t("#ffe7a3",.9,!0),0,0,0);x.rotation.x=-Math.PI/2;let g=n(f,p,t("#fff4cf",.9,!0),0,.01,0,.55,.55,.55);g.rotation.x=-Math.PI/2;for(let m=0;m<6;m++){let y=n(f,i.box,t("#fff4cf",.85,!0),0,.02,0,.03,.01,1.1);y.rotation.y=m*Math.PI/6}}let d=new U;return p=>{let x=bt((p-a)/Math.max(1,l-a),0,1.3);if(f){let g=bt((p-a+150)/900,0,1);f.visible=g>0&&g<1,f.scale.setScalar(1.1+g*1.1),f.rotation.y=p*.004}u.forEach(g=>{let m=bt(x-g.userData.phase*.4,0,1);g.visible=p>=a&&m>0&&m<1,d.lerpVectors(r,o,m),d.y+=Math.sin(m*Math.PI)*.45+.1*Math.sin(p*.015+g.userData.phase*12),g.position.copy(d)})}};function Qm(s,e){let{group:t,mat:n,mesh:i,geo:r,source:o,area:a,releaseAt:l}=s;if(!a)return null;let c=a.cells.map(([u,f])=>{let d=new tt;return d.name=e.name,d.position.set(u,0,f),t.add(d),i(d,r.cone,n(e.edge,.75,!0),0,e.height/2,0,e.width,e.height,e.width),i(d,r.cone,n(e.core,.9,!0),0,e.height*.35,0,e.width*.55,e.height*.7,e.width*.55),{g:d,d:Math.hypot(u-o.x,f-o.z),seed:Math.abs(Math.sin(u*12.9898+f*78.233)*43758.5453)%1}}),h=i(t,r.sphere,n(e.core,.8,!0),o.x,o.y,o.z,.22);return h.name=e.name+"-hand",u=>{for(let f of c){let d=l+f.d*e.speed,p=bt((u-d)/260,0,1),x=bt((u-d-e.burn)/320,0,1);f.g.visible=p>0&&x<1;let g=p*(1-x),m=1+.25*Math.sin(u*.03+f.seed*20);f.g.scale.set(g,g*m,g),f.g.rotation.y=u*.002+f.seed*6}h.visible=u>=l-100&&u<l+450,h.scale.setScalar(.22*(1+.3*Math.sin(u*.06)))}}cn.burning_hands=s=>Qm(s,{name:"burning-flame",edge:"#ff8a2a",core:"#ffe27a",height:.95,width:.3,speed:55,burn:300});cn.faerie_fire=s=>{let{group:e,mat:t,mesh:n,geo:i,area:r,releaseAt:o,own:a}=s;if(!r)return null;let l=a(new fn(1)),c=r.cells.map(([h,u],f)=>{let d=n(e,i.box,t(f%2?"#cf80ff":"#80e8ff",0,!0),h,.08,u,.92,.05,.92);d.name="faerie-tile";let p=n(e,l,t(f%2?"#f0c4ff":"#b8f8ff",.9,!0),h,.25,u,.07,.13,.07);return p.name="faerie-mote",{pad:d,mote:p,seed:f*1.37%6.28}});return h=>{let u=bt((h-o)/760,0,1);for(let f of c)f.pad.visible=f.mote.visible=u>0&&u<1,f.pad.material.opacity=Math.sin(u*Math.PI)*.48,f.mote.position.y=.2+u*1.2+.08*Math.sin(h*.02+f.seed),f.mote.rotation.y=h*.008+f.seed}};var eg=(s,e)=>t=>{let{group:n,mat:i,mesh:r,source:o,target:a,releaseAt:l,impactAt:c,own:h}=t,u=h(new Lt(.28,.03,6,28)),f=Array.from({length:e},(g,m)=>{let y=r(n,u,i(m%2?"#ffffff":s,.9,!0),o.x,o.y,o.z,.6);return y.userData.delay=m*90,y}),d=a.clone().sub(o).normalize(),p=new gn().setFromUnitVectors(uf,d),x=new U;return g=>{f.forEach(m=>{let y=bt((g-l-m.userData.delay)/Math.max(1,c-l),0,1);m.visible=y>0&&y<1,x.lerpVectors(o,a,y),m.position.copy(x),m.quaternion.copy(p),m.scale.setScalar(.55+y*1.15)})}};cn.vicious_mockery=eg("#ff7ec0",4);cn.cutting_words=eg("#e496ff",3);cn.starry_wisp=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,releaseAt:a,impactAt:l,own:c}=s,h=n(e,c(new fn(1)),t("#fff8c4",.95,!0),r.x,r.y,r.z,.14),u=Array.from({length:6},(d,p)=>n(e,i.sphere,t(p%2?"#b8f0ff":"#ffe994",.8-p*.1,!0),0,0,0,.08-p*.01)),f=d=>{let p=new U().lerpVectors(r,o,bt(d,0,1));return p.y+=Math.sin(bt(d,0,1)*Math.PI)*.32,p};return d=>{let p=(d-a)/Math.max(1,l-a);h.visible=p>=0&&p<1,h.position.copy(f(p)),h.rotation.set(d*.015,d*.02,0),u.forEach((x,g)=>{x.visible=p>=0&&p<1.1,x.position.copy(f(p-(g+1)*.05))})}};var tg=s=>e=>{let{group:t,mat:n,mesh:i,geo:r,source:o,target:a,releaseAt:l,impactAt:c}=e,h=Array.from({length:8},(f,d)=>{let p=i(t,r.sphere,n(d%2?s:"#c4ff9e",.78,!0),o.x,o.y,o.z,.11);return p.userData.phase=d/8,p}),u=new U;return f=>{let d=bt((f-l)/Math.max(1,c-l),0,1.2);h.forEach(p=>{let x=bt(d-p.userData.phase*.35,0,1);p.visible=f>=l&&x>0&&x<1,u.lerpVectors(o,a,x),u.y+=Math.sin(x*Math.PI)*.25+Math.cos(f*.02+p.userData.phase*10)*.07,p.position.copy(u),p.scale.setScalar(.09+x*.12)})}};cn.poison_spray=tg("#8fd36a");cn.ray_of_sickness=tg("#70d94c");cn.thunderwave=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,direction:a,color:l,event:c,area:h,releaseAt:u}=s,f=[];if(h){let d=h.aim[0]-o.x,p=h.aim[1]-o.z,x=Math.abs(d)>=Math.abs(p)?new U(Math.sign(d)||1,0,0):new U(0,0,Math.sign(p)||1),g=h.cells.map(([M,v])=>{let C=i(e,r.box,n("#c7b6ff",0,!0),M,.07,v,.92,.05,.92);return C.name="thunder-tile",{item:C,d:Math.abs((M-o.x)*x.x+(v-o.z)*x.z)}}),m=i(e,r.box,n("#ffffff",.85,!0),0,.5,0,x.x?.12:3,1,x.x?3:.12);m.name="thunder-front";let y=i(e,s.own(new Lt(1,.03,6,40)),n("#e9e0ff",.8,!0),o.x,.12,o.z,.3,.3,.3);y.name="thunder-ring",y.rotation.x=-Math.PI/2,f.push(M=>{let v=bt((M-u)/450,0,1);m.visible=v>0&&v<1,m.position.set(o.x+x.x*(.6+v*3),.5,o.z+x.z*(.6+v*3)),m.material.opacity=.85*(1-v*.7),y.visible=v>0&&v<1,y.scale.setScalar(.3+v*2.2),y.material.opacity=.8*(1-v);for(let{item:C,d:R}of g){let S=bt((M-u-R*120)/520,0,1);C.visible=S>0&&S<1,C.material.opacity=Math.sin(S*Math.PI)*.55}})}if(c.outcome==="hit"){let d=new tt;d.name="thunder-push",t.add(d);let p=a.clone();p.y=0,p.normalize();for(let x=0;x<3;x++){let g=i(d,r.cone,n("#e9e0ff",.9,!0),0,.45,0,.16,.3,.1);g.name="thunder-chevron",g.quaternion.setFromUnitVectors(new U(0,1,0),p),g.userData.i=x}f.push((x,{elapsedImpact:g})=>{d.children.forEach(m=>{let y=bt(g/600-m.userData.i*.18,0,1);m.position.set(p.x*(.3+y*.9),.4+m.userData.i*.08,p.z*(.3+y*.9)),m.visible=g>0&&y<1})})}return f.length?(d,p)=>f.forEach(x=>x(d,p)):null};cn.shatter=s=>{let{group:e,mat:t,mesh:n,geo:i,area:r,releaseAt:o,impactAt:a,own:l}=s;if(!r)return null;let[c,h]=r.aim,u=Math.max(...r.cells.map(([M,v])=>Math.hypot(M-c,v-h)))+.6,f=new tt;f.name="shatter-burst",f.position.set(c,0,h),e.add(f);let d=l(new Lt(1,.035,6,48)),p=n(f,d,t("#e1d8ff",.9,!0),0,.12,0);p.rotation.x=-Math.PI/2,p.name="shatter-wave";let x=n(f,i.sphere,t("#c7b6ff",.22,!0),0,0,0);x.name="shatter-dome";let g=[];for(let M=0;M<9;M++){let v=M*Math.PI*2/9+.2,C=n(f,i.box,t("#f4f0ff",.9,!0),0,.08,0,.04,.02,1);C.name="shatter-crack",C.userData={a:v,len:u*(.7+.3*Math.abs(Math.sin(M*2.3)))},g.push(C)}let m=l(new fn(1)),y=[];for(let M=0;M<14;M++){let v=M*2.4,C=n(f,m,t(M%2?"#ffffff":"#c7b6ff",.9,!0),0,0,0,.06,.12,.04);C.name="shatter-shard",C.userData={vx:Math.cos(v)*(.5+M%4*.3),vz:Math.sin(v)*(.5+M%4*.3),vy:2.2+M%3*.8},y.push(C)}return M=>{let v=bt((M-o)/520,0,1),C=Math.max(0,M-o);p.visible=x.visible=v>0&&v<1,p.scale.setScalar(.2+v*u),p.material.opacity=.9*(1-v),x.scale.setScalar(.2+v*u),x.scale.y*=.55,x.material.opacity=.22*(1-v);for(let R of g){let S=R.userData.len*bt(v*1.6,0,1);R.visible=C>0,R.scale.z=Math.max(.01,S),R.rotation.y=Math.PI/2-R.userData.a,R.position.set(Math.cos(R.userData.a)*S/2,.08,Math.sin(R.userData.a)*S/2)}for(let R of y){let S=C/1e3,{vx:A,vz:k,vy:I}=R.userData;R.visible=C>0&&S<.9,R.position.set(A*S,Math.max(0,I*S-4.2*S*S),k*S),R.rotation.set(S*9,S*7,0)}}};cn.acid_splash=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,area:o,releaseAt:a,impactAt:l,own:c}=s;if(!o)return null;let[h,u]=o.aim,f=new U(h,.3,u),d=new tt;d.name="acid-glob",e.add(d),n(d,i.sphere,t("#9be03c",.9),0,0,0,.17).name="acid-core",n(d,i.sphere,t("#d6ff7a",.45,!0),0,0,0,.3);let p=n(e,c(new Mo(1,28)),t("#8fd62e",.7),h,.075,u,.1,.1,.1);p.rotation.x=-Math.PI/2,p.name="acid-puddle";let x=[];for(let y=0;y<12;y++){let M=y*2.4,v=n(e,i.sphere,t(y%2?"#b6f06a":"#e6ffaa",.9),h,.2,u,.06);v.name="acid-drop",v.userData={vx:Math.cos(M)*(.6+y%4*.3),vz:Math.sin(M)*(.6+y%4*.3),vy:1.8+y%3*.5},x.push(v)}let g=[];for(let y=0;y<6;y++){let M=n(e,i.sphere,t("#d6ff7a",.6,!0),h+Math.cos(y*2.1)*.5,.1,u+Math.sin(y*2.1)*.5,.07);M.name="acid-bubble",M.userData.phase=y,g.push(M)}let m=new U;return y=>{let M=bt((y-a)/Math.max(1,l-a),0,1),v=y-l;d.visible=y>=a&&M<1,m.lerpVectors(r,f,M),m.y+=Math.sin(M*Math.PI)*.8,d.position.copy(m);let C=bt(v/350,0,1);p.visible=v>=0,p.scale.setScalar(.1+C*1.5);for(let R of x){let S=v/1e3,{vx:A,vz:k,vy:I}=R.userData;R.visible=v>=0&&S<.7,R.position.set(h+A*S,Math.max(.08,.2+I*S-4.4*S*S),u+k*S)}for(let R of g){let S=bt((v-200-R.userData.phase*90)/600,0,1);R.visible=S>0&&S<1,R.position.y=.1+S*.6,R.scale.setScalar(.07*(1+S*.8))}}};cn.dragons_breath=s=>{let{event:e,group:t,mat:n,mesh:i,geo:r,target:o,own:a,impactAt:l}=s;if(e.text){let h="#ffb347",u=new tt;u.name="breath-scales",t.add(u),u.position.set(o.x,0,o.z);let f=a(new fn(1)),d=[];for(let p=0;p<10;p++){let x=i(u,f,n(p%2?h:"#fff0c8",.9,!0),0,.2,0,.07,.11,.03);x.name="breath-scale",x.userData.phase=p/10*Math.PI*2,d.push(x)}return i(u,r.cylinder,n(h,.22,!0),0,.8,0,.5,1.6,.5).name="breath-glow",p=>{let x=bt((p-l+300)/1200,0,1);u.visible=x>0&&x<1,d.forEach(g=>{let m=g.userData.phase+p*.006,y=(x*1.4+g.userData.phase/8)%1.5;g.position.set(Math.cos(m)*.45,.1+y,Math.sin(m)*.45),g.rotation.y=-m})}}let c=Jm[e.damage_type]||"#ff9a3c";return Qm(s,{name:"breath-flame",edge:c,core:"#fff4d8",height:1.25,width:.4,speed:45,burn:380})};var cf=s=>[[0,.62,-.62,.62,-.62][s%5],1.08+s%5*.4];cn.chromatic_orb=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,color:a,releaseAt:l,impactAt:c,own:h}=s,u=new tt;u.name="chromatic-orb",e.add(u),n(u,i.sphere,t("#ffffff"),0,0,0,.14).name="orb-core",n(u,i.sphere,t(a,.6,!0),0,0,0,.3).name="orb-shell";let f=h(new Lt(1,.05,6,28)),d=n(u,f,t("#ffffff",.9,!0),0,0,0,.36);d.name="orb-ring";let p=n(u,f,t(a,.9,!0),0,0,0,.36);p.name="orb-ring";let x=[];for(let m=0;m<7;m++){let y=n(e,i.sphere,t(a,.65-m*.08,!0),0,0,0,.16-m*.017);y.name="orb-tail",x.push(y)}let g=m=>{let y=new U().lerpVectors(r,o,bt(m,0,1));return y.y+=Math.sin(bt(m,0,1)*Math.PI)*.3,y};return m=>{let y=(m-l)/Math.max(1,c-l);u.visible=y>=0&&y<1,u.position.copy(g(y)),d.rotation.set(m*.012,m*.007,0),p.rotation.set(m*-.009,0,m*.011),x.forEach((M,v)=>{M.visible=y>=0&&y<1.12,M.position.copy(g(y-(v+1)*.05))})}};cn.ray_of_frost=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,event:c,releaseAt:h,impactAt:u,span:f,own:d}=s,p=i(e,r.cylinder,n("#8fd8ff",.7,!0),0,0,0,.06,.01,.06);p.name="frost-beam";let x=i(e,r.cylinder,n("#ffffff",.95,!0),0,0,0,.022,.01,.022);p.quaternion.setFromUnitVectors(new U(0,1,0),l),x.quaternion.copy(p.quaternion);let g=d(new fn(1)),m=[];for(let M=0;M<10;M++){let v=i(e,g,n(M%2?"#e6f7ff":"#9fdcff",.9,!0),0,0,0,.045,.1,.045);v.name="frost-shard",v.userData.phase=M/10,m.push(v)}let y=[];if(c.outcome==="hit")for(let M=0;M<7;M++){let v=M*Math.PI*2/7,C=i(t,r.cone,n("#c9eeff",.85,!0),Math.cos(v)*.4,-.6,Math.sin(v)*.4,.07,.45,.07);C.name="frost-crystal",C.userData.a=v,C.rotation.z=Math.cos(v)*.3,C.rotation.x=Math.sin(v)*.3,y.push(C)}return(M,{elapsedImpact:v})=>{let C=bt((M-h)/Math.max(1,u-h),0,1),R=Math.max(.01,f*C),S=M>=h;for(let A of[p,x])A.visible=S,A.scale.y=R,A.position.copy(o).addScaledVector(l,R/2);p.scale.x=p.scale.z=.06*(1+.3*Math.sin(M*.05)),m.forEach(A=>{let k=((M-h)/450+A.userData.phase)%1;A.visible=S&&k*f<=R,A.position.copy(o).addScaledVector(l,k*f),A.position.y+=Math.sin(k*9+A.userData.phase*20)*.12,A.rotation.set(k*8,k*5,0)}),y.forEach(A=>{let k=bt(v/220,0,1);A.scale.set(.07*k,.45*k,.07*k),A.position.y=-.6+.22*k})}};cn.scorching_ray=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,lane:c,releaseAt:h,impactAt:u,span:f,own:d}=s,p=new U().crossVectors(l,new U(0,1,0)).normalize(),x=o.clone().addScaledVector(p,(c-1)*.18);x.y+=c*.06;let g=new tt;g.name="scorch-lance",e.add(g);let m=i(g,r.cylinder,n("#ff7a1c",.9,!0),0,0,0,.07,.8,.07);m.rotation.x=Math.PI/2;let y=i(g,r.cylinder,n("#fff4c2",1,!0),0,0,0,.032,.8,.032);y.rotation.x=Math.PI/2;let M=i(g,r.sphere,n("#fff0a0",.9,!0),0,0,.4,.12);g.quaternion.setFromUnitVectors(new U(0,0,1),a.clone().sub(x).normalize());let v=[];for(let S=0;S<8;S++){let A=i(e,r.sphere,n(S%2?"#ffb347":"#ff6a1a",.8,!0),0,0,0,.05);A.name="scorch-spark",A.userData.phase=S,v.push(A)}let C=i(t,d(new Mo(1,20)),n("#2a1a10",.7),0,-.84,0,.45,.45,.45);C.rotation.x=-Math.PI/2,C.name="scorch-mark";let R=new U;return(S,{elapsedImpact:A})=>{let k=bt((S-h)/Math.max(1,u-h),0,1);g.visible=S>=h&&k<1,g.position.lerpVectors(x,a,k),v.forEach(I=>{let B=bt(k-(I.userData.phase+1)*.04,0,1);I.visible=S>=h&&k<1.15&&B>0,R.lerpVectors(x,a,B),R.y+=Math.sin(S*.05+I.userData.phase*2)*.07,I.position.copy(R)}),C.visible=A>=0,C.scale.setScalar(.2+bt(A/200,0,1)*.3)}};cn.spiritual_weapon=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,releaseAt:l,impactAt:c,own:h}=s,u=new tt;u.name="spirit-hammer",e.add(u),i(u,r.cylinder,n("#cfe8ff",.9,!0),0,0,0,.04,.5,.04).name="spirit-haft",i(u,r.box,n("#9fd0ff",.85,!0),0,.3,0,.26,.17,.17).name="spirit-head",i(u,r.sphere,n("#e6f4ff",.35,!0),0,.15,0,.42);let f=i(t,h(new Lt(1,.03,6,40)),n("#bfe0ff",.85,!0),0,-.78,0,.3,.3,.3);f.rotation.x=-Math.PI/2,f.name="spirit-ring";let d=i(t,r.box,n("#e6f4ff",.8,!0),0,-.82,0,.7,.02,.05);d.name="spirit-crack";let p=new U;return(x,{elapsedImpact:g})=>{let m=bt((x-l)/Math.max(1,c-l),0,1);u.visible=x>=l-150&&g<180,p.lerpVectors(o,a,m),p.y+=Math.sin(m*Math.PI)*.9+(m<.15?m*3:0),u.position.copy(p),u.rotation.set(0,0,-.4-m*1.9);let y=bt(g/400,0,1);f.visible=g>=0,f.scale.setScalar(.3+y*.9),d.visible=g>=0,d.scale.set(.7+y*.8,1,1),d.rotation.y=.6}};var mS={bless:{c:"#ffe27a",motes:1},aid:{c:"#8dffa8",crosses:1},shield_of_faith:{c:"#7fb8ff",dome:1},sanctuary:{c:"#f4f0ff",dome:1,motes:1},protection_from_evil_and_good:{c:"#fff0b0",sigil:1},blur:{c:"#bcd8ff",ghosts:1},mirror_image:{c:"#79e6ff",ghosts:1,runes:1},mage_armor:{c:"#65d6ff",dome:1,sigil:1},dodge:{c:"#d8e8f2",sigil:1},dash:{c:"#ffd98a",rings:1},redirect_attack:{c:"#ff9f5a",rings:1},innate_sorcery:{c:"#ff7a3c",flames:1},metamagic:{c:"#d6a8ff",runes:1},action_surge:{c:"#ffe9a0",ghosts:1,flames:1},lesser_restoration:{c:"#b8ffd8",motes:1,crosses:1},command:{c:"#e8d9a8",rings:1},rage:{c:"#ff3b2e",flames:1,rings:1},extend_rage:{c:"#ff3b2e",flames:1},reckless_attack:{c:"#ff9a3c",rings:1}};cn.buff=s=>{let{event:e,group:t,mat:n,mesh:i,geo:r,target:o,impactAt:a,own:l}=s,c=mS[e.variant]||{c:"#ffffff",motes:1},h=new tt;h.name=`buff-${e.variant}`,t.add(h),h.position.set(o.x,0,o.z);let u=l(new Lt(1,.03,6,40)),f=i(h,u,n(c.c,.9,!0),0,.1,0,.3,.3,.3);f.rotation.x=-Math.PI/2,f.name="buff-ring";let d=[],p=(x,g,m={})=>(x.name=`buff-${g}`,Object.assign(x.userData,m),d.push({item:x,kind:g}),x);if(c.motes)for(let x=0;x<10;x++)p(i(h,r.sphere,n(x%2?c.c:"#ffffff",.9,!0),0,0,0,.05),"mote",{phase:x/10});if(c.dome&&p(i(h,r.sphere,n(c.c,.25,!0),0,.6,0,.62,.78,.62),"dome"),c.sigil){let x=new tt;h.add(x),x.position.y=.06,i(x,u,n(c.c,.95,!0),0,0,0,.55,.55,.55).rotation.x=-Math.PI/2;for(let g=0;g<6;g++)i(x,r.box,n("#ffffff",.85,!0),0,0,0,.03,.01,1).rotation.y=g*Math.PI/6;p(x,"sigil")}if(c.crosses)for(let x=0;x<3;x++){let g=new tt;h.add(g),i(g,r.box,n(c.c,.95,!0),0,0,0,.14,.04,.04),i(g,r.box,n(c.c,.95,!0),0,0,0,.04,.14,.04),p(g,"cross",{phase:x*2.1})}if(c.ghosts)for(let x=0;x<3;x++)p(i(h,r.sphere,n(c.c,.3,!0),0,.6,0,.2,.42,.2),"ghost",{phase:x*2.1});if(c.flames)for(let x=0;x<8;x++)p(i(h,r.cone,n(x%2?"#ffb347":c.c,.85,!0),0,.3,0,.07,.5,.07),"flame",{phase:x/8*Math.PI*2});if(c.runes){let x=l(new fn(1));for(let g=0;g<6;g++)p(i(h,x,n(g%2?"#ffffff":c.c,.95,!0),0,0,0,.06,.1,.03),"rune",{phase:g/6*Math.PI*2})}if(c.rings)for(let x=0;x<3;x++)p(i(h,u,n(c.c,.9,!0),0,.8,0,.2,.2,.2),"word",{phase:x*.25});return x=>{let g=bt((x-a+250)/1100,0,1);h.visible=g>0&&g<1,f.scale.setScalar(.3+g*.75);for(let{item:m,kind:y}of d){let M=m.userData,v=x*.006+(M.phase||0);if(y==="mote")m.position.set(Math.cos(v+M.phase*6)*.4,(g*1.2+M.phase)%1*1.5,Math.sin(v+M.phase*6)*.4);else if(y==="dome")m.scale.set(.62*(.5+g*.6),.78*(.5+g*.6),.62*(.5+g*.6));else if(y==="sigil")m.rotation.y=x*.004;else if(y==="cross")m.position.set(Math.cos(v)*.36,.15+g*1.3*((M.phase/2.1+1)/3),Math.sin(v)*.36),m.rotation.y=-v;else if(y==="ghost")m.position.set(Math.cos(v)*.38*g*2,.6,Math.sin(v)*.38*g*2);else if(y==="flame")m.position.set(Math.cos(M.phase)*.4,.25+g*.5,Math.sin(M.phase)*.4),m.scale.y=.5*(.6+.4*Math.sin(x*.03+M.phase*3))*(1.2-g*.4);else if(y==="rune")m.position.set(Math.cos(v*1.5)*.45,.5+g*.6,Math.sin(v*1.5)*.45),m.rotation.y=v;else if(y==="word"){let C=bt(g*1.4-M.phase,0,1);m.visible=C>0&&C<1,m.scale.setScalar(.2+C*.8),m.material.opacity=.9*(1-C)}}}};cn.command=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,event:c,releaseAt:h,impactAt:u,own:f}=s,d=f(new Lt(1,.03,6,36)),p=[0,1,2].map(g=>{let m=i(e,d,n(g%2?"#fff0c0":"#e8d9a8",.9,!0),0,0,0,.18,.18,.18);return m.name="command-ring",m.userData.i=g,m.quaternion.setFromUnitVectors(new U(0,0,1),l),m}),x=[];if(c.outcome==="hit")for(let g=0;g<4;g++){let m=g*Math.PI/2,y=i(t,r.cone,n("#fff0c0",.9,!0),Math.cos(m)*.28,1.2,Math.sin(m)*.28,.09,.28,.09);y.name="command-arrow",y.rotation.x=Math.PI,x.push(y)}return(g,{elapsedImpact:m})=>{p.forEach(y=>{let M=bt((g-h)/Math.max(1,u-h)-y.userData.i*.18,0,1);y.visible=g>=h&&M>0&&M<1,y.position.lerpVectors(o,a,M),y.scale.setScalar(.18+M*.4)}),x.forEach((y,M)=>{let v=bt((m-M*40)/500,0,1);y.visible=m>=0&&v<1,y.position.y=1.2-v*1})}};cn.undead=s=>{let{event:e,group:t,mat:n,mesh:i,geo:r,source:o,target:a,impactAt:l,own:c}=s,h=e.variant,u=new tt;u.name=`undead-${h}`,t.add(u);let f=h==="stench"?o:a;u.position.set(f.x,0,f.z);let d=[],p=(x,g,m={})=>(x.name=`undead-${g}`,Object.assign(x.userData,m),d.push({item:x,kind:g}),x);if(h==="stench"){for(let x=0;x<9;x++)p(i(u,r.sphere,n(x%2?"#7aa83a":"#a6c85a",.5),0,.3,0,.3),"puff",{phase:x/9*Math.PI*2,r:.5+x%3*.22});p(i(u,r.sphere,n("#8fb84a",.18),0,.45,0,1.2,.6,1.2),"cloud")}else if(h==="paralyzed"){let x=c(new fn(1));for(let m=0;m<5;m++)p(i(u,x,n("#ffe27a",.95,!0),0,1.1,0,.07,.12,.04),"star",{phase:m/5*Math.PI*2});let g=c(new Lt(1,.03,6,32));p(i(u,g,n("#fff0a0",.9,!0),0,.12,0,.3,.3,.3),"ring")}else if(h==="poisoned")for(let x=0;x<8;x++)p(i(u,r.sphere,n(x%2?"#8fd36a":"#c7f59a",.7,!0),0,.2,0,.06),"bubble",{phase:x/8,a:x*2.4});else if(h==="strength_drain"){let x=c(new Lt(1,.035,6,32));p(i(u,x,n("#d24a4a",.9,!0),0,.12,0,.3,.3,.3),"ring");for(let g=0;g<4;g++){let m=i(u,r.cone,n(g%2?"#ff8a8a":"#d24a4a",.95,!0),(g-1.5)*.18,1.4,0,.07,.2,.07);m.rotation.z=Math.PI,p(m,"drop",{i:g})}}else if(h==="fortitude"){let x=c(new Lt(1,.04,6,32));p(i(u,x,n("#b9d49a",.95,!0),0,.1,0,.3,.3,.3),"ring");for(let g=0;g<8;g++)p(i(u,r.sphere,n(g%2?"#d7e8b8":"#8fa07a",.9),0,.3,0,.07),"pop",{a:g*Math.PI/4})}return x=>{let g=bt((x-l+250)/1300,0,1);u.visible=g>0&&g<1;for(let{item:m,kind:y}of d){let M=m.userData;if(y==="puff"){let v=M.r*(.5+g),C=x*.003+M.phase;m.position.set(Math.cos(C)*v,.3+.25*Math.sin(C*2),Math.sin(C)*v),m.scale.setScalar(.3*(.6+g*.7))}else if(y==="cloud")m.scale.set(1.2*(.4+g),.6*(.6+g*.4),1.2*(.4+g));else if(y==="star"){let v=x*.009+M.phase;m.position.set(Math.cos(v)*.38,1+.1*Math.sin(v*3),Math.sin(v)*.38),m.rotation.y=v}else if(y==="ring")m.scale.setScalar(.3+g*.7);else if(y==="bubble"){let v=(g*1.4+M.phase)%1;m.position.set(Math.cos(M.a)*.3*v,.2+v*1.1,Math.sin(M.a)*.3*v)}else if(y==="drop"){let v=bt(g*1.6-M.i*.08,0,1);m.position.y=1.4-v*1.1,m.visible=v<1}else if(y==="pop"){let v=bt(g*2,0,1);m.position.set(Math.cos(M.a)*.6*v,.3+Math.sin(v*Math.PI)*.5,Math.sin(M.a)*.6*v)}}}};cn.necrotic=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,releaseAt:c,impactAt:h,own:u}=s,f=i(e,u(new si(.5,.62,28,1,-.9,1.8)),n("#5b2a8a",.95,!0),o.x,o.y,o.z,1,1,1);f.rotation.set(-Math.PI/2,0,-Math.PI/2),f.name="necrotic-arc";let d=[];for(let g=0;g<7;g++){let m=i(t,r.sphere,n(g%2?"#7d3fb8":"#2b1840",.8),0,0,0,.1);m.name="necrotic-wisp",m.userData.a=g*.9,d.push(m)}let p=i(e,r.sphere,n("#7d3fb8",.9,!0),o.x,o.y,o.z,.1);p.name="necrotic-bolt";let x=Math.atan2(l.x,l.z);return(g,{elapsedImpact:m})=>{let y=bt((g-c)/Math.max(1,h-c),0,1);f.visible=g>=c&&y<1,f.position.lerpVectors(o,a,bt(y*.35,0,1)),f.rotation.z=-Math.PI/2+x,f.scale.setScalar(.8+y*.6),p.visible=g>=c&&y<1,p.position.lerpVectors(o,a,y),d.forEach(M=>{let v=bt(m/800,0,1);M.visible=m>=0&&v<1,M.position.set(Math.cos(M.userData.a)*.35*v,-.6+v*1.3,Math.sin(M.userData.a)*.35*v),M.scale.setScalar(.1*(1-v*.6))})}};cn.rotting_fist=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,releaseAt:c,impactAt:h,own:u}=s,f=i(e,u(new si(.45,.72,28,1,-1,2)),n("#dfc280",.9,!0),o.x,o.y,o.z);f.rotation.set(-Math.PI/2,0,-Math.PI/2);let d=Math.atan2(l.x,l.z),p=[];for(let g=0;g<12;g++){let m=i(t,r.sphere,n(g%3===0?"#8c4cd8":"#d8b46a",.85,g%3===0),0,0,0,.065);m.userData={a:g*(Math.PI*2/12),h:g%4*.16},p.push(m)}let x=i(t,u(new Lt(.48,.032,6,36)),n("#9b5ce0",.9,!0),0,-.74,0);return x.rotation.x=-Math.PI/2,(g,{elapsedImpact:m})=>{let y=bt((g-c)/Math.max(1,h-c),0,1);f.visible=g>=c&&y<1,f.position.lerpVectors(o,a,bt(y*.55,0,1)),f.rotation.z=-Math.PI/2+d+(y-.5)*.9;let M=bt(m/750,0,1);x.visible=m>=0&&M<1,x.scale.setScalar(.4+M*.9),p.forEach(v=>{v.visible=m>=0&&M<1;let C=v.userData.a+M*4.5;v.position.set(Math.cos(C)*(.25+M*.45),-.55+M*1.2+v.userData.h,Math.sin(C)*(.25+M*.45)),v.scale.setScalar(.07*(1-M*.5))})}};cn.dreadful_glare=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,releaseAt:c,impactAt:h,span:u,own:f}=s,d=new U().crossVectors(l,new U(0,1,0)).normalize(),p=new U(0,1,0),x=[-.07,.07].map(y=>{let M=i(e,r.cylinder,n("#ffbe3d",.88,!0),0,0,0,.036,.01,.036);return M.quaternion.setFromUnitVectors(p,l),M.userData.off=y,M}),g=i(e,r.sphere,n("#ffe680",.95,!0),o.x,o.y+.25,o.z,.22),m=i(t,f(new Lt(.52,.035,6,36)),n("#ffaa2b",.92,!0),0,-.72,0);return m.rotation.x=-Math.PI/2,(y,{elapsedImpact:M})=>{let v=bt((y-c)/Math.max(1,h-c),0,1),C=y>=c&&M<420,R=Math.max(.01,u*v);g.visible=C,g.scale.setScalar(.22*(1+.35*Math.sin(y*.05)));for(let A of x)A.visible=C,A.scale.y=R,A.position.copy(o).addScaledVector(l,R/2).addScaledVector(d,A.userData.off),A.position.y+=.22*(1-v*.5);let S=bt(M/650,0,1);m.visible=M>=0&&S<1,m.scale.setScalar(.35+S*.95)}};cn.draining_swipe=s=>{let{impact:e,mat:t,mesh:n,geo:i,direction:r,impactAt:o}=s,a=Math.atan2(r.x,r.z),l=[];for(let c=0;c<3;c++){let h=n(e,i.box,t(c===1?"#c9b8e8":"#3a2a52",.95,!0),(c-1)*.16,.1,0,.05,.9,.02);h.name="swipe-streak",h.rotation.z=-.6,h.userData.i=c,l.push(h)}return(c,{elapsedImpact:h})=>{l.forEach(u=>{let f=bt((h-u.userData.i*70)/140,0,1);u.visible=h>=u.userData.i*70&&f<=1&&h<700,u.scale.y=.9*f,u.position.y=.55-f*.45,u.rotation.y=a})}};cn.touch=s=>{let{event:e,group:t,impact:n,mat:i,mesh:r,geo:o,source:a,target:l,direction:c,impactAt:h,own:u}=s,f=e.variant,d=new tt;d.name=`touch-${f}`,t.add(d),d.position.set(l.x,0,l.z);let p=[],x=(m,y,M={})=>(m.name=`touch-${y}`,Object.assign(m.userData,M),p.push({item:m,kind:y}),m),g=u(new Lt(1,.035,6,32));if(f==="graze"){let m=x(r(d,o.box,i("#fff4d8",.95,!0),0,.7,0,.05,.9,.03),"streak");m.rotation.z=-.7;for(let y=0;y<5;y++)x(r(d,o.sphere,i("#ffd27a",.9,!0),0,.7,0,.04),"spark",{a:y*1.3})}else if(f==="shield")x(r(d,o.sphere,i("#7fb8ff",.35,!0),0,.62,0,.62,.78,.62),"dome"),x(r(d,g,i("#cfe4ff",.95,!0),0,.1,0,.3,.3,.3),"ring");else if(f==="flee"){for(let m=0;m<6;m++)x(r(d,o.sphere,i("#b8b2a4",.55),0,.15,0,.1),"dust",{a:m*1.05});for(let m=0;m<3;m++)x(r(d,o.cone,i("#e8f0ff",.9,!0),0,.5,0,.07,.2,.07),"chevron",{i:m}).quaternion.setFromUnitVectors(new U(0,1,0),new U(c.x,0,c.z).normalize())}else if(f==="second_wind"){for(let m=0;m<6;m++){let y=x(r(d,o.box,i("#ffe9a0",.85,!0),0,0,0,.35,.025,.025),"wind",{phase:m/6*Math.PI*2,h:m});y.name="touch-wind"}x(r(d,o.sphere,i("#ffe27a",.25,!0),0,.6,0,.5,.7,.5),"glow")}else if(f==="dissolve"){x(r(d,g,i("#9a9486",.8),0,.1,0,.3,.3,.3),"ring");for(let m=0;m<12;m++)x(r(d,o.sphere,i(m%2?"#c8c2b2":"#6e6a60",.85),0,.2,0,.06),"ash",{a:m*2.4,phase:m/12})}else if(f==="opportunity"){let m=x(r(d,o.box,i("#ff6e54",.95,!0),0,.72,0,.07,1.05,.04),"streak");m.rotation.z=.65,x(r(d,g,i("#ff8a66",.9,!0),0,.12,0,.35,.35,.35),"ring")}return m=>{let y=bt((m-h+250)/(f==="dissolve"?1500:1e3),0,1);d.visible=y>0&&y<1;for(let{item:M,kind:v}of p){let C=M.userData;if(v==="streak")M.scale.y=.9*bt(y*4,0,1),M.position.y=.95-bt(y*4,0,1)*.5;else if(v==="spark"){let R=bt(y*3,0,1);M.position.set(Math.cos(C.a)*.5*R,.7+Math.sin(C.a)*.3*R,Math.sin(C.a)*.5*R)}else if(v==="dome")M.scale.set(.62*(.7+y*.5),.78*(.7+y*.5),.62*(.7+y*.5));else if(v==="ring")M.scale.setScalar(.3+y*.8);else if(v==="dust"){let R=bt(y*2,0,1);M.position.set(Math.cos(C.a)*.5*R,.15+R*.2,Math.sin(C.a)*.5*R),M.scale.setScalar(.1+R*.12)}else if(v==="chevron"){let R=bt(y*1.8-C.i*.15,0,1);M.position.set(c.x*(.3+R*1.2),.5,c.z*(.3+R*1.2)),M.visible=R<1}else if(v==="wind"){let R=m*.01+C.phase;M.position.set(Math.cos(R)*.42,.1+(y*1.5+C.h*.12)%1*1.3,Math.sin(R)*.42),M.rotation.y=-R+Math.PI/2}else if(v==="glow")M.scale.set(.5*(.5+y),.7*(.5+y),.5*(.5+y));else if(v==="ash"){let R=(y*1.2+C.phase)%1;M.position.set(Math.cos(C.a)*.4*R,.2+R*1.3,Math.sin(C.a)*.4*R),M.scale.setScalar(.06*(1-R*.5))}}}};function ng({scene:s,units:e,requestRender:t,reducedMotion:n=!1}){let i=new tt;i.name="combat-effects",s.add(i);let r=[],o=[],a=[],l=null,c=-1,h=-1,u=!1,f=n,d=!!document.hidden;function p(){for(let I of e.values())for(let B of I.ownMaterials){let F=B.userData.restEmissive;B.emissive.setHex(F?.color??0),B.emissiveIntensity=F?.intensity??0}}function x(I){I.group.removeFromParent();for(let B of I.resources)B.dispose();I.resources.clear()}function g(){for(let I of r)x(I);r.length=0,o.length=0,p()}function m(I){return Number.isSafeInteger(I?.id)&&I.id>=0&&$m.has(I.style)&&Number.isSafeInteger(I.amount)&&I.amount>=0&&["attack","heal"].includes(I.type)&&["hit","miss","heal"].includes(I.outcome)&&Number.isFinite(I.source?.x)&&Number.isFinite(I.source?.y)&&Number.isFinite(I.target?.x)&&Number.isFinite(I.target?.y)}function y(I,B=performance.now()){if(u||typeof I.encounter_id!="string"||!Number.isInteger(I.revision))return;let F=I.encounter_id;if(F!==l&&a.includes(F)||F===l&&I.revision<=c)return;let G=(Array.isArray(I.effects)?I.effects:[]).filter(Y=>Number.isSafeInteger(Y?.id)).sort((Y,ye)=>Y.id-ye.id),O=G.reduce((Y,ye)=>Math.max(Y,ye.id),-1);if(F!==l){l!==null&&(a.push(l),a.length>8&&a.shift()),g(),l=F,c=I.revision,h=O;return}c=I.revision;let q=[];for(let Y of G)Y.id>h&&(h=Y.id,m(Y)&&q.push(Y));if(h=Math.max(h,O),d||document.hidden){g();return}let oe=new Map;for(let Y of r){let ye=`${Y.event.target.x},${Y.event.target.y}`;oe.set(ye,(oe.get(ye)||0)+1)}for(let Y of o){let ye=`${Y.event.target.x},${Y.event.target.y}`;oe.set(ye,(oe.get(ye)||0)+1)}q.slice(-bl).forEach((Y,ye)=>{let j=`${Y.target.x},${Y.target.y}`,me=oe.get(j)||0;oe.set(j,me+1);let De=q.length>1?(ye+me)%5:me%5;o.push({event:Y,lane:De,due:B+ye*85,received:B,first:ye===0||q[ye-1].style!==Y.style})}),o.length>bl&&o.splice(0,o.length-bl),o.length&&t()}function M({event:I,lane:B,timing:F,origin:G,first:O},q){let oe=new tt;oe.name=`combat-${I.style}-${I.id}`,Object.assign(oe.userData,{effectId:I.id,effectStyle:I.style,effectOutcome:I.outcome,amount:I.amount,sourceId:I.source_id,targetId:I.target_id,reducedMotion:f,source:{...I.source},target:{...I.target}}),i.add(oe);let Y=new Set,ye=[],j=$=>(Y.add($),$),me=j(new Ts(1,1)),De=j(new Dn(1,1,1,8)),Ke=j(new ws(1,1,8)),ot=j(new _i(1,1,1)),ne=($,ae=1,Se=!1)=>{let je=j(new $t({color:$,transparent:!0,opacity:ae,depthWrite:!1,side:Sn,toneMapped:!1,blending:Se?Pn:Js}));return ye.push({material:je,opacity:ae}),je};function Ae($,ae,Se,je,gt,It,pe=1,He=pe,St=pe){let Je=new Wt(ae,Se);return Je.position.set(je,gt,It),Je.scale.set(pe,He,St),$.add(Je),Je}let et=G?new U(...G):new U(I.source.x,.88,I.source.y),$e=new U(I.target.x,.88,I.target.y),Ie=$e.clone().sub(et);Ie.lengthSq()<.001&&Ie.copy(uf),Ie.normalize();let J=I.tone||(I.outcome==="miss"?"#d3dbe0":fS.has(I.style)&&Jm[I.damage_type]||pS[I.style]||Qh[I.style]),Re=new tt;Re.name="impact",oe.add(Re),Re.position.copy($e);let Ce=I.outcome==="heal",ke=f?0:F?.releaseAt||0,ct=f?0:F?.impactAt??(Ce?0:I.style==="slash"?220:hf.has(I.style)?300:450),de=f?650:Ce?1040:ct+650,ve=null,Ye=null,it=[],Qe=[];if(!f&&I.style==="slash"){Ye=new tt,Ye.name="slash-arc",oe.add(Ye),Ye.position.copy(et),Ye.rotation.y=Math.atan2(Ie.x,Ie.z);let $=j(new si(.58,1.2,32,1,-.96,1.92)),ae=$.attributes.position;for(let gt=0;gt<ae.count;gt++){let It=Math.atan2(ae.getY(gt),ae.getX(gt));if(Math.hypot(ae.getX(gt),ae.getY(gt))<.9){let He=1.2-.62*Math.sin((It+.96)/1.92*Math.PI);ae.setXYZ(gt,Math.cos(It)*He,Math.sin(It)*He,0)}}ae.needsUpdate=!0;let Se=Ae(Ye,$,ne("#fff1c9",.85),0,0,0);Se.rotation.set(-Math.PI/2,0,-Math.PI/2);let je=j(new si(1.16,1.22,32,1,-.96,1.92));Ae(Ye,je,ne("#ffd27c",.95),0,.012,0).rotation.copy(Se.rotation),Ye.userData.baseAngle=Ye.rotation.y}else if(!f&&!Ce&&!hf.has(I.style))if(ve=new tt,ve.name=`${I.style}-projectile`,oe.add(ve),ve.position.copy(et),ve.quaternion.setFromUnitVectors(uf,Ie),I.style==="arrow"){let $=Ae(ve,De,ne("#c89a60"),0,0,-.18,.028,.76,.028);$.name="arrow-shaft",$.rotation.x=Math.PI/2;let ae=Ae(ve,Ke,ne("#e8f5ee"),0,0,.29,.095,.24,.055);ae.name="arrow-head",ae.rotation.x=Math.PI/2;let Se=ne("#fff0d1");Ae(ve,ot,Se,0,0,-.49,.2,.025,.2).name="arrow-fletching",Ae(ve,ot,Se,0,0,-.49,.025,.2,.2)}else if(I.style==="firebolt"){Ae(ve,me,ne("#ff651c"),0,0,0,.23,.21,.31).name="firebolt-flame",Ae(ve,me,ne("#fff0a2"),0,0,.12,.13,.13,.2);let $=Ae(ve,Ke,ne("#ff9b25",.8),0,0,-.29,.2,.58,.2);$.rotation.x=-Math.PI/2;for(let ae=0;ae<7;ae++){let Se=Ae(ve,me,ne(ae%2?"#ffb344":"#ef5221",.65-ae*.065),Math.sin(ae*2.3)*.06,Math.cos(ae*2.3)*.06,-.32-ae*.13,.15-ae*.015);Se.name="fire-trail",Qe.push(Se)}for(let ae=0;ae<6;ae++){let Se=Ae(ve,me,ne("#ffdb79"),0,0,-.15-ae*.13,.032);Se.name="fire-spark",it.push(Se)}}else if(I.style==="sorcerous_burst"){Ae(ve,me,ne(J,.55,!0),0,0,0,.4,.4,.4).name="burst-shell",Ae(ve,me,ne("#ffffff"),0,0,0,.19,.19,.19).name="burst-core";let $=j(new fn(1));for(let ae=0;ae<4;ae++){let Se=Ae(ve,$,ne(ae%2?"#ffffff":J,.9),.45,0,0,.08,.15,.08);Se.name="burst-shard",Se.userData.phase=ae*Math.PI/2,it.push(Se)}for(let ae=0;ae<6;ae++){let Se=Ae(ve,me,ne(J,.6-ae*.08,!0),Math.sin(ae*1.9)*.08,Math.cos(ae*2.7)*.08,-.26-ae*.15,.16-ae*.018);Se.name="burst-trail",Qe.push(Se)}}else{let $=j(new fn(1));Ae(ve,$,ne("#a18aff",.75),0,0,-.04,.22,.19,.42).name="missile-violet-shell",Ae(ve,$,ne("#a8fbff"),0,0,.12,.12,.1,.3).name="missile-cyan-dart";for(let ae=0;ae<5;ae++){let Se=Ae(ve,me,ne(ae%2?"#ae80ff":"#65deff",.7-ae*.1),0,0,-.33-ae*.17,.1-ae*.014);Se.name="missile-trail",Qe.push(Se)}}ve&&ve.traverse($=>{$.userData.effectRole="projectile"});let Ct=null,ie=null,Me=null,Oe=[],Fe=new U(0,1,0),z=et.distanceTo($e);if(!f&&I.style==="life_drain"){ie=Ae(oe,De,ne("#3a2652",.85),0,0,0,.05,.01,.05),ie.name="drain-tendril",ie.quaternion.setFromUnitVectors(Fe,Ie),Ct=[];for(let $=0;$<10;$++){let ae=Ae(oe,me,ne($%2?"#9be07a":"#d2f7b4",.9,!0),0,0,0,.065);ae.name="drain-mote",ae.visible=!1,Ct.push({item:ae,phase:$/10,side:($%3-1)*.2})}}if(!f&&I.style==="turn_undead"&&(ie=Ae(oe,De,ne("#ffe9a0",.6,!0),0,0,0,.05,.01,.05),ie.name="turn-ray",ie.quaternion.setFromUnitVectors(Fe,Ie),O)){Me=new tt,Me.name="turn-sigil",oe.add(Me),Me.position.set(et.x,.1,et.z);let $=j(new Lt(1,.025,6,64)),ae=Ae(Me,$,ne("#ffe9a0",.9,!0),0,0,0);ae.rotation.x=-Math.PI/2,ae.name="turn-wave";let Se=new tt;Se.name="turn-seal",Me.add(Se);let je=Ae(Se,$,ne("#fff4c8",.95,!0),0,.01,0,.75,.75,.75);je.rotation.x=-Math.PI/2;let gt=Ae(Se,$,ne("#ffd36b",.9,!0),0,.02,0,.5,.5,.5);gt.rotation.x=-Math.PI/2;for(let It=0;It<8;It++){let pe=Ae(Se,ot,ne("#fff4c8",.9,!0),0,.015,0,.03,.01,.75);pe.rotation.y=It*Math.PI/8}Me.userData.waveReach=6.2}let ut=new tt;ut.name=Ce?"second-wind-halo":"impact-burst",Re.add(ut);let qe=j(new Lt(.49,Ce?.035:.025,6,40)),ht=Ae(ut,qe,ne(J,.9),0,Ce?-.68:0,0);ht.rotation.x=-Math.PI/2;let Pe=Ce?Ae(ut,qe,ne("#c1ffd7",.6),0,.15,0):null;Pe&&(Pe.rotation.x=-Math.PI/2);let at=[];if(I.outcome!=="miss")for(let $=0;$<(Ce?8:10);$++){let ae=$*Math.PI*2/(Ce?8:10),Se=new U(Math.cos(ae),Ce?.8:Math.sin($*2.1)*.45,Math.sin(ae)),je=Ae(ut,Ce?ot:me,ne($%3?J:Ce?"#d5ffe1":"#fff4d4"),0,0,0,Ce?.045:.07,Ce?.15:.07,Ce?.045:.07);at.push({item:je,velocity:Se})}let We=document.createElement("canvas");We.width=384,We.height=128;let Ve=We.getContext("2d");if(I.style==="turn_undead"&&I.outcome==="hit"){let $=Ae(Re,De,ne("#fff0b0",.22,!0),0,.5,0,.12,2.2,.12);$.name="turn-pillar";let ae=j(new fn(1));for(let Se=0;Se<4;Se++){let je=Ae(Re,ae,ne("#ffe27a",.95,!0),0,.95,0,.06,.1,.02);je.name="turn-rune",je.userData.phase=Se*Math.PI/2,Oe.push(je)}}let H=I.text?String(I.text):I.style==="turn_undead"?I.outcome==="miss"?"RESISTS":"TURNED":I.style==="dreadful_glare"?I.outcome==="miss"?"RESISTS GLARE":"FRIGHTENED!":I.outcome==="miss"?"MISS":Ce?`+${I.amount}`:`\u2212${(Number(I.amount)||0)+(Number(I.rider)||0)}`,P=!!(I.crit&&I.outcome==="hit");if(P){let $=Ae(ut,j(new Lt(.72,.045,6,40)),ne("#ffd95e",.98,!0),0,.05,0);$.rotation.x=-Math.PI/2}Ve.font=P?"900 78px system-ui, sans-serif":"800 74px system-ui, sans-serif",Ve.textAlign="center",Ve.textBaseline="middle",Ve.strokeStyle="#0d1a1f",Ve.lineWidth=14,Ve.lineJoin="round";let K=I.style==="life_drain"&&I.outcome!=="miss"&&I.amount>0,be=I.outcome==="hit"&&Number(I.rider)>0?`+${I.rider} ${String((I.rider_types||[])[0]||"").toUpperCase()}`.trim():"",te=I.style==="rotting_fist"&&I.outcome==="hit",we=I.subline?String(I.subline):P?K?"CRITICAL! \xB7 MAX HP":te?"CRITICAL! \xB7 CURSED":"CRITICAL!":K?"MAX HP":be?te?`${be} \xB7 CURSED`:be:te?"CURSED":"";we&&(Ve.font="800 62px system-ui, sans-serif");let Ue=P?"#ffd95e":J;Ve.strokeText(H,192,we?50:67,368),Ve.fillStyle=Ue,Ve.fillText(H,192,we?50:67,368),we&&(Ve.font="800 29px system-ui, sans-serif",Ve.lineWidth=8,Ve.fillStyle=P?"#fff2a6":Ue,Ve.strokeText(we,192,102,368),Ve.fillText(we,192,102,368));let ce=j(new hi(We));ce.colorSpace=nn;let ue=j(new Ti({map:ce,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1})),Xe=new Fi(ue);Xe.name="combat-amount",Xe.renderOrder=30,Xe.userData.text=H,Xe.userData.effectRole="label",Xe.position.set(cf(B)[0],cf(B)[1],0),Re.add(Xe),Xe.scale.set(1.9,.64,1);let X={event:I,group:oe,resources:Y,fades:ye,source:et,target:$e,direction:Ie,travel:ve,arc:Ye,impact:Re,burst:ut,halo:ht,halo2:Pe,burstParticles:at,label:Xe,textMaterial:ue,sparks:it,trail:Qe,lane:B,start:q,drain:Ct,beam:ie,sigil:Me,runes:Oe,span:z,up:Fe,impactAt:ct,releaseAt:ke,swingDuration:F?180:360,duration:de,reduced:f};if(I.area?.cells&&(Qh[I.style]||I.variant==="area_cast")){let $=new tt;$.name="battle-area",oe.add($);let ae=j(new ii(.9,.9)),Se=ne(Qh[I.style]||J,.28,!0);for(let[je,gt]of I.area.cells)Ae($,ae,Se,je,.085,gt).rotation.x=-Math.PI/2}let he=cn[I.style];return he&&!f&&(X.custom=he({event:I,group:oe,impact:Re,source:et,target:$e,direction:Ie,color:J,mat:ne,mesh:Ae,own:j,fades:ye,geo:{sphere:me,cylinder:De,cone:Ke,box:ot},lane:B,first:O,releaseAt:ke,impactAt:ct,duration:de,area:I.area||null,span:et.distanceTo($e)})||null),r.push(X),X}function v(I,B,F=600){if(u||d)return!1;p();for(let G=r.length-1;G>=0;G--)I-r[G].start>=r[G].duration&&(x(r[G]),r.splice(G,1));for(;o.length&&I-o[0].received>dS;)o.shift();for(;r.length<uS&&o.length&&o[0].due<=I;)M(o.shift(),I);for(let G of r){let{event:O,travel:q,arc:oe,impact:Y,source:ye,target:j,direction:me,halo:De,halo2:Ke,label:ot}=G,ne=I-G.start,Ae=ne-G.impactAt,et=bt(Ae/(G.duration-G.impactAt),0,1);if(Y.visible=Ae>=0,q){q.visible=ne>=G.releaseAt&&ne<G.impactAt;let Ie=bt((ne-G.releaseAt)/Math.max(1,G.impactAt-G.releaseAt),0,1);if(q.position.lerpVectors(ye,j,Ie),O.style==="magic_missile"){let J=Math.sin(Ie*Math.PI)*(G.lane%2?-.35:.35);q.position.x+=me.z*J,q.position.z-=me.x*J,q.position.y+=Math.sin(Ie*Math.PI)*(.2+G.lane*.12)}if(G.sparks.forEach((J,Re)=>{if(J.userData.phase!==void 0){let Ce=ne*.014+J.userData.phase,ke=.48-Ie*.14;J.position.set(Math.cos(Ce)*ke,Math.sin(Ce)*ke,0),J.rotation.set(Ce,Ce*1.3,0);return}J.position.x=Math.sin(ne*.02+Re*2)*.22,J.position.y=Math.cos(ne*.016+Re*2)*.2}),O.style==="sorcerous_burst"){let J=1+.18*Math.sin(ne*.03);q.children.forEach(Re=>{Re.name==="burst-shell"&&Re.scale.setScalar(.4*J)})}}if(oe){let Ie=ne-G.releaseAt;oe.visible=Ie>=0&&Ie<G.swingDuration,oe.rotation.y=oe.userData.baseAngle+(Ie/G.swingDuration-.5)*1.15}if(G.drain){let Ie=bt((ne-G.releaseAt)/Math.max(1,G.impactAt-G.releaseAt),0,1),J=G.beam;J.visible=ne>=G.releaseAt,J.scale.y=Math.max(.01,G.span*Ie),J.position.copy(ye).addScaledVector(me,G.span*Ie/2);for(let{item:Re,phase:Ce,side:ke}of G.drain){let ct=((ne-G.impactAt)/800+Ce)%1;Re.visible=ne>=G.impactAt&&ct>=0;let de=bt(ct,0,1);Re.position.lerpVectors(j,ye,de),Re.position.x+=me.z*ke*Math.sin(de*Math.PI),Re.position.z-=me.x*ke*Math.sin(de*Math.PI),Re.position.y+=Math.sin(de*Math.PI)*.3,Re.scale.setScalar(.065*(1-de*.5))}}if(G.beam&&O.style==="turn_undead"){let Ie=G.beam,J=bt((ne-G.releaseAt)/Math.max(1,G.impactAt-G.releaseAt),0,1);Ie.visible=ne>=G.releaseAt,Ie.scale.set(1,Math.max(.01,G.span*J),1),Ie.position.copy(ye).addScaledVector(me,G.span*J/2)}if(G.sigil){let Ie=G.sigil,J=Math.max(0,ne-G.releaseAt);Ie.visible=ne>=G.releaseAt;let Re=Ie.getObjectByName("turn-wave"),Ce=Ie.getObjectByName("turn-seal"),ke=bt(J/Math.max(1,G.impactAt-G.releaseAt+350),0,1);Re.scale.setScalar(.3+ke*(Ie.userData.waveReach-.3)),Ce.rotation.y=J*.004}for(let Ie of G.runes){let J=Ae*.006+Ie.userData.phase;Ie.position.set(Math.cos(J)*.45,.95+et*.5,Math.sin(J)*.45),Ie.rotation.y=J}G.custom?.(ne,{elapsedImpact:Ae,phase:et});let $e=1-bt((et-.45)/.55,0,1);for(let{material:Ie,opacity:J}of G.fades)Ie.opacity=J*$e;if(oe&&oe.scale.setScalar(.8+Math.min(ne/360,1)*.2),Y.visible){let Ie=O.style==="heal",J=G.reduced?1:O.style==="life_drain"?1.35-Math.min(et*2.5,1)*.85:.6+Math.min(et*2.5,1)*.85;if(De.scale.setScalar(J),Ke&&(Ke.scale.setScalar(J*.85),Ke.position.y=G.reduced?.15:-.4+et*1.1),G.burstParticles.forEach(({item:Ce,velocity:ke},ct)=>{Ce.position.copy(ke).multiplyScalar(G.reduced?.4:O.style==="life_drain"?.95-et*.85:.12+et*(Ie?.65:.85)),Ie&&(Ce.position.y+=-.35+(G.reduced?0:et*.65)),Ce.scale.setScalar((Ie?.065:.075)*(1-et*.7)),Ie?Ce.scale.y*=2.4:Ce.rotation.set(ct,et*2,ct*.7)}),ot.position.y=cf(G.lane)[1]+(G.reduced?0:et*.48),B){let ke=2*B.position.distanceTo(j)*Math.tan(bn.degToRad(B.fov/2))/Math.max(1,F),ct=Math.max(.64,ke*38);ot.scale.set(ct*3,ct,1)}G.textMaterial.opacity=$e;let Re=e.get(O.target_id);if(O.outcome!=="miss"&&Ae<250&&Re&&Re.data.x===O.target.x&&Re.data.y===O.target.y)for(let Ce of Re.ownMaterials){let ke=(1-Ae/250)*1.15;ke>=Ce.emissiveIntensity&&(Ce.emissive.set(Ie?"#5deba0":O.style==="turn_undead"?"#ffe27a":O.style==="life_drain"?"#7a4cc0":"#ff9a56"),Ce.emissiveIntensity=ke)}}}return r.length>0||o.length>0}function C(I){f!==I&&(f=I,g(),t())}function R(I){d=I,d&&g()}function S(){return{encounterId:l,revision:c,lastSeen:h,active:i.children.length,queued:o.length,activeEffects:i.children.map(I=>({...I.userData})),queuedIds:o.map(({event:I})=>I.id),reducedMotion:f}}function A(){u||(g(),u=!0,i.removeFromParent())}function k(I,B,F,G){if(u||d||document.hidden)return;let O=I.filter(m);O.slice(0,Zm.has(O[0]?.style)?12:8).forEach((q,oe)=>{o.push({event:q,lane:oe%5,timing:F,origin:G,first:oe===0,due:B,received:B})}),o.length>bl&&o.splice(0,o.length-bl),t()}return{ingest:y,play:k,tick:v,clear:g,setReducedMotion:C,setHidden:R,getState:S,dispose:A}}function ig(s,e,t){function n(p,x,g,m=s){let y=new tt;y.name=p,y.position.set(...x),m.add(y),s.updateWorldMatrix(!0,!0);for(let M of g)y.attach(M);return y}let i=t==="skeleton"?.92:.77,r=n("right-shoulder",[.2,i,0],e.right),o=n("left-shoulder",[-.2,i,0],e.left),a=n("blade-grip",t==="skeleton"?[.12,.8,-.23]:[.33,.66,-.055],e.blade),l=n("bow-grip",[-.36,t==="skeleton"?.83:.065,-.08],e.bow);r.attach(a),o.attach(l);let c=new tn;c.name="head-anchor",c.position.set(0,1.12,-.1),s.add(c);let h=[r,o,a,l].map(p=>({object:p,rotation:p.rotation.clone(),position:p.position.clone()}));function u(){for(let p of h)p.object.rotation.copy(p.rotation),p.object.position.copy(p.position)}function f(p){a.visible=p==="slash"||t==="fighter"&&!p,l.visible=p==="arrow"||["goblin","skeleton"].includes(t)&&!p}f(null);function d(p,x){u(),f(p);let g=bn.clamp(x/280,0,1),m=bn.clamp((x-420)/380,0,1);if(p==="slash"){let y=bn.clamp((x-280)/140,0,1);r.rotation.x+=(.65*g-2.1*y)*(1-m),r.rotation.z+=(-.55*g+.85*y)*(1-m)}else if(p==="arrow"){let y=g*(1-m);o.rotation.y-=.85*y,o.rotation.x+=.55*y,r.rotation.x+=.8*y,r.rotation.y-=.8*y}else r.rotation.x-=.9*g*(1-m),o.rotation.z-=.35*g*(1-m)}return{right:r,left:o,head:c,blade:a,bow:l,isSkinned:!1,reset:u,equip:f,pose:d,walk(){},idle(){},hit(){},death(){return!1}}}var df=280,gS={slash:360,rotting_fist:380,heal:280,turn_undead:520,life_drain:460,dreadful_glare:480,sacred_flame:560},eu=s=>gS[s]??730,sg=s=>Math.max(820,eu(s)+650);function ff(s,e){if(e===Ld)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===Bo||e===gl){let t=s.getIndex();if(t===null){let r=[],o=s.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);s.setIndex(r),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let n=t.count-2,i=[];if(e===Bo)for(let r=1;r<=n;r++)i.push(t.getX(0)),i.push(t.getX(r)),i.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(t.getX(r)),i.push(t.getX(r+1)),i.push(t.getX(r+2))):(i.push(t.getX(r+2)),i.push(t.getX(r+1)),i.push(t.getX(r)));return i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}function tu(s){let e=new Map,t=new Map,n=s.clone();return rg(s,n,function(i,r){e.set(r,i),t.set(i,r)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let r=i,o=e.get(i),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function rg(s,e,t){t(s,e);for(let n=0;n<s.children.length;n++)rg(s.children[n],e.children[n],t)}var qo=class extends as{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new vf(t)}),this.register(function(t){return new bf(t)}),this.register(function(t){return new Mf(t)}),this.register(function(t){return new If(t)}),this.register(function(t){return new Df(t)}),this.register(function(t){return new Lf(t)}),this.register(function(t){return new Ef(t)}),this.register(function(t){return new wf(t)}),this.register(function(t){return new Tf(t)}),this.register(function(t){return new Af(t)}),this.register(function(t){return new xf(t)}),this.register(function(t){return new Rf(t)}),this.register(function(t){return new Sf(t)}),this.register(function(t){return new Pf(t)}),this.register(function(t){return new Cf(t)}),this.register(function(t){return new _f(t)}),this.register(function(t){return new nu(t,Yt.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new nu(t,Yt.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new Nf(t)})}load(e,t,n,i){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=Is.extractUrlBase(e);o=Is.resolveURL(c,this.path)}else o=Is.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){i?i(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Io(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===hg){try{o[Yt.KHR_BINARY_GLTF]=new Uf(e)}catch(u){i&&i(u);return}r=JSON.parse(o[Yt.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Gf(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],f=r.extensionsRequired||[];switch(u){case Yt.KHR_MATERIALS_UNLIT:o[u]=new yf;break;case Yt.KHR_DRACO_MESH_COMPRESSION:o[u]=new Hf(r,this.dracoLoader);break;case Yt.KHR_TEXTURE_TRANSFORM:o[u]=new Of;break;case Yt.KHR_MESH_QUANTIZATION:o[u]=new Ff;break;default:f.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}};function _S(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}function An(s,e,t){let n=s.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var Yt={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},_f=class{constructor(e){this.parser=e,this.name=Yt.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new st(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],ci);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new ki(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new Ri(h),c.distance=u;break;case"spot":c=new Pr(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),us(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),i=Promise.resolve(c),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},yf=class{constructor(){this.name=Yt.KHR_MATERIALS_UNLIT}getMaterialType(){return $t}extendParams(e,t,n){let i=[];e.color=new st(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],ci),e.opacity=o[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,nn))}return Promise.all(i)}},xf=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},vf=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(i.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new _e(r,r)}return Promise.all(i)}},bf=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(i)}},Mf=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_DISPERSION}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},Sf=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(i)}},Ef=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_SHEEN}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.sheenColor=new st(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],ci)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,nn)),n.sheenRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(i)}},wf=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&i.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(i)}},Tf=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_VOLUME}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new st().setRGB(r[0],r[1],r[2],ci),Promise.all(i)}},Af=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_IOR}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},Rf=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_SPECULAR}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new st().setRGB(r[0],r[1],r[2],ci),n.specularColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,nn)),Promise.all(i)}},Cf=class{constructor(e){this.parser=e,this.name=Yt.EXT_MATERIALS_BUMP}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&i.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(i)}},Pf=class{constructor(e){this.parser=e,this.name=Yt.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return An(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=An(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&i.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(i)}},If=class{constructor(e){this.parser=e,this.name=Yt.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let r=i.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Df=class{constructor(e){this.parser=e,this.name=Yt.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=i.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},Lf=class{constructor(e){this.parser=e,this.name=Yt.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=i.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},nu=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=i.byteOffset||0,c=i.byteLength||0,h=i.count,u=i.byteStride,f=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,f,i.mode,i.filter).then(function(d){return d.buffer}):o.ready.then(function(){let d=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(d),h,u,f,i.mode,i.filter),d})})}else return null}},Nf=class{constructor(e){this.name=Yt.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==Vi.TRIANGLES&&c.mode!==Vi.TRIANGLE_STRIP&&c.mode!==Vi.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(h=>(l[c]=h,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],f=c[0].count,d=[];for(let p of u){let x=new Tt,g=new U,m=new gn,y=new U(1,1,1),M=new vn(p.geometry,p.material,f);for(let C=0;C<f;C++)l.TRANSLATION&&g.fromBufferAttribute(l.TRANSLATION,C),l.ROTATION&&m.fromBufferAttribute(l.ROTATION,C),l.SCALE&&y.fromBufferAttribute(l.SCALE,C),M.setMatrixAt(C,x.compose(g,m,y));let v=null;for(let C in l)if(C==="_COLOR_0"){let R=l[C];M.instanceColor=new Es(R.array,R.itemSize,R.normalized)}else if(C!=="TRANSLATION"&&C!=="ROTATION"&&C!=="SCALE"){if(v===null){let S=M.geometry;v=new Zt,v.name=S.name;for(let A in S.attributes)v.setAttribute(A,S.attributes[A]);for(let A in S.morphAttributes)v.morphAttributes[A]=S.morphAttributes[A];S.index!==null&&v.setIndex(S.index),v.morphTargetsRelative=S.morphTargetsRelative;for(let A of S.groups)v.addGroup(A.start,A.count,A.materialIndex);S.boundingBox!==null&&(v.boundingBox=S.boundingBox.clone()),S.boundingSphere!==null&&(v.boundingSphere=S.boundingSphere.clone()),v.drawRange.start=S.drawRange.start,v.drawRange.count=S.drawRange.count,v.userData=Object.assign({},S.userData),M.geometry=v}let R=l[C];v.setAttribute(C,new Es(R.array,R.itemSize,R.normalized))}tn.prototype.copy.call(M,p),this.parser.assignFinalMaterial(M),d.push(M)}return h.isGroup?(h.clear(),h.add(...d),h):d[0]}))}},hg="glTF",Ml=12,og={JSON:1313821514,BIN:5130562},Uf=class{constructor(e){this.name=Yt.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,Ml),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==hg)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-Ml,r=new DataView(e,Ml),o=0;for(;o<i;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===og.JSON){let c=new Uint8Array(e,Ml+o,a);this.content=n.decode(c)}else if(l===og.BIN){let c=Ml+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Hf=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=Yt.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let h in o){let u=Bf[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=Bf[h]||h.toLowerCase();if(o[h]!==void 0){let f=n.accessors[e.attributes[h]],d=Xo[f.componentType];c[u]=d.name,l[u]=f.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,f){i.decodeDracoFile(h,function(d){for(let p in d.attributes){let x=d.attributes[p],g=l[p];g!==void 0&&(x.normalized=g)}u(d)},a,c,ci,f)})})}},Of=class{constructor(){this.name=Yt.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),i=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*i,e.offset.x,-e.repeat.x*i,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Ff=class{constructor(){this.name=Yt.KHR_MESH_QUANTIZATION}},iu=class extends os{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let o=0;o!==i;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,h=i-t,u=(n-t)/h,f=u*u,d=f*u,p=e*c,x=p-c,g=-2*d+3*f,m=d-f,y=1-g,M=m-f+u;for(let v=0;v!==a;v++){let C=o[x+v+a],R=o[x+v+l]*h,S=o[p+v+a],A=o[p+v]*h;r[v]=y*C+M*R+g*S+m*A}return r}},yS=new gn,kf=class extends iu{interpolate_(e,t,n,i){let r=super.interpolate_(e,t,n,i);return yS.fromArray(r).normalize().toArray(r),r}},Vi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Xo={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},ag={9728:_n,9729:Bn,9984:oh,9985:Oo,9986:Nr,9987:Gi},lg={33071:pi,33648:uo,10497:kn},pf={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Bf={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},er={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},xS={CUBICSPLINE:void 0,LINEAR:_r,STEP:gr},mf={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function vS(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new Qt({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Bi})),s.DefaultMaterial}function Hr(s,e,t){for(let n in t.extensions)s[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function us(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function bS(s,e,t){let n=!1,i=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);let o=[],a=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let f=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):s.attributes.position;o.push(f)}if(i){let f=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):s.attributes.normal;a.push(f)}if(r){let f=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):s.attributes.color;l.push(f)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],f=c[2];return n&&(s.morphAttributes.position=h),i&&(s.morphAttributes.normal=u),r&&(s.morphAttributes.color=f),s.morphTargetsRelative=!0,s})}function MS(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)s.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function SS(s){let e,t=s.extensions&&s.extensions[Yt.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+gf(t.attributes):e=s.indices+":"+gf(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)e+=":"+gf(s.targets[n]);return e}function gf(s){let e="",t=Object.keys(s).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+s[t[n]]+";";return e}function zf(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function ES(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var wS=new Tt,Gf=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new _S,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);i=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&o<98?(this.textureLoader=new ja(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new Za(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Io(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][i.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:i.asset,parser:n,userData:{}};return Hr(r,a,i),us(a,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){let o=t[i].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let i=0,r=e.length;i<r;i++){let o=e[i];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,h]of o.children.entries())r(h,a.children[c])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[Yt.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(r,o){n.load(Is.resolveURL(t.uri,i.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let o=pf[i.type],a=Xo[i.componentType],l=i.normalized===!0,c=new a(i.count*o);return Promise.resolve(new Zn(c,o,l))}let r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=pf[i.type],c=Xo[i.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,f=i.byteOffset||0,d=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,p=i.normalized===!0,x,g;if(d&&d!==u){let m=Math.floor(f/d),y="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+m+":"+i.count,M=t.cache.get(y);M||(x=new c(a,m*d,i.count*d/h),M=new vr(x,d/h),t.cache.add(y,M)),g=new Xs(M,l,f%d/h,p)}else a===null?x=new c(i.count*l):x=new c(a,f,i.count*l),g=new Zn(x,l,p);if(i.sparse!==void 0){let m=pf.SCALAR,y=Xo[i.sparse.indices.componentType],M=i.sparse.indices.byteOffset||0,v=i.sparse.values.byteOffset||0,C=new y(o[1],M,i.sparse.count*m),R=new c(o[2],v,i.sparse.count*l);a!==null&&(g=new Zn(g.array.slice(),g.itemSize,g.normalized)),g.normalized=!1;for(let S=0,A=C.length;S<A;S++){let k=C[S];if(g.setX(k,R[S*l]),l>=2&&g.setY(k,R[S*l+1]),l>=3&&g.setZ(k,R[S*l+2]),l>=4&&g.setW(k,R[S*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}g.normalized=p}return g})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let i=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let f=(r.samplers||{})[o.sampler]||{};return h.magFilter=ag[f.magFilter]||Bn,h.minFilter=ag[f.minFilter]||Gi,h.wrapS=lg[f.wrapS]||kn,h.wrapT=lg[f.wrapT]||kn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==_n&&h.minFilter!==Bn,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(f=>f.clone());let o=i.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)h=n.getDependency("bufferView",o.bufferView).then(function(f){return new Promise(function(d,p){t.parse(f,d,p)})});else{if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(f){c=!0;let d=new Blob([f],{type:o.mimeType});return l=a.createObjectURL(d),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(f){return new Promise(function(d,p){let x=d;t.isImageBitmapLoader===!0&&(x=function(g){let m=new In(g);m.needsUpdate=!0,d(m)}),t.load(Is.resolveURL(f,r.path),x,void 0,p)})})}let u=h.then(function(f){return c===!0&&a.revokeObjectURL(l),us(f,o),f.userData.mimeType=o.mimeType||ES(o.uri),f}).catch(function(f){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),f});return this.sourceCache[e]=u,u}assignTexture(e,t,n,i){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[Yt.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[Yt.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[Yt.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return i!==void 0&&(o.colorSpace=i),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new bo,Jn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new vo,Jn.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(i||r||o){let a="ClonedMaterial:"+n.uuid+":";i&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return Qt}loadMaterial(e){let t=this,n=this.json,i=this.extensions,r=n.materials[e],o,a={},l=r.extensions||{},c=[];if(l[Yt.KHR_MATERIALS_UNLIT]){let u=i[Yt.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),c.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new st(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let f=u.baseColorFactor;a.color.setRGB(f[0],f[1],f[2],ci),a.opacity=f[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",u.baseColorTexture,nn)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(f){return f.getMaterialType&&f.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(f){return f.extendMaterialParams&&f.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=Sn);let h=r.alphaMode||mf.OPAQUE;if(h===mf.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===mf.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==$t&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new _e(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==$t&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==$t){let u=r.emissiveFactor;a.emissive=new st().setRGB(u[0],u[1],u[2],ci)}return r.emissiveTexture!==void 0&&o!==$t&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,nn)),Promise.all(c).then(function(){let u=new o(a);return r.name&&(u.name=r.name),us(u,r),t.associations.set(u,{materials:e}),r.extensions&&Hr(i,u,r),u})}createUniqueName(e){let t=dn.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function r(a){return n[Yt.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return cg(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],h=SS(c),u=i[h];if(u)o.push(u.promise);else{let f;c.extensions&&c.extensions[Yt.KHR_DRACO_MESH_COMPRESSION]?f=r(c):f=cg(new Zt,c,t),c.mode===Vi.TRIANGLE_STRIP?f=f.then(d=>ff(d,gl)):c.mode===Vi.TRIANGLE_FAN&&(f=f.then(d=>ff(d,Bo))),i[h]={primitive:c,promise:f},o.push(f)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,i=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let h=o[l].material===void 0?vS(this.cache):this.getDependency("material",o[l].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let d=0,p=h.length;d<p;d++){let x=h[d],g=o[d],m,y=c[d];if(g.mode===Vi.TRIANGLES||g.mode===Vi.TRIANGLE_STRIP||g.mode===Vi.TRIANGLE_FAN||g.mode===void 0){let M=r.isSkinnedMesh===!0,v=x.hasAttribute("skinIndex")&&x.hasAttribute("skinWeight");M&&v===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),m=M&&v?new Pa(x,y):new Wt(x,y),m.isSkinnedMesh===!0&&m.normalizeSkinWeights()}else if(g.mode===Vi.LINES)m=new Da(x,y);else if(g.mode===Vi.LINE_STRIP)m=new br(x,y);else if(g.mode===Vi.LINE_LOOP)m=new La(x,y);else if(g.mode===Vi.POINTS)m=new Na(x,y);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+g.mode);Object.keys(m.geometry.morphAttributes).length>0&&MS(m,r),m.name=t.createUniqueName(r.name||"mesh_"+e),us(m,r),g.extensions&&Hr(i,m,g),t.assignFinalMaterial(m),u.push(m)}for(let d=0,p=u.length;d<p;d++)t.associations.set(u[d],{meshes:e,primitives:d});if(u.length===1)return r.extensions&&Hr(i,u[0],r),u[0];let f=new tt;r.extensions&&Hr(i,f,r),t.associations.set(f,{meshes:e});for(let d=0,p=u.length;d<p;d++)f.add(u[d]);return f})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Un(bn.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new ji(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),us(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let r=i.pop(),o=i,a=[],l=[];for(let c=0,h=o.length;c<h;c++){let u=o[c];if(u){a.push(u);let f=new Tt;r!==null&&f.fromArray(r.array,c*16),l.push(f)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Ia(a,l)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,o=[],a=[],l=[],c=[],h=[];for(let u=0,f=i.channels.length;u<f;u++){let d=i.channels[u],p=i.samplers[d.sampler],x=d.target,g=x.node,m=i.parameters!==void 0?i.parameters[p.input]:p.input,y=i.parameters!==void 0?i.parameters[p.output]:p.output;x.node!==void 0&&(o.push(this.getDependency("node",g)),a.push(this.getDependency("accessor",m)),l.push(this.getDependency("accessor",y)),c.push(p),h.push(x))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let f=u[0],d=u[1],p=u[2],x=u[3],g=u[4],m=[];for(let M=0,v=f.length;M<v;M++){let C=f[M],R=d[M],S=p[M],A=x[M],k=g[M];if(C===void 0)continue;C.updateMatrix&&C.updateMatrix();let I=n._createAnimationTracks(C,R,S,A,k);if(I)for(let B=0;B<I.length;B++)m.push(I[B])}let y=new Ar(r,void 0,m);return us(y,i),y})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=i.weights.length;l<c;l++)a.morphTargetInfluences[l]=i.weights[l]}),o})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=i.children||[];for(let c=0,h=a.length;c<h;c++)o.push(n.getDependency("node",a[c]));let l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let h=c[0],u=c[1],f=c[2];f!==null&&h.traverse(function(d){d.isSkinnedMesh&&d.bind(f,wS)});for(let d=0,p=u.length;d<p;d++)h.add(u[d]);if(h.userData.pivot!==void 0&&u.length>0){let d=h.userData.pivot,p=u[0];h.pivot=new U().fromArray(d),h.position.x-=d[0],h.position.y-=d[1],h.position.z-=d[2],p.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?i.createUniqueName(r.name):"",a=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(i.getDependency("camera",r.camera).then(function(c){return i._getNodeRef(i.cameraCache,r.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let h;if(r.isBone===!0?h=new xo:c.length>1?h=new tt:c.length===1?h=c[0]:h=new tn,h!==c[0])for(let u=0,f=c.length;u<f;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=o),us(h,r),r.extensions&&Hr(n,h,r),r.matrix!==void 0){let u=new Tt;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(r.mesh!==void 0&&i.meshCache.refs[r.mesh]>1){let u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,r=new tt;n.name&&(r.name=i.createUniqueName(n.name)),us(r,n),n.extensions&&Hr(t,r,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(i.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let h=0,u=l.length;h<u;h++){let f=l[h];f.parent!==null?r.add(tu(f)):r.add(f)}let c=h=>{let u=new Map;for(let[f,d]of i.associations)(f instanceof Jn||f instanceof In)&&u.set(f,d);return h.traverse(f=>{let d=i.associations.get(f);d!=null&&u.set(f,d)}),u};return i.associations=c(r),r})}_createAnimationTracks(e,t,n,i,r){let o=[],a=e.name?e.name:e.uuid,l=[];function c(d){d.morphTargetInfluences&&l.push(d.name?d.name:d.uuid)}er[r.path]===er.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(a);let h;switch(er[r.path]){case er.weights:h=Rs;break;case er.rotation:h=Cs;break;case er.translation:case er.scale:h=Ks;break;default:n.itemSize===1?h=Rs:h=Ks;break}let u=i.interpolation!==void 0?xS[i.interpolation]:_r,f=this._getArrayFromAccessor(n);for(let d=0,p=l.length;d<p;d++){let x=new h(l[d]+"."+er[r.path],t.array,f,u);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(x),o.push(x)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=zf(t.constructor),i=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof Cs?kf:iu;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function TS(s,e,t){let n=e.attributes,i=new Cn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(i.set(new U(l[0],l[1],l[2]),new U(c[0],c[1],c[2])),a.normalized){let h=zf(Xo[a.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new U,l=new U;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let f=t.json.accessors[u.POSITION],d=f.min,p=f.max;if(d!==void 0&&p!==void 0){if(l.setX(Math.max(Math.abs(d[0]),Math.abs(p[0]))),l.setY(Math.max(Math.abs(d[1]),Math.abs(p[1]))),l.setZ(Math.max(Math.abs(d[2]),Math.abs(p[2]))),f.normalized){let x=zf(Xo[f.componentType]);l.multiplyScalar(x)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(a)}s.boundingBox=i;let o=new mi;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=o}function cg(s,e,t){let n=e.attributes,i=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){s.setAttribute(a,l)})}for(let o in n){let a=Bf[o]||o.toLowerCase();a in s.attributes||i.push(r(n[o],a))}if(e.indices!==void 0&&!s.index){let o=t.getDependency("accessor",e.indices).then(function(a){s.setIndex(a)});i.push(o)}return Xt.workingColorSpace!==ci&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Xt.workingColorSpace}" not supported.`),us(s,e),TS(s,e,t),Promise.all(i).then(function(){return e.targets!==void 0?bS(s,e.targets,t):s})}var AS=Object.freeze({"models/animated_armor.glb":"13dc51016a1f","models/animated_flying_sword.glb":"761f92b55fd8","models/ape.glb":"97ca84d5d0a9","models/black_bear.glb":"18f86b262404","models/blink_dog.glb":"0bb8015afe29","models/boar.glb":"2aaf8c0b2a31","models/bugbear_warrior.glb":"eae2a2718f59","models/cassian.glb":"21af0e643341","models/chruna.glb":"42255971af5f","models/curogana.glb":"180adead51bb","models/dryad.glb":"557ade7f9446","models/elion.glb":"b872b04f787d","models/flesh_golem.glb":"cb84b4870f20","models/ghast.glb":"6371391d8711","models/ghoul.glb":"16aa31da33b2","models/giant_badger.glb":"bca1c07c4dc5","models/giant_wasp.glb":"061a457cbdcb","models/goblin.glb":"f73621e500a9","models/goblin_boss.glb":"5c70d30fc977","models/green_hag.glb":"3c4123862677","models/guy.glb":"d9c8624b83c0","models/harpy.glb":"1ce452efd4c1","models/homunculus.glb":"8319303f9e44","models/iak.glb":"d0fd5513aa63","models/ilyra.glb":"e80cb47c5b14","models/kahiko.glb":"bdb26c299ddc","models/kobold_warrior.glb":"46cbf51bb710","models/mara.glb":"cb6aa0365609","models/mummy.glb":"e5329cfb5594","models/naniya.glb":"f221f168ebdb","models/ogre.glb":"37430d477415","models/orc_berserker.glb":"e9656d31430c","models/orc_chief.glb":"f274d5a43590","models/orc_warrior.glb":"179bce3eecc2","models/orrin.glb":"16efa6e108f3","models/owlbear.glb":"c22b211b04ab","models/panther.glb":"4c95a4edb852","models/rowan.glb":"4cd0297819cb","models/satyr.glb":"2b4216e8cfd4","models/sea_hag.glb":"06f0e5bf3d39","models/sera.glb":"65a9c9c2c020","models/shadow.glb":"2f42b2566caa","models/skeleton.glb":"6a5ab59b8437","models/specter.glb":"a65586d24bca","models/sprite.glb":"2506b2b5039e","models/steam_mephit.glb":"beac1f5703cf","models/vesper.glb":"f7dc20207b3c","models/violet_fungus.glb":"32947ad09172","models/wight.glb":"b16ef52407a4","models/will_o_wisp.glb":"27f3a9e31f49","models/wolf.glb":"0a7c1cea8e6b","models/zombie.glb":"f658062129d1","props/brazier.glb":"d1119e0d4198","props/diorama/altar.glb":"790da69ca574","props/diorama/barrel.glb":"57935c64f53d","props/diorama/barricade.glb":"d2f37d631214","props/diorama/bell.glb":"9d8fc41592f4","props/diorama/bench.glb":"58792114ed6e","props/diorama/boulder.glb":"2f7b77949f3a","props/diorama/boulder2.glb":"492c590bbf5f","props/diorama/boulder_lo.glb":"f3d33c3b80f4","props/diorama/brazier.glb":"43ed0f182121","props/diorama/bush.glb":"85f3971af1aa","props/diorama/column.glb":"2924f3947369","props/diorama/column_lo.glb":"5e278699f316","props/diorama/crate.glb":"8861a278b434","props/diorama/crystal.glb":"f98191d24cd1","props/diorama/keeper.glb":"b314912295cf","props/diorama/keeper_head.glb":"977dd2d4246a","props/diorama/kiln.glb":"1869bda61839","props/diorama/lantern.glb":"06643bb07910","props/diorama/oak.glb":"db1a51a9ef24","props/diorama/oak2.glb":"dc4afcc1e0e5","props/diorama/oak2_lo.glb":"67f6dd9d71c1","props/diorama/oak3.glb":"7ae6e0d3abcb","props/diorama/oak3_lo.glb":"5e51b57b382b","props/diorama/oak_lo.glb":"f0e268902411","props/diorama/orevein.glb":"9b6c1b5b67cb","props/diorama/pillar.glb":"ce2bddd3ff3c","props/diorama/pine.glb":"9992a0bccec0","props/diorama/pine2.glb":"f907bf204e48","props/diorama/pine2_lo.glb":"d4bf031edc21","props/diorama/pine3.glb":"2666317ca809","props/diorama/pine3_lo.glb":"028f777f9fab","props/diorama/pine_lo.glb":"c5d42629f2cd","props/diorama/ruin.glb":"451b6316c22a","props/diorama/sarcophagus.glb":"97fc5ca10f90","props/diorama/shelf.glb":"0ff67b94c0f6","props/diorama/stalagmite.glb":"3acd0bc91a77","props/diorama/stalagmite_lo.glb":"c522138efd77","props/diorama/stump.glb":"3bacd19a3400","props/diorama/table.glb":"65250b23c8a3","props/oak_tree.glb":"f973ba6c323a","props/sarcophagus.glb":"983314fb98b3","textures/diorama/calm_ashlar.webp":"af6adc83daf6","textures/diorama/calm_ashlar_normal.webp":"dc7a3e782287","textures/diorama/calm_ashlar_rough.webp":"00661dabd0e2","textures/diorama/calm_moss.webp":"3e45bba8ee06","textures/diorama/calm_moss_normal.webp":"5a426d80b7e3","textures/diorama/calm_moss_rough.webp":"bbcf983b9d66","textures/diorama/calm_walnut.webp":"dd55503384f5","textures/diorama/calm_walnut_normal.webp":"4186cf09568c","textures/diorama/calm_walnut_rough.webp":"009116fdf1f6","textures/diorama/cave.webp":"1cbba5b6d839","textures/diorama/cave2.webp":"05c16479367f","textures/diorama/dirt.webp":"2378ca05226f","textures/diorama/dm_screen_center.webp":"86705025a9b0","textures/diorama/dm_screen_center_normal.webp":"0d8e971dfcab","textures/diorama/dm_screen_center_rough.webp":"022b9c3f2a7e","textures/diorama/dm_screen_left.webp":"8096d3c7f136","textures/diorama/dm_screen_left_normal.webp":"721b2ae08c3a","textures/diorama/dm_screen_left_rough.webp":"674ac13b0361","textures/diorama/dm_screen_right.webp":"bf4eefb70467","textures/diorama/dm_screen_right_normal.webp":"1baacde463a9","textures/diorama/dm_screen_right_rough.webp":"5db350ba1ee0","textures/diorama/flag.webp":"ea22c7db9641","textures/diorama/grass.webp":"526ec9a2840a","textures/diorama/honed_slate.webp":"6e100d0d657e","textures/diorama/honed_slate_normal.webp":"f594b2b2cf4c","textures/diorama/honed_slate_rough.webp":"a5742caeadcc","textures/diorama/kiln.webp":"d64dd99b7be3","textures/diorama/leaves.webp":"e5c8a954f659","textures/diorama/moss.webp":"c2d3f1deba43","textures/diorama/snow.webp":"7aea5bbdd0fa","textures/diorama/snow2.webp":"684920bad401","textures/diorama/study.webp":"71eafe169dc4","textures/mausoleum/floor_albedo.webp":"1c6bceb4ea9f","textures/mausoleum/floor_normal.webp":"95326e9be847","textures/mausoleum/floor_orm.webp":"08f8dca1306c","textures/mausoleum/floor_slab_albedo.webp":"414f021986b0","textures/mausoleum/floor_slab_normal.webp":"0767504a141a","textures/mausoleum/floor_slab_orm.webp":"547acec34e68","textures/mausoleum/wall_albedo.webp":"a2b23f4f02ce","textures/mausoleum/wall_normal.webp":"c9bc3bae08fb","textures/mausoleum/wall_orm.webp":"2d0bfec395d4","textures/mausoleum/window_albedo.webp":"60e027194ed3"});function Yo(s){let e=AS[s];return e?`${s}?v=${e}`:s}var tr=Object.freeze({mara:Object.freeze({file:"models/mara.glb",height:1.28,group:"hero",walkSpeed:.96,runSpeed:2.0211}),guy:Object.freeze({file:"models/guy.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),elion:Object.freeze({file:"models/elion.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),ilyra:Object.freeze({file:"models/ilyra.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),curogana:Object.freeze({file:"models/curogana.glb",height:1.27,group:"hero",walkSpeed:.9525,runSpeed:2.0053}),chruna:Object.freeze({file:"models/chruna.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),vesper:Object.freeze({file:"models/vesper.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),naniya:Object.freeze({file:"models/naniya.glb",height:1.2,group:"hero",walkSpeed:.8996,runSpeed:1.894}),sera:Object.freeze({file:"models/sera.glb",height:1.28,group:"hero",walkSpeed:.96,runSpeed:2.0211}),kahiko:Object.freeze({file:"models/kahiko.glb",height:1.28,group:"hero",walkSpeed:.96,runSpeed:2.0211}),cassian:Object.freeze({file:"models/cassian.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),rowan:Object.freeze({file:"models/rowan.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),orrin:Object.freeze({file:"models/orrin.glb",height:1.12,group:"monster",walkSpeed:.84,runSpeed:1.768}),skeleton:Object.freeze({file:"models/skeleton.glb",height:1.25,group:"undead"}),zombie:Object.freeze({file:"models/zombie.glb",height:1.25,group:"undead"}),ghoul:Object.freeze({file:"models/ghoul.glb",height:1.22,group:"undead"}),ghast:Object.freeze({file:"models/ghast.glb",height:1.36,group:"undead"}),shadow:Object.freeze({file:"models/shadow.glb",height:1.28,group:"undead",ghost:.84,glow:"#2e1952",glowIntensity:.36}),specter:Object.freeze({file:"models/specter.glb",height:1.32,group:"undead",ghost:.74,glow:"#8fc5ff",glowIntensity:.32}),wight:Object.freeze({file:"models/wight.glb",height:1.38,group:"undead",glow:"#1a332b",glowIntensity:.14}),mummy:Object.freeze({file:"models/mummy.glb",height:1.34,group:"undead"}),goblin:Object.freeze({file:"models/goblin.glb",height:.98,group:"monster"}),goblin_boss:Object.freeze({file:"models/goblin_boss.glb",height:1.08,group:"monster"}),animated_armor:Object.freeze({file:"models/animated_armor.glb",height:1.36,group:"monster"}),kobold_warrior:Object.freeze({file:"models/kobold_warrior.glb",height:.94,group:"monster"}),violet_fungus:Object.freeze({file:"models/violet_fungus.glb",height:1.15,group:"monster"}),giant_wasp:Object.freeze({file:"models/giant_wasp.glb",height:1.02,group:"monster"}),satyr:Object.freeze({file:"models/satyr.glb",height:1.28,group:"monster"}),steam_mephit:Object.freeze({file:"models/steam_mephit.glb",height:.92,group:"monster"}),blink_dog:Object.freeze({file:"models/blink_dog.glb",height:.9,group:"monster"}),sprite:Object.freeze({file:"models/sprite.glb",height:.72,group:"monster"}),dryad:Object.freeze({file:"models/dryad.glb",height:1.32,group:"monster"}),bugbear_warrior:Object.freeze({file:"models/bugbear_warrior.glb",height:1.42,group:"monster"}),harpy:Object.freeze({file:"models/harpy.glb",height:1.32,group:"monster"}),sea_hag:Object.freeze({file:"models/sea_hag.glb",height:1.3,group:"monster"}),green_hag:Object.freeze({file:"models/green_hag.glb",height:1.34,group:"monster"}),will_o_wisp:Object.freeze({file:"models/will_o_wisp.glb",height:.88,group:"monster",ghost:.9,glow:"#78efff",glowIntensity:1.45,noShadow:!0}),ogre:Object.freeze({file:"models/ogre.glb",height:2.05,group:"monster"}),owlbear:Object.freeze({file:"models/owlbear.glb",height:1.85,group:"monster"}),flesh_golem:Object.freeze({file:"models/flesh_golem.glb",height:1.8,group:"monster"}),homunculus:Object.freeze({file:"models/homunculus.glb",height:.55,group:"monster"}),animated_flying_sword:Object.freeze({file:"models/animated_flying_sword.glb",height:.98,group:"monster"}),orc_warrior:Object.freeze({file:"models/orc_warrior.glb",height:1.42,group:"monster"}),orc_berserker:Object.freeze({file:"models/orc_berserker.glb",height:1.44,group:"monster"}),orc_chief:Object.freeze({file:"models/orc_chief.glb",height:1.46,group:"monster"}),iak:Object.freeze({file:"models/iak.glb",height:1.34,group:"hero",walkSpeed:1.005,runSpeed:2.1158}),wolf:Object.freeze({file:"models/wolf.glb",height:.9,group:"monster"}),panther:Object.freeze({file:"models/panther.glb",height:.88,group:"monster"}),boar:Object.freeze({file:"models/boar.glb",height:.86,group:"monster"}),giant_badger:Object.freeze({file:"models/giant_badger.glb",height:.85,group:"monster"}),black_bear:Object.freeze({file:"models/black_bear.glb",height:1.08,group:"monster"}),ape:Object.freeze({file:"models/ape.glb",height:1.12,group:"monster"})}),dg=Object.freeze(Object.keys(tr)),ug=Object.freeze({goblin_minion:Object.freeze({scale:.9,tint:"#e6edcf"}),otherworldly_steed:Object.freeze({scale:1.08,tint:"#f2ead4"})});function RS(s){if(!s)return null;for(let e of[s.content,String(s.id||"").split("-")[0],s.kind]){let t=String(e||"").toLowerCase();if(Object.hasOwn(ug,t))return ug[t]}return null}var CS=Object.freeze(["skeleton","zombie","ghoul","ghast","shadow","specter","wight","mummy"]),su=5*1024*1024,PS=2e4;function Qi(s){if(!s)return null;let e=String(s.wild_shape_form||"").toLowerCase();if(e&&Object.hasOwn(tr,e))return e;let t=String(s.base_id||"").toLowerCase(),n=String(s.id||"").split("-")[0].toLowerCase(),i=String(s.content||"").toLowerCase(),r=String(s.kind||"").toLowerCase(),o=a=>a.replace(/_l[1-5]$/,"");for(let a of[t,i,n,o(i),o(n),r])if(a){if(Object.hasOwn(tr,a))return a;if(a==="goblin_minion"||a==="goblin_warrior"||a==="vault_goblin")return"goblin";if(a==="vault_skeleton")return"skeleton";if(a==="rogue"||a.startsWith("rogue_")||a.startsWith("naniya"))return"naniya";if(a==="ranger"||a.startsWith("ranger_")||a.startsWith("rowan"))return"rowan";if(a==="druid"||a.startsWith("druid_")||a.startsWith("iak"))return"iak";if(a==="orrin_valecourt"||a.startsWith("orrin"))return"orrin";if(a==="orc_fighter"||a.startsWith("orc_fighter_"))return"orc_warrior";if(a==="orc_barbarian"||a.startsWith("orc_barbarian_"))return"orc_berserker";if(a==="orc_chief"||a.startsWith("orc_chief_"))return"orc_chief";if(a==="otherworldly_steed"||a.startsWith("otherworldly_steed")||a==="steed")return"blink_dog"}if(s.team==="heroes"){let a=o(t||i||n);return Object.hasOwn(tr,a)?a:a==="rogue"||a.startsWith("rogue_")?"naniya":a==="druid"||a.startsWith("druid_")||a==="iak"?"iak":a==="monk"||a.startsWith("monk_")||a==="kahiko"?"kahiko":a==="warlock"||a.startsWith("warlock_")||a==="cassian"?"cassian":a==="ranger"||a.startsWith("ranger_")||a==="rowan"?"rowan":r==="mage"||s.model?.base==="mage"?a==="curogana"?"curogana":"ilyra":a==="guy"?"guy":a==="elion"?"elion":a==="chruna"?"chruna":a==="vesper"?"vesper":a==="naniya"?"naniya":a==="iak"?"iak":a==="sera"?"sera":a==="kahiko"?"kahiko":a==="cassian"?"cassian":a==="rowan"?"rowan":"mara"}return r==="skeleton"?"skeleton":r==="goblin"?"goblin":null}function Xf(s){if(!(s instanceof ArrayBuffer)||s.byteLength<20||s.byteLength>su)throw new Error("Model GLB size is invalid.");let e=new DataView(s);if(e.getUint32(0,!0)!==1179937895||e.getUint32(4,!0)!==2||e.getUint32(8,!0)!==s.byteLength)throw new Error("Model GLB header is invalid.");let t=12,n=null;for(;t<s.byteLength;){if(t+8>s.byteLength)throw new Error("Truncated GLB.");let i=e.getUint32(t,!0),r=e.getUint32(t+4,!0);if(i%4||t+8+i>s.byteLength)throw new Error("Truncated GLB chunk.");if(t===12){if(r!==1313821514)throw new Error("GLB must start with JSON.");n=JSON.parse(new TextDecoder().decode(new Uint8Array(s,t+8,i)))}else if(r!==5130562)throw new Error("Unsupported GLB chunk.");t+=i+8}if((function i(r){if(!(!r||typeof r!="object")){if(Object.hasOwn(r,"uri"))throw new Error("GLB must contain no external resource URIs.");Object.values(r).forEach(i)}})(n),n?.asset?.version!=="2.0")throw new Error("Unsupported glTF version.");return n}function fg(s){let e=new Set,t=new Set;s.traverse(n=>{n.geometry?.dispose(),n.skeleton&&t.add(n.skeleton);for(let i of Array.isArray(n.material)?n.material:n.material?[n.material]:[]){for(let r of Object.values(i))r?.isTexture&&e.add(r);i.dispose()}}),t.forEach(n=>n.dispose()),e.forEach(n=>{n.dispose(),n.source?.data?.close?.()})}var IS=new Set(["turn_undead","preserve_life","shatter","thunderwave","burning_hands","dragons_breath","acid_splash","dreadful_glare","faerie_fire"]),DS=new Set(["slash","slam","rotting_fist","draining_swipe","claw","bite","punch","kick"]);function Vf(s,e,t){for(let i of e){let r=s.getObjectByName(i);if(r)return r}let n=new tn;return n.position.set(...t),s.add(n),n}function LS(s){let e=2166136261,t=String(s||"");for(let n=0;n<t.length;n++)e=Math.imul(e^t.charCodeAt(n),16777619);return(e>>>0)%1e3/1e3*6.283}function NS(s,e){let t=tr[e];if(!t)throw new Error(`Unknown cast key: ${e}`);let n=s.scene,i={};for(let c of s.animations||[]){i[c.name]=c;let h=c.name.toLowerCase();i[h]||(i[h]=c)}let r=0,o=!1,a=!1;function l(){o&&!r&&!a&&(a=!0,fg(n))}return{key:e,spec:t,clipNames:Object.keys(i),createInstance(c){if(o)return null;let h=tu(n);h.name=`cast-${e}`,h.position.y+=.1,h.userData.castKey=e;let u=RS(c),f=u?.scale||1;f!==1&&h.scale.multiplyScalar(f);let d=u?.tint?new st(u.tint):null,p=new Map,x=null,g=null;h.traverse(J=>{if(delete J.userData.unitId,J.name==="Goblin_Blade"&&(x=J),J.name==="Goblin_Bow"&&(g=J),!J.isMesh)return;J.userData.unitId=c.id,J.castShadow=!t.noShadow,J.receiveShadow=!t.noShadow;let Re=Ce=>{if(!p.has(Ce)){let ke=Ce.clone();if("emissiveMap"in ke&&(ke.emissiveMap=null),d&&ke.color&&ke.color.multiply(d),t.ghost&&(ke.transparent=!0,ke.opacity=t.ghost,ke.depthWrite=!0),t.glow&&ke.emissive){let ct=e==="will_o_wisp"&&/core/i.test(Ce.name||"");ke.emissive.set(ct?"#dffcff":t.glow),ke.emissiveIntensity=ct?2:t.glowIntensity||.3,ke.userData.restEmissive={color:ke.emissive.getHex(),intensity:ke.emissiveIntensity}}else ke.emissive&&ke.emissiveIntensity>0&&(ke.userData.restEmissive={color:ke.emissive.getHex(),intensity:ke.emissiveIntensity});ke.needsUpdate=!0,p.set(Ce,ke)}return p.get(Ce)};J.material=Array.isArray(J.material)?J.material.map(Re):Re(J.material)});let m=new tt;m.name="cast-motion",m.add(h);let y=new Qa(h),M={};for(let[J,Re]of Object.entries(i)){let Ce=y.clipAction(Re);Ce.setLoop(Vh,1),Ce.clampWhenFinished=!0,M[J]=Ce}let v=Vf(h,["WeaponR","Weapon.R","HandR","Hand.R","FistR","Fist.R"],[.22,t.height*.56,-.18]),C=Vf(h,["HandL","Hand.L","FistL","Fist.L","LowerArmL"],[-.22,t.height*.56,-.18]),R=Vf(h,["Head","Mummy_Head"],[0,t.height*.84,-.12]),S=LS(c.id),A=140,k=320,I=200,B=!1,F=null,G=0,O=null,q=0,oe=0,Y=0;function ye(J,Re,{instant:Ce=!1,clockMs:ke=null}={}){if(B)return!1;let ct=M[J]?J:"idle",de=M[ct];if(!de)return!1;let ve=ke!==null?ke:typeof performance<"u"?performance.now():Date.now(),Ye=de.getClip().duration||1,it=Math.max(0,Math.min(Ye-1e-4,Re)),Qe=ve<Y-1;!Ce&&F&&F!==ct&&M[F]?.isRunning()?(O&&O!==F&&M[O]&&M[O].stop(),O=F,q=G,oe=ve):Ce||O&&(O===ct||!M[O]?.isRunning())?(O&&O!==ct&&M[O]&&M[O].stop(),O=null):Qe&&O&&(oe=ve),Y=ve;let Ct=1;if(O&&M[O]){let ie=Math.max(0,Math.min(1,(ve-oe)/A));ie>=1?(M[O].stop(),O=null):Ct=ie*ie*(3-2*ie)}for(let[ie,Me]of Object.entries(M))ie!==ct&&ie!==O&&Me.isRunning()&&Me.stop();if(O&&M[O]){let ie=M[O];ie.isRunning()||ie.reset().play(),ie.enabled=!0,ie.setEffectiveWeight(1-Ct),ie.time=q}return de.isRunning()||de.reset().play(),de.enabled=!0,de.setEffectiveWeight(Ct),de.time=it,F=ct,G=it,y.update(0),h.updateMatrixWorld(!0),!0}function j(J){if(x&&g){let Re=J==="arrow";g.visible=Re,x.visible=!Re}}j(null);function me(){B||(m.position.set(0,0,0),m.rotation.set(0,0,0),j(null),ye("idle",0,{instant:!0}))}function De(J,Re=!1){if(B)return;if(m.position.set(0,0,0),m.rotation.set(0,0,0),Re&&M.guard){let de=M.guard.getClip().duration||.8;ye("guard",de*.42,{clockMs:J});return}let Ce=M.idle;if(!Ce)return;let ke=Math.max(.2,Ce.getClip().duration),ct=(J*85e-5+S)%ke;ye("idle",ct,{clockMs:J})}function Ke(J,Re=!1){if(B)return;let Ce=Re&&M.run?"run":M.walk?"walk":"idle",ke=M[Ce];if(!ke){m.position.y=.035*Math.abs(Math.sin(J*.012));return}let ct=Math.max(.2,ke.getClip().duration),de=Re?t.runSpeed:t.walkSpeed,Ye=de?1/(Re?I:k)/de:Re?.0028:.0022,it=(J*Ye+S*.2)%ct;ye(Ce,it,{clockMs:J})}function ot(J,Re){return J==="arrow"&&M.arrow?"arrow":Re==="dodge"||J==="dodge"?M.guard?"guard":"idle":J==="punch"&&M.punch?"punch":J==="kick"&&M.kick?"kick":DS.has(J)&&M.slash?"slash":J==="necrotic"?M.slash?"slash":"cast":IS.has(J)&&M.cast_area?"cast_area":M.cast?"cast":M.slash?"slash":"idle"}function ne(J=null){m.position.set(0,0,0),m.rotation.set(0,0,0),j(null),ye("idle",0,{clockMs:J})}function Ae(J,Re,Ce=null){if(B)return;if(Re<=0||Re>=800){ne(Re);return}j(J);let ke=ot(J,Ce),ct=M[ke];if(!ct){let Qe=Math.sin(Math.PI*Re/800);m.position.z=-.14*Qe,m.rotation.x=-.12*Qe;return}let de=ct.getClip().duration||.8,ve=de*.35,Ye=de*.56,it=Re<=280?Re/280*ve:Re<=420?ve+(Re-280)/140*(Ye-ve):Ye+(Re-420)/380*(de-Ye);ye(ke,it,{clockMs:Re})}function et(J){if(!(B||J<0)){if(J>=380){ne(J);return}if(M.hit){let Re=M.hit.getClip().duration||.5;ye("hit",J/380*Re,{clockMs:J})}else{let Re=Math.sin(Math.PI*J/380);m.position.z=.1*Re,m.rotation.x=.16*Re}}}function $e(J=9999){if(B||!M.death)return!1;m.position.set(0,0,0),m.rotation.set(0,0,0);let Re=M.death.getClip().duration||1,Ce=Math.min(Re-.001,Math.max(0,J/1e3));return ye("death",Ce,{clockMs:J,instant:J>=Re*1e3}),!0}let Ie={right:v,left:C,head:R,blade:v,bow:C,model:h,motion:m,mixer:y,isSkinned:Object.keys(i).length>0,reset:me,equip:j,idle:De,walk:Ke,pose:Ae,hit:et,death:$e,dispose(){B||(B=!0,y.stopAllAction(),y.uncacheRoot(h),h.traverse(J=>{J.skeleton&&J.skeleton.dispose()}),p.forEach(J=>J.dispose()),m.removeFromParent(),r--,l())}};return r++,me(),{model:m,rig:Ie,height:t.height*f+.1,ownMaterials:[...p.values()],castKey:e}},dispose(){o=!0,l()}}}async function US(s,e,t){let n=await e(s,{signal:t,redirect:"error",credentials:"same-origin",cache:"force-cache"});if(!n.ok||n.redirected)throw new Error(`Model unavailable (${n.status}).`);if(Number(n.headers.get("content-length"))>su)throw new Error("Model exceeds byte limit.");let r=n.body?.getReader();if(!r){let h=await n.arrayBuffer();if(h.byteLength>su)throw new Error("Model exceeds byte limit.");return h}let o=[],a=0;try{for(;;){let{value:h,done:u}=await r.read();if(u)break;if(a+=h.byteLength,a>su)throw new Error("Model exceeds byte limit.");o.push(h)}}catch(h){throw await r.cancel().catch(()=>{}),h}let l=new Uint8Array(a),c=0;for(let h of o)l.set(h,c),c+=h.byteLength;return l.buffer}async function HS(s,e){Xf(s);let t=new js;t.setURLModifier(i=>{if(!i.startsWith("blob:"))throw new Error("External model resource rejected.");return i});let n=await new qo(t).parseAsync(s,"");try{return NS(n,e)}catch(i){throw fg(n.scene),i}}var wl=new Map,Sl=new Map,Us=new Map,El=0,ru=new Set,Wf=new Set;function pg(s){return Wf.add(s),()=>Wf.delete(s)}function qf(){return Object.fromEntries(dg.map(s=>[s,Us.get(s)?.status||"unprepared"]))}function Yf(){return Object.fromEntries(CS.map(s=>[s,Us.get(s)?.status||"unprepared"]))}function ou(){let s=Us.get("ilyra")||Us.get("curogana");return{status:s?.status||"loaded",url:s?.url||null,error:s?.error||null,cast:qf(),undead:Yf()}}function au(s){let e=Qi(s);return e&&wl.get(e)?.createInstance(s)||null}function Kf(s){let e=Qi(s);return e?wl.has(e):!1}function Ko(s,{pageURL:e=globalThis.location?.href,fetcher:t=globalThis.fetch}={}){if(!Object.hasOwn(tr,s))return Promise.resolve("unknown");if(Sl.has(s))return Sl.get(s);let n;try{if(n=new URL("./"+Yo(tr[s].file),new URL("./",e)),n.origin!==new URL(e).origin||!["http:","https:"].includes(n.protocol))throw new Error("Unsupported model origin.")}catch(a){Us.set(s,{status:"fallback",error:String(a.message)});let l=Promise.resolve("fallback");return Sl.set(s,l),l}let i=El,r=new AbortController;ru.add(r),Us.set(s,{status:"loading",url:n.href,error:null});let o=(async()=>{let a=setTimeout(()=>r.abort(),PS);try{let l=await US(n.href,t,r.signal),c=await HS(l,s);if(El!==i||r.signal.aborted)return c.dispose(),"disposed";wl.set(s,c),Us.set(s,{status:"loaded",url:n.href,error:null});for(let h of[...Wf])try{h(s)}catch{}return"loaded"}catch(l){return El===i&&Us.set(s,{status:"fallback",url:n.href,error:String(l.message)}),El===i?"fallback":"disposed"}finally{clearTimeout(a),ru.delete(r)}})();return Sl.set(s,o),o}async function mg(s={}){let e=s.keys?s.keys.filter(t=>Object.hasOwn(tr,t)):dg;return await Promise.all(e.map(t=>Ko(t,s))),ou()}function gg(){El++,ru.forEach(s=>s.abort()),ru.clear(),wl.forEach(s=>s.dispose()),wl=new Map,Sl=new Map,Us=new Map}var _g=Object.freeze([{id:"ossuary",label:"Ancient Ossuary",preset:"bone_patrol",moteColor:"#d9d2be"},{id:"catacombs",label:"Mossy Ruin Court",preset:"ghoul_pack",moteColor:"#a8d48a"},{id:"caverns",label:"Frosted Soul Caverns",preset:"haunting",moteColor:"#7be8f2"},{id:"reliquary",label:"Gothic Reliquary",preset:"wights_retinue",moteColor:"#d8c49e"},{id:"sanctum",label:"Obsidian Sanctum",preset:"two_wights",moteColor:"#b98cff"},{id:"crucible",label:"Infernal Crucible",preset:"whole_crypt",moteColor:"#ff8538"},{id:"forged_hall",label:"Dwarven Forged Hall",preset:"vault",moteColor:"#f2be6b"},{id:"woodland",label:"Whispering Woodland",preset:null,moteColor:"#e2f2a0"},{id:"winter",label:"Winter Wood",preset:null,moteColor:"#eef6ff"},{id:"frost",label:"Frozen Pass",preset:null,moteColor:"#e2f0ff"},{id:"mausoleum",label:"Gothic Mausoleum",preset:null,moteColor:"#c48fff"},{id:"mausoleum_crypt",label:"Violet Ossuary",preset:null,moteColor:"#c9a6ff"},{id:"mausoleum_caves",label:"Violet Caverns",preset:null,moteColor:"#b98cff"}]),yg=Object.freeze({bone_patrol:"ossuary",ghoul_pack:"catacombs",haunting:"caverns",wights_retinue:"reliquary",two_wights:"sanctum",whole_crypt:"crucible",vault:"forged_hall"}),OS={vault:"forged_hall",caves:"caverns",pillars:"reliquary",rooms:"ossuary",open:"crucible"},Wn={ossuary:{id:"ossuary",bg:"#090d10",fog:"#090d10",slab:"#14181b",rim:"#786240",frame:"#1e2428",wallCap:"#565852",wallJoint:"#202321",pillarBody:"#62645c",pillarTrim:"#42453f",hemiSky:"#b8c4cf",hemiGround:"#343638",keyColor:"#ffd9a0",fillColor:"#5c7c99",torchColor:"#ff9c42",crystalColor:null,moteColor:"#ded6c1",floorRoughness:.88,floorMetalness:.04,bumpScale:.045},catacombs:{id:"catacombs",bg:"#080e0c",fog:"#080e0c",slab:"#111916",rim:"#526348",frame:"#1a2621",wallCap:"#455046",wallJoint:"#19221b",pillarBody:"#4d584d",pillarTrim:"#333d34",hemiSky:"#a8ccb8",hemiGround:"#29332b",keyColor:"#ffd296",fillColor:"#4c8577",torchColor:"#ff9638",crystalColor:null,moteColor:"#a8d98c",floorRoughness:.72,floorMetalness:.06,bumpScale:.055},caverns:{id:"caverns",bg:"#070e14",fog:"#070e14",slab:"#0f1a22",rim:"#486e78",frame:"#172630",wallCap:"#445863",wallJoint:"#18252e",pillarBody:"#495d69",pillarTrim:"#2f404a",hemiSky:"#a6dce8",hemiGround:"#273842",keyColor:"#cbe6ff",fillColor:"#3ec8d8",torchColor:"#6be4ff",crystalColor:"#56f0ff",moteColor:"#82f0ff",floorRoughness:.64,floorMetalness:.1,bumpScale:.052},reliquary:{id:"reliquary",bg:"#090b11",fog:"#090b11",slab:"#131620",rim:"#8f7244",frame:"#1d212e",wallCap:"#4d5261",wallJoint:"#1b1e29",pillarBody:"#555a6b",pillarTrim:"#7d653e",hemiSky:"#c6cee6",hemiGround:"#2f3240",keyColor:"#ffddab",fillColor:"#6682b8",torchColor:"#ffa247",crystalColor:null,moteColor:"#e6d2ab",floorRoughness:.44,floorMetalness:.16,bumpScale:.032},sanctum:{id:"sanctum",bg:"#090710",fog:"#090710",slab:"#13101d",rim:"#6f528f",frame:"#1d182b",wallCap:"#3e384f",wallJoint:"#161221",pillarBody:"#383347",pillarTrim:"#6c4f8c",hemiSky:"#cbb8eb",hemiGround:"#282136",keyColor:"#f5d0ff",fillColor:"#7e5ce0",torchColor:"#bf75ff",crystalColor:"#b366ff",moteColor:"#c48fff",floorRoughness:.48,floorMetalness:.2,bumpScale:.042,emissive:"#8f4dff",emissiveIntensity:.55},crucible:{id:"crucible",bg:"#0f0807",fog:"#0f0807",slab:"#1a1110",rim:"#99522c",frame:"#261816",wallCap:"#473936",wallJoint:"#1c1210",pillarBody:"#423533",pillarTrim:"#7d4427",hemiSky:"#e8c2ad",hemiGround:"#38231e",keyColor:"#ffbe7d",fillColor:"#bd4e2b",torchColor:"#ff6e24",crystalColor:"#ff5e1f",moteColor:"#ff8a3d",floorRoughness:.78,floorMetalness:.12,bumpScale:.055,emissive:"#ff5917",emissiveIntensity:.85},forged_hall:{id:"forged_hall",bg:"#0b0e10",fog:"#0b0e10",slab:"#161b1e",rim:"#8a693d",frame:"#22292d",wallCap:"#5c615d",wallJoint:"#222726",pillarBody:"#636964",pillarTrim:"#7d623b",hemiSky:"#d4cfc2",hemiGround:"#383834",keyColor:"#ffd89e",fillColor:"#5b8a96",torchColor:"#ff963b",crystalColor:null,moteColor:"#f0c475",floorRoughness:.8,floorMetalness:.08,bumpScale:.046},woodland:{id:"woodland",bg:"#08100c",fog:"#0a130e",slab:"#151b14",rim:"#6b573b",frame:"#232a1e",wallCap:"#4c5e3c",wallJoint:"#21281d",pillarBody:"#555b52",pillarTrim:"#6b5539",hemiSky:"#d4e6d6",hemiGround:"#343c2b",keyColor:"#ffe7ba",fillColor:"#66a89c",torchColor:"#ffd478",crystalColor:null,moteColor:"#e2f2a0",flame:Object.freeze({ember:"#f5a638",outer:"#ffd875",core:"#fff7d1"}),floorRoughness:.9,floorMetalness:.02,bumpScale:.046},winter:{id:"winter",bg:"#09111d",fog:"#0d1726",slab:"#121b27",rim:"#6b8098",frame:"#1c2838",wallCap:"#c2d3e6",wallJoint:"#233042",pillarBody:"#596778",pillarTrim:"#8ea4bc",hemiSky:"#b4cbe4",hemiGround:"#324a68",keyColor:"#c4daf2",fillColor:"#4c729e",torchColor:"#ffa236",crystalColor:null,moteColor:"#eef6ff",snowfall:!0,flame:Object.freeze({ember:"#f59424",outer:"#ffcf64",core:"#fff7d6"}),floorRoughness:.9,floorMetalness:.01,bumpScale:.044},frost:{id:"frost",bg:"#080e18",fog:"#0c1524",slab:"#121922",rim:"#6d8299",frame:"#1c2633",wallCap:"#b8cbe0",wallJoint:"#1f2936",pillarBody:"#5b6878",pillarTrim:"#8aa0b8",hemiSky:"#bad2ec",hemiGround:"#293d58",keyColor:"#c8dcf2",fillColor:"#4a7ba8",torchColor:"#ffa236",crystalColor:null,moteColor:"#e4f1ff",snowfall:!0,flame:Object.freeze({ember:"#f28c22",outer:"#ffcc5c",core:"#fff5d1"}),floorRoughness:.68,floorMetalness:.08,bumpScale:.048}},$f=Object.freeze({ember:"#8c3dff",outer:"#c782ff",core:"#f6e6ff"});Wn.mausoleum={...Wn.reliquary,id:"mausoleum",base:"reliquary",bg:"#0a0710",fog:"#0a0710",slab:"#14101c",rim:"#6f528f",frame:"#1d182b",hemiSky:"#cbb8eb",hemiGround:"#282136",keyColor:"#f0dcff",fillColor:"#7e5ce0",torchColor:"#bf75ff",moteColor:"#c48fff",flame:$f,veinColor:"rgba(196, 150, 255, 0.22)",inlay:"#6c5a8c",textures:{floor:{albedo:"textures/mausoleum/floor_albedo.webp",normal:"textures/mausoleum/floor_normal.webp",orm:"textures/mausoleum/floor_orm.webp"},floorAlt:{albedo:"textures/mausoleum/floor_slab_albedo.webp",normal:"textures/mausoleum/floor_slab_normal.webp",orm:"textures/mausoleum/floor_slab_orm.webp"},wall:{albedo:"textures/mausoleum/wall_albedo.webp",normal:"textures/mausoleum/wall_normal.webp",orm:"textures/mausoleum/wall_orm.webp"},window:"textures/mausoleum/window_albedo.webp"}};Wn.mausoleum_crypt={...Wn.ossuary,id:"mausoleum_crypt",base:"ossuary",bg:"#0a080e",fog:"#0a080e",rim:"#6a5a7e",hemiSky:"#c4b8dc",hemiGround:"#2c2834",fillColor:"#6e58b8",torchColor:"#b56dff",moteColor:"#c9a6ff",flame:$f};Wn.mausoleum_caves={...Wn.caverns,id:"mausoleum_caves",base:"caverns",bg:"#0a0712",fog:"#0a0712",slab:"#140f1e",rim:"#5e4a7a",frame:"#1b1528",wallCap:"#4a4258",wallJoint:"#1a1524",pillarBody:"#4d4560",pillarTrim:"#342c44",hemiSky:"#c7b6e8",hemiGround:"#2a2238",keyColor:"#e4d2ff",fillColor:"#8a5ee0",torchColor:"#b870ff",crystalColor:"#b366ff",moteColor:"#b98cff",flame:$f,veinColor:"rgba(196, 150, 255, 0.45)"};function Zf(s,e){if(e&&e!=="auto"){let n=OS[e]||e;if(Wn[n])return Wn[n]}if(s?.theme&&Wn[s.theme])return Wn[s.theme];if(s?.scene?.theme&&Wn[s.scene.theme])return Wn[s.scene.theme];if(Array.isArray(s?.tiles)&&s.tiles.some(n=>typeof n=="string"&&n.includes("T")))return Wn.woodland;let t=String(s?.family||s?.name||"").toLowerCase();return t.includes("glade")||t.includes("hollow")||t.includes("mire")||t.includes("forest")||t.includes("wood")?Wn.woodland:t.includes("cave")?Wn.caverns:t.includes("pillar")||t.includes("hall")?Wn.reliquary:t.includes("room")?Wn.ossuary:t.includes("open")?Wn.crucible:Wn.forged_hall}function Hn(s,e,t=1){let n=Math.imul(s*374761393+e*668265263+t*1442695041,1274126177);return n=(n^n>>>13)>>>0,n%1e4/1e4}function Or(s,e,t,n,i){let r=document.createElement("canvas");r.width=t,r.height=t,i(r.getContext("2d"),t);let o=new hi(r);return n&&(o.colorSpace=nn),o.wrapS=kn,o.wrapT=kn,o.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),e.add(o),o}function jf(s,e,t=.14,n=.08,i=1800){for(let r=0;r<i;r++){let o=Math.floor(Hn(r,1,7)*e),a=Math.floor(Hn(r,2,13)*e),l=1+r%3,c=1+(r>>1)%3;s.fillStyle=r%2===0?`rgba(0,0,0,${t})`:`rgba(255,255,255,${n})`,s.fillRect(o,a,l,c)}}function jo(s,e,t,n,i=1.6){s.strokeStyle=n,s.lineWidth=i,s.lineCap="round";for(let r=0;r<t;r++){let o=Hn(r,10,31)*e*.8+e*.1,a=Hn(r,20,37)*e*.8+e*.1;s.beginPath(),s.moveTo(o,a);for(let l=0;l<5;l++)o+=(Hn(r*7+l,3,41)-.5)*(e*.18),a+=(Hn(r*7+l,9,43)-.5)*(e*.18),s.lineTo(o,a);s.stroke()}}function xg(s,e,t,n){let i=`pbr-wall:${s.id}`,r=s.base||s.id;if(n.has(i))return n.get(i);let o=512,a=(u,f)=>{if(r==="woodland"){u.fillStyle=f?"#a0a0a0":"#40453e",u.fillRect(0,0,o,o);for(let d=0;d<26;d++){let p=Hn(d,3,211)*o,x=Hn(d,7,223)*o,g=28+Hn(d,11,227)*68,m=u.createRadialGradient(p,x,4,p,x,g),y=d%2===0;m.addColorStop(0,f?y?"rgba(235,235,235,0.40)":"rgba(42,42,42,0.42)":y?"rgba(104,108,98,0.28)":"rgba(24,28,24,0.46)"),m.addColorStop(1,"rgba(64,68,62,0)"),u.fillStyle=m,u.beginPath(),u.arc(p,x,g,0,Math.PI*2),u.fill()}if(jo(u,o,10,f?"#1a1a1a":"rgba(18, 22, 18, 0.78)",f?5:3.4),!f){let d=u.createLinearGradient(0,0,0,o*.36);d.addColorStop(0,"rgba(42, 68, 30, 0.72)"),d.addColorStop(1,"rgba(42, 68, 30, 0)"),u.fillStyle=d,u.fillRect(0,0,o,o*.36);let p=u.createLinearGradient(0,o,0,o*.62);p.addColorStop(0,"rgba(30, 50, 22, 0.82)"),p.addColorStop(1,"rgba(30, 50, 22, 0)"),u.fillStyle=p,u.fillRect(0,o*.62,o,o*.38)}}else if(r==="winter"){u.fillStyle=f?"#a2a2a2":"#3d4958",u.fillRect(0,0,o,o);for(let d=0;d<26;d++){let p=Hn(d,3,211)*o,x=Hn(d,7,223)*o,g=28+Hn(d,11,227)*68,m=u.createRadialGradient(p,x,4,p,x,g),y=d%2===0;m.addColorStop(0,f?y?"rgba(235,235,235,0.40)":"rgba(42,42,42,0.42)":y?"rgba(116,134,156,0.34)":"rgba(22,30,42,0.50)"),m.addColorStop(1,"rgba(60,72,88,0)"),u.fillStyle=m,u.beginPath(),u.arc(p,x,g,0,Math.PI*2),u.fill()}if(jo(u,o,10,f?"#1a1a1a":"rgba(18, 26, 38, 0.78)",f?5:3.2),!f){let d=u.createLinearGradient(0,0,0,o*.42);d.addColorStop(0,"rgba(216, 232, 246, 0.88)"),d.addColorStop(.55,"rgba(184, 206, 228, 0.44)"),d.addColorStop(1,"rgba(184, 206, 228, 0)"),u.fillStyle=d,u.fillRect(0,0,o,o*.42);let p=u.createLinearGradient(0,o,0,o*.68);p.addColorStop(0,"rgba(188, 208, 228, 0.64)"),p.addColorStop(1,"rgba(188, 208, 228, 0)"),u.fillStyle=p,u.fillRect(0,o*.68,o,o*.32)}}else if(r==="caverns"){u.fillStyle=f?"#9e9e9e":"#32414a",u.fillRect(0,0,o,o);for(let d=0;d<o;d+=34){u.strokeStyle=f?"#202020":"#18232b",u.lineWidth=f?7:5,u.beginPath(),u.moveTo(0,d);for(let p=0;p<=o;p+=48)u.lineTo(p,d+(Hn(p,d,83)-.5)*20);u.stroke()}}else if(r==="reliquary"){u.fillStyle=f?"#c8c8c8":"#3a3f4d",u.fillRect(0,0,o,o);for(let d=32;d<o;d+=64)u.fillStyle=f?"#505050":"#282c38",u.fillRect(d-10,36,20,o-72);f||(u.fillStyle="#755c38",u.fillRect(0,24,o,10),u.fillRect(0,o-34,o,10))}else{let d={ossuary:"#4d4c45",catacombs:"#3b453b",sanctum:"#282336",crucible:"#332624",forged_hall:"#454a48",frost:"#4d5866"};u.fillStyle=f?"#cccccc":d[r]||"#454a48",u.fillRect(0,0,o,o);let p=r==="sanctum"?3:5,x=o/p;for(let g=0;g<p;g++){let m=g*x,y=g%2*(o/4);if(!f)for(let M=0;M<4;M++){let v=(y+M*(o/2))%o,C=(Hn(M,g,97)-.5)*18;u.fillStyle=C>0?`rgba(255,255,255,${C/255})`:`rgba(0,0,0,${-C/255})`,u.fillRect(v,m+3,o/2-4,x-6)}u.strokeStyle=f?"#1a1a1a":r==="crucible"?"#5e2414":"#1b1e1d",u.lineWidth=f?9:6,u.beginPath(),u.moveTo(0,m),u.lineTo(o,m),u.stroke();for(let M of[y+o*.25,y+o*.75]){let v=M%o;u.beginPath(),u.moveTo(v,m),u.lineTo(v,m+x),u.stroke()}}if(!f&&r==="catacombs"){let g=u.createLinearGradient(0,o,0,o*.45);g.addColorStop(0,"rgba(38, 66, 32, 0.72)"),g.addColorStop(1,"rgba(38, 66, 32, 0)"),u.fillStyle=g,u.fillRect(0,o*.45,o,o*.55)}else if(!f&&r==="frost"){let g=u.createLinearGradient(0,0,0,o*.36);g.addColorStop(0,"rgba(214, 230, 245, 0.86)"),g.addColorStop(.55,"rgba(182, 206, 228, 0.36)"),g.addColorStop(1,"rgba(182, 206, 228, 0)"),u.fillStyle=g,u.fillRect(0,0,o,o*.36);let m=u.createLinearGradient(0,o,0,o*.66);m.addColorStop(0,"rgba(186, 210, 232, 0.55)"),m.addColorStop(1,"rgba(186, 210, 232, 0)"),u.fillStyle=m,u.fillRect(0,o*.66,o,o*.34),jo(u,o,5,"rgba(188, 224, 248, 0.32)",1.8)}}if(jf(u,o,.18,.08,2e3),!f){let d=u.createLinearGradient(0,o,0,o*.78);d.addColorStop(0,"rgba(0,0,0,0.48)"),d.addColorStop(1,"rgba(0,0,0,0)"),u.fillStyle=d,u.fillRect(0,o*.78,o,o*.22)}},l=Or(e,t,o,!0,u=>a(u,!1)),c=Or(e,t,o,!1,u=>a(u,!0)),h=new Qt({map:l,bumpMap:c,bumpScale:.05,roughness:.84,metalness:.06});return n.set(i,h),h}function vg(s,e,t,n){let i=`pbr-floor-ice:${s.id}`;if(n.has(i))return n.get(i);let r=512,o=Or(e,t,r,!0,h=>{h.fillStyle="#182b3f",h.fillRect(0,0,r,r),[[[10,10],[268,16],[244,248],[16,224]],[[282,14],[502,10],[498,256],[260,240]],[[14,238],[248,260],[270,500],[10,502]],[[264,254],[500,270],[502,502],[284,496]]].forEach((f,d)=>{let p=h.createLinearGradient(f[0][0],f[0][1],f[2][0],f[2][1]);p.addColorStop(0,d%2===0?"#9ab7cf":"#89a7c2"),p.addColorStop(.55,d%2===0?"#7494b0":"#6888a6"),p.addColorStop(1,"#557594"),h.fillStyle=p,h.beginPath(),f.forEach(([x,g],m)=>m===0?h.moveTo(x,g):h.lineTo(x,g)),h.closePath(),h.fill(),h.strokeStyle="rgba(218, 238, 252, 0.52)",h.lineWidth=3.5,h.stroke()});for(let f=0;f<18;f++){let d=Hn(f,4,601)*r,p=Hn(f,8,607)*r,x=22+Hn(f,11,613)*54,g=h.createRadialGradient(d,p,2,d,p,x);g.addColorStop(0,"rgba(216, 234, 248, 0.44)"),g.addColorStop(1,"rgba(216, 234, 248, 0)"),h.fillStyle=g,h.beginPath(),h.arc(d,p,x,0,Math.PI*2),h.fill()}jo(h,r,8,"rgba(226, 244, 255, 0.56)",1.7),jo(h,r,6,"rgba(14, 28, 46, 0.66)",2.2),jf(h,r,.08,.12,1600),h.strokeStyle="rgba(22, 40, 62, 0.72)",h.lineWidth=6,h.strokeRect(3,3,r-6,r-6)}),a=Or(e,t,r,!1,h=>{h.fillStyle="#d4d4d4",h.fillRect(0,0,r,r),jo(h,r,9,"#2a2a2a",3.4),h.strokeStyle="#1c1c1c",h.lineWidth=10,h.strokeRect(4,4,r-8,r-8),jf(h,r,.12,.12,1400)}),l=Or(e,t,r,!1,h=>{h.fillStyle="rgb(74, 74, 74)",h.fillRect(0,0,r,r);for(let u=0;u<18;u++){let f=Hn(u,4,601)*r,d=Hn(u,8,607)*r,p=22+Hn(u,11,613)*54,x=h.createRadialGradient(f,d,2,f,d,p);x.addColorStop(0,"rgba(210, 210, 210, 0.72)"),x.addColorStop(1,"rgba(74, 74, 74, 0)"),h.fillStyle=x,h.beginPath(),h.arc(f,d,p,0,Math.PI*2),h.fill()}}),c=new Qt({map:o,bumpMap:a,bumpScale:.036,roughnessMap:l,roughness:1,metalness:.14});return n.set(i,c),c}function bg(s,e){let n=Or(s,e,256,!0,r=>{r.fillStyle="#5c402b",r.fillRect(0,0,256,256);for(let o=0;o<110;o++){let a=o*29%256;r.strokeStyle=o%3===0?"rgba(22,13,8,0.45)":"rgba(130,94,62,0.25)",r.lineWidth=1+o%3,r.beginPath(),r.moveTo(0,a),r.bezierCurveTo(76.8,a+6,179.2,a-7,256,a+1),r.stroke()}r.strokeStyle="rgba(14,8,5,0.68)",r.lineWidth=3;for(let o of[64,128,192])r.beginPath(),r.moveTo(0,o),r.lineTo(256,o),r.stroke()}),i=Or(s,e,256,!1,r=>{r.fillStyle="#c4c4c4",r.fillRect(0,0,256,256),r.strokeStyle="#222222",r.lineWidth=4;for(let o of[64,128,192])r.beginPath(),r.moveTo(0,o),r.lineTo(256,o),r.stroke();for(let o=0;o<90;o++){let a=o*31%256;r.strokeStyle="#777777",r.lineWidth=1.2,r.beginPath(),r.moveTo(0,a),r.lineTo(256,a+2),r.stroke()}});return{map:n,bump:i}}var FS=2*1024*1024,kS=3*1024*1024,BS=15e3,Jf=new Map,lu=new Map,Mg=new Map;function Sg(s){return Mg.get(s)}function zS(s,e=globalThis.location?.href){let t=new URL("./",e),n=new URL(s,t);if(n.origin!==t.origin||!["http:","https:"].includes(n.protocol))throw new Error("Unsupported asset origin.");return n.href}async function Eg(s,e,t){let n=new AbortController,i=setTimeout(()=>n.abort(),BS);try{let r=await fetch(zS(Yo(s)),{signal:n.signal,redirect:"error",credentials:"same-origin",cache:"default"});if(!r.ok||r.redirected)throw new Error(`asset ${r.status}`);let o=String(r.headers.get("content-type")||"").split(";")[0].trim();if(t&&!t.includes(o))throw new Error(`asset type ${o}`);if(Number(r.headers.get("content-length"))>e)throw new Error("asset too large");let l=await r.arrayBuffer();if(l.byteLength>e)throw new Error("asset too large");return{buffer:l,type:o}}finally{clearTimeout(i)}}function GS(s){return Jf.has(s)||Jf.set(s,(async()=>{try{let{buffer:e,type:t}=await Eg(s,FS,["image/webp","image/png"]);return await createImageBitmap(new Blob([e],{type:t}),{imageOrientation:"flipY"})}catch{return null}})()),Jf.get(s)}async function nr(s,{srgb:e=!1,repeat:t=!0,anisotropy:n=4}={}){let i=await GS(s);if(!i)return null;let r=new In(i);return r.flipY=!1,e&&(r.colorSpace=nn),t&&(r.wrapS=r.wrapT=kn),r.anisotropy=n,r.needsUpdate=!0,r}async function wg(s,e,t,{anisotropy:n=4}={}){if(!e||!s)return!1;let[i,r,o]=await Promise.all([nr(e.albedo,{srgb:!0,anisotropy:n}),e.normal?nr(e.normal,{anisotropy:n}):null,e.orm?nr(e.orm,{anisotropy:n}):null]);if(!i)return[r,o].forEach(a=>a?.dispose()),!1;for(let a of[i,r,o])a&&t(a);return s.map=i,s.color?.set?.("#ffffff"),r&&(s.normalMap=r,s.normalScale=new _e(.9,.9),s.bumpMap=null),o&&(s.aoMap=o,s.aoMapIntensity=.85,s.roughnessMap=o,s.metalnessMap=o,s.roughness=1,s.metalness=1),s.emissiveMap=null,s.needsUpdate=!0,!0}function cu(s){return lu.has(s)||lu.set(s,(async()=>{try{let{buffer:e}=await Eg(s,kS,["model/gltf-binary","application/octet-stream"]);Xf(e);let t=new js;t.setURLModifier(i=>{if(!i.startsWith("blob:"))throw new Error("External model resource rejected.");return i});let n=await new qo(t).parseAsync(e,"");return lu.has(s)&&Mg.set(s,n.scene),n.scene}catch{return null}})()),lu.get(s)}var ds={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`};var fi=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},VS=new ji(-1,1,1,-1,0,1),Qf=class extends Zt{constructor(){super(),this.setAttribute("position",new Rt([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new Rt([0,2,0,0,2,0],2))}},WS=new Qf,fs=class{constructor(e){this._mesh=new Wt(WS,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,VS)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var ir=class extends fi{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof pn?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=di.clone(e.uniforms),this.material=new pn({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new fs(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Tl=class extends fi{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let i=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}},hu=class extends fi{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var uu=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new _e);this._width=n.width,this._height=n.height,t=new xn(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Tn}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new ir(ds),this.copyPass.material.blending=jn,this.timer=new Ja}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let i=0,r=this.passes.length;i<r;i++){let o=this.passes[i];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),o.needsSwap){if(n){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}Tl!==void 0&&(o instanceof Tl?n=!0:o instanceof hu&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new _e);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var du=class extends fi{constructor(e,t,n=null,i=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new st}render(e,t,n){let i=e.autoClear;e.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=i}};var Al={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new _e},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new Tt},cameraProjectionMatrixInverse:{value:new Tt},cameraWorldMatrix:{value:new Tt},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new U(-1,-1,-1)},sceneBoxMax:{value:new U(1,1,1)}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		varying vec2 vUv;
		uniform highp sampler2D tNormal;
		uniform highp sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform float cameraNear;
		uniform float cameraFar;
		uniform mat4 cameraProjectionMatrix;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform mat4 cameraWorldMatrix;
		uniform float radius;
		uniform float distanceExponent;
		uniform float thickness;
		uniform float distanceFallOff;
		uniform float scale;
		#if SCENE_CLIP_BOX == 1
			uniform vec3 sceneBoxMin;
			uniform vec3 sceneBoxMax;
		#endif

		#include <common>
		#include <packing>

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(vec3(ao), 1.)
		#endif

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		float getViewZ(const in float depth) {
			#if PERSPECTIVE_CAMERA == 1
				return perspectiveDepthToViewZ(depth, cameraNear, cameraFar);
			#else
				return orthographicDepthToViewZ(depth, cameraNear, cameraFar);
			#endif
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ? ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz : -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ? ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz : -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
			#if NORMAL_VECTOR_TYPE == 2
				return normalize(textureLod(tNormal, uv, 0.).rgb);
			#elif NORMAL_VECTOR_TYPE == 1
				return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
			#else
				return computeNormalFromDepth(uv);
			#endif
		}

		vec3 getSceneUvAndDepth(vec3 sampleViewPos) {
			vec4 sampleClipPos = cameraProjectionMatrix * vec4(sampleViewPos, 1.);
			vec2 sampleUv = sampleClipPos.xy / sampleClipPos.w * 0.5 + 0.5;
			float sampleSceneDepth = getDepth(sampleUv);
			return vec3(sampleUv, sampleSceneDepth);
		}

		void main() {
			float depth = getDepth(vUv.xy);

			#ifdef USE_REVERSED_DEPTH_BUFFER
				if (depth <= 0.0) {
					discard;
					return;
				}
			#else
				if (depth >= 1.0) {
					discard;
					return;
				}
			#endif

			vec3 viewPos = getViewPosition(vUv, depth);
			vec3 viewNormal = getViewNormal(vUv);

			float radiusToUse = radius;
			float distanceFalloffToUse = thickness;
			#if SCREEN_SPACE_RADIUS == 1
				float radiusScale = getViewPosition(vec2(0.5 + float(SCREEN_SPACE_RADIUS_SCALE) / resolution.x, 0.0), depth).x;
				radiusToUse *= radiusScale;
				distanceFalloffToUse *= radiusScale;
			#endif

			#if SCENE_CLIP_BOX == 1
				vec3 worldPos = (cameraWorldMatrix * vec4(viewPos, 1.0)).xyz;
				float boxDistance = length(max(vec3(0.0), max(sceneBoxMin - worldPos, worldPos - sceneBoxMax)));
				if (boxDistance > radiusToUse) {
					discard;
					return;
				}
			#endif

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
			vec3 randomVec = noiseTexel.xyz * 2.0 - 1.0;
			vec3 tangent = normalize(vec3(randomVec.xy, 0.));
			vec3 bitangent = vec3(-tangent.y, tangent.x, 0.);
			mat3 kernelMatrix = mat3(tangent, bitangent, vec3(0., 0., 1.));

			const int DIRECTIONS = SAMPLES < 30 ? 3 : 5;
			const int STEPS = (SAMPLES + DIRECTIONS - 1) / DIRECTIONS;
			float ao = 0.0;
			for (int i = 0; i < DIRECTIONS; ++i) {

				float angle = float(i) / float(DIRECTIONS) * PI;
				vec4 sampleDir = vec4(cos(angle), sin(angle), 0., 0.5 + 0.5 * noiseTexel.w);
				sampleDir.xyz = normalize(kernelMatrix * sampleDir.xyz);

				#if PERSPECTIVE_CAMERA == 1
					vec3 viewDir = normalize(-viewPos.xyz);
				#else
					vec3 viewDir = vec3(0., 0., 1.);
				#endif
				vec3 sliceBitangent = normalize(cross(sampleDir.xyz, viewDir));
				vec3 sliceTangent = cross(sliceBitangent, viewDir);
				vec3 normalInSlice = normalize(viewNormal - sliceBitangent * dot(viewNormal, sliceBitangent));

				vec3 tangentToNormalInSlice = cross(normalInSlice, sliceBitangent);
				vec2 cosHorizons = vec2(dot(viewDir, tangentToNormalInSlice), dot(viewDir, -tangentToNormalInSlice));

				for (int j = 0; j < STEPS; ++j) {
					vec3 sampleViewOffset = sampleDir.xyz * radiusToUse * sampleDir.w * pow(float(j + 1) / float(STEPS), distanceExponent);

					vec3 sampleSceneUvDepth = getSceneUvAndDepth(viewPos + sampleViewOffset);
					vec3 sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					vec3 viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.x += max(0., (sampleCosHorizon - cosHorizons.x) * mix(1., 2. / float(j + 2), distanceFallOff));
					}

					sampleSceneUvDepth = getSceneUvAndDepth(viewPos - sampleViewOffset);
					sampleSceneViewPos = getViewPosition(sampleSceneUvDepth.xy, sampleSceneUvDepth.z);
					viewDelta = sampleSceneViewPos - viewPos;
					if (abs(viewDelta.z) < thickness) {
						float sampleCosHorizon = dot(viewDir, normalize(viewDelta));
						cosHorizons.y += max(0., (sampleCosHorizon - cosHorizons.y) * mix(1., 2. / float(j + 2), distanceFallOff));
					}
				}

				vec2 sinHorizons = sqrt(1. - cosHorizons * cosHorizons);
				float nx = dot(normalInSlice, sliceTangent);
				float ny = dot(normalInSlice, viewDir);
				float nxb = 1. / 2. * (acos(cosHorizons.y) - acos(cosHorizons.x) + sinHorizons.x * cosHorizons.x - sinHorizons.y * cosHorizons.y);
				float nyb = 1. / 2. * (2. - cosHorizons.x * cosHorizons.x - cosHorizons.y * cosHorizons.y);
				float occlusion = nx * nxb + ny * nyb;
				ao += occlusion;
			}

			ao = clamp(ao / float(DIRECTIONS), 0., 1.);
		#if SCENE_CLIP_BOX == 1
			ao = mix(ao, 1., smoothstep(0., radiusToUse, boxDistance));
		#endif
			ao = pow(ao, scale);

			gl_FragColor = FRAGMENT_OUTPUT;
		}`},Rl={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform sampler2D tDepth;
		uniform float cameraNear;
		uniform float cameraFar;
		varying vec2 vUv;

		#include <packing>

		float getLinearDepth( const in vec2 screenPosition ) {
			#if PERSPECTIVE_CAMERA == 1
				float fragCoordZ = texture2D( tDepth, screenPosition ).x;
				float viewZ = perspectiveDepthToViewZ( fragCoordZ, cameraNear, cameraFar );
				return viewZToOrthographicDepth( viewZ, cameraNear, cameraFar );
			#else
				return texture2D( tDepth, screenPosition ).x;
			#endif
		}

		void main() {
			float depth = getLinearDepth( vUv );
			gl_FragColor = vec4( vec3( 1.0 - depth ), 1.0 );

		}`},fu={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`
		uniform float intensity;
		uniform sampler2D tDiffuse;
		varying vec2 vUv;

		void main() {
			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = vec4(mix(vec3(1.), texel.rgb, intensity), texel.a);
		}`};function Tg(s=5){let e=Math.floor(s)%2===0?Math.floor(s)+1:Math.floor(s),t=XS(e),n=t.length,i=new Uint8Array(n*4);for(let o=0;o<n;++o){let a=t[o],l=2*Math.PI*a/n,c=new U(Math.cos(l),Math.sin(l),0).normalize();i[o*4]=(c.x*.5+.5)*255,i[o*4+1]=(c.y*.5+.5)*255,i[o*4+2]=127,i[o*4+3]=255}let r=new gi(i,e,e);return r.wrapS=kn,r.wrapT=kn,r.needsUpdate=!0,r}function XS(s){let e=Math.floor(s)%2===0?Math.floor(s)+1:Math.floor(s),t=e*e,n=Array(t).fill(0),i=Math.floor(e/2),r=e-1;for(let o=1;o<=t;){if(i===-1&&r===e?(r=e-2,i=0):(r===e&&(r=0),i<0&&(i=e-1)),n[i*e+r]!==0){r-=2,i++;continue}else n[i*e+r]=o++;r++,i--}return n}var Cl={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:ep(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new _e},cameraProjectionMatrixInverse:{value:new Tt},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {
			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
		}`,fragmentShader:`

		varying vec2 vUv;

		uniform sampler2D tDiffuse;
		uniform sampler2D tNormal;
		uniform sampler2D tDepth;
		uniform sampler2D tNoise;
		uniform vec2 resolution;
		uniform mat4 cameraProjectionMatrixInverse;
		uniform float lumaPhi;
		uniform float depthPhi;
		uniform float normalPhi;
		uniform float radius;
		uniform int index;

		#include <common>
		#include <packing>

		#ifndef SAMPLE_LUMINANCE
		#define SAMPLE_LUMINANCE dot(vec3(0.2125, 0.7154, 0.0721), a)
		#endif

		#ifndef FRAGMENT_OUTPUT
		#define FRAGMENT_OUTPUT vec4(denoised, 1.)
		#endif

		float getLuminance(const in vec3 a) {
			return SAMPLE_LUMINANCE;
		}

		const vec3 poissonDisk[SAMPLES] = SAMPLE_VECTORS;

		vec3 getViewPosition( const in vec2 screenPosition, const in float depth ) {
			#ifdef USE_REVERSED_DEPTH_BUFFER
				vec4 clipSpacePosition = vec4( vec2( screenPosition ) * 2.0 - 1.0, depth, 1.0 );
			#else
				vec4 clipSpacePosition = vec4( vec3( screenPosition, depth ) * 2.0 - 1.0, 1.0 );
			#endif
			vec4 viewSpacePosition = cameraProjectionMatrixInverse * clipSpacePosition;
			return viewSpacePosition.xyz / viewSpacePosition.w;
		}

		float getDepth(const vec2 uv) {
			return textureLod(tDepth, uv.xy, 0.0).r;
		}

		float fetchDepth(const ivec2 uv) {
			return texelFetch(tDepth, uv.xy, 0).r;
		}

		vec3 computeNormalFromDepth(const vec2 uv) {
			vec2 size = vec2(textureSize(tDepth, 0));
			ivec2 p = ivec2(uv * size);
			float c0 = fetchDepth(p);
			float l2 = fetchDepth(p - ivec2(2, 0));
			float l1 = fetchDepth(p - ivec2(1, 0));
			float r1 = fetchDepth(p + ivec2(1, 0));
			float r2 = fetchDepth(p + ivec2(2, 0));
			float b2 = fetchDepth(p - ivec2(0, 2));
			float b1 = fetchDepth(p - ivec2(0, 1));
			float t1 = fetchDepth(p + ivec2(0, 1));
			float t2 = fetchDepth(p + ivec2(0, 2));
			float dl = abs((2.0 * l1 - l2) - c0);
			float dr = abs((2.0 * r1 - r2) - c0);
			float db = abs((2.0 * b1 - b2) - c0);
			float dt = abs((2.0 * t1 - t2) - c0);
			vec3 ce = getViewPosition(uv, c0).xyz;
			vec3 dpdx = (dl < dr) ?  ce - getViewPosition((uv - vec2(1.0 / size.x, 0.0)), l1).xyz
									: -ce + getViewPosition((uv + vec2(1.0 / size.x, 0.0)), r1).xyz;
			vec3 dpdy = (db < dt) ?  ce - getViewPosition((uv - vec2(0.0, 1.0 / size.y)), b1).xyz
									: -ce + getViewPosition((uv + vec2(0.0, 1.0 / size.y)), t1).xyz;
			return normalize(cross(dpdx, dpdy));
		}

		vec3 getViewNormal(const vec2 uv) {
		#if NORMAL_VECTOR_TYPE == 2
			return normalize(textureLod(tNormal, uv, 0.).rgb);
		#elif NORMAL_VECTOR_TYPE == 1
			return unpackRGBToNormal(textureLod(tNormal, uv, 0.).rgb);
		#else
			return computeNormalFromDepth(uv);
		#endif
		}

		void denoiseSample(in vec3 center, in vec3 viewNormal, in vec3 viewPos, in vec2 sampleUv, inout vec3 denoised, inout float totalWeight) {
			vec4 sampleTexel = textureLod(tDiffuse, sampleUv, 0.0);
			float sampleDepth = getDepth(sampleUv);
			vec3 sampleNormal = getViewNormal(sampleUv);
			vec3 neighborColor = sampleTexel.rgb;
			vec3 viewPosSample = getViewPosition(sampleUv, sampleDepth);

			float normalDiff = dot(viewNormal, sampleNormal);
			float normalSimilarity = pow(max(normalDiff, 0.), normalPhi);
			float lumaDiff = abs(getLuminance(neighborColor) - getLuminance(center));
			float lumaSimilarity = max(1.0 - lumaDiff / lumaPhi, 0.0);
			float depthDiff = abs(dot(viewPos - viewPosSample, viewNormal));
			float depthSimilarity = max(1. - depthDiff / depthPhi, 0.);
			float w = lumaSimilarity * depthSimilarity * normalSimilarity;

			denoised += w * neighborColor;
			totalWeight += w;
		}

		void main() {
			float depth = getDepth(vUv.xy);
			vec3 viewNormal = getViewNormal(vUv);
			if (depth == 1. || dot(viewNormal, viewNormal) == 0.) {
				discard;
				return;
			}
			vec4 texel = textureLod(tDiffuse, vUv, 0.0);
			vec3 center = texel.rgb;
			vec3 viewPos = getViewPosition(vUv, depth);

			vec2 noiseResolution = vec2(textureSize(tNoise, 0));
			vec2 noiseUv = vUv * resolution / noiseResolution;
			vec4 noiseTexel = textureLod(tNoise, noiseUv, 0.0);
	vec2 noiseVec = vec2(sin(noiseTexel[index % 4] * 2. * PI), cos(noiseTexel[index % 4] * 2. * PI));
	mat2 rotationMatrix = mat2(noiseVec.x, -noiseVec.y, noiseVec.x, noiseVec.y);

			float totalWeight = 1.0;
			vec3 denoised = texel.rgb;
			for (int i = 0; i < SAMPLES; i++) {
				vec3 sampleDir = poissonDisk[i];
				vec2 offset = rotationMatrix * (sampleDir.xy * (1. + sampleDir.z * (radius - 1.)) / resolution);
				vec2 sampleUv = vUv + offset;
				denoiseSample(center, viewNormal, viewPos, sampleUv, denoised, totalWeight);
			}

			if (totalWeight > 0.) {
				denoised /= totalWeight;
			}
			gl_FragColor = FRAGMENT_OUTPUT;
		}`};function ep(s,e,t){let n=qS(s,e,t),i="vec3[SAMPLES](";for(let r=0;r<s;r++){let o=n[r];i+=`vec3(${o.x}, ${o.y}, ${o.z})${r<s-1?",":")"}`}return i}function qS(s,e,t){let n=[];for(let i=0;i<s;i++){let r=2*Math.PI*e*i/s,o=Math.pow(i/(s-1),t);n.push(new U(Math.cos(r),Math.sin(r),o))}return n}var pu=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,i,r,o=.5*(Math.sqrt(3)-1),a=(e+t)*o,l=Math.floor(e+a),c=Math.floor(t+a),h=(3-Math.sqrt(3))/6,u=(l+c)*h,f=l-u,d=c-u,p=e-f,x=t-d,g,m;p>x?(g=1,m=0):(g=0,m=1);let y=p-g+h,M=x-m+h,v=p-1+2*h,C=x-1+2*h,R=l&255,S=c&255,A=this.perm[R+this.perm[S]]%12,k=this.perm[R+g+this.perm[S+m]]%12,I=this.perm[R+1+this.perm[S+1]]%12,B=.5-p*p-x*x;B<0?n=0:(B*=B,n=B*B*this._dot(this.grad3[A],p,x));let F=.5-y*y-M*M;F<0?i=0:(F*=F,i=F*F*this._dot(this.grad3[k],y,M));let G=.5-v*v-C*C;return G<0?r=0:(G*=G,r=G*G*this._dot(this.grad3[I],v,C)),70*(n+i+r)}noise3d(e,t,n){let i,r,o,a,c=(e+t+n)*.3333333333333333,h=Math.floor(e+c),u=Math.floor(t+c),f=Math.floor(n+c),d=1/6,p=(h+u+f)*d,x=h-p,g=u-p,m=f-p,y=e-x,M=t-g,v=n-m,C,R,S,A,k,I;y>=M?M>=v?(C=1,R=0,S=0,A=1,k=1,I=0):y>=v?(C=1,R=0,S=0,A=1,k=0,I=1):(C=0,R=0,S=1,A=1,k=0,I=1):M<v?(C=0,R=0,S=1,A=0,k=1,I=1):y<v?(C=0,R=1,S=0,A=0,k=1,I=1):(C=0,R=1,S=0,A=1,k=1,I=0);let B=y-C+d,F=M-R+d,G=v-S+d,O=y-A+2*d,q=M-k+2*d,oe=v-I+2*d,Y=y-1+3*d,ye=M-1+3*d,j=v-1+3*d,me=h&255,De=u&255,Ke=f&255,ot=this.perm[me+this.perm[De+this.perm[Ke]]]%12,ne=this.perm[me+C+this.perm[De+R+this.perm[Ke+S]]]%12,Ae=this.perm[me+A+this.perm[De+k+this.perm[Ke+I]]]%12,et=this.perm[me+1+this.perm[De+1+this.perm[Ke+1]]]%12,$e=.6-y*y-M*M-v*v;$e<0?i=0:($e*=$e,i=$e*$e*this._dot3(this.grad3[ot],y,M,v));let Ie=.6-B*B-F*F-G*G;Ie<0?r=0:(Ie*=Ie,r=Ie*Ie*this._dot3(this.grad3[ne],B,F,G));let J=.6-O*O-q*q-oe*oe;J<0?o=0:(J*=J,o=J*J*this._dot3(this.grad3[Ae],O,q,oe));let Re=.6-Y*Y-ye*ye-j*j;return Re<0?a=0:(Re*=Re,a=Re*Re*this._dot3(this.grad3[et],Y,ye,j)),32*(i+r+o+a)}noise4d(e,t,n,i){let r=this.grad4,o=this.simplex,a=this.perm,l=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,h,u,f,d,p,x=(e+t+n+i)*l,g=Math.floor(e+x),m=Math.floor(t+x),y=Math.floor(n+x),M=Math.floor(i+x),v=(g+m+y+M)*c,C=g-v,R=m-v,S=y-v,A=M-v,k=e-C,I=t-R,B=n-S,F=i-A,G=k>I?32:0,O=k>B?16:0,q=I>B?8:0,oe=k>F?4:0,Y=I>F?2:0,ye=B>F?1:0,j=G+O+q+oe+Y+ye,me=o[j][0]>=3?1:0,De=o[j][1]>=3?1:0,Ke=o[j][2]>=3?1:0,ot=o[j][3]>=3?1:0,ne=o[j][0]>=2?1:0,Ae=o[j][1]>=2?1:0,et=o[j][2]>=2?1:0,$e=o[j][3]>=2?1:0,Ie=o[j][0]>=1?1:0,J=o[j][1]>=1?1:0,Re=o[j][2]>=1?1:0,Ce=o[j][3]>=1?1:0,ke=k-me+c,ct=I-De+c,de=B-Ke+c,ve=F-ot+c,Ye=k-ne+2*c,it=I-Ae+2*c,Qe=B-et+2*c,Ct=F-$e+2*c,ie=k-Ie+3*c,Me=I-J+3*c,Oe=B-Re+3*c,Fe=F-Ce+3*c,z=k-1+4*c,ut=I-1+4*c,qe=B-1+4*c,ht=F-1+4*c,Pe=g&255,at=m&255,We=y&255,Ve=M&255,H=a[Pe+a[at+a[We+a[Ve]]]]%32,P=a[Pe+me+a[at+De+a[We+Ke+a[Ve+ot]]]]%32,K=a[Pe+ne+a[at+Ae+a[We+et+a[Ve+$e]]]]%32,be=a[Pe+Ie+a[at+J+a[We+Re+a[Ve+Ce]]]]%32,te=a[Pe+1+a[at+1+a[We+1+a[Ve+1]]]]%32,we=.6-k*k-I*I-B*B-F*F;we<0?h=0:(we*=we,h=we*we*this._dot4(r[H],k,I,B,F));let Ue=.6-ke*ke-ct*ct-de*de-ve*ve;Ue<0?u=0:(Ue*=Ue,u=Ue*Ue*this._dot4(r[P],ke,ct,de,ve));let ce=.6-Ye*Ye-it*it-Qe*Qe-Ct*Ct;ce<0?f=0:(ce*=ce,f=ce*ce*this._dot4(r[K],Ye,it,Qe,Ct));let ue=.6-ie*ie-Me*Me-Oe*Oe-Fe*Fe;ue<0?d=0:(ue*=ue,d=ue*ue*this._dot4(r[be],ie,Me,Oe,Fe));let Xe=.6-z*z-ut*ut-qe*qe-ht*ht;return Xe<0?p=0:(Xe*=Xe,p=Xe*Xe*this._dot4(r[te],z,ut,qe,ht)),27*(h+u+f+d+p)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,i){return e[0]*t+e[1]*n+e[2]*i}_dot4(e,t,n,i,r){return e[0]*t+e[1]*n+e[2]*i+e[3]*r}};var $o=class s extends fi{constructor(e,t,n=512,i=512,r,o,a){super(),this.width=n,this.height=i,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=Tg(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new xn(this.width,this.height,{type:Tn,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new pn({defines:Object.assign({},Al.defines),uniforms:di.clone(Al.uniforms),vertexShader:Al.vertexShader,fragmentShader:Al.fragmentShader,blending:jn,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new qa,this.normalMaterial.blending=jn,this.pdMaterial=new pn({defines:Object.assign({},Cl.defines),uniforms:di.clone(Cl.uniforms),vertexShader:Cl.vertexShader,fragmentShader:Cl.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new pn({defines:Object.assign({},Rl.defines),uniforms:di.clone(Rl.uniforms),vertexShader:Rl.vertexShader,fragmentShader:Rl.fragmentShader,blending:jn}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new pn({uniforms:di.clone(ds.uniforms),vertexShader:ds.vertexShader,fragmentShader:ds.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:il,blendDst:Dr,blendEquation:zi,blendSrcAlpha:nl,blendDstAlpha:Dr,blendEquationAlpha:zi}),this.blendMaterial=new pn({uniforms:di.clone(fu.uniforms),vertexShader:fu.vertexShader,fragmentShader:fu.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:nh,blendSrc:il,blendDst:Dr,blendEquation:zi,blendSrcAlpha:nl,blendDstAlpha:Dr,blendEquationAlpha:zi}),this._fsQuad=new fs(null),this._originalClearColor=new st,this.setGBuffer(r?r.depthTexture:void 0,r?r.normalTexture:void 0),o!==void 0&&this.updateGtaoMaterial(o),a!==void 0&&this.updatePdMaterial(a)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let i=new Ki;i.format=Zi,i.type=Ls,this.normalRenderTarget=new xn(this.width,this.height,{minFilter:_n,magFilter:_n,type:Tn,depthTexture:i})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let n=this.normalTexture?1:0;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=ep(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,n){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case s.OUTPUT.Off:break;case s.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=n.texture,this.copyMaterial.blending=jn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=jn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=jn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=jn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=n.texture,this.copyMaterial.blending=jn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,n,i,r){e.getClearColor(this._originalClearColor);let o=e.getClearAlpha(),a=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,i!=null&&(e.setClearColor(i),e.setClearAlpha(r||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=a,e.setClearColor(this._originalClearColor),e.setClearAlpha(o)}_renderOverride(e,t,n,i,r){e.getClearColor(this._originalClearColor);let o=e.getClearAlpha(),a=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,i=t.clearColor||i,r=t.clearAlpha||r,i!=null&&(e.setClearColor(i),e.setClearAlpha(r||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=a,e.setClearColor(this._originalClearColor),e.setClearAlpha(o)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(n){(n.isPoints||n.isLine||n.isLine2)&&n.visible&&(n.visible=!1,t.push(n))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new pu,n=e*e*4,i=new Uint8Array(n);for(let o=0;o<e;o++)for(let a=0;a<e;a++){let l=o,c=a;i[(o*e+a)*4]=(t.noise(l,c)*.5+.5)*255,i[(o*e+a)*4+1]=(t.noise(l+e,c)*.5+.5)*255,i[(o*e+a)*4+2]=(t.noise(l,c+e)*.5+.5)*255,i[(o*e+a)*4+3]=(t.noise(l+e,c+e)*.5+.5)*255}let r=new gi(i,e,e,xi,$n);return r.wrapS=kn,r.wrapT=kn,r.needsUpdate=!0,r}};$o.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Ag={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new st(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`};var Zo=class s extends fi{constructor(e,t=1,n,i){super(),this.strength=t,this.radius=n,this.threshold=i,this.resolution=e!==void 0?new _e(e.x,e.y):new _e(256,256),this.clearColor=new st(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new xn(r,o,{type:Tn,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new xn(r,o,{type:Tn,depthBuffer:!1});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let f=new xn(r,o,{type:Tn,depthBuffer:!1});f.texture.name="UnrealBloomPass.v"+h,f.texture.generateMipmaps=!1,this.renderTargetsVertical.push(f),r=Math.round(r/2),o=Math.round(o/2)}let a=Ag;this.highPassUniforms=di.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new pn({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new _e(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new U(1,1,1),new U(1,1,1),new U(1,1,1),new U(1,1,1),new U(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=di.clone(ds.uniforms),this.blendMaterial=new pn({uniforms:this.copyUniforms,vertexShader:ds.vertexShader,fragmentShader:ds.fragmentShader,premultipliedAlpha:!0,blending:Pn,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new st,this._oldClearAlpha=1,this._basic=new $t,this._fsQuad=new fs(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),i=Math.round(t/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new _e(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(e,t,n,i,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(n*n))/n);let i=[],r=[];for(let o=1;o<e;o+=2){let a=t[o],l=o+1<e?t[o+1]:0,c=a+l;i.push((o*a+(o+1)*l)/c),r.push(c)}return new pn({defines:{KERNEL_PAIRS:i.length},uniforms:{colorTexture:{value:null},invSize:{value:new _e(.5,.5)},direction:{value:new _e(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:i},gaussianWeights:{value:r}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new pn({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};Zo.BlurDirectionX=new _e(1,0);Zo.BlurDirectionY=new _e(0,1);var Pl={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`};var mu=class extends fi{constructor(){super(),this.isOutputPass=!0,this.uniforms=di.clone(Pl.uniforms),this.material=new Co({name:Pl.name,uniforms:this.uniforms,vertexShader:Pl.vertexShader,fragmentShader:Pl.fragmentShader}),this._fsQuad=new fs(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},Xt.getTransfer(this._outputColorSpace)===rn&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===sl?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===rl?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===ol?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Ds?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===ll?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===cl?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===al&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var np=new Set(["woodland","winter","frost"]),gu={woodland:{skyTop:"#5d86a3",skyHorizon:"#c9cdb0",hemi:["#e2ecd8","#33402a",1.7],key:["#ffe1b2",3.82],fill:["#7fb3c4",.8],rim:["#fff1c9",1.5],grade:{lift:[0,.002,0],gamma:[1,1,1.02],gain:[1.03,1.02,.96],sat:1.04,vignette:.36},exposure:1,bloom:[.3,.6,.92],shafts:"#fff2c0"},winter:{skyTop:"#4d6688",skyHorizon:"#bccadb",hemi:["#d4e2f2","#3e4e66",1],key:["#ffdcb4",2.5],fill:["#7896c4",.6],rim:["#d9ebff",1.2],grade:{lift:[0,.004,.012],gamma:[.93,.95,.98],gain:[.98,1,1.03],sat:1.06,vignette:.4},exposure:.86,bloom:[.14,.5,1.05],shafts:"#e8f2ff",haze:"#8fa3ba",hazeRange:[11,60]},dungeon:{skyTop:"#000000",skyHorizon:"#000000",hemi:[null,null,1.15],key:[null,2.3],fill:[null,.55],rim:["#ffd9a8",1.4],lamp:2.6,grade:{lift:[0,0,.002],gamma:[1,1,1],gain:[1.05,1,.97],sat:1.02,vignette:.4},exposure:1.2,bloom:[.34,.62,.94],shafts:null}};function YS(s){let e=s.base||s.id;return e==="woodland"?gu.woodland:e==="winter"||e==="frost"?gu.winter:gu.dungeon}function Cg(s,e){let t=YS(s),n=e==="bright";if(!n&&e!=="directional")return t;let i=t===gu.dungeon,[r,o,a]=t.bloom;return{...t,keyOffset:[-14,12,6],hemi:[i?"#c1cceb":t.hemi[0],n?"#bcb1a4":t.hemi[1],t.hemi[2]*(n?1.18:.74)],key:[t.key[0],t.key[1]*(i?1.65:1.34)],fill:[t.fill[0],t.fill[1]*(n?1.35:.78)],rim:[t.rim[0],t.rim[1]*.82],lamp:(t.lamp||0)*.31,exposure:t.exposure*(n?1.08:1),bloom:[r*.65,o,a+.1]}}var Rg={uniforms:{tDiffuse:{value:null},lift:{value:new U},gamma:{value:new U(1,1,1)},gain:{value:new U(1,1,1)},saturation:{value:1},vignette:{value:.4},grain:{value:.22},resolution:{value:new _e(1,1)}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
    uniform sampler2D tDiffuse; uniform vec3 lift; uniform vec3 gamma; uniform vec3 gain;
    uniform float saturation; uniform float vignette; uniform float grain; uniform vec2 resolution;
    varying vec2 vUv;
    void main() {
      vec4 c = texture2D(tDiffuse, vUv);
      vec3 col = max(c.rgb, 0.0);
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = max(mix(vec3(l), col, saturation), 0.0);
      col = max(gain * col + lift * (1.0 - clamp(col, 0.0, 1.0)), 0.0);
      col = pow(col, 1.0 / gamma);
      vec2 d = (vUv - 0.5) * vec2(min(1.7, resolution.x / resolution.y), 1.0);
      col *= 1.0 - vignette * smoothstep(0.35, 1.05, length(d));
      float n = fract(sin(dot(floor(vUv * resolution), vec2(12.9898, 78.233))) * 43758.5453);
      col += (n - 0.5) * grain * 0.012;
      gl_FragColor = vec4(col, 1.0);
    }`},KS={uniforms:{tDiffuse:{value:null},delta:{value:new _e(1,0)},resolution:{value:new _e(1,1)},focus:{value:.47},band:{value:.24},amount:{value:.78}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
    uniform sampler2D tDiffuse; uniform vec2 delta; uniform vec2 resolution; uniform float focus; uniform float band; uniform float amount;
    varying vec2 vUv;
    void main() {
      float k = smoothstep(band, band + 0.32, abs(vUv.y - focus)) * amount;
      if (k < 0.01) { gl_FragColor = texture2D(tDiffuse, vUv); return; }
      vec4 sum = vec4(0.0); float ws = 0.0;
      for (int i = -4; i <= 4; i++) {
        float t = float(i) / 4.0; float w = exp(-t * t * 2.2);
        sum += texture2D(tDiffuse, vUv + delta * (t * k) / resolution) * w; ws += w;
      }
      gl_FragColor = sum / ws;
    }`},tp=class extends $o{_overrideVisibility(){super._overrideVisibility(),this.scene.traverseVisible(e=>{if(!e.material)return;let t=n=>!n.visible||n.transparent;(e.isSprite||e.isSky||(Array.isArray(e.material)?e.material.every(t):t(e.material)))&&(this._visibilityCache.push(e),e.visible=!1)})}};function Pg(s,e,t,n,i){if(!n||!s.extensions.has("EXT_color_buffer_float"))return{render:()=>s.render(e,t),setSize(){},setLight(){},dispose(){}};let r=new xn(1,1,{type:Tn,samples:Math.min(4,s.capabilities.maxSamples)}),o=new uu(s,new xn(1,1,{type:Tn,depthBuffer:!1}));o.setPixelRatio(1);let a=new du(e,t),l=new ir({uniforms:{tDiffuse:{value:null}},vertexShader:Rg.vertexShader,fragmentShader:"varying vec2 vUv; uniform sampler2D tDiffuse; void main(){ gl_FragColor = texture2D(tDiffuse, vUv); }"},"unused");l.uniforms.tDiffuse.value=r.texture,o.addPass(l);let c=new tp(e,t,1,1);c.output=$o.OUTPUT.Default,c.blendIntensity=.78,c.updateGtaoMaterial({radius:.53,distanceExponent:1.6,thickness:1.2,samples:12,distanceFallOff:1}),c.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,rings:2,samples:12}),i(c.normalMaterial),o.addPass(c);let h=new Zo(new _e(1,1),.34,.62,.94);o.addPass(h);let u=[[6,0],[0,6]].map(d=>{let p=new ir(KS);return p.uniforms.delta.value.set(...d),o.addPass(p),p}),f=new ir(Rg);return o.addPass(f),o.addPass(new mu),{render(){a.render(s,null,r),s.setRenderTarget(null),o.render()},setLight(d){let p=d.grade;f.uniforms.lift.value.set(...p.lift),f.uniforms.gamma.value.set(...p.gamma),f.uniforms.gain.value.set(...p.gain),f.uniforms.saturation.value=p.sat,f.uniforms.vignette.value=p.vignette,[h.strength,h.radius,h.threshold]=d.bloom},setSize(d,p){let x=Math.min(s.getPixelRatio(),Math.sqrt(27e5/(d*p))),g=Math.max(1,Math.round(d*x)),m=Math.max(1,Math.round(p*x));if(!(r.width===g&&r.height===m)){r.setSize(g,m),o.setSize(g,m);for(let y of[...u,f])y.uniforms.resolution.value.set(g,m)}},dispose(){r.dispose();for(let d of o.passes)d.dispose?.();o.dispose()}}}var Il="textures/diorama/",Dl="props/diorama/";function _u(s,e){let t=Math.sin(s*127.1+e*311.7)*43758.5453;return t-Math.floor(t)}function ip(s,e){let t=Math.floor(s),n=Math.floor(e),i=s-t,r=e-n,o=i*i*(3-2*i),a=r*r*(3-2*r),l=_u(t,n),c=_u(t+1,n),h=_u(t,n+1),u=_u(t+1,n+1);return l+(c-l)*o+(h-l)*a+(l-c-h+u)*o*a}function Ig(s,e,t=4){let n=0,i=.5,r=1;for(let o=0;o<t;o++)n+=i*ip(s*r,e*r),r*=2.03,i*=.5;return n}function bi(s){let e=s>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)%1e5/1e5)}function Ll(s,e,t,n){let i=s.onBeforeCompile;s.onBeforeCompile=(o,a)=>{i?.call(s,o,a),o.uniforms.swayTime=n,o.uniforms.swayMinY={value:e},o.uniforms.swayAmp={value:t},o.vertexShader=o.vertexShader.replace("void main() {",`uniform float swayTime; uniform float swayMinY; uniform float swayAmp;
void main() {`).replace("#include <begin_vertex>",`#include <begin_vertex>
        {
        #ifdef USE_INSTANCING
          vec2 swB = vec2(instanceMatrix[3].x, instanceMatrix[3].z);
        #else
          vec2 swB = vec2(0.0);
        #endif
          float swH = max(position.y - swayMinY, 0.0); swH *= swH;
          float swP = swB.x * 0.37 + swB.y * 0.53;
          transformed.x += (sin(swayTime * 1.25 + swP) + 0.35 * sin(swayTime * 2.9 + swP * 1.7)) * swayAmp * swH;
          transformed.z += cos(swayTime * 1.05 + swP * 1.3) * swayAmp * 0.7 * swH;
        }`)};let r=s.customProgramCacheKey?.call(s)||"";return s.customProgramCacheKey=()=>`${r}|sway`,s.needsUpdate=!0,s}function Dg(){return new pn({side:Qn,depthWrite:!1,fog:!1,uniforms:{top:{value:new st},horizon:{value:new st},sun:{value:new U(-.4,.6,.5).normalize()}},vertexShader:"varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }",fragmentShader:`
      uniform vec3 top; uniform vec3 horizon; uniform vec3 sun; varying vec3 vDir;
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 col = mix(horizon, top, smoothstep(0.0, 0.65, h));
        float s = max(dot(normalize(vDir), sun), 0.0);
        col += horizon * 0.35 * pow(s, 12.0) + vec3(1.0, 0.95, 0.8) * 0.25 * pow(s, 200.0);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}var Fr={ossuary:"#e6dccb",catacombs:"#c9cfb8",reliquary:"#d2c9e4",sanctum:"#c2b6dc",forged_hall:"#dccbb8"};function yu(s){let e=s.base||s.id;return e==="woodland"?{a:"grass",b:"dirt",c:"leaves",stage:"calm_moss",repeat:3.8,tint:"#c7d5aa",grid:["#162608",.3]}:e==="winter"||e==="frost"?{a:"snow",b:"snow2",c:"snow2",repeat:4.2,tint:"#d6dfea",grid:["#30445f",.26]}:e==="caverns"?{a:"cave",b:"cave2",c:"cave2",repeat:3,tint:"#c8d2e0",grid:["#04060a",.34]}:e==="crucible"?{a:"kiln",b:"kiln",c:"kiln",repeat:3.2,tint:"#73605a",grid:["#1c0a04",.32]}:{a:"flag",b:"moss",c:"flag",stage:"honed_slate",repeat:3,tint:Fr[s.id]||Fr[e]||"#d8d4cc",grid:["#0b0a09",.3]}}var Jo=new gi(new Uint8Array([86,87,76,255]),1,1);Jo.needsUpdate=!0;function Lg(s,e,t,n=.94){let i=new Qt({color:"#ffffff",roughness:n,metalness:0}),r={stageMap:{value:Jo},stageBlend:{value:0},winterPath:{value:0},tA:{value:Jo},tB:{value:Jo},tC:{value:Jo},gRepeat:{value:s.repeat},gTint:{value:new st(s.tint)},gGrid:{value:new st(s.grid[0])},gGridA:{value:s.grid[1]},gBoard:{value:new on(...e)},gMask:{value:t||Jo},gHasMask:{value:t?1:0}};return i.userData.ground=r,i.onBeforeCompile=o=>{Object.assign(o.uniforms,r),o.vertexShader=o.vertexShader.replace("void main() {",`varying vec3 vWPos;
void main() {`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
vWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`),o.fragmentShader=o.fragmentShader.replace("void main() {",`
        varying vec3 vWPos;
        uniform sampler2D stageMap; uniform float stageBlend; uniform float winterPath;
        uniform sampler2D tA; uniform sampler2D tB; uniform sampler2D tC; uniform float gRepeat; uniform vec3 gTint;
        uniform vec3 gGrid; uniform float gGridA; uniform vec4 gBoard; uniform sampler2D gMask; uniform float gHasMask;
        float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float vn(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
          return mix(mix(h21(i), h21(i+vec2(1,0)), u.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), u.x), u.y); }
        float fb(vec2 p){ float s=0.0, a=0.5; for(int i=0;i<4;i++){ s+=a*vn(p); p*=2.07; a*=0.5; } return s; }
        float gSd(vec2 p) { vec2 q = abs(p - gBoard.xy) - gBoard.zw; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
        void main() {`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
        if (gHasMask > 0.5 && gSd(vWPos.xz) <= 0.0) {
          vec2 cellUv = (vWPos.xz + 0.5) / (gBoard.zw * 2.0);
          if (texture2D(gMask, cellUv).r < 0.5) discard;
        }`).replace("#include <color_fragment>",`#include <color_fragment>
        vec2 wp = vWPos.xz;
        vec2 uv = wp / gRepeat;
        float inside = 1.0 - smoothstep(-0.4, 1.6, gSd(wp));
        float n1 = fb(wp * 0.23 + 3.1), n2 = fb(wp * 0.07 + 11.0);
        vec3 ca = texture2D(tA, uv).rgb;
        vec3 cb = texture2D(tB, uv * 0.83 + vec2(0.37, 0.61)).rgb;
        vec3 cc = texture2D(tC, uv * 0.9 + vec2(0.11, 0.29)).rgb;
        vec3 g = mix(ca, cb, smoothstep(0.56, 0.72, n1) * (0.35 + 0.65 * inside));
        g = mix(g, cc, (1.0 - inside) * smoothstep(0.42, 0.6, n2 + 0.1 * n1));
        // Quiet moss/slate where the figures stand, richer colour at the margins.
        vec3 stage = texture2D(stageMap, wp * 0.24).rgb;
        g = mix(g, stage, stageBlend * inside * (0.85 + 0.15 * n2));
        float trail = abs(wp.y - gBoard.y - sin(wp.x * 0.42 + 0.5) * 1.15);
        g = mix(g, cc * vec3(0.78, 0.87, 0.98), winterPath * (1.0 - smoothstep(0.55, 1.5, trail + n1 - 0.5)) * inside);
        vec2 rel = (wp - gBoard.xy) / gBoard.zw;
        float falloff = smoothstep(0.42, 1.52, length(rel));
        g *= gTint * (1.02 - 0.20 * falloff + 0.24 * (n2 - 0.5));
        // A faint chalk grid on the play area only.
        vec2 cp = wp + 0.5;
        vec2 dd = abs(fract(cp + 0.5) - 0.5);
        vec2 fw = fwidth(cp);
        vec2 ln = 1.0 - smoothstep(vec2(0.011) - fw * 0.5, vec2(0.011) + fw, dd);
        float onBoard = 1.0 - step(0.0, gSd(wp));
        g = mix(g, gGrid, max(ln.x, ln.y) * gGridA * onBoard);
        float tick = 1.0 - smoothstep(0.012, 0.024 + length(fw) * 0.35, length(dd));
        g = mix(g, vec3(0.88, 0.72, 0.42), tick * 0.22 * onBoard);
        diffuseColor.rgb *= g;`)},i.customProgramCacheKey=()=>"diorama-ground",i}function Ng(s){return new pn({transparent:!0,depthWrite:!1,blending:Pn,side:Sn,fog:!1,uniforms:{color:{value:new st(s)},strength:{value:.11},time:{value:0}},vertexShader:`varying vec2 vUv; varying vec3 vN; varying vec3 vView;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vView = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,fragmentShader:`uniform vec3 color; uniform float strength; uniform float time; varying vec2 vUv; varying vec3 vN; varying vec3 vView;
      void main(){ float along = vUv.y; float rim = pow(abs(dot(vN, vView)), 1.6);
        float flick = 0.85 + 0.15 * sin(time * 0.0007 + vUv.x * 6.2831);
        float a = strength * rim * smoothstep(0.0, 0.35, along) * (1.0 - smoothstep(0.75, 1.0, along)) * flick;
        gl_FragColor = vec4(color * a, a); }`})}function Ug(s,e,t,n){let i={tpMap:{value:e},tpScale:{value:1/t},tpTint:{value:new st(n)}},r=s.onBeforeCompile;s.onBeforeCompile=(a,l)=>{r?.call(s,a,l),Object.assign(a.uniforms,i),a.vertexShader=a.vertexShader.replace("void main() {",`varying vec3 vTpPos; varying vec3 vTpNrm;
void main() {`).replace("#include <worldpos_vertex>",`#include <worldpos_vertex>
        vec4 tpw = vec4(transformed, 1.0); vec3 tpn = objectNormal;
        #ifdef USE_INSTANCING
          tpw = instanceMatrix * tpw; tpn = mat3(instanceMatrix) * tpn;
        #endif
        vTpPos = (modelMatrix * tpw).xyz; vTpNrm = normalize(mat3(modelMatrix) * tpn);`),a.fragmentShader=a.fragmentShader.replace("void main() {",`varying vec3 vTpPos; varying vec3 vTpNrm; uniform sampler2D tpMap; uniform float tpScale; uniform vec3 tpTint;
void main() {`).replace("#include <map_fragment>",`
        vec3 tpN = pow(abs(normalize(vTpNrm)), vec3(4.0)); tpN /= (tpN.x + tpN.y + tpN.z);
        vec3 tpc = texture2D(tpMap, vTpPos.zy * tpScale).rgb * tpN.x
                 + texture2D(tpMap, vTpPos.xz * tpScale + 0.37).rgb * tpN.y
                 + texture2D(tpMap, vTpPos.xy * tpScale).rgb * tpN.z;
        diffuseColor.rgb = tpc * tpTint;`)};let o=s.customProgramCacheKey?.call(s)||"";return s.customProgramCacheKey=()=>`${o}|triplanar`,s.needsUpdate=!0,i}function xu(s,[e,t,n,i]){let r=s.onBeforeCompile;s.onBeforeCompile=(a,l)=>{r?.call(s,a,l),a.uniforms.glChan={value:new U(...e)},a.uniforms.glRange={value:new U(t,n,i)},a.fragmentShader=a.fragmentShader.replace("void main() {",`uniform vec3 glChan; uniform vec3 glRange;
void main() {`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        { float glK = smoothstep(glRange.x, glRange.y, dot(diffuseColor.rgb, glChan));
          totalEmissiveRadiance += diffuseColor.rgb * glK * glRange.z; }`)};let o=s.customProgramCacheKey?.call(s)||"";return s.customProgramCacheKey=()=>`${o}|glow`,s.needsUpdate=!0,s}function Hg(){let s=document.createElement("canvas");s.width=s.height=128;let e=s.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.25,"rgba(255,255,255,0.55)"),t.addColorStop(.6,"rgba(255,255,255,0.16)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,128,128);let n=new hi(s);return n.colorSpace=nn,n}function Og(s){let e={stLow:{value:0},stCam:{value:new U},stTop:{value:1.6},stRect:{value:new on(0,0,5,5)},stFogColor:{value:new st("#000000")},stFogRange:{value:new _e(4,40)}};function t(i,{discardOnly:r=!1,fog:o=!0}={}){Object.assign(i.uniforms,e),i.vertexShader=i.vertexShader.replace("void main() {",`varying vec3 vStW; varying float vStCut;
        uniform vec3 stCam; uniform vec4 stRect; uniform float stLow;
        void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
        vec4 stw = vec4(transformed, 1.0);
        vStCut = 0.0;
        #ifdef USE_INSTANCING
          stw = instanceMatrix * stw;
          // At figure height, take down the near side of the hall as a unit.
          // A per-fragment aperture alone leaves roofs floating above the board.
          if (stLow > 0.0) {
            vec2 side = stCam.xz - stRect.xy;
            vec2 origin = (modelMatrix * instanceMatrix[3]).xz - stRect.xy;
            vec2 nearSide = step(stRect.zw, abs(side)) * step(stRect.zw, origin * sign(side));
            vStCut = max(nearSide.x, nearSide.y) * stLow;
          }
        #endif
        vStW = (modelMatrix * stw).xyz;`);let a=i.fragmentShader.replace("void main() {",`
        uniform vec3 stCam; uniform float stTop; uniform vec4 stRect;
        uniform vec3 stFogColor; uniform vec2 stFogRange; varying vec3 vStW; varying float vStCut;
        float stSd(vec2 p) { vec2 q = abs(p - stRect.xy) - stRect.zw; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
        void main() {`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
        float stFade = 1.0 - vStCut;
        float stOut = max(stSd(vStW.xz), 0.0);
        if (stOut > 0.0 && vStW.y > 0.14 && vStW.y < stCam.y - 0.01) {
          float k = 1.0 / (stCam.y - vStW.y);
          vec2 ray = vStW.xz - stCam.xz;
          vec2 a = stCam.xz + ray * max((stCam.y - stTop) * k, 1.0);   // where the ray leaves figure height
          vec2 b = stCam.xz + ray * (stCam.y * k);                     // where it reaches the floor
          float d = min(min(stSd(a), stSd(b)), stSd(0.5 * (a + b)));
          stFade *= smoothstep(-0.45, 0.55, d);
        }
        ${r?"if (stFade < 0.5) discard;":`#ifndef ALPHA_TO_COVERAGE
      if (stFade < 0.5) discard;
      #endif`}`);r||(a=a.replace("#include <opaque_fragment>",`#include <opaque_fragment>
      gl_FragColor.a *= stFade;`),o&&(a=a.replace("#include <fog_fragment>",`#include <fog_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, stFogColor, smoothstep(stFogRange.x, stFogRange.y, stOut));`))),i.fragmentShader=a}function n(i,r={}){let o=i.onBeforeCompile,a=i.customProgramCacheKey();return i.onBeforeCompile=(l,c)=>{o.call(i,l,c),t(l,r)},i.customProgramCacheKey=()=>`${a}|world-${r.discardOnly?"d":r.fog===!1?"room":"f"}`,!r.discardOnly&&s&&(i.alphaToCoverage=!0),i}return{uniforms:e,patch:n}}function Qo(s,e){let t=s.onBeforeCompile,n=s.customProgramCacheKey();return s.onBeforeCompile=(i,r)=>{t?.call(s,i,r),i.vertexShader=i.vertexShader.replace("void main() {",`varying vec3 vCrag;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
        vec4 crag = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          crag = instanceMatrix * crag;
        #endif
        vCrag = (modelMatrix * crag).xyz;`),i.fragmentShader=i.fragmentShader.replace("void main() {",`varying vec3 vCrag;
void main() {`).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        float slope = dot(normal, viewMatrix[1].xyz);
        vec3 p = vCrag * vec3(7.5, 10.1, 8.3);
        float dirt = sin(p.x - p.z * 0.3) * cos(p.z + p.y) * 0.19
                   + cos(p.x * 2.4 + p.y) * sin(p.z * 3.2) * 0.13;
        float value = dot(diffuseColor.rgb, vec3(0.26, 0.6, 0.14));
        float patchiness = slope + dirt + 0.22 * value;
        ${e?`
        vec3 stone = vec3(0.53, 0.66, 0.79) * (value * 0.87 + 0.043);
        vec3 cover = vec3(0.77, 0.89, 1.0) * (0.78 + 0.36 * value + 0.28 * dirt);
        diffuseColor.rgb = mix(stone, cover, smoothstep(0.14, 0.53, patchiness));`:`
        vec3 stone = vec3(1.0, 0.96, 0.79) * (value * 1.13 + 0.043);
        vec3 cover = vec3(0.13, 0.19, 0.042) * (0.75 + 0.6 * value + dirt);
        diffuseColor.rgb = mix(stone, cover, smoothstep(0.65, 1.10, patchiness));`}`)},s.customProgramCacheKey=()=>n+(e?"|snow":"|moss"),s}function vu(s,e,t,n,i){let r=new vn(e,t,n.length),o=new tn;n.forEach(([a,l,c,h],u)=>{o.position.set(a,i(a,l),l),o.rotation.y=h,o.scale.setScalar(c),o.updateMatrix(),r.setMatrixAt(u,o.matrix)}),r.receiveShadow=!0,s.add(r)}function sp({world:s,points:e,heightAt:t,snowy:n,ownSee:i,swayTime:r}){let o=bi(2412),a=n?["#dcb361","#9e4831"]:["#a28cef","#ffd265","#ffe8d9"],l=n?["#948565","#afa585","#aec2bf"]:["#65843a","#9eaf43","#507838"];a.forEach((c,h)=>{let u=[],f=[];function d(m,y,M,v,C=v){u.push(...m,...y,...M);let R=new st(v);f.push(...R.toArray(),...R.toArray(),...new st(C).toArray())}for(let m=0;m<36;m++){let y=o()*Math.PI*2,M=Math.cos(y),v=Math.sin(y),C=.1+o()*.25,R=C*M,S=C*v,A=o()*.18+.12,k=[R+.14*M,A,S+.14*v];if(d([R-v*.044,-.02,S+M*.044],[R+v*.044,-.02,S-M*.044],k,l[m%3],n?"#e5f3ff":"#bad05c"),m%6)continue;let[I,,B]=k,F=A+.12;d([R-.019,0,S],[R+.019,0,S],[I,F,B],l[1]);for(let G=0;G<5;G++){let O=G*Math.PI*.4,q=I+Math.sin(O)*.059,oe=B+Math.cos(O)*.059;d([q-Math.cos(O)*.046,F+.025,oe+Math.sin(O)*.046],[q+Math.cos(O)*.046,F+.025,oe-Math.sin(O)*.046],[I,F,B],c,"#ffb333")}}let p=new Zt;p.setAttribute("position",new Rt(u,3)),p.setAttribute("color",new Rt(f,3)),p.computeVertexNormals();let x=new Po({vertexColors:!0,side:Sn});Ll(x,0,.14,r);let g=e.filter((m,y)=>y%a.length===h).map(([m,y,M,v])=>[m,y,.63+.76*M,Math.PI*2*v]);vu(s,p,i(x),g,t)})}function Fg({world:s,columns:e,heightAt:t,cx:n,cz:i,theme:r,own:o,ownSee:a}){let l=r.base||r.id,c={sanctum:"#432657",reliquary:"#68243a",forged_hall:"#28455a",crucible:"#77231a",catacombs:"#1e4d3e",ossuary:"#303744"}[l];if(!c)return;let h=document.createElement("canvas");h.width=256,h.height=512;let u=h.getContext("2d");u.fillStyle=c,u.fillRect(0,0,256,512),u.strokeStyle=u.fillStyle="#d7a353",u.lineWidth=5,u.strokeRect(10,10,236,492),u.lineWidth=2,u.strokeRect(18,19,220,474),u.translate(128,214),u.beginPath(),u.moveTo(0,-138),u.lineTo(86,0),u.lineTo(0,138),u.lineTo(-86,0),u.closePath(),u.stroke();for(let m=0;m<2;m++)u.beginPath(),u.moveTo(0,78),u.bezierCurveTo(40,35,54,-3,0,-86),u.bezierCurveTo(12,-23,4,17,0,78),u.fill(),u.scale(-1,1);for(let m of[-164,164,188,212])u.beginPath(),u.arc(0,m,6,0,2*Math.PI),u.fill();let f=o(new hi(h));f.colorSpace=nn;let d=new ii(1.47,3.08,24,12),p=d.attributes.position;for(let m=0;m<p.count;m++){let y=p.getX(m),M=p.getY(m),v=Math.sin(y*13+M*.3);p.setXYZ(m,y,3.5+M+(Math.abs(y)-.73)*Math.max(0,-M)*.74,1.13+v*.047)}d.computeVertexNormals();let x=new Dn(.048,.048,1.83,8).rotateZ(Math.PI/2).translate(0,5.04,1.13),g=e.filter((m,y)=>y%2===0).map(([m,y])=>[m,y,1,Math.atan2(n-m,i-y)]);vu(s,d,a(new Qt({map:f,roughness:.88,side:Sn})),g,t),vu(s,x,a(new Qt({color:"#b57c3b",metalness:.48,roughness:.46})),g,t)}function kg({world:s,points:e,ownSee:t,swayTime:n,snowy:i}){if(!e.length)return;let r=bi(8125),o=[],a=[],l=new st(i?"#51422b":"#2c541c"),c=new st(i?"#c1cddd":"#a9c933");function h(d,p,x,g){o.push(...d,...p,...x);let m=l.clone().lerp(c,g);a.push(...m,...m,...m.lerp(c,.48))}for(let d=0;d<9;d++){let M=function(v,C=0,R=0){let S=m*v*v;return[g*S-x*C,y*(2*v-1.18*v*v)-R,x*S+g*C]},p=2.4*d,x=Math.sin(p),g=Math.cos(p),m=.14+.25*r(),y=.16+.19*r();for(let v=0;v<7;v++){let C=v/7,R=(v+1)/7,S=M(C,-.009),A=M(C,.009),k=M(R,-.009),I=M(R,.009);if(h(S,A,k,C),h(A,I,k,C),v<2)continue;let B=.088*Math.sin(C*Math.PI);for(let F of[-1,1]){let G=M(R+.07,F*B,.022);h(M(C),M(R),G,C*.76)}}}let u=new Zt;u.setAttribute("position",new Rt(o,3)),u.setAttribute("color",new Rt(a,3)),u.computeVertexNormals();let f=new Po({vertexColors:!0,side:Sn});Ll(f,.06,.12,n),vu(s,u,t(f),e,()=>.16)}function Bg(s,e){let t=bi(s*17+e*13),n=(s-1)/2,i=(e-1)/2,r=[],o=[];for(let a=0;a<4;a++){let l=(a%2?e:s)+10,c=((a%2?s:e)+10)/2,h=Math.max(3,Math.round(l/5.7)),u=l/h,f=-a*Math.PI/2,d=Math.cos(f),p=Math.sin(f);for(let x=0;x<h;x++){let g=x*u-l/2,m=n+g*d-c*p,y=i-g*p-c*d;r.push([m,y,t(),(4-a)%4/4]),o.push({x:m+u/2*d,z:y-u/2*p,span:u,yaw:f,cos:d,sin:p,i:x})}}return{columns:r,bays:o}}function rp(s,e=!1){let t=document.createElement("canvas");t.width=384,t.height=512;let n=t.getContext("2d"),i=bi(712),r="#e9b568",o="#161020",a=e?["#d77220","#d79b3e","#e3b467","#ffbc55","#ffffca","#ffc069"]:s?["#412880","#9656bf","#365095","#bd6ab0","#567fc1","#7451b6"]:["#7f1639","#cb3e32","#385a83","#37848b","#a74239","#23577c"];n.translate(192,0),n.beginPath(),n.moveTo(-182,512),n.lineTo(-182,207),n.quadraticCurveTo(-182,74,0,5),n.quadraticCurveTo(182,74,182,207),n.lineTo(182,512),n.closePath(),n.fillStyle=o,n.fill(),n.save(),n.clip(),n.strokeStyle=o,n.lineWidth=3;for(let c=-1;c<22;c++)for(let h=-6;h<=6;h++){let u=h*40+c%2*20,f=c*26;n.beginPath(),n.moveTo(u,f-26),n.lineTo(u+20,f),n.lineTo(u,f+26),n.lineTo(u-20,f),n.closePath(),n.fillStyle=a[Math.floor(i()*a.length)],n.fill(),n.stroke()}for(let c of[-116,0,116])n.beginPath(),n.moveTo(c-54,512),n.lineTo(c-54,356),n.quadraticCurveTo(c-54,303,c,266),n.quadraticCurveTo(c+54,303,c+54,356),n.lineTo(c+54,512),n.strokeStyle=o,n.lineWidth=16,n.stroke(),n.strokeStyle=r,n.lineWidth=3,n.stroke(),n.beginPath(),n.moveTo(c,336),n.lineTo(c+17,404),n.lineTo(c,461),n.lineTo(c-17,404),n.closePath(),n.fillStyle="#ffcb6a",n.fill(),n.strokeStyle=o,n.stroke();n.translate(0,170);for(let[c,h]of[[121,o],[110,r],[104,o]])n.beginPath(),n.arc(0,0,c,0,Math.PI*2),n.fillStyle=h,n.fill();for(let c=0;c<8;c++)n.rotate(Math.PI/4),n.beginPath(),n.moveTo(0,9),n.bezierCurveTo(-29,48,-32,81,0,100),n.bezierCurveTo(32,81,29,48,0,9),n.fillStyle=c%2?"#f2b85c":s?"#db90ff":e?"#fff0b8":"#db4833",n.fill(),n.beginPath(),n.ellipse(0,63,12,21,0,0,Math.PI*2),n.fillStyle=a[c%a.length],n.fill();n.beginPath(),n.arc(0,0,18,0,Math.PI*2),n.fillStyle="#ffec9e",n.fill(),n.restore();let l=new hi(t);return l.colorSpace=nn,l}function jS(){let s=[];for(let e=0;e<13;e++){let t=e*Math.PI/13+.006,n=(e+1)*Math.PI/13-.006,i=new rs,[r,o]=e===6?[2.3,2.98]:[2.44,2.87],a=(c,h)=>c*Math.cos(h),l=(c,h)=>2.24+.94*c*Math.sin(h);i.moveTo(a(r,t),l(r,t)),i.lineTo(a(r,n),l(r,n)),i.lineTo(a(o,n),l(o,n)),i.lineTo(a(o,t),l(o,t)),i.closePath(),s.push(i)}return new Xa(s,{depth:.68,bevelSize:.018,bevelThickness:.04,bevelSegments:1}).translate(0,0,-.34)}function $S(s,e,t,n,i){let r=[],o=[],a=[],l=[];for(let{x:f,z:d,sin:p,cos:x,span:g}of n)for(let m=0;m<=8;m++)for(let y=0;y<=8;y++){let M=y/8,v=m/8,C=(M-.5)*g*.87,R=.34+v*i,S=f+x*C+p*R,A=d-p*C+x*R,k=r.length/3;r.push(S,e(S,A)+.036,A),o.push(M,v);let I=(1-v)*Math.sin(Math.PI*M);a.push(I,I,I),m&&y&&l.push(k,k-8-2,k-1,k,k-8-1,k-8-2)}let h=new Zt;h.setAttribute("position",new Rt(r,3)),h.setAttribute("uv",new Rt(o,2)),h.setAttribute("color",new Rt(a,3)),h.setIndex(l);let u=new Wt(h,t);u.renderOrder=2,s.add(u)}function ZS(s){let e=new $t;return e.onBeforeCompile=t=>{t.uniforms.coalTime=s,t.vertexShader=t.vertexShader.replace("void main() {",`varying vec3 vCoals;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
        vCoals = vec3(uv, 0.0);
        #ifdef USE_INSTANCING
          vCoals.z = dot(instanceMatrix[3].xz, vec2(0.61, 2.19));
        #endif`),t.fragmentShader=t.fragmentShader.replace("void main() {",`varying vec3 vCoals; uniform float coalTime;
void main() {`).replace("#include <map_fragment>",`
        float x = vCoals.x, y = vCoals.y, phase = vCoals.z;
        float t = coalTime * 2.65 + phase;
        float wave = 0.14 * sin(x * 12.0 + phase + 1.8 * cos(y * 6.0 - t))
                   + 0.076 * sin(x * 30.0 + sin(x * 43.0 + t) - t * 1.23)
                   + 0.05 * sin(x * 42.0 + y * 23.0 - t * 1.6);
        float heat = 1.12 + wave - y - abs(x - 0.5) * 0.42;
        vec3 coals = mix(vec3(0.07, 0.006, 0.001), vec3(2.42, 0.16, 0.012), smoothstep(0.0, 0.54, heat));
        diffuseColor.rgb = mix(coals, vec3(3.4, 1.35, 0.16), smoothstep(0.49, 0.97, heat));
      `)},e.customProgramCacheKey=()=>"banked-coals",e}function zg({world:s,bays:e,heightAt:t,theme:n,own:i,ownSee:r,glow:o,texture:a,swayTime:l={value:0}}){let c=n.base||n.id,h=c==="sanctum"||c==="reliquary",u=c==="crucible"||c==="forged_hall",f=c==="crucible",d=new Map,p=new _i,x=new tn,g=r(new Qt({color:"#b7aca0",roughness:.96}));a("calm_ashlar",{srgb:!0,repeat:!0,anisotropy:2},I=>{g.map=I,g.needsUpdate=!0});let m=r(new Qt({color:u?"#62391e":"#966c37",roughness:.53,metalness:.5})),y=r(new Qt({color:"#262121",metalness:.48,roughness:.71})),M=r(f?ZS(l):new $t({color:new st("#ffbc65").multiplyScalar(u?1.48:2.7)}));function v(I,B,F,G,O,q,oe=1,Y=1,ye=1,j=0){let{x:me,z:De,sin:Ke,cos:ot,yaw:ne}=F;x.position.set(me+G*ot+q*Ke,t(me,De)+O,De-G*Ke+q*ot),x.rotation.set(0,ne,j,"YXZ"),x.scale.set(oe,Y,ye),x.updateMatrix(),d.has(I)||d.set(I,new Map);let Ae=d.get(I);Ae.has(B)||Ae.set(B,[]),Ae.get(B).push(x.matrix.clone())}let C=new Dn(1,1,1,12),R=new Tr(1,10,7),S=[],A=o,k=f?1.65:.82;if(h||c==="ossuary"){let I=jS(),B=new ii(1,1),F;h&&(A=i(rp(c==="sanctum")),k=.52,F=r(new $t({map:A,color:new st(.7,.66,.8),alphaTest:.4})));let G=r(new Qt({color:"#f7d29d",emissive:"#854615"}));for(let O of e){let q=O.span;if(v(I,g,O,0,0,0,q/5.7),h&&(c==="sanctum"||O.i%2===0))v(B,F,O,0,2.37,-.37,q*.84,4.41),v(p,g,O,0,.18,0,q*.89,.46,.85),v(p,m,O,0,.4,0,q*.91,.07,.91),S.push(O);else{let oe=c==="ossuary"?0:-.65;v(C,g,O,oe,.16,.52,.67,.36,.67),v(C,m,O,oe,.35,.52,.73,.065,.73);for(let[Y,ye,j]of[[-.27,.39,.7],[.09,.34,1.08],[.28,.71,.53],[-.13,.8,.32]])v(C,G,O,oe+Y,.38+j/2,ye,.12,j,.12),v(R,M,O,oe+Y,.55+j,ye,.062,.16,.062);h||S.push(O)}}}else if(u){let I=new Dn(.53,1.36,3.9,12),B=new Lt(.12,.037,5,10);for(let F of e){if(f){v(p,g,F,0,1.04,0,3,2.18,2.32),v(I,y,F,0,4.14,0);for(let G of[2.26,3.48,5.91]){let O=1.43-(G-2.26)*.21;v(C,m,F,0,G,0,O,.16,O)}for(let G of[.2,1.94])v(p,y,F,0,G,0,3.24,.24,2.62);v(p,y,F,0,.96,1.21,2.31,1.5,.29),v(p,M,F,0,.96,1.37,1.98,1.08,.06);for(let G=-3;G<=3;G++)v(p,y,F,G*.27,1,1.45,.117,1.29,.13);for(let G of[-1,1]){v(p,m,F,G*1.34,1,1.2,.12,1.7,.08);for(let O of[.42,1.03,1.58])v(R,m,F,G*1.08,O,1.36,.057,.057,.067)}}else{for(let G=-12;G<=12;G++){let O=G/24,q=2.78+.82*(Math.cosh(O*3.5)-1);v(B,m,F,F.span*O,q,0,1.74,G%2?.42:1,1,Math.atan(2.87*Math.sinh(3.5*O)/F.span))}v(C,M,F,0,2.02,0,.42,.96,.42);for(let G of[1.5,2.54])v(C,y,F,0,G,0,.57,.17,.57);for(let G=0;G<6;G++)v(p,m,F,Math.sin(G*Math.PI/3)*.44,2.02,Math.cos(G*Math.PI/3)*.44,.077,1.02,.077);v(R,m,F,0,1.28,0,.12,.21,.12),v(C,m,F,0,2.64,0,.14,.3,.14)}S.push(F)}}for(let[I,B]of d)for(let[F,G]of B){let O=new vn(I,F,G.length);G.forEach((q,oe)=>O.setMatrixAt(oe,q)),O.castShadow=F===g||F===y,O.receiveShadow=!0,s.add(O)}if(S.length){let I=i(new $t({color:h?"#e5c4ff":f?"#ff5410":"#ff983e",map:A,transparent:!0,depthWrite:!1,vertexColors:!0,blending:Pn}));I.color.multiplyScalar(k),$S(s,t,I,S,h?4.28:3.88)}}function Gg({renderer:s,scene:e,camera:t,controls:n,tier:i,hemiLight:r,keyLight:o,fillLight:a,requestRender:l}){let c=i==="high",{uniforms:h,patch:u}=Og(c),f=Pg(s,e,t,c,ie=>u(ie,{discardOnly:!0})),d={value:0},p=Hg(),x=new Set,g=!1,m=0,y="",M=null,v="classic",C;o.shadow.radius=2.3,o.shadow.bias=-25e-5,o.shadow.normalBias=.025;let R=new ki("#ffffff",1.4);R.castShadow=!1,e.add(R,R.target);let S=new Pr("#ffe7c4",0,0,.6,.75,0);S.castShadow=!1,e.add(S,S.target);let A=new tt;A.name="diorama",e.add(A);let k=new Wt(new Tr(100,32,16),Dg());k.isSky=!0,k.renderOrder=-10,k.frustumCulled=!1,e.add(k);let I=[],B=new Set,F=ie=>(B.add(ie),ie),G=ie=>F(u(ie));function O(){m++,A.traverse(ie=>{(ie.isInstancedMesh||ie.isLight)&&B.add(ie),ie.geometry&&!ie.userData.sharedGeometry&&B.add(ie.geometry)});for(let ie of B)ie.dispose?.();B.clear(),A.clear(),I.length=0,e.environment=null,e.environmentIntensity=1}function q(ie,Me,Oe){let Fe=m;nr(Il+ie+".webp",Me).then(z=>{if(z){if(Fe!==m||g){z.dispose();return}Oe(F(z)),l()}})}function oe(ie){let Me=Cg(ie,v);M=Me;let Oe=np.has(ie.base||ie.id);e.fog=null,h.stFogColor.value.set(Oe?Me.haze||Me.skyHorizon:ie.bg),h.stFogRange.value.set(...Me.hazeRange||(Oe?[6,43]:[2.5,17])),e.background.set(Oe?Me.skyHorizon:ie.bg),k.visible=Oe,Oe&&(k.material.uniforms.top.value.set(Me.skyTop),k.material.uniforms.horizon.value.set(Me.skyHorizon)),r.color.set(Me.hemi[0]||ie.hemiSky),r.groundColor.set(Me.hemi[1]||ie.hemiGround),r.intensity=Me.hemi[2],o.color.set(Me.key[0]||ie.keyColor),o.intensity=Me.key[1],a.color.set(Me.fill[0]||ie.fillColor),a.intensity=Me.fill[1],R.color.set(Me.rim[0]),R.intensity=Me.rim[1],S.intensity=Me.lamp||0;let Fe=Math.max(1,o.shadow.camera.right/19);o.position.set(...Me.keyOffset||[-9,16,7]).multiplyScalar(Fe).add(o.target.position),s.shadowMap.needsUpdate=!0,s.toneMappingExposure=Me.exposure,f.setLight(Me)}let Y=.022;function ye(ie,Me,Oe,Fe,z,ut){let qe=(ie-1)/2,ht=(Me-1)/2,Pe=Fe?150:90,at=Fe?c?192:112:88,We=new ii(Pe,Pe,at,at);We.rotateX(-Math.PI/2);let Ve=ie/2+.6,H=Me/2+.6,P=(X,he)=>{let $=Math.max(0,Math.abs(X-qe)-Ve),ae=Math.max(0,Math.abs(he-ht)-H),Se=Math.hypot($,ae);if(Se<=0)return Y;let je=Fe?Math.pow(Math.max(0,Se-.8),1.25)*.09:Math.max(0,Se-1.5)*.025;return Y+je+(Ig(X*.11,he*.11)-.5)*(Fe?2.6:.8)*Math.min(1,Se/6)},K=We.attributes.position;for(let X=0;X<K.count;X++){let he=K.getX(X)+qe,$=K.getZ(X)+ht;K.setY(X,P(he,$))}We.translate(qe,0,ht),We.computeVertexNormals();let be=null;if(z?.size){let X=new Uint8Array(ie*Me).fill(255);for(let he of z){let[$,ae]=he.split(",").map(Number);$>=0&&ae>=0&&$<ie&&ae<Me&&(X[ae*ie+$]=0)}be=F(new gi(X,ie,Me,ko,$n)),be.magFilter=be.minFilter=_n,be.wrapS=be.wrapT=pi,be.needsUpdate=!0}let te=yu(Oe),we=F(u(Lg(te,[qe,ht,ie/2,Me/2],be,ut?.32:Fe?.94:.82))),Ue=we.userData.ground,ce=c?8:2,ue=new Map;for(let[X,he]of[["tA",te.a],["tB",te.b],["tC",te.c]])ue.has(he)||ue.set(he,[]),ue.get(he).push(X);for(let[X,he]of ue)q(X,{srgb:!0,anisotropy:ce},$=>{for(let ae of he)Ue[ae].value=$});if(Ue.winterPath.value=(Oe.base||Oe.id)==="winter"?.8:0,ut)Ue.stageMap.value=ut,Ue.stageBlend.value=.95;else if(te.stage&&(q(te.stage,{srgb:!0,anisotropy:ce},X=>{Ue.stageMap.value=X,Ue.stageBlend.value=Fe?.58:.54}),c)){let X=We.attributes.uv;for(let he=0;he<K.count;he++)X.setXY(he,K.getX(he)*.24,K.getZ(he)*.24);we.normalScale.setScalar(.35),q(te.stage+"_normal",{anisotropy:ce},he=>{we.normalMap=he,we.needsUpdate=!0}),q(te.stage+"_rough",{anisotropy:ce},he=>{we.roughnessMap=he,we.needsUpdate=!0})}let Xe=new Wt(F(We),we);return Xe.receiveShadow=!0,A.add(Xe),P}function j(ie,Me,Oe,Fe,z,ut,qe){let ht=bi(ut),Pe=(ie-1)/2,at=(Me-1)/2,We=[];for(let Ve=0;Ve<Oe*30&&We.length<Oe;Ve++){let H=ht()*Math.PI*2,P=Math.pow(ht(),1.7),K=ie/2+Fe+P*(z-Fe),be=Me/2+Fe+P*(z-Fe),te=Pe+Math.cos(H)*K,we=at+Math.sin(H)*be;Math.abs(te-Pe)<ie/2+Fe&&Math.abs(we-at)<Me/2+Fe||We.some(Ue=>(Ue[0]-te)**2+(Ue[1]-we)**2<qe*qe)||We.push([te,we,ht(),ht()])}return We}function me(ie,Me,{tint:Oe=null,castShadow:Fe=!0,glow:z=null,see:ut=!0,sway:qe=0,weather:ht=!1}={}){ie.updateMatrixWorld(!0);let Pe=new Tt().copy(ie.matrixWorld).invert(),at=new Tt,We=new Tt;ie.traverse(Ve=>{if(!Ve.isMesh)return;We.multiplyMatrices(Pe,Ve.matrixWorld);let H=Array.isArray(Ve.material)?Ve.material.map(K=>K.clone()):Ve.material.clone();for(let K of Array.isArray(H)?H:[H]){if(Oe&&K.color?.multiply(new st(Oe)),z&&xu(K,z),ht&&Qo(K,ht==="snow"),qe){Ve.geometry.computeBoundingBox();let be=Ve.geometry.boundingBox;Ll(K,be.min.y+(be.max.y-be.min.y)*.25,qe/Math.max(.001,be.max.y-be.min.y),d)}ut?G(K):F(K)}let P=new vn(Ve.geometry,H,Me.length);P.userData.sharedGeometry=!0,Me.forEach((K,be)=>{at.multiplyMatrices(K,We),P.setMatrixAt(be,at)}),P.castShadow=Fe,P.receiveShadow=!0,P.computeBoundingSphere(),A.add(P)})}function De(ie,Me,Oe,Fe){let z=bi(Fe),ut=F(new Dn(.09,.16,1.6,7).translate(0,.8,0)),qe=F(new Ts(.75,1)),ht=G(new Qt({color:Oe?"#3a3330":"#4a3a28",roughness:.95})),Pe=G(new Qt({color:Oe?"#e6eef6":"#ffffff",roughness:.9})),at=new vn(ut,ht,ie.length),We=new vn(qe,Pe,ie.length*3),Ve=new Tt,H=new gn,P=new U,K=new U,be=new st,te=Oe?["#dfe9f3","#c9d8e8","#b4c6da"]:["#2f4f22","#3f6428","#4f7330","#2a4420"];return ie.forEach(([we,Ue,ce,ue],Xe)=>{let X=Me(we,Ue),he=1.1+ce*1.6;H.setFromAxisAngle(new U(0,1,0),ue*6.283),Ve.compose(K.set(we,X,Ue),H,P.set(he,he*(1+ue*.4),he)),at.setMatrixAt(Xe,Ve);for(let $=0;$<3;$++){let ae=$*2.1+ue*3,Se=$===0?0:.42,je=he*($===0?1:.74)*(.9+z()*.25);Ve.compose(K.set(we+Math.cos(ae)*Se*he,X+he*(1.75+($===0?.45:.05)+z()*.2),Ue+Math.sin(ae)*Se*he),H,P.set(je,je*(.85+z()*.3),je)),We.setMatrixAt(Xe*3+$,Ve),We.setColorAt(Xe*3+$,be.set(te[(Xe+$)%te.length]).multiplyScalar(.85+z()*.3))}}),at.castShadow=We.castShadow=!0,at.receiveShadow=We.receiveShadow=!0,A.add(at,We),[at,We]}function Ke(ie,Me,Oe,Fe=1){let z=F(new Mr(.5,1)),ut=z.attributes.position;for(let H=0;H<ut.count;H++){let P=ut.getX(H),K=ut.getY(H),be=ut.getZ(H),te=.8+.35*ip(P*3+7,be*3+K*2);ut.setXYZ(H,P*te,K*te*(K<0?.5:.8),be*te)}z.computeVertexNormals();let qe=G(new Qt({color:Oe,roughness:.92,flatShading:!0})),ht=new vn(z,qe,ie.length),Pe=new Tt,at=new gn,We=new U,Ve=new U;ie.forEach(([H,P,K,be],te)=>{at.setFromEuler(new Oi(K*.4,be*6.28,0));let we=Fe*(.4+K*1.4);Pe.compose(Ve.set(H,Me(H,P)+we*.12,P),at,We.set(we*(1+be*.5),we,we)),ht.setMatrixAt(te,Pe)}),ht.castShadow=!0,ht.receiveShadow=!0,A.add(ht)}function ot(ie,Me,Oe){let Fe=(ie-1)/2,z=(Me-1)/2,ut=F(new Dn(.6,2.6,22,24,1,!0).translate(0,-11,0));for(let qe=0;qe<5;qe++){let ht=F(Ng(Oe)),Pe=new Wt(ut,ht);Pe.position.set(Fe-ie*.35+qe*ie*.19,17,z-Me*.4+qe%2*Me*.5),Pe.rotation.set(.32,0,-.42+qe*.05),Pe.renderOrder=5,A.add(Pe),I.push(ht)}}function ne(ie,Me,Oe,Fe,z){let ut=(ie-1)/2,qe=(Me-1)/2,ht=(Ve,H,P,K)=>{let be=bi(K),te=[];for(let we=0;we<P;we++){let Ue=(we+be()*.3)/P*Math.PI*2,ce=Math.max(Math.abs(Math.cos(Ue)),Math.abs(Math.sin(Ue)));te.push([ut+Math.cos(Ue)*Ve/ce,qe+Math.sin(Ue)*H/ce,be(),be()])}return te},Pe=Oe.base||Oe.id,at=Fr[Oe.id]||Fr[Pe]||null,We=()=>et(ie,Me,Oe,Fe,z);if(z){let Ve=ht(ie/2+4.5,Me/2+4.5,22,5),H=ht(ie/2+10,Me/2+10,30,6),P="#c4cedb";de(["stalagmite"],ve(Ve,2,2.6),Fe,{tint:P,sink:.05,onFail:We}),de(["stalagmite_lo","stalagmite"],ve(H,3.5,4),Fe,{tint:P,castShadow:!1,sink:.05});let K=j(ie,Me,9,.8,7,ie*3+1,2.2);de(["crystal"],ve(K,.55,.7),Fe,{sink:.06,glow:[[.5,-.6,.9],.08,.35,2.2]}),Ae(K),de(["boulder_lo","boulder2"],ve(j(ie,Me,26,.5,9,ie*7+3,.9),.35,.7),Fe,{tint:"#a9b2bd",sink:.12})}else{let Ve=Pe==="catacombs",{columns:H,bays:P}=Bg(ie,Me),K=Ve?ht(ie/2+5.5,Me/2+5.5,16,5):H;if(Ve){let ce=j(ie,Me,c?42:22,.9,8,41+ie,1.16);de(["bush"],ve(ce,.51,.62),Fe,{tint:"#b8da99",sink:.14}),de(["boulder_lo"],ve(j(ie,Me,28,1.4,7,37+Me,1.06),.48,.86),Fe,{tint:"#889c78",sink:.13});let ue=j(ie,Me,c?94:38,.48,4.8,91+Me,.43);sp({world:A,points:ue,heightAt:Fe,snowy:!1,ownSee:G,swayTime:d})}else zg({world:A,bays:P,heightAt:Fe,theme:Oe,own:F,ownSee:G,glow:p,texture:q,swayTime:d});let be=ht(ie/2+11.5,Me/2+11.5,22,6),te=m;de(["column"],Ve?ve(K,2.4,4.2):ve(K,6.2,.01),Fe,{tint:at,sink:0,onFail:We}).then(([ce])=>{!ce||m!==te||Ve||Pe==="crucible"||(Fg({world:A,columns:K,heightAt:Fe,cx:ut,cz:qe,theme:Oe,own:F,ownSee:G}),l())}),de(["column_lo","column"],ve(be,6.8,.01),Fe,{tint:at,castShadow:!1,sink:0}),de(["ruin"],ve(j(ie,Me,8,1.2,4.5,ie*5+2,1.6),.8,.9),Fe,{tint:at,sink:.04}),de(["boulder2","boulder"],ve(j(ie,Me,26,.6,9,ie*7+3,.8),.22,.4),Fe,{tint:"#8f8a82",sink:.15});let we=["catacombs","ossuary","reliquary"].includes(Oe.id)||Pe==="catacombs",Ue=Pe==="crucible"||Oe.id==="forged_hall";if(we){let ce=j(ie,Me,7,1.6,4.2,ie*9+5,2.2).map(([ue,Xe,X,he],$)=>[ue,Xe,.62,(Math.abs(ue-ut)>Math.abs(Xe-qe)?0:Math.PI/2)+(he-.5)*.3,$,[ue,Xe,X,he]]);de(["sarcophagus"],ce,Fe,{tint:at,sink:0})}Ue&&de(["barrel","crate","barricade"],ve(j(ie,Me,12,.7,4,ie*11+7,.75),.48,.14),Fe,{sink:0})}}function Ae(ie){let Me=F(new ii(1,1).rotateX(-Math.PI/2)),Oe=F(new $t({map:p,color:new st("#8a5cff").multiplyScalar(.5),transparent:!0,blending:Pn,depthWrite:!1,fog:!1}));for(let[Fe,z]of ie){let ut=new Wt(Me,Oe);ut.scale.set(3.2,1,3.2),ut.position.set(Fe,Y+.006,z),ut.renderOrder=2,A.add(ut)}}function et(ie,Me,Oe,Fe,z){let ut=(ie-1)/2,qe=(Me-1)/2,ht=bi(ie*131+Me*17),Pe=G(new Qt({color:Oe.pillarBody||"#4a4a48",roughness:.86,metalness:.04})),at=G(new Qt({color:Oe.pillarTrim||"#3a3a38",roughness:.6,metalness:.25})),We=F(new Dn(.55,.62,9,16).translate(0,4.5,0)),Ve=F(new _i(1.6,.5,1.6)),H=F(new ws(.9,6,9).translate(0,3,0)),P=[],K=(X,he,$)=>{for(let ae=0;ae<$;ae++){let Se=ae/$*Math.PI*2;P.push([ut+Math.cos(Se)*X,qe+Math.sin(Se)*he])}};K(ie/2+6.5,Me/2+6.5,z?26:20),K(ie/2+13,Me/2+13,z?34:26);let be=z?H:We,te=new vn(be,z?G(new Qt({color:Oe.wallCap||"#445",roughness:.9,flatShading:!0})):Pe,P.length),we=z?null:new vn(Ve,at,P.length*2),Ue=new Tt,ce=new gn,ue=new U,Xe=new U;P.forEach(([X,he],$)=>{let ae=Fe(X,he),Se=z?.6+ht()*1.2:1;ce.setFromAxisAngle(new U(0,1,0),ht()*6.28),Ue.compose(Xe.set(X,ae,he),ce,ue.set(Se,z?Se*(.6+ht()):1,Se)),te.setMatrixAt($,Ue),we&&(Ue.compose(Xe.set(X,ae+.25,he),ce,ue.set(1,1,1)),we.setMatrixAt($*2,Ue),Ue.compose(Xe.set(X,ae+8.8,he),ce,ue.set(1,1,1)),we.setMatrixAt($*2+1,Ue))}),te.castShadow=!0,te.receiveShadow=!0,A.add(te),we&&(we.castShadow=!0,we.receiveShadow=!0,A.add(we)),Ke(j(ie,Me,70,1.2,10,ie*7+3,.7),Fe,Oe.wallCap||"#555",.55)}let $e=new WeakSet;function Ie(ie,Me,Oe){let Fe=ie.base||ie.id,z=Fe==="caverns",ut=z?"cave2":"calm_ashlar",qe=z?"#a8b6c8":Fe==="crucible"?"#c0907a":Fr[ie.id]||Fr[Fe]||"#d8d4cc",ht=[];for(let[Pe,at]of[[Me,1],...Oe.map(We=>[We,1.18])])!Pe||$e.has(Pe)||($e.add(Pe),ht.push(Ug(Pe,Pe.map,z?1.3:2.7,new st(qe).multiplyScalar(at))));ht.length&&nr(Il+ut+".webp",{srgb:!0,anisotropy:c?8:2}).then(Pe=>{if(Pe){if(g){Pe.dispose();return}x.add(Pe);for(let at of ht)at.tpMap.value=Pe;l()}})}let J=new Wt(new Zt,new $t({map:p,vertexColors:!0,transparent:!0,blending:Pn,depthWrite:!1,fog:!1}));J.renderOrder=2,J.visible=!1,e.add(J);function Re({fires:ie,width:Me,height:Oe,chasm:Fe,theme:z}){if(J.visible=ie.length>0,!J.visible)return;let ut=[],qe=[],ht=[],Pe=[];for(let at of ie){let We=new st(z.torchColor||"#ffb060").multiplyScalar(at.kind==="altar"?.32:.66),Ve=at.kind==="kiln"?3.9:2.6,H=at.x+((at.width||1)-1)/2,P=at.y+((at.depth||1)-1)/2;for(let K=Math.max(0,Math.round(P-Ve));K<=Math.min(Oe-1,P+Ve+.5);K++)for(let be=Math.max(0,Math.round(H-Ve));be<=Math.min(Me-1,H+Ve+.5);be++){if(Fe.has(`${be},${K}`))continue;let te=ut.length/3;for(let we of[-.5,.5])for(let Ue of[-.5,.5])ut.push(be+we,Y+.004,K+Ue),qe.push(.5+(be+we-H)/(2*Ve),.5+(K+Ue-P)/(2*Ve)),ht.push(We.r,We.g,We.b);Pe.push(te,te+1,te+2,te+2,te+1,te+3)}}J.geometry.dispose(),J.geometry=new Zt,J.geometry.setAttribute("position",new Rt(ut,3)),J.geometry.setAttribute("uv",new Rt(qe,2)),J.geometry.setAttribute("color",new Rt(ht,3)),J.geometry.setIndex(Pe),J.visible=Pe.length>0}let Ce=new U(0,1,0),ke=new Map;function ct(ie){return!c&&["oak","oak2","oak3","pine","pine2","pine3","column","stalagmite","boulder"].includes(ie)&&(ie+="_lo"),ke.has(ie)||ke.set(ie,cu(`${Dl}${ie}.glb`).then(Me=>{if(!Me)return null;Me.updateMatrixWorld(!0);let Oe=new Cn().setFromObject(Me),Fe=Oe.getSize(new U),z=1/Math.max(.001,Fe.y),ut=new Tt().makeScale(z,z,z).multiply(new Tt().makeTranslation(-(Oe.min.x+Fe.x/2),-Oe.min.y,-(Oe.min.z+Fe.z/2)));return{model:Me,norm:ut}}).catch(()=>null)),ke.get(ie)}function de(ie,Me,Oe,{tint:Fe=null,castShadow:z=!0,sink:ut=.03,glow:qe=null,sway:ht=0,onFail:Pe=null}={}){let at=m,We=new Map;for(let Ve of Me){let H=ie[Ve[4]%ie.length];We.has(H)||We.set(H,[]),We.get(H).push(Ve)}return Promise.all([...We].map(([Ve,H])=>ct(Ve).then(P=>{if(at!==m)return!0;if(!P)return Pe?.(H),!1;let K=new gn,be=new U,te=new U,we=H.map(([Xe,X,he,$])=>new Tt().compose(be.set(Xe,Oe(Xe,X)-ut*he,X),K.setFromAxisAngle(Ce,$),te.setScalar(he)).multiply(P.norm)),Ue=C.theme.base||C.theme.id,ue=(Ue==="winter"||Ue==="frost")&&(Ve==="bush"||Ve.startsWith("boulder"))?"snow":Ue==="woodland"&&Ve.startsWith("boulder")?"moss":!1;return me(P.model,we,{tint:Fe,castShadow:z,glow:qe,sway:ht,weather:ue}),s.shadowMap.needsUpdate=!0,l?.(),!0})))}let ve=(ie,Me,Oe,Fe=0)=>ie.map(([z,ut,qe,ht],Pe)=>[z,ut,Me+qe*Oe,ht*6.283,Pe+Fe,[z,ut,qe,ht]]);function Ye(ie){C!==ie&&Re(ie),C=ie;let{map:Me,theme:Oe,width:Fe,height:z,wallMat:ut,chasm:qe,extraMats:ht,ice:Pe,rimCells:at}=ie,We=Oe.base||Oe.id,Ve=np.has(We);!Ve&&!Oe.textures&&Ie(Oe,ut,ht);let H=JSON.stringify([Me.name,Oe.id,Fe,z,!!Pe,[...qe].sort(),at,Me.scene?.props]);if(H===y)return;y=H,O();let P=(Fe-1)/2,K=(z-1)/2,be=Math.hypot(Fe,z)/2+(Ve?7:5);Object.assign(o.shadow.camera,{left:-be,right:be,top:be,bottom:-be,near:.5,far:90}),o.shadow.camera.updateProjectionMatrix(),o.target.position.set(P,0,K),oe(Oe);let te=ye(Fe,z,Oe,Ve,qe,Pe),we=M;if(at?.length){let ce=We!=="woodland",ue=bi(Fe*17+z),Xe=[],X=[];for(let[he,$]of at)ue()<.48&&X.push([he,$,ue(),ue()]),ue()<(ce?.33:.79)&&Xe.push([he+(ue()-.5)*.53,$+(ue()-.5)*.53,.69+ue()*.48,ue()*Math.PI*2]);kg({world:A,points:Xe,ownSee:G,swayTime:d,snowy:ce}),de(["boulder_lo"],ve(X,.32,.24),()=>.09,{tint:ce?"#c6d6ee":"#c8c0a3",sink:.1})}if(Ve){let ce=We!=="woodland",ue=We==="frost",Xe=j(Fe,z,ue?14:c?52:28,ue?4.5:1.9,9.5,Fe*31+z,1.55),X=j(Fe,z,c?158:64,7.5,39,Fe*13+z*7,1.7),he=j(Fe,z,c?34:10,.5,5.5,Fe*5+11,.8),$=j(Fe,z,c?18:8,.68,9,99+Fe,1.3),ae=j(Fe,z,9,1.2,8,7+z*3,2.5),Se=ce?["pine","pine2"]:["oak","oak2","oak3","pine3","oak"],je=ce?["pine_lo","pine2_lo"]:["oak_lo","oak2_lo","oak3_lo","pine3_lo","oak_lo"],gt=ce?"#e6edf4":null,It=He=>De(He.map(St=>St[5]),te,ce,7);de(Se,ve(Xe,ce?3:2.6,2),te,{tint:gt,sink:ce?.075:.03,sway:.022,onFail:It}),de(je,ve(X,ce?4.2:3.8,3.2),te,{tint:gt,sink:ce?.087:.04,castShadow:!1,sway:.02,onFail:It}),de(["bush"],ve(he,.42,.42),te,{tint:ce?"#cdd8e4":"#d8e6c8",sink:.08}),de(["boulder","boulder2"],ve($,.45,.9),te,{tint:ce?"#c2ccd8":null,sink:.1}),de(ce?["stump","boulder2"]:["stump","ruin","stump"],ve(ae,.7,.6),te,{tint:ce?"#c9d2dc":null,sink:.05});let pe=j(Fe,z,c?130:42,.47,4,317+z,.39);if(sp({world:A,points:pe,heightAt:te,snowy:ce,ownSee:G,swayTime:d}),ue){let He=j(Fe,z,c?33:18,1.92,9.5,725+Fe,1.58);de(["boulder","boulder2"],ve(He,1.04,1.47),te,{tint:"#abc1de",sink:.13});let St=j(Fe,z,14,2.1,7,37+z,2.3);de(["crystal"],ve(St,.59,.77),te,{tint:"#96e9ff",sink:.07})}c&&we.shafts&&ot(Fe,z,we.shafts)}else ne(Fe,z,Oe,te,We==="caverns");h.stRect.value.set((Fe-1)/2,(z-1)/2,Fe/2+.35,z/2+.35);let Ue=Math.max(Fe,z)*.8+7;S.position.set(P,Ue,K+1.5),S.target.position.set(P,0,K),S.angle=Math.min(1.2,Math.atan((Math.hypot(Fe,z)/2+1.2)/Ue)*1.08),a.position.set(P+7.5,5.5,K-6.5),a.target.position.set(P,0,K),a.target.updateMatrixWorld()}let it=new U;function Qe(ie){t.getWorldDirection(it);let Me=n?.target||new U;R.position.set(Me.x+it.x*12-it.z*6,Me.y+10,Me.z+it.z*12+it.x*6),R.target.position.copy(Me),h.stCam.value.copy(t.position),h.stLow.value=1-bn.smoothstep(-it.y,.41,.66),k.position.copy(t.position);for(let Oe of I)Oe.uniforms.time.value=ie;d.value=ie*.001%1e4,f.render()}function Ct(){g=!0,O();for(let ie of x)ie.dispose();x.clear(),f.dispose(),J.geometry.dispose(),J.material.dispose(),p.dispose(),k.geometry.dispose(),k.material.dispose()}return{buildWorld:Ye,render:Qe,dispose:Ct,setSize:f.setSize,setLighting(ie){g||v===ie||(v=ie,C&&(oe(C.theme),l()))}}}function Vg(s){let e=document.createElement("canvas"),t=e.getContext("webgl2",{alpha:!0,antialias:!0});if(!t)return null;let n=new Vo({canvas:e,context:t});n.setSize(416,416,!1),n.toneMapping=Ds,n.toneMappingExposure=1.14;let i=new xr,r=new ji(-1,1,1,-1,.1,12),o=new tt;i.add(o,new Cr("#ffe3ca","#726450",1.74));for(let[y,M,v,C,R]of[["#ffe2b7",3.4,-2,4,3],["#abc8ef",1.07,3,1,2],["#ffda88",3.5,1,3,-2]]){let S=new ki(y,M);S.position.set(v,C,R),i.add(S)}let a=new tt;o.add(a);for(let[y,M,v,C,R]of[[.46,.07,.04,"#502f1d",.1],[.455,.023,.076,"#d7a254",.5],[.433,.023,.09,"#526043",.04]]){let S=new Wt(new Dn(y,y,M,56),new Qt({color:C,metalness:R,roughness:.6}));S.position.y=v,a.add(S)}let l,c=!1,h=0,u,f,d=!1;function p(){u&&!c&&n.render(i,r)}async function x(y){let M=Qi(y);if(M===l||c)return;let v=++h;if(l=M,s.hidden=!0,u?.rig.dispose(),u=null,!M||await Ko(M)!=="loaded"||c||v!==h||(u=au({...y,id:M}),!u))return;u.rig.idle(300),o.add(u.model),o.rotation.y=Math.PI-.32;let C=new Cn().setFromObject(u.model,!0),R=Math.max(C.max.y,u.height),S=R*.5;r.position.set(0,S+.93,5),r.lookAt(0,S,0),r.zoom=1.76/R,r.updateProjectionMatrix(),s.hidden=!1,p()}let g=new AbortController,m={signal:g.signal};return s.addEventListener("pointerdown",y=>{!y.isPrimary||y.button!==0||(d=!1,s.setPointerCapture(y.pointerId),f={start:y.clientX,angle:o.rotation.y,id:y.pointerId})},m),s.addEventListener("pointermove",y=>{if(f?.id!==y.pointerId)return;let M=y.clientX-f.start;Math.abs(M)>3&&(d=!0),d&&(o.rotation.y=f.angle+M*.033,p())},m),s.addEventListener("lostpointercapture",()=>{f=null},m),s.addEventListener("click",y=>{y.detail&&d||(o.rotation.y+=Math.PI/3,p())},m),s.addEventListener("keydown",y=>{y.key!=="ArrowLeft"&&y.key!=="ArrowRight"||(y.preventDefault(),o.rotation.y+=(y.key==="ArrowLeft"?-1:1)*Math.PI/8,p())},m),e.addEventListener("webglcontextlost",()=>{s.hidden=!0},m),e.setAttribute("aria-hidden","true"),s.append(e),{show:x,dispose(){c=!0,g.abort(),s.hidden=!0,u?.rig.dispose();for(let y of a.children)y.geometry.dispose(),y.material.dispose();n.dispose(),n.forceContextLoss(),e.remove()}}}function Wg(s,e,t){let n=!1,i={barrel:"barrel",crate:"barricade",table:"table",bench:"bench",brazier:"brazier",lantern_post:"lantern",shelf:"shelf",altar:"altar",kiln:"kiln",bell:"bell",ore_vein:"orevein",pillar:"pillar",sarcophagus:"sarcophagus",rock:["boulder","boulder2"]},r={barrel:.58,crate:.68,ore_vein:.6,table:.56,bench:.45,shelf:1.4,altar:.72,bell:1.4,kiln:1.1,lantern_post:1.5,sarcophagus:.62,rock:.62},o=new Set(["barrel","crate","ore_vein","rock"]),a={table:1.8,bench:1.8,shelf:1.6,altar:1.5,sarcophagus:1.35,kiln:1.25,bell:1.4},l={brazier:[[1,0,-1],.3,.6,2.6],kiln:[[.5,1,-1.6],.62,.88,2.2],lantern_post:[[.33,.33,.33],.5,.72,2.2],altar:[[.5,1,-1.6],.72,.95,1.6]},c=new Map;function h(p,x,g){let m=`${p}|${x||""}`;c.has(m)||c.set(m,new Map);let y=c.get(m);if(!y.has(g)){let M=g.clone();x&&M.color.multiply(new st(x)),l[p]&&xu(M,l[p]),p==="rock"&&Qo(M,!!x),y.set(g,M)}return y.get(g)}function u(p,x){let g=Sg(p);g?x(g):cu(p).then(x)}function f(p,x,{wallHeight:g=.86,tint:m=null}={}){if(!Object.hasOwn(i,x.kind))return;let y=[].concat(i[x.kind]),M=bi((x.x+1)*73+(x.y+1)*151),v=y[Math.floor(M()*y.length)%y.length],C=`${Dl}${v}.glb`;u(C,S=>{if(!S||n||!p.parent)return;let A=Number(x.width)||1,k=Number(x.depth)||1,I=r[x.kind]||.8;x.kind==="brazier"&&(I=Math.max(.4,Math.min(1.1,Number(x.height)||.65))+.06),x.kind==="pillar"&&(I=Math.max(.7,Math.min(2.1,Number(x.height)||g+.26))),S.updateMatrixWorld(!0);let B=new Cn().setFromObject(S),F=B.getSize(new U),G=A>=k,O=F.x>=F.z,q=(G!==O?Math.PI/2:0)+(x.kind==="shelf"?Math.PI:0),oe=Math.max(F.x,F.z),Y=Math.max(.001,Math.min(F.x,F.z)),ye=Math.max(A,k),j=Math.min(A,k),me=[];if(o.has(x.kind))for(let Ke=0;Ke<A;Ke++)for(let ot=0;ot<k;ot++)me.push([Ke-(A-1)/2,ot-(k-1)/2,1,1,(M()-.5)*1.4+(M()<.5?Math.PI:0),.84+M()*.18]);else{let Ke=a[x.kind]||1,ot=Math.max(1,Math.round(ye/j/(oe/Y*Ke)));for(let ne=0;ne<ot;ne++){let Ae=(ne+.5)*ye/ot-ye/2;me.push([G?Ae:0,G?0:Ae,ye/ot,j,x.facing||A===k||M()<.5?0:Math.PI,1])}}A!==k&&x.kind!=="rock"&&(p.rotation.y=0);let De=[...p.children];for(let[Ke,ot,ne,Ae,et,$e]of me){let Ie=S.clone(!0);Ie.position.set(-(B.min.x+F.x/2),-B.min.y,-(B.min.z+F.z/2));let J=new tt;J.add(Ie);let Re=Math.min((Ae-.08)/Y,I/F.y)*$e;o.has(x.kind)&&(Re=Math.min((Math.min(ne,Ae)-.06)/oe,I/F.y)*$e);let Ce=Re;if(o.has(x.kind)||(Ce=Math.min((ne-.08)/oe,Re*(a[x.kind]||1))),x.kind==="pillar"){let ke=.67*Math.min(ne,Ae)/oe;J.scale.set(ke,I/F.y,ke)}else O?J.scale.set(Math.max(Re,Ce),Re,Re):J.scale.set(Re,Re,Math.max(Re,Ce));J.rotation.y=q+et,J.position.set(Ke,0,ot),J.userData.keep=!0,J.traverse(ke=>{ke.isMesh&&(ke.material=Array.isArray(ke.material)?ke.material.map(ct=>h(x.kind,m,ct)):h(x.kind,m,ke.material),ke.castShadow=!0,ke.receiveShadow=!0,ke.userData.keep=!0,p.userData.objectId!=null&&(ke.userData.objectId=p.userData.objectId))}),p.add(J)}for(let Ke of De)!Ke.isLight&&!(x.kind==="brazier"&&Ke.userData.keep===!0)&&(Ke.visible=!1);s.shadowMap.needsUpdate=!0,e?.()})}function d(p,x,g){let y=Dl+(x?"pine":"oak")+(x&&t==="low"?"_lo":"")+".glb";u(y,M=>{if(!M||n||!p.parent)return;let v=M.clone(!0);v.updateMatrixWorld(!0);let C=new Cn().setFromObject(v),R=C.getSize(new U),S=(x?2.38:2.02)/Math.max(.001,R.y);v.scale.setScalar(S),v.position.set(-(C.min.x+R.x/2)*S,-C.min.y*S,-(C.min.z+R.z/2)*S);for(let A of p.children)A.userData.keep||(A.visible=!1);p.add(v),g(v),s.shadowMap.needsUpdate=!0,e()})}return{dressProp:f,dressTree:d,dispose(){n=!0;for(let p of c.values())for(let x of p.values())x.dispose();c.clear()}}}var bu={columns:13,rows:4,order:["animated_armor","animated_flying_sword","ape","black_bear","blink_dog","boar","bugbear_warrior","cassian","chruna","curogana","dryad","elion","flesh_golem","ghast","ghoul","giant_badger","giant_wasp","goblin_boss","goblin","green_hag","guy","harpy","homunculus","iak","ilyra","kahiko","kobold_warrior","mara","mummy","naniya","ogre","orc_berserker","orc_chief","orc_warrior","orrin","owlbear","panther","rowan","satyr","sea_hag","sera","shadow","skeleton","specter","sprite","steam_mephit","vesper","violet_fungus","wight","will_o_wisp","wolf","zombie"]},Nl={tile:160,columns:8,rows:10,turns:4,order:["pillar","brazier","lantern_post","altar","sarcophagus","table","crate","barrel","shelf","bench","bell","kiln","ore_vein","water_lock","rug","tree0","tree1","tree2","tree3","pine"],span_squares:{pillar:1.8,brazier:1.8,lantern_post:1.8,altar:1.8,sarcophagus:1.8,table:1.8,crate:1.8,barrel:1.8,shelf:1.8,bench:1.8,bell:1.8,kiln:3.4,ore_vein:1.8,water_lock:3.4,rug:1.8,tree0:2.4,tree1:2.4,tree2:2.4,tree3:2.4,pine:2.4}};function JS(s){let e=bu.order.indexOf(Qi(s));return e<0?null:[e%bu.columns,Math.floor(e/bu.columns)]}function QS(s,e){let t=Zf(s,e),n=yu(t);return{theme:t.base||t.id,src:Yo(Il+(n.stage||n.a)+".webp")}}function e2(s,e){let t=Nl.order.indexOf(s);if(t<0)return null;let n=t*Nl.turns+({s:0,e:1,n:2,w:3}[e]||0);return[n%Nl.columns,Math.floor(n/Nl.columns)]}function t2(s,e,t){let n=(e-s+Math.PI)%(Math.PI*2)-Math.PI;return n<-Math.PI&&(n+=Math.PI*2),s+n*t}function n2(s){try{let e=s.getExtension("WEBGL_debug_renderer_info"),t=String(e?s.getParameter(e.UNMASKED_RENDERER_WEBGL):s.getParameter(s.RENDERER));return/swiftshader|llvmpipe|software|softpipe|basic render/i.test(t)?"low":/adreno|mali|apple gpu|powervr|intel.*(?:hd|uhd) graphics/i.test(t)?"balanced":"high"}catch{return"high"}}var i2=1e3/30;function s2({container:s,onCell:e,onHover:t,onCameraChange:n,onReady:i,onUnavailable:r,idleAnimation:o=!1}={}){if(!s)throw new Error("A tabletop container is required.");let a=document.createElement("canvas");a.dataset.emberScene="webgl",a.dataset.renderer="webgl",a.setAttribute("aria-label","3D tabletop. Drag to orbit, pinch or scroll to zoom.");let l,c=a.getContext("webgl2",{antialias:!0,alpha:!1,powerPreference:"high-performance"});if(!c)throw r?.("WebGL 2 is unavailable on this device."),new Error("WebGL 2 is unavailable on this device.");try{l=new Vo({canvas:a,context:c,antialias:!0})}catch(_){throw r?.("The 3D tabletop could not initialize."),_}let h=n2(c),u=h==="low"?1:h==="balanced"?1.35:1.8;l.setPixelRatio(Math.min(window.devicePixelRatio||1,u)),l.outputColorSpace=nn,l.toneMapping=Ds,l.toneMappingExposure=1.26,l.shadowMap.enabled=!0,l.shadowMap.type=Ir,l.shadowMap.autoUpdate=!1,l.shadowMap.needsUpdate=!0,s.appendChild(a),s.dataset.renderer="webgl";let f=new xr;f.background=new st("#111a1f");let d=new Un(38,1,.1,140),p=new Jh(d,a);p.enableDamping=!1,p.minPolarAngle=.04,p.maxPolarAngle=1.46,p.minDistance=2.1,p.maxDistance=42,p.screenSpacePanning=!1,p.panSpeed=.72,p.rotateSpeed=.72,p.zoomSpeed=.9;let x=window.matchMedia?.("(prefers-reduced-motion: reduce)"),g=!!x?.matches,m=!!o&&!g,y="minimal",M=null,v=new tt,C=new tt,R=new tt,S=new tt,A=new tt,k=new tt;f.add(v,C,S,A,k,R);let I=new $t({visible:!1}),B=new Cr("#dcefeb","#59616b",2.15);f.add(B);let F=new ki("#ffe0ad",3.45);F.position.set(-5,13,7),F.castShadow=!0,F.shadow.mapSize.set(h==="low"?1024:2048,h==="low"?1024:2048),Object.assign(F.shadow.camera,{left:-12,right:12,top:11,bottom:-11,near:.5,far:55}),F.shadow.normalBias=.03,F.shadow.bias=-2e-4,f.add(F,F.target);let G=new ki("#62b8c9",1.35);G.position.set(8,5,-6),f.add(G);let O=new Map,q=new Map,oe=new Set,Y=new Map,ye=[],j=[],me=[],De=[],Ke=null,ot=null,ne=[],Ae=[],et="forged_hall",$e=null,Ie="",J=10,Re=8,Ce=!1,ke=!1,ct=0,de=!1,ve=!1,Ye=null,it=new Set,Qe=new el,Ct=new _e,ie=new li(new U(0,1,0),-.025),Me=new U,Oe=new U,Fe=new U,z=new U,ut=new U,qe=new tn,ht=Gg({renderer:l,scene:f,camera:d,controls:p,tier:h,hemiLight:B,keyLight:F,fillLight:G,requestRender:mn}),Pe=Wg(l,mn,h),at=ng({scene:f,units:Y,requestRender:mn,reducedMotion:g}),We=null,Ve=null,H=!1,P=!1,K=new U(.54,.92,1.13).normalize(),be=!1,te=null,we="",Ue=null,ce=null,ue=null,Xe=1,X=!0,he=!0,$=!1,ae=null,Se="tactical",je=null,gt=null,It=[];function pe(_,b){return O.has(_)||O.set(_,b()),O.get(_)}let He=pe("box",()=>new _i(1,1,1)),St=pe("sphere",()=>new Ts(1,2)),Je=pe("rock",()=>{let _=new Mr(1,1),b=_.attributes.position;for(let E=0;E<b.count;E++){let w=b.getX(E),T=b.getY(E),L=b.getZ(E),N=Math.sin(w*3.7+T*2.3)*Math.cos(L*4.1-w*1.9),W=Math.cos(T*5.3-L*3.1+w*2.7),re=.88+.16*N+.08*W;w*=re,L*=re,T=T<0?T*re*.72:T*re*(.94+.08*W),b.setXYZ(E,w,T,L)}return _.computeVertexNormals(),_}),Gt=pe("cone",()=>new ws(1,1,12)),Nt=pe("cylinder",()=>new Dn(1,1,1,16)),Ii=pe("robe",()=>new Dn(.56,1,1,12)),Ul=pe("ring",()=>new si(.37,.425,48)),kr=pe("active-ring",()=>new si(.435,.495,48)),En=pe("plane",()=>new ii(1,1)),Br=pe("move-rim",()=>{let _=new rs;_.moveTo(-.435,-.435),_.lineTo(.435,-.435),_.lineTo(.435,.435),_.lineTo(-.435,.435),_.closePath();let b=new Ys;return b.moveTo(-.405,-.405),b.lineTo(-.405,.405),b.lineTo(.405,.405),b.lineTo(.405,-.405),b.closePath(),_.holes.push(b),new Ao(_)});function xt(_,b=0,E=.8){let w=`${_}:${b}:${E}`;return q.has(w)||q.set(w,new Qt({color:_,metalness:b,roughness:E,flatShading:!1})),q.get(w)}function nt(_,b=1){let E=`glow:${_}:${b}`;return q.has(E)||q.set(E,new $t({color:_,transparent:b<1,opacity:b,depthWrite:b===1,side:Sn})),q.get(E)}function Q(_,b,E,w,T,L,N=1,W=N,re=N){let Z=new Wt(b,E);return Z.position.set(w,T,L),Z.scale.set(N,W,re),Z.castShadow=!0,Z.receiveShadow=!0,_.add(Z),Z}function ei(_,b,E,w){let T=Q(_,b,E,0,w,0);return T.rotation.x=-Math.PI/2,T.castShadow=!1,T}function Di(_,b=256,E=256){let w=document.createElement("canvas");w.width=b,w.height=E,_(w.getContext("2d"),b,E);let T=new hi(w);return T.colorSpace=nn,T.anisotropy=Math.min(8,l.capabilities.getMaxAnisotropy()),oe.add(T),T}let zr=Di((_,b,E)=>{let w=_.createRadialGradient(b/2,E/2,6,b/2,E/2,b/2);w.addColorStop(0,"rgba(0,0,0,.74)"),w.addColorStop(1,"rgba(0,0,0,0)"),_.fillStyle=w,_.fillRect(0,0,b,E)},64,64),ps=new $t({map:zr,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1});q.set("contact",ps);let sr=Di((_,b,E)=>{let w=b/2,T=E/2,L=b/2,N=_.createRadialGradient(w,T,0,w,T,L);N.addColorStop(0,"rgba(255,255,255,1)"),N.addColorStop(.22,"rgba(176,250,255,0.88)"),N.addColorStop(.5,"rgba(84,228,255,0.42)"),N.addColorStop(.78,"rgba(42,190,245,0.12)"),N.addColorStop(1,"rgba(24,160,235,0)"),_.fillStyle=N,_.fillRect(0,0,b,E)},128,128),rr=Di((_,b,E)=>{let w=b/2,T=E/2,L=b/2,N=_.createRadialGradient(w,T,0,w,T,L);N.addColorStop(0,"rgba(205,254,255,0.92)"),N.addColorStop(.32,"rgba(104,238,255,0.58)"),N.addColorStop(.66,"rgba(48,200,245,0.22)"),N.addColorStop(1,"rgba(24,160,235,0)"),_.fillStyle=N,_.fillRect(0,0,b,E)},128,128),Mu=Di((_,b,E)=>{_.clearRect(0,0,b,E);let w=[[.5,.5,.36,.72],[.37,.54,.27,.58],[.64,.53,.26,.55],[.48,.36,.25,.56],[.54,.62,.24,.45]];for(let[T,L,N,W]of w){let re=b*T,Z=E*L,V=b*N,le=_.createRadialGradient(re,Z,V*.08,re,Z,V);le.addColorStop(0,`rgba(255,255,255,${W})`),le.addColorStop(.55,`rgba(226,244,252,${W*.55})`),le.addColorStop(1,"rgba(200,228,242,0)"),_.fillStyle=le,_.beginPath(),_.arc(re,Z,V,0,Math.PI*2),_.fill()}},128,128),Hl=Di((_,b,E)=>{let w=b/2,T=E/2,L=b/2,N=_.createRadialGradient(w,T,L*.14,w,T,L);N.addColorStop(0,"rgba(232,246,252,0.58)"),N.addColorStop(.45,"rgba(210,236,248,0.44)"),N.addColorStop(.76,"rgba(190,222,238,0.18)"),N.addColorStop(1,"rgba(176,214,232,0)"),_.fillStyle=N,_.fillRect(0,0,b,E)},128,128),Ol=Di((_,b,E)=>{let w=b/2,T=E/2;_.clearRect(0,0,b,E);let L=_.createRadialGradient(w,T,b*.04,w,T,b*.48);L.addColorStop(0,"rgba(196,246,255,0.42)"),L.addColorStop(.55,"rgba(130,226,255,0.20)"),L.addColorStop(1,"rgba(110,210,255,0)"),_.fillStyle=L,_.fillRect(0,0,b,E),_.save(),_.strokeStyle="rgba(182, 246, 255, 0.88)",_.lineWidth=3.5,_.setLineDash([12,8]),_.beginPath(),_.arc(w,T,b*.38,0,Math.PI*2),_.stroke(),_.strokeStyle="rgba(218, 252, 255, 0.65)",_.lineWidth=2,_.setLineDash([6,10]),_.beginPath(),_.arc(w,T,b*.25,0,Math.PI*2),_.stroke(),_.restore()},128,128);function Fl(){for(let _ of Ae)for(let b of new Set([..._.canopyMaterials,..._.trunkMaterials,..._.fallbackMats]))b.dispose();Ae.length=0}function ea(_){_.traverse(b=>{b.isInstancedMesh&&b.dispose()}),_.clear()}function Su(_,b,E,w,T=.025){let L=new U(...E),N=new U(...w),W=N.clone().sub(L),re=Q(_,Nt,b,...L.clone().add(N).multiplyScalar(.5).toArray(),T,W.length(),T);return re.quaternion.setFromUnitVectors(new U(0,1,0),W.normalize()),re}let ta=bg(l,oe);function D(_){let b=`wood:${_}`;return q.has(b)||q.set(b,new Qt({color:_,map:ta.map,bumpMap:ta.bump,bumpScale:.036,roughness:.84,metalness:.04})),q.get(b)}function ee(_,b,E,w,T,L,N,W){let re=xt(W,.06,.76),Z=xt("#cfc09b",0,.9);Q(_,He,Z,b,E,w,T*.8,L*.89,N*.92);for(let V of[-1,1])Q(_,He,re,b+V*T*.46,E,w,T*.09,L,N);Q(_,He,re,b,E,w-N*.48,T,L,N*.08)}function Te(_,b,E,w){Q(_,Nt,xt("#8f6f40",.78,.36),b,E+.014,w,.105,.028,.105),Q(_,Nt,xt("#ddd0ae",0,.65),b,E+.11,w,.047,.18,.047);let T=Q(_,Gt,nt("#ffc15d"),b,E+.248,w,.035,.12,.035);T.rotation.z=-.13,ye.push({flame:T,baseY:E+.248,baseScaleY:.12,phase:b*3.1+w*1.7})}function fe(_,b,E,w){Q(_,Nt,xt("#535f63",.68,.42),b,E+.07,w,.065,.14,.065),Q(_,Nt,xt("#3b2618",.05,.35),b,E+.142,w,.052,.005,.052);let T=pe("mug-handle",()=>new Lt(.047,.014,6,12));Q(_,T,xt("#748287",.72,.38),b+.078,E+.075,w)}function ge(_){let b=`rug:${_}`;if(!q.has(b)){let E=Di((w,T,L)=>{w.fillStyle=_?"#1d3b42":"#572226",w.fillRect(0,0,T,L);for(let W=0;W<L;W+=3)w.fillStyle=W%6===0?"rgba(0,0,0,0.18)":"rgba(255,255,255,0.04)",w.fillRect(0,W,T,1);w.strokeStyle="#9e7d47",w.lineWidth=5,w.strokeRect(14,14,T-28,L-28),w.strokeStyle=_?"#55786f":"#8c5442",w.lineWidth=9,w.strokeRect(27,27,T-54,L-54);for(let W of[74,49,22])w.fillStyle=W===49?_?"#6b3b30":"#24464a":"#9c7c49",w.beginPath(),w.moveTo(T/2,L/2-W),w.lineTo(T/2+W*.65,L/2),w.lineTo(T/2,L/2+W),w.lineTo(T/2-W*.65,L/2),w.closePath(),w.fill();let N=w.createRadialGradient(T/2,L/2,30,T/2,L/2,T*.68);N.addColorStop(0,"rgba(0,0,0,0)"),N.addColorStop(1,"rgba(0,0,0,0.38)"),w.fillStyle=N,w.fillRect(0,0,T,L)});q.set(b,new Qt({map:E,roughness:.96,side:Sn}))}return q.get(b)}function dt(_,b){let E=Number(b.width)||1,w=Number(b.depth)||1,T=D("#6e503a"),L=D("#916c4f"),N=D("#4d3525"),W=xt("#2b3236",.78,.38),re=xt("#8f6f40",.8,.34),Z=Math.max(.2,Math.min(2.1,Number(b.height)||.8));if(b.kind==="rug"){let V=Q(_,En,ge((b.x+b.y)%2===0),0,.008,0,E-.18,w-.18,1);V.rotation.x=-Math.PI/2,V.castShadow=!1;for(let le of[-1,1])for(let xe=-E/2+.15;xe<E/2-.1;xe+=.09)Q(_,He,xt("#947b52",0,.95),xe,.006,le*(w/2-.065),.022,.006,.1).castShadow=!1}else if(b.kind==="table"){let V=Z-.06,le=Math.max(2,Math.ceil(w/.25));for(let Le=0;Le<le;Le++)Q(_,He,Le%2?L:T,0,V,-w/2+.09+(Le+.5)*(w-.18)/le,E-.16,.12,(w-.18)/le-.016);for(let Le of[-E/2+.22,E/2-.22])for(let Ze of[-w/2+.22,w/2-.22])Q(_,He,N,Le,(Z-.14)/2,Ze,.13,Z-.14,.13),Q(_,He,re,Le,.09,Ze,.15,.07,.15);Te(_,-E*.24,Z,-w*.17),fe(_,E*.24,Z,w*.2),fe(_,-E*.19,Z,w*.23);let xe=new tt;_.add(xe),xe.position.set(E*.23,Z+.065,-w*.22),xe.rotation.z=Math.PI/2,xe.rotation.y=.14,ee(xe,0,0,0,.09,Math.min(.36,E*.3),Math.min(.31,w*.3),"#5e2824")}else if(b.kind==="bench"){let V=Math.max(E,w),le=Math.min(E,w);w>E&&(_.rotation.y=Math.PI/2),Q(_,He,L,0,Z-.06,0,V-.18,.12,le*.58);for(let xe of[-V/2+.25,V/2-.25])Q(_,He,T,xe,(Z-.12)/2,0,.16,Z-.12,le*.44)}else if(b.kind==="shelf"){let V=Math.max(E,w),le=Math.min(E,w),xe=le*.72;_.rotation.y=w>E?b.x<J/2?-Math.PI/2:Math.PI/2:b.y<Re/2?Math.PI:0;for(let ze of[-V/2+.12,V/2-.12])Q(_,He,T,ze,Z/2,0,.13,Z,xe);let Le=Z>=1.3?3:2,Ze=["#5e2824","#274245","#785b2e","#38472e","#3e334d"];for(let ze=0;ze<=Le;ze++){let Be=.1+ze*(Z-.15)/Le;if(Q(_,He,L,0,Be,0,V-.1,.09,xe+.045),ze===Le)continue;let rt=Math.max(3,Math.floor((V-.42)/.14));for(let mt=0;mt<rt;mt++){let se=(Z-.15)/Le*(.61+(mt+ze*3)%4*.065);ee(_,-V/2+.26+(mt+.5)*(V-.52)/rt,Be+.045+se/2,-xe*.08,(V-.52)/rt*.78,se,xe*.7,Ze[(mt+ze*2)%Ze.length])}}}else if(b.kind==="barrel"){let V=Math.min(E,w)*.37,le=pe("barrel",()=>new wr([new _e(0,0),new _e(.8,0),new _e(.95,.16),new _e(1,.5),new _e(.95,.84),new _e(.8,1),new _e(0,1)],16));Q(_,le,T,0,0,0,V,Z,V);for(let[xe,Le]of[[.12,.94],[.32,1],[.72,1],[.9,.93]])Q(_,Nt,W,0,xe*Z,0,V*Le+.014,.055,V*Le+.014);Q(_,Nt,L,0,Z+.003,0,V*.79,.022,V*.79)}else if(b.kind==="crate"){Q(_,He,T,0,Z/2,0,E-.22,Z,w-.22);for(let V of[-1,1]){for(let xe of[.06,Z-.06])Q(_,He,L,0,xe,V*(w/2-.08),E-.16,.1,.08),Q(_,He,L,V*(E/2-.08),xe,0,.08,.1,w-.16);let le=Q(_,He,L,0,Z/2,V*(w/2-.065),Math.hypot(E-.43,Z-.19),.085,.045);le.rotation.z=Math.atan2(Z-.19,E-.43);for(let xe of[-E/2+.1,E/2-.1])Q(_,He,W,xe,Z-.06,V*(w/2-.07),.09,.11,.09)}}}function Mt(_){_.updateMatrixWorld(!0);let b=_.matrixWorld.clone().invert(),E=new Map;_.traverse(w=>{if(!w.isMesh)return;let T=`${w.geometry.uuid}:${w.material.uuid}:${w.castShadow}`;E.has(T)||E.set(T,[]),E.get(T).push(w)});for(let w of E.values()){if(w.length<2)continue;let T=w[0],L=new vn(T.geometry,T.material,w.length);L.castShadow=T.castShadow,L.receiveShadow=!0,w.forEach((N,W)=>{L.setMatrixAt(W,new Tt().multiplyMatrices(b,N.matrixWorld)),N.removeFromParent()}),L.computeBoundingSphere(),_.add(L)}}function lt(_,b,E){return _.tiles?.[E]?.[b]==="#"}function _t(_,b,E){return _.tiles?.[E]?.[b]==="T"}function At(_,b,E){return lt(_,b,E)||_t(_,b,E)}function Ft(_,b,E,w=3.2,T=.34){let L=`warm-snow-pool:${T.toFixed(2)}`;if(!q.has(L)){let W=Di((re,Z,V)=>{let le=re.createRadialGradient(Z/2,V/2,Z*.04,Z/2,V/2,Z*.5);le.addColorStop(0,"rgba(255, 198, 92, 1.0)"),le.addColorStop(.38,"rgba(255, 154, 48, 0.62)"),le.addColorStop(.72,"rgba(242, 118, 28, 0.18)"),le.addColorStop(1,"rgba(242, 118, 28, 0)"),re.fillStyle=le,re.fillRect(0,0,Z,V)},128,128);q.set(L,new $t({map:W,transparent:!0,opacity:T,blending:Pn,depthWrite:!1}))}let N=new Wt(En,q.get(L));return N.rotation.x=-Math.PI/2,N.position.set(b,.036,E),N.scale.set(w,w,1),N.castShadow=!1,N.receiveShadow=!1,N.userData.keep=!0,_.add(N),N}function Kt(_,b,E,w,T){let L=new tt;L.position.set(_,E,b),v.add(L);let N=Et(w),W=(w.base||w.id)==="winter"||(w.base||w.id)==="frost",re=W?xt("#566578",.04,.9):xt("#384036",.04,.92),Z=D(W?"#3d322b":"#4c3623"),V=W?xt("#cfddeb",.02,.92):xt("#324426",.02,.9);Q(L,Je,re,0,.05,0,.14,.08,.13),Q(L,Nt,Z,0,.17,0,.028,.24,.028);let le=Q(L,St,nt(N.outer,.94),0,.3,0,.075,.085,.075);le.castShadow=!1,Q(L,St,nt(N.core,.98),0,.3,0,.038,.046,.038).castShadow=!1,Q(L,Gt,V,0,.39,0,.118,.072,.118);let xe=null,Le=W?5.2:1.65;T&&(xe=new Ri(W?"#ff9d2e":"#ffbf5e",Le,W?8.6:6.2,1.65),xe.position.set(0,.62,0),L.add(xe)),W&&Ft(v,_,b,3,.3),ye.push({flame:le,light:xe,baseY:.3,baseScaleY:.085,baseIntensity:Le,phase:_*2.1+b*3.7})}function wt(_,b,E=null){let w=new tt;w.position.set(_,.03,b);let T=_*19+b*37;w.rotation.y=T%12*(Math.PI/6);let L=.94+(_*13+b*29)%5*.032;w.scale.setScalar(L),v.add(w);let N=!!(E&&((E.base||E.id)==="winter"||(E.base||E.id)==="frost")),W=ei(w,En,ps,.004);W.scale.set(N?.72:1.06,N?.72:1.06,1),W.userData.keep=!0;let re=D(N?"#3d322b":"#5a432d"),Z=N?xt("#b4c8dc",0,.94):xt("#425e32",0,.92),V=xt(N?"#2b3d4e":"#2e4c26",0,.92).clone(),le=xt(N?"#3e5468":"#436631",0,.9).clone(),xe=xt(N?"#d0e0f0":"#5c7e3b",0,.9).clone(),Le=[],Ze=Q(w,N?Je:Nt,Z,0,.035,0,.37,.064,.36);Ze.userData.keep=!0,Q(w,Nt,re,0,.62,0,.15,1.18,.15);for(let Be=0;Be<4;Be++){let rt=Be*(Math.PI/2)+.3;Su(w,re,[0,.96,0],[Math.cos(rt)*.32,1.44,Math.sin(rt)*.32],.055),Le.push(Q(w,Je,Be%2?le:V,Math.cos(rt)*.28,1.52,Math.sin(rt)*.28,.28,.2,.26)),N&&Le.push(Q(w,Je,xe,Math.cos(rt)*.26,1.64,Math.sin(rt)*.26,.21,.065,.19))}Le.push(Q(w,Je,le,0,1.66,0,.36,.26,.35)),Le.push(Q(w,Je,xe,.05,1.82,-.04,.24,.08,.22));let ze={x:_,y:b,scale:L,group:w,canopyMeshes:Le,trunkMeshes:[],canopyMaterials:[V,le,xe],trunkMaterials:[],fallbackMats:[V,le,xe],canopyOpacity:1,trunkOpacity:1,occlusionInit:!1};Ae.push(ze),Pe.dressTree(w,N,Be=>{for(let rt of ze.fallbackMats)rt.dispose();ze.fallbackMats=[],ze.canopyMeshes=[],ze.canopyMaterials=[],Be.traverse(rt=>{rt.isMesh&&(rt.castShadow=rt.receiveShadow=!0,rt.material=rt.material.clone(),ze.canopyMaterials.push(rt.material),ze.canopyMeshes.push(rt))}),ze.occlusionInit=!1})}function jt(_,b=!1){let E=b?"winter-crag-rock":"woodland-crag-rock";if(!q.has(E)){let w=_.clone();w.flatShading=!0,w.roughness=.92,w.metalness=.04,Qo(w,b),w.needsUpdate=!0,q.set(E,w)}return q.get(E)}function Rn(_,b,E,w,T=!1){let L=new tt;L.position.set(_,.035,b),v.add(L),ei(L,En,ps,.003).scale.set(1.04,1.04,1);let W=xt(T?"#aec4da":"#2a4221",0,.94),re=xt(T?"#d4e2f0":"#375229",0,.92),Z=D(T?"#473c36":"#4f3a26"),V=w%8*(Math.PI/4),le=.44+w%4*.045;Q(L,Je,E,.02,le*.62,-.02,.43,le,.37).rotation.set(.18,V,-.1),Q(L,Je,E,-.25,.19,.21,.25,.24,.22).rotation.set(-.22,V+1.1,.2),Q(L,Je,E,.25,.15,.19,.22,.18,.21).rotation.set(.18,V+2.3,-.24);let ze=Q(L,Je,re,.01,le*1.06,-.02,T?.33:.28,T?.11:.085,T?.29:.24);return ze.rotation.y=V+.4,Q(L,Je,W,-.23,.32,.19,T?.19:.15,T?.08:.06,T?.17:.14),T&&Q(L,Je,W,.24,.25,.18,.16,.065,.15),Q(L,Nt,Z,-.14,.07,-.27,.042,.38,.042).rotation.set(1.22,.3,.55),Mt(L),Pe.dressProp(L,{kind:"rock",x:_,y:b,width:1,depth:1},{tint:T?"#c2ccd8":null}),le*1.18}function un(_,b,E,w,T,L,N=!1){let W=b===w,re=(_+E)/2,Z=(b+w)/2,V=new tt;V.position.set(re,.035,Z);let le=(L%5-2)*.045;V.rotation.y=(W?0:Math.PI/2)+le,v.add(V);let xe=D(N?"#473c36":"#5d4530"),Le=D(N?"#312a27":"#3d2c1e"),Ze=xt(N?"#6f6861":"#73583b",0,.92),ze=xt(N?"#b4c9de":"#2a4221",0,.94),Be=xt(N?"#d6e4f2":"#39542b",0,.92),rt=N?xt("#ceddeb",0,.9):xt("#c4b48a",0,.88);ei(V,En,ps,.003).scale.set(2.05,.96,1);let se=Q(V,Nt,xe,0,.27,0,.27,1.82,.25);se.rotation.z=Math.PI/2;let Ee=Q(V,Nt,Le,-.78,.29,.01,.33,.32,.31);Ee.rotation.z=Math.PI/2;let pt=Q(V,Nt,Ze,.9,.27,0,.21,.03,.19);pt.rotation.z=Math.PI/2;for(let[Ut,Jt,Ne]of[[-.22,.4,.18],[.22,-.35,.16],[.02,.08,.44]])Q(V,Nt,Le,-.88,Ne,Ut,.055,.3,.055).rotation.set(Ut*1.6,Jt,1.15);Q(V,Nt,Le,.22,.44,.15,.062,.29,.062).rotation.set(.55,.2,-.42),Q(V,Nt,Le,-.26,.4,-.17,.052,.24,.052).rotation.set(-.62,-.15,.35),Q(V,Je,Be,-.18,.49,.02,N?.44:.38,N?.095:.07,N?.24:.2),Q(V,Je,ze,.38,.47,-.02,N?.4:.34,N?.085:.065,N?.22:.19),Q(V,Je,Be,-.66,.51,.04,N?.28:.24,N?.085:.07,N?.23:.2),Q(V,Je,T,.48,.15,.27,.2,.16,.18).rotation.set(.2,.8,.1);for(let[Ut,Jt,Ne,Ge]of[[-.05,.3,.25,.07],[.06,.25,.26,.055],[.56,.32,-.24,.065]])Q(V,Nt,rt,Ut,Jt,Ne,Ge,.022,Ge*.85);return Mt(V),.56}function hn(_,b,E,w,T,L,N=!1){let W=b===w,re=(_+E)/2,Z=(b+w)/2,V=new tt;V.position.set(re,.035,Z),W||(V.rotation.y=Math.PI/2),v.add(V);let le=xt(N?"#aec4da":"#2a4221",0,.94),xe=xt(N?"#d4e2f0":"#375229",0,.92);return ei(V,En,ps,.003).scale.set(2.02,.98,1),Q(V,Je,T,-.36,.33,-.03,.5,.45,.39).rotation.set(.18,L*.7,-.14),Q(V,Je,T,.38,.27,.04,.46,.37,.36).rotation.set(-.16,L*1.3+.8,.2),Q(V,Je,T,.02,.21,.16,.31,.25,.24).rotation.set(.24,L*.5+1.5,.1),Q(V,Je,xe,-.34,.61,-.02,N?.38:.32,N?.115:.09,N?.3:.25),Q(V,Je,le,.36,.51,.04,N?.34:.29,N?.1:.08,N?.27:.23),Q(V,Je,xe,.02,.36,.14,N?.24:.2,N?.08:.065,N?.2:.17),Mt(V),Pe.dressProp(V,{kind:"rock",x:_,y:b,width:2,depth:1},{tint:N?"#c2ccd8":null}),.64}function Xn(_,b,E,w,T,L,N=!1){let W=jt(E,N),re=[],Z=[],V=[],le=[],xe=new Set,Le=(ze,Be)=>{if(ze<=0||Be<=0||ze>=J-1||Be>=Re-1)return!1;let rt=`${ze},${Be}`;return lt(_,ze,Be)&&!w.has(rt)&&!T.has(rt)&&!xe.has(rt)};for(let ze=0;ze<Re;ze++)for(let Be=0;Be<J;Be++){let rt=Be===0||ze===0||Be===J-1||ze===Re-1,mt=`${Be},${ze}`;if(!rt||!lt(_,Be,ze)||w.has(mt)||T.has(mt))continue;let se=Be*17+ze*31+Be*ze%7,Ee=(ze===0||ze===Re-1)&&Be>0&&Be<J-1;re.push([Be,.09,ze,Ee?.73:.54,.17,Ee?.54:.73,(se%5-2)*.22]),le.push([Be,ze]);let pt=.16+se%5*.032,ft=.54+se%4*.08,vt=.42+(se>>1)%3*.05,Dt=(se%5-2)*.055,Ut=((se>>2)%5-2)*.055;if(Z.push([Be+Dt,.14+pt*.45,ze+Ut,Ee?ft:vt,pt,Ee?vt:ft,se%11*.55]),se%3!==0){let Jt=.11+(se+2)%4*.025,Ne=(se%2===0?1:-1)*.34;Z.push([Be+(Ee?Ne:-Dt),.12+Jt*.44,ze+(Ee?-Ut:Ne),.32+se%3*.04,Jt,.3+(se+1)%3*.04,se%7*.9+.4])}se%7===2&&V.push([Be-Dt,.24,ze-Ut,.2,.16,.2,se%5*.6])}Yn(Je,W,re.concat(Z)),Yn(Nt,D(N?"#473c36":"#4b3724"),V);let Ze=0;for(let ze=1;ze<Re-1;ze++)for(let Be=1;Be<J-1;Be++){if(!Le(Be,ze))continue;let rt=null,mt=null;if(Le(Be+1,ze)?(rt=Be+1,mt=ze):Le(Be,ze+1)&&(rt=Be,mt=ze+1),rt!==null){xe.add(`${Be},${ze}`),xe.add(`${rt},${mt}`);let se=Be*13+ze*29+Ze,Ee=Ze%2===0;Ze++;let pt=Ee?un(Be,ze,rt,mt,W,se,N):hn(Be,ze,rt,mt,W,se,N);L.push({x:(Be+rt)/2,y:(ze+mt)/2,h:pt})}}for(let ze=1;ze<Re-1;ze++)for(let Be=1;Be<J-1;Be++){if(!Le(Be,ze))continue;xe.add(`${Be},${ze}`);let rt=Rn(Be,ze,W,Be*23+ze*41,N);L.push({x:Be,y:ze,h:rt})}return le}function Et(_){return _.flame?_.flame:_.id==="caverns"?{ember:"#2ac4e8",outer:"#7bf0ff",core:"#e6ffff"}:_.id==="sanctum"?{ember:"#8c3dff",outer:"#c782ff",core:"#f6e6ff"}:_.id==="crucible"?{ember:"#ff4d12",outer:"#ff902b",core:"#ffe8a3"}:{ember:"#ff8229",outer:"#ffc25e",core:"#fff0b3"}}function qn(_,b,E,w,T){let L=`fire:${b.ember}:${b.outer}:${b.core}`,N=pe(L,()=>{let re=[],Z=[],V=[],le=new st(b.core).multiplyScalar(2.35),xe=new st(b.outer).multiplyScalar(1.48),Le=new st(b.ember).multiplyScalar(1.3),Ze=8,ze=7;for(let rt=0;rt<5;rt++){let mt=re.length/3,se=rt*2.4,Ee=rt?.21:0,pt=rt?.39+.33*Math.sin(se*2)**2:1;for(let ft=0;ft<=ze;ft++){let vt=ft/ze,Dt=Ee*Math.cos(se)+.065*Math.sin(vt*5+se)*vt,Ut=Ee*Math.sin(se)+.13*Math.sin(vt*6-se)*vt,Jt=(rt?.135:.195)*Math.pow(1-vt,.8)*(1+.47*Math.sin(6*vt)),Ne=vt<.4?le.clone().lerp(xe,vt/.4):xe.clone().lerp(Le,(vt-.4)/.6);for(let Ge=0;Ge<Ze;Ge++){let Ht=2*Math.PI*Ge/Ze;if(re.push(Dt+Math.sin(Ht)*Jt,vt*pt,Ut+Math.cos(Ht)*Jt),Z.push(Ne.r,Ne.g,Ne.b,1-vt*vt),ft===ze)continue;let Bt=mt+ft*Ze+Ge,kt=mt+ft*Ze+(Ge+1)%Ze;V.push(Bt,kt,kt+Ze,Bt,kt+Ze,Bt+Ze)}}}let Be=new Zt;return Be.setAttribute("position",new Rt(re,3)),Be.setAttribute("color",new Rt(Z,4)),Be.setIndex(V),Be});q.has("fire")||q.set("fire",new $t({vertexColors:!0,transparent:!0,depthWrite:!1}));let W=Q(_,N,q.get("fire"),0,E,0,w);return W.castShadow=W.receiveShadow=!1,W.userData.keep=!0,W.rotation.y=T,W}function sn(_,b,E,w,T){let L=new tt;L.position.set(_,E+.12,b),v.add(L);let N=Et(w),W=xt("#282f33",.78,.4),re=xt("#8c6d3e",.8,.34);Q(L,Nt,W,0,.08,0,.12,.16,.12),Q(L,Ii,re,0,.21,0,.22,.14,.22).rotation.z=Math.PI;let Z=qn(L,N,.26,.37,_+b),V=null,le=(w.base||w.id)==="winter"||(w.base||w.id)==="frost",xe=le?6.4:4.8;T&&(V=new Ri(le?"#ff9d2e":w.torchColor,xe,le?8.6:7.2,le?1.65:1.9),V.position.set(0,.52,0),L.add(V)),le&&Ft(v,_,b,3.6,.28),ye.push({flame:Z,light:V,baseY:.26,baseScaleY:.37,baseIntensity:xe,phase:_*2.1+b*3.7})}function Li(){for(let _ of De)_.mesh.removeFromParent(),_.mat.dispose();De.length=0,Ke&&(Ke.removeFromParent(),Ke.dispose(),Ke=null),ot&&(ot.dispose(),ot=null),ne=[]}function On(_){if(!Ke||!ne.length)return;let b=_*.001;for(let E=0;E<ne.length;E++){let w=ne[E],T=3.8,L=T-(w.y0+b*w.fallSpeed)%T,N=w.x0+Math.sin(b*w.swayFreq+w.phase)*w.swayAmp,W=w.z0+Math.cos(b*w.swayFreq*.8+w.phase)*w.swayAmp*.7;qe.position.set(N,.14+L,W),qe.rotation.set(0,0,0),qe.scale.setScalar(w.size),qe.updateMatrix(),Ke.setMatrixAt(E,qe.matrix)}Ke.instanceMatrix.needsUpdate=!0}function Gr(_){if(Li(),g)return;if(_.snowfall){ot=new $t({color:_.moteColor||"#e4eef8",transparent:!0,opacity:.62,depthWrite:!1}),Ke=new vn(St,ot,48),Ke.castShadow=!1,Ke.receiveShadow=!1,Ke.frustumCulled=!1,ne=[];for(let w=0;w<48;w++){let T=(w*73+19)%1e3/1e3*(J+1)-.8,L=(w*137+41)%1e3/1e3*(Re+1)-.8,N=(w*53+7)%100/100*3.8;ne.push({x0:T,z0:L,y0:N,fallSpeed:.24+w%5*.055,swayFreq:.55+w%4*.16,swayAmp:.18+w%3*.08,phase:w*1.47,size:.018+w%4*.006})}On(performance.now()),v.add(Ke);return}let b=34;for(let E=0;E<b;E++){let w=(E*73+19)%1e3/1e3*(J-.4)-.3,T=(E*137+41)%1e3/1e3*(Re-.4)-.3,L=.22+(E*53+7)%100/100*1.95,N=new $t({color:_.moteColor||"#e8d8b5",transparent:!0,opacity:.45,depthWrite:!1}),W=new Wt(St,N),re=.016+E%4*.005;W.scale.setScalar(re),W.position.set(w,L,T),W.castShadow=!1,W.receiveShadow=!1,v.add(W),De.push({mesh:W,mat:N,baseX:w,baseZ:T,phase:E*1.73,speed:.16+E%5*.045,yOffset:L})}}let es=new Set(["pillar","brazier","table","bench","shelf","barrel","crate","rug","sarcophagus","altar","stained_glass","bell","lantern_post","ore_vein","water_lock","kiln"]);function Yn(_,b,E,w=!0){if(!E.length)return null;let T=new vn(_,b,E.length);return E.forEach(([L,N,W,re,Z,V,le=0],xe)=>{qe.position.set(L,N,W),qe.scale.set(re,Z,V),qe.rotation.set(0,le,0),qe.updateMatrix(),T.setMatrixAt(xe,qe.matrix)}),T.castShadow=w,T.receiveShadow=!0,T.computeBoundingSphere(),v.add(T),T}function en(_,b,E){let w=Number(b.width)||1,T=Number(b.depth)||2,L=Math.max(w,T),N=Math.min(w,T);w>T&&(_.rotation.y=Math.PI/2);let W=xt(E.wallCap||"#565852",.06,.82),re=xt(E.wallJoint||"#202321",.1,.8),Z=xt(E.pillarTrim||"#7d653e",.5,.45);Q(_,He,re,0,.05,0,N*.8,.1,L*.86),Q(_,He,W,0,.3,0,N*.7,.42,L*.78),Q(_,He,Z,0,.51,0,N*.74,.04,L*.82),Q(_,He,W,0,.57,0,N*.68,.09,L*.76),Q(_,He,W,0,.64,0,N*.46,.06,L*.6);for(let V of[-L*.18,L*.18])Q(_,He,Z,0,.3,V,N*.72,.3,.035)}function Fn(_,b,E){let w=Number(b.width)||1,T=Number(b.depth)||1,L=xt(E.wallCap||"#565852",.06,.8),N=xt(E.pillarTrim||"#7d653e",.5,.45);Q(_,He,L,0,.12,0,w-.08,.24,T-.08),Q(_,He,L,0,.42,0,w*.7,.36,T*.6),Q(_,He,N,0,.63,0,w*.76,.05,T*.66)}function Mi(_,b,E){let w=Number(b.width)||1,T=Number(b.depth)||1,L=Math.max(1.05,Math.min(1.9,Number(b.height)||1.48)),N=xt(E.wallCap||"#444056",.08,.82),W=xt(E.wallJoint||"#1c1828",.12,.86),re=D("#523929"),Z=xt("#282f34",.82,.36),V=xt("#b88b48",.86,.28),le=xt("#dfb66d",.9,.24),xe=pe("bell_body",()=>new wr([new _e(.01,.98),new _e(.32,.95),new _e(.46,.78),new _e(.54,.48),new _e(.72,.18),new _e(.95,.04),new _e(1,0),new _e(.84,0),new _e(.68,.15)],18));Q(_,He,W,0,.08,0,w-.06,.16,T-.06),Q(_,He,N,0,.22,0,w-.22,.14,T-.22);let Le=Math.max(.62,w-.34),Ze=L-.28;for(let Be of[-Le/2,Le/2])Q(_,He,re,Be,.28+Ze/2,0,.14,Ze,.14),Q(_,He,Z,Be,.36,0,.16,.07,.16),Q(_,He,Z,Be,L-.12,0,.16,.07,.16);Q(_,He,re,0,L-.04,0,Le+.32,.14,.18),Q(_,He,N,0,L+.06,0,Le+.42,.08,.28);let ze=w>=2.5?[[-.78,.22,.42],[0,.33,.6],[.78,.22,.42]]:[[0,.28,.52]];for(let[Be,rt,mt]of ze){let se=L-.12;Q(_,He,Z,Be,se-.05,0,rt*1.1,.07,.08),Q(_,Nt,Z,Be,se-.12,0,.045,.14,.045),Q(_,xe,V,Be,se-.14-mt,0,rt,mt,rt),Q(_,Nt,le,Be,se-.14-mt*.22,0,rt*.72,.035,rt*.72),Q(_,St,Z,Be,se-.14-mt-.03,0,.055,.055,.055)}}function yn(_,b,E,w){let T=Math.max(.95,Math.min(1.7,Number(b.height)||1.32)),L=xt(E.wallCap||"#445863",.08,.86),N=D("#593f2b"),W=xt("#252c30",.82,.36),re=(E.base||E.id)==="caverns"?"#ffbe63":E.torchColor||"#ffae4a",Z="#fff3cf";Q(_,He,L,0,.14,0,.72,.28,.72),Q(_,He,N,-.06,.26+(T-.26)/2,0,.16,T-.26,.16),Q(_,He,W,-.06,.34,0,.19,.08,.19),Q(_,He,N,.12,T-.06,0,.5,.1,.11);let V=Q(_,He,W,.08,T-.2,0,.28,.045,.045);V.rotation.z=Math.PI/4;let le=.28,xe=T-.3;Q(_,Nt,W,le,T-.14,0,.018,.14,.018),Q(_,Gt,W,le,xe+.13,0,.14,.1,.14),Q(_,Nt,W,le,xe-.1,0,.11,.04,.11);let Le=Q(_,Nt,nt(re,.94),le,xe+.01,0,.088,.17,.088);Le.castShadow=!1,Le.userData.keep=!0;let Ze=Q(_,St,nt(Z,.98),le,xe+.01,0,.045,.065,.045);Ze.castShadow=!1,Ze.userData.keep=!0;for(let mt=0;mt<4;mt++){let se=mt/4*Math.PI*2+Math.PI/4;Q(_,Nt,W,le+Math.cos(se)*.095,xe+.01,Math.sin(se)*.095,.012,.19,.012)}let ze=null,Be=(E.base||E.id)==="winter"||(E.base||E.id)==="frost",rt=Be?7.4:5.4;w&&(ze=new Ri(Be?"#ff9c2c":re,rt,Be?9.2:7.6,Be?1.6:1.9),ze.position.set(le,xe,0),_.add(ze)),Be&&Ft(v,b.x+le*.7,b.y,4.4,.34),ye.push({flame:Ze,light:ze,baseY:xe+.01,baseScaleY:.065,baseIntensity:rt,phase:b.x*2.3+b.y*1.7})}function Ln(_,b,E){let w=Number(b.width)||1,T=Number(b.depth)||1,L=Math.max(.75,Math.min(1.25,Number(b.height)||1.02)),N=xt("#26353e",.12,.92),W=xt("#172229",.16,.94),re=E.crystalColor||"#4ce6ff",Z=nt(re,.94),V=nt("#e2fcff",.98),le=(b.x*5+b.y*7)%6*.42,xe=Q(_,Gt,W,0,L*.36,0,Math.min(w,T)*.56,L*.72,Math.min(w,T)*.56);xe.rotation.y=le,Q(_,He,N,-w*.14,L*.32,T*.1,w*.56,L*.64,T*.52).rotation.set(.12,le+.48,-.1),Q(_,He,W,w*.16,L*.28,-T*.14,w*.52,L*.54,T*.5).rotation.set(-.14,le-.36,.12),Q(_,Gt,N,w*.05,L*.74,-T*.04,Math.min(w,T)*.36,L*.54,Math.min(w,T)*.36).rotation.set(.08,le,-.14);let Be=[[w*.18,L*.76,T*.12,.115,.68,.34,-.2],[-w*.18,L*.7,-T*.14,.105,.6,-.36,.24],[w*.02,L*.96,T*.02,.095,.58,.12,.14],[-w*.24,L*.46,T*.2,.085,.46,-.48,-.32],[w*.24,L*.44,-T*.2,.08,.44,.46,.28]];for(let[rt,mt,se,Ee,pt,ft,vt]of Be){let Dt=Q(_,Gt,Z,rt,mt,se,Ee,pt,Ee);Dt.rotation.set(vt,0,ft),Dt.castShadow=!1;let Ut=Q(_,Gt,V,rt,mt+pt*.16,se,Ee*.46,pt*.5,Ee*.46);Ut.rotation.set(vt,0,ft),Ut.castShadow=!1}}function Wi(_,b,E){let w=Number(b.width)||2,T=Number(b.depth)||2,L=Math.max(.45,Math.min(1.15,Number(b.height)||.78)),N=xt(E.wallCap||"#485449",.08,.84),W=xt("#3c5738",.06,.88),re=D("#4d3827"),Z=xt("#262d30",.78,.38),V="water:lock";q.has(V)||q.set(V,new Qt({color:"#1b585c",emissive:"#0e363a",emissiveIntensity:.6,metalness:0,roughness:.34}));let le=q.get(V),xe=xt("#5d7d40",.04,.86),Le=xt("#6e462a",.04,.9),Ze=.2;Q(_,He,N,-w/2+Ze/2,.11,0,Ze,.22,T-.04),Q(_,He,N,w/2-Ze/2,.11,0,Ze,.22,T-.04),Q(_,He,W,-w/2+Ze/2,.23,0,Ze+.04,.04,T-.06),Q(_,He,W,w/2-Ze/2,.23,0,Ze+.04,.04,T-.06);let ze=Q(_,He,le,0,.04,0,Math.max(.4,w-Ze*1.8),.04,T-.06);ze.castShadow=!1;let Be=L>=.8?Math.min(.42,T*.28):.22;Q(_,He,re,0,L*.5,0,w-.16,L,Be),Q(_,He,N,0,L+.04,0,w-.08,.09,Be+.08);let rt=Math.max(2,Math.round(w*2));for(let se=0;se<rt;se++){let Ee=-w/2+.28+(se+.5)*(w-.56)/rt;Q(_,He,Z,Ee,L*.52,0,.055,L+.08,Be+.05)}if(L>=.8)for(let se of[-T/2+.24,T/2-.24])Q(_,He,N,0,L*.42,se,w-.24,L*.84,.28);let mt=Math.max(6,Math.round(T*4));for(let se=0;se<mt;se++){let Ee=se%2===0?-1:1,pt=Ee*(w/2-.21)+(se*7%5-2)*.035,ft=-T/2+.16+(se+.5)/mt*(T-.32),vt=.58+se%3*.16,Dt=Q(_,Nt,xe,pt,.16+vt/2,ft,.026,vt,.026);if(Dt.rotation.z=Ee*-.16,Dt.rotation.x=(se%3-1)*.11,se%2===0){let Ut=Q(_,Nt,Le,pt-Ee*.05,.16+vt*.88,ft,.046,.15,.046);Ut.rotation.z=Ee*-.16}}}function kl(_,b,E,w){let T=Number(b.width)||2,L=Number(b.depth)||2,N=Math.max(.95,Math.min(1.55,Number(b.height)||1.26)),W=xt("#523730",.1,.86),re=xt("#241a18",.14,.9),Z=xt("#282a2d",.82,.38),V=nt("#ff5514",.94),le=nt("#ffda7a",.98);Q(_,He,re,0,.08,0,T-.06,.16,L-.06),Q(_,He,W,0,.16+N*.62/2,0,T-.14,N*.62,L-.14),Q(_,He,re,0,.16+N*.62+.09,0,T-.3,.18,L-.3);for(let se of[.34,.68])Q(_,He,Z,0,se,0,T-.1,.055,L-.1);let xe=Math.max(.32,N*.34),Le=.16+N*.62+.14+xe/2;Q(_,Nt,re,0,Le,0,.25,xe,.25),Q(_,Nt,Z,0,Le+xe*.44,0,.29,.06,.29);let Ze=Q(_,Nt,V,0,Le+xe*.5,0,.19,.06,.19);Ze.castShadow=!1,Ze.userData.keep=!0;let ze=Q(_,Gt,le,0,Le+xe*.62,0,.11,.24,.11);ze.castShadow=!1,ze.userData.keep=!0;let Be=T>=2.5?[-.62,.62]:[0],rt=ze;for(let se of Be)for(let Ee of[-1,1]){let pt=Ee*(L/2-.065);Q(_,He,Z,se,.4,pt,.54,.46,.05);let ft=Q(_,He,V,se,.38,pt+Ee*.012,.44,.36,.03);ft.castShadow=!1,ft.userData.keep=!0;let vt=Q(_,He,le,se,.32,pt+Ee*.02,.3,.2,.02);vt.castShadow=!1,vt.userData.keep=!0;for(let Dt of[-.12,0,.12])Q(_,He,Z,se+Dt,.38,pt+Ee*.028,.028,.36,.024)}let mt=null;w&&(mt=new Ri("#ff6a22",6,8.4,1.9),mt.position.set(0,.65,L/2+.35),_.add(mt)),ye.push({flame:rt,light:mt,baseY:Le+xe*.62,baseScaleY:.24,baseIntensity:6,phase:b.x*1.7+b.y*2.9})}function qg(_,b,E){let w={s:[0,.5,0],n:[0,-.5,Math.PI],e:[.5,0,-Math.PI/2],w:[-.5,0,Math.PI/2]}[_.facing||"s"],T=(b.base||b.id)==="winter"||(b.base||b.id)==="frost",L=`glass:${b.id}`;if(!q.has(L)){let Z=rp(!T&&b.id!=="reliquary",T);oe.add(Z),q.set(L,new $t({map:Z,transparent:!0,alphaTest:.3,depthWrite:!1,toneMapped:!1,side:Sn})),b.textures?.window&&nr(b.textures.window,{srgb:!0,repeat:!1}).then(V=>{if(!V||Ce){V?.dispose();return}oe.add(V);let le=q.get(L);le&&(le.map=V,le.needsUpdate=!0,mn())})}let N=_.x===0||_.y===0||_.x===J-1||_.y===Re-1,W=Math.min(E,N?.43:.86)*.92,re=Q(v,En,q.get(L),_.x+w[0]*1.002,.06+W/2,_.y+w[1]*1.002,W*.76,W,1);if(re.rotation.y=w[2],re.castShadow=!1,re.receiveShadow=!1,T){let Z=new Ri("#ffa030",1.95,5.4,1.7);Z.position.set(_.x+w[0]*1.35,.56,_.y+w[1]*1.35),v.add(Z),Ft(v,_.x+w[0]*1.55,_.y+w[1]*1.55,3.2,.16)}}function Yg(_){Li(),Fl(),v.traverse(Ne=>{Ne.isLight&&Ne.dispose()}),ea(v),ye.length=0,J=Number(_.width)||10,Re=Number(_.height)||8;let b=Zf(_,M);et=b.id;let E=xg(b,l,oe,q),w=(b.base||b.id)==="woodland",T=(b.base||b.id)==="winter",L=(b.base||b.id)==="frost",N=T||L,W=L&&(_.scene?.surface==="ice"||/\b(mere|ice|lake)\b/i.test(_.name||"")),re=W?vg(b,l,oe,q).map:null,Z=`pbr-cap:${b.id}`;q.has(Z)||q.set(Z,new Qt({map:E.map,bumpMap:E.bumpMap,bumpScale:.038,color:new st(N?"#d4e2f0":"#c8c4bc"),roughness:N?.92:.78,metalness:N?.02:.08}));let V=q.get(Z);if(b.textures&&!q.has(`textured:${b.id}`)){q.set(`textured:${b.id}`,new $t);let Ne=Ht=>oe.add(Ht),Ge=Math.min(h==="low"?2:8,l.capabilities.getMaxAnisotropy());wg(E,b.textures.wall,Ne,{anisotropy:Ge}).then(()=>{Ce||(l.shadowMap.needsUpdate=!0,mn())})}let le=new Set((_.scene?.chasm||[]).map(([Ne,Ge])=>`${Ne},${Ge}`)),xe=[],Le=[],Ze=new Set,ze=(_.scene?.props||[]).filter(Ne=>es.has(Ne.kind));for(let Ne=0;Ne<Re;Ne++)for(let Ge=0;Ge<J;Ge++){if(le.has(`${Ge},${Ne}`))continue;let Ht=_.tiles?.[Ne]?.[Ge]||".";Ht==="d"?(xe.push([Ge,Ne]),Ze.add(`${Ge},${Ne}`)):Ht==="D"&&(Le.push([Ge,Ne]),Ze.add(`${Ge},${Ne}`))}if(xe.length){let Ne=nt(N?"#0d2038":"#0c1c30",N?.34:.28),Ge=new vn(En,Ne,xe.length);xe.forEach(([Ht,Bt],kt)=>{qe.position.set(Ht,.032,Bt),qe.scale.set(.985,.985,1),qe.rotation.set(-Math.PI/2,0,0),qe.updateMatrix(),Ge.setMatrixAt(kt,qe.matrix)}),Ge.castShadow=!1,Ge.receiveShadow=!1,v.add(Ge)}if(Le.length){let Ne=nt(N?"#050c1a":"#050b18",N?.56:.48),Ge=new vn(En,Ne,Le.length);Le.forEach(([Ht,Bt],kt)=>{qe.position.set(Ht,.032,Bt),qe.scale.set(.985,.985,1),qe.rotation.set(-Math.PI/2,0,0),qe.updateMatrix(),Ge.setMatrixAt(kt,qe.matrix)}),Ge.castShadow=!1,Ge.receiveShadow=!1,v.add(Ge)}if(Ze.size){let Ne=[];for(let Ge of Ze){let[Ht,Bt]=Ge.split(",").map(Number);for(let[kt,an]of[[1,0],[-1,0],[0,1],[0,-1]]){let Mn=Ht+kt,oi=Bt+an;if(Mn<0||oi<0||Mn>=J||oi>=Re)continue;(_.tiles?.[oi]?.[Mn]||".")==="."&&Ne.push([Ht+kt*.465,.035,Bt+an*.465,kt!==0?.068:.96,1,an!==0?.068:.96])}}if(Ne.length){let Ge=nt(N?"#4f7ea8":"#85b6db",N?.66:.58),Ht=new vn(En,Ge,Ne.length);Ne.forEach(([Bt,kt,an,Mn,oi,lr],jl)=>{qe.position.set(Bt,kt,an),qe.scale.set(Mn,lr,1),qe.rotation.set(-Math.PI/2,0,0),qe.updateMatrix(),Ht.setMatrixAt(jl,qe.matrix)}),Ht.castShadow=!1,Ht.receiveShadow=!1,v.add(Ht)}}if(le.size){let Ne=[...le].map(an=>an.split(",").map(Number)),Ge=[],Ht=[];for(let[an,Mn]of Ne)for(let[oi,lr]of[[1,0],[-1,0],[0,1],[0,-1]]){if(le.has(`${an+oi},${Mn+lr}`))continue;let jl=oi?.075:1,Cp=lr?.075:1;Ge.push([an+oi*.488,-.27,Mn+lr*.488,jl,.58,Cp]),Ht.push([an+oi*.481,.009,Mn+lr*.481,jl,.053,Cp])}Yn(He,xt(N?"#303e54":b.wallJoint,0,.92),Ge,!1),Yn(He,xt(N?"#9eb6cc":b.wallCap,.04,.87),Ht,!1);let Bt=xt(N?"#030815":"#040208",0,1);Yn(He,Bt,Ne.map(([an,Mn])=>[an,-.56,Mn,1,.06,1]),!1);let kt=nt(N?"#385275":"#433654",.16);Yn(He,kt,Ne.map(([an,Mn])=>[an,-.39,Mn,1,.015,1]),!1)}let Be=new Set;for(let Ne of ze)if(Ne.kind!=="rug"&&Ne.kind!=="stained_glass")for(let Ge=0;Ge<(Ne.depth||1);Ge++)for(let Ht=0;Ht<(Ne.width||1);Ht++)Be.add(`${Ne.x+Ht},${Ne.y+Ge}`);for(let Ne=0;Ne<Re;Ne++)for(let Ge=0;Ge<J;Ge++)_t(_,Ge,Ne)&&!Be.has(`${Ge},${Ne}`)&&!le.has(`${Ge},${Ne}`)&&wt(Ge,Ne,b);let rt=Math.max(.25,Math.min(1.6,Number(_.scene?.wall_height)||1.1)),mt=[],se=[],Ee=[],pt=[],ft=[],vt=[];if(w||T||W)vt=Xn(_,b,E,Be,le,mt,N);else{for(let Ne=0;Ne<Re;Ne++)for(let Ge=0;Ge<J;Ge++){if(!lt(_,Ge,Ne)||Be.has(`${Ge},${Ne}`)||le.has(`${Ge},${Ne}`))continue;let Ht=Ge===0||Ne===0||Ge===J-1||Ne===Re-1,Bt=["caverns","catacombs","frost"].includes(b.base||b.id)&&!Ht?((Ge*17+Ne*31)%5-2)*.045:0,kt=(Ht?Math.min(rt,.42):Math.min(rt,.86))+Bt;if(se.push([Ge,kt/2+.04,Ne,.978,kt,.978]),Ee.push([Ge,kt+.075,Ne,1.018,.095,1.018]),Ht||(pt.push([Ge,.07,Ne,1.022,.07,1.022]),[[1,0],[-1,0],[0,1],[0,-1]].some(([Mn,oi])=>!At(_,Ge+Mn,Ne+oi))&&mt.push({x:Ge,y:Ne,h:kt})),b.crystalColor&&Ht&&(Ge*7+Ne*13+J)%9<2){let an=(Ge+Ne*3)*2.3;for(let Mn=-1;Mn<=1;Mn++){let oi=Mn?.17:.25+.08*Math.cos(an);ft.push([Ge+Mn*Math.cos(an)*.14,kt+.105,Ne+Mn*Math.sin(an)*.14,oi,oi,oi,an])}}}if(Yn(He,E,se),Yn(He,V,Ee),Yn(He,xt(b.wallJoint,.14,.86),pt),ft.length){let Ne=pe("quartz",()=>new wr([new _e(.27,0),new _e(.23,.68),new _e(0,1)],5).rotateZ(-.2)),Ge=`quartz:${b.crystalColor}`;q.has(Ge)||q.set(Ge,new Qt({color:b.crystalColor,emissive:b.crystalColor,emissiveIntensity:.44,roughness:.25,flatShading:!0})),Yn(Ne,q.get(Ge),ft,!1)}}let Dt=Et(b),Ut=0,Jt=[];for(let Ne of ze){if(Ne.kind==="stained_glass"){qg(Ne,b,rt);continue}let Ge=new tt;Ge.userData.mapProp={...Ne};let Ht=af(Ne,$e.objects);if(Ht&&(Ge.userData.objectId=Ht.id,Ge.userData.objectState={...Ht},Ge.visible=!Ht.destroyed),Ge.visible&&["brazier","lantern_post","kiln","altar"].includes(Ne.kind)&&Jt.push(Ne),Ge.position.set(Ne.x+((Ne.width||1)-1)/2,.04,Ne.y+((Ne.depth||1)-1)/2),v.add(Ge),Ne.kind==="pillar"){let Bt=Math.max(.7,Math.min(2.1,Number(Ne.height)||rt+.26));Q(Ge,He,V,0,.1,0,.88,.2,.88),Q(Ge,Nt,E,0,Bt/2,0,.29,Bt-.15,.29);for(let kt=1;kt<4;kt++)Q(Ge,Nt,xt(b.pillarTrim,.45,.52),0,kt*Bt/4,0,.306,.038,.306);Q(Ge,He,V,0,Bt-.02,0,.8,.17,.8)}else if(Ne.kind==="brazier"){let Bt=Math.max(.4,Math.min(1.1,Number(Ne.height)||.65));Q(Ge,He,xt(b.wallJoint,.16,.82),0,.1,0,.68,.2,.68),Q(Ge,Nt,xt("#282f33",.78,.4),0,Bt/2,0,.1,Bt-.12,.1),Q(Ge,Ii,xt("#7d5e36",.8,.36),0,Bt,0,.32,.18,.32).rotation.z=Math.PI;let kt=qn(Ge,Dt,Bt-.045,.59,Ne.x+Ne.y),an=null;Ut++<3&&(an=new Ri(b.torchColor,5.2,7.2,2),an.position.set(0,Bt+.42,0),Ge.add(an)),ye.push({flame:kt,light:an,baseY:Bt-.045,baseScaleY:.59,baseIntensity:5.2,phase:Ne.x*1.9+Ne.y*2.7})}else Ne.kind==="sarcophagus"?en(Ge,Ne,b):Ne.kind==="altar"?Fn(Ge,Ne,b):Ne.kind==="bell"?Mi(Ge,Ne,b):Ne.kind==="lantern_post"?yn(Ge,Ne,b,Ut++<3):Ne.kind==="ore_vein"?Ln(Ge,Ne,b):Ne.kind==="water_lock"?Wi(Ge,Ne,b):Ne.kind==="kiln"?kl(Ge,Ne,b,Ut++<3):dt(Ge,Ne);["brazier","table","sarcophagus","lantern_post","kiln"].includes(Ne.kind)||Mt(Ge),Ht&&Ge.traverse(Bt=>{Bt.userData.objectId=Ht.id}),(Ne.width||1)===(Ne.depth||1)&&(Ge.rotation.y+={e:Math.PI/2,n:Math.PI,w:-Math.PI/2}[Ne.facing]||0),Pe.dressProp(Ge,Ne,{wallHeight:rt})}if(!ze.some(Ne=>["brazier","lantern_post","kiln"].includes(Ne.kind))){let Ne=mt.length?mt:[{x:0,y:0,h:.42},{x:J-1,y:0,h:.42},{x:0,y:Re-1,h:.42},{x:J-1,y:Re-1,h:.42}],Ge=[],Ht=Math.max(4,Math.hypot(J,Re)*.28);for(let Bt=0;Bt<Ne.length&&Ge.length<4;Bt++){let kt=Ne[(Bt*7+3)%Ne.length];Ge.every(an=>Math.hypot(kt.x-an.x,kt.y-an.y)>=Ht)&&(Ge.push(kt),w||T||W?Kt(kt.x,kt.y,kt.h,b,Ut++<3):sn(kt.x,kt.y,kt.h,b,Ut++<3))}}Gr(b),ht.buildWorld({map:_,theme:b,width:J,height:Re,wallMat:E,chasm:le,ice:re,fires:Jt,rimCells:vt,extraMats:[V]}),l.shadowMap.needsUpdate=!0}function Kg(_,b){if(g||j.length>18)return;let E=new $t({color:"#b7b3a4",transparent:!0,opacity:.42,depthWrite:!1}),w=new Wt(St,E);w.position.set(_+Math.sin(_*12+b*7)*.12,.09,b+Math.cos(_*9-b*5)*.12),w.scale.setScalar(.06),k.add(w),j.push({mesh:w,mat:E,born:performance.now()})}function jg(_,b,E){if(g)return;let w=performance.now(),T=E?"#38d97c":"#9be66a",L=E?"#5ef29a":"#d2f58c",N=pe("ws-ring",()=>new Lt(.45,.036,8,36)),W=new $t({color:T,transparent:!0,opacity:.9,depthWrite:!1}),re=new Wt(N,W);re.rotation.x=-Math.PI/2,re.position.set(_,.08,b),k.add(re);let Z=[],V=pe("ws-leaf",()=>new fn(.065));for(let le=0;le<14;le++){let xe=new $t({color:le%2===0?L:T,transparent:!0,opacity:.92,depthWrite:!1}),Le=new Wt(V,xe),Ze=le/14*Math.PI*2;Le.position.set(_+Math.cos(Ze)*.32,.14+le%3*.12,b+Math.sin(Ze)*.32),k.add(Le),Z.push({mesh:Le,mat:xe,angle:Ze,phase:le%5*.18,radius:.28+le%3*.11})}me.push({x:_,z:b,ring:re,ringMat:W,leaves:Z,born:w,duration:550}),mn()}let or=_=>Math.max(1,Number(_?.token_size)||1),Bl=(_,b=_?.x,E=_?.y)=>{if(_&&b===_.x&&E===_.y&&Array.isArray(_.cells)&&_.cells.length){let L=1/0,N=1/0;for(let[W,re]of _.cells)W<L&&(L=W),re<N&&(N=re);if(L===b&&N===E)return _.cells.map(([W,re])=>[W,re])}let w=or(_),T=[];for(let L=0;L<w;L++)for(let N=0;N<w;N++)T.push([b+L,E+N]);return T},op=_=>{if(Array.isArray(_?.cells)&&_.cells.length){let b=_.cells.map(([w])=>w),E=_.cells.map(([,w])=>w);return Math.max(1,Math.max(...b)-Math.min(...b)+1,Math.max(...E)-Math.min(...E)+1)}return or(_)},Hs=_=>{if(Array.isArray(_?.cells)&&_.cells.length){let E=0,w=0;for(let[T,L]of _.cells)E+=T,w+=L;return{x:E/_.cells.length,z:w/_.cells.length}}let b=(or(_)-1)*.5;return{x:_.x+b,z:_.y+b}},zl=(_,b,E)=>{if(!_)return!1;if(Array.isArray(_.cells)&&_.cells.length)return _.cells.some(([T,L])=>T===b&&L===E);let w=or(_);return b>=_.x&&E>=_.y&&b<_.x+w&&E<_.y+w};function ap(_){let b=Qi(_),E=b?b==="goblin"?1.38:b==="goblin_boss"?1.48:1.66:1.56,w=or(_);return w>1?E+.55*(w-1):E}let $g=_=>{if(!_||_.alive===!1)return!1;if(_.team==="monsters")return!!_.invisible_to_heroes;let b=_.marks||[];return!!(_.invisible_to_heroes||(_.conditions||[]).includes("invisible")&&!b.includes("faerie_fire")&&!b.includes("starry_wisp"))};function lp(_,b=ap(_)){let E=(_.conditions||[]).filter(V=>!["dead","unconscious"].includes(V)),w=new Set([...E,..._.marks||[]].filter(Boolean)).size,T=!!(_.alive!==!1&&_.invisible_to_heroes),L=T?304:284,N=T?84:64,W=Di((V,le,xe)=>{V.clearRect(0,0,le,xe),V.fillStyle=T?"rgba(9, 24, 32, 0.88)":"rgba(11, 20, 24, 0.88)",V.beginPath(),V.roundRect(4,4,le-8,xe-8,16),V.fill(),V.save(),T&&V.setLineDash([8,5]),V.strokeStyle=T?"#90eeff":_.active&&_.alive?"#ffdb86":_.team==="heroes"?"#62c4be":"#d68265",V.lineWidth=_.active&&_.alive?3.5:2.5,V.stroke(),V.restore();let Le=_.team==="heroes"&&_.alive===!1?_.vital:null,Ze=!!(_.stats_hidden||_.team==="monsters"&&(_.hp===void 0||_.hp===null)&&_.hp_status),ze=Le?Le.state==="dying"?"DYING":Le.state==="stable"?"STABLE":"DEAD":Ze?String(_.hp_status||(_.alive===!1?"Down":"Unhurt")):`${Math.max(0,_.hp)}/${_.max_hp}`;V.font=Le?"800 19px system-ui, sans-serif":Ze?"700 17px system-ui, sans-serif":"600 19px system-ui, sans-serif";let Be=Math.ceil(V.measureText(ze).width),rt=Math.max(76,le-34-Be-18);V.fillStyle=T?"#d8f9ff":"#f6efe0",V.font="700 22px system-ui, -apple-system, sans-serif",V.textAlign="left";let mt=String(_.name||_.id),se=mt.length>22?`${mt.slice(0,21)}\u2026`:mt;if(V.fillText(se,16,33,rt),Le){let ft=Le.state==="dying"?"#ff6a58":Le.state==="stable"?"#6fe0cd":"#a7a29a";if(V.fillStyle=ft,V.font="800 19px system-ui, sans-serif",V.textAlign="right",V.fillText(ze,le-15,33),Le.state==="dying"){let vt=(Dt,Ut,Jt)=>{V.beginPath(),V.arc(Dt,48,5.5,0,Math.PI*2),Ut&&(V.fillStyle=Jt,V.fill()),V.strokeStyle=Jt,V.lineWidth=2,V.stroke()};for(let Dt=0;Dt<3;Dt++)vt(24+Dt*17,Dt<(Le.saves||0),"#62d99a");for(let Dt=0;Dt<3;Dt++)vt(le-58+Dt*17,Dt<(Le.fails||0),"#ff5a4a");V.fillStyle="#d9d0c0",V.font="600 13px system-ui, sans-serif",V.textAlign="center",V.fillText("death saves",le/2,53)}else V.fillStyle="#25353a",V.beginPath(),V.roundRect(15,44,le-30,8,4),V.fill();return}let Ee=Ze?ze==="Unhurt"?"#9ad9c8":ze==="Wounded"?"#f0c975":ze==="Bloodied"?"#f29068":ze==="Nearly down"?"#ff6b6b":"#9aa0a6":"#b9d2cd";V.fillStyle=Ee,V.font=Ze?"700 17px system-ui, sans-serif":"600 19px system-ui, sans-serif",V.textAlign="right",V.fillText(ze,le-15,33),V.fillStyle="#25353a",V.beginPath(),V.roundRect(15,44,le-30,8,4),V.fill();let pt=Ze?Math.max(0,Math.min(1,Number(_.hp_ratio??(_.alive===!1?0:1)))):Math.max(0,Math.min(1,_.hp/Math.max(1,_.max_hp)));if(V.fillStyle=_.team==="heroes"?pt>.4?"#4ad4b2":"#f29d52":pt>.4?"#eb7a65":"#d94e4e",pt>0&&(V.beginPath(),V.roundRect(15,44,Math.max(8,(le-30)*pt),8,4),V.fill()),T&&(V.fillStyle="#9cf4ff",V.font="700 17px system-ui, -apple-system, sans-serif",V.textAlign="center",V.fillText("Invisible \u2014 heard here",le/2,72)),w>0){V.fillStyle=T?"#9cf4ff":"#ffd966";for(let ft=0;ft<Math.min(4,w);ft++)V.beginPath(),V.arc(le-18-ft*10,13,3.2,0,Math.PI*2),V.fill()}},L,N),re=new Ti({map:W,transparent:!0,depthTest:!1,depthWrite:!1}),Z=new Fi(re);return Z.renderOrder=15,Z.scale.set(1,N/L,1),Z.position.set(0,b,0),Z.userData.unitId=_.id,Z.userData.baseY=b,Z.userData.aspect=N/L,Z}function cp(_){_&&(oe.delete(_.material.map),_.material.map.dispose(),_.material.dispose(),_.removeFromParent())}function Zg(){let _=a.clientWidth,b=a.clientHeight;if(!_||!b)return;d.updateMatrixWorld();let E=[],w=[],T=y==="minimal"?_<700?108:128:_<700?78:104,L=.5*b*d.projectionMatrix.elements[5];for(let N of Y.values()){let W=N.name;if(!W)continue;let re=N.data;if(y==="minimal"&&re.alive!==!1&&(Oe.copy(N.root.position),Oe.y+=N.labelY*.72,Oe.applyMatrix4(d.matrixWorldInverse),Oe.z<-.1)){let Le=Math.max(6,-.34*L/Oe.z);Oe.applyMatrix4(d.projectionMatrix),w.push({x:(Oe.x+1)*_/2,y:(1-Oe.y)*b/2,radius:Le})}if(W.visible=y!=="off"&&!(re.alive===!1&&re.team==="monsters"&&N.castKey)&&(y!=="minimal"||!!(re.active||re.id===Ve||re.vital?.state==="dying"||re.invisible_to_heroes)),!W.visible)continue;Oe.copy(N.root.position),Oe.y+=re.alive?N.labelY:.66,Oe.applyMatrix4(d.matrixWorldInverse);let Z=-Oe.z*T/L;if(Z<=0){W.visible=!1;continue}W.scale.set(Z,Z*W.userData.aspect,1),Oe.applyMatrix4(d.projectionMatrix);let V=(Oe.x+1)*_/2,le=(1-Oe.y)*b/2,xe=T*W.userData.aspect/2;E.push({entry:N,sp:W,sx:V,sy:le,halfH:xe,depth:Oe.z})}E.sort((N,W)=>W.sy-N.sy);for(let N=0;N<E.length;N++){let W=E[N],re=W.sy-W.halfH*(y==="minimal"?1.12:.55),Z=bn.clamp(W.sx,T/2,_-T/2);W.x=Math.abs(Z-W.sx)<T*.5?Z:W.sx;for(let V of w){if(Math.abs(W.x-V.x)>T/2+V.radius)continue;let le=V.y-V.radius-W.halfH-2;le<re&&V.y>=re-W.halfH&&le>W.sy-57&&le>(ue?.top||0)+W.halfH&&(re=le)}for(let V=0;V<N;V++){let le=E[V],xe=W.halfH+le.halfH+1;Math.abs(W.x-le.x)<T&&Math.abs(re-le.y)<xe&&(re=le.y-xe)}W.y=Math.max(W.sy-86,re),Oe.set(W.x*2/_-1,1-W.y*2/b,W.depth).unproject(d),W.sp.position.copy(Oe).sub(W.entry.root.position)}}let na=new Map,Eu={guiding_bolt:(_,b)=>{let E=new tt;return E.name="mark-guiding_bolt",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#ffd75e",.9),0,.12,0).rotation.x=-Math.PI/2,Q(E,pe("mark-star",()=>new fn(1)),nt("#ffe27a",.95),0,1.18*(b.model?.scale||1)+.25,0,.07,.13,.07),E},bless:(_,b)=>{let E=new tt;return E.name="mark-bless",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#ffe27a",.85),0,.12,0).rotation.x=-Math.PI/2,Q(E,pe("mark-halo",()=>new Lt(.2,.02,6,28)),nt("#fff0a8",.9),0,1.22*(b.model?.scale||1)+.28,0).rotation.x=-Math.PI/2,E},beacon_of_hope:(_,b)=>{let E=new tt;return E.name="mark-beacon_of_hope",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#ffe88a",.92),0,.13,0).rotation.x=-Math.PI/2,Q(E,pe("mark-halo",()=>new Lt(.22,.024,6,28)),nt("#fff6bf",.95),0,1.28*(b.model?.scale||1)+.3,0).rotation.x=-Math.PI/2,E},hypnotic_pattern:(_,b)=>{let E=new tt;return E.name="mark-hypnotic_pattern",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#d57bff",.9),0,.13,0).rotation.x=-Math.PI/2,Q(E,pe("mark-star",()=>new fn(1)),nt("#ff8ef5",.95),0,1.2*(b.model?.scale||1)+.28,0,.08,.11,.08),E},protection_from_energy:(_,b)=>{let E=new tt;return E.name="mark-protection_from_energy",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#5ce1ff",.9),0,.12,0).rotation.x=-Math.PI/2,Q(E,St,nt("#5ce1ff",.16),0,.6*(b.model?.scale||1),0,.5,.68,.5),E},wild_shape:_=>{let b=new tt;return b.name="mark-wild_shape",_.add(b),Q(b,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#38d97c",.9),0,.11,0).rotation.x=-Math.PI/2,b},barkskin:(_,b)=>{let E=new tt;return E.name="mark-barkskin",_.add(E),Q(E,St,nt("#7a5b3a",.2),0,.58*(b.model?.scale||1),0,.5,.68,.5),E},shillelagh:_=>{let b=new tt;return b.name="mark-shillelagh",_.add(b),Q(b,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#6ae67e",.8),0,.12,0).rotation.x=-Math.PI/2,b},produce_flame:(_,b)=>{let E=new tt;return E.name="mark-produce_flame",_.add(E),Q(E,St,nt("#ff9438",.9),.24,.82*(b.model?.scale||1),.16,.09,.12,.09),E},longstrider:_=>{let b=new tt;return b.name="mark-longstrider",_.add(b),Q(b,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#7ee0ff",.8),0,.1,0).rotation.x=-Math.PI/2,b},protection_from_poison:_=>{let b=new tt;return b.name="mark-protection_from_poison",_.add(b),Q(b,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#6bf0b8",.85),0,.12,0).rotation.x=-Math.PI/2,b},call_lightning:(_,b)=>{let E=new tt;return E.name="mark-call_lightning",_.add(E),Q(E,pe("mark-halo",()=>new Lt(.24,.024,6,28)),nt("#a5d8ff",.92),0,1.32*(b.model?.scale||1)+.34,0).rotation.x=-Math.PI/2,E},sleep:(_,b)=>{let E=new tt;return E.name="mark-sleep",_.add(E),Q(E,pe("mark-halo",()=>new Lt(.2,.02,6,28)),nt("#c4a7ff",.88),0,1.15*(b.model?.scale||1)+.25,0).rotation.x=-Math.PI/2,E},aid:_=>{let b=new tt;return b.name="mark-aid",_.add(b),Q(b,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#8dffa8",.85),0,.12,0).rotation.x=-Math.PI/2,Q(b,He,nt("#8dffa8",.95),0,.14,0,.1,.03,.03),Q(b,He,nt("#8dffa8",.95),0,.14,0,.03,.1,.03),b},shield_of_faith:(_,b)=>{let E=new tt;return E.name="mark-shield_of_faith",_.add(E),Q(E,St,nt("#7fb8ff",.18),0,.62*(b.model?.scale||1),0,.52,.7,.52),E},sanctuary:(_,b)=>{let E=new tt;return E.name="mark-sanctuary",_.add(E),Q(E,St,nt("#f4f0ff",.2),0,.5*(b.model?.scale||1),0,.62,.8,.62),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#ffffff",.8),0,.12,0).rotation.x=-Math.PI/2,Q(E,pe("mark-ward-sigil",()=>new Lt(.12,.022,6,24)),nt("#e6dcff",.95),0,1.22*(b.model?.scale||1)+.42,0),Q(E,pe("mark-star",()=>new fn(1)),nt("#ffffff",.95),0,1.22*(b.model?.scale||1)+.42,0,.05,.05,.05),E},protection:_=>{let b=new tt;b.name="mark-protection",_.add(b),Q(b,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#fff0b0",.95),0,.12,0).rotation.x=-Math.PI/2;for(let E=0;E<4;E++)Q(b,He,nt("#fff0b0",.8),0,.13,0,.03,.01,.9).rotation.y=E*Math.PI/4;return b},blur:(_,b)=>{let E=new tt;E.name="mark-blur",_.add(E);for(let w of[-.16,.16])Q(E,St,nt("#bcd8ff",.18),w,.62*(b.model?.scale||1),0,.2,.45,.2);return E},innate_sorcery:_=>{let b=new tt;b.name="mark-innate_sorcery",_.add(b);for(let E=0;E<8;E++){let w=E/8*Math.PI*2;Q(b,Gt,nt(E%2?"#ffb347":"#ff7a3c",.85),Math.cos(w)*.42,.3,Math.sin(w)*.42,.06,.4,.06)}return b},paralyzed:(_,b)=>{let E=new tt;E.name="mark-paralyzed",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#ffe27a",.9),0,.12,0).rotation.x=-Math.PI/2;for(let w=0;w<4;w++){let T=w/4*Math.PI*2;Q(E,pe("mark-star",()=>new fn(1)),nt("#fff0a0",.95),Math.cos(T)*.3,1.15*(b.model?.scale||1)+.2,Math.sin(T)*.3,.05,.09,.03)}return E},poisoned:(_,b)=>{let E=new tt;E.name="mark-poisoned",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#8fd36a",.85),0,.12,0).rotation.x=-Math.PI/2;for(let w=0;w<5;w++)Q(E,St,nt(w%2?"#8fd36a":"#c7f59a",.8),Math.cos(w*2.2)*.25,.7*(b.model?.scale||1)+w*.16,Math.sin(w*2.2)*.25,.045,.045,.045);return E},frightened:(_,b)=>{let E=new tt;E.name="mark-frightened",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#a8c8ff",.85),0,.12,0).rotation.x=-Math.PI/2;for(let w of[-.14,.14])Q(E,Gt,nt("#d8e6ff",.9),w,1.2*(b.model?.scale||1)+.15,0,.04,.2,.04).rotation.z=Math.PI;return E},cursed:(_,b)=>{let E=new tt;E.name="mark-cursed",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#5f8f3a",.9),0,.12,0).rotation.x=-Math.PI/2;for(let w=0;w<4;w++)Q(E,St,nt(w%2?"#3d5c25":"#9bd16a",.75),Math.cos(w*1.6)*.3,.45*(b.model?.scale||1)+w*.2,Math.sin(w*1.6)*.3,.05,.05,.05);return E},stench:_=>{let b=new tt;return b.name="mark-stench",_.add(b),Q(b,St,nt("#8fb84a",.16),0,.35,0,1.15,.5,1.15),b},strength_drain:_=>{let b=new tt;b.name="mark-strength_drain",_.add(b),Q(b,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#d24a4a",.9),0,.12,0).rotation.x=-Math.PI/2;for(let E=0;E<3;E++){let w=Q(b,Gt,nt("#e86a6a",.95),.34,.3+E*.22,0,.07,.14,.07);w.rotation.z=Math.PI,w.name="mark-chev"}return b},slowed:(_,b)=>{let E=new tt;E.name="mark-slowed",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#8fd8ff",.9),0,.12,0).rotation.x=-Math.PI/2;for(let w=0;w<6;w++){let T=w*Math.PI/3,L=Q(E,Gt,nt("#c9eeff",.9),Math.cos(T)*.42,.22,Math.sin(T)*.42,.045,.3,.045);L.rotation.z=Math.cos(T)*.35,L.rotation.x=-Math.sin(T)*.35}return Q(E,pe("mark-flake",()=>new fn(1)),nt("#e6f7ff",.95),0,1.05*(b.model?.scale||1)+.25,0,.07,.07,.07),E},faerie_fire:(_,b)=>{let E=new tt;E.name="mark-faerie_fire",_.add(E);let w=b.model?.scale||1;Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#cf80ff",.95),0,.12,0).rotation.x=-Math.PI/2,Q(E,St,nt("#c478ff",.22),0,.62*w,0,.5,.72,.5);for(let T=0;T<6;T++){let L=T*Math.PI/3;Q(E,pe("mark-star",()=>new fn(1)),nt(T%2?"#e6a8ff":"#80f0ff",.95),Math.cos(L)*.42,(.32+T%3*.34)*w,Math.sin(L)*.42,.055,.09,.055)}return E},see_invisibility:(_,b)=>{let E=new tt;E.name="mark-see_invisibility",_.add(E);let w=b.model?.scale||1;return Q(E,pe("mark-ward-sigil",()=>new Lt(.14,.022,6,24)),nt("#8cf5ff",.95),0,1.24*w+.34,0),Q(E,pe("mark-star",()=>new fn(1)),nt("#ffffff",.95),0,1.24*w+.34,0,.05,.05,.05),E},bardic_inspiration:(_,b)=>{let E=new tt;E.name="mark-bardic_inspiration",_.add(E);let w=b.model?.scale||1;return Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#ffd573",.9),0,.13,0).rotation.x=-Math.PI/2,Q(E,pe("mark-star",()=>new fn(1)),nt("#ffe48f",.95),.24,1.18*w+.26,0,.06,.11,.06),Q(E,pe("mark-star",()=>new fn(1)),nt("#d49eff",.9),-.24,1.12*w+.22,0,.045,.085,.045),E},vicious_mockery:(_,b)=>{let E=new tt;E.name="mark-vicious_mockery",_.add(E),Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#ff6ea8",.92),0,.12,0).rotation.x=-Math.PI/2;for(let w of[-.15,.15]){let T=Q(E,Gt,nt("#ff9ec8",.92),w,1.18*(b.model?.scale||1)+.18,0,.045,.18,.045);T.rotation.z=Math.PI}return E},starry_wisp:(_,b)=>{let E=new tt;E.name="mark-starry_wisp",_.add(E);let w=b.model?.scale||1;Q(E,pe("mark-ring",()=>new Lt(.46,.028,6,36)),nt("#fff3b0",.92),0,.12,0).rotation.x=-Math.PI/2;for(let T=0;T<4;T++){let L=T*Math.PI/2;Q(E,pe("mark-star",()=>new fn(1)),nt(T%2?"#ffffff":"#b8eeff",.95),Math.cos(L)*.36,(.55+T%2*.35)*w,Math.sin(L)*.36,.055,.095,.055)}return E}};function hp(_,b){let E=.24+b*1.38,w=_.radius*(.58+b*1.05),T=_.angle+b*_.swirl;_.sprite.position.set(Math.cos(T)*w,E,Math.sin(T)*w);let L=_.baseScale*(.68+b*1.26);_.sprite.scale.set(L,L*.92,1);let N=Math.sin(b*Math.PI);_.mat.opacity=N*_.peakOpacity}function Jg(_,b){if(b!=="will_o_wisp"&&b!=="steam_mephit")return null;let E=new tt;E.name=`ambient-fx-${b}`;let w=[],T=(_.x*1.9+_.y*2.7+String(_.id||"").length*.7)%6.283;if(b==="will_o_wisp"){let Z=new Ri("#6ceeff",7.5,6.2,1.5);Z.position.set(0,.72,0),E.add(Z);let V=(Be,rt,mt,se,Ee)=>{let pt=new Ti({map:sr,color:Be,transparent:!0,opacity:rt,blending:Pn,depthWrite:!1,toneMapped:!1});w.push(pt);let ft=new Fi(pt);return ft.position.set(0,se,0),ft.scale.set(mt,mt,1),ft.renderOrder=Ee,E.add(ft),{sprite:ft,mat:pt,baseScale:mt,baseOpacity:rt}},le=V("#52e6ff",.62,2.35,.66,3),xe=V("#b4fbff",.64,.96,.66,4),Le=new $t({map:rr,color:"#7cf2ff",transparent:!0,opacity:.78,blending:Pn,depthWrite:!1,toneMapped:!1});w.push(Le);let Ze=new Wt(En,Le);Ze.rotation.x=-Math.PI/2,Ze.position.set(0,.048,0),Ze.scale.set(2.45,2.45,1),Ze.castShadow=!1,Ze.receiveShadow=!1,Ze.renderOrder=1,E.add(Ze);let ze=[];for(let Be=0;Be<5;Be++){let rt=T+Be/5*Math.PI*2,mt=.28+Be%3*.08,se=.44+Be%4*.14,Ee=.18+Be%2*.06,pt=new Ti({map:sr,color:Be%2?"#eaffff":"#80f3ff",transparent:!0,opacity:.88,blending:Pn,depthWrite:!1,toneMapped:!1});w.push(pt);let ft=new Fi(pt);ft.position.set(Math.cos(rt)*mt,se,Math.sin(rt)*mt),ft.scale.set(Ee,Ee,1),ft.renderOrder=5,E.add(ft),ze.push({sprite:ft,mat:pt,angle:rt,radius:mt,baseY:se,speed:.75+Be%3*.28,baseScale:Ee,bob:.07+Be%2*.04})}return{kind:"will_o_wisp",group:E,materials:w,light:Z,innerHalo:xe,outerHalo:le,groundPool:Ze,groundMat:Le,sparks:ze,phase:T}}let L=new $t({map:Hl,color:"#eaf7fc",transparent:!0,opacity:.62,depthWrite:!1});w.push(L);let N=new Wt(En,L);N.rotation.x=-Math.PI/2,N.position.set(0,.05,0),N.scale.set(1.72,1.72,1),N.castShadow=!1,N.receiveShadow=!1,N.renderOrder=1,E.add(N);let W=[],re=14;for(let Z=0;Z<re;Z++){let V=Z%3===0?"#ffffff":Z%3===1?"#def3fc":"#f4fbff",le=new Ti({map:Mu,color:V,transparent:!0,opacity:.6,depthWrite:!1});le.rotation=(Z*1.13+T)%6.283,w.push(le);let xe=new Fi(le);xe.renderOrder=3,E.add(xe);let Le={sprite:xe,mat:le,offset:(Z+.3)/re,angle:T+Z*2.399,radius:.16+Z%3*.1,swirl:(Z%2?1:-1)*(.95+Z%3*.3),baseScale:.38+Z%3*.08,peakOpacity:.68+Z%2*.1,speed:.82+Z%4*.14};hp(Le,Le.offset),W.push(Le)}for(let[Z,V,le]of[[-.14,.58,.06],[.14,.54,-.05]]){let xe=new Ti({map:sr,color:"#ffe3c4",transparent:!0,opacity:.22,blending:Pn,depthWrite:!1,toneMapped:!1});w.push(xe);let Le=new Fi(xe);Le.position.set(Z,V,le),Le.scale.set(.42,.42,1),Le.renderOrder=2,E.add(Le)}return{kind:"steam_mephit",group:E,materials:w,groundMist:N,hazeMat:L,puffs:W,phase:T}}function Qg(_){let b=new tt;b.name="invisible-shimmer";let E=[],w=(_.x*2.3+_.y*1.7+String(_.id||"").length*.9)%6.283,T=new $t({map:Ol,color:"#b4f6ff",transparent:!0,opacity:.72,blending:Pn,depthWrite:!1,toneMapped:!1});E.push(T);let L=new Wt(En,T);L.rotation.x=-Math.PI/2,L.position.set(0,.052,0),L.scale.set(1.06,1.06,1),L.castShadow=!1,L.receiveShadow=!1,L.renderOrder=2,b.add(L);let N=[],W=[[0,.56,0,.86,.32,"#c8f8ff"],[.14,.74,-.08,.54,.24,"#92ecff"],[-.14,.42,.08,.5,.22,"#e2fcff"]];for(let re=0;re<W.length;re++){let[Z,V,le,xe,Le,Ze]=W[re],ze=new Ti({map:sr,color:Ze,transparent:!0,opacity:Le,blending:Pn,depthWrite:!1,toneMapped:!1});E.push(ze);let Be=new Fi(ze);Be.position.set(Z,V,le),Be.scale.set(xe,xe*1.15,1),Be.renderOrder=4,b.add(Be),N.push({sprite:Be,mat:ze,baseX:Z,baseY:V,baseZ:le,baseScale:xe,baseOpacity:Le,idx:re})}return{group:b,materials:E,floorRing:L,floorMat:T,wisps:N,phase:w}}function e_(_,b){_.traverse(E=>{if(!E.isMesh||!E.material)return;E.userData.origCastShadow===void 0&&(E.userData.origCastShadow=E.castShadow),E.castShadow=b?!1:E.userData.origCastShadow;let w=Array.isArray(E.material)?E.material:[E.material];for(let T of w)if(b)T.userData.shimmerSaved||(T.userData.shimmerSaved={transparent:T.transparent,opacity:T.opacity,depthWrite:T.depthWrite,emissiveHex:T.emissive?T.emissive.getHex():null,emissiveIntensity:T.emissiveIntensity??0,restEmissive:T.userData.restEmissive?{...T.userData.restEmissive}:null}),T.transparent=!0,T.opacity=.16,T.depthWrite=!1,T.emissive&&(T.emissive.set("#8cecff"),T.emissiveIntensity=.55,T.userData.restEmissive={color:9235711,intensity:.55}),T.needsUpdate=!0;else if(T.userData.shimmerSaved){let L=T.userData.shimmerSaved;T.transparent=L.transparent,T.opacity=L.opacity,T.depthWrite=L.depthWrite,T.emissive&&L.emissiveHex!==null&&(T.emissive.setHex(L.emissiveHex),T.emissiveIntensity=L.emissiveIntensity),L.restEmissive?T.userData.restEmissive={...L.restEmissive}:delete T.userData.restEmissive,delete T.userData.shimmerSaved,T.needsUpdate=!0}})}function wu(_){let b=["fighter","mage","goblin","skeleton"],E=_.model?.base||_.kind,w=b.includes(E)?E:_.team==="heroes"?"fighter":"goblin",T=or(_),L=Hs(_),N=new tt;C.add(N),N.position.set(L.x,.04,L.z),N.userData.unitId=_.id,N.userData.unitKind=_.kind;let W=new tt;N.add(W),W.rotation.y=_.team==="heroes"?-1.57:1.57;let re=Qi(_),Z=[],V=re!=="will_o_wisp"?ei(N,En,ps,.002):null;V&&V.scale.set(.97*T,.97*T,1);let le=Q(N,Nt,xt(_.team==="heroes"?"#255a61":"#6e493a",.25,.65),0,.055,0,.365*T,.09,.365*T);le.userData.unitId=_.id;let xe=ei(N,Ul,nt(_.team==="heroes"?"#6bd4cf":"#e09a70"),.105);xe.scale.setScalar(.86*T);let Le=ei(N,kr,nt("#ffdb86"),.023);Le.visible=!1;let Ze=ei(N,pe("target-ring",()=>new si(.49,.54,48)),nt("#fa856e"),.026);Ze.visible=!1;let ze=ei(N,pe("inspect-ring",()=>new si(.55,.585,48)),nt("#b8f6ee",.8),.028);ze.visible=!1,T>1&&(Le.scale.setScalar(T),Ze.scale.setScalar(T),ze.scale.setScalar(T));let Be={},rt=Jg(_,re);rt&&N.add(rt.group);let mt=re?au(_):null;re&&!mt&&Ko(re);let se;if(mt)W.add(mt.model),W.userData.castKey=re,N.userData.castKey=re,N.userData.undeadModel=re,Z.push(...mt.ownMaterials),se=mt.rig;else{let Ne=an=>{let Mn=xt(an,.2).clone();return Z.push(Mn),Mn},Ge=Ne(_.team==="heroes"?"#43818a":"#8f5e45"),Ht=Ne(w==="goblin"?"#8fb060":"#dfb48e"),Bt=Ne("#c4cfcb"),kt={right:[],left:[],blade:[],bow:[]};Q(W,Ii,Ge,0,.48,0,.25,.68,.22).userData.unitId=_.id,Q(W,St,Ht,0,.96,0,.15,.16,.14).userData.unitId=_.id,kt.right.push(Q(W,St,Ge,.22,.72,0,.09,.16,.09)),kt.left.push(Q(W,St,Ge,-.22,.72,0,.09,.16,.09)),kt.blade.push(Q(W,He,Bt,.32,.85,-.1,.04,.55,.08)),T>1&&W.scale.setScalar(T*.82),se=ig(W,kt,w)}let Ee=ap(_),pt=lp(_,Ee);N.add(pt);let ft=new Wt(pe("picker",()=>new Dn(.35,.35,1.04,10)),I);ft.position.y=T>1?.72:.52,T>1&&ft.scale.set(T,1.25,T),ft.userData.unitId=_.id,ft.name="unit-picker",N.add(ft);let vt=ei(N,pe("down-ring",()=>new si(.4,.47,40)),nt("#ff5a4a",.85),.03);vt.visible=!1;let Dt=ei(N,pe("dead-ring",()=>new si(.3,.47,40)),xt("#16181a",0,1),.031);Dt.visible=!1;let Ut=ei(N,pe("down-ring",()=>new si(.4,.47,40)),nt("#5fd6c4",.85),.03);Ut.visible=!1,T>1&&(vt.scale.setScalar(T),Dt.scale.setScalar(T),Ut.scale.setScalar(T));let Jt={root:N,body:W,rig:se,name:pt,labelY:Ee,active:Le,target:Ze,inspect:ze,picker:ft,downRing:vt,deadRing:Dt,stableRing:Ut,contactShadow:V,plinth:le,plinthRing:xe,shimmerFx:null,markGroups:Be,ownMaterials:Z,ambientFx:rt,castKey:mt?re:null,data:{..._},start:new U(L.x,.04,L.z),end:new U(L.x,.04,L.z),moveStart:0,moveEnd:0,targetYaw:W.rotation.y};return Tu(Jt,_),Jt}function Gl(){if(Ce||ke)return;if(We){H=!0;return}H=!1;let _=!1;for(let[b,E]of Y){let w=Qi(E.data);if(!w||E.castKey===w||!Kf(E.data))continue;let T=wu(E.data);T.root.position.copy(E.root.position),T.body.rotation.y=E.body.rotation.y,T.targetYaw=E.targetYaw,Tu(T,E.data),T.target.visible=E.target.visible,ia(E),Y.set(b,T),_=!0}_&&(l.shadowMap.needsUpdate=!0,mn())}let t_=pg(()=>Gl());function Tu(_,b){let E=op(b);_.contactShadow&&_.contactShadow.scale.set(.97*E,.97*E,1),_.plinth&&_.plinth.scale.set(.365*E,.09,.365*E),_.plinthRing&&_.plinthRing.scale.setScalar(.86*E),_.active.scale.setScalar(E),_.target.scale.setScalar(E),_.inspect.scale.setScalar(E),_.downRing.scale.setScalar(E),_.deadRing.scale.setScalar(E),_.stableRing.scale.setScalar(E),_.active.visible=!!(b.active&&b.alive),_.inspect.visible=b.id===Ve;let w=b.alive?[...new Set([...b.marks||[],...(b.conditions||[]).filter(L=>Eu[L])])]:b.dead?[]:(b.marks||[]).filter(L=>L==="sanctuary");for(let L of w)!_.markGroups[L]&&Eu[L]&&(_.markGroups[L]=Eu[L](_.root,b));for(let[L,N]of Object.entries(_.markGroups))N.visible=w.includes(L);if(_.markGroups.strength_drain&&_.markGroups.strength_drain.children.forEach((L,N)=>{L.name==="mark-chev"&&(L.visible=N-1<Math.min(3,Math.ceil((b.str_loss||0)/2)))}),b.alive)_.lying&&(_.rig.reset?.(),_.lying=!1),_.body.rotation.z=0,_.body.position.y=0,_.body.visible=!0,_.downRing.visible=!1,_.stableRing.visible=!1,_.deadRing.visible=!1,_.picker.visible=!0,_.picker.scale.set(E,E>1?1.35:1,E),_.picker.position.y=E>1?.88:.65;else{_.rig.isSkinned&&_.rig.death(9999)?(_.body.rotation.z=0,_.body.position.y=0):(_.body.rotation.z=-Math.PI/2,_.body.position.y=.23),_.lying=!0,_.body.visible=b.team==="heroes";let L=b.dead===!0||(b.conditions||[]).includes("dead"),N=!L&&(b.conditions||[]).includes("stable");_.downRing.visible=b.team==="heroes"&&!L&&!N,_.stableRing.visible=b.team==="heroes"&&N,_.deadRing.visible=b.team==="heroes"&&L,_.picker.visible=b.team==="heroes",_.picker.scale.set(E,.22,E),_.picker.position.y=.14}let T=$g(b);e_(_.body,T),_.contactShadow&&(_.contactShadow.visible=!T),_.plinth&&(_.plinth.visible=!T),_.plinthRing&&(_.plinthRing.visible=!T),T&&!_.shimmerFx&&(_.shimmerFx=Qg(b),_.root.add(_.shimmerFx.group)),_.shimmerFx&&(_.shimmerFx.group.visible=T),_.ambientFx&&(_.ambientFx.group.visible=!!b.alive&&!T),_.data={...b},_.target.visible=!1}function ia(_){cp(_.name),_.shimmerFx&&_.shimmerFx.materials.forEach(E=>E.dispose()),_.ambientFx&&(_.ambientFx.materials.forEach(E=>E.dispose()),_.ambientFx.light?.dispose?.()),_.rig.dispose&&_.rig.dispose();let b=_.rig.model?new Set(n_(_.rig.model)):new Set;_.ownMaterials.forEach(E=>{b.has(E)||E.dispose()}),_.root.removeFromParent()}function n_(_){let b=[];return _.traverse(E=>{E.material&&b.push(...Array.isArray(E.material)?E.material:[E.material])}),b}function up(_,b={}){if(Ce||ke||!_?.map)return;$e=_,ve=!!b.busy,Ve=b.inspectedId??null,b.biome!==void 0&&b.biome!==M&&(M=b.biome,Ie=""),H&&!We&&Gl(),a.classList.toggle("is-busy",ve);let E=_.map,w=E.width!==J||E.height!==Re,T=JSON.stringify([M,E.name,E.width,E.height,E.tiles,E.scene,(_.objects||[]).map(({id:se,kind:Ee,x:pt,y:ft,width:vt,depth:Dt,destroyed:Ut})=>({id:se,kind:Ee,x:pt,y:ft,ow:vt,depth:Dt,destroyed:Ut}))]);T!==Ie&&(Yg(E),Ie=T),(!be||w)&&(be=!0,sa(!1));let L=performance.now(),N=new Set;for(let se of _.units||[]){N.add(se.id);let Ee=Y.get(se.id),pt=Ee?.data?.wild_shape_form||null,ft=se.wild_shape_form||null,vt=!!(Ee&&pt!==ft);if(Ee&&(Ee.data.kind!==se.kind||Ee.data.team!==se.team))ia(Ee),Y.delete(se.id),Ee=null;else if(vt){let Ge=Qi(se);if(Ge&&Ko(Ge),jg(Ee.root.position.x,Ee.root.position.z,!!ft),Ge&&Kf(se)){let Ht=Ee.root.position.clone(),Bt=Ee.body.rotation.y,kt=Ee.targetYaw;ia(Ee),Ee=wu(se),Ee.root.position.copy(Ht),Ee.body.rotation.y=Bt,Ee.targetYaw=kt,Ee.wildShapePulseStart=L,Y.set(se.id,Ee),l.shadowMap.needsUpdate=!0}else H=!0,Ee.wildShapePulseStart=L}Ee||(Ee=wu(se),Y.set(se.id,Ee));let Dt=Hs(Ee.data),Ut=Hs(se);if(Ee.data.x!==se.x||Ee.data.y!==se.y||Dt.x!==Ut.x||Dt.z!==Ut.z){let Ge=!b.snap&&!b.ordered&&Math.abs(Ee.data.x-se.x)+Math.abs(Ee.data.y-se.y)===1;Ee.start.set(Dt.x,.04,Dt.z),Ee.end.set(Ut.x,.04,Ut.z),Ee.moveStart=L,Ee.moveEnd=!g&&Ge?L+300:0,Ee.moveEnd?Ee.root.position.copy(Ee.start):Ee.root.position.copy(Ee.end)}let Jt=JSON.stringify([Ee.data.conditions,Ee.data.marks,Ee.data.vital||null,Ee.data.alive,!!Ee.data.invisible_to_heroes,!!Ee.data.stats_hidden,Ee.data.hp_status||"",Ee.data.hp_ratio??""]),Ne=JSON.stringify([se.conditions,se.marks,se.vital||null,se.alive,!!se.invisible_to_heroes,!!se.stats_hidden,se.hp_status||"",se.hp_ratio??""]);(se.hp!==Ee.data.hp||se.max_hp!==Ee.data.max_hp||se.name!==Ee.data.name||se.active!==Ee.data.active||Jt!==Ne)&&(cp(Ee.name),Ee.name=lp(se,Ee.labelY),Ee.root.add(Ee.name)),Tu(Ee,se)}for(let[se,Ee]of Y)N.has(se)||(ia(Ee),Y.delete(se));let W=new Set;for(let se of Y.values())if(se.data.alive!==!1)for(let[Ee,pt]of Bl(se.data))W.add(`${Ee},${pt}`);for(let se of Y.values()){let Ee=se.data.alive===!1&&se.data.team==="heroes"&&W.has(`${se.data.x},${se.data.y}`),pt=Ee?.24:0,ft=Ee?-.22:0;se.body.position.x=pt,se.body.position.z=ft,se.downRing.position.set(pt,.03,ft),se.stableRing.position.set(pt,.03,ft),se.deadRing.position.set(pt,.031,ft),se.picker.position.x=pt,se.picker.position.z=ft}let re=new Set;for(let se of _.forces||[]){re.add(se.id);let Ee=na.get(se.id);if(!Ee){let pt=new tt;pt.name="spiritual-weapon",C.add(pt),Q(pt,Nt,nt("#cfe8ff",.9),0,0,0,.04,.5,.04),Q(pt,He,nt("#9fd0ff",.85),0,.3,0,.26,.17,.17),Q(pt,pe("force-halo",()=>new Lt(.3,.02,6,28)),nt("#bfe0ff",.8),0,.15,0).rotation.x=Math.PI/2,pt.rotation.z=-.5,Ee={g:pt},na.set(se.id,Ee)}Ee.g.position.set(se.x,1.05,se.y)}for(let[se,Ee]of na)re.has(se)||(Ee.g.removeFromParent(),na.delete(se));b.ordered||at.ingest(_,L),ea(S),P=!!b.squareOnly;let Z=new Set,V=new Set,le=new Set,xe=new Set,Le=new Set;for(let se of b.selectedActions||[]){se.kind==="move"&&Number.isInteger(se.x)&&Number.isInteger(se.y)?Z.add(`${se.x},${se.y}`):se.kind==="spiritual_weapon_move"&&Number.isInteger(se.x)&&Number.isInteger(se.y)?V.add(`${se.x},${se.y}`):se.square_attack&&Number.isInteger(se.x)&&Number.isInteger(se.y)?xe.add(`${se.x},${se.y}`):Number.isInteger(se.x)&&Number.isInteger(se.y)&&!se.target_id&&!(se.target_ids&&se.target_ids.length)&&!(se.cells&&se.cells.length)&&le.add(`${se.x},${se.y}`);for(let Ee of se.target_ids||[])Le.add(Ee);se.target_id&&Le.add(se.target_id)}for(let se of _.units||[])se.alive!==!1&&se.invisible_to_heroes&&Bl(se).some(([Ee,pt])=>xe.has(`${Ee},${pt}`))&&Le.add(se.id);if(_.phase==="setup"&&b.setupFigure){let se=_.setup?.roster||[],Ee=se.find(vt=>vt.id===b.setupFigure),pt=or(Ee),ft=new Set;for(let vt of _.setup?.placements||[]){if(vt.id===b.setupFigure)continue;let Dt=se.find(Ut=>Ut.id===vt.id);for(let[Ut,Jt]of Bl(Dt,vt.x,vt.y))ft.add(`${Ut},${Jt}`)}for(let vt=0;vt<E.height;vt++)for(let Dt=0;Dt<E.width;Dt++){let Ut=!0;for(let Jt=0;Jt<pt&&Ut;Jt++)for(let Ne=0;Ne<pt&&Ut;Ne++){let Ge=Dt+Jt,Ht=vt+Ne;(Ge>=E.width||Ht>=E.height||At(E,Ge,Ht)||ft.has(`${Ge},${Ht}`))&&(Ut=!1)}Ut&&Z.add(`${Dt},${vt}`)}}for(let se of _.zones||[]){let Ee={entangle:["#4ea854","#7ce678"],fog_cloud:["#a8c9da","#cfecf9"]}[se?.kind];if(Ee)for(let pt of se.cells||[]){let[ft,vt]=pt,Dt=Q(S,En,nt(Ee[0],.24),ft,.046,vt,.92,.92,1);Dt.rotation.x=-Math.PI/2;let Ut=Q(S,Br,nt(Ee[1],.72),ft,.049,vt);Ut.rotation.x=-Math.PI/2}}let Ze=(se,Ee,pt,ft=.13,vt=.55)=>{for(let Dt of se){let[Ut,Jt]=Dt.split(",").map(Number),Ne=Q(S,En,nt(Ee,ve?ft*.5:ft),Ut,.058,Jt,.84,.84,1);Ne.rotation.x=-Math.PI/2,Ne.castShadow=!1;let Ge=Q(S,Br,nt(pt,ve?vt*.4:vt),Ut,.061,Jt);Ge.rotation.x=-Math.PI/2,Ge.castShadow=!1}},ze=(se,Ee,pt,ft,vt)=>{if(!se.size)return;let Dt=[...se].map(Ge=>Ge.split(",").map(Number)),Ut=new vn(En,nt(Ee,ve?ft*.5:ft),Dt.length);Dt.forEach(([Ge,Ht],Bt)=>{qe.position.set(Ge,.056,Ht),qe.rotation.set(-Math.PI/2,0,0),qe.scale.set(1,1,1),qe.updateMatrix(),Ut.setMatrixAt(Bt,qe.matrix)}),Ut.castShadow=!1,Ut.receiveShadow=!1,S.add(Ut);let Jt=[];for(let[Ge,Ht]of Dt)for(let[Bt,kt]of[[1,0],[-1,0],[0,1],[0,-1]])se.has(`${Ge+Bt},${Ht+kt}`)||Jt.push([Ge+Bt*.47,Ht+kt*.47,Bt!==0]);let Ne=new vn(En,nt(pt,ve?vt*.45:vt),Jt.length);Jt.forEach(([Ge,Ht,Bt],kt)=>{qe.position.set(Ge,.06,Ht),qe.rotation.set(-Math.PI/2,0,0),qe.scale.set(Bt?.05:1,Bt?1:.05,1),qe.updateMatrix(),Ne.setMatrixAt(kt,qe.matrix)}),Ne.castShadow=!1,Ne.receiveShadow=!1,S.add(Ne)};ze(Z,"#59d8c3","#9af5e4",.12,.85),ze(V,"#7cc4ff","#bfe4ff",.12,.85),Ze(le,"#7f3ff2","#ffd978",.48,.98),Ze(xe,"#f08668","#f5a182",.08,.46);for(let se of Le){let Ee=Y.get(se);Ee&&(Ee.target.visible=!0)}let Be=b.previewColor||(b.previewFriendlyFire?"#ff4a38":"#ff7a3d"),rt=Number.isFinite(b.previewOpacity)?b.previewOpacity:.42,mt=b.previewRim||"";for(let se of b.previewCells||[]){let[Ee,pt]=se,ft=Q(S,En,nt(Be,ve?rt*.35:rt),Ee,.066,pt,.9,.9,1);if(ft.rotation.x=-Math.PI/2,ft.castShadow=!1,mt){let vt=Q(S,Br,nt(mt,ve?.32:.78),Ee,.069,pt);vt.rotation.x=-Math.PI/2,vt.castShadow=!1}}for(let se of _.objects||[])if(!se.destroyed){if(Le.has(se.id)||b.inspectedId===se.id){let Ee=Q(S,En,nt(Le.has(se.id)?"#fa856e":"#b8f6ee",.38),se.x+((se.width||1)-1)/2,.07,se.y+((se.depth||1)-1)/2,se.width||1,se.depth||1,1);Ee.rotation.x=-Math.PI/2,Ee.castShadow=!1}v.traverse(Ee=>{Ee.userData.objectId===se.id&&Ee.userData.mapProp&&(Ee.userData.objectState={...se})})}l.shadowMap.needsUpdate=!0,mn()}function i_(_){let b=Array.isArray(_.effects)?_.effects.map(E=>({...E})):[];if(_.opportunity){let E=Y.get(_.source_id),w=b.find(T=>T.source_id===_.source_id);E&&w&&b.unshift({id:9e5+(Number(_.id)||0)*10,type:"attack",style:"touch",variant:"opportunity",outcome:"hit",amount:0,text:"OPPORTUNITY",source_id:_.source_id,target_id:_.source_id,source:{x:E.data.x,y:E.data.y},target:{x:E.data.x,y:E.data.y}})}return b}function Au(){return{position:{x:d.position.x,y:d.position.y,z:d.position.z},target:{x:p.target.x,y:p.target.y,z:p.target.z},azimuth:p.getAzimuthalAngle()}}function Si(_,b,E=500,w=null,T={}){if(!(Ce||ke)){if(g||E<=0){te=null;let L=T.next?.length?T.next[T.next.length-1]:null;L&&(_=L.pos,b=L.target),p.target.copy(b),d.position.copy(_),p.update(),mn();return}te={t0:performance.now()+(T.delay||0),dur:E,fromPos:d.position.clone(),toPos:_.clone(),fromTarget:p.target.clone(),toTarget:b.clone(),orbitArc:w,ease:T.ease||"out",next:T.next?[...T.next]:[]},mn()}}function Vl(_,b=null,E=.48){let w=b?b.x0:-.75,T=b?b.x1:J-.25,L=b?b.z0:-.75,N=b?b.z1:Re-.25,W=!b,re=new U((w+T)/2,W?0:E,(L+N)/2),Z=_.clone().normalize(),V=[];for(let Ze of[w,T])for(let ze of[L,N])for(let Be of W?[0,.5]:[-.85,1.45])V.push(new U(Ze,Be,ze));if(!b)for(let Ze of $e?.units||[]){let ze=op(Ze),Be=Hs(Ze),rt=.55*ze;for(let mt of[-rt,rt])V.push(new U(Be.x+mt,1.62+.4*(ze-1),Be.z))}let le=W||d.aspect<.85?.94:.88,xe=ql(Z,re,V,b?5.6:7.2,b?.9:le);return p.maxDistance=Math.max(36,xe*1.55),d.far=Math.max(120,xe*3.4),d.updateProjectionMatrix(),{pos:Z.clone().multiplyScalar(xe).add(re),target:re,distance:xe}}function sa(_=!0){if(Ce||ke)return;Se="tactical",ae=null,d.aspect<.85?J>Re?K.set(1.05,1.45,.12).normalize():K.set(.12,1.45,1.05).normalize():K.set(.45,1.08,1.17).normalize();let{pos:b,target:E}=Vl(K);_&&be?Si(b,E,480):(te=null,p.target.copy(E),d.position.copy(b),p.update(),p.saveState(),mn())}function Ru(_,b=null){if(Ce||ke)return;let E=d.position.clone().sub(p.target),w=Math.atan2(E.x,E.z)||Math.atan2(.54,1.13);if(Se=_==="cinematic"?"heroic":_==="action"?"skirmish":_,ae=null,_==="heroic"||_==="cinematic"){let W=$e?.units||[],re=b&&W.find(Z=>Z.id===b)||Ve&&W.find(Z=>Z.id===Ve)||W.find(Z=>Z.id===$e?.turn_id&&Z.alive!==!1)||W.find(Z=>Z.alive!==!1)||W[0];if(re){let Z=Hs(re),V=W.filter(mt=>mt.alive!==!1&&mt.team!==re.team),le=re.team==="heroes"?1:-1,xe=0;if(V.length){let mt=V.reduce((vt,Dt)=>{let Ut=Hs(Dt),Jt=(Ut.x-Z.x)**2+(Ut.z-Z.z)**2;return Jt<vt.d?{f:Dt,d:Jt}:vt},{f:V[0],d:1/0}).f,se=Hs(mt),Ee=se.x-Z.x,pt=se.z-Z.z,ft=Math.hypot(Ee,pt)||1;le=Ee/ft,xe=pt/ft}let Le=new U(bn.clamp(Z.x+le*.75,0,J-1),.74,bn.clamp(Z.z+xe*.75,0,Re-1)),Ze=-xe*.52,ze=le*.52,Be=new U(-le*.88+Ze,.44,-xe*.88+ze).normalize(),rt=Le.clone().addScaledVector(Be,4.45);Si(rt,Le,560)}else{let Z=(J-1)/2,V=(Re-1)/2,le=new U(Z,.55,V),xe=new U(Math.sin(w)*.92,.36,Math.cos(w)*.92).normalize();Si(le.clone().addScaledVector(xe,8.2),le,540)}return}if(_==="skirmish"||_==="action"){let W=($e?.units||[]).filter(re=>re.alive!==!1);if(W.length){let re=W.flatMap(Le=>Bl(Le)),Z={x0:Math.max(-.7,Math.min(...re.map(([Le])=>Le))-1.8),x1:Math.min(J-.3,Math.max(...re.map(([Le])=>Le))+1.8),z0:Math.max(-.7,Math.min(...re.map(([,Le])=>Le))-1.8),z1:Math.min(Re-.3,Math.max(...re.map(([,Le])=>Le))+1.8)},V=new U(Math.sin(w)*.82,.72,Math.cos(w)*.82).normalize(),{pos:le,target:xe}=Vl(V,Z,.52);Si(le,xe,500);return}}if(_==="reverse"){dp(Math.PI,480);return}let T=Math.hypot(.54,1.13);K.set(Math.sin(w)*T,.92,Math.cos(w)*T).normalize();let{pos:L,target:N}=Vl(K);Si(L,N,500)}function dp(_,b=400){if(Ce||ke)return;let E=te?te.toTarget.clone():p.target.clone(),w=te?te.toPos.clone():d.position.clone(),T=w.clone().sub(E),L=Math.max(.5,Math.hypot(T.x,T.z)),N=Math.atan2(T.x,T.z),W=N+_,re=new U(E.x+Math.sin(W)*L,w.y,E.z+Math.cos(W)*L);Si(re,E,b,{radius:L,y:w.y,a0:N,a1:W})}function s_(_,b=!1){if(Ce||ke)return;let E=($e?.units||[]).find(V=>V.id===_);if(!E)return;if(b){Ru("heroic",_);return}let w=d.position.clone().sub(p.target),T=w.length(),L=w.y/Math.max(.1,T)>.92?new U(.54,.82,1.13).normalize():w.normalize(),N=Math.min(Math.max(T,5.8),9.2),W=Hs(E),re=new U(W.x,.58,W.z),Z=re.clone().addScaledVector(L,N);Si(Z,re,460)}function Wl(){te=null,ae=null,$e&&($=!0)}function ra(){let _=d.position.clone().sub(p.target),b=Math.atan2(_.x,_.z),E=Math.hypot(.54,1.13);return new U(Math.sin(b)*E,.92,Math.cos(b)*E).normalize()}function Cu(_=1){let b=Math.max(1,a.clientWidth),E=Math.max(1,a.clientHeight),w=ue||{top:0,bottom:E,left:0,right:b},T=2*w.left/b-1,L=2*w.right/b-1,N=1-2*w.bottom/E,W=1-2*w.top/E,re=(T+L)/2,Z=(N+W)/2;return T=re+(T-re)*_,L=re+(L-re)*_,N=Z+(N-Z)*_,W=Z+(W-Z)*_,{x0:T,x1:L,y0:N,y1:W}}let Vr=new Un,Wr=new U;function Xl(_,b,E){for(let w of b)if(Wr.copy(w).project(_),Wr.z>=1||Wr.x<E.x0||Wr.x>E.x1||Wr.y<E.y0||Wr.y>E.y1)return!1;return!0}function ql(_,b,E,w=5.6,T=.88){let L=Cu(T);Vr.copy(d);let N=Z=>{Vr.position.copy(b).addScaledVector(_,Z),Vr.lookAt(b),Vr.updateMatrixWorld(!0)},W=w,re=w;for(let Z=0;Z<12&&(N(re),!Xl(Vr,E,L));Z++)W=re,re*=1.6;if(re===w)return w;for(let Z=0;Z<22;Z++){let V=(W+re)/2;N(V),Xl(Vr,E,L)?re=V:W=V}return re}function r_(_){if(Ce||ke)return;let b=Math.max(1,a.clientWidth),E=Math.max(1,a.clientHeight),w=_&&_.bottom-_.top>80&&_.right-_.left>80?{top:Math.max(0,_.top),bottom:Math.min(E,_.bottom),left:Math.max(0,_.left),right:Math.min(b,_.right)}:null;((L,N)=>!L&&!N||L&&N&&["top","bottom","left","right"].every(W=>Math.abs(L[W]-N[W])<24))(w,ue)||(ue=w,fp())}function fp(){let _=Math.max(1,a.clientWidth),b=Math.max(1,a.clientHeight);if(!ue){d.clearViewOffset(),d.updateProjectionMatrix(),mn();return}let E=(ue.left+ue.right)/2-_/2,w=(ue.top+ue.bottom)/2-b/2,T=1+2*Math.max(Math.abs(E)/_,Math.abs(w)/b);d.setViewOffset(T*_,T*b,(T-1)*_/2-E,(T-1)*b/2-w,_,b),d.updateProjectionMatrix(),mn()}function o_(){let _=[];for(let b of[-.75,J-.25])for(let E of[-.75,Re-.25])for(let w of[-.85,1.45])_.push(new U(b,w,E));for(let b of $e?.units||[])b.alive!==!1&&_.push(new U(b.x,1.62,b.y));return _}function Pu(_){let b=ra(),E=Vl(b);if(!_)return E;let w=o_(),T=new U(_.x,.48,_.z);for(let L of[.9,.7,.5,.3]){let N=E.target.clone().lerp(T,L),W=ql(b,N,w,7.2);if(W<=E.distance*1.2)return{target:N,distance:W,pos:N.clone().addScaledVector(b,W)}}return E}function Yl(_,b=.58){let E=Y.get(_);return E?new U(E.root.position.x,b,E.root.position.z):null}function a_(_,b=.8){return d.updateMatrixWorld(),Xl(d,_,Cu(b))}function Iu(){return X&&!$&&!Ce&&!ke&&!!$e}function l_(_,{player:b=!1}={}){if(!X||Ce||ke||!$e)return!1;let E=Yl(_,.55);if(!E)return!1;if($=!1,ae=null,Se==="heroic")return Ru("heroic",_),!0;let w=Pu(E);if(b&&!g){let T=ra(),L=d.position.distanceTo(p.target),N=bn.clamp(w.distance*.72,6.2,Math.max(6.2,L));Si(E.clone().addScaledVector(T,N),E,650,null,{ease:"inout",next:[{pos:w.pos,target:w.target,dur:1100,hold:300}]})}else Si(w.pos,w.target,800,null,{ease:"inout"});return je={kind:"turn",id:_,at:performance.now()},!0}function c_(_){if(!Iu())return;let b=_.action,E=(b.moves||[]).find(N=>N.path?.length>1)?.source_id,w=d.position.clone().sub(p.target);if(E){let N=he&&!g&&Se!=="heroic"&&E===b.source_id;te=null;let W=w.length();if(N){let re=Yl(E),Z=[];if(re)for(let V of[-2.2,2.2])for(let le of[-2.2,2.2])for(let xe of[0,1.7])Z.push(new U(re.x+V,xe,re.z+le));W=Math.min(w.length(),re?ql(ra(),re,Z,6.2,.9):7.4)}ae={id:E,zoom:N,dir:N?ra():w.clone().normalize(),dist:W,last:null},je={kind:"move",id:E,at:performance.now()};return}let T=[...new Set((_.events||[]).map(N=>N.target_id).filter(N=>N&&N!==b.source_id))],L=[b.source_id,...T].map(N=>Yl(N,.9)).filter(Boolean);if(!(!L.length||Se==="heroic")){if(he&&!g&&T.length){let N=new Cn().setFromPoints(L).expandByScalar(1.3),W=N.getCenter(new U);W.y=.6;let re=[];for(let le of[N.min.x,N.max.x])for(let xe of[N.min.z,N.max.z])re.push(new U(le,0,xe),new U(le,1.7,xe));let Z=ra(),V=ql(Z,W,re,6.4,.8);Si(W.clone().addScaledVector(Z,V),W,480,null,{ease:"inout"}),_.zoomed=!0,je={kind:"attack",id:b.source_id,at:performance.now()}}else if(!a_(L)){let N=Pu(L[0]);Si(N.pos,N.target,600,null,{ease:"inout"})}}}function h_(_){let b=!!(ae&&ae.zoom||_.zoomed),E=ae?.id||_.action.source_id;if(ae=null,gt={at:Math.round(performance.now()),zoomed:b,active:Iu()},!Iu()||!b)return;let w=_.newlyDead.size>0||(_.events||[]).some(L=>L.crit),T=Pu(Yl(E)||p.target);Si(T.pos,T.target,950,null,{ease:"inout",delay:w?900:380})}function u_(_){let b=Y.get(ae.id);if(!b)return ae=null,!1;let E=ae.last===null?.016:Math.min(1,(_-ae.last)/1e3);ae.last=_;let w=1-Math.exp(-E/.22),T=new U(b.root.position.x,.58,b.root.position.z);if(ae.zoom)return p.target.lerp(T,w),d.position.lerp(T.clone().addScaledVector(ae.dir,ae.dist),w),!0;if(d.updateMatrixWorld(),!Xl(d,[T],Cu(.62))){let L=T.clone().sub(p.target);L.y=0,L.multiplyScalar(w*1.6),p.target.add(L),d.position.add(L)}return!0}function d_(_){X=!!_,X||(ae=null)}function f_(_){he=!!_}function p_(){return{autoCam:X,actionZoom:he,manualHold:$,preset:Se,tracking:ae?.id||null,tween:!!te,playing:!!We,actor:We?.action?.source_id||null,last:je,ended:gt}}function Du(){for(;A.children.length;)A.remove(A.children[0]);for(;It.length;)It.pop().dispose();ce&&(ce=null,mn())}function m_({hoverCell:_=null,pathCells:b=null,pathColor:E="#6af7df",pathDotColor:w="#a8fff0",arcFrom:T=null,arcTo:L=null,arcColor:N="#ffd478",areaCells:W=null,areaColor:re="#ff7a3d"}={}){if(!(Ce||ke)){if(Du(),_&&Number.isInteger(_.x)&&Number.isInteger(_.y)){ce={x:_.x,y:_.y};let Z=Q(A,pe("hover-bracket",()=>{let V=new rs;V.moveTo(-.47,-.47),V.lineTo(.47,-.47),V.lineTo(.47,.47),V.lineTo(-.47,.47),V.closePath();let le=new Ys;return le.moveTo(-.42,-.42),le.lineTo(-.42,.42),le.lineTo(.42,.42),le.lineTo(.42,-.42),le.closePath(),V.holes.push(le),new Ao(V)}),nt(_.color||"#ffe194",.92),_.x,.068,_.y);Z.rotation.x=-Math.PI/2,Z.castShadow=!1}if(Array.isArray(W)&&W.length)for(let[Z,V]of W){let le=Q(A,En,nt(re,.36),Z,.067,V,.88,.88,1);le.rotation.x=-Math.PI/2,le.castShadow=!1}if(Array.isArray(b)&&b.length>=2){let Z=b.map(([Le,Ze])=>new U(Le,.11,Ze)),V=new wo(Z,!1,"catmullrom",.15),le=new Ro(V,Math.max(8,b.length*6),.042,8,!1);It.push(le);let xe=new Wt(le,nt(E,.88));A.add(xe);for(let Le=1;Le<b.length;Le++){let[Ze,ze]=b[Le],Be=Q(A,Nt,nt(w,.92),Ze,.1,ze,.11,.03,.11);Be.castShadow=!1}}if(T&&L){let Z=new U(T.x,1.02,T.y),V=new U(L.x,.86,L.y),le=Z.distanceTo(V),xe=Z.clone().lerp(V,.5);xe.y+=Math.min(2.6,.65+le*.24);let Le=new Sr(Z,xe,V),Ze=new Ro(Le,28,.036,8,!1);It.push(Ze),A.add(new Wt(Ze,nt(N,.86)));let ze=ei(A,kr,nt(N,.95),.075);ze.position.x=L.x,ze.position.z=L.y,ze.scale.setScalar(1.08)}mn()}}function g_(_){let b=_==="auto"?null:_;M!==b&&(M=b,$e&&(Ie="",up($e,{snap:!0,ordered:!0,inspectedId:Ve})))}function __(_){m=!!_&&!g,m&&mn()}function y_(_){y=_,mn()}function pp(_,b,E){return d.updateMatrixWorld(),Oe.set(_,b,E).project(d),{x:(Oe.x+1)*a.clientWidth/2,y:(1-Oe.y)*a.clientHeight/2,visible:Oe.z>-1&&Oe.z<1&&Math.abs(Oe.x)<=1&&Math.abs(Oe.y)<=1}}function x_(_,b){return pp(_,.055,b)}function v_(_){let b=Y.get(_);return b?pp(b.root.position.x,.65,b.root.position.z):null}function oa(){if(Ce||ke)return;let _=Math.max(1,s.clientWidth),b=Math.max(1,s.clientHeight);l.setPixelRatio(Math.min(window.devicePixelRatio||1,u)),l.setSize(_,b,!1),ht.setSize(_,b);let E=_/b,w=Xe;Xe=E,d.aspect=E,d.updateProjectionMatrix(),ue&&fp(),!be&&$e?(be=!0,sa(!1)):$e&&(Math.abs(Math.log(E/w))>.25||E<.85!=w<.85)?sa(!1):mn()}function mp(){Ce||ke||(p.target.x=bn.clamp(p.target.x,-1,J),p.target.z=bn.clamp(p.target.z,-1,Re),p.target.y=bn.clamp(p.target.y,0,1.5),n?.(Au()),mn())}let Os=0,Fs=!1;function b_(_){let b=!!_;b!==Fs&&(Fs=b,at.setHidden(document.hidden||Fs),Fs?(cancelAnimationFrame(ct),ct=0,clearTimeout(Os),Os=0,ar()):!Ce&&!ke&&!document.hidden&&mn())}function mn(){!ct&&!Ce&&!ke&&!document.hidden&&!Fs&&(ct=requestAnimationFrame(T_))}function ar(){let _=We;We=null,ae=null;for(let b of Y.values())b.data.alive&&b.rig.reset();at.clear(),A_(),_?.resolve(!1),H&&Gl()}function M_(_,b={}){if(Ce||ke||document.hidden)return Promise.resolve(!1);We&&ar();let E=i_(_);return g?(at.play(E,performance.now()),b.impact?.(),Promise.resolve(!0)):new Promise(w=>{let T=E.filter(xe=>Number.isFinite(xe.source?.x)&&Number.isFinite(xe.source?.y)&&Number.isFinite(xe.target?.x)&&Number.isFinite(xe.target?.y)),L=T.find(xe=>xe.source_id===_.source_id&&xe.style!=="touch")||T[0]||null,N=L?.style||null,W=_.kind==="dash"||(_.moves||[]).some(xe=>xe.path.length>=6),re=W?200:320,Z=E.some(xe=>xe.style==="teleport"),V=(_.moves||[]).reduce((xe,Le)=>xe+Math.max(0,Le.path.length-1),0),le=new Set;for(let xe of _.after?.units||[])(_.before?.units||[]).find(Ze=>Ze.id===xe.id)?.alive&&!xe.alive&&le.add(xe.id);We={action:_,events:E,primary:L,callbacks:b,resolve:w,style:N,stepMs:re,isDash:W,newlyDead:le,teleports:Z,start:null,impacted:!1,duration:N?sg(N):V?V*re:220},c_(We),mn()})}function S_(_){let b=We;if(!b)return!1;if(b.start===null){b.start=_;let N=Y.get(b.action.source_id),W=b.primary;if(N&&W){N.moveEnd>0&&(N.root.position.copy(N.end),N.moveEnd=0);let re=W.target.x-W.source.x,Z=W.target.y-W.source.y;(re||Z)&&(N.body.rotation.y=Math.atan2(-re,-Z),N.targetYaw=N.body.rotation.y),N.rig.pose(b.style,df,b.action.kind),N.root.updateWorldMatrix(!0,!0);let V=new U;(b.style==="arrow"?N.rig.bow:b.style==="dreadful_glare"&&N.rig.head||N.rig.right).getWorldPosition(V),at.play(b.events,_,{releaseAt:df,impactAt:eu(b.style)},V.toArray())}else b.events.length&&at.play(b.events,_,{releaseAt:80,impactAt:220})}let E=_-b.start,w=Y.get(b.action.source_id);w&&b.style&&w.rig.pose(b.style,E,b.action.kind);let T=E;for(let N of b.teleports?[]:b.action.moves||[]){let W=Y.get(N.source_id),re=N.path,Z=Math.max(0,re.length-1)*b.stepMs;if(W&&re.length&&T>=0){let V=Math.min(re.length-1,Math.floor(T/b.stepMs)),le=Math.min(re.length-1,V+1),xe=V===le?0:T%b.stepMs/b.stepMs,[Le,Ze]=re[V],[ze,Be]=re[le];if(W.root.position.set(Le+(ze-Le)*xe,.04,Ze+(Be-Ze)*xe),ze!==Le||Be!==Ze){let rt=Math.atan2(Le-ze,Ze-Be);W.body.rotation.y=t2(W.body.rotation.y,rt,.36),W.targetYaw=rt}T<=Z?W.rig.walk?.(T,b.isDash):W.rig.idle?.(_),b.lastStep!==`${N.source_id}:${V}`&&(b.lastStep=`${N.source_id}:${V}`,Kg(Le,Ze),b.callbacks.step?.(N.source_id,Le,Ze))}T-=Z}let L=b.style?eu(b.style):b.duration;for(let N of b.events)if(N.outcome==="hit"&&N.amount>0&&N.target_id!==b.action.source_id){let W=Y.get(N.target_id);W&&E>=L&&(b.newlyDead.has(N.target_id)?(W.body.visible=!0,W.rig.death?.(E-L)):W.lying?W.rig.death?.(9999):W.rig.hit?.(E-L))}if(!b.impacted&&E>=L){b.impacted=!0,b.callbacks.impact?.();for(let N of b.newlyDead){let W=Y.get(N);W&&W.rig.isSkinned&&(W.body.visible=!0)}}if(l.shadowMap.needsUpdate=!0,E>=b.duration){for(let[N,W]of Y)W.data.alive?W.rig.reset():W.data.team!=="heroes"?W.body.visible=!1:W.rig.death?.(9999);return We=null,h_(b),b.resolve(!0),H&&Gl(),!1}return!0}function gp(_,b,E){let w=E<.99;for(let T of _){T.userData.origSide===void 0&&(T.userData.origSide=T.side);let L=w?Bi:T.userData.origSide,N=T.transparent!==w||T.side!==L;T.transparent=w,T.opacity=E,T.depthWrite=!w,T.side=L,N&&(T.needsUpdate=!0)}for(let T of b)T.renderOrder=w?2:0}function E_(){if(!Ae.length)return!1;let _=[];for(let E of Y.values())if(E.data.alive!==!1){let w=E.root.position.x,T=E.root.position.z;_.push([w,.5,T],[w,1.02,T])}else E.data.team==="heroes"&&_.push([E.root.position.x,.25,E.root.position.z]);Ue&&_.push([Ue.x,.45,Ue.y]),ce&&_.push([ce.x,.45,ce.y]);let b=!1;for(let E of Ae){let w=!1,T=!1,L=E.x,N=.03+1.66*E.scale,W=E.y,re=.03+.88*E.scale,Z=.9*E.scale,V=.74*E.scale,le=.52*E.scale,xe=.76*E.scale;for(let[ze,Be,rt]of _){Fe.set(ze-d.position.x,Be-d.position.y,rt-d.position.z);let mt=Fe.length();if(mt<.25)continue;Fe.divideScalar(mt),z.set(L-d.position.x,N-d.position.y,W-d.position.z);let se=z.dot(Fe);if(se>.35&&se<mt-.12){ut.copy(d.position).addScaledVector(Fe,se);let pt=ut.x-L,ft=ut.z-W,vt=ut.y-N;(pt*pt+ft*ft)/(Z*Z)+vt*vt/(V*V)<=1&&(w=!0)}z.set(L-d.position.x,re-d.position.y,W-d.position.z);let Ee=z.dot(Fe);if(Ee>.35&&Ee<mt-.12){ut.copy(d.position).addScaledVector(Fe,Ee);let pt=ut.x-L,ft=ut.z-W,vt=ut.y-re;pt*pt+ft*ft<=le*le&&Math.abs(vt)<=xe&&(T=!0)}if(w&&T)break}let Le=w||T?.21:1,Ze=T?.24:w?.48:1;if(!E.occlusionInit||g)E.canopyOpacity=Le,E.trunkOpacity=Ze,E.occlusionInit=!0;else{let ze=Le-E.canopyOpacity,Be=Ze-E.trunkOpacity;Math.abs(ze)>.015?(E.canopyOpacity+=ze*.28,b=!0):E.canopyOpacity=Le,Math.abs(Be)>.015?(E.trunkOpacity+=Be*.28,b=!0):E.trunkOpacity=Ze}gp(E.canopyMaterials,E.canopyMeshes,E.canopyOpacity),gp(E.trunkMaterials,E.trunkMeshes,E.trunkOpacity)}return b}function w_(_){for(let b of Y.values()){let E=b.shimmerFx;if(E&&E.group.visible){let T=Math.sin(_*.0038+E.phase);E.floorRing.rotation.z=_*45e-5;let L=1.04+T*.05;E.floorRing.scale.set(L,L,1),E.floorMat.opacity=.62+T*.14;for(let N of E.wisps){let W=_*.0024+E.phase+N.idx*2.1;N.sprite.position.set(N.baseX+Math.sin(W)*.05,N.baseY+Math.cos(W*1.2)*.05,N.baseZ+Math.cos(W)*.05),N.mat.opacity=N.baseOpacity*(.78+.28*Math.sin(W*1.5))}}let w=b.ambientFx;if(!(!w||!w.group.visible)){if(w.kind==="will_o_wisp"){let T=Math.sin(_*.0048+w.phase)*.12+Math.cos(_*.0091+w.phase*1.4)*.06;w.light.intensity=7.5*(1+T*.9);let L=w.innerHalo.baseScale*(1+T*.6);w.innerHalo.sprite.scale.set(L,L,1),w.innerHalo.mat.opacity=Math.min(1,w.innerHalo.baseOpacity*(.94+T*.5));let N=w.outerHalo.baseScale*(1+T*.8);w.outerHalo.sprite.scale.set(N,N,1),w.outerHalo.mat.opacity=w.outerHalo.baseOpacity*(.92+T*.6);let W=2.45*(1+T*.35);w.groundPool.scale.set(W,W,1),w.groundMat.opacity=.76*(.92+T*.5);for(let re of w.sparks){let Z=re.angle+_*.0014*re.speed,V=re.baseY+Math.sin(_*.0036*re.speed+re.angle)*re.bob;re.sprite.position.set(Math.cos(Z)*re.radius,V,Math.sin(Z)*re.radius);let le=re.baseScale*(.85+.25*Math.sin(_*.006+re.angle));re.sprite.scale.set(le,le,1)}}else if(w.kind==="steam_mephit"){let T=Math.sin(_*.0022+w.phase)*.06;w.groundMist.scale.set(1.72+T,1.72-T*.7,1);for(let L of w.puffs){let N=(L.offset+_*38e-5*L.speed)%1;hp(L,N)}}}}}function T_(_){if(ct=0,Ce||ke||document.hidden||Fs)return;let b=!1;if(te&&_<te.t0)te.fromPos.copy(d.position),te.fromTarget.copy(p.target),b=!0;else if(te){let w=bn.clamp((_-te.t0)/Math.max(1,te.dur),0,1),T=te.ease==="inout"?w<.5?4*w**3:1-(-2*w+2)**3/2:1-Math.pow(1-w,3);if(p.target.lerpVectors(te.fromTarget,te.toTarget,T),te.orbitArc){let L=te.orbitArc.a0+(te.orbitArc.a1-te.orbitArc.a0)*T;d.position.set(p.target.x+Math.sin(L)*te.orbitArc.radius,te.orbitArc.y,p.target.z+Math.cos(L)*te.orbitArc.radius)}else d.position.lerpVectors(te.fromPos,te.toPos,T);if(w>=1){let L=te.next.shift();if(L){let N=te.next;Si(L.pos,L.target,L.dur,null,{ease:"inout",delay:L.hold||0,next:N}),b=!0}else te=null}else b=!0}else ae&&(b=u_(_)||b);p.update(),b=S_(_)||b;let E=!1;for(let w of Y.values())if(w.moveEnd>0){E=!0;let T=w.moveEnd===w.moveStart?1:bn.clamp((_-w.moveStart)/(w.moveEnd-w.moveStart),0,1),L=T*T*(3-2*T);w.root.position.lerpVectors(w.start,w.end,L),w.rig.walk?.(_-w.moveStart,!1),T>=1?(w.moveEnd=0,w.rig.reset()):b=!0}else if(m&&!We&&w.data.alive&&w.rig.isSkinned){let T=(w.data.conditions||[]).includes("dodge");w.rig.idle(_,T)}if((m||We)&&ye.length)for(let w of ye){let T=Math.sin(_*.011+w.phase)*.14+Math.cos(_*.023+w.phase*1.7)*.08;w.flame.scale.y=w.baseScaleY*(1+T),w.flame.rotation.z=Math.sin(_*.008+w.phase)*.14,w.light&&(w.light.intensity=w.baseIntensity*(1+T*.55))}for(let w=j.length-1;w>=0;w--){let T=j[w],L=(_-T.born)/420;L>=1?(T.mesh.removeFromParent(),T.mat.dispose(),j.splice(w,1)):(T.mesh.position.y=.08+L*.18,T.mesh.scale.setScalar(.06+L*.1),T.mat.opacity=.42*(1-L),b=!0)}for(let w=me.length-1;w>=0;w--){let T=me[w],L=(_-T.born)/T.duration;if(L>=1){T.ring.removeFromParent(),T.ringMat.dispose();for(let N of T.leaves)N.mesh.removeFromParent(),N.mat.dispose();me.splice(w,1)}else{let N=.65+L*1.45;T.ring.scale.set(N,N,1),T.ring.position.y=.08+L*.28,T.ringMat.opacity=.9*(1-L);for(let W of T.leaves){let re=W.angle+L*Math.PI*2.4,Z=W.radius*(1+L*.55);W.mesh.position.set(T.x+Math.cos(re)*Z,.16+L*1.35+W.phase*.4,T.z+Math.sin(re)*Z),W.mesh.rotation.y=re*1.5,W.mesh.rotation.z=L*Math.PI*2,W.mat.opacity=.92*(1-L*L)}b=!0}}for(let w of Y.values())if(w.wildShapePulseStart){let T=(_-w.wildShapePulseStart)/450;if(T>=1)w.body.scale.setScalar(1),w.wildShapePulseStart=0;else{let L=T<.45?.72+T/.45*.4:1.12-(T-.45)/.55*.12;w.body.scale.setScalar(L),b=!0}}if(m||We){for(let w of na.values())w.g.position.y=1.05+Math.sin(_*.004)*.06,w.g.rotation.y=_*.0018;for(let w of De){let T=_*.001*w.speed+w.phase,L=(w.yOffset+_*18e-5*w.speed)%2.15;w.mesh.position.y=.16+L,w.mesh.position.x=w.baseX+Math.sin(T)*.24,w.mesh.position.z=w.baseZ+Math.cos(T*.85)*.24;let N=Math.sin(L/2.15*Math.PI);w.mat.opacity=.12+N*.42}Ke&&On(_),w_(_)}b=at.tick(_,d,a.clientHeight)||b,b=E_()||b,Zg(),E&&(l.shadowMap.needsUpdate=!0),ht.render(g?0:_),!de&&$e&&(de=!0,i?.(Au())),b?mn():m&&(clearTimeout(Os),Os=setTimeout(mn,i2))}function _p(){let _=[];for(let b of Y.values())b.picker.visible&&b.root.visible&&_.push(b.picker);return _}function yp(_){let b=_.filter(T=>T.object.userData.unitId!=null);if(!b.length)return null;let E=b[0],w=Y.get(E.object.userData.unitId);if(w&&w.data.alive===!1){let T=b.find(L=>{let N=Y.get(L.object.userData.unitId);return N&&N.data.alive!==!1&&N.data.x===w.data.x&&N.data.y===w.data.y});if(T)return T}return E}function xp(_){if(it.add(_.pointerId),it.size!==1){Ye=null,Wl();return}Ye=_.isPrimary&&_.button===0?{id:_.pointerId,x:_.clientX,y:_.clientY,time:performance.now(),dragged:!1}:null,_.button!==0&&Wl()}function Kl(_,b){(Ue?_!==null&&Ue.x===_&&Ue.y===b:_===null)||(Ue=_===null?null:{x:_,y:b},Ae.length&&mn())}function vp(_){if(Ye?.id===_.pointerId&&Math.hypot(_.clientX-Ye.x,_.clientY-Ye.y)>5&&(Ye.dragged=!0,Wl()),it.size||!t||!$e||Ce||ke)return;let b=a.getBoundingClientRect();if(_.clientX<b.left||_.clientX>b.right||_.clientY<b.top||_.clientY>b.bottom)return;Ct.set((_.clientX-b.left)/b.width*2-1,1-(_.clientY-b.top)/b.height*2),d.updateMatrixWorld(),f.updateMatrixWorld(!0),Qe.setFromCamera(Ct,d);let E=P?null:yp(Qe.intersectObjects(_p(),!1));if(E){let w=Y.get(E.object.userData.unitId);if(w){Kl(w.data.x,w.data.y);let T=`u:${w.data.id}:${_.clientX>>2}:${_.clientY>>2}`;T!==we&&(we=T,t({x:w.data.x,y:w.data.y,unitId:w.data.id,clientX:_.clientX,clientY:_.clientY}));return}}if(Qe.ray.intersectPlane(ie,Me)){let w=Math.floor(Me.x+.5),T=Math.floor(Me.z+.5);if(w>=0&&T>=0&&w<J&&T<Re){Kl(w,T);let L=($e.units||[]).find(re=>zl(re,w,T)&&re.alive!==!1)||($e.units||[]).find(re=>zl(re,w,T)&&re.team==="heroes"),N=($e.objects||[]).find(re=>!re.destroyed&&lf(re,w,T)),W=`c:${w}:${T}:${L?.id||N?.id||""}:${_.clientX>>2}:${_.clientY>>2}`;W!==we&&(we=W,t({x:w,y:T,unitId:L?.id||N?.id||null,clientX:_.clientX,clientY:_.clientY}));return}}Kl(null,null),we!=="none"&&(we="none",t(null))}function bp(){Kl(null,null),we!=="none"&&(we="none",t?.(null))}function Mp(){Wl()}function Sp(_){it.delete(_.pointerId);let b=Ye;if(Ye=null,!b||b.id!==_.pointerId||b.dragged||it.size||ve||!$e||Ce||ke||Math.hypot(_.clientX-b.x,_.clientY-b.y)>6||performance.now()-b.time>700)return;let E=a.getBoundingClientRect();if(_.clientX<E.left||_.clientX>E.right||_.clientY<E.top||_.clientY>E.bottom)return;Ct.set((_.clientX-E.left)/E.width*2-1,1-(_.clientY-E.top)/E.height*2),d.updateMatrixWorld(),f.updateMatrixWorld(!0),Qe.setFromCamera(Ct,d);let w=P?[]:Qe.intersectObjects(_p(),!1),T=yp(w);if(T){let V=Y.get(T.object.userData.unitId);if(V){e?.(V.data.x,V.data.y,V.data.id);return}}let L=Qe.intersectObject(v,!0).find(V=>V.object.userData.objectId!=null&&V.object.parent?.visible!==!1);if(L){let V=($e.objects||[]).find(le=>le.id===L.object.userData.objectId&&!le.destroyed);if(V){e?.(V.x,V.y,V.id);return}}if(!Qe.ray.intersectPlane(ie,Me))return;let N=Math.floor(Me.x+.5),W=Math.floor(Me.z+.5);if(N<0||W<0||N>=J||W>=Re)return;let re=($e.units||[]).find(V=>zl(V,N,W)&&V.alive!==!1)||($e.units||[]).find(V=>zl(V,N,W)&&V.team==="heroes"),Z=($e.objects||[]).find(V=>!V.destroyed&&lf(V,N,W));e?.(N,W,re?.id||Z?.id)}function Ep(_){it.delete(_.pointerId),Ye=null}function wp(_){_?.preventDefault(),!(ke||Ce)&&(ke=!0,cancelAnimationFrame(ct),clearTimeout(Os),ct=0,ar(),at.dispose(),p.enabled=!1,s.dataset.renderer="unavailable",a.dataset.renderer="unavailable",r?.("The WebGL context was lost.",{lost:!0}))}function A_(){for(let _ of Y.values())_.moveEnd&&(_.root.position.copy(_.end),_.moveEnd=0);l.shadowMap.needsUpdate=!0}function Tp(_){g=_.matches,g&&(m=!1,Li()),at.setReducedMotion(g),g&&ar(),mn()}function Ap(){at.setHidden(document.hidden||Fs),document.hidden||Fs?(cancelAnimationFrame(ct),ct=0,clearTimeout(Os),Os=0,ar()):mn()}p.addEventListener("change",mp),a.addEventListener("pointerdown",xp,{capture:!0}),a.addEventListener("pointermove",vp,{capture:!0}),a.addEventListener("pointerleave",bp),a.addEventListener("wheel",Mp,{passive:!0}),window.addEventListener("pointerup",Sp),window.addEventListener("pointercancel",Ep),a.addEventListener("webglcontextlost",wp),x?.addEventListener?.("change",Tp),document.addEventListener("visibilitychange",Ap);let Rp=typeof ResizeObserver=="function"?new ResizeObserver(oa):null;Rp?.observe(s),window.addEventListener("resize",oa);function R_(){if(!Ce){Ce=!0,cancelAnimationFrame(ct),clearTimeout(Os),Rp?.disconnect(),t_(),ar(),Du(),at.dispose(),p.removeEventListener("change",mp),p.dispose(),a.removeEventListener("pointerdown",xp,{capture:!0}),a.removeEventListener("pointermove",vp,{capture:!0}),a.removeEventListener("pointerleave",bp),a.removeEventListener("wheel",Mp),window.removeEventListener("pointerup",Sp),window.removeEventListener("pointercancel",Ep),a.removeEventListener("webglcontextlost",wp),window.removeEventListener("resize",oa),document.removeEventListener("visibilitychange",Ap),x?.removeEventListener?.("change",Tp);for(let _ of j)_.mesh.removeFromParent(),_.mat.dispose();j.length=0;for(let _ of me){_.ring.removeFromParent(),_.ringMat.dispose();for(let b of _.leaves)b.mesh.removeFromParent(),b.mat.dispose()}me.length=0,Li(),Fl();for(let _ of Y.values())ia(_);Y.clear(),O.forEach(_=>_.dispose()),q.forEach(_=>_.dispose()),oe.forEach(_=>_.dispose()),v.traverse(_=>{_.isInstancedMesh&&_.dispose()}),ea(S),Pe.dispose(),ht.dispose(),f.traverse(_=>{_.isLight&&_.dispose()}),f.clear(),l.dispose(),l.forceContextLoss(),a.remove(),(s.dataset.renderer==="webgl"||s.dataset.renderer==="unavailable")&&delete s.dataset.renderer}}return oa(),sa(!1),{update:up,playAction:M_,playEffects:_=>at.play(_,performance.now()),cancelPlayback:ar,resetCamera:sa,setCameraPreset:Ru,orbitBy:dp,focusUnit:s_,directTurn:l_,setAutoCamera:d_,setActionZoom:f_,getDirectorState:p_,setSafeArea:r_,setTacticalPreview:m_,clearHoverPreview:Du,setBiome:g_,getActiveTheme:()=>et,setIdleLoop:__,setLabelMode:y_,setSuspended:b_,setLighting:ht.setLighting,resize:oa,dispose:R_,getCameraState:Au,getAssetState:ou,getEffectState:at.getState,projectCell:x_,projectUnit:v_,renderer:l,canvas:a,scene:f,camera:d,controls:p}}return N_(r2);})();
