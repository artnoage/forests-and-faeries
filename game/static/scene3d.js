var EmberScene=(()=>{var Ru=Object.defineProperty;var w_=Object.getOwnPropertyDescriptor;var A_=Object.getOwnPropertyNames;var R_=Object.prototype.hasOwnProperty;var C_=(s,e)=>{for(var t in e)Ru(s,t,{get:e[t],enumerable:!0})},P_=(s,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let i of A_(e))!R_.call(s,i)&&i!==t&&Ru(s,i,{get:()=>e[i],enumerable:!(n=w_(e,i))||n.enumerable});return s};var I_=s=>P_(Ru({},"__esModule",{value:!0}),s);var $S={};C_($S,{PRESET_DEFAULT_THEME:()=>fg,THEME_CATALOG:()=>dg,createTurntable:()=>Hg,createViewer:()=>jS,disposeAssets:()=>ug,flatTerrain:()=>WS,getAssetState:()=>tu,getCastState:()=>Gf,getUndeadState:()=>Vf,objectForProp:()=>nf,portraitCell:()=>VS,prepareAssets:()=>hg,propCell:()=>XS,resolveCastKey:()=>Qi});/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */var Zs={LEFT:0,MIDDLE:1,RIGHT:2,ROTATE:0,DOLLY:1,PAN:2},Js={ROTATE:0,PAN:1,DOLLY_PAN:2,DOLLY_ROTATE:3},b0=0,_d=1,M0=2;var Ir=1,S0=2,Uo=3,Fi=0,zn=1,wn=2,Zn=0,Qs=1,An=2,yd=3,xd=4,Jc=5;var ki=100,E0=101,T0=102,w0=103,A0=104,Dr=200,R0=201,C0=202,P0=203,vd=204,bd=205,tl=206,I0=207,nl=208,D0=209,L0=210,N0=211,U0=212,O0=213,H0=214,Tc=0,wc=1,Ac=2,uo=3,Rc=4,Cc=5,Pc=6,Ic=7,Qc=0,F0=1,k0=2,os=0,il=1,sl=2,rl=3,Is=4,ol=5,al=6,ll=7,id="attached",B0="detached",Md=300,Lr=301,Oo=302,Ho=303,eh=304,kn=1e3,mi=1001,fo=1002,yn=1003,th=1004;var Nr=1005;var Bn=1006,Fo=1007;var Bi=1008;var Jn=1009,Sd=1010,Ed=1011,ko=1012,nh=1013,$i=1014,Pi=1015,Rn=1016,ih=1017,sh=1018,Ds=1020,Td=35902,wd=35899,Ad=1021,Rd=1022,bi=1023,Ms=1026,Zi=1027,Bo=1028,rh=1029,er=1030,oh=1031;var ah=1033,cl=33776,hl=33777,ul=33778,dl=33779,lh=35840,ch=35841,hh=35842,uh=35843,dh=36196,fh=37492,ph=37496,mh=37488,gh=37489,fl=37490,_h=37491,yh=37808,xh=37809,vh=37810,bh=37811,Mh=37812,Sh=37813,Eh=37814,Th=37815,wh=37816,Ah=37817,Rh=37818,Ch=37819,Ph=37820,Ih=37821,Dh=36492,Lh=36494,Nh=36495,Uh=36283,Oh=36284,pl=36285,Hh=36286,Fh=2200,z0=2201,G0=2202,gr=2300,_r=2301,Sc=2302,sd=2303,fr=2400,pr=2401,Sa=2402,kh=2500,V0=2501,Cd=0,ml=1,zo=2,W0=3200;var Go=0,X0=1,Ls="",rn="srgb",ci="srgb-linear",Ea="linear",on="srgb";var Ec=7680;var q0=519,Y0=512,K0=513,j0=514,Pd=515,$0=516,Z0=517,Id=518,Dd=519,Ld=35044;var Nd="300 es",Ni=2e3,po=2001;function D_(s){for(let e=s.length-1;e>=0;--e)if(s[e]>=65535)return!0;return!1}function L_(s){return ArrayBuffer.isView(s)&&!(s instanceof DataView)}function mo(s){return document.createElementNS("http://www.w3.org/1999/xhtml",s)}function J0(){let s=mo("canvas");return s.style.display="block",s}var Tp={},go=null;function Ta(...s){let e="THREE."+s.shift();go?go("log",e,...s):console.log(e,...s)}function Q0(s){let e=s[0];if(typeof e=="string"&&e.startsWith("TSL:")){let t=s[1];t&&t.isStackTrace?s[0]+=" "+t.getLocation():s[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return s}function Ct(...s){s=Q0(s);let e="THREE."+s.shift();if(go)go("warn",e,...s);else{let t=s[0];t&&t.isStackTrace?console.warn(t.getError(e)):console.warn(e,...s)}}function Ht(...s){s=Q0(s);let e="THREE."+s.shift();if(go)go("error",e,...s);else{let t=s[0];t&&t.isStackTrace?console.error(t.getError(e)):console.error(e,...s)}}function mr(...s){let e=s.join(" ");e in Tp||(Tp[e]=!0,Ct(...s))}function em(s,e,t){return new Promise(function(n,i){function r(){switch(s.clientWaitSync(e,s.SYNC_FLUSH_COMMANDS_BIT,0)){case s.WAIT_FAILED:i();break;case s.TIMEOUT_EXPIRED:setTimeout(r,t);break;default:n()}}setTimeout(r,t)})}var tm={[Tc]:Tc,[Ac]:Pc,[Rc]:Rc,[uo]:Cc,[wc]:wc,[Pc]:Ac,[Ic]:Ic,[Cc]:uo},Ui=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n===void 0?!1:n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let i=n[e];if(i!==void 0){let r=i.indexOf(t);r!==-1&&i.splice(r,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let i=n.slice(0);for(let r=0,o=i.length;r<o;r++)i[r].call(this,e);e.target=null}}},ii=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],wp=1234567,xa=Math.PI/180,yr=180/Math.PI;function Ji(){let s=Math.random()*4294967295|0,e=Math.random()*4294967295|0,t=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(ii[s&255]+ii[s>>8&255]+ii[s>>16&255]+ii[s>>24&255]+"-"+ii[e&255]+ii[e>>8&255]+"-"+ii[e>>16&15|64]+ii[e>>24&255]+"-"+ii[t&63|128]+ii[t>>8&255]+"-"+ii[t>>16&255]+ii[t>>24&255]+ii[n&255]+ii[n>>8&255]+ii[n>>16&255]+ii[n>>24&255]).toLowerCase()}function Wt(s,e,t){return Math.max(e,Math.min(t,s))}function Ud(s,e){return(s%e+e)%e}function N_(s,e,t,n,i){return n+(s-e)*(i-n)/(t-e)}function U_(s,e,t){return s!==e?(t-s)/(e-s):0}function va(s,e,t){return(1-t)*s+t*e}function O_(s,e,t,n){return va(s,e,1-Math.exp(-t*n))}function H_(s,e=1){return e-Math.abs(Ud(s,e*2)-e)}function F_(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*(3-2*s))}function k_(s,e,t){return s<=e?0:s>=t?1:(s=(s-e)/(t-e),s*s*s*(s*(s*6-15)+10))}function B_(s,e){return s+Math.floor(Math.random()*(e-s+1))}function z_(s,e){return s+Math.random()*(e-s)}function G_(s){return s*(.5-Math.random())}function V_(s){s!==void 0&&(wp=s);let e=wp+=1831565813;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}function W_(s){return s*xa}function X_(s){return s*yr}function q_(s){return s>0&&Number.isInteger(s)&&2**Math.round(Math.log2(s))===s}function Y_(s){return Math.pow(2,Math.ceil(Math.log(s)/Math.LN2))}function Od(s){return Math.pow(2,Math.floor(Math.log(s)/Math.LN2))}function K_(s,e,t,n,i){let r=Math.cos,o=Math.sin,a=r(t/2),l=o(t/2),c=r((e+n)/2),h=o((e+n)/2),u=r((e-n)/2),d=o((e-n)/2),f=r((n-e)/2),m=o((n-e)/2);switch(i){case"XYX":s.set(a*h,l*u,l*d,a*c);break;case"YZY":s.set(l*d,a*h,l*u,a*c);break;case"ZXZ":s.set(l*u,l*d,a*h,a*c);break;case"XZX":s.set(a*h,l*m,l*f,a*c);break;case"YXY":s.set(l*f,a*h,l*m,a*c);break;case"ZYZ":s.set(l*m,l*f,a*h,a*c);break;default:Ct("MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+i)}}function Bh(s){switch(s.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function Hd(s,e){if(e.constructor===Float32Array)return s;let t=Bh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(s/t,-1)}function Fd(s,e){if(e.constructor===Float32Array)return s;let t=Bh(e);if(t===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(s*t)}var Cn={DEG2RAD:xa,RAD2DEG:yr,generateUUID:Ji,clamp:Wt,euclideanModulo:Ud,mapLinear:N_,inverseLerp:U_,lerp:va,damp:O_,pingpong:H_,smoothstep:F_,smootherstep:k_,randInt:B_,randFloat:z_,randFloatSpread:G_,seededRandom:V_,degToRad:W_,radToDeg:X_,isPowerOfTwo:q_,ceilPowerOfTwo:Y_,floorPowerOfTwo:Od,setQuaternionFromProperEuler:K_,normalize:Fd,denormalize:Hd},Ae=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("THREE.Vector2: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6],this.y=i[1]*t+i[4]*n+i[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Wt(this.x,e.x,t.x),this.y=Wt(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=Wt(this.x,e,t),this.y=Wt(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Wt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Wt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),i=Math.sin(t),r=this.x-e.x,o=this.y-e.y;return this.x=r*n-o*i+e.x,this.y=r*i+o*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},_n=class{constructor(e=0,t=0,n=0,i=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=i}static slerpFlat(e,t,n,i,r,o,a){let l=n[i+0],c=n[i+1],h=n[i+2],u=n[i+3],d=r[o+0],f=r[o+1],m=r[o+2],y=r[o+3];if(u!==y||l!==d||c!==f||h!==m){let _=l*d+c*f+h*m+u*y;_<0&&(d=-d,f=-f,m=-m,y=-y,_=-_);let p=1-a;if(_<.9995){let x=Math.acos(_),b=Math.sin(x);p=Math.sin(p*x)/b,a=Math.sin(a*x)/b,l=l*p+d*a,c=c*p+f*a,h=h*p+m*a,u=u*p+y*a}else{l=l*p+d*a,c=c*p+f*a,h=h*p+m*a,u=u*p+y*a;let x=1/Math.sqrt(l*l+c*c+h*h+u*u);l*=x,c*=x,h*=x,u*=x}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,i,r,o){let a=n[i],l=n[i+1],c=n[i+2],h=n[i+3],u=r[o],d=r[o+1],f=r[o+2],m=r[o+3];return e[t]=a*m+h*u+l*f-c*d,e[t+1]=l*m+h*d+c*u-a*f,e[t+2]=c*m+h*f+a*d-l*u,e[t+3]=h*m-a*u-l*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,i){return this._x=e,this._y=t,this._z=n,this._w=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,i=e._y,r=e._z,o=e._order,a=Math.cos,l=Math.sin,c=a(n/2),h=a(i/2),u=a(r/2),d=l(n/2),f=l(i/2),m=l(r/2);switch(o){case"XYZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"YXZ":this._x=d*h*u+c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"ZXY":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u-d*f*m;break;case"ZYX":this._x=d*h*u-c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u+d*f*m;break;case"YZX":this._x=d*h*u+c*f*m,this._y=c*f*u+d*h*m,this._z=c*h*m-d*f*u,this._w=c*h*u-d*f*m;break;case"XZY":this._x=d*h*u-c*f*m,this._y=c*f*u-d*h*m,this._z=c*h*m+d*f*u,this._w=c*h*u+d*f*m;break;default:Ct("Quaternion: .setFromEuler() encountered an unknown order: "+o)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,i=Math.sin(n);return this._x=e.x*i,this._y=e.y*i,this._z=e.z*i,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],i=t[4],r=t[8],o=t[1],a=t[5],l=t[9],c=t[2],h=t[6],u=t[10],d=n+a+u;if(d>0){let f=.5/Math.sqrt(d+1);this._w=.25/f,this._x=(h-l)*f,this._y=(r-c)*f,this._z=(o-i)*f}else if(n>a&&n>u){let f=2*Math.sqrt(1+n-a-u);this._w=(h-l)/f,this._x=.25*f,this._y=(i+o)/f,this._z=(r+c)/f}else if(a>u){let f=2*Math.sqrt(1+a-n-u);this._w=(r-c)/f,this._x=(i+o)/f,this._y=.25*f,this._z=(l+h)/f}else{let f=2*Math.sqrt(1+u-n-a);this._w=(o-i)/f,this._x=(r+c)/f,this._y=(l+h)/f,this._z=.25*f}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Wt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let i=Math.min(1,t/n);return this.slerp(e,i),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,i=e._y,r=e._z,o=e._w,a=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+o*a+i*c-r*l,this._y=i*h+o*l+r*a-n*c,this._z=r*h+o*c+n*l-i*a,this._w=o*h-n*a-i*l-r*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,i=e._y,r=e._z,o=e._w,a=this.dot(e);a<0&&(n=-n,i=-i,r=-r,o=-o,a=-a);let l=1-t;if(a<.9995){let c=Math.acos(a),h=Math.sin(c);l=Math.sin(l*c)/h,t=Math.sin(t*c)/h,this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this._onChangeCallback()}else this._x=this._x*l+n*t,this._y=this._y*l+i*t,this._z=this._z*l+r*t,this._w=this._w*l+o*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),i=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(i*Math.sin(e),i*Math.cos(e),r*Math.sin(t),r*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("THREE.Vector3: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Ap.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Ap.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6]*i,this.y=r[1]*t+r[4]*n+r[7]*i,this.z=r[2]*t+r[5]*n+r[8]*i,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=e.elements,o=1/(r[3]*t+r[7]*n+r[11]*i+r[15]);return this.x=(r[0]*t+r[4]*n+r[8]*i+r[12])*o,this.y=(r[1]*t+r[5]*n+r[9]*i+r[13])*o,this.z=(r[2]*t+r[6]*n+r[10]*i+r[14])*o,this}applyQuaternion(e){let t=this.x,n=this.y,i=this.z,r=e.x,o=e.y,a=e.z,l=e.w,c=2*(o*i-a*n),h=2*(a*t-r*i),u=2*(r*n-o*t);return this.x=t+l*c+o*u-a*h,this.y=n+l*h+a*c-r*u,this.z=i+l*u+r*h-o*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,i=this.z,r=e.elements;return this.x=r[0]*t+r[4]*n+r[8]*i,this.y=r[1]*t+r[5]*n+r[9]*i,this.z=r[2]*t+r[6]*n+r[10]*i,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Wt(this.x,e.x,t.x),this.y=Wt(this.y,e.y,t.y),this.z=Wt(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=Wt(this.x,e,t),this.y=Wt(this.y,e,t),this.z=Wt(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Wt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,i=e.y,r=e.z,o=t.x,a=t.y,l=t.z;return this.x=i*l-r*a,this.y=r*o-n*l,this.z=n*a-i*o,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Cu.copy(this).projectOnVector(e),this.sub(Cu)}reflect(e){return this.sub(Cu.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Wt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,i=this.z-e.z;return t*t+n*n+i*i}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let i=Math.sin(t)*e;return this.x=i*Math.sin(n),this.y=Math.cos(t)*e,this.z=i*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),i=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=i,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Cu=new O,Ap=new _n,zt=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,i,r,o,a,l,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,l,c)}set(e,t,n,i,r,o,a,l,c){let h=this.elements;return h[0]=e,h[1]=i,h[2]=a,h[3]=t,h[4]=r,h[5]=l,h[6]=n,h[7]=o,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[3],l=n[6],c=n[1],h=n[4],u=n[7],d=n[2],f=n[5],m=n[8],y=i[0],_=i[3],p=i[6],x=i[1],b=i[4],M=i[7],P=i[2],R=i[5],E=i[8];return r[0]=o*y+a*x+l*P,r[3]=o*_+a*b+l*R,r[6]=o*p+a*M+l*E,r[1]=c*y+h*x+u*P,r[4]=c*_+h*b+u*R,r[7]=c*p+h*M+u*E,r[2]=d*y+f*x+m*P,r[5]=d*_+f*b+m*R,r[8]=d*p+f*M+m*E,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8];return t*o*h-t*a*c-n*r*h+n*a*l+i*r*c-i*o*l}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=h*o-a*c,d=a*l-h*r,f=c*r-o*l,m=t*u+n*d+i*f;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/m;return e[0]=u*y,e[1]=(i*c-h*n)*y,e[2]=(a*n-i*o)*y,e[3]=d*y,e[4]=(h*t-i*l)*y,e[5]=(i*r-a*t)*y,e[6]=f*y,e[7]=(n*l-c*t)*y,e[8]=(o*t-n*r)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,i,r,o,a){let l=Math.cos(r),c=Math.sin(r);return this.set(n*l,n*c,-n*(l*o+c*a)+o+e,-i*c,i*l,-i*(-c*o+l*a)+a+t,0,0,1),this}scale(e,t){return mr("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Pu.makeScale(e,t)),this}rotate(e){return mr("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Pu.makeRotation(-e)),this}translate(e,t){return mr("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Pu.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<9;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Pu=new zt,Rp=new zt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Cp=new zt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function j_(){let s={enabled:!0,workingColorSpace:ci,spaces:{},convert:function(i,r,o){return this.enabled===!1||r===o||!r||!o||(this.spaces[r].transfer===on&&(i.r=bs(i.r),i.g=bs(i.g),i.b=bs(i.b)),this.spaces[r].primaries!==this.spaces[o].primaries&&(i.applyMatrix3(this.spaces[r].toXYZ),i.applyMatrix3(this.spaces[o].fromXYZ)),this.spaces[o].transfer===on&&(i.r=co(i.r),i.g=co(i.g),i.b=co(i.b))),i},workingToColorSpace:function(i,r){return this.convert(i,this.workingColorSpace,r)},colorSpaceToWorking:function(i,r){return this.convert(i,r,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ls?Ea:this.spaces[i].transfer},getToneMappingMode:function(i){return this.spaces[i].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(i,r=this.workingColorSpace){return i.fromArray(this.spaces[r].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,r,o){return i.copy(this.spaces[o].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}},e=[.64,.33,.3,.6,.15,.06],t=[.2126,.7152,.0722],n=[.3127,.329];return s.define({[ci]:{primaries:e,whitePoint:n,transfer:Ea,toXYZ:Rp,fromXYZ:Cp,luminanceCoefficients:t,workingColorSpaceConfig:{unpackColorSpace:rn},outputColorSpaceConfig:{drawingBufferColorSpace:rn}},[rn]:{primaries:e,whitePoint:n,transfer:on,toXYZ:Rp,fromXYZ:Cp,luminanceCoefficients:t,outputColorSpaceConfig:{drawingBufferColorSpace:rn}}}),s}var qt=j_();function bs(s){return s<.04045?s*.0773993808:Math.pow(s*.9478672986+.0521327014,2.4)}function co(s){return s<.0031308?s*12.92:1.055*Math.pow(s,.41666)-.055}var Xr,Dc=class{static getDataURL(e,t="image/png"){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Xr===void 0&&(Xr=mo("canvas")),Xr.width=e.width,Xr.height=e.height;let i=Xr.getContext("2d");e instanceof ImageData?i.putImageData(e,0,0):i.drawImage(e,0,0,e.width,e.height),n=Xr}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=mo("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let i=n.getImageData(0,0,e.width,e.height),r=i.data;for(let o=0;o<r.length;o++)r[o]=bs(r[o]/255)*255;return n.putImageData(i,0,0),t}else if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(bs(t[n]/255)*255):t[n]=bs(t[n]);return{data:t,width:e.width,height:e.height}}else return Ct("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},$_=0,_o=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:$_++}),this.uuid=Ji(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<"u"&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<"u"&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t!==null?e.set(t.width||0,t.height||0,t.depth||0):e.set(0,0,0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},i=this.data;if(i!==null){let r;if(Array.isArray(i)){r=[];for(let o=0,a=i.length;o<a;o++)i[o].isDataTexture?r.push(Iu(i[o].image)):r.push(Iu(i[o]))}else r=Iu(i);n.url=r}return t||(e.images[this.uuid]=n),n}};function Iu(s){return typeof HTMLImageElement<"u"&&s instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&s instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&s instanceof ImageBitmap?Dc.getDataURL(s):s.data?{data:Array.from(s.data),width:s.width,height:s.height,type:s.data.constructor.name}:(Ct("Texture: Unable to serialize Texture."),{})}var Z_=0,Du=new O,Ln=class s extends Ui{constructor(e=s.DEFAULT_IMAGE,t=s.DEFAULT_MAPPING,n=mi,i=mi,r=Bn,o=Bi,a=bi,l=Jn,c=s.DEFAULT_ANISOTROPY,h=Ls){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Z_++}),this.uuid=Ji(),this.name="",this.source=new _o(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=i,this.magFilter=r,this.minFilter=o,this.anisotropy=c,this.format=a,this.internalFormat=null,this.type=l,this.offset=new Ae(0,0),this.repeat=new Ae(1,1),this.center=new Ae(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new zt,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Du).x}get height(){return this.source.getSize(Du).y}get depth(){return this.source.getSize(Du).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){Ct(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){Ct(`Texture.setValues(): property '${t}' does not exist.`);continue}i&&n&&i.isVector2&&n.isVector2||i&&n&&i.isVector3&&n.isVector3||i&&n&&i.isMatrix3&&n.isMatrix3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==Md)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case kn:e.x=e.x-Math.floor(e.x);break;case mi:e.x=e.x<0?0:1;break;case fo:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x);break}if(e.y<0||e.y>1)switch(this.wrapT){case kn:e.y=e.y-Math.floor(e.y);break;case mi:e.y=e.y<0?0:1;break;case fo:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y);break}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ln.DEFAULT_IMAGE=null;Ln.DEFAULT_MAPPING=Md;Ln.DEFAULT_ANISOTROPY=1;var an=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,i=1){this.x=e,this.y=t,this.z=n,this.w=i}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,i){return this.x=e,this.y=t,this.z=n,this.w=i,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("THREE.Vector4: index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,i=this.z,r=this.w,o=e.elements;return this.x=o[0]*t+o[4]*n+o[8]*i+o[12]*r,this.y=o[1]*t+o[5]*n+o[9]*i+o[13]*r,this.z=o[2]*t+o[6]*n+o[10]*i+o[14]*r,this.w=o[3]*t+o[7]*n+o[11]*i+o[15]*r,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,i,r,l=e.elements,c=l[0],h=l[4],u=l[8],d=l[1],f=l[5],m=l[9],y=l[2],_=l[6],p=l[10];if(Math.abs(h-d)<.01&&Math.abs(u-y)<.01&&Math.abs(m-_)<.01){if(Math.abs(h+d)<.1&&Math.abs(u+y)<.1&&Math.abs(m+_)<.1&&Math.abs(c+f+p-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let b=(c+1)/2,M=(f+1)/2,P=(p+1)/2,R=(h+d)/4,E=(u+y)/4,A=(m+_)/4;return b>M&&b>P?b<.01?(n=0,i=.707106781,r=.707106781):(n=Math.sqrt(b),i=R/n,r=E/n):M>P?M<.01?(n=.707106781,i=0,r=.707106781):(i=Math.sqrt(M),n=R/i,r=A/i):P<.01?(n=.707106781,i=.707106781,r=0):(r=Math.sqrt(P),n=E/r,i=A/r),this.set(n,i,r,t),this}let x=Math.sqrt((_-m)*(_-m)+(u-y)*(u-y)+(d-h)*(d-h));return Math.abs(x)<.001&&(x=1),this.x=(_-m)/x,this.y=(u-y)/x,this.z=(d-h)/x,this.w=Math.acos((c+f+p-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Wt(this.x,e.x,t.x),this.y=Wt(this.y,e.y,t.y),this.z=Wt(this.z,e.z,t.z),this.w=Wt(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=Wt(this.x,e,t),this.y=Wt(this.y,e,t),this.z=Wt(this.z,e,t),this.w=Wt(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Wt(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Lc=class extends Ui{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Bn,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new an(0,0,e,t),this.scissorTest=!1,this.viewport=new an(0,0,e,t),this.textures=[];let i=n.count;for(let r=0;r<i;r++)this.textures[r]=new Ln({width:e,height:t,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:Bn,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let i=0,r=this.textures.length;i<r;i++)this.textures[i].image.width=e,this.textures[i].image.height=t,this.textures[i].image.depth=n,this.textures[i].isData3DTexture!==!0&&(this.textures[i].isArrayTexture=this.textures[i].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let i=Object.assign({},e.textures[t].image);this.textures[t].source=new _o(i)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null)if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture;else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},vn=class extends Lc{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},wa=class extends Ln{constructor(e=null,t=1,n=1,i=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=yn,this.minFilter=yn,this.wrapR=mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}};var Nc=class extends Ln{constructor(e=null,t=1,n=1,i=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:i},this.magFilter=yn,this.minFilter=yn,this.wrapR=mi,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}};var At=class s{static{this.prototype.isMatrix4=!0}constructor(e,t,n,i,r,o,a,l,c,h,u,d,f,m,y,_){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,i,r,o,a,l,c,h,u,d,f,m,y,_)}set(e,t,n,i,r,o,a,l,c,h,u,d,f,m,y,_){let p=this.elements;return p[0]=e,p[4]=t,p[8]=n,p[12]=i,p[1]=r,p[5]=o,p[9]=a,p[13]=l,p[2]=c,p[6]=h,p[10]=u,p[14]=d,p[3]=f,p[7]=m,p[11]=y,p[15]=_,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new s().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,i=1/qr.setFromMatrixColumn(e,0).length(),r=1/qr.setFromMatrixColumn(e,1).length(),o=1/qr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*i,t[1]=n[1]*i,t[2]=n[2]*i,t[3]=0,t[4]=n[4]*r,t[5]=n[5]*r,t[6]=n[6]*r,t[7]=0,t[8]=n[8]*o,t[9]=n[9]*o,t[10]=n[10]*o,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,i=e.y,r=e.z,o=Math.cos(n),a=Math.sin(n),l=Math.cos(i),c=Math.sin(i),h=Math.cos(r),u=Math.sin(r);if(e.order==="XYZ"){let d=o*h,f=o*u,m=a*h,y=a*u;t[0]=l*h,t[4]=-l*u,t[8]=c,t[1]=f+m*c,t[5]=d-y*c,t[9]=-a*l,t[2]=y-d*c,t[6]=m+f*c,t[10]=o*l}else if(e.order==="YXZ"){let d=l*h,f=l*u,m=c*h,y=c*u;t[0]=d+y*a,t[4]=m*a-f,t[8]=o*c,t[1]=o*u,t[5]=o*h,t[9]=-a,t[2]=f*a-m,t[6]=y+d*a,t[10]=o*l}else if(e.order==="ZXY"){let d=l*h,f=l*u,m=c*h,y=c*u;t[0]=d-y*a,t[4]=-o*u,t[8]=m+f*a,t[1]=f+m*a,t[5]=o*h,t[9]=y-d*a,t[2]=-o*c,t[6]=a,t[10]=o*l}else if(e.order==="ZYX"){let d=o*h,f=o*u,m=a*h,y=a*u;t[0]=l*h,t[4]=m*c-f,t[8]=d*c+y,t[1]=l*u,t[5]=y*c+d,t[9]=f*c-m,t[2]=-c,t[6]=a*l,t[10]=o*l}else if(e.order==="YZX"){let d=o*l,f=o*c,m=a*l,y=a*c;t[0]=l*h,t[4]=y-d*u,t[8]=m*u+f,t[1]=u,t[5]=o*h,t[9]=-a*h,t[2]=-c*h,t[6]=f*u+m,t[10]=d-y*u}else if(e.order==="XZY"){let d=o*l,f=o*c,m=a*l,y=a*c;t[0]=l*h,t[4]=-u,t[8]=c*h,t[1]=d*u+y,t[5]=o*h,t[9]=f*u-m,t[2]=m*u-f,t[6]=a*h,t[10]=y*u+d}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(J_,e,Q_)}lookAt(e,t,n){let i=this.elements;return wi.subVectors(e,t),wi.lengthSq()===0&&(wi.z=1),wi.normalize(),ks.crossVectors(n,wi),ks.lengthSq()===0&&(Math.abs(n.z)===1?wi.x+=1e-4:wi.z+=1e-4,wi.normalize(),ks.crossVectors(n,wi)),ks.normalize(),Yl.crossVectors(wi,ks),i[0]=ks.x,i[4]=Yl.x,i[8]=wi.x,i[1]=ks.y,i[5]=Yl.y,i[9]=wi.y,i[2]=ks.z,i[6]=Yl.z,i[10]=wi.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,i=t.elements,r=this.elements,o=n[0],a=n[4],l=n[8],c=n[12],h=n[1],u=n[5],d=n[9],f=n[13],m=n[2],y=n[6],_=n[10],p=n[14],x=n[3],b=n[7],M=n[11],P=n[15],R=i[0],E=i[4],A=i[8],B=i[12],I=i[1],G=i[5],V=i[9],X=i[13],k=i[2],oe=i[6],re=i[10],K=i[14],Se=i[3],Y=i[7],ge=i[11],Ne=i[15];return r[0]=o*R+a*I+l*k+c*Se,r[4]=o*E+a*G+l*oe+c*Y,r[8]=o*A+a*V+l*re+c*ge,r[12]=o*B+a*X+l*K+c*Ne,r[1]=h*R+u*I+d*k+f*Se,r[5]=h*E+u*G+d*oe+f*Y,r[9]=h*A+u*V+d*re+f*ge,r[13]=h*B+u*X+d*K+f*Ne,r[2]=m*R+y*I+_*k+p*Se,r[6]=m*E+y*G+_*oe+p*Y,r[10]=m*A+y*V+_*re+p*ge,r[14]=m*B+y*X+_*K+p*Ne,r[3]=x*R+b*I+M*k+P*Se,r[7]=x*E+b*G+M*oe+P*Y,r[11]=x*A+b*V+M*re+P*ge,r[15]=x*B+b*X+M*K+P*Ne,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[12],o=e[1],a=e[5],l=e[9],c=e[13],h=e[2],u=e[6],d=e[10],f=e[14],m=e[3],y=e[7],_=e[11],p=e[15],x=l*f-c*d,b=a*f-c*u,M=a*d-l*u,P=o*f-c*h,R=o*d-l*h,E=o*u-a*h;return t*(y*x-_*b+p*M)-n*(m*x-_*P+p*R)+i*(m*b-y*P+p*E)-r*(m*M-y*R+_*E)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],i=e[8],r=e[1],o=e[5],a=e[9],l=e[2],c=e[6],h=e[10];return t*(o*h-a*c)-n*(r*h-a*l)+i*(r*c-o*l)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let i=this.elements;return e.isVector3?(i[12]=e.x,i[13]=e.y,i[14]=e.z):(i[12]=e,i[13]=t,i[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],i=e[2],r=e[3],o=e[4],a=e[5],l=e[6],c=e[7],h=e[8],u=e[9],d=e[10],f=e[11],m=e[12],y=e[13],_=e[14],p=e[15],x=t*a-n*o,b=t*l-i*o,M=t*c-r*o,P=n*l-i*a,R=n*c-r*a,E=i*c-r*l,A=h*y-u*m,B=h*_-d*m,I=h*p-f*m,G=u*_-d*y,V=u*p-f*y,X=d*p-f*_,k=x*X-b*V+M*G+P*I-R*B+E*A;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let oe=1/k;return e[0]=(a*X-l*V+c*G)*oe,e[1]=(i*V-n*X-r*G)*oe,e[2]=(y*E-_*R+p*P)*oe,e[3]=(d*R-u*E-f*P)*oe,e[4]=(l*I-o*X-c*B)*oe,e[5]=(t*X-i*I+r*B)*oe,e[6]=(_*M-m*E-p*b)*oe,e[7]=(h*E-d*M+f*b)*oe,e[8]=(o*V-a*I+c*A)*oe,e[9]=(n*I-t*V-r*A)*oe,e[10]=(m*R-y*M+p*x)*oe,e[11]=(u*M-h*R-f*x)*oe,e[12]=(a*B-o*G-l*A)*oe,e[13]=(t*G-n*B+i*A)*oe,e[14]=(y*b-m*P-_*x)*oe,e[15]=(h*P-u*b+d*x)*oe,this}scale(e){let t=this.elements,n=e.x,i=e.y,r=e.z;return t[0]*=n,t[4]*=i,t[8]*=r,t[1]*=n,t[5]*=i,t[9]*=r,t[2]*=n,t[6]*=i,t[10]*=r,t[3]*=n,t[7]*=i,t[11]*=r,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],i=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,i))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),i=Math.sin(t),r=1-n,o=e.x,a=e.y,l=e.z,c=r*o,h=r*a;return this.set(c*o+n,c*a-i*l,c*l+i*a,0,c*a+i*l,h*a+n,h*l-i*o,0,c*l-i*a,h*l+i*o,r*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,i,r,o){return this.set(1,n,r,0,e,1,o,0,t,i,1,0,0,0,0,1),this}compose(e,t,n){let i=this.elements,r=t._x,o=t._y,a=t._z,l=t._w,c=r+r,h=o+o,u=a+a,d=r*c,f=r*h,m=r*u,y=o*h,_=o*u,p=a*u,x=l*c,b=l*h,M=l*u,P=n.x,R=n.y,E=n.z;return i[0]=(1-(y+p))*P,i[1]=(f+M)*P,i[2]=(m-b)*P,i[3]=0,i[4]=(f-M)*R,i[5]=(1-(d+p))*R,i[6]=(_+x)*R,i[7]=0,i[8]=(m+b)*E,i[9]=(_-x)*E,i[10]=(1-(d+y))*E,i[11]=0,i[12]=e.x,i[13]=e.y,i[14]=e.z,i[15]=1,this}decompose(e,t,n){let i=this.elements;e.x=i[12],e.y=i[13],e.z=i[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),t.identity(),this;let o=qr.set(i[0],i[1],i[2]).length(),a=qr.set(i[4],i[5],i[6]).length(),l=qr.set(i[8],i[9],i[10]).length();r<0&&(o=-o),Xi.copy(this);let c=1/o,h=1/a,u=1/l;return Xi.elements[0]*=c,Xi.elements[1]*=c,Xi.elements[2]*=c,Xi.elements[4]*=h,Xi.elements[5]*=h,Xi.elements[6]*=h,Xi.elements[8]*=u,Xi.elements[9]*=u,Xi.elements[10]*=u,t.setFromRotationMatrix(Xi),n.x=o,n.y=a,n.z=l,this}makePerspective(e,t,n,i,r,o,a=Ni,l=!1){let c=this.elements,h=2*r/(t-e),u=2*r/(n-i),d=(t+e)/(t-e),f=(n+i)/(n-i),m,y;if(l)m=r/(o-r),y=o*r/(o-r);else if(a===Ni)m=-(o+r)/(o-r),y=-2*o*r/(o-r);else if(a===po)m=-o/(o-r),y=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,i,r,o,a=Ni,l=!1){let c=this.elements,h=2/(t-e),u=2/(n-i),d=-(t+e)/(t-e),f=-(n+i)/(n-i),m,y;if(l)m=1/(o-r),y=o/(o-r);else if(a===Ni)m=-2/(o-r),y=-(o+r)/(o-r);else if(a===po)m=-1/(o-r),y=-r/(o-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=h,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=m,c[14]=y,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let i=0;i<16;i++)if(t[i]!==n[i])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},qr=new O,Xi=new At,J_=new O(0,0,0),Q_=new O(1,1,1),ks=new O,Yl=new O,wi=new O,Pp=new At,Ip=new _n,Oi=class s{constructor(e=0,t=0,n=0,i=s.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,i=this._order){return this._x=e,this._y=t,this._z=n,this._order=i,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let i=e.elements,r=i[0],o=i[4],a=i[8],l=i[1],c=i[5],h=i[9],u=i[2],d=i[6],f=i[10];switch(t){case"XYZ":this._y=Math.asin(Wt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,f),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(d,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Wt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,f),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(Wt(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-o,c)):(this._y=0,this._z=Math.atan2(l,r));break;case"ZYX":this._y=Math.asin(-Wt(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(l,r)):(this._x=0,this._z=Math.atan2(-o,c));break;case"YZX":this._z=Math.asin(Wt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,f));break;case"XZY":this._z=Math.asin(-Wt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,f),this._y=0);break;default:Ct("Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return Pp.makeRotationFromQuaternion(e),this.setFromRotationMatrix(Pp,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return Ip.setFromEuler(this),this.setFromQuaternion(Ip,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Oi.DEFAULT_ORDER="XYZ";var yo=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return(this.mask&(1<<e|0))!==0}},ey=0,Dp=new O,Yr=new _n,ps=new At,Kl=new O,oa=new O,ty=new O,ny=new _n,Lp=new O(1,0,0),Np=new O(0,1,0),Up=new O(0,0,1),Op={type:"added"},iy={type:"removed"},Kr={type:"childadded",child:null},Lu={type:"childremoved",child:null},tn=class s extends Ui{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:ey++}),this.uuid=Ji(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=s.DEFAULT_UP.clone();let e=new O,t=new Oi,n=new _n,i=new O(1,1,1);function r(){n.setFromEuler(t,!1)}function o(){t.setFromQuaternion(n,void 0,!1)}t._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new At},normalMatrix:{value:new zt}}),this.matrix=new At,this.matrixWorld=new At,this.matrixAutoUpdate=s.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=s.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new yo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return Yr.setFromAxisAngle(e,t),this.quaternion.multiply(Yr),this}rotateOnWorldAxis(e,t){return Yr.setFromAxisAngle(e,t),this.quaternion.premultiply(Yr),this}rotateX(e){return this.rotateOnAxis(Lp,e)}rotateY(e){return this.rotateOnAxis(Np,e)}rotateZ(e){return this.rotateOnAxis(Up,e)}translateOnAxis(e,t){return Dp.copy(e).applyQuaternion(this.quaternion),this.position.add(Dp.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(Lp,e)}translateY(e){return this.translateOnAxis(Np,e)}translateZ(e){return this.translateOnAxis(Up,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(ps.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Kl.copy(e):Kl.set(e,t,n);let i=this.parent;this.updateWorldMatrix(!0,!1),oa.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?ps.lookAt(oa,Kl,this.up):ps.lookAt(Kl,oa,this.up),this.quaternion.setFromRotationMatrix(ps),i&&(ps.extractRotation(i.matrixWorld),Yr.setFromRotationMatrix(ps),this.quaternion.premultiply(Yr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(Ht("Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Op),Kr.child=e,this.dispatchEvent(Kr),Kr.child=null):Ht("Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(iy),Lu.child=e,this.dispatchEvent(Lu),Lu.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),ps.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),ps.multiply(e.parent.matrixWorld)),e.applyMatrix4(ps),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Op),Kr.child=e,this.dispatchEvent(Kr),Kr.child=null,this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,i=this.children.length;n<i;n++){let o=this.children[n].getObjectByProperty(e,t);if(o!==void 0)return o}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let i=this.children;for(let r=0,o=i.length;r<o;r++)i[r].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(oa,e,ty),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(oa,ny,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,i=e.z,r=this.matrix.elements;r[12]+=t-r[0]*t-r[4]*n-r[8]*i,r[13]+=n-r[1]*t-r[5]*n-r[9]*i,r[14]+=i-r[2]*t-r[6]*n-r[10]*i}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,i=t.length;n<i;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let i=this.parent;if(e===!0&&i!==null&&i.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let r=this.children;for(let o=0,a=r.length;o<a;o++)r[o].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let i={};i.uuid=this.uuid,i.type=this.type,i.name=this.name,i.castShadow=this.castShadow,i.receiveShadow=this.receiveShadow,i.visible=this.visible,i.frustumCulled=this.frustumCulled,i.renderOrder=this.renderOrder,i.static=this.static,i.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(i.userData=this.userData),i.layers=this.layers.mask,i.matrix=this.matrix.toArray(),i.up=this.up.toArray(),this.pivot!==null&&(i.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(i.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(i.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(i.type="InstancedMesh",i.count=this.count,i.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(i.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(i.type="BatchedMesh",i.perObjectFrustumCulled=this.perObjectFrustumCulled,i.sortObjects=this.sortObjects,i.drawRanges=this._drawRanges,i.reservedRanges=this._reservedRanges,i.geometryInfo=this._geometryInfo.map(a=>({...a,boundingBox:a.boundingBox?a.boundingBox.toJSON():void 0,boundingSphere:a.boundingSphere?a.boundingSphere.toJSON():void 0})),i.instanceInfo=this._instanceInfo.map(a=>({...a})),i.availableInstanceIds=this._availableInstanceIds.slice(),i.availableGeometryIds=this._availableGeometryIds.slice(),i.nextIndexStart=this._nextIndexStart,i.nextVertexStart=this._nextVertexStart,i.geometryCount=this._geometryCount,i.maxInstanceCount=this._maxInstanceCount,i.maxVertexCount=this._maxVertexCount,i.maxIndexCount=this._maxIndexCount,i.geometryInitialized=this._geometryInitialized,i.matricesTexture=this._matricesTexture.toJSON(e),i.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(i.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(i.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(i.boundingBox=this.boundingBox.toJSON()));function r(a,l){return a[l.uuid]===void 0&&(a[l.uuid]=l.toJSON(e)),l.uuid}if(this.isScene)this.background&&(this.background.isColor?i.background=this.background.toJSON():this.background.isTexture&&(i.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(i.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){i.geometry=r(e.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let l=a.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let u=l[c];r(e.shapes,u)}else r(e.shapes,l)}}if(this.isSkinnedMesh&&(i.bindMode=this.bindMode,i.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(e.skeletons,this.skeleton),i.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let l=0,c=this.material.length;l<c;l++)a.push(r(e.materials,this.material[l]));i.material=a}else i.material=r(e.materials,this.material);if(this.children.length>0){i.children=[];for(let a=0;a<this.children.length;a++)i.children.push(this.children[a].toJSON(e).object)}if(this.animations.length>0){i.animations=[];for(let a=0;a<this.animations.length;a++){let l=this.animations[a];i.animations.push(r(e.animations,l))}}if(t){let a=o(e.geometries),l=o(e.materials),c=o(e.textures),h=o(e.images),u=o(e.shapes),d=o(e.skeletons),f=o(e.animations),m=o(e.nodes);a.length>0&&(n.geometries=a),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),d.length>0&&(n.skeletons=d),f.length>0&&(n.animations=f),m.length>0&&(n.nodes=m)}return n.object=i,n;function o(a){let l=[];for(let c in a){let h=a[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot!==null?e.pivot.clone():null,this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let i=e.children[n];this.add(i.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};tn.DEFAULT_UP=new O(0,1,0);tn.DEFAULT_MATRIX_AUTO_UPDATE=!0;tn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Ke=class extends tn{constructor(){super(),this.isGroup=!0,this.type="Group"}},sy={type:"move"},xo=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ke,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ke,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ke,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let i=null,r=null,o=null,a=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){o=!0;for(let y of e.hand.values()){let _=t.getJointPose(y,n),p=this._getHandJoint(c,y);_!==null&&(p.matrix.fromArray(_.transform.matrix),p.matrix.decompose(p.position,p.quaternion,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=_.radius),p.visible=_!==null}let h=c.joints["index-finger-tip"],u=c.joints["thumb-tip"],d=h.position.distanceTo(u.position),f=.02,m=.005;c.inputState.pinching&&d>f+m?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&d<=f-m&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(r=t.getPose(e.gripSpace,n),r!==null&&(l.matrix.fromArray(r.transform.matrix),l.matrix.decompose(l.position,l.quaternion,l.scale),l.matrixWorldNeedsUpdate=!0,r.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(r.linearVelocity)):l.hasLinearVelocity=!1,r.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(r.angularVelocity)):l.hasAngularVelocity=!1,l.eventsEnabled&&l.dispatchEvent({type:"gripUpdated",data:e,target:this})));a!==null&&(i=t.getPose(e.targetRaySpace,n),i===null&&r!==null&&(i=r),i!==null&&(a.matrix.fromArray(i.transform.matrix),a.matrix.decompose(a.position,a.quaternion,a.scale),a.matrixWorldNeedsUpdate=!0,i.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(i.linearVelocity)):a.hasLinearVelocity=!1,i.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(i.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(sy)))}return a!==null&&(a.visible=i!==null),l!==null&&(l.visible=r!==null),c!==null&&(c.visible=o!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new Ke;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},nm={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Bs={h:0,s:0,l:0},jl={h:0,s:0,l:0};function Nu(s,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?s+(e-s)*6*t:t<1/2?e:t<2/3?s+(e-s)*6*(2/3-t):s}var it=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let i=e;i&&i.isColor?this.copy(i):typeof i=="number"?this.setHex(i):typeof i=="string"&&this.setStyle(i)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=rn){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,qt.colorSpaceToWorking(this,t),this}setRGB(e,t,n,i=qt.workingColorSpace){return this.r=e,this.g=t,this.b=n,qt.colorSpaceToWorking(this,i),this}setHSL(e,t,n,i=qt.workingColorSpace){if(e=Ud(e,1),t=Wt(t,0,1),n=Wt(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,o=2*n-r;this.r=Nu(o,r,e+1/3),this.g=Nu(o,r,e),this.b=Nu(o,r,e-1/3)}return qt.colorSpaceToWorking(this,i),this}setStyle(e,t=rn){function n(r){r!==void 0&&parseFloat(r)<1&&Ct("Color: Alpha component of "+e+" will be ignored.")}let i;if(i=/^(\w+)\(([^\)]*)\)/.exec(e)){let r,o=i[1],a=i[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,t);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,t);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,t);break;default:Ct("Color: Unknown color model "+e)}}else if(i=/^\#([A-Fa-f\d]+)$/.exec(e)){let r=i[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,t);if(o===6)return this.setHex(parseInt(r,16),t);Ct("Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=rn){let n=nm[e.toLowerCase()];return n!==void 0?this.setHex(n,t):Ct("Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=bs(e.r),this.g=bs(e.g),this.b=bs(e.b),this}copyLinearToSRGB(e){return this.r=co(e.r),this.g=co(e.g),this.b=co(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=rn){return qt.workingToColorSpace(si.copy(this),e),Math.round(Wt(si.r*255,0,255))*65536+Math.round(Wt(si.g*255,0,255))*256+Math.round(Wt(si.b*255,0,255))}getHexString(e=rn){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=qt.workingColorSpace){qt.workingToColorSpace(si.copy(this),t);let n=si.r,i=si.g,r=si.b,o=Math.max(n,i,r),a=Math.min(n,i,r),l,c,h=(a+o)/2;if(a===o)l=0,c=0;else{let u=o-a;switch(c=h<=.5?u/(o+a):u/(2-o-a),o){case n:l=(i-r)/u+(i<r?6:0);break;case i:l=(r-n)/u+2;break;case r:l=(n-i)/u+4;break}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=qt.workingColorSpace){return qt.workingToColorSpace(si.copy(this),t),e.r=si.r,e.g=si.g,e.b=si.b,e}getStyle(e=rn){qt.workingToColorSpace(si.copy(this),e);let t=si.r,n=si.g,i=si.b;return e!==rn?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${i.toFixed(3)})`:`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(i*255)})`}offsetHSL(e,t,n){return this.getHSL(Bs),this.setHSL(Bs.h+e,Bs.s+t,Bs.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Bs),e.getHSL(jl);let n=va(Bs.h,jl.h,t),i=va(Bs.s,jl.s,t),r=va(Bs.l,jl.l,t);return this.setHSL(n,i,r),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,i=this.b,r=e.elements;return this.r=r[0]*t+r[3]*n+r[6]*i,this.g=r[1]*t+r[4]*n+r[7]*i,this.b=r[2]*t+r[5]*n+r[8]*i,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},si=new it;it.NAMES=nm;var xr=class extends tn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Oi,this.environmentIntensity=1,this.environmentRotation=new Oi,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background!==null?e.background.clone():null,this.environment=e.environment!==null?e.environment.clone():null,this.fog=e.fog!==null?e.fog.clone():null,this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial!==null?e.overrideMaterial.clone():null,this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},qi=new O,ms=new O,Uu=new O,gs=new O,jr=new O,$r=new O,Hp=new O,Ou=new O,Hu=new O,Fu=new O,ku=new an,Bu=new an,zu=new an,vs=class s{constructor(e=new O,t=new O,n=new O){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,i){i.subVectors(n,t),qi.subVectors(e,t),i.cross(qi);let r=i.lengthSq();return r>0?i.multiplyScalar(1/Math.sqrt(r)):i.set(0,0,0)}static getBarycoord(e,t,n,i,r){qi.subVectors(i,t),ms.subVectors(n,t),Uu.subVectors(e,t);let o=qi.dot(qi),a=qi.dot(ms),l=qi.dot(Uu),c=ms.dot(ms),h=ms.dot(Uu),u=o*c-a*a;if(u===0)return r.set(0,0,0),null;let d=1/u,f=(c*l-a*h)*d,m=(o*h-a*l)*d;return r.set(1-f-m,m,f)}static containsPoint(e,t,n,i){return this.getBarycoord(e,t,n,i,gs)===null?!1:gs.x>=0&&gs.y>=0&&gs.x+gs.y<=1}static getInterpolation(e,t,n,i,r,o,a,l){return this.getBarycoord(e,t,n,i,gs)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(r,gs.x),l.addScaledVector(o,gs.y),l.addScaledVector(a,gs.z),l)}static getInterpolatedAttribute(e,t,n,i,r,o){return ku.setScalar(0),Bu.setScalar(0),zu.setScalar(0),ku.fromBufferAttribute(e,t),Bu.fromBufferAttribute(e,n),zu.fromBufferAttribute(e,i),o.setScalar(0),o.addScaledVector(ku,r.x),o.addScaledVector(Bu,r.y),o.addScaledVector(zu,r.z),o}static isFrontFacing(e,t,n,i){return qi.subVectors(n,t),ms.subVectors(e,t),qi.cross(ms).dot(i)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,i){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[i]),this}setFromAttributeAndIndices(e,t,n,i){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,i),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return qi.subVectors(this.c,this.b),ms.subVectors(this.a,this.b),qi.cross(ms).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return s.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return s.getBarycoord(e,this.a,this.b,this.c,t)}getInterpolation(e,t,n,i,r){return s.getInterpolation(e,this.a,this.b,this.c,t,n,i,r)}containsPoint(e){return s.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return s.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,i=this.b,r=this.c,o,a;jr.subVectors(i,n),$r.subVectors(r,n),Ou.subVectors(e,n);let l=jr.dot(Ou),c=$r.dot(Ou);if(l<=0&&c<=0)return t.copy(n);Hu.subVectors(e,i);let h=jr.dot(Hu),u=$r.dot(Hu);if(h>=0&&u<=h)return t.copy(i);let d=l*u-h*c;if(d<=0&&l>=0&&h<=0&&l-h>0)return o=l/(l-h),t.copy(n).addScaledVector(jr,o);Fu.subVectors(e,r);let f=jr.dot(Fu),m=$r.dot(Fu);if(m>=0&&f<=m)return t.copy(r);let y=f*c-l*m;if(y<=0&&c>=0&&m<=0)return a=c/(c-m),t.copy(n).addScaledVector($r,a);let _=h*m-f*u;if(_<=0&&u-h>=0&&f-m>=0)return Hp.subVectors(r,i),a=(u-h)/(u-h+(f-m)),t.copy(i).addScaledVector(Hp,a);let p=1/(_+y+d);return o=y*p,a=d*p,t.copy(n).addScaledVector(jr,o).addScaledVector($r,a)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Sn=class{constructor(e=new O(1/0,1/0,1/0),t=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(Yi.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(Yi.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=Yi.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute("position");if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let o=0,a=r.count;o<a;o++)e.isMesh===!0?e.getVertexPosition(o,Yi):Yi.fromBufferAttribute(r,o),Yi.applyMatrix4(e.matrixWorld),this.expandByPoint(Yi);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),$l.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),$l.copy(n.boundingBox)),$l.applyMatrix4(e.matrixWorld),this.union($l)}let i=e.children;for(let r=0,o=i.length;r<o;r++)this.expandByObject(i[r],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,Yi),Yi.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(aa),Zl.subVectors(this.max,aa),Zr.subVectors(e.a,aa),Jr.subVectors(e.b,aa),Qr.subVectors(e.c,aa),zs.subVectors(Jr,Zr),Gs.subVectors(Qr,Jr),cr.subVectors(Zr,Qr);let t=[0,-zs.z,zs.y,0,-Gs.z,Gs.y,0,-cr.z,cr.y,zs.z,0,-zs.x,Gs.z,0,-Gs.x,cr.z,0,-cr.x,-zs.y,zs.x,0,-Gs.y,Gs.x,0,-cr.y,cr.x,0];return!Gu(t,Zr,Jr,Qr,Zl)||(t=[1,0,0,0,1,0,0,0,1],!Gu(t,Zr,Jr,Qr,Zl))?!1:(Jl.crossVectors(zs,Gs),t=[Jl.x,Jl.y,Jl.z],Gu(t,Zr,Jr,Qr,Zl))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,Yi).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(Yi).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()?this:(_s[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),_s[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),_s[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),_s[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),_s[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),_s[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),_s[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),_s[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(_s),this)}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},_s=[new O,new O,new O,new O,new O,new O,new O,new O],Yi=new O,$l=new Sn,Zr=new O,Jr=new O,Qr=new O,zs=new O,Gs=new O,cr=new O,aa=new O,Zl=new O,Jl=new O,hr=new O;function Gu(s,e,t,n,i){for(let r=0,o=s.length-3;r<=o;r+=3){hr.fromArray(s,r);let a=i.x*Math.abs(hr.x)+i.y*Math.abs(hr.y)+i.z*Math.abs(hr.z),l=e.dot(hr),c=t.dot(hr),h=n.dot(hr);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>a)return!1}return!0}var On=new O,Ql=new Ae,ry=0,ei=class extends Ui{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:ry++}),this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=Ld,this.updateRanges=[],this.gpuType=Pi,this.version=0,this._normalizationScale=e!==void 0?Bh(e):void 0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let i=0,r=this.itemSize;i<r;i++)this.array[e+i]=t.array[n+i];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)Ql.fromBufferAttribute(this,t),Ql.applyMatrix3(e),this.setXY(t,Ql.x,Ql.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)On.fromBufferAttribute(this,t),On.applyMatrix3(e),this.setXYZ(t,On.x,On.y,On.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)On.fromBufferAttribute(this,t),On.applyMatrix4(e),this.setXYZ(t,On.x,On.y,On.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)On.fromBufferAttribute(this,t),On.applyNormalMatrix(e),this.setXYZ(t,On.x,On.y,On.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)On.fromBufferAttribute(this,t),On.transformDirection(e),this.setXYZ(t,On.x,On.y,On.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=i,this.array[e+3]=r,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Hd(e,this.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Fd(e,this.array)}};var Aa=class extends ei{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Ra=class extends ei{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var It=class extends ei{constructor(e,t,n){super(new Float32Array(e),t,n)}},oy=new Sn,la=new O,Vu=new O,gi=class{constructor(e=new O,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):oy.setFromPoints(e).getCenter(n);let i=0;for(let r=0,o=e.length;r<o;r++)i=Math.max(i,n.distanceToSquared(e[r]));return this.radius=Math.sqrt(i),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;la.subVectors(e,this.center);let t=la.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),i=(n-this.radius)*.5;this.center.addScaledVector(la,i/n),this.radius+=i}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Vu.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(la.copy(e.center).add(Vu)),this.expandByPoint(la.copy(e.center).sub(Vu))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},ay=0,Li=new At,Wu=new tn,eo=new O,Ai=new Sn,ca=new Sn,$n=new O,nn=class s extends Ui{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ay++}),this.uuid=Ji(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(D_(e)?Ra:Aa)(e,1):this.index=e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new zt().getNormalMatrix(e);n.applyNormalMatrix(r),n.needsUpdate=!0}let i=this.attributes.tangent;return i!==void 0&&(i.transformDirection(e),i.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Li.makeRotationFromQuaternion(e),this.applyMatrix4(Li),this}rotateX(e){return Li.makeRotationX(e),this.applyMatrix4(Li),this}rotateY(e){return Li.makeRotationY(e),this.applyMatrix4(Li),this}rotateZ(e){return Li.makeRotationZ(e),this.applyMatrix4(Li),this}translate(e,t,n){return Li.makeTranslation(e,t,n),this.applyMatrix4(Li),this}scale(e,t,n){return Li.makeScale(e,t,n),this.applyMatrix4(Li),this}lookAt(e){return Wu.lookAt(e),Wu.updateMatrix(),this.applyMatrix4(Wu.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(eo).negate(),this.translate(eo.x,eo.y,eo.z),this}setFromPoints(e){let t=this.getAttribute("position");if(t===void 0){let n=[];for(let i=0,r=e.length;i<r;i++){let o=e[i];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new It(n,3))}else{let n=Math.min(e.length,t.count);for(let i=0;i<n;i++){let r=e[i];t.setXYZ(i,r.x,r.y,r.z||0)}e.length>t.count&&Ct("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Sn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ht("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,i=t.length;n<i;n++){let r=t[n];Ai.setFromBufferAttribute(r),this.morphTargetsRelative?($n.addVectors(this.boundingBox.min,Ai.min),this.boundingBox.expandByPoint($n),$n.addVectors(this.boundingBox.max,Ai.max),this.boundingBox.expandByPoint($n)):(this.boundingBox.expandByPoint(Ai.min),this.boundingBox.expandByPoint(Ai.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ht('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new gi);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute){Ht("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(e){let n=this.boundingSphere.center;if(Ai.setFromBufferAttribute(e),t)for(let r=0,o=t.length;r<o;r++){let a=t[r];ca.setFromBufferAttribute(a),this.morphTargetsRelative?($n.addVectors(Ai.min,ca.min),Ai.expandByPoint($n),$n.addVectors(Ai.max,ca.max),Ai.expandByPoint($n)):(Ai.expandByPoint(ca.min),Ai.expandByPoint(ca.max))}Ai.getCenter(n);let i=0;for(let r=0,o=e.count;r<o;r++)$n.fromBufferAttribute(e,r),i=Math.max(i,n.distanceToSquared($n));if(t)for(let r=0,o=t.length;r<o;r++){let a=t[r],l=this.morphTargetsRelative;for(let c=0,h=a.count;c<h;c++)$n.fromBufferAttribute(a,c),l&&(eo.fromBufferAttribute(e,c),$n.add(eo)),i=Math.max(i,n.distanceToSquared($n))}this.boundingSphere.radius=Math.sqrt(i),isNaN(this.boundingSphere.radius)&&Ht('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){Ht("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=t.position,i=t.normal,r=t.uv,o=this.getAttribute("tangent");(o===void 0||o.count!==n.count)&&(o=new ei(new Float32Array(4*n.count),4),this.setAttribute("tangent",o));let a=[],l=[],c=new Uint8Array(n.count);for(let B=0;B<n.count;B++)a[B]=new O,l[B]=new O;let h=new O,u=new O,d=new O,f=new Ae,m=new Ae,y=new Ae,_=new O,p=new O;function x(B,I,G){c[B]=c[I]=c[G]=1,h.fromBufferAttribute(n,B),u.fromBufferAttribute(n,I),d.fromBufferAttribute(n,G),f.fromBufferAttribute(r,B),m.fromBufferAttribute(r,I),y.fromBufferAttribute(r,G),u.sub(h),d.sub(h),m.sub(f),y.sub(f);let V=1/(m.x*y.y-y.x*m.y);isFinite(V)&&(_.copy(u).multiplyScalar(y.y).addScaledVector(d,-m.y).multiplyScalar(V),p.copy(d).multiplyScalar(m.x).addScaledVector(u,-y.x).multiplyScalar(V),a[B].add(_),a[I].add(_),a[G].add(_),l[B].add(p),l[I].add(p),l[G].add(p))}let b=this.groups;b.length===0&&(b=[{start:0,count:e.count}]);for(let B=0,I=b.length;B<I;++B){let G=b[B],V=G.start,X=G.count;for(let k=V,oe=V+X;k<oe;k+=3)x(e.getX(k+0),e.getX(k+1),e.getX(k+2))}let M=new O,P=new O,R=new O,E=new O;function A(B){R.fromBufferAttribute(i,B),E.copy(R);let I=a[B];M.copy(I),M.sub(R.multiplyScalar(R.dot(I))).normalize(),P.crossVectors(E,I);let V=P.dot(l[B])<0?-1:1;o.setXYZW(B,M.x,M.y,M.z,V)}for(let B=0,I=n.count;B<I;++B)c[B]&&A(B);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==t.count)n=new ei(new Float32Array(t.count*3),3),this.setAttribute("normal",n);else for(let d=0,f=n.count;d<f;d++)n.setXYZ(d,0,0,0);let i=new O,r=new O,o=new O,a=new O,l=new O,c=new O,h=new O,u=new O;if(e)for(let d=0,f=e.count;d<f;d+=3){let m=e.getX(d+0),y=e.getX(d+1),_=e.getX(d+2);i.fromBufferAttribute(t,m),r.fromBufferAttribute(t,y),o.fromBufferAttribute(t,_),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),a.fromBufferAttribute(n,m),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,_),a.add(h),l.add(h),c.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(_,c.x,c.y,c.z)}else for(let d=0,f=t.count;d<f;d+=3)i.fromBufferAttribute(t,d+0),r.fromBufferAttribute(t,d+1),o.fromBufferAttribute(t,d+2),h.subVectors(o,r),u.subVectors(i,r),h.cross(u),n.setXYZ(d+0,h.x,h.y,h.z),n.setXYZ(d+1,h.x,h.y,h.z),n.setXYZ(d+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)$n.fromBufferAttribute(e,t),$n.normalize(),e.setXYZ(t,$n.x,$n.y,$n.z)}toNonIndexed(){function e(a,l){let c=a.array,h=a.itemSize,u=a.normalized,d=new c.constructor(l.length*h),f=0,m=0;for(let y=0,_=l.length;y<_;y++){a.isInterleavedBufferAttribute?f=l[y]*a.data.stride+a.offset:f=l[y]*h;for(let p=0;p<h;p++)d[m++]=c[f++]}return new ei(d,h,u)}if(this.index===null)return Ct("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new s,n=this.index.array,i=this.attributes;for(let a in i){let l=i[a],c=e(l,n);t.setAttribute(a,c)}let r=this.morphAttributes;for(let a in r){let l=[],c=r[a];for(let h=0,u=c.length;h<u;h++){let d=c[h],f=e(d,n);l.push(f)}t.morphAttributes[a]=l}t.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,l=o.length;a<l;a++){let c=o[a];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let i={},r=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let u=0,d=c.length;u<d;u++){let f=c[u];h.push(f.toJSON(e.data))}h.length>0&&(i[l]=h,r=!0)}r&&(e.data.morphAttributes=i,e.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(e.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(e.data.boundingSphere=a.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let i=e.attributes;for(let c in i){let h=i[c];this.setAttribute(c,h.clone(t))}let r=e.morphAttributes;for(let c in r){let h=[],u=r[c];for(let d=0,f=u.length;d<f;d++)h.push(u[d].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let o=e.groups;for(let c=0,h=o.length;c<h;c++){let u=o[c];this.addGroup(u.start,u.count,u.materialIndex)}let a=e.boundingBox;a!==null&&(this.boundingBox=a.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}},vr=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=Ld,this.updateRanges=[],this.version=0,this.uuid=Ji()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let i=0,r=this.stride;i<r;i++)this.array[e+i]=t.array[n+i];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Fp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),i=new this.constructor(n,this.stride);return i.setUsage(this.usage),i}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=Fp(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function Fp(s){return s.buffer._uuid===void 0&&(s.buffer._uuid=Ji()),s.byteOffset===0&&s.byteLength===s.buffer.byteLength?s.buffer._uuid:s.buffer._uuid+":"+s.byteOffset+":"+s.byteLength}var ai=new O,Xs=class s{constructor(e,t,n,i=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=i,this._normalizationScale=e!==void 0?Bh(e.array):void 0}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)ai.fromBufferAttribute(this,t),ai.applyMatrix4(e),this.setXYZ(t,ai.x,ai.y,ai.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ai.fromBufferAttribute(this,t),ai.applyNormalMatrix(e),this.setXYZ(t,ai.x,ai.y,ai.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ai.fromBufferAttribute(this,t),ai.transformDirection(e),this.setXYZ(t,ai.x,ai.y,ai.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this}setXYZW(e,t,n,i,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),i=this._normalize(i),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=i,this.data.array[e+3]=r,this}clone(e){if(e===void 0){Ta("InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return new ei(new this.array.constructor(t),this.itemSize,this.normalized)}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new s(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){Ta("InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let i=n*this.data.stride+this.offset;for(let r=0;r<this.itemSize;r++)t.push(this.data.array[i+r])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}else return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t!==void 0?Math.max(e/t,-1):Hd(e,this.data.array)}_normalize(e){let t=this._normalizationScale;return t!==void 0?Math.round(e*t):Fd(e,this.data.array)}},Xu=new O,ly=new O,cy=new zt,li=class{constructor(e=new O(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,i){return this.normal.set(e,t,n),this.constant=i,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let i=Xu.subVectors(n,t).cross(ly.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(i,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let i=e.delta(Xu),r=this.normal.dot(i);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let o=-(e.start.dot(this.normal)+this.constant)/r;return n===!0&&(o<0||o>1)?null:t.copy(e.start).addScaledVector(i,o)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||cy.getNormalMatrix(e),i=this.coplanarPoint(Xu).applyMatrix4(e),r=this.normal.applyMatrix3(n).normalize();return this.constant=-i.dot(r),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},hy=0,ti=class extends Ui{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:hy++}),this.uuid=Ji(),this.name="",this.type="Material",this.blending=Qs,this.side=Fi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=vd,this.blendDst=bd,this.blendEquation=ki,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new it(0,0,0),this.blendAlpha=0,this.depthFunc=uo,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=q0,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ec,this.stencilZFail=Ec,this.stencilZPass=Ec,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){Ct(`Material: parameter '${t}' has value of undefined.`);continue}let i=this[t];if(i===void 0){Ct(`Material: '${t}' is not a property of THREE.${this.type}.`);continue}i&&i.isColor?i.set(n):i&&i.isVector2&&n&&n.isVector2||i&&i.isEuler&&n&&n.isEuler||i&&i.isVector3&&n&&n.isVector3?i.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function i(r){let o=[];for(let a in r){let l=r[a];delete l.metadata,o.push(l)}return o}if(t){let r=i(e.textures),o=i(e.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new it().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(n=>new li().fromJSON(n))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(typeof e.vertexColors=="number"?this.vertexColors=e.vertexColors>0:this.vertexColors=e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let n=e.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new Ae().fromArray(n)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new Ae().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let i=t.length;n=new Array(i);for(let r=0;r!==i;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},hi=class extends ti{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new it(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},to,ha=new O,no=new O,io=new O,so=new Ae,ua=new Ae,im=new At,ec=new O,da=new O,tc=new O,kp=new Ae,qu=new Ae,Bp=new Ae,_i=class extends tn{constructor(e=new hi){if(super(),this.isSprite=!0,this.type="Sprite",to===void 0){to=new nn;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new vr(t,5);to.setIndex([0,1,2,0,2,3]),to.setAttribute("position",new Xs(n,3,0,!1)),to.setAttribute("uv",new Xs(n,2,3,!1))}this.geometry=to,this.material=e,this.center=new Ae(.5,.5),this.count=1}intersectsFrustum(e){return e.intersectsSprite(this)}raycast(e,t){e.camera===null&&Ht('Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),no.setFromMatrixScale(this.matrixWorld),im.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),io.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&no.multiplyScalar(-io.z);let n=this.material.rotation,i,r;n!==0&&(r=Math.cos(n),i=Math.sin(n));let o=this.center;nc(ec.set(-.5,-.5,0),io,o,no,i,r),nc(da.set(.5,-.5,0),io,o,no,i,r),nc(tc.set(.5,.5,0),io,o,no,i,r),kp.set(0,0),qu.set(1,0),Bp.set(1,1);let a=e.ray.intersectTriangle(ec,da,tc,!1,ha);if(a===null&&(nc(da.set(-.5,.5,0),io,o,no,i,r),qu.set(0,1),a=e.ray.intersectTriangle(ec,tc,da,!1,ha),a===null))return;let l=e.ray.origin.distanceTo(ha);l<e.near||l>e.far||t.push({distance:l,point:ha.clone(),uv:vs.getInterpolation(ha,ec,da,tc,kp,qu,Bp,new Ae),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}toJSON(e){let t=super.toJSON(e);return t.object.center=this.center.toArray(),t}};function nc(s,e,t,n,i,r){so.subVectors(s,t).addScalar(.5).multiply(n),i!==void 0?(ua.x=r*so.x-i*so.y,ua.y=i*so.x+r*so.y):ua.copy(so),s.copy(e),s.x+=ua.x,s.y+=ua.y,s.applyMatrix4(im)}var ys=new O,Yu=new O,ic=new O,sc=new O,is=class{constructor(e=new O,t=new O(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,ys)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=ys.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(ys.copy(this.origin).addScaledVector(this.direction,t),ys.distanceToSquared(e))}distanceSqToSegment(e,t,n,i){Yu.copy(e).add(t).multiplyScalar(.5),ic.copy(t).sub(e).normalize(),sc.copy(this.origin).sub(Yu);let r=e.distanceTo(t)*.5,o=-this.direction.dot(ic),a=sc.dot(this.direction),l=-sc.dot(ic),c=sc.lengthSq(),h=Math.abs(1-o*o),u,d,f,m;if(h>0)if(u=o*l-a,d=o*a-l,m=r*h,u>=0)if(d>=-m)if(d<=m){let y=1/h;u*=y,d*=y,f=u*(u+o*d+2*a)+d*(o*u+d+2*l)+c}else d=r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d=-r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;else d<=-m?(u=Math.max(0,-(-o*r+a)),d=u>0?-r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c):d<=m?(u=0,d=Math.min(Math.max(-r,-l),r),f=d*(d+2*l)+c):(u=Math.max(0,-(o*r+a)),d=u>0?r:Math.min(Math.max(-r,-l),r),f=-u*u+d*(d+2*l)+c);else d=o>0?-r:r,u=Math.max(0,-(o*d+a)),f=-u*u+d*(d+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),i&&i.copy(Yu).addScaledVector(ic,d),f}intersectSphere(e,t){if(e.radius<0)return null;ys.subVectors(e.center,this.origin);let n=ys.dot(this.direction),i=ys.dot(ys)-n*n,r=e.radius*e.radius;if(i>r)return null;let o=Math.sqrt(r-i),a=n-o,l=n+o;return l<0?null:a<0?this.at(l,t):this.at(a,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,i,r,o,a,l,c=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,i=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,i=(e.min.x-d.x)*c),h>=0?(r=(e.min.y-d.y)*h,o=(e.max.y-d.y)*h):(r=(e.max.y-d.y)*h,o=(e.min.y-d.y)*h),n>o||r>i||((r>n||isNaN(n))&&(n=r),(o<i||isNaN(i))&&(i=o),u>=0?(a=(e.min.z-d.z)*u,l=(e.max.z-d.z)*u):(a=(e.max.z-d.z)*u,l=(e.min.z-d.z)*u),n>l||a>i)||((a>n||n!==n)&&(n=a),(l<i||i!==i)&&(i=l),i<0)?null:this.at(n>=0?n:i,t)}intersectsBox(e){return this.intersectBox(e,ys)!==null}intersectTriangle(e,t,n,i,r){let o=this.origin,a=this.direction,l=a.x,c=a.y,h=a.z,u=e.x-o.x,d=e.y-o.y,f=e.z-o.z,m=t.x-o.x,y=t.y-o.y,_=t.z-o.z,p=n.x-o.x,x=n.y-o.y,b=n.z-o.z,M=Math.abs(l),P=Math.abs(c),R=Math.abs(h),E,A,B,I,G,V,X,k,oe,re,K,Se;if(M>=P&&M>=R?(B=l,V=u,oe=m,Se=p,l>=0?(E=c,A=h,I=d,G=f,X=y,k=_,re=x,K=b):(E=h,A=c,I=f,G=d,X=_,k=y,re=b,K=x)):P>=R?(B=c,V=d,oe=y,Se=x,c>=0?(E=h,A=l,I=f,G=u,X=_,k=m,re=b,K=p):(E=l,A=h,I=u,G=f,X=m,k=_,re=p,K=b)):(B=h,V=f,oe=_,Se=b,h>=0?(E=l,A=c,I=u,G=d,X=m,k=y,re=p,K=x):(E=c,A=l,I=d,G=u,X=y,k=m,re=x,K=p)),B===0)return null;let Y=E/B,ge=A/B,Ne=1/B,Ze=I-Y*V,dt=G-ge*V,Q=X-Y*oe,Ie=k-ge*oe,qe=re-Y*Se,st=K-ge*Se,De=qe*Ie-st*Q,ie=Ze*st-dt*qe,Ve=Q*dt-Ie*Ze;if(i){if(De<0||ie<0||Ve<0)return null}else if((De<0||ie<0||Ve<0)&&(De>0||ie>0||Ve>0))return null;let Ee=De+ie+Ve;if(Ee===0)return null;let Ue=Ne*(De*V+ie*oe+Ve*Se);return(Ee>0?Ue<0:Ue>0)?null:this.at(Ue/Ee,r)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Jt=class extends ti{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new it(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oi,this.combine=Qc,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},zp=new At,ur=new is,rc=new gi,Gp=new O,oc=new O,ac=new O,lc=new O,Ku=new O,cc=new O,Vp=new O,hc=new O,Xt=class extends tn{constructor(e=new nn,t=new Jt){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,i=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;t.fromBufferAttribute(i,e);let a=this.morphTargetInfluences;if(r&&a){cc.set(0,0,0);for(let l=0,c=r.length;l<c;l++){let h=a[l],u=r[l];h!==0&&(Ku.fromBufferAttribute(u,e),o?cc.addScaledVector(Ku,h):cc.addScaledVector(Ku.sub(t),h))}t.add(cc)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.material,r=this.matrixWorld;i!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),rc.copy(n.boundingSphere),rc.applyMatrix4(r),ur.copy(e.ray).recast(e.near),!(rc.containsPoint(ur.origin)===!1&&(ur.intersectSphere(rc,Gp)===null||ur.origin.distanceToSquared(Gp)>(e.far-e.near)**2))&&(zp.copy(r).invert(),ur.copy(e.ray).applyMatrix4(zp),!(n.boundingBox!==null&&ur.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(e,t,ur)))}_computeIntersections(e,t,n){let i,r=this.geometry,o=this.material,a=r.index,l=r.attributes.position,c=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,d=r.groups,f=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,y=d.length;m<y;m++){let _=d[m],p=o[_.materialIndex],x=Math.max(_.start,f.start),b=Math.min(a.count,Math.min(_.start+_.count,f.start+f.count));for(let M=x,P=b;M<P;M+=3){let R=a.getX(M),E=a.getX(M+1),A=a.getX(M+2);i=uc(this,p,e,n,c,h,u,R,E,A),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=_.materialIndex,t.push(i))}}else{let m=Math.max(0,f.start),y=Math.min(a.count,f.start+f.count);for(let _=m,p=y;_<p;_+=3){let x=a.getX(_),b=a.getX(_+1),M=a.getX(_+2);i=uc(this,o,e,n,c,h,u,x,b,M),i&&(i.faceIndex=Math.floor(_/3),t.push(i))}}else if(l!==void 0)if(Array.isArray(o))for(let m=0,y=d.length;m<y;m++){let _=d[m],p=o[_.materialIndex],x=Math.max(_.start,f.start),b=Math.min(l.count,Math.min(_.start+_.count,f.start+f.count));for(let M=x,P=b;M<P;M+=3){let R=M,E=M+1,A=M+2;i=uc(this,p,e,n,c,h,u,R,E,A),i&&(i.faceIndex=Math.floor(M/3),i.face.materialIndex=_.materialIndex,t.push(i))}}else{let m=Math.max(0,f.start),y=Math.min(l.count,f.start+f.count);for(let _=m,p=y;_<p;_+=3){let x=_,b=_+1,M=_+2;i=uc(this,o,e,n,c,h,u,x,b,M),i&&(i.faceIndex=Math.floor(_/3),t.push(i))}}}};function uy(s,e,t,n,i,r,o,a){let l;if(e.side===zn?l=n.intersectTriangle(o,r,i,!0,a):l=n.intersectTriangle(i,r,o,e.side===Fi,a),l===null)return null;hc.copy(a),hc.applyMatrix4(s.matrixWorld);let c=t.ray.origin.distanceTo(hc);return c<t.near||c>t.far?null:{distance:c,point:hc.clone(),object:s}}function uc(s,e,t,n,i,r,o,a,l,c){s.getVertexPosition(a,oc),s.getVertexPosition(l,ac),s.getVertexPosition(c,lc);let h=uy(s,e,t,n,oc,ac,lc,Vp);if(h){let u=new O;vs.getBarycoord(Vp,oc,ac,lc,u),i&&(h.uv=vs.getInterpolatedAttribute(i,a,l,c,u,new Ae)),r&&(h.uv1=vs.getInterpolatedAttribute(r,a,l,c,u,new Ae)),o&&(h.normal=vs.getInterpolatedAttribute(o,a,l,c,u,new O),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let d={a,b:l,c,normal:new O,materialIndex:0};vs.getNormal(oc,ac,lc,d.normal),h.face=d,h.barycoord=u}return h}var fa=new an,Wp=new an,Xp=new an,dy=new an,qp=new At,dc=new O,ju=new gi,Yp=new At,$u=new is,Ca=class extends Xt{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type="SkinnedMesh",this.bindMode=id,this.bindMatrix=new At,this.bindMatrixInverse=new At,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new Sn),this.boundingBox.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,dc),this.boundingBox.expandByPoint(dc)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new gi),this.boundingSphere.makeEmpty();let t=e.getAttribute("position");for(let n=0;n<t.count;n++)this.getVertexPosition(n,dc),this.boundingSphere.expandByPoint(dc)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}raycast(e,t){let n=this.material,i=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ju.copy(this.boundingSphere),ju.applyMatrix4(i),e.ray.intersectsSphere(ju)!==!1&&(Yp.copy(i).invert(),$u.copy(e.ray).applyMatrix4(Yp),!(this.boundingBox!==null&&$u.intersectsBox(this.boundingBox)===!1)&&this._computeIntersections(e,t,$u)))}getVertexPosition(e,t){return super.getVertexPosition(e,t),this.applyBoneTransform(e,t),t}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new an,t=this.geometry.attributes.skinWeight;for(let n=0,i=t.count;n<i;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r!==1/0?e.multiplyScalar(r):e.set(1,0,0,0),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===id?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===B0?this.bindMatrixInverse.copy(this.bindMatrix).invert():Ct("SkinnedMesh: Unrecognized bindMode: "+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,i=this.geometry;Wp.fromBufferAttribute(i.attributes.skinIndex,e),Xp.fromBufferAttribute(i.attributes.skinWeight,e),t.isVector4?(fa.copy(t),t.set(0,0,0,0)):(fa.set(t.x,t.y,t.z,1),t.set(0,0,0)),fa.applyMatrix4(this.bindMatrix);for(let r=0;r<4;r++){let o=Xp.getComponent(r);if(o!==0){let a=Wp.getComponent(r);qp.multiplyMatrices(n.bones[a].matrixWorld,n.boneInverses[a]),t.addScaledVector(dy.copy(fa).applyMatrix4(qp),o)}}return t.isVector4&&(t.w=fa.w),t.applyMatrix4(this.bindMatrixInverse)}},vo=class extends tn{constructor(){super(),this.isBone=!0,this.type="Bone"}},yi=class extends Ln{constructor(e=null,t=1,n=1,i,r,o,a,l,c=yn,h=yn,u,d){super(null,o,a,l,c,h,i,r,u,d),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},Kp=new At,fy=new At,Pa=class s{constructor(e=[],t=[]){this.uuid=Ji(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){Ct("Skeleton: Number of inverse bone matrices does not match amount of bones."),this.boneInverses=[];for(let n=0,i=this.bones.length;n<i;n++)this.boneInverses.push(new At)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let n=new At;this.bones[e]&&n.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(n)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&n.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let n=this.bones[e];n&&(n.parent&&n.parent.isBone?(n.matrix.copy(n.parent.matrixWorld).invert(),n.matrix.multiply(n.matrixWorld)):n.matrix.copy(n.matrixWorld),n.matrix.decompose(n.position,n.quaternion,n.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,i=this.boneTexture;for(let r=0,o=e.length;r<o;r++){let a=e[r]?e[r].matrixWorld:fy;Kp.multiplyMatrices(a,t[r]),Kp.toArray(n,r*16)}i!==null&&(i.needsUpdate=!0)}clone(){return new s(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new yi(t,e,e,bi,Pi);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let i=this.bones[t];if(i.name===e)return i}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,i=e.bones.length;n<i;n++){let r=e.bones[n],o=t[r];o===void 0&&(Ct("Skeleton: No bone found with UUID:",r),o=new vo),this.bones.push(o),this.boneInverses.push(new At().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:"Skeleton",generator:"Skeleton.toJSON"},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let i=0,r=t.length;i<r;i++){let o=t[i];e.bones.push(o.uuid);let a=n[i];e.boneInverses.push(a.toArray())}return e}},Ss=class extends ei{constructor(e,t,n,i=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=i}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},ro=new At,jp=new At,fc=[],$p=new Sn,py=new At,pa=new Xt,ma=new gi,bn=class extends Xt{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new Ss(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let i=0;i<n;i++)this.setMatrixAt(i,py)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new Sn),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ro),$p.copy(e.boundingBox).applyMatrix4(ro),this.boundingBox.union($p)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new gi),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,ro),ma.copy(e.boundingSphere).applyMatrix4(ro),this.boundingSphere.union(ma)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture!==null?e.morphTexture.clone():null,this.instanceColor=e.instanceColor!==null?e.instanceColor.clone():null,this.count=e.count,this.boundingBox=e.boundingBox!==null?e.boundingBox.clone():null,this.boundingSphere=e.boundingSphere!==null?e.boundingSphere.clone():null,this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,i=this.morphTexture.source.data.data,r=n.length+1,o=e*r+1;for(let a=0;a<n.length;a++)n[a]=i[o+a]}raycast(e,t){let n=this.matrixWorld,i=this.count;if(pa.geometry=this.geometry,pa.material=this.material,pa.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),ma.copy(this.boundingSphere),ma.applyMatrix4(n),e.ray.intersectsSphere(ma)!==!1))for(let r=0;r<i;r++){this.getMatrixAt(r,ro),jp.multiplyMatrices(n,ro),pa.matrixWorld=jp,pa.raycast(e,fc);for(let o=0,a=fc.length;o<a;o++){let l=fc[o];l.instanceId=r,l.object=this,t.push(l)}fc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new Ss(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,i=n.length+1;this.morphTexture===null&&(this.morphTexture=new yi(new Float32Array(i*this.count),i,this.count,Bo,Pi));let r=this.morphTexture.source.data.data,o=0;for(let c=0;c<n.length;c++)o+=n[c];let a=this.geometry.morphTargetsRelative?1:1-o,l=i*e;return r[l]=a,r.set(n,l+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},dr=new gi,my=new Ae(.5,.5),pc=new O,qs=class{constructor(e=new li,t=new li,n=new li,i=new li,r=new li,o=new li){this.planes=[e,t,n,i,r,o]}set(e,t,n,i,r,o){let a=this.planes;return a[0].copy(e),a[1].copy(t),a[2].copy(n),a[3].copy(i),a[4].copy(r),a[5].copy(o),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=Ni,n=!1){let i=this.planes,r=e.elements,o=r[0],a=r[1],l=r[2],c=r[3],h=r[4],u=r[5],d=r[6],f=r[7],m=r[8],y=r[9],_=r[10],p=r[11],x=r[12],b=r[13],M=r[14],P=r[15];if(i[0].setComponents(c-o,f-h,p-m,P-x).normalize(),i[1].setComponents(c+o,f+h,p+m,P+x).normalize(),i[2].setComponents(c+a,f+u,p+y,P+b).normalize(),i[3].setComponents(c-a,f-u,p-y,P-b).normalize(),n)i[4].setComponents(l,d,_,M).normalize(),i[5].setComponents(c-l,f-d,p-_,P-M).normalize();else if(i[4].setComponents(c-l,f-d,p-_,P-M).normalize(),t===Ni)i[5].setComponents(c+l,f+d,p+_,P+M).normalize();else if(t===po)i[5].setComponents(l,d,_,M).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),dr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),dr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(dr)}intersectsSprite(e){dr.center.set(0,0,0);let t=my.distanceTo(e.center);return dr.radius=.7071067811865476+t,dr.applyMatrix4(e.matrixWorld),this.intersectsSphere(dr)}intersectsSphere(e){let t=this.planes,n=e.center,i=-e.radius;for(let r=0;r<6;r++)if(t[r].distanceToPoint(n)<i)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let i=t[n];if(pc.x=i.normal.x>0?e.max.x:e.min.x,pc.y=i.normal.y>0?e.max.y:e.min.y,pc.z=i.normal.z>0?e.max.z:e.min.z,i.distanceToPoint(pc)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},Zp=new At,Uc=class s{constructor(){this.coordinateSystem=Ni,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let i=0;i<t.length;i++){let r=t[i];Zp.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[i]===void 0&&(n[i]=new qs),n[i].setFromProjectionMatrix(Zp,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let i=0;i<e._count;i++)t[i]===void 0&&(t[i]=new qs),t[i].copy(n[i]);return this._count=e._count,this}clone(){return new s().copy(this)}};var bo=class extends ti{constructor(e){super(),this.isLineBasicMaterial=!0,this.type="LineBasicMaterial",this.color=new it(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Oc=new O,Hc=new O,Jp=new At,ga=new is,mc=new gi,Zu=new O,Qp=new O,br=class extends tn{constructor(e=new nn,t=new bo){super(),this.isLine=!0,this.type="Line",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let i=1,r=t.count;i<r;i++)Oc.fromBufferAttribute(t,i-1),Hc.fromBufferAttribute(t,i),n[i]=n[i-1],n[i]+=Oc.distanceTo(Hc);e.setAttribute("lineDistance",new It(n,1))}else Ct("Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),mc.copy(n.boundingSphere),mc.applyMatrix4(i),mc.radius+=r,e.ray.intersectsSphere(mc)===!1)return;Jp.copy(i).invert(),ga.copy(e.ray).applyMatrix4(Jp);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=this.isLineSegments?2:1,h=n.index,d=n.attributes.position;if(h!==null){let f=Math.max(0,o.start),m=Math.min(h.count,o.start+o.count);for(let y=f,_=m-1;y<_;y+=c){let p=h.getX(y),x=h.getX(y+1),b=gc(this,e,ga,l,p,x,y);b&&t.push(b)}if(this.isLineLoop){let y=h.getX(m-1),_=h.getX(f),p=gc(this,e,ga,l,y,_,m-1);p&&t.push(p)}}else{let f=Math.max(0,o.start),m=Math.min(d.count,o.start+o.count);for(let y=f,_=m-1;y<_;y+=c){let p=gc(this,e,ga,l,y,y+1,y);p&&t.push(p)}if(this.isLineLoop){let y=gc(this,e,ga,l,m-1,f,m-1);y&&t.push(y)}}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function gc(s,e,t,n,i,r,o){let a=s.geometry.attributes.position;if(Oc.fromBufferAttribute(a,i),Hc.fromBufferAttribute(a,r),t.distanceSqToSegment(Oc,Hc,Zu,Qp)>n)return;Zu.applyMatrix4(s.matrixWorld);let c=e.ray.origin.distanceTo(Zu);if(!(c<e.near||c>e.far))return{distance:c,point:Qp.clone().applyMatrix4(s.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:s}}var e0=new O,t0=new O,Ia=class extends br{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type="LineSegments"}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let i=0,r=t.count;i<r;i+=2)e0.fromBufferAttribute(t,i),t0.fromBufferAttribute(t,i+1),n[i]=i===0?0:n[i-1],n[i+1]=n[i]+e0.distanceTo(t0);e.setAttribute("lineDistance",new It(n,1))}else Ct("LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}},Da=class extends br{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type="LineLoop"}},Mo=class extends ti{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new it(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},n0=new At,rd=new is,_c=new gi,yc=new O,La=class extends tn{constructor(e=new nn,t=new Mo){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0?this.morphTargetInfluences=e.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,e.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,i=this.matrixWorld,r=e.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),_c.copy(n.boundingSphere),_c.applyMatrix4(i),_c.radius+=r,e.ray.intersectsSphere(_c)===!1)return;n0.copy(i).invert(),rd.copy(e.ray).applyMatrix4(n0);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),l=a*a,c=n.index,u=n.attributes.position;if(c!==null){let d=Math.max(0,o.start),f=Math.min(c.count,o.start+o.count);for(let m=d,y=f;m<y;m++){let _=c.getX(m);yc.fromBufferAttribute(u,_),i0(yc,_,l,i,e,t,this)}}else{let d=Math.max(0,o.start),f=Math.min(u.count,o.start+o.count);for(let m=d,y=f;m<y;m++)yc.fromBufferAttribute(u,m),i0(yc,m,l,i,e,t,this)}}updateMorphTargets(){let t=this.geometry.morphAttributes,n=Object.keys(t);if(n.length>0){let i=t[n[0]];if(i!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=i.length;r<o;r++){let a=i[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function i0(s,e,t,n,i,r,o){let a=rd.distanceSqToPoint(s);if(a<t){let l=new O;rd.closestPointToPoint(s,l),l.applyMatrix4(n);let c=i.ray.origin.distanceTo(l);if(c<i.near||c>i.far)return;r.push({distance:c,distanceToRay:Math.sqrt(a),point:l,index:e,face:null,faceIndex:null,barycoord:null,object:o})}}var Na=class extends Ln{constructor(e=[],t=Lr,n,i,r,o,a,l,c,h){super(e,t,n,i,r,o,a,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Ri=class extends Ln{constructor(e,t,n,i,r,o,a,l,c){super(e,t,n,i,r,o,a,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}};var Ki=class extends Ln{constructor(e,t,n=$i,i,r,o,a=yn,l=yn,c,h=Ms,u=1){if(h!==Ms&&h!==Zi)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let d={width:e,height:t,depth:u};super(d,i,r,o,a,l,h,n,c),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new _o(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Ua=class extends Ki{constructor(e,t=$i,n=Lr,i,r,o=yn,a=yn,l,c=Ms){let h={width:e,height:e,depth:1},u=[h,h,h,h,h,h];super(e,e,t,n,i,r,o,a,l,c),this.image=u,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Oa=class extends Ln{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},xi=class s extends nn{constructor(e=1,t=1,n=1,i=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:i,heightSegments:r,depthSegments:o};let a=this;i=Math.floor(i),r=Math.floor(r),o=Math.floor(o);let l=[],c=[],h=[],u=[],d=0,f=0;m("z","y","x",-1,-1,n,t,e,o,r,0),m("z","y","x",1,-1,n,t,-e,o,r,1),m("x","z","y",1,1,e,n,t,i,o,2),m("x","z","y",1,-1,e,n,-t,i,o,3),m("x","y","z",1,-1,e,t,n,i,r,4),m("x","y","z",-1,-1,e,t,-n,i,r,5),this.setIndex(l),this.setAttribute("position",new It(c,3)),this.setAttribute("normal",new It(h,3)),this.setAttribute("uv",new It(u,2));function m(y,_,p,x,b,M,P,R,E,A,B){let I=M/E,G=P/A,V=M/2,X=P/2,k=R/2,oe=E+1,re=A+1,K=0,Se=0,Y=new O;for(let ge=0;ge<re;ge++){let Ne=ge*G-X;for(let Ze=0;Ze<oe;Ze++){let dt=Ze*I-V;Y[y]=dt*x,Y[_]=Ne*b,Y[p]=k,c.push(Y.x,Y.y,Y.z),Y[y]=0,Y[_]=0,Y[p]=R>0?1:-1,h.push(Y.x,Y.y,Y.z),u.push(Ze/E),u.push(1-ge/A),K+=1}}for(let ge=0;ge<A;ge++)for(let Ne=0;Ne<E;Ne++){let Ze=d+Ne+oe*ge,dt=d+Ne+oe*(ge+1),Q=d+(Ne+1)+oe*(ge+1),Ie=d+(Ne+1)+oe*ge;l.push(Ze,dt,Ie),l.push(dt,Q,Ie),Se+=6}a.addGroup(f,Se,B),f+=Se,d+=K}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};var So=class s extends nn{constructor(e=1,t=32,n=0,i=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:i},t=Math.max(3,t);let r=[],o=[],a=[],l=[],c=new O,h=new Ae;o.push(0,0,0),a.push(0,0,1),l.push(.5,.5);for(let u=0,d=3;u<=t;u++,d+=3){let f=n+u/t*i;c.x=e*Math.cos(f),c.y=e*Math.sin(f),o.push(c.x,c.y,c.z),a.push(0,0,1),h.x=(o[d]/e+1)/2,h.y=(o[d+1]/e+1)/2,l.push(h.x,h.y)}for(let u=1;u<=t;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new It(o,3)),this.setAttribute("normal",new It(a,3)),this.setAttribute("uv",new It(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.segments,e.thetaStart,e.thetaLength)}},Nn=class s extends nn{constructor(e=1,t=1,n=1,i=32,r=1,o=!1,a=0,l=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:i,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:l};let c=this;i=Math.floor(i),r=Math.floor(r);let h=[],u=[],d=[],f=[],m=0,y=[],_=n/2,p=0;x(),o===!1&&(e>0&&b(!0),t>0&&b(!1)),this.setIndex(h),this.setAttribute("position",new It(u,3)),this.setAttribute("normal",new It(d,3)),this.setAttribute("uv",new It(f,2));function x(){let M=new O,P=new O,R=0,E=(t-e)/n;for(let A=0;A<=r;A++){let B=[],I=A/r,G=I*(t-e)+e;for(let V=0;V<=i;V++){let X=V/i,k=X*l+a,oe=Math.sin(k),re=Math.cos(k);P.x=G*oe,P.y=-I*n+_,P.z=G*re,u.push(P.x,P.y,P.z),M.set(oe,E,re).normalize(),d.push(M.x,M.y,M.z),f.push(X,1-I),B.push(m++)}y.push(B)}for(let A=0;A<i;A++)for(let B=0;B<r;B++){let I=y[B][A],G=y[B+1][A],V=y[B+1][A+1],X=y[B][A+1];(e>0||B!==0)&&(h.push(I,G,X),R+=3),(t>0||B!==r-1)&&(h.push(G,V,X),R+=3)}c.addGroup(p,R,0),p+=R}function b(M){let P=m,R=new Ae,E=new O,A=0,B=M===!0?e:t,I=M===!0?1:-1;for(let V=1;V<=i;V++)u.push(0,_*I,0),d.push(0,I,0),f.push(.5,.5),m++;let G=m;for(let V=0;V<=i;V++){let k=V/i*l+a,oe=Math.cos(k),re=Math.sin(k);E.x=B*re,E.y=_*I,E.z=B*oe,u.push(E.x,E.y,E.z),d.push(0,I,0),R.x=oe*.5+.5,R.y=re*.5*I+.5,f.push(R.x,R.y),m++}for(let V=0;V<i;V++){let X=P+V,k=G+V;M===!0?h.push(k,k+1,X):h.push(k+1,k,X),A+=3}c.addGroup(p,A,M===!0?1:2),p+=A}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Es=class s extends Nn{constructor(e=1,t=1,n=32,i=1,r=!1,o=0,a=Math.PI*2){super(0,e,t,n,i,r,o,a),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:i,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(e){return new s(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Eo=class s extends nn{constructor(e=[],t=[],n=1,i=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:i};let r=[],o=[];a(i),c(n),h(),this.setAttribute("position",new It(r,3)),this.setAttribute("normal",new It(r.slice(),3)),this.setAttribute("uv",new It(o,2)),i===0?this.computeVertexNormals():this.normalizeNormals();function a(x){let b=new O,M=new O,P=new O;for(let R=0;R<t.length;R+=3)f(t[R+0],b),f(t[R+1],M),f(t[R+2],P),l(b,M,P,x)}function l(x,b,M,P){let R=P+1,E=[];for(let A=0;A<=R;A++){E[A]=[];let B=x.clone().lerp(M,A/R),I=b.clone().lerp(M,A/R),G=R-A;for(let V=0;V<=G;V++)V===0&&A===R?E[A][V]=B:E[A][V]=B.clone().lerp(I,V/G)}for(let A=0;A<R;A++)for(let B=0;B<2*(R-A)-1;B++){let I=Math.floor(B/2);B%2===0?(d(E[A][I+1]),d(E[A+1][I]),d(E[A][I])):(d(E[A][I+1]),d(E[A+1][I+1]),d(E[A+1][I]))}}function c(x){let b=new O;for(let M=0;M<r.length;M+=3)b.x=r[M+0],b.y=r[M+1],b.z=r[M+2],b.normalize().multiplyScalar(x),r[M+0]=b.x,r[M+1]=b.y,r[M+2]=b.z}function h(){let x=new O;for(let b=0;b<r.length;b+=3){x.x=r[b+0],x.y=r[b+1],x.z=r[b+2];let M=_(x)/2/Math.PI+.5,P=p(x)/Math.PI+.5;o.push(M,1-P)}m(),u()}function u(){for(let x=0;x<o.length;x+=6){let b=o[x+0],M=o[x+2],P=o[x+4],R=Math.max(b,M,P),E=Math.min(b,M,P);R>.9&&E<.1&&(b<.2&&(o[x+0]+=1),M<.2&&(o[x+2]+=1),P<.2&&(o[x+4]+=1))}}function d(x){r.push(x.x,x.y,x.z)}function f(x,b){let M=x*3;b.x=e[M+0],b.y=e[M+1],b.z=e[M+2]}function m(){let x=new O,b=new O,M=new O,P=new O,R=new Ae,E=new Ae,A=new Ae;for(let B=0,I=0;B<r.length;B+=9,I+=6){x.set(r[B+0],r[B+1],r[B+2]),b.set(r[B+3],r[B+4],r[B+5]),M.set(r[B+6],r[B+7],r[B+8]),R.set(o[I+0],o[I+1]),E.set(o[I+2],o[I+3]),A.set(o[I+4],o[I+5]),P.copy(x).add(b).add(M).divideScalar(3);let G=_(P);y(R,I+0,x,G),y(E,I+2,b,G),y(A,I+4,M,G)}}function y(x,b,M,P){P<0&&x.x===1&&(o[b]=x.x-1),M.x===0&&M.z===0&&(o[b]=P/2/Math.PI+.5)}function _(x){return Math.atan2(x.z,-x.x)}function p(x){return Math.atan2(-x.y,Math.sqrt(x.x*x.x+x.z*x.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.vertices,e.indices,e.radius,e.detail)}},Mr=class s extends Eo{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=1/n,r=[-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-i,-n,0,-i,n,0,i,-n,0,i,n,-i,-n,0,-i,n,0,i,-n,0,i,n,0,-n,0,-i,n,0,-i,-n,0,i,n,0,i],o=[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9];super(r,o,e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new s(e.radius,e.detail)}};var Ci=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){Ct("Curve: .getPoint() not implemented.")}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,i=this.getPoint(0),r=0;t.push(0);for(let o=1;o<=e;o++)n=this.getPoint(o/e),r+=n.distanceTo(i),t.push(r),i=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),i=0,r=n.length,o;t?o=t:o=e*n[r-1];let a=0,l=r-1,c;for(;a<=l;)if(i=Math.floor(a+(l-a)/2),c=n[i]-o,c<0)a=i+1;else if(c>0)l=i-1;else{l=i;break}if(i=l,n[i]===o)return i/(r-1);let h=n[i],d=n[i+1]-h,f=(o-h)/d;return(i+f)/(r-1)}getTangent(e,t){let i=e-1e-4,r=e+1e-4;i<0&&(i=0),r>1&&(r=1);let o=this.getPoint(i),a=this.getPoint(r),l=t||(o.isVector2?new Ae:new O);return l.copy(a).sub(o).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new O,i=[],r=[],o=[],a=new O,l=new At;for(let f=0;f<=e;f++){let m=f/e;i[f]=this.getTangentAt(m,new O)}r[0]=new O,o[0]=new O;let c=Number.MAX_VALUE,h=Math.abs(i[0].x),u=Math.abs(i[0].y),d=Math.abs(i[0].z);h<=c&&(c=h,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),a.crossVectors(i[0],n).normalize(),r[0].crossVectors(i[0],a),o[0].crossVectors(i[0],r[0]);for(let f=1;f<=e;f++){if(r[f]=r[f-1].clone(),o[f]=o[f-1].clone(),a.crossVectors(i[f-1],i[f]),a.length()>Number.EPSILON){a.normalize();let m=Math.acos(Wt(i[f-1].dot(i[f]),-1,1));r[f].applyMatrix4(l.makeRotationAxis(a,m))}o[f].crossVectors(i[f],r[f])}if(t===!0){let f=Math.acos(Wt(r[0].dot(r[e]),-1,1));f/=e,i[0].dot(a.crossVectors(r[0],r[e]))>0&&(f=-f);for(let m=1;m<=e;m++)r[m].applyMatrix4(l.makeRotationAxis(i[m],f*m)),o[m].crossVectors(i[m],r[m])}return{tangents:i,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},To=class extends Ci{constructor(e=0,t=0,n=1,i=1,r=0,o=Math.PI*2,a=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=i,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=l}getPoint(e,t=new Ae){let n=t,i=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=i;for(;r>i;)r-=i;r<Number.EPSILON&&(o?r=0:r=i),this.aClockwise===!0&&!o&&(r===i?r=-i:r=r-i);let a=this.aStartAngle+e*r,l=this.aX+this.xRadius*Math.cos(a),c=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),u=Math.sin(this.aRotation),d=l-this.aX,f=c-this.aY;l=d*h-f*u+this.aX,c=d*u+f*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Fc=class extends To{constructor(e,t,n,i,r,o){super(e,t,n,n,i,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function kd(){let s=0,e=0,t=0,n=0;function i(r,o,a,l){s=r,e=a,t=-3*r+3*o-2*a-l,n=2*r-2*o+a+l}return{initCatmullRom:function(r,o,a,l,c){i(o,a,c*(a-r),c*(l-o))},initNonuniformCatmullRom:function(r,o,a,l,c,h,u){let d=(o-r)/c-(a-r)/(c+h)+(a-o)/h,f=(a-o)/h-(l-o)/(h+u)+(l-a)/u;d*=h,f*=h,i(o,a,d,f)},calc:function(r){let o=r*r,a=o*r;return s+e*r+t*o+n*a}}}var s0=new O,r0=new O,Ju=new kd,Qu=new kd,ed=new kd,wo=class extends Ci{constructor(e=[],t=!1,n="centripetal",i=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=i}getPoint(e,t=new O){let n=t,i=this.points,r=i.length,o=(r-(this.closed?0:1))*e,a=Math.floor(o),l=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:l===0&&a===r-1&&(a=r-2,l=1);let c,h;this.closed||a>0?c=i[(a-1)%r]:(r0.subVectors(i[0],i[1]).add(i[0]),c=r0);let u=i[a%r],d=i[(a+1)%r];if(this.closed||a+2<r?h=i[(a+2)%r]:(s0.subVectors(i[r-1],i[r-2]).add(i[r-1]),h=s0),this.curveType==="centripetal"||this.curveType==="chordal"){let f=this.curveType==="chordal"?.5:.25,m=Math.pow(c.distanceToSquared(u),f),y=Math.pow(u.distanceToSquared(d),f),_=Math.pow(d.distanceToSquared(h),f);y<1e-4&&(y=1),m<1e-4&&(m=y),_<1e-4&&(_=y),Ju.initNonuniformCatmullRom(c.x,u.x,d.x,h.x,m,y,_),Qu.initNonuniformCatmullRom(c.y,u.y,d.y,h.y,m,y,_),ed.initNonuniformCatmullRom(c.z,u.z,d.z,h.z,m,y,_)}else this.curveType==="catmullrom"&&(Ju.initCatmullRom(c.x,u.x,d.x,h.x,this.tension),Qu.initCatmullRom(c.y,u.y,d.y,h.y,this.tension),ed.initCatmullRom(c.z,u.z,d.z,h.z,this.tension));return n.set(Ju.calc(l),Qu.calc(l),ed.calc(l)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new O().fromArray(i))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function o0(s,e,t,n,i){let r=(n-e)*.5,o=(i-t)*.5,a=s*s,l=s*a;return(2*t-2*n+r+o)*l+(-3*t+3*n-2*r-o)*a+r*s+t}function gy(s,e){let t=1-s;return t*t*e}function _y(s,e){return 2*(1-s)*s*e}function yy(s,e){return s*s*e}function ba(s,e,t,n){return gy(s,e)+_y(s,t)+yy(s,n)}function xy(s,e){let t=1-s;return t*t*t*e}function vy(s,e){let t=1-s;return 3*t*t*s*e}function by(s,e){return 3*(1-s)*s*s*e}function My(s,e){return s*s*s*e}function Ma(s,e,t,n,i){return xy(s,e)+vy(s,t)+by(s,n)+My(s,i)}var Ha=class extends Ci{constructor(e=new Ae,t=new Ae,n=new Ae,i=new Ae){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new Ae){let n=t,i=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ma(e,i.x,r.x,o.x,a.x),Ma(e,i.y,r.y,o.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},kc=class extends Ci{constructor(e=new O,t=new O,n=new O,i=new O){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=i}getPoint(e,t=new O){let n=t,i=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ma(e,i.x,r.x,o.x,a.x),Ma(e,i.y,r.y,o.y,a.y),Ma(e,i.z,r.z,o.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},Fa=class extends Ci{constructor(e=new Ae,t=new Ae){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new Ae){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new Ae){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Bc=class extends Ci{constructor(e=new O,t=new O){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new O){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new O){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ka=class extends Ci{constructor(e=new Ae,t=new Ae,n=new Ae){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new Ae){let n=t,i=this.v0,r=this.v1,o=this.v2;return n.set(ba(e,i.x,r.x,o.x),ba(e,i.y,r.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Sr=class extends Ci{constructor(e=new O,t=new O,n=new O){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new O){let n=t,i=this.v0,r=this.v1,o=this.v2;return n.set(ba(e,i.x,r.x,o.x),ba(e,i.y,r.y,o.y),ba(e,i.z,r.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ba=class extends Ci{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new Ae){let n=t,i=this.points,r=(i.length-1)*e,o=Math.floor(r),a=r-o,l=i[o===0?o:o-1],c=i[o],h=i[o>i.length-2?i.length-1:o+1],u=i[o>i.length-3?i.length-1:o+2];return n.set(o0(a,l.x,c.x,h.x,u.x),o0(a,l.y,c.y,h.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let i=this.points[t];e.points.push(i.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let i=e.points[t];this.points.push(new Ae().fromArray(i))}return this}},od=Object.freeze({__proto__:null,ArcCurve:Fc,CatmullRomCurve3:wo,CubicBezierCurve:Ha,CubicBezierCurve3:kc,EllipseCurve:To,LineCurve:Fa,LineCurve3:Bc,QuadraticBezierCurve:ka,QuadraticBezierCurve3:Sr,SplineCurve:Ba}),zc=class extends Ci{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1,this.cacheLengths=null}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new od[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),i=this.getCurveLengths(),r=0;for(;r<i.length;){if(i[r]>=n){let o=i[r]-n,a=this.curves[r],l=a.getLength(),c=l===0?0:1-o/l;return a.getPointAt(c,t)}r++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,i=this.curves.length;n<i;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let i=0,r=this.curves;i<r.length;i++){let o=r[i],a=o.isEllipseCurve?e*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?e*o.points.length:e,l=o.getPoints(a);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(i.clone())}return this.autoClose=e.autoClose,this.cacheLengths=null,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let i=this.curves[t];e.curves.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let i=e.curves[t];this.curves.push(new od[i.type]().fromJSON(i))}return this.cacheLengths=null,this}},Ys=class extends zc{constructor(e){super(),this.type="Path",this.currentPoint=new Ae,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new Fa(this.currentPoint.clone(),new Ae(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,i){let r=new ka(this.currentPoint.clone(),new Ae(e,t),new Ae(n,i));return this.curves.push(r),this.currentPoint.set(n,i),this}bezierCurveTo(e,t,n,i,r,o){let a=new Ha(this.currentPoint.clone(),new Ae(e,t),new Ae(n,i),new Ae(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new Ba(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,i,r,o){let a=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+a,t+l,n,i,r,o),this}absarc(e,t,n,i,r,o){return this.absellipse(e,t,n,n,i,r,o),this}ellipse(e,t,n,i,r,o,a,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,i,r,o,a,l),this}absellipse(e,t,n,i,r,o,a,l){let c=new To(e,t,n,i,r,o,a,l);if(this.curves.length>0){let u=c.getPoint(0);u.equals(this.currentPoint)||this.lineTo(u.x,u.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},Er=class extends Ys{constructor(e){super(e),this.uuid=Ji(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,i=this.holes.length;n<i;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(i.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let i=this.holes[t];e.holes.push(i.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let i=e.holes[t];this.holes.push(new Ys().fromJSON(i))}return this}};function Sy(s,e,t=2){let n=e&&e.length,i=n?e[0]*t:s.length,r=sm(s,0,i,t,!0),o=[];if(!r||r.next===r.prev)return o;let a,l,c;if(n&&(r=Ry(s,e,r,t)),s.length>80*t){a=s[0],l=s[1];let h=a,u=l;for(let d=t;d<i;d+=t){let f=s[d],m=s[d+1];f<a&&(a=f),m<l&&(l=m),f>h&&(h=f),m>u&&(u=m)}c=Math.max(h-a,u-l),c=c!==0?32767/c:0}return za(r,o,t,a,l,c,0),o}function sm(s,e,t,n,i){let r;if(i===ky(s,e,t,n)>0)for(let o=e;o<t;o+=n)r=a0(o/n|0,s[o],s[o+1],r);else for(let o=t-n;o>=e;o-=n)r=a0(o/n|0,s[o],s[o+1],r);return r&&Ao(r,r.next)&&(Va(r),r=r.next),r}function Tr(s,e){if(!s)return s;e||(e=s);let t=s,n;do if(n=!1,!t.steiner&&(Ao(t,t.next)||Tn(t.prev,t,t.next)===0)){if(Va(t),t=e=t.prev,t===t.next)break;n=!0}else t=t.next;while(n||t!==e);return e}function za(s,e,t,n,i,r,o){if(!s)return;!o&&r&&Ly(s,n,i,r);let a=s;for(;s.prev!==s.next;){let l=s.prev,c=s.next;if(r?Ty(s,n,i,r):Ey(s)){e.push(l.i,s.i,c.i),Va(s),s=c.next,a=c.next;continue}if(s=c,s===a){o?o===1?(s=wy(Tr(s),e),za(s,e,t,n,i,r,2)):o===2&&Ay(s,e,t,n,i,r):za(Tr(s),e,t,n,i,r,1);break}}}function Ey(s){let e=s.prev,t=s,n=s.next;if(Tn(e,t,n)>=0)return!1;let i=e.x,r=t.x,o=n.x,a=e.y,l=t.y,c=n.y,h=Math.min(i,r,o),u=Math.min(a,l,c),d=Math.max(i,r,o),f=Math.max(a,l,c),m=n.next;for(;m!==e;){if(m.x>=h&&m.x<=d&&m.y>=u&&m.y<=f&&_a(i,a,r,l,o,c,m.x,m.y)&&Tn(m.prev,m,m.next)>=0)return!1;m=m.next}return!0}function Ty(s,e,t,n){let i=s.prev,r=s,o=s.next;if(Tn(i,r,o)>=0)return!1;let a=i.x,l=r.x,c=o.x,h=i.y,u=r.y,d=o.y,f=Math.min(a,l,c),m=Math.min(h,u,d),y=Math.max(a,l,c),_=Math.max(h,u,d),p=ad(f,m,e,t,n),x=ad(y,_,e,t,n),b=s.prevZ,M=s.nextZ;for(;b&&b.z>=p&&M&&M.z<=x;){if(b.x>=f&&b.x<=y&&b.y>=m&&b.y<=_&&b!==i&&b!==o&&_a(a,h,l,u,c,d,b.x,b.y)&&Tn(b.prev,b,b.next)>=0||(b=b.prevZ,M.x>=f&&M.x<=y&&M.y>=m&&M.y<=_&&M!==i&&M!==o&&_a(a,h,l,u,c,d,M.x,M.y)&&Tn(M.prev,M,M.next)>=0))return!1;M=M.nextZ}for(;b&&b.z>=p;){if(b.x>=f&&b.x<=y&&b.y>=m&&b.y<=_&&b!==i&&b!==o&&_a(a,h,l,u,c,d,b.x,b.y)&&Tn(b.prev,b,b.next)>=0)return!1;b=b.prevZ}for(;M&&M.z<=x;){if(M.x>=f&&M.x<=y&&M.y>=m&&M.y<=_&&M!==i&&M!==o&&_a(a,h,l,u,c,d,M.x,M.y)&&Tn(M.prev,M,M.next)>=0)return!1;M=M.nextZ}return!0}function wy(s,e){let t=s;do{let n=t.prev,i=t.next.next;!Ao(n,i)&&om(n,t,t.next,i)&&Ga(n,i)&&Ga(i,n)&&(e.push(n.i,t.i,i.i),Va(t),Va(t.next),t=s=i),t=t.next}while(t!==s);return Tr(t)}function Ay(s,e,t,n,i,r){let o=s;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Oy(o,a)){let l=am(o,a);o=Tr(o,o.next),l=Tr(l,l.next),za(o,e,t,n,i,r,0),za(l,e,t,n,i,r,0);return}a=a.next}o=o.next}while(o!==s)}function Ry(s,e,t,n){let i=[];for(let r=0,o=e.length;r<o;r++){let a=e[r]*n,l=r<o-1?e[r+1]*n:s.length,c=sm(s,a,l,n,!1);c===c.next&&(c.steiner=!0),i.push(Uy(c))}i.sort(Cy);for(let r=0;r<i.length;r++)t=Py(i[r],t);return t}function Cy(s,e){let t=s.x-e.x;if(t===0&&(t=s.y-e.y,t===0)){let n=(s.next.y-s.y)/(s.next.x-s.x),i=(e.next.y-e.y)/(e.next.x-e.x);t=n-i}return t}function Py(s,e){let t=Iy(s,e);if(!t)return e;let n=am(t,s);return Tr(n,n.next),Tr(t,t.next)}function Iy(s,e){let t=e,n=s.x,i=s.y,r=-1/0,o;if(Ao(s,t))return t;do{if(Ao(s,t.next))return t.next;if(i<=t.y&&i>=t.next.y&&t.next.y!==t.y){let u=t.x+(i-t.y)*(t.next.x-t.x)/(t.next.y-t.y);if(u<=n&&u>r&&(r=u,o=t.x<t.next.x?t:t.next,u===n))return o}t=t.next}while(t!==e);if(!o)return null;let a=o,l=o.x,c=o.y,h=1/0;t=o;do{if(n>=t.x&&t.x>=l&&n!==t.x&&rm(i<c?n:r,i,l,c,i<c?r:n,i,t.x,t.y)){let u=Math.abs(i-t.y)/(n-t.x);Ga(t,s)&&(u<h||u===h&&(t.x>o.x||t.x===o.x&&Dy(o,t)))&&(o=t,h=u)}t=t.next}while(t!==a);return o}function Dy(s,e){return Tn(s.prev,s,e.prev)<0&&Tn(e.next,s,s.next)<0}function Ly(s,e,t,n){let i=s;do i.z===0&&(i.z=ad(i.x,i.y,e,t,n)),i.prevZ=i.prev,i.nextZ=i.next,i=i.next;while(i!==s);i.prevZ.nextZ=null,i.prevZ=null,Ny(i)}function Ny(s){let e,t=1;do{let n=s,i;s=null;let r=null;for(e=0;n;){e++;let o=n,a=0;for(let c=0;c<t&&(a++,o=o.nextZ,!!o);c++);let l=t;for(;a>0||l>0&&o;)a!==0&&(l===0||!o||n.z<=o.z)?(i=n,n=n.nextZ,a--):(i=o,o=o.nextZ,l--),r?r.nextZ=i:s=i,i.prevZ=r,r=i;n=o}r.nextZ=null,t*=2}while(e>1);return s}function ad(s,e,t,n,i){return s=(s-t)*i|0,e=(e-n)*i|0,s=(s|s<<8)&16711935,s=(s|s<<4)&252645135,s=(s|s<<2)&858993459,s=(s|s<<1)&1431655765,e=(e|e<<8)&16711935,e=(e|e<<4)&252645135,e=(e|e<<2)&858993459,e=(e|e<<1)&1431655765,s|e<<1}function Uy(s){let e=s,t=s;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==s);return t}function rm(s,e,t,n,i,r,o,a){return(i-o)*(e-a)>=(s-o)*(r-a)&&(s-o)*(n-a)>=(t-o)*(e-a)&&(t-o)*(r-a)>=(i-o)*(n-a)}function _a(s,e,t,n,i,r,o,a){return!(s===o&&e===a)&&rm(s,e,t,n,i,r,o,a)}function Oy(s,e){return s.next.i!==e.i&&s.prev.i!==e.i&&!Hy(s,e)&&(Ga(s,e)&&Ga(e,s)&&Fy(s,e)&&(Tn(s.prev,s,e.prev)||Tn(s,e.prev,e))||Ao(s,e)&&Tn(s.prev,s,s.next)>0&&Tn(e.prev,e,e.next)>0)}function Tn(s,e,t){return(e.y-s.y)*(t.x-e.x)-(e.x-s.x)*(t.y-e.y)}function Ao(s,e){return s.x===e.x&&s.y===e.y}function om(s,e,t,n){let i=vc(Tn(s,e,t)),r=vc(Tn(s,e,n)),o=vc(Tn(t,n,s)),a=vc(Tn(t,n,e));return!!(i!==r&&o!==a||i===0&&xc(s,t,e)||r===0&&xc(s,n,e)||o===0&&xc(t,s,n)||a===0&&xc(t,e,n))}function xc(s,e,t){return e.x<=Math.max(s.x,t.x)&&e.x>=Math.min(s.x,t.x)&&e.y<=Math.max(s.y,t.y)&&e.y>=Math.min(s.y,t.y)}function vc(s){return s>0?1:s<0?-1:0}function Hy(s,e){let t=s;do{if(t.i!==s.i&&t.next.i!==s.i&&t.i!==e.i&&t.next.i!==e.i&&om(t,t.next,s,e))return!0;t=t.next}while(t!==s);return!1}function Ga(s,e){return Tn(s.prev,s,s.next)<0?Tn(s,e,s.next)>=0&&Tn(s,s.prev,e)>=0:Tn(s,e,s.prev)<0||Tn(s,s.next,e)<0}function Fy(s,e){let t=s,n=!1,i=(s.x+e.x)/2,r=(s.y+e.y)/2;do t.y>r!=t.next.y>r&&t.next.y!==t.y&&i<(t.next.x-t.x)*(r-t.y)/(t.next.y-t.y)+t.x&&(n=!n),t=t.next;while(t!==s);return n}function am(s,e){let t=ld(s.i,s.x,s.y),n=ld(e.i,e.x,e.y),i=s.next,r=e.prev;return s.next=e,e.prev=s,t.next=i,i.prev=t,n.next=t,t.prev=n,r.next=n,n.prev=r,n}function a0(s,e,t,n){let i=ld(s,e,t);return n?(i.next=n.next,i.prev=n,n.next.prev=i,n.next=i):(i.prev=i,i.next=i),i}function Va(s){s.next.prev=s.prev,s.prev.next=s.next,s.prevZ&&(s.prevZ.nextZ=s.nextZ),s.nextZ&&(s.nextZ.prevZ=s.prevZ)}function ld(s,e,t){return{i:s,x:e,y:t,prev:null,next:null,z:0,prevZ:null,nextZ:null,steiner:!1}}function ky(s,e,t,n){let i=0;for(let r=e,o=t-n;r<t;r+=n)i+=(s[o]-s[r])*(s[r+1]+s[o+1]),o=r;return i}var cd=class{static triangulate(e,t,n=2){return Sy(e,t,n)}},ho=class s{static area(e){let t=e.length,n=0;for(let i=t-1,r=0;r<t;i=r++)n+=e[i].x*e[r].y-e[r].x*e[i].y;return n*.5}static isClockWise(e){return s.area(e)<0}static triangulateShape(e,t){let n=[],i=[],r=[];l0(e),c0(n,e);let o=e.length;t.forEach(l0);for(let l=0;l<t.length;l++)i.push(o),o+=t[l].length,c0(n,t[l]);let a=cd.triangulate(n,i);for(let l=0;l<a.length;l+=3)r.push(a.slice(l,l+3));return r}};function l0(s){let e=s.length;e>2&&s[e-1].equals(s[0])&&s.pop()}function c0(s,e){for(let t=0;t<e.length;t++)s.push(e[t].x),s.push(e[t].y)}var Ts=class s extends Eo{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,i=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(i,r,e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new s(e.radius,e.detail)}},wr=class s extends nn{constructor(e=[new Ae(0,-.5),new Ae(.5,0),new Ae(0,.5)],t=12,n=0,i=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:i},t=Math.floor(t),i=Wt(i,0,Math.PI*2);let r=[],o=[],a=[],l=[],c=[],h=1/t,u=new O,d=new Ae,f=new O,m=new O,y=new O,_=0,p=0;for(let x=0;x<=e.length-1;x++)switch(x){case 0:_=e[x+1].x-e[x].x,p=e[x+1].y-e[x].y,f.x=p*1,f.y=-_,f.z=p*0,y.copy(f),f.normalize(),l.push(f.x,f.y,f.z);break;case e.length-1:y.normalize(),l.push(y.x,y.y,y.z);break;default:_=e[x+1].x-e[x].x,p=e[x+1].y-e[x].y,f.x=p*1,f.y=-_,f.z=p*0,m.copy(f),f.x+=y.x,f.y+=y.y,f.z+=y.z,f.normalize(),l.push(f.x,f.y,f.z),y.copy(m)}for(let x=0;x<=t;x++){let b=n+x*h*i,M=Math.sin(b),P=Math.cos(b);for(let R=0;R<=e.length-1;R++){u.x=e[R].x*M,u.y=e[R].y,u.z=e[R].x*P,o.push(u.x,u.y,u.z),d.x=x/t,d.y=R/(e.length-1),a.push(d.x,d.y);let E=l[3*R+0]*M,A=l[3*R+1],B=l[3*R+0]*P;c.push(E,A,B)}}for(let x=0;x<t;x++)for(let b=0;b<e.length-1;b++){let M=b+x*e.length,P=M,R=M+e.length,E=M+e.length+1,A=M+1;r.push(P,R,A),r.push(E,A,R)}this.setIndex(r),this.setAttribute("position",new It(o,3)),this.setAttribute("uv",new It(a,2)),this.setAttribute("normal",new It(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.points,e.segments,e.phiStart,e.phiLength)}},pn=class s extends Eo{constructor(e=1,t=0){let n=[1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],i=[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2];super(n,i,e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new s(e.radius,e.detail)}},ni=class s extends nn{constructor(e=1,t=1,n=1,i=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:i};let r=e/2,o=t/2,a=Math.floor(n),l=Math.floor(i),c=a+1,h=l+1,u=e/a,d=t/l,f=[],m=[],y=[],_=[];for(let p=0;p<h;p++){let x=p*d-o;for(let b=0;b<c;b++){let M=b*u-r;m.push(M,-x,0),y.push(0,0,1),_.push(b/a),_.push(1-p/l)}}for(let p=0;p<l;p++)for(let x=0;x<a;x++){let b=x+c*p,M=x+c*(p+1),P=x+1+c*(p+1),R=x+1+c*p;f.push(b,M,R),f.push(M,P,R)}this.setIndex(f),this.setAttribute("position",new It(m,3)),this.setAttribute("normal",new It(y,3)),this.setAttribute("uv",new It(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.width,e.height,e.widthSegments,e.heightSegments)}},ri=class s extends nn{constructor(e=.5,t=1,n=32,i=1,r=0,o=Math.PI*2){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:i,thetaStart:r,thetaLength:o},n=Math.max(3,n),i=Math.max(1,i);let a=[],l=[],c=[],h=[],u=e,d=(t-e)/i,f=new O,m=new Ae;for(let y=0;y<=i;y++){for(let _=0;_<=n;_++){let p=r+_/n*o;f.x=u*Math.cos(p),f.y=u*Math.sin(p),l.push(f.x,f.y,f.z),c.push(0,0,1),m.x=(f.x/t+1)/2,m.y=(f.y/t+1)/2,h.push(m.x,m.y)}u+=d}for(let y=0;y<i;y++){let _=y*(n+1);for(let p=0;p<n;p++){let x=p+_,b=x,M=x+n+1,P=x+n+2,R=x+1;a.push(b,M,R),a.push(M,P,R)}}this.setIndex(a),this.setAttribute("position",new It(l,3)),this.setAttribute("normal",new It(c,3)),this.setAttribute("uv",new It(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Ro=class s extends nn{constructor(e=new Er([new Ae(0,.5),new Ae(-.5,-.5),new Ae(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],i=[],r=[],o=[],a=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(a,l,h),a+=l,l=0;this.setIndex(n),this.setAttribute("position",new It(i,3)),this.setAttribute("normal",new It(r,3)),this.setAttribute("uv",new It(o,2));function c(h){let u=i.length/3,d=h.extractPoints(t),f=d.shape,m=d.holes;ho.isClockWise(f)===!1&&(f=f.reverse());for(let _=0,p=m.length;_<p;_++){let x=m[_];ho.isClockWise(x)===!0&&(m[_]=x.reverse())}let y=ho.triangulateShape(f,m);for(let _=0,p=m.length;_<p;_++){let x=m[_];f=f.concat(x)}for(let _=0,p=f.length;_<p;_++){let x=f[_];i.push(x.x,x.y,0),r.push(0,0,1),o.push(x.x,x.y)}for(let _=0,p=y.length;_<p;_++){let x=y[_],b=x[0]+u,M=x[1]+u,P=x[2]+u;n.push(b,M,P),l+=3}}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON(),t=this.parameters.shapes;return By(t,e)}static fromJSON(e,t){let n=[];for(let i=0,r=e.shapes.length;i<r;i++){let o=t[e.shapes[i]];n.push(o)}return new s(n,e.curveSegments)}};function By(s,e){if(e.shapes=[],Array.isArray(s))for(let t=0,n=s.length;t<n;t++){let i=s[t];e.shapes.push(i.uuid)}else e.shapes.push(s.uuid);return e}var Ks=class s extends nn{constructor(e=1,t=32,n=16,i=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:i,phiLength:r,thetaStart:o,thetaLength:a},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(o+a,Math.PI),c=0,h=[],u=new O,d=new O,f=[],m=[],y=[],_=[];for(let p=0;p<=n;p++){let x=[],b=p/n,M=o+b*a,P=e*Math.cos(M),R=Math.sqrt(e*e-P*P),E=0;p===0&&o===0?E=.5/t:p===n&&l===Math.PI&&(E=-.5/t);for(let A=0;A<=t;A++){let B=A/t,I=i+B*r;u.x=-R*Math.cos(I),u.y=P,u.z=R*Math.sin(I),m.push(u.x,u.y,u.z),d.copy(u).normalize(),y.push(d.x,d.y,d.z),_.push(B+E,1-b),x.push(c++)}h.push(x)}for(let p=0;p<n;p++)for(let x=0;x<t;x++){let b=h[p][x+1],M=h[p][x],P=h[p+1][x],R=h[p+1][x+1];(p!==0||o>0)&&f.push(b,M,R),(p!==n-1||l<Math.PI)&&f.push(M,P,R)}this.setIndex(f),this.setAttribute("position",new It(m,3)),this.setAttribute("normal",new It(y,3)),this.setAttribute("uv",new It(_,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}};var Dt=class s extends nn{constructor(e=1,t=.4,n=12,i=48,r=Math.PI*2,o=0,a=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:i,arc:r,thetaStart:o,thetaLength:a},n=Math.floor(n),i=Math.floor(i);let l=[],c=[],h=[],u=[],d=new O,f=new O,m=new O;for(let y=0;y<=n;y++){let _=o+y/n*a;for(let p=0;p<=i;p++){let x=p/i*r;f.x=(e+t*Math.cos(_))*Math.cos(x),f.y=(e+t*Math.cos(_))*Math.sin(x),f.z=t*Math.sin(_),c.push(f.x,f.y,f.z),d.x=e*Math.cos(x),d.y=e*Math.sin(x),m.subVectors(f,d).normalize(),h.push(m.x,m.y,m.z),u.push(p/i),u.push(y/n)}}for(let y=1;y<=n;y++)for(let _=1;_<=i;_++){let p=(i+1)*y+_-1,x=(i+1)*(y-1)+_-1,b=(i+1)*(y-1)+_,M=(i+1)*y+_;l.push(p,x,M),l.push(x,b,M)}this.setIndex(l),this.setAttribute("position",new It(c,3)),this.setAttribute("normal",new It(h,3)),this.setAttribute("uv",new It(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new s(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc,e.thetaStart,e.thetaLength)}};var Co=class s extends nn{constructor(e=new Sr(new O(-1,-1,0),new O(-1,1,0),new O(1,1,0)),t=64,n=1,i=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:i,closed:r};let o=e.computeFrenetFrames(t,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new O,l=new O,c=new Ae,h=new O,u=[],d=[],f=[],m=[];y(),this.setIndex(m),this.setAttribute("position",new It(u,3)),this.setAttribute("normal",new It(d,3)),this.setAttribute("uv",new It(f,2));function y(){for(let b=0;b<t;b++)_(b);_(r===!1?t:0),x(),p()}function _(b){h=e.getPointAt(b/t,h);let M=o.normals[b],P=o.binormals[b];for(let R=0;R<=i;R++){let E=R/i*Math.PI*2,A=Math.sin(E),B=-Math.cos(E);l.x=B*M.x+A*P.x,l.y=B*M.y+A*P.y,l.z=B*M.z+A*P.z,l.normalize(),d.push(l.x,l.y,l.z),a.x=h.x+n*l.x,a.y=h.y+n*l.y,a.z=h.z+n*l.z,u.push(a.x,a.y,a.z)}}function p(){for(let b=1;b<=t;b++)for(let M=1;M<=i;M++){let P=(i+1)*(b-1)+(M-1),R=(i+1)*b+(M-1),E=(i+1)*b+M,A=(i+1)*(b-1)+M;m.push(P,R,A),m.push(R,E,A)}}function x(){for(let b=0;b<=t;b++)for(let M=0;M<=i;M++)c.x=b/t,c.y=M/i,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new s(new od[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}};function Ur(s){let e={};for(let t in s){e[t]={};for(let n in s[t]){let i=s[t][n];if(h0(i))i.isRenderTargetTexture?(Ct("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=i.clone();else if(Array.isArray(i))if(h0(i[0])){let r=[];for(let o=0,a=i.length;o<a;o++)r[o]=i[o].clone();e[t][n]=r}else e[t][n]=i.slice();else e[t][n]=i}}return e}function oi(s){let e={};for(let t=0;t<s.length;t++){let n=Ur(s[t]);for(let i in n)e[i]=n[i]}return e}function h0(s){return s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)}function zy(s){let e=[];for(let t=0;t<s.length;t++)e.push(s[t].clone());return e}function Bd(s){let e=s.getRenderTarget();return e===null?s.outputColorSpace:e.isXRRenderTarget===!0?e.texture.colorSpace:qt.workingColorSpace}var fi={clone:Ur,merge:oi},Gy=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Vy=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,mn=class extends ti{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Gy,this.fragmentShader=Vy,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=Ur(e.uniforms),this.uniformsGroups=zy(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let i in this.uniforms){let o=this.uniforms[i].value;o&&o.isTexture?t.uniforms[i]={type:"t",value:o.toJSON(e).uuid}:o&&o.isColor?t.uniforms[i]={type:"c",value:o.getHex()}:o&&o.isVector2?t.uniforms[i]={type:"v2",value:o.toArray()}:o&&o.isVector3?t.uniforms[i]={type:"v3",value:o.toArray()}:o&&o.isVector4?t.uniforms[i]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?t.uniforms[i]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?t.uniforms[i]={type:"m4",value:o.toArray()}:t.uniforms[i]={value:o}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let i in this.extensions)this.extensions[i]===!0&&(n[i]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let i=e.uniforms[n];switch(this.uniforms[n]={},i.type){case"t":this.uniforms[n].value=t[i.value]||null;break;case"c":this.uniforms[n].value=new it().setHex(i.value);break;case"v2":this.uniforms[n].value=new Ae().fromArray(i.value);break;case"v3":this.uniforms[n].value=new O().fromArray(i.value);break;case"v4":this.uniforms[n].value=new an().fromArray(i.value);break;case"m3":this.uniforms[n].value=new zt().fromArray(i.value);break;case"m4":this.uniforms[n].value=new At().fromArray(i.value);break;default:this.uniforms[n].value=i.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let n in e.extensions)this.extensions[n]=e.extensions[n];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Po=class extends mn{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},sn=class extends ti{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new it(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new it(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Go,this.normalScale=new Ae(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oi,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},ui=class extends sn{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:"",PHYSICAL:""},this.type="MeshPhysicalMaterial",this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new Ae(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,Object.defineProperty(this,"reflectivity",{get:function(){return Wt(2.5*(this.ior-1)/(this.ior+1),0,1)},set:function(t){this.ior=(1+.4*t)/(1-.4*t)}}),this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new it(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new it(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new it(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return mr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){mr('MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".'),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:"",PHYSICAL:""},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}};var Wa=class extends ti{constructor(e){super(),this.isMeshNormalMaterial=!0,this.type="MeshNormalMaterial",this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Go,this.normalScale=new Ae(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}},Xa=class extends ti{constructor(e){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new it(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new it(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Go,this.normalScale=new Ae(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Oi,this.combine=Qc,this.reflectivity=1,this.envMapIntensity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.envMapIntensity=e.envMapIntensity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Gc=class extends ti{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=W0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Vc=class extends ti{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ws(s,e){return!s||s.constructor===e?s:typeof e.BYTES_PER_ELEMENT=="number"?new e(s):Array.prototype.slice.call(s)}function ya(s){return s!==void 0&&s.inTangents!==void 0&&s.outTangents!==void 0}function Wy(s){function e(i,r){return s[i]-s[r]}let t=s.length,n=new Array(t);for(let i=0;i!==t;++i)n[i]=i;return n.sort(e),n}function u0(s,e,t){let n=s.length,i=new s.constructor(n);for(let r=0,o=0;o!==n;++r){let a=t[r]*e;for(let l=0;l!==e;++l)i[o++]=s[a+l]}return i}function Xy(s,e,t,n){let i=1,r=s[0];for(;r!==void 0&&r[n]===void 0;)r=s[i++];if(r===void 0)return;let o=r[n];if(o!==void 0)if(Array.isArray(o))do o=r[n],o!==void 0&&(e.push(r.time),t.push(...o)),r=s[i++];while(r!==void 0);else if(o.toArray!==void 0)do o=r[n],o!==void 0&&(e.push(r.time),o.toArray(t,t.length)),r=s[i++];while(r!==void 0);else do o=r[n],o!==void 0&&(e.push(r.time),t.push(o)),r=s[i++];while(r!==void 0)}var ss=class{constructor(e,t,n,i){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=i!==void 0?i:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,i=t[n],r=t[n-1];e:{t:{let o;n:{i:if(!(e<i)){for(let a=n+2;;){if(i===void 0){if(e<r)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=i,i=t[++n],e<i)break t}o=t.length;break n}if(!(e>=r)){let a=t[1];e<a&&(n=2,r=a);for(let l=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(i=r,r=t[--n-1],e>=r)break t}o=n,n=0;break n}break e}for(;n<o;){let a=n+o>>>1;e<t[a]?o=a:n=a+1}if(i=t[n],r=t[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(i===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,i)}return this.interpolate_(n,r,e,i)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i;for(let o=0;o!==i;++o)t[o]=n[r+o];return t}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},Wc=class extends ss{constructor(e,t,n,i){super(e,t,n,i),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:fr,endingEnd:fr}}intervalChanged_(e,t,n){let i=this.parameterPositions,r=e-2,o=e+1,a=i[r],l=i[o];if(a===void 0)switch(this.getSettings_().endingStart){case pr:r=e,a=2*t-n;break;case Sa:r=i.length-2,a=t+i[r]-i[r+1];break;default:r=e,a=n}if(l===void 0)switch(this.getSettings_().endingEnd){case pr:o=e,l=2*n-t;break;case Sa:o=1,l=n+i[1]-i[0];break;default:o=e-1,l=t}let c=(n-t)*.5,h=this.valueSize;this._weightPrev=c/(t-a),this._weightNext=c/(l-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,m=(n-t)/(i-t),y=m*m,_=y*m,p=-d*_+2*d*y-d*m,x=(1+d)*_+(-1.5-2*d)*y+(-.5+d)*m+1,b=(-1-f)*_+(1.5+f)*y+.5*m,M=f*_-f*y;for(let P=0;P!==a;++P)r[P]=p*o[h+P]+x*o[c+P]+b*o[l+P]+M*o[u+P];return r}},qa=class extends ss{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=(n-t)/(i-t),u=1-h;for(let d=0;d!==a;++d)r[d]=o[c+d]*u+o[l+d]*h;return r}},Xc=class extends ss{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e){return this.copySampleValue_(e-1)}},qc=class extends ss{interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=e*a,c=l-a,h=this.inTangents,u=this.outTangents;if(!h||!u){let m=(n-t)/(i-t),y=1-m;for(let _=0;_!==a;++_)r[_]=o[c+_]*y+o[l+_]*m;return r}let d=a*2,f=e-1;for(let m=0;m!==a;++m){let y=o[c+m],_=o[l+m],p=f*d+m*2,x=u[p],b=u[p+1],M=e*d+m*2,P=h[M],R=h[M+1],E=Yy(n,t,x,P,i);r[m]=lm(E,y,b,R,_)}return r}};function lm(s,e,t,n,i){let r=1-s;return r*r*r*e+3*r*r*s*t+3*r*s*s*n+s*s*s*i}function qy(s,e,t,n,i){let r=1-s;return 3*r*r*(t-e)+6*r*s*(n-t)+3*s*s*(i-n)}function Yy(s,e,t,n,i){let r=(s-e)/(i-e);for(let o=0;o<8;o++){let a=lm(r,e,t,n,i)-s;if(Math.abs(a)<1e-10)break;let l=qy(r,e,t,n,i);if(Math.abs(l)<1e-10)break;r=Math.max(0,Math.min(1,r-a/l))}return r}var vi=class{constructor(e,t,n,i){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ws(t,this.TimeBufferType),this.values=Ws(n,this.ValueBufferType),this.setInterpolation(i||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ws(e.times,Array),values:Ws(e.values,Array)};let i=e.getInterpolation();i!==e.DefaultInterpolation&&(n.interpolation=i),ya(e.settings)&&(n.settings={inTangents:Ws(e.settings.inTangents,Array),outTangents:Ws(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Xc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new qa(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Wc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new qc(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case gr:t=this.InterpolantFactoryMethodDiscrete;break;case _r:t=this.InterpolantFactoryMethodLinear;break;case Sc:t=this.InterpolantFactoryMethodSmooth;break;case sd:t=this.InterpolantFactoryMethodBezier;break}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return Ct("KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return gr;case this.InterpolantFactoryMethodLinear:return _r;case this.InterpolantFactoryMethodSmooth:return Sc;case this.InterpolantFactoryMethodBezier:return sd}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]+=e;ya(this.settings)&&(d0(this.settings.inTangents,e),d0(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,i=t.length;n!==i;++n)t[n]*=e;ya(this.settings)&&(f0(this.settings.inTangents,e),f0(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,i=n.length,r=0,o=i-1;for(;r!==i&&n[r]<e;)++r;for(;o!==-1&&n[o]>t;)--o;if(++o,r!==0||o!==i){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(Ht("KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,i=this.values,r=n.length;r===0&&(Ht("KeyframeTrack: Track is empty.",this),e=!1);let o=null;for(let a=0;a!==r;a++){let l=n[a];if(typeof l=="number"&&isNaN(l)){Ht("KeyframeTrack: Time is not a valid number.",this,a,l),e=!1;break}if(o!==null&&o>l){Ht("KeyframeTrack: Out of order keys.",this,a,l,o),e=!1;break}o=l}if(i!==void 0&&L_(i))for(let a=0,l=i.length;a!==l;++a){let c=i[a];if(isNaN(c)){Ht("KeyframeTrack: Value is not a valid number.",this,a,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),i=this.getInterpolation()===Sc,r=e.length-1,o=1;for(let a=1;a<r;++a){let l=!1,c=e[a],h=e[a+1];if(c!==h&&(a!==1||c!==e[0]))if(i)l=!0;else{let u=a*n,d=u-n,f=u+n;for(let m=0;m!==n;++m){let y=t[u+m];if(y!==t[d+m]||y!==t[f+m]){l=!0;break}}}if(l){if(a!==o){e[o]=e[a];let u=a*n,d=o*n;for(let f=0;f!==n;++f)t[d+f]=t[u+f]}++o}}if(r>0){e[o]=e[r];for(let a=r*n,l=o*n,c=0;c!==n;++c)t[l+c]=t[a+c];++o}return o!==e.length?(this.times=e.slice(0,o),this.values=t.slice(0,o*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=this.constructor,i=new n(this.name,e,t);return i.createInterpolant=this.createInterpolant,ya(this.settings)&&(i.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),i}};function d0(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]+=e}function f0(s,e){for(let t=0,n=s.length;t!==n;t+=2)s[t]*=e}vi.prototype.ValueTypeName="";vi.prototype.TimeBufferType=Float32Array;vi.prototype.ValueBufferType=Float32Array;vi.prototype.DefaultInterpolation=_r;var ws=class extends vi{constructor(e,t,n){super(e,t,n)}};ws.prototype.ValueTypeName="bool";ws.prototype.ValueBufferType=Array;ws.prototype.DefaultInterpolation=gr;ws.prototype.InterpolantFactoryMethodLinear=void 0;ws.prototype.InterpolantFactoryMethodSmooth=void 0;var Ya=class extends vi{constructor(e,t,n,i){super(e,t,n,i)}};Ya.prototype.ValueTypeName="color";var As=class extends vi{constructor(e,t,n,i){super(e,t,n,i)}};As.prototype.ValueTypeName="number";var Yc=class extends ss{constructor(e,t,n,i){super(e,t,n,i)}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=(n-t)/(i-t),c=e*a;for(let h=c+a;c!==h;c+=4)_n.slerpFlat(r,0,o,c-a,o,c,l);return r}},Rs=class extends vi{constructor(e,t,n,i){super(e,t,n,i)}InterpolantFactoryMethodLinear(e){return new Yc(this.times,this.values,this.getValueSize(),e)}};Rs.prototype.ValueTypeName="quaternion";Rs.prototype.InterpolantFactoryMethodSmooth=void 0;var Cs=class extends vi{constructor(e,t,n){super(e,t,n)}};Cs.prototype.ValueTypeName="string";Cs.prototype.ValueBufferType=Array;Cs.prototype.DefaultInterpolation=gr;Cs.prototype.InterpolantFactoryMethodLinear=void 0;Cs.prototype.InterpolantFactoryMethodSmooth=void 0;var js=class extends vi{constructor(e,t,n,i){super(e,t,n,i)}};js.prototype.ValueTypeName="vector";var Ar=class{constructor(e="",t=-1,n=[],i=kh){this.name=e,this.tracks=n,this.duration=t,this.blendMode=i,this.uuid=Ji(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,i=1/(e.fps||1);for(let o=0,a=n.length;o!==a;++o)t.push(jy(n[o]).scale(i));let r=new this(e.name,e.duration,t,e.blendMode);return r.uuid=e.uuid,r.userData=JSON.parse(e.userData||"{}"),r}static toJSON(e){let t=[],n=e.tracks,i={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let r=0,o=n.length;r!==o;++r)t.push(vi.toJSON(n[r]));return i}static CreateFromMorphTargetSequence(e,t,n,i){let r=t.length,o=[];for(let a=0;a<r;a++){let l=[],c=[];l.push((a+r-1)%r,a,(a+1)%r),c.push(0,1,0);let h=Wy(l);l=u0(l,1,h),c=u0(c,1,h),!i&&l[0]===0&&(l.push(r),c.push(c[0])),o.push(new As(".morphTargetInfluences["+t[a].name+"]",l,c).scale(1/n))}return new this(e,-1,o)}static findByName(e,t){let n=e;if(!Array.isArray(e)){let i=e;n=i.geometry&&i.geometry.animations||i.animations}for(let i=0;i<n.length;i++)if(n[i].name===t)return n[i];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let i={},r=/^([\w-]*?)([\d]+)$/;for(let a=0,l=e.length;a<l;a++){let c=e[a],h=c.name.match(r);if(h&&h.length>1){let u=h[1],d=i[u];d||(i[u]=d=[]),d.push(c)}}let o=[];for(let a in i)o.push(this.CreateFromMorphTargetSequence(a,i[a],t,n));return o}resetDuration(){let e=this.tracks,t=0;for(let n=0,i=e.length;n!==i;++n){let r=this.tracks[n];t=Math.max(t,r.times[r.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e=e&&this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let n=0;n<this.tracks.length;n++)e.push(this.tracks[n].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function Ky(s){switch(s.toLowerCase()){case"scalar":case"double":case"float":case"number":case"integer":return As;case"vector":case"vector2":case"vector3":case"vector4":return js;case"color":return Ya;case"quaternion":return Rs;case"bool":case"boolean":return ws;case"string":return Cs}throw new Error("THREE.KeyframeTrack: Unsupported typeName: "+s)}function jy(s){if(s.type===void 0)throw new Error("THREE.KeyframeTrack: track type undefined, can not parse");let e=Ky(s.type);if(s.times===void 0){let n=[],i=[];Xy(s.keys,n,i,"value"),s.times=n,s.values=i}let t;return e.parse!==void 0?t=e.parse(s):t=new e(s.name,s.times,s.values,s.interpolation),ya(s.settings)&&(t.settings={inTangents:Ws(s.settings.inTangents,Float32Array),outTangents:Ws(s.settings.outTangents,Float32Array)}),t}var ns={enabled:!1,files:{},add:function(s,e){this.enabled!==!1&&(p0(s)||(this.files[s]=e))},get:function(s){if(this.enabled!==!1&&!p0(s))return this.files[s]},remove:function(s){delete this.files[s]},clear:function(){this.files={}}};function p0(s){try{let e=s.slice(s.indexOf(":")+1);return new URL(e).protocol==="blob:"}catch{return!1}}var $s=class{constructor(e,t,n){let i=this,r=!1,o=0,a=0,l,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(h){a++,r===!1&&i.onStart!==void 0&&i.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,i.onProgress!==void 0&&i.onProgress(h,o,a),o===a&&(r=!1,i.onLoad!==void 0&&i.onLoad())},this.itemError=function(h){i.onError!==void 0&&i.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),l?l(h):h},this.setURLModifier=function(h){return l=h,this},this.addHandler=function(h,u){return c.push(h,u),this},this.removeHandler=function(h){let u=c.indexOf(h);return u!==-1&&c.splice(u,2),this},this.getHandler=function(h){for(let u=0,d=c.length;u<d;u+=2){let f=c[u],m=c[u+1];if(f.global&&(f.lastIndex=0),f.test(h))return m}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},cm=new $s,rs=class{constructor(e){this.manager=e!==void 0?e:cm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(i,r){n.load(e,i,t,r)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};rs.DEFAULT_MATERIAL_NAME="__DEFAULT";var xs={},hd=class extends Error{constructor(e,t){super(e),this.response=t}},Io=class extends rs{constructor(e){super(e),this.mimeType="",this.responseType="",this._abortController=new AbortController}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=ns.get(`file:${e}`);if(r!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(r),this.manager.itemEnd(e)},0);return}if(xs[e]!==void 0){xs[e].push({onLoad:t,onProgress:n,onError:i});return}xs[e]=[],xs[e].push({onLoad:t,onProgress:n,onError:i});let o=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?"include":"same-origin",priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),a=this.mimeType,l=this.responseType;fetch(o).then(c=>{if(c.status===200||c.status===0){if(c.status===0&&Ct("FileLoader: HTTP Status 0 received."),typeof ReadableStream>"u"||c.body===void 0||c.body.getReader===void 0)return c;let h=xs[e],u=c.body.getReader(),d=c.headers.get("X-File-Size")||c.headers.get("Content-Length"),f=d?parseInt(d):0,m=f!==0,y=0,_=new ReadableStream({start(p){x();function x(){u.read().then(({done:b,value:M})=>{if(b)p.close();else{y+=M.byteLength;let P=new ProgressEvent("progress",{lengthComputable:m,loaded:y,total:f});for(let R=0,E=h.length;R<E;R++){let A=h[R];A.onProgress&&A.onProgress(P)}p.enqueue(M),x()}},b=>{p.error(b)})}}});return new Response(_)}else throw new hd(`fetch for "${c.url}" responded with ${c.status}: ${c.statusText}`,c)}).then(c=>{switch(l){case"arraybuffer":return c.arrayBuffer();case"blob":return c.blob();case"document":return c.text().then(h=>new DOMParser().parseFromString(h,a));case"json":return c.json();default:if(a==="")return c.text();{let u=/charset="?([^;"\s]*)"?/i.exec(a),d=u&&u[1]?u[1].toLowerCase():void 0,f=new TextDecoder(d);return c.arrayBuffer().then(m=>f.decode(m))}}}).then(c=>{ns.add(`file:${e}`,c);let h=xs[e];delete xs[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onLoad&&f.onLoad(c)}}).catch(c=>{let h=xs[e];if(h===void 0)throw this.manager.itemError(e),c;delete xs[e];for(let u=0,d=h.length;u<d;u++){let f=h[u];f.onError&&f.onError(c)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var oo=new WeakMap,Kc=class extends rs{constructor(e){super(e)}load(e,t,n,i){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=ns.get(`image:${e}`);if(o!==void 0){if(o.complete===!0)r.manager.itemStart(e),setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);else{let u=oo.get(o);u===void 0&&(u=[],oo.set(o,u)),u.push({onLoad:t,onError:i})}return o}let a=mo("img");function l(){h(),t&&t(this);let u=oo.get(this)||[];for(let d=0;d<u.length;d++){let f=u[d];f.onLoad&&f.onLoad(this)}oo.delete(this),r.manager.itemEnd(e)}function c(u){h(),i&&i(u),ns.remove(`image:${e}`);let d=oo.get(this)||[];for(let f=0;f<d.length;f++){let m=d[f];m.onError&&m.onError(u)}oo.delete(this),r.manager.itemError(e),r.manager.itemEnd(e)}function h(){a.removeEventListener("load",l,!1),a.removeEventListener("error",c,!1)}return a.addEventListener("load",l,!1),a.addEventListener("error",c,!1),e.slice(0,5)!=="data:"&&this.crossOrigin!==void 0&&(a.crossOrigin=this.crossOrigin),ns.add(`image:${e}`,a),r.manager.itemStart(e),a.fetchPriority=this.priority,a.src=e,a}};var Ka=class extends rs{constructor(e){super(e)}load(e,t,n,i){let r=new Ln,o=new Kc(this.manager);return o.setPriority(this.priority),o.setCache(this.cache),o.setCrossOrigin(this.crossOrigin),o.setPath(this.path),o.load(e,function(a){r.image=a,r.needsUpdate=!0,t!==void 0&&t(r)},n,i),r}},Rr=class extends tn{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new it(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},Cr=class extends Rr{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new it(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},td=new At,m0=new O,g0=new O,Do=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ae(512,512),this.mapType=Jn,this.map=null,this.mapPass=null,this.matrix=new At,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new qs,this._frameExtents=new Ae(1,1),this._viewportCount=1,this._viewports=[new an(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;m0.setFromMatrixPosition(e.matrixWorld),t.position.copy(m0),g0.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(g0),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,i){td.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(td,e.coordinateSystem,e.reversedDepth);let r=this._frameExtents,o=i?i.z/r.x:1,a=i?i.w/r.y:1,l=i?i.x/r.x:0,c=i?i.y/r.y:0;e.coordinateSystem===po||e.reversedDepth?t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,1,0,0,0,0,1):t.set(.5*o,0,0,.5*o+l,0,.5*a,0,.5*a+c,0,0,.5,.5,0,0,0,1),t.multiply(td)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},bc=new O,Mc=new _n,ts=new O,ja=class extends tn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new At,this.projectionMatrix=new At,this.projectionMatrixInverse=new At,this.coordinateSystem=Ni,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(bc,Mc,ts),ts.x===1&&ts.y===1&&ts.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(bc,Mc,ts.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(bc,Mc,ts),ts.x===1&&ts.y===1&&ts.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(bc,Mc,ts.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Vs=new O,_0=new Ae,y0=new Ae,Hn=class extends ja{constructor(e=50,t=1,n=.1,i=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=i,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=yr*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(xa*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return yr*2*Math.atan(Math.tan(xa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){Vs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(Vs.x,Vs.y).multiplyScalar(-e/Vs.z),Vs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Vs.x,Vs.y).multiplyScalar(-e/Vs.z)}getViewSize(e,t){return this.getViewBounds(e,_0,y0),t.subVectors(y0,_0)}setViewOffset(e,t,n,i,r,o){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(xa*.5*this.fov)/this.zoom,n=2*t,i=this.aspect*n,r=-.5*i,o=this.view;if(this.view!==null&&this.view.enabled){let l=o.fullWidth,c=o.fullHeight;r+=o.offsetX*i/l,t-=o.offsetY*n/c,i*=o.width/l,n*=o.height/c}let a=this.filmOffset;a!==0&&(r+=e*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+i,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},ud=class extends Do{constructor(){super(new Hn(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=yr*2*e.angle*this.focus,i=this.mapSize.width/this.mapSize.height*this.aspect,r=e.distance||t.far;(n!==t.fov||i!==t.aspect||r!==t.far)&&(t.fov=n,t.aspect=i,t.far=r,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},Pr=class extends Rr{constructor(e,t,n=0,i=Math.PI/3,r=0,o=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.target=new tn,this.distance=n,this.angle=i,this.penumbra=r,this.decay=o,this.map=null,this.shadow=new ud}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},dd=class extends Do{constructor(){super(new Hn(90,1,.5,500)),this.isPointLightShadow=!0}},di=class extends Rr{constructor(e,t,n=0,i=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=i,this.shadow=new dd}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},ji=class extends ja{constructor(e=-1,t=1,n=1,i=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=i,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,i,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=i,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,i=(this.top+this.bottom)/2,r=n-e,o=n+e,a=i+t,l=i-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=c*this.view.offsetX,o=r+c*this.view.width,a-=h*this.view.offsetY,l=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,l,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},fd=class extends Do{constructor(){super(new ji(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Hi=class extends Rr{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(tn.DEFAULT_UP),this.updateMatrix(),this.target=new tn,this.shadow=new fd}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}};var Ps=class{static extractUrlBase(e){let t=e.lastIndexOf("/");return t===-1?"./":e.slice(0,t+1)}static resolveURL(e,t){return typeof e!="string"||e===""?"":(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,"$1")),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}};var nd=new WeakMap,$a=class extends rs{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>"u"&&Ct("ImageBitmapLoader: createImageBitmap() not supported."),typeof fetch>"u"&&Ct("ImageBitmapLoader: fetch() not supported."),this.options={premultiplyAlpha:"none"},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,i){e===void 0&&(e=""),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let r=this,o=ns.get(`image-bitmap:${e}`);if(o!==void 0){if(r.manager.itemStart(e),o.then){o.then(c=>{nd.has(o)===!0?(i&&i(nd.get(o)),r.manager.itemError(e),r.manager.itemEnd(e)):(t&&t(c),r.manager.itemEnd(e))});return}setTimeout(function(){t&&t(o),r.manager.itemEnd(e)},0);return}let a={};a.credentials=this.withCredentials||this.crossOrigin!=="anonymous"?"include":"same-origin",a.headers=this.requestHeader,a.priority=this.priority,a.cache=this.cache,a.signal=typeof AbortSignal.any=="function"?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let l=fetch(e,a).then(function(c){return c.blob()}).then(function(c){return createImageBitmap(c,Object.assign({},r.options,{colorSpaceConversion:"none"}))}).then(function(c){return ns.add(`image-bitmap:${e}`,c),t&&t(c),r.manager.itemEnd(e),c}).catch(function(c){i&&i(c),nd.set(l,c),ns.remove(`image-bitmap:${e}`),r.manager.itemError(e),r.manager.itemEnd(e)});ns.add(`image-bitmap:${e}`,l),r.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}};var ao=-90,lo=1,Lo=class extends tn{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let i=new Hn(ao,lo,e,t);i.layers=this.layers,this.add(i);let r=new Hn(ao,lo,e,t);r.layers=this.layers,this.add(r);let o=new Hn(ao,lo,e,t);o.layers=this.layers,this.add(o);let a=new Hn(ao,lo,e,t);a.layers=this.layers,this.add(a);let l=new Hn(ao,lo,e,t);l.layers=this.layers,this.add(l);let c=new Hn(ao,lo,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,i,r,o,a,l]=t;for(let c of t)this.remove(c);if(e===Ni)n.up.set(0,1,0),n.lookAt(1,0,0),i.up.set(0,1,0),i.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else if(e===po)n.up.set(0,-1,0),n.lookAt(-1,0,0),i.up.set(0,-1,0),i.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:i}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,l,c,h]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),m=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let _=!1;e.isWebGLRenderer===!0?_=e.state.buffers.depth.getReversed():_=e.reversedDepthBuffer,e.setRenderTarget(n,0,i),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,r),e.setRenderTarget(n,1,i),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,2,i),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,3,i),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(n,4,i),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=y,e.setRenderTarget(n,5,i),_&&e.autoClear===!1&&e.clearDepth(),e.render(t,h),e.setRenderTarget(u,d,f),e.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},jc=class extends Hn{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Za=class{constructor(){this._previousTime=0,this._currentTime=0,this._startTime=performance.now(),this._delta=0,this._elapsed=0,this._timescale=1,this._document=null,this._pageVisibilityHandler=null}connect(e){this._document=e,e.hidden!==void 0&&(this._pageVisibilityHandler=$y.bind(this),e.addEventListener("visibilitychange",this._pageVisibilityHandler,!1))}disconnect(){this._pageVisibilityHandler!==null&&(this._document.removeEventListener("visibilitychange",this._pageVisibilityHandler),this._pageVisibilityHandler=null),this._document=null}getDelta(){return this._delta/1e3}getElapsed(){return this._elapsed/1e3}getTimescale(){return this._timescale}setTimescale(e){return this._timescale=e,this}reset(){return this._currentTime=performance.now()-this._startTime,this}dispose(){this.disconnect()}update(e){return this._pageVisibilityHandler!==null&&this._document.hidden===!0?this._delta=0:(this._previousTime=this._currentTime,this._currentTime=(e!==void 0?e:performance.now())-this._startTime,this._delta=(this._currentTime-this._previousTime)*this._timescale,this._elapsed+=this._delta),this}};function $y(){this._document.hidden===!1&&this.reset()}var $c=class{constructor(e,t,n){this.binding=e,this.valueSize=n;let i,r,o;switch(t){case"quaternion":i=this._slerp,r=this._slerpAdditive,o=this._setAdditiveIdentityQuaternion,this.buffer=new Float64Array(n*6),this._workIndex=5;break;case"string":case"bool":i=this._select,r=this._select,o=this._setAdditiveIdentityOther,this.buffer=new Array(n*5);break;default:i=this._lerp,r=this._lerpAdditive,o=this._setAdditiveIdentityNumeric,this.buffer=new Float64Array(n*5)}this._mixBufferRegion=i,this._mixBufferRegionAdditive=r,this._setIdentity=o,this._origIndex=3,this._addIndex=4,this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,this.useCount=0,this.referenceCount=0}accumulate(e,t){let n=this.buffer,i=this.valueSize,r=e*i+i,o=this.cumulativeWeight;if(o===0){for(let a=0;a!==i;++a)n[r+a]=n[a];o=t}else{o+=t;let a=t/o;this._mixBufferRegion(n,r,0,a,i)}this.cumulativeWeight=o}accumulateAdditive(e){let t=this.buffer,n=this.valueSize,i=n*this._addIndex;this.cumulativeWeightAdditive===0&&this._setIdentity(),this._mixBufferRegionAdditive(t,i,0,e,n),this.cumulativeWeightAdditive+=e}apply(e){let t=this.valueSize,n=this.buffer,i=e*t+t,r=this.cumulativeWeight,o=this.cumulativeWeightAdditive,a=this.binding;if(this.cumulativeWeight=0,this.cumulativeWeightAdditive=0,r<1){let l=t*this._origIndex;this._mixBufferRegion(n,i,l,1-r,t)}o>0&&this._mixBufferRegionAdditive(n,i,this._addIndex*t,1,t);for(let l=t,c=t+t;l!==c;++l)if(n[l]!==n[l+t]){a.setValue(n,i);break}}saveOriginalState(){let e=this.binding,t=this.buffer,n=this.valueSize,i=n*this._origIndex;e.getValue(t,i);for(let r=n,o=i;r!==o;++r)t[r]=t[i+r%n];this._setIdentity(),this.cumulativeWeight=0,this.cumulativeWeightAdditive=0}restoreOriginalState(){let e=this.valueSize*3;this.binding.setValue(this.buffer,e)}_setAdditiveIdentityNumeric(){let e=this._addIndex*this.valueSize,t=e+this.valueSize;for(let n=e;n<t;n++)this.buffer[n]=0}_setAdditiveIdentityQuaternion(){this._setAdditiveIdentityNumeric(),this.buffer[this._addIndex*this.valueSize+3]=1}_setAdditiveIdentityOther(){let e=this._origIndex*this.valueSize,t=this._addIndex*this.valueSize;for(let n=0;n<this.valueSize;n++)this.buffer[t+n]=this.buffer[e+n]}_select(e,t,n,i,r){if(i>=.5)for(let o=0;o!==r;++o)e[t+o]=e[n+o]}_slerp(e,t,n,i){_n.slerpFlat(e,t,e,t,e,n,i)}_slerpAdditive(e,t,n,i,r){let o=this._workIndex*r;_n.multiplyQuaternionsFlat(e,o,e,t,e,n),_n.slerpFlat(e,t,e,t,e,o,i)}_lerp(e,t,n,i,r){let o=1-i;for(let a=0;a!==r;++a){let l=t+a;e[l]=e[l]*o+e[n+a]*i}}_lerpAdditive(e,t,n,i,r){for(let o=0;o!==r;++o){let a=t+o;e[a]=e[a]+e[n+o]*i}}},zd="\\[\\]\\.:\\/",Zy=new RegExp("["+zd+"]","g"),Gd="[^"+zd+"]",Jy="[^"+zd.replace("\\.","")+"]",Qy=/((?:WC+[\/:])*)/.source.replace("WC",Gd),ex=/(WCOD+)?/.source.replace("WCOD",Jy),tx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Gd),nx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Gd),ix=new RegExp("^"+Qy+ex+tx+nx+"$"),sx=["material","materials","bones","map"],pd=class{constructor(e,t,n){let i=n||fn.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,i)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,i=this._bindings[n];i!==void 0&&i.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let i=this._targetGroup.nCachedObjects_,r=n.length;i!==r;++i)n[i].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},fn=class s{constructor(e,t,n){this.path=t,this.parsedPath=n||s.parseTrackName(t),this.node=s.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new s.Composite(e,t,n):new s(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(Zy,"")}static parseTrackName(e){let t=ix.exec(e);if(t===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},i=n.nodeName&&n.nodeName.lastIndexOf(".");if(i!==void 0&&i!==-1){let r=n.nodeName.substring(i+1);sx.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,i),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===t||a.uuid===t)return a;let l=n(a.children);if(l)return l}return null},i=n(e.children);if(i)return i}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)e[t++]=n[i]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let i=0,r=n.length;i!==r;++i)n[i]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,i=t.propertyName,r=t.propertyIndex;if(e||(e=s.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e){Ct("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material){Ht("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.materials){Ht("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}e=e.material.materials;break;case"bones":if(!e.skeleton){Ht("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material){Ht("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!e.material.map){Ht("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}e=e.material.map;break;default:if(e[n]===void 0){Ht("PropertyBinding: Can not bind to objectName of node undefined.",this);return}e=e[n]}if(c!==void 0){if(e[c]===void 0){Ht("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);return}e=e[c]}}let o=e[i];if(o===void 0){let c=t.nodeName;Ht("PropertyBinding: Trying to update property for track: "+c+"."+i+" but it wasn't found.",e);return}let a=this.Versioning.None;this.targetObject=e,e.isMaterial===!0?a=this.Versioning.NeedsUpdate:e.isObject3D===!0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(r!==void 0){if(i==="morphTargetInfluences"){if(!e.geometry){Ht("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!e.geometry.morphAttributes){Ht("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}e.morphTargetDictionary[r]!==void 0&&(r=e.morphTargetDictionary[r])}l=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(l=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};fn.Composite=pd;fn.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};fn.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};fn.prototype.GetterByBindingType=[fn.prototype._getValue_direct,fn.prototype._getValue_array,fn.prototype._getValue_arrayElement,fn.prototype._getValue_toArray];fn.prototype.SetterByBindingTypeAndVersioning=[[fn.prototype._setValue_direct,fn.prototype._setValue_direct_setNeedsUpdate,fn.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[fn.prototype._setValue_array,fn.prototype._setValue_array_setNeedsUpdate,fn.prototype._setValue_array_setMatrixWorldNeedsUpdate],[fn.prototype._setValue_arrayElement,fn.prototype._setValue_arrayElement_setNeedsUpdate,fn.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[fn.prototype._setValue_fromArray,fn.prototype._setValue_fromArray_setNeedsUpdate,fn.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Zc=class{constructor(e,t,n=null,i=t.blendMode){this._mixer=e,this._clip=t,this._localRoot=n,this.blendMode=i;let r=t.tracks,o=r.length,a=new Array(o),l={endingStart:fr,endingEnd:fr};for(let c=0;c!==o;++c){let h=r[c].createInterpolant(null);a[c]=h,h.settings=l}this._interpolantSettings=l,this._interpolants=a,this._propertyBindings=new Array(o),this._cacheIndex=null,this._byClipCacheIndex=null,this._timeScaleInterpolant=null,this._restoreTimeScale=null,this._weightInterpolant=null,this.loop=z0,this._loopCount=-1,this._startTime=null,this.time=0,this.timeScale=1,this._effectiveTimeScale=1,this.weight=1,this._effectiveWeight=1,this.repetitions=1/0,this.paused=!1,this.enabled=!0,this.clampWhenFinished=!1,this.zeroSlopeAtStart=!0,this.zeroSlopeAtEnd=!0}play(){return this._mixer._activateAction(this),this}stop(){return this._mixer._deactivateAction(this),this.reset()}reset(){return this.paused=!1,this.enabled=!0,this.time=0,this._loopCount=-1,this._startTime=null,this.stopFading().stopWarping()}isRunning(){return this.enabled&&!this.paused&&this.timeScale!==0&&this._startTime===null&&this._mixer._isActiveAction(this)}isScheduled(){return this._mixer._isActiveAction(this)}startAt(e){return this._startTime=e,this}setLoop(e,t){return this.loop=e,this.repetitions=t,this}setEffectiveWeight(e){return this.weight=e,this._effectiveWeight=this.enabled?e:0,this.stopFading()}getEffectiveWeight(){return this._effectiveWeight}fadeIn(e){return this._scheduleFading(e,0,1)}fadeOut(e){return this._scheduleFading(e,1,0)}crossFadeFrom(e,t,n=!1){if(e.fadeOut(t),this.fadeIn(t),n===!0){let i=this._clip.duration,r=e._clip.duration,o=r/i,a=i/r;e._restoreTimeScale=e.timeScale,this._restoreTimeScale=this.timeScale,e.warp(1,o,t),this.warp(a,1,t)}return this}crossFadeTo(e,t,n=!1){return e.crossFadeFrom(this,t,n)}stopFading(){let e=this._weightInterpolant;return e!==null&&(this._weightInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this}setEffectiveTimeScale(e){return this.timeScale=e,this._effectiveTimeScale=this.paused?0:e,this.stopWarping()}getEffectiveTimeScale(){return this._effectiveTimeScale}setDuration(e){return this.timeScale=this._clip.duration/e,this.stopWarping()}syncWith(e){return this.time=e.time,this.timeScale=e.timeScale,this.stopWarping()}halt(e){return this.warp(this._effectiveTimeScale,0,e)}warp(e,t,n){let i=this._mixer,r=i.time,o=this.timeScale,a=this._timeScaleInterpolant;a===null&&(a=i._lendControlInterpolant(),this._timeScaleInterpolant=a);let l=a.parameterPositions,c=a.sampleValues;return l[0]=r,l[1]=r+n,c[0]=e/o,c[1]=t/o,this}stopWarping(){let e=this._timeScaleInterpolant;return e!==null&&(this._timeScaleInterpolant=null,this._mixer._takeBackControlInterpolant(e)),this._restoreTimeScale=null,this}getMixer(){return this._mixer}getClip(){return this._clip}getRoot(){return this._localRoot||this._mixer._root}_update(e,t,n,i){if(!this.enabled){this._updateWeight(e);return}let r=this._startTime;if(r!==null){let l=(e-r)*n;l<0||n===0?t=0:(this._startTime=null,t=n*l)}t*=this._updateTimeScale(e);let o=this._updateTime(t),a=this._updateWeight(e);if(a>0){let l=this._interpolants,c=this._propertyBindings;switch(this.blendMode){case V0:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(o),c[h].accumulateAdditive(a);break;case kh:default:for(let h=0,u=l.length;h!==u;++h)l[h].evaluate(o),c[h].accumulate(i,a)}}}_updateWeight(e){let t=0;if(this.enabled){t=this.weight;let n=this._weightInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(this.stopFading(),i===0&&(this.enabled=!1))}}return this._effectiveWeight=t,t}_updateTimeScale(e){let t=0;if(!this.paused){t=this.timeScale;let n=this._timeScaleInterpolant;if(n!==null){let i=n.evaluate(e)[0];t*=i,e>n.parameterPositions[1]&&(t===0?this.paused=!0:(this._restoreTimeScale!==null&&(t=this._restoreTimeScale),this.timeScale=t),this.stopWarping())}}return this._effectiveTimeScale=t,t}_updateTime(e){let t=this._clip.duration,n=this.loop,i=this.time+e,r=this._loopCount,o=n===G0;if(e===0)return r===-1?i:o&&(r&1)===1?t-i:i;if(n===Fh){r===-1&&(this._loopCount=0,this._setEndings(!0,!0,!1));e:{if(i>=t)i=t;else if(i<0)i=0;else{this.time=i;break e}this.clampWhenFinished?this.paused=!0:this.enabled=!1,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e<0?-1:1})}}else{if(r===-1&&(e>=0?(r=0,this._setEndings(!0,this.repetitions===0,o)):this._setEndings(this.repetitions===0,!0,o)),i>=t||i<0){let a=Math.floor(i/t);i-=t*a,r+=Math.abs(a);let l=this.repetitions-r;if(l<=0)this.clampWhenFinished?this.paused=!0:this.enabled=!1,i=e>0?t:0,this.time=i,this._mixer.dispatchEvent({type:"finished",action:this,direction:e>0?1:-1});else{if(l===1){let c=e<0;this._setEndings(c,!c,o)}else this._setEndings(!1,!1,o);this._loopCount=r,this.time=i,this._mixer.dispatchEvent({type:"loop",action:this,loopDelta:a})}}else this._loopCount=r,this.time=i;if(o&&(r&1)===1)return t-i}return i}_setEndings(e,t,n){let i=this._interpolantSettings;n?(i.endingStart=pr,i.endingEnd=pr):(e?i.endingStart=this.zeroSlopeAtStart?pr:fr:i.endingStart=Sa,t?i.endingEnd=this.zeroSlopeAtEnd?pr:fr:i.endingEnd=Sa)}_scheduleFading(e,t,n){let i=this._mixer,r=i.time,o=this._weightInterpolant;o===null&&(o=i._lendControlInterpolant(),this._weightInterpolant=o);let a=o.parameterPositions,l=o.sampleValues;return a[0]=r,l[0]=t,a[1]=r+e,l[1]=n,this}},rx=new Float32Array(1),Ja=class extends Ui{constructor(e){super(),this._root=e,this._initMemoryManager(),this._accuIndex=0,this.time=0,this.timeScale=1,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}_bindAction(e,t){let n=e._localRoot||this._root,i=e._clip.tracks,r=i.length,o=e._propertyBindings,a=e._interpolants,l=n.uuid,c=this._bindingsByRootAndName,h=c[l];h===void 0&&(h={},c[l]=h);for(let u=0;u!==r;++u){let d=i[u],f=d.name,m=h[f];if(m!==void 0)++m.referenceCount,o[u]=m;else{if(m=o[u],m!==void 0){m._cacheIndex===null&&(++m.referenceCount,this._addInactiveBinding(m,l,f));continue}let y=t&&t._propertyBindings[u].binding.parsedPath;m=new $c(fn.create(n,f,y),d.ValueTypeName,d.getValueSize()),++m.referenceCount,this._addInactiveBinding(m,l,f),o[u]=m}a[u].resultBuffer=m.buffer}}_activateAction(e){if(!this._isActiveAction(e)){if(e._cacheIndex===null){let n=(e._localRoot||this._root).uuid,i=e._clip.uuid,r=this._actionsByClip[i];this._bindAction(e,r&&r.knownActions[0]),this._addInactiveAction(e,i,n)}let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];r.useCount++===0&&(this._lendBinding(r),r.saveOriginalState())}this._lendAction(e)}}_deactivateAction(e){if(this._isActiveAction(e)){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];--r.useCount===0&&(r.restoreOriginalState(),this._takeBackBinding(r))}this._takeBackAction(e)}}_initMemoryManager(){this._actions=[],this._nActiveActions=0,this._actionsByClip={},this._bindings=[],this._nActiveBindings=0,this._bindingsByRootAndName={},this._controlInterpolants=[],this._nActiveControlInterpolants=0;let e=this;this.stats={actions:{get total(){return e._actions.length},get inUse(){return e._nActiveActions}},bindings:{get total(){return e._bindings.length},get inUse(){return e._nActiveBindings}},controlInterpolants:{get total(){return e._controlInterpolants.length},get inUse(){return e._nActiveControlInterpolants}}}}_isActiveAction(e){let t=e._cacheIndex;return t!==null&&t<this._nActiveActions}_addInactiveAction(e,t,n){let i=this._actions,r=this._actionsByClip,o=r[t];if(o===void 0)o={knownActions:[e],actionByRoot:{}},e._byClipCacheIndex=0,r[t]=o;else{let a=o.knownActions;e._byClipCacheIndex=a.length,a.push(e)}e._cacheIndex=i.length,i.push(e),o.actionByRoot[n]=e}_removeInactiveAction(e){let t=this._actions,n=t[t.length-1],i=e._cacheIndex;n._cacheIndex=i,t[i]=n,t.pop(),e._cacheIndex=null;let r=e._clip.uuid,o=this._actionsByClip,a=o[r],l=a.knownActions,c=l[l.length-1],h=e._byClipCacheIndex;c._byClipCacheIndex=h,l[h]=c,l.pop(),e._byClipCacheIndex=null;let u=a.actionByRoot,d=(e._localRoot||this._root).uuid;delete u[d],l.length===0&&delete o[r],this._removeInactiveBindingsForAction(e)}_removeInactiveBindingsForAction(e){let t=e._propertyBindings;for(let n=0,i=t.length;n!==i;++n){let r=t[n];--r.referenceCount===0&&this._removeInactiveBinding(r)}}_lendAction(e){let t=this._actions,n=e._cacheIndex,i=this._nActiveActions++,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_takeBackAction(e){let t=this._actions,n=e._cacheIndex,i=--this._nActiveActions,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_addInactiveBinding(e,t,n){let i=this._bindingsByRootAndName,r=this._bindings,o=i[t];o===void 0&&(o={},i[t]=o),o[n]=e,e._cacheIndex=r.length,r.push(e)}_removeInactiveBinding(e){let t=this._bindings,n=e.binding,i=n.rootNode.uuid,r=n.path,o=this._bindingsByRootAndName,a=o[i],l=t[t.length-1],c=e._cacheIndex;l._cacheIndex=c,t[c]=l,t.pop(),delete a[r],Object.keys(a).length===0&&delete o[i]}_lendBinding(e){let t=this._bindings,n=e._cacheIndex,i=this._nActiveBindings++,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_takeBackBinding(e){let t=this._bindings,n=e._cacheIndex,i=--this._nActiveBindings,r=t[i];e._cacheIndex=i,t[i]=e,r._cacheIndex=n,t[n]=r}_lendControlInterpolant(){let e=this._controlInterpolants,t=this._nActiveControlInterpolants++,n=e[t];return n===void 0&&(n=new qa(new Float32Array(2),new Float32Array(2),1,rx),n.__cacheIndex=t,e[t]=n),n}_takeBackControlInterpolant(e){let t=this._controlInterpolants,n=e.__cacheIndex,i=--this._nActiveControlInterpolants,r=t[i];e.__cacheIndex=i,t[i]=e,r.__cacheIndex=n,t[n]=r}clipAction(e,t,n){let i=t||this._root,r=i.uuid,o=typeof e=="string"?Ar.findByName(i,e):e,a=o!==null?o.uuid:e,l=this._actionsByClip[a],c=null;if(n===void 0&&(o!==null?n=o.blendMode:n=kh),l!==void 0){let u=l.actionByRoot[r];if(u!==void 0&&u.blendMode===n)return u;c=l.knownActions[0],o===null&&(o=c._clip)}if(o===null)return null;let h=new Zc(this,o,t,n);return this._bindAction(h,c),this._addInactiveAction(h,a,r),h}existingAction(e,t){let n=t||this._root,i=n.uuid,r=typeof e=="string"?Ar.findByName(n,e):e,o=r?r.uuid:e,a=this._actionsByClip[o];return a!==void 0&&a.actionByRoot[i]||null}stopAllAction(){let e=this._actions,t=this._nActiveActions;for(let n=t-1;n>=0;--n)e[n].stop();return this}update(e){e*=this.timeScale;let t=this._actions,n=this._nActiveActions,i=this.time+=e,r=Math.sign(e),o=this._accuIndex^=1;for(let c=0;c!==n;++c)t[c]._update(i,e,r,o);let a=this._bindings,l=this._nActiveBindings;for(let c=0;c!==l;++c)a[c].apply(o);return this}setTime(e){this.time=0;for(let t=0;t<this._actions.length;t++)this._actions[t].time=0;return this.update(e)}getRoot(){return this._root}uncacheClip(e){let t=this._actions,n=e.uuid,i=this._actionsByClip,r=i[n];if(r!==void 0){let o=r.knownActions;for(let a=0,l=o.length;a!==l;++a){let c=o[a];this._deactivateAction(c);let h=c._cacheIndex,u=t[t.length-1];c._cacheIndex=null,c._byClipCacheIndex=null,u._cacheIndex=h,t[h]=u,t.pop(),this._removeInactiveBindingsForAction(c)}delete i[n]}}uncacheRoot(e){let t=e.uuid,n=this._actionsByClip;for(let o in n){let a=n[o].actionByRoot,l=a[t];l!==void 0&&(this._deactivateAction(l),this._removeInactiveAction(l))}let i=this._bindingsByRootAndName,r=i[t];if(r!==void 0)for(let o in r){let a=r[o];a.restoreOriginalState(),this._removeInactiveBinding(a)}}uncacheAction(e,t){let n=this.existingAction(e,t);n!==null&&(this._deactivateAction(n),this._removeInactiveAction(n))}};var x0=new At,Qa=class{constructor(e,t,n=0,i=1/0){this.ray=new is(e,t),this.near=n,this.far=i,this.camera=null,this.layers=new yo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,t.projectionMatrix.elements[14]).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):Ht("Raycaster: Unsupported camera type: "+t.type)}setFromXRController(e){return x0.identity().extractRotation(e.matrixWorld),this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(x0),this}intersectObject(e,t=!0,n=[]){return md(e,this,n,t),n.sort(v0),n}intersectObjects(e,t=!0,n=[]){for(let i=0,r=e.length;i<r;i++)md(e[i],this,n,t);return n.sort(v0),n}};function v0(s,e){return s.distance-e.distance}function md(s,e,t,n){let i=!0;if(s.layers.test(e.layers)&&s.raycast(e,t)===!1&&(i=!1),i===!0&&n===!0){let r=s.children;for(let o=0,a=r.length;o<a;o++)md(r[o],e,t,!0)}}var No=class{constructor(e=1,t=0,n=0){this.radius=e,this.phi=t,this.theta=n}set(e,t,n){return this.radius=e,this.phi=t,this.theta=n,this}copy(e){return this.radius=e.radius,this.phi=e.phi,this.theta=e.theta,this}makeSafe(){return this.phi=Wt(this.phi,1e-6,Math.PI-1e-6),this}setFromVector3(e){return this.setFromCartesianCoords(e.x,e.y,e.z)}setFromCartesianCoords(e,t,n){return this.radius=Math.sqrt(e*e+t*t+n*n),this.radius===0?(this.theta=0,this.phi=0):(this.theta=Math.atan2(e,n),this.phi=Math.acos(Wt(t/this.radius,-1,1))),this}clone(){return new this.constructor().copy(this)}};var gd=class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,i){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,i)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,i){let r=this.elements;return r[0]=e,r[2]=t,r[1]=n,r[3]=i,this}};var el=class extends Ui{constructor(e,t=null){super(),this.object=e,this.domElement=t,this.enabled=!0,this.state=-1,this.keys={},this.mouseButtons={LEFT:null,MIDDLE:null,RIGHT:null},this.touches={ONE:null,TWO:null}}connect(e){this.domElement!==null&&this.disconnect(),this.domElement=e}disconnect(){}dispose(){}update(){}};function Vd(s,e,t,n){let i=ox(n);switch(t){case Ad:return s*e;case Bo:return s*e/i.components*i.byteLength;case rh:return s*e/i.components*i.byteLength;case er:return s*e*2/i.components*i.byteLength;case oh:return s*e*2/i.components*i.byteLength;case Rd:return s*e*3/i.components*i.byteLength;case bi:return s*e*4/i.components*i.byteLength;case ah:return s*e*4/i.components*i.byteLength;case cl:case hl:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case ul:case dl:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case ch:case uh:return Math.max(s,16)*Math.max(e,8)/4;case lh:case hh:return Math.max(s,8)*Math.max(e,8)/2;case dh:case fh:case mh:case gh:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*8;case ph:case fl:case _h:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case yh:return Math.floor((s+3)/4)*Math.floor((e+3)/4)*16;case xh:return Math.floor((s+4)/5)*Math.floor((e+3)/4)*16;case vh:return Math.floor((s+4)/5)*Math.floor((e+4)/5)*16;case bh:return Math.floor((s+5)/6)*Math.floor((e+4)/5)*16;case Mh:return Math.floor((s+5)/6)*Math.floor((e+5)/6)*16;case Sh:return Math.floor((s+7)/8)*Math.floor((e+4)/5)*16;case Eh:return Math.floor((s+7)/8)*Math.floor((e+5)/6)*16;case Th:return Math.floor((s+7)/8)*Math.floor((e+7)/8)*16;case wh:return Math.floor((s+9)/10)*Math.floor((e+4)/5)*16;case Ah:return Math.floor((s+9)/10)*Math.floor((e+5)/6)*16;case Rh:return Math.floor((s+9)/10)*Math.floor((e+7)/8)*16;case Ch:return Math.floor((s+9)/10)*Math.floor((e+9)/10)*16;case Ph:return Math.floor((s+11)/12)*Math.floor((e+9)/10)*16;case Ih:return Math.floor((s+11)/12)*Math.floor((e+11)/12)*16;case Dh:case Lh:case Nh:return Math.ceil(s/4)*Math.ceil(e/4)*16;case Uh:case Oh:return Math.ceil(s/4)*Math.ceil(e/4)*8;case pl:case Hh:return Math.ceil(s/4)*Math.ceil(e/4)*16}throw new Error(`Unable to determine texture byte length for ${t} format.`)}function ox(s){switch(s){case Jn:case Sd:return{byteLength:1,components:1};case ko:case Ed:case Rn:return{byteLength:2,components:1};case ih:case sh:return{byteLength:2,components:4};case $i:case nh:case Pi:return{byteLength:4,components:1};case Td:case wd:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${s}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?Ct("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");/**
 * @license
 * Copyright 2010-2026 Three.js Authors
 * SPDX-License-Identifier: MIT
 */function Im(){let s=null,e=!1,t=null,n=null;function i(r,o){n=s.requestAnimationFrame(i),t(r,o)}return{start:function(){e!==!0&&t!==null&&s!==null&&(n=s.requestAnimationFrame(i),e=!0)},stop:function(){s!==null&&s.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(r){t=r},setContext:function(r){s=r}}}function lx(s){let e=new WeakMap;function t(a,l){let c=a.array,h=a.usage,u=c.byteLength,d=s.createBuffer();s.bindBuffer(l,d),s.bufferData(l,c,h),a.onUploadCallback();let f;if(c instanceof Float32Array)f=s.FLOAT;else if(typeof Float16Array<"u"&&c instanceof Float16Array)f=s.HALF_FLOAT;else if(c instanceof Uint16Array)a.isFloat16BufferAttribute?f=s.HALF_FLOAT:f=s.UNSIGNED_SHORT;else if(c instanceof Int16Array)f=s.SHORT;else if(c instanceof Uint32Array)f=s.UNSIGNED_INT;else if(c instanceof Int32Array)f=s.INT;else if(c instanceof Int8Array)f=s.BYTE;else if(c instanceof Uint8Array)f=s.UNSIGNED_BYTE;else if(c instanceof Uint8ClampedArray)f=s.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);return{buffer:d,type:f,bytesPerElement:c.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,l,c){let h=l.array,u=l.updateRanges;if(s.bindBuffer(c,a),u.length===0)s.bufferSubData(c,0,h);else{u.sort((f,m)=>f.start-m.start);let d=0;for(let f=1;f<u.length;f++){let m=u[d],y=u[f];y.start<=m.start+m.count+1?m.count=Math.max(m.count,y.start+y.count-m.start):(++d,u[d]=y)}u.length=d+1;for(let f=0,m=u.length;f<m;f++){let y=u[f];s.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}l.clearUpdateRanges()}l.onUploadCallback()}function i(a){return a.isInterleavedBufferAttribute&&(a=a.data),e.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let l=e.get(a);l&&(s.deleteBuffer(l.buffer),e.delete(a))}function o(a,l){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=e.get(a);(!h||h.version<a.version)&&e.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let c=e.get(a);if(c===void 0)e.set(a,t(a,l));else if(c.version<a.version){if(c.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(c.buffer,a,l),c.version=a.version}}return{get:i,remove:r,update:o}}var cx=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,hx=`#ifdef USE_ALPHAHASH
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
#endif`,ux=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,dx=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,fx=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,px=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,mx=`#ifdef USE_AOMAP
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
#endif`,gx=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,_x=`#ifdef USE_BATCHING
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
#endif`,yx=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,xx=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,vx=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bx=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Mx=`#ifdef USE_IRIDESCENCE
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
#endif`,Sx=`#ifdef USE_BUMPMAP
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
#endif`,Ex=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Tx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,wx=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Ax=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Rx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,Cx=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,Px=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,Ix=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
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
#endif`,Dx=`#define PI 3.141592653589793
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
} // validated`,Lx=`vec3 transformedNormal = objectNormal;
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
#endif`,Nx=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Ux=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Ox=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Hx=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Fx="gl_FragColor = linearToOutputTexel( gl_FragColor );",kx=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Bx=`#ifdef USE_ENVMAP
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
#endif`,zx=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Gx=`#ifdef USE_ENVMAP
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
#endif`,Vx=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS

		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Wx=`#ifdef USE_ENVMAP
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
#endif`,Xx=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,qx=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Yx=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Kx=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,jx=`#ifdef USE_GRADIENTMAP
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
}`,$x=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Zx=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Jx=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Qx=`uniform bool receiveShadow;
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
#include <lightprobes_pars_fragment>`,e1=`#ifdef USE_ENVMAP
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
#endif`,t1=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,n1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,i1=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,s1=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,r1=`PhysicalMaterial material;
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
#endif`,o1=`uniform sampler2D dfgLUT;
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
}`,a1=`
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
#endif`,l1=`#if defined( RE_IndirectDiffuse )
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
#endif`,c1=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,h1=`#if NUM_LIGHT_PROBE_GRIDS > 0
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
#endif`,u1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,d1=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,f1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,p1=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,m1=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,g1=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,_1=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,y1=`#if defined( USE_POINTS_UV )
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
#endif`,x1=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,v1=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,b1=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,M1=`#if defined( USE_MORPHCOLORS )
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
#endif`,S1=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,E1=`#ifdef USE_MORPHTARGETS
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
#endif`,T1=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,w1=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,A1=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,R1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,C1=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,P1=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,I1=`#ifdef USE_NORMALMAP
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
#endif`,D1=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,L1=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,N1=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,U1=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,O1=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,H1=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,F1=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,k1=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,B1=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,z1=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,G1=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,V1=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,W1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,X1=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,q1=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,Y1=`float getShadowMask() {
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
}`,K1=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,j1=`#ifdef USE_SKINNING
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
#endif`,$1=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Z1=`#ifdef USE_SKINNING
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
#endif`,J1=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Q1=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,ev=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tv=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,nv=`#ifdef USE_TRANSMISSION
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
#endif`,iv=`#ifdef USE_TRANSMISSION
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
#endif`,sv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,rv=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ov=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,av=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,lv=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,cv=`uniform sampler2D t2D;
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
}`,hv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,uv=`uniform float backgroundBlurriness;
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
}`,dv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,fv=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,pv=`#include <common>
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
}`,mv=`#if DEPTH_PACKING == 3200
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
}`,gv=`#define DISTANCE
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
}`,_v=`#define DISTANCE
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
}`,yv=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,xv=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,vv=`uniform float scale;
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
}`,bv=`uniform vec3 diffuse;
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
}`,Mv=`#include <common>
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
}`,Sv=`uniform vec3 diffuse;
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
}`,Ev=`#define LAMBERT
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
}`,Tv=`#define LAMBERT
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
}`,wv=`#define MATCAP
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
}`,Av=`#define MATCAP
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
}`,Rv=`#define NORMAL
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
}`,Cv=`#define NORMAL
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
}`,Pv=`#define PHONG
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
}`,Iv=`#define PHONG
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
}`,Dv=`#define STANDARD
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
}`,Lv=`#define STANDARD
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
}`,Nv=`#define TOON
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
}`,Uv=`#define TOON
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
}`,Ov=`uniform float size;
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
}`,Hv=`uniform vec3 diffuse;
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
}`,Fv=`#include <common>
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
}`,kv=`uniform vec3 color;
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
}`,Bv=`uniform float rotation;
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
}`,zv=`uniform vec3 diffuse;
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
}`,Kt={alphahash_fragment:cx,alphahash_pars_fragment:hx,alphamap_fragment:ux,alphamap_pars_fragment:dx,alphatest_fragment:fx,alphatest_pars_fragment:px,aomap_fragment:mx,aomap_pars_fragment:gx,batching_pars_vertex:_x,batching_vertex:yx,begin_vertex:xx,beginnormal_vertex:vx,bsdfs:bx,iridescence_fragment:Mx,bumpmap_pars_fragment:Sx,clipping_planes_fragment:Ex,clipping_planes_pars_fragment:Tx,clipping_planes_pars_vertex:wx,clipping_planes_vertex:Ax,color_fragment:Rx,color_pars_fragment:Cx,color_pars_vertex:Px,color_vertex:Ix,common:Dx,defaultnormal_vertex:Lx,displacementmap_pars_vertex:Nx,displacementmap_vertex:Ux,emissivemap_fragment:Ox,emissivemap_pars_fragment:Hx,colorspace_fragment:Fx,colorspace_pars_fragment:kx,envmap_fragment:Bx,envmap_common_pars_fragment:zx,envmap_pars_fragment:Gx,envmap_pars_vertex:Vx,envmap_physical_pars_fragment:e1,envmap_vertex:Wx,fog_vertex:Xx,fog_pars_vertex:qx,fog_fragment:Yx,fog_pars_fragment:Kx,gradientmap_pars_fragment:jx,lightmap_pars_fragment:$x,lights_lambert_fragment:Zx,lights_lambert_pars_fragment:Jx,lights_pars_begin:Qx,lights_toon_fragment:t1,lights_toon_pars_fragment:n1,lights_phong_fragment:i1,lights_phong_pars_fragment:s1,lights_physical_fragment:r1,lights_physical_pars_fragment:o1,lights_fragment_begin:a1,lights_fragment_maps:l1,lights_fragment_end:c1,lightprobes_pars_fragment:h1,logdepthbuf_fragment:u1,logdepthbuf_pars_fragment:d1,logdepthbuf_pars_vertex:f1,logdepthbuf_vertex:p1,map_fragment:m1,map_pars_fragment:g1,map_particle_fragment:_1,map_particle_pars_fragment:y1,metalnessmap_fragment:x1,metalnessmap_pars_fragment:v1,morphinstance_vertex:b1,morphcolor_vertex:M1,morphnormal_vertex:S1,morphtarget_pars_vertex:E1,morphtarget_vertex:T1,normal_fragment_begin:w1,normal_fragment_maps:A1,normal_pars_fragment:R1,normal_pars_vertex:C1,normal_vertex:P1,normalmap_pars_fragment:I1,clearcoat_normal_fragment_begin:D1,clearcoat_normal_fragment_maps:L1,clearcoat_pars_fragment:N1,iridescence_pars_fragment:U1,opaque_fragment:O1,packing:H1,premultiplied_alpha_fragment:F1,project_vertex:k1,dithering_fragment:B1,dithering_pars_fragment:z1,roughnessmap_fragment:G1,roughnessmap_pars_fragment:V1,shadowmap_pars_fragment:W1,shadowmap_pars_vertex:X1,shadowmap_vertex:q1,shadowmask_pars_fragment:Y1,skinbase_vertex:K1,skinning_pars_vertex:j1,skinning_vertex:$1,skinnormal_vertex:Z1,specularmap_fragment:J1,specularmap_pars_fragment:Q1,tonemapping_fragment:ev,tonemapping_pars_fragment:tv,transmission_fragment:nv,transmission_pars_fragment:iv,uv_pars_fragment:sv,uv_pars_vertex:rv,uv_vertex:ov,worldpos_vertex:av,background_vert:lv,background_frag:cv,backgroundCube_vert:hv,backgroundCube_frag:uv,cube_vert:dv,cube_frag:fv,depth_vert:pv,depth_frag:mv,distance_vert:gv,distance_frag:_v,equirect_vert:yv,equirect_frag:xv,linedashed_vert:vv,linedashed_frag:bv,meshbasic_vert:Mv,meshbasic_frag:Sv,meshlambert_vert:Ev,meshlambert_frag:Tv,meshmatcap_vert:wv,meshmatcap_frag:Av,meshnormal_vert:Rv,meshnormal_frag:Cv,meshphong_vert:Pv,meshphong_frag:Iv,meshphysical_vert:Dv,meshphysical_frag:Lv,meshtoon_vert:Nv,meshtoon_frag:Uv,points_vert:Ov,points_frag:Hv,shadow_vert:Fv,shadow_frag:kv,sprite_vert:Bv,sprite_frag:zv},_t={common:{diffuse:{value:new it(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new zt},alphaMap:{value:null},alphaMapTransform:{value:new zt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new zt}},envmap:{envMap:{value:null},envMapRotation:{value:new zt},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new zt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new zt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new zt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new zt},normalScale:{value:new Ae(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new zt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new zt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new zt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new zt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new it(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new it(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new zt},alphaTest:{value:0},uvTransform:{value:new zt}},sprite:{diffuse:{value:new it(16777215)},opacity:{value:1},center:{value:new Ae(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new zt},alphaMap:{value:null},alphaMapTransform:{value:new zt},alphaTest:{value:0}}},ls={basic:{uniforms:oi([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.fog]),vertexShader:Kt.meshbasic_vert,fragmentShader:Kt.meshbasic_frag},lambert:{uniforms:oi([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,_t.lights,{emissive:{value:new it(0)},envMapIntensity:{value:1}}]),vertexShader:Kt.meshlambert_vert,fragmentShader:Kt.meshlambert_frag},phong:{uniforms:oi([_t.common,_t.specularmap,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,_t.lights,{emissive:{value:new it(0)},specular:{value:new it(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Kt.meshphong_vert,fragmentShader:Kt.meshphong_frag},standard:{uniforms:oi([_t.common,_t.envmap,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.roughnessmap,_t.metalnessmap,_t.fog,_t.lights,{emissive:{value:new it(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag},toon:{uniforms:oi([_t.common,_t.aomap,_t.lightmap,_t.emissivemap,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.gradientmap,_t.fog,_t.lights,{emissive:{value:new it(0)}}]),vertexShader:Kt.meshtoon_vert,fragmentShader:Kt.meshtoon_frag},matcap:{uniforms:oi([_t.common,_t.bumpmap,_t.normalmap,_t.displacementmap,_t.fog,{matcap:{value:null}}]),vertexShader:Kt.meshmatcap_vert,fragmentShader:Kt.meshmatcap_frag},points:{uniforms:oi([_t.points,_t.fog]),vertexShader:Kt.points_vert,fragmentShader:Kt.points_frag},dashed:{uniforms:oi([_t.common,_t.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Kt.linedashed_vert,fragmentShader:Kt.linedashed_frag},depth:{uniforms:oi([_t.common,_t.displacementmap]),vertexShader:Kt.depth_vert,fragmentShader:Kt.depth_frag},normal:{uniforms:oi([_t.common,_t.bumpmap,_t.normalmap,_t.displacementmap,{opacity:{value:1}}]),vertexShader:Kt.meshnormal_vert,fragmentShader:Kt.meshnormal_frag},sprite:{uniforms:oi([_t.sprite,_t.fog]),vertexShader:Kt.sprite_vert,fragmentShader:Kt.sprite_frag},background:{uniforms:{uvTransform:{value:new zt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Kt.background_vert,fragmentShader:Kt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new zt}},vertexShader:Kt.backgroundCube_vert,fragmentShader:Kt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Kt.cube_vert,fragmentShader:Kt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Kt.equirect_vert,fragmentShader:Kt.equirect_frag},distance:{uniforms:oi([_t.common,_t.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Kt.distance_vert,fragmentShader:Kt.distance_frag},shadow:{uniforms:oi([_t.lights,_t.fog,{color:{value:new it(0)},opacity:{value:1}}]),vertexShader:Kt.shadow_vert,fragmentShader:Kt.shadow_frag}};ls.physical={uniforms:oi([ls.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new zt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new zt},clearcoatNormalScale:{value:new Ae(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new zt},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new zt},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new zt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new zt},sheen:{value:0},sheenColor:{value:new it(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new zt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new zt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new zt},transmissionSamplerSize:{value:new Ae},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new zt},attenuationDistance:{value:0},attenuationColor:{value:new it(0)},specularColor:{value:new it(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new zt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new zt},anisotropyVector:{value:new Ae},anisotropyMap:{value:null},anisotropyMapTransform:{value:new zt}}]),vertexShader:Kt.meshphysical_vert,fragmentShader:Kt.meshphysical_frag};var zh={r:0,b:0,g:0},Gv=new At,Dm=new zt;Dm.set(-1,0,0,0,1,0,0,0,1);function Vv(s,e,t,n,i,r){let o=new it(0),a=i===!0?0:1,l,c,h=null,u=0,d=null;function f(x){let b=x.isScene===!0?x.background:null;if(b&&b.isTexture){let M=x.backgroundBlurriness>0;b=e.get(b,M)}return b}function m(x){let b=!1,M=f(x);M===null?_(o,a):M&&M.isColor&&(_(M,1),b=!0);let P=s.xr.getEnvironmentBlendMode();P==="additive"?t.buffers.color.setClear(0,0,0,1,r):P==="alpha-blend"&&t.buffers.color.setClear(0,0,0,0,r),(s.autoClear||b)&&(t.buffers.depth.setTest(!0),t.buffers.depth.setMask(!0),t.buffers.color.setMask(!0),s.clear(s.autoClearColor,s.autoClearDepth,s.autoClearStencil))}function y(x,b){let M=f(b);M&&M.isCubeTexture?(c===void 0&&(c=new Xt(new xi(1,1,1),new mn({name:"BackgroundCubeMaterial",uniforms:Ur(ls.backgroundCube.uniforms),vertexShader:ls.backgroundCube.vertexShader,fragmentShader:ls.backgroundCube.fragmentShader,side:zn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(P,R,E){this.matrixWorld.copyPosition(E.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(c)),c.material.uniforms.envMap.value=M,c.material.uniforms.backgroundBlurriness.value=b.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,c.material.uniforms.backgroundRotation.value.setFromMatrix4(Gv.makeRotationFromEuler(b.backgroundRotation)).transpose(),M.isRenderTargetTexture===!1&&c.material.uniforms.backgroundRotation.value.premultiply(Dm),c.material.toneMapped=qt.getTransfer(M.colorSpace)!==on,(h!==M||u!==M.version||d!==s.toneMapping)&&(c.material.needsUpdate=!0,h=M,u=M.version,d=s.toneMapping),c.layers.enableAll(),x.unshift(c,c.geometry,c.material,0,0,null)):M&&M.isTexture&&(l===void 0&&(l=new Xt(new ni(2,2),new mn({name:"BackgroundMaterial",uniforms:Ur(ls.background.uniforms),vertexShader:ls.background.vertexShader,fragmentShader:ls.background.fragmentShader,side:Fi,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(l)),l.material.uniforms.t2D.value=M,l.material.uniforms.backgroundIntensity.value=b.backgroundIntensity,l.material.toneMapped=qt.getTransfer(M.colorSpace)!==on,M.matrixAutoUpdate===!0&&M.updateMatrix(),l.material.uniforms.uvTransform.value.copy(M.matrix),(h!==M||u!==M.version||d!==s.toneMapping)&&(l.material.needsUpdate=!0,h=M,u=M.version,d=s.toneMapping),l.layers.enableAll(),x.unshift(l,l.geometry,l.material,0,0,null))}function _(x,b){x.getRGB(zh,Bd(s)),t.buffers.color.setClear(zh.r,zh.g,zh.b,b,r)}function p(){c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0)}return{getClearColor:function(){return o},setClearColor:function(x,b=1){o.set(x),a=b,_(o,a)},getClearAlpha:function(){return a},setClearAlpha:function(x){a=x,_(o,a)},render:m,addToRenderList:y,dispose:p}}function Wv(s,e){let t=s.getParameter(s.MAX_VERTEX_ATTRIBS),n={},i=d(null),r=i,o=!1;function a(G,V,X,k,oe){let re=!1,K=u(G,k,X,V);r!==K&&(r=K,c(r.object)),re=f(G,k,X,oe),re&&m(G,k,X,oe),oe!==null&&e.update(oe,s.ELEMENT_ARRAY_BUFFER),(re||o)&&(o=!1,M(G,V,X,k),oe!==null&&s.bindBuffer(s.ELEMENT_ARRAY_BUFFER,e.get(oe).buffer))}function l(){return s.createVertexArray()}function c(G){return s.bindVertexArray(G)}function h(G){return s.deleteVertexArray(G)}function u(G,V,X,k){let oe=k.wireframe===!0,re=n[V.id];re===void 0&&(re={},n[V.id]=re);let K=G.isInstancedMesh===!0?G.id:0,Se=re[K];Se===void 0&&(Se={},re[K]=Se);let Y=Se[X.id];Y===void 0&&(Y={},Se[X.id]=Y);let ge=Y[oe];return ge===void 0&&(ge=d(l()),Y[oe]=ge),ge}function d(G){let V=[],X=[],k=[];for(let oe=0;oe<t;oe++)V[oe]=0,X[oe]=0,k[oe]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:V,enabledAttributes:X,attributeDivisors:k,object:G,attributes:{},index:null}}function f(G,V,X,k){let oe=r.attributes,re=V.attributes,K=0,Se=X.getAttributes();for(let Y in Se)if(Se[Y].location>=0){let Ne=oe[Y],Ze=re[Y];if(Ze===void 0&&(Y==="instanceMatrix"&&G.instanceMatrix&&(Ze=G.instanceMatrix),Y==="instanceColor"&&G.instanceColor&&(Ze=G.instanceColor)),Ne===void 0||Ne.attribute!==Ze||Ze&&Ne.data!==Ze.data)return!0;K++}return r.attributesNum!==K||r.index!==k}function m(G,V,X,k){let oe={},re=V.attributes,K=0,Se=X.getAttributes();for(let Y in Se)if(Se[Y].location>=0){let Ne=re[Y];Ne===void 0&&(Y==="instanceMatrix"&&G.instanceMatrix&&(Ne=G.instanceMatrix),Y==="instanceColor"&&G.instanceColor&&(Ne=G.instanceColor));let Ze={};Ze.attribute=Ne,Ne&&Ne.data&&(Ze.data=Ne.data),oe[Y]=Ze,K++}r.attributes=oe,r.attributesNum=K,r.index=k}function y(){let G=r.newAttributes;for(let V=0,X=G.length;V<X;V++)G[V]=0}function _(G){p(G,0)}function p(G,V){let X=r.newAttributes,k=r.enabledAttributes,oe=r.attributeDivisors;X[G]=1,k[G]===0&&(s.enableVertexAttribArray(G),k[G]=1),oe[G]!==V&&(s.vertexAttribDivisor(G,V),oe[G]=V)}function x(){let G=r.newAttributes,V=r.enabledAttributes;for(let X=0,k=V.length;X<k;X++)V[X]!==G[X]&&(s.disableVertexAttribArray(X),V[X]=0)}function b(G,V,X,k,oe,re,K){K===!0?s.vertexAttribIPointer(G,V,X,oe,re):s.vertexAttribPointer(G,V,X,k,oe,re)}function M(G,V,X,k){y();let oe=k.attributes,re=X.getAttributes(),K=V.defaultAttributeValues;for(let Se in re){let Y=re[Se];if(Y.location>=0){let ge=oe[Se];if(ge===void 0&&(Se==="instanceMatrix"&&G.instanceMatrix&&(ge=G.instanceMatrix),Se==="instanceColor"&&G.instanceColor&&(ge=G.instanceColor)),ge!==void 0){let Ne=ge.normalized,Ze=ge.itemSize,dt=e.get(ge);if(dt===void 0)continue;let Q=dt.buffer,Ie=dt.type,qe=dt.bytesPerElement,st=Ie===s.INT||Ie===s.UNSIGNED_INT||ge.gpuType===nh;if(ge.isInterleavedBufferAttribute){let De=ge.data,ie=De.isInterleavedBuffer===!0?De.stride:De.itemSize,Ve=ge.offset;if(De.isInstancedInterleavedBuffer||De.isInstancedBufferAttribute){for(let Ee=0;Ee<Y.locationSize;Ee++)p(Y.location+Ee,De.meshPerAttribute);G.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=De.meshPerAttribute*De.count)}else for(let Ee=0;Ee<Y.locationSize;Ee++)_(Y.location+Ee);s.bindBuffer(s.ARRAY_BUFFER,Q);for(let Ee=0;Ee<Y.locationSize;Ee++)b(Y.location+Ee,Ze/Y.locationSize,Ie,Ne,ie*qe,(Ve+Ze/Y.locationSize*Ee)*qe,st)}else{if(ge.isInstancedBufferAttribute){for(let De=0;De<Y.locationSize;De++)p(Y.location+De,ge.meshPerAttribute);G.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=ge.meshPerAttribute*ge.count)}else for(let De=0;De<Y.locationSize;De++)_(Y.location+De);s.bindBuffer(s.ARRAY_BUFFER,Q);for(let De=0;De<Y.locationSize;De++)b(Y.location+De,Ze/Y.locationSize,Ie,Ne,Ze*qe,Ze/Y.locationSize*De*qe,st)}}else if(K!==void 0){let Ne=K[Se];if(Ne!==void 0)switch(Ne.length){case 2:s.vertexAttrib2fv(Y.location,Ne);break;case 3:s.vertexAttrib3fv(Y.location,Ne);break;case 4:s.vertexAttrib4fv(Y.location,Ne);break;default:s.vertexAttrib1fv(Y.location,Ne)}}}}x()}function P(){B();for(let G in n){let V=n[G];for(let X in V){let k=V[X];for(let oe in k){let re=k[oe];for(let K in re)h(re[K].object),delete re[K];delete k[oe]}}delete n[G]}}function R(G){if(n[G.id]===void 0)return;let V=n[G.id];for(let X in V){let k=V[X];for(let oe in k){let re=k[oe];for(let K in re)h(re[K].object),delete re[K];delete k[oe]}}delete n[G.id]}function E(G){for(let V in n){let X=n[V];for(let k in X){let oe=X[k];if(oe[G.id]===void 0)continue;let re=oe[G.id];for(let K in re)h(re[K].object),delete re[K];delete oe[G.id]}}}function A(G){for(let V in n){let X=n[V],k=G.isInstancedMesh===!0?G.id:0,oe=X[k];if(oe!==void 0){for(let re in oe){let K=oe[re];for(let Se in K)h(K[Se].object),delete K[Se];delete oe[re]}delete X[k],Object.keys(X).length===0&&delete n[V]}}}function B(){I(),o=!0,r!==i&&(r=i,c(r.object))}function I(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:a,reset:B,resetDefaultState:I,dispose:P,releaseStatesOfGeometry:R,releaseStatesOfObject:A,releaseStatesOfProgram:E,initAttributes:y,enableAttribute:_,disableUnusedAttributes:x}}function Xv(s,e,t){let n;function i(l){n=l}function r(l,c){s.drawArrays(n,l,c),t.update(c,n,1)}function o(l,c,h){h!==0&&(s.drawArraysInstanced(n,l,c,h),t.update(c,n,h))}function a(l,c,h){if(h===0)return;e.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,c,0,h);let d=0;for(let f=0;f<h;f++)d+=c[f];t.update(d,n,1)}this.setMode=i,this.render=r,this.renderInstances=o,this.renderMultiDraw=a}function qv(s,e,t,n){let i;function r(){if(i!==void 0)return i;if(e.has("EXT_texture_filter_anisotropic")===!0){let E=e.get("EXT_texture_filter_anisotropic");i=s.getParameter(E.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(E){return!(E!==bi&&n.convert(E)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(E){let A=E===Rn&&(e.has("EXT_color_buffer_half_float")||e.has("EXT_color_buffer_float"));return!(E!==Jn&&E!==Pi&&!A&&n.convert(E)!==s.getParameter(s.IMPLEMENTATION_COLOR_READ_TYPE))}function l(E){if(E==="highp"){if(s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.HIGH_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.HIGH_FLOAT).precision>0)return"highp";E="mediump"}return E==="mediump"&&s.getShaderPrecisionFormat(s.VERTEX_SHADER,s.MEDIUM_FLOAT).precision>0&&s.getShaderPrecisionFormat(s.FRAGMENT_SHADER,s.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let c=t.precision!==void 0?t.precision:"highp",h=l(c);h!==c&&(Ct("WebGLRenderer:",c,"not supported, using",h,"instead."),c=h);let u=t.reversedDepthBuffer===!0&&e.has("EXT_clip_control"),d=t.logarithmicDepthBuffer===!0&&u===!1;t.reversedDepthBuffer===!0&&u===!1&&Ct("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),t.logarithmicDepthBuffer===!0&&u===!0&&Ct("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let f=s.getParameter(s.MAX_TEXTURE_IMAGE_UNITS),m=s.getParameter(s.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=s.getParameter(s.MAX_TEXTURE_SIZE),_=s.getParameter(s.MAX_CUBE_MAP_TEXTURE_SIZE),p=s.getParameter(s.MAX_VERTEX_ATTRIBS),x=s.getParameter(s.MAX_VERTEX_UNIFORM_VECTORS),b=s.getParameter(s.MAX_VARYING_VECTORS),M=s.getParameter(s.MAX_FRAGMENT_UNIFORM_VECTORS),P=s.getParameter(s.MAX_SAMPLES),R=s.getParameter(s.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:l,textureFormatReadable:o,textureTypeReadable:a,precision:c,logarithmicDepthBuffer:d,reversedDepthBuffer:u,maxTextures:f,maxVertexTextures:m,maxTextureSize:y,maxCubemapSize:_,maxAttributes:p,maxVertexUniforms:x,maxVaryings:b,maxFragmentUniforms:M,maxSamples:P,samples:R}}function Yv(s){let e=this,t=null,n=0,i=!1,r=!1,o=new li,a=new zt,l={value:null,needsUpdate:!1};this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(u,d){let f=u.length!==0||d||n!==0||i;return i=d,n=u.length,f},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,d){t=h(u,d,0)},this.setState=function(u,d,f){let m=u.clippingPlanes,y=u.clipIntersection,_=u.clipShadows,p=s.get(u);if(!i||m===null||m.length===0||r&&!_)r?h(null):c();else{let x=r?0:n,b=x*4,M=p.clippingState||null;l.value=M,M=h(m,d,b,f);for(let P=0;P!==b;++P)M[P]=t[P];p.clippingState=M,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=x}};function c(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0}function h(u,d,f,m){let y=u!==null?u.length:0,_=null;if(y!==0){if(_=l.value,m!==!0||_===null){let p=f+y*4,x=d.matrixWorldInverse;a.getNormalMatrix(x),(_===null||_.length<p)&&(_=new Float32Array(p));for(let b=0,M=f;b!==y;++b,M+=4)o.copy(u[b]).applyMatrix4(x,a),o.normal.toArray(_,M),_[M+3]=o.constant}l.value=_,l.needsUpdate=!0}return e.numPlanes=y,e.numIntersection=0,_}}var yl=class extends vn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},i=[n,n,n,n,n,n];this.texture=new Na(i),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},i=new xi(5,5,5),r=new mn({name:"CubemapFromEquirect",uniforms:Ur(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:zn,blending:Zn});r.uniforms.tEquirect.value=t;let o=new Xt(i,r),a=t.minFilter;return t.minFilter===Bi&&(t.minFilter=Bn),new Lo(1,10,this).update(e,o),t.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,i=!0){let r=e.getRenderTarget();for(let o=0;o<6;o++)e.setRenderTarget(this,o),e.clear(t,n,i);e.setRenderTarget(r)}},hm=256,Kv=3,jv=20,Lm=256,Nm=16,$v=3,Zv=new O,Jv=new it,Vh=class s{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Lo(1,10,null),this._boxMesh=new Xt(new xi(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,i=100,r={}){let{size:o=256,position:a=Zv}=r,l=this._renderer;this._setSize(o);let c=this._allocateTarget(),h=this._getSourceTarget(!0);t>0&&(h.texture.mipmapsAutoUpdate=!1);let u=l.autoClear,d=l.autoClearColor,f=l.autoClearDepth,m=l.autoClearStencil,y=e.background;l.autoClear=!0,l.autoClearColor=!0,l.autoClearDepth=!0,l.autoClearStencil=!0,y===null&&(e.background=l.getClearColor(Jv));let _=new Lo(n,i,h);return _.position.copy(a),_.update(l,e),l.autoClear=u,l.autoClearColor=d,l.autoClearDepth=f,l.autoClearStencil=m,e.background=y,t>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=fm(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=dm(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(hm,Od(e))}_fromTexture(e,t){e.mapping===Lr||e.mapping===Oo?this._setSize(e.image.length===0?hm:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=um(e,!1,!1),n=Math.log2(e)-Kv;for(let i=0;i<=n;i++)t.texture.mipmaps.push({width:e>>i,height:e>>i});return t.texture.name="PMREM",t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=um(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let i=this._boxMesh,r=this._cubeCamera;i.material=n,r.renderTarget=e,r.activeMipmapLevel=t;let o=e.width>>t;e.viewport.set(0,0,o,o),r.update(this._renderer,i),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===Lr||e.mapping===Oo?(this._cubemapMaterial===null&&(this._cubemapMaterial=fm()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=dm()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(e){this._ggxMaterial===null&&(this._ggxMaterial=Qv(),this._integrationMaterial=eb());let t=this._cubeSize,n=e.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(t/Nm);for(let o=0;o<=n;o++){let a=s.lodToRoughness(o,n);if(o>n-$v)r.roughness.value=a,this._renderCube(e,o,this._integrationMaterial);else{let l=a>0?Math.log2(t)+.5*Math.log2(6/(Lm*Math.pow(a,4)))+.5:0;i.roughness.value=a,i.lodBias.value=l,this._renderCube(e,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=tb());let n=this._blurMaterial,i=n.uniforms,r=this._sourceTarget;i.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,i.envMap.value=r.texture,this._renderCube(e,0,n),i.envMap.value=e.texture,this._renderCube(r,0,n)}};function um(s,e,t){return new yl(s,{minFilter:Bi,generateMipmaps:e,type:Rn,colorSpace:ci,depthBuffer:t})}function xl(s,e,t){return new mn({name:s,uniforms:e,vertexShader:Kt.cube_vert,fragmentShader:t,side:zn,blending:Zn,depthTest:!1,depthWrite:!1})}function Qv(){return xl("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Lm}u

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
	`)}function eb(){return xl("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Nm}},`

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
	`)}function tb(){return xl("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${jv}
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
	`)}function dm(){return xl("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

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
	`)}function fm(){return xl("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function nb(s){let e=new WeakMap,t=new WeakMap,n=null;function i(d,f=!1){return d==null?null:f?o(d):r(d)}function r(d){if(d&&d.isTexture){let f=d.mapping;if(f===Ho||f===eh)if(e.has(d)){let m=e.get(d).texture;return a(m,d.mapping)}else{let m=d.image;if(m&&m.height>0){let y=new yl(m.height);return y.fromEquirectangularTexture(s,d),e.set(d,y),d.addEventListener("dispose",c),a(y.texture,d.mapping)}else return null}}return d}function o(d){if(d&&d.isTexture&&d.isPMREMTexture!==!0){let f=d.mapping,m=f===Ho||f===eh,y=f===Lr||f===Oo;if(m||y){let _=t.get(d),p=_!==void 0?_.texture.pmremVersion:0;if(d.isRenderTargetTexture&&d.pmremVersion!==p)return n===null&&(n=new Vh(s)),_=m?n.fromEquirectangular(d,_):n.fromCubemap(d,_),_.texture.pmremVersion=d.pmremVersion,t.set(d,_),_.texture;if(_!==void 0)return _.texture;{let x=d.image;return m&&x&&x.height>0||y&&x&&l(x)?(n===null&&(n=new Vh(s)),_=m?n.fromEquirectangular(d):n.fromCubemap(d),_.texture.pmremVersion=d.pmremVersion,t.set(d,_),d.addEventListener("dispose",h),_.texture):null}}}return d}function a(d,f){return f===Ho?d.mapping=Lr:f===eh&&(d.mapping=Oo),d}function l(d){let f=0,m=6;for(let y=0;y<m;y++)d[y]!==void 0&&f++;return f===m}function c(d){let f=d.target;f.removeEventListener("dispose",c);let m=e.get(f);m!==void 0&&(e.delete(f),m.dispose())}function h(d){let f=d.target;f.removeEventListener("dispose",h);let m=t.get(f);m!==void 0&&(t.delete(f),m.dispose())}function u(){e=new WeakMap,t=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:i,dispose:u}}function ib(s){let e={};function t(n){if(e[n]!==void 0)return e[n];let i=s.getExtension(n);return e[n]=i,i}return{has:function(n){return t(n)!==null},init:function(){t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance"),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture"),t("WEBGL_render_shared_exponent")},get:function(n){let i=t(n);return i===null&&mr("WebGLRenderer: "+n+" extension not supported."),i}}}function sb(s,e,t,n){let i={},r=new WeakMap,o=new FinalizationRegistry(m=>delete i[m]);function a(m){l(m.target)}function l(m){m.index!==null&&e.remove(m.index);for(let _ in m.attributes)e.remove(m.attributes[_]);m.removeEventListener("dispose",a),delete i[m.id],o.unregister(m);let y=r.get(m);y&&(e.remove(y),r.delete(m)),n.releaseStatesOfGeometry(m),m.isInstancedBufferGeometry===!0&&delete m._maxInstanceCount,t.memory.geometries--}function c(m,y){return i[y.id]!==void 0||(y.addEventListener("dispose",a),i[y.id]=new WeakRef(y),o.register(y,y.id,y),t.memory.geometries++),y}function h(m){let y=m.attributes;for(let _ in y)e.update(y[_],s.ARRAY_BUFFER)}function u(m){let y=m.index,_=m.attributes.position,p=0;if(_===void 0)return;let x=y!==null?y.array.length:_.array.length/3-1,b=_.count>=65535?Ra:Aa,M=new b(Math.ceil(x/3)*6,1),P=M.array;if(y!==null){let E=y.array;p=y.version;for(let A=0,B=0;A<x;A+=3){let I=E[A+0],G=E[A+1],V=E[A+2];P[B++]=I,P[B++]=G,P[B++]=G,P[B++]=V,P[B++]=V,P[B++]=I}}else{p=_.version;for(let E=0,A=0;E<x;E+=3){let B=E+0,I=E+1,G=E+2;P[A++]=B,P[A++]=I,P[A++]=I,P[A++]=G,P[A++]=G,P[A++]=B}}M.version=p;let R=r.get(m);R&&e.remove(R),r.set(m,M)}function d(m){let y=r.get(m);if(y){let _=m.index;_!==null&&y.version<_.version&&u(m)}else u(m);return r.get(m)}function f(){for(let m in i){let y=i[m].deref();y!==void 0&&l(y)}}return{get:c,update:h,getWireframeAttribute:d,dispose:f}}function rb(s,e,t){let n;function i(u){n=u}let r,o;function a(u){r=u.type,o=u.bytesPerElement}function l(u,d){s.drawElements(n,d,r,u*o),t.update(d,n,1)}function c(u,d,f){f!==0&&(s.drawElementsInstanced(n,d,r,u*o,f),t.update(d,n,f))}function h(u,d,f){if(f===0)return;e.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,u,0,f);let y=0;for(let _=0;_<f;_++)y+=d[_];t.update(y,n,1)}this.setMode=i,this.setIndex=a,this.render=l,this.renderInstances=c,this.renderMultiDraw=h}function ob(s){let e={geometries:0,textures:0},t={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(t.calls++,o){case s.TRIANGLES:t.triangles+=a*(r/3);break;case s.LINES:t.lines+=a*(r/2);break;case s.LINE_STRIP:t.lines+=a*(r-1);break;case s.LINE_LOOP:t.lines+=a*r;break;case s.POINTS:t.points+=a*r;break;default:Ht("WebGLInfo: Unknown draw mode:",o);break}}function i(){t.calls=0,t.triangles=0,t.points=0,t.lines=0}return{memory:e,render:t,programs:null,autoReset:!0,reset:i,update:n}}function ab(s,e,t){let n=new WeakMap,i=new an;function r(o,a,l){let c=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,d=n.get(a);if(d===void 0||d.count!==u){let B=function(){E.dispose(),n.delete(a),a.removeEventListener("dispose",B)};d!==void 0&&d.texture.dispose();let f=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,y=a.morphAttributes.color!==void 0,_=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],x=a.morphAttributes.color||[],b=0;f===!0&&(b=1),m===!0&&(b=2),y===!0&&(b=3);let M=a.attributes.position.count*b,P=1;M>e.maxTextureSize&&(P=Math.ceil(M/e.maxTextureSize),M=e.maxTextureSize);let R=new Float32Array(M*P*4*u),E=new wa(R,M,P,u);E.type=Pi,E.needsUpdate=!0;let A=b*4;for(let I=0;I<u;I++){let G=_[I],V=p[I],X=x[I],k=M*P*4*I;for(let oe=0;oe<G.count;oe++){let re=oe*A;f===!0&&(i.fromBufferAttribute(G,oe),R[k+re+0]=i.x,R[k+re+1]=i.y,R[k+re+2]=i.z,R[k+re+3]=0),m===!0&&(i.fromBufferAttribute(V,oe),R[k+re+4]=i.x,R[k+re+5]=i.y,R[k+re+6]=i.z,R[k+re+7]=0),y===!0&&(i.fromBufferAttribute(X,oe),R[k+re+8]=i.x,R[k+re+9]=i.y,R[k+re+10]=i.z,R[k+re+11]=X.itemSize===4?i.w:1)}}d={count:u,texture:E,size:new Ae(M,P)},n.set(a,d),a.addEventListener("dispose",B)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)l.getUniforms().setValue(s,"morphTexture",o.morphTexture,t);else{let f=0;for(let y=0;y<c.length;y++)f+=c[y];let m=a.morphTargetsRelative?1:1-f;l.getUniforms().setValue(s,"morphTargetBaseInfluence",m),l.getUniforms().setValue(s,"morphTargetInfluences",c)}l.getUniforms().setValue(s,"morphTargetsTexture",d.texture,t),l.getUniforms().setValue(s,"morphTargetsTextureSize",d.size)}return{update:r}}function lb(s,e,t,n,i){let r=new WeakMap;function o(c){let h=i.render.frame,u=c.geometry,d=e.get(c,u);if(r.get(d)!==h&&(e.update(d),r.set(d,h)),c.isInstancedMesh&&(c.hasEventListener("dispose",l)===!1&&c.addEventListener("dispose",l),r.get(c)!==h&&(t.update(c.instanceMatrix,s.ARRAY_BUFFER),c.instanceColor!==null&&t.update(c.instanceColor,s.ARRAY_BUFFER),r.set(c,h))),c.isSkinnedMesh){let f=c.skeleton;r.get(f)!==h&&(f.update(),r.set(f,h))}return d}function a(){r=new WeakMap}function l(c){let h=c.target;h.removeEventListener("dispose",l),n.releaseStatesOfObject(h),t.remove(h.instanceMatrix),h.instanceColor!==null&&t.remove(h.instanceColor)}return{update:o,dispose:a}}var cb={[il]:"LINEAR_TONE_MAPPING",[sl]:"REINHARD_TONE_MAPPING",[rl]:"CINEON_TONE_MAPPING",[Is]:"ACES_FILMIC_TONE_MAPPING",[al]:"AGX_TONE_MAPPING",[ll]:"NEUTRAL_TONE_MAPPING",[ol]:"CUSTOM_TONE_MAPPING"};function hb(s,e,t,n,i,r){let o=new vn(e,t,{type:s,depthBuffer:i,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),a=null,l=null,c=null,h=new nn;h.setAttribute("position",new It([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new It([0,2,0,0,2,0],2));let u=new Po({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),d=new Xt(h,u),f=new ji(-1,1,1,-1,0,1),m=null,y=null,_=!1,p,x=null,b=[],M=!1;this.setSize=function(P,R){o.setSize(P,R),a!==null&&a.setSize(P,R),l!==null&&l.setSize(P,R);for(let E=0;E<b.length;E++){let A=b[E];A.setSize&&A.setSize(P,R)}},this.setEffects=function(P){b=P,M=b.length>0&&b[0].isRenderPass===!0;let R=o.width,E=o.height;b.length>0&&a===null&&(a=new vn(R,E,{type:Rn,depthBuffer:!1,stencilBuffer:!1}),l=new vn(R,E,{type:Rn,depthBuffer:!1,stencilBuffer:!1}));let A=i===!0&&b.some(B=>B.needsDepthTexture===!0);A!==(o.depthTexture!==null)&&(A===!0&&c===null&&(c=new Ki(R,E),r===!0&&(c.format=Zi,c.type=Ds)),o.dispose(),o.depthTexture=A?c:null,o.resolveDepthBuffer=A,o.storeMultisampledDepthBuffer=A);for(let B=0;B<b.length;B++){let I=b[B];I.setSize&&I.setSize(R,E),A&&I.needsDepthTexture===!0&&I.setDepthTexture&&I.setDepthTexture(c)}},this.begin=function(P,R){if(_||P.toneMapping===os&&b.length===0)return!1;if(x=R,R!==null){let E=R.width,A=R.height;(o.width!==E||o.height!==A)&&this.setSize(E,A)}return M===!1&&P.setRenderTarget(o),p=P.toneMapping,P.toneMapping=os,!0},this.hasRenderPass=function(){return M},this.end=function(P,R){P.toneMapping=p,_=!0;let E=o,A=a;for(let B=0;B<b.length;B++){let I=b[B];I.enabled!==!1&&(I.render(P,A,E,R),I.needsSwap!==!1&&(E=A,A=A===a?l:a))}if(m!==P.outputColorSpace||y!==P.toneMapping){m=P.outputColorSpace,y=P.toneMapping,u.defines={},qt.getTransfer(m)===on&&(u.defines.SRGB_TRANSFER="");let B=cb[y];B&&(u.defines[B]=""),u.needsUpdate=!0}u.uniforms.tDiffuse.value=E.texture,P.setRenderTarget(x),P.render(d,f),x=null,_=!1},this.isCompositing=function(){return _},this.dispose=function(){o.dispose(),a!==null&&a.dispose(),l!==null&&l.dispose(),h.dispose(),u.dispose()}}var Um=new Ln,Om=new Ki(1,1),Hm=new Ua(1),Fm=new wa,km=new Nc,Bm=new Na,pm=[],mm=[],gm=new Float32Array(16),_m=new Float32Array(9),ym=new Float32Array(4);function Xo(s,e,t){let n=s[0];if(n<=0||n>0)return s;let i=e*t,r=pm[i];if(r===void 0&&(r=new Float32Array(i),pm[i]=r),e!==0){n.toArray(r,0);for(let o=1,a=0;o!==e;++o)a+=t,s[o].toArray(r,a)}return r}function Gn(s,e){if(s.length!==e.length)return!1;for(let t=0,n=s.length;t<n;t++)if(s[t]!==e[t])return!1;return!0}function Vn(s,e){for(let t=0,n=e.length;t<n;t++)s[t]=e[t]}function Wh(s,e){let t=mm[e];t===void 0&&(t=new Int32Array(e),mm[e]=t);for(let n=0;n!==e;++n)t[n]=s.allocateTextureUnit();return t}function ub(s,e){let t=this.cache;t[0]!==e&&(s.uniform1f(this.addr,e),t[0]=e)}function db(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Gn(t,e))return;s.uniform2fv(this.addr,e),Vn(t,e)}}function fb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)(t[0]!==e.r||t[1]!==e.g||t[2]!==e.b)&&(s.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(Gn(t,e))return;s.uniform3fv(this.addr,e),Vn(t,e)}}function pb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Gn(t,e))return;s.uniform4fv(this.addr,e),Vn(t,e)}}function mb(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Gn(t,e))return;s.uniformMatrix2fv(this.addr,!1,e),Vn(t,e)}else{if(Gn(t,n))return;ym.set(n),s.uniformMatrix2fv(this.addr,!1,ym),Vn(t,n)}}function gb(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Gn(t,e))return;s.uniformMatrix3fv(this.addr,!1,e),Vn(t,e)}else{if(Gn(t,n))return;_m.set(n),s.uniformMatrix3fv(this.addr,!1,_m),Vn(t,n)}}function _b(s,e){let t=this.cache,n=e.elements;if(n===void 0){if(Gn(t,e))return;s.uniformMatrix4fv(this.addr,!1,e),Vn(t,e)}else{if(Gn(t,n))return;gm.set(n),s.uniformMatrix4fv(this.addr,!1,gm),Vn(t,n)}}function yb(s,e){let t=this.cache;t[0]!==e&&(s.uniform1i(this.addr,e),t[0]=e)}function xb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Gn(t,e))return;s.uniform2iv(this.addr,e),Vn(t,e)}}function vb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Gn(t,e))return;s.uniform3iv(this.addr,e),Vn(t,e)}}function bb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Gn(t,e))return;s.uniform4iv(this.addr,e),Vn(t,e)}}function Mb(s,e){let t=this.cache;t[0]!==e&&(s.uniform1ui(this.addr,e),t[0]=e)}function Sb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y)&&(s.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(Gn(t,e))return;s.uniform2uiv(this.addr,e),Vn(t,e)}}function Eb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z)&&(s.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(Gn(t,e))return;s.uniform3uiv(this.addr,e),Vn(t,e)}}function Tb(s,e){let t=this.cache;if(e.x!==void 0)(t[0]!==e.x||t[1]!==e.y||t[2]!==e.z||t[3]!==e.w)&&(s.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(Gn(t,e))return;s.uniform4uiv(this.addr,e),Vn(t,e)}}function Xh(s){return s.version===0&&(s.compareFunction=Dd,s.needsUpdate=!0),s}function wb(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_2D_SHADOW?r=Xh(Om):r=Um,t.setTexture2D(e||r,i)}function Ab(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture3D(e||km,i)}function Rb(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i);let r;this.type===s.SAMPLER_CUBE_SHADOW?r=Xh(Hm):r=Bm,t.setTextureCube(e||r,i)}function Cb(s,e,t){let n=this.cache,i=t.allocateTextureUnit();n[0]!==i&&(s.uniform1i(this.addr,i),n[0]=i),t.setTexture2DArray(e||Fm,i)}function Pb(s){switch(s){case 5126:return ub;case 35664:return db;case 35665:return fb;case 35666:return pb;case 35674:return mb;case 35675:return gb;case 35676:return _b;case 5124:case 35670:return yb;case 35667:case 35671:return xb;case 35668:case 35672:return vb;case 35669:case 35673:return bb;case 5125:return Mb;case 36294:return Sb;case 36295:return Eb;case 36296:return Tb;case 35678:case 36198:case 36298:case 36306:case 35682:return wb;case 35679:case 36299:case 36307:return Ab;case 35680:case 36300:case 36308:case 36293:return Rb;case 36289:case 36303:case 36311:case 36292:return Cb}}function Ib(s,e){s.uniform1fv(this.addr,e)}function Db(s,e){let t=Xo(e,this.size,2);s.uniform2fv(this.addr,t)}function Lb(s,e){let t=Xo(e,this.size,3);s.uniform3fv(this.addr,t)}function Nb(s,e){let t=Xo(e,this.size,4);s.uniform4fv(this.addr,t)}function Ub(s,e){let t=Xo(e,this.size,4);s.uniformMatrix2fv(this.addr,!1,t)}function Ob(s,e){let t=Xo(e,this.size,9);s.uniformMatrix3fv(this.addr,!1,t)}function Hb(s,e){let t=Xo(e,this.size,16);s.uniformMatrix4fv(this.addr,!1,t)}function Fb(s,e){s.uniform1iv(this.addr,e)}function kb(s,e){s.uniform2iv(this.addr,e)}function Bb(s,e){s.uniform3iv(this.addr,e)}function zb(s,e){s.uniform4iv(this.addr,e)}function Gb(s,e){s.uniform1uiv(this.addr,e)}function Vb(s,e){s.uniform2uiv(this.addr,e)}function Wb(s,e){s.uniform3uiv(this.addr,e)}function Xb(s,e){s.uniform4uiv(this.addr,e)}function qb(s,e,t){let n=this.cache,i=e.length,r=Wh(t,i);Gn(n,r)||(s.uniform1iv(this.addr,r),Vn(n,r));let o;this.type===s.SAMPLER_2D_SHADOW?o=Xh(Om):o=Um;for(let a=0;a!==i;++a)t.setTexture2D(e[a]||o,r[a])}function Yb(s,e,t){let n=this.cache,i=e.length,r=Wh(t,i);Gn(n,r)||(s.uniform1iv(this.addr,r),Vn(n,r));for(let o=0;o!==i;++o)t.setTexture3D(e[o]||km,r[o])}function Kb(s,e,t){let n=this.cache,i=e.length,r=Wh(t,i);Gn(n,r)||(s.uniform1iv(this.addr,r),Vn(n,r));let o;this.type===s.SAMPLER_CUBE_SHADOW?o=Xh(Hm):o=Bm;for(let a=0;a!==i;++a)t.setTextureCube(e[a]||o,r[a])}function jb(s,e,t){let n=this.cache,i=e.length,r=Wh(t,i);Gn(n,r)||(s.uniform1iv(this.addr,r),Vn(n,r));for(let o=0;o!==i;++o)t.setTexture2DArray(e[o]||Fm,r[o])}function $b(s){switch(s){case 5126:return Ib;case 35664:return Db;case 35665:return Lb;case 35666:return Nb;case 35674:return Ub;case 35675:return Ob;case 35676:return Hb;case 5124:case 35670:return Fb;case 35667:case 35671:return kb;case 35668:case 35672:return Bb;case 35669:case 35673:return zb;case 5125:return Gb;case 36294:return Vb;case 36295:return Wb;case 36296:return Xb;case 35678:case 36198:case 36298:case 36306:case 35682:return qb;case 35679:case 36299:case 36307:return Yb;case 35680:case 36300:case 36308:case 36293:return Kb;case 36289:case 36303:case 36311:case 36292:return jb}}var qd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Pb(t.type)}},Yd=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=$b(t.type)}},Kd=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let i=this.seq;for(let r=0,o=i.length;r!==o;++r){let a=i[r];a.setValue(e,t[a.id],n)}}},Wd=/(\w+)(\])?(\[|\.)?/g;function xm(s,e){s.seq.push(e),s.map[e.id]=e}function Zb(s,e,t){let n=s.name,i=n.length;for(Wd.lastIndex=0;;){let r=Wd.exec(n),o=Wd.lastIndex,a=r[1],l=r[2]==="]",c=r[3];if(l&&(a=a|0),c===void 0||c==="["&&o+2===i){xm(t,c===void 0?new qd(a,s,e):new Yd(a,s,e));break}else{let u=t.map[a];u===void 0&&(u=new Kd(a),xm(t,u)),t=u}}}var Vo=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let o=0;o<n;++o){let a=e.getActiveUniform(t,o),l=e.getUniformLocation(t,a.name);Zb(a,l,this)}let i=[],r=[];for(let o of this.seq)o.type===e.SAMPLER_2D_SHADOW||o.type===e.SAMPLER_CUBE_SHADOW||o.type===e.SAMPLER_2D_ARRAY_SHADOW?i.push(o):r.push(o);i.length>0&&(this.seq=i.concat(r))}setValue(e,t,n,i){let r=this.map[t];r!==void 0&&r.setValue(e,n,i)}setOptional(e,t,n){let i=t[n];i!==void 0&&this.setValue(e,n,i)}static upload(e,t,n,i){for(let r=0,o=t.length;r!==o;++r){let a=t[r],l=n[a.id];l.needsUpdate!==!1&&a.setValue(e,l.value,i)}}static seqWithValue(e,t){let n=[];for(let i=0,r=e.length;i!==r;++i){let o=e[i];o.id in t&&n.push(o)}return n}};function vm(s,e,t){let n=s.createShader(e);return s.shaderSource(n,t),s.compileShader(n),n}var Jb=37297,Qb=0;function eM(s,e){let t=s.split(`
`),n=[],i=Math.max(e-6,0),r=Math.min(e+6,t.length);for(let o=i;o<r;o++){let a=o+1;n.push(`${a===e?">":" "} ${a}: ${t[o]}`)}return n.join(`
`)}var bm=new zt;function tM(s){qt._getMatrix(bm,qt.workingColorSpace,s);let e=`mat3( ${bm.elements.map(t=>t.toFixed(4))} )`;switch(qt.getTransfer(s)){case Ea:return[e,"LinearTransferOETF"];case on:return[e,"sRGBTransferOETF"];default:return Ct("WebGLProgram: Unsupported color space: ",s),[e,"LinearTransferOETF"]}}function Mm(s,e,t){let n=s.getShaderParameter(e,s.COMPILE_STATUS),r=(s.getShaderInfoLog(e)||"").trim();if(n&&r==="")return"";let o=/ERROR: 0:(\d+)/.exec(r);if(o){let a=parseInt(o[1]);return t.toUpperCase()+`

`+r+`

`+eM(s.getShaderSource(e),a)}else return r}function nM(s,e){let t=tM(e);return[`vec4 ${s}( vec4 value ) {`,`	return ${t[1]}( vec4( ${t[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var iM={[il]:"Linear",[sl]:"Reinhard",[rl]:"Cineon",[Is]:"ACESFilmic",[al]:"AgX",[ll]:"Neutral",[ol]:"Custom"};function sM(s,e){let t=iM[e];return t===void 0?(Ct("WebGLProgram: Unsupported toneMapping:",e),"vec3 "+s+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+s+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}var Gh=new O;function rM(){qt.getLuminanceCoefficients(Gh);let s=Gh.x.toFixed(4),e=Gh.y.toFixed(4),t=Gh.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${s}, ${e}, ${t} );`,"	return dot( weights, rgb );","}"].join(`
`)}function oM(s){return[s.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",s.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(_l).join(`
`)}function aM(s){let e=[];for(let t in s){let n=s[t];n!==!1&&e.push("#define "+t+" "+n)}return e.join(`
`)}function lM(s,e){let t={},n=s.getProgramParameter(e,s.ACTIVE_ATTRIBUTES);for(let i=0;i<n;i++){let r=s.getActiveAttrib(e,i),o=r.name,a=1;r.type===s.FLOAT_MAT2&&(a=2),r.type===s.FLOAT_MAT3&&(a=3),r.type===s.FLOAT_MAT4&&(a=4),t[o]={type:r.type,location:s.getAttribLocation(e,o),locationSize:a}}return t}function _l(s){return s!==""}function Sm(s,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return s.replace(/NUM_SUN_LIGHTS/g,e.numSunLights).replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,e.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,e.numLightProbeGrids)}function Em(s,e){return s.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var cM=/^[ \t]*#include +<([\w\d./]+)>/gm;function jd(s){return s.replace(cM,hM)}function hM(s,e){let t=Kt[e];if(t===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+e+">");return jd(t)}var uM=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Tm(s){return s.replace(uM,dM)}function dM(s,e,t,n){let i="";for(let r=parseInt(e);r<parseInt(t);r++)i+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return i}function wm(s){let e=`precision ${s.precision} float;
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
#define LOW_PRECISION`),e}var fM={[Ir]:"SHADOWMAP_TYPE_PCF",[Uo]:"SHADOWMAP_TYPE_VSM"};function pM(s){return fM[s.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var mM={[Oo]:"ENVMAP_MODE_REFRACTION"};function gM(s){return s.envMap===!1?"ENVMAP_MODE_REFLECTION":mM[s.envMapMode]||"ENVMAP_MODE_REFLECTION"}var _M={[Qc]:"ENVMAP_BLENDING_MULTIPLY",[F0]:"ENVMAP_BLENDING_MIX",[k0]:"ENVMAP_BLENDING_ADD"};function yM(s){return s.envMap===!1?"ENVMAP_BLENDING_NONE":_M[s.combine]||"ENVMAP_BLENDING_NONE"}function xM(s,e,t,n){let i=s.getContext(),r=t.defines,o=t.vertexShader,a=t.fragmentShader,l=pM(t),c=t.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=gM(t),u=yM(t),d=oM(t),f=aM(r),m=i.createProgram(),y,_,p=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(y=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(_l).join(`
`),y.length>0&&(y+=`
`),_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f].filter(_l).join(`
`),_.length>0&&(_+=`
`)):(y=[wm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.batchingColor?"#define USE_BATCHING_COLOR":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.instancingMorph?"#define USE_INSTANCING_MORPH":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+t.diffuseRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexNormals?"#define HAS_NORMAL":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(_l).join(`
`),_=[wm(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,f,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+u:"",t.envMapPMREM?"#define ENVMAP_MAX_LOD "+t.envMapMaxLod+".0":"",t.envMapPMREM?"#define ENVMAP_SIZE "+t.envMapSize+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",t.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",t.dispersion?"#define USE_DISPERSION":"",t.retroreflection?"#define USE_RETROREFLECTION":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas||t.batchingColor?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",t.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",t.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==os?"#define TONE_MAPPING":"",t.toneMapping!==os?Kt.tonemapping_pars_fragment:"",t.toneMapping!==os?sM("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Kt.colorspace_pars_fragment,nM("linearToOutputTexel",t.outputColorSpace),rM(),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(_l).join(`
`)),o=jd(o),o=Sm(o,t),o=Em(o,t),a=jd(a),a=Sm(a,t),a=Em(a,t),o=Tm(o),a=Tm(a),t.isRawShaderMaterial!==!0&&(p=`#version 300 es
`,y=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,_=["#define varying in",t.glslVersion===Nd?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===Nd?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+_);let x=p+y+o,b=p+_+a,M=vm(i,i.VERTEX_SHADER,x),P=vm(i,i.FRAGMENT_SHADER,b);i.attachShader(m,M),i.attachShader(m,P),t.index0AttributeName!==void 0?i.bindAttribLocation(m,0,t.index0AttributeName):t.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,"position"),i.linkProgram(m);function R(I){if(s.debug.checkShaderErrors){let G=i.getProgramInfoLog(m)||"",V=i.getShaderInfoLog(M)||"",X=i.getShaderInfoLog(P)||"",k=G.trim(),oe=V.trim(),re=X.trim(),K=!0,Se=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1)if(K=!1,typeof s.debug.onShaderError=="function")s.debug.onShaderError(i,m,M,P);else{let Y=Mm(i,M,"vertex"),ge=Mm(i,P,"fragment");Ht("WebGLProgram: Shader Error "+i.getError()+" - VALIDATE_STATUS "+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+I.name+`
Material Type: `+I.type+`

Program Info Log: `+k+`
`+Y+`
`+ge)}else k!==""?Ct("WebGLProgram: Program Info Log:",k):(oe===""||re==="")&&(Se=!1);Se&&(I.diagnostics={runnable:K,programLog:k,vertexShader:{log:oe,prefix:y},fragmentShader:{log:re,prefix:_}})}i.deleteShader(M),i.deleteShader(P),E=new Vo(i,m),A=lM(i,m)}let E;this.getUniforms=function(){return E===void 0&&R(this),E};let A;this.getAttributes=function(){return A===void 0&&R(this),A};let B=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return B===!1&&(B=i.getProgramParameter(m,Jb)),B},this.destroy=function(){n.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Qb++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=M,this.fragmentShader=P,this}var vM=0,$d=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let i=this._getShaderCacheForMaterial(e);return i.has(t)===!1&&(i.add(t),t.usedTimes++),i.has(n)===!1&&(i.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Zd(e),t.set(e,n)),n}},Zd=class{constructor(e){this.id=vM++,this.code=e,this.usedTimes=0}};function bM(s){return s===er||s===fl||s===pl}function MM(s,e,t,n,i,r){let o=new yo,a=new $d,l=new Set,c=[],h=new Map,u=n.logarithmicDepthBuffer,d={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function f(E){return l.add(E),E===0?"uv":`uv${E}`}function m(E,A,B,I,G,V){let X=I.fog,k=G.geometry,oe=E.isMeshStandardMaterial||E.isMeshLambertMaterial||E.isMeshPhongMaterial?I.environment:null,re=E.isMeshStandardMaterial||E.isMeshLambertMaterial&&!E.envMap||E.isMeshPhongMaterial&&!E.envMap,K=e.get(E.envMap||oe,re),Se=d[E.type],Y=n.precision;E.precision!==null&&(Y=n.getMaxPrecision(E.precision),Y!==E.precision&&Ct("WebGLProgram.getParameters:",E.precision,"not supported, using",Y,"instead."));let ge=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,Ne=ge!==void 0?ge.length:0,Ze=0;k.morphAttributes.position!==void 0&&(Ze=1),k.morphAttributes.normal!==void 0&&(Ze=2),k.morphAttributes.color!==void 0&&(Ze=3);let dt,Q,Ie,qe;if(Se){let ve=ls[Se];dt=ve.vertexShader,Q=ve.fragmentShader}else{dt=E.vertexShader,Q=E.fragmentShader;let ve=a.getVertexShaderStage(E),Ut=a.getFragmentShaderStage(E);a.update(E,ve,Ut),Ie=ve.id,qe=Ut.id}let st=s.getRenderTarget(),De=s.state.buffers.depth.getReversed(),ie=G.isInstancedMesh===!0,Ve=G.isBatchedMesh===!0,Ee=!!E.map,Ue=!!E.matcap,nt=!!K,Xe=nt&&K.isPMREMTexture===!0,rt=!!E.aoMap,Nt=!!E.lightMap,kt=!!E.bumpMap&&E.wireframe===!1,Je=!!E.normalMap,yt=!!E.displacementMap,ne=!!E.emissiveMap,Pe=!!E.metalnessMap,Be=!!E.roughnessMap,ke=E.anisotropy>0,H=E.clearcoat>0,Ye=E.diffuseRoughness>0,ot=E.dispersion>0,Qe=E.retroreflectivity>0,le=E.iridescence>0,ft=E.sheen>0,Ge=E.transmission>0,Re=ke&&!!E.anisotropyMap,U=H&&!!E.clearcoatMap,C=H&&!!E.clearcoatNormalMap,$=H&&!!E.clearcoatRoughnessMap,we=Ye&&!!E.diffuseRoughnessMap,ae=le&&!!E.iridescenceMap,be=le&&!!E.iridescenceThicknessMap,pe=ft&&!!E.sheenColorMap,ue=ft&&!!E.sheenRoughnessMap,he=!!E.specularMap,Fe=!!E.specularColorMap,W=!!E.specularIntensityMap,fe=Ge&&!!E.transmissionMap,j=Ge&&!!E.thicknessMap,ce=!!E.gradientMap,Me=!!E.alphaMap,Le=E.alphaTest>0,lt=!!E.alphaHash,Pt=!!E.extensions,$e=os;E.toneMapped&&(st===null||st.isXRRenderTarget===!0)&&($e=s.toneMapping);let St=Xe?K.isCompressedCubeTexture?K.image[0].mipmaps:K.mipmaps:null,We={shaderID:Se,shaderType:E.type,shaderName:E.name,vertexShader:dt,fragmentShader:Q,defines:E.defines,customVertexShaderID:Ie,customFragmentShaderID:qe,isRawShaderMaterial:E.isRawShaderMaterial===!0,glslVersion:E.glslVersion,precision:Y,batching:Ve,batchingColor:Ve&&G._colorsTexture!==null,instancing:ie,instancingColor:ie&&G.instanceColor!==null,instancingMorph:ie&&G.morphTexture!==null,outputColorSpace:st===null?s.outputColorSpace:st.isXRRenderTarget===!0?st.texture.colorSpace:qt.workingColorSpace,alphaToCoverage:!!E.alphaToCoverage,map:Ee,matcap:Ue,envMap:nt,envMapMode:nt&&K.mapping,envMapPMREM:Xe,envMapMaxLod:Xe?St.length-1:null,envMapSize:Xe?St[0].width:null,aoMap:rt,lightMap:Nt,bumpMap:kt,normalMap:Je,displacementMap:yt,emissiveMap:ne,normalMapObjectSpace:Je&&E.normalMapType===X0,normalMapTangentSpace:Je&&E.normalMapType===Go,packedNormalMap:Je&&E.normalMapType===Go&&bM(E.normalMap.format),metalnessMap:Pe,roughnessMap:Be,anisotropy:ke,anisotropyMap:Re,clearcoat:H,clearcoatMap:U,clearcoatNormalMap:C,clearcoatRoughnessMap:$,diffuseRoughness:Ye,diffuseRoughnessMap:we,dispersion:ot,retroreflection:Qe,iridescence:le,iridescenceMap:ae,iridescenceThicknessMap:be,sheen:ft,sheenColorMap:pe,sheenRoughnessMap:ue,specularMap:he,specularColorMap:Fe,specularIntensityMap:W,transmission:Ge,transmissionMap:fe,thicknessMap:j,gradientMap:ce,opaque:E.transparent===!1&&E.blending===Qs&&E.alphaToCoverage===!1,alphaMap:Me,alphaTest:Le,alphaHash:lt,combine:E.combine,mapUv:Ee&&f(E.map.channel),aoMapUv:rt&&f(E.aoMap.channel),lightMapUv:Nt&&f(E.lightMap.channel),bumpMapUv:kt&&f(E.bumpMap.channel),normalMapUv:Je&&f(E.normalMap.channel),displacementMapUv:yt&&f(E.displacementMap.channel),emissiveMapUv:ne&&f(E.emissiveMap.channel),metalnessMapUv:Pe&&f(E.metalnessMap.channel),roughnessMapUv:Be&&f(E.roughnessMap.channel),anisotropyMapUv:Re&&f(E.anisotropyMap.channel),clearcoatMapUv:U&&f(E.clearcoatMap.channel),clearcoatNormalMapUv:C&&f(E.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:$&&f(E.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:we&&f(E.diffuseRoughnessMap.channel),iridescenceMapUv:ae&&f(E.iridescenceMap.channel),iridescenceThicknessMapUv:be&&f(E.iridescenceThicknessMap.channel),sheenColorMapUv:pe&&f(E.sheenColorMap.channel),sheenRoughnessMapUv:ue&&f(E.sheenRoughnessMap.channel),specularMapUv:he&&f(E.specularMap.channel),specularColorMapUv:Fe&&f(E.specularColorMap.channel),specularIntensityMapUv:W&&f(E.specularIntensityMap.channel),transmissionMapUv:fe&&f(E.transmissionMap.channel),thicknessMapUv:j&&f(E.thicknessMap.channel),alphaMapUv:Me&&f(E.alphaMap.channel),vertexTangents:!!k.attributes.tangent&&(Je||ke),vertexNormals:!!k.attributes.normal,vertexColors:E.vertexColors,vertexAlphas:E.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,pointsUvs:G.isPoints===!0&&!!k.attributes.uv&&(Ee||Me),fog:!!X,useFog:E.fog===!0,fogExp2:!!X&&X.isFogExp2,flatShading:E.wireframe===!1&&(E.flatShading===!0||k.attributes.normal===void 0&&Je===!1&&(E.isMeshLambertMaterial||E.isMeshPhongMaterial||E.isMeshStandardMaterial||E.isMeshPhysicalMaterial)),sizeAttenuation:E.sizeAttenuation===!0,logarithmicDepthBuffer:u,reversedDepthBuffer:De,skinning:G.isSkinnedMesh===!0,hasPositionAttribute:k.attributes.position!==void 0,morphTargets:k.morphAttributes.position!==void 0,morphNormals:k.morphAttributes.normal!==void 0,morphColors:k.morphAttributes.color!==void 0,morphTargetsCount:Ne,morphTextureStride:Ze,numSunLights:A.sun.length,numDirLights:A.directional.length,numPointLights:A.point.length,numSpotLights:A.spot.length,numSpotLightMaps:A.spotLightMap.length,numRectAreaLights:A.rectArea.length,numHemiLights:A.hemi.length,numSunLightShadows:A.sunShadowMap.length,numDirLightShadows:A.directionalShadowMap.length,numPointLightShadows:A.pointShadowMap.length,numSpotLightShadows:A.spotShadowMap.length,numSpotLightShadowsWithMaps:A.numSpotLightShadowsWithMaps,numLightProbes:A.numLightProbes,numLightProbeGrids:V.filter(ve=>ve.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:E.dithering,shadowMapEnabled:s.shadowMap.enabled&&B.length>0,shadowMapType:s.shadowMap.type,toneMapping:$e,decodeVideoTexture:Ee&&E.map.isVideoTexture===!0&&qt.getTransfer(E.map.colorSpace)===on,decodeVideoTextureEmissive:ne&&E.emissiveMap.isVideoTexture===!0&&qt.getTransfer(E.emissiveMap.colorSpace)===on,premultipliedAlpha:E.premultipliedAlpha,doubleSided:E.side===wn,flipSided:E.side===zn,useDepthPacking:E.depthPacking>=0,depthPacking:E.depthPacking||0,index0AttributeName:E.index0AttributeName,extensionClipCullDistance:Pt&&E.extensions.clipCullDistance===!0&&t.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Pt&&E.extensions.multiDraw===!0||Ve)&&t.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:t.has("KHR_parallel_shader_compile"),customProgramCacheKey:E.customProgramCacheKey()};return We.vertexUv1s=l.has(1),We.vertexUv2s=l.has(2),We.vertexUv3s=l.has(3),l.clear(),We}function y(E){let A=[];if(E.shaderID?A.push(E.shaderID):(A.push(E.customVertexShaderID),A.push(E.customFragmentShaderID)),E.defines!==void 0)for(let B in E.defines)A.push(B),A.push(E.defines[B]);return E.isRawShaderMaterial===!1&&(_(A,E),p(A,E),A.push(s.outputColorSpace)),A.push(E.customProgramCacheKey),A.join()}function _(E,A){E.push(A.precision),E.push(A.outputColorSpace),E.push(A.envMapMode),E.push(A.envMapPMREM),E.push(A.envMapMaxLod),E.push(A.envMapSize),E.push(A.mapUv),E.push(A.alphaMapUv),E.push(A.lightMapUv),E.push(A.aoMapUv),E.push(A.bumpMapUv),E.push(A.normalMapUv),E.push(A.displacementMapUv),E.push(A.emissiveMapUv),E.push(A.metalnessMapUv),E.push(A.roughnessMapUv),E.push(A.anisotropyMapUv),E.push(A.clearcoatMapUv),E.push(A.clearcoatNormalMapUv),E.push(A.clearcoatRoughnessMapUv),E.push(A.diffuseRoughnessMapUv),E.push(A.iridescenceMapUv),E.push(A.iridescenceThicknessMapUv),E.push(A.sheenColorMapUv),E.push(A.sheenRoughnessMapUv),E.push(A.specularMapUv),E.push(A.specularColorMapUv),E.push(A.specularIntensityMapUv),E.push(A.transmissionMapUv),E.push(A.thicknessMapUv),E.push(A.combine),E.push(A.fogExp2),E.push(A.sizeAttenuation),E.push(A.morphTargetsCount),E.push(A.numSunLights),E.push(A.numDirLights),E.push(A.numPointLights),E.push(A.numSpotLights),E.push(A.numSpotLightMaps),E.push(A.numHemiLights),E.push(A.numRectAreaLights),E.push(A.numSunLightShadows),E.push(A.numDirLightShadows),E.push(A.numPointLightShadows),E.push(A.numSpotLightShadows),E.push(A.numSpotLightShadowsWithMaps),E.push(A.numLightProbes),E.push(A.numLightProbeGrids),E.push(A.shadowMapType),E.push(A.toneMapping),E.push(A.numClippingPlanes),E.push(A.numClipIntersection),E.push(A.depthPacking)}function p(E,A){o.disableAll(),A.instancing&&o.enable(0),A.instancingColor&&o.enable(1),A.instancingMorph&&o.enable(2),A.matcap&&o.enable(3),A.envMap&&o.enable(4),A.normalMapObjectSpace&&o.enable(5),A.normalMapTangentSpace&&o.enable(6),A.clearcoat&&o.enable(7),A.iridescence&&o.enable(8),A.alphaTest&&o.enable(9),A.vertexColors&&o.enable(10),A.vertexAlphas&&o.enable(11),A.vertexUv1s&&o.enable(12),A.vertexUv2s&&o.enable(13),A.vertexUv3s&&o.enable(14),A.vertexTangents&&o.enable(15),A.anisotropy&&o.enable(16),A.alphaHash&&o.enable(17),A.batching&&o.enable(18),A.dispersion&&o.enable(19),A.retroreflection&&o.enable(24),A.diffuseRoughness&&o.enable(25),A.batchingColor&&o.enable(20),A.gradientMap&&o.enable(21),A.packedNormalMap&&o.enable(22),A.vertexNormals&&o.enable(23),E.push(o.mask),o.disableAll(),A.fog&&o.enable(0),A.useFog&&o.enable(1),A.flatShading&&o.enable(2),A.logarithmicDepthBuffer&&o.enable(3),A.reversedDepthBuffer&&o.enable(4),A.skinning&&o.enable(5),A.morphTargets&&o.enable(6),A.morphNormals&&o.enable(7),A.morphColors&&o.enable(8),A.premultipliedAlpha&&o.enable(9),A.shadowMapEnabled&&o.enable(10),A.doubleSided&&o.enable(11),A.flipSided&&o.enable(12),A.useDepthPacking&&o.enable(13),A.dithering&&o.enable(14),A.transmission&&o.enable(15),A.sheen&&o.enable(16),A.opaque&&o.enable(17),A.pointsUvs&&o.enable(18),A.decodeVideoTexture&&o.enable(19),A.decodeVideoTextureEmissive&&o.enable(20),A.alphaToCoverage&&o.enable(21),A.numLightProbeGrids>0&&o.enable(22),A.hasPositionAttribute&&o.enable(23),E.push(o.mask)}function x(E){let A=d[E.type],B;if(A){let I=ls[A];B=fi.clone(I.uniforms)}else B=E.uniforms;return B}function b(E,A){let B=h.get(A);return B!==void 0?++B.usedTimes:(B=new xM(s,A,E,i),c.push(B),h.set(A,B)),B}function M(E){if(--E.usedTimes===0){let A=c.indexOf(E);c[A]=c[c.length-1],c.pop(),h.delete(E.cacheKey),E.destroy()}}function P(E){a.remove(E)}function R(){a.dispose()}return{getParameters:m,getProgramCacheKey:y,getUniforms:x,acquireProgram:b,releaseProgram:M,releaseShaderCache:P,programs:c,dispose:R}}function SM(){let s=new WeakMap;function e(o){return s.has(o)}function t(o){let a=s.get(o);return a===void 0&&(a={},s.set(o,a)),a}function n(o){s.delete(o)}function i(o,a,l){s.get(o)[a]=l}function r(){s=new WeakMap}return{has:e,get:t,remove:n,update:i,dispose:r}}function EM(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.material.id!==e.material.id?s.material.id-e.material.id:s.materialVariant!==e.materialVariant?s.materialVariant-e.materialVariant:s.z!==e.z?s.z-e.z:s.id-e.id}function Am(s,e){return s.groupOrder!==e.groupOrder?s.groupOrder-e.groupOrder:s.renderOrder!==e.renderOrder?s.renderOrder-e.renderOrder:s.z!==e.z?e.z-s.z:s.id-e.id}function Rm(){let s=[],e=0,t=[],n=[],i=[];function r(){e=0,t.length=0,n.length=0,i.length=0}function o(d){let f=0;return d.isInstancedMesh&&(f+=2),d.isSkinnedMesh&&(f+=1),f}function a(d,f,m,y,_,p){let x=s[e];return x===void 0?(x={id:d.id,object:d,geometry:f,material:m,materialVariant:o(d),groupOrder:y,renderOrder:d.renderOrder,z:_,group:p},s[e]=x):(x.id=d.id,x.object=d,x.geometry=f,x.material=m,x.materialVariant=o(d),x.groupOrder=y,x.renderOrder=d.renderOrder,x.z=_,x.group=p),e++,x}function l(d,f,m,y,_,p,x){x.reversedDepth===!0&&(_=-_);let b=a(d,f,m,y,_,p);m.transmission>0?n.push(b):m.transparent===!0?i.push(b):t.push(b)}function c(d,f,m,y,_,p){let x=a(d,f,m,y,_,p);m.transmission>0?n.unshift(x):m.transparent===!0?i.unshift(x):t.unshift(x)}function h(d,f){t.length>1&&t.sort(d||EM),n.length>1&&n.sort(f||Am),i.length>1&&i.sort(f||Am)}function u(){for(let d=e,f=s.length;d<f;d++){let m=s[d];if(m.id===null)break;m.id=null,m.object=null,m.geometry=null,m.material=null,m.group=null}}return{opaque:t,transmissive:n,transparent:i,init:r,push:l,unshift:c,finish:u,sort:h}}function TM(){let s=new WeakMap;function e(n,i){let r=s.get(n),o;return r===void 0?(o=new Rm,s.set(n,[o])):i>=r.length?(o=new Rm,r.push(o)):o=r[i],o}function t(){s=new WeakMap}return{get:e,dispose:t}}function wM(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={direction:new O,color:new it};break;case"SpotLight":t={position:new O,direction:new O,color:new it,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new O,color:new it,distance:0,decay:0};break;case"HemisphereLight":t={direction:new O,skyColor:new it,groundColor:new it};break;case"RectAreaLight":t={color:new it,position:new O,halfWidth:new O,halfHeight:new O};break}return s[e.id]=t,t}}}function AM(){let s={};return{get:function(e){if(s[e.id]!==void 0)return s[e.id];let t;switch(e.type){case"SunLight":case"DirectionalLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ae};break;case"SpotLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ae};break;case"PointLight":t={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ae,shadowCameraNear:1,shadowCameraFar:1e3};break}return s[e.id]=t,t}}}var RM=0;function CM(s,e){return(e.castShadow?2:0)-(s.castShadow?2:0)+(e.map?1:0)-(s.map?1:0)}function PM(s){let e=new wM,t=AM(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let c=0;c<9;c++)n.probe.push(new O);let i=new O,r=new At,o=new At;function a(c){let h=0,u=0,d=0;for(let V=0;V<9;V++)n.probe[V].set(0,0,0);let f=0,m=0,y=0,_=0,p=0,x=0,b=0,M=0,P=0,R=0,E=0,A=0,B=0,I=0;c.sort(CM);for(let V=0,X=c.length;V<X;V++){let k=c[V],oe=k.color,re=k.intensity,K=k.distance,Se=null;if(k.shadow&&k.shadow.map&&(k.shadow.map.texture.format===er?Se=k.shadow.map.texture:Se=k.shadow.map.depthTexture||k.shadow.map.texture),k.isAmbientLight)h+=oe.r*re,u+=oe.g*re,d+=oe.b*re;else if(k.isLightProbe){for(let Y=0;Y<9;Y++)n.probe[Y].addScaledVector(k.sh.coefficients[Y],re);I++}else if(k.isSunLight){let Y=e.get(k);if(Y.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let ge=k.shadow,Ne=t.get(k);Ne.shadowIntensity=ge.intensity,Ne.shadowBias=ge.bias,Ne.shadowNormalBias=ge.normalBias,Ne.shadowRadius=ge.radius,Ne.shadowMapSize.copy(ge.mapSize).multiply(ge.getFrameExtents()),n.sunShadow[m]=Ne,n.sunShadowMap[m]=Se;let Ze=ge.getViewportCount();for(let dt=0;dt<Ze;dt++)n.sunShadowMatrix[y+dt]=ge.getMatrix(dt),n.sunShadowCascade[y+dt]=ge._cascadeData[dt];y+=Ze,m++}n.sun[f]=Y,f++}else if(k.isDirectionalLight){let Y=e.get(k);if(Y.color.copy(k.color).multiplyScalar(k.intensity),k.castShadow){let ge=k.shadow,Ne=t.get(k);Ne.shadowIntensity=ge.intensity,Ne.shadowBias=ge.bias,Ne.shadowNormalBias=ge.normalBias,Ne.shadowRadius=ge.radius,Ne.shadowMapSize=ge.mapSize,n.directionalShadow[_]=Ne,n.directionalShadowMap[_]=Se,n.directionalShadowMatrix[_]=k.shadow.matrix,P++}n.directional[_]=Y,_++}else if(k.isSpotLight){let Y=e.get(k);Y.position.setFromMatrixPosition(k.matrixWorld),Y.color.copy(oe).multiplyScalar(re),Y.distance=K,Y.coneCos=Math.cos(k.angle),Y.penumbraCos=Math.cos(k.angle*(1-k.penumbra)),Y.decay=k.decay,n.spot[x]=Y;let ge=k.shadow;if(k.map&&(n.spotLightMap[A]=k.map,A++,ge.updateMatrices(k),k.castShadow&&B++),n.spotLightMatrix[x]=ge.matrix,k.castShadow){let Ne=t.get(k);Ne.shadowIntensity=ge.intensity,Ne.shadowBias=ge.bias,Ne.shadowNormalBias=ge.normalBias,Ne.shadowRadius=ge.radius,Ne.shadowMapSize=ge.mapSize,n.spotShadow[x]=Ne,n.spotShadowMap[x]=Se,E++}x++}else if(k.isRectAreaLight){let Y=e.get(k);Y.color.copy(oe).multiplyScalar(re),Y.halfWidth.set(k.width*.5,0,0),Y.halfHeight.set(0,k.height*.5,0),n.rectArea[b]=Y,b++}else if(k.isPointLight){let Y=e.get(k);if(Y.color.copy(k.color).multiplyScalar(k.intensity),Y.distance=k.distance,Y.decay=k.decay,k.castShadow){let ge=k.shadow,Ne=t.get(k);Ne.shadowIntensity=ge.intensity,Ne.shadowBias=ge.bias,Ne.shadowNormalBias=ge.normalBias,Ne.shadowRadius=ge.radius,Ne.shadowMapSize=ge.mapSize,Ne.shadowCameraNear=ge.camera.near,Ne.shadowCameraFar=ge.camera.far,n.pointShadow[p]=Ne,n.pointShadowMap[p]=Se,n.pointShadowMatrix[p]=k.shadow.matrix,R++}n.point[p]=Y,p++}else if(k.isHemisphereLight){let Y=e.get(k);Y.skyColor.copy(k.color).multiplyScalar(re),Y.groundColor.copy(k.groundColor).multiplyScalar(re),n.hemi[M]=Y,M++}}b>0&&(s.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=_t.LTC_FLOAT_1,n.rectAreaLTC2=_t.LTC_FLOAT_2):(n.rectAreaLTC1=_t.LTC_HALF_1,n.rectAreaLTC2=_t.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=d;let G=n.hash;(G.sunLength!==f||G.directionalLength!==_||G.pointLength!==p||G.spotLength!==x||G.rectAreaLength!==b||G.hemiLength!==M||G.numSunShadows!==m||G.numDirectionalShadows!==P||G.numPointShadows!==R||G.numSpotShadows!==E||G.numSpotMaps!==A||G.numLightProbes!==I)&&(n.sun.length=f,n.directional.length=_,n.spot.length=x,n.rectArea.length=b,n.point.length=p,n.hemi.length=M,n.sunShadow.length=m,n.sunShadowMap.length=m,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=P,n.directionalShadowMap.length=P,n.directionalShadowMatrix.length=P,n.pointShadow.length=R,n.pointShadowMap.length=R,n.pointShadowMatrix.length=R,n.spotShadow.length=E,n.spotShadowMap.length=E,n.spotLightMatrix.length=E+A-B,n.spotLightMap.length=A,n.numSpotLightShadowsWithMaps=B,n.numLightProbes=I,G.sunLength=f,G.directionalLength=_,G.pointLength=p,G.spotLength=x,G.rectAreaLength=b,G.hemiLength=M,G.numSunShadows=m,G.numDirectionalShadows=P,G.numPointShadows=R,G.numSpotShadows=E,G.numSpotMaps=A,G.numLightProbes=I,n.version=RM++)}function l(c,h){let u=0,d=0,f=0,m=0,y=0,_=0,p=h.matrixWorldInverse;for(let x=0,b=c.length;x<b;x++){let M=c[x];if(M.isSunLight){let P=n.sun[u];P.direction.setFromMatrixPosition(M.matrixWorld),P.direction.transformDirection(p),u++}else if(M.isDirectionalLight){let P=n.directional[d];P.direction.setFromMatrixPosition(M.matrixWorld),i.setFromMatrixPosition(M.target.matrixWorld),P.direction.sub(i),P.direction.transformDirection(p),d++}else if(M.isSpotLight){let P=n.spot[m];P.position.setFromMatrixPosition(M.matrixWorld),P.position.applyMatrix4(p),P.direction.setFromMatrixPosition(M.matrixWorld),i.setFromMatrixPosition(M.target.matrixWorld),P.direction.sub(i),P.direction.transformDirection(p),m++}else if(M.isRectAreaLight){let P=n.rectArea[y];P.position.setFromMatrixPosition(M.matrixWorld),P.position.applyMatrix4(p),o.identity(),r.copy(M.matrixWorld),r.premultiply(p),o.extractRotation(r),P.halfWidth.set(M.width*.5,0,0),P.halfHeight.set(0,M.height*.5,0),P.halfWidth.applyMatrix4(o),P.halfHeight.applyMatrix4(o),y++}else if(M.isPointLight){let P=n.point[f];P.position.setFromMatrixPosition(M.matrixWorld),P.position.applyMatrix4(p),f++}else if(M.isHemisphereLight){let P=n.hemi[_];P.direction.setFromMatrixPosition(M.matrixWorld),P.direction.transformDirection(p),_++}}}return{setup:a,setupView:l,state:n}}function Cm(s){let e=new PM(s),t=[],n=[],i=[];function r(u){h.camera=u,t.length=0,n.length=0,i.length=0}function o(u){u.isLightProbeGrid?i.push(u):t.push(u)}function a(u){n.push(u)}function l(){e.setup(t),i.sort((u,d)=>u.priority-d.priority||u.id-d.id)}function c(u){e.setupView(t,u)}let h={lightsArray:t,shadowsArray:n,lightProbeGridArray:i,camera:null,lights:e,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:l,setupLightsView:c,pushLight:o,pushShadow:a}}function IM(s){let e=new WeakMap;function t(i,r=0){let o=e.get(i),a;return o===void 0?(a=new Cm(s),e.set(i,[a])):r>=o.length?(a=new Cm(s),o.push(a)):a=o[r],a}function n(){e=new WeakMap}return{get:t,dispose:n}}var DM=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,LM=`uniform sampler2D shadow_pass;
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
}`,NM=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],UM=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],Pm=new At,gl=new O,Xd=new O;function OM(s,e,t){let n=new qs,i=new Ae,r=new Ae,o=new an,a=new Gc,l=new Vc,c={},h=t.maxTextureSize,u={[Fi]:zn,[zn]:Fi,[wn]:wn},d=new mn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ae},radius:{value:4}},vertexShader:DM,fragmentShader:LM}),f=d.clone();f.defines.HORIZONTAL_PASS=1;let m=new nn;m.setAttribute("position",new ei(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Xt(m,d),_=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Ir;let p=this.type;this.render=function(R,E,A){if(_.enabled===!1||_.autoUpdate===!1&&_.needsUpdate===!1||R.length===0)return;this.type===S0&&(Ct("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=Ir);let B=s.getRenderTarget(),I=s.getActiveCubeFace(),G=s.getActiveMipmapLevel(),V=s.state;V.setBlending(Zn),V.buffers.depth.getReversed()===!0?V.buffers.color.setClear(0,0,0,0):V.buffers.color.setClear(1,1,1,1),V.buffers.depth.setTest(!0),V.setScissorTest(!1);let X=p!==this.type;X&&E.traverse(function(k){k.material&&(Array.isArray(k.material)?k.material.forEach(oe=>oe.needsUpdate=!0):k.material.needsUpdate=!0)});for(let k=0,oe=R.length;k<oe;k++){let re=R[k],K=re.shadow;if(K===void 0){Ct("WebGLShadowMap:",re,"has no shadow.");continue}if(K.autoUpdate===!1&&K.needsUpdate===!1)continue;i.copy(K.mapSize);let Se=K.getFrameExtents();i.multiply(Se),r.copy(K.mapSize),(i.x>h||i.y>h)&&(i.x>h&&(r.x=Math.floor(h/Se.x),i.x=r.x*Se.x,K.mapSize.x=r.x),i.y>h&&(r.y=Math.floor(h/Se.y),i.y=r.y*Se.y,K.mapSize.y=r.y));let Y=s.state.buffers.depth.getReversed();if(K.camera._reversedDepth=Y,K.map===null||X===!0){if(K.map!==null&&(K.map.depthTexture!==null&&(K.map.depthTexture.dispose(),K.map.depthTexture=null),K.map.dispose()),this.type===Uo){if(re.isPointLight){Ct("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}K.map=new vn(i.x,i.y,{format:er,type:Rn,minFilter:Bn,magFilter:Bn,generateMipmaps:!1}),K.map.texture.name=re.name+".shadowMap",K.map.depthTexture=new Ki(i.x,i.y,Pi),K.map.depthTexture.name=re.name+".shadowMapDepth",K.map.depthTexture.format=Ms,K.map.depthTexture.compareFunction=null,K.map.depthTexture.minFilter=yn,K.map.depthTexture.magFilter=yn}else re.isPointLight?(K.map=new yl(i.x),K.map.depthTexture=new Ua(i.x,$i)):(K.map=new vn(i.x,i.y),K.map.depthTexture=new Ki(i.x,i.y,$i)),K.map.depthTexture.name=re.name+".shadowMap",K.map.depthTexture.format=Ms,this.type===Ir?(K.map.depthTexture.compareFunction=Y?Id:Pd,K.map.depthTexture.minFilter=Bn,K.map.depthTexture.magFilter=Bn):(K.map.depthTexture.compareFunction=null,K.map.depthTexture.minFilter=yn,K.map.depthTexture.magFilter=yn);K.camera.updateProjectionMatrix()}K.map.isWebGLCubeRenderTarget!==!0&&(K.map.width!==i.x||K.map.height!==i.y)&&K.map.setSize(i.x,i.y);let ge=K.map.isWebGLCubeRenderTarget?6:K.getViewportCount();re.isPointLight!==!0&&K.updateMatrices(re,A);let Ne=(K.camera.layers.mask&4294967294)!==0?K.camera.layers:A.layers;for(let Ze=0;Ze<ge;Ze++){let dt=K.getCamera(Ze);if(re.isPointLight){let Q=K.camera,Ie=K.matrix,qe=re.distance||Q.far;qe!==Q.far&&(Q.far=qe,Q.updateProjectionMatrix()),gl.setFromMatrixPosition(re.matrixWorld),Q.position.copy(gl),Xd.copy(Q.position),Xd.add(NM[Ze]),Q.up.copy(UM[Ze]),Q.lookAt(Xd),Q.updateMatrixWorld(),Ie.makeTranslation(-gl.x,-gl.y,-gl.z),Pm.multiplyMatrices(Q.projectionMatrix,Q.matrixWorldInverse),K._frustum.setFromProjectionMatrix(Pm,Q.coordinateSystem,Q.reversedDepth)}if(K.map.isWebGLCubeRenderTarget)s.setRenderTarget(K.map,Ze),s.clear();else{Ze===0&&(s.setRenderTarget(K.map),s.clear());let Q=K.getViewport(Ze);o.set(r.x*Q.x,r.y*Q.y,r.x*Q.z,r.y*Q.w),V.viewport(o)}n=K.getFrustum(Ze),M(E,A,dt,re,Ne,this.type)}K.isPointLightShadow!==!0&&this.type===Uo&&x(K,A),K.needsUpdate=!1}p=this.type,_.needsUpdate=!1,s.setRenderTarget(B,I,G)};function x(R,E){let A=e.update(y);d.defines.VSM_SAMPLES!==R.blurSamples&&(d.defines.VSM_SAMPLES=R.blurSamples,f.defines.VSM_SAMPLES=R.blurSamples,d.needsUpdate=!0,f.needsUpdate=!0),R.mapPass===null?R.mapPass=new vn(i.x,i.y,{format:er,type:Rn}):(R.mapPass.width!==R.map.width||R.mapPass.height!==R.map.height)&&R.mapPass.setSize(R.map.width,R.map.height),d.uniforms.shadow_pass.value=R.map.depthTexture,d.uniforms.resolution.value.set(R.map.width,R.map.height),d.uniforms.radius.value=R.radius,s.setRenderTarget(R.mapPass),s.clear(),s.renderBufferDirect(E,null,A,d,y,null),f.uniforms.shadow_pass.value=R.mapPass.texture,f.uniforms.resolution.value.set(R.map.width,R.map.height),f.uniforms.radius.value=R.radius,s.setRenderTarget(R.map),s.clear(),s.renderBufferDirect(E,null,A,f,y,null)}function b(R,E,A,B){let I=null,G=A.isPointLight===!0?R.customDistanceMaterial:R.customDepthMaterial;if(G!==void 0)I=G;else if(I=A.isPointLight===!0?l:a,s.localClippingEnabled&&E.clipShadows===!0&&Array.isArray(E.clippingPlanes)&&E.clippingPlanes.length!==0||E.displacementMap&&E.displacementScale!==0||E.alphaMap&&E.alphaTest>0||E.map&&E.alphaTest>0||E.alphaToCoverage===!0){let V=I.uuid,X=E.uuid,k=c[V];k===void 0&&(k={},c[V]=k);let oe=k[X];oe===void 0&&(oe=I.clone(),k[X]=oe,E.addEventListener("dispose",P)),I=oe}if(I.visible=E.visible,I.wireframe=E.wireframe,B===Uo?I.side=E.shadowSide!==null?E.shadowSide:E.side:I.side=E.shadowSide!==null?E.shadowSide:u[E.side],I.alphaMap=E.alphaMap,I.alphaTest=E.alphaToCoverage===!0?.5:E.alphaTest,I.map=E.map,I.clipShadows=E.clipShadows,I.clippingPlanes=E.clippingPlanes,I.clipIntersection=E.clipIntersection,I.displacementMap=E.displacementMap,I.displacementScale=E.displacementScale,I.displacementBias=E.displacementBias,I.wireframeLinewidth=E.wireframeLinewidth,I.linewidth=E.linewidth,A.isPointLight===!0&&I.isMeshDistanceMaterial===!0){let V=s.properties.get(I);V.light=A}return I}function M(R,E,A,B,I,G){if(R.visible===!1)return;if(R.layers.test(I)&&(R.isMesh||R.isLine||R.isPoints)&&(R.castShadow||R.receiveShadow&&G===Uo)&&(!R.frustumCulled||R.intersectsFrustum(n))){R.modelViewMatrix.multiplyMatrices(A.matrixWorldInverse,R.matrixWorld);let k=e.update(R),oe=R.material;if(Array.isArray(oe)){let re=k.groups;for(let K=0,Se=re.length;K<Se;K++){let Y=re[K],ge=oe[Y.materialIndex];if(ge&&ge.visible){let Ne=b(R,ge,B,G);R.onBeforeShadow(s,R,E,A,k,Ne,Y),s.renderBufferDirect(A,null,k,Ne,R,Y),R.onAfterShadow(s,R,E,A,k,Ne,Y)}}}else if(oe.visible){let re=b(R,oe,B,G);R.onBeforeShadow(s,R,E,A,k,re,null),s.renderBufferDirect(A,null,k,re,R,null),R.onAfterShadow(s,R,E,A,k,re,null)}}let X=R.children;for(let k=0,oe=X.length;k<oe;k++)M(X[k],E,A,B,I,G)}function P(R){R.target.removeEventListener("dispose",P);for(let A in c){let B=c[A],I=R.target.uuid;I in B&&(B[I].dispose(),delete B[I])}}}function HM(s,e){function t(){let W=!1,fe=new an,j=null,ce=new an(0,0,0,0);return{setMask:function(Me){j!==Me&&!W&&(s.colorMask(Me,Me,Me,Me),j=Me)},setLocked:function(Me){W=Me},setClear:function(Me,Le,lt,Pt,$e){$e===!0&&(Me*=Pt,Le*=Pt,lt*=Pt),fe.set(Me,Le,lt,Pt),ce.equals(fe)===!1&&(s.clearColor(Me,Le,lt,Pt),ce.copy(fe))},reset:function(){W=!1,j=null,ce.set(-1,0,0,0)}}}function n(){let W=!1,fe=!1,j=null,ce=null,Me=null;return{setReversed:function(Le){if(fe!==Le){let lt=e.get("EXT_clip_control");Le?lt.clipControlEXT(lt.LOWER_LEFT_EXT,lt.ZERO_TO_ONE_EXT):lt.clipControlEXT(lt.LOWER_LEFT_EXT,lt.NEGATIVE_ONE_TO_ONE_EXT),fe=Le;let Pt=Me;Me=null,this.setClear(Pt)}},getReversed:function(){return fe},setTest:function(Le){Le?De(s.DEPTH_TEST):ie(s.DEPTH_TEST)},setMask:function(Le){j!==Le&&!W&&(s.depthMask(Le),j=Le)},setFunc:function(Le){if(fe&&(Le=tm[Le]),ce!==Le){switch(Le){case Tc:s.depthFunc(s.NEVER);break;case wc:s.depthFunc(s.ALWAYS);break;case Ac:s.depthFunc(s.LESS);break;case uo:s.depthFunc(s.LEQUAL);break;case Rc:s.depthFunc(s.EQUAL);break;case Cc:s.depthFunc(s.GEQUAL);break;case Pc:s.depthFunc(s.GREATER);break;case Ic:s.depthFunc(s.NOTEQUAL);break;default:s.depthFunc(s.LEQUAL)}ce=Le}},setLocked:function(Le){W=Le},setClear:function(Le){Me!==Le&&(Me=Le,fe&&(Le=1-Le),s.clearDepth(Le))},reset:function(){W=!1,j=null,ce=null,Me=null,fe=!1}}}function i(){let W=!1,fe=null,j=null,ce=null,Me=null,Le=null,lt=null,Pt=null,$e=null;return{setTest:function(St){W||(St?De(s.STENCIL_TEST):ie(s.STENCIL_TEST))},setMask:function(St){fe!==St&&!W&&(s.stencilMask(St),fe=St)},setFunc:function(St,We,ve){(j!==St||ce!==We||Me!==ve)&&(s.stencilFunc(St,We,ve),j=St,ce=We,Me=ve)},setOp:function(St,We,ve){(Le!==St||lt!==We||Pt!==ve)&&(s.stencilOp(St,We,ve),Le=St,lt=We,Pt=ve)},setLocked:function(St){W=St},setClear:function(St){$e!==St&&(s.clearStencil(St),$e=St)},reset:function(){W=!1,fe=null,j=null,ce=null,Me=null,Le=null,lt=null,Pt=null,$e=null}}}let r=new t,o=new n,a=new i,l={},c=new WeakMap,h={},u={},d={},f=new WeakMap,m=[],y=null,_=!1,p=null,x=null,b=null,M=null,P=null,R=null,E=null,A=new it(0,0,0),B=0,I=!1,G=null,V=null,X=null,k=null,oe=null,re=s.getParameter(s.MAX_COMBINED_TEXTURE_IMAGE_UNITS),K=!1,Se=0,Y=s.getParameter(s.VERSION);Y.indexOf("WebGL")!==-1?(Se=parseFloat(/^WebGL (\d)/.exec(Y)[1]),K=Se>=1):Y.indexOf("OpenGL ES")!==-1&&(Se=parseFloat(/^OpenGL ES (\d)/.exec(Y)[1]),K=Se>=2);let ge=null,Ne={},Ze=s.getParameter(s.SCISSOR_BOX),dt=s.getParameter(s.VIEWPORT),Q=new an().fromArray(Ze),Ie=new an().fromArray(dt);function qe(W,fe,j,ce){let Me=new Uint8Array(4),Le=s.createTexture();s.bindTexture(W,Le),s.texParameteri(W,s.TEXTURE_MIN_FILTER,s.NEAREST),s.texParameteri(W,s.TEXTURE_MAG_FILTER,s.NEAREST);for(let lt=0;lt<j;lt++)W===s.TEXTURE_3D||W===s.TEXTURE_2D_ARRAY?s.texImage3D(fe,0,s.RGBA,1,1,ce,0,s.RGBA,s.UNSIGNED_BYTE,Me):s.texImage2D(fe+lt,0,s.RGBA,1,1,0,s.RGBA,s.UNSIGNED_BYTE,Me);return Le}let st={};st[s.TEXTURE_2D]=qe(s.TEXTURE_2D,s.TEXTURE_2D,1),st[s.TEXTURE_CUBE_MAP]=qe(s.TEXTURE_CUBE_MAP,s.TEXTURE_CUBE_MAP_POSITIVE_X,6),st[s.TEXTURE_2D_ARRAY]=qe(s.TEXTURE_2D_ARRAY,s.TEXTURE_2D_ARRAY,1,1),st[s.TEXTURE_3D]=qe(s.TEXTURE_3D,s.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),De(s.DEPTH_TEST),o.setFunc(uo),kt(!1),Je(_d),De(s.CULL_FACE),rt(Zn);function De(W){h[W]!==!0&&(s.enable(W),h[W]=!0)}function ie(W){h[W]!==!1&&(s.disable(W),h[W]=!1)}function Ve(W,fe){return d[W]!==fe?(s.bindFramebuffer(W,fe),d[W]=fe,W===s.DRAW_FRAMEBUFFER&&(d[s.FRAMEBUFFER]=fe),W===s.FRAMEBUFFER&&(d[s.DRAW_FRAMEBUFFER]=fe),!0):!1}function Ee(W,fe){let j=m,ce=!1;if(W){j=f.get(fe),j===void 0&&(j=[],f.set(fe,j));let Me=W.textures;if(j.length!==Me.length||j[0]!==s.COLOR_ATTACHMENT0){for(let Le=0,lt=Me.length;Le<lt;Le++)j[Le]=s.COLOR_ATTACHMENT0+Le;j.length=Me.length,ce=!0}}else j[0]!==s.BACK&&(j[0]=s.BACK,ce=!0);ce&&s.drawBuffers(j)}function Ue(W){return y!==W?(s.useProgram(W),y=W,!0):!1}let nt={[ki]:s.FUNC_ADD,[E0]:s.FUNC_SUBTRACT,[T0]:s.FUNC_REVERSE_SUBTRACT};nt[w0]=s.MIN,nt[A0]=s.MAX;let Xe={[Dr]:s.ZERO,[R0]:s.ONE,[C0]:s.SRC_COLOR,[vd]:s.SRC_ALPHA,[L0]:s.SRC_ALPHA_SATURATE,[nl]:s.DST_COLOR,[tl]:s.DST_ALPHA,[P0]:s.ONE_MINUS_SRC_COLOR,[bd]:s.ONE_MINUS_SRC_ALPHA,[D0]:s.ONE_MINUS_DST_COLOR,[I0]:s.ONE_MINUS_DST_ALPHA,[N0]:s.CONSTANT_COLOR,[U0]:s.ONE_MINUS_CONSTANT_COLOR,[O0]:s.CONSTANT_ALPHA,[H0]:s.ONE_MINUS_CONSTANT_ALPHA};function rt(W,fe,j,ce,Me,Le,lt,Pt,$e,St){if(W===Zn){_===!0&&(ie(s.BLEND),_=!1);return}if(_===!1&&(De(s.BLEND),_=!0),W!==Jc){if(W!==p||St!==I){if((x!==ki||P!==ki)&&(s.blendEquation(s.FUNC_ADD),x=ki,P=ki),St)switch(W){case Qs:s.blendFuncSeparate(s.ONE,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case An:s.blendFunc(s.ONE,s.ONE);break;case yd:s.blendFuncSeparate(s.ZERO,s.ONE_MINUS_SRC_COLOR,s.ZERO,s.ONE);break;case xd:s.blendFuncSeparate(s.DST_COLOR,s.ONE_MINUS_SRC_ALPHA,s.ZERO,s.ONE);break;default:Ht("WebGLState: Invalid blending: ",W);break}else switch(W){case Qs:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE_MINUS_SRC_ALPHA,s.ONE,s.ONE_MINUS_SRC_ALPHA);break;case An:s.blendFuncSeparate(s.SRC_ALPHA,s.ONE,s.ONE,s.ONE);break;case yd:Ht("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case xd:Ht("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ht("WebGLState: Invalid blending: ",W);break}b=null,M=null,R=null,E=null,A.set(0,0,0),B=0,p=W,I=St}return}Me=Me||fe,Le=Le||j,lt=lt||ce,(fe!==x||Me!==P)&&(s.blendEquationSeparate(nt[fe],nt[Me]),x=fe,P=Me),(j!==b||ce!==M||Le!==R||lt!==E)&&(s.blendFuncSeparate(Xe[j],Xe[ce],Xe[Le],Xe[lt]),b=j,M=ce,R=Le,E=lt),(Pt.equals(A)===!1||$e!==B)&&(s.blendColor(Pt.r,Pt.g,Pt.b,$e),A.copy(Pt),B=$e),p=W,I=!1}function Nt(W,fe){W.side===wn?ie(s.CULL_FACE):De(s.CULL_FACE);let j=W.side===zn;fe&&(j=!j),kt(j),W.blending===Qs&&W.transparent===!1?rt(Zn):rt(W.blending,W.blendEquation,W.blendSrc,W.blendDst,W.blendEquationAlpha,W.blendSrcAlpha,W.blendDstAlpha,W.blendColor,W.blendAlpha,W.premultipliedAlpha),o.setFunc(W.depthFunc),o.setTest(W.depthTest),o.setMask(W.depthWrite),r.setMask(W.colorWrite);let ce=W.stencilWrite;a.setTest(ce),ce&&(a.setMask(W.stencilWriteMask),a.setFunc(W.stencilFunc,W.stencilRef,W.stencilFuncMask),a.setOp(W.stencilFail,W.stencilZFail,W.stencilZPass)),ne(W.polygonOffset,W.polygonOffsetFactor,W.polygonOffsetUnits),W.alphaToCoverage===!0?De(s.SAMPLE_ALPHA_TO_COVERAGE):ie(s.SAMPLE_ALPHA_TO_COVERAGE)}function kt(W){G!==W&&(W?s.frontFace(s.CW):s.frontFace(s.CCW),G=W)}function Je(W){W!==b0?(De(s.CULL_FACE),W!==V&&(W===_d?s.cullFace(s.BACK):W===M0?s.cullFace(s.FRONT):s.cullFace(s.FRONT_AND_BACK))):ie(s.CULL_FACE),V=W}function yt(W){W!==X&&(K&&s.lineWidth(W),X=W)}function ne(W,fe,j){W?(De(s.POLYGON_OFFSET_FILL),(k!==fe||oe!==j)&&(k=fe,oe=j,o.getReversed()&&(fe=-fe,j=-j),s.polygonOffset(fe,j))):ie(s.POLYGON_OFFSET_FILL)}function Pe(W){W?De(s.SCISSOR_TEST):ie(s.SCISSOR_TEST)}function Be(W){W===void 0&&(W=s.TEXTURE0+re-1),ge!==W&&(s.activeTexture(W),ge=W)}function ke(W,fe,j){j===void 0&&(ge===null?j=s.TEXTURE0+re-1:j=ge);let ce=Ne[j];ce===void 0&&(ce={type:void 0,texture:void 0},Ne[j]=ce),(ce.type!==W||ce.texture!==fe)&&(ge!==j&&(s.activeTexture(j),ge=j),s.bindTexture(W,fe||st[W]),ce.type=W,ce.texture=fe)}function H(){let W=Ne[ge];W!==void 0&&W.type!==void 0&&(s.bindTexture(W.type,null),W.type=void 0,W.texture=void 0)}function Ye(){try{s.compressedTexImage2D(...arguments)}catch(W){Ht("WebGLState:",W)}}function ot(){try{s.compressedTexImage3D(...arguments)}catch(W){Ht("WebGLState:",W)}}function Qe(){try{s.texSubImage2D(...arguments)}catch(W){Ht("WebGLState:",W)}}function le(){try{s.texSubImage3D(...arguments)}catch(W){Ht("WebGLState:",W)}}function ft(){try{s.compressedTexSubImage2D(...arguments)}catch(W){Ht("WebGLState:",W)}}function Ge(){try{s.compressedTexSubImage3D(...arguments)}catch(W){Ht("WebGLState:",W)}}function Re(){try{s.texStorage2D(...arguments)}catch(W){Ht("WebGLState:",W)}}function U(){try{s.texStorage3D(...arguments)}catch(W){Ht("WebGLState:",W)}}function C(){try{s.texImage2D(...arguments)}catch(W){Ht("WebGLState:",W)}}function $(){try{s.texImage3D(...arguments)}catch(W){Ht("WebGLState:",W)}}function we(W){return u[W]!==void 0?u[W]:s.getParameter(W)}function ae(W,fe){u[W]!==fe&&(s.pixelStorei(W,fe),u[W]=fe)}function be(W){Q.equals(W)===!1&&(s.scissor(W.x,W.y,W.z,W.w),Q.copy(W))}function pe(W){Ie.equals(W)===!1&&(s.viewport(W.x,W.y,W.z,W.w),Ie.copy(W))}function ue(W,fe){let j=c.get(fe);j===void 0&&(j=new WeakMap,c.set(fe,j));let ce=j.get(W);ce===void 0&&(ce=s.getUniformBlockIndex(fe,W.name),s.uniformBlockBinding(fe,ce,ce),j.set(W,ce))}function he(W,fe,j){let Me=c.get(fe).get(W);l[Me]!==j&&(s.bindBufferBase(s.UNIFORM_BUFFER,Me,j),l[Me]=j)}function Fe(){s.disable(s.BLEND),s.disable(s.CULL_FACE),s.disable(s.DEPTH_TEST),s.disable(s.POLYGON_OFFSET_FILL),s.disable(s.SCISSOR_TEST),s.disable(s.STENCIL_TEST),s.disable(s.SAMPLE_ALPHA_TO_COVERAGE),s.blendEquation(s.FUNC_ADD),s.blendFunc(s.ONE,s.ZERO),s.blendFuncSeparate(s.ONE,s.ZERO,s.ONE,s.ZERO),s.blendColor(0,0,0,0),s.colorMask(!0,!0,!0,!0),s.clearColor(0,0,0,0),s.depthMask(!0),s.depthFunc(s.LESS),o.setReversed(!1),s.clearDepth(1),s.stencilMask(4294967295),s.stencilFunc(s.ALWAYS,0,4294967295),s.stencilOp(s.KEEP,s.KEEP,s.KEEP),s.clearStencil(0),s.cullFace(s.BACK),s.frontFace(s.CCW),s.polygonOffset(0,0),s.activeTexture(s.TEXTURE0),s.bindFramebuffer(s.FRAMEBUFFER,null),s.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),s.bindFramebuffer(s.READ_FRAMEBUFFER,null),s.useProgram(null),s.lineWidth(1),s.scissor(0,0,s.canvas.width,s.canvas.height),s.viewport(0,0,s.canvas.width,s.canvas.height),s.pixelStorei(s.PACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_ALIGNMENT,4),s.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,!1),s.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),s.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,s.BROWSER_DEFAULT_WEBGL),s.pixelStorei(s.PACK_ROW_LENGTH,0),s.pixelStorei(s.PACK_SKIP_PIXELS,0),s.pixelStorei(s.PACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_ROW_LENGTH,0),s.pixelStorei(s.UNPACK_IMAGE_HEIGHT,0),s.pixelStorei(s.UNPACK_SKIP_PIXELS,0),s.pixelStorei(s.UNPACK_SKIP_ROWS,0),s.pixelStorei(s.UNPACK_SKIP_IMAGES,0),h={},u={},ge=null,Ne={},d={},l={},f=new WeakMap,m=[],y=null,_=!1,p=null,x=null,b=null,M=null,P=null,R=null,E=null,A=new it(0,0,0),B=0,I=!1,G=null,V=null,X=null,k=null,oe=null,Q.set(0,0,s.canvas.width,s.canvas.height),Ie.set(0,0,s.canvas.width,s.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:De,disable:ie,bindFramebuffer:Ve,drawBuffers:Ee,useProgram:Ue,setBlending:rt,setMaterial:Nt,setFlipSided:kt,setCullFace:Je,setLineWidth:yt,setPolygonOffset:ne,setScissorTest:Pe,activeTexture:Be,bindTexture:ke,unbindTexture:H,compressedTexImage2D:Ye,compressedTexImage3D:ot,texImage2D:C,texImage3D:$,pixelStorei:ae,getParameter:we,updateUBOMapping:ue,uniformBlockBinding:he,texStorage2D:Re,texStorage3D:U,texSubImage2D:Qe,texSubImage3D:le,compressedTexSubImage2D:ft,compressedTexSubImage3D:Ge,scissor:be,viewport:pe,reset:Fe}}function FM(s,e,t,n,i,r,o){let a=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,l=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),c=new Ae,h=new WeakMap,u=new Set,d,f=new WeakMap,m=new Set,y=new FinalizationRegistry(U=>m.delete(U)),_=!1;try{_=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(U,C){return _?new OffscreenCanvas(U,C):mo("canvas")}function x(U,C,$){let we=1,ae=Re(U);if((ae.width>$||ae.height>$)&&(we=$/Math.max(ae.width,ae.height)),we<1)if(typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&U instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&U instanceof ImageBitmap||typeof VideoFrame<"u"&&U instanceof VideoFrame){let be=Math.floor(we*ae.width),pe=Math.floor(we*ae.height);d===void 0&&(d=p(be,pe));let ue=C?p(be,pe):d;return ue.width=be,ue.height=pe,ue.getContext("2d").drawImage(U,0,0,be,pe),Ct("WebGLRenderer: Texture has been resized from ("+ae.width+"x"+ae.height+") to ("+be+"x"+pe+")."),ue}else return"data"in U&&Ct("WebGLRenderer: Image in DataTexture is too big ("+ae.width+"x"+ae.height+")."),U;return U}function b(U){return U.generateMipmaps}function M(U){s.generateMipmap(U)}function P(U){return U.isWebGLCubeRenderTarget?s.TEXTURE_CUBE_MAP:U.isWebGL3DRenderTarget?s.TEXTURE_3D:U.isWebGLArrayRenderTarget||U.isCompressedArrayTexture?s.TEXTURE_2D_ARRAY:s.TEXTURE_2D}function R(U,C,$,we,ae,be=!1){if(U!==null){if(s[U]!==void 0)return s[U];Ct("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+U+"'")}let pe;we&&(pe=e.get("EXT_texture_norm16"),pe||Ct("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let ue=C;if(C===s.RED&&($===s.FLOAT&&(ue=s.R32F),$===s.HALF_FLOAT&&(ue=s.R16F),$===s.UNSIGNED_BYTE&&(ue=s.R8),$===s.UNSIGNED_SHORT&&pe&&(ue=pe.R16_EXT),$===s.SHORT&&pe&&(ue=pe.R16_SNORM_EXT)),C===s.RED_INTEGER&&($===s.UNSIGNED_BYTE&&(ue=s.R8UI),$===s.UNSIGNED_SHORT&&(ue=s.R16UI),$===s.UNSIGNED_INT&&(ue=s.R32UI),$===s.BYTE&&(ue=s.R8I),$===s.SHORT&&(ue=s.R16I),$===s.INT&&(ue=s.R32I)),C===s.RG&&($===s.FLOAT&&(ue=s.RG32F),$===s.HALF_FLOAT&&(ue=s.RG16F),$===s.UNSIGNED_BYTE&&(ue=s.RG8),$===s.UNSIGNED_SHORT&&pe&&(ue=pe.RG16_EXT),$===s.SHORT&&pe&&(ue=pe.RG16_SNORM_EXT)),C===s.RG_INTEGER&&($===s.UNSIGNED_BYTE&&(ue=s.RG8UI),$===s.UNSIGNED_SHORT&&(ue=s.RG16UI),$===s.UNSIGNED_INT&&(ue=s.RG32UI),$===s.BYTE&&(ue=s.RG8I),$===s.SHORT&&(ue=s.RG16I),$===s.INT&&(ue=s.RG32I)),C===s.RGB_INTEGER&&($===s.UNSIGNED_BYTE&&(ue=s.RGB8UI),$===s.UNSIGNED_SHORT&&(ue=s.RGB16UI),$===s.UNSIGNED_INT&&(ue=s.RGB32UI),$===s.BYTE&&(ue=s.RGB8I),$===s.SHORT&&(ue=s.RGB16I),$===s.INT&&(ue=s.RGB32I)),C===s.RGBA_INTEGER&&($===s.UNSIGNED_BYTE&&(ue=s.RGBA8UI),$===s.UNSIGNED_SHORT&&(ue=s.RGBA16UI),$===s.UNSIGNED_INT&&(ue=s.RGBA32UI),$===s.BYTE&&(ue=s.RGBA8I),$===s.SHORT&&(ue=s.RGBA16I),$===s.INT&&(ue=s.RGBA32I)),C===s.RGB&&($===s.UNSIGNED_SHORT&&pe&&(ue=pe.RGB16_EXT),$===s.SHORT&&pe&&(ue=pe.RGB16_SNORM_EXT),$===s.UNSIGNED_INT_5_9_9_9_REV&&(ue=s.RGB9_E5),$===s.UNSIGNED_INT_10F_11F_11F_REV&&(ue=s.R11F_G11F_B10F)),C===s.RGBA){let he=be?Ea:qt.getTransfer(ae);$===s.FLOAT&&(ue=s.RGBA32F),$===s.HALF_FLOAT&&(ue=s.RGBA16F),$===s.UNSIGNED_BYTE&&(ue=he===on?s.SRGB8_ALPHA8:s.RGBA8),$===s.UNSIGNED_SHORT&&pe&&(ue=pe.RGBA16_EXT),$===s.SHORT&&pe&&(ue=pe.RGBA16_SNORM_EXT),$===s.UNSIGNED_SHORT_4_4_4_4&&(ue=s.RGBA4),$===s.UNSIGNED_SHORT_5_5_5_1&&(ue=s.RGB5_A1)}return(ue===s.R16F||ue===s.R32F||ue===s.RG16F||ue===s.RG32F||ue===s.RGBA16F||ue===s.RGBA32F)&&e.get("EXT_color_buffer_float"),ue}function E(U,C){let $;return U?C===null||C===$i||C===Ds?$=s.DEPTH24_STENCIL8:C===Pi?$=s.DEPTH32F_STENCIL8:C===ko&&($=s.DEPTH24_STENCIL8,Ct("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):C===null||C===$i||C===Ds?$=s.DEPTH_COMPONENT24:C===Pi?$=s.DEPTH_COMPONENT32F:C===ko&&($=s.DEPTH_COMPONENT16),$}function A(U,C){return b(U)===!0||U.isFramebufferTexture&&U.minFilter!==yn&&U.minFilter!==Bn?Math.log2(Math.max(C.width,C.height))+1:U.mipmaps.length>0?U.mipmaps.length:U.isCompressedTexture&&Array.isArray(U.image)?C.mipmaps.length:1}function B(U){let C=new WeakRef(U);n.get(U).__ref=C,m.add(C),y.register(U,C,C)}function I(U){let C=n.get(U).__ref;C!==void 0&&(m.delete(C),y.unregister(C))}function G(U){X(U.target)}function V(U){k(U.target)}function X(U){U.removeEventListener("dispose",G),I(U),re(U),U.isVideoTexture&&h.delete(U),U.isHTMLTexture&&u.delete(U)}function k(U){U.removeEventListener("dispose",V),I(U),Se(U)}function oe(){for(let U of m){let C=U.deref();C!==void 0&&(C.isRenderTarget===!0?k(C):X(C))}m.clear(),u.clear()}function re(U){let C=n.get(U);if(C.__webglInit===void 0)return;let $=U.source,we=f.get($);if(we){let ae=we[C.__cacheKey];ae.usedTimes--,ae.usedTimes===0&&K(U),Object.keys(we).length===0&&f.delete($)}n.remove(U)}function K(U){let C=n.get(U);s.deleteTexture(C.__webglTexture);let $=U.source,we=f.get($);delete we[C.__cacheKey],o.memory.textures--}function Se(U){let C=n.get(U);C.__depthDisposeCallback&&C.__depthDisposeCallback();let $=U.depthTexture;if($&&$.renderTarget===U&&X($),U.isWebGLCubeRenderTarget)for(let ae=0;ae<6;ae++){if(Array.isArray(C.__webglFramebuffer[ae]))for(let be=0;be<C.__webglFramebuffer[ae].length;be++)s.deleteFramebuffer(C.__webglFramebuffer[ae][be]);else s.deleteFramebuffer(C.__webglFramebuffer[ae]);C.__webglDepthbuffer&&s.deleteRenderbuffer(C.__webglDepthbuffer[ae])}else{if(Array.isArray(C.__webglFramebuffer))for(let ae=0;ae<C.__webglFramebuffer.length;ae++)s.deleteFramebuffer(C.__webglFramebuffer[ae]);else s.deleteFramebuffer(C.__webglFramebuffer);if(C.__webglDepthbuffer&&s.deleteRenderbuffer(C.__webglDepthbuffer),C.__webglMultisampledFramebuffer&&s.deleteFramebuffer(C.__webglMultisampledFramebuffer),C.__webglColorRenderbuffer)for(let ae=0;ae<C.__webglColorRenderbuffer.length;ae++)C.__webglColorRenderbuffer[ae]&&s.deleteRenderbuffer(C.__webglColorRenderbuffer[ae]);C.__webglDepthRenderbuffer&&s.deleteRenderbuffer(C.__webglDepthRenderbuffer)}let we=U.textures;for(let ae=0,be=we.length;ae<be;ae++){let pe=n.get(we[ae]);pe.__webglTexture&&(s.deleteTexture(pe.__webglTexture),o.memory.textures--),n.remove(we[ae])}n.remove(U)}let Y=0;function ge(){Y=0}function Ne(){return Y}function Ze(U){Y=U}function dt(){let U=Y;return U>=i.maxTextures&&Ct("WebGLTextures: Trying to use "+(U+1)+" texture units while this GPU supports only "+i.maxTextures),Y+=1,U}function Q(U){let C=[];return C.push(U.wrapS),C.push(U.wrapT),C.push(U.wrapR||0),C.push(U.magFilter),C.push(U.minFilter),C.push(U.anisotropy),C.push(U.internalFormat),C.push(U.format),C.push(U.type),C.push(U.generateMipmaps),C.push(U.mipmapsAutoUpdate),C.push(U.premultiplyAlpha),C.push(U.flipY),C.push(U.unpackAlignment),C.push(U.colorSpace),C.join()}function Ie(U,C){let $=n.get(U);if(U.isVideoTexture&&ft(U),U.isRenderTargetTexture===!1&&U.isExternalTexture!==!0&&U.version>0&&$.__version!==U.version){let we=U.image;if(we===null)Ct("WebGLRenderer: Texture marked for update but no image data found.");else if(we.complete===!1)Ct("WebGLRenderer: Texture marked for update but image is incomplete");else{Nt($,U,C);return}}else U.isExternalTexture&&($.__webglTexture=U.sourceTexture?U.sourceTexture:null);t.bindTexture(s.TEXTURE_2D,$.__webglTexture,s.TEXTURE0+C)}function qe(U,C){let $=n.get(U);if(U.isRenderTargetTexture===!1&&U.version>0&&$.__version!==U.version){Nt($,U,C);return}else U.isExternalTexture&&($.__webglTexture=U.sourceTexture?U.sourceTexture:null);t.bindTexture(s.TEXTURE_2D_ARRAY,$.__webglTexture,s.TEXTURE0+C)}function st(U,C){let $=n.get(U);if(U.isRenderTargetTexture===!1&&U.version>0&&$.__version!==U.version){Nt($,U,C);return}t.bindTexture(s.TEXTURE_3D,$.__webglTexture,s.TEXTURE0+C)}function De(U,C){let $=n.get(U);if(U.version>0&&$.__version!==U.version){kt($,U,C);return}t.bindTexture(s.TEXTURE_CUBE_MAP,$.__webglTexture,s.TEXTURE0+C)}let ie={[kn]:s.REPEAT,[mi]:s.CLAMP_TO_EDGE,[fo]:s.MIRRORED_REPEAT},Ve={[yn]:s.NEAREST,[th]:s.NEAREST_MIPMAP_NEAREST,[Nr]:s.NEAREST_MIPMAP_LINEAR,[Bn]:s.LINEAR,[Fo]:s.LINEAR_MIPMAP_NEAREST,[Bi]:s.LINEAR_MIPMAP_LINEAR},Ee={[Y0]:s.NEVER,[Dd]:s.ALWAYS,[K0]:s.LESS,[Pd]:s.LEQUAL,[j0]:s.EQUAL,[Id]:s.GEQUAL,[$0]:s.GREATER,[Z0]:s.NOTEQUAL};function Ue(U,C){if(C.type===Pi&&e.has("OES_texture_float_linear")===!1&&(C.magFilter===Bn||C.magFilter===Fo||C.magFilter===Nr||C.magFilter===Bi||C.minFilter===Bn||C.minFilter===Fo||C.minFilter===Nr||C.minFilter===Bi)&&Ct("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),s.texParameteri(U,s.TEXTURE_WRAP_S,ie[C.wrapS]),s.texParameteri(U,s.TEXTURE_WRAP_T,ie[C.wrapT]),(U===s.TEXTURE_3D||U===s.TEXTURE_2D_ARRAY)&&s.texParameteri(U,s.TEXTURE_WRAP_R,ie[C.wrapR]),s.texParameteri(U,s.TEXTURE_MAG_FILTER,Ve[C.magFilter]),s.texParameteri(U,s.TEXTURE_MIN_FILTER,Ve[C.minFilter]),C.compareFunction&&(s.texParameteri(U,s.TEXTURE_COMPARE_MODE,s.COMPARE_REF_TO_TEXTURE),s.texParameteri(U,s.TEXTURE_COMPARE_FUNC,Ee[C.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){if(C.magFilter===yn||C.minFilter!==Nr&&C.minFilter!==Bi||C.type===Pi&&e.has("OES_texture_float_linear")===!1)return;if(C.anisotropy>1||n.get(C).__currentAnisotropy){let $=e.get("EXT_texture_filter_anisotropic");s.texParameterf(U,$.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(C.anisotropy,i.getMaxAnisotropy())),n.get(C).__currentAnisotropy=C.anisotropy}}}function nt(U,C){let $=!1;U.__webglInit===void 0&&(U.__webglInit=!0,C.addEventListener("dispose",G),B(C));let we=C.source,ae=f.get(we);ae===void 0&&(ae={},f.set(we,ae));let be=Q(C);if(be!==U.__cacheKey){ae[be]===void 0&&(ae[be]={texture:s.createTexture(),usedTimes:0},o.memory.textures++,$=!0),ae[be].usedTimes++;let pe=ae[U.__cacheKey];pe!==void 0&&(ae[U.__cacheKey].usedTimes--,pe.usedTimes===0&&K(C)),U.__cacheKey=be,U.__webglTexture=ae[be].texture}return $}function Xe(U,C,$){return Math.floor(Math.floor(U/$)/C)}function rt(U,C,$,we){let be=U.updateRanges;if(be.length===0)t.texSubImage2D(s.TEXTURE_2D,0,0,0,C.width,C.height,$,we,C.data);else{be.sort((W,fe)=>W.start-fe.start);let pe=0;for(let W=1;W<be.length;W++){let fe=be[pe],j=be[W],ce=fe.start+fe.count,Me=Xe(j.start,C.width,4),Le=Xe(fe.start,C.width,4);j.start<=ce+1&&Me===Le&&Xe(j.start+j.count-1,C.width,4)===Me?fe.count=Math.max(fe.count,j.start+j.count-fe.start):(++pe,be[pe]=j)}be.length=pe+1;let ue=t.getParameter(s.UNPACK_ROW_LENGTH),he=t.getParameter(s.UNPACK_SKIP_PIXELS),Fe=t.getParameter(s.UNPACK_SKIP_ROWS);t.pixelStorei(s.UNPACK_ROW_LENGTH,C.width);for(let W=0,fe=be.length;W<fe;W++){let j=be[W],ce=Math.floor(j.start/4),Me=Math.ceil(j.count/4),Le=ce%C.width,lt=Math.floor(ce/C.width),Pt=Me,$e=1;t.pixelStorei(s.UNPACK_SKIP_PIXELS,Le),t.pixelStorei(s.UNPACK_SKIP_ROWS,lt),t.texSubImage2D(s.TEXTURE_2D,0,Le,lt,Pt,$e,$,we,C.data)}U.clearUpdateRanges(),t.pixelStorei(s.UNPACK_ROW_LENGTH,ue),t.pixelStorei(s.UNPACK_SKIP_PIXELS,he),t.pixelStorei(s.UNPACK_SKIP_ROWS,Fe)}}function Nt(U,C,$){let we=s.TEXTURE_2D;(C.isDataArrayTexture||C.isCompressedArrayTexture)&&(we=s.TEXTURE_2D_ARRAY),C.isData3DTexture&&(we=s.TEXTURE_3D);let ae=nt(U,C),be=C.source;t.bindTexture(we,U.__webglTexture,s.TEXTURE0+$);let pe=n.get(be);if(be.version!==pe.__version||ae===!0){if(t.activeTexture(s.TEXTURE0+$),(typeof ImageBitmap<"u"&&C.image instanceof ImageBitmap)===!1){let $e=qt.getPrimaries(qt.workingColorSpace),St=C.colorSpace===Ls?null:qt.getPrimaries(C.colorSpace),We=C.colorSpace===Ls||$e===St?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,C.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,We)}t.pixelStorei(s.UNPACK_ALIGNMENT,C.unpackAlignment);let he=x(C.image,!1,i.maxTextureSize);he=Ge(C,he);let Fe=r.convert(C.format,C.colorSpace),W=r.convert(C.type),fe=R(C.internalFormat,Fe,W,C.normalized,C.colorSpace,C.isVideoTexture);Ue(we,C);let j,ce=C.mipmaps,Me=C.isVideoTexture!==!0,Le=pe.__version===void 0||ae===!0,lt=be.dataReady,Pt=A(C,he);if(C.isDepthTexture)fe=E(C.format===Zi,C.type),Le&&(Me?t.texStorage2D(s.TEXTURE_2D,1,fe,he.width,he.height):t.texImage2D(s.TEXTURE_2D,0,fe,he.width,he.height,0,Fe,W,null));else if(C.isDataTexture)if(ce.length>0){Me&&Le&&t.texStorage2D(s.TEXTURE_2D,Pt,fe,ce[0].width,ce[0].height);for(let $e=0,St=ce.length;$e<St;$e++)j=ce[$e],Me?lt&&t.texSubImage2D(s.TEXTURE_2D,$e,0,0,j.width,j.height,Fe,W,j.data):t.texImage2D(s.TEXTURE_2D,$e,fe,j.width,j.height,0,Fe,W,j.data);C.generateMipmaps=!1}else Me?(Le&&t.texStorage2D(s.TEXTURE_2D,Pt,fe,he.width,he.height),lt&&rt(C,he,Fe,W)):t.texImage2D(s.TEXTURE_2D,0,fe,he.width,he.height,0,Fe,W,he.data);else if(C.isCompressedTexture)if(C.isCompressedArrayTexture){Me&&Le&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Pt,fe,ce[0].width,ce[0].height,he.depth);for(let $e=0,St=ce.length;$e<St;$e++)if(j=ce[$e],C.format!==bi)if(Fe!==null)if(Me){if(lt)if(C.layerUpdates.size>0){let We=Vd(j.width,j.height,C.format,C.type);for(let ve of C.layerUpdates){let Ut=j.data.subarray(ve*We/j.data.BYTES_PER_ELEMENT,(ve+1)*We/j.data.BYTES_PER_ELEMENT);t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,$e,0,0,ve,j.width,j.height,1,Fe,Ut)}}else t.compressedTexSubImage3D(s.TEXTURE_2D_ARRAY,$e,0,0,0,j.width,j.height,he.depth,Fe,j.data)}else t.compressedTexImage3D(s.TEXTURE_2D_ARRAY,$e,fe,j.width,j.height,he.depth,0,j.data,0,0);else Ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Me?lt&&t.texSubImage3D(s.TEXTURE_2D_ARRAY,$e,0,0,0,j.width,j.height,he.depth,Fe,W,j.data):t.texImage3D(s.TEXTURE_2D_ARRAY,$e,fe,j.width,j.height,he.depth,0,Fe,W,j.data);C.layerUpdates.size>0&&C.clearLayerUpdates()}else{Me&&Le&&t.texStorage2D(s.TEXTURE_2D,Pt,fe,ce[0].width,ce[0].height);for(let $e=0,St=ce.length;$e<St;$e++)j=ce[$e],C.format!==bi?Fe!==null?Me?lt&&t.compressedTexSubImage2D(s.TEXTURE_2D,$e,0,0,j.width,j.height,Fe,j.data):t.compressedTexImage2D(s.TEXTURE_2D,$e,fe,j.width,j.height,0,j.data):Ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Me?lt&&t.texSubImage2D(s.TEXTURE_2D,$e,0,0,j.width,j.height,Fe,W,j.data):t.texImage2D(s.TEXTURE_2D,$e,fe,j.width,j.height,0,Fe,W,j.data)}else if(C.isDataArrayTexture)if(Me){if(Le&&t.texStorage3D(s.TEXTURE_2D_ARRAY,Pt,fe,he.width,he.height,he.depth),lt)if(C.layerUpdates.size>0){let $e=Vd(he.width,he.height,C.format,C.type);for(let St of C.layerUpdates){let We=he.data.subarray(St*$e/he.data.BYTES_PER_ELEMENT,(St+1)*$e/he.data.BYTES_PER_ELEMENT);t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,St,he.width,he.height,1,Fe,W,We)}C.clearLayerUpdates()}else t.texSubImage3D(s.TEXTURE_2D_ARRAY,0,0,0,0,he.width,he.height,he.depth,Fe,W,he.data)}else t.texImage3D(s.TEXTURE_2D_ARRAY,0,fe,he.width,he.height,he.depth,0,Fe,W,he.data);else if(C.isData3DTexture)Me?(Le&&t.texStorage3D(s.TEXTURE_3D,Pt,fe,he.width,he.height,he.depth),lt&&t.texSubImage3D(s.TEXTURE_3D,0,0,0,0,he.width,he.height,he.depth,Fe,W,he.data)):t.texImage3D(s.TEXTURE_3D,0,fe,he.width,he.height,he.depth,0,Fe,W,he.data);else if(C.isFramebufferTexture){if(Le)if(Me)t.texStorage2D(s.TEXTURE_2D,Pt,fe,he.width,he.height);else{let $e=he.width,St=he.height;for(let We=0;We<Pt;We++)t.texImage2D(s.TEXTURE_2D,We,fe,$e,St,0,Fe,W,null),$e>>=1,St>>=1}}else if(C.isHTMLTexture){if("texElementImage2D"in s){let $e=s.canvas;if($e.hasAttribute("layoutsubtree")||$e.setAttribute("layoutsubtree","true"),he.parentNode!==$e){$e.appendChild(he),u.add(C),$e.onpaint=St=>{let We=St.changedElements;for(let ve of u)We.includes(ve.image)&&(ve.needsUpdate=!0)},$e.requestPaint();return}if(s.texElementImage2D.length===3)s.texElementImage2D(s.TEXTURE_2D,s.RGBA8,he);else{let We=s.RGBA,ve=s.RGBA,Ut=s.UNSIGNED_BYTE;s.texElementImage2D(s.TEXTURE_2D,0,We,ve,Ut,he)}s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_S,s.CLAMP_TO_EDGE),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_WRAP_T,s.CLAMP_TO_EDGE)}}else if(ce.length>0){if(Me&&Le){let $e=Re(ce[0]);t.texStorage2D(s.TEXTURE_2D,Pt,fe,$e.width,$e.height)}for(let $e=0,St=ce.length;$e<St;$e++)j=ce[$e],Me?lt&&t.texSubImage2D(s.TEXTURE_2D,$e,0,0,Fe,W,j):t.texImage2D(s.TEXTURE_2D,$e,fe,Fe,W,j);C.generateMipmaps=!1}else if(Me){if(Le){let $e=Re(he);t.texStorage2D(s.TEXTURE_2D,Pt,fe,$e.width,$e.height)}lt&&t.texSubImage2D(s.TEXTURE_2D,0,0,0,Fe,W,he)}else t.texImage2D(s.TEXTURE_2D,0,fe,Fe,W,he);b(C)&&C.mipmapsAutoUpdate===!0&&M(we),pe.__version=be.version,C.onUpdate&&C.onUpdate(C)}U.__version=C.version}function kt(U,C,$){if(C.image.length!==6)return;let we=nt(U,C),ae=C.source;t.bindTexture(s.TEXTURE_CUBE_MAP,U.__webglTexture,s.TEXTURE0+$);let be=n.get(ae);if(ae.version!==be.__version||we===!0){t.activeTexture(s.TEXTURE0+$);let pe=qt.getPrimaries(qt.workingColorSpace),ue=C.colorSpace===Ls?null:qt.getPrimaries(C.colorSpace),he=C.colorSpace===Ls||pe===ue?s.NONE:s.BROWSER_DEFAULT_WEBGL;t.pixelStorei(s.UNPACK_FLIP_Y_WEBGL,C.flipY),t.pixelStorei(s.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),t.pixelStorei(s.UNPACK_ALIGNMENT,C.unpackAlignment),t.pixelStorei(s.UNPACK_COLORSPACE_CONVERSION_WEBGL,he);let Fe=C.isCompressedTexture||C.image[0].isCompressedTexture,W=C.image[0]&&C.image[0].isDataTexture,fe=[];for(let ve=0;ve<6;ve++)!Fe&&!W?fe[ve]=x(C.image[ve],!0,i.maxCubemapSize):fe[ve]=W?C.image[ve].image:C.image[ve],fe[ve]=Ge(C,fe[ve]);let j=fe[0],ce=r.convert(C.format,C.colorSpace),Me=r.convert(C.type),Le=R(C.internalFormat,ce,Me,C.normalized,C.colorSpace),lt=C.isVideoTexture!==!0,Pt=be.__version===void 0||we===!0,$e=ae.dataReady,St=A(C,j);Ue(s.TEXTURE_CUBE_MAP,C);let We;if(C.isDepthTexture){if(Le=E(C.format===Zi,C.type),Pt)if(lt)t.texStorage2D(s.TEXTURE_CUBE_MAP,1,Le,j.width,j.height);else for(let ve=0;ve<6;ve++)t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,Le,j.width,j.height,0,ce,Me,null)}else if(Fe){lt&&Pt&&t.texStorage2D(s.TEXTURE_CUBE_MAP,St,Le,j.width,j.height);for(let ve=0;ve<6;ve++){We=fe[ve].mipmaps;for(let Ut=0;Ut<We.length;Ut++){let Vt=We[Ut];C.format!==bi?ce!==null?lt?$e&&t.compressedTexSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Ut,0,0,Vt.width,Vt.height,ce,Vt.data):t.compressedTexImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Ut,Le,Vt.width,Vt.height,0,Vt.data):Ct("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):lt?$e&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Ut,0,0,Vt.width,Vt.height,ce,Me,Vt.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Ut,Le,Vt.width,Vt.height,0,ce,Me,Vt.data)}}}else{if(We=C.mipmaps,lt&&Pt){We.length>0&&St++;let ve=Re(fe[0]);t.texStorage2D(s.TEXTURE_CUBE_MAP,St,Le,ve.width,ve.height)}for(let ve=0;ve<6;ve++)if(W){lt?$e&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,fe[ve].width,fe[ve].height,ce,Me,fe[ve].data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,Le,fe[ve].width,fe[ve].height,0,ce,Me,fe[ve].data);for(let Ut=0;Ut<We.length;Ut++){let In=We[Ut].image[ve].image;lt?$e&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Ut+1,0,0,In.width,In.height,ce,Me,In.data):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Ut+1,Le,In.width,In.height,0,ce,Me,In.data)}}else{lt?$e&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,0,0,ce,Me,fe[ve]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,0,Le,ce,Me,fe[ve]);for(let Ut=0;Ut<We.length;Ut++){let Vt=We[Ut];lt?$e&&t.texSubImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Ut+1,0,0,ce,Me,Vt.image[ve]):t.texImage2D(s.TEXTURE_CUBE_MAP_POSITIVE_X+ve,Ut+1,Le,ce,Me,Vt.image[ve])}}}b(C)&&C.mipmapsAutoUpdate===!0&&M(s.TEXTURE_CUBE_MAP),be.__version=ae.version,C.onUpdate&&C.onUpdate(C)}U.__version=C.version}function Je(U,C,$,we,ae,be){let pe=r.convert($.format,$.colorSpace),ue=r.convert($.type),he=R($.internalFormat,pe,ue,$.normalized,$.colorSpace),Fe=n.get(C),W=n.get($);if(W.__renderTarget=C,!Fe.__hasExternalTextures){let fe=Math.max(1,C.width>>be),j=Math.max(1,C.height>>be);ae===s.TEXTURE_3D||ae===s.TEXTURE_2D_ARRAY?t.texImage3D(ae,be,he,fe,j,C.depth,0,pe,ue,null):t.texImage2D(ae,be,he,fe,j,0,pe,ue,null)}t.bindFramebuffer(s.FRAMEBUFFER,U),le(C)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,we,ae,W.__webglTexture,0,Qe(C)):(ae===s.TEXTURE_2D||ae>=s.TEXTURE_CUBE_MAP_POSITIVE_X&&ae<=s.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&s.framebufferTexture2D(s.FRAMEBUFFER,we,ae,W.__webglTexture,be),t.bindFramebuffer(s.FRAMEBUFFER,null)}function yt(U,C,$){if(s.bindRenderbuffer(s.RENDERBUFFER,U),C.depthBuffer){let we=C.depthTexture,ae=we&&we.isDepthTexture?we.type:null,be=E(C.stencilBuffer,ae),pe=C.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;le(C)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Qe(C),be,C.width,C.height):$?s.renderbufferStorageMultisample(s.RENDERBUFFER,Qe(C),be,C.width,C.height):s.renderbufferStorage(s.RENDERBUFFER,be,C.width,C.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,pe,s.RENDERBUFFER,U)}else{let we=C.textures;for(let ae=0;ae<we.length;ae++){let be=we[ae],pe=r.convert(be.format,be.colorSpace),ue=r.convert(be.type),he=R(be.internalFormat,pe,ue,be.normalized,be.colorSpace);le(C)?a.renderbufferStorageMultisampleEXT(s.RENDERBUFFER,Qe(C),he,C.width,C.height):$?s.renderbufferStorageMultisample(s.RENDERBUFFER,Qe(C),he,C.width,C.height):s.renderbufferStorage(s.RENDERBUFFER,he,C.width,C.height)}}s.bindRenderbuffer(s.RENDERBUFFER,null)}function ne(U,C,$){let we=C.isWebGLCubeRenderTarget===!0;if(t.bindFramebuffer(s.FRAMEBUFFER,U),!(C.depthTexture&&C.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let ae=n.get(C.depthTexture);ae.__renderTarget=C;let be=we?C.depthTexture.image[0]:C.depthTexture.image;(!ae.__webglTexture||be.width!==C.width||be.height!==C.height)&&(be.width=C.width,be.height=C.height,C.depthTexture.needsUpdate=!0),we?De(C.depthTexture,0):Ie(C.depthTexture,0);let pe=ae.__webglTexture,ue=Qe(C),he=we?s.TEXTURE_CUBE_MAP_POSITIVE_X+$:s.TEXTURE_2D,Fe=C.depthTexture.format===Zi?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;if(C.depthTexture.format===Ms)le(C)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Fe,he,pe,0,ue):s.framebufferTexture2D(s.FRAMEBUFFER,Fe,he,pe,0);else if(C.depthTexture.format===Zi)le(C)?a.framebufferTexture2DMultisampleEXT(s.FRAMEBUFFER,Fe,he,pe,0,ue):s.framebufferTexture2D(s.FRAMEBUFFER,Fe,he,pe,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Pe(U){let C=n.get(U),$=U.isWebGLCubeRenderTarget===!0;if(C.__boundDepthTexture!==U.depthTexture){let we=U.depthTexture;if(C.__depthDisposeCallback&&C.__depthDisposeCallback(),we){let ae=()=>{delete C.__boundDepthTexture,delete C.__depthDisposeCallback,we.removeEventListener("dispose",ae)};we.addEventListener("dispose",ae),C.__depthDisposeCallback=ae}C.__boundDepthTexture=we}if(U.depthTexture&&!C.__autoAllocateDepthBuffer)if($)for(let we=0;we<6;we++)ne(C.__webglFramebuffer[we],U,we);else U.texture.mipmaps.length>0?ne(C.__webglFramebuffer[0],U,0):ne(C.__webglFramebuffer,U,0);else if($){C.__webglDepthbuffer=[];for(let we=0;we<6;we++)if(t.bindFramebuffer(s.FRAMEBUFFER,C.__webglFramebuffer[we]),C.__webglDepthbuffer[we]===void 0)C.__webglDepthbuffer[we]=s.createRenderbuffer(),yt(C.__webglDepthbuffer[we],U,!1);else{let ae=U.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,be=C.__webglDepthbuffer[we];s.bindRenderbuffer(s.RENDERBUFFER,be),s.framebufferRenderbuffer(s.FRAMEBUFFER,ae,s.RENDERBUFFER,be)}}else if(U.texture.mipmaps.length>0?t.bindFramebuffer(s.FRAMEBUFFER,C.__webglFramebuffer[0]):t.bindFramebuffer(s.FRAMEBUFFER,C.__webglFramebuffer),C.__webglDepthbuffer===void 0)C.__webglDepthbuffer=s.createRenderbuffer(),yt(C.__webglDepthbuffer,U,!1);else{let ae=U.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,be=C.__webglDepthbuffer;s.bindRenderbuffer(s.RENDERBUFFER,be),s.framebufferRenderbuffer(s.FRAMEBUFFER,ae,s.RENDERBUFFER,be)}t.bindFramebuffer(s.FRAMEBUFFER,null)}function Be(U,C,$){let we=n.get(U);C!==void 0&&Je(we.__webglFramebuffer,U,U.texture,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,0),$!==void 0&&Pe(U)}function ke(U){let C=U.texture,$=n.get(U),we=n.get(C);U.addEventListener("dispose",V),B(U);let ae=U.textures,be=U.isWebGLCubeRenderTarget===!0,pe=ae.length>1;if(pe||(we.__webglTexture===void 0&&(we.__webglTexture=s.createTexture()),we.__version=C.version,o.memory.textures++),be){$.__webglFramebuffer=[];for(let ue=0;ue<6;ue++)if(C.mipmaps.length>0){$.__webglFramebuffer[ue]=[];for(let he=0;he<C.mipmaps.length;he++)$.__webglFramebuffer[ue][he]=s.createFramebuffer()}else $.__webglFramebuffer[ue]=s.createFramebuffer()}else{if(C.mipmaps.length>0){$.__webglFramebuffer=[];for(let ue=0;ue<C.mipmaps.length;ue++)$.__webglFramebuffer[ue]=s.createFramebuffer()}else $.__webglFramebuffer=s.createFramebuffer();if(pe)for(let ue=0,he=ae.length;ue<he;ue++){let Fe=n.get(ae[ue]);Fe.__webglTexture===void 0&&(Fe.__webglTexture=s.createTexture(),o.memory.textures++)}if(U.samples>0&&le(U)===!1){$.__webglMultisampledFramebuffer=s.createFramebuffer(),$.__webglColorRenderbuffer=[],t.bindFramebuffer(s.FRAMEBUFFER,$.__webglMultisampledFramebuffer);for(let ue=0;ue<ae.length;ue++){let he=ae[ue];$.__webglColorRenderbuffer[ue]=s.createRenderbuffer(),s.bindRenderbuffer(s.RENDERBUFFER,$.__webglColorRenderbuffer[ue]);let Fe=r.convert(he.format,he.colorSpace),W=r.convert(he.type),fe=R(he.internalFormat,Fe,W,he.normalized,he.colorSpace,U.isXRRenderTarget===!0),j=Qe(U);s.renderbufferStorageMultisample(s.RENDERBUFFER,j,fe,U.width,U.height),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+ue,s.RENDERBUFFER,$.__webglColorRenderbuffer[ue])}s.bindRenderbuffer(s.RENDERBUFFER,null),U.depthBuffer&&($.__webglDepthRenderbuffer=s.createRenderbuffer(),yt($.__webglDepthRenderbuffer,U,!0)),t.bindFramebuffer(s.FRAMEBUFFER,null)}}if(be){t.bindTexture(s.TEXTURE_CUBE_MAP,we.__webglTexture),Ue(s.TEXTURE_CUBE_MAP,C);for(let ue=0;ue<6;ue++)if(C.mipmaps.length>0)for(let he=0;he<C.mipmaps.length;he++)Je($.__webglFramebuffer[ue][he],U,C,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ue,he);else Je($.__webglFramebuffer[ue],U,C,s.COLOR_ATTACHMENT0,s.TEXTURE_CUBE_MAP_POSITIVE_X+ue,0);b(C)?M(s.TEXTURE_CUBE_MAP):C.mipmaps.length>0&&s.texParameteri(s.TEXTURE_CUBE_MAP,s.TEXTURE_MAX_LEVEL,C.mipmaps.length-1),t.unbindTexture()}else if(pe){for(let ue=0,he=ae.length;ue<he;ue++){let Fe=ae[ue],W=n.get(Fe),fe=s.TEXTURE_2D;(U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(fe=U.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(fe,W.__webglTexture),Ue(fe,Fe),Je($.__webglFramebuffer,U,Fe,s.COLOR_ATTACHMENT0+ue,fe,0),b(Fe)&&M(fe)}t.unbindTexture()}else{let ue=s.TEXTURE_2D;if((U.isWebGL3DRenderTarget||U.isWebGLArrayRenderTarget)&&(ue=U.isWebGL3DRenderTarget?s.TEXTURE_3D:s.TEXTURE_2D_ARRAY),t.bindTexture(ue,we.__webglTexture),Ue(ue,C),C.mipmaps.length>0)for(let he=0;he<C.mipmaps.length;he++)Je($.__webglFramebuffer[he],U,C,s.COLOR_ATTACHMENT0,ue,he);else Je($.__webglFramebuffer,U,C,s.COLOR_ATTACHMENT0,ue,0);b(C)?M(ue):C.mipmaps.length>0&&s.texParameteri(ue,s.TEXTURE_MAX_LEVEL,C.mipmaps.length-1),t.unbindTexture()}U.depthBuffer&&Pe(U)}function H(U){let C=U.textures;for(let $=0,we=C.length;$<we;$++){let ae=C[$];if(b(ae)&&ae.mipmapsAutoUpdate===!0){let be=P(U),pe=n.get(ae).__webglTexture;t.bindTexture(be,pe),M(be),t.unbindTexture()}}}let Ye=[];function ot(U){if(U.samples>0){if(le(U)===!1){let C=U.textures,$=U.width,we=U.height,ae=s.COLOR_BUFFER_BIT,be=U.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT,pe=n.get(U),ue=C.length>1;if(ue)for(let Fe=0;Fe<C.length;Fe++)t.bindFramebuffer(s.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Fe,s.RENDERBUFFER,null),t.bindFramebuffer(s.FRAMEBUFFER,pe.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Fe,s.TEXTURE_2D,null,0);t.bindFramebuffer(s.READ_FRAMEBUFFER,pe.__webglMultisampledFramebuffer),U.texture.mipmaps.length>0?t.bindFramebuffer(s.DRAW_FRAMEBUFFER,pe.__webglFramebuffer[0]):t.bindFramebuffer(s.DRAW_FRAMEBUFFER,pe.__webglFramebuffer);for(let Fe=0;Fe<C.length;Fe++){if(U.resolveDepthBuffer&&(U.depthBuffer&&(ae|=s.DEPTH_BUFFER_BIT),U.stencilBuffer&&U.resolveStencilBuffer&&(ae|=s.STENCIL_BUFFER_BIT)),ue){s.framebufferRenderbuffer(s.READ_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.RENDERBUFFER,pe.__webglColorRenderbuffer[Fe]);let W=n.get(C[Fe]).__webglTexture;s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,W,0)}s.blitFramebuffer(0,0,$,we,0,0,$,we,ae,s.NEAREST),l===!0&&(Ye.length=0,Ye.push(s.COLOR_ATTACHMENT0+Fe),U.depthBuffer&&U.storeMultisampledDepthBuffer===!1&&Ye.push(be),s.invalidateFramebuffer(s.READ_FRAMEBUFFER,Ye))}if(t.bindFramebuffer(s.READ_FRAMEBUFFER,null),t.bindFramebuffer(s.DRAW_FRAMEBUFFER,null),ue)for(let Fe=0;Fe<C.length;Fe++){t.bindFramebuffer(s.FRAMEBUFFER,pe.__webglMultisampledFramebuffer),s.framebufferRenderbuffer(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0+Fe,s.RENDERBUFFER,pe.__webglColorRenderbuffer[Fe]);let W=n.get(C[Fe]).__webglTexture;t.bindFramebuffer(s.FRAMEBUFFER,pe.__webglFramebuffer),s.framebufferTexture2D(s.DRAW_FRAMEBUFFER,s.COLOR_ATTACHMENT0+Fe,s.TEXTURE_2D,W,0)}t.bindFramebuffer(s.DRAW_FRAMEBUFFER,pe.__webglMultisampledFramebuffer)}else if(U.depthBuffer&&U.storeMultisampledDepthBuffer===!1&&l){let C=U.stencilBuffer?s.DEPTH_STENCIL_ATTACHMENT:s.DEPTH_ATTACHMENT;s.invalidateFramebuffer(s.DRAW_FRAMEBUFFER,[C])}}}function Qe(U){return Math.min(i.maxSamples,U.samples)}function le(U){let C=n.get(U);return U.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&C.__useRenderToTexture!==!1}function ft(U){let C=o.render.frame;h.get(U)!==C&&(h.set(U,C),U.update())}function Ge(U,C){let $=U.colorSpace,we=U.format,ae=U.type;return U.isCompressedTexture===!0||U.isVideoTexture===!0||$!==ci&&$!==Ls&&(qt.getTransfer($)===on?(we!==bi||ae!==Jn)&&Ct("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ht("WebGLTextures: Unsupported texture color space:",$)),C}function Re(U){return typeof HTMLImageElement<"u"&&U instanceof HTMLImageElement?(c.width=U.naturalWidth||U.width,c.height=U.naturalHeight||U.height):typeof VideoFrame<"u"&&U instanceof VideoFrame?(c.width=U.displayWidth,c.height=U.displayHeight):(c.width=U.width,c.height=U.height),c}this.allocateTextureUnit=dt,this.resetTextureUnits=ge,this.getTextureUnits=Ne,this.setTextureUnits=Ze,this.setTexture2D=Ie,this.setTexture2DArray=qe,this.setTexture3D=st,this.setTextureCube=De,this.rebindTextures=Be,this.setupRenderTarget=ke,this.updateRenderTargetMipmap=H,this.updateMultisampleRenderTarget=ot,this.setupDepthRenderbuffer=Pe,this.setupFrameBufferTexture=Je,this.useMultisampledRTT=le,this.dispose=oe}function kM(s,e){function t(n,i=Ls){let r,o=qt.getTransfer(i);if(n===Jn)return s.UNSIGNED_BYTE;if(n===ih)return s.UNSIGNED_SHORT_4_4_4_4;if(n===sh)return s.UNSIGNED_SHORT_5_5_5_1;if(n===Td)return s.UNSIGNED_INT_5_9_9_9_REV;if(n===wd)return s.UNSIGNED_INT_10F_11F_11F_REV;if(n===Sd)return s.BYTE;if(n===Ed)return s.SHORT;if(n===ko)return s.UNSIGNED_SHORT;if(n===nh)return s.INT;if(n===$i)return s.UNSIGNED_INT;if(n===Pi)return s.FLOAT;if(n===Rn)return s.HALF_FLOAT;if(n===Ad)return s.ALPHA;if(n===Rd)return s.RGB;if(n===bi)return s.RGBA;if(n===Ms)return s.DEPTH_COMPONENT;if(n===Zi)return s.DEPTH_STENCIL;if(n===Bo)return s.RED;if(n===rh)return s.RED_INTEGER;if(n===er)return s.RG;if(n===oh)return s.RG_INTEGER;if(n===ah)return s.RGBA_INTEGER;if(n===cl||n===hl||n===ul||n===dl)if(o===on)if(r=e.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===cl)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===hl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ul)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===dl)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=e.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===cl)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===hl)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ul)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===dl)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===lh||n===ch||n===hh||n===uh)if(r=e.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===lh)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===ch)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===hh)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===uh)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===dh||n===fh||n===ph||n===mh||n===gh||n===fl||n===_h)if(r=e.get("WEBGL_compressed_texture_etc"),r!==null){if(n===dh||n===fh)return o===on?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===ph)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===mh)return r.COMPRESSED_R11_EAC;if(n===gh)return r.COMPRESSED_SIGNED_R11_EAC;if(n===fl)return r.COMPRESSED_RG11_EAC;if(n===_h)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===yh||n===xh||n===vh||n===bh||n===Mh||n===Sh||n===Eh||n===Th||n===wh||n===Ah||n===Rh||n===Ch||n===Ph||n===Ih)if(r=e.get("WEBGL_compressed_texture_astc"),r!==null){if(n===yh)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===xh)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===vh)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===bh)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Mh)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Sh)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Eh)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Th)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===wh)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Ah)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Rh)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===Ch)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Ph)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Ih)return o===on?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Dh||n===Lh||n===Nh)if(r=e.get("EXT_texture_compression_bptc"),r!==null){if(n===Dh)return o===on?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Lh)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Nh)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Uh||n===Oh||n===pl||n===Hh)if(r=e.get("EXT_texture_compression_rgtc"),r!==null){if(n===Uh)return r.COMPRESSED_RED_RGTC1_EXT;if(n===Oh)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===pl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Hh)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Ds?s.UNSIGNED_INT_24_8:s[n]!==void 0?s[n]:null}return{convert:t}}var BM=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,zM=`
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

}`,Jd=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Oa(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new mn({vertexShader:BM,fragmentShader:zM,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Xt(new ni(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Qd=class extends Ui{constructor(e,t){super();let n=this,i=null,r=1,o=null,a="local-floor",l=1,c=null,h=null,u=null,d=null,f=null,m=null,y=typeof XRWebGLBinding<"u",_=new Jd,p={},x=t.getContextAttributes(),b=null,M=null,P=[],R=[],E=new Ae,A=null,B=null,I=new Hn;I.viewport=new an;let G=new Hn;G.viewport=new an;let V=[I,G],X=new jc,k=null,oe=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Q){let Ie=P[Q];return Ie===void 0&&(Ie=new xo,P[Q]=Ie),Ie.getTargetRaySpace()},this.getControllerGrip=function(Q){let Ie=P[Q];return Ie===void 0&&(Ie=new xo,P[Q]=Ie),Ie.getGripSpace()},this.getHand=function(Q){let Ie=P[Q];return Ie===void 0&&(Ie=new xo,P[Q]=Ie),Ie.getHandSpace()};function re(Q){let Ie=R.indexOf(Q.inputSource);if(Ie===-1)return;let qe=P[Ie];qe!==void 0&&(qe.update(Q.inputSource,Q.frame,c||o),qe.dispatchEvent({type:Q.type,data:Q.inputSource}))}function K(){i.removeEventListener("select",re),i.removeEventListener("selectstart",re),i.removeEventListener("selectend",re),i.removeEventListener("squeeze",re),i.removeEventListener("squeezestart",re),i.removeEventListener("squeezeend",re),i.removeEventListener("end",K),i.removeEventListener("inputsourceschange",Se);for(let Q=0;Q<P.length;Q++){let Ie=R[Q];Ie!==null&&(R[Q]=null,P[Q].disconnect(Ie))}k=null,oe=null,_.reset();for(let Q in p)delete p[Q];if(e.setRenderTarget(b),f=null,d=null,u=null,i=null,M=null,dt.stop(),n.isPresenting=!1,e.setPixelRatio(A),e.setSize(E.width,E.height,!1),B!==null){let Q=B.camera;Q.fov=B.fov,Q.zoom=B.zoom,Q.updateProjectionMatrix(),B=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Q){r=Q,n.isPresenting===!0&&Ct("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Q){a=Q,n.isPresenting===!0&&Ct("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||o},this.setReferenceSpace=function(Q){c=Q},this.getBaseLayer=function(){return d!==null?d:f},this.getBinding=function(){return u===null&&y&&(u=new XRWebGLBinding(i,t)),u},this.getFrame=function(){return m},this.getSession=function(){return i},this.setSession=async function(Q){if(i=Q,i!==null){if(b=e.getRenderTarget(),i.addEventListener("select",re),i.addEventListener("selectstart",re),i.addEventListener("selectend",re),i.addEventListener("squeeze",re),i.addEventListener("squeezestart",re),i.addEventListener("squeezeend",re),i.addEventListener("end",K),i.addEventListener("inputsourceschange",Se),x.xrCompatible!==!0&&await t.makeXRCompatible(),A=e.getPixelRatio(),e.getSize(E),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let qe=null,st=null,De=null;x.depth&&(De=x.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,qe=x.stencil?Zi:Ms,st=x.stencil?Ds:$i);let ie={colorFormat:t.RGBA8,depthFormat:De,scaleFactor:r};u=this.getBinding(),d=u.createProjectionLayer(ie),i.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),M=new vn(d.textureWidth,d.textureHeight,{format:bi,type:Jn,depthTexture:new Ki(d.textureWidth,d.textureHeight,st,void 0,void 0,void 0,void 0,void 0,void 0,qe),stencilBuffer:x.stencil,colorSpace:e.outputColorSpace,samples:x.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let qe={antialias:x.antialias,alpha:!0,depth:x.depth,stencil:x.stencil,framebufferScaleFactor:r};f=new XRWebGLLayer(i,t,qe),i.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),M=new vn(f.framebufferWidth,f.framebufferHeight,{format:bi,type:Jn,colorSpace:e.outputColorSpace,stencilBuffer:x.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}M.isXRRenderTarget=!0,this.setFoveation(l),c=null,o=await i.requestReferenceSpace(a),dt.setContext(i),dt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(i!==null)return i.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()};function Se(Q){for(let Ie=0;Ie<Q.removed.length;Ie++){let qe=Q.removed[Ie],st=R.indexOf(qe);st>=0&&(R[st]=null,P[st].disconnect(qe))}for(let Ie=0;Ie<Q.added.length;Ie++){let qe=Q.added[Ie],st=R.indexOf(qe);if(st===-1){for(let ie=0;ie<P.length;ie++)if(ie>=R.length){R.push(qe),st=ie;break}else if(R[ie]===null){R[ie]=qe,st=ie;break}if(st===-1)break}let De=P[st];De&&De.connect(qe)}}function Y(Q,Ie){Ie===null?Q.matrixWorld.copy(Q.matrix):Q.matrixWorld.multiplyMatrices(Ie.matrixWorld,Q.matrix),Q.matrixWorldInverse.copy(Q.matrixWorld).invert()}this.updateCamera=function(Q){if(i===null)return;let Ie=Q.near,qe=Q.far;_.texture!==null&&(_.depthNear>0&&(Ie=_.depthNear),_.depthFar>0&&(qe=_.depthFar)),X.near=G.near=I.near=Ie,X.far=G.far=I.far=qe,(k!==X.near||oe!==X.far)&&(i.updateRenderState({depthNear:X.near,depthFar:X.far}),k=X.near,oe=X.far),X.layers.mask=Q.layers.mask|6,I.layers.mask=X.layers.mask&-5,G.layers.mask=X.layers.mask&-3;let st=Q.parent,De=X.cameras;Y(X,st);for(let ie=0;ie<De.length;ie++)Y(De[ie],st);X.projectionMatrix.copy(I.projectionMatrix),X.projectionMatrixInverse.copy(I.projectionMatrixInverse),B===null&&Q.isPerspectiveCamera&&(B={camera:Q,fov:Q.fov,zoom:Q.zoom}),ge(Q,X,st)};function ge(Q,Ie,qe){qe===null?Q.matrix.copy(Ie.matrixWorld):(Q.matrix.copy(qe.matrixWorld),Q.matrix.invert(),Q.matrix.multiply(Ie.matrixWorld)),Q.matrix.decompose(Q.position,Q.quaternion,Q.scale),Q.updateMatrixWorld(!0),Q.projectionMatrix.copy(Ie.projectionMatrix),Q.projectionMatrixInverse.copy(Ie.projectionMatrixInverse),Q.isPerspectiveCamera&&(Q.fov=yr*2*Math.atan(1/Q.projectionMatrix.elements[5]),Q.zoom=1)}this.getCamera=function(){return X},this.getFoveation=function(){if(!(d===null&&f===null))return l},this.setFoveation=function(Q){l=Q,d!==null&&(d.fixedFoveation=Q),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=Q)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(X)},this.getCameraTexture=function(Q){return p[Q]};let Ne=null;function Ze(Q,Ie){if(h=Ie.getViewerPose(c||o),m=Ie,h!==null){let qe=h.views;f!==null&&(e.setRenderTargetFramebuffer(M,f.framebuffer),e.setRenderTarget(M));let st=!1;qe.length!==X.cameras.length&&(X.cameras.length=0,st=!0);for(let Ee=0;Ee<qe.length;Ee++){let Ue=qe[Ee],nt=null;if(f!==null)nt=f.getViewport(Ue);else{let rt=u.getViewSubImage(d,Ue);nt=rt.viewport,Ee===0&&(e.setRenderTargetTextures(M,rt.colorTexture,rt.depthStencilTexture),e.setRenderTarget(M))}let Xe=V[Ee];Xe===void 0&&(Xe=new Hn,Xe.layers.enable(Ee),Xe.viewport=new an,V[Ee]=Xe),Xe.matrix.fromArray(Ue.transform.matrix),Xe.matrix.decompose(Xe.position,Xe.quaternion,Xe.scale),Xe.projectionMatrix.fromArray(Ue.projectionMatrix),Xe.projectionMatrixInverse.copy(Xe.projectionMatrix).invert(),Xe.viewport.set(nt.x,nt.y,nt.width,nt.height),Ee===0&&(X.matrix.copy(Xe.matrix),X.matrix.decompose(X.position,X.quaternion,X.scale)),st===!0&&X.cameras.push(Xe)}let De=i.enabledFeatures;if(De&&De.includes("depth-sensing")&&i.depthUsage=="gpu-optimized"&&y){u=n.getBinding();let Ee=u.getDepthInformation(qe[0]);Ee&&Ee.isValid&&Ee.texture&&_.init(Ee,i.renderState)}if(De&&De.includes("camera-access")&&y){e.state.unbindTexture(),u=n.getBinding();for(let Ee=0;Ee<qe.length;Ee++){let Ue=qe[Ee].camera;if(Ue){let nt=p[Ue];nt||(nt=new Oa,p[Ue]=nt);let Xe=u.getCameraImage(Ue);nt.sourceTexture=Xe}}}}for(let qe=0;qe<P.length;qe++){let st=R[qe],De=P[qe];st!==null&&De!==void 0&&De.update(st,Ie,c||o)}Ne&&Ne(Q,Ie),Ie.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Ie}),m=null}let dt=new Im;dt.setAnimationLoop(Ze),this.setAnimationLoop=function(Q){Ne=Q},this.dispose=function(){}}},GM=new At,zm=new zt;zm.set(-1,0,0,0,1,0,0,0,1);function VM(s,e){function t(_,p){_.matrixAutoUpdate===!0&&_.updateMatrix(),p.value.copy(_.matrix)}function n(_,p){p.color.getRGB(_.fogColor.value,Bd(s)),p.isFog?(_.fogNear.value=p.near,_.fogFar.value=p.far):p.isFogExp2&&(_.fogDensity.value=p.density)}function i(_,p,x,b,M){p.isNodeMaterial?p.uniformsNeedUpdate=!1:p.isMeshBasicMaterial?r(_,p):p.isMeshLambertMaterial?(r(_,p),p.envMap&&(_.envMapIntensity.value=p.envMapIntensity)):p.isMeshToonMaterial?(r(_,p),u(_,p)):p.isMeshPhongMaterial?(r(_,p),h(_,p),p.envMap&&(_.envMapIntensity.value=p.envMapIntensity)):p.isMeshStandardMaterial?(r(_,p),d(_,p),p.isMeshPhysicalMaterial&&f(_,p,M)):p.isMeshMatcapMaterial?(r(_,p),m(_,p)):p.isMeshDepthMaterial?r(_,p):p.isMeshDistanceMaterial?(r(_,p),y(_,p)):p.isMeshNormalMaterial?r(_,p):p.isLineBasicMaterial?(o(_,p),p.isLineDashedMaterial&&a(_,p)):p.isPointsMaterial?l(_,p,x,b):p.isSpriteMaterial?c(_,p):p.isShadowMaterial?(_.color.value.copy(p.color),_.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(_,p){_.opacity.value=p.opacity,p.color&&_.diffuse.value.copy(p.color),p.emissive&&_.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(_.map.value=p.map,t(p.map,_.mapTransform)),p.alphaMap&&(_.alphaMap.value=p.alphaMap,t(p.alphaMap,_.alphaMapTransform)),p.bumpMap&&(_.bumpMap.value=p.bumpMap,t(p.bumpMap,_.bumpMapTransform),_.bumpScale.value=p.bumpScale,p.side===zn&&(_.bumpScale.value*=-1)),p.normalMap&&(_.normalMap.value=p.normalMap,t(p.normalMap,_.normalMapTransform),_.normalScale.value.copy(p.normalScale),p.side===zn&&_.normalScale.value.negate()),p.displacementMap&&(_.displacementMap.value=p.displacementMap,t(p.displacementMap,_.displacementMapTransform),_.displacementScale.value=p.displacementScale,_.displacementBias.value=p.displacementBias),p.emissiveMap&&(_.emissiveMap.value=p.emissiveMap,t(p.emissiveMap,_.emissiveMapTransform)),p.specularMap&&(_.specularMap.value=p.specularMap,t(p.specularMap,_.specularMapTransform)),p.alphaTest>0&&(_.alphaTest.value=p.alphaTest);let x=e.get(p),b=x.envMap,M=x.envMapRotation;b&&(_.envMap.value=b,_.envMapRotation.value.setFromMatrix4(GM.makeRotationFromEuler(M)).transpose(),b.isCubeTexture&&b.isRenderTargetTexture===!1&&_.envMapRotation.value.premultiply(zm),_.reflectivity.value=p.reflectivity,_.ior.value=p.ior,_.refractionRatio.value=p.refractionRatio),p.lightMap&&(_.lightMap.value=p.lightMap,_.lightMapIntensity.value=p.lightMapIntensity,t(p.lightMap,_.lightMapTransform)),p.aoMap&&(_.aoMap.value=p.aoMap,_.aoMapIntensity.value=p.aoMapIntensity,t(p.aoMap,_.aoMapTransform))}function o(_,p){_.diffuse.value.copy(p.color),_.opacity.value=p.opacity,p.map&&(_.map.value=p.map,t(p.map,_.mapTransform))}function a(_,p){_.dashSize.value=p.dashSize,_.totalSize.value=p.dashSize+p.gapSize,_.scale.value=p.scale}function l(_,p,x,b){_.diffuse.value.copy(p.color),_.opacity.value=p.opacity,_.size.value=p.size*x,_.scale.value=b*.5,p.map&&(_.map.value=p.map,t(p.map,_.uvTransform)),p.alphaMap&&(_.alphaMap.value=p.alphaMap,t(p.alphaMap,_.alphaMapTransform)),p.alphaTest>0&&(_.alphaTest.value=p.alphaTest)}function c(_,p){_.diffuse.value.copy(p.color),_.opacity.value=p.opacity,_.rotation.value=p.rotation,p.map&&(_.map.value=p.map,t(p.map,_.mapTransform)),p.alphaMap&&(_.alphaMap.value=p.alphaMap,t(p.alphaMap,_.alphaMapTransform)),p.alphaTest>0&&(_.alphaTest.value=p.alphaTest)}function h(_,p){_.specular.value.copy(p.specular),_.shininess.value=Math.max(p.shininess,1e-4)}function u(_,p){p.gradientMap&&(_.gradientMap.value=p.gradientMap)}function d(_,p){_.metalness.value=p.metalness,p.metalnessMap&&(_.metalnessMap.value=p.metalnessMap,t(p.metalnessMap,_.metalnessMapTransform)),_.roughness.value=p.roughness,p.roughnessMap&&(_.roughnessMap.value=p.roughnessMap,t(p.roughnessMap,_.roughnessMapTransform)),p.envMap&&(_.envMapIntensity.value=p.envMapIntensity)}function f(_,p,x){_.ior.value=p.ior,p.diffuseRoughness>0&&(_.diffuseRoughness.value=p.diffuseRoughness,p.diffuseRoughnessMap&&(_.diffuseRoughnessMap.value=p.diffuseRoughnessMap,t(p.diffuseRoughnessMap,_.diffuseRoughnessMapTransform))),p.sheen>0&&(_.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),_.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(_.sheenColorMap.value=p.sheenColorMap,t(p.sheenColorMap,_.sheenColorMapTransform)),p.sheenRoughnessMap&&(_.sheenRoughnessMap.value=p.sheenRoughnessMap,t(p.sheenRoughnessMap,_.sheenRoughnessMapTransform))),p.clearcoat>0&&(_.clearcoat.value=p.clearcoat,_.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(_.clearcoatMap.value=p.clearcoatMap,t(p.clearcoatMap,_.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(_.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,t(p.clearcoatRoughnessMap,_.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(_.clearcoatNormalMap.value=p.clearcoatNormalMap,t(p.clearcoatNormalMap,_.clearcoatNormalMapTransform),_.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===zn&&_.clearcoatNormalScale.value.negate())),p.dispersion>0&&(_.dispersion.value=p.dispersion),p.retroreflectivity>0&&(_.retroreflectivity.value=p.retroreflectivity),p.iridescence>0&&(_.iridescence.value=p.iridescence,_.iridescenceIOR.value=p.iridescenceIOR,_.iridescenceThicknessMinimum.value=p.iridescenceThicknessMinimum,_.iridescenceThicknessMaximum.value=p.iridescenceThicknessMaximum,p.iridescenceMap&&(_.iridescenceMap.value=p.iridescenceMap,t(p.iridescenceMap,_.iridescenceMapTransform)),p.iridescenceThicknessMap&&(_.iridescenceThicknessMap.value=p.iridescenceThicknessMap,t(p.iridescenceThicknessMap,_.iridescenceThicknessMapTransform))),p.transmission>0&&(_.transmission.value=p.transmission,_.transmissionSamplerMap.value=x.texture,_.transmissionSamplerSize.value.set(x.width,x.height),p.transmissionMap&&(_.transmissionMap.value=p.transmissionMap,t(p.transmissionMap,_.transmissionMapTransform)),_.thickness.value=p.thickness,p.thicknessMap&&(_.thicknessMap.value=p.thicknessMap,t(p.thicknessMap,_.thicknessMapTransform)),_.attenuationDistance.value=p.attenuationDistance,_.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(_.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(_.anisotropyMap.value=p.anisotropyMap,t(p.anisotropyMap,_.anisotropyMapTransform))),_.specularIntensity.value=p.specularIntensity,_.specularColor.value.copy(p.specularColor),p.specularColorMap&&(_.specularColorMap.value=p.specularColorMap,t(p.specularColorMap,_.specularColorMapTransform)),p.specularIntensityMap&&(_.specularIntensityMap.value=p.specularIntensityMap,t(p.specularIntensityMap,_.specularIntensityMapTransform))}function m(_,p){p.matcap&&(_.matcap.value=p.matcap)}function y(_,p){let x=e.get(p).light;_.referencePosition.value.setFromMatrixPosition(x.matrixWorld),_.nearDistance.value=x.shadow.camera.near,_.farDistance.value=x.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:i}}function WM(s,e,t,n){let i={},r={};function o(x,b){let M=b.program;n.uniformBlockBinding(x,M,i[x.id])}function a(x,b){let M=i[x.id];M===void 0&&(m(x),M=l(x),i[x.id]=M,x.addEventListener("dispose",_));let P=b.program;n.updateUBOMapping(x,P);let R=e.render.frame;r[x.id]!==R&&(c(x),r[x.id]=R)}function l(x){let b=s.createBuffer(),M=x.__size,P=x.usage;return s.bindBuffer(s.UNIFORM_BUFFER,b),s.bufferData(s.UNIFORM_BUFFER,M,P),s.bindBuffer(s.UNIFORM_BUFFER,null),b}function c(x){let b=i[x.id],M=x.uniforms,P=x.__cache;s.bindBuffer(s.UNIFORM_BUFFER,b);for(let R=0,E=M.length;R<E;R++){let A=M[R];if(Array.isArray(A))for(let B=0,I=A.length;B<I;B++)h(A[B],R,B,P);else h(A,R,0,P)}s.bindBuffer(s.UNIFORM_BUFFER,null)}function h(x,b,M,P){if(d(x,b,M,P)===!0){let R=x.__offset,E=x.value;if(Array.isArray(E)){let A=0;for(let B=0;B<E.length;B++){let I=E[B],G=y(I,!0);u(I,x.__data,A),A+=G.storage/Float32Array.BYTES_PER_ELEMENT}}else u(E,x.__data,0);s.bufferSubData(s.UNIFORM_BUFFER,R,x.__data)}}function u(x,b,M){typeof x=="number"||typeof x=="boolean"?b[M]=x:x.isMatrix3?(b[M]=x.elements[0],b[M+1]=x.elements[1],b[M+2]=x.elements[2],b[M+3]=0,b[M+4]=x.elements[3],b[M+5]=x.elements[4],b[M+6]=x.elements[5],b[M+7]=0,b[M+8]=x.elements[6],b[M+9]=x.elements[7],b[M+10]=x.elements[8],b[M+11]=0):ArrayBuffer.isView(x)?b.set(x.subarray(0,b.length-M),M):x.toArray(b,M)}function d(x,b,M,P){let R=x.value,E=b+"_"+M;if(Array.isArray(R)){P[E]===void 0&&(P[E]=[]);let A=P[E],B=!1;for(let I=0;I<R.length;I++)f(R[I],A,I)===!0&&(B=!0);return B}return f(R,P,E)}function f(x,b,M){if(b[M]===void 0)return typeof x=="number"||typeof x=="boolean"?b[M]=x:ArrayBuffer.isView(x)?b[M]=x.slice():b[M]=x.clone(),!0;{let P=b[M];if(typeof x=="number"||typeof x=="boolean"){if(P!==x)return b[M]=x,!0}else{if(ArrayBuffer.isView(x))return!0;if(P.equals(x)===!1)return P.copy(x),!0}}return!1}function m(x){let b=x.uniforms,M=0,P=16;for(let E=0,A=b.length;E<A;E++){let B=Array.isArray(b[E])?b[E]:[b[E]];for(let I=0,G=B.length;I<G;I++){let V=B[I],X=Array.isArray(V.value)?V.value:[V.value],k=Array.isArray(b[E])||Array.isArray(V.value),oe=M;for(let K=0,Se=X.length;K<Se;K++){let Y=X[K],ge=y(Y,k),Ne=M%P,Ze=Ne%ge.boundary,dt=Ne+Ze;M+=Ze,dt!==0&&P-dt<ge.storage&&(M+=P-dt),K===0&&(oe=M),M+=ge.storage}let re=V.type==="int"?Int32Array:V.type==="uint"?Uint32Array:Float32Array;V.__data=new re((M-oe)/Float32Array.BYTES_PER_ELEMENT),V.__offset=oe}}let R=M%P;return R>0&&(M+=P-R),x.__size=M,x.__cache={},this}function y(x,b){let M={boundary:0,storage:0};return typeof x=="number"||typeof x=="boolean"?(M.boundary=4,M.storage=4):x.isVector2?(M.boundary=8,M.storage=8):x.isVector3||x.isColor?(M.boundary=16,M.storage=12):x.isVector4?(M.boundary=16,M.storage=16):x.isMatrix3?(M.boundary=16,M.storage=48):x.isMatrix4?(M.boundary=16,M.storage=64):x.isTexture?Ct("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(x)?(M.boundary=16,M.storage=x.byteLength):Ct("WebGLRenderer: Unsupported uniform value type.",x),b===!0&&(M.boundary=16,M.storage=Math.ceil(M.storage/16)*16),M}function _(x){let b=x.target;b.removeEventListener("dispose",_),s.deleteBuffer(i[b.id]),delete i[b.id],delete r[b.id]}function p(){for(let x in i)s.deleteBuffer(i[x]);i={},r={}}return{bind:o,update:a,dispose:p}}var XM=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),as=null;function qM(){return as===null&&(as=new yi(XM,16,16,er,Rn),as.name="DFG_LUT",as.minFilter=Bn,as.magFilter=Bn,as.wrapS=mi,as.wrapT=mi,as.generateMipmaps=!1,as.needsUpdate=!0),as}var Wo=class{constructor(e={}){let{canvas:t=J0(),context:n=null,depth:i=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reversedDepthBuffer:d=!1,outputBufferType:f=Jn}=e;this.isWebGLRenderer=!0;let m;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");m=n.getContextAttributes().alpha}else m=o;let y=f,_=new Set([ah,oh,rh]),p=new Set([Jn,$i,ko,Ds,ih,sh]),x=new Uint32Array(4),b=new Int32Array(4),M={textures:[],min:[],max:[],resolution:[]},P=null,R=null,E=[],A=[],B=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=os,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let I=this,G=!1,V=null,X=null,k=null,oe=null;this._outputColorSpace=rn;let re=0,K=0,Se=null,Y=-1,ge=null,Ne=new an,Ze=new an,dt=null,Q=new it(0),Ie=0,qe=t.width,st=t.height,De=1,ie=null,Ve=null,Ee=new an(0,0,qe,st),Ue=new an(0,0,qe,st),nt=!1,Xe=new qs,rt=new Uc,Nt=!1,kt=!1,Je=new At,yt=new O,ne=new an,Pe={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Be=!1;function ke(){return Se===null?De:1}let H=n;function Ye(N,J){return t.getContext(N,J)}let ot,Qe,le,ft,Ge,Re,U,C,$,we,ae,be,pe,ue,he,Fe,W,fe,j,ce,Me,Le,lt;try{let N={alpha:!0,depth:i,stencil:r,antialias:a,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in t&&t.setAttribute("data-engine",`three.js r${"187"}`),t.addEventListener("webglcontextlost",St,!1),t.addEventListener("webglcontextrestored",We,!1),t.addEventListener("webglcontextcreationerror",ve,!1),H===null){let J="webgl2";if(H=Ye(J,N),H===null)throw Ye(J)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Pt()}catch(N){throw t.removeEventListener("webglcontextlost",St,!1),t.removeEventListener("webglcontextrestored",We,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),Ht("WebGLRenderer: "+N.message),N}function Pt(){ot=new ib(H),ot.init(),Me=new kM(H,ot),Qe=new qv(H,ot,e,Me),le=new HM(H,ot),Qe.reversedDepthBuffer&&d&&le.buffers.depth.setReversed(!0),X=H.createFramebuffer(),k=H.createFramebuffer(),oe=H.createFramebuffer(),ft=new ob(H),Ge=new SM,Re=new FM(H,ot,le,Ge,Qe,Me,ft),U=new nb(I),C=new lx(H),Le=new Wv(H,C),$=new sb(H,C,ft,Le),we=new lb(H,$,C,Le,ft),fe=new ab(H,Qe,Re),he=new Yv(Ge),ae=new MM(I,U,ot,Qe,Le,he),be=new VM(I,Ge),pe=new TM,ue=new IM(ot),W=new Vv(I,U,le,we,m,l),Fe=new OM(I,we,Qe),lt=new WM(H,ft,Qe,le),j=new Xv(H,ot,ft),ce=new rb(H,ot,ft),ft.programs=ae.programs,I.capabilities=Qe,I.extensions=ot,I.properties=Ge,I.renderLists=pe,I.shadowMap=Fe,I.state=le,I.info=ft}y!==Jn&&(B=new hb(y,t.width,t.height,a,i,r));let $e=new Qd(I,H);this.xr=$e,this.getContext=function(){return H},this.getContextAttributes=function(){return H.getContextAttributes()},this.forceContextLoss=function(){let N=ot.get("WEBGL_lose_context");N&&N.loseContext()},this.forceContextRestore=function(){let N=ot.get("WEBGL_lose_context");N&&N.restoreContext()},this.getPixelRatio=function(){return De},this.setPixelRatio=function(N){N!==void 0&&(De=N,this.setSize(qe,st,!1))},this.getSize=function(N){return N.set(qe,st)},this.setSize=function(N,J,me=!0){if($e.isPresenting){Ct("WebGLRenderer: Can't change size while VR device is presenting.");return}qe=N,st=J,t.width=Math.floor(N*De),t.height=Math.floor(J*De),me===!0&&(t.style.width=N+"px",t.style.height=J+"px"),B!==null&&B.setSize(t.width,t.height),this.setViewport(0,0,N,J)},this.getDrawingBufferSize=function(N){return N.set(qe*De,st*De).floor()},this.setDrawingBufferSize=function(N,J,me){qe=N,st=J,De=me,t.width=Math.floor(N*me),t.height=Math.floor(J*me),this.setViewport(0,0,N,J)},this.setEffects=function(N){if(y===Jn){Ht("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(N){for(let J=0;J<N.length;J++)if(N[J].isOutputPass===!0){Ct("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}B.setEffects(N||[])},this.getCurrentViewport=function(N){return N.copy(Ne)},this.getViewport=function(N){return N.copy(Ee)},this.setViewport=function(N,J,me,de){N.isVector4?Ee.set(N.x,N.y,N.z,N.w):Ee.set(N,J,me,de),le.viewport(Ne.copy(Ee).multiplyScalar(ke()).round())},this.getScissor=function(N){return N.copy(Ue)},this.setScissor=function(N,J,me,de){N.isVector4?Ue.set(N.x,N.y,N.z,N.w):Ue.set(N,J,me,de),le.scissor(Ze.copy(Ue).multiplyScalar(ke()).round())},this.getScissorTest=function(){return nt},this.setScissorTest=function(N){le.setScissorTest(nt=N)},this.setOpaqueSort=function(N){ie=N},this.setTransparentSort=function(N){Ve=N},this.getClearColor=function(N){return N.copy(W.getClearColor())},this.setClearColor=function(){W.setClearColor(...arguments)},this.getClearAlpha=function(){return W.getClearAlpha()},this.setClearAlpha=function(){W.setClearAlpha(...arguments)},this.clear=function(N=!0,J=!0,me=!0){let de=0;if(N){let _e=!1;if(Se!==null){let ct=Se.texture.format;_e=_.has(ct)}if(_e){let ct=Se.texture.type,Et=p.has(ct),ht=W.getClearColor(),pt=W.getClearAlpha(),Tt=ht.r,Bt=ht.g,jt=ht.b;Et?(x[0]=Tt,x[1]=Bt,x[2]=jt,x[3]=pt,H.clearBufferuiv(H.COLOR,0,x)):(b[0]=Tt,b[1]=Bt,b[2]=jt,b[3]=pt,H.clearBufferiv(H.COLOR,0,b))}else de|=H.COLOR_BUFFER_BIT}J&&(de|=H.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),me&&(de|=H.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),de!==0&&H.clear(de)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(N){N.setRenderer(this),V=N},this.dispose=function(){t.removeEventListener("webglcontextlost",St,!1),t.removeEventListener("webglcontextrestored",We,!1),t.removeEventListener("webglcontextcreationerror",ve,!1),W.dispose(),pe.dispose(),ue.dispose(),Re.dispose(),Ge.dispose(),U.dispose(),we.dispose(),$.dispose(),Le.dispose(),lt.dispose(),ae.dispose(),$e.dispose(),$e.removeEventListener("sessionstart",ta),$e.removeEventListener("sessionend",Mn),Gi.stop()};function St(N){N.preventDefault(),Ta("WebGLRenderer: Context Lost."),G=!0}function We(){Ta("WebGLRenderer: Context Restored."),G=!1;let N=ft.autoReset,J=Fe.enabled,me=Fe.autoUpdate,de=Fe.needsUpdate,_e=Fe.type;Pt(),ft.autoReset=N,Fe.enabled=J,Fe.autoUpdate=me,Fe.needsUpdate=de,Fe.type=_e}function ve(N){Ht("WebGLRenderer: A WebGL context could not be created. Reason: ",N.statusMessage)}function Ut(N){let J=N.target;J.removeEventListener("dispose",Ut),Vt(J)}function Vt(N){In(N),Ge.remove(N)}function In(N){let J=Ge.get(N).programs;J!==void 0&&(J.forEach(function(me){ae.releaseProgram(me)}),N.isShaderMaterial&&ae.releaseShaderCache(N))}this.renderBufferDirect=function(N,J,me,de,_e,ct){J===null&&(J=Pe);let Et=_e.isMesh&&_e.matrixWorld.determinantAffine()<0,ht=_u(N,J,me,de,_e);le.setMaterial(de,Et);let pt=me.index,Tt=1;if(de.wireframe===!0){if(pt=$.getWireframeAttribute(me),pt===void 0)return;Tt=2}let Bt=me.drawRange,jt=me.attributes.position,Mt=Bt.start*Tt,Zt=(Bt.start+Bt.count)*Tt;ct!==null&&(Mt=Math.max(Mt,ct.start*Tt),Zt=Math.min(Zt,(ct.start+ct.count)*Tt)),pt!==null?(Mt=Math.max(Mt,0),Zt=Math.min(Zt,pt.count)):jt!=null&&(Mt=Math.max(Mt,0),Zt=Math.min(Zt,jt.count));let Dn=Zt-Mt;if(Dn<0||Dn===1/0)return;Le.setup(_e,de,ht,me,pt);let dn,un=j;if(pt!==null&&(dn=C.get(pt),un=ce,un.setIndex(dn)),_e.isMesh)de.wireframe===!0?(le.setLineWidth(de.wireframeLinewidth*ke()),un.setMode(H.LINES)):un.setMode(H.TRIANGLES);else if(_e.isLine){let Yn=de.linewidth;Yn===void 0&&(Yn=1),le.setLineWidth(Yn*ke()),_e.isLineSegments?un.setMode(H.LINES):_e.isLineLoop?un.setMode(H.LINE_LOOP):un.setMode(H.LINE_STRIP)}else _e.isPoints?un.setMode(H.POINTS):_e.isSprite&&un.setMode(H.TRIANGLES);if(_e.isBatchedMesh)if(ot.get("WEBGL_multi_draw"))un.renderMultiDraw(_e._multiDrawStarts,_e._multiDrawCounts,_e._multiDrawCount);else{let Yn=_e._multiDrawStarts,wt=_e._multiDrawCounts,Qn=_e._multiDrawCount,Qt=pt?C.get(pt).bytesPerElement:1,es=Ge.get(de).currentProgram.getUniforms();for(let Kn=0;Kn<Qn;Kn++)es.setValue(H,"_gl_DrawID",Kn),un.render(Yn[Kn]/Qt,wt[Kn])}else if(_e.isInstancedMesh)un.renderInstances(Mt,Dn,_e.count);else if(me.isInstancedBufferGeometry){let Yn=me._maxInstanceCount!==void 0?me._maxInstanceCount:1/0,wt=Math.min(me.instanceCount,Yn);un.renderInstances(Mt,Dn,wt)}else un.render(Mt,Dn)};function Yt(N,J,me,de){V!==null&&N.isNodeMaterial&&V.setObject(de,N),Nt===!0&&he.setState(N,me,!1),N.transparent===!0&&N.side===wn&&N.forceSinglePass===!1?(N.side=zn,N.needsUpdate=!0,Di(N,J,de),N.side=Fi,N.needsUpdate=!0,Di(N,J,de),N.side=wn):Di(N,J,de)}this.compile=function(N,J,me=null){me===null&&(me=N),V!==null&&V.renderStart(N,J,me),R=ue.get(me),R.init(J),A.push(R),me.traverseVisible(function(_e){_e.isLight&&_e.layers.test(J.layers)&&(R.pushLight(_e),_e.castShadow&&R.pushShadow(_e))}),N!==me&&N.traverseVisible(function(_e){_e.isLight&&_e.layers.test(J.layers)&&(R.pushLight(_e),_e.castShadow&&R.pushShadow(_e))}),R.setupLights(),V!==null&&V.updateLights(R.state.lightsArray),kt=this.localClippingEnabled,Nt=he.init(this.clippingPlanes,kt),Nt===!0&&he.setGlobalState(this.clippingPlanes,J),V!==null&&Fe.render(R.state.shadowsArray,me,J);let de=new Set;return N.traverse(function(_e){if(!(_e.isMesh||_e.isPoints||_e.isLine||_e.isSprite))return;let ct=_e.material;if(ct)if(Array.isArray(ct))for(let Et=0;Et<ct.length;Et++){let ht=ct[Et];Yt(ht,me,J,_e),de.add(ht)}else Yt(ct,me,J,_e),de.add(ct)}),R=A.pop(),V!==null&&V.renderEnd(),de},this.compileAsync=function(N,J,me=null){let de=this.compile(N,J,me);return new Promise(_e=>{function ct(){if(de.forEach(function(Et){let pt=Ge.get(Et).currentProgram;(pt===void 0||pt.isReady())&&de.delete(Et)}),de.size===0){_e(N);return}setTimeout(ct,10)}ot.get("KHR_parallel_shader_compile")!==null?ct():setTimeout(ct,10)})};let rr=null;function gu(N){rr&&rr(N)}function ta(){Gi.stop()}function Mn(){Gi.start()}let Gi=new Im;Gi.setAnimationLoop(gu),typeof self<"u"&&Gi.setContext(self),this.setAnimationLoop=function(N){rr=N,$e.setAnimationLoop(N),N===null?Gi.stop():Gi.start()},$e.addEventListener("sessionstart",ta),$e.addEventListener("sessionend",Mn),this.render=function(N,J){if(J!==void 0&&J.isCamera!==!0){Ht("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(G===!0)return;V!==null&&V.renderStart(N,J);let me=$e.enabled===!0&&$e.isPresenting===!0,de=B!==null&&(Se===null||me)&&B.begin(I,Se);if(N.matrixWorldAutoUpdate===!0&&N.updateMatrixWorld(),J.parent===null&&J.matrixWorldAutoUpdate===!0&&J.updateMatrixWorld(),$e.enabled===!0&&$e.isPresenting===!0&&(B===null||B.isCompositing()===!1)&&($e.cameraAutoUpdate===!0&&$e.updateCamera(J),J=$e.getCamera()),N.isScene===!0&&N.onBeforeRender(I,N,J,Se),R=ue.get(N,A.length),R.init(J),R.state.textureUnits=Re.getTextureUnits(),A.push(R),Je.multiplyMatrices(J.projectionMatrix,J.matrixWorldInverse),J.isArrayCamera?rt.setFromArrayCamera(J):Xe.setFromProjectionMatrix(Je,Ni,J.reversedDepth),kt=this.localClippingEnabled,Nt=he.init(this.clippingPlanes,kt),P=pe.get(N,E.length),P.init(),E.push(P),this.info.render.frame++,$e.enabled===!0&&$e.isPresenting===!0){let Et=I.xr.getDepthSensingMesh();Et!==null&&gt(Et,J,-1/0,I.sortObjects)}gt(N,J,0,I.sortObjects),P.finish(),V!==null&&V.updateLights(R.state.lightsArray),I.sortObjects===!0&&P.sort(ie,Ve),Be=$e.enabled===!1||$e.isPresenting===!1||$e.hasDepthSensing()===!1,Be&&W.addToRenderList(P,N),this.info.autoReset===!0&&this.info.reset(),Nt===!0&&he.beginShadows();let _e=R.state.shadowsArray;if(Fe.render(_e,N,J),Nt===!0&&he.endShadows(),(de&&B.hasRenderPass())===!1){let Et=P.opaque,ht=P.transmissive;if(R.setupLights(),J.isArrayCamera){let pt=J.cameras;if(ht.length>0)for(let Tt=0,Bt=pt.length;Tt<Bt;Tt++){let jt=pt[Tt];Z(Et,ht,N,jt)}Be&&W.render(N);for(let Tt=0,Bt=pt.length;Tt<Bt;Tt++){let jt=pt[Tt];et(P,N,jt,jt.viewport)}}else ht.length>0&&Z(Et,ht,N,J),Be&&W.render(N),et(P,N,J)}Se!==null&&K===0&&(Re.updateMultisampleRenderTarget(Se),Re.updateRenderTargetMipmap(Se)),de&&B.end(I),N.isScene===!0&&N.onAfterRender(I,N,J),Le.resetDefaultState(),Y=-1,ge=null,A.pop(),A.length>0?(R=A[A.length-1],Re.setTextureUnits(R.state.textureUnits),Nt===!0&&he.setGlobalState(I.clippingPlanes,R.state.camera)):R=null,E.pop(),E.length>0?P=E[E.length-1]:P=null,V!==null&&V.renderEnd()};function gt(N,J,me,de){if(N.visible===!1)return;if(N.layers.test(J.layers)){if(N.isGroup)me=N.renderOrder;else if(N.isLOD)N.autoUpdate===!0&&N.update(J);else if(N.isLight)R.pushLight(N),N.castShadow&&R.pushShadow(N);else if(N.isSprite){let Et=J.isArrayCamera?rt:Xe;if(!N.frustumCulled||N.intersectsFrustum(Et)){de&&ne.setFromMatrixPosition(N.matrixWorld).applyMatrix4(Je);let ht=we.update(N),pt=N.material;pt.visible&&P.push(N,ht,pt,me,ne.z,null,J)}}else if(N.isMesh||N.isLine||N.isPoints){let Et=J.isArrayCamera?rt:Xe;if(!N.frustumCulled||N.intersectsFrustum(Et)){let ht=we.update(N),pt=N.material;if(de&&(N.boundingSphere!==void 0?(N.boundingSphere===null&&N.computeBoundingSphere(),ne.copy(N.boundingSphere.center)):(ht.boundingSphere===null&&ht.computeBoundingSphere(),ne.copy(ht.boundingSphere.center)),ne.applyMatrix4(N.matrixWorld).applyMatrix4(Je)),Array.isArray(pt)){let Tt=ht.groups;for(let Bt=0,jt=Tt.length;Bt<jt;Bt++){let Mt=Tt[Bt],Zt=pt[Mt.materialIndex];Zt&&Zt.visible&&P.push(N,ht,Zt,me,ne.z,Mt,J)}}else pt.visible&&P.push(N,ht,pt,me,ne.z,null,J)}}}let ct=N.children;for(let Et=0,ht=ct.length;Et<ht;Et++)gt(ct[Et],J,me,de)}function et(N,J,me,de){let{opaque:_e,transmissive:ct,transparent:Et}=N;R.setupLightsView(me),Nt===!0&&he.setGlobalState(I.clippingPlanes,me),de&&le.viewport(Ne.copy(de)),_e.length>0&&qn(_e,J,me),ct.length>0&&qn(ct,J,me),Et.length>0&&qn(Et,J,me),le.buffers.depth.setTest(!0),le.buffers.depth.setMask(!0),le.buffers.color.setMask(!0),le.setPolygonOffset(!1)}function Z(N,J,me,de){if((me.isScene===!0?me.overrideMaterial:null)!==null)return;if(R.state.transmissionRenderTarget[de.id]===void 0){let Mt=ot.has("EXT_color_buffer_half_float")||ot.has("EXT_color_buffer_float");R.state.transmissionRenderTarget[de.id]=new vn(1,1,{generateMipmaps:!0,type:Mt?Rn:Jn,minFilter:Bi,samples:Math.max(4,Qe.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:qt.workingColorSpace})}let ct=R.state.transmissionRenderTarget[de.id],Et=de.viewport||Ne;ct.setSize(Et.z*I.transmissionResolutionScale,Et.w*I.transmissionResolutionScale);let ht=I.getRenderTarget(),pt=I.getActiveCubeFace(),Tt=I.getActiveMipmapLevel();I.setRenderTarget(ct),I.getClearColor(Q),Ie=I.getClearAlpha(),Ie<1&&I.setClearColor(16777215,.5),I.clear(),Be&&W.render(me);let Bt=I.toneMapping;I.toneMapping=os;let jt=de.viewport;if(de.viewport!==void 0&&(de.viewport=void 0),R.setupLightsView(de),Nt===!0&&he.setGlobalState(I.clippingPlanes,de),qn(N,me,de),Re.updateMultisampleRenderTarget(ct),Re.updateRenderTargetMipmap(ct),ot.has("WEBGL_multisampled_render_to_texture")===!1){let Mt=!1;for(let Zt=0,Dn=J.length;Zt<Dn;Zt++){let dn=J[Zt],{object:un,geometry:Yn,material:wt,group:Qn}=dn;if(wt.side===wn&&un.layers.test(de.layers)){let Qt=wt.side;wt.side=zn,wt.needsUpdate=!0,Si(un,me,de,Yn,wt,Qn),wt.side=Qt,wt.needsUpdate=!0,Mt=!0}}Mt===!0&&(Re.updateMultisampleRenderTarget(ct),Re.updateRenderTargetMipmap(ct))}I.setRenderTarget(ht,pt,Tt),I.setClearColor(Q,Ie),jt!==void 0&&(de.viewport=jt),I.toneMapping=Bt}function qn(N,J,me){let de=J.isScene===!0?J.overrideMaterial:null;for(let _e=0,ct=N.length;_e<ct;_e++){let Et=N[_e],{object:ht,geometry:pt,group:Tt}=Et,Bt=Et.material;Bt.allowOverride===!0&&de!==null&&(Bt=de),ht.layers.test(me.layers)&&Si(ht,J,me,pt,Bt,Tt)}}function Si(N,J,me,de,_e,ct){V!==null&&_e.isNodeMaterial&&V.setObject(N,_e),N.onBeforeRender(I,J,me,de,_e,ct),N.modelViewMatrix.multiplyMatrices(me.matrixWorldInverse,N.matrixWorld),N.normalMatrix.getNormalMatrix(N.modelViewMatrix),_e.onBeforeRender(I,J,me,de,N,ct),_e.transparent===!0&&_e.side===wn&&_e.forceSinglePass===!1?(_e.side=zn,_e.needsUpdate=!0,I.renderBufferDirect(me,J,de,_e,N,ct),_e.side=Fi,_e.needsUpdate=!0,I.renderBufferDirect(me,J,de,_e,N,ct),_e.side=wn):I.renderBufferDirect(me,J,de,_e,N,ct),N.onAfterRender(I,J,me,de,_e,ct)}function Dl(N){let J=0;for(let me of N)me.texture!==null&&J++;return J}function Di(N,J,me){J.isScene!==!0&&(J=Pe);let de=Ge.get(N),_e=R.state.lights,ct=R.state.shadowsArray,Et=_e.state.version,ht=ae.getParameters(N,_e.state,ct,J,me,R.state.lightProbeGridArray),pt=ae.getProgramCacheKey(ht),Tt=de.programs;de.environment=N.isMeshStandardMaterial||N.isMeshLambertMaterial||N.isMeshPhongMaterial?J.environment:null,de.fog=J.fog;let Bt=N.isMeshStandardMaterial||N.isMeshLambertMaterial&&!N.envMap||N.isMeshPhongMaterial&&!N.envMap;de.envMap=U.get(N.envMap||de.environment,Bt),de.envMapRotation=de.environment!==null&&N.envMap===null?J.environmentRotation:N.envMapRotation,Tt===void 0&&(N.addEventListener("dispose",Ut),Tt=new Map,de.programs=Tt,de.programVariants=new Map);let jt=Tt.get(pt);if(jt!==void 0){if(de.currentProgram===jt&&de.lightsStateVersion===Et)return Nl(N,ht),jt}else ht.uniforms=ae.getUniforms(N),V!==null&&N.isNodeMaterial&&V.build(N,me,ht),N.onBeforeCompile(ht,I),jt=ae.acquireProgram(ht,pt),Tt.set(pt,jt),de.uniforms=ht.uniforms;let Mt=de.uniforms;return(!N.isShaderMaterial&&!N.isRawShaderMaterial||N.clipping===!0)&&(Mt.clippingPlanes=he.uniform),Nl(N,ht),de.needsLights=Ul(N),de.lightsStateVersion=Et,de.needsLights&&(Mt.ambientLightColor.value=_e.state.ambient,Mt.lightProbe.value=_e.state.probe,Mt.sunLights.value=_e.state.sun,Mt.sunLightShadows.value=_e.state.sunShadow,Mt.directionalLights.value=_e.state.directional,Mt.directionalLightShadows.value=_e.state.directionalShadow,Mt.spotLights.value=_e.state.spot,Mt.spotLightShadows.value=_e.state.spotShadow,Mt.rectAreaLights.value=_e.state.rectArea,Mt.ltc_1.value=_e.state.rectAreaLTC1,Mt.ltc_2.value=_e.state.rectAreaLTC2,Mt.pointLights.value=_e.state.point,Mt.pointLightShadows.value=_e.state.pointShadow,Mt.hemisphereLights.value=_e.state.hemi,Mt.sunShadowMatrix.value=_e.state.sunShadowMatrix,Mt.sunShadowCascade.value=_e.state.sunShadowCascade,Mt.directionalShadowMatrix.value=_e.state.directionalShadowMatrix,Mt.spotLightMatrix.value=_e.state.spotLightMatrix,Mt.spotLightMap.value=_e.state.spotLightMap,Mt.pointShadowMatrix.value=_e.state.pointShadowMatrix),de.numLightProbeGrids=Dl(R.state.lightProbeGridArray),de.currentProgram=jt,de.uniformsList=null,jt}function Br(N,J,me,de,_e){let ct=Ge.get(N),Et=ct.currentProgram.id+","+de+","+_e,ht=ct.programVariants.get(Et);return ht===void 0?(ht=Di(N,J,me),ct.programVariants.set(Et,ht)):(ct.currentProgram=ht,ct.uniformsList=null,ct.outputColorSpace=de,ct.toneMapping=_e),ht}function Ll(N){if(N.uniformsList===null){let J=N.currentProgram.getUniforms();N.uniformsList=Vo.seqWithValue(J.seq,N.uniforms)}return N.uniformsList}function Nl(N,J){let me=Ge.get(N);me.outputColorSpace=J.outputColorSpace,me.batching=J.batching,me.batchingColor=J.batchingColor,me.instancing=J.instancing,me.instancingColor=J.instancingColor,me.instancingMorph=J.instancingMorph,me.skinning=J.skinning,me.morphTargets=J.morphTargets,me.morphNormals=J.morphNormals,me.morphColors=J.morphColors,me.morphTargetsCount=J.morphTargetsCount,me.numClippingPlanes=J.numClippingPlanes,me.numIntersection=J.numClipIntersection,me.vertexAlphas=J.vertexAlphas,me.vertexTangents=J.vertexTangents,me.toneMapping=J.toneMapping}function _u(N,J,me,de,_e){J.isScene!==!0&&(J=Pe),Re.resetTextureUnits();let ct=J.fog,Et=de.isMeshStandardMaterial||de.isMeshLambertMaterial||de.isMeshPhongMaterial?J.environment:null,ht=Se===null?I.outputColorSpace:Se.isXRRenderTarget===!0?Se.texture.colorSpace:qt.workingColorSpace,pt=de.isMeshStandardMaterial||de.isMeshLambertMaterial&&!de.envMap||de.isMeshPhongMaterial&&!de.envMap,Tt=U.get(de.envMap||Et,pt),Bt=de.vertexColors===!0&&!!me.attributes.color&&me.attributes.color.itemSize===4,jt=!!me.attributes.tangent&&(!!de.normalMap||de.anisotropy>0),Mt=!!me.morphAttributes.position,Zt=!!me.morphAttributes.normal,Dn=!!me.morphAttributes.color,dn=os;de.toneMapped&&(Se===null||Se.isXRRenderTarget===!0)&&(dn=I.toneMapping);let un=me.morphAttributes.position||me.morphAttributes.normal||me.morphAttributes.color,Yn=un!==void 0?un.length:0,wt=Ge.get(de),Qn=R.state.lights;if(Nt===!0&&(kt===!0||N!==ge)){let xn=N===ge&&de.id===Y;he.setState(de,N,xn)}let Qt=!1,es=!1;de.version===wt.__version?wt.needsLights&&wt.lightsStateVersion!==Qn.state.version||_e.isBatchedMesh&&wt.batching===!1||!_e.isBatchedMesh&&wt.batching===!0||_e.isBatchedMesh&&wt.batchingColor===!0&&_e._colorsTexture===null||_e.isBatchedMesh&&wt.batchingColor===!1&&_e._colorsTexture!==null||_e.isInstancedMesh&&wt.instancing===!1||!_e.isInstancedMesh&&wt.instancing===!0||_e.isSkinnedMesh&&wt.skinning===!1||!_e.isSkinnedMesh&&wt.skinning===!0||_e.isInstancedMesh&&wt.instancingColor===!0&&_e.instanceColor===null||_e.isInstancedMesh&&wt.instancingColor===!1&&_e.instanceColor!==null||_e.isInstancedMesh&&wt.instancingMorph===!0&&_e.morphTexture===null||_e.isInstancedMesh&&wt.instancingMorph===!1&&_e.morphTexture!==null||wt.envMap!==Tt||de.fog===!0&&wt.fog!==ct||wt.numClippingPlanes!==void 0&&(wt.numClippingPlanes!==he.numPlanes||wt.numIntersection!==he.numIntersection)||wt.vertexAlphas!==Bt||wt.vertexTangents!==jt||wt.morphTargets!==Mt||wt.morphNormals!==Zt||wt.morphColors!==Dn||wt.morphTargetsCount!==Yn||wt.numLightProbeGrids!==Dl(R.state.lightProbeGridArray)?Qt=!0:(wt.outputColorSpace!==ht||wt.toneMapping!==dn)&&(es=!0):(Qt=!0,wt.__version=de.version);let Kn=wt.currentProgram;(Qt===!0||es===!0)&&(Kn=es===!0?Br(de,J,_e,ht,dn):Di(de,J,_e),V&&de.isNodeMaterial&&V.onUpdateProgram(de,Kn,wt));let ds=!1,Vi=!1,fs=!1,en=Kn.getUniforms(),cn=wt.uniforms;if(le.useProgram(Kn.program)&&(ds=!0,Vi=!0,fs=!0),de.id!==Y&&(Y=de.id,Vi=!0),ds||ge!==N){le.buffers.depth.getReversed()&&N.reversedDepth!==!0&&(N._reversedDepth=!0,N.updateProjectionMatrix()),en.setValue(H,"projectionMatrix",N.projectionMatrix),en.setValue(H,"viewMatrix",N.matrixWorldInverse);let Un=en.map.cameraPosition;Un!==void 0&&Un.setValue(H,yt.setFromMatrixPosition(N.matrixWorld)),Qe.logarithmicDepthBuffer&&en.setValue(H,"logDepthBufFC",2/(Math.log(N.far+1)/Math.LN2)),(de.isMeshPhongMaterial||de.isMeshToonMaterial||de.isMeshLambertMaterial||de.isMeshBasicMaterial||de.isMeshStandardMaterial||de.isShaderMaterial)&&en.setValue(H,"isOrthographic",N.isOrthographicCamera===!0),ge!==N&&(ge=N,Vi=!0,fs=!0)}if(wt.needsLights&&(Qn.state.sunShadowMap.length>0&&en.setValue(H,"sunShadowMap",Qn.state.sunShadowMap,Re),Qn.state.directionalShadowMap.length>0&&en.setValue(H,"directionalShadowMap",Qn.state.directionalShadowMap,Re),Qn.state.spotShadowMap.length>0&&en.setValue(H,"spotShadowMap",Qn.state.spotShadowMap,Re),Qn.state.pointShadowMap.length>0&&en.setValue(H,"pointShadowMap",Qn.state.pointShadowMap,Re)),_e.isSkinnedMesh){en.setOptional(H,_e,"bindMatrix"),en.setOptional(H,_e,"bindMatrixInverse");let xn=_e.skeleton;xn&&(xn.boneTexture===null&&xn.computeBoneTexture(),en.setValue(H,"boneTexture",xn.boneTexture,Re))}_e.isBatchedMesh&&(en.setOptional(H,_e,"batchingTexture"),en.setValue(H,"batchingTexture",_e._matricesTexture,Re),en.setOptional(H,_e,"batchingIdTexture"),en.setValue(H,"batchingIdTexture",_e._indirectTexture,Re),en.setOptional(H,_e,"batchingColorTexture"),_e._colorsTexture!==null&&en.setValue(H,"batchingColorTexture",_e._colorsTexture,Re));let Ei=me.morphAttributes;if((Ei.position!==void 0||Ei.normal!==void 0||Ei.color!==void 0)&&fe.update(_e,me,Kn),(Vi||wt.receiveShadow!==_e.receiveShadow)&&(wt.receiveShadow=_e.receiveShadow,en.setValue(H,"receiveShadow",_e.receiveShadow)),(de.isMeshStandardMaterial||de.isMeshLambertMaterial||de.isMeshPhongMaterial)&&de.envMap===null&&J.environment!==null&&(cn.envMapIntensity.value=J.environmentIntensity),cn.dfgLUT!==void 0&&(cn.dfgLUT.value=qM()),Vi){if(en.setValue(H,"toneMappingExposure",I.toneMappingExposure),wt.needsLights&&yu(cn,fs),ct&&de.fog===!0&&be.refreshFogUniforms(cn,ct),be.refreshMaterialUniforms(cn,de,De,st,R.state.transmissionRenderTarget[N.id]),wt.needsLights&&wt.numLightProbeGrids>0){let xn=M,Un=0;for(let Wi of R.state.lightProbeGridArray)Wi.texture!==null&&(xn.textures[Un]=Wi.texture,xn.min[Un]=Wi.boundingBox.min,xn.max[Un]=Wi.boundingBox.max,xn.resolution[Un]=Wi.resolution,Un++);for(let Wi in xn)xn[Wi].length=Un;cn.probesSH.value=xn.textures,cn.probesMin.value=xn.min,cn.probesMax.value=xn.max,cn.probesResolution.value=xn.resolution}Vo.upload(H,Ll(wt),cn,Re)}if(de.isShaderMaterial&&de.uniformsNeedUpdate===!0&&(Vo.upload(H,Ll(wt),cn,Re),de.uniformsNeedUpdate=!1),de.isSpriteMaterial&&en.setValue(H,"center",_e.center),en.setValue(H,"modelViewMatrix",_e.modelViewMatrix),en.setValue(H,"normalMatrix",_e.normalMatrix),en.setValue(H,"modelMatrix",_e.matrixWorld),de.uniformsGroups!==void 0){let xn=de.uniformsGroups;for(let Un=0,Wi=xn.length;Un<Wi;Un++){let Ol=xn[Un];lt.update(Ol,Kn),lt.bind(Ol,Kn)}}return Kn}function yu(N,J){N.ambientLightColor.needsUpdate=J,N.lightProbe.needsUpdate=J,N.sunLights.needsUpdate=J,N.sunLightShadows.needsUpdate=J,N.directionalLights.needsUpdate=J,N.directionalLightShadows.needsUpdate=J,N.pointLights.needsUpdate=J,N.pointLightShadows.needsUpdate=J,N.spotLights.needsUpdate=J,N.spotLightShadows.needsUpdate=J,N.rectAreaLights.needsUpdate=J,N.hemisphereLights.needsUpdate=J}function Ul(N){return N.isMeshLambertMaterial||N.isMeshToonMaterial||N.isMeshPhongMaterial||N.isMeshStandardMaterial||N.isShadowMaterial||N.isShaderMaterial&&N.lights===!0}this.getActiveCubeFace=function(){return re},this.getActiveMipmapLevel=function(){return K},this.getRenderTarget=function(){return Se},this.setRenderTargetTextures=function(N,J,me){let de=Ge.get(N);de.__autoAllocateDepthBuffer=N.resolveDepthBuffer===!1,de.__autoAllocateDepthBuffer===!1&&(de.__useRenderToTexture=!1),Ge.get(N.texture).__webglTexture=J,Ge.get(N.depthTexture).__webglTexture=de.__autoAllocateDepthBuffer?void 0:me,de.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(N,J){let me=Ge.get(N);me.__webglFramebuffer=J,me.__useDefaultFramebuffer=J===void 0},this.setRenderTarget=function(N,J=0,me=0){Se=N,re=J,K=me;let de=null,_e=!1,ct=!1;if(N){let ht=Ge.get(N);if(ht.__useDefaultFramebuffer!==void 0){le.bindFramebuffer(H.FRAMEBUFFER,ht.__webglFramebuffer),Ne.copy(N.viewport),Ze.copy(N.scissor),dt=N.scissorTest,le.viewport(Ne),le.scissor(Ze),le.setScissorTest(dt),Y=-1;return}else if(ht.__webglFramebuffer===void 0)Re.setupRenderTarget(N);else if(ht.__hasExternalTextures)Re.rebindTextures(N,Ge.get(N.texture).__webglTexture,Ge.get(N.depthTexture).__webglTexture);else if(N.depthBuffer){let Bt=N.depthTexture;if(ht.__boundDepthTexture!==Bt){if(Bt!==null&&Ge.has(Bt)&&(N.width!==Bt.image.width||N.height!==Bt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Re.setupDepthRenderbuffer(N)}}let pt=N.texture;(pt.isData3DTexture||pt.isDataArrayTexture||pt.isCompressedArrayTexture)&&(ct=!0);let Tt=Ge.get(N).__webglFramebuffer;N.isWebGLCubeRenderTarget?(Array.isArray(Tt[J])?de=Tt[J][me]:de=Tt[J],_e=!0):N.samples>0&&Re.useMultisampledRTT(N)===!1?de=Ge.get(N).__webglMultisampledFramebuffer:Array.isArray(Tt)?de=Tt[me]:de=Tt,Ne.copy(N.viewport),Ze.copy(N.scissor),dt=N.scissorTest}else Ne.copy(Ee).multiplyScalar(De).floor(),Ze.copy(Ue).multiplyScalar(De).floor(),dt=nt;if(me!==0&&(de=X),le.bindFramebuffer(H.FRAMEBUFFER,de)&&le.drawBuffers(N,de),le.viewport(Ne),le.scissor(Ze),le.setScissorTest(dt),_e){let ht=Ge.get(N.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_CUBE_MAP_POSITIVE_X+J,ht.__webglTexture,me)}else if(ct){let ht=J;for(let pt=0;pt<N.textures.length;pt++){let Tt=Ge.get(N.textures[pt]);H.framebufferTextureLayer(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0+pt,Tt.__webglTexture,me,ht)}}else if(N!==null&&me!==0){let ht=Ge.get(N.texture);H.framebufferTexture2D(H.FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,ht.__webglTexture,me)}Y=-1};function zr(N){let J=Ge.get(N);return(J.__readFormat!==N.format||J.__readType!==N.type)&&(J.__readFormat=N.format,J.__readType=N.type,J.__formatReadable=Qe.textureFormatReadable(N.format),J.__typeReadable=Qe.textureTypeReadable(N.type)),J}this.readRenderTargetPixels=function(N,J,me,de,_e,ct,Et,ht=0){if(!(N&&N.isWebGLRenderTarget)){Ht("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let pt=Ge.get(N).__webglFramebuffer;if(N.isWebGLCubeRenderTarget&&Et!==void 0&&(pt=pt[Et],Array.isArray(pt)&&(pt=pt[0])),pt){le.bindFramebuffer(H.FRAMEBUFFER,pt);try{let Tt=N.textures[ht],Bt=Tt.format,jt=Tt.type;N.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+ht);let Mt=zr(Tt);if(Mt.__formatReadable===!1){Ht("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(Mt.__typeReadable===!1){Ht("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}J>=0&&J<=N.width-de&&me>=0&&me<=N.height-_e&&H.readPixels(J,me,de,_e,Me.convert(Bt),Me.convert(jt),ct)}finally{let Tt=Se!==null?Ge.get(Se).__webglFramebuffer:null;le.bindFramebuffer(H.FRAMEBUFFER,Tt)}}},this.readRenderTargetPixelsAsync=async function(N,J,me,de,_e,ct,Et,ht=0){if(!(N&&N.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let pt=Ge.get(N).__webglFramebuffer;if(N.isWebGLCubeRenderTarget&&Et!==void 0&&(pt=pt[Et],Array.isArray(pt)&&(pt=pt[0])),pt)if(J>=0&&J<=N.width-de&&me>=0&&me<=N.height-_e){le.bindFramebuffer(H.FRAMEBUFFER,pt);let Tt=N.textures[ht],Bt=Tt.format,jt=Tt.type;N.textures.length>1&&H.readBuffer(H.COLOR_ATTACHMENT0+ht);let Mt=zr(Tt);if(Mt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(Mt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Zt=H.createBuffer();H.bindBuffer(H.PIXEL_PACK_BUFFER,Zt),H.bufferData(H.PIXEL_PACK_BUFFER,ct.byteLength,H.STREAM_READ),H.readPixels(J,me,de,_e,Me.convert(Bt),Me.convert(jt),0),H.bindBuffer(H.PIXEL_PACK_BUFFER,null);let Dn=Se!==null?Ge.get(Se).__webglFramebuffer:null;le.bindFramebuffer(H.FRAMEBUFFER,Dn);let dn=H.fenceSync(H.SYNC_GPU_COMMANDS_COMPLETE,0);return H.flush(),await em(H,dn,4),H.bindBuffer(H.PIXEL_PACK_BUFFER,Zt),H.getBufferSubData(H.PIXEL_PACK_BUFFER,0,ct),H.bindBuffer(H.PIXEL_PACK_BUFFER,null),H.deleteBuffer(Zt),H.deleteSync(dn),ct}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(N,J=null,me=0){let de=Math.pow(2,-me),_e=Math.floor(N.image.width*de),ct=Math.floor(N.image.height*de),Et=J!==null?J.x:0,ht=J!==null?J.y:0;Re.setTexture2D(N,0),H.copyTexSubImage2D(H.TEXTURE_2D,me,0,0,Et,ht,_e,ct),le.unbindTexture()},this.copyTextureToTexture=function(N,J,me=null,de=null,_e=0,ct=0){let Et,ht,pt,Tt,Bt,jt,Mt,Zt,Dn,dn=N.isCompressedTexture?N.mipmaps[ct]:N.image;if(me!==null)Et=me.max.x-me.min.x,ht=me.max.y-me.min.y,pt=me.isBox3?me.max.z-me.min.z:1,Tt=me.min.x,Bt=me.min.y,jt=me.isBox3?me.min.z:0;else{let en=Math.pow(2,-_e);Et=Math.floor(dn.width*en),ht=Math.floor(dn.height*en),N.isDataArrayTexture?pt=dn.depth:N.isData3DTexture?pt=Math.floor(dn.depth*en):pt=1,Tt=0,Bt=0,jt=0}de!==null?(Mt=de.x,Zt=de.y,Dn=de.z):(Mt=0,Zt=0,Dn=0);let un=Me.convert(J.format),Yn=Me.convert(J.type),wt;J.isData3DTexture?(Re.setTexture3D(J,0),wt=H.TEXTURE_3D):J.isDataArrayTexture||J.isCompressedArrayTexture?(Re.setTexture2DArray(J,0),wt=H.TEXTURE_2D_ARRAY):(Re.setTexture2D(J,0),wt=H.TEXTURE_2D),le.activeTexture(H.TEXTURE0),le.pixelStorei(H.UNPACK_FLIP_Y_WEBGL,J.flipY),le.pixelStorei(H.UNPACK_PREMULTIPLY_ALPHA_WEBGL,J.premultiplyAlpha),le.pixelStorei(H.UNPACK_ALIGNMENT,J.unpackAlignment);let Qn=le.getParameter(H.UNPACK_ROW_LENGTH),Qt=le.getParameter(H.UNPACK_IMAGE_HEIGHT),es=le.getParameter(H.UNPACK_SKIP_PIXELS),Kn=le.getParameter(H.UNPACK_SKIP_ROWS),ds=le.getParameter(H.UNPACK_SKIP_IMAGES);le.pixelStorei(H.UNPACK_ROW_LENGTH,dn.width),le.pixelStorei(H.UNPACK_IMAGE_HEIGHT,dn.height),le.pixelStorei(H.UNPACK_SKIP_PIXELS,Tt),le.pixelStorei(H.UNPACK_SKIP_ROWS,Bt),le.pixelStorei(H.UNPACK_SKIP_IMAGES,jt);let Vi=N.isDataArrayTexture||N.isData3DTexture,fs=J.isDataArrayTexture||J.isData3DTexture;if(N.isDepthTexture){let en=Ge.get(N),cn=Ge.get(J),Ei=Ge.get(en.__renderTarget),xn=Ge.get(cn.__renderTarget);le.bindFramebuffer(H.READ_FRAMEBUFFER,Ei.__webglFramebuffer),le.bindFramebuffer(H.DRAW_FRAMEBUFFER,xn.__webglFramebuffer);for(let Un=0;Un<pt;Un++)Vi&&(H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Ge.get(N).__webglTexture,_e,jt+Un),H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,Ge.get(J).__webglTexture,ct,Dn+Un)),H.blitFramebuffer(Tt,Bt,Tt+Et,Bt+ht,Mt,Zt,Mt+Et,Zt+ht,H.DEPTH_BUFFER_BIT,H.NEAREST);le.bindFramebuffer(H.READ_FRAMEBUFFER,null),le.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else if(_e!==0||N.isRenderTargetTexture||Ge.has(N)){let en=Ge.get(N),cn=Ge.get(J);le.bindFramebuffer(H.READ_FRAMEBUFFER,k),le.bindFramebuffer(H.DRAW_FRAMEBUFFER,oe);for(let Ei=0;Ei<pt;Ei++)Vi?H.framebufferTextureLayer(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,en.__webglTexture,_e,jt+Ei):H.framebufferTexture2D(H.READ_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,en.__webglTexture,_e),fs?H.framebufferTextureLayer(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,cn.__webglTexture,ct,Dn+Ei):H.framebufferTexture2D(H.DRAW_FRAMEBUFFER,H.COLOR_ATTACHMENT0,H.TEXTURE_2D,cn.__webglTexture,ct),_e!==0?H.blitFramebuffer(Tt,Bt,Tt+Et,Bt+ht,Mt,Zt,Mt+Et,Zt+ht,H.COLOR_BUFFER_BIT,H.NEAREST):fs?H.copyTexSubImage3D(wt,ct,Mt,Zt,Dn+Ei,Tt,Bt,Et,ht):H.copyTexSubImage2D(wt,ct,Mt,Zt,Tt,Bt,Et,ht);le.bindFramebuffer(H.READ_FRAMEBUFFER,null),le.bindFramebuffer(H.DRAW_FRAMEBUFFER,null)}else fs?N.isDataTexture||N.isData3DTexture?H.texSubImage3D(wt,ct,Mt,Zt,Dn,Et,ht,pt,un,Yn,dn.data):J.isCompressedArrayTexture?H.compressedTexSubImage3D(wt,ct,Mt,Zt,Dn,Et,ht,pt,un,dn.data):H.texSubImage3D(wt,ct,Mt,Zt,Dn,Et,ht,pt,un,Yn,dn):N.isDataTexture?H.texSubImage2D(H.TEXTURE_2D,ct,Mt,Zt,Et,ht,un,Yn,dn.data):N.isCompressedTexture?H.compressedTexSubImage2D(H.TEXTURE_2D,ct,Mt,Zt,dn.width,dn.height,un,dn.data):H.texSubImage2D(H.TEXTURE_2D,ct,Mt,Zt,Et,ht,un,Yn,dn);le.pixelStorei(H.UNPACK_ROW_LENGTH,Qn),le.pixelStorei(H.UNPACK_IMAGE_HEIGHT,Qt),le.pixelStorei(H.UNPACK_SKIP_PIXELS,es),le.pixelStorei(H.UNPACK_SKIP_ROWS,Kn),le.pixelStorei(H.UNPACK_SKIP_IMAGES,ds),ct===0&&J.generateMipmaps===!0&&J.mipmapsAutoUpdate===!0&&H.generateMipmap(wt),le.unbindTexture()},this.initRenderTarget=function(N){Ge.get(N).__webglFramebuffer===void 0&&Re.setupRenderTarget(N)},this.initTexture=function(N){N.isCubeTexture?Re.setTextureCube(N,0):N.isData3DTexture?Re.setTexture3D(N,0):N.isDataArrayTexture||N.isCompressedArrayTexture?Re.setTexture2DArray(N,0):Re.setTexture2D(N,0),le.unbindTexture()},this.resetState=function(){re=0,K=0,Se=null,le.reset(),Le.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ni}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=qt._getDrawingBufferColorSpace(e),t.unpackColorSpace=qt._getUnpackColorSpace()}};var Gm={type:"change"},tf={type:"start"},Wm={type:"end"},qh=new is,Vm=new li,YM=Math.cos(70*Cn.DEG2RAD),Wn=new O,Mi=2*Math.PI,ln={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},ef=1e-6,Yh=class extends el{constructor(e,t=null){super(e,t),this.state=ln.NONE,this.target=new O,this.cursor=new O,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:Zs.ROTATE,MIDDLE:Zs.DOLLY,RIGHT:Zs.PAN},this.touches={ONE:Js.ROTATE,TWO:Js.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new O,this._lastQuaternion=new _n,this._lastTargetPosition=new O,this._quat=new _n().setFromUnitVectors(e.up,new O(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new No,this._sphericalDelta=new No,this._scale=1,this._panOffset=new O,this._rotateStart=new Ae,this._rotateEnd=new Ae,this._rotateDelta=new Ae,this._panStart=new Ae,this._panEnd=new Ae,this._panDelta=new Ae,this._dollyStart=new Ae,this._dollyEnd=new Ae,this._dollyDelta=new Ae,this._dollyDirection=new O,this._mouse=new Ae,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=jM.bind(this),this._onPointerDown=KM.bind(this),this._onPointerUp=$M.bind(this),this._onContextMenu=iS.bind(this),this._onMouseWheel=QM.bind(this),this._onKeyDown=eS.bind(this),this._onTouchStart=tS.bind(this),this._onTouchMove=nS.bind(this),this._onMouseDown=ZM.bind(this),this._onMouseMove=JM.bind(this),this._interceptControlDown=sS.bind(this),this._interceptControlUp=rS.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=ln.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Gm),this.update(),this.state=ln.NONE}pan(e,t){this._pan(e,t),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let t=this.object.position;Wn.copy(t).sub(this.target),Wn.applyQuaternion(this._quat),this._spherical.setFromVector3(Wn),this.autoRotate&&this.state===ln.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let n=this.minAzimuthAngle,i=this.maxAzimuthAngle;isFinite(n)&&isFinite(i)&&(n<-Math.PI?n+=Mi:n>Math.PI&&(n-=Mi),i<-Math.PI?i+=Mi:i>Math.PI&&(i-=Mi),n<=i?this._spherical.theta=Math.max(n,Math.min(i,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(n+i)/2?Math.max(n,this._spherical.theta):Math.min(i,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let r=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let o=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),r=o!=this._spherical.radius}if(Wn.setFromSpherical(this._spherical),Wn.applyQuaternion(this._quatInverse),t.copy(this.target).add(Wn),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let o=null;if(this.object.isPerspectiveCamera){let a=Wn.length();o=this._clampDistance(a*this._scale);let l=a-o;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),r=!!l}else if(this.object.isOrthographicCamera){let a=new O(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),r=l!==this.object.zoom;let c=new O(this._mouse.x,this._mouse.y,0);c.unproject(this.object),this.object.position.sub(c).add(a),this.object.updateMatrixWorld(),o=Wn.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;o!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(o).add(this.object.position):(qh.origin.copy(this.object.position),qh.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(qh.direction))<YM?this.object.lookAt(this.target):(Vm.setFromNormalAndCoplanarPoint(this.object.up,this.target),qh.intersectPlane(Vm,this.target))))}else if(this.object.isOrthographicCamera){let o=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),o!==this.object.zoom&&(this.object.updateProjectionMatrix(),r=!0)}return this._scale=1,this._performCursorZoom=!1,r||this._lastPosition.distanceToSquared(this.object.position)>ef||8*(1-this._lastQuaternion.dot(this.object.quaternion))>ef||this._lastTargetPosition.distanceToSquared(this.target)>ef?(this.dispatchEvent(Gm),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Mi/60*this.autoRotateSpeed*e:Mi/60/60*this.autoRotateSpeed}_getZoomScale(e){let t=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*t)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,t){Wn.setFromMatrixColumn(t,0),Wn.multiplyScalar(-e),this._panOffset.add(Wn)}_panUp(e,t){this.screenSpacePanning===!0?Wn.setFromMatrixColumn(t,1):(Wn.setFromMatrixColumn(t,0),Wn.crossVectors(this.object.up,Wn)),Wn.multiplyScalar(e),this._panOffset.add(Wn)}_pan(e,t){let n=this.domElement;if(this.object.isPerspectiveCamera){let i=this.object.position;Wn.copy(i).sub(this.target);let r=Wn.length();r*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*r/n.clientHeight,this.object.matrix),this._panUp(2*t*r/n.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/n.clientWidth,this.object.matrix),this._panUp(t*(this.object.top-this.object.bottom)/this.object.zoom/n.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,t){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let n=this.domElement.getBoundingClientRect(),i=e-n.left,r=t-n.top,o=n.width,a=n.height;this._mouse.x=i/o*2-1,this._mouse.y=-(r/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Mi*this._rotateDelta.x/t.clientHeight),this._rotateUp(Mi*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let t=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Mi*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),t=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Mi*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),t=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Mi*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),t=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Mi*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),t=!0;break}t&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),i=.5*(e.pageY+t.y);this._rotateStart.set(n,i)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),i=.5*(e.pageY+t.y);this._panStart.set(n,i)}}_handleTouchStartDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,i=e.pageY-t.y,r=Math.sqrt(n*n+i*i);this._dollyStart.set(0,r)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),i=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateEnd.set(i,r)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let t=this.domElement;this._rotateLeft(Mi*this._rotateDelta.x/t.clientHeight),this._rotateUp(Mi*this._rotateDelta.y/t.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let t=this._getSecondPointerPosition(e),n=.5*(e.pageX+t.x),i=.5*(e.pageY+t.y);this._panEnd.set(n,i)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let t=this._getSecondPointerPosition(e),n=e.pageX-t.x,i=e.pageY-t.y,r=Math.sqrt(n*n+i*i);this._dollyEnd.set(0,r),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let o=(e.pageX+t.x)*.5,a=(e.pageY+t.y)*.5;this._updateZoomParameters(o,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId){this._pointers.splice(t,1);return}}_isTrackingPointer(e){for(let t=0;t<this._pointers.length;t++)if(this._pointers[t]==e.pointerId)return!0;return!1}_trackPointer(e){let t=this._pointerPositions[e.pointerId];t===void 0&&(t=new Ae,this._pointerPositions[e.pointerId]=t),t.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let t=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[t]}_customWheelEvent(e){let t=e.deltaMode,n={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(t){case 1:n.deltaY*=16;break;case 2:n.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(n.deltaY*=10),n}};function KM(s){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(s.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(s)&&(this._addPointer(s),s.pointerType==="touch"?this._onTouchStart(s):this._onMouseDown(s),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function jM(s){this.enabled!==!1&&(s.pointerType==="touch"?this._onTouchMove(s):this._onMouseMove(s))}function $M(s){switch(this._removePointer(s),this._pointers.length){case 0:this.domElement.releasePointerCapture(s.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Wm),this.state=ln.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],t=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:t.x,pageY:t.y});break}}function ZM(s){let e;switch(s.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case Zs.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(s),this.state=ln.DOLLY;break;case Zs.ROTATE:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=ln.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=ln.ROTATE}break;case Zs.PAN:if(s.ctrlKey||s.metaKey||s.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(s),this.state=ln.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(s),this.state=ln.PAN}break;default:this.state=ln.NONE}this.state!==ln.NONE&&this.dispatchEvent(tf)}function JM(s){switch(this.state){case ln.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(s);break;case ln.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(s);break;case ln.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(s);break}}function QM(s){this.enabled===!1||this.enableZoom===!1||this.state!==ln.NONE||(s.preventDefault(),this.dispatchEvent(tf),this._handleMouseWheel(this._customWheelEvent(s)),this.dispatchEvent(Wm))}function eS(s){this.enabled!==!1&&this._handleKeyDown(s)}function tS(s){switch(this._trackPointer(s),this._pointers.length){case 1:switch(this.touches.ONE){case Js.ROTATE:if(this.enableRotate===!1){this.state=ln.NONE;break}this._handleTouchStartRotate(s),this.state=ln.TOUCH_ROTATE;break;case Js.PAN:if(this.enablePan===!1){this.state=ln.NONE;break}this._handleTouchStartPan(s),this.state=ln.TOUCH_PAN;break;default:this.state=ln.NONE}break;case 2:switch(this.touches.TWO){case Js.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(s),this.state=ln.TOUCH_DOLLY_PAN;break;case Js.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(s),this.state=ln.TOUCH_DOLLY_ROTATE;break;default:this.state=ln.NONE}break;default:this.state=ln.NONE}this.state!==ln.NONE&&this.dispatchEvent(tf)}function nS(s){switch(this._trackPointer(s),this.state){case ln.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(s),this.update();break;case ln.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(s),this.update();break;case ln.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(s),this.update();break;case ln.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(s),this.update();break;default:this.state=ln.NONE}}function iS(s){this.enabled!==!1&&s.preventDefault()}function sS(s){s.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function rS(s){s.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function nf(s,e=[]){return e.find(t=>t.id===s.id)||e.find(t=>t.kind===s.kind&&t.x===s.x&&t.y===s.y)}function sf(s,e,t){return e>=s.x&&t>=s.y&&e<s.x+(s.width||1)&&t<s.y+(s.depth||1)}var oS=20,vl=36,aS=1800,Xm=new Set(["rotting_fist","dreadful_glare","necrotic","draining_swipe","healing_word","slash","arrow","firebolt","magic_missile","heal","generic","sorcerous_burst","life_drain","turn_undead","sacred_flame","guiding_bolt","divine_spark","cure_wounds","preserve_life","burning_hands","thunderwave","shatter","acid_splash","dragons_breath","chromatic_orb","ray_of_frost","scorching_ray","spiritual_weapon","buff","command","undead","touch","faerie_fire","see_invisibility","vicious_mockery","starry_wisp","poison_spray","ray_of_sickness","cutting_words"]),of=new Set(["rotting_fist","dreadful_glare","necrotic","draining_swipe","healing_word","generic","life_drain","turn_undead","sacred_flame","guiding_bolt","divine_spark","cure_wounds","preserve_life","burning_hands","thunderwave","shatter","acid_splash","dragons_breath","chromatic_orb","ray_of_frost","scorching_ray","spiritual_weapon","buff","command","undead","touch","faerie_fire","see_invisibility","vicious_mockery","starry_wisp","poison_spray","ray_of_sickness","cutting_words"]),lS=new Set(["scorching_ray","ray_of_frost","chromatic_orb","dragons_breath","acid_splash","shatter","thunderwave","burning_hands","divine_spark","guiding_bolt","sacred_flame","generic","sorcerous_burst","vicious_mockery","starry_wisp","poison_spray","ray_of_sickness"]),qm=new Set(["dragons_breath","acid_splash","shatter","thunderwave","burning_hands","preserve_life","turn_undead","magic_missile","scorching_ray","faerie_fire"]),Kh={fireball_burst:"#ff8b38",lightning:"#a8d7ff",ice_knife:"#8fe8ff",entangle:"#79d89e",fog_cloud:"#c4dfec",sleep:"#b2a1ff",lands_aid:"#b884eb",steam:"#c9ebe9",teleport:"#8bd5ff",wild_shape:"#e5c783"};for(let s of Object.keys(Kh))Xm.add(s),of.add(s),qm.add(s);var hn={},cS={slash:"#fff0c1",arrow:"#f4dcb0",firebolt:"#ff842e",magic_missile:"#80eeff",heal:"#86f3ac",generic:"#e8e0c8",rotting_fist:"#d8b46a",dreadful_glare:"#ffbe3d",sorcerous_burst:"#c9a0ff",life_drain:"#9be07a",turn_undead:"#ffe9a0",touch:"#ffffff",necrotic:"#7d3fb8",draining_swipe:"#c9b8e8",undead:"#9bbf5a",command:"#e8d9a8",buff:"#ffffff",spiritual_weapon:"#bfe0ff",scorching_ray:"#ff842e",ray_of_frost:"#9fdcff",chromatic_orb:"#c9a0ff",dragons_breath:"#ff9a3c",acid_splash:"#b6f06a",shatter:"#c7b6ff",thunderwave:"#c7b6ff",burning_hands:"#ff842e",preserve_life:"#ffe7a3",healing_word:"#c9ffd9",cure_wounds:"#bfffd0",divine_spark:"#ffe9a0",guiding_bolt:"#fff2a8",sacred_flame:"#fff2a8",faerie_fire:"#cf80ff",see_invisibility:"#8cf5ff",vicious_mockery:"#ff7ec0",starry_wisp:"#fff2a8",poison_spray:"#8fd36a",ray_of_sickness:"#78d957",cutting_words:"#e496ff"},Ym={fire:"#ff842e",cold:"#9fdcff",lightning:"#fff08a",thunder:"#c7b6ff",acid:"#b6f06a",poison:"#8fd36a",necrotic:"#a07cd8",radiant:"#fff2a8",force:"#b9a4ff",psychic:"#ff9fe0",slashing:"#fff0c1",piercing:"#f4dcb0",bludgeoning:"#e8d8c0"},af=new O(0,0,1),bt=Cn.clamp;hn.sacred_flame=s=>{let{group:e,mat:t,mesh:n,geo:i,color:r,target:o,releaseAt:a,impactAt:l}=s,c=new Ke;c.name="sacred-flame-column",e.add(c),c.position.set(o.x,0,o.z);let h=n(c,i.cylinder,t("#fff8d0",.85,!0),0,1.7,0,.12,3.4,.12);h.name="flame-core",n(c,i.cylinder,t(r,.32,!0),0,1.7,0,.3,3.4,.3).name="flame-glow";let u=[];for(let d=0;d<6;d++){let f=d*Math.PI/3,m=n(c,i.cone,t("#ffd877",.7,!0),Math.cos(f)*.2,.45,Math.sin(f)*.2,.09,.8,.09);m.name="flame-petal",m.userData.phase=f,u.push(m)}return(d,{elapsedImpact:f})=>{let m=bt((d-a)/Math.max(1,l-a),0,1);c.visible=d>=a&&f<520,c.position.y=(1-m)*(1-m)*3.4-.05;let y=f>0?1+Math.min(f/120,1)*.8-bt((f-150)/370,0,1)*1.6:1;c.scale.set(Math.max(.05,y),1,Math.max(.05,y)),u.forEach(_=>{_.scale.y=.8+.35*Math.sin(d*.03+_.userData.phase*3)})}};hn.guiding_bolt=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,color:a,releaseAt:l,impactAt:c,impact:h}=s,u=new Ke;u.name="guiding-comet",e.add(u),n(u,i.sphere,t("#ffffff"),0,0,0,.15).name="comet-head",n(u,i.sphere,t(a,.55,!0),0,0,0,.3).name="comet-glow";let d=[];for(let p=0;p<8;p++){let x=n(e,i.sphere,t(p%2?"#ffe9a0":"#fff6cf",.7-p*.07,!0),0,0,0,.13-p*.012);x.name="comet-tail",d.push(x)}let f=new Ke;f.name="guiding-mark",h.add(f);let m=n(f,s.own(new Dt(.42,.03,6,32)),t("#ffd75e",.95,!0),0,-.55,0);m.rotation.x=-Math.PI/2;let y=n(f,s.own(new pn(1)),t("#ffe27a",.95,!0),0,1.05,0,.1,.18,.1),_=p=>{let x=new O().lerpVectors(r,o,bt(p,0,1));return x.y+=Math.sin(bt(p,0,1)*Math.PI)*.35,x};return(p,{elapsedImpact:x})=>{let b=(p-l)/Math.max(1,c-l);u.visible=b>=0&&b<1,u.position.copy(_(b)),u.children[1].scale.setScalar(.3+.05*Math.sin(p*.05)),d.forEach((M,P)=>{M.visible=b>=0&&b<1.15,M.position.copy(_(b-(P+1)*.045))}),m.rotation.z=x*.004,y.rotation.y=x*.006,y.position.y=1.05+.06*Math.sin(x*.008)}};hn.divine_spark=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,direction:a,color:l,event:c,releaseAt:h,impactAt:u,span:d}=s,f=1+bt((2.5-d)/2.5,0,1),y=c.outcome==="heal"?"#9bffb8":l,_=n(e,i.cylinder,t(y,.7,!0),0,0,0,.07,.01,.07);_.name="spark-beam";let p=n(e,i.cylinder,t("#ffffff",.9,!0),0,0,0,.025,.01,.025);p.name="spark-core",_.quaternion.setFromUnitVectors(new O(0,1,0),a),p.quaternion.copy(_.quaternion);let x=new O().crossVectors(a,new O(0,1,0)).normalize(),b=new O().crossVectors(x,a).normalize(),M=[];for(let E=0;E<9;E++){let A=n(e,i.sphere,t(E%2?"#ffffff":y,.9,!0),0,0,0,.055);A.name="spark-helix",A.userData.phase=E/9,M.push(A)}let P=n(e,i.sphere,t(y,.6,!0),r.x,r.y,r.z,.22);P.name="spark-source";let R=new O;return(E,{phase:A})=>{let B=bt((E-h)/Math.max(1,u-h),0,1),I=E>=h;for(let V of[_,p,P])V.visible=I;let G=Math.max(.01,d*B);for(let V of[_,p])V.scale.y=G,V.position.copy(r).addScaledVector(a,G/2);_.scale.x=_.scale.z=.07*f*(1+.25*Math.sin(E*.04))*(1-A*.8),P.scale.setScalar(.22*f*(1+.3*Math.sin(E*.05))*(1-A*.7)),M.forEach(V=>{let X=((E-h)/600+V.userData.phase)%1;V.visible=I&&X*d<=G;let k=X*9+E*.012+V.userData.phase*6,oe=.2*f*Math.sin(Math.PI*X);R.copy(r).addScaledVector(a,X*d).addScaledVector(x,Math.cos(k)*oe).addScaledVector(b,Math.sin(k)*oe),V.position.copy(R)})}};hn.cure_wounds=s=>{let{group:e,mat:t,mesh:n,geo:i,target:r,impactAt:o}=s,a=1+.8*bt((2.5-s.span)/2.5,0,1),l=new Ke;l.name="cure-aura",e.add(l),l.position.set(r.x,0,r.z),n(l,i.cylinder,t("#bfffd0",.28,!0),0,.9,0,.42,1.8,.42).name="cure-pillar";let c=[];for(let h=0;h<3;h++){let u=new Ke;u.name="cure-cross",l.add(u),n(u,i.box,t("#f2ffd8",.95,!0),0,0,0,.14,.04,.04),n(u,i.box,t("#f2ffd8",.95,!0),0,0,0,.04,.14,.04),u.userData.phase=h*2.1,c.push(u)}return h=>{let u=h-o+400;l.visible=u>=0;let d=bt(u/1100,0,1);l.children[0].scale.set(.42*a*(.6+d*.4),1.8*a,.42*a*(.6+d*.4)),c.forEach(f=>{let m=u*.005+f.userData.phase;f.position.set(Math.cos(m)*.38*a,.15+d*1.4*a*((f.userData.phase/2.1+1)/3),Math.sin(m)*.38*a),f.scale.setScalar(a),f.rotation.y=-m})}};hn.healing_word=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,releaseAt:a,impactAt:l,own:c}=s,h=bt((2.5-s.span)/2.5,0,1),u=1+h,d=[];for(let _=0;_<12;_++){let p=n(e,i.sphere,t(_%3?"#c9ffd9":"#ffffff",.9,!0),0,0,0,.06*u);p.name="word-mote",p.userData.phase=_/12,d.push(p)}let f=c(new Dt(1,.025,6,40)),m=[0,1].map(_=>{let p=n(e,f,t("#dfffe8",.8,!0),r.x,r.y,r.z,.2);return p.name="word-ring",p.userData.delay=_*160,p}),y=new O;return _=>{let p=bt((_-a)/Math.max(1,l-a),0,1.2);d.forEach(x=>{let b=bt(p-x.userData.phase*.35,0,1);x.visible=_>=a&&b>0&&b<1,y.lerpVectors(r,o,b),y.y+=Math.sin(b*Math.PI)*(.55+h*.9)+.08*Math.sin(_*.02+x.userData.phase*9),x.position.copy(y)}),m.forEach(x=>{let b=bt((_-a-x.userData.delay)/500,0,1);x.visible=b>0&&b<1,x.rotation.x=Math.PI/2,x.scale.setScalar((.2+b*.8)*u)})}};hn.preserve_life=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,releaseAt:a,impactAt:l,first:c,own:h}=s,u=[];for(let m=0;m<10;m++){let y=n(e,i.sphere,t(m%2?"#ffe7a3":"#fff9e0",.9,!0),0,0,0,.07);y.name="preserve-mote",y.userData.phase=m/10,u.push(y)}let d=null;if(c){d=new Ke,d.name="preserve-seal",e.add(d),d.position.set(r.x,.1,r.z);let m=h(new Dt(1,.03,6,48)),y=n(d,m,t("#ffe7a3",.9,!0),0,0,0);y.rotation.x=-Math.PI/2;let _=n(d,m,t("#fff4cf",.9,!0),0,.01,0,.55,.55,.55);_.rotation.x=-Math.PI/2;for(let p=0;p<6;p++){let x=n(d,i.box,t("#fff4cf",.85,!0),0,.02,0,.03,.01,1.1);x.rotation.y=p*Math.PI/6}}let f=new O;return m=>{let y=bt((m-a)/Math.max(1,l-a),0,1.3);if(d){let _=bt((m-a+150)/900,0,1);d.visible=_>0&&_<1,d.scale.setScalar(1.1+_*1.1),d.rotation.y=m*.004}u.forEach(_=>{let p=bt(y-_.userData.phase*.4,0,1);_.visible=m>=a&&p>0&&p<1,f.lerpVectors(r,o,p),f.y+=Math.sin(p*Math.PI)*.45+.1*Math.sin(m*.015+_.userData.phase*12),_.position.copy(f)})}};function Km(s,e){let{group:t,mat:n,mesh:i,geo:r,source:o,area:a,releaseAt:l}=s;if(!a)return null;let c=a.cells.map(([u,d])=>{let f=new Ke;return f.name=e.name,f.position.set(u,0,d),t.add(f),i(f,r.cone,n(e.edge,.75,!0),0,e.height/2,0,e.width,e.height,e.width),i(f,r.cone,n(e.core,.9,!0),0,e.height*.35,0,e.width*.55,e.height*.7,e.width*.55),{g:f,d:Math.hypot(u-o.x,d-o.z),seed:Math.abs(Math.sin(u*12.9898+d*78.233)*43758.5453)%1}}),h=i(t,r.sphere,n(e.core,.8,!0),o.x,o.y,o.z,.22);return h.name=e.name+"-hand",u=>{for(let d of c){let f=l+d.d*e.speed,m=bt((u-f)/260,0,1),y=bt((u-f-e.burn)/320,0,1);d.g.visible=m>0&&y<1;let _=m*(1-y),p=1+.25*Math.sin(u*.03+d.seed*20);d.g.scale.set(_,_*p,_),d.g.rotation.y=u*.002+d.seed*6}h.visible=u>=l-100&&u<l+450,h.scale.setScalar(.22*(1+.3*Math.sin(u*.06)))}}hn.burning_hands=s=>Km(s,{name:"burning-flame",edge:"#ff8a2a",core:"#ffe27a",height:.95,width:.3,speed:55,burn:300});hn.faerie_fire=s=>{let{group:e,mat:t,mesh:n,geo:i,area:r,releaseAt:o,own:a}=s;if(!r)return null;let l=a(new pn(1)),c=r.cells.map(([h,u],d)=>{let f=n(e,i.box,t(d%2?"#cf80ff":"#80e8ff",0,!0),h,.08,u,.92,.05,.92);f.name="faerie-tile";let m=n(e,l,t(d%2?"#f0c4ff":"#b8f8ff",.9,!0),h,.25,u,.07,.13,.07);return m.name="faerie-mote",{pad:f,mote:m,seed:d*1.37%6.28}});return h=>{let u=bt((h-o)/760,0,1);for(let d of c)d.pad.visible=d.mote.visible=u>0&&u<1,d.pad.material.opacity=Math.sin(u*Math.PI)*.48,d.mote.position.y=.2+u*1.2+.08*Math.sin(h*.02+d.seed),d.mote.rotation.y=h*.008+d.seed}};var jm=(s,e)=>t=>{let{group:n,mat:i,mesh:r,source:o,target:a,releaseAt:l,impactAt:c,own:h}=t,u=h(new Dt(.28,.03,6,28)),d=Array.from({length:e},(_,p)=>{let x=r(n,u,i(p%2?"#ffffff":s,.9,!0),o.x,o.y,o.z,.6);return x.userData.delay=p*90,x}),f=a.clone().sub(o).normalize(),m=new _n().setFromUnitVectors(af,f),y=new O;return _=>{d.forEach(p=>{let x=bt((_-l-p.userData.delay)/Math.max(1,c-l),0,1);p.visible=x>0&&x<1,y.lerpVectors(o,a,x),p.position.copy(y),p.quaternion.copy(m),p.scale.setScalar(.55+x*1.15)})}};hn.vicious_mockery=jm("#ff7ec0",4);hn.cutting_words=jm("#e496ff",3);hn.starry_wisp=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,releaseAt:a,impactAt:l,own:c}=s,h=n(e,c(new pn(1)),t("#fff8c4",.95,!0),r.x,r.y,r.z,.14),u=Array.from({length:6},(f,m)=>n(e,i.sphere,t(m%2?"#b8f0ff":"#ffe994",.8-m*.1,!0),0,0,0,.08-m*.01)),d=f=>{let m=new O().lerpVectors(r,o,bt(f,0,1));return m.y+=Math.sin(bt(f,0,1)*Math.PI)*.32,m};return f=>{let m=(f-a)/Math.max(1,l-a);h.visible=m>=0&&m<1,h.position.copy(d(m)),h.rotation.set(f*.015,f*.02,0),u.forEach((y,_)=>{y.visible=m>=0&&m<1.1,y.position.copy(d(m-(_+1)*.05))})}};var $m=s=>e=>{let{group:t,mat:n,mesh:i,geo:r,source:o,target:a,releaseAt:l,impactAt:c}=e,h=Array.from({length:8},(d,f)=>{let m=i(t,r.sphere,n(f%2?s:"#c4ff9e",.78,!0),o.x,o.y,o.z,.11);return m.userData.phase=f/8,m}),u=new O;return d=>{let f=bt((d-l)/Math.max(1,c-l),0,1.2);h.forEach(m=>{let y=bt(f-m.userData.phase*.35,0,1);m.visible=d>=l&&y>0&&y<1,u.lerpVectors(o,a,y),u.y+=Math.sin(y*Math.PI)*.25+Math.cos(d*.02+m.userData.phase*10)*.07,m.position.copy(u),m.scale.setScalar(.09+y*.12)})}};hn.poison_spray=$m("#8fd36a");hn.ray_of_sickness=$m("#70d94c");hn.thunderwave=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,direction:a,color:l,event:c,area:h,releaseAt:u}=s,d=[];if(h){let f=h.aim[0]-o.x,m=h.aim[1]-o.z,y=Math.abs(f)>=Math.abs(m)?new O(Math.sign(f)||1,0,0):new O(0,0,Math.sign(m)||1),_=h.cells.map(([b,M])=>{let P=i(e,r.box,n("#c7b6ff",0,!0),b,.07,M,.92,.05,.92);return P.name="thunder-tile",{item:P,d:Math.abs((b-o.x)*y.x+(M-o.z)*y.z)}}),p=i(e,r.box,n("#ffffff",.85,!0),0,.5,0,y.x?.12:3,1,y.x?3:.12);p.name="thunder-front";let x=i(e,s.own(new Dt(1,.03,6,40)),n("#e9e0ff",.8,!0),o.x,.12,o.z,.3,.3,.3);x.name="thunder-ring",x.rotation.x=-Math.PI/2,d.push(b=>{let M=bt((b-u)/450,0,1);p.visible=M>0&&M<1,p.position.set(o.x+y.x*(.6+M*3),.5,o.z+y.z*(.6+M*3)),p.material.opacity=.85*(1-M*.7),x.visible=M>0&&M<1,x.scale.setScalar(.3+M*2.2),x.material.opacity=.8*(1-M);for(let{item:P,d:R}of _){let E=bt((b-u-R*120)/520,0,1);P.visible=E>0&&E<1,P.material.opacity=Math.sin(E*Math.PI)*.55}})}if(c.outcome==="hit"){let f=new Ke;f.name="thunder-push",t.add(f);let m=a.clone();m.y=0,m.normalize();for(let y=0;y<3;y++){let _=i(f,r.cone,n("#e9e0ff",.9,!0),0,.45,0,.16,.3,.1);_.name="thunder-chevron",_.quaternion.setFromUnitVectors(new O(0,1,0),m),_.userData.i=y}d.push((y,{elapsedImpact:_})=>{f.children.forEach(p=>{let x=bt(_/600-p.userData.i*.18,0,1);p.position.set(m.x*(.3+x*.9),.4+p.userData.i*.08,m.z*(.3+x*.9)),p.visible=_>0&&x<1})})}return d.length?(f,m)=>d.forEach(y=>y(f,m)):null};hn.shatter=s=>{let{group:e,mat:t,mesh:n,geo:i,area:r,releaseAt:o,impactAt:a,own:l}=s;if(!r)return null;let[c,h]=r.aim,u=Math.max(...r.cells.map(([b,M])=>Math.hypot(b-c,M-h)))+.6,d=new Ke;d.name="shatter-burst",d.position.set(c,0,h),e.add(d);let f=l(new Dt(1,.035,6,48)),m=n(d,f,t("#e1d8ff",.9,!0),0,.12,0);m.rotation.x=-Math.PI/2,m.name="shatter-wave";let y=n(d,i.sphere,t("#c7b6ff",.22,!0),0,0,0);y.name="shatter-dome";let _=[];for(let b=0;b<9;b++){let M=b*Math.PI*2/9+.2,P=n(d,i.box,t("#f4f0ff",.9,!0),0,.08,0,.04,.02,1);P.name="shatter-crack",P.userData={a:M,len:u*(.7+.3*Math.abs(Math.sin(b*2.3)))},_.push(P)}let p=l(new pn(1)),x=[];for(let b=0;b<14;b++){let M=b*2.4,P=n(d,p,t(b%2?"#ffffff":"#c7b6ff",.9,!0),0,0,0,.06,.12,.04);P.name="shatter-shard",P.userData={vx:Math.cos(M)*(.5+b%4*.3),vz:Math.sin(M)*(.5+b%4*.3),vy:2.2+b%3*.8},x.push(P)}return b=>{let M=bt((b-o)/520,0,1),P=Math.max(0,b-o);m.visible=y.visible=M>0&&M<1,m.scale.setScalar(.2+M*u),m.material.opacity=.9*(1-M),y.scale.setScalar(.2+M*u),y.scale.y*=.55,y.material.opacity=.22*(1-M);for(let R of _){let E=R.userData.len*bt(M*1.6,0,1);R.visible=P>0,R.scale.z=Math.max(.01,E),R.rotation.y=Math.PI/2-R.userData.a,R.position.set(Math.cos(R.userData.a)*E/2,.08,Math.sin(R.userData.a)*E/2)}for(let R of x){let E=P/1e3,{vx:A,vz:B,vy:I}=R.userData;R.visible=P>0&&E<.9,R.position.set(A*E,Math.max(0,I*E-4.2*E*E),B*E),R.rotation.set(E*9,E*7,0)}}};hn.acid_splash=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,area:o,releaseAt:a,impactAt:l,own:c}=s;if(!o)return null;let[h,u]=o.aim,d=new O(h,.3,u),f=new Ke;f.name="acid-glob",e.add(f),n(f,i.sphere,t("#9be03c",.9),0,0,0,.17).name="acid-core",n(f,i.sphere,t("#d6ff7a",.45,!0),0,0,0,.3);let m=n(e,c(new So(1,28)),t("#8fd62e",.7),h,.075,u,.1,.1,.1);m.rotation.x=-Math.PI/2,m.name="acid-puddle";let y=[];for(let x=0;x<12;x++){let b=x*2.4,M=n(e,i.sphere,t(x%2?"#b6f06a":"#e6ffaa",.9),h,.2,u,.06);M.name="acid-drop",M.userData={vx:Math.cos(b)*(.6+x%4*.3),vz:Math.sin(b)*(.6+x%4*.3),vy:1.8+x%3*.5},y.push(M)}let _=[];for(let x=0;x<6;x++){let b=n(e,i.sphere,t("#d6ff7a",.6,!0),h+Math.cos(x*2.1)*.5,.1,u+Math.sin(x*2.1)*.5,.07);b.name="acid-bubble",b.userData.phase=x,_.push(b)}let p=new O;return x=>{let b=bt((x-a)/Math.max(1,l-a),0,1),M=x-l;f.visible=x>=a&&b<1,p.lerpVectors(r,d,b),p.y+=Math.sin(b*Math.PI)*.8,f.position.copy(p);let P=bt(M/350,0,1);m.visible=M>=0,m.scale.setScalar(.1+P*1.5);for(let R of y){let E=M/1e3,{vx:A,vz:B,vy:I}=R.userData;R.visible=M>=0&&E<.7,R.position.set(h+A*E,Math.max(.08,.2+I*E-4.4*E*E),u+B*E)}for(let R of _){let E=bt((M-200-R.userData.phase*90)/600,0,1);R.visible=E>0&&E<1,R.position.y=.1+E*.6,R.scale.setScalar(.07*(1+E*.8))}}};hn.dragons_breath=s=>{let{event:e,group:t,mat:n,mesh:i,geo:r,target:o,own:a,impactAt:l}=s;if(e.text){let h="#ffb347",u=new Ke;u.name="breath-scales",t.add(u),u.position.set(o.x,0,o.z);let d=a(new pn(1)),f=[];for(let m=0;m<10;m++){let y=i(u,d,n(m%2?h:"#fff0c8",.9,!0),0,.2,0,.07,.11,.03);y.name="breath-scale",y.userData.phase=m/10*Math.PI*2,f.push(y)}return i(u,r.cylinder,n(h,.22,!0),0,.8,0,.5,1.6,.5).name="breath-glow",m=>{let y=bt((m-l+300)/1200,0,1);u.visible=y>0&&y<1,f.forEach(_=>{let p=_.userData.phase+m*.006,x=(y*1.4+_.userData.phase/8)%1.5;_.position.set(Math.cos(p)*.45,.1+x,Math.sin(p)*.45),_.rotation.y=-p})}}let c=Ym[e.damage_type]||"#ff9a3c";return Km(s,{name:"breath-flame",edge:c,core:"#fff4d8",height:1.25,width:.4,speed:45,burn:380})};var rf=s=>[[0,.62,-.62,.62,-.62][s%5],1.08+s%5*.4];hn.chromatic_orb=s=>{let{group:e,mat:t,mesh:n,geo:i,source:r,target:o,color:a,releaseAt:l,impactAt:c,own:h}=s,u=new Ke;u.name="chromatic-orb",e.add(u),n(u,i.sphere,t("#ffffff"),0,0,0,.14).name="orb-core",n(u,i.sphere,t(a,.6,!0),0,0,0,.3).name="orb-shell";let d=h(new Dt(1,.05,6,28)),f=n(u,d,t("#ffffff",.9,!0),0,0,0,.36);f.name="orb-ring";let m=n(u,d,t(a,.9,!0),0,0,0,.36);m.name="orb-ring";let y=[];for(let p=0;p<7;p++){let x=n(e,i.sphere,t(a,.65-p*.08,!0),0,0,0,.16-p*.017);x.name="orb-tail",y.push(x)}let _=p=>{let x=new O().lerpVectors(r,o,bt(p,0,1));return x.y+=Math.sin(bt(p,0,1)*Math.PI)*.3,x};return p=>{let x=(p-l)/Math.max(1,c-l);u.visible=x>=0&&x<1,u.position.copy(_(x)),f.rotation.set(p*.012,p*.007,0),m.rotation.set(p*-.009,0,p*.011),y.forEach((b,M)=>{b.visible=x>=0&&x<1.12,b.position.copy(_(x-(M+1)*.05))})}};hn.ray_of_frost=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,event:c,releaseAt:h,impactAt:u,span:d,own:f}=s,m=i(e,r.cylinder,n("#8fd8ff",.7,!0),0,0,0,.06,.01,.06);m.name="frost-beam";let y=i(e,r.cylinder,n("#ffffff",.95,!0),0,0,0,.022,.01,.022);m.quaternion.setFromUnitVectors(new O(0,1,0),l),y.quaternion.copy(m.quaternion);let _=f(new pn(1)),p=[];for(let b=0;b<10;b++){let M=i(e,_,n(b%2?"#e6f7ff":"#9fdcff",.9,!0),0,0,0,.045,.1,.045);M.name="frost-shard",M.userData.phase=b/10,p.push(M)}let x=[];if(c.outcome==="hit")for(let b=0;b<7;b++){let M=b*Math.PI*2/7,P=i(t,r.cone,n("#c9eeff",.85,!0),Math.cos(M)*.4,-.6,Math.sin(M)*.4,.07,.45,.07);P.name="frost-crystal",P.userData.a=M,P.rotation.z=Math.cos(M)*.3,P.rotation.x=Math.sin(M)*.3,x.push(P)}return(b,{elapsedImpact:M})=>{let P=bt((b-h)/Math.max(1,u-h),0,1),R=Math.max(.01,d*P),E=b>=h;for(let A of[m,y])A.visible=E,A.scale.y=R,A.position.copy(o).addScaledVector(l,R/2);m.scale.x=m.scale.z=.06*(1+.3*Math.sin(b*.05)),p.forEach(A=>{let B=((b-h)/450+A.userData.phase)%1;A.visible=E&&B*d<=R,A.position.copy(o).addScaledVector(l,B*d),A.position.y+=Math.sin(B*9+A.userData.phase*20)*.12,A.rotation.set(B*8,B*5,0)}),x.forEach(A=>{let B=bt(M/220,0,1);A.scale.set(.07*B,.45*B,.07*B),A.position.y=-.6+.22*B})}};hn.scorching_ray=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,lane:c,releaseAt:h,impactAt:u,span:d,own:f}=s,m=new O().crossVectors(l,new O(0,1,0)).normalize(),y=o.clone().addScaledVector(m,(c-1)*.18);y.y+=c*.06;let _=new Ke;_.name="scorch-lance",e.add(_);let p=i(_,r.cylinder,n("#ff7a1c",.9,!0),0,0,0,.07,.8,.07);p.rotation.x=Math.PI/2;let x=i(_,r.cylinder,n("#fff4c2",1,!0),0,0,0,.032,.8,.032);x.rotation.x=Math.PI/2;let b=i(_,r.sphere,n("#fff0a0",.9,!0),0,0,.4,.12);_.quaternion.setFromUnitVectors(new O(0,0,1),a.clone().sub(y).normalize());let M=[];for(let E=0;E<8;E++){let A=i(e,r.sphere,n(E%2?"#ffb347":"#ff6a1a",.8,!0),0,0,0,.05);A.name="scorch-spark",A.userData.phase=E,M.push(A)}let P=i(t,f(new So(1,20)),n("#2a1a10",.7),0,-.84,0,.45,.45,.45);P.rotation.x=-Math.PI/2,P.name="scorch-mark";let R=new O;return(E,{elapsedImpact:A})=>{let B=bt((E-h)/Math.max(1,u-h),0,1);_.visible=E>=h&&B<1,_.position.lerpVectors(y,a,B),M.forEach(I=>{let G=bt(B-(I.userData.phase+1)*.04,0,1);I.visible=E>=h&&B<1.15&&G>0,R.lerpVectors(y,a,G),R.y+=Math.sin(E*.05+I.userData.phase*2)*.07,I.position.copy(R)}),P.visible=A>=0,P.scale.setScalar(.2+bt(A/200,0,1)*.3)}};hn.spiritual_weapon=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,releaseAt:l,impactAt:c,own:h}=s,u=new Ke;u.name="spirit-hammer",e.add(u),i(u,r.cylinder,n("#cfe8ff",.9,!0),0,0,0,.04,.5,.04).name="spirit-haft",i(u,r.box,n("#9fd0ff",.85,!0),0,.3,0,.26,.17,.17).name="spirit-head",i(u,r.sphere,n("#e6f4ff",.35,!0),0,.15,0,.42);let d=i(t,h(new Dt(1,.03,6,40)),n("#bfe0ff",.85,!0),0,-.78,0,.3,.3,.3);d.rotation.x=-Math.PI/2,d.name="spirit-ring";let f=i(t,r.box,n("#e6f4ff",.8,!0),0,-.82,0,.7,.02,.05);f.name="spirit-crack";let m=new O;return(y,{elapsedImpact:_})=>{let p=bt((y-l)/Math.max(1,c-l),0,1);u.visible=y>=l-150&&_<180,m.lerpVectors(o,a,p),m.y+=Math.sin(p*Math.PI)*.9+(p<.15?p*3:0),u.position.copy(m),u.rotation.set(0,0,-.4-p*1.9);let x=bt(_/400,0,1);d.visible=_>=0,d.scale.setScalar(.3+x*.9),f.visible=_>=0,f.scale.set(.7+x*.8,1,1),f.rotation.y=.6}};var hS={bless:{c:"#ffe27a",motes:1},aid:{c:"#8dffa8",crosses:1},shield_of_faith:{c:"#7fb8ff",dome:1},sanctuary:{c:"#f4f0ff",dome:1,motes:1},protection_from_evil_and_good:{c:"#fff0b0",sigil:1},blur:{c:"#bcd8ff",ghosts:1},mirror_image:{c:"#79e6ff",ghosts:1,runes:1},mage_armor:{c:"#65d6ff",dome:1,sigil:1},dodge:{c:"#d8e8f2",sigil:1},dash:{c:"#ffd98a",rings:1},redirect_attack:{c:"#ff9f5a",rings:1},innate_sorcery:{c:"#ff7a3c",flames:1},metamagic:{c:"#d6a8ff",runes:1},action_surge:{c:"#ffe9a0",ghosts:1,flames:1},lesser_restoration:{c:"#b8ffd8",motes:1,crosses:1},command:{c:"#e8d9a8",rings:1},rage:{c:"#ff3b2e",flames:1,rings:1},extend_rage:{c:"#ff3b2e",flames:1},reckless_attack:{c:"#ff9a3c",rings:1}};hn.buff=s=>{let{event:e,group:t,mat:n,mesh:i,geo:r,target:o,impactAt:a,own:l}=s,c=hS[e.variant]||{c:"#ffffff",motes:1},h=new Ke;h.name=`buff-${e.variant}`,t.add(h),h.position.set(o.x,0,o.z);let u=l(new Dt(1,.03,6,40)),d=i(h,u,n(c.c,.9,!0),0,.1,0,.3,.3,.3);d.rotation.x=-Math.PI/2,d.name="buff-ring";let f=[],m=(y,_,p={})=>(y.name=`buff-${_}`,Object.assign(y.userData,p),f.push({item:y,kind:_}),y);if(c.motes)for(let y=0;y<10;y++)m(i(h,r.sphere,n(y%2?c.c:"#ffffff",.9,!0),0,0,0,.05),"mote",{phase:y/10});if(c.dome&&m(i(h,r.sphere,n(c.c,.25,!0),0,.6,0,.62,.78,.62),"dome"),c.sigil){let y=new Ke;h.add(y),y.position.y=.06,i(y,u,n(c.c,.95,!0),0,0,0,.55,.55,.55).rotation.x=-Math.PI/2;for(let _=0;_<6;_++)i(y,r.box,n("#ffffff",.85,!0),0,0,0,.03,.01,1).rotation.y=_*Math.PI/6;m(y,"sigil")}if(c.crosses)for(let y=0;y<3;y++){let _=new Ke;h.add(_),i(_,r.box,n(c.c,.95,!0),0,0,0,.14,.04,.04),i(_,r.box,n(c.c,.95,!0),0,0,0,.04,.14,.04),m(_,"cross",{phase:y*2.1})}if(c.ghosts)for(let y=0;y<3;y++)m(i(h,r.sphere,n(c.c,.3,!0),0,.6,0,.2,.42,.2),"ghost",{phase:y*2.1});if(c.flames)for(let y=0;y<8;y++)m(i(h,r.cone,n(y%2?"#ffb347":c.c,.85,!0),0,.3,0,.07,.5,.07),"flame",{phase:y/8*Math.PI*2});if(c.runes){let y=l(new pn(1));for(let _=0;_<6;_++)m(i(h,y,n(_%2?"#ffffff":c.c,.95,!0),0,0,0,.06,.1,.03),"rune",{phase:_/6*Math.PI*2})}if(c.rings)for(let y=0;y<3;y++)m(i(h,u,n(c.c,.9,!0),0,.8,0,.2,.2,.2),"word",{phase:y*.25});return y=>{let _=bt((y-a+250)/1100,0,1);h.visible=_>0&&_<1,d.scale.setScalar(.3+_*.75);for(let{item:p,kind:x}of f){let b=p.userData,M=y*.006+(b.phase||0);if(x==="mote")p.position.set(Math.cos(M+b.phase*6)*.4,(_*1.2+b.phase)%1*1.5,Math.sin(M+b.phase*6)*.4);else if(x==="dome")p.scale.set(.62*(.5+_*.6),.78*(.5+_*.6),.62*(.5+_*.6));else if(x==="sigil")p.rotation.y=y*.004;else if(x==="cross")p.position.set(Math.cos(M)*.36,.15+_*1.3*((b.phase/2.1+1)/3),Math.sin(M)*.36),p.rotation.y=-M;else if(x==="ghost")p.position.set(Math.cos(M)*.38*_*2,.6,Math.sin(M)*.38*_*2);else if(x==="flame")p.position.set(Math.cos(b.phase)*.4,.25+_*.5,Math.sin(b.phase)*.4),p.scale.y=.5*(.6+.4*Math.sin(y*.03+b.phase*3))*(1.2-_*.4);else if(x==="rune")p.position.set(Math.cos(M*1.5)*.45,.5+_*.6,Math.sin(M*1.5)*.45),p.rotation.y=M;else if(x==="word"){let P=bt(_*1.4-b.phase,0,1);p.visible=P>0&&P<1,p.scale.setScalar(.2+P*.8),p.material.opacity=.9*(1-P)}}}};hn.command=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,event:c,releaseAt:h,impactAt:u,own:d}=s,f=d(new Dt(1,.03,6,36)),m=[0,1,2].map(_=>{let p=i(e,f,n(_%2?"#fff0c0":"#e8d9a8",.9,!0),0,0,0,.18,.18,.18);return p.name="command-ring",p.userData.i=_,p.quaternion.setFromUnitVectors(new O(0,0,1),l),p}),y=[];if(c.outcome==="hit")for(let _=0;_<4;_++){let p=_*Math.PI/2,x=i(t,r.cone,n("#fff0c0",.9,!0),Math.cos(p)*.28,1.2,Math.sin(p)*.28,.09,.28,.09);x.name="command-arrow",x.rotation.x=Math.PI,y.push(x)}return(_,{elapsedImpact:p})=>{m.forEach(x=>{let b=bt((_-h)/Math.max(1,u-h)-x.userData.i*.18,0,1);x.visible=_>=h&&b>0&&b<1,x.position.lerpVectors(o,a,b),x.scale.setScalar(.18+b*.4)}),y.forEach((x,b)=>{let M=bt((p-b*40)/500,0,1);x.visible=p>=0&&M<1,x.position.y=1.2-M*1})}};hn.undead=s=>{let{event:e,group:t,mat:n,mesh:i,geo:r,source:o,target:a,impactAt:l,own:c}=s,h=e.variant,u=new Ke;u.name=`undead-${h}`,t.add(u);let d=h==="stench"?o:a;u.position.set(d.x,0,d.z);let f=[],m=(y,_,p={})=>(y.name=`undead-${_}`,Object.assign(y.userData,p),f.push({item:y,kind:_}),y);if(h==="stench"){for(let y=0;y<9;y++)m(i(u,r.sphere,n(y%2?"#7aa83a":"#a6c85a",.5),0,.3,0,.3),"puff",{phase:y/9*Math.PI*2,r:.5+y%3*.22});m(i(u,r.sphere,n("#8fb84a",.18),0,.45,0,1.2,.6,1.2),"cloud")}else if(h==="paralyzed"){let y=c(new pn(1));for(let p=0;p<5;p++)m(i(u,y,n("#ffe27a",.95,!0),0,1.1,0,.07,.12,.04),"star",{phase:p/5*Math.PI*2});let _=c(new Dt(1,.03,6,32));m(i(u,_,n("#fff0a0",.9,!0),0,.12,0,.3,.3,.3),"ring")}else if(h==="poisoned")for(let y=0;y<8;y++)m(i(u,r.sphere,n(y%2?"#8fd36a":"#c7f59a",.7,!0),0,.2,0,.06),"bubble",{phase:y/8,a:y*2.4});else if(h==="strength_drain"){let y=c(new Dt(1,.035,6,32));m(i(u,y,n("#d24a4a",.9,!0),0,.12,0,.3,.3,.3),"ring");for(let _=0;_<4;_++){let p=i(u,r.cone,n(_%2?"#ff8a8a":"#d24a4a",.95,!0),(_-1.5)*.18,1.4,0,.07,.2,.07);p.rotation.z=Math.PI,m(p,"drop",{i:_})}}else if(h==="fortitude"){let y=c(new Dt(1,.04,6,32));m(i(u,y,n("#b9d49a",.95,!0),0,.1,0,.3,.3,.3),"ring");for(let _=0;_<8;_++)m(i(u,r.sphere,n(_%2?"#d7e8b8":"#8fa07a",.9),0,.3,0,.07),"pop",{a:_*Math.PI/4})}return y=>{let _=bt((y-l+250)/1300,0,1);u.visible=_>0&&_<1;for(let{item:p,kind:x}of f){let b=p.userData;if(x==="puff"){let M=b.r*(.5+_),P=y*.003+b.phase;p.position.set(Math.cos(P)*M,.3+.25*Math.sin(P*2),Math.sin(P)*M),p.scale.setScalar(.3*(.6+_*.7))}else if(x==="cloud")p.scale.set(1.2*(.4+_),.6*(.6+_*.4),1.2*(.4+_));else if(x==="star"){let M=y*.009+b.phase;p.position.set(Math.cos(M)*.38,1+.1*Math.sin(M*3),Math.sin(M)*.38),p.rotation.y=M}else if(x==="ring")p.scale.setScalar(.3+_*.7);else if(x==="bubble"){let M=(_*1.4+b.phase)%1;p.position.set(Math.cos(b.a)*.3*M,.2+M*1.1,Math.sin(b.a)*.3*M)}else if(x==="drop"){let M=bt(_*1.6-b.i*.08,0,1);p.position.y=1.4-M*1.1,p.visible=M<1}else if(x==="pop"){let M=bt(_*2,0,1);p.position.set(Math.cos(b.a)*.6*M,.3+Math.sin(M*Math.PI)*.5,Math.sin(b.a)*.6*M)}}}};hn.necrotic=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,releaseAt:c,impactAt:h,own:u}=s,d=i(e,u(new ri(.5,.62,28,1,-.9,1.8)),n("#5b2a8a",.95,!0),o.x,o.y,o.z,1,1,1);d.rotation.set(-Math.PI/2,0,-Math.PI/2),d.name="necrotic-arc";let f=[];for(let _=0;_<7;_++){let p=i(t,r.sphere,n(_%2?"#7d3fb8":"#2b1840",.8),0,0,0,.1);p.name="necrotic-wisp",p.userData.a=_*.9,f.push(p)}let m=i(e,r.sphere,n("#7d3fb8",.9,!0),o.x,o.y,o.z,.1);m.name="necrotic-bolt";let y=Math.atan2(l.x,l.z);return(_,{elapsedImpact:p})=>{let x=bt((_-c)/Math.max(1,h-c),0,1);d.visible=_>=c&&x<1,d.position.lerpVectors(o,a,bt(x*.35,0,1)),d.rotation.z=-Math.PI/2+y,d.scale.setScalar(.8+x*.6),m.visible=_>=c&&x<1,m.position.lerpVectors(o,a,x),f.forEach(b=>{let M=bt(p/800,0,1);b.visible=p>=0&&M<1,b.position.set(Math.cos(b.userData.a)*.35*M,-.6+M*1.3,Math.sin(b.userData.a)*.35*M),b.scale.setScalar(.1*(1-M*.6))})}};hn.rotting_fist=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,releaseAt:c,impactAt:h,own:u}=s,d=i(e,u(new ri(.45,.72,28,1,-1,2)),n("#dfc280",.9,!0),o.x,o.y,o.z);d.rotation.set(-Math.PI/2,0,-Math.PI/2);let f=Math.atan2(l.x,l.z),m=[];for(let _=0;_<12;_++){let p=i(t,r.sphere,n(_%3===0?"#8c4cd8":"#d8b46a",.85,_%3===0),0,0,0,.065);p.userData={a:_*(Math.PI*2/12),h:_%4*.16},m.push(p)}let y=i(t,u(new Dt(.48,.032,6,36)),n("#9b5ce0",.9,!0),0,-.74,0);return y.rotation.x=-Math.PI/2,(_,{elapsedImpact:p})=>{let x=bt((_-c)/Math.max(1,h-c),0,1);d.visible=_>=c&&x<1,d.position.lerpVectors(o,a,bt(x*.55,0,1)),d.rotation.z=-Math.PI/2+f+(x-.5)*.9;let b=bt(p/750,0,1);y.visible=p>=0&&b<1,y.scale.setScalar(.4+b*.9),m.forEach(M=>{M.visible=p>=0&&b<1;let P=M.userData.a+b*4.5;M.position.set(Math.cos(P)*(.25+b*.45),-.55+b*1.2+M.userData.h,Math.sin(P)*(.25+b*.45)),M.scale.setScalar(.07*(1-b*.5))})}};hn.dreadful_glare=s=>{let{group:e,impact:t,mat:n,mesh:i,geo:r,source:o,target:a,direction:l,releaseAt:c,impactAt:h,span:u,own:d}=s,f=new O().crossVectors(l,new O(0,1,0)).normalize(),m=new O(0,1,0),y=[-.07,.07].map(x=>{let b=i(e,r.cylinder,n("#ffbe3d",.88,!0),0,0,0,.036,.01,.036);return b.quaternion.setFromUnitVectors(m,l),b.userData.off=x,b}),_=i(e,r.sphere,n("#ffe680",.95,!0),o.x,o.y+.25,o.z,.22),p=i(t,d(new Dt(.52,.035,6,36)),n("#ffaa2b",.92,!0),0,-.72,0);return p.rotation.x=-Math.PI/2,(x,{elapsedImpact:b})=>{let M=bt((x-c)/Math.max(1,h-c),0,1),P=x>=c&&b<420,R=Math.max(.01,u*M);_.visible=P,_.scale.setScalar(.22*(1+.35*Math.sin(x*.05)));for(let A of y)A.visible=P,A.scale.y=R,A.position.copy(o).addScaledVector(l,R/2).addScaledVector(f,A.userData.off),A.position.y+=.22*(1-M*.5);let E=bt(b/650,0,1);p.visible=b>=0&&E<1,p.scale.setScalar(.35+E*.95)}};hn.draining_swipe=s=>{let{impact:e,mat:t,mesh:n,geo:i,direction:r,impactAt:o}=s,a=Math.atan2(r.x,r.z),l=[];for(let c=0;c<3;c++){let h=n(e,i.box,t(c===1?"#c9b8e8":"#3a2a52",.95,!0),(c-1)*.16,.1,0,.05,.9,.02);h.name="swipe-streak",h.rotation.z=-.6,h.userData.i=c,l.push(h)}return(c,{elapsedImpact:h})=>{l.forEach(u=>{let d=bt((h-u.userData.i*70)/140,0,1);u.visible=h>=u.userData.i*70&&d<=1&&h<700,u.scale.y=.9*d,u.position.y=.55-d*.45,u.rotation.y=a})}};hn.touch=s=>{let{event:e,group:t,impact:n,mat:i,mesh:r,geo:o,source:a,target:l,direction:c,impactAt:h,own:u}=s,d=e.variant,f=new Ke;f.name=`touch-${d}`,t.add(f),f.position.set(l.x,0,l.z);let m=[],y=(p,x,b={})=>(p.name=`touch-${x}`,Object.assign(p.userData,b),m.push({item:p,kind:x}),p),_=u(new Dt(1,.035,6,32));if(d==="graze"){let p=y(r(f,o.box,i("#fff4d8",.95,!0),0,.7,0,.05,.9,.03),"streak");p.rotation.z=-.7;for(let x=0;x<5;x++)y(r(f,o.sphere,i("#ffd27a",.9,!0),0,.7,0,.04),"spark",{a:x*1.3})}else if(d==="shield")y(r(f,o.sphere,i("#7fb8ff",.35,!0),0,.62,0,.62,.78,.62),"dome"),y(r(f,_,i("#cfe4ff",.95,!0),0,.1,0,.3,.3,.3),"ring");else if(d==="flee"){for(let p=0;p<6;p++)y(r(f,o.sphere,i("#b8b2a4",.55),0,.15,0,.1),"dust",{a:p*1.05});for(let p=0;p<3;p++)y(r(f,o.cone,i("#e8f0ff",.9,!0),0,.5,0,.07,.2,.07),"chevron",{i:p}).quaternion.setFromUnitVectors(new O(0,1,0),new O(c.x,0,c.z).normalize())}else if(d==="second_wind"){for(let p=0;p<6;p++){let x=y(r(f,o.box,i("#ffe9a0",.85,!0),0,0,0,.35,.025,.025),"wind",{phase:p/6*Math.PI*2,h:p});x.name="touch-wind"}y(r(f,o.sphere,i("#ffe27a",.25,!0),0,.6,0,.5,.7,.5),"glow")}else if(d==="dissolve"){y(r(f,_,i("#9a9486",.8),0,.1,0,.3,.3,.3),"ring");for(let p=0;p<12;p++)y(r(f,o.sphere,i(p%2?"#c8c2b2":"#6e6a60",.85),0,.2,0,.06),"ash",{a:p*2.4,phase:p/12})}else if(d==="opportunity"){let p=y(r(f,o.box,i("#ff6e54",.95,!0),0,.72,0,.07,1.05,.04),"streak");p.rotation.z=.65,y(r(f,_,i("#ff8a66",.9,!0),0,.12,0,.35,.35,.35),"ring")}return p=>{let x=bt((p-h+250)/(d==="dissolve"?1500:1e3),0,1);f.visible=x>0&&x<1;for(let{item:b,kind:M}of m){let P=b.userData;if(M==="streak")b.scale.y=.9*bt(x*4,0,1),b.position.y=.95-bt(x*4,0,1)*.5;else if(M==="spark"){let R=bt(x*3,0,1);b.position.set(Math.cos(P.a)*.5*R,.7+Math.sin(P.a)*.3*R,Math.sin(P.a)*.5*R)}else if(M==="dome")b.scale.set(.62*(.7+x*.5),.78*(.7+x*.5),.62*(.7+x*.5));else if(M==="ring")b.scale.setScalar(.3+x*.8);else if(M==="dust"){let R=bt(x*2,0,1);b.position.set(Math.cos(P.a)*.5*R,.15+R*.2,Math.sin(P.a)*.5*R),b.scale.setScalar(.1+R*.12)}else if(M==="chevron"){let R=bt(x*1.8-P.i*.15,0,1);b.position.set(c.x*(.3+R*1.2),.5,c.z*(.3+R*1.2)),b.visible=R<1}else if(M==="wind"){let R=p*.01+P.phase;b.position.set(Math.cos(R)*.42,.1+(x*1.5+P.h*.12)%1*1.3,Math.sin(R)*.42),b.rotation.y=-R+Math.PI/2}else if(M==="glow")b.scale.set(.5*(.5+x),.7*(.5+x),.5*(.5+x));else if(M==="ash"){let R=(x*1.2+P.phase)%1;b.position.set(Math.cos(P.a)*.4*R,.2+R*1.3,Math.sin(P.a)*.4*R),b.scale.setScalar(.06*(1-R*.5))}}}};function Zm({scene:s,units:e,requestRender:t,reducedMotion:n=!1}){let i=new Ke;i.name="combat-effects",s.add(i);let r=[],o=[],a=[],l=null,c=-1,h=-1,u=!1,d=n,f=!!document.hidden;function m(){for(let I of e.values())for(let G of I.ownMaterials){let V=G.userData.restEmissive;G.emissive.setHex(V?.color??0),G.emissiveIntensity=V?.intensity??0}}function y(I){I.group.removeFromParent();for(let G of I.resources)G.dispose();I.resources.clear()}function _(){for(let I of r)y(I);r.length=0,o.length=0,m()}function p(I){return Number.isSafeInteger(I?.id)&&I.id>=0&&Xm.has(I.style)&&Number.isSafeInteger(I.amount)&&I.amount>=0&&["attack","heal"].includes(I.type)&&["hit","miss","heal"].includes(I.outcome)&&Number.isFinite(I.source?.x)&&Number.isFinite(I.source?.y)&&Number.isFinite(I.target?.x)&&Number.isFinite(I.target?.y)}function x(I,G=performance.now()){if(u||typeof I.encounter_id!="string"||!Number.isInteger(I.revision))return;let V=I.encounter_id;if(V!==l&&a.includes(V)||V===l&&I.revision<=c)return;let X=(Array.isArray(I.effects)?I.effects:[]).filter(K=>Number.isSafeInteger(K?.id)).sort((K,Se)=>K.id-Se.id),k=X.reduce((K,Se)=>Math.max(K,Se.id),-1);if(V!==l){l!==null&&(a.push(l),a.length>8&&a.shift()),_(),l=V,c=I.revision,h=k;return}c=I.revision;let oe=[];for(let K of X)K.id>h&&(h=K.id,p(K)&&oe.push(K));if(h=Math.max(h,k),f||document.hidden){_();return}let re=new Map;for(let K of r){let Se=`${K.event.target.x},${K.event.target.y}`;re.set(Se,(re.get(Se)||0)+1)}for(let K of o){let Se=`${K.event.target.x},${K.event.target.y}`;re.set(Se,(re.get(Se)||0)+1)}oe.slice(-vl).forEach((K,Se)=>{let Y=`${K.target.x},${K.target.y}`,ge=re.get(Y)||0;re.set(Y,ge+1);let Ne=oe.length>1?(Se+ge)%5:ge%5;o.push({event:K,lane:Ne,due:G+Se*85,received:G,first:Se===0||oe[Se-1].style!==K.style})}),o.length>vl&&o.splice(0,o.length-vl),o.length&&t()}function b({event:I,lane:G,timing:V,origin:X,first:k},oe){let re=new Ke;re.name=`combat-${I.style}-${I.id}`,Object.assign(re.userData,{effectId:I.id,effectStyle:I.style,effectOutcome:I.outcome,amount:I.amount,sourceId:I.source_id,targetId:I.target_id,reducedMotion:d,source:{...I.source},target:{...I.target}}),i.add(re);let K=new Set,Se=[],Y=j=>(K.add(j),j),ge=Y(new Ts(1,1)),Ne=Y(new Nn(1,1,1,8)),Ze=Y(new Es(1,1,8)),dt=Y(new xi(1,1,1)),Q=(j,ce=1,Me=!1)=>{let Le=Y(new Jt({color:j,transparent:!0,opacity:ce,depthWrite:!1,side:wn,toneMapped:!1,blending:Me?An:Qs}));return Se.push({material:Le,opacity:ce}),Le};function Ie(j,ce,Me,Le,lt,Pt,$e=1,St=$e,We=$e){let ve=new Xt(ce,Me);return ve.position.set(Le,lt,Pt),ve.scale.set($e,St,We),j.add(ve),ve}let qe=X?new O(...X):new O(I.source.x,.88,I.source.y),st=new O(I.target.x,.88,I.target.y),De=st.clone().sub(qe);De.lengthSq()<.001&&De.copy(af),De.normalize();let ie=I.tone||(I.outcome==="miss"?"#d3dbe0":lS.has(I.style)&&Ym[I.damage_type]||cS[I.style]||Kh[I.style]),Ve=new Ke;Ve.name="impact",re.add(Ve),Ve.position.copy(st);let Ee=I.outcome==="heal",Ue=d?0:V?.releaseAt||0,nt=d?0:V?.impactAt??(Ee?0:I.style==="slash"?220:of.has(I.style)?300:450),Xe=d?650:Ee?1040:nt+650,rt=null,Nt=null,kt=[],Je=[];if(!d&&I.style==="slash"){Nt=new Ke,Nt.name="slash-arc",re.add(Nt),Nt.position.copy(qe),Nt.rotation.y=Math.atan2(De.x,De.z);let j=Y(new ri(.58,1.2,32,1,-.96,1.92)),ce=j.attributes.position;for(let lt=0;lt<ce.count;lt++){let Pt=Math.atan2(ce.getY(lt),ce.getX(lt));if(Math.hypot(ce.getX(lt),ce.getY(lt))<.9){let St=1.2-.62*Math.sin((Pt+.96)/1.92*Math.PI);ce.setXYZ(lt,Math.cos(Pt)*St,Math.sin(Pt)*St,0)}}ce.needsUpdate=!0;let Me=Ie(Nt,j,Q("#fff1c9",.85),0,0,0);Me.rotation.set(-Math.PI/2,0,-Math.PI/2);let Le=Y(new ri(1.16,1.22,32,1,-.96,1.92));Ie(Nt,Le,Q("#ffd27c",.95),0,.012,0).rotation.copy(Me.rotation),Nt.userData.baseAngle=Nt.rotation.y}else if(!d&&!Ee&&!of.has(I.style))if(rt=new Ke,rt.name=`${I.style}-projectile`,re.add(rt),rt.position.copy(qe),rt.quaternion.setFromUnitVectors(af,De),I.style==="arrow"){let j=Ie(rt,Ne,Q("#c89a60"),0,0,-.18,.028,.76,.028);j.name="arrow-shaft",j.rotation.x=Math.PI/2;let ce=Ie(rt,Ze,Q("#e8f5ee"),0,0,.29,.095,.24,.055);ce.name="arrow-head",ce.rotation.x=Math.PI/2;let Me=Q("#fff0d1");Ie(rt,dt,Me,0,0,-.49,.2,.025,.2).name="arrow-fletching",Ie(rt,dt,Me,0,0,-.49,.025,.2,.2)}else if(I.style==="firebolt"){Ie(rt,ge,Q("#ff651c"),0,0,0,.23,.21,.31).name="firebolt-flame",Ie(rt,ge,Q("#fff0a2"),0,0,.12,.13,.13,.2);let j=Ie(rt,Ze,Q("#ff9b25",.8),0,0,-.29,.2,.58,.2);j.rotation.x=-Math.PI/2;for(let ce=0;ce<7;ce++){let Me=Ie(rt,ge,Q(ce%2?"#ffb344":"#ef5221",.65-ce*.065),Math.sin(ce*2.3)*.06,Math.cos(ce*2.3)*.06,-.32-ce*.13,.15-ce*.015);Me.name="fire-trail",Je.push(Me)}for(let ce=0;ce<6;ce++){let Me=Ie(rt,ge,Q("#ffdb79"),0,0,-.15-ce*.13,.032);Me.name="fire-spark",kt.push(Me)}}else if(I.style==="sorcerous_burst"){Ie(rt,ge,Q(ie,.55,!0),0,0,0,.4,.4,.4).name="burst-shell",Ie(rt,ge,Q("#ffffff"),0,0,0,.19,.19,.19).name="burst-core";let j=Y(new pn(1));for(let ce=0;ce<4;ce++){let Me=Ie(rt,j,Q(ce%2?"#ffffff":ie,.9),.45,0,0,.08,.15,.08);Me.name="burst-shard",Me.userData.phase=ce*Math.PI/2,kt.push(Me)}for(let ce=0;ce<6;ce++){let Me=Ie(rt,ge,Q(ie,.6-ce*.08,!0),Math.sin(ce*1.9)*.08,Math.cos(ce*2.7)*.08,-.26-ce*.15,.16-ce*.018);Me.name="burst-trail",Je.push(Me)}}else{let j=Y(new pn(1));Ie(rt,j,Q("#a18aff",.75),0,0,-.04,.22,.19,.42).name="missile-violet-shell",Ie(rt,j,Q("#a8fbff"),0,0,.12,.12,.1,.3).name="missile-cyan-dart";for(let ce=0;ce<5;ce++){let Me=Ie(rt,ge,Q(ce%2?"#ae80ff":"#65deff",.7-ce*.1),0,0,-.33-ce*.17,.1-ce*.014);Me.name="missile-trail",Je.push(Me)}}rt&&rt.traverse(j=>{j.userData.effectRole="projectile"});let yt=null,ne=null,Pe=null,Be=[],ke=new O(0,1,0),H=qe.distanceTo(st);if(!d&&I.style==="life_drain"){ne=Ie(re,Ne,Q("#3a2652",.85),0,0,0,.05,.01,.05),ne.name="drain-tendril",ne.quaternion.setFromUnitVectors(ke,De),yt=[];for(let j=0;j<10;j++){let ce=Ie(re,ge,Q(j%2?"#9be07a":"#d2f7b4",.9,!0),0,0,0,.065);ce.name="drain-mote",ce.visible=!1,yt.push({item:ce,phase:j/10,side:(j%3-1)*.2})}}if(!d&&I.style==="turn_undead"&&(ne=Ie(re,Ne,Q("#ffe9a0",.6,!0),0,0,0,.05,.01,.05),ne.name="turn-ray",ne.quaternion.setFromUnitVectors(ke,De),k)){Pe=new Ke,Pe.name="turn-sigil",re.add(Pe),Pe.position.set(qe.x,.1,qe.z);let j=Y(new Dt(1,.025,6,64)),ce=Ie(Pe,j,Q("#ffe9a0",.9,!0),0,0,0);ce.rotation.x=-Math.PI/2,ce.name="turn-wave";let Me=new Ke;Me.name="turn-seal",Pe.add(Me);let Le=Ie(Me,j,Q("#fff4c8",.95,!0),0,.01,0,.75,.75,.75);Le.rotation.x=-Math.PI/2;let lt=Ie(Me,j,Q("#ffd36b",.9,!0),0,.02,0,.5,.5,.5);lt.rotation.x=-Math.PI/2;for(let Pt=0;Pt<8;Pt++){let $e=Ie(Me,dt,Q("#fff4c8",.9,!0),0,.015,0,.03,.01,.75);$e.rotation.y=Pt*Math.PI/8}Pe.userData.waveReach=6.2}let Ye=new Ke;Ye.name=Ee?"second-wind-halo":"impact-burst",Ve.add(Ye);let ot=Y(new Dt(.49,Ee?.035:.025,6,40)),Qe=Ie(Ye,ot,Q(ie,.9),0,Ee?-.68:0,0);Qe.rotation.x=-Math.PI/2;let le=Ee?Ie(Ye,ot,Q("#c1ffd7",.6),0,.15,0):null;le&&(le.rotation.x=-Math.PI/2);let ft=[];if(I.outcome!=="miss")for(let j=0;j<(Ee?8:10);j++){let ce=j*Math.PI*2/(Ee?8:10),Me=new O(Math.cos(ce),Ee?.8:Math.sin(j*2.1)*.45,Math.sin(ce)),Le=Ie(Ye,Ee?dt:ge,Q(j%3?ie:Ee?"#d5ffe1":"#fff4d4"),0,0,0,Ee?.045:.07,Ee?.15:.07,Ee?.045:.07);ft.push({item:Le,velocity:Me})}let Ge=document.createElement("canvas");Ge.width=384,Ge.height=128;let Re=Ge.getContext("2d");if(I.style==="turn_undead"&&I.outcome==="hit"){let j=Ie(Ve,Ne,Q("#fff0b0",.22,!0),0,.5,0,.12,2.2,.12);j.name="turn-pillar";let ce=Y(new pn(1));for(let Me=0;Me<4;Me++){let Le=Ie(Ve,ce,Q("#ffe27a",.95,!0),0,.95,0,.06,.1,.02);Le.name="turn-rune",Le.userData.phase=Me*Math.PI/2,Be.push(Le)}}let U=I.text?String(I.text):I.style==="turn_undead"?I.outcome==="miss"?"RESISTS":"TURNED":I.style==="dreadful_glare"?I.outcome==="miss"?"RESISTS GLARE":"FRIGHTENED!":I.outcome==="miss"?"MISS":Ee?`+${I.amount}`:`\u2212${(Number(I.amount)||0)+(Number(I.rider)||0)}`,C=!!(I.crit&&I.outcome==="hit");if(C){let j=Ie(Ye,Y(new Dt(.72,.045,6,40)),Q("#ffd95e",.98,!0),0,.05,0);j.rotation.x=-Math.PI/2}Re.font=C?"900 78px system-ui, sans-serif":"800 74px system-ui, sans-serif",Re.textAlign="center",Re.textBaseline="middle",Re.strokeStyle="#0d1a1f",Re.lineWidth=14,Re.lineJoin="round";let $=I.style==="life_drain"&&I.outcome!=="miss"&&I.amount>0,we=I.outcome==="hit"&&Number(I.rider)>0?`+${I.rider} ${String((I.rider_types||[])[0]||"").toUpperCase()}`.trim():"",ae=I.style==="rotting_fist"&&I.outcome==="hit",be=I.subline?String(I.subline):C?$?"CRITICAL! \xB7 MAX HP":ae?"CRITICAL! \xB7 CURSED":"CRITICAL!":$?"MAX HP":we?ae?`${we} \xB7 CURSED`:we:ae?"CURSED":"";be&&(Re.font="800 62px system-ui, sans-serif");let pe=C?"#ffd95e":ie;Re.strokeText(U,192,be?50:67,368),Re.fillStyle=pe,Re.fillText(U,192,be?50:67,368),be&&(Re.font="800 29px system-ui, sans-serif",Re.lineWidth=8,Re.fillStyle=C?"#fff2a6":pe,Re.strokeText(be,192,102,368),Re.fillText(be,192,102,368));let ue=Y(new Ri(Ge));ue.colorSpace=rn;let he=Y(new hi({map:ue,transparent:!0,depthTest:!1,depthWrite:!1,toneMapped:!1})),Fe=new _i(he);Fe.name="combat-amount",Fe.renderOrder=30,Fe.userData.text=U,Fe.userData.effectRole="label",Fe.position.set(rf(G)[0],rf(G)[1],0),Ve.add(Fe),Fe.scale.set(1.9,.64,1);let W={event:I,group:re,resources:K,fades:Se,source:qe,target:st,direction:De,travel:rt,arc:Nt,impact:Ve,burst:Ye,halo:Qe,halo2:le,burstParticles:ft,label:Fe,textMaterial:he,sparks:kt,trail:Je,lane:G,start:oe,drain:yt,beam:ne,sigil:Pe,runes:Be,span:H,up:ke,impactAt:nt,releaseAt:Ue,swingDuration:V?180:360,duration:Xe,reduced:d};if(I.area?.cells&&(Kh[I.style]||I.variant==="area_cast")){let j=new Ke;j.name="battle-area",re.add(j);let ce=Y(new ni(.9,.9)),Me=Q(Kh[I.style]||ie,.28,!0);for(let[Le,lt]of I.area.cells)Ie(j,ce,Me,Le,.085,lt).rotation.x=-Math.PI/2}let fe=hn[I.style];return fe&&!d&&(W.custom=fe({event:I,group:re,impact:Ve,source:qe,target:st,direction:De,color:ie,mat:Q,mesh:Ie,own:Y,fades:Se,geo:{sphere:ge,cylinder:Ne,cone:Ze,box:dt},lane:G,first:k,releaseAt:Ue,impactAt:nt,duration:Xe,area:I.area||null,span:qe.distanceTo(st)})||null),r.push(W),W}function M(I,G,V=600){if(u||f)return!1;m();for(let X=r.length-1;X>=0;X--)I-r[X].start>=r[X].duration&&(y(r[X]),r.splice(X,1));for(;o.length&&I-o[0].received>aS;)o.shift();for(;r.length<oS&&o.length&&o[0].due<=I;)b(o.shift(),I);for(let X of r){let{event:k,travel:oe,arc:re,impact:K,source:Se,target:Y,direction:ge,halo:Ne,halo2:Ze,label:dt}=X,Q=I-X.start,Ie=Q-X.impactAt,qe=bt(Ie/(X.duration-X.impactAt),0,1);if(K.visible=Ie>=0,oe){oe.visible=Q>=X.releaseAt&&Q<X.impactAt;let De=bt((Q-X.releaseAt)/Math.max(1,X.impactAt-X.releaseAt),0,1);if(oe.position.lerpVectors(Se,Y,De),k.style==="magic_missile"){let ie=Math.sin(De*Math.PI)*(X.lane%2?-.35:.35);oe.position.x+=ge.z*ie,oe.position.z-=ge.x*ie,oe.position.y+=Math.sin(De*Math.PI)*(.2+X.lane*.12)}if(X.sparks.forEach((ie,Ve)=>{if(ie.userData.phase!==void 0){let Ee=Q*.014+ie.userData.phase,Ue=.48-De*.14;ie.position.set(Math.cos(Ee)*Ue,Math.sin(Ee)*Ue,0),ie.rotation.set(Ee,Ee*1.3,0);return}ie.position.x=Math.sin(Q*.02+Ve*2)*.22,ie.position.y=Math.cos(Q*.016+Ve*2)*.2}),k.style==="sorcerous_burst"){let ie=1+.18*Math.sin(Q*.03);oe.children.forEach(Ve=>{Ve.name==="burst-shell"&&Ve.scale.setScalar(.4*ie)})}}if(re){let De=Q-X.releaseAt;re.visible=De>=0&&De<X.swingDuration,re.rotation.y=re.userData.baseAngle+(De/X.swingDuration-.5)*1.15}if(X.drain){let De=bt((Q-X.releaseAt)/Math.max(1,X.impactAt-X.releaseAt),0,1),ie=X.beam;ie.visible=Q>=X.releaseAt,ie.scale.y=Math.max(.01,X.span*De),ie.position.copy(Se).addScaledVector(ge,X.span*De/2);for(let{item:Ve,phase:Ee,side:Ue}of X.drain){let nt=((Q-X.impactAt)/800+Ee)%1;Ve.visible=Q>=X.impactAt&&nt>=0;let Xe=bt(nt,0,1);Ve.position.lerpVectors(Y,Se,Xe),Ve.position.x+=ge.z*Ue*Math.sin(Xe*Math.PI),Ve.position.z-=ge.x*Ue*Math.sin(Xe*Math.PI),Ve.position.y+=Math.sin(Xe*Math.PI)*.3,Ve.scale.setScalar(.065*(1-Xe*.5))}}if(X.beam&&k.style==="turn_undead"){let De=X.beam,ie=bt((Q-X.releaseAt)/Math.max(1,X.impactAt-X.releaseAt),0,1);De.visible=Q>=X.releaseAt,De.scale.set(1,Math.max(.01,X.span*ie),1),De.position.copy(Se).addScaledVector(ge,X.span*ie/2)}if(X.sigil){let De=X.sigil,ie=Math.max(0,Q-X.releaseAt);De.visible=Q>=X.releaseAt;let Ve=De.getObjectByName("turn-wave"),Ee=De.getObjectByName("turn-seal"),Ue=bt(ie/Math.max(1,X.impactAt-X.releaseAt+350),0,1);Ve.scale.setScalar(.3+Ue*(De.userData.waveReach-.3)),Ee.rotation.y=ie*.004}for(let De of X.runes){let ie=Ie*.006+De.userData.phase;De.position.set(Math.cos(ie)*.45,.95+qe*.5,Math.sin(ie)*.45),De.rotation.y=ie}X.custom?.(Q,{elapsedImpact:Ie,phase:qe});let st=1-bt((qe-.45)/.55,0,1);for(let{material:De,opacity:ie}of X.fades)De.opacity=ie*st;if(re&&re.scale.setScalar(.8+Math.min(Q/360,1)*.2),K.visible){let De=k.style==="heal",ie=X.reduced?1:k.style==="life_drain"?1.35-Math.min(qe*2.5,1)*.85:.6+Math.min(qe*2.5,1)*.85;if(Ne.scale.setScalar(ie),Ze&&(Ze.scale.setScalar(ie*.85),Ze.position.y=X.reduced?.15:-.4+qe*1.1),X.burstParticles.forEach(({item:Ee,velocity:Ue},nt)=>{Ee.position.copy(Ue).multiplyScalar(X.reduced?.4:k.style==="life_drain"?.95-qe*.85:.12+qe*(De?.65:.85)),De&&(Ee.position.y+=-.35+(X.reduced?0:qe*.65)),Ee.scale.setScalar((De?.065:.075)*(1-qe*.7)),De?Ee.scale.y*=2.4:Ee.rotation.set(nt,qe*2,nt*.7)}),dt.position.y=rf(X.lane)[1]+(X.reduced?0:qe*.48),G){let Ue=2*G.position.distanceTo(Y)*Math.tan(Cn.degToRad(G.fov/2))/Math.max(1,V),nt=Math.max(.64,Ue*38);dt.scale.set(nt*3,nt,1)}X.textMaterial.opacity=st;let Ve=e.get(k.target_id);if(k.outcome!=="miss"&&Ie<250&&Ve&&Ve.data.x===k.target.x&&Ve.data.y===k.target.y)for(let Ee of Ve.ownMaterials){let Ue=(1-Ie/250)*1.15;Ue>=Ee.emissiveIntensity&&(Ee.emissive.set(De?"#5deba0":k.style==="turn_undead"?"#ffe27a":k.style==="life_drain"?"#7a4cc0":"#ff9a56"),Ee.emissiveIntensity=Ue)}}}return r.length>0||o.length>0}function P(I){d!==I&&(d=I,_(),t())}function R(I){f=I,f&&_()}function E(){return{encounterId:l,revision:c,lastSeen:h,active:i.children.length,queued:o.length,activeEffects:i.children.map(I=>({...I.userData})),queuedIds:o.map(({event:I})=>I.id),reducedMotion:d}}function A(){u||(_(),u=!0,i.removeFromParent())}function B(I,G,V,X){if(u||f||document.hidden)return;let k=I.filter(p);k.slice(0,qm.has(k[0]?.style)?12:8).forEach((oe,re)=>{o.push({event:oe,lane:re%5,timing:V,origin:X,first:re===0,due:G,received:G})}),o.length>vl&&o.splice(0,o.length-vl),t()}return{ingest:x,play:B,tick:M,clear:_,setReducedMotion:P,setHidden:R,getState:E,dispose:A}}function Jm(s,e,t){function n(m,y,_,p=s){let x=new Ke;x.name=m,x.position.set(...y),p.add(x),s.updateWorldMatrix(!0,!0);for(let b of _)x.attach(b);return x}let i=t==="skeleton"?.92:.77,r=n("right-shoulder",[.2,i,0],e.right),o=n("left-shoulder",[-.2,i,0],e.left),a=n("blade-grip",t==="skeleton"?[.12,.8,-.23]:[.33,.66,-.055],e.blade),l=n("bow-grip",[-.36,t==="skeleton"?.83:.065,-.08],e.bow);r.attach(a),o.attach(l);let c=new tn;c.name="head-anchor",c.position.set(0,1.12,-.1),s.add(c);let h=[r,o,a,l].map(m=>({object:m,rotation:m.rotation.clone(),position:m.position.clone()}));function u(){for(let m of h)m.object.rotation.copy(m.rotation),m.object.position.copy(m.position)}function d(m){a.visible=m==="slash"||t==="fighter"&&!m,l.visible=m==="arrow"||["goblin","skeleton"].includes(t)&&!m}d(null);function f(m,y){u(),d(m);let _=Cn.clamp(y/280,0,1),p=Cn.clamp((y-420)/380,0,1);if(m==="slash"){let x=Cn.clamp((y-280)/140,0,1);r.rotation.x+=(.65*_-2.1*x)*(1-p),r.rotation.z+=(-.55*_+.85*x)*(1-p)}else if(m==="arrow"){let x=_*(1-p);o.rotation.y-=.85*x,o.rotation.x+=.55*x,r.rotation.x+=.8*x,r.rotation.y-=.8*x}else r.rotation.x-=.9*_*(1-p),o.rotation.z-=.35*_*(1-p)}return{right:r,left:o,head:c,blade:a,bow:l,isSkinned:!1,reset:u,equip:d,pose:f,walk(){},idle(){},hit(){},death(){return!1}}}var lf=280,uS={slash:360,rotting_fist:380,heal:280,turn_undead:520,life_drain:460,dreadful_glare:480,sacred_flame:560},jh=s=>uS[s]??730,Qm=s=>Math.max(820,jh(s)+650);function cf(s,e){if(e===Cd)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),s;if(e===zo||e===ml){let t=s.getIndex();if(t===null){let r=[],o=s.getAttribute("position");if(o!==void 0){for(let a=0;a<o.count;a++)r.push(a);s.setIndex(r),t=s.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),s}let n=t.count-2,i=[];if(e===zo)for(let r=1;r<=n;r++)i.push(t.getX(0)),i.push(t.getX(r)),i.push(t.getX(r+1));else for(let r=0;r<n;r++)r%2===0?(i.push(t.getX(r)),i.push(t.getX(r+1)),i.push(t.getX(r+2))):(i.push(t.getX(r+2)),i.push(t.getX(r+1)),i.push(t.getX(r)));return i.length/3!==n&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),s.setIndex(i),s.clearGroups(),s}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),s}function $h(s){let e=new Map,t=new Map,n=s.clone();return eg(s,n,function(i,r){e.set(r,i),t.set(i,r)}),n.traverse(function(i){if(!i.isSkinnedMesh)return;let r=i,o=e.get(i),a=o.skeleton.bones;r.skeleton=o.skeleton.clone(),r.bindMatrix.copy(o.bindMatrix),r.skeleton.bones=a.map(function(l){return t.get(l)}),r.bind(r.skeleton,r.bindMatrix)}),n}function eg(s,e,t){t(s,e);for(let n=0;n<s.children.length;n++)eg(s.children[n],e.children[n],t)}var Yo=class extends rs{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(t){return new gf(t)}),this.register(function(t){return new _f(t)}),this.register(function(t){return new yf(t)}),this.register(function(t){return new Af(t)}),this.register(function(t){return new Rf(t)}),this.register(function(t){return new Cf(t)}),this.register(function(t){return new vf(t)}),this.register(function(t){return new bf(t)}),this.register(function(t){return new Mf(t)}),this.register(function(t){return new Sf(t)}),this.register(function(t){return new mf(t)}),this.register(function(t){return new Ef(t)}),this.register(function(t){return new xf(t)}),this.register(function(t){return new wf(t)}),this.register(function(t){return new Tf(t)}),this.register(function(t){return new ff(t)}),this.register(function(t){return new Zh(t,$t.EXT_MESHOPT_COMPRESSION)}),this.register(function(t){return new Zh(t,$t.KHR_MESHOPT_COMPRESSION)}),this.register(function(t){return new Pf(t)})}load(e,t,n,i){let r=this,o;if(this.resourcePath!=="")o=this.resourcePath;else if(this.path!==""){let c=Ps.extractUrlBase(e);o=Ps.resolveURL(c,this.path)}else o=Ps.extractUrlBase(e);this.manager.itemStart(e);let a=function(c){i?i(c):console.error(c),r.manager.itemError(e),r.manager.itemEnd(e)},l=new Io(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(c){try{r.parse(c,o,function(h){t(h),r.manager.itemEnd(e)},a)}catch(h){a(h)}},n,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,i){let r,o={},a={},l=new TextDecoder;if(typeof e=="string")r=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===rg){try{o[$t.KHR_BINARY_GLTF]=new If(e)}catch(u){i&&i(u);return}r=JSON.parse(o[$t.KHR_BINARY_GLTF].content)}else r=JSON.parse(l.decode(e));else r=e;if(r.asset===void 0||r.asset.version[0]<2){i&&i(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let c=new Ff(r,{path:t||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let h=0;h<this.pluginCallbacks.length;h++){let u=this.pluginCallbacks[h](c);u.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[u.name]=u,o[u.name]=!0}if(r.extensionsUsed)for(let h=0;h<r.extensionsUsed.length;++h){let u=r.extensionsUsed[h],d=r.extensionsRequired||[];switch(u){case $t.KHR_MATERIALS_UNLIT:o[u]=new pf;break;case $t.KHR_DRACO_MESH_COMPRESSION:o[u]=new Df(r,this.dracoLoader);break;case $t.KHR_TEXTURE_TRANSFORM:o[u]=new Lf;break;case $t.KHR_MESH_QUANTIZATION:o[u]=new Nf;break;default:d.indexOf(u)>=0&&a[u]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+u+'".')}}c.setExtensions(o),c.setPlugins(a),c.parse(n,i)}parseAsync(e,t){let n=this;return new Promise(function(i,r){n.parse(e,t,i,r)})}};function dS(){let s={};return{get:function(e){return s[e]},add:function(e,t){s[e]=t},remove:function(e){delete s[e]},removeAll:function(){s={}}}}function Pn(s,e,t){let n=s.json.materials[e];return n.extensions&&n.extensions[t]?n.extensions[t]:null}var $t={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},ff=class{constructor(e){this.parser=e,this.name=$t.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,i=t.length;n<i;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n="light:"+e,i=t.cache.get(n);if(i)return i;let r=t.json,l=((r.extensions&&r.extensions[this.name]||{}).lights||[])[e],c,h=new it(16777215);l.color!==void 0&&h.setRGB(l.color[0],l.color[1],l.color[2],ci);let u=l.range!==void 0?l.range:0;switch(l.type){case"directional":c=new Hi(h),c.target.position.set(0,0,-1),c.add(c.target);break;case"point":c=new di(h),c.distance=u;break;case"spot":c=new Pr(h),c.distance=u,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,c.angle=l.spot.outerConeAngle,c.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,c.target.position.set(0,0,-1),c.add(c.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return c.position.set(0,0,0),cs(c,l),l.intensity!==void 0&&(c.intensity=l.intensity),c.name=t.createUniqueName(l.name||"light_"+e),i=Promise.resolve(c),t.cache.add(n,i),i}getDependency(e,t){if(e==="light")return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],a=(r.extensions&&r.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return n._getNodeRef(t.cache,a,l)})}},pf=class{constructor(){this.name=$t.KHR_MATERIALS_UNLIT}getMaterialType(){return Jt}extendParams(e,t,n){let i=[];e.color=new it(1,1,1),e.opacity=1;let r=t.pbrMetallicRoughness;if(r){if(Array.isArray(r.baseColorFactor)){let o=r.baseColorFactor;e.color.setRGB(o[0],o[1],o[2],ci),e.opacity=o[3]}r.baseColorTexture!==void 0&&i.push(n.assignTexture(e,"map",r.baseColorTexture,rn))}return Promise.all(i)}},mf=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},gf=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatMap",n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"clearcoatRoughnessMap",n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(i.push(this.parser.assignTexture(t,"clearcoatNormalMap",n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let r=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new Ae(r,r)}return Promise.all(i)}},_f=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.diffuseRoughness=n.diffuseRoughnessFactor!==void 0?n.diffuseRoughnessFactor:0,n.diffuseRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"diffuseRoughnessMap",n.diffuseRoughnessTexture)),Promise.all(i)}},yf=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_DISPERSION}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion!==void 0?n.dispersion:0),Promise.resolve()}},xf=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceMap",n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"iridescenceThicknessMap",n.iridescenceThicknessTexture)),Promise.all(i)}},vf=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_SHEEN}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];if(t.sheenColor=new it(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let r=n.sheenColorFactor;t.sheenColor.setRGB(r[0],r[1],r[2],ci)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenColorMap",n.sheenColorTexture,rn)),n.sheenRoughnessTexture!==void 0&&i.push(this.parser.assignTexture(t,"sheenRoughnessMap",n.sheenRoughnessTexture)),Promise.all(i)}},bf=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&i.push(this.parser.assignTexture(t,"transmissionMap",n.transmissionTexture)),Promise.all(i)}},Mf=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_VOLUME}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.thickness=n.thicknessFactor!==void 0?n.thicknessFactor:0,n.thicknessTexture!==void 0&&i.push(this.parser.assignTexture(t,"thicknessMap",n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let r=n.attenuationColor||[1,1,1];return t.attenuationColor=new it().setRGB(r[0],r[1],r[2],ci),Promise.all(i)}},Sf=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_IOR}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);return n===null||(t.ior=n.ior!==void 0?n.ior:1.5,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},Ef=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_SPECULAR}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];t.specularIntensity=n.specularFactor!==void 0?n.specularFactor:1,n.specularTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularIntensityMap",n.specularTexture));let r=n.specularColorFactor||[1,1,1];return t.specularColor=new it().setRGB(r[0],r[1],r[2],ci),n.specularColorTexture!==void 0&&i.push(this.parser.assignTexture(t,"specularColorMap",n.specularColorTexture,rn)),Promise.all(i)}},Tf=class{constructor(e){this.parser=e,this.name=$t.EXT_MATERIALS_BUMP}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return t.bumpScale=n.bumpFactor!==void 0?n.bumpFactor:1,n.bumpTexture!==void 0&&i.push(this.parser.assignTexture(t,"bumpMap",n.bumpTexture)),Promise.all(i)}},wf=class{constructor(e){this.parser=e,this.name=$t.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return Pn(this.parser,e,this.name)!==null?ui:null}extendMaterialParams(e,t){let n=Pn(this.parser,e,this.name);if(n===null)return Promise.resolve();let i=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&i.push(this.parser.assignTexture(t,"anisotropyMap",n.anisotropyTexture)),Promise.all(i)}},Af=class{constructor(e){this.parser=e,this.name=$t.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,i=n.textures[e];if(!i.extensions||!i.extensions[this.name])return null;let r=i.extensions[this.name],o=t.options.ktx2Loader;if(!o){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return t.loadTextureImage(e,r.source,o)}},Rf=class{constructor(e){this.parser=e,this.name=$t.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=i.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},Cf=class{constructor(e){this.parser=e,this.name=$t.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,i=n.json,r=i.textures[e];if(!r.extensions||!r.extensions[t])return null;let o=r.extensions[t],a=i.images[o.source],l=n.textureLoader;if(a.uri){let c=n.options.manager.getHandler(a.uri);c!==null&&(l=c)}return n.loadTextureImage(e,o.source,l)}},Zh=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let i=n.extensions[this.name],r=this.parser.getDependency("buffer",i.buffer),o=this.parser.options.meshoptDecoder;if(!o||!o.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return r.then(function(a){let l=i.byteOffset||0,c=i.byteLength||0,h=i.count,u=i.byteStride,d=new Uint8Array(a,l,c);return o.decodeGltfBufferAsync?o.decodeGltfBufferAsync(h,u,d,i.mode,i.filter).then(function(f){return f.buffer}):o.ready.then(function(){let f=new ArrayBuffer(h*u);return o.decodeGltfBuffer(new Uint8Array(f),h,u,d,i.mode,i.filter),f})})}else return null}},Pf=class{constructor(e){this.name=$t.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let i=t.meshes[n.mesh];for(let c of i.primitives)if(c.mode!==zi.TRIANGLES&&c.mode!==zi.TRIANGLE_STRIP&&c.mode!==zi.TRIANGLE_FAN&&c.mode!==void 0)return null;let o=n.extensions[this.name].attributes,a=[],l={};for(let c in o)a.push(this.parser.getDependency("accessor",o[c]).then(h=>(l[c]=h,l[c])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(c=>{let h=c.pop(),u=h.isGroup?h.children:[h],d=c[0].count,f=[];for(let m of u){let y=new At,_=new O,p=new _n,x=new O(1,1,1),b=new bn(m.geometry,m.material,d);for(let P=0;P<d;P++)l.TRANSLATION&&_.fromBufferAttribute(l.TRANSLATION,P),l.ROTATION&&p.fromBufferAttribute(l.ROTATION,P),l.SCALE&&x.fromBufferAttribute(l.SCALE,P),b.setMatrixAt(P,y.compose(_,p,x));let M=null;for(let P in l)if(P==="_COLOR_0"){let R=l[P];b.instanceColor=new Ss(R.array,R.itemSize,R.normalized)}else if(P!=="TRANSLATION"&&P!=="ROTATION"&&P!=="SCALE"){if(M===null){let E=b.geometry;M=new nn,M.name=E.name;for(let A in E.attributes)M.setAttribute(A,E.attributes[A]);for(let A in E.morphAttributes)M.morphAttributes[A]=E.morphAttributes[A];E.index!==null&&M.setIndex(E.index),M.morphTargetsRelative=E.morphTargetsRelative;for(let A of E.groups)M.addGroup(A.start,A.count,A.materialIndex);E.boundingBox!==null&&(M.boundingBox=E.boundingBox.clone()),E.boundingSphere!==null&&(M.boundingSphere=E.boundingSphere.clone()),M.drawRange.start=E.drawRange.start,M.drawRange.count=E.drawRange.count,M.userData=Object.assign({},E.userData),b.geometry=M}let R=l[P];M.setAttribute(P,new Ss(R.array,R.itemSize,R.normalized))}tn.prototype.copy.call(b,m),this.parser.assignFinalMaterial(b),f.push(b)}return h.isGroup?(h.clear(),h.add(...f),h):f[0]}))}},rg="glTF",bl=12,tg={JSON:1313821514,BIN:5130562},If=class{constructor(e){this.name=$t.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,bl),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==rg)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let i=this.header.length-bl,r=new DataView(e,bl),o=0;for(;o<i;){let a=r.getUint32(o,!0);o+=4;let l=r.getUint32(o,!0);if(o+=4,l===tg.JSON){let c=new Uint8Array(e,bl+o,a);this.content=n.decode(c)}else if(l===tg.BIN){let c=bl+o;this.body=e.slice(c,c+a)}o+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Df=class{constructor(e,t){if(!t)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=$t.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,i=this.dracoLoader,r=e.extensions[this.name].bufferView,o=e.extensions[this.name].attributes,a={},l={},c={};for(let h in o){let u=Of[h]||h.toLowerCase();a[u]=o[h]}for(let h in e.attributes){let u=Of[h]||h.toLowerCase();if(o[h]!==void 0){let d=n.accessors[e.attributes[h]],f=qo[d.componentType];c[u]=f.name,l[u]=d.normalized===!0}}return t.getDependency("bufferView",r).then(function(h){return new Promise(function(u,d){i.decodeDracoFile(h,function(f){for(let m in f.attributes){let y=f.attributes[m],_=l[m];_!==void 0&&(y.normalized=_)}u(f)},a,c,ci,d)})})}},Lf=class{constructor(){this.name=$t.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let n=Math.cos(e.rotation),i=Math.sin(e.rotation);e.matrix.set(e.repeat.x*n,e.repeat.y*i,e.offset.x,-e.repeat.x*i,e.repeat.y*n,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Nf=class{constructor(){this.name=$t.KHR_MESH_QUANTIZATION}},Jh=class extends ss{constructor(e,t,n,i){super(e,t,n,i)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,i=this.valueSize,r=e*i*3+i;for(let o=0;o!==i;o++)t[o]=n[r+o];return t}interpolate_(e,t,n,i){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,l=a*2,c=a*3,h=i-t,u=(n-t)/h,d=u*u,f=d*u,m=e*c,y=m-c,_=-2*f+3*d,p=f-d,x=1-_,b=p-d+u;for(let M=0;M!==a;M++){let P=o[y+M+a],R=o[y+M+l]*h,E=o[m+M+a],A=o[m+M]*h;r[M]=x*P+b*R+_*E+p*A}return r}},fS=new _n,Uf=class extends Jh{interpolate_(e,t,n,i){let r=super.interpolate_(e,t,n,i);return fS.fromArray(r).normalize().toArray(r),r}},zi={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},qo={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},ng={9728:yn,9729:Bn,9984:th,9985:Fo,9986:Nr,9987:Bi},ig={33071:mi,33648:fo,10497:kn},hf={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Of={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},tr={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},pS={CUBICSPLINE:void 0,LINEAR:_r,STEP:gr},uf={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function mS(s){return s.DefaultMaterial===void 0&&(s.DefaultMaterial=new sn({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:Fi})),s.DefaultMaterial}function Or(s,e,t){for(let n in t.extensions)s[n]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[n]=t.extensions[n])}function cs(s,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(s.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function gS(s,e,t){let n=!1,i=!1,r=!1;for(let c=0,h=e.length;c<h;c++){let u=e[c];if(u.POSITION!==void 0&&(n=!0),u.NORMAL!==void 0&&(i=!0),u.COLOR_0!==void 0&&(r=!0),n&&i&&r)break}if(!n&&!i&&!r)return Promise.resolve(s);let o=[],a=[],l=[];for(let c=0,h=e.length;c<h;c++){let u=e[c];if(n){let d=u.POSITION!==void 0?t.getDependency("accessor",u.POSITION):s.attributes.position;o.push(d)}if(i){let d=u.NORMAL!==void 0?t.getDependency("accessor",u.NORMAL):s.attributes.normal;a.push(d)}if(r){let d=u.COLOR_0!==void 0?t.getDependency("accessor",u.COLOR_0):s.attributes.color;l.push(d)}}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l)]).then(function(c){let h=c[0],u=c[1],d=c[2];return n&&(s.morphAttributes.position=h),i&&(s.morphAttributes.normal=u),r&&(s.morphAttributes.color=d),s.morphTargetsRelative=!0,s})}function _S(s,e){if(s.updateMorphTargets(),e.weights!==void 0)for(let t=0,n=e.weights.length;t<n;t++)s.morphTargetInfluences[t]=e.weights[t];if(e.extras&&Array.isArray(e.extras.targetNames)){let t=e.extras.targetNames;if(s.morphTargetInfluences.length===t.length){s.morphTargetDictionary={};for(let n=0,i=t.length;n<i;n++)s.morphTargetDictionary[t[n]]=n}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function yS(s){let e,t=s.extensions&&s.extensions[$t.KHR_DRACO_MESH_COMPRESSION];if(t?e="draco:"+t.bufferView+":"+t.indices+":"+df(t.attributes):e=s.indices+":"+df(s.attributes)+":"+s.mode,s.targets!==void 0)for(let n=0,i=s.targets.length;n<i;n++)e+=":"+df(s.targets[n]);return e}function df(s){let e="",t=Object.keys(s).sort();for(let n=0,i=t.length;n<i;n++)e+=t[n]+":"+s[t[n]]+";";return e}function Hf(s){switch(s){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function xS(s){return s.search(/\.jpe?g($|\?)/i)>0||s.search(/^data\:image\/jpeg/)===0?"image/jpeg":s.search(/\.webp($|\?)/i)>0||s.search(/^data\:image\/webp/)===0?"image/webp":s.search(/\.ktx2($|\?)/i)>0||s.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var vS=new At,Ff=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new dS,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let n=!1,i=-1,r=!1,o=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);i=n&&l?parseInt(l[1],10):-1,r=a.indexOf("Firefox")>-1,o=r?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||n&&i<17||r&&o<98?(this.textureLoader=new Ka(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new $a(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Io(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,i=this.json,r=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(o){return o._markDefs&&o._markDefs()}),Promise.all(this._invokeAll(function(o){return o.beforeRoot&&o.beforeRoot()})).then(function(){return Promise.all([n.getDependencies("scene"),n.getDependencies("animation"),n.getDependencies("camera")])}).then(function(o){let a={scene:o[0][i.scene||0],scenes:o[0],animations:o[1],cameras:o[2],asset:i.asset,parser:n,userData:{}};return Or(r,a,i),cs(a,i),Promise.all(n._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let i=0,r=t.length;i<r;i++){let o=t[i].joints;for(let a=0,l=o.length;a<l;a++)e[o[a]].isBone=!0}for(let i=0,r=e.length;i<r;i++){let o=e[i];o.mesh!==void 0&&(this._addNodeRef(this.meshCache,o.mesh),o.skin!==void 0&&(n[o.mesh].isSkinnedMesh=!0)),o.camera!==void 0&&this._addNodeRef(this.cameraCache,o.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let i=n.clone(),r=(o,a)=>{let l=this.associations.get(o);l!=null&&this.associations.set(a,l);for(let[c,h]of o.children.entries())r(h,a.children[c])};return r(n,i),i.name+="_instance_"+e.uses[t]++,i}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let i=e(t[n]);if(i)return i}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let i=0;i<t.length;i++){let r=e(t[i]);r&&n.push(r)}return n}getDependency(e,t){let n=e+":"+t,i=this.cache.get(n);if(!i){switch(e){case"scene":i=this.loadScene(t);break;case"node":i=this._invokeOne(function(r){return r.loadNode&&r.loadNode(t)});break;case"mesh":i=this._invokeOne(function(r){return r.loadMesh&&r.loadMesh(t)});break;case"accessor":i=this.loadAccessor(t);break;case"bufferView":i=this._invokeOne(function(r){return r.loadBufferView&&r.loadBufferView(t)});break;case"buffer":i=this.loadBuffer(t);break;case"material":i=this._invokeOne(function(r){return r.loadMaterial&&r.loadMaterial(t)});break;case"texture":i=this._invokeOne(function(r){return r.loadTexture&&r.loadTexture(t)});break;case"skin":i=this.loadSkin(t);break;case"animation":i=this._invokeOne(function(r){return r.loadAnimation&&r.loadAnimation(t)});break;case"camera":i=this.loadCamera(t);break;default:if(i=this._invokeOne(function(r){return r!=this&&r.getDependency&&r.getDependency(e,t)}),!i)throw new Error("Unknown type: "+e);break}this.cache.add(n,i)}return i}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,i=this.json[e+(e==="mesh"?"es":"s")]||[];t=Promise.all(i.map(function(r,o){return n.getDependency(e,o)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+t.type+" buffer type is not supported.");if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[$t.KHR_BINARY_GLTF].body);let i=this.options;return new Promise(function(r,o){n.load(Ps.resolveURL(t.uri,i.path),r,void 0,function(){o(new Error('THREE.GLTFLoader: Failed to load buffer "'+t.uri+'".'))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency("buffer",t.buffer).then(function(n){let i=t.byteLength||0,r=t.byteOffset||0;return n.slice(r,r+i)})}loadAccessor(e){let t=this,n=this.json,i=this.json.accessors[e];if(i.bufferView===void 0&&i.sparse===void 0){let o=hf[i.type],a=qo[i.componentType],l=i.normalized===!0,c=new a(i.count*o);return Promise.resolve(new ei(c,o,l))}let r=[];return i.bufferView!==void 0?r.push(this.getDependency("bufferView",i.bufferView)):r.push(null),i.sparse!==void 0&&(r.push(this.getDependency("bufferView",i.sparse.indices.bufferView)),r.push(this.getDependency("bufferView",i.sparse.values.bufferView))),Promise.all(r).then(function(o){let a=o[0],l=hf[i.type],c=qo[i.componentType],h=c.BYTES_PER_ELEMENT,u=h*l,d=i.byteOffset||0,f=i.bufferView!==void 0?n.bufferViews[i.bufferView].byteStride:void 0,m=i.normalized===!0,y,_;if(f&&f!==u){let p=Math.floor(d/f),x="InterleavedBuffer:"+i.bufferView+":"+i.componentType+":"+p+":"+i.count,b=t.cache.get(x);b||(y=new c(a,p*f,i.count*f/h),b=new vr(y,f/h),t.cache.add(x,b)),_=new Xs(b,l,d%f/h,m)}else a===null?y=new c(i.count*l):y=new c(a,d,i.count*l),_=new ei(y,l,m);if(i.sparse!==void 0){let p=hf.SCALAR,x=qo[i.sparse.indices.componentType],b=i.sparse.indices.byteOffset||0,M=i.sparse.values.byteOffset||0,P=new x(o[1],b,i.sparse.count*p),R=new c(o[2],M,i.sparse.count*l);a!==null&&(_=new ei(_.array.slice(),_.itemSize,_.normalized)),_.normalized=!1;for(let E=0,A=P.length;E<A;E++){let B=P[E];if(_.setX(B,R[E*l]),l>=2&&_.setY(B,R[E*l+1]),l>=3&&_.setZ(B,R[E*l+2]),l>=4&&_.setW(B,R[E*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}_.normalized=m}return _})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,o=t.images[r],a=this.textureLoader;if(o.uri){let l=n.manager.getHandler(o.uri);l!==null&&(a=l)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let i=this,r=this.json,o=r.textures[e],a=r.images[t],l=(a.uri||a.bufferView)+":"+o.sampler;if(this.textureCache[l])return this.textureCache[l];let c=this.loadImageSource(t,n).then(function(h){h.flipY=!1,h.name=o.name||a.name||"",h.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(h.name=a.uri);let d=(r.samplers||{})[o.sampler]||{};return h.magFilter=ng[d.magFilter]||Bn,h.minFilter=ng[d.minFilter]||Bi,h.wrapS=ig[d.wrapS]||kn,h.wrapT=ig[d.wrapT]||kn,h.generateMipmaps=!h.isCompressedTexture&&h.minFilter!==yn&&h.minFilter!==Bn,i.associations.set(h,{textures:e}),h}).catch(function(){return null});return this.textureCache[l]=c,c}loadImageSource(e,t){let n=this,i=this.json,r=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(d=>d.clone());let o=i.images[e],a=self.URL||self.webkitURL,l=o.uri||"",c=!1,h;if(t.isKTX2Loader===!0&&o.bufferView!==void 0)h=n.getDependency("bufferView",o.bufferView).then(function(d){return new Promise(function(f,m){t.parse(d,f,m)})});else{if(o.bufferView!==void 0)l=n.getDependency("bufferView",o.bufferView).then(function(d){c=!0;let f=new Blob([d],{type:o.mimeType});return l=a.createObjectURL(f),l});else if(o.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");h=Promise.resolve(l).then(function(d){return new Promise(function(f,m){let y=f;t.isImageBitmapLoader===!0&&(y=function(_){let p=new Ln(_);p.needsUpdate=!0,f(p)}),t.load(Ps.resolveURL(d,r.path),y,void 0,m)})})}let u=h.then(function(d){return c===!0&&a.revokeObjectURL(l),cs(d,o),d.userData.mimeType=o.mimeType||xS(o.uri),d}).catch(function(d){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),d});return this.sourceCache[e]=u,u}assignTexture(e,t,n,i){let r=this;return this.getDependency("texture",n.index).then(function(o){if(!o)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(o=o.clone(),o.channel=n.texCoord),r.extensions[$t.KHR_TEXTURE_TRANSFORM]){let a=n.extensions!==void 0?n.extensions[$t.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=r.associations.get(o);o=r.extensions[$t.KHR_TEXTURE_TRANSFORM].extendTexture(o,a),r.associations.set(o,l)}}return i!==void 0&&(o.colorSpace=i),e[t]=o,o})}assignFinalMaterial(e){let t=e.geometry,n=e.material,i=t.attributes.tangent===void 0,r=t.attributes.color!==void 0,o=t.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new Mo,ti.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,l.sizeAttenuation=!1,this.cache.add(a,l)),n=l}else if(e.isLine){let a="LineBasicMaterial:"+n.uuid,l=this.cache.get(a);l||(l=new bo,ti.prototype.copy.call(l,n),l.color.copy(n.color),l.map=n.map,this.cache.add(a,l)),n=l}if(i||r||o){let a="ClonedMaterial:"+n.uuid+":";i&&(a+="derivative-tangents:"),r&&(a+="vertex-colors:"),o&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=n.clone(),r&&(l.vertexColors=!0),o&&(l.flatShading=!0),i&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(n))),n=l}e.material=n}getMaterialType(){return sn}loadMaterial(e){let t=this,n=this.json,i=this.extensions,r=n.materials[e],o,a={},l=r.extensions||{},c=[];if(l[$t.KHR_MATERIALS_UNLIT]){let u=i[$t.KHR_MATERIALS_UNLIT];o=u.getMaterialType(),c.push(u.extendParams(a,r,t))}else{let u=r.pbrMetallicRoughness||{};if(a.color=new it(1,1,1),a.opacity=1,Array.isArray(u.baseColorFactor)){let d=u.baseColorFactor;a.color.setRGB(d[0],d[1],d[2],ci),a.opacity=d[3]}u.baseColorTexture!==void 0&&c.push(t.assignTexture(a,"map",u.baseColorTexture,rn)),a.metalness=u.metallicFactor!==void 0?u.metallicFactor:1,a.roughness=u.roughnessFactor!==void 0?u.roughnessFactor:1,u.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(a,"metalnessMap",u.metallicRoughnessTexture)),c.push(t.assignTexture(a,"roughnessMap",u.metallicRoughnessTexture))),o=this._invokeOne(function(d){return d.getMaterialType&&d.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(d){return d.extendMaterialParams&&d.extendMaterialParams(e,a)})))}r.doubleSided===!0&&(a.side=wn);let h=r.alphaMode||uf.OPAQUE;if(h===uf.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,h===uf.MASK&&(a.alphaTest=r.alphaCutoff!==void 0?r.alphaCutoff:.5)),r.normalTexture!==void 0&&o!==Jt&&(c.push(t.assignTexture(a,"normalMap",r.normalTexture)),a.normalScale=new Ae(1,1),r.normalTexture.scale!==void 0)){let u=r.normalTexture.scale;a.normalScale.set(u,u)}if(r.occlusionTexture!==void 0&&o!==Jt&&(c.push(t.assignTexture(a,"aoMap",r.occlusionTexture)),r.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=r.occlusionTexture.strength)),r.emissiveFactor!==void 0&&o!==Jt){let u=r.emissiveFactor;a.emissive=new it().setRGB(u[0],u[1],u[2],ci)}return r.emissiveTexture!==void 0&&o!==Jt&&c.push(t.assignTexture(a,"emissiveMap",r.emissiveTexture,rn)),Promise.all(c).then(function(){let u=new o(a);return r.name&&(u.name=r.name),cs(u,r),t.associations.set(u,{materials:e}),r.extensions&&Or(i,u,r),u})}createUniqueName(e){let t=fn.sanitizeNodeName(e||"");return t in this.nodeNamesUsed?t+"_"+ ++this.nodeNamesUsed[t]:(this.nodeNamesUsed[t]=0,t)}loadGeometries(e){let t=this,n=this.extensions,i=this.primitiveCache;function r(a){return n[$t.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,t).then(function(l){return sg(l,a,t)})}let o=[];for(let a=0,l=e.length;a<l;a++){let c=e[a],h=yS(c),u=i[h];if(u)o.push(u.promise);else{let d;c.extensions&&c.extensions[$t.KHR_DRACO_MESH_COMPRESSION]?d=r(c):d=sg(new nn,c,t),c.mode===zi.TRIANGLE_STRIP?d=d.then(f=>cf(f,ml)):c.mode===zi.TRIANGLE_FAN&&(d=d.then(f=>cf(f,zo))),i[h]={primitive:c,promise:d},o.push(d)}}return Promise.all(o)}loadMesh(e){let t=this,n=this.json,i=this.extensions,r=n.meshes[e],o=r.primitives,a=[];for(let l=0,c=o.length;l<c;l++){let h=o[l].material===void 0?mS(this.cache):this.getDependency("material",o[l].material);a.push(h)}return a.push(t.loadGeometries(o)),Promise.all(a).then(async function(l){let c=l.slice(0,l.length-1),h=l[l.length-1],u=[];for(let f=0,m=h.length;f<m;f++){let y=h[f],_=o[f],p,x=c[f];if(_.mode===zi.TRIANGLES||_.mode===zi.TRIANGLE_STRIP||_.mode===zi.TRIANGLE_FAN||_.mode===void 0){let b=r.isSkinnedMesh===!0,M=y.hasAttribute("skinIndex")&&y.hasAttribute("skinWeight");b&&M===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),p=b&&M?new Ca(y,x):new Xt(y,x),p.isSkinnedMesh===!0&&p.normalizeSkinWeights()}else if(_.mode===zi.LINES)p=new Ia(y,x);else if(_.mode===zi.LINE_STRIP)p=new br(y,x);else if(_.mode===zi.LINE_LOOP)p=new Da(y,x);else if(_.mode===zi.POINTS)p=new La(y,x);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+_.mode);Object.keys(p.geometry.morphAttributes).length>0&&_S(p,r),p.name=t.createUniqueName(r.name||"mesh_"+e),cs(p,r),_.extensions&&Or(i,p,_),t.assignFinalMaterial(p),u.push(p)}for(let f=0,m=u.length;f<m;f++)t.associations.set(u[f],{meshes:e,primitives:f});if(u.length===1)return r.extensions&&Or(i,u[0],r),u[0];let d=new Ke;r.extensions&&Or(i,d,r),t.associations.set(d,{meshes:e});for(let f=0,m=u.length;f<m;f++)d.add(u[f]);return d})}loadCamera(e){let t,n=this.json.cameras[e],i=n[n.type];if(!i){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return n.type==="perspective"?t=new Hn(Cn.radToDeg(i.yfov),i.aspectRatio||1,i.znear||1,i.zfar||2e6):n.type==="orthographic"&&(t=new ji(-i.xmag,i.xmag,i.ymag,-i.ymag,i.znear,i.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),cs(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let i=0,r=t.joints.length;i<r;i++)n.push(this._loadNodeShallow(t.joints[i]));return t.inverseBindMatrices!==void 0?n.push(this.getDependency("accessor",t.inverseBindMatrices)):n.push(null),Promise.all(n).then(function(i){let r=i.pop(),o=i,a=[],l=[];for(let c=0,h=o.length;c<h;c++){let u=o[c];if(u){a.push(u);let d=new At;r!==null&&d.fromArray(r.array,c*16),l.push(d)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',t.joints[c])}return new Pa(a,l)})}loadAnimation(e){let t=this.json,n=this,i=t.animations[e],r=i.name?i.name:"animation_"+e,o=[],a=[],l=[],c=[],h=[];for(let u=0,d=i.channels.length;u<d;u++){let f=i.channels[u],m=i.samplers[f.sampler],y=f.target,_=y.node,p=i.parameters!==void 0?i.parameters[m.input]:m.input,x=i.parameters!==void 0?i.parameters[m.output]:m.output;y.node!==void 0&&(o.push(this.getDependency("node",_)),a.push(this.getDependency("accessor",p)),l.push(this.getDependency("accessor",x)),c.push(m),h.push(y))}return Promise.all([Promise.all(o),Promise.all(a),Promise.all(l),Promise.all(c),Promise.all(h)]).then(function(u){let d=u[0],f=u[1],m=u[2],y=u[3],_=u[4],p=[];for(let b=0,M=d.length;b<M;b++){let P=d[b],R=f[b],E=m[b],A=y[b],B=_[b];if(P===void 0)continue;P.updateMatrix&&P.updateMatrix();let I=n._createAnimationTracks(P,R,E,A,B);if(I)for(let G=0;G<I.length;G++)p.push(I[G])}let x=new Ar(r,void 0,p);return cs(x,i),x})}createNodeMesh(e){let t=this.json,n=this,i=t.nodes[e];return i.mesh===void 0?null:n.getDependency("mesh",i.mesh).then(function(r){let o=n._getNodeRef(n.meshCache,i.mesh,r);return i.weights!==void 0&&o.traverse(function(a){if(a.isMesh)for(let l=0,c=i.weights.length;l<c;l++)a.morphTargetInfluences[l]=i.weights[l]}),o})}loadNode(e){let t=this.json,n=this,i=t.nodes[e],r=n._loadNodeShallow(e),o=[],a=i.children||[];for(let c=0,h=a.length;c<h;c++)o.push(n.getDependency("node",a[c]));let l=i.skin===void 0?Promise.resolve(null):n.getDependency("skin",i.skin);return Promise.all([r,Promise.all(o),l]).then(function(c){let h=c[0],u=c[1],d=c[2];d!==null&&h.traverse(function(f){f.isSkinnedMesh&&f.bind(d,vS)});for(let f=0,m=u.length;f<m;f++)h.add(u[f]);if(h.userData.pivot!==void 0&&u.length>0){let f=h.userData.pivot,m=u[0];h.pivot=new O().fromArray(f),h.position.x-=f[0],h.position.y-=f[1],h.position.z-=f[2],m.position.set(0,0,0),delete h.userData.pivot}return h})}_loadNodeShallow(e){let t=this.json,n=this.extensions,i=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let r=t.nodes[e],o=r.name?i.createUniqueName(r.name):"",a=[],l=i._invokeOne(function(c){return c.createNodeMesh&&c.createNodeMesh(e)});return l&&a.push(l),r.camera!==void 0&&a.push(i.getDependency("camera",r.camera).then(function(c){return i._getNodeRef(i.cameraCache,r.camera,c)})),i._invokeAll(function(c){return c.createNodeAttachment&&c.createNodeAttachment(e)}).forEach(function(c){a.push(c)}),this.nodeCache[e]=Promise.all(a).then(function(c){let h;if(r.isBone===!0?h=new vo:c.length>1?h=new Ke:c.length===1?h=c[0]:h=new tn,h!==c[0])for(let u=0,d=c.length;u<d;u++)h.add(c[u]);if(r.name&&(h.userData.name=r.name,h.name=o),cs(h,r),r.extensions&&Or(n,h,r),r.matrix!==void 0){let u=new At;u.fromArray(r.matrix),h.applyMatrix4(u)}else r.translation!==void 0&&h.position.fromArray(r.translation),r.rotation!==void 0&&h.quaternion.fromArray(r.rotation),r.scale!==void 0&&h.scale.fromArray(r.scale);if(!i.associations.has(h))i.associations.set(h,{});else if(r.mesh!==void 0&&i.meshCache.refs[r.mesh]>1){let u=i.associations.get(h);i.associations.set(h,{...u})}return i.associations.get(h).nodes=e,h}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],i=this,r=new Ke;n.name&&(r.name=i.createUniqueName(n.name)),cs(r,n),n.extensions&&Or(t,r,n);let o=n.nodes||[],a=[];for(let l=0,c=o.length;l<c;l++)a.push(i.getDependency("node",o[l]));return Promise.all(a).then(function(l){for(let h=0,u=l.length;h<u;h++){let d=l[h];d.parent!==null?r.add($h(d)):r.add(d)}let c=h=>{let u=new Map;for(let[d,f]of i.associations)(d instanceof ti||d instanceof Ln)&&u.set(d,f);return h.traverse(d=>{let f=i.associations.get(d);f!=null&&u.set(d,f)}),u};return i.associations=c(r),r})}_createAnimationTracks(e,t,n,i,r){let o=[],a=e.name?e.name:e.uuid,l=[];function c(f){f.morphTargetInfluences&&l.push(f.name?f.name:f.uuid)}tr[r.path]===tr.weights?(c(e),e.isGroup&&e.children.forEach(c)):l.push(a);let h;switch(tr[r.path]){case tr.weights:h=As;break;case tr.rotation:h=Rs;break;case tr.translation:case tr.scale:h=js;break;default:n.itemSize===1?h=As:h=js;break}let u=i.interpolation!==void 0?pS[i.interpolation]:_r,d=this._getArrayFromAccessor(n);for(let f=0,m=l.length;f<m;f++){let y=new h(l[f]+"."+tr[r.path],t.array,d,u);i.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(y),o.push(y)}return o}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let n=Hf(t.constructor),i=new Float32Array(t.length);for(let r=0,o=t.length;r<o;r++)i[r]=t[r]*n;t=i}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(n){let i=this instanceof Rs?Uf:Jh;return new i(this.times,this.values,this.getValueSize()/3,n)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function bS(s,e,t){let n=e.attributes,i=new Sn;if(n.POSITION!==void 0){let a=t.json.accessors[n.POSITION],l=a.min,c=a.max;if(l!==void 0&&c!==void 0){if(i.set(new O(l[0],l[1],l[2]),new O(c[0],c[1],c[2])),a.normalized){let h=Hf(qo[a.componentType]);i.min.multiplyScalar(h),i.max.multiplyScalar(h)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let r=e.targets;if(r!==void 0){let a=new O,l=new O;for(let c=0,h=r.length;c<h;c++){let u=r[c];if(u.POSITION!==void 0){let d=t.json.accessors[u.POSITION],f=d.min,m=d.max;if(f!==void 0&&m!==void 0){if(l.setX(Math.max(Math.abs(f[0]),Math.abs(m[0]))),l.setY(Math.max(Math.abs(f[1]),Math.abs(m[1]))),l.setZ(Math.max(Math.abs(f[2]),Math.abs(m[2]))),d.normalized){let y=Hf(qo[d.componentType]);l.multiplyScalar(y)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}i.expandByVector(a)}s.boundingBox=i;let o=new gi;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,s.boundingSphere=o}function sg(s,e,t){let n=e.attributes,i=[];function r(o,a){return t.getDependency("accessor",o).then(function(l){s.setAttribute(a,l)})}for(let o in n){let a=Of[o]||o.toLowerCase();a in s.attributes||i.push(r(n[o],a))}if(e.indices!==void 0&&!s.index){let o=t.getDependency("accessor",e.indices).then(function(a){s.setIndex(a)});i.push(o)}return qt.workingColorSpace!==ci&&"COLOR_0"in n&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${qt.workingColorSpace}" not supported.`),cs(s,e),bS(s,e,t),Promise.all(i).then(function(){return e.targets!==void 0?gS(s,e.targets,t):s})}var MS=Object.freeze({"models/animated_armor.glb":"13dc51016a1f","models/animated_flying_sword.glb":"761f92b55fd8","models/ape.glb":"97ca84d5d0a9","models/black_bear.glb":"18f86b262404","models/blink_dog.glb":"0bb8015afe29","models/boar.glb":"2aaf8c0b2a31","models/bugbear_warrior.glb":"eae2a2718f59","models/cassian.glb":"21af0e643341","models/chruna.glb":"42255971af5f","models/curogana.glb":"180adead51bb","models/dryad.glb":"557ade7f9446","models/elion.glb":"b872b04f787d","models/flesh_golem.glb":"cb84b4870f20","models/ghast.glb":"6371391d8711","models/ghoul.glb":"16aa31da33b2","models/giant_badger.glb":"bca1c07c4dc5","models/giant_wasp.glb":"061a457cbdcb","models/goblin.glb":"f73621e500a9","models/goblin_boss.glb":"5c70d30fc977","models/green_hag.glb":"3c4123862677","models/guy.glb":"d9c8624b83c0","models/harpy.glb":"1ce452efd4c1","models/homunculus.glb":"8319303f9e44","models/iak.glb":"d0fd5513aa63","models/ilyra.glb":"e80cb47c5b14","models/kahiko.glb":"bdb26c299ddc","models/kobold_warrior.glb":"46cbf51bb710","models/mara.glb":"cb6aa0365609","models/mummy.glb":"e5329cfb5594","models/naniya.glb":"f221f168ebdb","models/ogre.glb":"37430d477415","models/orc_berserker.glb":"e9656d31430c","models/orc_chief.glb":"f274d5a43590","models/orc_warrior.glb":"179bce3eecc2","models/orrin.glb":"16efa6e108f3","models/owlbear.glb":"c22b211b04ab","models/panther.glb":"4c95a4edb852","models/rowan.glb":"4cd0297819cb","models/satyr.glb":"2b4216e8cfd4","models/sea_hag.glb":"06f0e5bf3d39","models/sera.glb":"65a9c9c2c020","models/shadow.glb":"2f42b2566caa","models/skeleton.glb":"6a5ab59b8437","models/specter.glb":"a65586d24bca","models/sprite.glb":"2506b2b5039e","models/steam_mephit.glb":"beac1f5703cf","models/vesper.glb":"f7dc20207b3c","models/violet_fungus.glb":"32947ad09172","models/wight.glb":"b16ef52407a4","models/will_o_wisp.glb":"27f3a9e31f49","models/wolf.glb":"0a7c1cea8e6b","models/zombie.glb":"f658062129d1","props/brazier.glb":"d1119e0d4198","props/diorama/altar.glb":"790da69ca574","props/diorama/barrel.glb":"57935c64f53d","props/diorama/barricade.glb":"d2f37d631214","props/diorama/bell.glb":"9d8fc41592f4","props/diorama/bench.glb":"58792114ed6e","props/diorama/boulder.glb":"2f7b77949f3a","props/diorama/boulder2.glb":"492c590bbf5f","props/diorama/boulder_lo.glb":"f3d33c3b80f4","props/diorama/brazier.glb":"43ed0f182121","props/diorama/bush.glb":"85f3971af1aa","props/diorama/column.glb":"2924f3947369","props/diorama/column_lo.glb":"5e278699f316","props/diorama/crate.glb":"8861a278b434","props/diorama/crystal.glb":"f98191d24cd1","props/diorama/keeper.glb":"b314912295cf","props/diorama/keeper_head.glb":"977dd2d4246a","props/diorama/kiln.glb":"1869bda61839","props/diorama/lantern.glb":"06643bb07910","props/diorama/oak.glb":"db1a51a9ef24","props/diorama/oak2.glb":"dc4afcc1e0e5","props/diorama/oak2_lo.glb":"67f6dd9d71c1","props/diorama/oak3.glb":"7ae6e0d3abcb","props/diorama/oak3_lo.glb":"5e51b57b382b","props/diorama/oak_lo.glb":"f0e268902411","props/diorama/orevein.glb":"9b6c1b5b67cb","props/diorama/pillar.glb":"ce2bddd3ff3c","props/diorama/pine.glb":"9992a0bccec0","props/diorama/pine2.glb":"f907bf204e48","props/diorama/pine2_lo.glb":"d4bf031edc21","props/diorama/pine3.glb":"2666317ca809","props/diorama/pine3_lo.glb":"028f777f9fab","props/diorama/pine_lo.glb":"c5d42629f2cd","props/diorama/ruin.glb":"451b6316c22a","props/diorama/sarcophagus.glb":"97fc5ca10f90","props/diorama/shelf.glb":"0ff67b94c0f6","props/diorama/stalagmite.glb":"3acd0bc91a77","props/diorama/stalagmite_lo.glb":"c522138efd77","props/diorama/stump.glb":"3bacd19a3400","props/diorama/table.glb":"65250b23c8a3","props/oak_tree.glb":"f973ba6c323a","props/sarcophagus.glb":"983314fb98b3","textures/diorama/calm_ashlar.webp":"af6adc83daf6","textures/diorama/calm_ashlar_normal.webp":"dc7a3e782287","textures/diorama/calm_ashlar_rough.webp":"00661dabd0e2","textures/diorama/calm_moss.webp":"3e45bba8ee06","textures/diorama/calm_moss_normal.webp":"5a426d80b7e3","textures/diorama/calm_moss_rough.webp":"bbcf983b9d66","textures/diorama/calm_walnut.webp":"dd55503384f5","textures/diorama/calm_walnut_normal.webp":"4186cf09568c","textures/diorama/calm_walnut_rough.webp":"009116fdf1f6","textures/diorama/cave.webp":"1cbba5b6d839","textures/diorama/cave2.webp":"05c16479367f","textures/diorama/dirt.webp":"2378ca05226f","textures/diorama/dm_screen_center.webp":"86705025a9b0","textures/diorama/dm_screen_center_normal.webp":"0d8e971dfcab","textures/diorama/dm_screen_center_rough.webp":"022b9c3f2a7e","textures/diorama/dm_screen_left.webp":"8096d3c7f136","textures/diorama/dm_screen_left_normal.webp":"721b2ae08c3a","textures/diorama/dm_screen_left_rough.webp":"674ac13b0361","textures/diorama/dm_screen_right.webp":"bf4eefb70467","textures/diorama/dm_screen_right_normal.webp":"1baacde463a9","textures/diorama/dm_screen_right_rough.webp":"5db350ba1ee0","textures/diorama/flag.webp":"ea22c7db9641","textures/diorama/grass.webp":"526ec9a2840a","textures/diorama/honed_slate.webp":"6e100d0d657e","textures/diorama/honed_slate_normal.webp":"f594b2b2cf4c","textures/diorama/honed_slate_rough.webp":"a5742caeadcc","textures/diorama/kiln.webp":"d64dd99b7be3","textures/diorama/leaves.webp":"e5c8a954f659","textures/diorama/moss.webp":"c2d3f1deba43","textures/diorama/snow.webp":"7aea5bbdd0fa","textures/diorama/snow2.webp":"684920bad401","textures/diorama/study.webp":"71eafe169dc4","textures/mausoleum/floor_albedo.webp":"1c6bceb4ea9f","textures/mausoleum/floor_normal.webp":"95326e9be847","textures/mausoleum/floor_orm.webp":"08f8dca1306c","textures/mausoleum/floor_slab_albedo.webp":"414f021986b0","textures/mausoleum/floor_slab_normal.webp":"0767504a141a","textures/mausoleum/floor_slab_orm.webp":"547acec34e68","textures/mausoleum/wall_albedo.webp":"a2b23f4f02ce","textures/mausoleum/wall_normal.webp":"c9bc3bae08fb","textures/mausoleum/wall_orm.webp":"2d0bfec395d4","textures/mausoleum/window_albedo.webp":"60e027194ed3"});function Ko(s){let e=MS[s];return e?`${s}?v=${e}`:s}var nr=Object.freeze({mara:Object.freeze({file:"models/mara.glb",height:1.28,group:"hero",walkSpeed:.96,runSpeed:2.0211}),guy:Object.freeze({file:"models/guy.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),elion:Object.freeze({file:"models/elion.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),ilyra:Object.freeze({file:"models/ilyra.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),curogana:Object.freeze({file:"models/curogana.glb",height:1.27,group:"hero",walkSpeed:.9525,runSpeed:2.0053}),chruna:Object.freeze({file:"models/chruna.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),vesper:Object.freeze({file:"models/vesper.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),naniya:Object.freeze({file:"models/naniya.glb",height:1.2,group:"hero",walkSpeed:.8996,runSpeed:1.894}),sera:Object.freeze({file:"models/sera.glb",height:1.28,group:"hero",walkSpeed:.96,runSpeed:2.0211}),kahiko:Object.freeze({file:"models/kahiko.glb",height:1.28,group:"hero",walkSpeed:.96,runSpeed:2.0211}),cassian:Object.freeze({file:"models/cassian.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),rowan:Object.freeze({file:"models/rowan.glb",height:1.3,group:"hero",walkSpeed:.975,runSpeed:2.0526}),orrin:Object.freeze({file:"models/orrin.glb",height:1.12,group:"monster",walkSpeed:.84,runSpeed:1.768}),skeleton:Object.freeze({file:"models/skeleton.glb",height:1.25,group:"undead"}),zombie:Object.freeze({file:"models/zombie.glb",height:1.25,group:"undead"}),ghoul:Object.freeze({file:"models/ghoul.glb",height:1.22,group:"undead"}),ghast:Object.freeze({file:"models/ghast.glb",height:1.36,group:"undead"}),shadow:Object.freeze({file:"models/shadow.glb",height:1.28,group:"undead",ghost:.84,glow:"#2e1952",glowIntensity:.36}),specter:Object.freeze({file:"models/specter.glb",height:1.32,group:"undead",ghost:.74,glow:"#8fc5ff",glowIntensity:.32}),wight:Object.freeze({file:"models/wight.glb",height:1.38,group:"undead",glow:"#1a332b",glowIntensity:.14}),mummy:Object.freeze({file:"models/mummy.glb",height:1.34,group:"undead"}),goblin:Object.freeze({file:"models/goblin.glb",height:.98,group:"monster"}),goblin_boss:Object.freeze({file:"models/goblin_boss.glb",height:1.08,group:"monster"}),animated_armor:Object.freeze({file:"models/animated_armor.glb",height:1.36,group:"monster"}),kobold_warrior:Object.freeze({file:"models/kobold_warrior.glb",height:.94,group:"monster"}),violet_fungus:Object.freeze({file:"models/violet_fungus.glb",height:1.15,group:"monster"}),giant_wasp:Object.freeze({file:"models/giant_wasp.glb",height:1.02,group:"monster"}),satyr:Object.freeze({file:"models/satyr.glb",height:1.28,group:"monster"}),steam_mephit:Object.freeze({file:"models/steam_mephit.glb",height:.92,group:"monster"}),blink_dog:Object.freeze({file:"models/blink_dog.glb",height:.9,group:"monster"}),sprite:Object.freeze({file:"models/sprite.glb",height:.72,group:"monster"}),dryad:Object.freeze({file:"models/dryad.glb",height:1.32,group:"monster"}),bugbear_warrior:Object.freeze({file:"models/bugbear_warrior.glb",height:1.42,group:"monster"}),harpy:Object.freeze({file:"models/harpy.glb",height:1.32,group:"monster"}),sea_hag:Object.freeze({file:"models/sea_hag.glb",height:1.3,group:"monster"}),green_hag:Object.freeze({file:"models/green_hag.glb",height:1.34,group:"monster"}),will_o_wisp:Object.freeze({file:"models/will_o_wisp.glb",height:.88,group:"monster",ghost:.9,glow:"#78efff",glowIntensity:1.45,noShadow:!0}),ogre:Object.freeze({file:"models/ogre.glb",height:2.05,group:"monster"}),owlbear:Object.freeze({file:"models/owlbear.glb",height:1.85,group:"monster"}),flesh_golem:Object.freeze({file:"models/flesh_golem.glb",height:1.8,group:"monster"}),homunculus:Object.freeze({file:"models/homunculus.glb",height:.55,group:"monster"}),animated_flying_sword:Object.freeze({file:"models/animated_flying_sword.glb",height:.98,group:"monster"}),orc_warrior:Object.freeze({file:"models/orc_warrior.glb",height:1.42,group:"monster"}),orc_berserker:Object.freeze({file:"models/orc_berserker.glb",height:1.44,group:"monster"}),orc_chief:Object.freeze({file:"models/orc_chief.glb",height:1.46,group:"monster"}),iak:Object.freeze({file:"models/iak.glb",height:1.34,group:"hero",walkSpeed:1.005,runSpeed:2.1158}),wolf:Object.freeze({file:"models/wolf.glb",height:.9,group:"monster"}),panther:Object.freeze({file:"models/panther.glb",height:.88,group:"monster"}),boar:Object.freeze({file:"models/boar.glb",height:.86,group:"monster"}),giant_badger:Object.freeze({file:"models/giant_badger.glb",height:.85,group:"monster"}),black_bear:Object.freeze({file:"models/black_bear.glb",height:1.08,group:"monster"}),ape:Object.freeze({file:"models/ape.glb",height:1.12,group:"monster"})}),ag=Object.freeze(Object.keys(nr)),og=Object.freeze({goblin_minion:Object.freeze({scale:.9,tint:"#e6edcf"}),otherworldly_steed:Object.freeze({scale:1.08,tint:"#f2ead4"})});function SS(s){if(!s)return null;for(let e of[s.content,String(s.id||"").split("-")[0],s.kind]){let t=String(e||"").toLowerCase();if(Object.hasOwn(og,t))return og[t]}return null}var ES=Object.freeze(["skeleton","zombie","ghoul","ghast","shadow","specter","wight","mummy"]),Qh=5*1024*1024,TS=2e4;function Qi(s){if(!s)return null;let e=String(s.wild_shape_form||"").toLowerCase();if(e&&Object.hasOwn(nr,e))return e;let t=String(s.base_id||"").toLowerCase(),n=String(s.id||"").split("-")[0].toLowerCase(),i=String(s.content||"").toLowerCase(),r=String(s.kind||"").toLowerCase(),o=a=>a.replace(/_l[1-5]$/,"");for(let a of[t,i,n,o(i),o(n),r])if(a){if(Object.hasOwn(nr,a))return a;if(a==="goblin_minion"||a==="goblin_warrior"||a==="vault_goblin")return"goblin";if(a==="vault_skeleton")return"skeleton";if(a==="rogue"||a.startsWith("rogue_")||a.startsWith("naniya"))return"naniya";if(a==="ranger"||a.startsWith("ranger_")||a.startsWith("rowan"))return"rowan";if(a==="druid"||a.startsWith("druid_")||a.startsWith("iak"))return"iak";if(a==="orrin_valecourt"||a.startsWith("orrin"))return"orrin";if(a==="orc_fighter"||a.startsWith("orc_fighter_"))return"orc_warrior";if(a==="orc_barbarian"||a.startsWith("orc_barbarian_"))return"orc_berserker";if(a==="orc_chief"||a.startsWith("orc_chief_"))return"orc_chief";if(a==="otherworldly_steed"||a.startsWith("otherworldly_steed")||a==="steed")return"blink_dog"}if(s.team==="heroes"){let a=o(t||i||n);return Object.hasOwn(nr,a)?a:a==="rogue"||a.startsWith("rogue_")?"naniya":a==="druid"||a.startsWith("druid_")||a==="iak"?"iak":a==="monk"||a.startsWith("monk_")||a==="kahiko"?"kahiko":a==="warlock"||a.startsWith("warlock_")||a==="cassian"?"cassian":a==="ranger"||a.startsWith("ranger_")||a==="rowan"?"rowan":r==="mage"||s.model?.base==="mage"?a==="curogana"?"curogana":"ilyra":a==="guy"?"guy":a==="elion"?"elion":a==="chruna"?"chruna":a==="vesper"?"vesper":a==="naniya"?"naniya":a==="iak"?"iak":a==="sera"?"sera":a==="kahiko"?"kahiko":a==="cassian"?"cassian":a==="rowan"?"rowan":"mara"}return r==="skeleton"?"skeleton":r==="goblin"?"goblin":null}function zf(s){if(!(s instanceof ArrayBuffer)||s.byteLength<20||s.byteLength>Qh)throw new Error("Model GLB size is invalid.");let e=new DataView(s);if(e.getUint32(0,!0)!==1179937895||e.getUint32(4,!0)!==2||e.getUint32(8,!0)!==s.byteLength)throw new Error("Model GLB header is invalid.");let t=12,n=null;for(;t<s.byteLength;){if(t+8>s.byteLength)throw new Error("Truncated GLB.");let i=e.getUint32(t,!0),r=e.getUint32(t+4,!0);if(i%4||t+8+i>s.byteLength)throw new Error("Truncated GLB chunk.");if(t===12){if(r!==1313821514)throw new Error("GLB must start with JSON.");n=JSON.parse(new TextDecoder().decode(new Uint8Array(s,t+8,i)))}else if(r!==5130562)throw new Error("Unsupported GLB chunk.");t+=i+8}if((function i(r){if(!(!r||typeof r!="object")){if(Object.hasOwn(r,"uri"))throw new Error("GLB must contain no external resource URIs.");Object.values(r).forEach(i)}})(n),n?.asset?.version!=="2.0")throw new Error("Unsupported glTF version.");return n}function lg(s){let e=new Set,t=new Set;s.traverse(n=>{n.geometry?.dispose(),n.skeleton&&t.add(n.skeleton);for(let i of Array.isArray(n.material)?n.material:n.material?[n.material]:[]){for(let r of Object.values(i))r?.isTexture&&e.add(r);i.dispose()}}),t.forEach(n=>n.dispose()),e.forEach(n=>{n.dispose(),n.source?.data?.close?.()})}var wS=new Set(["turn_undead","preserve_life","shatter","thunderwave","burning_hands","dragons_breath","acid_splash","dreadful_glare","faerie_fire"]),AS=new Set(["slash","slam","rotting_fist","draining_swipe","claw","bite","punch","kick"]);function kf(s,e,t){for(let i of e){let r=s.getObjectByName(i);if(r)return r}let n=new tn;return n.position.set(...t),s.add(n),n}function RS(s){let e=2166136261,t=String(s||"");for(let n=0;n<t.length;n++)e=Math.imul(e^t.charCodeAt(n),16777619);return(e>>>0)%1e3/1e3*6.283}function CS(s,e){let t=nr[e];if(!t)throw new Error(`Unknown cast key: ${e}`);let n=s.scene,i={};for(let c of s.animations||[]){i[c.name]=c;let h=c.name.toLowerCase();i[h]||(i[h]=c)}let r=0,o=!1,a=!1;function l(){o&&!r&&!a&&(a=!0,lg(n))}return{key:e,spec:t,clipNames:Object.keys(i),createInstance(c){if(o)return null;let h=$h(n);h.name=`cast-${e}`,h.position.y+=.1,h.userData.castKey=e;let u=SS(c),d=u?.scale||1;d!==1&&h.scale.multiplyScalar(d);let f=u?.tint?new it(u.tint):null,m=new Map,y=null,_=null;h.traverse(ie=>{if(delete ie.userData.unitId,ie.name==="Goblin_Blade"&&(y=ie),ie.name==="Goblin_Bow"&&(_=ie),!ie.isMesh)return;ie.userData.unitId=c.id,ie.castShadow=!t.noShadow,ie.receiveShadow=!t.noShadow;let Ve=Ee=>{if(!m.has(Ee)){let Ue=Ee.clone();if("emissiveMap"in Ue&&(Ue.emissiveMap=null),f&&Ue.color&&Ue.color.multiply(f),t.ghost&&(Ue.transparent=!0,Ue.opacity=t.ghost,Ue.depthWrite=!0),t.glow&&Ue.emissive){let nt=e==="will_o_wisp"&&/core/i.test(Ee.name||"");Ue.emissive.set(nt?"#dffcff":t.glow),Ue.emissiveIntensity=nt?2:t.glowIntensity||.3,Ue.userData.restEmissive={color:Ue.emissive.getHex(),intensity:Ue.emissiveIntensity}}else Ue.emissive&&Ue.emissiveIntensity>0&&(Ue.userData.restEmissive={color:Ue.emissive.getHex(),intensity:Ue.emissiveIntensity});Ue.needsUpdate=!0,m.set(Ee,Ue)}return m.get(Ee)};ie.material=Array.isArray(ie.material)?ie.material.map(Ve):Ve(ie.material)});let p=new Ke;p.name="cast-motion",p.add(h);let x=new Ja(h),b={};for(let[ie,Ve]of Object.entries(i)){let Ee=x.clipAction(Ve);Ee.setLoop(Fh,1),Ee.clampWhenFinished=!0,b[ie]=Ee}let M=kf(h,["WeaponR","Weapon.R","HandR","Hand.R","FistR","Fist.R"],[.22,t.height*.56,-.18]),P=kf(h,["HandL","Hand.L","FistL","Fist.L","LowerArmL"],[-.22,t.height*.56,-.18]),R=kf(h,["Head","Mummy_Head"],[0,t.height*.84,-.12]),E=RS(c.id),A=140,B=320,I=200,G=!1,V=null,X=0,k=null,oe=0,re=0,K=0;function Se(ie,Ve,{instant:Ee=!1,clockMs:Ue=null}={}){if(G)return!1;let nt=b[ie]?ie:"idle",Xe=b[nt];if(!Xe)return!1;let rt=Ue!==null?Ue:typeof performance<"u"?performance.now():Date.now(),Nt=Xe.getClip().duration||1,kt=Math.max(0,Math.min(Nt-1e-4,Ve)),Je=rt<K-1;!Ee&&V&&V!==nt&&b[V]?.isRunning()?(k&&k!==V&&b[k]&&b[k].stop(),k=V,oe=X,re=rt):Ee||k&&(k===nt||!b[k]?.isRunning())?(k&&k!==nt&&b[k]&&b[k].stop(),k=null):Je&&k&&(re=rt),K=rt;let yt=1;if(k&&b[k]){let ne=Math.max(0,Math.min(1,(rt-re)/A));ne>=1?(b[k].stop(),k=null):yt=ne*ne*(3-2*ne)}for(let[ne,Pe]of Object.entries(b))ne!==nt&&ne!==k&&Pe.isRunning()&&Pe.stop();if(k&&b[k]){let ne=b[k];ne.isRunning()||ne.reset().play(),ne.enabled=!0,ne.setEffectiveWeight(1-yt),ne.time=oe}return Xe.isRunning()||Xe.reset().play(),Xe.enabled=!0,Xe.setEffectiveWeight(yt),Xe.time=kt,V=nt,X=kt,x.update(0),h.updateMatrixWorld(!0),!0}function Y(ie){if(y&&_){let Ve=ie==="arrow";_.visible=Ve,y.visible=!Ve}}Y(null);function ge(){G||(p.position.set(0,0,0),p.rotation.set(0,0,0),Y(null),Se("idle",0,{instant:!0}))}function Ne(ie,Ve=!1){if(G)return;if(p.position.set(0,0,0),p.rotation.set(0,0,0),Ve&&b.guard){let Xe=b.guard.getClip().duration||.8;Se("guard",Xe*.42,{clockMs:ie});return}let Ee=b.idle;if(!Ee)return;let Ue=Math.max(.2,Ee.getClip().duration),nt=(ie*85e-5+E)%Ue;Se("idle",nt,{clockMs:ie})}function Ze(ie,Ve=!1){if(G)return;let Ee=Ve&&b.run?"run":b.walk?"walk":"idle",Ue=b[Ee];if(!Ue){p.position.y=.035*Math.abs(Math.sin(ie*.012));return}let nt=Math.max(.2,Ue.getClip().duration),Xe=Ve?t.runSpeed:t.walkSpeed,Nt=Xe?1/(Ve?I:B)/Xe:Ve?.0028:.0022,kt=(ie*Nt+E*.2)%nt;Se(Ee,kt,{clockMs:ie})}function dt(ie,Ve){return ie==="arrow"&&b.arrow?"arrow":Ve==="dodge"||ie==="dodge"?b.guard?"guard":"idle":ie==="punch"&&b.punch?"punch":ie==="kick"&&b.kick?"kick":AS.has(ie)&&b.slash?"slash":ie==="necrotic"?b.slash?"slash":"cast":wS.has(ie)&&b.cast_area?"cast_area":b.cast?"cast":b.slash?"slash":"idle"}function Q(ie=null){p.position.set(0,0,0),p.rotation.set(0,0,0),Y(null),Se("idle",0,{clockMs:ie})}function Ie(ie,Ve,Ee=null){if(G)return;if(Ve<=0||Ve>=800){Q(Ve);return}Y(ie);let Ue=dt(ie,Ee),nt=b[Ue];if(!nt){let Je=Math.sin(Math.PI*Ve/800);p.position.z=-.14*Je,p.rotation.x=-.12*Je;return}let Xe=nt.getClip().duration||.8,rt=Xe*.35,Nt=Xe*.56,kt=Ve<=280?Ve/280*rt:Ve<=420?rt+(Ve-280)/140*(Nt-rt):Nt+(Ve-420)/380*(Xe-Nt);Se(Ue,kt,{clockMs:Ve})}function qe(ie){if(!(G||ie<0)){if(ie>=380){Q(ie);return}if(b.hit){let Ve=b.hit.getClip().duration||.5;Se("hit",ie/380*Ve,{clockMs:ie})}else{let Ve=Math.sin(Math.PI*ie/380);p.position.z=.1*Ve,p.rotation.x=.16*Ve}}}function st(ie=9999){if(G||!b.death)return!1;p.position.set(0,0,0),p.rotation.set(0,0,0);let Ve=b.death.getClip().duration||1,Ee=Math.min(Ve-.001,Math.max(0,ie/1e3));return Se("death",Ee,{clockMs:ie,instant:ie>=Ve*1e3}),!0}let De={right:M,left:P,head:R,blade:M,bow:P,model:h,motion:p,mixer:x,isSkinned:Object.keys(i).length>0,reset:ge,equip:Y,idle:Ne,walk:Ze,pose:Ie,hit:qe,death:st,dispose(){G||(G=!0,x.stopAllAction(),x.uncacheRoot(h),h.traverse(ie=>{ie.skeleton&&ie.skeleton.dispose()}),m.forEach(ie=>ie.dispose()),p.removeFromParent(),r--,l())}};return r++,ge(),{model:p,rig:De,height:t.height*d+.1,ownMaterials:[...m.values()],castKey:e}},dispose(){o=!0,l()}}}async function PS(s,e,t){let n=await e(s,{signal:t,redirect:"error",credentials:"same-origin",cache:"force-cache"});if(!n.ok||n.redirected)throw new Error(`Model unavailable (${n.status}).`);if(Number(n.headers.get("content-length"))>Qh)throw new Error("Model exceeds byte limit.");let r=n.body?.getReader();if(!r){let h=await n.arrayBuffer();if(h.byteLength>Qh)throw new Error("Model exceeds byte limit.");return h}let o=[],a=0;try{for(;;){let{value:h,done:u}=await r.read();if(u)break;if(a+=h.byteLength,a>Qh)throw new Error("Model exceeds byte limit.");o.push(h)}}catch(h){throw await r.cancel().catch(()=>{}),h}let l=new Uint8Array(a),c=0;for(let h of o)l.set(h,c),c+=h.byteLength;return l.buffer}async function IS(s,e){zf(s);let t=new $s;t.setURLModifier(i=>{if(!i.startsWith("blob:"))throw new Error("External model resource rejected.");return i});let n=await new Yo(t).parseAsync(s,"");try{return CS(n,e)}catch(i){throw lg(n.scene),i}}var El=new Map,Ml=new Map,Ns=new Map,Sl=0,eu=new Set,Bf=new Set;function cg(s){return Bf.add(s),()=>Bf.delete(s)}function Gf(){return Object.fromEntries(ag.map(s=>[s,Ns.get(s)?.status||"unprepared"]))}function Vf(){return Object.fromEntries(ES.map(s=>[s,Ns.get(s)?.status||"unprepared"]))}function tu(){let s=Ns.get("ilyra")||Ns.get("curogana");return{status:s?.status||"loaded",url:s?.url||null,error:s?.error||null,cast:Gf(),undead:Vf()}}function nu(s){let e=Qi(s);return e&&El.get(e)?.createInstance(s)||null}function Wf(s){let e=Qi(s);return e?El.has(e):!1}function jo(s,{pageURL:e=globalThis.location?.href,fetcher:t=globalThis.fetch}={}){if(!Object.hasOwn(nr,s))return Promise.resolve("unknown");if(Ml.has(s))return Ml.get(s);let n;try{if(n=new URL("./"+Ko(nr[s].file),new URL("./",e)),n.origin!==new URL(e).origin||!["http:","https:"].includes(n.protocol))throw new Error("Unsupported model origin.")}catch(a){Ns.set(s,{status:"fallback",error:String(a.message)});let l=Promise.resolve("fallback");return Ml.set(s,l),l}let i=Sl,r=new AbortController;eu.add(r),Ns.set(s,{status:"loading",url:n.href,error:null});let o=(async()=>{let a=setTimeout(()=>r.abort(),TS);try{let l=await PS(n.href,t,r.signal),c=await IS(l,s);if(Sl!==i||r.signal.aborted)return c.dispose(),"disposed";El.set(s,c),Ns.set(s,{status:"loaded",url:n.href,error:null});for(let h of[...Bf])try{h(s)}catch{}return"loaded"}catch(l){return Sl===i&&Ns.set(s,{status:"fallback",url:n.href,error:String(l.message)}),Sl===i?"fallback":"disposed"}finally{clearTimeout(a),eu.delete(r)}})();return Ml.set(s,o),o}async function hg(s={}){let e=s.keys?s.keys.filter(t=>Object.hasOwn(nr,t)):ag;return await Promise.all(e.map(t=>jo(t,s))),tu()}function ug(){Sl++,eu.forEach(s=>s.abort()),eu.clear(),El.forEach(s=>s.dispose()),El=new Map,Ml=new Map,Ns=new Map}var dg=Object.freeze([{id:"ossuary",label:"Ancient Ossuary",preset:"bone_patrol",moteColor:"#d9d2be"},{id:"catacombs",label:"Mossy Ruin Court",preset:"ghoul_pack",moteColor:"#a8d48a"},{id:"caverns",label:"Frosted Soul Caverns",preset:"haunting",moteColor:"#7be8f2"},{id:"reliquary",label:"Gothic Reliquary",preset:"wights_retinue",moteColor:"#d8c49e"},{id:"sanctum",label:"Obsidian Sanctum",preset:"two_wights",moteColor:"#b98cff"},{id:"crucible",label:"Infernal Crucible",preset:"whole_crypt",moteColor:"#ff8538"},{id:"forged_hall",label:"Dwarven Forged Hall",preset:"vault",moteColor:"#f2be6b"},{id:"woodland",label:"Whispering Woodland",preset:null,moteColor:"#e2f2a0"},{id:"winter",label:"Winter Wood",preset:null,moteColor:"#eef6ff"},{id:"frost",label:"Frozen Pass",preset:null,moteColor:"#e2f0ff"},{id:"mausoleum",label:"Gothic Mausoleum",preset:null,moteColor:"#c48fff"},{id:"mausoleum_crypt",label:"Violet Ossuary",preset:null,moteColor:"#c9a6ff"},{id:"mausoleum_caves",label:"Violet Caverns",preset:null,moteColor:"#b98cff"}]),fg=Object.freeze({bone_patrol:"ossuary",ghoul_pack:"catacombs",haunting:"caverns",wights_retinue:"reliquary",two_wights:"sanctum",whole_crypt:"crucible",vault:"forged_hall"}),DS={vault:"forged_hall",caves:"caverns",pillars:"reliquary",rooms:"ossuary",open:"crucible"},Xn={ossuary:{id:"ossuary",bg:"#090d10",fog:"#090d10",slab:"#14181b",rim:"#786240",frame:"#1e2428",wallCap:"#565852",wallJoint:"#202321",pillarBody:"#62645c",pillarTrim:"#42453f",hemiSky:"#b8c4cf",hemiGround:"#343638",keyColor:"#ffd9a0",fillColor:"#5c7c99",torchColor:"#ff9c42",crystalColor:null,moteColor:"#ded6c1",floorRoughness:.88,floorMetalness:.04,bumpScale:.045},catacombs:{id:"catacombs",bg:"#080e0c",fog:"#080e0c",slab:"#111916",rim:"#526348",frame:"#1a2621",wallCap:"#455046",wallJoint:"#19221b",pillarBody:"#4d584d",pillarTrim:"#333d34",hemiSky:"#a8ccb8",hemiGround:"#29332b",keyColor:"#ffd296",fillColor:"#4c8577",torchColor:"#ff9638",crystalColor:null,moteColor:"#a8d98c",floorRoughness:.72,floorMetalness:.06,bumpScale:.055},caverns:{id:"caverns",bg:"#070e14",fog:"#070e14",slab:"#0f1a22",rim:"#486e78",frame:"#172630",wallCap:"#445863",wallJoint:"#18252e",pillarBody:"#495d69",pillarTrim:"#2f404a",hemiSky:"#a6dce8",hemiGround:"#273842",keyColor:"#cbe6ff",fillColor:"#3ec8d8",torchColor:"#6be4ff",crystalColor:"#56f0ff",moteColor:"#82f0ff",floorRoughness:.64,floorMetalness:.1,bumpScale:.052},reliquary:{id:"reliquary",bg:"#090b11",fog:"#090b11",slab:"#131620",rim:"#8f7244",frame:"#1d212e",wallCap:"#4d5261",wallJoint:"#1b1e29",pillarBody:"#555a6b",pillarTrim:"#7d653e",hemiSky:"#c6cee6",hemiGround:"#2f3240",keyColor:"#ffddab",fillColor:"#6682b8",torchColor:"#ffa247",crystalColor:null,moteColor:"#e6d2ab",floorRoughness:.44,floorMetalness:.16,bumpScale:.032},sanctum:{id:"sanctum",bg:"#090710",fog:"#090710",slab:"#13101d",rim:"#6f528f",frame:"#1d182b",wallCap:"#3e384f",wallJoint:"#161221",pillarBody:"#383347",pillarTrim:"#6c4f8c",hemiSky:"#cbb8eb",hemiGround:"#282136",keyColor:"#f5d0ff",fillColor:"#7e5ce0",torchColor:"#bf75ff",crystalColor:"#b366ff",moteColor:"#c48fff",floorRoughness:.48,floorMetalness:.2,bumpScale:.042,emissive:"#8f4dff",emissiveIntensity:.55},crucible:{id:"crucible",bg:"#0f0807",fog:"#0f0807",slab:"#1a1110",rim:"#99522c",frame:"#261816",wallCap:"#473936",wallJoint:"#1c1210",pillarBody:"#423533",pillarTrim:"#7d4427",hemiSky:"#e8c2ad",hemiGround:"#38231e",keyColor:"#ffbe7d",fillColor:"#bd4e2b",torchColor:"#ff6e24",crystalColor:"#ff5e1f",moteColor:"#ff8a3d",floorRoughness:.78,floorMetalness:.12,bumpScale:.055,emissive:"#ff5917",emissiveIntensity:.85},forged_hall:{id:"forged_hall",bg:"#0b0e10",fog:"#0b0e10",slab:"#161b1e",rim:"#8a693d",frame:"#22292d",wallCap:"#5c615d",wallJoint:"#222726",pillarBody:"#636964",pillarTrim:"#7d623b",hemiSky:"#d4cfc2",hemiGround:"#383834",keyColor:"#ffd89e",fillColor:"#5b8a96",torchColor:"#ff963b",crystalColor:null,moteColor:"#f0c475",floorRoughness:.8,floorMetalness:.08,bumpScale:.046},woodland:{id:"woodland",bg:"#08100c",fog:"#0a130e",slab:"#151b14",rim:"#6b573b",frame:"#232a1e",wallCap:"#4c5e3c",wallJoint:"#21281d",pillarBody:"#555b52",pillarTrim:"#6b5539",hemiSky:"#d4e6d6",hemiGround:"#343c2b",keyColor:"#ffe7ba",fillColor:"#66a89c",torchColor:"#ffd478",crystalColor:null,moteColor:"#e2f2a0",flame:Object.freeze({ember:"#f5a638",outer:"#ffd875",core:"#fff7d1"}),floorRoughness:.9,floorMetalness:.02,bumpScale:.046},winter:{id:"winter",bg:"#09111d",fog:"#0d1726",slab:"#121b27",rim:"#6b8098",frame:"#1c2838",wallCap:"#c2d3e6",wallJoint:"#233042",pillarBody:"#596778",pillarTrim:"#8ea4bc",hemiSky:"#b4cbe4",hemiGround:"#324a68",keyColor:"#c4daf2",fillColor:"#4c729e",torchColor:"#ffa236",crystalColor:null,moteColor:"#eef6ff",snowfall:!0,flame:Object.freeze({ember:"#f59424",outer:"#ffcf64",core:"#fff7d6"}),floorRoughness:.9,floorMetalness:.01,bumpScale:.044},frost:{id:"frost",bg:"#080e18",fog:"#0c1524",slab:"#121922",rim:"#6d8299",frame:"#1c2633",wallCap:"#b8cbe0",wallJoint:"#1f2936",pillarBody:"#5b6878",pillarTrim:"#8aa0b8",hemiSky:"#bad2ec",hemiGround:"#293d58",keyColor:"#c8dcf2",fillColor:"#4a7ba8",torchColor:"#ffa236",crystalColor:null,moteColor:"#e4f1ff",snowfall:!0,flame:Object.freeze({ember:"#f28c22",outer:"#ffcc5c",core:"#fff5d1"}),floorRoughness:.68,floorMetalness:.08,bumpScale:.048}},qf=Object.freeze({ember:"#8c3dff",outer:"#c782ff",core:"#f6e6ff"});Xn.mausoleum={...Xn.reliquary,id:"mausoleum",base:"reliquary",bg:"#0a0710",fog:"#0a0710",slab:"#14101c",rim:"#6f528f",frame:"#1d182b",hemiSky:"#cbb8eb",hemiGround:"#282136",keyColor:"#f0dcff",fillColor:"#7e5ce0",torchColor:"#bf75ff",moteColor:"#c48fff",flame:qf,veinColor:"rgba(196, 150, 255, 0.22)",inlay:"#6c5a8c",textures:{floor:{albedo:"textures/mausoleum/floor_albedo.webp",normal:"textures/mausoleum/floor_normal.webp",orm:"textures/mausoleum/floor_orm.webp"},floorAlt:{albedo:"textures/mausoleum/floor_slab_albedo.webp",normal:"textures/mausoleum/floor_slab_normal.webp",orm:"textures/mausoleum/floor_slab_orm.webp"},wall:{albedo:"textures/mausoleum/wall_albedo.webp",normal:"textures/mausoleum/wall_normal.webp",orm:"textures/mausoleum/wall_orm.webp"},window:"textures/mausoleum/window_albedo.webp"}};Xn.mausoleum_crypt={...Xn.ossuary,id:"mausoleum_crypt",base:"ossuary",bg:"#0a080e",fog:"#0a080e",rim:"#6a5a7e",hemiSky:"#c4b8dc",hemiGround:"#2c2834",fillColor:"#6e58b8",torchColor:"#b56dff",moteColor:"#c9a6ff",flame:qf};Xn.mausoleum_caves={...Xn.caverns,id:"mausoleum_caves",base:"caverns",bg:"#0a0712",fog:"#0a0712",slab:"#140f1e",rim:"#5e4a7a",frame:"#1b1528",wallCap:"#4a4258",wallJoint:"#1a1524",pillarBody:"#4d4560",pillarTrim:"#342c44",hemiSky:"#c7b6e8",hemiGround:"#2a2238",keyColor:"#e4d2ff",fillColor:"#8a5ee0",torchColor:"#b870ff",crystalColor:"#b366ff",moteColor:"#b98cff",flame:qf,veinColor:"rgba(196, 150, 255, 0.45)"};function Yf(s,e){if(e&&e!=="auto"){let n=DS[e]||e;if(Xn[n])return Xn[n]}if(s?.theme&&Xn[s.theme])return Xn[s.theme];if(s?.scene?.theme&&Xn[s.scene.theme])return Xn[s.scene.theme];if(Array.isArray(s?.tiles)&&s.tiles.some(n=>typeof n=="string"&&n.includes("T")))return Xn.woodland;let t=String(s?.family||s?.name||"").toLowerCase();return t.includes("glade")||t.includes("hollow")||t.includes("mire")||t.includes("forest")||t.includes("wood")?Xn.woodland:t.includes("cave")?Xn.caverns:t.includes("pillar")||t.includes("hall")?Xn.reliquary:t.includes("room")?Xn.ossuary:t.includes("open")?Xn.crucible:Xn.forged_hall}function Fn(s,e,t=1){let n=Math.imul(s*374761393+e*668265263+t*1442695041,1274126177);return n=(n^n>>>13)>>>0,n%1e4/1e4}function Hr(s,e,t,n,i){let r=document.createElement("canvas");r.width=t,r.height=t,i(r.getContext("2d"),t);let o=new Ri(r);return n&&(o.colorSpace=rn),o.wrapS=kn,o.wrapT=kn,o.anisotropy=Math.min(8,s.capabilities.getMaxAnisotropy()),e.add(o),o}function Xf(s,e,t=.14,n=.08,i=1800){for(let r=0;r<i;r++){let o=Math.floor(Fn(r,1,7)*e),a=Math.floor(Fn(r,2,13)*e),l=1+r%3,c=1+(r>>1)%3;s.fillStyle=r%2===0?`rgba(0,0,0,${t})`:`rgba(255,255,255,${n})`,s.fillRect(o,a,l,c)}}function $o(s,e,t,n,i=1.6){s.strokeStyle=n,s.lineWidth=i,s.lineCap="round";for(let r=0;r<t;r++){let o=Fn(r,10,31)*e*.8+e*.1,a=Fn(r,20,37)*e*.8+e*.1;s.beginPath(),s.moveTo(o,a);for(let l=0;l<5;l++)o+=(Fn(r*7+l,3,41)-.5)*(e*.18),a+=(Fn(r*7+l,9,43)-.5)*(e*.18),s.lineTo(o,a);s.stroke()}}function pg(s,e,t,n){let i=`pbr-wall:${s.id}`,r=s.base||s.id;if(n.has(i))return n.get(i);let o=512,a=(u,d)=>{if(r==="woodland"){u.fillStyle=d?"#a0a0a0":"#40453e",u.fillRect(0,0,o,o);for(let f=0;f<26;f++){let m=Fn(f,3,211)*o,y=Fn(f,7,223)*o,_=28+Fn(f,11,227)*68,p=u.createRadialGradient(m,y,4,m,y,_),x=f%2===0;p.addColorStop(0,d?x?"rgba(235,235,235,0.40)":"rgba(42,42,42,0.42)":x?"rgba(104,108,98,0.28)":"rgba(24,28,24,0.46)"),p.addColorStop(1,"rgba(64,68,62,0)"),u.fillStyle=p,u.beginPath(),u.arc(m,y,_,0,Math.PI*2),u.fill()}if($o(u,o,10,d?"#1a1a1a":"rgba(18, 22, 18, 0.78)",d?5:3.4),!d){let f=u.createLinearGradient(0,0,0,o*.36);f.addColorStop(0,"rgba(42, 68, 30, 0.72)"),f.addColorStop(1,"rgba(42, 68, 30, 0)"),u.fillStyle=f,u.fillRect(0,0,o,o*.36);let m=u.createLinearGradient(0,o,0,o*.62);m.addColorStop(0,"rgba(30, 50, 22, 0.82)"),m.addColorStop(1,"rgba(30, 50, 22, 0)"),u.fillStyle=m,u.fillRect(0,o*.62,o,o*.38)}}else if(r==="winter"){u.fillStyle=d?"#a2a2a2":"#3d4958",u.fillRect(0,0,o,o);for(let f=0;f<26;f++){let m=Fn(f,3,211)*o,y=Fn(f,7,223)*o,_=28+Fn(f,11,227)*68,p=u.createRadialGradient(m,y,4,m,y,_),x=f%2===0;p.addColorStop(0,d?x?"rgba(235,235,235,0.40)":"rgba(42,42,42,0.42)":x?"rgba(116,134,156,0.34)":"rgba(22,30,42,0.50)"),p.addColorStop(1,"rgba(60,72,88,0)"),u.fillStyle=p,u.beginPath(),u.arc(m,y,_,0,Math.PI*2),u.fill()}if($o(u,o,10,d?"#1a1a1a":"rgba(18, 26, 38, 0.78)",d?5:3.2),!d){let f=u.createLinearGradient(0,0,0,o*.42);f.addColorStop(0,"rgba(216, 232, 246, 0.88)"),f.addColorStop(.55,"rgba(184, 206, 228, 0.44)"),f.addColorStop(1,"rgba(184, 206, 228, 0)"),u.fillStyle=f,u.fillRect(0,0,o,o*.42);let m=u.createLinearGradient(0,o,0,o*.68);m.addColorStop(0,"rgba(188, 208, 228, 0.64)"),m.addColorStop(1,"rgba(188, 208, 228, 0)"),u.fillStyle=m,u.fillRect(0,o*.68,o,o*.32)}}else if(r==="caverns"){u.fillStyle=d?"#9e9e9e":"#32414a",u.fillRect(0,0,o,o);for(let f=0;f<o;f+=34){u.strokeStyle=d?"#202020":"#18232b",u.lineWidth=d?7:5,u.beginPath(),u.moveTo(0,f);for(let m=0;m<=o;m+=48)u.lineTo(m,f+(Fn(m,f,83)-.5)*20);u.stroke()}}else if(r==="reliquary"){u.fillStyle=d?"#c8c8c8":"#3a3f4d",u.fillRect(0,0,o,o);for(let f=32;f<o;f+=64)u.fillStyle=d?"#505050":"#282c38",u.fillRect(f-10,36,20,o-72);d||(u.fillStyle="#755c38",u.fillRect(0,24,o,10),u.fillRect(0,o-34,o,10))}else{let f={ossuary:"#4d4c45",catacombs:"#3b453b",sanctum:"#282336",crucible:"#332624",forged_hall:"#454a48",frost:"#4d5866"};u.fillStyle=d?"#cccccc":f[r]||"#454a48",u.fillRect(0,0,o,o);let m=r==="sanctum"?3:5,y=o/m;for(let _=0;_<m;_++){let p=_*y,x=_%2*(o/4);if(!d)for(let b=0;b<4;b++){let M=(x+b*(o/2))%o,P=(Fn(b,_,97)-.5)*18;u.fillStyle=P>0?`rgba(255,255,255,${P/255})`:`rgba(0,0,0,${-P/255})`,u.fillRect(M,p+3,o/2-4,y-6)}u.strokeStyle=d?"#1a1a1a":r==="crucible"?"#5e2414":"#1b1e1d",u.lineWidth=d?9:6,u.beginPath(),u.moveTo(0,p),u.lineTo(o,p),u.stroke();for(let b of[x+o*.25,x+o*.75]){let M=b%o;u.beginPath(),u.moveTo(M,p),u.lineTo(M,p+y),u.stroke()}}if(!d&&r==="catacombs"){let _=u.createLinearGradient(0,o,0,o*.45);_.addColorStop(0,"rgba(38, 66, 32, 0.72)"),_.addColorStop(1,"rgba(38, 66, 32, 0)"),u.fillStyle=_,u.fillRect(0,o*.45,o,o*.55)}else if(!d&&r==="frost"){let _=u.createLinearGradient(0,0,0,o*.36);_.addColorStop(0,"rgba(214, 230, 245, 0.86)"),_.addColorStop(.55,"rgba(182, 206, 228, 0.36)"),_.addColorStop(1,"rgba(182, 206, 228, 0)"),u.fillStyle=_,u.fillRect(0,0,o,o*.36);let p=u.createLinearGradient(0,o,0,o*.66);p.addColorStop(0,"rgba(186, 210, 232, 0.55)"),p.addColorStop(1,"rgba(186, 210, 232, 0)"),u.fillStyle=p,u.fillRect(0,o*.66,o,o*.34),$o(u,o,5,"rgba(188, 224, 248, 0.32)",1.8)}}if(Xf(u,o,.18,.08,2e3),!d){let f=u.createLinearGradient(0,o,0,o*.78);f.addColorStop(0,"rgba(0,0,0,0.48)"),f.addColorStop(1,"rgba(0,0,0,0)"),u.fillStyle=f,u.fillRect(0,o*.78,o,o*.22)}},l=Hr(e,t,o,!0,u=>a(u,!1)),c=Hr(e,t,o,!1,u=>a(u,!0)),h=new sn({map:l,bumpMap:c,bumpScale:.05,roughness:.84,metalness:.06});return n.set(i,h),h}function mg(s,e,t,n){let i=`pbr-floor-ice:${s.id}`;if(n.has(i))return n.get(i);let r=512,o=Hr(e,t,r,!0,h=>{h.fillStyle="#182b3f",h.fillRect(0,0,r,r),[[[10,10],[268,16],[244,248],[16,224]],[[282,14],[502,10],[498,256],[260,240]],[[14,238],[248,260],[270,500],[10,502]],[[264,254],[500,270],[502,502],[284,496]]].forEach((d,f)=>{let m=h.createLinearGradient(d[0][0],d[0][1],d[2][0],d[2][1]);m.addColorStop(0,f%2===0?"#9ab7cf":"#89a7c2"),m.addColorStop(.55,f%2===0?"#7494b0":"#6888a6"),m.addColorStop(1,"#557594"),h.fillStyle=m,h.beginPath(),d.forEach(([y,_],p)=>p===0?h.moveTo(y,_):h.lineTo(y,_)),h.closePath(),h.fill(),h.strokeStyle="rgba(218, 238, 252, 0.52)",h.lineWidth=3.5,h.stroke()});for(let d=0;d<18;d++){let f=Fn(d,4,601)*r,m=Fn(d,8,607)*r,y=22+Fn(d,11,613)*54,_=h.createRadialGradient(f,m,2,f,m,y);_.addColorStop(0,"rgba(216, 234, 248, 0.44)"),_.addColorStop(1,"rgba(216, 234, 248, 0)"),h.fillStyle=_,h.beginPath(),h.arc(f,m,y,0,Math.PI*2),h.fill()}$o(h,r,8,"rgba(226, 244, 255, 0.56)",1.7),$o(h,r,6,"rgba(14, 28, 46, 0.66)",2.2),Xf(h,r,.08,.12,1600),h.strokeStyle="rgba(22, 40, 62, 0.72)",h.lineWidth=6,h.strokeRect(3,3,r-6,r-6)}),a=Hr(e,t,r,!1,h=>{h.fillStyle="#d4d4d4",h.fillRect(0,0,r,r),$o(h,r,9,"#2a2a2a",3.4),h.strokeStyle="#1c1c1c",h.lineWidth=10,h.strokeRect(4,4,r-8,r-8),Xf(h,r,.12,.12,1400)}),l=Hr(e,t,r,!1,h=>{h.fillStyle="rgb(74, 74, 74)",h.fillRect(0,0,r,r);for(let u=0;u<18;u++){let d=Fn(u,4,601)*r,f=Fn(u,8,607)*r,m=22+Fn(u,11,613)*54,y=h.createRadialGradient(d,f,2,d,f,m);y.addColorStop(0,"rgba(210, 210, 210, 0.72)"),y.addColorStop(1,"rgba(74, 74, 74, 0)"),h.fillStyle=y,h.beginPath(),h.arc(d,f,m,0,Math.PI*2),h.fill()}}),c=new sn({map:o,bumpMap:a,bumpScale:.036,roughnessMap:l,roughness:1,metalness:.14});return n.set(i,c),c}function gg(s,e){let n=Hr(s,e,256,!0,r=>{r.fillStyle="#5c402b",r.fillRect(0,0,256,256);for(let o=0;o<110;o++){let a=o*29%256;r.strokeStyle=o%3===0?"rgba(22,13,8,0.45)":"rgba(130,94,62,0.25)",r.lineWidth=1+o%3,r.beginPath(),r.moveTo(0,a),r.bezierCurveTo(76.8,a+6,179.2,a-7,256,a+1),r.stroke()}r.strokeStyle="rgba(14,8,5,0.68)",r.lineWidth=3;for(let o of[64,128,192])r.beginPath(),r.moveTo(0,o),r.lineTo(256,o),r.stroke()}),i=Hr(s,e,256,!1,r=>{r.fillStyle="#c4c4c4",r.fillRect(0,0,256,256),r.strokeStyle="#222222",r.lineWidth=4;for(let o of[64,128,192])r.beginPath(),r.moveTo(0,o),r.lineTo(256,o),r.stroke();for(let o=0;o<90;o++){let a=o*31%256;r.strokeStyle="#777777",r.lineWidth=1.2,r.beginPath(),r.moveTo(0,a),r.lineTo(256,a+2),r.stroke()}});return{map:n,bump:i}}var LS=2*1024*1024,NS=3*1024*1024,US=15e3,Kf=new Map,iu=new Map,_g=new Map;function yg(s){return _g.get(s)}function OS(s,e=globalThis.location?.href){let t=new URL("./",e),n=new URL(s,t);if(n.origin!==t.origin||!["http:","https:"].includes(n.protocol))throw new Error("Unsupported asset origin.");return n.href}async function xg(s,e,t){let n=new AbortController,i=setTimeout(()=>n.abort(),US);try{let r=await fetch(OS(Ko(s)),{signal:n.signal,redirect:"error",credentials:"same-origin",cache:"default"});if(!r.ok||r.redirected)throw new Error(`asset ${r.status}`);let o=String(r.headers.get("content-type")||"").split(";")[0].trim();if(t&&!t.includes(o))throw new Error(`asset type ${o}`);if(Number(r.headers.get("content-length"))>e)throw new Error("asset too large");let l=await r.arrayBuffer();if(l.byteLength>e)throw new Error("asset too large");return{buffer:l,type:o}}finally{clearTimeout(i)}}function HS(s){return Kf.has(s)||Kf.set(s,(async()=>{try{let{buffer:e,type:t}=await xg(s,LS,["image/webp","image/png"]);return await createImageBitmap(new Blob([e],{type:t}),{imageOrientation:"flipY"})}catch{return null}})()),Kf.get(s)}async function ir(s,{srgb:e=!1,repeat:t=!0,anisotropy:n=4}={}){let i=await HS(s);if(!i)return null;let r=new Ln(i);return r.flipY=!1,e&&(r.colorSpace=rn),t&&(r.wrapS=r.wrapT=kn),r.anisotropy=n,r.needsUpdate=!0,r}async function vg(s,e,t,{anisotropy:n=4}={}){if(!e||!s)return!1;let[i,r,o]=await Promise.all([ir(e.albedo,{srgb:!0,anisotropy:n}),e.normal?ir(e.normal,{anisotropy:n}):null,e.orm?ir(e.orm,{anisotropy:n}):null]);if(!i)return[r,o].forEach(a=>a?.dispose()),!1;for(let a of[i,r,o])a&&t(a);return s.map=i,s.color?.set?.("#ffffff"),r&&(s.normalMap=r,s.normalScale=new Ae(.9,.9),s.bumpMap=null),o&&(s.aoMap=o,s.aoMapIntensity=.85,s.roughnessMap=o,s.metalnessMap=o,s.roughness=1,s.metalness=1),s.emissiveMap=null,s.needsUpdate=!0,!0}function Zo(s){return iu.has(s)||iu.set(s,(async()=>{try{let{buffer:e}=await xg(s,NS,["model/gltf-binary","application/octet-stream"]);zf(e);let t=new $s;t.setURLModifier(i=>{if(!i.startsWith("blob:"))throw new Error("External model resource rejected.");return i});let n=await new Yo(t).parseAsync(e,"");return iu.has(s)&&_g.set(s,n.scene),n.scene}catch{return null}})()),iu.get(s)}var hs={name:"CopyShader",uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`};var pi=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error("THREE.Pass: .render() must be implemented in derived pass.")}dispose(){}},FS=new ji(-1,1,1,-1,0,1),jf=class extends nn{constructor(){super(),this.setAttribute("position",new It([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute("uv",new It([0,2,0,0,2,0],2))}},kS=new jf,us=class{constructor(e){this._mesh=new Xt(kS,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,FS)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}};var sr=class extends pi{constructor(e,t="tDiffuse"){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof mn?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=fi.clone(e.uniforms),this.material=new mn({name:e.name!==void 0?e.name:"unspecified",defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new us(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Tl=class extends pi{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let i=e.getContext(),r=e.state;r.buffers.color.setMask(!1),r.buffers.depth.setMask(!1),r.buffers.color.setLocked(!0),r.buffers.depth.setLocked(!0);let o,a;this.inverse?(o=0,a=1):(o=1,a=0),r.buffers.stencil.setTest(!0),r.buffers.stencil.setOp(i.REPLACE,i.REPLACE,i.REPLACE),r.buffers.stencil.setFunc(i.ALWAYS,o,4294967295),r.buffers.stencil.setClear(a),r.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),r.buffers.color.setLocked(!1),r.buffers.depth.setLocked(!1),r.buffers.color.setMask(!0),r.buffers.depth.setMask(!0),r.buffers.stencil.setLocked(!1),r.buffers.stencil.setFunc(i.EQUAL,1,4294967295),r.buffers.stencil.setOp(i.KEEP,i.KEEP,i.KEEP),r.buffers.stencil.setLocked(!0)}},su=class extends pi{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}};var ru=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new Ae);this._width=n.width,this._height=n.height,t=new vn(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:Rn}),t.texture.name="EffectComposer.rt1"}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name="EffectComposer.rt2",this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new sr(hs),this.copyPass.material.blending=Zn,this.timer=new Za}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let i=0,r=this.passes.length;i<r;i++){let o=this.passes[i];if(o.enabled!==!1){if(o.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(i),o.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),o.needsSwap){if(n){let a=this.renderer.getContext(),l=this.renderer.state.buffers.stencil;l.setFunc(a.NOTEQUAL,1,4294967295),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),l.setFunc(a.EQUAL,1,4294967295)}this.swapBuffers()}Tl!==void 0&&(o instanceof Tl?n=!0:o instanceof su&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new Ae);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,e=this.renderTarget1.clone(),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,i=this._height*this._pixelRatio;this.renderTarget1.setSize(n,i),this.renderTarget2.setSize(n,i);for(let r=0;r<this.passes.length;r++)this.passes[r].setSize(n,i)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}};var ou=class extends pi{constructor(e,t,n=null,i=null,r=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=i,this.clearAlpha=r,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new it}render(e,t,n){let i=e.autoClear;e.autoClear=!1;let r,o;this.overrideMaterial!==null&&(o=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(r=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==!0&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(r),this.overrideMaterial!==null&&(this.scene.overrideMaterial=o),e.autoClear=i}};var wl={name:"GTAOShader",defines:{PERSPECTIVE_CAMERA:1,SAMPLES:16,NORMAL_VECTOR_TYPE:1,SCREEN_SPACE_RADIUS:0,SCREEN_SPACE_RADIUS_SCALE:100,SCENE_CLIP_BOX:0},uniforms:{tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new Ae},cameraNear:{value:null},cameraFar:{value:null},cameraProjectionMatrix:{value:new At},cameraProjectionMatrixInverse:{value:new At},cameraWorldMatrix:{value:new At},radius:{value:.25},distanceExponent:{value:1},thickness:{value:1},distanceFallOff:{value:1},scale:{value:1},sceneBoxMin:{value:new O(-1,-1,-1)},sceneBoxMax:{value:new O(1,1,1)}},vertexShader:`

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
		}`},Al={name:"GTAODepthShader",defines:{PERSPECTIVE_CAMERA:1},uniforms:{tDepth:{value:null},cameraNear:{value:null},cameraFar:{value:null}},vertexShader:`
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

		}`},au={name:"GTAOBlendShader",uniforms:{tDiffuse:{value:null},intensity:{value:1}},vertexShader:`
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
		}`};function bg(s=5){let e=Math.floor(s)%2===0?Math.floor(s)+1:Math.floor(s),t=BS(e),n=t.length,i=new Uint8Array(n*4);for(let o=0;o<n;++o){let a=t[o],l=2*Math.PI*a/n,c=new O(Math.cos(l),Math.sin(l),0).normalize();i[o*4]=(c.x*.5+.5)*255,i[o*4+1]=(c.y*.5+.5)*255,i[o*4+2]=127,i[o*4+3]=255}let r=new yi(i,e,e);return r.wrapS=kn,r.wrapT=kn,r.needsUpdate=!0,r}function BS(s){let e=Math.floor(s)%2===0?Math.floor(s)+1:Math.floor(s),t=e*e,n=Array(t).fill(0),i=Math.floor(e/2),r=e-1;for(let o=1;o<=t;){if(i===-1&&r===e?(r=e-2,i=0):(r===e&&(r=0),i<0&&(i=e-1)),n[i*e+r]!==0){r-=2,i++;continue}else n[i*e+r]=o++;r++,i--}return n}var Rl={name:"PoissonDenoiseShader",defines:{SAMPLES:16,SAMPLE_VECTORS:$f(16,2,1),NORMAL_VECTOR_TYPE:1},uniforms:{tDiffuse:{value:null},tNormal:{value:null},tDepth:{value:null},tNoise:{value:null},resolution:{value:new Ae},cameraProjectionMatrixInverse:{value:new At},lumaPhi:{value:5},depthPhi:{value:5},normalPhi:{value:5},radius:{value:4},index:{value:0}},vertexShader:`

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
		}`};function $f(s,e,t){let n=zS(s,e,t),i="vec3[SAMPLES](";for(let r=0;r<s;r++){let o=n[r];i+=`vec3(${o.x}, ${o.y}, ${o.z})${r<s-1?",":")"}`}return i}function zS(s,e,t){let n=[];for(let i=0;i<s;i++){let r=2*Math.PI*e*i/s,o=Math.pow(i/(s-1),t);n.push(new O(Math.cos(r),Math.sin(r),o))}return n}var lu=class{constructor(e=Math){this.grad3=[[1,1,0],[-1,1,0],[1,-1,0],[-1,-1,0],[1,0,1],[-1,0,1],[1,0,-1],[-1,0,-1],[0,1,1],[0,-1,1],[0,1,-1],[0,-1,-1]],this.grad4=[[0,1,1,1],[0,1,1,-1],[0,1,-1,1],[0,1,-1,-1],[0,-1,1,1],[0,-1,1,-1],[0,-1,-1,1],[0,-1,-1,-1],[1,0,1,1],[1,0,1,-1],[1,0,-1,1],[1,0,-1,-1],[-1,0,1,1],[-1,0,1,-1],[-1,0,-1,1],[-1,0,-1,-1],[1,1,0,1],[1,1,0,-1],[1,-1,0,1],[1,-1,0,-1],[-1,1,0,1],[-1,1,0,-1],[-1,-1,0,1],[-1,-1,0,-1],[1,1,1,0],[1,1,-1,0],[1,-1,1,0],[1,-1,-1,0],[-1,1,1,0],[-1,1,-1,0],[-1,-1,1,0],[-1,-1,-1,0]],this.p=[];for(let t=0;t<256;t++)this.p[t]=Math.floor(e.random()*256);this.perm=[];for(let t=0;t<512;t++)this.perm[t]=this.p[t&255];this.simplex=[[0,1,2,3],[0,1,3,2],[0,0,0,0],[0,2,3,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,3,0],[0,2,1,3],[0,0,0,0],[0,3,1,2],[0,3,2,1],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,3,2,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[1,2,0,3],[0,0,0,0],[1,3,0,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,3,0,1],[2,3,1,0],[1,0,2,3],[1,0,3,2],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,3,1],[0,0,0,0],[2,1,3,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[0,0,0,0],[2,0,1,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,0,1,2],[3,0,2,1],[0,0,0,0],[3,1,2,0],[2,1,0,3],[0,0,0,0],[0,0,0,0],[0,0,0,0],[3,1,0,2],[0,0,0,0],[3,2,0,1],[3,2,1,0]]}noise(e,t){let n,i,r,o=.5*(Math.sqrt(3)-1),a=(e+t)*o,l=Math.floor(e+a),c=Math.floor(t+a),h=(3-Math.sqrt(3))/6,u=(l+c)*h,d=l-u,f=c-u,m=e-d,y=t-f,_,p;m>y?(_=1,p=0):(_=0,p=1);let x=m-_+h,b=y-p+h,M=m-1+2*h,P=y-1+2*h,R=l&255,E=c&255,A=this.perm[R+this.perm[E]]%12,B=this.perm[R+_+this.perm[E+p]]%12,I=this.perm[R+1+this.perm[E+1]]%12,G=.5-m*m-y*y;G<0?n=0:(G*=G,n=G*G*this._dot(this.grad3[A],m,y));let V=.5-x*x-b*b;V<0?i=0:(V*=V,i=V*V*this._dot(this.grad3[B],x,b));let X=.5-M*M-P*P;return X<0?r=0:(X*=X,r=X*X*this._dot(this.grad3[I],M,P)),70*(n+i+r)}noise3d(e,t,n){let i,r,o,a,c=(e+t+n)*.3333333333333333,h=Math.floor(e+c),u=Math.floor(t+c),d=Math.floor(n+c),f=1/6,m=(h+u+d)*f,y=h-m,_=u-m,p=d-m,x=e-y,b=t-_,M=n-p,P,R,E,A,B,I;x>=b?b>=M?(P=1,R=0,E=0,A=1,B=1,I=0):x>=M?(P=1,R=0,E=0,A=1,B=0,I=1):(P=0,R=0,E=1,A=1,B=0,I=1):b<M?(P=0,R=0,E=1,A=0,B=1,I=1):x<M?(P=0,R=1,E=0,A=0,B=1,I=1):(P=0,R=1,E=0,A=1,B=1,I=0);let G=x-P+f,V=b-R+f,X=M-E+f,k=x-A+2*f,oe=b-B+2*f,re=M-I+2*f,K=x-1+3*f,Se=b-1+3*f,Y=M-1+3*f,ge=h&255,Ne=u&255,Ze=d&255,dt=this.perm[ge+this.perm[Ne+this.perm[Ze]]]%12,Q=this.perm[ge+P+this.perm[Ne+R+this.perm[Ze+E]]]%12,Ie=this.perm[ge+A+this.perm[Ne+B+this.perm[Ze+I]]]%12,qe=this.perm[ge+1+this.perm[Ne+1+this.perm[Ze+1]]]%12,st=.6-x*x-b*b-M*M;st<0?i=0:(st*=st,i=st*st*this._dot3(this.grad3[dt],x,b,M));let De=.6-G*G-V*V-X*X;De<0?r=0:(De*=De,r=De*De*this._dot3(this.grad3[Q],G,V,X));let ie=.6-k*k-oe*oe-re*re;ie<0?o=0:(ie*=ie,o=ie*ie*this._dot3(this.grad3[Ie],k,oe,re));let Ve=.6-K*K-Se*Se-Y*Y;return Ve<0?a=0:(Ve*=Ve,a=Ve*Ve*this._dot3(this.grad3[qe],K,Se,Y)),32*(i+r+o+a)}noise4d(e,t,n,i){let r=this.grad4,o=this.simplex,a=this.perm,l=(Math.sqrt(5)-1)/4,c=(5-Math.sqrt(5))/20,h,u,d,f,m,y=(e+t+n+i)*l,_=Math.floor(e+y),p=Math.floor(t+y),x=Math.floor(n+y),b=Math.floor(i+y),M=(_+p+x+b)*c,P=_-M,R=p-M,E=x-M,A=b-M,B=e-P,I=t-R,G=n-E,V=i-A,X=B>I?32:0,k=B>G?16:0,oe=I>G?8:0,re=B>V?4:0,K=I>V?2:0,Se=G>V?1:0,Y=X+k+oe+re+K+Se,ge=o[Y][0]>=3?1:0,Ne=o[Y][1]>=3?1:0,Ze=o[Y][2]>=3?1:0,dt=o[Y][3]>=3?1:0,Q=o[Y][0]>=2?1:0,Ie=o[Y][1]>=2?1:0,qe=o[Y][2]>=2?1:0,st=o[Y][3]>=2?1:0,De=o[Y][0]>=1?1:0,ie=o[Y][1]>=1?1:0,Ve=o[Y][2]>=1?1:0,Ee=o[Y][3]>=1?1:0,Ue=B-ge+c,nt=I-Ne+c,Xe=G-Ze+c,rt=V-dt+c,Nt=B-Q+2*c,kt=I-Ie+2*c,Je=G-qe+2*c,yt=V-st+2*c,ne=B-De+3*c,Pe=I-ie+3*c,Be=G-Ve+3*c,ke=V-Ee+3*c,H=B-1+4*c,Ye=I-1+4*c,ot=G-1+4*c,Qe=V-1+4*c,le=_&255,ft=p&255,Ge=x&255,Re=b&255,U=a[le+a[ft+a[Ge+a[Re]]]]%32,C=a[le+ge+a[ft+Ne+a[Ge+Ze+a[Re+dt]]]]%32,$=a[le+Q+a[ft+Ie+a[Ge+qe+a[Re+st]]]]%32,we=a[le+De+a[ft+ie+a[Ge+Ve+a[Re+Ee]]]]%32,ae=a[le+1+a[ft+1+a[Ge+1+a[Re+1]]]]%32,be=.6-B*B-I*I-G*G-V*V;be<0?h=0:(be*=be,h=be*be*this._dot4(r[U],B,I,G,V));let pe=.6-Ue*Ue-nt*nt-Xe*Xe-rt*rt;pe<0?u=0:(pe*=pe,u=pe*pe*this._dot4(r[C],Ue,nt,Xe,rt));let ue=.6-Nt*Nt-kt*kt-Je*Je-yt*yt;ue<0?d=0:(ue*=ue,d=ue*ue*this._dot4(r[$],Nt,kt,Je,yt));let he=.6-ne*ne-Pe*Pe-Be*Be-ke*ke;he<0?f=0:(he*=he,f=he*he*this._dot4(r[we],ne,Pe,Be,ke));let Fe=.6-H*H-Ye*Ye-ot*ot-Qe*Qe;return Fe<0?m=0:(Fe*=Fe,m=Fe*Fe*this._dot4(r[ae],H,Ye,ot,Qe)),27*(h+u+d+f+m)}_dot(e,t,n){return e[0]*t+e[1]*n}_dot3(e,t,n,i){return e[0]*t+e[1]*n+e[2]*i}_dot4(e,t,n,i,r){return e[0]*t+e[1]*n+e[2]*i+e[3]*r}};var Jo=class s extends pi{constructor(e,t,n=512,i=512,r,o,a){super(),this.width=n,this.height=i,this.clear=!0,this.camera=t,this.scene=e,this.output=0,this._renderGBuffer=!0,this._visibilityCache=[],this.blendIntensity=1,this.pdRings=2,this.pdRadiusExponent=2,this.pdSamples=16,this.gtaoNoiseTexture=bg(),this.pdNoiseTexture=this._generateNoise(),this.gtaoRenderTarget=new vn(this.width,this.height,{type:Rn,depthBuffer:!1}),this.pdRenderTarget=this.gtaoRenderTarget.clone(),this.gtaoMaterial=new mn({defines:Object.assign({},wl.defines),uniforms:fi.clone(wl.uniforms),vertexShader:wl.vertexShader,fragmentShader:wl.fragmentShader,blending:Zn,depthTest:!1,depthWrite:!1}),this.gtaoMaterial.defines.PERSPECTIVE_CAMERA=this.camera.isPerspectiveCamera?1:0,this.gtaoMaterial.uniforms.tNoise.value=this.gtaoNoiseTexture,this.gtaoMaterial.uniforms.resolution.value.set(this.width,this.height),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.normalMaterial=new Wa,this.normalMaterial.blending=Zn,this.pdMaterial=new mn({defines:Object.assign({},Rl.defines),uniforms:fi.clone(Rl.uniforms),vertexShader:Rl.vertexShader,fragmentShader:Rl.fragmentShader,depthTest:!1,depthWrite:!1}),this.pdMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.pdMaterial.uniforms.tNoise.value=this.pdNoiseTexture,this.pdMaterial.uniforms.resolution.value.set(this.width,this.height),this.pdMaterial.uniforms.lumaPhi.value=10,this.pdMaterial.uniforms.depthPhi.value=2,this.pdMaterial.uniforms.normalPhi.value=3,this.pdMaterial.uniforms.radius.value=8,this.depthRenderMaterial=new mn({defines:Object.assign({},Al.defines),uniforms:fi.clone(Al.uniforms),vertexShader:Al.vertexShader,fragmentShader:Al.fragmentShader,blending:Zn}),this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this.copyMaterial=new mn({uniforms:fi.clone(hs.uniforms),vertexShader:hs.vertexShader,fragmentShader:hs.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blendSrc:nl,blendDst:Dr,blendEquation:ki,blendSrcAlpha:tl,blendDstAlpha:Dr,blendEquationAlpha:ki}),this.blendMaterial=new mn({uniforms:fi.clone(au.uniforms),vertexShader:au.vertexShader,fragmentShader:au.fragmentShader,transparent:!0,depthTest:!1,depthWrite:!1,blending:Jc,blendSrc:nl,blendDst:Dr,blendEquation:ki,blendSrcAlpha:tl,blendDstAlpha:Dr,blendEquationAlpha:ki}),this._fsQuad=new us(null),this._originalClearColor=new it,this.setGBuffer(r?r.depthTexture:void 0,r?r.normalTexture:void 0),o!==void 0&&this.updateGtaoMaterial(o),a!==void 0&&this.updatePdMaterial(a)}setSize(e,t){this.width=e,this.height=t,this.gtaoRenderTarget.setSize(e,t),this.normalRenderTarget&&this.normalRenderTarget.setSize(e,t),this.pdRenderTarget.setSize(e,t),this.gtaoMaterial.uniforms.resolution.value.set(e,t),this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.pdMaterial.uniforms.resolution.value.set(e,t),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse)}dispose(){this.gtaoNoiseTexture.dispose(),this.pdNoiseTexture.dispose(),this.normalRenderTarget&&this.normalRenderTarget.dispose(),this.gtaoRenderTarget.dispose(),this.pdRenderTarget.dispose(),this.normalMaterial.dispose(),this.pdMaterial.dispose(),this.copyMaterial.dispose(),this.depthRenderMaterial.dispose(),this._fsQuad.dispose()}get gtaoMap(){return this.pdRenderTarget.texture}setGBuffer(e,t){if(e!==void 0)this.depthTexture=e,this.normalTexture=t,this._renderGBuffer=!1;else{if(this.normalRenderTarget===void 0){let i=new Ki;i.format=Zi,i.type=Ds,this.normalRenderTarget=new vn(this.width,this.height,{minFilter:yn,magFilter:yn,type:Rn,depthTexture:i})}this.depthTexture=this.normalRenderTarget.depthTexture,this.normalTexture=this.normalRenderTarget.texture,this._renderGBuffer=!0}let n=this.normalTexture?1:0;this.gtaoMaterial.defines.NORMAL_VECTOR_TYPE=n,this.gtaoMaterial.needsUpdate=!0,this.gtaoMaterial.uniforms.tNormal.value=this.normalTexture,this.gtaoMaterial.uniforms.tDepth.value=this.depthTexture,this.pdMaterial.defines.NORMAL_VECTOR_TYPE=n,this.pdMaterial.needsUpdate=!0,this.pdMaterial.uniforms.tNormal.value=this.normalTexture,this.pdMaterial.uniforms.tDepth.value=this.depthTexture,this.depthRenderMaterial.uniforms.tDepth.value=this.depthTexture}setSceneClipBox(e){e?(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX!==1,this.gtaoMaterial.defines.SCENE_CLIP_BOX=1,this.gtaoMaterial.uniforms.sceneBoxMin.value.copy(e.min),this.gtaoMaterial.uniforms.sceneBoxMax.value.copy(e.max)):(this.gtaoMaterial.needsUpdate=this.gtaoMaterial.defines.SCENE_CLIP_BOX===0,this.gtaoMaterial.defines.SCENE_CLIP_BOX=0)}updateGtaoMaterial(e){e.radius!==void 0&&(this.gtaoMaterial.uniforms.radius.value=e.radius),e.distanceExponent!==void 0&&(this.gtaoMaterial.uniforms.distanceExponent.value=e.distanceExponent),e.thickness!==void 0&&(this.gtaoMaterial.uniforms.thickness.value=e.thickness),e.distanceFallOff!==void 0&&(this.gtaoMaterial.uniforms.distanceFallOff.value=e.distanceFallOff,this.gtaoMaterial.needsUpdate=!0),e.scale!==void 0&&(this.gtaoMaterial.uniforms.scale.value=e.scale),e.samples!==void 0&&e.samples!==this.gtaoMaterial.defines.SAMPLES&&(this.gtaoMaterial.defines.SAMPLES=e.samples,this.gtaoMaterial.needsUpdate=!0),e.screenSpaceRadius!==void 0&&(e.screenSpaceRadius?1:0)!==this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS&&(this.gtaoMaterial.defines.SCREEN_SPACE_RADIUS=e.screenSpaceRadius?1:0,this.gtaoMaterial.needsUpdate=!0)}updatePdMaterial(e){let t=!1;e.lumaPhi!==void 0&&(this.pdMaterial.uniforms.lumaPhi.value=e.lumaPhi),e.depthPhi!==void 0&&(this.pdMaterial.uniforms.depthPhi.value=e.depthPhi),e.normalPhi!==void 0&&(this.pdMaterial.uniforms.normalPhi.value=e.normalPhi),e.radius!==void 0&&e.radius!==this.radius&&(this.pdMaterial.uniforms.radius.value=e.radius),e.radiusExponent!==void 0&&e.radiusExponent!==this.pdRadiusExponent&&(this.pdRadiusExponent=e.radiusExponent,t=!0),e.rings!==void 0&&e.rings!==this.pdRings&&(this.pdRings=e.rings,t=!0),e.samples!==void 0&&e.samples!==this.pdSamples&&(this.pdSamples=e.samples,t=!0),t&&(this.pdMaterial.defines.SAMPLES=this.pdSamples,this.pdMaterial.defines.SAMPLE_VECTORS=$f(this.pdSamples,this.pdRings,this.pdRadiusExponent),this.pdMaterial.needsUpdate=!0)}render(e,t,n){switch(this._renderGBuffer&&(this._overrideVisibility(),this._renderOverride(e,this.normalMaterial,this.normalRenderTarget,7829503,1),this._restoreVisibility()),this.gtaoMaterial.uniforms.cameraNear.value=this.camera.near,this.gtaoMaterial.uniforms.cameraFar.value=this.camera.far,this.gtaoMaterial.uniforms.cameraProjectionMatrix.value.copy(this.camera.projectionMatrix),this.gtaoMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this.gtaoMaterial.uniforms.cameraWorldMatrix.value.copy(this.camera.matrixWorld),this._renderPass(e,this.gtaoMaterial,this.gtaoRenderTarget,16777215,1),this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(this.camera.projectionMatrixInverse),this._renderPass(e,this.pdMaterial,this.pdRenderTarget,16777215,1),this.output){case s.OUTPUT.Off:break;case s.OUTPUT.Diffuse:this.copyMaterial.uniforms.tDiffuse.value=n.texture,this.copyMaterial.blending=Zn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.AO:this.copyMaterial.uniforms.tDiffuse.value=this.gtaoRenderTarget.texture,this.copyMaterial.blending=Zn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Denoise:this.copyMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this.copyMaterial.blending=Zn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Depth:this.depthRenderMaterial.uniforms.cameraNear.value=this.camera.near,this.depthRenderMaterial.uniforms.cameraFar.value=this.camera.far,this._renderPass(e,this.depthRenderMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Normal:this.copyMaterial.uniforms.tDiffuse.value=this.normalTexture||null,this.copyMaterial.blending=Zn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t);break;case s.OUTPUT.Default:this.copyMaterial.uniforms.tDiffuse.value=n.texture,this.copyMaterial.blending=Zn,this._renderPass(e,this.copyMaterial,this.renderToScreen?null:t),this.blendMaterial.uniforms.intensity.value=this.blendIntensity,this.blendMaterial.uniforms.tDiffuse.value=this.pdRenderTarget.texture,this._renderPass(e,this.blendMaterial,this.renderToScreen?null:t);break;default:console.warn("THREE.GTAOPass: Unknown output type.")}}_renderPass(e,t,n,i,r){e.getClearColor(this._originalClearColor);let o=e.getClearAlpha(),a=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,i!=null&&(e.setClearColor(i),e.setClearAlpha(r||0),e.clear()),this._fsQuad.material=t,this._fsQuad.render(e),e.autoClear=a,e.setClearColor(this._originalClearColor),e.setClearAlpha(o)}_renderOverride(e,t,n,i,r){e.getClearColor(this._originalClearColor);let o=e.getClearAlpha(),a=e.autoClear;e.setRenderTarget(n),e.autoClear=!1,i=t.clearColor||i,r=t.clearAlpha||r,i!=null&&(e.setClearColor(i),e.setClearAlpha(r||0),e.clear()),this.scene.overrideMaterial=t,e.render(this.scene,this.camera),this.scene.overrideMaterial=null,e.autoClear=a,e.setClearColor(this._originalClearColor),e.setClearAlpha(o)}_overrideVisibility(){let e=this.scene,t=this._visibilityCache;e.traverse(function(n){(n.isPoints||n.isLine||n.isLine2)&&n.visible&&(n.visible=!1,t.push(n))})}_restoreVisibility(){let e=this._visibilityCache;for(let t=0;t<e.length;t++)e[t].visible=!0;e.length=0}_generateNoise(e=64){let t=new lu,n=e*e*4,i=new Uint8Array(n);for(let o=0;o<e;o++)for(let a=0;a<e;a++){let l=o,c=a;i[(o*e+a)*4]=(t.noise(l,c)*.5+.5)*255,i[(o*e+a)*4+1]=(t.noise(l+e,c)*.5+.5)*255,i[(o*e+a)*4+2]=(t.noise(l,c+e)*.5+.5)*255,i[(o*e+a)*4+3]=(t.noise(l+e,c+e)*.5+.5)*255}let r=new yi(i,e,e,bi,Jn);return r.wrapS=kn,r.wrapT=kn,r.needsUpdate=!0,r}};Jo.OUTPUT={Off:-1,Default:0,Diffuse:1,Depth:2,Normal:3,AO:4,Denoise:5};var Mg={name:"LuminosityHighPassShader",uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new it(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`};var Qo=class s extends pi{constructor(e,t=1,n,i){super(),this.strength=t,this.radius=n,this.threshold=i,this.resolution=e!==void 0?new Ae(e.x,e.y):new Ae(256,256),this.clearColor=new it(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);this.renderTargetBright=new vn(r,o,{type:Rn,depthBuffer:!1}),this.renderTargetBright.texture.name="UnrealBloomPass.bright",this.renderTargetBright.texture.generateMipmaps=!1;for(let h=0;h<this.nMips;h++){let u=new vn(r,o,{type:Rn,depthBuffer:!1});u.texture.name="UnrealBloomPass.h"+h,u.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(u);let d=new vn(r,o,{type:Rn,depthBuffer:!1});d.texture.name="UnrealBloomPass.v"+h,d.texture.generateMipmaps=!1,this.renderTargetsVertical.push(d),r=Math.round(r/2),o=Math.round(o/2)}let a=Mg;this.highPassUniforms=fi.clone(a.uniforms),this.highPassUniforms.luminosityThreshold.value=i,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new mn({uniforms:this.highPassUniforms,vertexShader:a.vertexShader,fragmentShader:a.fragmentShader}),this.separableBlurMaterials=[];let l=[6,10,14,18,22];r=Math.round(this.resolution.x/2),o=Math.round(this.resolution.y/2);for(let h=0;h<this.nMips;h++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(l[h])),this.separableBlurMaterials[h].uniforms.invSize.value=new Ae(1/r,1/o),r=Math.round(r/2),o=Math.round(o/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new O(1,1,1),new O(1,1,1),new O(1,1,1),new O(1,1,1),new O(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=fi.clone(hs.uniforms),this.blendMaterial=new mn({uniforms:this.copyUniforms,vertexShader:hs.vertexShader,fragmentShader:hs.fragmentShader,premultipliedAlpha:!0,blending:An,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new it,this._oldClearAlpha=1,this._basic=new Jt,this._fsQuad=new us(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),i=Math.round(t/2);this.renderTargetBright.setSize(n,i);for(let r=0;r<this.nMips;r++)this.renderTargetsHorizontal[r].setSize(n,i),this.renderTargetsVertical[r].setSize(n,i),this.separableBlurMaterials[r].uniforms.invSize.value=new Ae(1/n,1/i),n=Math.round(n/2),i=Math.round(i/2)}render(e,t,n,i,r){e.getClearColor(this._oldClearColor),this._oldClearAlpha=e.getClearAlpha();let o=e.autoClear;e.autoClear=!1,e.setClearColor(this.clearColor,0),r&&e.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=n.texture,e.setRenderTarget(null),e.clear(),this._fsQuad.render(e)),this.highPassUniforms.tDiffuse.value=n.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,e.setRenderTarget(this.renderTargetBright),e.clear(),this._fsQuad.render(e);let a=this.renderTargetBright;for(let l=0;l<this.nMips;l++)this._fsQuad.material=this.separableBlurMaterials[l],this.separableBlurMaterials[l].uniforms.colorTexture.value=a.texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionX,e.setRenderTarget(this.renderTargetsHorizontal[l]),e.clear(),this._fsQuad.render(e),this.separableBlurMaterials[l].uniforms.colorTexture.value=this.renderTargetsHorizontal[l].texture,this.separableBlurMaterials[l].uniforms.direction.value=s.BlurDirectionY,e.setRenderTarget(this.renderTargetsVertical[l]),e.clear(),this._fsQuad.render(e),a=this.renderTargetsVertical[l];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,e.setRenderTarget(this.renderTargetsHorizontal[0]),e.clear(),this._fsQuad.render(e),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,r&&e.state.buffers.stencil.setTest(!0),this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(n),this._fsQuad.render(e)),e.setClearColor(this._oldClearColor,this._oldClearAlpha),e.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let o=0;o<e;o++)t.push(.39894*Math.exp(-.5*o*o/(n*n))/n);let i=[],r=[];for(let o=1;o<e;o+=2){let a=t[o],l=o+1<e?t[o+1]:0,c=a+l;i.push((o*a+(o+1)*l)/c),r.push(c)}return new mn({defines:{KERNEL_PAIRS:i.length},uniforms:{colorTexture:{value:null},invSize:{value:new Ae(.5,.5)},direction:{value:new Ae(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:i},gaussianWeights:{value:r}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new mn({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};Qo.BlurDirectionX=new Ae(1,0);Qo.BlurDirectionY=new Ae(0,1);var Cl={name:"OutputShader",uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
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

		}`};var cu=class extends pi{constructor(){super(),this.isOutputPass=!0,this.uniforms=fi.clone(Cl.uniforms),this.material=new Po({name:Cl.name,uniforms:this.uniforms,vertexShader:Cl.vertexShader,fragmentShader:Cl.fragmentShader}),this._fsQuad=new us(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},qt.getTransfer(this._outputColorSpace)===on&&(this.material.defines.SRGB_TRANSFER=""),this._toneMapping===il?this.material.defines.LINEAR_TONE_MAPPING="":this._toneMapping===sl?this.material.defines.REINHARD_TONE_MAPPING="":this._toneMapping===rl?this.material.defines.CINEON_TONE_MAPPING="":this._toneMapping===Is?this.material.defines.ACES_FILMIC_TONE_MAPPING="":this._toneMapping===al?this.material.defines.AGX_TONE_MAPPING="":this._toneMapping===ll?this.material.defines.NEUTRAL_TONE_MAPPING="":this._toneMapping===ol&&(this.material.defines.CUSTOM_TONE_MAPPING=""),this.material.needsUpdate=!0),this.renderToScreen===!0?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}};var Jf=new Set(["woodland","winter","frost"]),hu={study:{hemi:["#c5d5ef","#72513c",1.58],key:["#ffe3bd",3.25],fill:["#91bdf2",1.1],rim:["#ffd79b",1.35],lamp:1.7,grade:{lift:[.002,.001,.002],gamma:[1,1,1.02],gain:[1.035,1,.98],sat:1.05,vignette:.38},exposure:1.04,bloom:[.29,.55,1.16]},woodland:{skyTop:"#5d86a3",skyHorizon:"#c9cdb0",hemi:["#e2ecd8","#33402a",1.7],key:["#ffe1b2",3.82],fill:["#7fb3c4",.8],rim:["#fff1c9",1.5],grade:{lift:[0,.002,0],gamma:[1,1,1.02],gain:[1.03,1.02,.96],sat:1.04,vignette:.36},exposure:1,bloom:[.3,.6,.92],shafts:"#fff2c0"},winter:{skyTop:"#4d6688",skyHorizon:"#bccadb",hemi:["#d4e2f2","#3e4e66",1],key:["#ffdcb4",2.5],fill:["#7896c4",.6],rim:["#d9ebff",1.2],grade:{lift:[0,.004,.012],gamma:[.93,.95,.98],gain:[.98,1,1.03],sat:1.06,vignette:.4},exposure:.86,bloom:[.14,.5,1.05],shafts:"#e8f2ff",haze:"#8fa3ba",hazeRange:[11,60]},dungeon:{skyTop:"#000000",skyHorizon:"#000000",hemi:[null,null,1.15],key:[null,2.3],fill:[null,.55],rim:["#ffd9a8",1.4],lamp:2.6,grade:{lift:[0,0,.002],gamma:[1,1,1],gain:[1.05,1,.97],sat:1.02,vignette:.4},exposure:1.2,bloom:[.34,.62,.94],shafts:null}};function Eg(s,e=!1){if(e)return hu.study;let t=s.base||s.id;return t==="woodland"?hu.woodland:t==="winter"||t==="frost"?hu.winter:hu.dungeon}var Sg={uniforms:{tDiffuse:{value:null},lift:{value:new O},gamma:{value:new O(1,1,1)},gain:{value:new O(1,1,1)},saturation:{value:1},vignette:{value:.4},grain:{value:.22},resolution:{value:new Ae(1,1)}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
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
    }`},GS={uniforms:{tDiffuse:{value:null},delta:{value:new Ae(1,0)},resolution:{value:new Ae(1,1)},focus:{value:.47},band:{value:.24},amount:{value:.78}},vertexShader:"varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",fragmentShader:`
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
    }`},Zf=class extends Jo{_overrideVisibility(){super._overrideVisibility(),this.scene.traverseVisible(e=>{if(!e.material)return;let t=n=>!n.visible||n.transparent;(e.isSprite||e.isSky||(Array.isArray(e.material)?e.material.every(t):t(e.material)))&&(this._visibilityCache.push(e),e.visible=!1)})}};function Tg(s,e,t,n,i){if(!n||!s.extensions.has("EXT_color_buffer_float"))return{render:()=>s.render(e,t),setSize(){},setLight(){},dispose(){}};let r=new vn(1,1,{type:Rn,samples:Math.min(4,s.capabilities.maxSamples)}),o=new ru(s,new vn(1,1,{type:Rn,depthBuffer:!1}));o.setPixelRatio(1);let a=new ou(e,t),l=new sr({uniforms:{tDiffuse:{value:null}},vertexShader:Sg.vertexShader,fragmentShader:"varying vec2 vUv; uniform sampler2D tDiffuse; void main(){ gl_FragColor = texture2D(tDiffuse, vUv); }"},"unused");l.uniforms.tDiffuse.value=r.texture,o.addPass(l);let c=new Zf(e,t,1,1);c.output=Jo.OUTPUT.Default,c.blendIntensity=.78,c.updateGtaoMaterial({radius:.53,distanceExponent:1.6,thickness:1.2,samples:12,distanceFallOff:1}),c.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:5,rings:2,samples:12}),i(c.normalMaterial),o.addPass(c);let h=new Qo(new Ae(1,1),.34,.62,.94);o.addPass(h);let u=[[6,0],[0,6]].map(f=>{let m=new sr(GS);return m.uniforms.delta.value.set(...f),o.addPass(m),m}),d=new sr(Sg);return o.addPass(d),o.addPass(new cu),{render(){a.render(s,null,r),s.setRenderTarget(null),o.render()},setLight(f){let m=f.grade;d.uniforms.lift.value.set(...m.lift),d.uniforms.gamma.value.set(...m.gamma),d.uniforms.gain.value.set(...m.gain),d.uniforms.saturation.value=m.sat,d.uniforms.vignette.value=m.vignette,[h.strength,h.radius,h.threshold]=f.bloom},setSize(f,m){let y=Math.min(s.getPixelRatio(),Math.sqrt(27e5/(f*m))),_=Math.max(1,Math.round(f*y)),p=Math.max(1,Math.round(m*y));if(!(r.width===_&&r.height===p)){r.setSize(_,p),o.setSize(_,p);for(let x of[...u,d])x.uniforms.resolution.value.set(_,p)}},dispose(){r.dispose();for(let f of o.passes)f.dispose?.();o.dispose()}}}var Pl="textures/diorama/",kr="props/diorama/";function uu(s,e){let t=Math.sin(s*127.1+e*311.7)*43758.5453;return t-Math.floor(t)}function Qf(s,e){let t=Math.floor(s),n=Math.floor(e),i=s-t,r=e-n,o=i*i*(3-2*i),a=r*r*(3-2*r),l=uu(t,n),c=uu(t+1,n),h=uu(t,n+1),u=uu(t+1,n+1);return l+(c-l)*o+(h-l)*a+(l-c-h+u)*o*a}function wg(s,e,t=4){let n=0,i=.5,r=1;for(let o=0;o<t;o++)n+=i*Qf(s*r,e*r),r*=2.03,i*=.5;return n}function Us(s){let e=s>>>0||1;return()=>(e^=e<<13,e^=e>>>17,e^=e<<5,(e>>>0)%1e5/1e5)}function du(s,e,t,n){let i=s.onBeforeCompile;s.onBeforeCompile=(o,a)=>{i?.call(s,o,a),o.uniforms.swayTime=n,o.uniforms.swayMinY={value:e},o.uniforms.swayAmp={value:t},o.vertexShader=o.vertexShader.replace("void main() {",`uniform float swayTime; uniform float swayMinY; uniform float swayAmp;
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
        }`)};let r=s.customProgramCacheKey?.call(s)||"";return s.customProgramCacheKey=()=>`${r}|sway`,s.needsUpdate=!0,s}function Ag(){return new mn({side:zn,depthWrite:!1,fog:!1,uniforms:{top:{value:new it},horizon:{value:new it},sun:{value:new O(-.4,.6,.5).normalize()}},vertexShader:"varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w * 0.99999; }",fragmentShader:`
      uniform vec3 top; uniform vec3 horizon; uniform vec3 sun; varying vec3 vDir;
      void main(){
        float h = clamp(vDir.y, -0.2, 1.0);
        vec3 col = mix(horizon, top, smoothstep(0.0, 0.65, h));
        float s = max(dot(normalize(vDir), sun), 0.0);
        col += horizon * 0.35 * pow(s, 12.0) + vec3(1.0, 0.95, 0.8) * 0.25 * pow(s, 200.0);
        gl_FragColor = vec4(col, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})}var Fr={ossuary:"#e6dccb",catacombs:"#c9cfb8",reliquary:"#d2c9e4",sanctum:"#c2b6dc",forged_hall:"#dccbb8"};function fu(s){let e=s.base||s.id;return e==="woodland"?{a:"grass",b:"dirt",c:"leaves",stage:"calm_moss",repeat:3.8,tint:"#c7d5aa",grid:["#162608",.3]}:e==="winter"||e==="frost"?{a:"snow",b:"snow2",c:"snow2",repeat:4.2,tint:"#d6dfea",grid:["#30445f",.26]}:e==="caverns"?{a:"cave",b:"cave2",c:"cave2",repeat:3,tint:"#c8d2e0",grid:["#04060a",.34]}:e==="crucible"?{a:"kiln",b:"kiln",c:"kiln",repeat:3.2,tint:"#73605a",grid:["#1c0a04",.32]}:{a:"flag",b:"moss",c:"flag",stage:"honed_slate",repeat:3,tint:Fr[s.id]||Fr[e]||"#d8d4cc",grid:["#0b0a09",.3]}}var ea=new yi(new Uint8Array([86,87,76,255]),1,1);ea.needsUpdate=!0;function Rg(s,e,t,n=.94){let i=new sn({color:"#ffffff",roughness:n,metalness:0}),r={stageMap:{value:ea},stageBlend:{value:0},winterPath:{value:0},tA:{value:ea},tB:{value:ea},tC:{value:ea},gRepeat:{value:s.repeat},gTint:{value:new it(s.tint)},gGrid:{value:new it(s.grid[0])},gGridA:{value:s.grid[1]},gBoard:{value:new an(...e)},gMask:{value:t||ea},gHasMask:{value:t?1:0}};return i.userData.ground=r,i.onBeforeCompile=o=>{Object.assign(o.uniforms,r),o.vertexShader=o.vertexShader.replace("void main() {",`varying vec3 vWPos;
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
        diffuseColor.rgb *= g;`)},i.customProgramCacheKey=()=>"diorama-ground",i}function Cg(s){return new mn({transparent:!0,depthWrite:!1,blending:An,side:wn,fog:!1,uniforms:{color:{value:new it(s)},strength:{value:.11},time:{value:0}},vertexShader:`varying vec2 vUv; varying vec3 vN; varying vec3 vView;
      void main(){ vUv = uv; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vView = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,fragmentShader:`uniform vec3 color; uniform float strength; uniform float time; varying vec2 vUv; varying vec3 vN; varying vec3 vView;
      void main(){ float along = vUv.y; float rim = pow(abs(dot(vN, vView)), 1.6);
        float flick = 0.85 + 0.15 * sin(time * 0.0007 + vUv.x * 6.2831);
        float a = strength * rim * smoothstep(0.0, 0.35, along) * (1.0 - smoothstep(0.75, 1.0, along)) * flick;
        gl_FragColor = vec4(color * a, a); }`})}function Pg(s,e,t,n){let i={tpMap:{value:e},tpScale:{value:1/t},tpTint:{value:new it(n)}},r=s.onBeforeCompile;s.onBeforeCompile=(a,l)=>{r?.call(s,a,l),Object.assign(a.uniforms,i),a.vertexShader=a.vertexShader.replace("void main() {",`varying vec3 vTpPos; varying vec3 vTpNrm;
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
        diffuseColor.rgb = tpc * tpTint;`)};let o=s.customProgramCacheKey?.call(s)||"";return s.customProgramCacheKey=()=>`${o}|triplanar`,s.needsUpdate=!0,i}function pu(s,[e,t,n,i]){let r=s.onBeforeCompile;s.onBeforeCompile=(a,l)=>{r?.call(s,a,l),a.uniforms.glChan={value:new O(...e)},a.uniforms.glRange={value:new O(t,n,i)},a.fragmentShader=a.fragmentShader.replace("void main() {",`uniform vec3 glChan; uniform vec3 glRange;
void main() {`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
        { float glK = smoothstep(glRange.x, glRange.y, dot(diffuseColor.rgb, glChan));
          totalEmissiveRadiance += diffuseColor.rgb * glK * glRange.z; }`)};let o=s.customProgramCacheKey?.call(s)||"";return s.customProgramCacheKey=()=>`${o}|glow`,s.needsUpdate=!0,s}function Ig(){let s=document.createElement("canvas");s.width=s.height=128;let e=s.getContext("2d"),t=e.createRadialGradient(64,64,0,64,64,64);t.addColorStop(0,"rgba(255,255,255,1)"),t.addColorStop(.25,"rgba(255,255,255,0.55)"),t.addColorStop(.6,"rgba(255,255,255,0.16)"),t.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=t,e.fillRect(0,0,128,128);let n=new Ri(s);return n.colorSpace=rn,n}function Dg(s){let e={stCam:{value:new O},stTop:{value:1.6},stRect:{value:new an(0,0,5,5)},stFogColor:{value:new it("#000000")},stFogRange:{value:new Ae(4,40)}};function t(i,{discardOnly:r=!1,fog:o=!0}={}){Object.assign(i.uniforms,e),i.vertexShader=i.vertexShader.replace("void main() {",`varying vec3 vStW;
void main() {`).replace("#include <project_vertex>",`#include <project_vertex>
        vec4 stw = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          stw = instanceMatrix * stw;
        #endif
        vStW = (modelMatrix * stw).xyz;`);let a=i.fragmentShader.replace("void main() {",`
        uniform vec3 stCam; uniform float stTop; uniform vec4 stRect;
        uniform vec3 stFogColor; uniform vec2 stFogRange; varying vec3 vStW;
        float stSd(vec2 p) { vec2 q = abs(p - stRect.xy) - stRect.zw; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }
        void main() {`).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
        float stFade = 1.0;
        float stOut = max(stSd(vStW.xz), 0.0);
        if (stOut > 0.0 && vStW.y > 0.14 && vStW.y < stCam.y - 0.01) {
          float k = 1.0 / (stCam.y - vStW.y);
          vec2 ray = vStW.xz - stCam.xz;
          vec2 a = stCam.xz + ray * max((stCam.y - stTop) * k, 1.0);   // where the ray leaves figure height
          vec2 b = stCam.xz + ray * (stCam.y * k);                     // where it reaches the floor
          float d = min(min(stSd(a), stSd(b)), stSd(0.5 * (a + b)));
          stFade = smoothstep(-0.45, 0.55, d);
        }
        ${r?"if (stFade < 0.5) discard;":`#ifndef ALPHA_TO_COVERAGE
      if (stFade < 0.5) discard;
      #endif`}`);r||(a=a.replace("#include <opaque_fragment>",`#include <opaque_fragment>
      gl_FragColor.a *= stFade;`),o&&(a=a.replace("#include <fog_fragment>",`#include <fog_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, stFogColor, smoothstep(stFogRange.x, stFogRange.y, stOut));`))),i.fragmentShader=a}function n(i,r={}){let o=i.onBeforeCompile,a=i.customProgramCacheKey();return i.onBeforeCompile=(l,c)=>{o.call(i,l,c),t(l,r)},i.customProgramCacheKey=()=>`${a}|world-${r.discardOnly?"d":r.fog===!1?"room":"f"}`,!r.discardOnly&&s&&(i.alphaToCoverage=!0),i}return{uniforms:e,patch:n}}function Lg({world:s,scene:e,width:t,height:n,own:i,texture:r,high:o,glow:a,patch:l,requestRender:c}){let h=(t-1)/2,u=(n-1)/2,d=-.84,f=-5.45,m=-2.85,y=t+5.8,_=n+4.7,p=new Ke;p.name="candlelit-study",s.add(p);let x=[],b=new Ke;function M(Je,yt,ne=0,Pe={}){return i(l(new sn({color:Je,roughness:yt,metalness:ne,...Pe}),{fog:!1}))}function P(Je,yt,ne,Pe=null){for(let[Be,ke]of[["map",""],["normalMap","_normal"],["roughnessMap","_rough"]])!o&&ke||r(yt+ke,{srgb:Be==="map",repeat:!!Pe,anisotropy:o?8:2},H=>{Pe&&H.repeat.set(...Pe),Je[Be]=H,Je.needsUpdate=!0});return Je.normalScale.setScalar(ne),Je}let R=new Map,E=new tn;function A(Je,yt,ne,Pe,Be,ke,H,Ye=0,ot=0){E.position.set(yt,ne,Pe),E.scale.set(Be,ke,H),E.rotation.set(0,Ye,ot),E.updateMatrix(),R.has(Je)||R.set(Je,[]),R.get(Je).push(E.matrix.clone())}function B(Je,yt,ne,Pe,Be,ke){let H=new Xt(yt,ne);return H.position.set(Pe,Be,ke),Je.add(H),H}function I(Je,yt,ne,Pe,Be,ke){let H=new di(Je,yt,ne,1.65);H.position.set(Pe,Be,ke),p.add(H)}let G=i(new Jt({color:"#bdaea0",side:zn,depthWrite:!1,fog:!1})),V=B(p,i(new Ks(80,48,24)),G,0,0,0);V.isSky=!0,V.visible=!1,V.frustumCulled=!1,V.rotation.set(-.25,.52,0),V.renderOrder=-10,r("study",{srgb:!0,repeat:!1},Je=>{if(G.map=Je,G.needsUpdate=!0,V.visible=!0,o){let yt=i(Je.clone());yt.mapping=Ho,yt.needsUpdate=!0,e.environment=yt,e.environmentIntensity=1}});let X=P(M("#ab8864",1),"calm_walnut",.25,[3,2]),k=M("#4a2c1d",.65),oe=M("#2b1911",.78),re=M("#bd8d49",.57,.55),K=M("#ceb184",.94),Se=P(M("#655f5d",.8),"calm_ashlar",.44,[4,1]),Y=M("#521f1a",.98),ge=M("#b08b50",.88),Ne=M("#2c1715",.98),Ze=M("#110e13",1);A(k,h,-.73,u,t+1.04,.22,n+1.04),A(re,h,-.59,u,t+.87,.06,n+.87),A(Ze,h,-.56,u,t+.12,.04,n+.12);for(let Je of[-1,1]){let yt=h+Je*(t/2+.14),ne=u+Je*(n/2+.14);A(Se,h,-.3,ne,t+.56,.51,.28),A(Se,yt,-.3,u,.28,.51,n),A(re,h,-.023,ne,t+.56,.045,.28),A(re,yt,-.023,u,.28,.045,n);for(let Pe of[-1,1])A(re,yt,-.3,u+Pe*(n/2+.14),.43,.62,.43)}A(X,h,d-.14,u,y,.28,_),A(re,h,d-.24,u,y+.06,.055,_+.06),A(k,h,d-.36,u,y+.22,.18,_+.22),A(oe,h,d-.65,u,y-.8,.52,_-.8);let dt=d-f-.37;for(let Je of[-1,1])for(let yt of[-1,1]){let ne=h+Je*(y/2-.78),Pe=u+yt*(_/2-.78);A(k,ne,f+dt/2,Pe,.48,dt,.48);for(let Be of[.2,.7,dt-.76])A(re,ne,f+Be,Pe,.52,.13,.52);A(oe,ne,f+.48,Pe,.56,.36,.56)}let Q=i(new Jt({color:"#180c09",transparent:!0,map:a,depthWrite:!1})),Ie=i(new ni(y*3,_*3).rotateX(-Math.PI/2));B(p,Ie,Q,h,f-.08,u);let qe=i(new Jt({color:"#0d0505",transparent:!0,map:a,opacity:.84,depthWrite:!1})),st=i(new ni(y*1.8,_*1.75).rotateX(-Math.PI/2));B(p,st,qe,h,f+.08,u);for(let[Je,yt,ne]of[[Y,0,0],[ge,.53,.012],[Ne,.68,.024],[Y,1.15,.036]])A(Je,h,f+ne,u-1.6,y+2.8-yt,.06,_+5.8-yt);let De=m+.68,ie=Math.min(1,(t+1.65)/9);for(let Je of[-1,0,1]){let Be=function(ke,H,Ye,ot,Qe,le,ft){let Ge=Je*yt/2+H;A(ke,h+Je*(2*ie+.025)+Ge*Math.cos(ne)+ot*Math.sin(ne),Ye+d,De-Ge*Math.sin(ne)+ot*Math.cos(ne),Qe,le,ft,ne)},yt=(Je?2.55:4)*ie,ne=-Je*.42,Pe=P(M("#fff8e9",.95,.07),"dm_screen_"+["left","center","right"][Je+1],.6);Be(k,0,.18,0,yt+.02,.36,.26),Be(oe,0,1.53,0,yt,2.34,.1),Be(Pe,0,1.53,.052,yt-.045,2.26,.01),Be(K,0,1.53,-.06,yt*.79,1.72,.016);for(let ke=0;ke<9;ke++)Be(oe,0,2.18-ke*.16,-.074,yt*(ke%3===0?.4:.63),ke?.016:.05,.01);for(let ke of[.37,2.69])Be(re,0,ke,0,yt+.05,.065,.15);if(Je)for(let ke of[.78,2.25])Be(re,-Je*yt/2,ke,.07,.12,.26,.08)}A(oe,h,d+.028,m+.26,1.65,.056,.65);for(let Je of[-1,1])A(K,h+Je*.38,d+.11,m+.26,.75,.09,.58,0,Je*.09);let Ve=i(new xi);for(let[Je,yt]of R){let ne=new bn(Ve,Je,yt.length);yt.forEach((Pe,Be)=>ne.setMatrixAt(Be,Pe)),ne.receiveShadow=!0,ne.castShadow=Je===k||Je===oe,p.add(ne)}let Ee=M("#ffeed1",.66,0,{emissive:"#ff8535",emissiveIntensity:.28}),Ue=i(new Nn(.45,.38,.08,24)),nt=i(new Nn(.075,.09,1,12)),Xe=i(new Ks(.055,9,8)),rt=i(new Jt({color:new it("#ffe58e").multiplyScalar(5)})),Nt=i(new hi({map:a,color:"#ff9947",transparent:!0,depthWrite:!1,opacity:.65,blending:An}));for(let Je of[-1,1])for(let yt of[-1,1]){let ne=h+Je*(t/2+1.92),Pe=u+yt*(n/2+1.16);B(p,Ue,re,ne,d+.04,Pe);for(let[Be,ke,H]of[[0,-.12,.84],[.17,.08,.53],[-.13,.13,.32]]){let Ye=d+.08;B(p,nt,Ee,ne+Be,Ye+H/2,Pe+ke).scale.y=H;let ot=B(p,Xe,rt,ne+Be,Ye+H+.085,Pe+ke);x.push(ot);let Qe=new _i(Nt);Qe.userData.sharedGeometry=!0,Qe.position.copy(ot.position),Qe.scale.setScalar(1.05),p.add(Qe)}o&&I("#ffa04a",8,8,ne,d+1.2,Pe)}I("#ffbd84",9,9,h-1.4,3.9,De-.22),I("#95bfff",5,12,h+2.35,3.65,m-2);let kt=["keeper","keeper_head"].map(Je=>Zo(kr+Je+".glb"));return Promise.all(kt).then(([Je,yt])=>{if(!p.parent||!Je||!yt)return;function ne(ke,H,Ye,ot){let Qe=ke.clone(!0),le=new Sn().setFromObject(Qe),ft=le.getSize(new O),Ge=Ye/ft[H];return Qe.scale.setScalar(Ge),Qe.position.set(-le.min.x-ft.x/2,-le.min.y,-le.min.z-ft.z/2).multiplyScalar(Ge),Qe.traverse(Re=>{Re.isMesh&&(Re.userData.sharedGeometry=!0,Re.material=i(l(Re.material.clone(),{fog:!1})),Re.material.roughness=.88,Re.material.metalness=.01,Re.material.envMapIntensity=.6,Re.material.color.set("#fff2df"),Re.material.emissiveMap=Re.material.map,Re.material.emissive.set("#ffe3c3"),Re.material.emissiveIntensity=ot===b?.68:.32)}),ot.add(Qe),Ge}let Pe=new Ke;Pe.position.set(h,f,m-1.92);let Be=ne(Je,"y",9.05,Pe);b.position.set(0,.65*Be,-.095*Be),ne(yt,"x",.375*Be,b),Pe.add(b),p.add(Pe),c()}),{tick(Je,yt){V.position.copy(yt.position),b.rotation.set(.018*Math.sin(Je*.65),.055*Math.sin(Je*.48),0),x.forEach((ne,Pe)=>{ne.scale.y=1.86+.18*Math.sin(Je*3.5+Pe*1.7),ne.rotation.z=.09*Math.sin(Je*2.2+Pe*2.7)})}}}function ep(s,e,t,n,i){let r=new bn(e,t,n.length),o=new tn;n.forEach(([a,l,c,h],u)=>{o.position.set(a,i(a,l),l),o.rotation.y=h,o.scale.setScalar(c),o.updateMatrix(),r.setMatrixAt(u,o.matrix)}),r.receiveShadow=!0,s.add(r)}function Ng({world:s,points:e,heightAt:t,snowy:n,ownSee:i,swayTime:r}){let o=Us(2412),a=n?["#dcb361","#9e4831"]:["#a28cef","#ffd265","#ffe8d9"],l=n?["#948565","#afa585","#aec2bf"]:["#65843a","#9eaf43","#507838"];a.forEach((c,h)=>{let u=[],d=[];function f(p,x,b,M,P=M){u.push(...p,...x,...b);let R=new it(M);d.push(...R.toArray(),...R.toArray(),...new it(P).toArray())}for(let p=0;p<36;p++){let x=o()*Math.PI*2,b=Math.cos(x),M=Math.sin(x),P=.1+o()*.25,R=P*b,E=P*M,A=o()*.18+.12,B=[R+.14*b,A,E+.14*M];if(f([R-M*.044,-.02,E+b*.044],[R+M*.044,-.02,E-b*.044],B,l[p%3],n?"#e5f3ff":"#bad05c"),p%6)continue;let[I,,G]=B,V=A+.12;f([R-.019,0,E],[R+.019,0,E],[I,V,G],l[1]);for(let X=0;X<5;X++){let k=X*Math.PI*.4,oe=I+Math.sin(k)*.059,re=G+Math.cos(k)*.059;f([oe-Math.cos(k)*.046,V+.025,re+Math.sin(k)*.046],[oe+Math.cos(k)*.046,V+.025,re-Math.sin(k)*.046],[I,V,G],c,"#ffb333")}}let m=new nn;m.setAttribute("position",new It(u,3)),m.setAttribute("color",new It(d,3)),m.computeVertexNormals();let y=new Xa({vertexColors:!0,side:wn});du(y,0,.14,r);let _=e.filter((p,x)=>x%a.length===h).map(([p,x,b,M])=>[p,x,.63+.76*b,Math.PI*2*M]);ep(s,m,i(y),_,t)})}function Ug({world:s,columns:e,heightAt:t,cx:n,cz:i,theme:r,own:o,ownSee:a}){let l=r.base||r.id,c={sanctum:"#432657",reliquary:"#68243a",forged_hall:"#28455a",crucible:"#77231a",catacombs:"#1e4d3e",ossuary:"#303744"}[l];if(!c)return;let h=document.createElement("canvas");h.width=256,h.height=512;let u=h.getContext("2d");u.fillStyle=c,u.fillRect(0,0,256,512),u.strokeStyle=u.fillStyle="#d7a353",u.lineWidth=5,u.strokeRect(10,10,236,492),u.lineWidth=2,u.strokeRect(18,19,220,474),u.translate(128,214),u.beginPath(),u.moveTo(0,-138),u.lineTo(86,0),u.lineTo(0,138),u.lineTo(-86,0),u.closePath(),u.stroke();for(let p=0;p<2;p++)u.beginPath(),u.moveTo(0,78),u.bezierCurveTo(40,35,54,-3,0,-86),u.bezierCurveTo(12,-23,4,17,0,78),u.fill(),u.scale(-1,1);for(let p of[-164,164,188,212])u.beginPath(),u.arc(0,p,6,0,2*Math.PI),u.fill();let d=o(new Ri(h));d.colorSpace=rn;let f=new ni(1.47,3.08,24,12),m=f.attributes.position;for(let p=0;p<m.count;p++){let x=m.getX(p),b=m.getY(p),M=Math.sin(x*13+b*.3);m.setXYZ(p,x,3.5+b+(Math.abs(x)-.73)*Math.max(0,-b)*.74,1.13+M*.047)}f.computeVertexNormals();let y=new Nn(.048,.048,1.83,8).rotateZ(Math.PI/2).translate(0,5.04,1.13),_=e.filter((p,x)=>x%2===0).map(([p,x])=>[p,x,1,Math.atan2(n-p,i-x)]);ep(s,f,a(new sn({map:d,roughness:.88,side:wn})),_,t),ep(s,y,a(new sn({color:"#b57c3b",metalness:.48,roughness:.46})),_,t)}function Og({renderer:s,scene:e,camera:t,controls:n,tier:i,hemiLight:r,keyLight:o,fillLight:a,requestRender:l}){let c=i==="high",{uniforms:h,patch:u}=Dg(c),d=Tg(s,e,t,c,ne=>u(ne,{discardOnly:!0})),f={value:0},m=Ig(),y=new Set,_=null,p=!1,x=0,b="",M=null,P;o.shadow.radius=2.3,o.shadow.bias=-25e-5,o.shadow.normalBias=.025;let R=new Hi("#ffffff",1.4);R.castShadow=!1,e.add(R,R.target);let E=new Pr("#ffe7c4",0,0,.6,.75,0);E.castShadow=!1,e.add(E,E.target);let A=new Ke;A.name="diorama",e.add(A);let B=new Xt(new Ks(100,32,16),Ag());B.isSky=!0,B.renderOrder=-10,B.frustumCulled=!1,e.add(B);let I=[],G=new Set,V=ne=>(G.add(ne),ne),X=ne=>V(u(ne));function k(){x++,A.traverse(ne=>{(ne.isInstancedMesh||ne.isLight)&&G.add(ne),ne.geometry&&!ne.userData.sharedGeometry&&G.add(ne.geometry)});for(let ne of G)ne.dispose?.();G.clear(),A.clear(),I.length=0,_=null,e.environment=null,e.environmentIntensity=1}function oe(ne,Pe,Be){let ke=x;ir(Pl+ne+".webp",Pe).then(H=>{if(H){if(ke!==x||p){H.dispose();return}Be(V(H)),l()}})}function re(ne,Pe){let Be=Eg(ne,Pe);M=Be;let ke=!Pe&&Jf.has(ne.base||ne.id);e.fog=null,h.stFogColor.value.set(ke?Be.haze||Be.skyHorizon:ne.bg),h.stFogRange.value.set(...Pe?[35,75]:Be.hazeRange||(ke?[6,43]:[2.5,17])),e.background.set(ke?Be.skyHorizon:ne.bg),B.visible=ke,ke&&(B.material.uniforms.top.value.set(Be.skyTop),B.material.uniforms.horizon.value.set(Be.skyHorizon)),r.color.set(Be.hemi[0]||ne.hemiSky),r.groundColor.set(Be.hemi[1]||ne.hemiGround),r.intensity=Be.hemi[2],o.color.set(Be.key[0]||ne.keyColor),o.intensity=Be.key[1],a.color.set(Be.fill[0]||ne.fillColor),a.intensity=Be.fill[1],R.color.set(Be.rim[0]),R.intensity=Be.rim[1],E.intensity=Be.lamp||0,s.toneMappingExposure=Be.exposure,d.setLight(Be)}let K=.022;function Se(ne,Pe,Be,ke,H,Ye,ot){let Qe=(ne-1)/2,le=(Pe-1)/2,ft=ke?150:90,Ge=Ye?1:ke?c?192:112:88,Re=new ni(Ye?ne:ft,Ye?Pe:ft,Ge,Ge);Re.rotateX(-Math.PI/2);let U=ne/2+.6,C=Pe/2+.6,$=(fe,j)=>{let ce=Math.max(0,Math.abs(fe-Qe)-U),Me=Math.max(0,Math.abs(j-le)-C),Le=Math.hypot(ce,Me);if(Le<=0)return K;let lt=ke?Math.pow(Math.max(0,Le-.8),1.25)*.09:Math.max(0,Le-1.5)*.025;return K+lt+(wg(fe*.11,j*.11)-.5)*(ke?2.6:.8)*Math.min(1,Le/6)},we=Re.attributes.position;for(let fe=0;fe<we.count;fe++){let j=we.getX(fe)+Qe,ce=we.getZ(fe)+le;we.setY(fe,$(j,ce))}Re.translate(Qe,0,le),Re.computeVertexNormals();let ae=null;if(H?.size){let fe=new Uint8Array(ne*Pe).fill(255);for(let j of H){let[ce,Me]=j.split(",").map(Number);ce>=0&&Me>=0&&ce<ne&&Me<Pe&&(fe[Me*ne+ce]=0)}ae=V(new yi(fe,ne,Pe,Bo,Jn)),ae.magFilter=ae.minFilter=yn,ae.wrapS=ae.wrapT=mi,ae.needsUpdate=!0}let be=fu(Be),pe=V(u(Rg(be,[Qe,le,ne/2,Pe/2],ae,ot?.32:ke?.94:.82))),ue=pe.userData.ground,he=c?8:2,Fe=new Map;for(let[fe,j]of[["tA",be.a],["tB",be.b],["tC",be.c]])Fe.has(j)||Fe.set(j,[]),Fe.get(j).push(fe);for(let[fe,j]of Fe)oe(fe,{srgb:!0,anisotropy:he},ce=>{for(let Me of j)ue[Me].value=ce});if(ue.winterPath.value=(Be.base||Be.id)==="winter"?.8:0,ot)ue.stageMap.value=ot,ue.stageBlend.value=.95;else if(be.stage&&(oe(be.stage,{srgb:!0,anisotropy:he},fe=>{ue.stageMap.value=fe,ue.stageBlend.value=Ye?.95:ke?.58:.54}),c)){let fe=Re.attributes.uv;for(let j=0;j<we.count;j++)fe.setXY(j,we.getX(j)*.24,we.getZ(j)*.24);pe.normalScale.setScalar(.35),oe(be.stage+"_normal",{anisotropy:he},j=>{pe.normalMap=j,pe.needsUpdate=!0}),oe(be.stage+"_rough",{anisotropy:he},j=>{pe.roughnessMap=j,pe.needsUpdate=!0})}let W=new Xt(V(Re),pe);return W.receiveShadow=!0,A.add(W),$}function Y(ne,Pe,Be,ke,H,Ye,ot){let Qe=Us(Ye),le=(ne-1)/2,ft=(Pe-1)/2,Ge=[];for(let Re=0;Re<Be*30&&Ge.length<Be;Re++){let U=Qe()*Math.PI*2,C=Math.pow(Qe(),1.7),$=ne/2+ke+C*(H-ke),we=Pe/2+ke+C*(H-ke),ae=le+Math.cos(U)*$,be=ft+Math.sin(U)*we;Math.abs(ae-le)<ne/2+ke&&Math.abs(be-ft)<Pe/2+ke||Ge.some(pe=>(pe[0]-ae)**2+(pe[1]-be)**2<ot*ot)||Ge.push([ae,be,Qe(),Qe()])}return Ge}function ge(ne,Pe,{tint:Be=null,castShadow:ke=!0,glow:H=null,see:Ye=!0,sway:ot=0}={}){ne.updateMatrixWorld(!0);let Qe=new At().copy(ne.matrixWorld).invert(),le=new At,ft=new At;ne.traverse(Ge=>{if(!Ge.isMesh)return;ft.multiplyMatrices(Qe,Ge.matrixWorld);let Re=Array.isArray(Ge.material)?Ge.material.map(C=>C.clone()):Ge.material.clone();for(let C of Array.isArray(Re)?Re:[Re]){if(Be&&C.color?.multiply(new it(Be)),H&&pu(C,H),ot){Ge.geometry.computeBoundingBox();let $=Ge.geometry.boundingBox;du(C,$.min.y+($.max.y-$.min.y)*.25,ot/Math.max(.001,$.max.y-$.min.y),f)}Ye?X(C):V(C)}let U=new bn(Ge.geometry,Re,Pe.length);U.userData.sharedGeometry=!0,Pe.forEach((C,$)=>{le.multiplyMatrices(C,ft),U.setMatrixAt($,le)}),U.castShadow=ke,U.receiveShadow=!0,U.computeBoundingSphere(),A.add(U)})}function Ne(ne,Pe,Be,ke){let H=Us(ke),Ye=V(new Nn(.09,.16,1.6,7).translate(0,.8,0)),ot=V(new Ts(.75,1)),Qe=X(new sn({color:Be?"#3a3330":"#4a3a28",roughness:.95})),le=X(new sn({color:Be?"#e6eef6":"#ffffff",roughness:.9})),ft=new bn(Ye,Qe,ne.length),Ge=new bn(ot,le,ne.length*3),Re=new At,U=new _n,C=new O,$=new O,we=new it,ae=Be?["#dfe9f3","#c9d8e8","#b4c6da"]:["#2f4f22","#3f6428","#4f7330","#2a4420"];return ne.forEach(([be,pe,ue,he],Fe)=>{let W=Pe(be,pe),fe=1.1+ue*1.6;U.setFromAxisAngle(new O(0,1,0),he*6.283),Re.compose($.set(be,W,pe),U,C.set(fe,fe*(1+he*.4),fe)),ft.setMatrixAt(Fe,Re);for(let j=0;j<3;j++){let ce=j*2.1+he*3,Me=j===0?0:.42,Le=fe*(j===0?1:.74)*(.9+H()*.25);Re.compose($.set(be+Math.cos(ce)*Me*fe,W+fe*(1.75+(j===0?.45:.05)+H()*.2),pe+Math.sin(ce)*Me*fe),U,C.set(Le,Le*(.85+H()*.3),Le)),Ge.setMatrixAt(Fe*3+j,Re),Ge.setColorAt(Fe*3+j,we.set(ae[(Fe+j)%ae.length]).multiplyScalar(.85+H()*.3))}}),ft.castShadow=Ge.castShadow=!0,ft.receiveShadow=Ge.receiveShadow=!0,A.add(ft,Ge),[ft,Ge]}function Ze(ne,Pe,Be,ke=1){let H=V(new Mr(.5,1)),Ye=H.attributes.position;for(let U=0;U<Ye.count;U++){let C=Ye.getX(U),$=Ye.getY(U),we=Ye.getZ(U),ae=.8+.35*Qf(C*3+7,we*3+$*2);Ye.setXYZ(U,C*ae,$*ae*($<0?.5:.8),we*ae)}H.computeVertexNormals();let ot=X(new sn({color:Be,roughness:.92,flatShading:!0})),Qe=new bn(H,ot,ne.length),le=new At,ft=new _n,Ge=new O,Re=new O;ne.forEach(([U,C,$,we],ae)=>{ft.setFromEuler(new Oi($*.4,we*6.28,0));let be=ke*(.4+$*1.4);le.compose(Re.set(U,Pe(U,C)+be*.12,C),ft,Ge.set(be*(1+we*.5),be,be)),Qe.setMatrixAt(ae,le)}),Qe.castShadow=!0,Qe.receiveShadow=!0,A.add(Qe)}function dt(ne,Pe,Be){let ke=(ne-1)/2,H=(Pe-1)/2,Ye=V(new Nn(.6,2.6,22,24,1,!0).translate(0,-11,0));for(let ot=0;ot<5;ot++){let Qe=V(Cg(Be)),le=new Xt(Ye,Qe);le.position.set(ke-ne*.35+ot*ne*.19,17,H-Pe*.4+ot%2*Pe*.5),le.rotation.set(.32,0,-.42+ot*.05),le.renderOrder=5,A.add(le),I.push(Qe)}}function Q(ne,Pe,Be,ke,H){let Ye=(ne-1)/2,ot=(Pe-1)/2,Qe=(Re,U,C,$)=>{let we=Us($),ae=[];for(let be=0;be<C;be++){let pe=(be+we()*.3)/C*Math.PI*2,ue=Math.max(Math.abs(Math.cos(pe)),Math.abs(Math.sin(pe)));ae.push([Ye+Math.cos(pe)*Re/ue,ot+Math.sin(pe)*U/ue,we(),we()])}return ae},le=Be.base||Be.id,ft=Fr[Be.id]||Fr[le]||null,Ge=()=>qe(ne,Pe,Be,ke,H);if(H){let Re=Qe(ne/2+4.5,Pe/2+4.5,22,5),U=Qe(ne/2+10,Pe/2+10,30,6),C="#c4cedb";Xe(["stalagmite"],rt(Re,2,2.6),ke,{tint:C,sink:.05,onFail:Ge}),Xe(["stalagmite_lo","stalagmite"],rt(U,3.5,4),ke,{tint:C,castShadow:!1,sink:.05});let $=Y(ne,Pe,9,.8,7,ne*3+1,2.2);Xe(["crystal"],rt($,.55,.7),ke,{sink:.06,glow:[[.5,-.6,.9],.08,.35,2.2]}),Ie($),Xe(["boulder_lo","boulder2"],rt(Y(ne,Pe,26,.5,9,ne*7+3,.9),.35,.7),ke,{tint:"#a9b2bd",sink:.12})}else{let Re=Qe(ne/2+5.5,Pe/2+5.5,16,5),U=Qe(ne/2+11.5,Pe/2+11.5,22,6),C=x;Xe(["column"],rt(Re,6.2,.01),ke,{tint:ft,sink:0,onFail:Ge}).then(([ae])=>{!ae||x!==C||(Ug({world:A,columns:Re,heightAt:ke,cx:Ye,cz:ot,theme:Be,own:V,ownSee:X}),l())}),Xe(["column_lo","column"],rt(U,6.8,.01),ke,{tint:ft,castShadow:!1,sink:0}),Xe(["ruin"],rt(Y(ne,Pe,8,1.2,4.5,ne*5+2,1.6),.8,.9),ke,{tint:ft,sink:.04}),Xe(["boulder2","boulder"],rt(Y(ne,Pe,26,.6,9,ne*7+3,.8),.22,.4),ke,{tint:"#8f8a82",sink:.15});let $=["catacombs","ossuary","reliquary"].includes(Be.id)||le==="catacombs",we=le==="crucible"||Be.id==="forged_hall";if($){let ae=Y(ne,Pe,7,1.6,4.2,ne*9+5,2.2).map(([be,pe,ue,he],Fe)=>[be,pe,.62,(Math.abs(be-Ye)>Math.abs(pe-ot)?0:Math.PI/2)+(he-.5)*.3,Fe,[be,pe,ue,he]]);Xe(["sarcophagus"],ae,ke,{tint:ft,sink:0})}we&&Xe(["barrel","crate","barricade"],rt(Y(ne,Pe,12,.7,4,ne*11+7,.75),.48,.14),ke,{sink:0})}}function Ie(ne){let Pe=V(new ni(1,1).rotateX(-Math.PI/2)),Be=V(new Jt({map:m,color:new it("#8a5cff").multiplyScalar(.5),transparent:!0,blending:An,depthWrite:!1,fog:!1}));for(let[ke,H]of ne){let Ye=new Xt(Pe,Be);Ye.scale.set(3.2,1,3.2),Ye.position.set(ke,K+.006,H),Ye.renderOrder=2,A.add(Ye)}}function qe(ne,Pe,Be,ke,H){let Ye=(ne-1)/2,ot=(Pe-1)/2,Qe=Us(ne*131+Pe*17),le=X(new sn({color:Be.pillarBody||"#4a4a48",roughness:.86,metalness:.04})),ft=X(new sn({color:Be.pillarTrim||"#3a3a38",roughness:.6,metalness:.25})),Ge=V(new Nn(.55,.62,9,16).translate(0,4.5,0)),Re=V(new xi(1.6,.5,1.6)),U=V(new Es(.9,6,9).translate(0,3,0)),C=[],$=(W,fe,j)=>{for(let ce=0;ce<j;ce++){let Me=ce/j*Math.PI*2;C.push([Ye+Math.cos(Me)*W,ot+Math.sin(Me)*fe])}};$(ne/2+6.5,Pe/2+6.5,H?26:20),$(ne/2+13,Pe/2+13,H?34:26);let we=H?U:Ge,ae=new bn(we,H?X(new sn({color:Be.wallCap||"#445",roughness:.9,flatShading:!0})):le,C.length),be=H?null:new bn(Re,ft,C.length*2),pe=new At,ue=new _n,he=new O,Fe=new O;C.forEach(([W,fe],j)=>{let ce=ke(W,fe),Me=H?.6+Qe()*1.2:1;ue.setFromAxisAngle(new O(0,1,0),Qe()*6.28),pe.compose(Fe.set(W,ce,fe),ue,he.set(Me,H?Me*(.6+Qe()):1,Me)),ae.setMatrixAt(j,pe),be&&(pe.compose(Fe.set(W,ce+.25,fe),ue,he.set(1,1,1)),be.setMatrixAt(j*2,pe),pe.compose(Fe.set(W,ce+8.8,fe),ue,he.set(1,1,1)),be.setMatrixAt(j*2+1,pe))}),ae.castShadow=!0,ae.receiveShadow=!0,A.add(ae),be&&(be.castShadow=!0,be.receiveShadow=!0,A.add(be)),Ze(Y(ne,Pe,70,1.2,10,ne*7+3,.7),ke,Be.wallCap||"#555",.55)}let st=new WeakSet;function De(ne,Pe,Be){let ke=ne.base||ne.id,H=ke==="caverns",Ye=H?"cave2":"calm_ashlar",ot=H?"#a8b6c8":ke==="crucible"?"#c0907a":Fr[ne.id]||Fr[ke]||"#d8d4cc",Qe=[];for(let[le,ft]of[[Pe,1],...Be.map(Ge=>[Ge,1.18])])!le||st.has(le)||(st.add(le),Qe.push(Pg(le,le.map,H?1.3:2.7,new it(ot).multiplyScalar(ft))));Qe.length&&ir(Pl+Ye+".webp",{srgb:!0,anisotropy:c?8:2}).then(le=>{if(le){if(p){le.dispose();return}y.add(le);for(let ft of Qe)ft.tpMap.value=le;l()}})}let ie=new Xt(new nn,new Jt({map:m,vertexColors:!0,transparent:!0,blending:An,depthWrite:!1,fog:!1}));ie.renderOrder=2,ie.visible=!1,e.add(ie);function Ve({fires:ne,width:Pe,height:Be,chasm:ke,theme:H}){if(ie.visible=ne.length>0,!ie.visible)return;let Ye=[],ot=[],Qe=[],le=[];for(let ft of ne){let Ge=new it(H.torchColor||"#ffb060").multiplyScalar(ft.kind==="altar"?.32:.66),Re=ft.kind==="kiln"?3.9:2.6,U=ft.x+((ft.width||1)-1)/2,C=ft.y+((ft.depth||1)-1)/2;for(let $=Math.max(0,Math.round(C-Re));$<=Math.min(Be-1,C+Re+.5);$++)for(let we=Math.max(0,Math.round(U-Re));we<=Math.min(Pe-1,U+Re+.5);we++){if(ke.has(`${we},${$}`))continue;let ae=Ye.length/3;for(let be of[-.5,.5])for(let pe of[-.5,.5])Ye.push(we+be,K+.004,$+pe),ot.push(.5+(we+be-U)/(2*Re),.5+($+pe-C)/(2*Re)),Qe.push(Ge.r,Ge.g,Ge.b);le.push(ae,ae+1,ae+2,ae+2,ae+1,ae+3)}}ie.geometry.dispose(),ie.geometry=new nn,ie.geometry.setAttribute("position",new It(Ye,3)),ie.geometry.setAttribute("uv",new It(ot,2)),ie.geometry.setAttribute("color",new It(Qe,3)),ie.geometry.setIndex(le),ie.visible=le.length>0}let Ee=new O(0,1,0),Ue=new Map;function nt(ne){return!c&&["oak","oak2","oak3","pine","pine2","pine3","column","stalagmite","boulder"].includes(ne)&&(ne+="_lo"),Ue.has(ne)||Ue.set(ne,Zo(`${kr}${ne}.glb`).then(Pe=>{if(!Pe)return null;Pe.updateMatrixWorld(!0);let Be=new Sn().setFromObject(Pe),ke=Be.getSize(new O),H=1/Math.max(.001,ke.y),Ye=new At().makeScale(H,H,H).multiply(new At().makeTranslation(-(Be.min.x+ke.x/2),-Be.min.y,-(Be.min.z+ke.z/2)));return{model:Pe,norm:Ye}}).catch(()=>null)),Ue.get(ne)}function Xe(ne,Pe,Be,{tint:ke=null,castShadow:H=!0,sink:Ye=.03,glow:ot=null,sway:Qe=0,onFail:le=null}={}){let ft=x,Ge=new Map;for(let Re of Pe){let U=ne[Re[4]%ne.length];Ge.has(U)||Ge.set(U,[]),Ge.get(U).push(Re)}return Promise.all([...Ge].map(([Re,U])=>nt(Re).then(C=>{if(ft!==x)return!0;if(!C)return le?.(U),!1;let $=new _n,we=new O,ae=new O,be=U.map(([pe,ue,he,Fe])=>new At().compose(we.set(pe,Be(pe,ue)-Ye*he,ue),$.setFromAxisAngle(Ee,Fe),ae.setScalar(he)).multiply(C.norm));return ge(C.model,be,{tint:ke,castShadow:H,glow:ot,sway:Qe}),s.shadowMap.needsUpdate=!0,l?.(),!0})))}let rt=(ne,Pe,Be,ke=0)=>ne.map(([H,Ye,ot,Qe],le)=>[H,Ye,Pe+ot*Be,Qe*6.283,le+ke,[H,Ye,ot,Qe]]);function Nt(ne,Pe){P!==ne&&Ve(ne),P=ne;let{map:Be,theme:ke,width:H,height:Ye,wallMat:ot,chasm:Qe,extraMats:le,ice:ft}=ne,Ge=ke.base||ke.id,Re=Jf.has(Ge);!Re&&!ke.textures&&De(ke,ot,le);let U=JSON.stringify([Pe,Be.name,ke.id,H,Ye,!!ft,[...Qe].sort(),Be.scene?.props]);if(U===b)return;b=U,k(),re(ke,Pe);let C=Se(H,Ye,ke,Re,Qe,Pe,ft),$=M;if(Pe)_=Lg({world:A,scene:e,width:H,height:Ye,own:V,texture:oe,high:c,glow:m,patch:u,requestRender:l});else if(Re){let he=Ge!=="woodland",Fe=Y(H,Ye,c?52:28,1.9,9.5,H*31+Ye,1.55),W=Y(H,Ye,c?158:64,7.5,39,H*13+Ye*7,1.7),fe=Y(H,Ye,c?34:10,.5,5.5,H*5+11,.8),j=Y(H,Ye,c?18:8,.68,9,99+H,1.3),ce=Y(H,Ye,9,1.2,8,7+Ye*3,2.5),Me=he?["pine","pine2"]:["oak","oak2","oak3","pine3","oak"],Le=he?["pine_lo","pine2_lo"]:["oak_lo","oak2_lo","oak3_lo","pine3_lo","oak_lo"],lt=he?"#e6edf4":null,Pt=St=>Ne(St.map(We=>We[5]),C,he,7);Xe(Me,rt(Fe,he?3:2.6,2),C,{tint:lt,sway:.022,onFail:Pt}),Xe(Le,rt(W,he?4.2:3.8,3.2),C,{tint:lt,castShadow:!1,sway:.02,onFail:Pt}),Xe(["bush"],rt(fe,.42,.42),C,{tint:he?"#cdd8e4":"#d8e6c8",sink:.08}),Xe(["boulder","boulder2"],rt(j,.45,.9),C,{tint:he?"#c2ccd8":null,sink:.1}),Xe(he?["stump","boulder2"]:["stump","ruin","stump"],rt(ce,.7,.6),C,{tint:he?"#c9d2dc":null,sink:.05});let $e=Y(H,Ye,c?130:42,.47,4,317+Ye,.39);Ng({world:A,points:$e,heightAt:C,snowy:he,ownSee:X,swayTime:f}),c&&$.shafts&&dt(H,Ye,$.shafts)}else Q(H,Ye,ke,C,Ge==="caverns");h.stRect.value.set((H-1)/2,(Ye-1)/2,H/2+.35,Ye/2+.35);let we=Math.hypot(H,Ye)/2+(Re?7:5);Object.assign(o.shadow.camera,{left:-we,right:we,top:we,bottom:-we,near:.5,far:90}),o.shadow.camera.updateProjectionMatrix();let ae=(H-1)/2,be=(Ye-1)/2,pe=Math.max(H,Ye)*.8+7;E.position.set(ae,pe,be+1.5),E.target.position.set(ae,0,be),E.angle=Math.min(1.2,Math.atan((Math.hypot(H,Ye)/2+1.2)/pe)*1.08);let ue=Math.max(1,we/19);o.position.set(ae-9*ue,16*ue,be+7*ue),a.position.set(ae+7.5,5.5,be-6.5),a.target.position.set(ae,0,be),a.target.updateMatrixWorld(),o.target.position.set(ae,0,be),s.shadowMap.needsUpdate=!0}let kt=new O;function Je(ne){t.getWorldDirection(kt);let Pe=n?.target||new O;R.position.set(Pe.x+kt.x*12-kt.z*6,Pe.y+10,Pe.z+kt.z*12+kt.x*6),R.target.position.copy(Pe),h.stCam.value.copy(t.position),B.position.copy(t.position);for(let Be of I)Be.uniforms.time.value=ne;f.value=ne*.001%1e4,_?.tick(f.value,t),d.render()}function yt(){p=!0,k();for(let ne of y)ne.dispose();y.clear(),d.dispose(),ie.geometry.dispose(),ie.material.dispose(),m.dispose(),B.geometry.dispose(),B.material.dispose()}return{buildWorld:Nt,render:Je,dispose:yt,setSize:d.setSize,setStudy(ne){P&&Nt(P,ne),l()}}}function Hg(s){let e=document.createElement("canvas"),t=e.getContext("webgl2",{alpha:!0,antialias:!0});if(!t)return null;let n=new Wo({canvas:e,context:t});n.setSize(416,416,!1),n.toneMapping=Is,n.toneMappingExposure=1.14;let i=new xr,r=new ji(-1,1,1,-1,.1,12),o=new Ke;i.add(o,new Cr("#ffe3ca","#726450",1.74));for(let[x,b,M,P,R]of[["#ffe2b7",3.4,-2,4,3],["#abc8ef",1.07,3,1,2],["#ffda88",3.5,1,3,-2]]){let E=new Hi(x,b);E.position.set(M,P,R),i.add(E)}let a=new Ke;o.add(a);for(let[x,b,M,P,R]of[[.46,.07,.04,"#502f1d",.1],[.455,.023,.076,"#d7a254",.5],[.433,.023,.09,"#526043",.04]]){let E=new Xt(new Nn(x,x,b,56),new sn({color:P,metalness:R,roughness:.6}));E.position.y=M,a.add(E)}let l,c=!1,h=0,u,d,f=!1;function m(){u&&!c&&n.render(i,r)}async function y(x){let b=Qi(x);if(b===l||c)return;let M=++h;if(l=b,s.hidden=!0,u?.rig.dispose(),u=null,!b||await jo(b)!=="loaded"||c||M!==h||(u=nu({...x,id:b}),!u))return;u.rig.idle(300),o.add(u.model),o.rotation.y=Math.PI-.32;let P=new Sn().setFromObject(u.model,!0),R=Math.max(P.max.y,u.height),E=R*.5;r.position.set(0,E+.93,5),r.lookAt(0,E,0),r.zoom=1.76/R,r.updateProjectionMatrix(),s.hidden=!1,m()}let _=new AbortController,p={signal:_.signal};return s.addEventListener("pointerdown",x=>{!x.isPrimary||x.button!==0||(f=!1,s.setPointerCapture(x.pointerId),d={start:x.clientX,angle:o.rotation.y,id:x.pointerId})},p),s.addEventListener("pointermove",x=>{if(d?.id!==x.pointerId)return;let b=x.clientX-d.start;Math.abs(b)>3&&(f=!0),f&&(o.rotation.y=d.angle+b*.033,m())},p),s.addEventListener("lostpointercapture",()=>{d=null},p),s.addEventListener("click",x=>{x.detail&&f||(o.rotation.y+=Math.PI/3,m())},p),s.addEventListener("keydown",x=>{x.key!=="ArrowLeft"&&x.key!=="ArrowRight"||(x.preventDefault(),o.rotation.y+=(x.key==="ArrowLeft"?-1:1)*Math.PI/8,m())},p),e.addEventListener("webglcontextlost",()=>{s.hidden=!0},p),e.setAttribute("aria-hidden","true"),s.append(e),{show:y,dispose(){c=!0,_.abort(),s.hidden=!0,u?.rig.dispose();for(let x of a.children)x.geometry.dispose(),x.material.dispose();n.dispose(),n.forceContextLoss(),e.remove()}}}function Fg(s,e,t){let n=!1,i={barrel:"barrel",crate:"crate",table:"table",bench:"bench",brazier:"brazier",lantern_post:"lantern",shelf:"shelf",altar:"altar",kiln:"kiln",bell:"bell",ore_vein:"orevein",pillar:"pillar",sarcophagus:"sarcophagus",rock:["boulder","boulder2"]},r={barrel:.58,crate:.5,ore_vein:.6,table:.56,bench:.45,shelf:1.4,altar:.72,bell:1.4,kiln:1.1,lantern_post:1.5,sarcophagus:.62,rock:.62},o=new Set(["barrel","crate","ore_vein","rock"]),a={table:1.8,bench:1.8,shelf:1.6,altar:1.5,sarcophagus:1.35,kiln:1.25,bell:1.4},l={brazier:[[1,0,-1],.3,.6,2.6],kiln:[[.5,1,-1.6],.62,.88,2.2],lantern_post:[[.33,.33,.33],.5,.72,2.2],altar:[[.5,1,-1.6],.72,.95,1.6]},c=new Map;function h(m,y,_){let p=`${m}|${y||""}`;c.has(p)||c.set(p,new Map);let x=c.get(p);if(!x.has(_)){let b=_.clone();y&&b.color.multiply(new it(y)),l[m]&&pu(b,l[m]),x.set(_,b)}return x.get(_)}function u(m,y){let _=yg(m);_?y(_):Zo(m).then(y)}function d(m,y,{wallHeight:_=.86,tint:p=null}={}){if(!Object.hasOwn(i,y.kind))return;let x=[].concat(i[y.kind]),b=Us((y.x+1)*73+(y.y+1)*151),M=x[Math.floor(b()*x.length)%x.length],P=`${kr}${M}.glb`;u(P,E=>{if(!E||n||!m.parent)return;let A=Number(y.width)||1,B=Number(y.depth)||1,I=r[y.kind]||.8;y.kind==="brazier"&&(I=Math.max(.4,Math.min(1.1,Number(y.height)||.65))+.06),y.kind==="pillar"&&(I=Math.max(.7,Math.min(2.1,Number(y.height)||_+.26))),E.updateMatrixWorld(!0);let G=new Sn().setFromObject(E),V=G.getSize(new O),X=A>=B,k=V.x>=V.z,oe=(X!==k?Math.PI/2:0)+(y.kind==="shelf"?Math.PI:0),re=Math.max(V.x,V.z),K=Math.max(.001,Math.min(V.x,V.z)),Se=Math.max(A,B),Y=Math.min(A,B),ge=[];if(o.has(y.kind))for(let Ze=0;Ze<A;Ze++)for(let dt=0;dt<B;dt++)ge.push([Ze-(A-1)/2,dt-(B-1)/2,1,1,(b()-.5)*1.4+(b()<.5?Math.PI:0),.84+b()*.18]);else{let Ze=a[y.kind]||1,dt=Math.max(1,Math.round(Se/Y/(re/K*Ze)));for(let Q=0;Q<dt;Q++){let Ie=(Q+.5)*Se/dt-Se/2;ge.push([X?Ie:0,X?0:Ie,Se/dt,Y,y.facing||A===B||b()<.5?0:Math.PI,1])}}A!==B&&y.kind!=="rock"&&(m.rotation.y=0);let Ne=[...m.children];for(let[Ze,dt,Q,Ie,qe,st]of ge){let De=E.clone(!0);De.position.set(-(G.min.x+V.x/2),-G.min.y,-(G.min.z+V.z/2));let ie=new Ke;ie.add(De);let Ve=Math.min((Ie-.08)/K,I/V.y)*st;o.has(y.kind)&&(Ve=Math.min((Math.min(Q,Ie)-.06)/re,I/V.y)*st);let Ee=Ve;if(o.has(y.kind)||(Ee=Math.min((Q-.08)/re,Ve*(a[y.kind]||1))),y.kind==="pillar"){let Ue=.67*Math.min(Q,Ie)/re;ie.scale.set(Ue,I/V.y,Ue)}else k?ie.scale.set(Math.max(Ve,Ee),Ve,Ve):ie.scale.set(Ve,Ve,Math.max(Ve,Ee));ie.rotation.y=oe+qe,ie.position.set(Ze,0,dt),ie.userData.keep=!0,ie.traverse(Ue=>{Ue.isMesh&&(Ue.material=Array.isArray(Ue.material)?Ue.material.map(nt=>h(y.kind,p,nt)):h(y.kind,p,Ue.material),Ue.castShadow=!0,Ue.receiveShadow=!0,Ue.userData.keep=!0,m.userData.objectId!=null&&(Ue.userData.objectId=m.userData.objectId))}),m.add(ie)}for(let Ze of Ne)!Ze.isLight&&!(y.kind==="brazier"&&Ze.userData.keep===!0)&&(Ze.visible=!1);s.shadowMap.needsUpdate=!0,e?.()})}function f(m,y,_){let x=kr+(y?"pine":"oak")+(t==="low"?"_lo":"")+".glb";u(x,b=>{if(!b||n||!m.parent)return;let M=b.clone(!0);M.updateMatrixWorld(!0);let P=new Sn().setFromObject(M),R=P.getSize(new O),E=(y?2.38:2.02)/Math.max(.001,R.y);M.scale.setScalar(E),M.position.set(-(P.min.x+R.x/2)*E,-P.min.y*E,-(P.min.z+R.z/2)*E);for(let A of m.children)A.userData.keep||(A.visible=!1);m.add(M),_(M),s.shadowMap.needsUpdate=!0,e()})}return{dressProp:d,dressTree:f,dispose(){n=!0;for(let m of c.values())for(let y of m.values())y.dispose();c.clear()}}}var mu={columns:13,rows:4,order:["animated_armor","animated_flying_sword","ape","black_bear","blink_dog","boar","bugbear_warrior","cassian","chruna","curogana","dryad","elion","flesh_golem","ghast","ghoul","giant_badger","giant_wasp","goblin_boss","goblin","green_hag","guy","harpy","homunculus","iak","ilyra","kahiko","kobold_warrior","mara","mummy","naniya","ogre","orc_berserker","orc_chief","orc_warrior","orrin","owlbear","panther","rowan","satyr","sea_hag","sera","shadow","skeleton","specter","sprite","steam_mephit","vesper","violet_fungus","wight","will_o_wisp","wolf","zombie"]},Il={tile:160,columns:8,rows:10,turns:4,order:["pillar","brazier","lantern_post","altar","sarcophagus","table","crate","barrel","shelf","bench","bell","kiln","ore_vein","water_lock","rug","tree0","tree1","tree2","tree3","pine"],span_squares:{pillar:1.8,brazier:1.8,lantern_post:1.8,altar:1.8,sarcophagus:1.8,table:1.8,crate:1.8,barrel:1.8,shelf:1.8,bench:1.8,bell:1.8,kiln:3.4,ore_vein:1.8,water_lock:3.4,rug:1.8,tree0:2.4,tree1:2.4,tree2:2.4,tree3:2.4,pine:2.4}};function VS(s){let e=mu.order.indexOf(Qi(s));return e<0?null:[e%mu.columns,Math.floor(e/mu.columns)]}function WS(s,e){let t=Yf(s,e),n=fu(t);return{theme:t.base||t.id,src:Ko(Pl+(n.stage||n.a)+".webp")}}function XS(s,e){let t=Il.order.indexOf(s);if(t<0)return null;let n=t*Il.turns+({s:0,e:1,n:2,w:3}[e]||0);return[n%Il.columns,Math.floor(n/Il.columns)]}function qS(s,e,t){let n=(e-s+Math.PI)%(Math.PI*2)-Math.PI;return n<-Math.PI&&(n+=Math.PI*2),s+n*t}function YS(s){try{let e=s.getExtension("WEBGL_debug_renderer_info"),t=String(e?s.getParameter(e.UNMASKED_RENDERER_WEBGL):s.getParameter(s.RENDERER));return/swiftshader|llvmpipe|software|softpipe|basic render/i.test(t)?"low":/adreno|mali|apple gpu|powervr|intel.*(?:hd|uhd) graphics/i.test(t)?"balanced":"high"}catch{return"high"}}var KS=1e3/30;function jS({container:s,onCell:e,onHover:t,onCameraChange:n,onReady:i,onUnavailable:r,idleAnimation:o=!1,setting:a="landscape"}={}){if(!s)throw new Error("A tabletop container is required.");let l=document.createElement("canvas");l.dataset.emberScene="webgl",l.dataset.renderer="webgl",l.setAttribute("aria-label","3D tabletop. Drag to orbit, pinch or scroll to zoom.");let c,h=l.getContext("webgl2",{antialias:!0,alpha:!1,powerPreference:"high-performance"});if(!h)throw r?.("WebGL 2 is unavailable on this device."),new Error("WebGL 2 is unavailable on this device.");try{c=new Wo({canvas:l,context:h,antialias:!0})}catch(g){throw r?.("The 3D tabletop could not initialize."),g}let u=YS(h),d=u==="low"?1:u==="balanced"?1.35:1.8;c.setPixelRatio(Math.min(window.devicePixelRatio||1,d)),c.outputColorSpace=rn,c.toneMapping=Is,c.toneMappingExposure=1.26,c.shadowMap.enabled=!0,c.shadowMap.type=Ir,c.shadowMap.autoUpdate=!1,c.shadowMap.needsUpdate=!0,s.appendChild(l),s.dataset.renderer="webgl";let f=new xr;f.background=new it("#111a1f");let m=new Hn(38,1,.1,140),y=new Yh(m,l);y.enableDamping=!1,y.minPolarAngle=.04,y.maxPolarAngle=1.46,y.minDistance=2.1,y.maxDistance=42,y.screenSpacePanning=!1,y.panSpeed=.72,y.rotateSpeed=.72,y.zoomSpeed=.9;let _=window.matchMedia?.("(prefers-reduced-motion: reduce)"),p=!!_?.matches,x=!!o&&!p,b=a==="study",M="minimal",P=null,R=new Ke,E=new Ke,A=new Ke,B=new Ke,I=new Ke,G=new Ke;f.add(R,E,B,I,G,A);let V=new Jt({visible:!1}),X=new Cr("#dcefeb","#59616b",2.15);f.add(X);let k=new Hi("#ffe0ad",3.45);k.position.set(-5,13,7),k.castShadow=!0,k.shadow.mapSize.set(u==="low"?1024:2048,u==="low"?1024:2048),Object.assign(k.shadow.camera,{left:-12,right:12,top:11,bottom:-11,near:.5,far:55}),k.shadow.normalBias=.03,k.shadow.bias=-2e-4,f.add(k,k.target);let oe=new Hi("#62b8c9",1.35);oe.position.set(8,5,-6),f.add(oe);let re=new Map,K=new Map,Se=new Set,Y=new Map,ge=[],Ne=[],Ze=[],dt=[],Q=null,Ie=null,qe=[],st=[],De="forged_hall",ie=null,Ve="",Ee=10,Ue=8,nt=!1,Xe=!1,rt=0,Nt=!1,kt=!1,Je=null,yt=new Set,ne=new Qa,Pe=new Ae,Be=new li(new O(0,1,0),-.025),ke=new O,H=new O,Ye=new O,ot=new O,Qe=new O,le=new tn,ft=Og({renderer:c,scene:f,camera:m,controls:y,tier:u,hemiLight:X,keyLight:k,fillLight:oe,requestRender:gn}),Ge=Fg(c,gn,u),Re=Zm({scene:f,units:Y,requestRender:gn,reducedMotion:p}),U=null,C=null,$=!1,we=!1,ae=new O(.54,.92,1.13).normalize(),be=!1,pe=null,ue="",he=null,Fe=null,W=null,fe=1,j=!0,ce=!0,Me=!1,Le=null,lt="tactical",Pt=null,$e=null,St=[];function We(g,v){return re.has(g)||re.set(g,v()),re.get(g)}let ve=We("box",()=>new xi(1,1,1)),Ut=We("sphere",()=>new Ts(1,2)),Vt=We("rock",()=>{let g=new Mr(1,1),v=g.attributes.position;for(let S=0;S<v.count;S++){let T=v.getX(S),w=v.getY(S),L=v.getZ(S),D=Math.sin(T*3.7+w*2.3)*Math.cos(L*4.1-T*1.9),z=Math.cos(w*5.3-L*3.1+T*2.7),ee=.88+.16*D+.08*z;T*=ee,L*=ee,w=w<0?w*ee*.72:w*ee*(.94+.08*z),v.setXYZ(S,T,w,L)}return g.computeVertexNormals(),g}),In=We("cone",()=>new Es(1,1,12)),Yt=We("cylinder",()=>new Nn(1,1,1,16)),rr=We("robe",()=>new Nn(.56,1,1,12)),gu=We("ring",()=>new ri(.37,.425,48)),ta=We("active-ring",()=>new ri(.435,.495,48)),Mn=We("plane",()=>new ni(1,1)),Gi=We("move-rim",()=>{let g=new Er;g.moveTo(-.435,-.435),g.lineTo(.435,-.435),g.lineTo(.435,.435),g.lineTo(-.435,.435),g.closePath();let v=new Ys;return v.moveTo(-.405,-.405),v.lineTo(-.405,.405),v.lineTo(.405,.405),v.lineTo(.405,-.405),v.closePath(),g.holes.push(v),new Ro(g)});function gt(g,v=0,S=.8){let T=`${g}:${v}:${S}`;return K.has(T)||K.set(T,new sn({color:g,metalness:v,roughness:S,flatShading:!1})),K.get(T)}function et(g,v=1){let S=`glow:${g}:${v}`;return K.has(S)||K.set(S,new Jt({color:g,transparent:v<1,opacity:v,depthWrite:v===1,side:wn})),K.get(S)}function Z(g,v,S,T,w,L,D=1,z=D,ee=D){let q=new Xt(v,S);return q.position.set(T,w,L),q.scale.set(D,z,ee),q.castShadow=!0,q.receiveShadow=!0,g.add(q),q}function qn(g,v,S,T){let w=Z(g,v,S,0,T,0);return w.rotation.x=-Math.PI/2,w.castShadow=!1,w}function Si(g,v=256,S=256){let T=document.createElement("canvas");T.width=v,T.height=S,g(T.getContext("2d"),v,S);let w=new Ri(T);return w.colorSpace=rn,w.anisotropy=Math.min(8,c.capabilities.getMaxAnisotropy()),Se.add(w),w}let Dl=Si((g,v,S)=>{let T=g.createRadialGradient(v/2,S/2,6,v/2,S/2,v/2);T.addColorStop(0,"rgba(0,0,0,.74)"),T.addColorStop(1,"rgba(0,0,0,0)"),g.fillStyle=T,g.fillRect(0,0,v,S)},64,64),Di=new Jt({map:Dl,transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-1});K.set("contact",Di);let Br=Si((g,v,S)=>{let T=v/2,w=S/2,L=v/2,D=g.createRadialGradient(T,w,0,T,w,L);D.addColorStop(0,"rgba(255,255,255,1)"),D.addColorStop(.22,"rgba(176,250,255,0.88)"),D.addColorStop(.5,"rgba(84,228,255,0.42)"),D.addColorStop(.78,"rgba(42,190,245,0.12)"),D.addColorStop(1,"rgba(24,160,235,0)"),g.fillStyle=D,g.fillRect(0,0,v,S)},128,128),Ll=Si((g,v,S)=>{let T=v/2,w=S/2,L=v/2,D=g.createRadialGradient(T,w,0,T,w,L);D.addColorStop(0,"rgba(205,254,255,0.92)"),D.addColorStop(.32,"rgba(104,238,255,0.58)"),D.addColorStop(.66,"rgba(48,200,245,0.22)"),D.addColorStop(1,"rgba(24,160,235,0)"),g.fillStyle=D,g.fillRect(0,0,v,S)},128,128),Nl=Si((g,v,S)=>{g.clearRect(0,0,v,S);let T=[[.5,.5,.36,.72],[.37,.54,.27,.58],[.64,.53,.26,.55],[.48,.36,.25,.56],[.54,.62,.24,.45]];for(let[w,L,D,z]of T){let ee=v*w,q=S*L,F=v*D,se=g.createRadialGradient(ee,q,F*.08,ee,q,F);se.addColorStop(0,`rgba(255,255,255,${z})`),se.addColorStop(.55,`rgba(226,244,252,${z*.55})`),se.addColorStop(1,"rgba(200,228,242,0)"),g.fillStyle=se,g.beginPath(),g.arc(ee,q,F,0,Math.PI*2),g.fill()}},128,128),_u=Si((g,v,S)=>{let T=v/2,w=S/2,L=v/2,D=g.createRadialGradient(T,w,L*.14,T,w,L);D.addColorStop(0,"rgba(232,246,252,0.58)"),D.addColorStop(.45,"rgba(210,236,248,0.44)"),D.addColorStop(.76,"rgba(190,222,238,0.18)"),D.addColorStop(1,"rgba(176,214,232,0)"),g.fillStyle=D,g.fillRect(0,0,v,S)},128,128),yu=Si((g,v,S)=>{let T=v/2,w=S/2;g.clearRect(0,0,v,S);let L=g.createRadialGradient(T,w,v*.04,T,w,v*.48);L.addColorStop(0,"rgba(196,246,255,0.42)"),L.addColorStop(.55,"rgba(130,226,255,0.20)"),L.addColorStop(1,"rgba(110,210,255,0)"),g.fillStyle=L,g.fillRect(0,0,v,S),g.save(),g.strokeStyle="rgba(182, 246, 255, 0.88)",g.lineWidth=3.5,g.setLineDash([12,8]),g.beginPath(),g.arc(T,w,v*.38,0,Math.PI*2),g.stroke(),g.strokeStyle="rgba(218, 252, 255, 0.65)",g.lineWidth=2,g.setLineDash([6,10]),g.beginPath(),g.arc(T,w,v*.25,0,Math.PI*2),g.stroke(),g.restore()},128,128);function Ul(){for(let g of st)for(let v of new Set([...g.canopyMaterials,...g.trunkMaterials,...g.fallbackMats]))v.dispose();st.length=0}function zr(g){g.traverse(v=>{v.isInstancedMesh&&v.dispose()}),g.clear()}function N(g,v,S,T,w=.025){let L=new O(...S),D=new O(...T),z=D.clone().sub(L),ee=Z(g,Yt,v,...L.clone().add(D).multiplyScalar(.5).toArray(),w,z.length(),w);return ee.quaternion.setFromUnitVectors(new O(0,1,0),z.normalize()),ee}let J=gg(c,Se);function me(g){let v=`wood:${g}`;return K.has(v)||K.set(v,new sn({color:g,map:J.map,bumpMap:J.bump,bumpScale:.036,roughness:.84,metalness:.04})),K.get(v)}function de(g,v,S,T,w,L,D,z){let ee=gt(z,.06,.76),q=gt("#cfc09b",0,.9);Z(g,ve,q,v,S,T,w*.8,L*.89,D*.92);for(let F of[-1,1])Z(g,ve,ee,v+F*w*.46,S,T,w*.09,L,D);Z(g,ve,ee,v,S,T-D*.48,w,L,D*.08)}function _e(g,v,S,T){Z(g,Yt,gt("#8f6f40",.78,.36),v,S+.014,T,.105,.028,.105),Z(g,Yt,gt("#ddd0ae",0,.65),v,S+.11,T,.047,.18,.047);let w=Z(g,In,et("#ffc15d"),v,S+.248,T,.035,.12,.035);w.rotation.z=-.13,ge.push({flame:w,baseY:S+.248,baseScaleY:.12,phase:v*3.1+T*1.7})}function ct(g,v,S,T){Z(g,Yt,gt("#535f63",.68,.42),v,S+.07,T,.065,.14,.065),Z(g,Yt,gt("#3b2618",.05,.35),v,S+.142,T,.052,.005,.052);let w=We("mug-handle",()=>new Dt(.047,.014,6,12));Z(g,w,gt("#748287",.72,.38),v+.078,S+.075,T)}function Et(g){let v=`rug:${g}`;if(!K.has(v)){let S=Si((T,w,L)=>{T.fillStyle=g?"#1d3b42":"#572226",T.fillRect(0,0,w,L);for(let z=0;z<L;z+=3)T.fillStyle=z%6===0?"rgba(0,0,0,0.18)":"rgba(255,255,255,0.04)",T.fillRect(0,z,w,1);T.strokeStyle="#9e7d47",T.lineWidth=5,T.strokeRect(14,14,w-28,L-28),T.strokeStyle=g?"#55786f":"#8c5442",T.lineWidth=9,T.strokeRect(27,27,w-54,L-54);for(let z of[74,49,22])T.fillStyle=z===49?g?"#6b3b30":"#24464a":"#9c7c49",T.beginPath(),T.moveTo(w/2,L/2-z),T.lineTo(w/2+z*.65,L/2),T.lineTo(w/2,L/2+z),T.lineTo(w/2-z*.65,L/2),T.closePath(),T.fill();let D=T.createRadialGradient(w/2,L/2,30,w/2,L/2,w*.68);D.addColorStop(0,"rgba(0,0,0,0)"),D.addColorStop(1,"rgba(0,0,0,0.38)"),T.fillStyle=D,T.fillRect(0,0,w,L)});K.set(v,new sn({map:S,roughness:.96,side:wn}))}return K.get(v)}function ht(g,v){let S=Number(v.width)||1,T=Number(v.depth)||1,w=me("#6e503a"),L=me("#916c4f"),D=me("#4d3525"),z=gt("#2b3236",.78,.38),ee=gt("#8f6f40",.8,.34),q=Math.max(.2,Math.min(2.1,Number(v.height)||.8));if(v.kind==="rug"){let F=Z(g,Mn,Et((v.x+v.y)%2===0),0,.008,0,S-.18,T-.18,1);F.rotation.x=-Math.PI/2,F.castShadow=!1;for(let se of[-1,1])for(let ye=-S/2+.15;ye<S/2-.1;ye+=.09)Z(g,ve,gt("#947b52",0,.95),ye,.006,se*(T/2-.065),.022,.006,.1).castShadow=!1}else if(v.kind==="table"){let F=q-.06,se=Math.max(2,Math.ceil(T/.25));for(let xe=0;xe<se;xe++)Z(g,ve,xe%2?L:w,0,F,-T/2+.09+(xe+.5)*(T-.18)/se,S-.16,.12,(T-.18)/se-.016);for(let xe of[-S/2+.22,S/2-.22])for(let je of[-T/2+.22,T/2-.22])Z(g,ve,D,xe,(q-.14)/2,je,.13,q-.14,.13),Z(g,ve,ee,xe,.09,je,.15,.07,.15);_e(g,-S*.24,q,-T*.17),ct(g,S*.24,q,T*.2),ct(g,-S*.19,q,T*.23);let ye=new Ke;g.add(ye),ye.position.set(S*.23,q+.065,-T*.22),ye.rotation.z=Math.PI/2,ye.rotation.y=.14,de(ye,0,0,0,.09,Math.min(.36,S*.3),Math.min(.31,T*.3),"#5e2824")}else if(v.kind==="bench"){let F=Math.max(S,T),se=Math.min(S,T);T>S&&(g.rotation.y=Math.PI/2),Z(g,ve,L,0,q-.06,0,F-.18,.12,se*.58);for(let ye of[-F/2+.25,F/2-.25])Z(g,ve,w,ye,(q-.12)/2,0,.16,q-.12,se*.44)}else if(v.kind==="shelf"){let F=Math.max(S,T),se=Math.min(S,T),ye=se*.72;g.rotation.y=T>S?v.x<Ee/2?-Math.PI/2:Math.PI/2:v.y<Ue/2?Math.PI:0;for(let He of[-F/2+.12,F/2-.12])Z(g,ve,w,He,q/2,0,.13,q,ye);let xe=q>=1.3?3:2,je=["#5e2824","#274245","#785b2e","#38472e","#3e334d"];for(let He=0;He<=xe;He++){let Oe=.1+He*(q-.15)/xe;if(Z(g,ve,L,0,Oe,0,F-.1,.09,ye+.045),He===xe)continue;let tt=Math.max(3,Math.floor((F-.42)/.14));for(let mt=0;mt<tt;mt++){let te=(q-.15)/xe*(.61+(mt+He*3)%4*.065);de(g,-F/2+.26+(mt+.5)*(F-.52)/tt,Oe+.045+te/2,-ye*.08,(F-.52)/tt*.78,te,ye*.7,je[(mt+He*2)%je.length])}}}else if(v.kind==="barrel"){let F=Math.min(S,T)*.37,se=We("barrel",()=>new wr([new Ae(0,0),new Ae(.8,0),new Ae(.95,.16),new Ae(1,.5),new Ae(.95,.84),new Ae(.8,1),new Ae(0,1)],16));Z(g,se,w,0,0,0,F,q,F);for(let[ye,xe]of[[.12,.94],[.32,1],[.72,1],[.9,.93]])Z(g,Yt,z,0,ye*q,0,F*xe+.014,.055,F*xe+.014);Z(g,Yt,L,0,q+.003,0,F*.79,.022,F*.79)}else if(v.kind==="crate"){Z(g,ve,w,0,q/2,0,S-.22,q,T-.22);for(let F of[-1,1]){for(let ye of[.06,q-.06])Z(g,ve,L,0,ye,F*(T/2-.08),S-.16,.1,.08),Z(g,ve,L,F*(S/2-.08),ye,0,.08,.1,T-.16);let se=Z(g,ve,L,0,q/2,F*(T/2-.065),Math.hypot(S-.43,q-.19),.085,.045);se.rotation.z=Math.atan2(q-.19,S-.43);for(let ye of[-S/2+.1,S/2-.1])Z(g,ve,z,ye,q-.06,F*(T/2-.07),.09,.11,.09)}}}function pt(g){g.updateMatrixWorld(!0);let v=g.matrixWorld.clone().invert(),S=new Map;g.traverse(T=>{if(!T.isMesh)return;let w=`${T.geometry.uuid}:${T.material.uuid}:${T.castShadow}`;S.has(w)||S.set(w,[]),S.get(w).push(T)});for(let T of S.values()){if(T.length<2)continue;let w=T[0],L=new bn(w.geometry,w.material,T.length);L.castShadow=w.castShadow,L.receiveShadow=!0,T.forEach((D,z)=>{L.setMatrixAt(z,new At().multiplyMatrices(v,D.matrixWorld)),D.removeFromParent()}),L.computeBoundingSphere(),g.add(L)}}function Tt(g,v,S){return g.tiles?.[S]?.[v]==="#"}function Bt(g,v,S){return g.tiles?.[S]?.[v]==="T"}function jt(g,v,S){return Tt(g,v,S)||Bt(g,v,S)}function Mt(g,v,S,T=3.2,w=.34){let L=`warm-snow-pool:${w.toFixed(2)}`;if(!K.has(L)){let z=Si((ee,q,F)=>{let se=ee.createRadialGradient(q/2,F/2,q*.04,q/2,F/2,q*.5);se.addColorStop(0,"rgba(255, 198, 92, 1.0)"),se.addColorStop(.38,"rgba(255, 154, 48, 0.62)"),se.addColorStop(.72,"rgba(242, 118, 28, 0.18)"),se.addColorStop(1,"rgba(242, 118, 28, 0)"),ee.fillStyle=se,ee.fillRect(0,0,q,F)},128,128);K.set(L,new Jt({map:z,transparent:!0,opacity:w,blending:An,depthWrite:!1}))}let D=new Xt(Mn,K.get(L));return D.rotation.x=-Math.PI/2,D.position.set(v,.036,S),D.scale.set(T,T,1),D.castShadow=!1,D.receiveShadow=!1,D.userData.keep=!0,g.add(D),D}function Zt(g,v,S,T,w){let L=new Ke;L.position.set(g,S,v),R.add(L);let D=Qt(T),z=(T.base||T.id)==="winter"||(T.base||T.id)==="frost",ee=z?gt("#566578",.04,.9):gt("#384036",.04,.92),q=me(z?"#3d322b":"#4c3623"),F=z?gt("#cfddeb",.02,.92):gt("#324426",.02,.9);Z(L,Vt,ee,0,.05,0,.14,.08,.13),Z(L,Yt,q,0,.17,0,.028,.24,.028);let se=Z(L,Ut,et(D.outer,.94),0,.3,0,.075,.085,.075);se.castShadow=!1,Z(L,Ut,et(D.core,.98),0,.3,0,.038,.046,.038).castShadow=!1,Z(L,In,F,0,.39,0,.118,.072,.118);let ye=null,xe=z?5.2:1.65;w&&(ye=new di(z?"#ff9d2e":"#ffbf5e",xe,z?8.6:6.2,1.65),ye.position.set(0,.62,0),L.add(ye)),z&&Mt(R,g,v,3,.3),ge.push({flame:se,light:ye,baseY:.3,baseScaleY:.085,baseIntensity:xe,phase:g*2.1+v*3.7})}function Dn(g,v,S=null){let T=new Ke;T.position.set(g,.03,v);let w=g*19+v*37;T.rotation.y=w%12*(Math.PI/6);let L=.94+(g*13+v*29)%5*.032;T.scale.setScalar(L),R.add(T);let D=!!(S&&((S.base||S.id)==="winter"||(S.base||S.id)==="frost")),z=qn(T,Mn,Di,.004);z.scale.set(D?.72:1.06,D?.72:1.06,1),z.userData.keep=!0;let ee=me(D?"#3d322b":"#5a432d"),q=D?gt("#b4c8dc",0,.94):gt("#425e32",0,.92),F=gt(D?"#2b3d4e":"#2e4c26",0,.92).clone(),se=gt(D?"#3e5468":"#436631",0,.9).clone(),ye=gt(D?"#d0e0f0":"#5c7e3b",0,.9).clone(),xe=[],je=Z(T,D?Vt:Yt,q,0,.035,0,.37,.064,.36);je.userData.keep=!0,Z(T,Yt,ee,0,.62,0,.15,1.18,.15);for(let Oe=0;Oe<4;Oe++){let tt=Oe*(Math.PI/2)+.3;N(T,ee,[0,.96,0],[Math.cos(tt)*.32,1.44,Math.sin(tt)*.32],.055),xe.push(Z(T,Vt,Oe%2?se:F,Math.cos(tt)*.28,1.52,Math.sin(tt)*.28,.28,.2,.26)),D&&xe.push(Z(T,Vt,ye,Math.cos(tt)*.26,1.64,Math.sin(tt)*.26,.21,.065,.19))}xe.push(Z(T,Vt,se,0,1.66,0,.36,.26,.35)),xe.push(Z(T,Vt,ye,.05,1.82,-.04,.24,.08,.22));let He={x:g,y:v,scale:L,group:T,canopyMeshes:xe,trunkMeshes:[],canopyMaterials:[F,se,ye],trunkMaterials:[],fallbackMats:[F,se,ye],canopyOpacity:1,trunkOpacity:1,occlusionInit:!1};st.push(He),Ge.dressTree(T,D,Oe=>{for(let tt of He.fallbackMats)tt.dispose();He.fallbackMats=[],He.canopyMeshes=[],He.canopyMaterials=[],Oe.traverse(tt=>{tt.isMesh&&(tt.castShadow=tt.receiveShadow=!0,tt.material=tt.material.clone(),He.canopyMaterials.push(tt.material),He.canopyMeshes.push(tt))}),He.occlusionInit=!1})}function dn(g,v=!1){let S=v?"winter-crag-rock":"woodland-crag-rock";if(!K.has(S)){let T=g.clone();T.flatShading=!0,T.roughness=.92,T.metalness=.04,v&&(T.color=new it("#78899c")),T.needsUpdate=!0,K.set(S,T)}return K.get(S)}function un(g,v,S,T,w=!1){let L=new Ke;L.position.set(g,.035,v),R.add(L),qn(L,Mn,Di,.003).scale.set(1.04,1.04,1);let z=gt(w?"#aec4da":"#2a4221",0,.94),ee=gt(w?"#d4e2f0":"#375229",0,.92),q=me(w?"#473c36":"#4f3a26"),F=T%8*(Math.PI/4),se=.44+T%4*.045;Z(L,Vt,S,.02,se*.62,-.02,.43,se,.37).rotation.set(.18,F,-.1),Z(L,Vt,S,-.25,.19,.21,.25,.24,.22).rotation.set(-.22,F+1.1,.2),Z(L,Vt,S,.25,.15,.19,.22,.18,.21).rotation.set(.18,F+2.3,-.24);let He=Z(L,Vt,ee,.01,se*1.06,-.02,w?.33:.28,w?.11:.085,w?.29:.24);return He.rotation.y=F+.4,Z(L,Vt,z,-.23,.32,.19,w?.19:.15,w?.08:.06,w?.17:.14),w&&Z(L,Vt,z,.24,.25,.18,.16,.065,.15),Z(L,Yt,q,-.14,.07,-.27,.042,.38,.042).rotation.set(1.22,.3,.55),pt(L),Ge.dressProp(L,{kind:"rock",x:g,y:v,width:1,depth:1},{tint:w?"#c2ccd8":null}),se*1.18}function Yn(g,v,S,T,w,L,D=!1){let z=v===T,ee=(g+S)/2,q=(v+T)/2,F=new Ke;F.position.set(ee,.035,q);let se=(L%5-2)*.045;F.rotation.y=(z?0:Math.PI/2)+se,R.add(F);let ye=me(D?"#473c36":"#5d4530"),xe=me(D?"#312a27":"#3d2c1e"),je=gt(D?"#6f6861":"#73583b",0,.92),He=gt(D?"#b4c9de":"#2a4221",0,.94),Oe=gt(D?"#d6e4f2":"#39542b",0,.92),tt=D?gt("#ceddeb",0,.9):gt("#c4b48a",0,.88);qn(F,Mn,Di,.003).scale.set(2.05,.96,1);let te=Z(F,Yt,ye,0,.27,0,.27,1.82,.25);te.rotation.z=Math.PI/2;let Te=Z(F,Yt,xe,-.78,.29,.01,.33,.32,.31);Te.rotation.z=Math.PI/2;let ut=Z(F,Yt,je,.9,.27,0,.21,.03,.19);ut.rotation.z=Math.PI/2;for(let[Lt,Ce,ze]of[[-.22,.4,.18],[.22,-.35,.16],[.02,.08,.44]])Z(F,Yt,xe,-.88,ze,Lt,.055,.3,.055).rotation.set(Lt*1.6,Ce,1.15);Z(F,Yt,xe,.22,.44,.15,.062,.29,.062).rotation.set(.55,.2,-.42),Z(F,Yt,xe,-.26,.4,-.17,.052,.24,.052).rotation.set(-.62,-.15,.35),Z(F,Vt,Oe,-.18,.49,.02,D?.44:.38,D?.095:.07,D?.24:.2),Z(F,Vt,He,.38,.47,-.02,D?.4:.34,D?.085:.065,D?.22:.19),Z(F,Vt,Oe,-.66,.51,.04,D?.28:.24,D?.085:.07,D?.23:.2),Z(F,Vt,w,.48,.15,.27,.2,.16,.18).rotation.set(.2,.8,.1);for(let[Lt,Ce,ze,vt]of[[-.05,.3,.25,.07],[.06,.25,.26,.055],[.56,.32,-.24,.065]])Z(F,Yt,tt,Lt,Ce,ze,vt,.022,vt*.85);return pt(F),.56}function wt(g,v,S,T,w,L,D=!1){let z=v===T,ee=(g+S)/2,q=(v+T)/2,F=new Ke;F.position.set(ee,.035,q),z||(F.rotation.y=Math.PI/2),R.add(F);let se=gt(D?"#aec4da":"#2a4221",0,.94),ye=gt(D?"#d4e2f0":"#375229",0,.92);return qn(F,Mn,Di,.003).scale.set(2.02,.98,1),Z(F,Vt,w,-.36,.33,-.03,.5,.45,.39).rotation.set(.18,L*.7,-.14),Z(F,Vt,w,.38,.27,.04,.46,.37,.36).rotation.set(-.16,L*1.3+.8,.2),Z(F,Vt,w,.02,.21,.16,.31,.25,.24).rotation.set(.24,L*.5+1.5,.1),Z(F,Vt,ye,-.34,.61,-.02,D?.38:.32,D?.115:.09,D?.3:.25),Z(F,Vt,se,.36,.51,.04,D?.34:.29,D?.1:.08,D?.27:.23),Z(F,Vt,ye,.02,.36,.14,D?.24:.2,D?.08:.065,D?.2:.17),pt(F),Ge.dressProp(F,{kind:"rock",x:g,y:v,width:2,depth:1},{tint:D?"#c2ccd8":null}),.64}function Qn(g,v,S,T,w,L,D=!1){let z=dn(S,D),ee=[],q=[],F=[],se=[],ye=new Set,xe=(He,Oe)=>{if(He<=0||Oe<=0||He>=Ee-1||Oe>=Ue-1)return!1;let tt=`${He},${Oe}`;return Tt(g,He,Oe)&&!T.has(tt)&&!w.has(tt)&&!ye.has(tt)};for(let He=0;He<Ue;He++)for(let Oe=0;Oe<Ee;Oe++){let tt=Oe===0||He===0||Oe===Ee-1||He===Ue-1,mt=`${Oe},${He}`;if(!tt||!Tt(g,Oe,He)||T.has(mt)||w.has(mt))continue;let te=Oe*17+He*31+Oe*He%7,Te=(He===0||He===Ue-1)&&Oe>0&&Oe<Ee-1;ee.push([Oe,.055,He,.99,.09,.99,0]);let ut=.16+te%5*.032,at=.54+te%4*.08,xt=.42+(te>>1)%3*.05,Rt=(te%5-2)*.055,Lt=((te>>2)%5-2)*.055;if(q.push([Oe+Rt,.2+ut*.46,He+Lt,Te?at:xt,ut,Te?xt:at,te%11*.55]),te%3!==0){let Ce=.11+(te+2)%4*.025,ze=(te%2===0?1:-1)*.34;q.push([Oe+(Te?ze:-Rt),.19+Ce*.44,He+(Te?-Lt:ze),.32+te%3*.04,Ce,.3+(te+1)%3*.04,te%7*.9+.4])}(D?te%5<4:te%5<3)&&F.push([Oe+Rt*.6,.21+ut*.88,He+Lt*.6,(Te?at:xt)*(D?.78:.64),D?.085:.055,(Te?xt:at)*(D?.76:.64),te%9*.7]),te%7===2&&se.push([Oe-Rt,.24,He-Lt,.2,.16,.2,te%5*.6])}cn(ve,gt(D?"#6c839e":"#3d4c39",.02,.94),ee),cn(Vt,z,q),cn(Vt,gt(D?"#d2e0ee":"#314b25",0,.94),F),cn(Yt,me(D?"#473c36":"#4b3724"),se);let je=0;for(let He=1;He<Ue-1;He++)for(let Oe=1;Oe<Ee-1;Oe++){if(!xe(Oe,He))continue;let tt=null,mt=null;if(xe(Oe+1,He)?(tt=Oe+1,mt=He):xe(Oe,He+1)&&(tt=Oe,mt=He+1),tt!==null){ye.add(`${Oe},${He}`),ye.add(`${tt},${mt}`);let te=Oe*13+He*29+je,Te=je%2===0;je++;let ut=Te?Yn(Oe,He,tt,mt,z,te,D):wt(Oe,He,tt,mt,z,te,D);L.push({x:(Oe+tt)/2,y:(He+mt)/2,h:ut})}}for(let He=1;He<Ue-1;He++)for(let Oe=1;Oe<Ee-1;Oe++){if(!xe(Oe,He))continue;ye.add(`${Oe},${He}`);let tt=un(Oe,He,z,Oe*23+He*41,D);L.push({x:Oe,y:He,h:tt})}}function Qt(g){return g.flame?g.flame:g.id==="caverns"?{ember:"#2ac4e8",outer:"#7bf0ff",core:"#e6ffff"}:g.id==="sanctum"?{ember:"#8c3dff",outer:"#c782ff",core:"#f6e6ff"}:g.id==="crucible"?{ember:"#ff4d12",outer:"#ff902b",core:"#ffe8a3"}:{ember:"#ff8229",outer:"#ffc25e",core:"#fff0b3"}}function es(g,v,S,T,w){let L=`fire:${v.ember}:${v.outer}:${v.core}`,D=We(L,()=>{let ee=[],q=[],F=[],se=new it(v.core).multiplyScalar(2.35),ye=new it(v.outer).multiplyScalar(1.48),xe=new it(v.ember).multiplyScalar(1.3),je=8,He=7;for(let tt=0;tt<5;tt++){let mt=ee.length/3,te=tt*2.4,Te=tt?.21:0,ut=tt?.39+.33*Math.sin(te*2)**2:1;for(let at=0;at<=He;at++){let xt=at/He,Rt=Te*Math.cos(te)+.065*Math.sin(xt*5+te)*xt,Lt=Te*Math.sin(te)+.13*Math.sin(xt*6-te)*xt,Ce=(tt?.135:.195)*Math.pow(1-xt,.8)*(1+.47*Math.sin(6*xt)),ze=xt<.4?se.clone().lerp(ye,xt/.4):ye.clone().lerp(xe,(xt-.4)/.6);for(let vt=0;vt<je;vt++){let Ft=2*Math.PI*vt/je;if(ee.push(Rt+Math.sin(Ft)*Ce,xt*ut,Lt+Math.cos(Ft)*Ce),q.push(ze.r,ze.g,ze.b,1-xt*xt),at===He)continue;let Ot=mt+at*je+vt,Gt=mt+at*je+(vt+1)%je;F.push(Ot,Gt,Gt+je,Ot,Gt+je,Ot+je)}}}let Oe=new nn;return Oe.setAttribute("position",new It(ee,3)),Oe.setAttribute("color",new It(q,4)),Oe.setIndex(F),Oe});K.has("fire")||K.set("fire",new Jt({vertexColors:!0,transparent:!0,depthWrite:!1}));let z=Z(g,D,K.get("fire"),0,S,0,T);return z.castShadow=z.receiveShadow=!1,z.userData.keep=!0,z.rotation.y=w,z}function Kn(g,v,S,T,w){let L=new Ke;L.position.set(g,S+.12,v),R.add(L);let D=Qt(T),z=gt("#282f33",.78,.4),ee=gt("#8c6d3e",.8,.34);Z(L,Yt,z,0,.08,0,.12,.16,.12),Z(L,rr,ee,0,.21,0,.22,.14,.22).rotation.z=Math.PI;let q=es(L,D,.26,.37,g+v),F=null,se=(T.base||T.id)==="winter"||(T.base||T.id)==="frost",ye=se?6.4:4.8;w&&(F=new di(se?"#ff9d2e":T.torchColor,ye,se?8.6:7.2,se?1.65:1.9),F.position.set(0,.52,0),L.add(F)),se&&Mt(R,g,v,3.6,.28),ge.push({flame:q,light:F,baseY:.26,baseScaleY:.37,baseIntensity:ye,phase:g*2.1+v*3.7})}function ds(){for(let g of dt)g.mesh.removeFromParent(),g.mat.dispose();dt.length=0,Q&&(Q.removeFromParent(),Q.dispose(),Q=null),Ie&&(Ie.dispose(),Ie=null),qe=[]}function Vi(g){if(!Q||!qe.length)return;let v=g*.001;for(let S=0;S<qe.length;S++){let T=qe[S],w=3.8,L=w-(T.y0+v*T.fallSpeed)%w,D=T.x0+Math.sin(v*T.swayFreq+T.phase)*T.swayAmp,z=T.z0+Math.cos(v*T.swayFreq*.8+T.phase)*T.swayAmp*.7;le.position.set(D,.14+L,z),le.rotation.set(0,0,0),le.scale.setScalar(T.size),le.updateMatrix(),Q.setMatrixAt(S,le.matrix)}Q.instanceMatrix.needsUpdate=!0}function fs(g){if(ds(),p)return;if(g.snowfall){Ie=new Jt({color:g.moteColor||"#e4eef8",transparent:!0,opacity:.62,depthWrite:!1}),Q=new bn(Ut,Ie,48),Q.castShadow=!1,Q.receiveShadow=!1,Q.frustumCulled=!1,qe=[];for(let T=0;T<48;T++){let w=(T*73+19)%1e3/1e3*(Ee+1)-.8,L=(T*137+41)%1e3/1e3*(Ue+1)-.8,D=(T*53+7)%100/100*3.8;qe.push({x0:w,z0:L,y0:D,fallSpeed:.24+T%5*.055,swayFreq:.55+T%4*.16,swayAmp:.18+T%3*.08,phase:T*1.47,size:.018+T%4*.006})}Vi(performance.now()),R.add(Q);return}let v=34;for(let S=0;S<v;S++){let T=(S*73+19)%1e3/1e3*(Ee-.4)-.3,w=(S*137+41)%1e3/1e3*(Ue-.4)-.3,L=.22+(S*53+7)%100/100*1.95,D=new Jt({color:g.moteColor||"#e8d8b5",transparent:!0,opacity:.45,depthWrite:!1}),z=new Xt(Ut,D),ee=.016+S%4*.005;z.scale.setScalar(ee),z.position.set(T,L,w),z.castShadow=!1,z.receiveShadow=!1,R.add(z),dt.push({mesh:z,mat:D,baseX:T,baseZ:w,phase:S*1.73,speed:.16+S%5*.045,yOffset:L})}}let en=new Set(["pillar","brazier","table","bench","shelf","barrel","crate","rug","sarcophagus","altar","stained_glass","bell","lantern_post","ore_vein","water_lock","kiln"]);function cn(g,v,S,T=!0){if(!S.length)return null;let w=new bn(g,v,S.length);return S.forEach(([L,D,z,ee,q,F,se=0],ye)=>{le.position.set(L,D,z),le.scale.set(ee,q,F),le.rotation.set(0,se,0),le.updateMatrix(),w.setMatrixAt(ye,le.matrix)}),w.castShadow=T,w.receiveShadow=!0,w.computeBoundingSphere(),R.add(w),w}function Ei(g,v,S){let T=Number(v.width)||1,w=Number(v.depth)||2,L=Math.max(T,w),D=Math.min(T,w);T>w&&(g.rotation.y=Math.PI/2);let z=gt(S.wallCap||"#565852",.06,.82),ee=gt(S.wallJoint||"#202321",.1,.8),q=gt(S.pillarTrim||"#7d653e",.5,.45);Z(g,ve,ee,0,.05,0,D*.8,.1,L*.86),Z(g,ve,z,0,.3,0,D*.7,.42,L*.78),Z(g,ve,q,0,.51,0,D*.74,.04,L*.82),Z(g,ve,z,0,.57,0,D*.68,.09,L*.76),Z(g,ve,z,0,.64,0,D*.46,.06,L*.6);for(let F of[-L*.18,L*.18])Z(g,ve,q,0,.3,F,D*.72,.3,.035)}function xn(g,v,S){let T=Number(v.width)||1,w=Number(v.depth)||1,L=gt(S.wallCap||"#565852",.06,.8),D=gt(S.pillarTrim||"#7d653e",.5,.45);Z(g,ve,L,0,.12,0,T-.08,.24,w-.08),Z(g,ve,L,0,.42,0,T*.7,.36,w*.6),Z(g,ve,D,0,.63,0,T*.76,.05,w*.66)}function Un(g,v,S){let T=Number(v.width)||1,w=Number(v.depth)||1,L=Math.max(1.05,Math.min(1.9,Number(v.height)||1.48)),D=gt(S.wallCap||"#444056",.08,.82),z=gt(S.wallJoint||"#1c1828",.12,.86),ee=me("#523929"),q=gt("#282f34",.82,.36),F=gt("#b88b48",.86,.28),se=gt("#dfb66d",.9,.24),ye=We("bell_body",()=>new wr([new Ae(.01,.98),new Ae(.32,.95),new Ae(.46,.78),new Ae(.54,.48),new Ae(.72,.18),new Ae(.95,.04),new Ae(1,0),new Ae(.84,0),new Ae(.68,.15)],18));Z(g,ve,z,0,.08,0,T-.06,.16,w-.06),Z(g,ve,D,0,.22,0,T-.22,.14,w-.22);let xe=Math.max(.62,T-.34),je=L-.28;for(let Oe of[-xe/2,xe/2])Z(g,ve,ee,Oe,.28+je/2,0,.14,je,.14),Z(g,ve,q,Oe,.36,0,.16,.07,.16),Z(g,ve,q,Oe,L-.12,0,.16,.07,.16);Z(g,ve,ee,0,L-.04,0,xe+.32,.14,.18),Z(g,ve,D,0,L+.06,0,xe+.42,.08,.28);let He=T>=2.5?[[-.78,.22,.42],[0,.33,.6],[.78,.22,.42]]:[[0,.28,.52]];for(let[Oe,tt,mt]of He){let te=L-.12;Z(g,ve,q,Oe,te-.05,0,tt*1.1,.07,.08),Z(g,Yt,q,Oe,te-.12,0,.045,.14,.045),Z(g,ye,F,Oe,te-.14-mt,0,tt,mt,tt),Z(g,Yt,se,Oe,te-.14-mt*.22,0,tt*.72,.035,tt*.72),Z(g,Ut,q,Oe,te-.14-mt-.03,0,.055,.055,.055)}}function Wi(g,v,S,T){let w=Math.max(.95,Math.min(1.7,Number(v.height)||1.32)),L=gt(S.wallCap||"#445863",.08,.86),D=me("#593f2b"),z=gt("#252c30",.82,.36),ee=(S.base||S.id)==="caverns"?"#ffbe63":S.torchColor||"#ffae4a",q="#fff3cf";Z(g,ve,L,0,.14,0,.72,.28,.72),Z(g,ve,D,-.06,.26+(w-.26)/2,0,.16,w-.26,.16),Z(g,ve,z,-.06,.34,0,.19,.08,.19),Z(g,ve,D,.12,w-.06,0,.5,.1,.11);let F=Z(g,ve,z,.08,w-.2,0,.28,.045,.045);F.rotation.z=Math.PI/4;let se=.28,ye=w-.3;Z(g,Yt,z,se,w-.14,0,.018,.14,.018),Z(g,In,z,se,ye+.13,0,.14,.1,.14),Z(g,Yt,z,se,ye-.1,0,.11,.04,.11);let xe=Z(g,Yt,et(ee,.94),se,ye+.01,0,.088,.17,.088);xe.castShadow=!1,xe.userData.keep=!0;let je=Z(g,Ut,et(q,.98),se,ye+.01,0,.045,.065,.045);je.castShadow=!1,je.userData.keep=!0;for(let mt=0;mt<4;mt++){let te=mt/4*Math.PI*2+Math.PI/4;Z(g,Yt,z,se+Math.cos(te)*.095,ye+.01,Math.sin(te)*.095,.012,.19,.012)}let He=null,Oe=(S.base||S.id)==="winter"||(S.base||S.id)==="frost",tt=Oe?7.4:5.4;T&&(He=new di(Oe?"#ff9c2c":ee,tt,Oe?9.2:7.6,Oe?1.6:1.9),He.position.set(se,ye,0),g.add(He)),Oe&&Mt(R,v.x+se*.7,v.y,4.4,.34),ge.push({flame:je,light:He,baseY:ye+.01,baseScaleY:.065,baseIntensity:tt,phase:v.x*2.3+v.y*1.7})}function Ol(g,v,S){let T=Number(v.width)||1,w=Number(v.depth)||1,L=Math.max(.75,Math.min(1.25,Number(v.height)||1.02)),D=gt("#26353e",.12,.92),z=gt("#172229",.16,.94),ee=S.crystalColor||"#4ce6ff",q=et(ee,.94),F=et("#e2fcff",.98),se=(v.x*5+v.y*7)%6*.42,ye=Z(g,In,z,0,L*.36,0,Math.min(T,w)*.56,L*.72,Math.min(T,w)*.56);ye.rotation.y=se,Z(g,ve,D,-T*.14,L*.32,w*.1,T*.56,L*.64,w*.52).rotation.set(.12,se+.48,-.1),Z(g,ve,z,T*.16,L*.28,-w*.14,T*.52,L*.54,w*.5).rotation.set(-.14,se-.36,.12),Z(g,In,D,T*.05,L*.74,-w*.04,Math.min(T,w)*.36,L*.54,Math.min(T,w)*.36).rotation.set(.08,se,-.14);let Oe=[[T*.18,L*.76,w*.12,.115,.68,.34,-.2],[-T*.18,L*.7,-w*.14,.105,.6,-.36,.24],[T*.02,L*.96,w*.02,.095,.58,.12,.14],[-T*.24,L*.46,w*.2,.085,.46,-.48,-.32],[T*.24,L*.44,-w*.2,.08,.44,.46,.28]];for(let[tt,mt,te,Te,ut,at,xt]of Oe){let Rt=Z(g,In,q,tt,mt,te,Te,ut,Te);Rt.rotation.set(xt,0,at),Rt.castShadow=!1;let Lt=Z(g,In,F,tt,mt+ut*.16,te,Te*.46,ut*.5,Te*.46);Lt.rotation.set(xt,0,at),Lt.castShadow=!1}}function Bg(g,v,S){let T=Number(v.width)||2,w=Number(v.depth)||2,L=Math.max(.45,Math.min(1.15,Number(v.height)||.78)),D=gt(S.wallCap||"#485449",.08,.84),z=gt("#3c5738",.06,.88),ee=me("#4d3827"),q=gt("#262d30",.78,.38),F="water:lock";K.has(F)||K.set(F,new sn({color:"#1b585c",emissive:"#0e363a",emissiveIntensity:.6,metalness:0,roughness:.34}));let se=K.get(F),ye=gt("#5d7d40",.04,.86),xe=gt("#6e462a",.04,.9),je=.2;Z(g,ve,D,-T/2+je/2,.11,0,je,.22,w-.04),Z(g,ve,D,T/2-je/2,.11,0,je,.22,w-.04),Z(g,ve,z,-T/2+je/2,.23,0,je+.04,.04,w-.06),Z(g,ve,z,T/2-je/2,.23,0,je+.04,.04,w-.06);let He=Z(g,ve,se,0,.04,0,Math.max(.4,T-je*1.8),.04,w-.06);He.castShadow=!1;let Oe=L>=.8?Math.min(.42,w*.28):.22;Z(g,ve,ee,0,L*.5,0,T-.16,L,Oe),Z(g,ve,D,0,L+.04,0,T-.08,.09,Oe+.08);let tt=Math.max(2,Math.round(T*2));for(let te=0;te<tt;te++){let Te=-T/2+.28+(te+.5)*(T-.56)/tt;Z(g,ve,q,Te,L*.52,0,.055,L+.08,Oe+.05)}if(L>=.8)for(let te of[-w/2+.24,w/2-.24])Z(g,ve,D,0,L*.42,te,T-.24,L*.84,.28);let mt=Math.max(6,Math.round(w*4));for(let te=0;te<mt;te++){let Te=te%2===0?-1:1,ut=Te*(T/2-.21)+(te*7%5-2)*.035,at=-w/2+.16+(te+.5)/mt*(w-.32),xt=.58+te%3*.16,Rt=Z(g,Yt,ye,ut,.16+xt/2,at,.026,xt,.026);if(Rt.rotation.z=Te*-.16,Rt.rotation.x=(te%3-1)*.11,te%2===0){let Lt=Z(g,Yt,xe,ut-Te*.05,.16+xt*.88,at,.046,.15,.046);Lt.rotation.z=Te*-.16}}}function zg(g,v,S,T){let w=Number(v.width)||2,L=Number(v.depth)||2,D=Math.max(.95,Math.min(1.55,Number(v.height)||1.26)),z=gt("#523730",.1,.86),ee=gt("#241a18",.14,.9),q=gt("#282a2d",.82,.38),F=et("#ff5514",.94),se=et("#ffda7a",.98);Z(g,ve,ee,0,.08,0,w-.06,.16,L-.06),Z(g,ve,z,0,.16+D*.62/2,0,w-.14,D*.62,L-.14),Z(g,ve,ee,0,.16+D*.62+.09,0,w-.3,.18,L-.3);for(let te of[.34,.68])Z(g,ve,q,0,te,0,w-.1,.055,L-.1);let ye=Math.max(.32,D*.34),xe=.16+D*.62+.14+ye/2;Z(g,Yt,ee,0,xe,0,.25,ye,.25),Z(g,Yt,q,0,xe+ye*.44,0,.29,.06,.29);let je=Z(g,Yt,F,0,xe+ye*.5,0,.19,.06,.19);je.castShadow=!1,je.userData.keep=!0;let He=Z(g,In,se,0,xe+ye*.62,0,.11,.24,.11);He.castShadow=!1,He.userData.keep=!0;let Oe=w>=2.5?[-.62,.62]:[0],tt=He;for(let te of Oe)for(let Te of[-1,1]){let ut=Te*(L/2-.065);Z(g,ve,q,te,.4,ut,.54,.46,.05);let at=Z(g,ve,F,te,.38,ut+Te*.012,.44,.36,.03);at.castShadow=!1,at.userData.keep=!0;let xt=Z(g,ve,se,te,.32,ut+Te*.02,.3,.2,.02);xt.castShadow=!1,xt.userData.keep=!0;for(let Rt of[-.12,0,.12])Z(g,ve,q,te+Rt,.38,ut+Te*.028,.028,.36,.024)}let mt=null;T&&(mt=new di("#ff6a22",6,8.4,1.9),mt.position.set(0,.65,L/2+.35),g.add(mt)),ge.push({flame:tt,light:mt,baseY:xe+ye*.62,baseScaleY:.24,baseIntensity:6,phase:v.x*1.7+v.y*2.9})}function Gg(g,v,S){let T={s:[0,.5,0],n:[0,-.5,Math.PI],e:[.5,0,-Math.PI/2],w:[-.5,0,Math.PI/2]}[g.facing||"s"],w=(v.base||v.id)==="winter"||(v.base||v.id)==="frost",L=`glass:${v.id}`;if(!K.has(L)){let ee=Si((q,F,se)=>{q.fillStyle=w?"#100a04":"#05030a",q.fillRect(0,0,F,se),q.save(),q.beginPath(),q.moveTo(F*.2,se),q.lineTo(F*.2,se*.32),q.quadraticCurveTo(F*.2,se*.05,F*.5,se*.02),q.quadraticCurveTo(F*.8,se*.05,F*.8,se*.32),q.lineTo(F*.8,se),q.closePath(),q.clip();let ye=w?["#ffcf6b","#ffb03b","#ffe6a3","#f59c2f","#fff4cc"]:["#7d3cff","#c47bff","#ffb347","#5a2bb8","#e0a0ff"];for(let xe=0;xe<42;xe++)q.fillStyle=ye[xe%ye.length],q.fillRect(F*.2+xe%6*F*.1,Math.floor(xe/6)*se*.14,F*.1,se*.14);q.strokeStyle=w?"#24180d":"#120a18",q.lineWidth=5;for(let xe=.2;xe<=.8;xe+=.1)q.beginPath(),q.moveTo(F*xe,0),q.lineTo(F*xe,se),q.stroke();for(let xe=0;xe<=1;xe+=.14)q.beginPath(),q.moveTo(0,se*xe),q.lineTo(F,se*xe),q.stroke();q.restore()},128,256);K.set(L,new Jt({map:ee,transparent:!0,blending:An,depthWrite:!1,toneMapped:!1,side:wn})),v.textures?.window&&ir(v.textures.window,{srgb:!0,repeat:!1}).then(q=>{if(!q||nt){q?.dispose();return}Se.add(q);let F=K.get(L);F&&(F.map=q,F.needsUpdate=!0,gn())})}let D=Math.min(S,.86)*.92,z=Z(R,Mn,K.get(L),g.x+T[0]*1.002,.06+D/2,g.y+T[1]*1.002,.62,D,1);if(z.rotation.y=T[2],z.castShadow=!1,z.receiveShadow=!1,w){let ee=new di("#ffa030",6.4,8.6,1.6);ee.position.set(g.x+T[0]*1.35,.56,g.y+T[1]*1.35),R.add(ee),Mt(R,g.x+T[0]*1.55,g.y+T[1]*1.55,4.6,.38)}}function Vg(g){ds(),Ul(),R.traverse(Ce=>{Ce.isLight&&Ce.dispose()}),zr(R),ge.length=0,Ee=Number(g.width)||10,Ue=Number(g.height)||8;let v=Yf(g,P);De=v.id;let S=pg(v,c,Se,K),T=(v.base||v.id)==="woodland",w=(v.base||v.id)==="winter",L=(v.base||v.id)==="frost",D=w||L,z=L&&(g.scene?.surface==="ice"||/\b(mere|ice|lake)\b/i.test(g.name||"")),ee=z?mg(v,c,Se,K).map:null,q=`pbr-cap:${v.id}`;K.has(q)||K.set(q,new sn({map:S.map,bumpMap:S.bumpMap,bumpScale:.038,color:new it(D?"#d4e2f0":"#c8c4bc"),roughness:D?.92:.78,metalness:D?.02:.08}));let F=K.get(q);if(v.textures&&!K.has(`textured:${v.id}`)){K.set(`textured:${v.id}`,new Jt);let Ce=vt=>Se.add(vt),ze=Math.min(u==="low"?2:8,c.capabilities.getMaxAnisotropy());vg(S,v.textures.wall,Ce,{anisotropy:ze}).then(()=>{nt||(c.shadowMap.needsUpdate=!0,gn())})}let se=new Set((g.scene?.chasm||[]).map(([Ce,ze])=>`${Ce},${ze}`)),ye=[],xe=[],je=new Set,He=(g.scene?.props||[]).filter(Ce=>en.has(Ce.kind));for(let Ce=0;Ce<Ue;Ce++)for(let ze=0;ze<Ee;ze++){if(se.has(`${ze},${Ce}`))continue;let vt=g.tiles?.[Ce]?.[ze]||".";vt==="d"?(ye.push([ze,Ce]),je.add(`${ze},${Ce}`)):vt==="D"&&(xe.push([ze,Ce]),je.add(`${ze},${Ce}`))}if(ye.length){let Ce=et(D?"#0d2038":"#0c1c30",D?.34:.28),ze=new bn(Mn,Ce,ye.length);ye.forEach(([vt,Ft],Ot)=>{le.position.set(vt,.032,Ft),le.scale.set(.985,.985,1),le.rotation.set(-Math.PI/2,0,0),le.updateMatrix(),ze.setMatrixAt(Ot,le.matrix)}),ze.castShadow=!1,ze.receiveShadow=!1,R.add(ze)}if(xe.length){let Ce=et(D?"#050c1a":"#050b18",D?.56:.48),ze=new bn(Mn,Ce,xe.length);xe.forEach(([vt,Ft],Ot)=>{le.position.set(vt,.032,Ft),le.scale.set(.985,.985,1),le.rotation.set(-Math.PI/2,0,0),le.updateMatrix(),ze.setMatrixAt(Ot,le.matrix)}),ze.castShadow=!1,ze.receiveShadow=!1,R.add(ze)}if(je.size){let Ce=[];for(let ze of je){let[vt,Ft]=ze.split(",").map(Number);for(let[Ot,Gt]of[[1,0],[-1,0],[0,1],[0,-1]]){let En=vt+Ot,jn=Ft+Gt;if(En<0||jn<0||En>=Ee||jn>=Ue)continue;(g.tiles?.[jn]?.[En]||".")==="."&&Ce.push([vt+Ot*.465,.035,Ft+Gt*.465,Ot!==0?.068:.96,1,Gt!==0?.068:.96])}}if(Ce.length){let ze=et(D?"#4f7ea8":"#85b6db",D?.66:.58),vt=new bn(Mn,ze,Ce.length);Ce.forEach(([Ft,Ot,Gt,En,jn,lr],ql)=>{le.position.set(Ft,Ot,Gt),le.scale.set(En,lr,1),le.rotation.set(-Math.PI/2,0,0),le.updateMatrix(),vt.setMatrixAt(ql,le.matrix)}),vt.castShadow=!1,vt.receiveShadow=!1,R.add(vt)}}if(se.size){let Ce=[...se].map(Gt=>Gt.split(",").map(Number)),ze=[],vt=[];for(let[Gt,En]of Ce)for(let[jn,lr]of[[1,0],[-1,0],[0,1],[0,-1]]){if(se.has(`${Gt+jn},${En+lr}`))continue;let ql=jn?.075:1,Ep=lr?.075:1;ze.push([Gt+jn*.488,-.27,En+lr*.488,ql,.58,Ep]),vt.push([Gt+jn*.481,.009,En+lr*.481,ql,.053,Ep])}cn(ve,gt(D?"#303e54":v.wallJoint,0,.92),ze,!1),cn(ve,gt(D?"#9eb6cc":v.wallCap,.04,.87),vt,!1);let Ft=gt(D?"#030815":"#040208",0,1);cn(ve,Ft,Ce.map(([Gt,En])=>[Gt,-.56,En,1,.06,1]),!1);let Ot=et(D?"#385275":"#433654",.16);cn(ve,Ot,Ce.map(([Gt,En])=>[Gt,-.39,En,1,.015,1]),!1)}let Oe=new Set;for(let Ce of He)if(Ce.kind!=="rug"&&Ce.kind!=="stained_glass")for(let ze=0;ze<(Ce.depth||1);ze++)for(let vt=0;vt<(Ce.width||1);vt++)Oe.add(`${Ce.x+vt},${Ce.y+ze}`);for(let Ce=0;Ce<Ue;Ce++)for(let ze=0;ze<Ee;ze++)Bt(g,ze,Ce)&&!Oe.has(`${ze},${Ce}`)&&!se.has(`${ze},${Ce}`)&&Dn(ze,Ce,v);let tt=Math.max(.25,Math.min(1.6,Number(g.scene?.wall_height)||1.1)),mt=[],te=[],Te=[],ut=[],at=[];if(T||w||z)Qn(g,v,S,Oe,se,mt,D);else{for(let Ce=0;Ce<Ue;Ce++)for(let ze=0;ze<Ee;ze++){if(!Tt(g,ze,Ce)||Oe.has(`${ze},${Ce}`)||se.has(`${ze},${Ce}`))continue;let vt=ze===0||Ce===0||ze===Ee-1||Ce===Ue-1,Ft=["caverns","catacombs","frost"].includes(v.base||v.id)&&!vt?((ze*17+Ce*31)%5-2)*.045:0,Ot=(vt?Math.min(tt,.42):Math.min(tt,.86))+Ft;if(te.push([ze,Ot/2+.04,Ce,.978,Ot,.978]),Te.push([ze,Ot+.075,Ce,1.018,.095,1.018]),vt||(ut.push([ze,.07,Ce,1.022,.07,1.022]),[[1,0],[-1,0],[0,1],[0,-1]].some(([En,jn])=>!jt(g,ze+En,Ce+jn))&&mt.push({x:ze,y:Ce,h:Ot})),v.crystalColor&&vt&&(ze*7+Ce*13+Ee)%9<2){let Gt=(ze+Ce*3)*2.3;for(let En=-1;En<=1;En++){let jn=En?.17:.25+.08*Math.cos(Gt);at.push([ze+En*Math.cos(Gt)*.14,Ot+.105,Ce+En*Math.sin(Gt)*.14,jn,jn,jn,Gt])}}}if(cn(ve,S,te),cn(ve,F,Te),cn(ve,gt(v.wallJoint,.14,.86),ut),at.length){let Ce=We("quartz",()=>new wr([new Ae(.27,0),new Ae(.23,.68),new Ae(0,1)],5).rotateZ(-.2)),ze=`quartz:${v.crystalColor}`;K.has(ze)||K.set(ze,new sn({color:v.crystalColor,emissive:v.crystalColor,emissiveIntensity:.44,roughness:.25,flatShading:!0})),cn(Ce,K.get(ze),at,!1)}}let xt=Qt(v),Rt=0,Lt=[];for(let Ce of He){if(Ce.kind==="stained_glass"){Gg(Ce,v,tt);continue}let ze=new Ke;ze.userData.mapProp={...Ce};let vt=nf(Ce,ie.objects);if(vt&&(ze.userData.objectId=vt.id,ze.userData.objectState={...vt},ze.visible=!vt.destroyed),ze.visible&&["brazier","lantern_post","kiln","altar"].includes(Ce.kind)&&Lt.push(Ce),ze.position.set(Ce.x+((Ce.width||1)-1)/2,.04,Ce.y+((Ce.depth||1)-1)/2),R.add(ze),Ce.kind==="pillar"){let Ft=Math.max(.7,Math.min(2.1,Number(Ce.height)||tt+.26));Z(ze,ve,F,0,.1,0,.88,.2,.88),Z(ze,Yt,S,0,Ft/2,0,.29,Ft-.15,.29);for(let Ot=1;Ot<4;Ot++)Z(ze,Yt,gt(v.pillarTrim,.45,.52),0,Ot*Ft/4,0,.306,.038,.306);Z(ze,ve,F,0,Ft-.02,0,.8,.17,.8)}else if(Ce.kind==="brazier"){let Ft=Math.max(.4,Math.min(1.1,Number(Ce.height)||.65));Z(ze,ve,gt(v.wallJoint,.16,.82),0,.1,0,.68,.2,.68),Z(ze,Yt,gt("#282f33",.78,.4),0,Ft/2,0,.1,Ft-.12,.1),Z(ze,rr,gt("#7d5e36",.8,.36),0,Ft,0,.32,.18,.32).rotation.z=Math.PI;let Ot=es(ze,xt,Ft-.045,.59,Ce.x+Ce.y),Gt=null;Rt++<3&&(Gt=new di(v.torchColor,5.2,7.2,2),Gt.position.set(0,Ft+.42,0),ze.add(Gt)),ge.push({flame:Ot,light:Gt,baseY:Ft-.045,baseScaleY:.59,baseIntensity:5.2,phase:Ce.x*1.9+Ce.y*2.7})}else Ce.kind==="sarcophagus"?Ei(ze,Ce,v):Ce.kind==="altar"?xn(ze,Ce,v):Ce.kind==="bell"?Un(ze,Ce,v):Ce.kind==="lantern_post"?Wi(ze,Ce,v,Rt++<3):Ce.kind==="ore_vein"?Ol(ze,Ce,v):Ce.kind==="water_lock"?Bg(ze,Ce,v):Ce.kind==="kiln"?zg(ze,Ce,v,Rt++<3):ht(ze,Ce);["brazier","table","sarcophagus","lantern_post","kiln"].includes(Ce.kind)||pt(ze),vt&&ze.traverse(Ft=>{Ft.userData.objectId=vt.id}),(Ce.width||1)===(Ce.depth||1)&&(ze.rotation.y+={e:Math.PI/2,n:Math.PI,w:-Math.PI/2}[Ce.facing]||0),Ge.dressProp(ze,Ce,{wallHeight:tt})}if(!He.some(Ce=>["brazier","lantern_post","kiln"].includes(Ce.kind))){let Ce=mt.length?mt:[{x:0,y:0,h:.42},{x:Ee-1,y:0,h:.42},{x:0,y:Ue-1,h:.42},{x:Ee-1,y:Ue-1,h:.42}],ze=[],vt=Math.max(4,Math.hypot(Ee,Ue)*.28);for(let Ft=0;Ft<Ce.length&&ze.length<4;Ft++){let Ot=Ce[(Ft*7+3)%Ce.length];ze.every(Gt=>Math.hypot(Ot.x-Gt.x,Ot.y-Gt.y)>=vt)&&(ze.push(Ot),T||w||z?Zt(Ot.x,Ot.y,Ot.h,v,Rt++<3):Kn(Ot.x,Ot.y,Ot.h,v,Rt++<3))}}fs(v),ft.buildWorld({map:g,theme:v,width:Ee,height:Ue,wallMat:S,chasm:se,ice:ee,fires:Lt,extraMats:[F]},b),c.shadowMap.needsUpdate=!0}function Wg(g,v){if(p||Ne.length>18)return;let S=new Jt({color:"#b7b3a4",transparent:!0,opacity:.42,depthWrite:!1}),T=new Xt(Ut,S);T.position.set(g+Math.sin(g*12+v*7)*.12,.09,v+Math.cos(g*9-v*5)*.12),T.scale.setScalar(.06),G.add(T),Ne.push({mesh:T,mat:S,born:performance.now()})}function Xg(g,v,S){if(p)return;let T=performance.now(),w=S?"#38d97c":"#9be66a",L=S?"#5ef29a":"#d2f58c",D=We("ws-ring",()=>new Dt(.45,.036,8,36)),z=new Jt({color:w,transparent:!0,opacity:.9,depthWrite:!1}),ee=new Xt(D,z);ee.rotation.x=-Math.PI/2,ee.position.set(g,.08,v),G.add(ee);let q=[],F=We("ws-leaf",()=>new pn(.065));for(let se=0;se<14;se++){let ye=new Jt({color:se%2===0?L:w,transparent:!0,opacity:.92,depthWrite:!1}),xe=new Xt(F,ye),je=se/14*Math.PI*2;xe.position.set(g+Math.cos(je)*.32,.14+se%3*.12,v+Math.sin(je)*.32),G.add(xe),q.push({mesh:xe,mat:ye,angle:je,phase:se%5*.18,radius:.28+se%3*.11})}Ze.push({x:g,z:v,ring:ee,ringMat:z,leaves:q,born:T,duration:550}),gn()}let or=g=>Math.max(1,Number(g?.token_size)||1),Hl=(g,v=g?.x,S=g?.y)=>{if(g&&v===g.x&&S===g.y&&Array.isArray(g.cells)&&g.cells.length){let L=1/0,D=1/0;for(let[z,ee]of g.cells)z<L&&(L=z),ee<D&&(D=ee);if(L===v&&D===S)return g.cells.map(([z,ee])=>[z,ee])}let T=or(g),w=[];for(let L=0;L<T;L++)for(let D=0;D<T;D++)w.push([v+L,S+D]);return w},tp=g=>{if(Array.isArray(g?.cells)&&g.cells.length){let v=g.cells.map(([T])=>T),S=g.cells.map(([,T])=>T);return Math.max(1,Math.max(...v)-Math.min(...v)+1,Math.max(...S)-Math.min(...S)+1)}return or(g)},Os=g=>{if(Array.isArray(g?.cells)&&g.cells.length){let S=0,T=0;for(let[w,L]of g.cells)S+=w,T+=L;return{x:S/g.cells.length,z:T/g.cells.length}}let v=(or(g)-1)*.5;return{x:g.x+v,z:g.y+v}},Fl=(g,v,S)=>{if(!g)return!1;if(Array.isArray(g.cells)&&g.cells.length)return g.cells.some(([w,L])=>w===v&&L===S);let T=or(g);return v>=g.x&&S>=g.y&&v<g.x+T&&S<g.y+T};function np(g){let v=Qi(g),S=v?v==="goblin"?1.38:v==="goblin_boss"?1.48:1.66:1.56,T=or(g);return T>1?S+.55*(T-1):S}let qg=g=>{if(!g||g.alive===!1)return!1;if(g.team==="monsters")return!!g.invisible_to_heroes;let v=g.marks||[];return!!(g.invisible_to_heroes||(g.conditions||[]).includes("invisible")&&!v.includes("faerie_fire")&&!v.includes("starry_wisp"))};function ip(g,v=np(g)){let S=(g.conditions||[]).filter(F=>!["dead","unconscious"].includes(F)),T=new Set([...S,...g.marks||[]].filter(Boolean)).size,w=!!(g.alive!==!1&&g.invisible_to_heroes),L=w?304:284,D=w?84:64,z=Si((F,se,ye)=>{F.clearRect(0,0,se,ye),F.fillStyle=w?"rgba(9, 24, 32, 0.88)":"rgba(11, 20, 24, 0.88)",F.beginPath(),F.roundRect(4,4,se-8,ye-8,16),F.fill(),F.save(),w&&F.setLineDash([8,5]),F.strokeStyle=w?"#90eeff":g.active&&g.alive?"#ffdb86":g.team==="heroes"?"#62c4be":"#d68265",F.lineWidth=g.active&&g.alive?3.5:2.5,F.stroke(),F.restore();let xe=g.team==="heroes"&&g.alive===!1?g.vital:null,je=!!(g.stats_hidden||g.team==="monsters"&&(g.hp===void 0||g.hp===null)&&g.hp_status),He=xe?xe.state==="dying"?"DYING":xe.state==="stable"?"STABLE":"DEAD":je?String(g.hp_status||(g.alive===!1?"Down":"Unhurt")):`${Math.max(0,g.hp)}/${g.max_hp}`;F.font=xe?"800 19px system-ui, sans-serif":je?"700 17px system-ui, sans-serif":"600 19px system-ui, sans-serif";let Oe=Math.ceil(F.measureText(He).width),tt=Math.max(76,se-34-Oe-18);F.fillStyle=w?"#d8f9ff":"#f6efe0",F.font="700 22px system-ui, -apple-system, sans-serif",F.textAlign="left";let mt=String(g.name||g.id),te=mt.length>22?`${mt.slice(0,21)}\u2026`:mt;if(F.fillText(te,16,33,tt),xe){let at=xe.state==="dying"?"#ff6a58":xe.state==="stable"?"#6fe0cd":"#a7a29a";if(F.fillStyle=at,F.font="800 19px system-ui, sans-serif",F.textAlign="right",F.fillText(He,se-15,33),xe.state==="dying"){let xt=(Rt,Lt,Ce)=>{F.beginPath(),F.arc(Rt,48,5.5,0,Math.PI*2),Lt&&(F.fillStyle=Ce,F.fill()),F.strokeStyle=Ce,F.lineWidth=2,F.stroke()};for(let Rt=0;Rt<3;Rt++)xt(24+Rt*17,Rt<(xe.saves||0),"#62d99a");for(let Rt=0;Rt<3;Rt++)xt(se-58+Rt*17,Rt<(xe.fails||0),"#ff5a4a");F.fillStyle="#d9d0c0",F.font="600 13px system-ui, sans-serif",F.textAlign="center",F.fillText("death saves",se/2,53)}else F.fillStyle="#25353a",F.beginPath(),F.roundRect(15,44,se-30,8,4),F.fill();return}let Te=je?He==="Unhurt"?"#9ad9c8":He==="Wounded"?"#f0c975":He==="Bloodied"?"#f29068":He==="Nearly down"?"#ff6b6b":"#9aa0a6":"#b9d2cd";F.fillStyle=Te,F.font=je?"700 17px system-ui, sans-serif":"600 19px system-ui, sans-serif",F.textAlign="right",F.fillText(He,se-15,33),F.fillStyle="#25353a",F.beginPath(),F.roundRect(15,44,se-30,8,4),F.fill();let ut=je?Math.max(0,Math.min(1,Number(g.hp_ratio??(g.alive===!1?0:1)))):Math.max(0,Math.min(1,g.hp/Math.max(1,g.max_hp)));if(F.fillStyle=g.team==="heroes"?ut>.4?"#4ad4b2":"#f29d52":ut>.4?"#eb7a65":"#d94e4e",ut>0&&(F.beginPath(),F.roundRect(15,44,Math.max(8,(se-30)*ut),8,4),F.fill()),w&&(F.fillStyle="#9cf4ff",F.font="700 17px system-ui, -apple-system, sans-serif",F.textAlign="center",F.fillText("Invisible \u2014 heard here",se/2,72)),T>0){F.fillStyle=w?"#9cf4ff":"#ffd966";for(let at=0;at<Math.min(4,T);at++)F.beginPath(),F.arc(se-18-at*10,13,3.2,0,Math.PI*2),F.fill()}},L,D),ee=new hi({map:z,transparent:!0,depthTest:!1,depthWrite:!1}),q=new _i(ee);return q.renderOrder=15,q.scale.set(1,D/L,1),q.position.set(0,v,0),q.userData.unitId=g.id,q.userData.baseY=v,q.userData.aspect=D/L,q}function sp(g){g&&(Se.delete(g.material.map),g.material.map.dispose(),g.material.dispose(),g.removeFromParent())}function Yg(){let g=l.clientWidth,v=l.clientHeight;if(!g||!v)return;m.updateMatrixWorld();let S=[],T=[],w=M==="minimal"?g<700?108:128:g<700?78:104,L=.5*v*m.projectionMatrix.elements[5];for(let D of Y.values()){let z=D.name;if(!z)continue;let ee=D.data;if(M==="minimal"&&ee.alive!==!1&&(H.copy(D.root.position),H.y+=D.labelY*.72,H.applyMatrix4(m.matrixWorldInverse),H.z<-.1)){let xe=Math.max(6,-.34*L/H.z);H.applyMatrix4(m.projectionMatrix),T.push({x:(H.x+1)*g/2,y:(1-H.y)*v/2,radius:xe})}if(z.visible=M!=="off"&&!(ee.alive===!1&&ee.team==="monsters"&&D.castKey)&&(M!=="minimal"||!!(ee.active||ee.id===C||ee.vital?.state==="dying"||ee.invisible_to_heroes)),!z.visible)continue;H.copy(D.root.position),H.y+=ee.alive?D.labelY:.66,H.applyMatrix4(m.matrixWorldInverse);let q=-H.z*w/L;if(q<=0){z.visible=!1;continue}z.scale.set(q,q*z.userData.aspect,1),H.applyMatrix4(m.projectionMatrix);let F=(H.x+1)*g/2,se=(1-H.y)*v/2,ye=w*z.userData.aspect/2;S.push({entry:D,sp:z,sx:F,sy:se,halfH:ye,depth:H.z})}S.sort((D,z)=>z.sy-D.sy);for(let D=0;D<S.length;D++){let z=S[D],ee=z.sy-z.halfH*(M==="minimal"?1.12:.55),q=Cn.clamp(z.sx,w/2,g-w/2);z.x=Math.abs(q-z.sx)<w*.5?q:z.sx;for(let F of T){if(Math.abs(z.x-F.x)>w/2+F.radius)continue;let se=F.y-F.radius-z.halfH-2;se<ee&&F.y>=ee-z.halfH&&se>z.sy-57&&se>(W?.top||0)+z.halfH&&(ee=se)}for(let F=0;F<D;F++){let se=S[F],ye=z.halfH+se.halfH+1;Math.abs(z.x-se.x)<w&&Math.abs(ee-se.y)<ye&&(ee=se.y-ye)}z.y=Math.max(z.sy-86,ee),H.set(z.x*2/g-1,1-z.y*2/v,z.depth).unproject(m),z.sp.position.copy(H).sub(z.entry.root.position)}}let na=new Map,xu={guiding_bolt:(g,v)=>{let S=new Ke;return S.name="mark-guiding_bolt",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#ffd75e",.9),0,.12,0).rotation.x=-Math.PI/2,Z(S,We("mark-star",()=>new pn(1)),et("#ffe27a",.95),0,1.18*(v.model?.scale||1)+.25,0,.07,.13,.07),S},bless:(g,v)=>{let S=new Ke;return S.name="mark-bless",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#ffe27a",.85),0,.12,0).rotation.x=-Math.PI/2,Z(S,We("mark-halo",()=>new Dt(.2,.02,6,28)),et("#fff0a8",.9),0,1.22*(v.model?.scale||1)+.28,0).rotation.x=-Math.PI/2,S},beacon_of_hope:(g,v)=>{let S=new Ke;return S.name="mark-beacon_of_hope",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#ffe88a",.92),0,.13,0).rotation.x=-Math.PI/2,Z(S,We("mark-halo",()=>new Dt(.22,.024,6,28)),et("#fff6bf",.95),0,1.28*(v.model?.scale||1)+.3,0).rotation.x=-Math.PI/2,S},hypnotic_pattern:(g,v)=>{let S=new Ke;return S.name="mark-hypnotic_pattern",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#d57bff",.9),0,.13,0).rotation.x=-Math.PI/2,Z(S,We("mark-star",()=>new pn(1)),et("#ff8ef5",.95),0,1.2*(v.model?.scale||1)+.28,0,.08,.11,.08),S},protection_from_energy:(g,v)=>{let S=new Ke;return S.name="mark-protection_from_energy",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#5ce1ff",.9),0,.12,0).rotation.x=-Math.PI/2,Z(S,Ut,et("#5ce1ff",.16),0,.6*(v.model?.scale||1),0,.5,.68,.5),S},wild_shape:g=>{let v=new Ke;return v.name="mark-wild_shape",g.add(v),Z(v,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#38d97c",.9),0,.11,0).rotation.x=-Math.PI/2,v},barkskin:(g,v)=>{let S=new Ke;return S.name="mark-barkskin",g.add(S),Z(S,Ut,et("#7a5b3a",.2),0,.58*(v.model?.scale||1),0,.5,.68,.5),S},shillelagh:g=>{let v=new Ke;return v.name="mark-shillelagh",g.add(v),Z(v,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#6ae67e",.8),0,.12,0).rotation.x=-Math.PI/2,v},produce_flame:(g,v)=>{let S=new Ke;return S.name="mark-produce_flame",g.add(S),Z(S,Ut,et("#ff9438",.9),.24,.82*(v.model?.scale||1),.16,.09,.12,.09),S},longstrider:g=>{let v=new Ke;return v.name="mark-longstrider",g.add(v),Z(v,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#7ee0ff",.8),0,.1,0).rotation.x=-Math.PI/2,v},protection_from_poison:g=>{let v=new Ke;return v.name="mark-protection_from_poison",g.add(v),Z(v,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#6bf0b8",.85),0,.12,0).rotation.x=-Math.PI/2,v},call_lightning:(g,v)=>{let S=new Ke;return S.name="mark-call_lightning",g.add(S),Z(S,We("mark-halo",()=>new Dt(.24,.024,6,28)),et("#a5d8ff",.92),0,1.32*(v.model?.scale||1)+.34,0).rotation.x=-Math.PI/2,S},sleep:(g,v)=>{let S=new Ke;return S.name="mark-sleep",g.add(S),Z(S,We("mark-halo",()=>new Dt(.2,.02,6,28)),et("#c4a7ff",.88),0,1.15*(v.model?.scale||1)+.25,0).rotation.x=-Math.PI/2,S},aid:g=>{let v=new Ke;return v.name="mark-aid",g.add(v),Z(v,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#8dffa8",.85),0,.12,0).rotation.x=-Math.PI/2,Z(v,ve,et("#8dffa8",.95),0,.14,0,.1,.03,.03),Z(v,ve,et("#8dffa8",.95),0,.14,0,.03,.1,.03),v},shield_of_faith:(g,v)=>{let S=new Ke;return S.name="mark-shield_of_faith",g.add(S),Z(S,Ut,et("#7fb8ff",.18),0,.62*(v.model?.scale||1),0,.52,.7,.52),S},sanctuary:(g,v)=>{let S=new Ke;return S.name="mark-sanctuary",g.add(S),Z(S,Ut,et("#f4f0ff",.2),0,.5*(v.model?.scale||1),0,.62,.8,.62),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#ffffff",.8),0,.12,0).rotation.x=-Math.PI/2,Z(S,We("mark-ward-sigil",()=>new Dt(.12,.022,6,24)),et("#e6dcff",.95),0,1.22*(v.model?.scale||1)+.42,0),Z(S,We("mark-star",()=>new pn(1)),et("#ffffff",.95),0,1.22*(v.model?.scale||1)+.42,0,.05,.05,.05),S},protection:g=>{let v=new Ke;v.name="mark-protection",g.add(v),Z(v,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#fff0b0",.95),0,.12,0).rotation.x=-Math.PI/2;for(let S=0;S<4;S++)Z(v,ve,et("#fff0b0",.8),0,.13,0,.03,.01,.9).rotation.y=S*Math.PI/4;return v},blur:(g,v)=>{let S=new Ke;S.name="mark-blur",g.add(S);for(let T of[-.16,.16])Z(S,Ut,et("#bcd8ff",.18),T,.62*(v.model?.scale||1),0,.2,.45,.2);return S},innate_sorcery:g=>{let v=new Ke;v.name="mark-innate_sorcery",g.add(v);for(let S=0;S<8;S++){let T=S/8*Math.PI*2;Z(v,In,et(S%2?"#ffb347":"#ff7a3c",.85),Math.cos(T)*.42,.3,Math.sin(T)*.42,.06,.4,.06)}return v},paralyzed:(g,v)=>{let S=new Ke;S.name="mark-paralyzed",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#ffe27a",.9),0,.12,0).rotation.x=-Math.PI/2;for(let T=0;T<4;T++){let w=T/4*Math.PI*2;Z(S,We("mark-star",()=>new pn(1)),et("#fff0a0",.95),Math.cos(w)*.3,1.15*(v.model?.scale||1)+.2,Math.sin(w)*.3,.05,.09,.03)}return S},poisoned:(g,v)=>{let S=new Ke;S.name="mark-poisoned",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#8fd36a",.85),0,.12,0).rotation.x=-Math.PI/2;for(let T=0;T<5;T++)Z(S,Ut,et(T%2?"#8fd36a":"#c7f59a",.8),Math.cos(T*2.2)*.25,.7*(v.model?.scale||1)+T*.16,Math.sin(T*2.2)*.25,.045,.045,.045);return S},frightened:(g,v)=>{let S=new Ke;S.name="mark-frightened",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#a8c8ff",.85),0,.12,0).rotation.x=-Math.PI/2;for(let T of[-.14,.14])Z(S,In,et("#d8e6ff",.9),T,1.2*(v.model?.scale||1)+.15,0,.04,.2,.04).rotation.z=Math.PI;return S},cursed:(g,v)=>{let S=new Ke;S.name="mark-cursed",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#5f8f3a",.9),0,.12,0).rotation.x=-Math.PI/2;for(let T=0;T<4;T++)Z(S,Ut,et(T%2?"#3d5c25":"#9bd16a",.75),Math.cos(T*1.6)*.3,.45*(v.model?.scale||1)+T*.2,Math.sin(T*1.6)*.3,.05,.05,.05);return S},stench:g=>{let v=new Ke;return v.name="mark-stench",g.add(v),Z(v,Ut,et("#8fb84a",.16),0,.35,0,1.15,.5,1.15),v},strength_drain:g=>{let v=new Ke;v.name="mark-strength_drain",g.add(v),Z(v,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#d24a4a",.9),0,.12,0).rotation.x=-Math.PI/2;for(let S=0;S<3;S++){let T=Z(v,In,et("#e86a6a",.95),.34,.3+S*.22,0,.07,.14,.07);T.rotation.z=Math.PI,T.name="mark-chev"}return v},slowed:(g,v)=>{let S=new Ke;S.name="mark-slowed",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#8fd8ff",.9),0,.12,0).rotation.x=-Math.PI/2;for(let T=0;T<6;T++){let w=T*Math.PI/3,L=Z(S,In,et("#c9eeff",.9),Math.cos(w)*.42,.22,Math.sin(w)*.42,.045,.3,.045);L.rotation.z=Math.cos(w)*.35,L.rotation.x=-Math.sin(w)*.35}return Z(S,We("mark-flake",()=>new pn(1)),et("#e6f7ff",.95),0,1.05*(v.model?.scale||1)+.25,0,.07,.07,.07),S},faerie_fire:(g,v)=>{let S=new Ke;S.name="mark-faerie_fire",g.add(S);let T=v.model?.scale||1;Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#cf80ff",.95),0,.12,0).rotation.x=-Math.PI/2,Z(S,Ut,et("#c478ff",.22),0,.62*T,0,.5,.72,.5);for(let w=0;w<6;w++){let L=w*Math.PI/3;Z(S,We("mark-star",()=>new pn(1)),et(w%2?"#e6a8ff":"#80f0ff",.95),Math.cos(L)*.42,(.32+w%3*.34)*T,Math.sin(L)*.42,.055,.09,.055)}return S},see_invisibility:(g,v)=>{let S=new Ke;S.name="mark-see_invisibility",g.add(S);let T=v.model?.scale||1;return Z(S,We("mark-ward-sigil",()=>new Dt(.14,.022,6,24)),et("#8cf5ff",.95),0,1.24*T+.34,0),Z(S,We("mark-star",()=>new pn(1)),et("#ffffff",.95),0,1.24*T+.34,0,.05,.05,.05),S},bardic_inspiration:(g,v)=>{let S=new Ke;S.name="mark-bardic_inspiration",g.add(S);let T=v.model?.scale||1;return Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#ffd573",.9),0,.13,0).rotation.x=-Math.PI/2,Z(S,We("mark-star",()=>new pn(1)),et("#ffe48f",.95),.24,1.18*T+.26,0,.06,.11,.06),Z(S,We("mark-star",()=>new pn(1)),et("#d49eff",.9),-.24,1.12*T+.22,0,.045,.085,.045),S},vicious_mockery:(g,v)=>{let S=new Ke;S.name="mark-vicious_mockery",g.add(S),Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#ff6ea8",.92),0,.12,0).rotation.x=-Math.PI/2;for(let T of[-.15,.15]){let w=Z(S,In,et("#ff9ec8",.92),T,1.18*(v.model?.scale||1)+.18,0,.045,.18,.045);w.rotation.z=Math.PI}return S},starry_wisp:(g,v)=>{let S=new Ke;S.name="mark-starry_wisp",g.add(S);let T=v.model?.scale||1;Z(S,We("mark-ring",()=>new Dt(.46,.028,6,36)),et("#fff3b0",.92),0,.12,0).rotation.x=-Math.PI/2;for(let w=0;w<4;w++){let L=w*Math.PI/2;Z(S,We("mark-star",()=>new pn(1)),et(w%2?"#ffffff":"#b8eeff",.95),Math.cos(L)*.36,(.55+w%2*.35)*T,Math.sin(L)*.36,.055,.095,.055)}return S}};function rp(g,v){let S=.24+v*1.38,T=g.radius*(.58+v*1.05),w=g.angle+v*g.swirl;g.sprite.position.set(Math.cos(w)*T,S,Math.sin(w)*T);let L=g.baseScale*(.68+v*1.26);g.sprite.scale.set(L,L*.92,1);let D=Math.sin(v*Math.PI);g.mat.opacity=D*g.peakOpacity}function Kg(g,v){if(v!=="will_o_wisp"&&v!=="steam_mephit")return null;let S=new Ke;S.name=`ambient-fx-${v}`;let T=[],w=(g.x*1.9+g.y*2.7+String(g.id||"").length*.7)%6.283;if(v==="will_o_wisp"){let q=new di("#6ceeff",7.5,6.2,1.5);q.position.set(0,.72,0),S.add(q);let F=(Oe,tt,mt,te,Te)=>{let ut=new hi({map:Br,color:Oe,transparent:!0,opacity:tt,blending:An,depthWrite:!1,toneMapped:!1});T.push(ut);let at=new _i(ut);return at.position.set(0,te,0),at.scale.set(mt,mt,1),at.renderOrder=Te,S.add(at),{sprite:at,mat:ut,baseScale:mt,baseOpacity:tt}},se=F("#52e6ff",.62,2.35,.66,3),ye=F("#b4fbff",.64,.96,.66,4),xe=new Jt({map:Ll,color:"#7cf2ff",transparent:!0,opacity:.78,blending:An,depthWrite:!1,toneMapped:!1});T.push(xe);let je=new Xt(Mn,xe);je.rotation.x=-Math.PI/2,je.position.set(0,.048,0),je.scale.set(2.45,2.45,1),je.castShadow=!1,je.receiveShadow=!1,je.renderOrder=1,S.add(je);let He=[];for(let Oe=0;Oe<5;Oe++){let tt=w+Oe/5*Math.PI*2,mt=.28+Oe%3*.08,te=.44+Oe%4*.14,Te=.18+Oe%2*.06,ut=new hi({map:Br,color:Oe%2?"#eaffff":"#80f3ff",transparent:!0,opacity:.88,blending:An,depthWrite:!1,toneMapped:!1});T.push(ut);let at=new _i(ut);at.position.set(Math.cos(tt)*mt,te,Math.sin(tt)*mt),at.scale.set(Te,Te,1),at.renderOrder=5,S.add(at),He.push({sprite:at,mat:ut,angle:tt,radius:mt,baseY:te,speed:.75+Oe%3*.28,baseScale:Te,bob:.07+Oe%2*.04})}return{kind:"will_o_wisp",group:S,materials:T,light:q,innerHalo:ye,outerHalo:se,groundPool:je,groundMat:xe,sparks:He,phase:w}}let L=new Jt({map:_u,color:"#eaf7fc",transparent:!0,opacity:.62,depthWrite:!1});T.push(L);let D=new Xt(Mn,L);D.rotation.x=-Math.PI/2,D.position.set(0,.05,0),D.scale.set(1.72,1.72,1),D.castShadow=!1,D.receiveShadow=!1,D.renderOrder=1,S.add(D);let z=[],ee=14;for(let q=0;q<ee;q++){let F=q%3===0?"#ffffff":q%3===1?"#def3fc":"#f4fbff",se=new hi({map:Nl,color:F,transparent:!0,opacity:.6,depthWrite:!1});se.rotation=(q*1.13+w)%6.283,T.push(se);let ye=new _i(se);ye.renderOrder=3,S.add(ye);let xe={sprite:ye,mat:se,offset:(q+.3)/ee,angle:w+q*2.399,radius:.16+q%3*.1,swirl:(q%2?1:-1)*(.95+q%3*.3),baseScale:.38+q%3*.08,peakOpacity:.68+q%2*.1,speed:.82+q%4*.14};rp(xe,xe.offset),z.push(xe)}for(let[q,F,se]of[[-.14,.58,.06],[.14,.54,-.05]]){let ye=new hi({map:Br,color:"#ffe3c4",transparent:!0,opacity:.22,blending:An,depthWrite:!1,toneMapped:!1});T.push(ye);let xe=new _i(ye);xe.position.set(q,F,se),xe.scale.set(.42,.42,1),xe.renderOrder=2,S.add(xe)}return{kind:"steam_mephit",group:S,materials:T,groundMist:D,hazeMat:L,puffs:z,phase:w}}function jg(g){let v=new Ke;v.name="invisible-shimmer";let S=[],T=(g.x*2.3+g.y*1.7+String(g.id||"").length*.9)%6.283,w=new Jt({map:yu,color:"#b4f6ff",transparent:!0,opacity:.72,blending:An,depthWrite:!1,toneMapped:!1});S.push(w);let L=new Xt(Mn,w);L.rotation.x=-Math.PI/2,L.position.set(0,.052,0),L.scale.set(1.06,1.06,1),L.castShadow=!1,L.receiveShadow=!1,L.renderOrder=2,v.add(L);let D=[],z=[[0,.56,0,.86,.32,"#c8f8ff"],[.14,.74,-.08,.54,.24,"#92ecff"],[-.14,.42,.08,.5,.22,"#e2fcff"]];for(let ee=0;ee<z.length;ee++){let[q,F,se,ye,xe,je]=z[ee],He=new hi({map:Br,color:je,transparent:!0,opacity:xe,blending:An,depthWrite:!1,toneMapped:!1});S.push(He);let Oe=new _i(He);Oe.position.set(q,F,se),Oe.scale.set(ye,ye*1.15,1),Oe.renderOrder=4,v.add(Oe),D.push({sprite:Oe,mat:He,baseX:q,baseY:F,baseZ:se,baseScale:ye,baseOpacity:xe,idx:ee})}return{group:v,materials:S,floorRing:L,floorMat:w,wisps:D,phase:T}}function $g(g,v){g.traverse(S=>{if(!S.isMesh||!S.material)return;S.userData.origCastShadow===void 0&&(S.userData.origCastShadow=S.castShadow),S.castShadow=v?!1:S.userData.origCastShadow;let T=Array.isArray(S.material)?S.material:[S.material];for(let w of T)if(v)w.userData.shimmerSaved||(w.userData.shimmerSaved={transparent:w.transparent,opacity:w.opacity,depthWrite:w.depthWrite,emissiveHex:w.emissive?w.emissive.getHex():null,emissiveIntensity:w.emissiveIntensity??0,restEmissive:w.userData.restEmissive?{...w.userData.restEmissive}:null}),w.transparent=!0,w.opacity=.16,w.depthWrite=!1,w.emissive&&(w.emissive.set("#8cecff"),w.emissiveIntensity=.55,w.userData.restEmissive={color:9235711,intensity:.55}),w.needsUpdate=!0;else if(w.userData.shimmerSaved){let L=w.userData.shimmerSaved;w.transparent=L.transparent,w.opacity=L.opacity,w.depthWrite=L.depthWrite,w.emissive&&L.emissiveHex!==null&&(w.emissive.setHex(L.emissiveHex),w.emissiveIntensity=L.emissiveIntensity),L.restEmissive?w.userData.restEmissive={...L.restEmissive}:delete w.userData.restEmissive,delete w.userData.shimmerSaved,w.needsUpdate=!0}})}function vu(g){let v=["fighter","mage","goblin","skeleton"],S=g.model?.base||g.kind,T=v.includes(S)?S:g.team==="heroes"?"fighter":"goblin",w=or(g),L=Os(g),D=new Ke;E.add(D),D.position.set(L.x,.04,L.z),D.userData.unitId=g.id,D.userData.unitKind=g.kind;let z=new Ke;D.add(z),z.rotation.y=g.team==="heroes"?-1.57:1.57;let ee=Qi(g),q=[],F=ee!=="will_o_wisp"?qn(D,Mn,Di,.002):null;F&&F.scale.set(.97*w,.97*w,1);let se=Z(D,Yt,gt(g.team==="heroes"?"#255a61":"#6e493a",.25,.65),0,.055,0,.365*w,.09,.365*w);se.userData.unitId=g.id;let ye=qn(D,gu,et(g.team==="heroes"?"#6bd4cf":"#e09a70"),.105);ye.scale.setScalar(.86*w);let xe=qn(D,ta,et("#ffdb86"),.023);xe.visible=!1;let je=qn(D,We("target-ring",()=>new ri(.49,.54,48)),et("#fa856e"),.026);je.visible=!1;let He=qn(D,We("inspect-ring",()=>new ri(.55,.585,48)),et("#b8f6ee",.8),.028);He.visible=!1,w>1&&(xe.scale.setScalar(w),je.scale.setScalar(w),He.scale.setScalar(w));let Oe={},tt=Kg(g,ee);tt&&D.add(tt.group);let mt=ee?nu(g):null;ee&&!mt&&jo(ee);let te;if(mt)z.add(mt.model),z.userData.castKey=ee,D.userData.castKey=ee,D.userData.undeadModel=ee,q.push(...mt.ownMaterials),te=mt.rig;else{let ze=En=>{let jn=gt(En,.2).clone();return q.push(jn),jn},vt=ze(g.team==="heroes"?"#43818a":"#8f5e45"),Ft=ze(T==="goblin"?"#8fb060":"#dfb48e"),Ot=ze("#c4cfcb"),Gt={right:[],left:[],blade:[],bow:[]};Z(z,rr,vt,0,.48,0,.25,.68,.22).userData.unitId=g.id,Z(z,Ut,Ft,0,.96,0,.15,.16,.14).userData.unitId=g.id,Gt.right.push(Z(z,Ut,vt,.22,.72,0,.09,.16,.09)),Gt.left.push(Z(z,Ut,vt,-.22,.72,0,.09,.16,.09)),Gt.blade.push(Z(z,ve,Ot,.32,.85,-.1,.04,.55,.08)),w>1&&z.scale.setScalar(w*.82),te=Jm(z,Gt,T)}let Te=np(g),ut=ip(g,Te);D.add(ut);let at=new Xt(We("picker",()=>new Nn(.35,.35,1.04,10)),V);at.position.y=w>1?.72:.52,w>1&&at.scale.set(w,1.25,w),at.userData.unitId=g.id,at.name="unit-picker",D.add(at);let xt=qn(D,We("down-ring",()=>new ri(.4,.47,40)),et("#ff5a4a",.85),.03);xt.visible=!1;let Rt=qn(D,We("dead-ring",()=>new ri(.3,.47,40)),gt("#16181a",0,1),.031);Rt.visible=!1;let Lt=qn(D,We("down-ring",()=>new ri(.4,.47,40)),et("#5fd6c4",.85),.03);Lt.visible=!1,w>1&&(xt.scale.setScalar(w),Rt.scale.setScalar(w),Lt.scale.setScalar(w));let Ce={root:D,body:z,rig:te,name:ut,labelY:Te,active:xe,target:je,inspect:He,picker:at,downRing:xt,deadRing:Rt,stableRing:Lt,contactShadow:F,plinth:se,plinthRing:ye,shimmerFx:null,markGroups:Oe,ownMaterials:q,ambientFx:tt,castKey:mt?ee:null,data:{...g},start:new O(L.x,.04,L.z),end:new O(L.x,.04,L.z),moveStart:0,moveEnd:0,targetYaw:z.rotation.y};return bu(Ce,g),Ce}function kl(){if(nt||Xe)return;if(U){$=!0;return}$=!1;let g=!1;for(let[v,S]of Y){let T=Qi(S.data);if(!T||S.castKey===T||!Wf(S.data))continue;let w=vu(S.data);w.root.position.copy(S.root.position),w.body.rotation.y=S.body.rotation.y,w.targetYaw=S.targetYaw,bu(w,S.data),w.target.visible=S.target.visible,ia(S),Y.set(v,w),g=!0}g&&(c.shadowMap.needsUpdate=!0,gn())}let Zg=cg(()=>kl());function bu(g,v){let S=tp(v);g.contactShadow&&g.contactShadow.scale.set(.97*S,.97*S,1),g.plinth&&g.plinth.scale.set(.365*S,.09,.365*S),g.plinthRing&&g.plinthRing.scale.setScalar(.86*S),g.active.scale.setScalar(S),g.target.scale.setScalar(S),g.inspect.scale.setScalar(S),g.downRing.scale.setScalar(S),g.deadRing.scale.setScalar(S),g.stableRing.scale.setScalar(S),g.active.visible=!!(v.active&&v.alive),g.inspect.visible=v.id===C;let T=v.alive?[...new Set([...v.marks||[],...(v.conditions||[]).filter(L=>xu[L])])]:v.dead?[]:(v.marks||[]).filter(L=>L==="sanctuary");for(let L of T)!g.markGroups[L]&&xu[L]&&(g.markGroups[L]=xu[L](g.root,v));for(let[L,D]of Object.entries(g.markGroups))D.visible=T.includes(L);if(g.markGroups.strength_drain&&g.markGroups.strength_drain.children.forEach((L,D)=>{L.name==="mark-chev"&&(L.visible=D-1<Math.min(3,Math.ceil((v.str_loss||0)/2)))}),v.alive)g.lying&&(g.rig.reset?.(),g.lying=!1),g.body.rotation.z=0,g.body.position.y=0,g.body.visible=!0,g.downRing.visible=!1,g.stableRing.visible=!1,g.deadRing.visible=!1,g.picker.visible=!0,g.picker.scale.set(S,S>1?1.35:1,S),g.picker.position.y=S>1?.88:.65;else{g.rig.isSkinned&&g.rig.death(9999)?(g.body.rotation.z=0,g.body.position.y=0):(g.body.rotation.z=-Math.PI/2,g.body.position.y=.23),g.lying=!0,g.body.visible=v.team==="heroes";let L=v.dead===!0||(v.conditions||[]).includes("dead"),D=!L&&(v.conditions||[]).includes("stable");g.downRing.visible=v.team==="heroes"&&!L&&!D,g.stableRing.visible=v.team==="heroes"&&D,g.deadRing.visible=v.team==="heroes"&&L,g.picker.visible=v.team==="heroes",g.picker.scale.set(S,.22,S),g.picker.position.y=.14}let w=qg(v);$g(g.body,w),g.contactShadow&&(g.contactShadow.visible=!w),g.plinth&&(g.plinth.visible=!w),g.plinthRing&&(g.plinthRing.visible=!w),w&&!g.shimmerFx&&(g.shimmerFx=jg(v),g.root.add(g.shimmerFx.group)),g.shimmerFx&&(g.shimmerFx.group.visible=w),g.ambientFx&&(g.ambientFx.group.visible=!!v.alive&&!w),g.data={...v},g.target.visible=!1}function ia(g){sp(g.name),g.shimmerFx&&g.shimmerFx.materials.forEach(S=>S.dispose()),g.ambientFx&&(g.ambientFx.materials.forEach(S=>S.dispose()),g.ambientFx.light?.dispose?.()),g.rig.dispose&&g.rig.dispose();let v=g.rig.model?new Set(Jg(g.rig.model)):new Set;g.ownMaterials.forEach(S=>{v.has(S)||S.dispose()}),g.root.removeFromParent()}function Jg(g){let v=[];return g.traverse(S=>{S.material&&v.push(...Array.isArray(S.material)?S.material:[S.material])}),v}function op(g,v={}){if(nt||Xe||!g?.map)return;ie=g,kt=!!v.busy,C=v.inspectedId??null,v.biome!==void 0&&v.biome!==P&&(P=v.biome,Ve=""),$&&!U&&kl(),l.classList.toggle("is-busy",kt);let S=g.map,T=S.width!==Ee||S.height!==Ue,w=JSON.stringify([P,S.name,S.width,S.height,S.tiles,S.scene,(g.objects||[]).map(({id:te,kind:Te,x:ut,y:at,width:xt,depth:Rt,destroyed:Lt})=>({id:te,kind:Te,x:ut,y:at,ow:xt,depth:Rt,destroyed:Lt}))]);w!==Ve&&(Vg(S),Ve=w),(!be||T)&&(be=!0,Gr(!1));let L=performance.now(),D=new Set;for(let te of g.units||[]){D.add(te.id);let Te=Y.get(te.id),ut=Te?.data?.wild_shape_form||null,at=te.wild_shape_form||null,xt=!!(Te&&ut!==at);if(Te&&(Te.data.kind!==te.kind||Te.data.team!==te.team))ia(Te),Y.delete(te.id),Te=null;else if(xt){let vt=Qi(te);if(vt&&jo(vt),Xg(Te.root.position.x,Te.root.position.z,!!at),vt&&Wf(te)){let Ft=Te.root.position.clone(),Ot=Te.body.rotation.y,Gt=Te.targetYaw;ia(Te),Te=vu(te),Te.root.position.copy(Ft),Te.body.rotation.y=Ot,Te.targetYaw=Gt,Te.wildShapePulseStart=L,Y.set(te.id,Te),c.shadowMap.needsUpdate=!0}else $=!0,Te.wildShapePulseStart=L}Te||(Te=vu(te),Y.set(te.id,Te));let Rt=Os(Te.data),Lt=Os(te);if(Te.data.x!==te.x||Te.data.y!==te.y||Rt.x!==Lt.x||Rt.z!==Lt.z){let vt=!v.snap&&!v.ordered&&Math.abs(Te.data.x-te.x)+Math.abs(Te.data.y-te.y)===1;Te.start.set(Rt.x,.04,Rt.z),Te.end.set(Lt.x,.04,Lt.z),Te.moveStart=L,Te.moveEnd=!p&&vt?L+300:0,Te.moveEnd?Te.root.position.copy(Te.start):Te.root.position.copy(Te.end)}let Ce=JSON.stringify([Te.data.conditions,Te.data.marks,Te.data.vital||null,Te.data.alive,!!Te.data.invisible_to_heroes,!!Te.data.stats_hidden,Te.data.hp_status||"",Te.data.hp_ratio??""]),ze=JSON.stringify([te.conditions,te.marks,te.vital||null,te.alive,!!te.invisible_to_heroes,!!te.stats_hidden,te.hp_status||"",te.hp_ratio??""]);(te.hp!==Te.data.hp||te.max_hp!==Te.data.max_hp||te.name!==Te.data.name||te.active!==Te.data.active||Ce!==ze)&&(sp(Te.name),Te.name=ip(te,Te.labelY),Te.root.add(Te.name)),bu(Te,te)}for(let[te,Te]of Y)D.has(te)||(ia(Te),Y.delete(te));let z=new Set;for(let te of Y.values())if(te.data.alive!==!1)for(let[Te,ut]of Hl(te.data))z.add(`${Te},${ut}`);for(let te of Y.values()){let Te=te.data.alive===!1&&te.data.team==="heroes"&&z.has(`${te.data.x},${te.data.y}`),ut=Te?.24:0,at=Te?-.22:0;te.body.position.x=ut,te.body.position.z=at,te.downRing.position.set(ut,.03,at),te.stableRing.position.set(ut,.03,at),te.deadRing.position.set(ut,.031,at),te.picker.position.x=ut,te.picker.position.z=at}let ee=new Set;for(let te of g.forces||[]){ee.add(te.id);let Te=na.get(te.id);if(!Te){let ut=new Ke;ut.name="spiritual-weapon",E.add(ut),Z(ut,Yt,et("#cfe8ff",.9),0,0,0,.04,.5,.04),Z(ut,ve,et("#9fd0ff",.85),0,.3,0,.26,.17,.17),Z(ut,We("force-halo",()=>new Dt(.3,.02,6,28)),et("#bfe0ff",.8),0,.15,0).rotation.x=Math.PI/2,ut.rotation.z=-.5,Te={g:ut},na.set(te.id,Te)}Te.g.position.set(te.x,1.05,te.y)}for(let[te,Te]of na)ee.has(te)||(Te.g.removeFromParent(),na.delete(te));v.ordered||Re.ingest(g,L),zr(B),we=!!v.squareOnly;let q=new Set,F=new Set,se=new Set,ye=new Set,xe=new Set;for(let te of v.selectedActions||[]){te.kind==="move"&&Number.isInteger(te.x)&&Number.isInteger(te.y)?q.add(`${te.x},${te.y}`):te.kind==="spiritual_weapon_move"&&Number.isInteger(te.x)&&Number.isInteger(te.y)?F.add(`${te.x},${te.y}`):te.square_attack&&Number.isInteger(te.x)&&Number.isInteger(te.y)?ye.add(`${te.x},${te.y}`):Number.isInteger(te.x)&&Number.isInteger(te.y)&&!te.target_id&&!(te.target_ids&&te.target_ids.length)&&!(te.cells&&te.cells.length)&&se.add(`${te.x},${te.y}`);for(let Te of te.target_ids||[])xe.add(Te);te.target_id&&xe.add(te.target_id)}for(let te of g.units||[])te.alive!==!1&&te.invisible_to_heroes&&Hl(te).some(([Te,ut])=>ye.has(`${Te},${ut}`))&&xe.add(te.id);if(g.phase==="setup"&&v.setupFigure){let te=g.setup?.roster||[],Te=te.find(xt=>xt.id===v.setupFigure),ut=or(Te),at=new Set;for(let xt of g.setup?.placements||[]){if(xt.id===v.setupFigure)continue;let Rt=te.find(Lt=>Lt.id===xt.id);for(let[Lt,Ce]of Hl(Rt,xt.x,xt.y))at.add(`${Lt},${Ce}`)}for(let xt=0;xt<S.height;xt++)for(let Rt=0;Rt<S.width;Rt++){let Lt=!0;for(let Ce=0;Ce<ut&&Lt;Ce++)for(let ze=0;ze<ut&&Lt;ze++){let vt=Rt+Ce,Ft=xt+ze;(vt>=S.width||Ft>=S.height||jt(S,vt,Ft)||at.has(`${vt},${Ft}`))&&(Lt=!1)}Lt&&q.add(`${Rt},${xt}`)}}for(let te of g.zones||[]){let Te={entangle:["#4ea854","#7ce678"],fog_cloud:["#a8c9da","#cfecf9"]}[te?.kind];if(Te)for(let ut of te.cells||[]){let[at,xt]=ut,Rt=Z(B,Mn,et(Te[0],.24),at,.046,xt,.92,.92,1);Rt.rotation.x=-Math.PI/2;let Lt=Z(B,Gi,et(Te[1],.72),at,.049,xt);Lt.rotation.x=-Math.PI/2}}let je=(te,Te,ut,at=.13,xt=.55)=>{for(let Rt of te){let[Lt,Ce]=Rt.split(",").map(Number),ze=Z(B,Mn,et(Te,kt?at*.5:at),Lt,.058,Ce,.84,.84,1);ze.rotation.x=-Math.PI/2,ze.castShadow=!1;let vt=Z(B,Gi,et(ut,kt?xt*.4:xt),Lt,.061,Ce);vt.rotation.x=-Math.PI/2,vt.castShadow=!1}},He=(te,Te,ut,at,xt)=>{if(!te.size)return;let Rt=[...te].map(vt=>vt.split(",").map(Number)),Lt=new bn(Mn,et(Te,kt?at*.5:at),Rt.length);Rt.forEach(([vt,Ft],Ot)=>{le.position.set(vt,.056,Ft),le.rotation.set(-Math.PI/2,0,0),le.scale.set(1,1,1),le.updateMatrix(),Lt.setMatrixAt(Ot,le.matrix)}),Lt.castShadow=!1,Lt.receiveShadow=!1,B.add(Lt);let Ce=[];for(let[vt,Ft]of Rt)for(let[Ot,Gt]of[[1,0],[-1,0],[0,1],[0,-1]])te.has(`${vt+Ot},${Ft+Gt}`)||Ce.push([vt+Ot*.47,Ft+Gt*.47,Ot!==0]);let ze=new bn(Mn,et(ut,kt?xt*.45:xt),Ce.length);Ce.forEach(([vt,Ft,Ot],Gt)=>{le.position.set(vt,.06,Ft),le.rotation.set(-Math.PI/2,0,0),le.scale.set(Ot?.05:1,Ot?1:.05,1),le.updateMatrix(),ze.setMatrixAt(Gt,le.matrix)}),ze.castShadow=!1,ze.receiveShadow=!1,B.add(ze)};He(q,"#59d8c3","#9af5e4",.12,.85),He(F,"#7cc4ff","#bfe4ff",.12,.85),je(se,"#7f3ff2","#ffd978",.48,.98),je(ye,"#f08668","#f5a182",.08,.46);for(let te of xe){let Te=Y.get(te);Te&&(Te.target.visible=!0)}let Oe=v.previewColor||(v.previewFriendlyFire?"#ff4a38":"#ff7a3d"),tt=Number.isFinite(v.previewOpacity)?v.previewOpacity:.42,mt=v.previewRim||"";for(let te of v.previewCells||[]){let[Te,ut]=te,at=Z(B,Mn,et(Oe,kt?tt*.35:tt),Te,.066,ut,.9,.9,1);if(at.rotation.x=-Math.PI/2,at.castShadow=!1,mt){let xt=Z(B,Gi,et(mt,kt?.32:.78),Te,.069,ut);xt.rotation.x=-Math.PI/2,xt.castShadow=!1}}for(let te of g.objects||[])if(!te.destroyed){if(xe.has(te.id)||v.inspectedId===te.id){let Te=Z(B,Mn,et(xe.has(te.id)?"#fa856e":"#b8f6ee",.38),te.x+((te.width||1)-1)/2,.07,te.y+((te.depth||1)-1)/2,te.width||1,te.depth||1,1);Te.rotation.x=-Math.PI/2,Te.castShadow=!1}R.traverse(Te=>{Te.userData.objectId===te.id&&Te.userData.mapProp&&(Te.userData.objectState={...te})})}c.shadowMap.needsUpdate=!0,gn()}function Qg(g){let v=Array.isArray(g.effects)?g.effects.map(S=>({...S})):[];if(g.opportunity){let S=Y.get(g.source_id),T=v.find(w=>w.source_id===g.source_id);S&&T&&v.unshift({id:9e5+(Number(g.id)||0)*10,type:"attack",style:"touch",variant:"opportunity",outcome:"hit",amount:0,text:"OPPORTUNITY",source_id:g.source_id,target_id:g.source_id,source:{x:S.data.x,y:S.data.y},target:{x:S.data.x,y:S.data.y}})}return v}function Mu(){return{position:{x:m.position.x,y:m.position.y,z:m.position.z},target:{x:y.target.x,y:y.target.y,z:y.target.z},azimuth:y.getAzimuthalAngle()}}function Ti(g,v,S=500,T=null,w={}){if(!(nt||Xe)){if(p||S<=0){pe=null;let L=w.next?.length?w.next[w.next.length-1]:null;L&&(g=L.pos,v=L.target),y.target.copy(v),m.position.copy(g),y.update(),gn();return}pe={t0:performance.now()+(w.delay||0),dur:S,fromPos:m.position.clone(),toPos:g.clone(),fromTarget:y.target.clone(),toTarget:v.clone(),orbitArc:T,ease:w.ease||"out",next:w.next?[...w.next]:[]},gn()}}function Bl(g,v=null,S=.48){let T=v?v.x0:-.75,w=v?v.x1:Ee-.25,L=v?v.z0:-.75,D=v?v.z1:Ue-.25,z=!v&&!b,ee=new O((T+w)/2,z?0:S,(L+D)/2),q=g.clone().normalize(),F=[];for(let je of[T,w])for(let He of[L,D])for(let Oe of z?[0,.5]:[-.85,1.45])F.push(new O(je,Oe,He));if(!v)for(let je of ie?.units||[]){let He=tp(je),Oe=Os(je),tt=.55*He;for(let mt of[-tt,tt])F.push(new O(Oe.x+mt,1.62+.4*(He-1),Oe.z))}b&&!v&&(F.push(new O(ee.x,4.65,-4.8)),ee.y=1.25);let se=z||m.aspect<.85?.94:.88,ye=Vl(q,ee,F,v?5.6:7.2,v?.9:se);return y.maxDistance=Math.max(36,ye*1.55),m.far=Math.max(120,ye*3.4),m.updateProjectionMatrix(),{pos:q.clone().multiplyScalar(ye).add(ee),target:ee,distance:ye}}function Gr(g=!0){if(nt||Xe)return;lt="tactical",Le=null,m.aspect<.85?b?ae.set(.14,.9,1.24).normalize():Ee>Ue?ae.set(1.05,1.45,.12).normalize():ae.set(.12,1.45,1.05).normalize():b?ae.set(.39,.56,1.32).normalize():ae.set(.45,1.08,1.17).normalize();let{pos:v,target:S}=Bl(ae);g&&be?Ti(v,S,480):(pe=null,y.target.copy(S),m.position.copy(v),y.update(),y.saveState(),gn())}function Su(g,v=null){if(nt||Xe)return;let S=m.position.clone().sub(y.target),T=Math.atan2(S.x,S.z)||Math.atan2(.54,1.13);if(lt=g==="cinematic"?"heroic":g==="action"?"skirmish":g,Le=null,g==="heroic"||g==="cinematic"){let z=ie?.units||[],ee=v&&z.find(q=>q.id===v)||C&&z.find(q=>q.id===C)||z.find(q=>q.id===ie?.turn_id&&q.alive!==!1)||z.find(q=>q.alive!==!1)||z[0];if(ee){let q=Os(ee),F=z.filter(mt=>mt.alive!==!1&&mt.team!==ee.team),se=ee.team==="heroes"?1:-1,ye=0;if(F.length){let mt=F.reduce((xt,Rt)=>{let Lt=Os(Rt),Ce=(Lt.x-q.x)**2+(Lt.z-q.z)**2;return Ce<xt.d?{f:Rt,d:Ce}:xt},{f:F[0],d:1/0}).f,te=Os(mt),Te=te.x-q.x,ut=te.z-q.z,at=Math.hypot(Te,ut)||1;se=Te/at,ye=ut/at}let xe=new O(Cn.clamp(q.x+se*.75,0,Ee-1),.74,Cn.clamp(q.z+ye*.75,0,Ue-1)),je=-ye*.52,He=se*.52,Oe=new O(-se*.88+je,.44,-ye*.88+He).normalize(),tt=xe.clone().addScaledVector(Oe,4.45);Ti(tt,xe,560)}else{let q=(Ee-1)/2,F=(Ue-1)/2,se=new O(q,.55,F),ye=new O(Math.sin(T)*.92,.36,Math.cos(T)*.92).normalize();Ti(se.clone().addScaledVector(ye,8.2),se,540)}return}if(g==="skirmish"||g==="action"){let z=(ie?.units||[]).filter(ee=>ee.alive!==!1);if(z.length){let ee=z.flatMap(xe=>Hl(xe)),q={x0:Math.max(-.7,Math.min(...ee.map(([xe])=>xe))-1.8),x1:Math.min(Ee-.3,Math.max(...ee.map(([xe])=>xe))+1.8),z0:Math.max(-.7,Math.min(...ee.map(([,xe])=>xe))-1.8),z1:Math.min(Ue-.3,Math.max(...ee.map(([,xe])=>xe))+1.8)},F=new O(Math.sin(T)*.82,.72,Math.cos(T)*.82).normalize(),{pos:se,target:ye}=Bl(F,q,.52);Ti(se,ye,500);return}}if(g==="reverse"){ap(Math.PI,480);return}let w=Math.hypot(.54,1.13);ae.set(Math.sin(T)*w,.92,Math.cos(T)*w).normalize();let{pos:L,target:D}=Bl(ae);Ti(L,D,500)}function ap(g,v=400){if(nt||Xe)return;let S=pe?pe.toTarget.clone():y.target.clone(),T=pe?pe.toPos.clone():m.position.clone(),w=T.clone().sub(S),L=Math.max(.5,Math.hypot(w.x,w.z)),D=Math.atan2(w.x,w.z),z=D+g,ee=new O(S.x+Math.sin(z)*L,T.y,S.z+Math.cos(z)*L);Ti(ee,S,v,{radius:L,y:T.y,a0:D,a1:z})}function e_(g,v=!1){if(nt||Xe)return;let S=(ie?.units||[]).find(F=>F.id===g);if(!S)return;if(v){Su("heroic",g);return}let T=m.position.clone().sub(y.target),w=T.length(),L=T.y/Math.max(.1,w)>.92?new O(.54,.82,1.13).normalize():T.normalize(),D=Math.min(Math.max(w,5.8),9.2),z=Os(S),ee=new O(z.x,.58,z.z),q=ee.clone().addScaledVector(L,D);Ti(q,ee,460)}function zl(){pe=null,Le=null,ie&&(Me=!0)}function sa(){let g=m.position.clone().sub(y.target),v=Math.atan2(g.x,g.z),S=Math.hypot(.54,1.13);return new O(Math.sin(v)*S,.92,Math.cos(v)*S).normalize()}function Eu(g=1){let v=Math.max(1,l.clientWidth),S=Math.max(1,l.clientHeight),T=W||{top:0,bottom:S,left:0,right:v},w=2*T.left/v-1,L=2*T.right/v-1,D=1-2*T.bottom/S,z=1-2*T.top/S,ee=(w+L)/2,q=(D+z)/2;return w=ee+(w-ee)*g,L=ee+(L-ee)*g,D=q+(D-q)*g,z=q+(z-q)*g,{x0:w,x1:L,y0:D,y1:z}}let Vr=new Hn,Wr=new O;function Gl(g,v,S){for(let T of v)if(Wr.copy(T).project(g),Wr.z>=1||Wr.x<S.x0||Wr.x>S.x1||Wr.y<S.y0||Wr.y>S.y1)return!1;return!0}function Vl(g,v,S,T=5.6,w=.88){let L=Eu(w);Vr.copy(m);let D=q=>{Vr.position.copy(v).addScaledVector(g,q),Vr.lookAt(v),Vr.updateMatrixWorld(!0)},z=T,ee=T;for(let q=0;q<12&&(D(ee),!Gl(Vr,S,L));q++)z=ee,ee*=1.6;if(ee===T)return T;for(let q=0;q<22;q++){let F=(z+ee)/2;D(F),Gl(Vr,S,L)?ee=F:z=F}return ee}function t_(g){if(nt||Xe)return;let v=Math.max(1,l.clientWidth),S=Math.max(1,l.clientHeight),T=g&&g.bottom-g.top>80&&g.right-g.left>80?{top:Math.max(0,g.top),bottom:Math.min(S,g.bottom),left:Math.max(0,g.left),right:Math.min(v,g.right)}:null;((L,D)=>!L&&!D||L&&D&&["top","bottom","left","right"].every(z=>Math.abs(L[z]-D[z])<24))(T,W)||(W=T,lp())}function lp(){let g=Math.max(1,l.clientWidth),v=Math.max(1,l.clientHeight);if(!W){m.clearViewOffset(),m.updateProjectionMatrix(),gn();return}let S=(W.left+W.right)/2-g/2,T=(W.top+W.bottom)/2-v/2,w=1+2*Math.max(Math.abs(S)/g,Math.abs(T)/v);m.setViewOffset(w*g,w*v,(w-1)*g/2-S,(w-1)*v/2-T,g,v),m.updateProjectionMatrix(),gn()}function n_(){let g=[];for(let v of[-.75,Ee-.25])for(let S of[-.75,Ue-.25])for(let T of[-.85,1.45])g.push(new O(v,T,S));for(let v of ie?.units||[])v.alive!==!1&&g.push(new O(v.x,1.62,v.y));return g}function Tu(g){let v=sa(),S=Bl(v);if(!g)return S;let T=n_(),w=new O(g.x,.48,g.z);for(let L of[.9,.7,.5,.3]){let D=S.target.clone().lerp(w,L),z=Vl(v,D,T,7.2);if(z<=S.distance*1.2)return{target:D,distance:z,pos:D.clone().addScaledVector(v,z)}}return S}function Wl(g,v=.58){let S=Y.get(g);return S?new O(S.root.position.x,v,S.root.position.z):null}function i_(g,v=.8){return m.updateMatrixWorld(),Gl(m,g,Eu(v))}function wu(){return j&&!Me&&!nt&&!Xe&&!!ie}function s_(g,{player:v=!1}={}){if(!j||nt||Xe||!ie)return!1;let S=Wl(g,.55);if(!S)return!1;if(Me=!1,Le=null,lt==="heroic")return Su("heroic",g),!0;let T=Tu(S);if(v&&!p){let w=sa(),L=m.position.distanceTo(y.target),D=Cn.clamp(T.distance*.72,6.2,Math.max(6.2,L));Ti(S.clone().addScaledVector(w,D),S,650,null,{ease:"inout",next:[{pos:T.pos,target:T.target,dur:1100,hold:300}]})}else Ti(T.pos,T.target,800,null,{ease:"inout"});return Pt={kind:"turn",id:g,at:performance.now()},!0}function r_(g){if(!wu())return;let v=g.action,S=(v.moves||[]).find(D=>D.path?.length>1)?.source_id,T=m.position.clone().sub(y.target);if(S){let D=ce&&!p&&lt!=="heroic"&&S===v.source_id;pe=null;let z=T.length();if(D){let ee=Wl(S),q=[];if(ee)for(let F of[-2.2,2.2])for(let se of[-2.2,2.2])for(let ye of[0,1.7])q.push(new O(ee.x+F,ye,ee.z+se));z=Math.min(T.length(),ee?Vl(sa(),ee,q,6.2,.9):7.4)}Le={id:S,zoom:D,dir:D?sa():T.clone().normalize(),dist:z,last:null},Pt={kind:"move",id:S,at:performance.now()};return}let w=[...new Set((g.events||[]).map(D=>D.target_id).filter(D=>D&&D!==v.source_id))],L=[v.source_id,...w].map(D=>Wl(D,.9)).filter(Boolean);if(!(!L.length||lt==="heroic")){if(ce&&!p&&w.length){let D=new Sn().setFromPoints(L).expandByScalar(1.3),z=D.getCenter(new O);z.y=.6;let ee=[];for(let se of[D.min.x,D.max.x])for(let ye of[D.min.z,D.max.z])ee.push(new O(se,0,ye),new O(se,1.7,ye));let q=sa(),F=Vl(q,z,ee,6.4,.8);Ti(z.clone().addScaledVector(q,F),z,480,null,{ease:"inout"}),g.zoomed=!0,Pt={kind:"attack",id:v.source_id,at:performance.now()}}else if(!i_(L)){let D=Tu(L[0]);Ti(D.pos,D.target,600,null,{ease:"inout"})}}}function o_(g){let v=!!(Le&&Le.zoom||g.zoomed),S=Le?.id||g.action.source_id;if(Le=null,$e={at:Math.round(performance.now()),zoomed:v,active:wu()},!wu()||!v)return;let T=g.newlyDead.size>0||(g.events||[]).some(L=>L.crit),w=Tu(Wl(S)||y.target);Ti(w.pos,w.target,950,null,{ease:"inout",delay:T?900:380})}function a_(g){let v=Y.get(Le.id);if(!v)return Le=null,!1;let S=Le.last===null?.016:Math.min(1,(g-Le.last)/1e3);Le.last=g;let T=1-Math.exp(-S/.22),w=new O(v.root.position.x,.58,v.root.position.z);if(Le.zoom)return y.target.lerp(w,T),m.position.lerp(w.clone().addScaledVector(Le.dir,Le.dist),T),!0;if(m.updateMatrixWorld(),!Gl(m,[w],Eu(.62))){let L=w.clone().sub(y.target);L.y=0,L.multiplyScalar(T*1.6),y.target.add(L),m.position.add(L)}return!0}function l_(g){j=!!g,j||(Le=null)}function c_(g){ce=!!g}function h_(){return{autoCam:j,actionZoom:ce,manualHold:Me,preset:lt,tracking:Le?.id||null,tween:!!pe,playing:!!U,actor:U?.action?.source_id||null,last:Pt,ended:$e}}function Au(){for(;I.children.length;)I.remove(I.children[0]);for(;St.length;)St.pop().dispose();Fe&&(Fe=null,gn())}function u_({hoverCell:g=null,pathCells:v=null,pathColor:S="#6af7df",pathDotColor:T="#a8fff0",arcFrom:w=null,arcTo:L=null,arcColor:D="#ffd478",areaCells:z=null,areaColor:ee="#ff7a3d"}={}){if(!(nt||Xe)){if(Au(),g&&Number.isInteger(g.x)&&Number.isInteger(g.y)){Fe={x:g.x,y:g.y};let q=Z(I,We("hover-bracket",()=>{let F=new Er;F.moveTo(-.47,-.47),F.lineTo(.47,-.47),F.lineTo(.47,.47),F.lineTo(-.47,.47),F.closePath();let se=new Ys;return se.moveTo(-.42,-.42),se.lineTo(-.42,.42),se.lineTo(.42,.42),se.lineTo(.42,-.42),se.closePath(),F.holes.push(se),new Ro(F)}),et(g.color||"#ffe194",.92),g.x,.068,g.y);q.rotation.x=-Math.PI/2,q.castShadow=!1}if(Array.isArray(z)&&z.length)for(let[q,F]of z){let se=Z(I,Mn,et(ee,.36),q,.067,F,.88,.88,1);se.rotation.x=-Math.PI/2,se.castShadow=!1}if(Array.isArray(v)&&v.length>=2){let q=v.map(([xe,je])=>new O(xe,.11,je)),F=new wo(q,!1,"catmullrom",.15),se=new Co(F,Math.max(8,v.length*6),.042,8,!1);St.push(se);let ye=new Xt(se,et(S,.88));I.add(ye);for(let xe=1;xe<v.length;xe++){let[je,He]=v[xe],Oe=Z(I,Yt,et(T,.92),je,.1,He,.11,.03,.11);Oe.castShadow=!1}}if(w&&L){let q=new O(w.x,1.02,w.y),F=new O(L.x,.86,L.y),se=q.distanceTo(F),ye=q.clone().lerp(F,.5);ye.y+=Math.min(2.6,.65+se*.24);let xe=new Sr(q,ye,F),je=new Co(xe,28,.036,8,!1);St.push(je),I.add(new Xt(je,et(D,.86)));let He=qn(I,ta,et(D,.95),.075);He.position.x=L.x,He.position.z=L.y,He.scale.setScalar(1.08)}gn()}}function d_(g){nt||Xe||b===(g==="study")||(b=g==="study",ft.setStudy(b),c.shadowMap.needsUpdate=!0,ie&&!U&&lt==="tactical"&&Gr(!p))}function f_(g){let v=g==="auto"?null:g;P!==v&&(P=v,ie&&(Ve="",op(ie,{snap:!0,ordered:!0,inspectedId:C})))}function p_(g){x=!!g&&!p,x&&gn()}function m_(g){M=g,gn()}function cp(g,v,S){return m.updateMatrixWorld(),H.set(g,v,S).project(m),{x:(H.x+1)*l.clientWidth/2,y:(1-H.y)*l.clientHeight/2,visible:H.z>-1&&H.z<1&&Math.abs(H.x)<=1&&Math.abs(H.y)<=1}}function g_(g,v){return cp(g,.055,v)}function __(g){let v=Y.get(g);return v?cp(v.root.position.x,.65,v.root.position.z):null}function ra(){if(nt||Xe)return;let g=Math.max(1,s.clientWidth),v=Math.max(1,s.clientHeight);c.setPixelRatio(Math.min(window.devicePixelRatio||1,d)),c.setSize(g,v,!1),ft.setSize(g,v);let S=g/v,T=fe;fe=S,m.aspect=S,m.updateProjectionMatrix(),W&&lp(),!be&&ie?(be=!0,Gr(!1)):ie&&(Math.abs(Math.log(S/T))>.25||S<.85!=T<.85)?Gr(!1):gn()}function hp(){nt||Xe||(y.target.x=Cn.clamp(y.target.x,-1,Ee),y.target.z=Cn.clamp(y.target.z,-1,Ue),y.target.y=Cn.clamp(y.target.y,0,1.5),n?.(Mu()),gn())}let Hs=0,Fs=!1;function y_(g){let v=!!g;v!==Fs&&(Fs=v,Re.setHidden(document.hidden||Fs),Fs?(cancelAnimationFrame(rt),rt=0,clearTimeout(Hs),Hs=0,ar()):!nt&&!Xe&&!document.hidden&&gn())}function gn(){!rt&&!nt&&!Xe&&!document.hidden&&!Fs&&(rt=requestAnimationFrame(S_))}function ar(){let g=U;U=null,Le=null;for(let v of Y.values())v.data.alive&&v.rig.reset();Re.clear(),E_(),g?.resolve(!1),$&&kl()}function x_(g,v={}){if(nt||Xe||document.hidden)return Promise.resolve(!1);U&&ar();let S=Qg(g);return p?(Re.play(S,performance.now()),v.impact?.(),Promise.resolve(!0)):new Promise(T=>{let w=S.filter(ye=>Number.isFinite(ye.source?.x)&&Number.isFinite(ye.source?.y)&&Number.isFinite(ye.target?.x)&&Number.isFinite(ye.target?.y)),L=w.find(ye=>ye.source_id===g.source_id&&ye.style!=="touch")||w[0]||null,D=L?.style||null,z=g.kind==="dash"||(g.moves||[]).some(ye=>ye.path.length>=6),ee=z?200:320,q=S.some(ye=>ye.style==="teleport"),F=(g.moves||[]).reduce((ye,xe)=>ye+Math.max(0,xe.path.length-1),0),se=new Set;for(let ye of g.after?.units||[])(g.before?.units||[]).find(je=>je.id===ye.id)?.alive&&!ye.alive&&se.add(ye.id);U={action:g,events:S,primary:L,callbacks:v,resolve:T,style:D,stepMs:ee,isDash:z,newlyDead:se,teleports:q,start:null,impacted:!1,duration:D?Qm(D):F?F*ee:220},r_(U),gn()})}function v_(g){let v=U;if(!v)return!1;if(v.start===null){v.start=g;let D=Y.get(v.action.source_id),z=v.primary;if(D&&z){D.moveEnd>0&&(D.root.position.copy(D.end),D.moveEnd=0);let ee=z.target.x-z.source.x,q=z.target.y-z.source.y;(ee||q)&&(D.body.rotation.y=Math.atan2(-ee,-q),D.targetYaw=D.body.rotation.y),D.rig.pose(v.style,lf,v.action.kind),D.root.updateWorldMatrix(!0,!0);let F=new O;(v.style==="arrow"?D.rig.bow:v.style==="dreadful_glare"&&D.rig.head||D.rig.right).getWorldPosition(F),Re.play(v.events,g,{releaseAt:lf,impactAt:jh(v.style)},F.toArray())}else v.events.length&&Re.play(v.events,g,{releaseAt:80,impactAt:220})}let S=g-v.start,T=Y.get(v.action.source_id);T&&v.style&&T.rig.pose(v.style,S,v.action.kind);let w=S;for(let D of v.teleports?[]:v.action.moves||[]){let z=Y.get(D.source_id),ee=D.path,q=Math.max(0,ee.length-1)*v.stepMs;if(z&&ee.length&&w>=0){let F=Math.min(ee.length-1,Math.floor(w/v.stepMs)),se=Math.min(ee.length-1,F+1),ye=F===se?0:w%v.stepMs/v.stepMs,[xe,je]=ee[F],[He,Oe]=ee[se];if(z.root.position.set(xe+(He-xe)*ye,.04,je+(Oe-je)*ye),He!==xe||Oe!==je){let tt=Math.atan2(xe-He,je-Oe);z.body.rotation.y=qS(z.body.rotation.y,tt,.36),z.targetYaw=tt}w<=q?z.rig.walk?.(w,v.isDash):z.rig.idle?.(g),v.lastStep!==`${D.source_id}:${F}`&&(v.lastStep=`${D.source_id}:${F}`,Wg(xe,je),v.callbacks.step?.(D.source_id,xe,je))}w-=q}let L=v.style?jh(v.style):v.duration;for(let D of v.events)if(D.outcome==="hit"&&D.amount>0&&D.target_id!==v.action.source_id){let z=Y.get(D.target_id);z&&S>=L&&(v.newlyDead.has(D.target_id)?(z.body.visible=!0,z.rig.death?.(S-L)):z.lying?z.rig.death?.(9999):z.rig.hit?.(S-L))}if(!v.impacted&&S>=L){v.impacted=!0,v.callbacks.impact?.();for(let D of v.newlyDead){let z=Y.get(D);z&&z.rig.isSkinned&&(z.body.visible=!0)}}if(c.shadowMap.needsUpdate=!0,S>=v.duration){for(let[D,z]of Y)z.data.alive?z.rig.reset():z.data.team!=="heroes"?z.body.visible=!1:z.rig.death?.(9999);return U=null,o_(v),v.resolve(!0),$&&kl(),!1}return!0}function up(g,v,S){let T=S<.99;for(let w of g){w.userData.origSide===void 0&&(w.userData.origSide=w.side);let L=T?Fi:w.userData.origSide,D=w.transparent!==T||w.side!==L;w.transparent=T,w.opacity=S,w.depthWrite=!T,w.side=L,D&&(w.needsUpdate=!0)}for(let w of v)w.renderOrder=T?2:0}function b_(){if(!st.length)return!1;let g=[];for(let S of Y.values())if(S.data.alive!==!1){let T=S.root.position.x,w=S.root.position.z;g.push([T,.5,w],[T,1.02,w])}else S.data.team==="heroes"&&g.push([S.root.position.x,.25,S.root.position.z]);he&&g.push([he.x,.45,he.y]),Fe&&g.push([Fe.x,.45,Fe.y]);let v=!1;for(let S of st){let T=!1,w=!1,L=S.x,D=.03+1.66*S.scale,z=S.y,ee=.03+.88*S.scale,q=.9*S.scale,F=.74*S.scale,se=.52*S.scale,ye=.76*S.scale;for(let[He,Oe,tt]of g){Ye.set(He-m.position.x,Oe-m.position.y,tt-m.position.z);let mt=Ye.length();if(mt<.25)continue;Ye.divideScalar(mt),ot.set(L-m.position.x,D-m.position.y,z-m.position.z);let te=ot.dot(Ye);if(te>.35&&te<mt-.12){Qe.copy(m.position).addScaledVector(Ye,te);let ut=Qe.x-L,at=Qe.z-z,xt=Qe.y-D;(ut*ut+at*at)/(q*q)+xt*xt/(F*F)<=1&&(T=!0)}ot.set(L-m.position.x,ee-m.position.y,z-m.position.z);let Te=ot.dot(Ye);if(Te>.35&&Te<mt-.12){Qe.copy(m.position).addScaledVector(Ye,Te);let ut=Qe.x-L,at=Qe.z-z,xt=Qe.y-ee;ut*ut+at*at<=se*se&&Math.abs(xt)<=ye&&(w=!0)}if(T&&w)break}let xe=T||w?.21:1,je=w?.24:T?.48:1;if(!S.occlusionInit||p)S.canopyOpacity=xe,S.trunkOpacity=je,S.occlusionInit=!0;else{let He=xe-S.canopyOpacity,Oe=je-S.trunkOpacity;Math.abs(He)>.015?(S.canopyOpacity+=He*.28,v=!0):S.canopyOpacity=xe,Math.abs(Oe)>.015?(S.trunkOpacity+=Oe*.28,v=!0):S.trunkOpacity=je}up(S.canopyMaterials,S.canopyMeshes,S.canopyOpacity),up(S.trunkMaterials,S.trunkMeshes,S.trunkOpacity)}return v}function M_(g){for(let v of Y.values()){let S=v.shimmerFx;if(S&&S.group.visible){let w=Math.sin(g*.0038+S.phase);S.floorRing.rotation.z=g*45e-5;let L=1.04+w*.05;S.floorRing.scale.set(L,L,1),S.floorMat.opacity=.62+w*.14;for(let D of S.wisps){let z=g*.0024+S.phase+D.idx*2.1;D.sprite.position.set(D.baseX+Math.sin(z)*.05,D.baseY+Math.cos(z*1.2)*.05,D.baseZ+Math.cos(z)*.05),D.mat.opacity=D.baseOpacity*(.78+.28*Math.sin(z*1.5))}}let T=v.ambientFx;if(!(!T||!T.group.visible)){if(T.kind==="will_o_wisp"){let w=Math.sin(g*.0048+T.phase)*.12+Math.cos(g*.0091+T.phase*1.4)*.06;T.light.intensity=7.5*(1+w*.9);let L=T.innerHalo.baseScale*(1+w*.6);T.innerHalo.sprite.scale.set(L,L,1),T.innerHalo.mat.opacity=Math.min(1,T.innerHalo.baseOpacity*(.94+w*.5));let D=T.outerHalo.baseScale*(1+w*.8);T.outerHalo.sprite.scale.set(D,D,1),T.outerHalo.mat.opacity=T.outerHalo.baseOpacity*(.92+w*.6);let z=2.45*(1+w*.35);T.groundPool.scale.set(z,z,1),T.groundMat.opacity=.76*(.92+w*.5);for(let ee of T.sparks){let q=ee.angle+g*.0014*ee.speed,F=ee.baseY+Math.sin(g*.0036*ee.speed+ee.angle)*ee.bob;ee.sprite.position.set(Math.cos(q)*ee.radius,F,Math.sin(q)*ee.radius);let se=ee.baseScale*(.85+.25*Math.sin(g*.006+ee.angle));ee.sprite.scale.set(se,se,1)}}else if(T.kind==="steam_mephit"){let w=Math.sin(g*.0022+T.phase)*.06;T.groundMist.scale.set(1.72+w,1.72-w*.7,1);for(let L of T.puffs){let D=(L.offset+g*38e-5*L.speed)%1;rp(L,D)}}}}}function S_(g){if(rt=0,nt||Xe||document.hidden||Fs)return;let v=!1;if(pe&&g<pe.t0)pe.fromPos.copy(m.position),pe.fromTarget.copy(y.target),v=!0;else if(pe){let T=Cn.clamp((g-pe.t0)/Math.max(1,pe.dur),0,1),w=pe.ease==="inout"?T<.5?4*T**3:1-(-2*T+2)**3/2:1-Math.pow(1-T,3);if(y.target.lerpVectors(pe.fromTarget,pe.toTarget,w),pe.orbitArc){let L=pe.orbitArc.a0+(pe.orbitArc.a1-pe.orbitArc.a0)*w;m.position.set(y.target.x+Math.sin(L)*pe.orbitArc.radius,pe.orbitArc.y,y.target.z+Math.cos(L)*pe.orbitArc.radius)}else m.position.lerpVectors(pe.fromPos,pe.toPos,w);if(T>=1){let L=pe.next.shift();if(L){let D=pe.next;Ti(L.pos,L.target,L.dur,null,{ease:"inout",delay:L.hold||0,next:D}),v=!0}else pe=null}else v=!0}else Le&&(v=a_(g)||v);y.update(),v=v_(g)||v;let S=!1;for(let T of Y.values())if(T.moveEnd>0){S=!0;let w=T.moveEnd===T.moveStart?1:Cn.clamp((g-T.moveStart)/(T.moveEnd-T.moveStart),0,1),L=w*w*(3-2*w);T.root.position.lerpVectors(T.start,T.end,L),T.rig.walk?.(g-T.moveStart,!1),w>=1?(T.moveEnd=0,T.rig.reset()):v=!0}else if(x&&!U&&T.data.alive&&T.rig.isSkinned){let w=(T.data.conditions||[]).includes("dodge");T.rig.idle(g,w)}if((x||U)&&ge.length)for(let T of ge){let w=Math.sin(g*.011+T.phase)*.14+Math.cos(g*.023+T.phase*1.7)*.08;T.flame.scale.y=T.baseScaleY*(1+w),T.flame.rotation.z=Math.sin(g*.008+T.phase)*.14,T.light&&(T.light.intensity=T.baseIntensity*(1+w*.55))}for(let T=Ne.length-1;T>=0;T--){let w=Ne[T],L=(g-w.born)/420;L>=1?(w.mesh.removeFromParent(),w.mat.dispose(),Ne.splice(T,1)):(w.mesh.position.y=.08+L*.18,w.mesh.scale.setScalar(.06+L*.1),w.mat.opacity=.42*(1-L),v=!0)}for(let T=Ze.length-1;T>=0;T--){let w=Ze[T],L=(g-w.born)/w.duration;if(L>=1){w.ring.removeFromParent(),w.ringMat.dispose();for(let D of w.leaves)D.mesh.removeFromParent(),D.mat.dispose();Ze.splice(T,1)}else{let D=.65+L*1.45;w.ring.scale.set(D,D,1),w.ring.position.y=.08+L*.28,w.ringMat.opacity=.9*(1-L);for(let z of w.leaves){let ee=z.angle+L*Math.PI*2.4,q=z.radius*(1+L*.55);z.mesh.position.set(w.x+Math.cos(ee)*q,.16+L*1.35+z.phase*.4,w.z+Math.sin(ee)*q),z.mesh.rotation.y=ee*1.5,z.mesh.rotation.z=L*Math.PI*2,z.mat.opacity=.92*(1-L*L)}v=!0}}for(let T of Y.values())if(T.wildShapePulseStart){let w=(g-T.wildShapePulseStart)/450;if(w>=1)T.body.scale.setScalar(1),T.wildShapePulseStart=0;else{let L=w<.45?.72+w/.45*.4:1.12-(w-.45)/.55*.12;T.body.scale.setScalar(L),v=!0}}if(x||U){for(let T of na.values())T.g.position.y=1.05+Math.sin(g*.004)*.06,T.g.rotation.y=g*.0018;for(let T of dt){let w=g*.001*T.speed+T.phase,L=(T.yOffset+g*18e-5*T.speed)%2.15;T.mesh.position.y=.16+L,T.mesh.position.x=T.baseX+Math.sin(w)*.24,T.mesh.position.z=T.baseZ+Math.cos(w*.85)*.24;let D=Math.sin(L/2.15*Math.PI);T.mat.opacity=.12+D*.42}Q&&Vi(g),M_(g)}v=Re.tick(g,m,l.clientHeight)||v,v=b_()||v,Yg(),S&&(c.shadowMap.needsUpdate=!0),ft.render(p?0:g),!Nt&&ie&&(Nt=!0,i?.(Mu())),v?gn():x&&(clearTimeout(Hs),Hs=setTimeout(gn,KS))}function dp(){let g=[];for(let v of Y.values())v.picker.visible&&v.root.visible&&g.push(v.picker);return g}function fp(g){let v=g.filter(w=>w.object.userData.unitId!=null);if(!v.length)return null;let S=v[0],T=Y.get(S.object.userData.unitId);if(T&&T.data.alive===!1){let w=v.find(L=>{let D=Y.get(L.object.userData.unitId);return D&&D.data.alive!==!1&&D.data.x===T.data.x&&D.data.y===T.data.y});if(w)return w}return S}function pp(g){if(yt.add(g.pointerId),yt.size!==1){Je=null,zl();return}Je=g.isPrimary&&g.button===0?{id:g.pointerId,x:g.clientX,y:g.clientY,time:performance.now(),dragged:!1}:null,g.button!==0&&zl()}function Xl(g,v){(he?g!==null&&he.x===g&&he.y===v:g===null)||(he=g===null?null:{x:g,y:v},st.length&&gn())}function mp(g){if(Je?.id===g.pointerId&&Math.hypot(g.clientX-Je.x,g.clientY-Je.y)>5&&(Je.dragged=!0,zl()),yt.size||!t||!ie||nt||Xe)return;let v=l.getBoundingClientRect();if(g.clientX<v.left||g.clientX>v.right||g.clientY<v.top||g.clientY>v.bottom)return;Pe.set((g.clientX-v.left)/v.width*2-1,1-(g.clientY-v.top)/v.height*2),m.updateMatrixWorld(),f.updateMatrixWorld(!0),ne.setFromCamera(Pe,m);let S=we?null:fp(ne.intersectObjects(dp(),!1));if(S){let T=Y.get(S.object.userData.unitId);if(T){Xl(T.data.x,T.data.y);let w=`u:${T.data.id}:${g.clientX>>2}:${g.clientY>>2}`;w!==ue&&(ue=w,t({x:T.data.x,y:T.data.y,unitId:T.data.id,clientX:g.clientX,clientY:g.clientY}));return}}if(ne.ray.intersectPlane(Be,ke)){let T=Math.floor(ke.x+.5),w=Math.floor(ke.z+.5);if(T>=0&&w>=0&&T<Ee&&w<Ue){Xl(T,w);let L=(ie.units||[]).find(ee=>Fl(ee,T,w)&&ee.alive!==!1)||(ie.units||[]).find(ee=>Fl(ee,T,w)&&ee.team==="heroes"),D=(ie.objects||[]).find(ee=>!ee.destroyed&&sf(ee,T,w)),z=`c:${T}:${w}:${L?.id||D?.id||""}:${g.clientX>>2}:${g.clientY>>2}`;z!==ue&&(ue=z,t({x:T,y:w,unitId:L?.id||D?.id||null,clientX:g.clientX,clientY:g.clientY}));return}}Xl(null,null),ue!=="none"&&(ue="none",t(null))}function gp(){Xl(null,null),ue!=="none"&&(ue="none",t?.(null))}function _p(){zl()}function yp(g){yt.delete(g.pointerId);let v=Je;if(Je=null,!v||v.id!==g.pointerId||v.dragged||yt.size||kt||!ie||nt||Xe||Math.hypot(g.clientX-v.x,g.clientY-v.y)>6||performance.now()-v.time>700)return;let S=l.getBoundingClientRect();if(g.clientX<S.left||g.clientX>S.right||g.clientY<S.top||g.clientY>S.bottom)return;Pe.set((g.clientX-S.left)/S.width*2-1,1-(g.clientY-S.top)/S.height*2),m.updateMatrixWorld(),f.updateMatrixWorld(!0),ne.setFromCamera(Pe,m);let T=we?[]:ne.intersectObjects(dp(),!1),w=fp(T);if(w){let F=Y.get(w.object.userData.unitId);if(F){e?.(F.data.x,F.data.y,F.data.id);return}}let L=ne.intersectObject(R,!0).find(F=>F.object.userData.objectId!=null&&F.object.parent?.visible!==!1);if(L){let F=(ie.objects||[]).find(se=>se.id===L.object.userData.objectId&&!se.destroyed);if(F){e?.(F.x,F.y,F.id);return}}if(!ne.ray.intersectPlane(Be,ke))return;let D=Math.floor(ke.x+.5),z=Math.floor(ke.z+.5);if(D<0||z<0||D>=Ee||z>=Ue)return;let ee=(ie.units||[]).find(F=>Fl(F,D,z)&&F.alive!==!1)||(ie.units||[]).find(F=>Fl(F,D,z)&&F.team==="heroes"),q=(ie.objects||[]).find(F=>!F.destroyed&&sf(F,D,z));e?.(D,z,ee?.id||q?.id)}function xp(g){yt.delete(g.pointerId),Je=null}function vp(g){g?.preventDefault(),!(Xe||nt)&&(Xe=!0,cancelAnimationFrame(rt),clearTimeout(Hs),rt=0,ar(),Re.dispose(),y.enabled=!1,s.dataset.renderer="unavailable",l.dataset.renderer="unavailable",r?.("The WebGL context was lost.",{lost:!0}))}function E_(){for(let g of Y.values())g.moveEnd&&(g.root.position.copy(g.end),g.moveEnd=0);c.shadowMap.needsUpdate=!0}function bp(g){p=g.matches,p&&(x=!1,ds()),Re.setReducedMotion(p),p&&ar(),gn()}function Mp(){Re.setHidden(document.hidden||Fs),document.hidden||Fs?(cancelAnimationFrame(rt),rt=0,clearTimeout(Hs),Hs=0,ar()):gn()}y.addEventListener("change",hp),l.addEventListener("pointerdown",pp,{capture:!0}),l.addEventListener("pointermove",mp,{capture:!0}),l.addEventListener("pointerleave",gp),l.addEventListener("wheel",_p,{passive:!0}),window.addEventListener("pointerup",yp),window.addEventListener("pointercancel",xp),l.addEventListener("webglcontextlost",vp),_?.addEventListener?.("change",bp),document.addEventListener("visibilitychange",Mp);let Sp=typeof ResizeObserver=="function"?new ResizeObserver(ra):null;Sp?.observe(s),window.addEventListener("resize",ra);function T_(){if(!nt){nt=!0,cancelAnimationFrame(rt),clearTimeout(Hs),Sp?.disconnect(),Zg(),ar(),Au(),Re.dispose(),y.removeEventListener("change",hp),y.dispose(),l.removeEventListener("pointerdown",pp,{capture:!0}),l.removeEventListener("pointermove",mp,{capture:!0}),l.removeEventListener("pointerleave",gp),l.removeEventListener("wheel",_p),window.removeEventListener("pointerup",yp),window.removeEventListener("pointercancel",xp),l.removeEventListener("webglcontextlost",vp),window.removeEventListener("resize",ra),document.removeEventListener("visibilitychange",Mp),_?.removeEventListener?.("change",bp);for(let g of Ne)g.mesh.removeFromParent(),g.mat.dispose();Ne.length=0;for(let g of Ze){g.ring.removeFromParent(),g.ringMat.dispose();for(let v of g.leaves)v.mesh.removeFromParent(),v.mat.dispose()}Ze.length=0,ds(),Ul();for(let g of Y.values())ia(g);Y.clear(),re.forEach(g=>g.dispose()),K.forEach(g=>g.dispose()),Se.forEach(g=>g.dispose()),R.traverse(g=>{g.isInstancedMesh&&g.dispose()}),zr(B),Ge.dispose(),ft.dispose(),f.traverse(g=>{g.isLight&&g.dispose()}),f.clear(),c.dispose(),c.forceContextLoss(),l.remove(),(s.dataset.renderer==="webgl"||s.dataset.renderer==="unavailable")&&delete s.dataset.renderer}}return ra(),Gr(!1),{update:op,playAction:x_,playEffects:g=>Re.play(g,performance.now()),cancelPlayback:ar,resetCamera:Gr,setCameraPreset:Su,orbitBy:ap,focusUnit:e_,directTurn:s_,setAutoCamera:l_,setActionZoom:c_,getDirectorState:h_,setSafeArea:t_,setTacticalPreview:u_,clearHoverPreview:Au,setBiome:f_,getActiveTheme:()=>De,setIdleLoop:p_,setLabelMode:m_,setSuspended:y_,setSetting:d_,getSetting:()=>b?"study":"landscape",resize:ra,dispose:T_,getCameraState:Mu,getAssetState:tu,getEffectState:Re.getState,projectCell:g_,projectUnit:__,renderer:c,canvas:l,scene:f,camera:m,controls:y}}return I_($S);})();
