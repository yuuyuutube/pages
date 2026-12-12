var ld=1,Hc=2,Hn=3,pi=0,It=1,ho=2;var cd=1,Rn=2;var Pi=100;var Ul=204,Dl=205;var hd=0,Jp=1,$p=2,ui=0,Kp=1,Qp=2,em=3,Gc=4,tm=5,nm=6;var ud=300,xr=301,Mr=302,Nl=303,Ol=304,uo=306,Fl=1e3,Vn=1001,Bl=1002,Nt=1003,Uh=1004;var Jo=1005;var kt=1006,im=1007;var Pa=1008;var Wn=1009;var Vc=1012,dd=1013,li=1014,ci=1015,fs=1016,pd=1017,md=1018,Ui=1020;var xn=1023;var Di=1026,Sr=1027,fd=1028,gd=1029;var vd=1031,_d=1033,$o=33776,Ko=33777,Qo=33778,el=33779,Dh=35840,Nh=35841,Oh=35842,Fh=35843,yd=36196,Bh=37492,zh=37496,kh=37808,Hh=37809,Gh=37810,Vh=37811,Wh=37812,Xh=37813,jh=37814,qh=37815,Yh=37816,Zh=37817,Jh=37818,$h=37819,Kh=37820,Qh=37821,tl=36492,eu=36494,tu=36495;var nu=36284,iu=36285,ru=36286;var La=2300,Ia=2301,nl=2302,su=2400,au=2401,ou=2402;var xd=3e3,Ni=3001;var Md=3201;var Mn="",$e="srgb",Xn="srgb-linear",Wc="display-p3",po="display-p3-linear",Ua="linear",et="srgb",Da="rec709",Na="p3";var Ji=7680;var zl=35044,mo=35048;var lu="300 es",kl=1035,br=2e3,Oa=2001,mi=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){if(this._listeners===void 0)return!1;let n=this._listeners;return n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){if(this._listeners===void 0)return;let n=this._listeners[e];if(n!==void 0){let r=n.indexOf(t);r!==-1&&n.splice(r,1)}}dispatchEvent(e){if(this._listeners===void 0)return;let t=this._listeners[e.type];if(t!==void 0){e.target=this;let n=t.slice(0);for(let r=0,s=n.length;r<s;r++)n[r].call(this,e);e.target=null}}},Pt=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"],cu=1234567,vr=Math.PI/180,Er=180/Math.PI;function bn(){let i=4294967295*Math.random()|0,e=4294967295*Math.random()|0,t=4294967295*Math.random()|0,n=4294967295*Math.random()|0;return(Pt[255&i]+Pt[i>>8&255]+Pt[i>>16&255]+Pt[i>>24&255]+"-"+Pt[255&e]+Pt[e>>8&255]+"-"+Pt[e>>16&15|64]+Pt[e>>24&255]+"-"+Pt[63&t|128]+Pt[t>>8&255]+"-"+Pt[t>>16&255]+Pt[t>>24&255]+Pt[255&n]+Pt[n>>8&255]+Pt[n>>16&255]+Pt[n>>24&255]).toLowerCase()}function Tt(i,e,t){return Math.max(e,Math.min(t,i))}function Hl(i,e){return(i%e+e)%e}function cs(i,e,t){return(1-t)*i+t*e}function Gl(i){return(i&i-1)==0&&i!==0}function Fa(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Sn(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function qe(i,e){switch(e.constructor){case Float32Array:return i;case Uint32Array:return Math.round(4294967295*i);case Uint16Array:return Math.round(65535*i);case Uint8Array:return Math.round(255*i);case Int32Array:return Math.round(2147483647*i);case Int16Array:return Math.round(32767*i);case Int8Array:return Math.round(127*i);default:throw new Error("Invalid component type.")}}var Ps={DEG2RAD:vr,RAD2DEG:Er,generateUUID:bn,clamp:Tt,euclideanModulo:Hl,mapLinear:function(i,e,t,n,r){return n+(i-e)*(r-n)/(t-e)},inverseLerp:function(i,e,t){return i!==e?(t-i)/(e-i):0},lerp:cs,damp:function(i,e,t,n){return cs(i,e,1-Math.exp(-t*n))},pingpong:function(i,e=1){return e-Math.abs(Hl(i,2*e)-e)},smoothstep:function(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e))*i*(3-2*i)},smootherstep:function(i,e,t){return i<=e?0:i>=t?1:(i=(i-e)/(t-e))*i*i*(i*(6*i-15)+10)},randInt:function(i,e){return i+Math.floor(Math.random()*(e-i+1))},randFloat:function(i,e){return i+Math.random()*(e-i)},randFloatSpread:function(i){return i*(.5-Math.random())},seededRandom:function(i){i!==void 0&&(cu=i);let e=cu+=1831565813;return e=Math.imul(e^e>>>15,1|e),e^=e+Math.imul(e^e>>>7,61|e),((e^e>>>14)>>>0)/4294967296},degToRad:function(i){return i*vr},radToDeg:function(i){return i*Er},isPowerOfTwo:Gl,ceilPowerOfTwo:function(i){return Math.pow(2,Math.ceil(Math.log(i)/Math.LN2))},floorPowerOfTwo:Fa,setQuaternionFromProperEuler:function(i,e,t,n,r){let s=Math.cos,a=Math.sin,o=s(t/2),l=a(t/2),c=s((e+n)/2),h=a((e+n)/2),p=s((e-n)/2),u=a((e-n)/2),d=s((n-e)/2),v=a((n-e)/2);switch(r){case"XYX":i.set(o*h,l*p,l*u,o*c);break;case"YZY":i.set(l*u,o*h,l*p,o*c);break;case"ZXZ":i.set(l*p,l*u,o*h,o*c);break;case"XZX":i.set(o*h,l*v,l*d,o*c);break;case"YXY":i.set(l*d,o*h,l*v,o*c);break;case"ZYZ":i.set(l*v,l*d,o*h,o*c);break;default:console.warn("THREE.MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: "+r)}},normalize:qe,denormalize:Sn},ae=class i{constructor(e=0,t=0){i.prototype.isVector2=!0,this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Tt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),s=this.x-e.x,a=this.y-e.y;return this.x=s*n-a*r+e.x,this.y=s*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Le=class i{constructor(e,t,n,r,s,a,o,l,c){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,a,o,l,c)}set(e,t,n,r,s,a,o,l,c){let h=this.elements;return h[0]=e,h[1]=r,h[2]=o,h[3]=t,h[4]=s,h[5]=l,h[6]=n,h[7]=a,h[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,s=this.elements,a=n[0],o=n[3],l=n[6],c=n[1],h=n[4],p=n[7],u=n[2],d=n[5],v=n[8],y=r[0],m=r[3],_=r[6],f=r[1],g=r[4],x=r[7],b=r[2],M=r[5],S=r[8];return s[0]=a*y+o*f+l*b,s[3]=a*m+o*g+l*M,s[6]=a*_+o*x+l*S,s[1]=c*y+h*f+p*b,s[4]=c*m+h*g+p*M,s[7]=c*_+h*x+p*S,s[2]=u*y+d*f+v*b,s[5]=u*m+d*g+v*M,s[8]=u*_+d*x+v*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8];return t*a*h-t*o*c-n*s*h+n*o*l+r*s*c-r*a*l}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],p=h*a-o*c,u=o*l-h*s,d=c*s-a*l,v=t*p+n*u+r*d;if(v===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/v;return e[0]=p*y,e[1]=(r*c-h*n)*y,e[2]=(o*n-r*a)*y,e[3]=u*y,e[4]=(h*t-r*l)*y,e[5]=(r*s-o*t)*y,e[6]=d*y,e[7]=(n*l-c*t)*y,e[8]=(a*t-n*s)*y,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,s,a,o){let l=Math.cos(s),c=Math.sin(s);return this.set(n*l,n*c,-n*(l*a+c*o)+a+e,-r*c,r*l,-r*(-c*a+l*o)+o+t,0,0,1),this}scale(e,t){return this.premultiply(il.makeScale(e,t)),this}rotate(e){return this.premultiply(il.makeRotation(-e)),this}translate(e,t){return this.premultiply(il.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<9;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},il=new Le;function Sd(i){for(let e=i.length-1;e>=0;--e)if(i[e]>=65535)return!0;return!1}function Ba(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function rm(){let i=Ba("canvas");return i.style.display="block",i}var hu={};function hs(i){i in hu||(hu[i]=!0,console.warn(i))}var uu=new Le().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),du=new Le().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Js={[Xn]:{transfer:Ua,primaries:Da,toReference:i=>i,fromReference:i=>i},[$e]:{transfer:et,primaries:Da,toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[po]:{transfer:Ua,primaries:Na,toReference:i=>i.applyMatrix3(du),fromReference:i=>i.applyMatrix3(uu)},[Wc]:{transfer:et,primaries:Na,toReference:i=>i.convertSRGBToLinear().applyMatrix3(du),fromReference:i=>i.applyMatrix3(uu).convertLinearToSRGB()}},sm=new Set([Xn,po]),Ye={enabled:!0,_workingColorSpace:Xn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!sm.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,e,t){if(this.enabled===!1||e===t||!e||!t)return i;let n=Js[e].toReference;return(0,Js[t].fromReference)(n(i))},fromWorkingColorSpace:function(i,e){return this.convert(i,this._workingColorSpace,e)},toWorkingColorSpace:function(i,e){return this.convert(i,e,this._workingColorSpace)},getPrimaries:function(i){return Js[i].primaries},getTransfer:function(i){return i===Mn?Ua:Js[i].transfer}};function _r(i){return i<.04045?.0773993808*i:Math.pow(.9478672986*i+.0521327014,2.4)}function rl(i){return i<.0031308?12.92*i:1.055*Math.pow(i,.41666)-.055}var $i,za=class{static getDataURL(e){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>"u")return e.src;let t;if(e instanceof HTMLCanvasElement)t=e;else{$i===void 0&&($i=Ba("canvas")),$i.width=e.width,$i.height=e.height;let n=$i.getContext("2d");e instanceof ImageData?n.putImageData(e,0,0):n.drawImage(e,0,0,e.width,e.height),t=$i}return t.width>2048||t.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",e),t.toDataURL("image/jpeg",.6)):t.toDataURL("image/png")}static sRGBToLinear(e){if(typeof HTMLImageElement<"u"&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&e instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&e instanceof ImageBitmap){let t=Ba("canvas");t.width=e.width,t.height=e.height;let n=t.getContext("2d");n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),s=r.data;for(let a=0;a<s.length;a++)s[a]=255*_r(s[a]/255);return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let n=0;n<t.length;n++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[n]=Math.floor(255*_r(t[n]/255)):t[n]=_r(t[n]);return{data:t,width:e.width,height:e.height}}return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),e}},am=0,ka=class{constructor(e=null){this.isSource=!0,Object.defineProperty(this,"id",{value:am++}),this.uuid=bn(),this.data=e,this.version=0}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:""},r=this.data;if(r!==null){let s;if(Array.isArray(r)){s=[];for(let a=0,o=r.length;a<o;a++)r[a].isDataTexture?s.push(sl(r[a].image)):s.push(sl(r[a]))}else s=sl(r);n.url=s}return t||(e.images[this.uuid]=n),n}};function sl(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?za.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var om=0,jt=class i extends mi{constructor(e=i.DEFAULT_IMAGE,t=i.DEFAULT_MAPPING,n=1001,r=1001,s=1006,a=1008,o=1023,l=1009,c=i.DEFAULT_ANISOTROPY,h=""){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:om++}),this.uuid=bn(),this.name="",this.source=new ka(e),this.mipmaps=[],this.mapping=t,this.channel=0,this.wrapS=n,this.wrapT=r,this.magFilter=s,this.minFilter=a,this.anisotropy=c,this.format=o,this.internalFormat=null,this.type=l,this.offset=new ae(0,0),this.repeat=new ae(1,1),this.center=new ae(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Le,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,typeof h=="string"?this.colorSpace=h:(hs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=h===Ni?$e:Mn),this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.needsPMREMUpdate=!1}get image(){return this.source.data}set image(e=null){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}toJSON(e){let t=e===void 0||typeof e=="string";if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(e){if(this.mapping!==ud)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case Fl:e.x=e.x-Math.floor(e.x);break;case Vn:e.x=e.x<0?0:1;break;case Bl:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x=e.x-Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case Fl:e.y=e.y-Math.floor(e.y);break;case Vn:e.y=e.y<0?0:1;break;case Bl:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y=e.y-Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}get encoding(){return hs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace===$e?Ni:xd}set encoding(e){hs("THREE.Texture: Property .encoding has been replaced by .colorSpace."),this.colorSpace=e===Ni?$e:Mn}};jt.DEFAULT_IMAGE=null,jt.DEFAULT_MAPPING=ud,jt.DEFAULT_ANISOTROPY=1;var Ke=class i{constructor(e=0,t=0,n=0,r=1){i.prototype.isVector4=!0,this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w!==void 0?e.w:1,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,s=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*s,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*s,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*s,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*s,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,s,l=e.elements,c=l[0],h=l[4],p=l[8],u=l[1],d=l[5],v=l[9],y=l[2],m=l[6],_=l[10];if(Math.abs(h-u)<.01&&Math.abs(p-y)<.01&&Math.abs(v-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(p+y)<.1&&Math.abs(v+m)<.1&&Math.abs(c+d+_-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let g=(c+1)/2,x=(d+1)/2,b=(_+1)/2,M=(h+u)/4,S=(p+y)/4,I=(v+m)/4;return g>x&&g>b?g<.01?(n=0,r=.707106781,s=.707106781):(n=Math.sqrt(g),r=M/n,s=S/n):x>b?x<.01?(n=.707106781,r=0,s=.707106781):(r=Math.sqrt(x),n=M/r,s=I/r):b<.01?(n=.707106781,r=.707106781,s=0):(s=Math.sqrt(b),n=S/s,r=I/s),this.set(n,r,s,t),this}let f=Math.sqrt((m-v)*(m-v)+(p-y)*(p-y)+(u-h)*(u-h));return Math.abs(f)<.001&&(f=1),this.x=(m-v)/f,this.y=(p-y)/f,this.z=(u-h)/f,this.w=Math.acos((c+d+_-1)/2),this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this.w=Math.max(e.w,Math.min(t.w,this.w)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this.w=Math.max(e,Math.min(t,this.w)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Vl=class extends mi{constructor(e=1,t=1,n={}){super(),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=1,this.scissor=new Ke(0,0,e,t),this.scissorTest=!1,this.viewport=new Ke(0,0,e,t);let r={width:e,height:t,depth:1};n.encoding!==void 0&&(hs("THREE.WebGLRenderTarget: option.encoding has been replaced by option.colorSpace."),n.colorSpace=n.encoding===Ni?$e:Mn),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:kt,depthBuffer:!0,stencilBuffer:!1,depthTexture:null,samples:0},n),this.texture=new jt(r,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.flipY=!1,this.texture.generateMipmaps=n.generateMipmaps,this.texture.internalFormat=n.internalFormat,this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}setSize(e,t,n=1){this.width===e&&this.height===t&&this.depth===n||(this.width=e,this.height=t,this.depth=n,this.texture.image.width=e,this.texture.image.height=t,this.texture.image.depth=n,this.dispose()),this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.texture=e.texture.clone(),this.texture.isRenderTargetTexture=!0;let t=Object.assign({},e.texture.image);return this.texture.source=new ka(t),this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,e.depthTexture!==null&&(this.depthTexture=e.depthTexture.clone()),this.samples=e.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},jn=class extends Vl{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},Ha=class extends jt{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Nt,this.minFilter=Nt,this.wrapR=Vn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Wl=class extends jt{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=Nt,this.minFilter=Nt,this.wrapR=Vn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var En=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,s,a,o){let l=n[r+0],c=n[r+1],h=n[r+2],p=n[r+3],u=s[a+0],d=s[a+1],v=s[a+2],y=s[a+3];if(o===0)return e[t+0]=l,e[t+1]=c,e[t+2]=h,void(e[t+3]=p);if(o===1)return e[t+0]=u,e[t+1]=d,e[t+2]=v,void(e[t+3]=y);if(p!==y||l!==u||c!==d||h!==v){let m=1-o,_=l*u+c*d+h*v+p*y,f=_>=0?1:-1,g=1-_*_;if(g>Number.EPSILON){let b=Math.sqrt(g),M=Math.atan2(b,_*f);m=Math.sin(m*M)/b,o=Math.sin(o*M)/b}let x=o*f;if(l=l*m+u*x,c=c*m+d*x,h=h*m+v*x,p=p*m+y*x,m===1-o){let b=1/Math.sqrt(l*l+c*c+h*h+p*p);l*=b,c*=b,h*=b,p*=b}}e[t]=l,e[t+1]=c,e[t+2]=h,e[t+3]=p}static multiplyQuaternionsFlat(e,t,n,r,s,a){let o=n[r],l=n[r+1],c=n[r+2],h=n[r+3],p=s[a],u=s[a+1],d=s[a+2],v=s[a+3];return e[t]=o*v+h*p+l*d-c*u,e[t+1]=l*v+h*u+c*p-o*d,e[t+2]=c*v+h*d+o*u-l*p,e[t+3]=h*v-o*p-l*u-c*d,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,s=e._z,a=e._order,o=Math.cos,l=Math.sin,c=o(n/2),h=o(r/2),p=o(s/2),u=l(n/2),d=l(r/2),v=l(s/2);switch(a){case"XYZ":this._x=u*h*p+c*d*v,this._y=c*d*p-u*h*v,this._z=c*h*v+u*d*p,this._w=c*h*p-u*d*v;break;case"YXZ":this._x=u*h*p+c*d*v,this._y=c*d*p-u*h*v,this._z=c*h*v-u*d*p,this._w=c*h*p+u*d*v;break;case"ZXY":this._x=u*h*p-c*d*v,this._y=c*d*p+u*h*v,this._z=c*h*v+u*d*p,this._w=c*h*p-u*d*v;break;case"ZYX":this._x=u*h*p-c*d*v,this._y=c*d*p+u*h*v,this._z=c*h*v-u*d*p,this._w=c*h*p+u*d*v;break;case"YZX":this._x=u*h*p+c*d*v,this._y=c*d*p+u*h*v,this._z=c*h*v-u*d*p,this._w=c*h*p-u*d*v;break;case"XZY":this._x=u*h*p-c*d*v,this._y=c*d*p-u*h*v,this._z=c*h*v+u*d*p,this._w=c*h*p+u*d*v;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],s=t[8],a=t[1],o=t[5],l=t[9],c=t[2],h=t[6],p=t[10],u=n+o+p;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-l)*d,this._y=(s-c)*d,this._z=(a-r)*d}else if(n>o&&n>p){let d=2*Math.sqrt(1+n-o-p);this._w=(h-l)/d,this._x=.25*d,this._y=(r+a)/d,this._z=(s+c)/d}else if(o>p){let d=2*Math.sqrt(1+o-n-p);this._w=(s-c)/d,this._x=(r+a)/d,this._y=.25*d,this._z=(l+h)/d}else{let d=2*Math.sqrt(1+p-n-o);this._w=(a-r)/d,this._x=(s+c)/d,this._y=(l+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<Number.EPSILON?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(Tt(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x=this._x*e,this._y=this._y*e,this._z=this._z*e,this._w=this._w*e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,s=e._z,a=e._w,o=t._x,l=t._y,c=t._z,h=t._w;return this._x=n*h+a*o+r*c-s*l,this._y=r*h+a*l+s*o-n*c,this._z=s*h+a*c+n*l-r*o,this._w=a*h-n*o-r*l-s*c,this._onChangeCallback(),this}slerp(e,t){if(t===0)return this;if(t===1)return this.copy(e);let n=this._x,r=this._y,s=this._z,a=this._w,o=a*e._w+n*e._x+r*e._y+s*e._z;if(o<0?(this._w=-e._w,this._x=-e._x,this._y=-e._y,this._z=-e._z,o=-o):this.copy(e),o>=1)return this._w=a,this._x=n,this._y=r,this._z=s,this;let l=1-o*o;if(l<=Number.EPSILON){let d=1-t;return this._w=d*a+t*this._w,this._x=d*n+t*this._x,this._y=d*r+t*this._y,this._z=d*s+t*this._z,this.normalize(),this}let c=Math.sqrt(l),h=Math.atan2(c,o),p=Math.sin((1-t)*h)/c,u=Math.sin(t*h)/c;return this._w=a*p+this._w*u,this._x=n*p+this._x*u,this._y=r*p+this._y*u,this._z=s*p+this._z*u,this._onChangeCallback(),this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=Math.random(),t=Math.sqrt(1-e),n=Math.sqrt(e),r=2*Math.PI*Math.random(),s=2*Math.PI*Math.random();return this.set(t*Math.cos(r),n*Math.sin(s),n*Math.cos(s),t*Math.sin(r))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},A=class i{constructor(e=0,t=0,n=0){i.prototype.isVector3=!0,this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw new Error("index is out of range: "+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(pu.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(pu.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[3]*n+s[6]*r,this.y=s[1]*t+s[4]*n+s[7]*r,this.z=s[2]*t+s[5]*n+s[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,s=e.elements,a=1/(s[3]*t+s[7]*n+s[11]*r+s[15]);return this.x=(s[0]*t+s[4]*n+s[8]*r+s[12])*a,this.y=(s[1]*t+s[5]*n+s[9]*r+s[13])*a,this.z=(s[2]*t+s[6]*n+s[10]*r+s[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,s=e.x,a=e.y,o=e.z,l=e.w,c=2*(a*r-o*n),h=2*(o*t-s*r),p=2*(s*n-a*t);return this.x=t+l*c+a*p-o*h,this.y=n+l*h+o*c-s*p,this.z=r+l*p+s*h-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,s=e.elements;return this.x=s[0]*t+s[4]*n+s[8]*r,this.y=s[1]*t+s[5]*n+s[9]*r,this.z=s[2]*t+s[6]*n+s[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=Math.max(e.x,Math.min(t.x,this.x)),this.y=Math.max(e.y,Math.min(t.y,this.y)),this.z=Math.max(e.z,Math.min(t.z,this.z)),this}clampScalar(e,t){return this.x=Math.max(e,Math.min(t,this.x)),this.y=Math.max(e,Math.min(t,this.y)),this.z=Math.max(e,Math.min(t,this.z)),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(e,Math.min(t,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,s=e.z,a=t.x,o=t.y,l=t.z;return this.x=r*l-s*o,this.y=s*a-n*l,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return al.copy(this).projectOnVector(e),this.sub(al)}reflect(e){return this.sub(al.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(Tt(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,4*t)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,3*t)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=2*(Math.random()-.5),t=Math.random()*Math.PI*2,n=Math.sqrt(1-e**2);return this.x=n*Math.cos(t),this.y=n*Math.sin(t),this.z=e,this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},al=new A,pu=new En,Tn=class{constructor(e=new A(1/0,1/0,1/0),t=new A(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(ln.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(ln.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=ln.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let s=n.getAttribute("position");if(t===!0&&s!==void 0&&e.isInstancedMesh!==!0)for(let a=0,o=s.count;a<o;a++)e.isMesh===!0?e.getVertexPosition(a,ln):ln.fromBufferAttribute(s,a),ln.applyMatrix4(e.matrixWorld),this.expandByPoint(ln);else e.boundingBox!==void 0?(e.boundingBox===null&&e.computeBoundingBox(),$s.copy(e.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),$s.copy(n.boundingBox)),$s.applyMatrix4(e.matrixWorld),this.union($s)}let r=e.children;for(let s=0,a=r.length;s<a;s++)this.expandByObject(r[s],t);return this}containsPoint(e){return!(e.x<this.min.x||e.x>this.max.x||e.y<this.min.y||e.y>this.max.y||e.z<this.min.z||e.z>this.max.z)}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return!(e.max.x<this.min.x||e.min.x>this.max.x||e.max.y<this.min.y||e.min.y>this.max.y||e.max.z<this.min.z||e.min.z>this.max.z)}intersectsSphere(e){return this.clampPoint(e.center,ln),ln.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(es),Ks.subVectors(this.max,es),Ki.subVectors(e.a,es),Qi.subVectors(e.b,es),er.subVectors(e.c,es),ii.subVectors(Qi,Ki),ri.subVectors(er,Qi),Ti.subVectors(Ki,er);let t=[0,-ii.z,ii.y,0,-ri.z,ri.y,0,-Ti.z,Ti.y,ii.z,0,-ii.x,ri.z,0,-ri.x,Ti.z,0,-Ti.x,-ii.y,ii.x,0,-ri.y,ri.x,0,-Ti.y,Ti.x,0];return!!ol(t,Ki,Qi,er,Ks)&&(t=[1,0,0,0,1,0,0,0,1],!!ol(t,Ki,Qi,er,Ks)&&(Qs.crossVectors(ii,ri),t=[Qs.x,Qs.y,Qs.z],ol(t,Ki,Qi,er,Ks)))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,ln).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=.5*this.getSize(ln).length()),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(On[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),On[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),On[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),On[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),On[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),On[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),On[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),On[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(On)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}},On=[new A,new A,new A,new A,new A,new A,new A,new A],ln=new A,$s=new Tn,Ki=new A,Qi=new A,er=new A,ii=new A,ri=new A,Ti=new A,es=new A,Ks=new A,Qs=new A,wi=new A;function ol(i,e,t,n,r){for(let s=0,a=i.length-3;s<=a;s+=3){wi.fromArray(i,s);let o=r.x*Math.abs(wi.x)+r.y*Math.abs(wi.y)+r.z*Math.abs(wi.z),l=e.dot(wi),c=t.dot(wi),h=n.dot(wi);if(Math.max(-Math.max(l,c,h),Math.min(l,c,h))>o)return!1}return!0}var lm=new Tn,ts=new A,ll=new A,wn=class{constructor(e=new A,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t!==void 0?n.copy(t):lm.setFromPoints(e).getCenter(n);let r=0;for(let s=0,a=e.length;s<a;s++)r=Math.max(r,n.distanceToSquared(e[s]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius=this.radius*e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ts.subVectors(e,this.center);let t=ts.lengthSq();if(t>this.radius*this.radius){let n=Math.sqrt(t),r=.5*(n-this.radius);this.center.addScaledVector(ts,r/n),this.radius+=r}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(ll.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ts.copy(e.center).add(ll)),this.expandByPoint(ts.copy(e.center).sub(ll))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}},Fn=new A,cl=new A,ea=new A,si=new A,hl=new A,ta=new A,ul=new A,Oi=class{constructor(e=new A,t=new A(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Fn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Fn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Fn.copy(this.origin).addScaledVector(this.direction,t),Fn.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){cl.copy(e).add(t).multiplyScalar(.5),ea.copy(t).sub(e).normalize(),si.copy(this.origin).sub(cl);let s=.5*e.distanceTo(t),a=-this.direction.dot(ea),o=si.dot(this.direction),l=-si.dot(ea),c=si.lengthSq(),h=Math.abs(1-a*a),p,u,d,v;if(h>0)if(p=a*l-o,u=a*o-l,v=s*h,p>=0)if(u>=-v)if(u<=v){let y=1/h;p*=y,u*=y,d=p*(p+a*u+2*o)+u*(a*p+u+2*l)+c}else u=s,p=Math.max(0,-(a*u+o)),d=-p*p+u*(u+2*l)+c;else u=-s,p=Math.max(0,-(a*u+o)),d=-p*p+u*(u+2*l)+c;else u<=-v?(p=Math.max(0,-(-a*s+o)),u=p>0?-s:Math.min(Math.max(-s,-l),s),d=-p*p+u*(u+2*l)+c):u<=v?(p=0,u=Math.min(Math.max(-s,-l),s),d=u*(u+2*l)+c):(p=Math.max(0,-(a*s+o)),u=p>0?s:Math.min(Math.max(-s,-l),s),d=-p*p+u*(u+2*l)+c);else u=a>0?-s:s,p=Math.max(0,-(a*u+o)),d=-p*p+u*(u+2*l)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,p),r&&r.copy(cl).addScaledVector(ea,u),d}intersectSphere(e,t){Fn.subVectors(e.center,this.origin);let n=Fn.dot(this.direction),r=Fn.dot(Fn)-n*n,s=e.radius*e.radius;if(r>s)return null;let a=Math.sqrt(s-r),o=n-a,l=n+a;return l<0?null:o<0?this.at(l,t):this.at(o,t)}intersectsSphere(e){return this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0?!0:e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,s,a,o,l,c=1/this.direction.x,h=1/this.direction.y,p=1/this.direction.z,u=this.origin;return c>=0?(n=(e.min.x-u.x)*c,r=(e.max.x-u.x)*c):(n=(e.max.x-u.x)*c,r=(e.min.x-u.x)*c),h>=0?(s=(e.min.y-u.y)*h,a=(e.max.y-u.y)*h):(s=(e.max.y-u.y)*h,a=(e.min.y-u.y)*h),n>a||s>r?null:((s>n||isNaN(n))&&(n=s),(a<r||isNaN(r))&&(r=a),p>=0?(o=(e.min.z-u.z)*p,l=(e.max.z-u.z)*p):(o=(e.max.z-u.z)*p,l=(e.min.z-u.z)*p),n>l||o>r?null:((o>n||n!=n)&&(n=o),(l<r||r!=r)&&(r=l),r<0?null:this.at(n>=0?n:r,t)))}intersectsBox(e){return this.intersectBox(e,Fn)!==null}intersectTriangle(e,t,n,r,s){hl.subVectors(t,e),ta.subVectors(n,e),ul.crossVectors(hl,ta);let a,o=this.direction.dot(ul);if(o>0){if(r)return null;a=1}else{if(!(o<0))return null;a=-1,o=-o}si.subVectors(this.origin,e);let l=a*this.direction.dot(ta.crossVectors(si,ta));if(l<0)return null;let c=a*this.direction.dot(hl.cross(si));if(c<0||l+c>o)return null;let h=-a*si.dot(ul);return h<0?null:this.at(h/o,s)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Ce=class i{constructor(e,t,n,r,s,a,o,l,c,h,p,u,d,v,y,m){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,s,a,o,l,c,h,p,u,d,v,y,m)}set(e,t,n,r,s,a,o,l,c,h,p,u,d,v,y,m){let _=this.elements;return _[0]=e,_[4]=t,_[8]=n,_[12]=r,_[1]=s,_[5]=a,_[9]=o,_[13]=l,_[2]=c,_[6]=h,_[10]=p,_[14]=u,_[3]=d,_[7]=v,_[11]=y,_[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){let t=this.elements,n=e.elements,r=1/tr.setFromMatrixColumn(e,0).length(),s=1/tr.setFromMatrixColumn(e,1).length(),a=1/tr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*s,t[5]=n[5]*s,t[6]=n[6]*s,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,s=e.z,a=Math.cos(n),o=Math.sin(n),l=Math.cos(r),c=Math.sin(r),h=Math.cos(s),p=Math.sin(s);if(e.order==="XYZ"){let u=a*h,d=a*p,v=o*h,y=o*p;t[0]=l*h,t[4]=-l*p,t[8]=c,t[1]=d+v*c,t[5]=u-y*c,t[9]=-o*l,t[2]=y-u*c,t[6]=v+d*c,t[10]=a*l}else if(e.order==="YXZ"){let u=l*h,d=l*p,v=c*h,y=c*p;t[0]=u+y*o,t[4]=v*o-d,t[8]=a*c,t[1]=a*p,t[5]=a*h,t[9]=-o,t[2]=d*o-v,t[6]=y+u*o,t[10]=a*l}else if(e.order==="ZXY"){let u=l*h,d=l*p,v=c*h,y=c*p;t[0]=u-y*o,t[4]=-a*p,t[8]=v+d*o,t[1]=d+v*o,t[5]=a*h,t[9]=y-u*o,t[2]=-a*c,t[6]=o,t[10]=a*l}else if(e.order==="ZYX"){let u=a*h,d=a*p,v=o*h,y=o*p;t[0]=l*h,t[4]=v*c-d,t[8]=u*c+y,t[1]=l*p,t[5]=y*c+u,t[9]=d*c-v,t[2]=-c,t[6]=o*l,t[10]=a*l}else if(e.order==="YZX"){let u=a*l,d=a*c,v=o*l,y=o*c;t[0]=l*h,t[4]=y-u*p,t[8]=v*p+d,t[1]=p,t[5]=a*h,t[9]=-o*h,t[2]=-c*h,t[6]=d*p+v,t[10]=u-y*p}else if(e.order==="XZY"){let u=a*l,d=a*c,v=o*l,y=o*c;t[0]=l*h,t[4]=-p,t[8]=c*h,t[1]=u*p+y,t[5]=a*h,t[9]=d*p-v,t[2]=v*p-d,t[6]=o*h,t[10]=y*p+u}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(cm,e,hm)}lookAt(e,t,n){let r=this.elements;return Wt.subVectors(e,t),Wt.lengthSq()===0&&(Wt.z=1),Wt.normalize(),ai.crossVectors(n,Wt),ai.lengthSq()===0&&(Math.abs(n.z)===1?Wt.x+=1e-4:Wt.z+=1e-4,Wt.normalize(),ai.crossVectors(n,Wt)),ai.normalize(),na.crossVectors(Wt,ai),r[0]=ai.x,r[4]=na.x,r[8]=Wt.x,r[1]=ai.y,r[5]=na.y,r[9]=Wt.y,r[2]=ai.z,r[6]=na.z,r[10]=Wt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,s=this.elements,a=n[0],o=n[4],l=n[8],c=n[12],h=n[1],p=n[5],u=n[9],d=n[13],v=n[2],y=n[6],m=n[10],_=n[14],f=n[3],g=n[7],x=n[11],b=n[15],M=r[0],S=r[4],I=r[8],U=r[12],L=r[1],F=r[5],C=r[9],B=r[13],k=r[2],ie=r[6],le=r[10],K=r[14],j=r[3],J=r[7],H=r[11],Z=r[15];return s[0]=a*M+o*L+l*k+c*j,s[4]=a*S+o*F+l*ie+c*J,s[8]=a*I+o*C+l*le+c*H,s[12]=a*U+o*B+l*K+c*Z,s[1]=h*M+p*L+u*k+d*j,s[5]=h*S+p*F+u*ie+d*J,s[9]=h*I+p*C+u*le+d*H,s[13]=h*U+p*B+u*K+d*Z,s[2]=v*M+y*L+m*k+_*j,s[6]=v*S+y*F+m*ie+_*J,s[10]=v*I+y*C+m*le+_*H,s[14]=v*U+y*B+m*K+_*Z,s[3]=f*M+g*L+x*k+b*j,s[7]=f*S+g*F+x*ie+b*J,s[11]=f*I+g*C+x*le+b*H,s[15]=f*U+g*B+x*K+b*Z,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],s=e[12],a=e[1],o=e[5],l=e[9],c=e[13],h=e[2],p=e[6],u=e[10],d=e[14];return e[3]*(+s*l*p-r*c*p-s*o*u+n*c*u+r*o*d-n*l*d)+e[7]*(+t*l*d-t*c*u+s*a*u-r*a*d+r*c*h-s*l*h)+e[11]*(+t*c*p-t*o*d-s*a*p+n*a*d+s*o*h-n*c*h)+e[15]*(-r*o*h-t*l*p+t*o*u+r*a*p-n*a*u+n*l*h)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],s=e[3],a=e[4],o=e[5],l=e[6],c=e[7],h=e[8],p=e[9],u=e[10],d=e[11],v=e[12],y=e[13],m=e[14],_=e[15],f=p*m*c-y*u*c+y*l*d-o*m*d-p*l*_+o*u*_,g=v*u*c-h*m*c-v*l*d+a*m*d+h*l*_-a*u*_,x=h*y*c-v*p*c+v*o*d-a*y*d-h*o*_+a*p*_,b=v*p*l-h*y*l-v*o*u+a*y*u+h*o*m-a*p*m,M=t*f+n*g+r*x+s*b;if(M===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let S=1/M;return e[0]=f*S,e[1]=(y*u*s-p*m*s-y*r*d+n*m*d+p*r*_-n*u*_)*S,e[2]=(o*m*s-y*l*s+y*r*c-n*m*c-o*r*_+n*l*_)*S,e[3]=(p*l*s-o*u*s-p*r*c+n*u*c+o*r*d-n*l*d)*S,e[4]=g*S,e[5]=(h*m*s-v*u*s+v*r*d-t*m*d-h*r*_+t*u*_)*S,e[6]=(v*l*s-a*m*s-v*r*c+t*m*c+a*r*_-t*l*_)*S,e[7]=(a*u*s-h*l*s+h*r*c-t*u*c-a*r*d+t*l*d)*S,e[8]=x*S,e[9]=(v*p*s-h*y*s-v*n*d+t*y*d+h*n*_-t*p*_)*S,e[10]=(a*y*s-v*o*s+v*n*c-t*y*c-a*n*_+t*o*_)*S,e[11]=(h*o*s-a*p*s-h*n*c+t*p*c+a*n*d-t*o*d)*S,e[12]=b*S,e[13]=(h*y*r-v*p*r+v*n*u-t*y*u-h*n*m+t*p*m)*S,e[14]=(v*o*r-a*y*r-v*n*l+t*y*l+a*n*m-t*o*m)*S,e[15]=(a*p*r-h*o*r+h*n*l-t*p*l-a*n*u+t*o*u)*S,this}scale(e){let t=this.elements,n=e.x,r=e.y,s=e.z;return t[0]*=n,t[4]*=r,t[8]*=s,t[1]*=n,t[5]*=r,t[9]*=s,t[2]*=n,t[6]*=r,t[10]*=s,t[3]*=n,t[7]*=r,t[11]*=s,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),s=1-n,a=e.x,o=e.y,l=e.z,c=s*a,h=s*o;return this.set(c*a+n,c*o-r*l,c*l+r*o,0,c*o+r*l,h*o+n,h*l-r*a,0,c*l-r*o,h*l+r*a,s*l*l+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,s,a){return this.set(1,n,s,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,s=t._x,a=t._y,o=t._z,l=t._w,c=s+s,h=a+a,p=o+o,u=s*c,d=s*h,v=s*p,y=a*h,m=a*p,_=o*p,f=l*c,g=l*h,x=l*p,b=n.x,M=n.y,S=n.z;return r[0]=(1-(y+_))*b,r[1]=(d+x)*b,r[2]=(v-g)*b,r[3]=0,r[4]=(d-x)*M,r[5]=(1-(u+_))*M,r[6]=(m+f)*M,r[7]=0,r[8]=(v+g)*S,r[9]=(m-f)*S,r[10]=(1-(u+y))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements,s=tr.set(r[0],r[1],r[2]).length(),a=tr.set(r[4],r[5],r[6]).length(),o=tr.set(r[8],r[9],r[10]).length();this.determinant()<0&&(s=-s),e.x=r[12],e.y=r[13],e.z=r[14],cn.copy(this);let l=1/s,c=1/a,h=1/o;return cn.elements[0]*=l,cn.elements[1]*=l,cn.elements[2]*=l,cn.elements[4]*=c,cn.elements[5]*=c,cn.elements[6]*=c,cn.elements[8]*=h,cn.elements[9]*=h,cn.elements[10]*=h,t.setFromRotationMatrix(cn),n.x=s,n.y=a,n.z=o,this}makePerspective(e,t,n,r,s,a,o=2e3){let l=this.elements,c=2*s/(t-e),h=2*s/(n-r),p=(t+e)/(t-e),u=(n+r)/(n-r),d,v;if(o===br)d=-(a+s)/(a-s),v=-2*a*s/(a-s);else{if(o!==Oa)throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);d=-a/(a-s),v=-a*s/(a-s)}return l[0]=c,l[4]=0,l[8]=p,l[12]=0,l[1]=0,l[5]=h,l[9]=u,l[13]=0,l[2]=0,l[6]=0,l[10]=d,l[14]=v,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(e,t,n,r,s,a,o=2e3){let l=this.elements,c=1/(t-e),h=1/(n-r),p=1/(a-s),u=(t+e)*c,d=(n+r)*h,v,y;if(o===br)v=(a+s)*p,y=-2*p;else{if(o!==Oa)throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);v=s*p,y=-1*p}return l[0]=2*c,l[4]=0,l[8]=0,l[12]=-u,l[1]=0,l[5]=2*h,l[9]=0,l[13]=-d,l[2]=0,l[6]=0,l[10]=y,l[14]=-v,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let r=0;r<16;r++)if(t[r]!==n[r])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},tr=new A,cn=new Ce,cm=new A(0,0,0),hm=new A(1,1,1),ai=new A,na=new A,Wt=new A,mu=new Ce,fu=new En,Ga=class i{constructor(e=0,t=0,n=0,r=i.DEFAULT_ORDER){this.isEuler=!0,this._x=e,this._y=t,this._z=n,this._order=r}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,s=r[0],a=r[4],o=r[8],l=r[1],c=r[5],h=r[9],p=r[2],u=r[6],d=r[10];switch(t){case"XYZ":this._y=Math.asin(Tt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,s)):(this._x=Math.atan2(u,c),this._z=0);break;case"YXZ":this._x=Math.asin(-Tt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(l,c)):(this._y=Math.atan2(-p,s),this._z=0);break;case"ZXY":this._x=Math.asin(Tt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-p,d),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(l,s));break;case"ZYX":this._y=Math.asin(-Tt(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(l,s)):(this._x=0,this._z=Math.atan2(-a,c));break;case"YZX":this._z=Math.asin(Tt(l,-1,1)),Math.abs(l)<.9999999?(this._x=Math.atan2(-h,c),this._y=Math.atan2(-p,s)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-Tt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,c),this._y=Math.atan2(o,s)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return mu.makeRotationFromQuaternion(e),this.setFromRotationMatrix(mu,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return fu.setFromEuler(this),this.setFromQuaternion(fu,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Ga.DEFAULT_ORDER="XYZ";var gs=class{constructor(){this.mask=1}set(e){this.mask=(1<<e|0)>>>0}enable(e){this.mask|=1<<e|0}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e|0}disable(e){this.mask&=~(1<<e|0)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!=0}isEnabled(e){return(this.mask&(1<<e|0))!=0}},um=0,gu=new A,nr=new En,Bn=new Ce,ia=new A,ns=new A,dm=new A,pm=new En,vu=new A(1,0,0),_u=new A(0,1,0),yu=new A(0,0,1),mm={type:"added"},fm={type:"removed"},yt=class i extends mi{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:um++}),this.uuid=bn(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let e=new A,t=new Ga,n=new En,r=new A(1,1,1);t._onChange((function(){n.setFromEuler(t,!1)})),n._onChange((function(){t.setFromQuaternion(n,void 0,!1)})),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:e},rotation:{configurable:!0,enumerable:!0,value:t},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:r},modelViewMatrix:{value:new Ce},normalMatrix:{value:new Le}}),this.matrix=new Ce,this.matrixWorld=new Ce,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new gs,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return nr.setFromAxisAngle(e,t),this.quaternion.multiply(nr),this}rotateOnWorldAxis(e,t){return nr.setFromAxisAngle(e,t),this.quaternion.premultiply(nr),this}rotateX(e){return this.rotateOnAxis(vu,e)}rotateY(e){return this.rotateOnAxis(_u,e)}rotateZ(e){return this.rotateOnAxis(yu,e)}translateOnAxis(e,t){return gu.copy(e).applyQuaternion(this.quaternion),this.position.add(gu.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(vu,e)}translateY(e){return this.translateOnAxis(_u,e)}translateZ(e){return this.translateOnAxis(yu,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Bn.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?ia.copy(e):ia.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),ns.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Bn.lookAt(ns,ia,this.up):Bn.lookAt(ia,ns,this.up),this.quaternion.setFromRotationMatrix(Bn),r&&(Bn.extractRotation(r.matrixWorld),nr.setFromRotationMatrix(Bn),this.quaternion.premultiply(nr.invert()))}add(e){if(arguments.length>1){for(let t=0;t<arguments.length;t++)this.add(arguments[t]);return this}return e===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",e),this):(e&&e.isObject3D?(e.parent!==null&&e.parent.remove(e),e.parent=this,this.children.push(e),e.dispatchEvent(mm)):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",e),this)}remove(e){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(fm)),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Bn.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Bn.multiply(e.parent.matrixWorld)),e.applyMatrix4(Bn),this.add(e),e.updateWorldMatrix(!1,!0),this}getObjectById(e){return this.getObjectByProperty("id",e)}getObjectByName(e){return this.getObjectByProperty("name",e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let s=this.children[n].getObjectByProperty(e,t);if(s!==void 0)return s}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let s=0,a=r.length;s<a;s++)r[s].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ns,e,dm),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(ns,pm,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++){let s=t[n];s.matrixWorldAutoUpdate!==!0&&e!==!0||s.updateMatrixWorld(e)}}updateWorldMatrix(e,t){let n=this.parent;if(e===!0&&n!==null&&n.matrixWorldAutoUpdate===!0&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix),t===!0){let r=this.children;for(let s=0,a=r.length;s<a;s++){let o=r[s];o.matrixWorldAutoUpdate===!0&&o.updateWorldMatrix(!1,!0)}}}toJSON(e){let t=e===void 0||typeof e=="string",n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let r={};function s(o,l){return o[l.uuid]===void 0&&(o[l.uuid]=l.toJSON(e)),l.uuid}if(r.uuid=this.uuid,r.type=this.type,this.name!==""&&(r.name=this.name),this.castShadow===!0&&(r.castShadow=!0),this.receiveShadow===!0&&(r.receiveShadow=!0),this.visible===!1&&(r.visible=!1),this.frustumCulled===!1&&(r.frustumCulled=!1),this.renderOrder!==0&&(r.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(r.matrixAutoUpdate=!1),this.isInstancedMesh&&(r.type="InstancedMesh",r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type="BatchedMesh",r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.visibility=this._visibility,r.active=this._active,r.bounds=this._bounds.map((o=>({boxInitialized:o.boxInitialized,boxMin:o.box.min.toArray(),boxMax:o.box.max.toArray(),sphereInitialized:o.sphereInitialized,sphereRadius:o.sphere.radius,sphereCenter:o.sphere.center.toArray()}))),r.maxGeometryCount=this._maxGeometryCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.geometryCount=this._geometryCount,r.matricesTexture=this._matricesTexture.toJSON(e),this.boundingSphere!==null&&(r.boundingSphere={center:r.boundingSphere.center.toArray(),radius:r.boundingSphere.radius}),this.boundingBox!==null&&(r.boundingBox={min:r.boundingBox.min.toArray(),max:r.boundingBox.max.toArray()})),this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=s(e.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let l=o.shapes;if(Array.isArray(l))for(let c=0,h=l.length;c<h;c++){let p=l[c];s(e.shapes,p)}else s(e.shapes,l)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(s(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let l=0,c=this.material.length;l<c;l++)o.push(s(e.materials,this.material[l]));r.material=o}else r.material=s(e.materials,this.material);if(this.children.length>0){r.children=[];for(let o=0;o<this.children.length;o++)r.children.push(this.children[o].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let o=0;o<this.animations.length;o++){let l=this.animations[o];r.animations.push(s(e.animations,l))}}if(t){let o=a(e.geometries),l=a(e.materials),c=a(e.textures),h=a(e.images),p=a(e.shapes),u=a(e.skeletons),d=a(e.animations),v=a(e.nodes);o.length>0&&(n.geometries=o),l.length>0&&(n.materials=l),c.length>0&&(n.textures=c),h.length>0&&(n.images=h),p.length>0&&(n.shapes=p),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),v.length>0&&(n.nodes=v)}return n.object=r,n;function a(o){let l=[];for(let c in o){let h=o[c];delete h.metadata,l.push(h)}return l}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let n=0;n<e.children.length;n++){let r=e.children[n];this.add(r.clone())}return this}};yt.DEFAULT_UP=new A(0,1,0),yt.DEFAULT_MATRIX_AUTO_UPDATE=!0,yt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var hn=new A,zn=new A,dl=new A,kn=new A,ir=new A,rr=new A,xu=new A,pl=new A,ml=new A,fl=new A,ra=!1,hi=class i{constructor(e=new A,t=new A,n=new A){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),hn.subVectors(e,t),r.cross(hn);let s=r.lengthSq();return s>0?r.multiplyScalar(1/Math.sqrt(s)):r.set(0,0,0)}static getBarycoord(e,t,n,r,s){hn.subVectors(r,t),zn.subVectors(n,t),dl.subVectors(e,t);let a=hn.dot(hn),o=hn.dot(zn),l=hn.dot(dl),c=zn.dot(zn),h=zn.dot(dl),p=a*c-o*o;if(p===0)return s.set(0,0,0),null;let u=1/p,d=(c*l-o*h)*u,v=(a*h-o*l)*u;return s.set(1-d-v,v,d)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,kn)!==null&&kn.x>=0&&kn.y>=0&&kn.x+kn.y<=1}static getUV(e,t,n,r,s,a,o,l){return ra===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),ra=!0),this.getInterpolation(e,t,n,r,s,a,o,l)}static getInterpolation(e,t,n,r,s,a,o,l){return this.getBarycoord(e,t,n,r,kn)===null?(l.x=0,l.y=0,"z"in l&&(l.z=0),"w"in l&&(l.w=0),null):(l.setScalar(0),l.addScaledVector(s,kn.x),l.addScaledVector(a,kn.y),l.addScaledVector(o,kn.z),l)}static isFrontFacing(e,t,n,r){return hn.subVectors(n,t),zn.subVectors(e,t),hn.cross(zn).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return hn.subVectors(this.c,this.b),zn.subVectors(this.a,this.b),.5*hn.cross(zn).length()}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(e){return i.getNormal(this.a,this.b,this.c,e)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(e,t){return i.getBarycoord(e,this.a,this.b,this.c,t)}getUV(e,t,n,r,s){return ra===!1&&(console.warn("THREE.Triangle.getUV() has been renamed to THREE.Triangle.getInterpolation()."),ra=!0),i.getInterpolation(e,this.a,this.b,this.c,t,n,r,s)}getInterpolation(e,t,n,r,s){return i.getInterpolation(e,this.a,this.b,this.c,t,n,r,s)}containsPoint(e){return i.containsPoint(e,this.a,this.b,this.c)}isFrontFacing(e){return i.isFrontFacing(this.a,this.b,this.c,e)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,s=this.c,a,o;ir.subVectors(r,n),rr.subVectors(s,n),pl.subVectors(e,n);let l=ir.dot(pl),c=rr.dot(pl);if(l<=0&&c<=0)return t.copy(n);ml.subVectors(e,r);let h=ir.dot(ml),p=rr.dot(ml);if(h>=0&&p<=h)return t.copy(r);let u=l*p-h*c;if(u<=0&&l>=0&&h<=0)return a=l/(l-h),t.copy(n).addScaledVector(ir,a);fl.subVectors(e,s);let d=ir.dot(fl),v=rr.dot(fl);if(v>=0&&d<=v)return t.copy(s);let y=d*c-l*v;if(y<=0&&c>=0&&v<=0)return o=c/(c-v),t.copy(n).addScaledVector(rr,o);let m=h*v-d*p;if(m<=0&&p-h>=0&&d-v>=0)return xu.subVectors(s,r),o=(p-h)/(p-h+(d-v)),t.copy(r).addScaledVector(xu,o);let _=1/(m+y+u);return a=y*_,o=u*_,t.copy(n).addScaledVector(ir,a).addScaledVector(rr,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},bd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},oi={h:0,s:0,l:0},sa={h:0,s:0,l:0};function gl(i,e,t){return t<0&&(t+=1),t>1&&(t-=1),t<1/6?i+6*(e-i)*t:t<.5?e:t<2/3?i+6*(e-i)*(2/3-t):i}var ge=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let r=e;r&&r.isColor?this.copy(r):typeof r=="number"?this.setHex(r):typeof r=="string"&&this.setStyle(r)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=$e){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(255&e)/255,Ye.toWorkingColorSpace(this,t),this}setRGB(e,t,n,r=Ye.workingColorSpace){return this.r=e,this.g=t,this.b=n,Ye.toWorkingColorSpace(this,r),this}setHSL(e,t,n,r=Ye.workingColorSpace){if(e=Hl(e,1),t=Tt(t,0,1),n=Tt(n,0,1),t===0)this.r=this.g=this.b=n;else{let s=n<=.5?n*(1+t):n+t-n*t,a=2*n-s;this.r=gl(a,s,e+1/3),this.g=gl(a,s,e),this.b=gl(a,s,e-1/3)}return Ye.toWorkingColorSpace(this,r),this}setStyle(e,t=$e){function n(s){s!==void 0&&parseFloat(s)<1&&console.warn("THREE.Color: Alpha component of "+e+" will be ignored.")}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let s,a=r[1],o=r[2];switch(a){case"rgb":case"rgba":if(s=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(255,parseInt(s[1],10))/255,Math.min(255,parseInt(s[2],10))/255,Math.min(255,parseInt(s[3],10))/255,t);if(s=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setRGB(Math.min(100,parseInt(s[1],10))/100,Math.min(100,parseInt(s[2],10))/100,Math.min(100,parseInt(s[3],10))/100,t);break;case"hsl":case"hsla":if(s=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(o))return n(s[4]),this.setHSL(parseFloat(s[1])/360,parseFloat(s[2])/100,parseFloat(s[3])/100,t);break;default:console.warn("THREE.Color: Unknown color model "+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let s=r[1],a=s.length;if(a===3)return this.setRGB(parseInt(s.charAt(0),16)/15,parseInt(s.charAt(1),16)/15,parseInt(s.charAt(2),16)/15,t);if(a===6)return this.setHex(parseInt(s,16),t);console.warn("THREE.Color: Invalid hex color "+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=$e){let n=bd[e.toLowerCase()];return n!==void 0?this.setHex(n,t):console.warn("THREE.Color: Unknown color "+e),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=_r(e.r),this.g=_r(e.g),this.b=_r(e.b),this}copyLinearToSRGB(e){return this.r=rl(e.r),this.g=rl(e.g),this.b=rl(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=$e){return Ye.fromWorkingColorSpace(Lt.copy(this),e),65536*Math.round(Tt(255*Lt.r,0,255))+256*Math.round(Tt(255*Lt.g,0,255))+Math.round(Tt(255*Lt.b,0,255))}getHexString(e=$e){return("000000"+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Ye.workingColorSpace){Ye.fromWorkingColorSpace(Lt.copy(this),t);let n=Lt.r,r=Lt.g,s=Lt.b,a=Math.max(n,r,s),o=Math.min(n,r,s),l,c,h=(o+a)/2;if(o===a)l=0,c=0;else{let p=a-o;switch(c=h<=.5?p/(a+o):p/(2-a-o),a){case n:l=(r-s)/p+(r<s?6:0);break;case r:l=(s-n)/p+2;break;case s:l=(n-r)/p+4}l/=6}return e.h=l,e.s=c,e.l=h,e}getRGB(e,t=Ye.workingColorSpace){return Ye.fromWorkingColorSpace(Lt.copy(this),t),e.r=Lt.r,e.g=Lt.g,e.b=Lt.b,e}getStyle(e=$e){Ye.fromWorkingColorSpace(Lt.copy(this),e);let t=Lt.r,n=Lt.g,r=Lt.b;return e!==$e?`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`:`rgb(${Math.round(255*t)},${Math.round(255*n)},${Math.round(255*r)})`}offsetHSL(e,t,n){return this.getHSL(oi),this.setHSL(oi.h+e,oi.s+t,oi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(oi),e.getHSL(sa);let n=cs(oi.h,sa.h,t),r=cs(oi.s,sa.s,t),s=cs(oi.l,sa.l,t);return this.setHSL(n,r,s),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,s=e.elements;return this.r=s[0]*t+s[3]*n+s[6]*r,this.g=s[1]*t+s[4]*n+s[7]*r,this.b=s[2]*t+s[5]*n+s[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Lt=new ge;ge.NAMES=bd;var gm=0,qn=class extends mi{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:gm++}),this.uuid=bn(),this.name="",this.type="Material",this.blending=1,this.side=pi,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Ul,this.blendDst=Dl,this.blendEquation=Pi,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new ge(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ji,this.stencilZFail=Ji,this.stencilZPass=Ji,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBuild(){}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){console.warn(`THREE.Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r!==void 0?r&&r.isColor?r.set(n):r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n:console.warn(`THREE.Material: '${t}' is not a property of THREE.${this.type}.`)}}toJSON(e){let t=e===void 0||typeof e=="string";t&&(e={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};function r(s){let a=[];for(let o in s){let l=s[o];delete l.metadata,a.push(l)}return a}if(n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==1&&(n.blending=this.blending),this.side!==pi&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Ul&&(n.blendSrc=this.blendSrc),this.blendDst!==Dl&&(n.blendDst=this.blendDst),this.blendEquation!==Pi&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==3&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==519&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ji&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ji&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ji&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData),t){let s=r(e.textures),a=r(e.images);s.length>0&&(n.textures=s),a.length>0&&(n.images=a)}return n}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let r=t.length;n=new Array(r);for(let s=0;s!==r;++s)n[s]=t[s].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(e){e===!0&&this.version++}},Yn=class extends qn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new ge(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.combine=hd,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Ng=vm();function vm(){let i=new ArrayBuffer(4),e=new Float32Array(i),t=new Uint32Array(i),n=new Uint32Array(512),r=new Uint32Array(512);for(let l=0;l<256;++l){let c=l-127;c<-27?(n[l]=0,n[256|l]=32768,r[l]=24,r[256|l]=24):c<-14?(n[l]=1024>>-c-14,n[256|l]=1024>>-c-14|32768,r[l]=-c-1,r[256|l]=-c-1):c<=15?(n[l]=c+15<<10,n[256|l]=c+15<<10|32768,r[l]=13,r[256|l]=13):c<128?(n[l]=31744,n[256|l]=64512,r[l]=24,r[256|l]=24):(n[l]=31744,n[256|l]=64512,r[l]=13,r[256|l]=13)}let s=new Uint32Array(2048),a=new Uint32Array(64),o=new Uint32Array(64);for(let l=1;l<1024;++l){let c=l<<13,h=0;for(;(8388608&c)==0;)c<<=1,h-=8388608;c&=-8388609,h+=947912704,s[l]=c|h}for(let l=1024;l<2048;++l)s[l]=939524096+(l-1024<<13);for(let l=1;l<31;++l)a[l]=l<<23;a[31]=1199570944,a[32]=2147483648;for(let l=33;l<63;++l)a[l]=2147483648+(l-32<<23);a[63]=3347054592;for(let l=1;l<64;++l)l!==32&&(o[l]=1024);return{floatView:e,uint32View:t,baseTable:n,shiftTable:r,mantissaTable:s,exponentTable:a,offsetTable:o}}var ht=new A,aa=new ae,ze=class{constructor(e,t,n=!1){if(Array.isArray(e))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=e,this.itemSize=t,this.count=e!==void 0?e.length/t:0,this.normalized=n,this.usage=zl,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.gpuType=ci,this.version=0}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.BufferAttribute: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,s=this.itemSize;r<s;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)aa.fromBufferAttribute(this,t),aa.applyMatrix3(e),this.setXY(t,aa.x,aa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)ht.fromBufferAttribute(this,t),ht.applyMatrix3(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)ht.fromBufferAttribute(this,t),ht.applyMatrix4(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)ht.fromBufferAttribute(this,t),ht.applyNormalMatrix(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)ht.fromBufferAttribute(this,t),ht.transformDirection(e),this.setXYZ(t,ht.x,ht.y,ht.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=Sn(n,this.array)),n}setComponent(e,t,n){return this.normalized&&(n=qe(n,this.array)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=Sn(t,this.array)),t}setX(e,t){return this.normalized&&(t=qe(t,this.array)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=Sn(t,this.array)),t}setY(e,t){return this.normalized&&(t=qe(t,this.array)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=Sn(t,this.array)),t}setZ(e,t){return this.normalized&&(t=qe(t,this.array)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=Sn(t,this.array)),t}setW(e,t){return this.normalized&&(t=qe(t,this.array)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=qe(t,this.array),n=qe(n,this.array)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=qe(t,this.array),n=qe(n,this.array),r=qe(r,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e*=this.itemSize,this.normalized&&(t=qe(t,this.array),n=qe(n,this.array),r=qe(r,this.array),s=qe(s,this.array)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=s,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(e.name=this.name),this.usage!==zl&&(e.usage=this.usage),e}};var Va=class extends ze{constructor(e,t,n){super(new Uint16Array(e),t,n)}};var Wa=class extends ze{constructor(e,t,n){super(new Uint32Array(e),t,n)}};var we=class extends ze{constructor(e,t,n){super(new Float32Array(e),t,n)}};var _m=0,Qt=new Ce,vl=new yt,sr=new A,Xt=new Tn,is=new Tn,Et=new A,Xe=class i extends mi{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:_m++}),this.uuid=bn(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(e){return Array.isArray(e)?this.index=new(Sd(e)?Wa:Va)(e,1):this.index=e,this}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let s=new Le().getNormalMatrix(e);n.applyNormalMatrix(s),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(e){return Qt.makeRotationFromQuaternion(e),this.applyMatrix4(Qt),this}rotateX(e){return Qt.makeRotationX(e),this.applyMatrix4(Qt),this}rotateY(e){return Qt.makeRotationY(e),this.applyMatrix4(Qt),this}rotateZ(e){return Qt.makeRotationZ(e),this.applyMatrix4(Qt),this}translate(e,t,n){return Qt.makeTranslation(e,t,n),this.applyMatrix4(Qt),this}scale(e,t,n){return Qt.makeScale(e,t,n),this.applyMatrix4(Qt),this}lookAt(e){return vl.lookAt(e),vl.updateMatrix(),this.applyMatrix4(vl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(sr).negate(),this.translate(sr.x,sr.y,sr.z),this}setFromPoints(e){let t=[];for(let n=0,r=e.length;n<r;n++){let s=e[n];t.push(s.x,s.y,s.z||0)}return this.setAttribute("position",new we(t,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Tn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)return console.error('THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box. Alternatively set "mesh.frustumCulled" to "false".',this),void this.boundingBox.set(new A(-1/0,-1/0,-1/0),new A(1/0,1/0,1/0));if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let n=0,r=t.length;n<r;n++){let s=t[n];Xt.setFromBufferAttribute(s),this.morphTargetsRelative?(Et.addVectors(this.boundingBox.min,Xt.min),this.boundingBox.expandByPoint(Et),Et.addVectors(this.boundingBox.max,Xt.max),this.boundingBox.expandByPoint(Et)):(this.boundingBox.expandByPoint(Xt.min),this.boundingBox.expandByPoint(Xt.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new wn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)return console.error('THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere. Alternatively set "mesh.frustumCulled" to "false".',this),void this.boundingSphere.set(new A,1/0);if(e){let n=this.boundingSphere.center;if(Xt.setFromBufferAttribute(e),t)for(let s=0,a=t.length;s<a;s++){let o=t[s];is.setFromBufferAttribute(o),this.morphTargetsRelative?(Et.addVectors(Xt.min,is.min),Xt.expandByPoint(Et),Et.addVectors(Xt.max,is.max),Xt.expandByPoint(Et)):(Xt.expandByPoint(is.min),Xt.expandByPoint(is.max))}Xt.getCenter(n);let r=0;for(let s=0,a=e.count;s<a;s++)Et.fromBufferAttribute(e,s),r=Math.max(r,n.distanceToSquared(Et));if(t)for(let s=0,a=t.length;s<a;s++){let o=t[s],l=this.morphTargetsRelative;for(let c=0,h=o.count;c<h;c++)Et.fromBufferAttribute(o,c),l&&(sr.fromBufferAttribute(e,c),Et.add(sr)),r=Math.max(r,n.distanceToSquared(Et))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0)return void console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");let n=e.array,r=t.position.array,s=t.normal.array,a=t.uv.array,o=r.length/3;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new ze(new Float32Array(4*o),4));let l=this.getAttribute("tangent").array,c=[],h=[];for(let L=0;L<o;L++)c[L]=new A,h[L]=new A;let p=new A,u=new A,d=new A,v=new ae,y=new ae,m=new ae,_=new A,f=new A;function g(L,F,C){p.fromArray(r,3*L),u.fromArray(r,3*F),d.fromArray(r,3*C),v.fromArray(a,2*L),y.fromArray(a,2*F),m.fromArray(a,2*C),u.sub(p),d.sub(p),y.sub(v),m.sub(v);let B=1/(y.x*m.y-m.x*y.y);isFinite(B)&&(_.copy(u).multiplyScalar(m.y).addScaledVector(d,-y.y).multiplyScalar(B),f.copy(d).multiplyScalar(y.x).addScaledVector(u,-m.x).multiplyScalar(B),c[L].add(_),c[F].add(_),c[C].add(_),h[L].add(f),h[F].add(f),h[C].add(f))}let x=this.groups;x.length===0&&(x=[{start:0,count:n.length}]);for(let L=0,F=x.length;L<F;++L){let C=x[L],B=C.start;for(let k=B,ie=B+C.count;k<ie;k+=3)g(n[k+0],n[k+1],n[k+2])}let b=new A,M=new A,S=new A,I=new A;function U(L){S.fromArray(s,3*L),I.copy(S);let F=c[L];b.copy(F),b.sub(S.multiplyScalar(S.dot(F))).normalize(),M.crossVectors(I,F);let C=M.dot(h[L])<0?-1:1;l[4*L]=b.x,l[4*L+1]=b.y,l[4*L+2]=b.z,l[4*L+3]=C}for(let L=0,F=x.length;L<F;++L){let C=x[L],B=C.start;for(let k=B,ie=B+C.count;k<ie;k+=3)U(n[k+0]),U(n[k+1]),U(n[k+2])}}computeVertexNormals(){let e=this.index,t=this.getAttribute("position");if(t!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new ze(new Float32Array(3*t.count),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let r=new A,s=new A,a=new A,o=new A,l=new A,c=new A,h=new A,p=new A;if(e)for(let u=0,d=e.count;u<d;u+=3){let v=e.getX(u+0),y=e.getX(u+1),m=e.getX(u+2);r.fromBufferAttribute(t,v),s.fromBufferAttribute(t,y),a.fromBufferAttribute(t,m),h.subVectors(a,s),p.subVectors(r,s),h.cross(p),o.fromBufferAttribute(n,v),l.fromBufferAttribute(n,y),c.fromBufferAttribute(n,m),o.add(h),l.add(h),c.add(h),n.setXYZ(v,o.x,o.y,o.z),n.setXYZ(y,l.x,l.y,l.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let u=0,d=t.count;u<d;u+=3)r.fromBufferAttribute(t,u+0),s.fromBufferAttribute(t,u+1),a.fromBufferAttribute(t,u+2),h.subVectors(a,s),p.subVectors(r,s),h.cross(p),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Et.fromBufferAttribute(e,t),Et.normalize(),e.setXYZ(t,Et.x,Et.y,Et.z)}toNonIndexed(){function e(o,l){let c=o.array,h=o.itemSize,p=o.normalized,u=new c.constructor(l.length*h),d=0,v=0;for(let y=0,m=l.length;y<m;y++){d=o.isInterleavedBufferAttribute?l[y]*o.data.stride+o.offset:l[y]*h;for(let _=0;_<h;_++)u[v++]=c[d++]}return new ze(u,h,p)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let t=new i,n=this.index.array,r=this.attributes;for(let o in r){let l=e(r[o],n);t.setAttribute(o,l)}let s=this.morphAttributes;for(let o in s){let l=[],c=s[o];for(let h=0,p=c.length;h<p;h++){let u=e(c[h],n);l.push(u)}t.morphAttributes[o]=l}t.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,l=a.length;o<l;o++){let c=a[o];t.addGroup(c.start,c.count,c.materialIndex)}return t}toJSON(){let e={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(e.uuid=this.uuid,e.type=this.type,this.name!==""&&(e.name=this.name),Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0){let l=this.parameters;for(let c in l)l[c]!==void 0&&(e[c]=l[c]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let l in n){let c=n[l];e.data.attributes[l]=c.toJSON(e.data)}let r={},s=!1;for(let l in this.morphAttributes){let c=this.morphAttributes[l],h=[];for(let p=0,u=c.length;p<u;p++){let d=c[p];h.push(d.toJSON(e.data))}h.length>0&&(r[l]=h,s=!0)}s&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere={center:o.center.toArray(),radius:o.radius}),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone(t));let r=e.attributes;for(let c in r){let h=r[c];this.setAttribute(c,h.clone(t))}let s=e.morphAttributes;for(let c in s){let h=[],p=s[c];for(let u=0,d=p.length;u<d;u++)h.push(p[u].clone(t));this.morphAttributes[c]=h}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let c=0,h=a.length;c<h;c++){let p=a[c];this.addGroup(p.start,p.count,p.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let l=e.boundingSphere;return l!==null&&(this.boundingSphere=l.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Mu=new Ce,Ai=new Oi,oa=new wn,Su=new A,ar=new A,or=new A,lr=new A,_l=new A,la=new A,ca=new ae,ha=new ae,ua=new ae,bu=new A,Eu=new A,Tu=new A,da=new A,pa=new A,_t=class extends yt{constructor(e=new Xe,t=new Yn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),e.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=e.morphTargetInfluences.slice()),e.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},e.morphTargetDictionary)),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=n.length;r<s;r++){let a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,s=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(s&&o){la.set(0,0,0);for(let l=0,c=s.length;l<c;l++){let h=o[l],p=s[l];h!==0&&(_l.fromBufferAttribute(p,e),a?la.addScaledVector(_l,h):la.addScaledVector(_l.sub(t),h))}t.add(la)}return t}raycast(e,t){let n=this.geometry,r=this.material,s=this.matrixWorld;if(r!==void 0){if(n.boundingSphere===null&&n.computeBoundingSphere(),oa.copy(n.boundingSphere),oa.applyMatrix4(s),Ai.copy(e.ray).recast(e.near),oa.containsPoint(Ai.origin)===!1&&(Ai.intersectSphere(oa,Su)===null||Ai.origin.distanceToSquared(Su)>(e.far-e.near)**2))return;Mu.copy(s).invert(),Ai.copy(e.ray).applyMatrix4(Mu),n.boundingBox!==null&&Ai.intersectsBox(n.boundingBox)===!1||this._computeIntersections(e,t,Ai)}}_computeIntersections(e,t,n){let r,s=this.geometry,a=this.material,o=s.index,l=s.attributes.position,c=s.attributes.uv,h=s.attributes.uv1,p=s.attributes.normal,u=s.groups,d=s.drawRange;if(o!==null)if(Array.isArray(a))for(let v=0,y=u.length;v<y;v++){let m=u[v],_=a[m.materialIndex];for(let f=Math.max(m.start,d.start),g=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));f<g;f+=3)r=ma(this,_,e,n,c,h,p,o.getX(f),o.getX(f+1),o.getX(f+2)),r&&(r.faceIndex=Math.floor(f/3),r.face.materialIndex=m.materialIndex,t.push(r))}else for(let v=Math.max(0,d.start),y=Math.min(o.count,d.start+d.count);v<y;v+=3)r=ma(this,a,e,n,c,h,p,o.getX(v),o.getX(v+1),o.getX(v+2)),r&&(r.faceIndex=Math.floor(v/3),t.push(r));else if(l!==void 0)if(Array.isArray(a))for(let v=0,y=u.length;v<y;v++){let m=u[v],_=a[m.materialIndex];for(let f=Math.max(m.start,d.start),g=Math.min(l.count,Math.min(m.start+m.count,d.start+d.count));f<g;f+=3)r=ma(this,_,e,n,c,h,p,f,f+1,f+2),r&&(r.faceIndex=Math.floor(f/3),r.face.materialIndex=m.materialIndex,t.push(r))}else for(let v=Math.max(0,d.start),y=Math.min(l.count,d.start+d.count);v<y;v+=3)r=ma(this,a,e,n,c,h,p,v,v+1,v+2),r&&(r.faceIndex=Math.floor(v/3),t.push(r))}};function ma(i,e,t,n,r,s,a,o,l,c){i.getVertexPosition(o,ar),i.getVertexPosition(l,or),i.getVertexPosition(c,lr);let h=(function(p,u,d,v,y,m,_,f){let g;if(g=u.side===It?v.intersectTriangle(_,m,y,!0,f):v.intersectTriangle(y,m,_,u.side===pi,f),g===null)return null;pa.copy(f),pa.applyMatrix4(p.matrixWorld);let x=d.ray.origin.distanceTo(pa);return x<d.near||x>d.far?null:{distance:x,point:pa.clone(),object:p}})(i,e,t,n,ar,or,lr,da);if(h){r&&(ca.fromBufferAttribute(r,o),ha.fromBufferAttribute(r,l),ua.fromBufferAttribute(r,c),h.uv=hi.getInterpolation(da,ar,or,lr,ca,ha,ua,new ae)),s&&(ca.fromBufferAttribute(s,o),ha.fromBufferAttribute(s,l),ua.fromBufferAttribute(s,c),h.uv1=hi.getInterpolation(da,ar,or,lr,ca,ha,ua,new ae),h.uv2=h.uv1),a&&(bu.fromBufferAttribute(a,o),Eu.fromBufferAttribute(a,l),Tu.fromBufferAttribute(a,c),h.normal=hi.getInterpolation(da,ar,or,lr,bu,Eu,Tu,new A),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let p={a:o,b:l,c,normal:new A,materialIndex:0};hi.getNormal(ar,or,lr,p.normal),h.face=p}return h}var Tr=class i extends Xe{constructor(e=1,t=1,n=1,r=1,s=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:s,depthSegments:a};let o=this;r=Math.floor(r),s=Math.floor(s),a=Math.floor(a);let l=[],c=[],h=[],p=[],u=0,d=0;function v(y,m,_,f,g,x,b,M,S,I,U){let L=x/S,F=b/I,C=x/2,B=b/2,k=M/2,ie=S+1,le=I+1,K=0,j=0,J=new A;for(let H=0;H<le;H++){let Z=H*F-B;for(let ce=0;ce<ie;ce++){let E=ce*L-C;J[y]=E*f,J[m]=Z*g,J[_]=k,c.push(J.x,J.y,J.z),J[y]=0,J[m]=0,J[_]=M>0?1:-1,h.push(J.x,J.y,J.z),p.push(ce/S),p.push(1-H/I),K+=1}}for(let H=0;H<I;H++)for(let Z=0;Z<S;Z++){let ce=u+Z+ie*H,E=u+Z+ie*(H+1),w=u+(Z+1)+ie*(H+1),z=u+(Z+1)+ie*H;l.push(ce,E,z),l.push(E,w,z),j+=6}o.addGroup(d,j,U),d+=j,u+=K}v("z","y","x",-1,-1,n,t,e,a,s,0),v("z","y","x",1,-1,n,t,-e,a,s,1),v("x","z","y",1,1,e,n,t,r,a,2),v("x","z","y",1,-1,e,n,-t,r,a,3),v("x","y","z",1,-1,e,t,n,r,s,4),v("x","y","z",-1,-1,e,t,-n,r,s,5),this.setIndex(l),this.setAttribute("position",new we(c,3)),this.setAttribute("normal",new we(h,3)),this.setAttribute("uv",new we(p,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.depth,e.widthSegments,e.heightSegments,e.depthSegments)}};function wr(i){let e={};for(let t in i){e[t]={};for(let n in i[t]){let r=i[t][n];r&&(r.isColor||r.isMatrix3||r.isMatrix4||r.isVector2||r.isVector3||r.isVector4||r.isTexture||r.isQuaternion)?r.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),e[t][n]=null):e[t][n]=r.clone():Array.isArray(r)?e[t][n]=r.slice():e[t][n]=r}}return e}function Dt(i){let e={};for(let t=0;t<i.length;t++){let n=wr(i[t]);for(let r in n)e[r]=n[r]}return e}function Ed(i){return i.getRenderTarget()===null?i.outputColorSpace:Ye.workingColorSpace}var ym={clone:wr,merge:Dt},Ot=class extends qn{constructor(e){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,this.fragmentShader=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={derivatives:!1,fragDepth:!1,drawBuffers:!1,shaderTextureLOD:!1,clipCullDistance:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=wr(e.uniforms),this.uniformsGroups=(function(t){let n=[];for(let r=0;r<t.length;r++)n.push(t[r].clone());return n})(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let r in this.uniforms){let s=this.uniforms[r].value;s&&s.isTexture?t.uniforms[r]={type:"t",value:s.toJSON(e).uuid}:s&&s.isColor?t.uniforms[r]={type:"c",value:s.getHex()}:s&&s.isVector2?t.uniforms[r]={type:"v2",value:s.toArray()}:s&&s.isVector3?t.uniforms[r]={type:"v3",value:s.toArray()}:s&&s.isVector4?t.uniforms[r]={type:"v4",value:s.toArray()}:s&&s.isMatrix3?t.uniforms[r]={type:"m3",value:s.toArray()}:s&&s.isMatrix4?t.uniforms[r]={type:"m4",value:s.toArray()}:t.uniforms[r]={value:s}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let r in this.extensions)this.extensions[r]===!0&&(n[r]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}},vs=class extends yt{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new Ce,this.projectionMatrix=new Ce,this.projectionMatrixInverse=new Ce,this.coordinateSystem=br}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(e,t){super.updateWorldMatrix(e,t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},wt=class extends vs{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=2*Er*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(.5*vr*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return 2*Er*Math.atan(Math.tan(.5*vr*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}setViewOffset(e,t,n,r,s,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(.5*vr*this.fov)/this.zoom,n=2*t,r=this.aspect*n,s=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let l=a.fullWidth,c=a.fullHeight;s+=a.offsetX*r/l,t-=a.offsetY*n/c,r*=a.width/l,n*=a.height/c}let o=this.filmOffset;o!==0&&(s+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(s,s+r,t,t-n,e,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},cr=-90,Xl=class extends yt{constructor(e,t,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new wt(cr,1,e,t);r.layers=this.layers,this.add(r);let s=new wt(cr,1,e,t);s.layers=this.layers,this.add(s);let a=new wt(cr,1,e,t);a.layers=this.layers,this.add(a);let o=new wt(cr,1,e,t);o.layers=this.layers,this.add(o);let l=new wt(cr,1,e,t);l.layers=this.layers,this.add(l);let c=new wt(cr,1,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,s,a,o,l]=t;for(let c of t)this.remove(c);if(e===br)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),s.up.set(0,0,-1),s.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),l.up.set(0,1,0),l.lookAt(0,0,-1);else{if(e!==Oa)throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+e);n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),s.up.set(0,0,1),s.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),l.up.set(0,-1,0),l.lookAt(0,0,-1)}for(let c of t)this.add(c),c.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[s,a,o,l,c,h]=this.children,p=e.getRenderTarget(),u=e.getActiveCubeFace(),d=e.getActiveMipmapLevel(),v=e.xr.enabled;e.xr.enabled=!1;let y=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,e.setRenderTarget(n,0,r),e.render(t,s),e.setRenderTarget(n,1,r),e.render(t,a),e.setRenderTarget(n,2,r),e.render(t,o),e.setRenderTarget(n,3,r),e.render(t,l),e.setRenderTarget(n,4,r),e.render(t,c),n.texture.generateMipmaps=y,e.setRenderTarget(n,5,r),e.render(t,h),e.setRenderTarget(p,u,d),e.xr.enabled=v,n.texture.needsPMREMUpdate=!0}},Xa=class extends jt{constructor(e,t,n,r,s,a,o,l,c,h){super(e=e!==void 0?e:[],t=t!==void 0?t:xr,n,r,s,a,o,l,c,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},jl=class extends jn{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];t.encoding!==void 0&&(hs("THREE.WebGLCubeRenderTarget: option.encoding has been replaced by option.colorSpace."),t.colorSpace=t.encoding===Ni?$e:Mn),this.texture=new Xa(r,t.mapping,t.wrapS,t.wrapT,t.magFilter,t.minFilter,t.format,t.type,t.anisotropy,t.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=t.generateMipmaps!==void 0&&t.generateMipmaps,this.texture.minFilter=t.minFilter!==void 0?t.minFilter:kt}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new Tr(5,5,5),s=new Ot({name:"CubemapFromEquirect",uniforms:wr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:It,blending:0});s.uniforms.tEquirect.value=t;let a=new _t(r,s),o=t.minFilter;return t.minFilter===Pa&&(t.minFilter=kt),new Xl(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t,n,r){let s=e.getRenderTarget();for(let a=0;a<6;a++)e.setRenderTarget(this,a),e.clear(t,n,r);e.setRenderTarget(s)}},yl=new A,xm=new A,Mm=new Le,Gn=class{constructor(e=new A(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=yl.subVectors(n,t).cross(xm.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t){let n=e.delta(yl),r=this.normal.dot(n);if(r===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let s=-(e.start.dot(this.normal)+this.constant)/r;return s<0||s>1?null:t.copy(e.start).addScaledVector(n,s)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Mm.getNormalMatrix(e),r=this.coplanarPoint(yl).applyMatrix4(e),s=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(s),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}},Ri=new wn,fa=new A,Ar=class{constructor(e=new Gn,t=new Gn,n=new Gn,r=new Gn,s=new Gn,a=new Gn){this.planes=[e,t,n,r,s,a]}set(e,t,n,r,s,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(s),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=2e3){let n=this.planes,r=e.elements,s=r[0],a=r[1],o=r[2],l=r[3],c=r[4],h=r[5],p=r[6],u=r[7],d=r[8],v=r[9],y=r[10],m=r[11],_=r[12],f=r[13],g=r[14],x=r[15];if(n[0].setComponents(l-s,u-c,m-d,x-_).normalize(),n[1].setComponents(l+s,u+c,m+d,x+_).normalize(),n[2].setComponents(l+a,u+h,m+v,x+f).normalize(),n[3].setComponents(l-a,u-h,m-v,x-f).normalize(),n[4].setComponents(l-o,u-p,m-y,x-g).normalize(),t===br)n[5].setComponents(l+o,u+p,m+y,x+g).normalize();else{if(t!==Oa)throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+t);n[5].setComponents(o,p,y,g).normalize()}return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Ri.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Ri.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Ri)}intersectsSprite(e){return Ri.center.set(0,0,0),Ri.radius=.7071067811865476,Ri.applyMatrix4(e.matrixWorld),this.intersectsSphere(Ri)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let s=0;s<6;s++)if(t[s].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(fa.x=r.normal.x>0?e.max.x:e.min.x,fa.y=r.normal.y>0?e.max.y:e.min.y,fa.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(fa)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Td(){let i=null,e=!1,t=null,n=null;function r(s,a){t(s,a),n=i.requestAnimationFrame(r)}return{start:function(){e!==!0&&t!==null&&(n=i.requestAnimationFrame(r),e=!0)},stop:function(){i.cancelAnimationFrame(n),e=!1},setAnimationLoop:function(s){t=s},setContext:function(s){i=s}}}function Sm(i,e){let t=e.isWebGL2,n=new WeakMap;return{get:function(r){return r.isInterleavedBufferAttribute&&(r=r.data),n.get(r)},remove:function(r){r.isInterleavedBufferAttribute&&(r=r.data);let s=n.get(r);s&&(i.deleteBuffer(s.buffer),n.delete(r))},update:function(r,s){if(r.isGLBufferAttribute){let o=n.get(r);return void((!o||o.version<r.version)&&n.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version}))}r.isInterleavedBufferAttribute&&(r=r.data);let a=n.get(r);if(a===void 0)n.set(r,(function(o,l){let c=o.array,h=o.usage,p=c.byteLength,u=i.createBuffer(),d;if(i.bindBuffer(l,u),i.bufferData(l,c,h),o.onUploadCallback(),c instanceof Float32Array)d=i.FLOAT;else if(c instanceof Uint16Array)if(o.isFloat16BufferAttribute){if(!t)throw new Error("THREE.WebGLAttributes: Usage of Float16BufferAttribute requires WebGL2.");d=i.HALF_FLOAT}else d=i.UNSIGNED_SHORT;else if(c instanceof Int16Array)d=i.SHORT;else if(c instanceof Uint32Array)d=i.UNSIGNED_INT;else if(c instanceof Int32Array)d=i.INT;else if(c instanceof Int8Array)d=i.BYTE;else if(c instanceof Uint8Array)d=i.UNSIGNED_BYTE;else{if(!(c instanceof Uint8ClampedArray))throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+c);d=i.UNSIGNED_BYTE}return{buffer:u,type:d,bytesPerElement:c.BYTES_PER_ELEMENT,version:o.version,size:p}})(r,s));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");(function(o,l,c){let h=l.array,p=l._updateRange,u=l.updateRanges;if(i.bindBuffer(c,o),p.count===-1&&u.length===0&&i.bufferSubData(c,0,h),u.length!==0){for(let d=0,v=u.length;d<v;d++){let y=u[d];t?i.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count):i.bufferSubData(c,y.start*h.BYTES_PER_ELEMENT,h.subarray(y.start,y.start+y.count))}l.clearUpdateRanges()}p.count!==-1&&(t?i.bufferSubData(c,p.offset*h.BYTES_PER_ELEMENT,h,p.offset,p.count):i.bufferSubData(c,p.offset*h.BYTES_PER_ELEMENT,h.subarray(p.offset,p.offset+p.count)),p.count=-1),l.onUploadCallback()})(a.buffer,r,s),a.version=r.version}}}}var fi=class i extends Xe{constructor(e=1,t=1,n=1,r=1){super(),this.type="PlaneGeometry",this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let s=e/2,a=t/2,o=Math.floor(n),l=Math.floor(r),c=o+1,h=l+1,p=e/o,u=t/l,d=[],v=[],y=[],m=[];for(let _=0;_<h;_++){let f=_*u-a;for(let g=0;g<c;g++){let x=g*p-s;v.push(x,-f,0),y.push(0,0,1),m.push(g/o),m.push(1-_/l)}}for(let _=0;_<l;_++)for(let f=0;f<o;f++){let g=f+c*_,x=f+c*(_+1),b=f+1+c*(_+1),M=f+1+c*_;d.push(g,x,M),d.push(x,b,M)}this.setIndex(d),this.setAttribute("position",new we(v,3)),this.setAttribute("normal",new we(y,3)),this.setAttribute("uv",new we(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.width,e.height,e.widthSegments,e.heightSegments)}},Re={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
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
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	if ( diffuseColor.a < alphaTest ) discard;
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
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
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	attribute float batchId;
	uniform highp sampler2D batchingTexture;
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
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( batchId );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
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
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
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
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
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
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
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
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	varying vec3 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif`,common:`#define PI 3.141592653589793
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
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
float luminance( const in vec3 rgb ) {
	const vec3 weights = vec3( 0.2126729, 0.7151522, 0.0721750 );
	return dot( weights, rgb );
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
} // validated`,cube_uv_reflection_fragment:`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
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
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:"gl_FragColor = linearToOutputTexel( gl_FragColor );",colorspace_pars_fragment:`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}
vec4 LinearToLinear( in vec4 value ) {
	return value;
}
vec4 LinearTosRGB( in vec4 value ) {
	return sRGBTransferOETF( value );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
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
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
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
}`,lightmap_fragment:`#ifdef USE_LIGHTMAP
	vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
	vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
	reflectedLight.indirectDiffuse += lightMapIrradiance;
#endif`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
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
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	#if defined ( LEGACY_LIGHTS )
		if ( cutoffDistance > 0.0 && decayExponent > 0.0 ) {
			return pow( saturate( - lightDistance / cutoffDistance + 1.0 ), decayExponent );
		}
		return 1.0;
	#else
		float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
		if ( cutoffDistance > 0.0 ) {
			distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
		}
		return distanceFalloff;
	#endif
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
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
#endif`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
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
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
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
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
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
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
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
#endif`,lights_physical_pars_fragment:`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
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
		vec3 iridescenceF0;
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
		float v = 0.5 / ( gv + gl );
		return saturate(v);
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
		float roughness = material.clearcoatRoughness;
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
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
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
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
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
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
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
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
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
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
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
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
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
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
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
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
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
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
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
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	gl_FragDepthEXT = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGDEPTHBUF ) && defined( USE_LOGDEPTHBUF_EXT )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		varying float vFragDepth;
		varying float vIsPerspective;
	#else
		uniform float logDepthBufFC;
	#endif
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGDEPTHBUF
	#ifdef USE_LOGDEPTHBUF_EXT
		vFragDepth = 1.0 + gl_Position.w;
		vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
	#else
		if ( isPerspectiveMatrix( projectionMatrix ) ) {
			gl_Position.z = log2( max( EPSILON, gl_Position.w + 1.0 ) ) * logDepthBufFC - 1.0;
			gl_Position.z *= gl_Position.w;
		}
	#endif
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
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
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS ) && defined( MORPHTARGETS_TEXTURE )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		objectNormal += morphNormal0 * morphTargetInfluences[ 0 ];
		objectNormal += morphNormal1 * morphTargetInfluences[ 1 ];
		objectNormal += morphNormal2 * morphTargetInfluences[ 2 ];
		objectNormal += morphNormal3 * morphTargetInfluences[ 3 ];
	#endif
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	uniform float morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
		uniform sampler2DArray morphTargetsTexture;
		uniform ivec2 morphTargetsTextureSize;
		vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
			int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
			int y = texelIndex / morphTargetsTextureSize.x;
			int x = texelIndex - y * morphTargetsTextureSize.x;
			ivec3 morphUV = ivec3( x, y, morphTargetIndex );
			return texelFetch( morphTargetsTexture, morphUV, 0 );
		}
	#else
		#ifndef USE_MORPHNORMALS
			uniform float morphTargetInfluences[ 8 ];
		#else
			uniform float morphTargetInfluences[ 4 ];
		#endif
	#endif
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	#ifdef MORPHTARGETS_TEXTURE
		for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
			if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
		}
	#else
		transformed += morphTarget0 * morphTargetInfluences[ 0 ];
		transformed += morphTarget1 * morphTargetInfluences[ 1 ];
		transformed += morphTarget2 * morphTargetInfluences[ 2 ];
		transformed += morphTarget3 * morphTargetInfluences[ 3 ];
		#ifndef USE_MORPHNORMALS
			transformed += morphTarget4 * morphTargetInfluences[ 4 ];
			transformed += morphTarget5 * morphTargetInfluences[ 5 ];
			transformed += morphTarget6 * morphTargetInfluences[ 6 ];
			transformed += morphTarget7 * morphTargetInfluences[ 7 ];
		#endif
	#endif
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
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
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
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
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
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
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;
const vec3 PackFactors = vec3( 256. * 256. * 256., 256. * 256., 256. );
const vec4 UnpackFactors = UnpackDownscale / vec4( PackFactors, 1. );
const float ShiftRight8 = 1. / 256.;
vec4 packDepthToRGBA( const in float v ) {
	vec4 r = vec4( fract( v * PackFactors ), v );
	r.yzw -= r.xyz * ShiftRight8;	return r * PackUpscale;
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors );
}
vec2 packDepthToRG( in highp float v ) {
	return packDepthToRGBA( v ).yx;
}
float unpackRGToDepth( const in highp vec2 v ) {
	return unpackRGBAToDepth( vec4( v.xy, 0.0, 0.0 ) );
}
vec4 pack2HalfToRGBA( vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return shadow;
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
		vec3 lightToPosition = shadowCoord.xyz;
		float dp = ( length( lightToPosition ) - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );		dp += shadowBias;
		vec3 bd3D = normalize( lightToPosition );
		#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
			vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
			return (
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
				texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
			) * ( 1.0 / 9.0 );
		#else
			return texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
		#endif
	}
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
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
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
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
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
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
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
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
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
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
vec3 OptimizedCineonToneMapping( vec3 color ) {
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
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color *= toneMappingExposure;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	return color;
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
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
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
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
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
		vec3 refractedRayExit = position + transmissionRay;
		vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
		vec2 refractionCoords = ndcPos.xy / ndcPos.w;
		refractionCoords += 1.0;
		refractionCoords /= 2.0;
		vec4 transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
		vec3 transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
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
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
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
}`,depth_frag:`#if DEPTH_PACKING == 3200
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#endif
}`,distanceRGBA_vert:`#define DISTANCE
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
}`,distanceRGBA_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( 1.0 );
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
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
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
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
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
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
}`,meshbasic_frag:`uniform vec3 diffuse;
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,meshlambert_vert:`#define LAMBERT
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
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,meshmatcap_vert:`#define MATCAP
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
}`,meshmatcap_frag:`#define MATCAP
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,meshnormal_vert:`#define NORMAL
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
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), opacity );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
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
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,meshphysical_vert:`#define STANDARD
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
}`,meshphysical_frag:`#define STANDARD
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
#include <packing>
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
#include <cube_uv_reflection_fragment>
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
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
}`,meshtoon_vert:`#define TOON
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
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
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
	#include <clipping_planes_fragment>
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,points_vert:`uniform float size;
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
}`,points_frag:`uniform vec3 diffuse;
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
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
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
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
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
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix * vec4( 0.0, 0.0, 0.0, 1.0 );
	vec2 scale;
	scale.x = length( vec3( modelMatrix[ 0 ].x, modelMatrix[ 0 ].y, modelMatrix[ 0 ].z ) );
	scale.y = length( vec3( modelMatrix[ 1 ].x, modelMatrix[ 1 ].y, modelMatrix[ 1 ].z ) );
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
}`,sprite_frag:`uniform vec3 diffuse;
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
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	vec4 diffuseColor = vec4( diffuse, opacity );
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
}`},he={common:{diffuse:{value:new ge(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Le},alphaMap:{value:null},alphaMapTransform:{value:new Le},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Le}},envmap:{envMap:{value:null},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Le}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Le}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Le},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Le},normalScale:{value:new ae(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Le},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Le}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Le}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Le}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new ge(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new ge(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Le},alphaTest:{value:0},uvTransform:{value:new Le}},sprite:{diffuse:{value:new ge(16777215)},opacity:{value:1},center:{value:new ae(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Le},alphaMap:{value:null},alphaMapTransform:{value:new Le},alphaTest:{value:0}}},yn={basic:{uniforms:Dt([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.fog]),vertexShader:Re.meshbasic_vert,fragmentShader:Re.meshbasic_frag},lambert:{uniforms:Dt([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.fog,he.lights,{emissive:{value:new ge(0)}}]),vertexShader:Re.meshlambert_vert,fragmentShader:Re.meshlambert_frag},phong:{uniforms:Dt([he.common,he.specularmap,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.fog,he.lights,{emissive:{value:new ge(0)},specular:{value:new ge(1118481)},shininess:{value:30}}]),vertexShader:Re.meshphong_vert,fragmentShader:Re.meshphong_frag},standard:{uniforms:Dt([he.common,he.envmap,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.roughnessmap,he.metalnessmap,he.fog,he.lights,{emissive:{value:new ge(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Re.meshphysical_vert,fragmentShader:Re.meshphysical_frag},toon:{uniforms:Dt([he.common,he.aomap,he.lightmap,he.emissivemap,he.bumpmap,he.normalmap,he.displacementmap,he.gradientmap,he.fog,he.lights,{emissive:{value:new ge(0)}}]),vertexShader:Re.meshtoon_vert,fragmentShader:Re.meshtoon_frag},matcap:{uniforms:Dt([he.common,he.bumpmap,he.normalmap,he.displacementmap,he.fog,{matcap:{value:null}}]),vertexShader:Re.meshmatcap_vert,fragmentShader:Re.meshmatcap_frag},points:{uniforms:Dt([he.points,he.fog]),vertexShader:Re.points_vert,fragmentShader:Re.points_frag},dashed:{uniforms:Dt([he.common,he.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Re.linedashed_vert,fragmentShader:Re.linedashed_frag},depth:{uniforms:Dt([he.common,he.displacementmap]),vertexShader:Re.depth_vert,fragmentShader:Re.depth_frag},normal:{uniforms:Dt([he.common,he.bumpmap,he.normalmap,he.displacementmap,{opacity:{value:1}}]),vertexShader:Re.meshnormal_vert,fragmentShader:Re.meshnormal_frag},sprite:{uniforms:Dt([he.sprite,he.fog]),vertexShader:Re.sprite_vert,fragmentShader:Re.sprite_frag},background:{uniforms:{uvTransform:{value:new Le},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Re.background_vert,fragmentShader:Re.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1}},vertexShader:Re.backgroundCube_vert,fragmentShader:Re.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Re.cube_vert,fragmentShader:Re.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Re.equirect_vert,fragmentShader:Re.equirect_frag},distanceRGBA:{uniforms:Dt([he.common,he.displacementmap,{referencePosition:{value:new A},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Re.distanceRGBA_vert,fragmentShader:Re.distanceRGBA_frag},shadow:{uniforms:Dt([he.lights,he.fog,{color:{value:new ge(0)},opacity:{value:1}}]),vertexShader:Re.shadow_vert,fragmentShader:Re.shadow_frag}};yn.physical={uniforms:Dt([yn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Le},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Le},clearcoatNormalScale:{value:new ae(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Le},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Le},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Le},sheen:{value:0},sheenColor:{value:new ge(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Le},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Le},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Le},transmissionSamplerSize:{value:new ae},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Le},attenuationDistance:{value:0},attenuationColor:{value:new ge(0)},specularColor:{value:new ge(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Le},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Le},anisotropyVector:{value:new ae},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Le}}]),vertexShader:Re.meshphysical_vert,fragmentShader:Re.meshphysical_frag};var ga={r:0,b:0,g:0};function bm(i,e,t,n,r,s,a){let o=new ge(0),l,c,h=s===!0?0:1,p=null,u=0,d=null;function v(y,m){y.getRGB(ga,Ed(i)),n.buffers.color.setClear(ga.r,ga.g,ga.b,m,a)}return{getClearColor:function(){return o},setClearColor:function(y,m=1){o.set(y),h=m,v(o,h)},getClearAlpha:function(){return h},setClearAlpha:function(y){h=y,v(o,h)},render:function(y,m){let _=!1,f=m.isScene===!0?m.background:null;f&&f.isTexture&&(f=(m.backgroundBlurriness>0?t:e).get(f)),f===null?v(o,h):f&&f.isColor&&(v(f,1),_=!0);let g=i.xr.getEnvironmentBlendMode();g==="additive"?n.buffers.color.setClear(0,0,0,1,a):g==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,a),(i.autoClear||_)&&i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil),f&&(f.isCubeTexture||f.mapping===uo)?(c===void 0&&(c=new _t(new Tr(1,1,1),new Ot({name:"BackgroundCubeMaterial",uniforms:wr(yn.backgroundCube.uniforms),vertexShader:yn.backgroundCube.vertexShader,fragmentShader:yn.backgroundCube.fragmentShader,side:It,depthTest:!1,depthWrite:!1,fog:!1})),c.geometry.deleteAttribute("normal"),c.geometry.deleteAttribute("uv"),c.onBeforeRender=function(x,b,M){this.matrixWorld.copyPosition(M.matrixWorld)},Object.defineProperty(c.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(c)),c.material.uniforms.envMap.value=f,c.material.uniforms.flipEnvMap.value=f.isCubeTexture&&f.isRenderTargetTexture===!1?-1:1,c.material.uniforms.backgroundBlurriness.value=m.backgroundBlurriness,c.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,c.material.toneMapped=Ye.getTransfer(f.colorSpace)!==et,p===f&&u===f.version&&d===i.toneMapping||(c.material.needsUpdate=!0,p=f,u=f.version,d=i.toneMapping),c.layers.enableAll(),y.unshift(c,c.geometry,c.material,0,0,null)):f&&f.isTexture&&(l===void 0&&(l=new _t(new fi(2,2),new Ot({name:"BackgroundMaterial",uniforms:wr(yn.background.uniforms),vertexShader:yn.background.vertexShader,fragmentShader:yn.background.fragmentShader,side:pi,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=f,l.material.uniforms.backgroundIntensity.value=m.backgroundIntensity,l.material.toneMapped=Ye.getTransfer(f.colorSpace)!==et,f.matrixAutoUpdate===!0&&f.updateMatrix(),l.material.uniforms.uvTransform.value.copy(f.matrix),p===f&&u===f.version&&d===i.toneMapping||(l.material.needsUpdate=!0,p=f,u=f.version,d=i.toneMapping),l.layers.enableAll(),y.unshift(l,l.geometry,l.material,0,0,null))}}}function Em(i,e,t,n){let r=i.getParameter(i.MAX_VERTEX_ATTRIBS),s=n.isWebGL2?null:e.get("OES_vertex_array_object"),a=n.isWebGL2||s!==null,o={},l=d(null),c=l,h=!1;function p(b){return n.isWebGL2?i.bindVertexArray(b):s.bindVertexArrayOES(b)}function u(b){return n.isWebGL2?i.deleteVertexArray(b):s.deleteVertexArrayOES(b)}function d(b){let M=[],S=[],I=[];for(let U=0;U<r;U++)M[U]=0,S[U]=0,I[U]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:M,enabledAttributes:S,attributeDivisors:I,object:b,attributes:{},index:null}}function v(){let b=c.newAttributes;for(let M=0,S=b.length;M<S;M++)b[M]=0}function y(b){m(b,0)}function m(b,M){let S=c.newAttributes,I=c.enabledAttributes,U=c.attributeDivisors;S[b]=1,I[b]===0&&(i.enableVertexAttribArray(b),I[b]=1),U[b]!==M&&((n.isWebGL2?i:e.get("ANGLE_instanced_arrays"))[n.isWebGL2?"vertexAttribDivisor":"vertexAttribDivisorANGLE"](b,M),U[b]=M)}function _(){let b=c.newAttributes,M=c.enabledAttributes;for(let S=0,I=M.length;S<I;S++)M[S]!==b[S]&&(i.disableVertexAttribArray(S),M[S]=0)}function f(b,M,S,I,U,L,F){F===!0?i.vertexAttribIPointer(b,M,S,U,L):i.vertexAttribPointer(b,M,S,I,U,L)}function g(){x(),h=!0,c!==l&&(c=l,p(c.object))}function x(){l.geometry=null,l.program=null,l.wireframe=!1}return{setup:function(b,M,S,I,U){let L=!1;if(a){let F=(function(C,B,k){let ie=k.wireframe===!0,le=o[C.id];le===void 0&&(le={},o[C.id]=le);let K=le[B.id];K===void 0&&(K={},le[B.id]=K);let j=K[ie];return j===void 0&&(j=d(n.isWebGL2?i.createVertexArray():s.createVertexArrayOES()),K[ie]=j),j})(I,S,M);c!==F&&(c=F,p(c.object)),L=(function(C,B,k,ie){let le=c.attributes,K=B.attributes,j=0,J=k.getAttributes();for(let H in J)if(J[H].location>=0){let Z=le[H],ce=K[H];if(ce===void 0&&(H==="instanceMatrix"&&C.instanceMatrix&&(ce=C.instanceMatrix),H==="instanceColor"&&C.instanceColor&&(ce=C.instanceColor)),Z===void 0||Z.attribute!==ce||ce&&Z.data!==ce.data)return!0;j++}return c.attributesNum!==j||c.index!==ie})(b,I,S,U),L&&(function(C,B,k,ie){let le={},K=B.attributes,j=0,J=k.getAttributes();for(let H in J)if(J[H].location>=0){let Z=K[H];Z===void 0&&(H==="instanceMatrix"&&C.instanceMatrix&&(Z=C.instanceMatrix),H==="instanceColor"&&C.instanceColor&&(Z=C.instanceColor));let ce={};ce.attribute=Z,Z&&Z.data&&(ce.data=Z.data),le[H]=ce,j++}c.attributes=le,c.attributesNum=j,c.index=ie})(b,I,S,U)}else{let F=M.wireframe===!0;c.geometry===I.id&&c.program===S.id&&c.wireframe===F||(c.geometry=I.id,c.program=S.id,c.wireframe=F,L=!0)}U!==null&&t.update(U,i.ELEMENT_ARRAY_BUFFER),(L||h)&&(h=!1,(function(F,C,B,k){if(n.isWebGL2===!1&&(F.isInstancedMesh||k.isInstancedBufferGeometry)&&e.get("ANGLE_instanced_arrays")===null)return;v();let ie=k.attributes,le=B.getAttributes(),K=C.defaultAttributeValues;for(let j in le){let J=le[j];if(J.location>=0){let H=ie[j];if(H===void 0&&(j==="instanceMatrix"&&F.instanceMatrix&&(H=F.instanceMatrix),j==="instanceColor"&&F.instanceColor&&(H=F.instanceColor)),H!==void 0){let Z=H.normalized,ce=H.itemSize,E=t.get(H);if(E===void 0)continue;let w=E.buffer,z=E.type,Y=E.bytesPerElement,P=n.isWebGL2===!0&&(z===i.INT||z===i.UNSIGNED_INT||H.gpuType===dd);if(H.isInterleavedBufferAttribute){let q=H.data,N=q.stride,O=H.offset;if(q.isInstancedInterleavedBuffer){for(let G=0;G<J.locationSize;G++)m(J.location+G,q.meshPerAttribute);F.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=q.meshPerAttribute*q.count)}else for(let G=0;G<J.locationSize;G++)y(J.location+G);i.bindBuffer(i.ARRAY_BUFFER,w);for(let G=0;G<J.locationSize;G++)f(J.location+G,ce/J.locationSize,z,Z,N*Y,(O+ce/J.locationSize*G)*Y,P)}else{if(H.isInstancedBufferAttribute){for(let q=0;q<J.locationSize;q++)m(J.location+q,H.meshPerAttribute);F.isInstancedMesh!==!0&&k._maxInstanceCount===void 0&&(k._maxInstanceCount=H.meshPerAttribute*H.count)}else for(let q=0;q<J.locationSize;q++)y(J.location+q);i.bindBuffer(i.ARRAY_BUFFER,w);for(let q=0;q<J.locationSize;q++)f(J.location+q,ce/J.locationSize,z,Z,ce*Y,ce/J.locationSize*q*Y,P)}}else if(K!==void 0){let Z=K[j];if(Z!==void 0)switch(Z.length){case 2:i.vertexAttrib2fv(J.location,Z);break;case 3:i.vertexAttrib3fv(J.location,Z);break;case 4:i.vertexAttrib4fv(J.location,Z);break;default:i.vertexAttrib1fv(J.location,Z)}}}}_()})(b,M,S,I),U!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(U).buffer))},reset:g,resetDefaultState:x,dispose:function(){g();for(let b in o){let M=o[b];for(let S in M){let I=M[S];for(let U in I)u(I[U].object),delete I[U];delete M[S]}delete o[b]}},releaseStatesOfGeometry:function(b){if(o[b.id]===void 0)return;let M=o[b.id];for(let S in M){let I=M[S];for(let U in I)u(I[U].object),delete I[U];delete M[S]}delete o[b.id]},releaseStatesOfProgram:function(b){for(let M in o){let S=o[M];if(S[b.id]===void 0)continue;let I=S[b.id];for(let U in I)u(I[U].object),delete I[U];delete S[b.id]}},initAttributes:v,enableAttribute:y,disableUnusedAttributes:_}}function Tm(i,e,t,n){let r=n.isWebGL2,s;this.setMode=function(a){s=a},this.render=function(a,o){i.drawArrays(s,a,o),t.update(o,s,1)},this.renderInstances=function(a,o,l){if(l===0)return;let c,h;if(r)c=i,h="drawArraysInstanced";else if(c=e.get("ANGLE_instanced_arrays"),h="drawArraysInstancedANGLE",c===null)return void console.error("THREE.WebGLBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");c[h](s,a,o,l),t.update(o,s,l)},this.renderMultiDraw=function(a,o,l){if(l===0)return;let c=e.get("WEBGL_multi_draw");if(c===null)for(let h=0;h<l;h++)this.render(a[h],o[h]);else{c.multiDrawArraysWEBGL(s,a,0,o,0,l);let h=0;for(let p=0;p<l;p++)h+=o[p];t.update(h,s,1)}}}function wm(i,e,t){let n;function r(x){if(x==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";x="mediump"}return x==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let s=typeof WebGL2RenderingContext<"u"&&i.constructor.name==="WebGL2RenderingContext",a=t.precision!==void 0?t.precision:"highp",o=r(a);o!==a&&(console.warn("THREE.WebGLRenderer:",a,"not supported, using",o,"instead."),a=o);let l=s||e.has("WEBGL_draw_buffers"),c=t.logarithmicDepthBuffer===!0,h=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),u=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),v=i.getParameter(i.MAX_VERTEX_ATTRIBS),y=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),m=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),f=p>0,g=s||e.has("OES_texture_float");return{isWebGL2:s,drawBuffers:l,getMaxAnisotropy:function(){if(n!==void 0)return n;if(e.has("EXT_texture_filter_anisotropic")===!0){let x=e.get("EXT_texture_filter_anisotropic");n=i.getParameter(x.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else n=0;return n},getMaxPrecision:r,precision:a,logarithmicDepthBuffer:c,maxTextures:h,maxVertexTextures:p,maxTextureSize:u,maxCubemapSize:d,maxAttributes:v,maxVertexUniforms:y,maxVaryings:m,maxFragmentUniforms:_,vertexTextures:f,floatFragmentTextures:g,floatVertexTextures:f&&g,maxSamples:s?i.getParameter(i.MAX_SAMPLES):0}}function Am(i){let e=this,t=null,n=0,r=!1,s=!1,a=new Gn,o=new Le,l={value:null,needsUpdate:!1};function c(h,p,u,d){let v=h!==null?h.length:0,y=null;if(v!==0){if(y=l.value,d!==!0||y===null){let m=u+4*v,_=p.matrixWorldInverse;o.getNormalMatrix(_),(y===null||y.length<m)&&(y=new Float32Array(m));for(let f=0,g=u;f!==v;++f,g+=4)a.copy(h[f]).applyMatrix4(_,o),a.normal.toArray(y,g),y[g+3]=a.constant}l.value=y,l.needsUpdate=!0}return e.numPlanes=v,e.numIntersection=0,y}this.uniform=l,this.numPlanes=0,this.numIntersection=0,this.init=function(h,p){let u=h.length!==0||p||n!==0||r;return r=p,n=h.length,u},this.beginShadows=function(){s=!0,c(null)},this.endShadows=function(){s=!1},this.setGlobalState=function(h,p){t=c(h,p,0)},this.setState=function(h,p,u){let d=h.clippingPlanes,v=h.clipIntersection,y=h.clipShadows,m=i.get(h);if(!r||d===null||d.length===0||s&&!y)s?c(null):(function(){l.value!==t&&(l.value=t,l.needsUpdate=n>0),e.numPlanes=n,e.numIntersection=0})();else{let _=s?0:n,f=4*_,g=m.clippingState||null;l.value=g,g=c(d,p,f,u);for(let x=0;x!==f;++x)g[x]=t[x];m.clippingState=g,this.numIntersection=v?this.numPlanes:0,this.numPlanes+=_}}}function Rm(i){let e=new WeakMap;function t(r,s){return s===Nl?r.mapping=xr:s===Ol&&(r.mapping=Mr),r}function n(r){let s=r.target;s.removeEventListener("dispose",n);let a=e.get(s);a!==void 0&&(e.delete(s),a.dispose())}return{get:function(r){if(r&&r.isTexture){let s=r.mapping;if(s===Nl||s===Ol){if(e.has(r))return t(e.get(r).texture,r.mapping);{let a=r.image;if(a&&a.height>0){let o=new jl(a.height/2);return o.fromEquirectangularTexture(i,r),e.set(r,o),r.addEventListener("dispose",n),t(o.texture,r.mapping)}return null}}}return r},dispose:function(){e=new WeakMap}}}var ja=class extends vs{constructor(e=-1,t=1,n=1,r=-1,s=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=s,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,s,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=s,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,s=n-e,a=n+e,o=r+t,l=r-t;if(this.view!==null&&this.view.enabled){let c=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;s+=c*this.view.offsetX,a=s+c*this.view.width,o-=h*this.view.offsetY,l=o-h*this.view.height}this.projectionMatrix.makeOrthographic(s,a,o,l,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},wu=[.125,.215,.35,.446,.526,.582],rs=20,xl=new ja,Au=new ge,Ml=null,Sl=0,bl=0,Ci=(1+Math.sqrt(5))/2,hr=1/Ci,Ru=[new A(1,1,1),new A(-1,1,1),new A(1,1,-1),new A(-1,1,-1),new A(0,Ci,hr),new A(0,Ci,-hr),new A(hr,0,Ci),new A(-hr,0,Ci),new A(Ci,hr,0),new A(-Ci,hr,0)],Rr=class{constructor(e){this._renderer=e,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(e,t=0,n=.1,r=100){Ml=this._renderer.getRenderTarget(),Sl=this._renderer.getActiveCubeFace(),bl=this._renderer.getActiveMipmapLevel(),this._setSize(256);let s=this._allocateTargets();return s.depthBuffer=!0,this._sceneToCubeUV(e,n,r,s),t>0&&this._blur(s,0,0,t),this._applyPMREM(s),this._cleanup(s),s}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Lu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Pu(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(e){this._lodMax=Math.floor(Math.log2(e)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let e=0;e<this._lodPlanes.length;e++)this._lodPlanes[e].dispose()}_cleanup(e){this._renderer.setRenderTarget(Ml,Sl,bl),e.scissorTest=!1,va(e,0,0,e.width,e.height)}_fromTexture(e,t){e.mapping===xr||e.mapping===Mr?this._setSize(e.image.length===0?16:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4),Ml=this._renderer.getRenderTarget(),Sl=this._renderer.getActiveCubeFace(),bl=this._renderer.getActiveMipmapLevel();let n=t||this._allocateTargets();return this._textureToCubeUV(e,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let e=3*Math.max(this._cubeSize,112),t=4*this._cubeSize,n={magFilter:kt,minFilter:kt,generateMipmaps:!1,type:fs,format:xn,colorSpace:Xn,depthBuffer:!1},r=Cu(e,t,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==e||this._pingPongRenderTarget.height!==t){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Cu(e,t,n);let{_lodMax:s}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=(function(a){let o=[],l=[],c=[],h=a,p=a-4+1+wu.length;for(let u=0;u<p;u++){let d=Math.pow(2,h);l.push(d);let v=1/d;u>a-4?v=wu[u-a+4-1]:u===0&&(v=0),c.push(v);let y=1/(d-2),m=-y,_=1+y,f=[m,m,_,m,_,_,m,m,_,_,m,_],g=6,x=6,b=3,M=2,S=1,I=new Float32Array(b*x*g),U=new Float32Array(M*x*g),L=new Float32Array(S*x*g);for(let C=0;C<g;C++){let B=C%3*2/3-1,k=C>2?0:-1,ie=[B,k,0,B+2/3,k,0,B+2/3,k+1,0,B,k,0,B+2/3,k+1,0,B,k+1,0];I.set(ie,b*x*C),U.set(f,M*x*C);let le=[C,C,C,C,C,C];L.set(le,S*x*C)}let F=new Xe;F.setAttribute("position",new ze(I,b)),F.setAttribute("uv",new ze(U,M)),F.setAttribute("faceIndex",new ze(L,S)),o.push(F),h>4&&h--}return{lodPlanes:o,sizeLods:l,sigmas:c}})(s)),this._blurMaterial=(function(a,o,l){let c=new Float32Array(rs),h=new A(0,1,0);return new Ot({name:"SphericalGaussianBlur",defines:{n:rs,CUBEUV_TEXEL_WIDTH:1/o,CUBEUV_TEXEL_HEIGHT:1/l,CUBEUV_MAX_MIP:`${a}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:c},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:h}},vertexShader:Xc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:0,depthTest:!1,depthWrite:!1})})(s,e,t)}return r}_compileMaterial(e){let t=new _t(this._lodPlanes[0],e);this._renderer.compile(t,xl)}_sceneToCubeUV(e,t,n,r){let s=new wt(90,1,t,n),a=[1,-1,1,1,1,1],o=[1,1,1,-1,-1,-1],l=this._renderer,c=l.autoClear,h=l.toneMapping;l.getClearColor(Au),l.toneMapping=ui,l.autoClear=!1;let p=new Yn({name:"PMREM.Background",side:It,depthWrite:!1,depthTest:!1}),u=new _t(new Tr,p),d=!1,v=e.background;v?v.isColor&&(p.color.copy(v),e.background=null,d=!0):(p.color.copy(Au),d=!0);for(let y=0;y<6;y++){let m=y%3;m===0?(s.up.set(0,a[y],0),s.lookAt(o[y],0,0)):m===1?(s.up.set(0,0,a[y]),s.lookAt(0,o[y],0)):(s.up.set(0,a[y],0),s.lookAt(0,0,o[y]));let _=this._cubeSize;va(r,m*_,y>2?_:0,_,_),l.setRenderTarget(r),d&&l.render(u,s),l.render(e,s)}u.geometry.dispose(),u.material.dispose(),l.toneMapping=h,l.autoClear=c,e.background=v}_textureToCubeUV(e,t){let n=this._renderer,r=e.mapping===xr||e.mapping===Mr;r?(this._cubemapMaterial===null&&(this._cubemapMaterial=Lu()),this._cubemapMaterial.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Pu());let s=r?this._cubemapMaterial:this._equirectMaterial,a=new _t(this._lodPlanes[0],s);s.uniforms.envMap.value=e;let o=this._cubeSize;va(t,0,0,3*o,2*o),n.setRenderTarget(t),n.render(a,xl)}_applyPMREM(e){let t=this._renderer,n=t.autoClear;t.autoClear=!1;for(let r=1;r<this._lodPlanes.length;r++){let s=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Ru[(r-1)%Ru.length];this._blur(e,r-1,r,s,a)}t.autoClear=n}_blur(e,t,n,r,s){let a=this._pingPongRenderTarget;this._halfBlur(e,a,t,n,r,"latitudinal",s),this._halfBlur(a,e,n,n,r,"longitudinal",s)}_halfBlur(e,t,n,r,s,a,o){let l=this._renderer,c=this._blurMaterial;a!=="latitudinal"&&a!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=new _t(this._lodPlanes[r],c),p=c.uniforms,u=this._sizeLods[n]-1,d=isFinite(s)?Math.PI/(2*u):2*Math.PI/39,v=s/d,y=isFinite(s)?1+Math.floor(3*v):rs;y>rs&&console.warn(`sigmaRadians, ${s}, is too large and will clip, as it requested ${y} samples when the maximum is set to 20`);let m=[],_=0;for(let x=0;x<rs;++x){let b=x/v,M=Math.exp(-b*b/2);m.push(M),x===0?_+=M:x<y&&(_+=2*M)}for(let x=0;x<m.length;x++)m[x]=m[x]/_;p.envMap.value=e.texture,p.samples.value=y,p.weights.value=m,p.latitudinal.value=a==="latitudinal",o&&(p.poleAxis.value=o);let{_lodMax:f}=this;p.dTheta.value=d,p.mipInt.value=f-n;let g=this._sizeLods[r];va(t,3*g*(r>f-4?r-f+4:0),4*(this._cubeSize-g),3*g,2*g),l.setRenderTarget(t),l.render(h,xl)}};function Cu(i,e,t){let n=new jn(i,e,t);return n.texture.mapping=uo,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function va(i,e,t,n,r){i.viewport.set(e,t,n,r),i.scissor.set(e,t,n,r)}function Pu(){return new Ot({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Xc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Lu(){return new Ot({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Xc(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:0,depthTest:!1,depthWrite:!1})}function Xc(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function Cm(i){let e=new WeakMap,t=null;function n(r){let s=r.target;s.removeEventListener("dispose",n);let a=e.get(s);a!==void 0&&(e.delete(s),a.dispose())}return{get:function(r){if(r&&r.isTexture){let s=r.mapping,a=s===Nl||s===Ol,o=s===xr||s===Mr;if(a||o){if(r.isRenderTargetTexture&&r.needsPMREMUpdate===!0){r.needsPMREMUpdate=!1;let l=e.get(r);return t===null&&(t=new Rr(i)),l=a?t.fromEquirectangular(r,l):t.fromCubemap(r,l),e.set(r,l),l.texture}if(e.has(r))return e.get(r).texture;{let l=r.image;if(a&&l&&l.height>0||o&&l&&(function(c){let h=0,p=6;for(let u=0;u<p;u++)c[u]!==void 0&&h++;return h===p})(l)){t===null&&(t=new Rr(i));let c=a?t.fromEquirectangular(r):t.fromCubemap(r);return e.set(r,c),r.addEventListener("dispose",n),c.texture}return null}}}return r},dispose:function(){e=new WeakMap,t!==null&&(t.dispose(),t=null)}}}function Pm(i){let e={};function t(n){if(e[n]!==void 0)return e[n];let r;switch(n){case"WEBGL_depth_texture":r=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":r=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":r=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":r=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:r=i.getExtension(n)}return e[n]=r,r}return{has:function(n){return t(n)!==null},init:function(n){n.isWebGL2?(t("EXT_color_buffer_float"),t("WEBGL_clip_cull_distance")):(t("WEBGL_depth_texture"),t("OES_texture_float"),t("OES_texture_half_float"),t("OES_texture_half_float_linear"),t("OES_standard_derivatives"),t("OES_element_index_uint"),t("OES_vertex_array_object"),t("ANGLE_instanced_arrays")),t("OES_texture_float_linear"),t("EXT_color_buffer_half_float"),t("WEBGL_multisampled_render_to_texture")},get:function(n){let r=t(n);return r===null&&console.warn("THREE.WebGLRenderer: "+n+" extension not supported."),r}}}function Lm(i,e,t,n){let r={},s=new WeakMap;function a(l){let c=l.target;c.index!==null&&e.remove(c.index);for(let p in c.attributes)e.remove(c.attributes[p]);for(let p in c.morphAttributes){let u=c.morphAttributes[p];for(let d=0,v=u.length;d<v;d++)e.remove(u[d])}c.removeEventListener("dispose",a),delete r[c.id];let h=s.get(c);h&&(e.remove(h),s.delete(c)),n.releaseStatesOfGeometry(c),c.isInstancedBufferGeometry===!0&&delete c._maxInstanceCount,t.memory.geometries--}function o(l){let c=[],h=l.index,p=l.attributes.position,u=0;if(h!==null){let y=h.array;u=h.version;for(let m=0,_=y.length;m<_;m+=3){let f=y[m+0],g=y[m+1],x=y[m+2];c.push(f,g,g,x,x,f)}}else{if(p===void 0)return;{let y=p.array;u=p.version;for(let m=0,_=y.length/3-1;m<_;m+=3){let f=m+0,g=m+1,x=m+2;c.push(f,g,g,x,x,f)}}}let d=new(Sd(c)?Wa:Va)(c,1);d.version=u;let v=s.get(l);v&&e.remove(v),s.set(l,d)}return{get:function(l,c){return r[c.id]===!0||(c.addEventListener("dispose",a),r[c.id]=!0,t.memory.geometries++),c},update:function(l){let c=l.attributes;for(let p in c)e.update(c[p],i.ARRAY_BUFFER);let h=l.morphAttributes;for(let p in h){let u=h[p];for(let d=0,v=u.length;d<v;d++)e.update(u[d],i.ARRAY_BUFFER)}},getWireframeAttribute:function(l){let c=s.get(l);if(c){let h=l.index;h!==null&&c.version<h.version&&o(l)}else o(l);return s.get(l)}}}function Im(i,e,t,n){let r=n.isWebGL2,s,a,o;this.setMode=function(l){s=l},this.setIndex=function(l){a=l.type,o=l.bytesPerElement},this.render=function(l,c){i.drawElements(s,c,a,l*o),t.update(c,s,1)},this.renderInstances=function(l,c,h){if(h===0)return;let p,u;if(r)p=i,u="drawElementsInstanced";else if(p=e.get("ANGLE_instanced_arrays"),u="drawElementsInstancedANGLE",p===null)return void console.error("THREE.WebGLIndexedBufferRenderer: using THREE.InstancedBufferGeometry but hardware does not support extension ANGLE_instanced_arrays.");p[u](s,c,a,l*o,h),t.update(c,s,h)},this.renderMultiDraw=function(l,c,h){if(h===0)return;let p=e.get("WEBGL_multi_draw");if(p===null)for(let u=0;u<h;u++)this.render(l[u]/o,c[u]);else{p.multiDrawElementsWEBGL(s,c,0,a,l,0,h);let u=0;for(let d=0;d<h;d++)u+=c[d];t.update(u,s,1)}}}function Um(i){let e={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:{geometries:0,textures:0},render:e,programs:null,autoReset:!0,reset:function(){e.calls=0,e.triangles=0,e.points=0,e.lines=0},update:function(t,n,r){switch(e.calls++,n){case i.TRIANGLES:e.triangles+=r*(t/3);break;case i.LINES:e.lines+=r*(t/2);break;case i.LINE_STRIP:e.lines+=r*(t-1);break;case i.LINE_LOOP:e.lines+=r*t;break;case i.POINTS:e.points+=r*t;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",n)}}}}function Dm(i,e){return i[0]-e[0]}function Nm(i,e){return Math.abs(e[1])-Math.abs(i[1])}function Om(i,e,t){let n={},r=new Float32Array(8),s=new WeakMap,a=new Ke,o=[];for(let l=0;l<8;l++)o[l]=[l,0];return{update:function(l,c,h){let p=l.morphTargetInfluences;if(e.isWebGL2===!0){let u=c.morphAttributes.position||c.morphAttributes.normal||c.morphAttributes.color,d=u!==void 0?u.length:0,v=s.get(c);if(v===void 0||v.count!==d){let B=function(){F.dispose(),s.delete(c),c.removeEventListener("dispose",B)};v!==void 0&&v.texture.dispose();let _=c.morphAttributes.position!==void 0,f=c.morphAttributes.normal!==void 0,g=c.morphAttributes.color!==void 0,x=c.morphAttributes.position||[],b=c.morphAttributes.normal||[],M=c.morphAttributes.color||[],S=0;_===!0&&(S=1),f===!0&&(S=2),g===!0&&(S=3);let I=c.attributes.position.count*S,U=1;I>e.maxTextureSize&&(U=Math.ceil(I/e.maxTextureSize),I=e.maxTextureSize);let L=new Float32Array(I*U*4*d),F=new Ha(L,I,U,d);F.type=ci,F.needsUpdate=!0;let C=4*S;for(let k=0;k<d;k++){let ie=x[k],le=b[k],K=M[k],j=I*U*4*k;for(let J=0;J<ie.count;J++){let H=J*C;_===!0&&(a.fromBufferAttribute(ie,J),L[j+H+0]=a.x,L[j+H+1]=a.y,L[j+H+2]=a.z,L[j+H+3]=0),f===!0&&(a.fromBufferAttribute(le,J),L[j+H+4]=a.x,L[j+H+5]=a.y,L[j+H+6]=a.z,L[j+H+7]=0),g===!0&&(a.fromBufferAttribute(K,J),L[j+H+8]=a.x,L[j+H+9]=a.y,L[j+H+10]=a.z,L[j+H+11]=K.itemSize===4?a.w:1)}}v={count:d,texture:F,size:new ae(I,U)},s.set(c,v),c.addEventListener("dispose",B)}let y=0;for(let _=0;_<p.length;_++)y+=p[_];let m=c.morphTargetsRelative?1:1-y;h.getUniforms().setValue(i,"morphTargetBaseInfluence",m),h.getUniforms().setValue(i,"morphTargetInfluences",p),h.getUniforms().setValue(i,"morphTargetsTexture",v.texture,t),h.getUniforms().setValue(i,"morphTargetsTextureSize",v.size)}else{let u=p===void 0?0:p.length,d=n[c.id];if(d===void 0||d.length!==u){d=[];for(let f=0;f<u;f++)d[f]=[f,0];n[c.id]=d}for(let f=0;f<u;f++){let g=d[f];g[0]=f,g[1]=p[f]}d.sort(Nm);for(let f=0;f<8;f++)f<u&&d[f][1]?(o[f][0]=d[f][0],o[f][1]=d[f][1]):(o[f][0]=Number.MAX_SAFE_INTEGER,o[f][1]=0);o.sort(Dm);let v=c.morphAttributes.position,y=c.morphAttributes.normal,m=0;for(let f=0;f<8;f++){let g=o[f],x=g[0],b=g[1];x!==Number.MAX_SAFE_INTEGER&&b?(v&&c.getAttribute("morphTarget"+f)!==v[x]&&c.setAttribute("morphTarget"+f,v[x]),y&&c.getAttribute("morphNormal"+f)!==y[x]&&c.setAttribute("morphNormal"+f,y[x]),r[f]=b,m+=b):(v&&c.hasAttribute("morphTarget"+f)===!0&&c.deleteAttribute("morphTarget"+f),y&&c.hasAttribute("morphNormal"+f)===!0&&c.deleteAttribute("morphNormal"+f),r[f]=0)}let _=c.morphTargetsRelative?1:1-m;h.getUniforms().setValue(i,"morphTargetBaseInfluence",_),h.getUniforms().setValue(i,"morphTargetInfluences",r)}}}}function Fm(i,e,t,n){let r=new WeakMap;function s(a){let o=a.target;o.removeEventListener("dispose",s),t.remove(o.instanceMatrix),o.instanceColor!==null&&t.remove(o.instanceColor)}return{update:function(a){let o=n.render.frame,l=a.geometry,c=e.get(a,l);if(r.get(c)!==o&&(e.update(c),r.set(c,o)),a.isInstancedMesh&&(a.hasEventListener("dispose",s)===!1&&a.addEventListener("dispose",s),r.get(a)!==o&&(t.update(a.instanceMatrix,i.ARRAY_BUFFER),a.instanceColor!==null&&t.update(a.instanceColor,i.ARRAY_BUFFER),r.set(a,o))),a.isSkinnedMesh){let h=a.skeleton;r.get(h)!==o&&(h.update(),r.set(h,o))}return c},dispose:function(){r=new WeakMap}}}var qa=class extends jt{constructor(e,t,n,r,s,a,o,l,c,h){if((h=h!==void 0?h:Di)!==Di&&h!==Sr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Di&&(n=li),n===void 0&&h===Sr&&(n=Ui),super(null,r,s,a,o,l,h,n,c),this.isDepthTexture=!0,this.image={width:e,height:t},this.magFilter=o!==void 0?o:Nt,this.minFilter=l!==void 0?l:Nt,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return this.compareFunction!==null&&(t.compareFunction=this.compareFunction),t}},wd=new jt,Ad=new qa(1,1);Ad.compareFunction=515;var Rd=new Ha,Cd=new Wl,Pd=new Xa,Iu=[],Uu=[],Du=new Float32Array(16),Nu=new Float32Array(9),Ou=new Float32Array(4);function Dr(i,e,t){let n=i[0];if(n<=0||n>0)return i;let r=e*t,s=Iu[r];if(s===void 0&&(s=new Float32Array(r),Iu[r]=s),e!==0){n.toArray(s,0);for(let a=1,o=0;a!==e;++a)o+=t,i[a].toArray(s,o)}return s}function xt(i,e){if(i.length!==e.length)return!1;for(let t=0,n=i.length;t<n;t++)if(i[t]!==e[t])return!1;return!0}function Mt(i,e){for(let t=0,n=e.length;t<n;t++)i[t]=e[t]}function fo(i,e){let t=Uu[e];t===void 0&&(t=new Int32Array(e),Uu[e]=t);for(let n=0;n!==e;++n)t[n]=i.allocateTextureUnit();return t}function Bm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1f(this.addr,e),t[0]=e)}function zm(i,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(i.uniform2f(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xt(t,e))return;i.uniform2fv(this.addr,e),Mt(t,e)}}function km(i,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(i.uniform3f(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else if(e.r!==void 0)t[0]===e.r&&t[1]===e.g&&t[2]===e.b||(i.uniform3f(this.addr,e.r,e.g,e.b),t[0]=e.r,t[1]=e.g,t[2]=e.b);else{if(xt(t,e))return;i.uniform3fv(this.addr,e),Mt(t,e)}}function Hm(i,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(i.uniform4f(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xt(t,e))return;i.uniform4fv(this.addr,e),Mt(t,e)}}function Gm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(xt(t,e))return;i.uniformMatrix2fv(this.addr,!1,e),Mt(t,e)}else{if(xt(t,n))return;Ou.set(n),i.uniformMatrix2fv(this.addr,!1,Ou),Mt(t,n)}}function Vm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(xt(t,e))return;i.uniformMatrix3fv(this.addr,!1,e),Mt(t,e)}else{if(xt(t,n))return;Nu.set(n),i.uniformMatrix3fv(this.addr,!1,Nu),Mt(t,n)}}function Wm(i,e){let t=this.cache,n=e.elements;if(n===void 0){if(xt(t,e))return;i.uniformMatrix4fv(this.addr,!1,e),Mt(t,e)}else{if(xt(t,n))return;Du.set(n),i.uniformMatrix4fv(this.addr,!1,Du),Mt(t,n)}}function Xm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1i(this.addr,e),t[0]=e)}function jm(i,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(i.uniform2i(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xt(t,e))return;i.uniform2iv(this.addr,e),Mt(t,e)}}function qm(i,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(i.uniform3i(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(xt(t,e))return;i.uniform3iv(this.addr,e),Mt(t,e)}}function Ym(i,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(i.uniform4i(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xt(t,e))return;i.uniform4iv(this.addr,e),Mt(t,e)}}function Zm(i,e){let t=this.cache;t[0]!==e&&(i.uniform1ui(this.addr,e),t[0]=e)}function Jm(i,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y||(i.uniform2ui(this.addr,e.x,e.y),t[0]=e.x,t[1]=e.y);else{if(xt(t,e))return;i.uniform2uiv(this.addr,e),Mt(t,e)}}function $m(i,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z||(i.uniform3ui(this.addr,e.x,e.y,e.z),t[0]=e.x,t[1]=e.y,t[2]=e.z);else{if(xt(t,e))return;i.uniform3uiv(this.addr,e),Mt(t,e)}}function Km(i,e){let t=this.cache;if(e.x!==void 0)t[0]===e.x&&t[1]===e.y&&t[2]===e.z&&t[3]===e.w||(i.uniform4ui(this.addr,e.x,e.y,e.z,e.w),t[0]=e.x,t[1]=e.y,t[2]=e.z,t[3]=e.w);else{if(xt(t,e))return;i.uniform4uiv(this.addr,e),Mt(t,e)}}function Qm(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r);let s=this.type===i.SAMPLER_2D_SHADOW?Ad:wd;t.setTexture2D(e||s,r)}function ef(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture3D(e||Cd,r)}function tf(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTextureCube(e||Pd,r)}function nf(i,e,t){let n=this.cache,r=t.allocateTextureUnit();n[0]!==r&&(i.uniform1i(this.addr,r),n[0]=r),t.setTexture2DArray(e||Rd,r)}function rf(i,e){i.uniform1fv(this.addr,e)}function sf(i,e){let t=Dr(e,this.size,2);i.uniform2fv(this.addr,t)}function af(i,e){let t=Dr(e,this.size,3);i.uniform3fv(this.addr,t)}function of(i,e){let t=Dr(e,this.size,4);i.uniform4fv(this.addr,t)}function lf(i,e){let t=Dr(e,this.size,4);i.uniformMatrix2fv(this.addr,!1,t)}function cf(i,e){let t=Dr(e,this.size,9);i.uniformMatrix3fv(this.addr,!1,t)}function hf(i,e){let t=Dr(e,this.size,16);i.uniformMatrix4fv(this.addr,!1,t)}function uf(i,e){i.uniform1iv(this.addr,e)}function df(i,e){i.uniform2iv(this.addr,e)}function pf(i,e){i.uniform3iv(this.addr,e)}function mf(i,e){i.uniform4iv(this.addr,e)}function ff(i,e){i.uniform1uiv(this.addr,e)}function gf(i,e){i.uniform2uiv(this.addr,e)}function vf(i,e){i.uniform3uiv(this.addr,e)}function _f(i,e){i.uniform4uiv(this.addr,e)}function yf(i,e,t){let n=this.cache,r=e.length,s=fo(t,r);xt(n,s)||(i.uniform1iv(this.addr,s),Mt(n,s));for(let a=0;a!==r;++a)t.setTexture2D(e[a]||wd,s[a])}function xf(i,e,t){let n=this.cache,r=e.length,s=fo(t,r);xt(n,s)||(i.uniform1iv(this.addr,s),Mt(n,s));for(let a=0;a!==r;++a)t.setTexture3D(e[a]||Cd,s[a])}function Mf(i,e,t){let n=this.cache,r=e.length,s=fo(t,r);xt(n,s)||(i.uniform1iv(this.addr,s),Mt(n,s));for(let a=0;a!==r;++a)t.setTextureCube(e[a]||Pd,s[a])}function Sf(i,e,t){let n=this.cache,r=e.length,s=fo(t,r);xt(n,s)||(i.uniform1iv(this.addr,s),Mt(n,s));for(let a=0;a!==r;++a)t.setTexture2DArray(e[a]||Rd,s[a])}var ql=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=(function(r){switch(r){case 5126:return Bm;case 35664:return zm;case 35665:return km;case 35666:return Hm;case 35674:return Gm;case 35675:return Vm;case 35676:return Wm;case 5124:case 35670:return Xm;case 35667:case 35671:return jm;case 35668:case 35672:return qm;case 35669:case 35673:return Ym;case 5125:return Zm;case 36294:return Jm;case 36295:return $m;case 36296:return Km;case 35678:case 36198:case 36298:case 36306:case 35682:return Qm;case 35679:case 36299:case 36307:return ef;case 35680:case 36300:case 36308:case 36293:return tf;case 36289:case 36303:case 36311:case 36292:return nf}})(t.type)}},Yl=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=(function(r){switch(r){case 5126:return rf;case 35664:return sf;case 35665:return af;case 35666:return of;case 35674:return lf;case 35675:return cf;case 35676:return hf;case 5124:case 35670:return uf;case 35667:case 35671:return df;case 35668:case 35672:return pf;case 35669:case 35673:return mf;case 5125:return ff;case 36294:return gf;case 36295:return vf;case 36296:return _f;case 35678:case 36198:case 36298:case 36306:case 35682:return yf;case 35679:case 36299:case 36307:return xf;case 35680:case 36300:case 36308:case 36293:return Mf;case 36289:case 36303:case 36311:case 36292:return Sf}})(t.type)}},Zl=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let s=0,a=r.length;s!==a;++s){let o=r[s];o.setValue(e,t[o.id],n)}}},El=/(\w+)(\])?(\[|\.)?/g;function Fu(i,e){i.seq.push(e),i.map[e.id]=e}function bf(i,e,t){let n=i.name,r=n.length;for(El.lastIndex=0;;){let s=El.exec(n),a=El.lastIndex,o=s[1],l=s[2]==="]",c=s[3];if(l&&(o|=0),c===void 0||c==="["&&a+2===r){Fu(t,c===void 0?new ql(o,i,e):new Yl(o,i,e));break}{let h=t.map[o];h===void 0&&(h=new Zl(o),Fu(t,h)),t=h}}}var yr=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let s=e.getActiveUniform(t,r);bf(s,e.getUniformLocation(t,s.name),this)}}setValue(e,t,n,r){let s=this.map[t];s!==void 0&&s.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let s=0,a=t.length;s!==a;++s){let o=t[s],l=n[o.id];l.needsUpdate!==!1&&o.setValue(e,l.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,s=e.length;r!==s;++r){let a=e[r];a.id in t&&n.push(a)}return n}};function Bu(i,e,t){let n=i.createShader(e);return i.shaderSource(n,t),i.compileShader(n),n}var Ef=37297,Tf=0;function zu(i,e,t){let n=i.getShaderParameter(e,i.COMPILE_STATUS),r=i.getShaderInfoLog(e).trim();if(n&&r==="")return"";let s=/ERROR: 0:(\d+)/.exec(r);if(s){let a=parseInt(s[1]);return t.toUpperCase()+`

`+r+`

`+(function(o,l){let c=o.split(`
`),h=[],p=Math.max(l-6,0),u=Math.min(l+6,c.length);for(let d=p;d<u;d++){let v=d+1;h.push(`${v===l?">":" "} ${v}: ${c[d]}`)}return h.join(`
`)})(i.getShaderSource(e),a)}return r}function wf(i,e){let t=(function(n){let r=Ye.getPrimaries(Ye.workingColorSpace),s=Ye.getPrimaries(n),a;switch(r===s?a="":r===Na&&s===Da?a="LinearDisplayP3ToLinearSRGB":r===Da&&s===Na&&(a="LinearSRGBToLinearDisplayP3"),n){case Xn:case po:return[a,"LinearTransferOETF"];case $e:case Wc:return[a,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",n),[a,"LinearTransferOETF"]}})(e);return`vec4 ${i}( vec4 value ) { return ${t[0]}( ${t[1]}( value ) ); }`}function Af(i,e){let t;switch(e){case Kp:t="Linear";break;case Qp:t="Reinhard";break;case em:t="OptimizedCineon";break;case Gc:t="ACESFilmic";break;case nm:t="AgX";break;case tm:t="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",e),t="Linear"}return"vec3 "+i+"( vec3 color ) { return "+t+"ToneMapping( color ); }"}function ur(i){return i!==""}function ku(i,e){let t=e.numSpotLightShadows+e.numSpotLightMaps-e.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,e.numDirLights).replace(/NUM_SPOT_LIGHTS/g,e.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,e.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,t).replace(/NUM_RECT_AREA_LIGHTS/g,e.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,e.numPointLights).replace(/NUM_HEMI_LIGHTS/g,e.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,e.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,e.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,e.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,e.numPointLightShadows)}function Hu(i,e){return i.replace(/NUM_CLIPPING_PLANES/g,e.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,e.numClippingPlanes-e.numClipIntersection)}var Rf=/^[ \t]*#include +<([\w\d./]+)>/gm;function Jl(i){return i.replace(Rf,Pf)}var Cf=new Map([["encodings_fragment","colorspace_fragment"],["encodings_pars_fragment","colorspace_pars_fragment"],["output_fragment","opaque_fragment"]]);function Pf(i,e){let t=Re[e];if(t===void 0){let n=Cf.get(e);if(n===void 0)throw new Error("Can not resolve #include <"+e+">");t=Re[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',e,n)}return Jl(t)}var Lf=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Gu(i){return i.replace(Lf,If)}function If(i,e,t,n){let r="";for(let s=parseInt(e);s<parseInt(t);s++)r+=n.replace(/\[\s*i\s*\]/g,"[ "+s+" ]").replace(/UNROLLED_LOOP_INDEX/g,s);return r}function Vu(i){let e="precision "+i.precision+` float;
precision `+i.precision+" int;";return i.precision==="highp"?e+=`
#define HIGH_PRECISION`:i.precision==="mediump"?e+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(e+=`
#define LOW_PRECISION`),e}function Uf(i,e,t,n){let r=i.getContext(),s=t.defines,a=t.vertexShader,o=t.fragmentShader,l=(function(C){let B="SHADOWMAP_TYPE_BASIC";return C.shadowMapType===ld?B="SHADOWMAP_TYPE_PCF":C.shadowMapType===Hc?B="SHADOWMAP_TYPE_PCF_SOFT":C.shadowMapType===Hn&&(B="SHADOWMAP_TYPE_VSM"),B})(t),c=(function(C){let B="ENVMAP_TYPE_CUBE";if(C.envMap)switch(C.envMapMode){case xr:case Mr:B="ENVMAP_TYPE_CUBE";break;case uo:B="ENVMAP_TYPE_CUBE_UV"}return B})(t),h=(function(C){let B="ENVMAP_MODE_REFLECTION";return C.envMap&&C.envMapMode===Mr&&(B="ENVMAP_MODE_REFRACTION"),B})(t),p=(function(C){let B="ENVMAP_BLENDING_NONE";if(C.envMap)switch(C.combine){case hd:B="ENVMAP_BLENDING_MULTIPLY";break;case Jp:B="ENVMAP_BLENDING_MIX";break;case $p:B="ENVMAP_BLENDING_ADD"}return B})(t),u=(function(C){let B=C.envMapCubeUVHeight;if(B===null)return null;let k=Math.log2(B)-2,ie=1/B;return{texelWidth:1/(3*Math.max(Math.pow(2,k),112)),texelHeight:ie,maxMip:k}})(t),d=t.isWebGL2?"":(function(C){return[C.extensionDerivatives||C.envMapCubeUVHeight||C.bumpMap||C.normalMapTangentSpace||C.clearcoatNormalMap||C.flatShading||C.shaderID==="physical"?"#extension GL_OES_standard_derivatives : enable":"",(C.extensionFragDepth||C.logarithmicDepthBuffer)&&C.rendererExtensionFragDepth?"#extension GL_EXT_frag_depth : enable":"",C.extensionDrawBuffers&&C.rendererExtensionDrawBuffers?"#extension GL_EXT_draw_buffers : require":"",(C.extensionShaderTextureLOD||C.envMap||C.transmission)&&C.rendererExtensionShaderTextureLod?"#extension GL_EXT_shader_texture_lod : enable":""].filter(ur).join(`
`)})(t),v=(function(C){return[C.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":""].filter(ur).join(`
`)})(t),y=(function(C){let B=[];for(let k in C){let ie=C[k];ie!==!1&&B.push("#define "+k+" "+ie)}return B.join(`
`)})(s),m=r.createProgram(),_,f,g=t.glslVersion?"#version "+t.glslVersion+`
`:"";t.isRawShaderMaterial?(_=["#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(ur).join(`
`),_.length>0&&(_+=`
`),f=[d,"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y].filter(ur).join(`
`),f.length>0&&(f+=`
`)):(_=[Vu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",t.batching?"#define USE_BATCHING":"",t.instancing?"#define USE_INSTANCING":"",t.instancingColor?"#define USE_INSTANCING_COLOR":"",t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+h:"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.displacementMap?"#define USE_DISPLACEMENTMAP":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.mapUv?"#define MAP_UV "+t.mapUv:"",t.alphaMapUv?"#define ALPHAMAP_UV "+t.alphaMapUv:"",t.lightMapUv?"#define LIGHTMAP_UV "+t.lightMapUv:"",t.aoMapUv?"#define AOMAP_UV "+t.aoMapUv:"",t.emissiveMapUv?"#define EMISSIVEMAP_UV "+t.emissiveMapUv:"",t.bumpMapUv?"#define BUMPMAP_UV "+t.bumpMapUv:"",t.normalMapUv?"#define NORMALMAP_UV "+t.normalMapUv:"",t.displacementMapUv?"#define DISPLACEMENTMAP_UV "+t.displacementMapUv:"",t.metalnessMapUv?"#define METALNESSMAP_UV "+t.metalnessMapUv:"",t.roughnessMapUv?"#define ROUGHNESSMAP_UV "+t.roughnessMapUv:"",t.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+t.anisotropyMapUv:"",t.clearcoatMapUv?"#define CLEARCOATMAP_UV "+t.clearcoatMapUv:"",t.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+t.clearcoatNormalMapUv:"",t.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+t.clearcoatRoughnessMapUv:"",t.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+t.iridescenceMapUv:"",t.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+t.iridescenceThicknessMapUv:"",t.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+t.sheenColorMapUv:"",t.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+t.sheenRoughnessMapUv:"",t.specularMapUv?"#define SPECULARMAP_UV "+t.specularMapUv:"",t.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+t.specularColorMapUv:"",t.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+t.specularIntensityMapUv:"",t.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+t.transmissionMapUv:"",t.thicknessMapUv?"#define THICKNESSMAP_UV "+t.thicknessMapUv:"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.flatShading?"#define FLAT_SHADED":"",t.skinning?"#define USE_SKINNING":"",t.morphTargets?"#define USE_MORPHTARGETS":"",t.morphNormals&&t.flatShading===!1?"#define USE_MORPHNORMALS":"",t.morphColors&&t.isWebGL2?"#define USE_MORPHCOLORS":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE":"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_TEXTURE_STRIDE "+t.morphTextureStride:"",t.morphTargetsCount>0&&t.isWebGL2?"#define MORPHTARGETS_COUNT "+t.morphTargetsCount:"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.sizeAttenuation?"#define USE_SIZEATTENUATION":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#if ( defined( USE_MORPHTARGETS ) && ! defined( MORPHTARGETS_TEXTURE ) )","	attribute vec3 morphTarget0;","	attribute vec3 morphTarget1;","	attribute vec3 morphTarget2;","	attribute vec3 morphTarget3;","	#ifdef USE_MORPHNORMALS","		attribute vec3 morphNormal0;","		attribute vec3 morphNormal1;","		attribute vec3 morphNormal2;","		attribute vec3 morphNormal3;","	#else","		attribute vec3 morphTarget4;","		attribute vec3 morphTarget5;","		attribute vec3 morphTarget6;","		attribute vec3 morphTarget7;","	#endif","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ur).join(`
`),f=[d,Vu(t),"#define SHADER_TYPE "+t.shaderType,"#define SHADER_NAME "+t.shaderName,y,t.useFog&&t.fog?"#define USE_FOG":"",t.useFog&&t.fogExp2?"#define FOG_EXP2":"",t.map?"#define USE_MAP":"",t.matcap?"#define USE_MATCAP":"",t.envMap?"#define USE_ENVMAP":"",t.envMap?"#define "+c:"",t.envMap?"#define "+h:"",t.envMap?"#define "+p:"",u?"#define CUBEUV_TEXEL_WIDTH "+u.texelWidth:"",u?"#define CUBEUV_TEXEL_HEIGHT "+u.texelHeight:"",u?"#define CUBEUV_MAX_MIP "+u.maxMip+".0":"",t.lightMap?"#define USE_LIGHTMAP":"",t.aoMap?"#define USE_AOMAP":"",t.bumpMap?"#define USE_BUMPMAP":"",t.normalMap?"#define USE_NORMALMAP":"",t.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",t.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",t.emissiveMap?"#define USE_EMISSIVEMAP":"",t.anisotropy?"#define USE_ANISOTROPY":"",t.anisotropyMap?"#define USE_ANISOTROPYMAP":"",t.clearcoat?"#define USE_CLEARCOAT":"",t.clearcoatMap?"#define USE_CLEARCOATMAP":"",t.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",t.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",t.iridescence?"#define USE_IRIDESCENCE":"",t.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",t.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",t.specularMap?"#define USE_SPECULARMAP":"",t.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",t.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",t.roughnessMap?"#define USE_ROUGHNESSMAP":"",t.metalnessMap?"#define USE_METALNESSMAP":"",t.alphaMap?"#define USE_ALPHAMAP":"",t.alphaTest?"#define USE_ALPHATEST":"",t.alphaHash?"#define USE_ALPHAHASH":"",t.sheen?"#define USE_SHEEN":"",t.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",t.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",t.transmission?"#define USE_TRANSMISSION":"",t.transmissionMap?"#define USE_TRANSMISSIONMAP":"",t.thicknessMap?"#define USE_THICKNESSMAP":"",t.vertexTangents&&t.flatShading===!1?"#define USE_TANGENT":"",t.vertexColors||t.instancingColor?"#define USE_COLOR":"",t.vertexAlphas?"#define USE_COLOR_ALPHA":"",t.vertexUv1s?"#define USE_UV1":"",t.vertexUv2s?"#define USE_UV2":"",t.vertexUv3s?"#define USE_UV3":"",t.pointsUvs?"#define USE_POINTS_UV":"",t.gradientMap?"#define USE_GRADIENTMAP":"",t.flatShading?"#define FLAT_SHADED":"",t.doubleSided?"#define DOUBLE_SIDED":"",t.flipSided?"#define FLIP_SIDED":"",t.shadowMapEnabled?"#define USE_SHADOWMAP":"",t.shadowMapEnabled?"#define "+l:"",t.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",t.numLightProbes>0?"#define USE_LIGHT_PROBES":"",t.useLegacyLights?"#define LEGACY_LIGHTS":"",t.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",t.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",t.logarithmicDepthBuffer&&t.rendererExtensionFragDepth?"#define USE_LOGDEPTHBUF_EXT":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",t.toneMapping!==ui?"#define TONE_MAPPING":"",t.toneMapping!==ui?Re.tonemapping_pars_fragment:"",t.toneMapping!==ui?Af("toneMapping",t.toneMapping):"",t.dithering?"#define DITHERING":"",t.opaque?"#define OPAQUE":"",Re.colorspace_pars_fragment,wf("linearToOutputTexel",t.outputColorSpace),t.useDepthPacking?"#define DEPTH_PACKING "+t.depthPacking:"",`
`].filter(ur).join(`
`)),a=Jl(a),a=ku(a,t),a=Hu(a,t),o=Jl(o),o=ku(o,t),o=Hu(o,t),a=Gu(a),o=Gu(o),t.isWebGL2&&t.isRawShaderMaterial!==!0&&(g=`#version 300 es
`,_=[v,"precision mediump sampler2DArray;","#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+_,f=["precision mediump sampler2DArray;","#define varying in",t.glslVersion===lu?"":"layout(location = 0) out highp vec4 pc_fragColor;",t.glslVersion===lu?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+f);let x=g+_+a,b=g+f+o,M=Bu(r,r.VERTEX_SHADER,x),S=Bu(r,r.FRAGMENT_SHADER,b);function I(C){if(i.debug.checkShaderErrors){let B=r.getProgramInfoLog(m).trim(),k=r.getShaderInfoLog(M).trim(),ie=r.getShaderInfoLog(S).trim(),le=!0,K=!0;if(r.getProgramParameter(m,r.LINK_STATUS)===!1)if(le=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(r,m,M,S);else{let j=zu(r,M,"vertex"),J=zu(r,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+r.getError()+" - VALIDATE_STATUS "+r.getProgramParameter(m,r.VALIDATE_STATUS)+`

Program Info Log: `+B+`
`+j+`
`+J)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):k!==""&&ie!==""||(K=!1);K&&(C.diagnostics={runnable:le,programLog:B,vertexShader:{log:k,prefix:_},fragmentShader:{log:ie,prefix:f}})}r.deleteShader(M),r.deleteShader(S),U=new yr(r,m),L=(function(B,k){let ie={},le=B.getProgramParameter(k,B.ACTIVE_ATTRIBUTES);for(let K=0;K<le;K++){let j=B.getActiveAttrib(k,K),J=j.name,H=1;j.type===B.FLOAT_MAT2&&(H=2),j.type===B.FLOAT_MAT3&&(H=3),j.type===B.FLOAT_MAT4&&(H=4),ie[J]={type:j.type,location:B.getAttribLocation(k,J),locationSize:H}}return ie})(r,m)}let U,L;r.attachShader(m,M),r.attachShader(m,S),t.index0AttributeName!==void 0?r.bindAttribLocation(m,0,t.index0AttributeName):t.morphTargets===!0&&r.bindAttribLocation(m,0,"position"),r.linkProgram(m),this.getUniforms=function(){return U===void 0&&I(this),U},this.getAttributes=function(){return L===void 0&&I(this),L};let F=t.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return F===!1&&(F=r.getProgramParameter(m,Ef)),F},this.destroy=function(){n.releaseStatesOfProgram(this),r.deleteProgram(m),this.program=void 0},this.type=t.shaderType,this.name=t.shaderName,this.id=Tf++,this.cacheKey=e,this.usedTimes=1,this.program=m,this.vertexShader=M,this.fragmentShader=S,this}var Df=0,$l=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e){let t=e.vertexShader,n=e.fragmentShader,r=this._getShaderStage(t),s=this._getShaderStage(n),a=this._getShaderCacheForMaterial(e);return a.has(r)===!1&&(a.add(r),r.usedTimes++),a.has(s)===!1&&(a.add(s),s.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let n of t)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(e),this}getVertexShaderID(e){return this._getShaderStage(e.vertexShader).id}getFragmentShaderID(e){return this._getShaderStage(e.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Kl(e),t.set(e,n)),n}},Kl=class{constructor(e){this.id=Df++,this.code=e,this.usedTimes=0}};function Nf(i,e,t,n,r,s,a){let o=new gs,l=new $l,c=[],h=r.isWebGL2,p=r.logarithmicDepthBuffer,u=r.vertexTextures,d=r.precision,v={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function y(m){return m===0?"uv":`uv${m}`}return{getParameters:function(m,_,f,g,x){let b=g.fog,M=x.geometry,S=m.isMeshStandardMaterial?g.environment:null,I=(m.isMeshStandardMaterial?t:e).get(m.envMap||S),U=I&&I.mapping===uo?I.image.height:null,L=v[m.type];m.precision!==null&&(d=r.getMaxPrecision(m.precision),d!==m.precision&&console.warn("THREE.WebGLProgram.getParameters:",m.precision,"not supported, using",d,"instead."));let F=M.morphAttributes.position||M.morphAttributes.normal||M.morphAttributes.color,C=F!==void 0?F.length:0,B,k,ie,le,K=0;if(M.morphAttributes.position!==void 0&&(K=1),M.morphAttributes.normal!==void 0&&(K=2),M.morphAttributes.color!==void 0&&(K=3),L){let ke=yn[L];B=ke.vertexShader,k=ke.fragmentShader}else B=m.vertexShader,k=m.fragmentShader,l.update(m),ie=l.getVertexShaderID(m),le=l.getFragmentShaderID(m);let j=i.getRenderTarget(),J=x.isInstancedMesh===!0,H=x.isBatchedMesh===!0,Z=!!m.map,ce=!!m.matcap,E=!!I,w=!!m.aoMap,z=!!m.lightMap,Y=!!m.bumpMap,P=!!m.normalMap,q=!!m.displacementMap,N=!!m.emissiveMap,O=!!m.metalnessMap,G=!!m.roughnessMap,ee=m.anisotropy>0,Q=m.clearcoat>0,T=m.iridescence>0,ne=m.sheen>0,V=m.transmission>0,W=ee&&!!m.anisotropyMap,re=Q&&!!m.clearcoatMap,ue=Q&&!!m.clearcoatNormalMap,pe=Q&&!!m.clearcoatRoughnessMap,fe=T&&!!m.iridescenceMap,ye=T&&!!m.iridescenceThicknessMap,me=ne&&!!m.sheenColorMap,ve=ne&&!!m.sheenRoughnessMap,Ee=!!m.specularMap,ct=!!m.specularColorMap,_e=!!m.specularIntensityMap,Ie=V&&!!m.transmissionMap,Ae=V&&!!m.thicknessMap,Yi=!!m.gradientMap,Un=!!m.alphaMap,Zi=m.alphaTest>0,mt=!!m.alphaHash,Rt=!!m.extensions,oe=!!M.attributes.uv1,D=!!M.attributes.uv2,Ne=!!M.attributes.uv3,ot=ui;return m.toneMapped&&(j!==null&&j.isXRRenderTarget!==!0||(ot=i.toneMapping)),{isWebGL2:h,shaderID:L,shaderType:m.type,shaderName:m.name,vertexShader:B,fragmentShader:k,defines:m.defines,customVertexShaderID:ie,customFragmentShaderID:le,isRawShaderMaterial:m.isRawShaderMaterial===!0,glslVersion:m.glslVersion,precision:d,batching:H,instancing:J,instancingColor:J&&x.instanceColor!==null,supportsVertexTextures:u,outputColorSpace:j===null?i.outputColorSpace:j.isXRRenderTarget===!0?j.texture.colorSpace:Xn,map:Z,matcap:ce,envMap:E,envMapMode:E&&I.mapping,envMapCubeUVHeight:U,aoMap:w,lightMap:z,bumpMap:Y,normalMap:P,displacementMap:u&&q,emissiveMap:N,normalMapObjectSpace:P&&m.normalMapType===1,normalMapTangentSpace:P&&m.normalMapType===0,metalnessMap:O,roughnessMap:G,anisotropy:ee,anisotropyMap:W,clearcoat:Q,clearcoatMap:re,clearcoatNormalMap:ue,clearcoatRoughnessMap:pe,iridescence:T,iridescenceMap:fe,iridescenceThicknessMap:ye,sheen:ne,sheenColorMap:me,sheenRoughnessMap:ve,specularMap:Ee,specularColorMap:ct,specularIntensityMap:_e,transmission:V,transmissionMap:Ie,thicknessMap:Ae,gradientMap:Yi,opaque:m.transparent===!1&&m.blending===1,alphaMap:Un,alphaTest:Zi,alphaHash:mt,combine:m.combine,mapUv:Z&&y(m.map.channel),aoMapUv:w&&y(m.aoMap.channel),lightMapUv:z&&y(m.lightMap.channel),bumpMapUv:Y&&y(m.bumpMap.channel),normalMapUv:P&&y(m.normalMap.channel),displacementMapUv:q&&y(m.displacementMap.channel),emissiveMapUv:N&&y(m.emissiveMap.channel),metalnessMapUv:O&&y(m.metalnessMap.channel),roughnessMapUv:G&&y(m.roughnessMap.channel),anisotropyMapUv:W&&y(m.anisotropyMap.channel),clearcoatMapUv:re&&y(m.clearcoatMap.channel),clearcoatNormalMapUv:ue&&y(m.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:pe&&y(m.clearcoatRoughnessMap.channel),iridescenceMapUv:fe&&y(m.iridescenceMap.channel),iridescenceThicknessMapUv:ye&&y(m.iridescenceThicknessMap.channel),sheenColorMapUv:me&&y(m.sheenColorMap.channel),sheenRoughnessMapUv:ve&&y(m.sheenRoughnessMap.channel),specularMapUv:Ee&&y(m.specularMap.channel),specularColorMapUv:ct&&y(m.specularColorMap.channel),specularIntensityMapUv:_e&&y(m.specularIntensityMap.channel),transmissionMapUv:Ie&&y(m.transmissionMap.channel),thicknessMapUv:Ae&&y(m.thicknessMap.channel),alphaMapUv:Un&&y(m.alphaMap.channel),vertexTangents:!!M.attributes.tangent&&(P||ee),vertexColors:m.vertexColors,vertexAlphas:m.vertexColors===!0&&!!M.attributes.color&&M.attributes.color.itemSize===4,vertexUv1s:oe,vertexUv2s:D,vertexUv3s:Ne,pointsUvs:x.isPoints===!0&&!!M.attributes.uv&&(Z||Un),fog:!!b,useFog:m.fog===!0,fogExp2:b&&b.isFogExp2,flatShading:m.flatShading===!0,sizeAttenuation:m.sizeAttenuation===!0,logarithmicDepthBuffer:p,skinning:x.isSkinnedMesh===!0,morphTargets:M.morphAttributes.position!==void 0,morphNormals:M.morphAttributes.normal!==void 0,morphColors:M.morphAttributes.color!==void 0,morphTargetsCount:C,morphTextureStride:K,numDirLights:_.directional.length,numPointLights:_.point.length,numSpotLights:_.spot.length,numSpotLightMaps:_.spotLightMap.length,numRectAreaLights:_.rectArea.length,numHemiLights:_.hemi.length,numDirLightShadows:_.directionalShadowMap.length,numPointLightShadows:_.pointShadowMap.length,numSpotLightShadows:_.spotShadowMap.length,numSpotLightShadowsWithMaps:_.numSpotLightShadowsWithMaps,numLightProbes:_.numLightProbes,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:m.dithering,shadowMapEnabled:i.shadowMap.enabled&&f.length>0,shadowMapType:i.shadowMap.type,toneMapping:ot,useLegacyLights:i._useLegacyLights,decodeVideoTexture:Z&&m.map.isVideoTexture===!0&&Ye.getTransfer(m.map.colorSpace)===et,premultipliedAlpha:m.premultipliedAlpha,doubleSided:m.side===2,flipSided:m.side===It,useDepthPacking:m.depthPacking>=0,depthPacking:m.depthPacking||0,index0AttributeName:m.index0AttributeName,extensionDerivatives:Rt&&m.extensions.derivatives===!0,extensionFragDepth:Rt&&m.extensions.fragDepth===!0,extensionDrawBuffers:Rt&&m.extensions.drawBuffers===!0,extensionShaderTextureLOD:Rt&&m.extensions.shaderTextureLOD===!0,extensionClipCullDistance:Rt&&m.extensions.clipCullDistance&&n.has("WEBGL_clip_cull_distance"),rendererExtensionFragDepth:h||n.has("EXT_frag_depth"),rendererExtensionDrawBuffers:h||n.has("WEBGL_draw_buffers"),rendererExtensionShaderTextureLod:h||n.has("EXT_shader_texture_lod"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:m.customProgramCacheKey()}},getProgramCacheKey:function(m){let _=[];if(m.shaderID?_.push(m.shaderID):(_.push(m.customVertexShaderID),_.push(m.customFragmentShaderID)),m.defines!==void 0)for(let f in m.defines)_.push(f),_.push(m.defines[f]);return m.isRawShaderMaterial===!1&&((function(f,g){f.push(g.precision),f.push(g.outputColorSpace),f.push(g.envMapMode),f.push(g.envMapCubeUVHeight),f.push(g.mapUv),f.push(g.alphaMapUv),f.push(g.lightMapUv),f.push(g.aoMapUv),f.push(g.bumpMapUv),f.push(g.normalMapUv),f.push(g.displacementMapUv),f.push(g.emissiveMapUv),f.push(g.metalnessMapUv),f.push(g.roughnessMapUv),f.push(g.anisotropyMapUv),f.push(g.clearcoatMapUv),f.push(g.clearcoatNormalMapUv),f.push(g.clearcoatRoughnessMapUv),f.push(g.iridescenceMapUv),f.push(g.iridescenceThicknessMapUv),f.push(g.sheenColorMapUv),f.push(g.sheenRoughnessMapUv),f.push(g.specularMapUv),f.push(g.specularColorMapUv),f.push(g.specularIntensityMapUv),f.push(g.transmissionMapUv),f.push(g.thicknessMapUv),f.push(g.combine),f.push(g.fogExp2),f.push(g.sizeAttenuation),f.push(g.morphTargetsCount),f.push(g.morphAttributeCount),f.push(g.numDirLights),f.push(g.numPointLights),f.push(g.numSpotLights),f.push(g.numSpotLightMaps),f.push(g.numHemiLights),f.push(g.numRectAreaLights),f.push(g.numDirLightShadows),f.push(g.numPointLightShadows),f.push(g.numSpotLightShadows),f.push(g.numSpotLightShadowsWithMaps),f.push(g.numLightProbes),f.push(g.shadowMapType),f.push(g.toneMapping),f.push(g.numClippingPlanes),f.push(g.numClipIntersection),f.push(g.depthPacking)})(_,m),(function(f,g){o.disableAll(),g.isWebGL2&&o.enable(0),g.supportsVertexTextures&&o.enable(1),g.instancing&&o.enable(2),g.instancingColor&&o.enable(3),g.matcap&&o.enable(4),g.envMap&&o.enable(5),g.normalMapObjectSpace&&o.enable(6),g.normalMapTangentSpace&&o.enable(7),g.clearcoat&&o.enable(8),g.iridescence&&o.enable(9),g.alphaTest&&o.enable(10),g.vertexColors&&o.enable(11),g.vertexAlphas&&o.enable(12),g.vertexUv1s&&o.enable(13),g.vertexUv2s&&o.enable(14),g.vertexUv3s&&o.enable(15),g.vertexTangents&&o.enable(16),g.anisotropy&&o.enable(17),g.alphaHash&&o.enable(18),g.batching&&o.enable(19),f.push(o.mask),o.disableAll(),g.fog&&o.enable(0),g.useFog&&o.enable(1),g.flatShading&&o.enable(2),g.logarithmicDepthBuffer&&o.enable(3),g.skinning&&o.enable(4),g.morphTargets&&o.enable(5),g.morphNormals&&o.enable(6),g.morphColors&&o.enable(7),g.premultipliedAlpha&&o.enable(8),g.shadowMapEnabled&&o.enable(9),g.useLegacyLights&&o.enable(10),g.doubleSided&&o.enable(11),g.flipSided&&o.enable(12),g.useDepthPacking&&o.enable(13),g.dithering&&o.enable(14),g.transmission&&o.enable(15),g.sheen&&o.enable(16),g.opaque&&o.enable(17),g.pointsUvs&&o.enable(18),g.decodeVideoTexture&&o.enable(19),f.push(o.mask)})(_,m),_.push(i.outputColorSpace)),_.push(m.customProgramCacheKey),_.join()},getUniforms:function(m){let _=v[m.type],f;if(_){let g=yn[_];f=ym.clone(g.uniforms)}else f=m.uniforms;return f},acquireProgram:function(m,_){let f;for(let g=0,x=c.length;g<x;g++){let b=c[g];if(b.cacheKey===_){f=b,++f.usedTimes;break}}return f===void 0&&(f=new Uf(i,_,m,s),c.push(f)),f},releaseProgram:function(m){if(--m.usedTimes==0){let _=c.indexOf(m);c[_]=c[c.length-1],c.pop(),m.destroy()}},releaseShaderCache:function(m){l.remove(m)},programs:c,dispose:function(){l.dispose()}}}function Of(){let i=new WeakMap;return{get:function(e){let t=i.get(e);return t===void 0&&(t={},i.set(e,t)),t},remove:function(e){i.delete(e)},update:function(e,t,n){i.get(e)[t]=n},dispose:function(){i=new WeakMap}}}function Ff(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.material.id!==e.material.id?i.material.id-e.material.id:i.z!==e.z?i.z-e.z:i.id-e.id}function Wu(i,e){return i.groupOrder!==e.groupOrder?i.groupOrder-e.groupOrder:i.renderOrder!==e.renderOrder?i.renderOrder-e.renderOrder:i.z!==e.z?e.z-i.z:i.id-e.id}function Xu(){let i=[],e=0,t=[],n=[],r=[];function s(a,o,l,c,h,p){let u=i[e];return u===void 0?(u={id:a.id,object:a,geometry:o,material:l,groupOrder:c,renderOrder:a.renderOrder,z:h,group:p},i[e]=u):(u.id=a.id,u.object=a,u.geometry=o,u.material=l,u.groupOrder=c,u.renderOrder=a.renderOrder,u.z=h,u.group=p),e++,u}return{opaque:t,transmissive:n,transparent:r,init:function(){e=0,t.length=0,n.length=0,r.length=0},push:function(a,o,l,c,h,p){let u=s(a,o,l,c,h,p);l.transmission>0?n.push(u):l.transparent===!0?r.push(u):t.push(u)},unshift:function(a,o,l,c,h,p){let u=s(a,o,l,c,h,p);l.transmission>0?n.unshift(u):l.transparent===!0?r.unshift(u):t.unshift(u)},finish:function(){for(let a=e,o=i.length;a<o;a++){let l=i[a];if(l.id===null)break;l.id=null,l.object=null,l.geometry=null,l.material=null,l.group=null}},sort:function(a,o){t.length>1&&t.sort(a||Ff),n.length>1&&n.sort(o||Wu),r.length>1&&r.sort(o||Wu)}}}function Bf(){let i=new WeakMap;return{get:function(e,t){let n=i.get(e),r;return n===void 0?(r=new Xu,i.set(e,[r])):t>=n.length?(r=new Xu,n.push(r)):r=n[t],r},dispose:function(){i=new WeakMap}}}function zf(){let i={};return{get:function(e){if(i[e.id]!==void 0)return i[e.id];let t;switch(e.type){case"DirectionalLight":t={direction:new A,color:new ge};break;case"SpotLight":t={position:new A,direction:new A,color:new ge,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":t={position:new A,color:new ge,distance:0,decay:0};break;case"HemisphereLight":t={direction:new A,skyColor:new ge,groundColor:new ge};break;case"RectAreaLight":t={color:new ge,position:new A,halfWidth:new A,halfHeight:new A}}return i[e.id]=t,t}}}var kf=0;function Hf(i,e){return(e.castShadow?2:0)-(i.castShadow?2:0)+(e.map?1:0)-(i.map?1:0)}function Gf(i,e){let t=new zf,n=(function(){let l={};return{get:function(c){if(l[c.id]!==void 0)return l[c.id];let h;switch(c.type){case"DirectionalLight":case"SpotLight":h={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ae};break;case"PointLight":h={shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new ae,shadowCameraNear:1,shadowCameraFar:1e3}}return l[c.id]=h,h}}})(),r={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)r.probe.push(new A);let s=new A,a=new Ce,o=new Ce;return{setup:function(l,c){let h=0,p=0,u=0;for(let L=0;L<9;L++)r.probe[L].set(0,0,0);let d=0,v=0,y=0,m=0,_=0,f=0,g=0,x=0,b=0,M=0,S=0;l.sort(Hf);let I=c===!0?Math.PI:1;for(let L=0,F=l.length;L<F;L++){let C=l[L],B=C.color,k=C.intensity,ie=C.distance,le=C.shadow&&C.shadow.map?C.shadow.map.texture:null;if(C.isAmbientLight)h+=B.r*k*I,p+=B.g*k*I,u+=B.b*k*I;else if(C.isLightProbe){for(let K=0;K<9;K++)r.probe[K].addScaledVector(C.sh.coefficients[K],k);S++}else if(C.isDirectionalLight){let K=t.get(C);if(K.color.copy(C.color).multiplyScalar(C.intensity*I),C.castShadow){let j=C.shadow,J=n.get(C);J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,r.directionalShadow[d]=J,r.directionalShadowMap[d]=le,r.directionalShadowMatrix[d]=C.shadow.matrix,f++}r.directional[d]=K,d++}else if(C.isSpotLight){let K=t.get(C);K.position.setFromMatrixPosition(C.matrixWorld),K.color.copy(B).multiplyScalar(k*I),K.distance=ie,K.coneCos=Math.cos(C.angle),K.penumbraCos=Math.cos(C.angle*(1-C.penumbra)),K.decay=C.decay,r.spot[y]=K;let j=C.shadow;if(C.map&&(r.spotLightMap[b]=C.map,b++,j.updateMatrices(C),C.castShadow&&M++),r.spotLightMatrix[y]=j.matrix,C.castShadow){let J=n.get(C);J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,r.spotShadow[y]=J,r.spotShadowMap[y]=le,x++}y++}else if(C.isRectAreaLight){let K=t.get(C);K.color.copy(B).multiplyScalar(k),K.halfWidth.set(.5*C.width,0,0),K.halfHeight.set(0,.5*C.height,0),r.rectArea[m]=K,m++}else if(C.isPointLight){let K=t.get(C);if(K.color.copy(C.color).multiplyScalar(C.intensity*I),K.distance=C.distance,K.decay=C.decay,C.castShadow){let j=C.shadow,J=n.get(C);J.shadowBias=j.bias,J.shadowNormalBias=j.normalBias,J.shadowRadius=j.radius,J.shadowMapSize=j.mapSize,J.shadowCameraNear=j.camera.near,J.shadowCameraFar=j.camera.far,r.pointShadow[v]=J,r.pointShadowMap[v]=le,r.pointShadowMatrix[v]=C.shadow.matrix,g++}r.point[v]=K,v++}else if(C.isHemisphereLight){let K=t.get(C);K.skyColor.copy(C.color).multiplyScalar(k*I),K.groundColor.copy(C.groundColor).multiplyScalar(k*I),r.hemi[_]=K,_++}}m>0&&(e.isWebGL2?i.has("OES_texture_float_linear")===!0?(r.rectAreaLTC1=he.LTC_FLOAT_1,r.rectAreaLTC2=he.LTC_FLOAT_2):(r.rectAreaLTC1=he.LTC_HALF_1,r.rectAreaLTC2=he.LTC_HALF_2):i.has("OES_texture_float_linear")===!0?(r.rectAreaLTC1=he.LTC_FLOAT_1,r.rectAreaLTC2=he.LTC_FLOAT_2):i.has("OES_texture_half_float_linear")===!0?(r.rectAreaLTC1=he.LTC_HALF_1,r.rectAreaLTC2=he.LTC_HALF_2):console.error("THREE.WebGLRenderer: Unable to use RectAreaLight. Missing WebGL extensions.")),r.ambient[0]=h,r.ambient[1]=p,r.ambient[2]=u;let U=r.hash;U.directionalLength===d&&U.pointLength===v&&U.spotLength===y&&U.rectAreaLength===m&&U.hemiLength===_&&U.numDirectionalShadows===f&&U.numPointShadows===g&&U.numSpotShadows===x&&U.numSpotMaps===b&&U.numLightProbes===S||(r.directional.length=d,r.spot.length=y,r.rectArea.length=m,r.point.length=v,r.hemi.length=_,r.directionalShadow.length=f,r.directionalShadowMap.length=f,r.pointShadow.length=g,r.pointShadowMap.length=g,r.spotShadow.length=x,r.spotShadowMap.length=x,r.directionalShadowMatrix.length=f,r.pointShadowMatrix.length=g,r.spotLightMatrix.length=x+b-M,r.spotLightMap.length=b,r.numSpotLightShadowsWithMaps=M,r.numLightProbes=S,U.directionalLength=d,U.pointLength=v,U.spotLength=y,U.rectAreaLength=m,U.hemiLength=_,U.numDirectionalShadows=f,U.numPointShadows=g,U.numSpotShadows=x,U.numSpotMaps=b,U.numLightProbes=S,r.version=kf++)},setupView:function(l,c){let h=0,p=0,u=0,d=0,v=0,y=c.matrixWorldInverse;for(let m=0,_=l.length;m<_;m++){let f=l[m];if(f.isDirectionalLight){let g=r.directional[h];g.direction.setFromMatrixPosition(f.matrixWorld),s.setFromMatrixPosition(f.target.matrixWorld),g.direction.sub(s),g.direction.transformDirection(y),h++}else if(f.isSpotLight){let g=r.spot[u];g.position.setFromMatrixPosition(f.matrixWorld),g.position.applyMatrix4(y),g.direction.setFromMatrixPosition(f.matrixWorld),s.setFromMatrixPosition(f.target.matrixWorld),g.direction.sub(s),g.direction.transformDirection(y),u++}else if(f.isRectAreaLight){let g=r.rectArea[d];g.position.setFromMatrixPosition(f.matrixWorld),g.position.applyMatrix4(y),o.identity(),a.copy(f.matrixWorld),a.premultiply(y),o.extractRotation(a),g.halfWidth.set(.5*f.width,0,0),g.halfHeight.set(0,.5*f.height,0),g.halfWidth.applyMatrix4(o),g.halfHeight.applyMatrix4(o),d++}else if(f.isPointLight){let g=r.point[p];g.position.setFromMatrixPosition(f.matrixWorld),g.position.applyMatrix4(y),p++}else if(f.isHemisphereLight){let g=r.hemi[v];g.direction.setFromMatrixPosition(f.matrixWorld),g.direction.transformDirection(y),v++}}},state:r}}function ju(i,e){let t=new Gf(i,e),n=[],r=[];return{init:function(){n.length=0,r.length=0},state:{lightsArray:n,shadowsArray:r,lights:t},setupLights:function(s){t.setup(n,s)},setupLightsView:function(s){t.setupView(n,s)},pushLight:function(s){n.push(s)},pushShadow:function(s){r.push(s)}}}function Vf(i,e){let t=new WeakMap;return{get:function(n,r=0){let s=t.get(n),a;return s===void 0?(a=new ju(i,e),t.set(n,[a])):r>=s.length?(a=new ju(i,e),s.push(a)):a=s[r],a},dispose:function(){t=new WeakMap}}}var _s=class extends qn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ql=class extends qn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Wf(i,e,t){let n=new Ar,r=new ae,s=new ae,a=new Ke,o=new _s({depthPacking:3201}),l=new Ql,c={},h=t.maxTextureSize,p={[pi]:It,[It]:pi,2:2},u=new Ot({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new ae},radius:{value:4}},vertexShader:`void main() {
	gl_Position = vec4( position, 1.0 );
}`,fragmentShader:`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let v=new Xe;v.setAttribute("position",new ze(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new _t(v,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ld;let _=this.type;function f(M,S){let I=e.update(y);u.defines.VSM_SAMPLES!==M.blurSamples&&(u.defines.VSM_SAMPLES=M.blurSamples,d.defines.VSM_SAMPLES=M.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),M.mapPass===null&&(M.mapPass=new jn(r.x,r.y)),u.uniforms.shadow_pass.value=M.map.texture,u.uniforms.resolution.value=M.mapSize,u.uniforms.radius.value=M.radius,i.setRenderTarget(M.mapPass),i.clear(),i.renderBufferDirect(S,null,I,u,y,null),d.uniforms.shadow_pass.value=M.mapPass.texture,d.uniforms.resolution.value=M.mapSize,d.uniforms.radius.value=M.radius,i.setRenderTarget(M.map),i.clear(),i.renderBufferDirect(S,null,I,d,y,null)}function g(M,S,I,U){let L=null,F=I.isPointLight===!0?M.customDistanceMaterial:M.customDepthMaterial;if(F!==void 0)L=F;else if(L=I.isPointLight===!0?l:o,i.localClippingEnabled&&S.clipShadows===!0&&Array.isArray(S.clippingPlanes)&&S.clippingPlanes.length!==0||S.displacementMap&&S.displacementScale!==0||S.alphaMap&&S.alphaTest>0||S.map&&S.alphaTest>0){let C=L.uuid,B=S.uuid,k=c[C];k===void 0&&(k={},c[C]=k);let ie=k[B];ie===void 0&&(ie=L.clone(),k[B]=ie,S.addEventListener("dispose",b)),L=ie}return L.visible=S.visible,L.wireframe=S.wireframe,L.side=U===Hn?S.shadowSide!==null?S.shadowSide:S.side:S.shadowSide!==null?S.shadowSide:p[S.side],L.alphaMap=S.alphaMap,L.alphaTest=S.alphaTest,L.map=S.map,L.clipShadows=S.clipShadows,L.clippingPlanes=S.clippingPlanes,L.clipIntersection=S.clipIntersection,L.displacementMap=S.displacementMap,L.displacementScale=S.displacementScale,L.displacementBias=S.displacementBias,L.wireframeLinewidth=S.wireframeLinewidth,L.linewidth=S.linewidth,I.isPointLight===!0&&L.isMeshDistanceMaterial===!0&&(i.properties.get(L).light=I),L}function x(M,S,I,U,L){if(M.visible===!1)return;if(M.layers.test(S.layers)&&(M.isMesh||M.isLine||M.isPoints)&&(M.castShadow||M.receiveShadow&&L===Hn)&&(!M.frustumCulled||n.intersectsObject(M))){M.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,M.matrixWorld);let C=e.update(M),B=M.material;if(Array.isArray(B)){let k=C.groups;for(let ie=0,le=k.length;ie<le;ie++){let K=k[ie],j=B[K.materialIndex];if(j&&j.visible){let J=g(M,j,U,L);M.onBeforeShadow(i,M,S,I,C,J,K),i.renderBufferDirect(I,null,C,J,M,K),M.onAfterShadow(i,M,S,I,C,J,K)}}}else if(B.visible){let k=g(M,B,U,L);M.onBeforeShadow(i,M,S,I,C,k,null),i.renderBufferDirect(I,null,C,k,M,null),M.onAfterShadow(i,M,S,I,C,k,null)}}let F=M.children;for(let C=0,B=F.length;C<B;C++)x(F[C],S,I,U,L)}function b(M){M.target.removeEventListener("dispose",b);for(let S in c){let I=c[S],U=M.target.uuid;U in I&&(I[U].dispose(),delete I[U])}}this.render=function(M,S,I){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||M.length===0)return;let U=i.getRenderTarget(),L=i.getActiveCubeFace(),F=i.getActiveMipmapLevel(),C=i.state;C.setBlending(0),C.buffers.color.setClear(1,1,1,1),C.buffers.depth.setTest(!0),C.setScissorTest(!1);let B=_!==Hn&&this.type===Hn,k=_===Hn&&this.type!==Hn;for(let ie=0,le=M.length;ie<le;ie++){let K=M[ie],j=K.shadow;if(j===void 0){console.warn("THREE.WebGLShadowMap:",K,"has no shadow.");continue}if(j.autoUpdate===!1&&j.needsUpdate===!1)continue;r.copy(j.mapSize);let J=j.getFrameExtents();if(r.multiply(J),s.copy(j.mapSize),(r.x>h||r.y>h)&&(r.x>h&&(s.x=Math.floor(h/J.x),r.x=s.x*J.x,j.mapSize.x=s.x),r.y>h&&(s.y=Math.floor(h/J.y),r.y=s.y*J.y,j.mapSize.y=s.y)),j.map===null||B===!0||k===!0){let Z=this.type!==Hn?{minFilter:Nt,magFilter:Nt}:{};j.map!==null&&j.map.dispose(),j.map=new jn(r.x,r.y,Z),j.map.texture.name=K.name+".shadowMap",j.camera.updateProjectionMatrix()}i.setRenderTarget(j.map),i.clear();let H=j.getViewportCount();for(let Z=0;Z<H;Z++){let ce=j.getViewport(Z);a.set(s.x*ce.x,s.y*ce.y,s.x*ce.z,s.y*ce.w),C.viewport(a),j.updateMatrices(K,Z),n=j.getFrustum(),x(S,I,j.camera,K,this.type)}j.isPointLightShadow!==!0&&this.type===Hn&&f(j,I),j.needsUpdate=!1}_=this.type,m.needsUpdate=!1,i.setRenderTarget(U,L,F)}}function Xf(i,e,t){let n=t.isWebGL2,r=new function(){let T=!1,ne=new Ke,V=null,W=new Ke(0,0,0,0);return{setMask:function(re){V===re||T||(i.colorMask(re,re,re,re),V=re)},setLocked:function(re){T=re},setClear:function(re,ue,pe,fe,ye){ye===!0&&(re*=fe,ue*=fe,pe*=fe),ne.set(re,ue,pe,fe),W.equals(ne)===!1&&(i.clearColor(re,ue,pe,fe),W.copy(ne))},reset:function(){T=!1,V=null,W.set(-1,0,0,0)}}},s=new function(){let T=!1,ne=null,V=null,W=null;return{setTest:function(re){re?Y(i.DEPTH_TEST):P(i.DEPTH_TEST)},setMask:function(re){ne===re||T||(i.depthMask(re),ne=re)},setFunc:function(re){if(V!==re){switch(re){case 0:i.depthFunc(i.NEVER);break;case 1:i.depthFunc(i.ALWAYS);break;case 2:i.depthFunc(i.LESS);break;case 3:default:i.depthFunc(i.LEQUAL);break;case 4:i.depthFunc(i.EQUAL);break;case 5:i.depthFunc(i.GEQUAL);break;case 6:i.depthFunc(i.GREATER);break;case 7:i.depthFunc(i.NOTEQUAL)}V=re}},setLocked:function(re){T=re},setClear:function(re){W!==re&&(i.clearDepth(re),W=re)},reset:function(){T=!1,ne=null,V=null,W=null}}},a=new function(){let T=!1,ne=null,V=null,W=null,re=null,ue=null,pe=null,fe=null,ye=null;return{setTest:function(me){T||(me?Y(i.STENCIL_TEST):P(i.STENCIL_TEST))},setMask:function(me){ne===me||T||(i.stencilMask(me),ne=me)},setFunc:function(me,ve,Ee){V===me&&W===ve&&re===Ee||(i.stencilFunc(me,ve,Ee),V=me,W=ve,re=Ee)},setOp:function(me,ve,Ee){ue===me&&pe===ve&&fe===Ee||(i.stencilOp(me,ve,Ee),ue=me,pe=ve,fe=Ee)},setLocked:function(me){T=me},setClear:function(me){ye!==me&&(i.clearStencil(me),ye=me)},reset:function(){T=!1,ne=null,V=null,W=null,re=null,ue=null,pe=null,fe=null,ye=null}}},o=new WeakMap,l=new WeakMap,c={},h={},p=new WeakMap,u=[],d=null,v=!1,y=null,m=null,_=null,f=null,g=null,x=null,b=null,M=new ge(0,0,0),S=0,I=!1,U=null,L=null,F=null,C=null,B=null,k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),ie=!1,le=0,K=i.getParameter(i.VERSION);K.indexOf("WebGL")!==-1?(le=parseFloat(/^WebGL (\d)/.exec(K)[1]),ie=le>=1):K.indexOf("OpenGL ES")!==-1&&(le=parseFloat(/^OpenGL ES (\d)/.exec(K)[1]),ie=le>=2);let j=null,J={},H=i.getParameter(i.SCISSOR_BOX),Z=i.getParameter(i.VIEWPORT),ce=new Ke().fromArray(H),E=new Ke().fromArray(Z);function w(T,ne,V,W){let re=new Uint8Array(4),ue=i.createTexture();i.bindTexture(T,ue),i.texParameteri(T,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(T,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let pe=0;pe<V;pe++)!n||T!==i.TEXTURE_3D&&T!==i.TEXTURE_2D_ARRAY?i.texImage2D(ne+pe,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,re):i.texImage3D(ne,0,i.RGBA,1,1,W,0,i.RGBA,i.UNSIGNED_BYTE,re);return ue}let z={};function Y(T){c[T]!==!0&&(i.enable(T),c[T]=!0)}function P(T){c[T]!==!1&&(i.disable(T),c[T]=!1)}z[i.TEXTURE_2D]=w(i.TEXTURE_2D,i.TEXTURE_2D,1),z[i.TEXTURE_CUBE_MAP]=w(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),n&&(z[i.TEXTURE_2D_ARRAY]=w(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),z[i.TEXTURE_3D]=w(i.TEXTURE_3D,i.TEXTURE_3D,1,1)),r.setClear(0,0,0,1),s.setClear(1),a.setClear(0),Y(i.DEPTH_TEST),s.setFunc(3),G(!1),ee(1),Y(i.CULL_FACE),O(0);let q={[Pi]:i.FUNC_ADD,101:i.FUNC_SUBTRACT,102:i.FUNC_REVERSE_SUBTRACT};if(n)q[103]=i.MIN,q[104]=i.MAX;else{let T=e.get("EXT_blend_minmax");T!==null&&(q[103]=T.MIN_EXT,q[104]=T.MAX_EXT)}let N={200:i.ZERO,201:i.ONE,202:i.SRC_COLOR,[Ul]:i.SRC_ALPHA,210:i.SRC_ALPHA_SATURATE,208:i.DST_COLOR,206:i.DST_ALPHA,203:i.ONE_MINUS_SRC_COLOR,[Dl]:i.ONE_MINUS_SRC_ALPHA,209:i.ONE_MINUS_DST_COLOR,207:i.ONE_MINUS_DST_ALPHA,211:i.CONSTANT_COLOR,212:i.ONE_MINUS_CONSTANT_COLOR,213:i.CONSTANT_ALPHA,214:i.ONE_MINUS_CONSTANT_ALPHA};function O(T,ne,V,W,re,ue,pe,fe,ye,me){if(T!==0){if(v===!1&&(Y(i.BLEND),v=!0),T===5)re=re||ne,ue=ue||V,pe=pe||W,ne===m&&re===g||(i.blendEquationSeparate(q[ne],q[re]),m=ne,g=re),V===_&&W===f&&ue===x&&pe===b||(i.blendFuncSeparate(N[V],N[W],N[ue],N[pe]),_=V,f=W,x=ue,b=pe),fe.equals(M)!==!1&&ye===S||(i.blendColor(fe.r,fe.g,fe.b,ye),M.copy(fe),S=ye),y=T,I=!1;else if(T!==y||me!==I){if(m===Pi&&g===Pi||(i.blendEquation(i.FUNC_ADD),m=Pi,g=Pi),me)switch(T){case 1:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.ONE,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",T)}else switch(T){case 1:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case 2:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case 3:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case 4:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",T)}_=null,f=null,x=null,b=null,M.set(0,0,0),S=0,y=T,I=me}}else v===!0&&(P(i.BLEND),v=!1)}function G(T){U!==T&&(T?i.frontFace(i.CW):i.frontFace(i.CCW),U=T)}function ee(T){T!==0?(Y(i.CULL_FACE),T!==L&&(T===1?i.cullFace(i.BACK):T===2?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):P(i.CULL_FACE),L=T}function Q(T,ne,V){T?(Y(i.POLYGON_OFFSET_FILL),C===ne&&B===V||(i.polygonOffset(ne,V),C=ne,B=V)):P(i.POLYGON_OFFSET_FILL)}return{buffers:{color:r,depth:s,stencil:a},enable:Y,disable:P,bindFramebuffer:function(T,ne){return h[T]!==ne&&(i.bindFramebuffer(T,ne),h[T]=ne,n&&(T===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=ne),T===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=ne)),!0)},drawBuffers:function(T,ne){let V=u,W=!1;if(T)if(V=p.get(ne),V===void 0&&(V=[],p.set(ne,V)),T.isWebGLMultipleRenderTargets){let re=T.texture;if(V.length!==re.length||V[0]!==i.COLOR_ATTACHMENT0){for(let ue=0,pe=re.length;ue<pe;ue++)V[ue]=i.COLOR_ATTACHMENT0+ue;V.length=re.length,W=!0}}else V[0]!==i.COLOR_ATTACHMENT0&&(V[0]=i.COLOR_ATTACHMENT0,W=!0);else V[0]!==i.BACK&&(V[0]=i.BACK,W=!0);W&&(t.isWebGL2?i.drawBuffers(V):e.get("WEBGL_draw_buffers").drawBuffersWEBGL(V))},useProgram:function(T){return d!==T&&(i.useProgram(T),d=T,!0)},setBlending:O,setMaterial:function(T,ne){T.side===2?P(i.CULL_FACE):Y(i.CULL_FACE);let V=T.side===It;ne&&(V=!V),G(V),T.blending===1&&T.transparent===!1?O(0):O(T.blending,T.blendEquation,T.blendSrc,T.blendDst,T.blendEquationAlpha,T.blendSrcAlpha,T.blendDstAlpha,T.blendColor,T.blendAlpha,T.premultipliedAlpha),s.setFunc(T.depthFunc),s.setTest(T.depthTest),s.setMask(T.depthWrite),r.setMask(T.colorWrite);let W=T.stencilWrite;a.setTest(W),W&&(a.setMask(T.stencilWriteMask),a.setFunc(T.stencilFunc,T.stencilRef,T.stencilFuncMask),a.setOp(T.stencilFail,T.stencilZFail,T.stencilZPass)),Q(T.polygonOffset,T.polygonOffsetFactor,T.polygonOffsetUnits),T.alphaToCoverage===!0?Y(i.SAMPLE_ALPHA_TO_COVERAGE):P(i.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:G,setCullFace:ee,setLineWidth:function(T){T!==F&&(ie&&i.lineWidth(T),F=T)},setPolygonOffset:Q,setScissorTest:function(T){T?Y(i.SCISSOR_TEST):P(i.SCISSOR_TEST)},activeTexture:function(T){T===void 0&&(T=i.TEXTURE0+k-1),j!==T&&(i.activeTexture(T),j=T)},bindTexture:function(T,ne,V){V===void 0&&(V=j===null?i.TEXTURE0+k-1:j);let W=J[V];W===void 0&&(W={type:void 0,texture:void 0},J[V]=W),W.type===T&&W.texture===ne||(j!==V&&(i.activeTexture(V),j=V),i.bindTexture(T,ne||z[T]),W.type=T,W.texture=ne)},unbindTexture:function(){let T=J[j];T!==void 0&&T.type!==void 0&&(i.bindTexture(T.type,null),T.type=void 0,T.texture=void 0)},compressedTexImage2D:function(){try{i.compressedTexImage2D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}},compressedTexImage3D:function(){try{i.compressedTexImage3D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}},texImage2D:function(){try{i.texImage2D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}},texImage3D:function(){try{i.texImage3D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}},updateUBOMapping:function(T,ne){let V=l.get(ne);V===void 0&&(V=new WeakMap,l.set(ne,V));let W=V.get(T);W===void 0&&(W=i.getUniformBlockIndex(ne,T.name),V.set(T,W))},uniformBlockBinding:function(T,ne){let V=l.get(ne).get(T);o.get(ne)!==V&&(i.uniformBlockBinding(ne,V,T.__bindingPointIndex),o.set(ne,V))},texStorage2D:function(){try{i.texStorage2D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}},texStorage3D:function(){try{i.texStorage3D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}},texSubImage2D:function(){try{i.texSubImage2D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}},texSubImage3D:function(){try{i.texSubImage3D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}},compressedTexSubImage2D:function(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}},compressedTexSubImage3D:function(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(T){console.error("THREE.WebGLState:",T)}},scissor:function(T){ce.equals(T)===!1&&(i.scissor(T.x,T.y,T.z,T.w),ce.copy(T))},viewport:function(T){E.equals(T)===!1&&(i.viewport(T.x,T.y,T.z,T.w),E.copy(T))},reset:function(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),n===!0&&(i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null)),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),c={},j=null,J={},h={},p=new WeakMap,u=[],d=null,v=!1,y=null,m=null,_=null,f=null,g=null,x=null,b=null,M=new ge(0,0,0),S=0,I=!1,U=null,L=null,F=null,C=null,B=null,ce.set(0,0,i.canvas.width,i.canvas.height),E.set(0,0,i.canvas.width,i.canvas.height),r.reset(),s.reset(),a.reset()}}}function jf(i,e,t,n,r,s,a){let o=r.isWebGL2,l=e.has("WEBGL_multisampled_render_to_texture")?e.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator<"u"&&/OculusBrowser/g.test(navigator.userAgent),h=new WeakMap,p,u=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function v(E,w){return d?new OffscreenCanvas(E,w):Ba("canvas")}function y(E,w,z,Y){let P=1;if((E.width>Y||E.height>Y)&&(P=Y/Math.max(E.width,E.height)),P<1||w===!0){if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap){let q=w?Fa:Math.floor,N=q(P*E.width),O=q(P*E.height);p===void 0&&(p=v(N,O));let G=z?v(N,O):p;return G.width=N,G.height=O,G.getContext("2d").drawImage(E,0,0,N,O),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+E.width+"x"+E.height+") to ("+N+"x"+O+")."),G}return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+E.width+"x"+E.height+")."),E}return E}function m(E){return Gl(E.width)&&Gl(E.height)}function _(E,w){return E.generateMipmaps&&w&&E.minFilter!==Nt&&E.minFilter!==kt}function f(E){i.generateMipmap(E)}function g(E,w,z,Y,P=!1){if(o===!1)return w;if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let q=w;if(w===i.RED&&(z===i.FLOAT&&(q=i.R32F),z===i.HALF_FLOAT&&(q=i.R16F),z===i.UNSIGNED_BYTE&&(q=i.R8)),w===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&(q=i.R8UI),z===i.UNSIGNED_SHORT&&(q=i.R16UI),z===i.UNSIGNED_INT&&(q=i.R32UI),z===i.BYTE&&(q=i.R8I),z===i.SHORT&&(q=i.R16I),z===i.INT&&(q=i.R32I)),w===i.RG&&(z===i.FLOAT&&(q=i.RG32F),z===i.HALF_FLOAT&&(q=i.RG16F),z===i.UNSIGNED_BYTE&&(q=i.RG8)),w===i.RGBA){let N=P?Ua:Ye.getTransfer(Y);z===i.FLOAT&&(q=i.RGBA32F),z===i.HALF_FLOAT&&(q=i.RGBA16F),z===i.UNSIGNED_BYTE&&(q=N===et?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT_4_4_4_4&&(q=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&(q=i.RGB5_A1)}return q!==i.R16F&&q!==i.R32F&&q!==i.RG16F&&q!==i.RG32F&&q!==i.RGBA16F&&q!==i.RGBA32F||e.get("EXT_color_buffer_float"),q}function x(E,w,z){return _(E,z)===!0||E.isFramebufferTexture&&E.minFilter!==Nt&&E.minFilter!==kt?Math.log2(Math.max(w.width,w.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?w.mipmaps.length:1}function b(E){return E===Nt||E===Uh||E===Jo?i.NEAREST:i.LINEAR}function M(E){let w=E.target;w.removeEventListener("dispose",M),(function(z){let Y=n.get(z);if(Y.__webglInit===void 0)return;let P=z.source,q=u.get(P);if(q){let N=q[Y.__cacheKey];N.usedTimes--,N.usedTimes===0&&I(z),Object.keys(q).length===0&&u.delete(P)}n.remove(z)})(w),w.isVideoTexture&&h.delete(w)}function S(E){let w=E.target;w.removeEventListener("dispose",S),(function(z){let Y=z.texture,P=n.get(z),q=n.get(Y);if(q.__webglTexture!==void 0&&(i.deleteTexture(q.__webglTexture),a.memory.textures--),z.depthTexture&&z.depthTexture.dispose(),z.isWebGLCubeRenderTarget)for(let N=0;N<6;N++){if(Array.isArray(P.__webglFramebuffer[N]))for(let O=0;O<P.__webglFramebuffer[N].length;O++)i.deleteFramebuffer(P.__webglFramebuffer[N][O]);else i.deleteFramebuffer(P.__webglFramebuffer[N]);P.__webglDepthbuffer&&i.deleteRenderbuffer(P.__webglDepthbuffer[N])}else{if(Array.isArray(P.__webglFramebuffer))for(let N=0;N<P.__webglFramebuffer.length;N++)i.deleteFramebuffer(P.__webglFramebuffer[N]);else i.deleteFramebuffer(P.__webglFramebuffer);if(P.__webglDepthbuffer&&i.deleteRenderbuffer(P.__webglDepthbuffer),P.__webglMultisampledFramebuffer&&i.deleteFramebuffer(P.__webglMultisampledFramebuffer),P.__webglColorRenderbuffer)for(let N=0;N<P.__webglColorRenderbuffer.length;N++)P.__webglColorRenderbuffer[N]&&i.deleteRenderbuffer(P.__webglColorRenderbuffer[N]);P.__webglDepthRenderbuffer&&i.deleteRenderbuffer(P.__webglDepthRenderbuffer)}if(z.isWebGLMultipleRenderTargets)for(let N=0,O=Y.length;N<O;N++){let G=n.get(Y[N]);G.__webglTexture&&(i.deleteTexture(G.__webglTexture),a.memory.textures--),n.remove(Y[N])}n.remove(Y),n.remove(z)})(w)}function I(E){let w=n.get(E);i.deleteTexture(w.__webglTexture);let z=E.source;delete u.get(z)[w.__cacheKey],a.memory.textures--}let U=0;function L(E,w){let z=n.get(E);if(E.isVideoTexture&&(function(Y){let P=a.render.frame;h.get(Y)!==P&&(h.set(Y,P),Y.update())})(E),E.isRenderTargetTexture===!1&&E.version>0&&z.__version!==E.version){let Y=E.image;if(Y===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else{if(Y.complete!==!1)return void le(z,E,w);console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete")}}t.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+w)}let F={[Fl]:i.REPEAT,[Vn]:i.CLAMP_TO_EDGE,[Bl]:i.MIRRORED_REPEAT},C={[Nt]:i.NEAREST,[Uh]:i.NEAREST_MIPMAP_NEAREST,[Jo]:i.NEAREST_MIPMAP_LINEAR,[kt]:i.LINEAR,[im]:i.LINEAR_MIPMAP_NEAREST,[Pa]:i.LINEAR_MIPMAP_LINEAR},B={512:i.NEVER,519:i.ALWAYS,513:i.LESS,515:i.LEQUAL,514:i.EQUAL,518:i.GEQUAL,516:i.GREATER,517:i.NOTEQUAL};function k(E,w,z){if(z?(i.texParameteri(E,i.TEXTURE_WRAP_S,F[w.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,F[w.wrapT]),E!==i.TEXTURE_3D&&E!==i.TEXTURE_2D_ARRAY||i.texParameteri(E,i.TEXTURE_WRAP_R,F[w.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,C[w.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,C[w.minFilter])):(i.texParameteri(E,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(E,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),E!==i.TEXTURE_3D&&E!==i.TEXTURE_2D_ARRAY||i.texParameteri(E,i.TEXTURE_WRAP_R,i.CLAMP_TO_EDGE),w.wrapS===Vn&&w.wrapT===Vn||console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.wrapS and Texture.wrapT should be set to THREE.ClampToEdgeWrapping."),i.texParameteri(E,i.TEXTURE_MAG_FILTER,b(w.magFilter)),i.texParameteri(E,i.TEXTURE_MIN_FILTER,b(w.minFilter)),w.minFilter!==Nt&&w.minFilter!==kt&&console.warn("THREE.WebGLRenderer: Texture is not power of two. Texture.minFilter should be set to THREE.NearestFilter or THREE.LinearFilter.")),w.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,B[w.compareFunction])),e.has("EXT_texture_filter_anisotropic")===!0){let Y=e.get("EXT_texture_filter_anisotropic");if(w.magFilter===Nt||w.minFilter!==Jo&&w.minFilter!==Pa||w.type===ci&&e.has("OES_texture_float_linear")===!1||o===!1&&w.type===fs&&e.has("OES_texture_half_float_linear")===!1)return;(w.anisotropy>1||n.get(w).__currentAnisotropy)&&(i.texParameterf(E,Y.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,r.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy)}}function ie(E,w){let z=!1;E.__webglInit===void 0&&(E.__webglInit=!0,w.addEventListener("dispose",M));let Y=w.source,P=u.get(Y);P===void 0&&(P={},u.set(Y,P));let q=(function(N){let O=[];return O.push(N.wrapS),O.push(N.wrapT),O.push(N.wrapR||0),O.push(N.magFilter),O.push(N.minFilter),O.push(N.anisotropy),O.push(N.internalFormat),O.push(N.format),O.push(N.type),O.push(N.generateMipmaps),O.push(N.premultiplyAlpha),O.push(N.flipY),O.push(N.unpackAlignment),O.push(N.colorSpace),O.join()})(w);if(q!==E.__cacheKey){P[q]===void 0&&(P[q]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,z=!0),P[q].usedTimes++;let N=P[E.__cacheKey];N!==void 0&&(P[E.__cacheKey].usedTimes--,N.usedTimes===0&&I(w)),E.__cacheKey=q,E.__webglTexture=P[q].texture}return z}function le(E,w,z){let Y=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(Y=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(Y=i.TEXTURE_3D);let P=ie(E,w),q=w.source;t.bindTexture(Y,E.__webglTexture,i.TEXTURE0+z);let N=n.get(q);if(q.version!==N.__version||P===!0){t.activeTexture(i.TEXTURE0+z);let O=Ye.getPrimaries(Ye.workingColorSpace),G=w.colorSpace===Mn?null:Ye.getPrimaries(w.colorSpace),ee=w.colorSpace===Mn||O===G?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ee);let Q=(function(ve){return!o&&(ve.wrapS!==Vn||ve.wrapT!==Vn||ve.minFilter!==Nt&&ve.minFilter!==kt)})(w)&&m(w.image)===!1,T=y(w.image,Q,!1,r.maxTextureSize);T=ce(w,T);let ne=m(T)||o,V=s.convert(w.format,w.colorSpace),W,re=s.convert(w.type),ue=g(w.internalFormat,V,re,w.colorSpace,w.isVideoTexture);k(Y,w,ne);let pe=w.mipmaps,fe=o&&w.isVideoTexture!==!0&&ue!==yd,ye=N.__version===void 0||P===!0,me=x(w,T,ne);if(w.isDepthTexture)ue=i.DEPTH_COMPONENT,o?ue=w.type===ci?i.DEPTH_COMPONENT32F:w.type===li?i.DEPTH_COMPONENT24:w.type===Ui?i.DEPTH24_STENCIL8:i.DEPTH_COMPONENT16:w.type===ci&&console.error("WebGLRenderer: Floating point depth texture requires WebGL2."),w.format===Di&&ue===i.DEPTH_COMPONENT&&w.type!==Vc&&w.type!==li&&(console.warn("THREE.WebGLRenderer: Use UnsignedShortType or UnsignedIntType for DepthFormat DepthTexture."),w.type=li,re=s.convert(w.type)),w.format===Sr&&ue===i.DEPTH_COMPONENT&&(ue=i.DEPTH_STENCIL,w.type!==Ui&&(console.warn("THREE.WebGLRenderer: Use UnsignedInt248Type for DepthStencilFormat DepthTexture."),w.type=Ui,re=s.convert(w.type))),ye&&(fe?t.texStorage2D(i.TEXTURE_2D,1,ue,T.width,T.height):t.texImage2D(i.TEXTURE_2D,0,ue,T.width,T.height,0,V,re,null));else if(w.isDataTexture)if(pe.length>0&&ne){fe&&ye&&t.texStorage2D(i.TEXTURE_2D,me,ue,pe[0].width,pe[0].height);for(let ve=0,Ee=pe.length;ve<Ee;ve++)W=pe[ve],fe?t.texSubImage2D(i.TEXTURE_2D,ve,0,0,W.width,W.height,V,re,W.data):t.texImage2D(i.TEXTURE_2D,ve,ue,W.width,W.height,0,V,re,W.data);w.generateMipmaps=!1}else fe?(ye&&t.texStorage2D(i.TEXTURE_2D,me,ue,T.width,T.height),t.texSubImage2D(i.TEXTURE_2D,0,0,0,T.width,T.height,V,re,T.data)):t.texImage2D(i.TEXTURE_2D,0,ue,T.width,T.height,0,V,re,T.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){fe&&ye&&t.texStorage3D(i.TEXTURE_2D_ARRAY,me,ue,pe[0].width,pe[0].height,T.depth);for(let ve=0,Ee=pe.length;ve<Ee;ve++)W=pe[ve],w.format!==xn?V!==null?fe?t.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,ve,0,0,0,W.width,W.height,T.depth,V,W.data,0,0):t.compressedTexImage3D(i.TEXTURE_2D_ARRAY,ve,ue,W.width,W.height,T.depth,0,W.data,0,0):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):fe?t.texSubImage3D(i.TEXTURE_2D_ARRAY,ve,0,0,0,W.width,W.height,T.depth,V,re,W.data):t.texImage3D(i.TEXTURE_2D_ARRAY,ve,ue,W.width,W.height,T.depth,0,V,re,W.data)}else{fe&&ye&&t.texStorage2D(i.TEXTURE_2D,me,ue,pe[0].width,pe[0].height);for(let ve=0,Ee=pe.length;ve<Ee;ve++)W=pe[ve],w.format!==xn?V!==null?fe?t.compressedTexSubImage2D(i.TEXTURE_2D,ve,0,0,W.width,W.height,V,W.data):t.compressedTexImage2D(i.TEXTURE_2D,ve,ue,W.width,W.height,0,W.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):fe?t.texSubImage2D(i.TEXTURE_2D,ve,0,0,W.width,W.height,V,re,W.data):t.texImage2D(i.TEXTURE_2D,ve,ue,W.width,W.height,0,V,re,W.data)}else if(w.isDataArrayTexture)fe?(ye&&t.texStorage3D(i.TEXTURE_2D_ARRAY,me,ue,T.width,T.height,T.depth),t.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,T.width,T.height,T.depth,V,re,T.data)):t.texImage3D(i.TEXTURE_2D_ARRAY,0,ue,T.width,T.height,T.depth,0,V,re,T.data);else if(w.isData3DTexture)fe?(ye&&t.texStorage3D(i.TEXTURE_3D,me,ue,T.width,T.height,T.depth),t.texSubImage3D(i.TEXTURE_3D,0,0,0,0,T.width,T.height,T.depth,V,re,T.data)):t.texImage3D(i.TEXTURE_3D,0,ue,T.width,T.height,T.depth,0,V,re,T.data);else if(w.isFramebufferTexture){if(ye)if(fe)t.texStorage2D(i.TEXTURE_2D,me,ue,T.width,T.height);else{let ve=T.width,Ee=T.height;for(let ct=0;ct<me;ct++)t.texImage2D(i.TEXTURE_2D,ct,ue,ve,Ee,0,V,re,null),ve>>=1,Ee>>=1}}else if(pe.length>0&&ne){fe&&ye&&t.texStorage2D(i.TEXTURE_2D,me,ue,pe[0].width,pe[0].height);for(let ve=0,Ee=pe.length;ve<Ee;ve++)W=pe[ve],fe?t.texSubImage2D(i.TEXTURE_2D,ve,0,0,V,re,W):t.texImage2D(i.TEXTURE_2D,ve,ue,V,re,W);w.generateMipmaps=!1}else fe?(ye&&t.texStorage2D(i.TEXTURE_2D,me,ue,T.width,T.height),t.texSubImage2D(i.TEXTURE_2D,0,0,0,V,re,T)):t.texImage2D(i.TEXTURE_2D,0,ue,V,re,T);_(w,ne)&&f(Y),N.__version=q.version,w.onUpdate&&w.onUpdate(w)}E.__version=w.version}function K(E,w,z,Y,P,q){let N=s.convert(z.format,z.colorSpace),O=s.convert(z.type),G=g(z.internalFormat,N,O,z.colorSpace);if(!n.get(w).__hasExternalTextures){let ee=Math.max(1,w.width>>q),Q=Math.max(1,w.height>>q);P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY?t.texImage3D(P,q,G,ee,Q,w.depth,0,N,O,null):t.texImage2D(P,q,G,ee,Q,0,N,O,null)}t.bindFramebuffer(i.FRAMEBUFFER,E),Z(w)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Y,P,n.get(z).__webglTexture,0,H(w)):(P===i.TEXTURE_2D||P>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&P<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Y,P,n.get(z).__webglTexture,q),t.bindFramebuffer(i.FRAMEBUFFER,null)}function j(E,w,z){if(i.bindRenderbuffer(i.RENDERBUFFER,E),w.depthBuffer&&!w.stencilBuffer){let Y=o===!0?i.DEPTH_COMPONENT24:i.DEPTH_COMPONENT16;if(z||Z(w)){let P=w.depthTexture;P&&P.isDepthTexture&&(P.type===ci?Y=i.DEPTH_COMPONENT32F:P.type===li&&(Y=i.DEPTH_COMPONENT24));let q=H(w);Z(w)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,q,Y,w.width,w.height):i.renderbufferStorageMultisample(i.RENDERBUFFER,q,Y,w.width,w.height)}else i.renderbufferStorage(i.RENDERBUFFER,Y,w.width,w.height);i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.RENDERBUFFER,E)}else if(w.depthBuffer&&w.stencilBuffer){let Y=H(w);z&&Z(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Y,i.DEPTH24_STENCIL8,w.width,w.height):Z(w)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Y,i.DEPTH24_STENCIL8,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,i.DEPTH_STENCIL,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.RENDERBUFFER,E)}else{let Y=w.isWebGLMultipleRenderTargets===!0?w.texture:[w.texture];for(let P=0;P<Y.length;P++){let q=Y[P],N=s.convert(q.format,q.colorSpace),O=s.convert(q.type),G=g(q.internalFormat,N,O,q.colorSpace),ee=H(w);z&&Z(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,ee,G,w.width,w.height):Z(w)?l.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ee,G,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,G,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function J(E){let w=n.get(E),z=E.isWebGLCubeRenderTarget===!0;if(E.depthTexture&&!w.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");(function(Y,P){if(P&&P.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(t.bindFramebuffer(i.FRAMEBUFFER,Y),!P.depthTexture||!P.depthTexture.isDepthTexture)throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");n.get(P.depthTexture).__webglTexture&&P.depthTexture.image.width===P.width&&P.depthTexture.image.height===P.height||(P.depthTexture.image.width=P.width,P.depthTexture.image.height=P.height,P.depthTexture.needsUpdate=!0),L(P.depthTexture,0);let q=n.get(P.depthTexture).__webglTexture,N=H(P);if(P.depthTexture.format===Di)Z(P)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,q,0,N):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,q,0);else{if(P.depthTexture.format!==Sr)throw new Error("Unknown depthTexture format");Z(P)?l.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,q,0,N):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,q,0)}})(w.__webglFramebuffer,E)}else if(z){w.__webglDepthbuffer=[];for(let Y=0;Y<6;Y++)t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[Y]),w.__webglDepthbuffer[Y]=i.createRenderbuffer(),j(w.__webglDepthbuffer[Y],E,!1)}else t.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer=i.createRenderbuffer(),j(w.__webglDepthbuffer,E,!1);t.bindFramebuffer(i.FRAMEBUFFER,null)}function H(E){return Math.min(r.maxSamples,E.samples)}function Z(E){let w=n.get(E);return o&&E.samples>0&&e.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function ce(E,w){let z=E.colorSpace,Y=E.format,P=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||E.format===kl||z!==Xn&&z!==Mn&&(Ye.getTransfer(z)===et?o===!1?e.has("EXT_sRGB")===!0&&Y===xn?(E.format=kl,E.minFilter=kt,E.generateMipmaps=!1):w=za.sRGBToLinear(w):Y===xn&&P===Wn||console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),w}this.allocateTextureUnit=function(){let E=U;return E>=r.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+r.maxTextures),U+=1,E},this.resetTextureUnits=function(){U=0},this.setTexture2D=L,this.setTexture2DArray=function(E,w){let z=n.get(E);E.version>0&&z.__version!==E.version?le(z,E,w):t.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+w)},this.setTexture3D=function(E,w){let z=n.get(E);E.version>0&&z.__version!==E.version?le(z,E,w):t.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+w)},this.setTextureCube=function(E,w){let z=n.get(E);E.version>0&&z.__version!==E.version?(function(Y,P,q){if(P.image.length!==6)return;let N=ie(Y,P),O=P.source;t.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture,i.TEXTURE0+q);let G=n.get(O);if(O.version!==G.__version||N===!0){t.activeTexture(i.TEXTURE0+q);let ee=Ye.getPrimaries(Ye.workingColorSpace),Q=P.colorSpace===Mn?null:Ye.getPrimaries(P.colorSpace),T=P.colorSpace===Mn||ee===Q?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,P.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,P.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,P.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,T);let ne=P.isCompressedTexture||P.image[0].isCompressedTexture,V=P.image[0]&&P.image[0].isDataTexture,W=[];for(let _e=0;_e<6;_e++)W[_e]=ne||V?V?P.image[_e].image:P.image[_e]:y(P.image[_e],!1,!0,r.maxCubemapSize),W[_e]=ce(P,W[_e]);let re=W[0],ue=m(re)||o,pe=s.convert(P.format,P.colorSpace),fe=s.convert(P.type),ye=g(P.internalFormat,pe,fe,P.colorSpace),me=o&&P.isVideoTexture!==!0,ve=G.__version===void 0||N===!0,Ee,ct=x(P,re,ue);if(k(i.TEXTURE_CUBE_MAP,P,ue),ne){me&&ve&&t.texStorage2D(i.TEXTURE_CUBE_MAP,ct,ye,re.width,re.height);for(let _e=0;_e<6;_e++){Ee=W[_e].mipmaps;for(let Ie=0;Ie<Ee.length;Ie++){let Ae=Ee[Ie];P.format!==xn?pe!==null?me?t.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ie,0,0,Ae.width,Ae.height,pe,Ae.data):t.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ie,ye,Ae.width,Ae.height,0,Ae.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):me?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ie,0,0,Ae.width,Ae.height,pe,fe,Ae.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ie,ye,Ae.width,Ae.height,0,pe,fe,Ae.data)}}}else{Ee=P.mipmaps,me&&ve&&(Ee.length>0&&ct++,t.texStorage2D(i.TEXTURE_CUBE_MAP,ct,ye,W[0].width,W[0].height));for(let _e=0;_e<6;_e++)if(V){me?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,W[_e].width,W[_e].height,pe,fe,W[_e].data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,ye,W[_e].width,W[_e].height,0,pe,fe,W[_e].data);for(let Ie=0;Ie<Ee.length;Ie++){let Ae=Ee[Ie].image[_e].image;me?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ie+1,0,0,Ae.width,Ae.height,pe,fe,Ae.data):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ie+1,ye,Ae.width,Ae.height,0,pe,fe,Ae.data)}}else{me?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,0,0,pe,fe,W[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,0,ye,pe,fe,W[_e]);for(let Ie=0;Ie<Ee.length;Ie++){let Ae=Ee[Ie];me?t.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ie+1,0,0,pe,fe,Ae.image[_e]):t.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+_e,Ie+1,ye,pe,fe,Ae.image[_e])}}}_(P,ue)&&f(i.TEXTURE_CUBE_MAP),G.__version=O.version,P.onUpdate&&P.onUpdate(P)}Y.__version=P.version})(z,E,w):t.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+w)},this.rebindTextures=function(E,w,z){let Y=n.get(E);w!==void 0&&K(Y.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&J(E)},this.setupRenderTarget=function(E){let w=E.texture,z=n.get(E),Y=n.get(w);E.addEventListener("dispose",S),E.isWebGLMultipleRenderTargets!==!0&&(Y.__webglTexture===void 0&&(Y.__webglTexture=i.createTexture()),Y.__version=w.version,a.memory.textures++);let P=E.isWebGLCubeRenderTarget===!0,q=E.isWebGLMultipleRenderTargets===!0,N=m(E)||o;if(P){z.__webglFramebuffer=[];for(let O=0;O<6;O++)if(o&&w.mipmaps&&w.mipmaps.length>0){z.__webglFramebuffer[O]=[];for(let G=0;G<w.mipmaps.length;G++)z.__webglFramebuffer[O][G]=i.createFramebuffer()}else z.__webglFramebuffer[O]=i.createFramebuffer()}else{if(o&&w.mipmaps&&w.mipmaps.length>0){z.__webglFramebuffer=[];for(let O=0;O<w.mipmaps.length;O++)z.__webglFramebuffer[O]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(q)if(r.drawBuffers){let O=E.texture;for(let G=0,ee=O.length;G<ee;G++){let Q=n.get(O[G]);Q.__webglTexture===void 0&&(Q.__webglTexture=i.createTexture(),a.memory.textures++)}}else console.warn("THREE.WebGLRenderer: WebGLMultipleRenderTargets can only be used with WebGL2 or WEBGL_draw_buffers extension.");if(o&&E.samples>0&&Z(E)===!1){let O=q?w:[w];z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],t.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let G=0;G<O.length;G++){let ee=O[G];z.__webglColorRenderbuffer[G]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[G]);let Q=s.convert(ee.format,ee.colorSpace),T=s.convert(ee.type),ne=g(ee.internalFormat,Q,T,ee.colorSpace,E.isXRRenderTarget===!0),V=H(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,V,ne,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+G,i.RENDERBUFFER,z.__webglColorRenderbuffer[G])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),j(z.__webglDepthRenderbuffer,E,!0)),t.bindFramebuffer(i.FRAMEBUFFER,null)}}if(P){t.bindTexture(i.TEXTURE_CUBE_MAP,Y.__webglTexture),k(i.TEXTURE_CUBE_MAP,w,N);for(let O=0;O<6;O++)if(o&&w.mipmaps&&w.mipmaps.length>0)for(let G=0;G<w.mipmaps.length;G++)K(z.__webglFramebuffer[O][G],E,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+O,G);else K(z.__webglFramebuffer[O],E,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+O,0);_(w,N)&&f(i.TEXTURE_CUBE_MAP),t.unbindTexture()}else if(q){let O=E.texture;for(let G=0,ee=O.length;G<ee;G++){let Q=O[G],T=n.get(Q);t.bindTexture(i.TEXTURE_2D,T.__webglTexture),k(i.TEXTURE_2D,Q,N),K(z.__webglFramebuffer,E,Q,i.COLOR_ATTACHMENT0+G,i.TEXTURE_2D,0),_(Q,N)&&f(i.TEXTURE_2D)}t.unbindTexture()}else{let O=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(o?O=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY:console.error("THREE.WebGLTextures: THREE.Data3DTexture and THREE.DataArrayTexture only supported with WebGL2.")),t.bindTexture(O,Y.__webglTexture),k(O,w,N),o&&w.mipmaps&&w.mipmaps.length>0)for(let G=0;G<w.mipmaps.length;G++)K(z.__webglFramebuffer[G],E,w,i.COLOR_ATTACHMENT0,O,G);else K(z.__webglFramebuffer,E,w,i.COLOR_ATTACHMENT0,O,0);_(w,N)&&f(O),t.unbindTexture()}E.depthBuffer&&J(E)},this.updateRenderTargetMipmap=function(E){let w=m(E)||o,z=E.isWebGLMultipleRenderTargets===!0?E.texture:[E.texture];for(let Y=0,P=z.length;Y<P;Y++){let q=z[Y];if(_(q,w)){let N=E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,O=n.get(q).__webglTexture;t.bindTexture(N,O),f(N),t.unbindTexture()}}},this.updateMultisampleRenderTarget=function(E){if(o&&E.samples>0&&Z(E)===!1){let w=E.isWebGLMultipleRenderTargets?E.texture:[E.texture],z=E.width,Y=E.height,P=i.COLOR_BUFFER_BIT,q=[],N=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,O=n.get(E),G=E.isWebGLMultipleRenderTargets===!0;if(G)for(let ee=0;ee<w.length;ee++)t.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.RENDERBUFFER,null),t.bindFramebuffer(i.FRAMEBUFFER,O.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.TEXTURE_2D,null,0);t.bindFramebuffer(i.READ_FRAMEBUFFER,O.__webglMultisampledFramebuffer),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,O.__webglFramebuffer);for(let ee=0;ee<w.length;ee++){q.push(i.COLOR_ATTACHMENT0+ee),E.depthBuffer&&q.push(N);let Q=O.__ignoreDepthValues!==void 0&&O.__ignoreDepthValues;if(Q===!1&&(E.depthBuffer&&(P|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&(P|=i.STENCIL_BUFFER_BIT)),G&&i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,O.__webglColorRenderbuffer[ee]),Q===!0&&(i.invalidateFramebuffer(i.READ_FRAMEBUFFER,[N]),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[N])),G){let T=n.get(w[ee]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,T,0)}i.blitFramebuffer(0,0,z,Y,0,0,z,Y,P,i.NEAREST),c&&i.invalidateFramebuffer(i.READ_FRAMEBUFFER,q)}if(t.bindFramebuffer(i.READ_FRAMEBUFFER,null),t.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),G)for(let ee=0;ee<w.length;ee++){t.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.RENDERBUFFER,O.__webglColorRenderbuffer[ee]);let Q=n.get(w[ee]).__webglTexture;t.bindFramebuffer(i.FRAMEBUFFER,O.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ee,i.TEXTURE_2D,Q,0)}t.bindFramebuffer(i.DRAW_FRAMEBUFFER,O.__webglMultisampledFramebuffer)}},this.setupDepthRenderbuffer=J,this.setupFrameBufferTexture=K,this.useMultisampledRTT=Z}function qf(i,e,t){let n=t.isWebGL2;return{convert:function(r,s=""){let a,o=Ye.getTransfer(s);if(r===Wn)return i.UNSIGNED_BYTE;if(r===pd)return i.UNSIGNED_SHORT_4_4_4_4;if(r===md)return i.UNSIGNED_SHORT_5_5_5_1;if(r===1010)return i.BYTE;if(r===1011)return i.SHORT;if(r===Vc)return i.UNSIGNED_SHORT;if(r===dd)return i.INT;if(r===li)return i.UNSIGNED_INT;if(r===ci)return i.FLOAT;if(r===fs)return n?i.HALF_FLOAT:(a=e.get("OES_texture_half_float"),a!==null?a.HALF_FLOAT_OES:null);if(r===1021)return i.ALPHA;if(r===xn)return i.RGBA;if(r===1024)return i.LUMINANCE;if(r===1025)return i.LUMINANCE_ALPHA;if(r===Di)return i.DEPTH_COMPONENT;if(r===Sr)return i.DEPTH_STENCIL;if(r===kl)return a=e.get("EXT_sRGB"),a!==null?a.SRGB_ALPHA_EXT:null;if(r===1028)return i.RED;if(r===gd)return i.RED_INTEGER;if(r===1030)return i.RG;if(r===vd)return i.RG_INTEGER;if(r===_d)return i.RGBA_INTEGER;if(r===$o||r===Ko||r===Qo||r===el)if(o===et){if(a=e.get("WEBGL_compressed_texture_s3tc_srgb"),a===null)return null;if(r===$o)return a.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(r===Ko)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(r===Qo)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(r===el)return a.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else{if(a=e.get("WEBGL_compressed_texture_s3tc"),a===null)return null;if(r===$o)return a.COMPRESSED_RGB_S3TC_DXT1_EXT;if(r===Ko)return a.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(r===Qo)return a.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(r===el)return a.COMPRESSED_RGBA_S3TC_DXT5_EXT}if(r===Dh||r===Nh||r===Oh||r===Fh){if(a=e.get("WEBGL_compressed_texture_pvrtc"),a===null)return null;if(r===Dh)return a.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(r===Nh)return a.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(r===Oh)return a.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(r===Fh)return a.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}if(r===yd)return a=e.get("WEBGL_compressed_texture_etc1"),a!==null?a.COMPRESSED_RGB_ETC1_WEBGL:null;if(r===Bh||r===zh){if(a=e.get("WEBGL_compressed_texture_etc"),a===null)return null;if(r===Bh)return o===et?a.COMPRESSED_SRGB8_ETC2:a.COMPRESSED_RGB8_ETC2;if(r===zh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:a.COMPRESSED_RGBA8_ETC2_EAC}if(r===kh||r===Hh||r===Gh||r===Vh||r===Wh||r===Xh||r===jh||r===qh||r===Yh||r===Zh||r===Jh||r===$h||r===Kh||r===Qh){if(a=e.get("WEBGL_compressed_texture_astc"),a===null)return null;if(r===kh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:a.COMPRESSED_RGBA_ASTC_4x4_KHR;if(r===Hh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:a.COMPRESSED_RGBA_ASTC_5x4_KHR;if(r===Gh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:a.COMPRESSED_RGBA_ASTC_5x5_KHR;if(r===Vh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:a.COMPRESSED_RGBA_ASTC_6x5_KHR;if(r===Wh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:a.COMPRESSED_RGBA_ASTC_6x6_KHR;if(r===Xh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:a.COMPRESSED_RGBA_ASTC_8x5_KHR;if(r===jh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:a.COMPRESSED_RGBA_ASTC_8x6_KHR;if(r===qh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:a.COMPRESSED_RGBA_ASTC_8x8_KHR;if(r===Yh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:a.COMPRESSED_RGBA_ASTC_10x5_KHR;if(r===Zh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:a.COMPRESSED_RGBA_ASTC_10x6_KHR;if(r===Jh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:a.COMPRESSED_RGBA_ASTC_10x8_KHR;if(r===$h)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:a.COMPRESSED_RGBA_ASTC_10x10_KHR;if(r===Kh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:a.COMPRESSED_RGBA_ASTC_12x10_KHR;if(r===Qh)return o===et?a.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:a.COMPRESSED_RGBA_ASTC_12x12_KHR}if(r===tl||r===eu||r===tu){if(a=e.get("EXT_texture_compression_bptc"),a===null)return null;if(r===tl)return o===et?a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:a.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(r===eu)return a.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(r===tu)return a.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}if(r===36283||r===nu||r===iu||r===ru){if(a=e.get("EXT_texture_compression_rgtc"),a===null)return null;if(r===tl)return a.COMPRESSED_RED_RGTC1_EXT;if(r===nu)return a.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(r===iu)return a.COMPRESSED_RED_GREEN_RGTC2_EXT;if(r===ru)return a.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}return r===Ui?n?i.UNSIGNED_INT_24_8:(a=e.get("WEBGL_depth_texture"),a!==null?a.UNSIGNED_INT_24_8_WEBGL:null):i[r]!==void 0?i[r]:null}}}var ec=class extends wt{constructor(e=[]){super(),this.isArrayCamera=!0,this.cameras=e}},un=class extends yt{constructor(){super(),this.isGroup=!0,this.type="Group"}},Yf={type:"move"},us=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new un,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new un,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new A,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new A),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new un,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new A,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new A),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:"connected",data:e}),this}disconnect(e){return this.dispatchEvent({type:"disconnected",data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,s=null,a=null,o=this._targetRay,l=this._grip,c=this._hand;if(e&&t.session.visibilityState!=="visible-blurred"){if(c&&e.hand){a=!0;for(let y of e.hand.values()){let m=t.getJointPose(y,n),_=this._getHandJoint(c,y);m!==null&&(_.matrix.fromArray(m.transform.matrix),_.matrix.decompose(_.position,_.rotation,_.scale),_.matrixWorldNeedsUpdate=!0,_.jointRadius=m.radius),_.visible=m!==null}let h=c.joints["index-finger-tip"],p=c.joints["thumb-tip"],u=h.position.distanceTo(p.position),d=.02,v=.005;c.inputState.pinching&&u>d+v?(c.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:e.handedness,target:this})):!c.inputState.pinching&&u<=d-v&&(c.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:e.handedness,target:this}))}else l!==null&&e.gripSpace&&(s=t.getPose(e.gripSpace,n),s!==null&&(l.matrix.fromArray(s.transform.matrix),l.matrix.decompose(l.position,l.rotation,l.scale),l.matrixWorldNeedsUpdate=!0,s.linearVelocity?(l.hasLinearVelocity=!0,l.linearVelocity.copy(s.linearVelocity)):l.hasLinearVelocity=!1,s.angularVelocity?(l.hasAngularVelocity=!0,l.angularVelocity.copy(s.angularVelocity)):l.hasAngularVelocity=!1));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&s!==null&&(r=s),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.rotation,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Yf)))}return o!==null&&(o.visible=r!==null),l!==null&&(l.visible=s!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new un;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},tc=class extends mi{constructor(e,t){super();let n=this,r=null,s=1,a=null,o="local-floor",l=1,c=null,h=null,p=null,u=null,d=null,v=null,y=t.getContextAttributes(),m=null,_=null,f=[],g=[],x=new ae,b=null,M=new wt;M.layers.enable(1),M.viewport=new Ke;let S=new wt;S.layers.enable(2),S.viewport=new Ke;let I=[M,S],U=new ec;U.layers.enable(1),U.layers.enable(2);let L=null,F=null;function C(H){let Z=g.indexOf(H.inputSource);if(Z===-1)return;let ce=f[Z];ce!==void 0&&(ce.update(H.inputSource,H.frame,c||a),ce.dispatchEvent({type:H.type,data:H.inputSource}))}function B(){r.removeEventListener("select",C),r.removeEventListener("selectstart",C),r.removeEventListener("selectend",C),r.removeEventListener("squeeze",C),r.removeEventListener("squeezestart",C),r.removeEventListener("squeezeend",C),r.removeEventListener("end",B),r.removeEventListener("inputsourceschange",k);for(let H=0;H<f.length;H++){let Z=g[H];Z!==null&&(g[H]=null,f[H].disconnect(Z))}L=null,F=null,e.setRenderTarget(m),d=null,u=null,p=null,r=null,_=null,J.stop(),n.isPresenting=!1,e.setPixelRatio(b),e.setSize(x.width,x.height,!1),n.dispatchEvent({type:"sessionend"})}function k(H){for(let Z=0;Z<H.removed.length;Z++){let ce=H.removed[Z],E=g.indexOf(ce);E>=0&&(g[E]=null,f[E].disconnect(ce))}for(let Z=0;Z<H.added.length;Z++){let ce=H.added[Z],E=g.indexOf(ce);if(E===-1){for(let z=0;z<f.length;z++){if(z>=g.length){g.push(ce),E=z;break}if(g[z]===null){g[z]=ce,E=z;break}}if(E===-1)break}let w=f[E];w&&w.connect(ce)}}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(H){let Z=f[H];return Z===void 0&&(Z=new us,f[H]=Z),Z.getTargetRaySpace()},this.getControllerGrip=function(H){let Z=f[H];return Z===void 0&&(Z=new us,f[H]=Z),Z.getGripSpace()},this.getHand=function(H){let Z=f[H];return Z===void 0&&(Z=new us,f[H]=Z),Z.getHandSpace()},this.setFramebufferScaleFactor=function(H){s=H,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(H){o=H,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(H){c=H},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return p},this.getFrame=function(){return v},this.getSession=function(){return r},this.setSession=async function(H){if(r=H,r!==null){if(m=e.getRenderTarget(),r.addEventListener("select",C),r.addEventListener("selectstart",C),r.addEventListener("selectend",C),r.addEventListener("squeeze",C),r.addEventListener("squeezestart",C),r.addEventListener("squeezeend",C),r.addEventListener("end",B),r.addEventListener("inputsourceschange",k),y.xrCompatible!==!0&&await t.makeXRCompatible(),b=e.getPixelRatio(),e.getSize(x),r.renderState.layers===void 0||e.capabilities.isWebGL2===!1){let Z={antialias:r.renderState.layers!==void 0||y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:s};d=new XRWebGLLayer(r,t,Z),r.updateRenderState({baseLayer:d}),e.setPixelRatio(1),e.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new jn(d.framebufferWidth,d.framebufferHeight,{format:xn,type:Wn,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil})}else{let Z=null,ce=null,E=null;y.depth&&(E=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,Z=y.stencil?Sr:Di,ce=y.stencil?Ui:li);let w={colorFormat:t.RGBA8,depthFormat:E,scaleFactor:s};p=new XRWebGLBinding(r,t),u=p.createProjectionLayer(w),r.updateRenderState({layers:[u]}),e.setPixelRatio(1),e.setSize(u.textureWidth,u.textureHeight,!1),_=new jn(u.textureWidth,u.textureHeight,{format:xn,type:Wn,depthTexture:new qa(u.textureWidth,u.textureHeight,ce,void 0,void 0,void 0,void 0,void 0,void 0,Z),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0}),e.properties.get(_).__ignoreDepthValues=u.ignoreDepthValues}_.isXRRenderTarget=!0,this.setFoveation(l),c=null,a=await r.requestReferenceSpace(o),J.setContext(r),J.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode};let ie=new A,le=new A;function K(H,Z){Z===null?H.matrixWorld.copy(H.matrix):H.matrixWorld.multiplyMatrices(Z.matrixWorld,H.matrix),H.matrixWorldInverse.copy(H.matrixWorld).invert()}this.updateCamera=function(H){if(r===null)return;U.near=S.near=M.near=H.near,U.far=S.far=M.far=H.far,L===U.near&&F===U.far||(r.updateRenderState({depthNear:U.near,depthFar:U.far}),L=U.near,F=U.far);let Z=H.parent,ce=U.cameras;K(U,Z);for(let E=0;E<ce.length;E++)K(ce[E],Z);ce.length===2?(function(E,w,z){ie.setFromMatrixPosition(w.matrixWorld),le.setFromMatrixPosition(z.matrixWorld);let Y=ie.distanceTo(le),P=w.projectionMatrix.elements,q=z.projectionMatrix.elements,N=P[14]/(P[10]-1),O=P[14]/(P[10]+1),G=(P[9]+1)/P[5],ee=(P[9]-1)/P[5],Q=(P[8]-1)/P[0],T=(q[8]+1)/q[0],ne=N*Q,V=N*T,W=Y/(-Q+T),re=W*-Q;w.matrixWorld.decompose(E.position,E.quaternion,E.scale),E.translateX(re),E.translateZ(W),E.matrixWorld.compose(E.position,E.quaternion,E.scale),E.matrixWorldInverse.copy(E.matrixWorld).invert();let ue=N+W,pe=O+W,fe=ne-re,ye=V+(Y-re),me=G*O/pe*ue,ve=ee*O/pe*ue;E.projectionMatrix.makePerspective(fe,ye,me,ve,ue,pe),E.projectionMatrixInverse.copy(E.projectionMatrix).invert()})(U,M,S):U.projectionMatrix.copy(M.projectionMatrix),(function(E,w,z){z===null?E.matrix.copy(w.matrixWorld):(E.matrix.copy(z.matrixWorld),E.matrix.invert(),E.matrix.multiply(w.matrixWorld)),E.matrix.decompose(E.position,E.quaternion,E.scale),E.updateMatrixWorld(!0),E.projectionMatrix.copy(w.projectionMatrix),E.projectionMatrixInverse.copy(w.projectionMatrixInverse),E.isPerspectiveCamera&&(E.fov=2*Er*Math.atan(1/E.projectionMatrix.elements[5]),E.zoom=1)})(H,U,Z)},this.getCamera=function(){return U},this.getFoveation=function(){if(u!==null||d!==null)return l},this.setFoveation=function(H){l=H,u!==null&&(u.fixedFoveation=H),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=H)};let j=null,J=new Td;J.setAnimationLoop((function(H,Z){if(h=Z.getViewerPose(c||a),v=Z,h!==null){let ce=h.views;d!==null&&(e.setRenderTargetFramebuffer(_,d.framebuffer),e.setRenderTarget(_));let E=!1;ce.length!==U.cameras.length&&(U.cameras.length=0,E=!0);for(let w=0;w<ce.length;w++){let z=ce[w],Y=null;if(d!==null)Y=d.getViewport(z);else{let q=p.getViewSubImage(u,z);Y=q.viewport,w===0&&(e.setRenderTargetTextures(_,q.colorTexture,u.ignoreDepthValues?void 0:q.depthStencilTexture),e.setRenderTarget(_))}let P=I[w];P===void 0&&(P=new wt,P.layers.enable(w),P.viewport=new Ke,I[w]=P),P.matrix.fromArray(z.transform.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale),P.projectionMatrix.fromArray(z.projectionMatrix),P.projectionMatrixInverse.copy(P.projectionMatrix).invert(),P.viewport.set(Y.x,Y.y,Y.width,Y.height),w===0&&(U.matrix.copy(P.matrix),U.matrix.decompose(U.position,U.quaternion,U.scale)),E===!0&&U.cameras.push(P)}}for(let ce=0;ce<f.length;ce++){let E=g[ce],w=f[ce];E!==null&&w!==void 0&&w.update(E,Z,c||a)}j&&j(H,Z),Z.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:Z}),v=null})),this.setAnimationLoop=function(H){j=H},this.dispose=function(){}}};function Zf(i,e){function t(r,s){r.matrixAutoUpdate===!0&&r.updateMatrix(),s.value.copy(r.matrix)}function n(r,s){r.opacity.value=s.opacity,s.color&&r.diffuse.value.copy(s.color),s.emissive&&r.emissive.value.copy(s.emissive).multiplyScalar(s.emissiveIntensity),s.map&&(r.map.value=s.map,t(s.map,r.mapTransform)),s.alphaMap&&(r.alphaMap.value=s.alphaMap,t(s.alphaMap,r.alphaMapTransform)),s.bumpMap&&(r.bumpMap.value=s.bumpMap,t(s.bumpMap,r.bumpMapTransform),r.bumpScale.value=s.bumpScale,s.side===It&&(r.bumpScale.value*=-1)),s.normalMap&&(r.normalMap.value=s.normalMap,t(s.normalMap,r.normalMapTransform),r.normalScale.value.copy(s.normalScale),s.side===It&&r.normalScale.value.negate()),s.displacementMap&&(r.displacementMap.value=s.displacementMap,t(s.displacementMap,r.displacementMapTransform),r.displacementScale.value=s.displacementScale,r.displacementBias.value=s.displacementBias),s.emissiveMap&&(r.emissiveMap.value=s.emissiveMap,t(s.emissiveMap,r.emissiveMapTransform)),s.specularMap&&(r.specularMap.value=s.specularMap,t(s.specularMap,r.specularMapTransform)),s.alphaTest>0&&(r.alphaTest.value=s.alphaTest);let a=e.get(s).envMap;if(a&&(r.envMap.value=a,r.flipEnvMap.value=a.isCubeTexture&&a.isRenderTargetTexture===!1?-1:1,r.reflectivity.value=s.reflectivity,r.ior.value=s.ior,r.refractionRatio.value=s.refractionRatio),s.lightMap){r.lightMap.value=s.lightMap;let o=i._useLegacyLights===!0?Math.PI:1;r.lightMapIntensity.value=s.lightMapIntensity*o,t(s.lightMap,r.lightMapTransform)}s.aoMap&&(r.aoMap.value=s.aoMap,r.aoMapIntensity.value=s.aoMapIntensity,t(s.aoMap,r.aoMapTransform))}return{refreshFogUniforms:function(r,s){s.color.getRGB(r.fogColor.value,Ed(i)),s.isFog?(r.fogNear.value=s.near,r.fogFar.value=s.far):s.isFogExp2&&(r.fogDensity.value=s.density)},refreshMaterialUniforms:function(r,s,a,o,l){s.isMeshBasicMaterial||s.isMeshLambertMaterial?n(r,s):s.isMeshToonMaterial?(n(r,s),(function(c,h){h.gradientMap&&(c.gradientMap.value=h.gradientMap)})(r,s)):s.isMeshPhongMaterial?(n(r,s),(function(c,h){c.specular.value.copy(h.specular),c.shininess.value=Math.max(h.shininess,1e-4)})(r,s)):s.isMeshStandardMaterial?(n(r,s),(function(c,h){c.metalness.value=h.metalness,h.metalnessMap&&(c.metalnessMap.value=h.metalnessMap,t(h.metalnessMap,c.metalnessMapTransform)),c.roughness.value=h.roughness,h.roughnessMap&&(c.roughnessMap.value=h.roughnessMap,t(h.roughnessMap,c.roughnessMapTransform)),e.get(h).envMap&&(c.envMapIntensity.value=h.envMapIntensity)})(r,s),s.isMeshPhysicalMaterial&&(function(c,h,p){c.ior.value=h.ior,h.sheen>0&&(c.sheenColor.value.copy(h.sheenColor).multiplyScalar(h.sheen),c.sheenRoughness.value=h.sheenRoughness,h.sheenColorMap&&(c.sheenColorMap.value=h.sheenColorMap,t(h.sheenColorMap,c.sheenColorMapTransform)),h.sheenRoughnessMap&&(c.sheenRoughnessMap.value=h.sheenRoughnessMap,t(h.sheenRoughnessMap,c.sheenRoughnessMapTransform))),h.clearcoat>0&&(c.clearcoat.value=h.clearcoat,c.clearcoatRoughness.value=h.clearcoatRoughness,h.clearcoatMap&&(c.clearcoatMap.value=h.clearcoatMap,t(h.clearcoatMap,c.clearcoatMapTransform)),h.clearcoatRoughnessMap&&(c.clearcoatRoughnessMap.value=h.clearcoatRoughnessMap,t(h.clearcoatRoughnessMap,c.clearcoatRoughnessMapTransform)),h.clearcoatNormalMap&&(c.clearcoatNormalMap.value=h.clearcoatNormalMap,t(h.clearcoatNormalMap,c.clearcoatNormalMapTransform),c.clearcoatNormalScale.value.copy(h.clearcoatNormalScale),h.side===It&&c.clearcoatNormalScale.value.negate())),h.iridescence>0&&(c.iridescence.value=h.iridescence,c.iridescenceIOR.value=h.iridescenceIOR,c.iridescenceThicknessMinimum.value=h.iridescenceThicknessRange[0],c.iridescenceThicknessMaximum.value=h.iridescenceThicknessRange[1],h.iridescenceMap&&(c.iridescenceMap.value=h.iridescenceMap,t(h.iridescenceMap,c.iridescenceMapTransform)),h.iridescenceThicknessMap&&(c.iridescenceThicknessMap.value=h.iridescenceThicknessMap,t(h.iridescenceThicknessMap,c.iridescenceThicknessMapTransform))),h.transmission>0&&(c.transmission.value=h.transmission,c.transmissionSamplerMap.value=p.texture,c.transmissionSamplerSize.value.set(p.width,p.height),h.transmissionMap&&(c.transmissionMap.value=h.transmissionMap,t(h.transmissionMap,c.transmissionMapTransform)),c.thickness.value=h.thickness,h.thicknessMap&&(c.thicknessMap.value=h.thicknessMap,t(h.thicknessMap,c.thicknessMapTransform)),c.attenuationDistance.value=h.attenuationDistance,c.attenuationColor.value.copy(h.attenuationColor)),h.anisotropy>0&&(c.anisotropyVector.value.set(h.anisotropy*Math.cos(h.anisotropyRotation),h.anisotropy*Math.sin(h.anisotropyRotation)),h.anisotropyMap&&(c.anisotropyMap.value=h.anisotropyMap,t(h.anisotropyMap,c.anisotropyMapTransform))),c.specularIntensity.value=h.specularIntensity,c.specularColor.value.copy(h.specularColor),h.specularColorMap&&(c.specularColorMap.value=h.specularColorMap,t(h.specularColorMap,c.specularColorMapTransform)),h.specularIntensityMap&&(c.specularIntensityMap.value=h.specularIntensityMap,t(h.specularIntensityMap,c.specularIntensityMapTransform))})(r,s,l)):s.isMeshMatcapMaterial?(n(r,s),(function(c,h){h.matcap&&(c.matcap.value=h.matcap)})(r,s)):s.isMeshDepthMaterial?n(r,s):s.isMeshDistanceMaterial?(n(r,s),(function(c,h){let p=e.get(h).light;c.referencePosition.value.setFromMatrixPosition(p.matrixWorld),c.nearDistance.value=p.shadow.camera.near,c.farDistance.value=p.shadow.camera.far})(r,s)):s.isMeshNormalMaterial?n(r,s):s.isLineBasicMaterial?((function(c,h){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,h.map&&(c.map.value=h.map,t(h.map,c.mapTransform))})(r,s),s.isLineDashedMaterial&&(function(c,h){c.dashSize.value=h.dashSize,c.totalSize.value=h.dashSize+h.gapSize,c.scale.value=h.scale})(r,s)):s.isPointsMaterial?(function(c,h,p,u){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,c.size.value=h.size*p,c.scale.value=.5*u,h.map&&(c.map.value=h.map,t(h.map,c.uvTransform)),h.alphaMap&&(c.alphaMap.value=h.alphaMap,t(h.alphaMap,c.alphaMapTransform)),h.alphaTest>0&&(c.alphaTest.value=h.alphaTest)})(r,s,a,o):s.isSpriteMaterial?(function(c,h){c.diffuse.value.copy(h.color),c.opacity.value=h.opacity,c.rotation.value=h.rotation,h.map&&(c.map.value=h.map,t(h.map,c.mapTransform)),h.alphaMap&&(c.alphaMap.value=h.alphaMap,t(h.alphaMap,c.alphaMapTransform)),h.alphaTest>0&&(c.alphaTest.value=h.alphaTest)})(r,s):s.isShadowMaterial?(r.color.value.copy(s.color),r.opacity.value=s.opacity):s.isShaderMaterial&&(s.uniformsNeedUpdate=!1)}}}function Jf(i,e,t,n){let r={},s={},a=[],o=t.isWebGL2?i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS):0;function l(p,u,d,v){let y=p.value,m=u+"_"+d;if(v[m]===void 0)return v[m]=typeof y=="number"||typeof y=="boolean"?y:y.clone(),!0;{let _=v[m];if(typeof y=="number"||typeof y=="boolean"){if(_!==y)return v[m]=y,!0}else if(_.equals(y)===!1)return _.copy(y),!0}return!1}function c(p){let u={boundary:0,storage:0};return typeof p=="number"||typeof p=="boolean"?(u.boundary=4,u.storage=4):p.isVector2?(u.boundary=8,u.storage=8):p.isVector3||p.isColor?(u.boundary=16,u.storage=12):p.isVector4?(u.boundary=16,u.storage=16):p.isMatrix3?(u.boundary=48,u.storage=48):p.isMatrix4?(u.boundary=64,u.storage=64):p.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",p),u}function h(p){let u=p.target;u.removeEventListener("dispose",h);let d=a.indexOf(u.__bindingPointIndex);a.splice(d,1),i.deleteBuffer(r[u.id]),delete r[u.id],delete s[u.id]}return{bind:function(p,u){let d=u.program;n.uniformBlockBinding(p,d)},update:function(p,u){let d=r[p.id];d===void 0&&((function(m){let _=m.uniforms,f=0,g=16;for(let b=0,M=_.length;b<M;b++){let S=Array.isArray(_[b])?_[b]:[_[b]];for(let I=0,U=S.length;I<U;I++){let L=S[I],F=Array.isArray(L.value)?L.value:[L.value];for(let C=0,B=F.length;C<B;C++){let k=c(F[C]),ie=f%g;ie!==0&&g-ie<k.boundary&&(f+=g-ie),L.__data=new Float32Array(k.storage/Float32Array.BYTES_PER_ELEMENT),L.__offset=f,f+=k.storage}}}let x=f%g;x>0&&(f+=g-x),m.__size=f,m.__cache={}})(p),d=(function(m){let _=(function(){for(let b=0;b<o;b++)if(a.indexOf(b)===-1)return a.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0})();m.__bindingPointIndex=_;let f=i.createBuffer(),g=m.__size,x=m.usage;return i.bindBuffer(i.UNIFORM_BUFFER,f),i.bufferData(i.UNIFORM_BUFFER,g,x),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,f),f})(p),r[p.id]=d,p.addEventListener("dispose",h));let v=u.program;n.updateUBOMapping(p,v);let y=e.render.frame;s[p.id]!==y&&((function(m){let _=r[m.id],f=m.uniforms,g=m.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let x=0,b=f.length;x<b;x++){let M=Array.isArray(f[x])?f[x]:[f[x]];for(let S=0,I=M.length;S<I;S++){let U=M[S];if(l(U,x,S,g)===!0){let L=U.__offset,F=Array.isArray(U.value)?U.value:[U.value],C=0;for(let B=0;B<F.length;B++){let k=F[B],ie=c(k);typeof k=="number"||typeof k=="boolean"?(U.__data[0]=k,i.bufferSubData(i.UNIFORM_BUFFER,L+C,U.__data)):k.isMatrix3?(U.__data[0]=k.elements[0],U.__data[1]=k.elements[1],U.__data[2]=k.elements[2],U.__data[3]=0,U.__data[4]=k.elements[3],U.__data[5]=k.elements[4],U.__data[6]=k.elements[5],U.__data[7]=0,U.__data[8]=k.elements[6],U.__data[9]=k.elements[7],U.__data[10]=k.elements[8],U.__data[11]=0):(k.toArray(U.__data,C),C+=ie.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,L,U.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)})(p),s[p.id]=y)},dispose:function(){for(let p in r)i.deleteBuffer(r[p]);a=[],r={},s={}}}}var ys=class{constructor(e={}){let{canvas:t=rm(),context:n=null,depth:r=!0,stencil:s=!0,alpha:a=!1,antialias:o=!1,premultipliedAlpha:l=!0,preserveDrawingBuffer:c=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:p=!1}=e,u;this.isWebGLRenderer=!0,u=n!==null?n.getContextAttributes().alpha:a;let d=new Uint32Array(4),v=new Int32Array(4),y=null,m=null,_=[],f=[];this.domElement=t,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=$e,this._useLegacyLights=!1,this.toneMapping=ui,this.toneMappingExposure=1;let g=this,x=!1,b=0,M=0,S=null,I=-1,U=null,L=new Ke,F=new Ke,C=null,B=new ge(0),k=0,ie=t.width,le=t.height,K=1,j=null,J=null,H=new Ke(0,0,ie,le),Z=new Ke(0,0,ie,le),ce=!1,E=new Ar,w=!1,z=!1,Y=null,P=new Ce,q=new ae,N=new A,O={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0};function G(){return S===null?K:1}let ee,Q,T,ne,V,W,re,ue,pe,fe,ye,me,ve,Ee,ct,_e,Ie,Ae,Yi,Un,Zi,mt,Rt,oe,D=n;function Ne(R,X){for(let $=0;$<R.length;$++){let se=R[$],te=t.getContext(se,X);if(te!==null)return te}return null}try{let R={alpha:!0,depth:r,stencil:s,antialias:o,premultipliedAlpha:l,preserveDrawingBuffer:c,powerPreference:h,failIfMajorPerformanceCaveat:p};if("setAttribute"in t&&t.setAttribute("data-engine","three.js r160"),t.addEventListener("webglcontextlost",Bt,!1),t.addEventListener("webglcontextrestored",Qe,!1),t.addEventListener("webglcontextcreationerror",ft,!1),D===null){let X=["webgl2","webgl","experimental-webgl"];if(g.isWebGL1Renderer===!0&&X.shift(),D=Ne(X,R),D===null)throw Ne(X)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}typeof WebGLRenderingContext<"u"&&D instanceof WebGLRenderingContext&&console.warn("THREE.WebGLRenderer: WebGL 1 support was deprecated in r153 and will be removed in r163."),D.getShaderPrecisionFormat===void 0&&(D.getShaderPrecisionFormat=function(){return{rangeMin:1,rangeMax:1,precision:1}})}catch(R){throw console.error("THREE.WebGLRenderer: "+R.message),R}function ot(){ee=new Pm(D),Q=new wm(D,ee,e),ee.init(Q),mt=new qf(D,ee,Q),T=new Xf(D,ee,Q),ne=new Um(D),V=new Of,W=new jf(D,ee,T,V,Q,mt,ne),re=new Rm(g),ue=new Cm(g),pe=new Sm(D,Q),Rt=new Em(D,ee,pe,Q),fe=new Lm(D,pe,ne,Rt),ye=new Fm(D,fe,pe,ne),Yi=new Om(D,Q,W),_e=new Am(V),me=new Nf(g,re,ue,ee,Q,Rt,_e),ve=new Zf(g,V),Ee=new Bf,ct=new Vf(ee,Q),Ae=new bm(g,re,ue,T,ye,u,l),Ie=new Wf(g,ye,Q),oe=new Jf(D,ne,Q,T),Un=new Tm(D,ee,ne,Q),Zi=new Im(D,ee,ne,Q),ne.programs=me.programs,g.capabilities=Q,g.extensions=ee,g.properties=V,g.renderLists=Ee,g.shadowMap=Ie,g.state=T,g.info=ne}ot();let ke=new tc(g,D);function Bt(R){R.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),x=!0}function Qe(){console.log("THREE.WebGLRenderer: Context Restored."),x=!1;let R=ne.autoReset,X=Ie.enabled,$=Ie.autoUpdate,se=Ie.needsUpdate,te=Ie.type;ot(),ne.autoReset=R,Ie.enabled=X,Ie.autoUpdate=$,Ie.needsUpdate=se,Ie.type=te}function ft(R){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",R.statusMessage)}function gt(R){let X=R.target;X.removeEventListener("dispose",gt),(function($){(function(se){let te=V.get(se).programs;te!==void 0&&(te.forEach((function(de){me.releaseProgram(de)})),se.isShaderMaterial&&me.releaseShaderCache(se))})($),V.remove($)})(X)}function Mi(R,X,$){R.transparent===!0&&R.side===2&&R.forceSinglePass===!1?(R.side=It,R.needsUpdate=!0,Dn(R,X,$),R.side=pi,R.needsUpdate=!0,Dn(R,X,$),R.side=2):Dn(R,X,$)}this.xr=ke,this.getContext=function(){return D},this.getContextAttributes=function(){return D.getContextAttributes()},this.forceContextLoss=function(){let R=ee.get("WEBGL_lose_context");R&&R.loseContext()},this.forceContextRestore=function(){let R=ee.get("WEBGL_lose_context");R&&R.restoreContext()},this.getPixelRatio=function(){return K},this.setPixelRatio=function(R){R!==void 0&&(K=R,this.setSize(ie,le,!1))},this.getSize=function(R){return R.set(ie,le)},this.setSize=function(R,X,$=!0){ke.isPresenting?console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting."):(ie=R,le=X,t.width=Math.floor(R*K),t.height=Math.floor(X*K),$===!0&&(t.style.width=R+"px",t.style.height=X+"px"),this.setViewport(0,0,R,X))},this.getDrawingBufferSize=function(R){return R.set(ie*K,le*K).floor()},this.setDrawingBufferSize=function(R,X,$){ie=R,le=X,K=$,t.width=Math.floor(R*$),t.height=Math.floor(X*$),this.setViewport(0,0,R,X)},this.getCurrentViewport=function(R){return R.copy(L)},this.getViewport=function(R){return R.copy(H)},this.setViewport=function(R,X,$,se){R.isVector4?H.set(R.x,R.y,R.z,R.w):H.set(R,X,$,se),T.viewport(L.copy(H).multiplyScalar(K).floor())},this.getScissor=function(R){return R.copy(Z)},this.setScissor=function(R,X,$,se){R.isVector4?Z.set(R.x,R.y,R.z,R.w):Z.set(R,X,$,se),T.scissor(F.copy(Z).multiplyScalar(K).floor())},this.getScissorTest=function(){return ce},this.setScissorTest=function(R){T.setScissorTest(ce=R)},this.setOpaqueSort=function(R){j=R},this.setTransparentSort=function(R){J=R},this.getClearColor=function(R){return R.copy(Ae.getClearColor())},this.setClearColor=function(){Ae.setClearColor.apply(Ae,arguments)},this.getClearAlpha=function(){return Ae.getClearAlpha()},this.setClearAlpha=function(){Ae.setClearAlpha.apply(Ae,arguments)},this.clear=function(R=!0,X=!0,$=!0){let se=0;if(R){let te=!1;if(S!==null){let de=S.texture.format;te=de===_d||de===vd||de===gd}if(te){let de=S.texture.type,xe=de===Wn||de===li||de===Vc||de===Ui||de===pd||de===md,be=Ae.getClearColor(),Pe=Ae.getClearAlpha(),Ue=be.r,De=be.g,Oe=be.b;xe?(d[0]=Ue,d[1]=De,d[2]=Oe,d[3]=Pe,D.clearBufferuiv(D.COLOR,0,d)):(v[0]=Ue,v[1]=De,v[2]=Oe,v[3]=Pe,D.clearBufferiv(D.COLOR,0,v))}else se|=D.COLOR_BUFFER_BIT}X&&(se|=D.DEPTH_BUFFER_BIT),$&&(se|=D.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),D.clear(se)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){t.removeEventListener("webglcontextlost",Bt,!1),t.removeEventListener("webglcontextrestored",Qe,!1),t.removeEventListener("webglcontextcreationerror",ft,!1),Ee.dispose(),ct.dispose(),V.dispose(),re.dispose(),ue.dispose(),ye.dispose(),Rt.dispose(),oe.dispose(),me.dispose(),ke.dispose(),ke.removeEventListener("sessionstart",qs),ke.removeEventListener("sessionend",Ys),Y&&(Y.dispose(),Y=null),Ve.stop()},this.renderBufferDirect=function(R,X,$,se,te,de){X===null&&(X=O);let xe=te.isMesh&&te.matrixWorld.determinant()<0,be=(function(vt,$t,zt,Fe,Be){$t.isScene!==!0&&($t=O),W.resetTextureUnits();let Kr=$t.fog,jo=Fe.isMeshStandardMaterial?$t.environment:null,Hp=S===null?g.outputColorSpace:S.isXRRenderTarget===!0?S.texture.colorSpace:Xn,Zs=(Fe.isMeshStandardMaterial?ue:re).get(Fe.envMap||jo),Gp=Fe.vertexColors===!0&&!!zt.attributes.color&&zt.attributes.color.itemSize===4,Vp=!!zt.attributes.tangent&&(!!Fe.normalMap||Fe.anisotropy>0),Wp=!!zt.morphAttributes.position,Xp=!!zt.morphAttributes.normal,jp=!!zt.morphAttributes.color,Ch=ui;Fe.toneMapped&&(S!==null&&S.isXRRenderTarget!==!0||(Ch=g.toneMapping));let Ph=zt.morphAttributes.position||zt.morphAttributes.normal||zt.morphAttributes.color,qp=Ph!==void 0?Ph.length:0,He=V.get(Fe),Yp=m.state.lights;if(w===!0&&(z===!0||vt!==U)){let Kt=vt===U&&Fe.id===I;_e.setState(Fe,vt,Kt)}let an=!1;Fe.version===He.__version?He.needsLights&&He.lightsStateVersion!==Yp.state.version||He.outputColorSpace!==Hp||Be.isBatchedMesh&&He.batching===!1?an=!0:Be.isBatchedMesh||He.batching!==!0?Be.isInstancedMesh&&He.instancing===!1?an=!0:Be.isInstancedMesh||He.instancing!==!0?Be.isSkinnedMesh&&He.skinning===!1?an=!0:Be.isSkinnedMesh||He.skinning!==!0?Be.isInstancedMesh&&He.instancingColor===!0&&Be.instanceColor===null||Be.isInstancedMesh&&He.instancingColor===!1&&Be.instanceColor!==null||He.envMap!==Zs||Fe.fog===!0&&He.fog!==Kr?an=!0:He.numClippingPlanes===void 0||He.numClippingPlanes===_e.numPlanes&&He.numIntersection===_e.numIntersection?(He.vertexAlphas!==Gp||He.vertexTangents!==Vp||He.morphTargets!==Wp||He.morphNormals!==Xp||He.morphColors!==jp||He.toneMapping!==Ch||Q.isWebGL2===!0&&He.morphTargetsCount!==qp)&&(an=!0):an=!0:an=!0:an=!0:an=!0:(an=!0,He.__version=Fe.version);let bi=He.currentProgram;an===!0&&(bi=Dn(Fe,$t,Be));let Lh=!1,Qr=!1,qo=!1,Ct=bi.getUniforms(),Ei=He.uniforms;if(T.useProgram(bi.program)&&(Lh=!0,Qr=!0,qo=!0),Fe.id!==I&&(I=Fe.id,Qr=!0),Lh||U!==vt){Ct.setValue(D,"projectionMatrix",vt.projectionMatrix),Ct.setValue(D,"viewMatrix",vt.matrixWorldInverse);let Kt=Ct.map.cameraPosition;Kt!==void 0&&Kt.setValue(D,N.setFromMatrixPosition(vt.matrixWorld)),Q.logarithmicDepthBuffer&&Ct.setValue(D,"logDepthBufFC",2/(Math.log(vt.far+1)/Math.LN2)),(Fe.isMeshPhongMaterial||Fe.isMeshToonMaterial||Fe.isMeshLambertMaterial||Fe.isMeshBasicMaterial||Fe.isMeshStandardMaterial||Fe.isShaderMaterial)&&Ct.setValue(D,"isOrthographic",vt.isOrthographicCamera===!0),U!==vt&&(U=vt,Qr=!0,qo=!0)}if(Be.isSkinnedMesh){Ct.setOptional(D,Be,"bindMatrix"),Ct.setOptional(D,Be,"bindMatrixInverse");let Kt=Be.skeleton;Kt&&(Q.floatVertexTextures?(Kt.boneTexture===null&&Kt.computeBoneTexture(),Ct.setValue(D,"boneTexture",Kt.boneTexture,W)):console.warn("THREE.WebGLRenderer: SkinnedMesh can only be used with WebGL 2. With WebGL 1 OES_texture_float and vertex textures support is required."))}Be.isBatchedMesh&&(Ct.setOptional(D,Be,"batchingTexture"),Ct.setValue(D,"batchingTexture",Be._matricesTexture,W));let Yo=zt.morphAttributes;(Yo.position!==void 0||Yo.normal!==void 0||Yo.color!==void 0&&Q.isWebGL2===!0)&&Yi.update(Be,zt,bi),(Qr||He.receiveShadow!==Be.receiveShadow)&&(He.receiveShadow=Be.receiveShadow,Ct.setValue(D,"receiveShadow",Be.receiveShadow)),Fe.isMeshGouraudMaterial&&Fe.envMap!==null&&(Ei.envMap.value=Zs,Ei.flipEnvMap.value=Zs.isCubeTexture&&Zs.isRenderTargetTexture===!1?-1:1),Qr&&(Ct.setValue(D,"toneMappingExposure",g.toneMappingExposure),He.needsLights&&(on=qo,(_n=Ei).ambientLightColor.needsUpdate=on,_n.lightProbe.needsUpdate=on,_n.directionalLights.needsUpdate=on,_n.directionalLightShadows.needsUpdate=on,_n.pointLights.needsUpdate=on,_n.pointLightShadows.needsUpdate=on,_n.spotLights.needsUpdate=on,_n.spotLightShadows.needsUpdate=on,_n.rectAreaLights.needsUpdate=on,_n.hemisphereLights.needsUpdate=on),Kr&&Fe.fog===!0&&ve.refreshFogUniforms(Ei,Kr),ve.refreshMaterialUniforms(Ei,Fe,K,le,Y),yr.upload(D,Jt(He),Ei,W));var _n,on;if(Fe.isShaderMaterial&&Fe.uniformsNeedUpdate===!0&&(yr.upload(D,Jt(He),Ei,W),Fe.uniformsNeedUpdate=!1),Fe.isSpriteMaterial&&Ct.setValue(D,"center",Be.center),Ct.setValue(D,"modelViewMatrix",Be.modelViewMatrix),Ct.setValue(D,"normalMatrix",Be.normalMatrix),Ct.setValue(D,"modelMatrix",Be.matrixWorld),Fe.isShaderMaterial||Fe.isRawShaderMaterial){let Kt=Fe.uniformsGroups;for(let Zo=0,Zp=Kt.length;Zo<Zp;Zo++)if(Q.isWebGL2){let Ih=Kt[Zo];oe.update(Ih,bi),oe.bind(Ih,bi)}else console.warn("THREE.WebGLRenderer: Uniform Buffer Objects can only be used with WebGL 2.")}return bi})(R,X,$,se,te);T.setMaterial(se,xe);let Pe=$.index,Ue=1;if(se.wireframe===!0){if(Pe=fe.getWireframeAttribute($),Pe===void 0)return;Ue=2}let De=$.drawRange,Oe=$.attributes.position,rt=De.start*Ue,sn=(De.start+De.count)*Ue;de!==null&&(rt=Math.max(rt,de.start*Ue),sn=Math.min(sn,(de.start+de.count)*Ue)),Pe!==null?(rt=Math.max(rt,0),sn=Math.min(sn,Pe.count)):Oe!=null&&(rt=Math.max(rt,0),sn=Math.min(sn,Oe.count));let Nn=sn-rt;if(Nn<0||Nn===1/0)return;let Si;Rt.setup(te,se,be,$,Pe);let st=Un;if(Pe!==null&&(Si=pe.get(Pe),st=Zi,st.setIndex(Si)),te.isMesh)se.wireframe===!0?(T.setLineWidth(se.wireframeLinewidth*G()),st.setMode(D.LINES)):st.setMode(D.TRIANGLES);else if(te.isLine){let vt=se.linewidth;vt===void 0&&(vt=1),T.setLineWidth(vt*G()),te.isLineSegments?st.setMode(D.LINES):te.isLineLoop?st.setMode(D.LINE_LOOP):st.setMode(D.LINE_STRIP)}else te.isPoints?st.setMode(D.POINTS):te.isSprite&&st.setMode(D.TRIANGLES);if(te.isBatchedMesh)st.renderMultiDraw(te._multiDrawStarts,te._multiDrawCounts,te._multiDrawCount);else if(te.isInstancedMesh)st.renderInstances(rt,Nn,te.count);else if($.isInstancedBufferGeometry){let vt=$._maxInstanceCount!==void 0?$._maxInstanceCount:1/0,$t=Math.min($.instanceCount,vt);st.renderInstances(rt,Nn,$t)}else st.render(rt,Nn)},this.compile=function(R,X,$=null){$===null&&($=R),m=ct.get($),m.init(),f.push(m),$.traverseVisible((function(te){te.isLight&&te.layers.test(X.layers)&&(m.pushLight(te),te.castShadow&&m.pushShadow(te))})),R!==$&&R.traverseVisible((function(te){te.isLight&&te.layers.test(X.layers)&&(m.pushLight(te),te.castShadow&&m.pushShadow(te))})),m.setupLights(g._useLegacyLights);let se=new Set;return R.traverse((function(te){let de=te.material;if(de)if(Array.isArray(de))for(let xe=0;xe<de.length;xe++){let be=de[xe];Mi(be,$,te),se.add(be)}else Mi(de,$,te),se.add(de)})),f.pop(),m=null,se},this.compileAsync=function(R,X,$=null){let se=this.compile(R,X,$);return new Promise((te=>{function de(){se.forEach((function(xe){V.get(xe).currentProgram.isReady()&&se.delete(xe)})),se.size!==0?setTimeout(de,10):te(R)}ee.get("KHR_parallel_shader_compile")!==null?de():setTimeout(de,10)}))};let Jr=null;function qs(){Ve.stop()}function Ys(){Ve.start()}let Ve=new Td;function Te(R,X,$,se){if(R.visible===!1)return;if(R.layers.test(X.layers)){if(R.isGroup)$=R.renderOrder;else if(R.isLOD)R.autoUpdate===!0&&R.update(X);else if(R.isLight)m.pushLight(R),R.castShadow&&m.pushShadow(R);else if(R.isSprite){if(!R.frustumCulled||E.intersectsSprite(R)){se&&N.setFromMatrixPosition(R.matrixWorld).applyMatrix4(P);let de=ye.update(R),xe=R.material;xe.visible&&y.push(R,de,xe,$,N.z,null)}}else if((R.isMesh||R.isLine||R.isPoints)&&(!R.frustumCulled||E.intersectsObject(R))){let de=ye.update(R),xe=R.material;if(se&&(R.boundingSphere!==void 0?(R.boundingSphere===null&&R.computeBoundingSphere(),N.copy(R.boundingSphere.center)):(de.boundingSphere===null&&de.computeBoundingSphere(),N.copy(de.boundingSphere.center)),N.applyMatrix4(R.matrixWorld).applyMatrix4(P)),Array.isArray(xe)){let be=de.groups;for(let Pe=0,Ue=be.length;Pe<Ue;Pe++){let De=be[Pe],Oe=xe[De.materialIndex];Oe&&Oe.visible&&y.push(R,de,Oe,$,N.z,De)}}else xe.visible&&y.push(R,de,xe,$,N.z,null)}}let te=R.children;for(let de=0,xe=te.length;de<xe;de++)Te(te[de],X,$,se)}function nt(R,X,$,se){let te=R.opaque,de=R.transmissive,xe=R.transparent;m.setupLightsView($),w===!0&&_e.setGlobalState(g.clippingPlanes,$),de.length>0&&(function(be,Pe,Ue,De){if((Ue.isScene===!0?Ue.overrideMaterial:null)!==null)return;let rt=Q.isWebGL2;Y===null&&(Y=new jn(1,1,{generateMipmaps:!0,type:ee.has("EXT_color_buffer_half_float")?fs:Wn,minFilter:Pa,samples:rt?4:0})),g.getDrawingBufferSize(q),rt?Y.setSize(q.x,q.y):Y.setSize(Fa(q.x),Fa(q.y));let sn=g.getRenderTarget();g.setRenderTarget(Y),g.getClearColor(B),k=g.getClearAlpha(),k<1&&g.setClearColor(16777215,.5),g.clear();let Nn=g.toneMapping;g.toneMapping=ui,Je(be,Ue,De),W.updateMultisampleRenderTarget(Y),W.updateRenderTargetMipmap(Y);let Si=!1;for(let st=0,vt=Pe.length;st<vt;st++){let $t=Pe[st],zt=$t.object,Fe=$t.geometry,Be=$t.material,Kr=$t.group;if(Be.side===2&&zt.layers.test(De.layers)){let jo=Be.side;Be.side=It,Be.needsUpdate=!0,rn(zt,Ue,De,Fe,Be,Kr),Be.side=jo,Be.needsUpdate=!0,Si=!0}}Si===!0&&(W.updateMultisampleRenderTarget(Y),W.updateRenderTargetMipmap(Y)),g.setRenderTarget(sn),g.setClearColor(B,k),g.toneMapping=Nn})(te,de,X,$),se&&T.viewport(L.copy(se)),te.length>0&&Je(te,X,$),de.length>0&&Je(de,X,$),xe.length>0&&Je(xe,X,$),T.buffers.depth.setTest(!0),T.buffers.depth.setMask(!0),T.buffers.color.setMask(!0),T.setPolygonOffset(!1)}function Je(R,X,$){let se=X.isScene===!0?X.overrideMaterial:null;for(let te=0,de=R.length;te<de;te++){let xe=R[te],be=xe.object,Pe=xe.geometry,Ue=se===null?xe.material:se,De=xe.group;be.layers.test($.layers)&&rn(be,X,$,Pe,Ue,De)}}function rn(R,X,$,se,te,de){R.onBeforeRender(g,X,$,se,te,de),R.modelViewMatrix.multiplyMatrices($.matrixWorldInverse,R.matrixWorld),R.normalMatrix.getNormalMatrix(R.modelViewMatrix),te.onBeforeRender(g,X,$,se,R,de),te.transparent===!0&&te.side===2&&te.forceSinglePass===!1?(te.side=It,te.needsUpdate=!0,g.renderBufferDirect($,X,se,te,R,de),te.side=pi,te.needsUpdate=!0,g.renderBufferDirect($,X,se,te,R,de),te.side=2):g.renderBufferDirect($,X,se,te,R,de),R.onAfterRender(g,X,$,se,te,de)}function Dn(R,X,$){X.isScene!==!0&&(X=O);let se=V.get(R),te=m.state.lights,de=m.state.shadowsArray,xe=te.state.version,be=me.getParameters(R,te.state,de,X,$),Pe=me.getProgramCacheKey(be),Ue=se.programs;se.environment=R.isMeshStandardMaterial?X.environment:null,se.fog=X.fog,se.envMap=(R.isMeshStandardMaterial?ue:re).get(R.envMap||se.environment),Ue===void 0&&(R.addEventListener("dispose",gt),Ue=new Map,se.programs=Ue);let De=Ue.get(Pe);if(De!==void 0){if(se.currentProgram===De&&se.lightsStateVersion===xe)return $r(R,be),De}else be.uniforms=me.getUniforms(R),R.onBuild($,be,g),R.onBeforeCompile(be,g),De=me.acquireProgram(be,Pe),Ue.set(Pe,De),se.uniforms=be.uniforms;let Oe=se.uniforms;return(R.isShaderMaterial||R.isRawShaderMaterial)&&R.clipping!==!0||(Oe.clippingPlanes=_e.uniform),$r(R,be),se.needsLights=(function(rt){return rt.isMeshLambertMaterial||rt.isMeshToonMaterial||rt.isMeshPhongMaterial||rt.isMeshStandardMaterial||rt.isShadowMaterial||rt.isShaderMaterial&&rt.lights===!0})(R),se.lightsStateVersion=xe,se.needsLights&&(Oe.ambientLightColor.value=te.state.ambient,Oe.lightProbe.value=te.state.probe,Oe.directionalLights.value=te.state.directional,Oe.directionalLightShadows.value=te.state.directionalShadow,Oe.spotLights.value=te.state.spot,Oe.spotLightShadows.value=te.state.spotShadow,Oe.rectAreaLights.value=te.state.rectArea,Oe.ltc_1.value=te.state.rectAreaLTC1,Oe.ltc_2.value=te.state.rectAreaLTC2,Oe.pointLights.value=te.state.point,Oe.pointLightShadows.value=te.state.pointShadow,Oe.hemisphereLights.value=te.state.hemi,Oe.directionalShadowMap.value=te.state.directionalShadowMap,Oe.directionalShadowMatrix.value=te.state.directionalShadowMatrix,Oe.spotShadowMap.value=te.state.spotShadowMap,Oe.spotLightMatrix.value=te.state.spotLightMatrix,Oe.spotLightMap.value=te.state.spotLightMap,Oe.pointShadowMap.value=te.state.pointShadowMap,Oe.pointShadowMatrix.value=te.state.pointShadowMatrix),se.currentProgram=De,se.uniformsList=null,De}function Jt(R){if(R.uniformsList===null){let X=R.currentProgram.getUniforms();R.uniformsList=yr.seqWithValue(X.seq,R.uniforms)}return R.uniformsList}function $r(R,X){let $=V.get(R);$.outputColorSpace=X.outputColorSpace,$.batching=X.batching,$.instancing=X.instancing,$.instancingColor=X.instancingColor,$.skinning=X.skinning,$.morphTargets=X.morphTargets,$.morphNormals=X.morphNormals,$.morphColors=X.morphColors,$.morphTargetsCount=X.morphTargetsCount,$.numClippingPlanes=X.numClippingPlanes,$.numIntersection=X.numClipIntersection,$.vertexAlphas=X.vertexAlphas,$.vertexTangents=X.vertexTangents,$.toneMapping=X.toneMapping}Ve.setAnimationLoop((function(R){Jr&&Jr(R)})),typeof self<"u"&&Ve.setContext(self),this.setAnimationLoop=function(R){Jr=R,ke.setAnimationLoop(R),R===null?Ve.stop():Ve.start()},ke.addEventListener("sessionstart",qs),ke.addEventListener("sessionend",Ys),this.render=function(R,X){if(X!==void 0&&X.isCamera!==!0)return void console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");if(x===!0)return;R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),X.parent===null&&X.matrixWorldAutoUpdate===!0&&X.updateMatrixWorld(),ke.enabled===!0&&ke.isPresenting===!0&&(ke.cameraAutoUpdate===!0&&ke.updateCamera(X),X=ke.getCamera()),R.isScene===!0&&R.onBeforeRender(g,R,X,S),m=ct.get(R,f.length),m.init(),f.push(m),P.multiplyMatrices(X.projectionMatrix,X.matrixWorldInverse),E.setFromProjectionMatrix(P),z=this.localClippingEnabled,w=_e.init(this.clippingPlanes,z),y=Ee.get(R,_.length),y.init(),_.push(y),Te(R,X,0,g.sortObjects),y.finish(),g.sortObjects===!0&&y.sort(j,J),this.info.render.frame++,w===!0&&_e.beginShadows();let $=m.state.shadowsArray;if(Ie.render($,R,X),w===!0&&_e.endShadows(),this.info.autoReset===!0&&this.info.reset(),Ae.render(y,R),m.setupLights(g._useLegacyLights),X.isArrayCamera){let se=X.cameras;for(let te=0,de=se.length;te<de;te++){let xe=se[te];nt(y,R,xe,xe.viewport)}}else nt(y,R,X);S!==null&&(W.updateMultisampleRenderTarget(S),W.updateRenderTargetMipmap(S)),R.isScene===!0&&R.onAfterRender(g,R,X),Rt.resetDefaultState(),I=-1,U=null,f.pop(),m=f.length>0?f[f.length-1]:null,_.pop(),y=_.length>0?_[_.length-1]:null},this.getActiveCubeFace=function(){return b},this.getActiveMipmapLevel=function(){return M},this.getRenderTarget=function(){return S},this.setRenderTargetTextures=function(R,X,$){V.get(R.texture).__webglTexture=X,V.get(R.depthTexture).__webglTexture=$;let se=V.get(R);se.__hasExternalTextures=!0,se.__hasExternalTextures&&(se.__autoAllocateDepthBuffer=$===void 0,se.__autoAllocateDepthBuffer||ee.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),se.__useRenderToTexture=!1))},this.setRenderTargetFramebuffer=function(R,X){let $=V.get(R);$.__webglFramebuffer=X,$.__useDefaultFramebuffer=X===void 0},this.setRenderTarget=function(R,X=0,$=0){S=R,b=X,M=$;let se=!0,te=null,de=!1,xe=!1;if(R){let be=V.get(R);be.__useDefaultFramebuffer!==void 0?(T.bindFramebuffer(D.FRAMEBUFFER,null),se=!1):be.__webglFramebuffer===void 0?W.setupRenderTarget(R):be.__hasExternalTextures&&W.rebindTextures(R,V.get(R.texture).__webglTexture,V.get(R.depthTexture).__webglTexture);let Pe=R.texture;(Pe.isData3DTexture||Pe.isDataArrayTexture||Pe.isCompressedArrayTexture)&&(xe=!0);let Ue=V.get(R).__webglFramebuffer;R.isWebGLCubeRenderTarget?(te=Array.isArray(Ue[X])?Ue[X][$]:Ue[X],de=!0):te=Q.isWebGL2&&R.samples>0&&W.useMultisampledRTT(R)===!1?V.get(R).__webglMultisampledFramebuffer:Array.isArray(Ue)?Ue[$]:Ue,L.copy(R.viewport),F.copy(R.scissor),C=R.scissorTest}else L.copy(H).multiplyScalar(K).floor(),F.copy(Z).multiplyScalar(K).floor(),C=ce;if(T.bindFramebuffer(D.FRAMEBUFFER,te)&&Q.drawBuffers&&se&&T.drawBuffers(R,te),T.viewport(L),T.scissor(F),T.setScissorTest(C),de){let be=V.get(R.texture);D.framebufferTexture2D(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,D.TEXTURE_CUBE_MAP_POSITIVE_X+X,be.__webglTexture,$)}else if(xe){let be=V.get(R.texture),Pe=X||0;D.framebufferTextureLayer(D.FRAMEBUFFER,D.COLOR_ATTACHMENT0,be.__webglTexture,$||0,Pe)}I=-1},this.readRenderTargetPixels=function(R,X,$,se,te,de,xe){if(!R||!R.isWebGLRenderTarget)return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let be=V.get(R).__webglFramebuffer;if(R.isWebGLCubeRenderTarget&&xe!==void 0&&(be=be[xe]),be){T.bindFramebuffer(D.FRAMEBUFFER,be);try{let Pe=R.texture,Ue=Pe.format,De=Pe.type;if(Ue!==xn&&mt.convert(Ue)!==D.getParameter(D.IMPLEMENTATION_COLOR_READ_FORMAT))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");let Oe=De===fs&&(ee.has("EXT_color_buffer_half_float")||Q.isWebGL2&&ee.has("EXT_color_buffer_float"));if(!(De===Wn||mt.convert(De)===D.getParameter(D.IMPLEMENTATION_COLOR_READ_TYPE)||De===ci&&(Q.isWebGL2||ee.has("OES_texture_float")||ee.has("WEBGL_color_buffer_float"))||Oe))return void console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");X>=0&&X<=R.width-se&&$>=0&&$<=R.height-te&&D.readPixels(X,$,se,te,mt.convert(Ue),mt.convert(De),de)}finally{let Pe=S!==null?V.get(S).__webglFramebuffer:null;T.bindFramebuffer(D.FRAMEBUFFER,Pe)}}},this.copyFramebufferToTexture=function(R,X,$=0){let se=Math.pow(2,-$),te=Math.floor(X.image.width*se),de=Math.floor(X.image.height*se);W.setTexture2D(X,0),D.copyTexSubImage2D(D.TEXTURE_2D,$,0,0,R.x,R.y,te,de),T.unbindTexture()},this.copyTextureToTexture=function(R,X,$,se=0){let te=X.image.width,de=X.image.height,xe=mt.convert($.format),be=mt.convert($.type);W.setTexture2D($,0),D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,$.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,$.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,$.unpackAlignment),X.isDataTexture?D.texSubImage2D(D.TEXTURE_2D,se,R.x,R.y,te,de,xe,be,X.image.data):X.isCompressedTexture?D.compressedTexSubImage2D(D.TEXTURE_2D,se,R.x,R.y,X.mipmaps[0].width,X.mipmaps[0].height,xe,X.mipmaps[0].data):D.texSubImage2D(D.TEXTURE_2D,se,R.x,R.y,xe,be,X.image),se===0&&$.generateMipmaps&&D.generateMipmap(D.TEXTURE_2D),T.unbindTexture()},this.copyTextureToTexture3D=function(R,X,$,se,te=0){if(g.isWebGL1Renderer)return void console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: can only be used with WebGL2.");let de=R.max.x-R.min.x+1,xe=R.max.y-R.min.y+1,be=R.max.z-R.min.z+1,Pe=mt.convert(se.format),Ue=mt.convert(se.type),De;if(se.isData3DTexture)W.setTexture3D(se,0),De=D.TEXTURE_3D;else{if(!se.isDataArrayTexture&&!se.isCompressedArrayTexture)return void console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");W.setTexture2DArray(se,0),De=D.TEXTURE_2D_ARRAY}D.pixelStorei(D.UNPACK_FLIP_Y_WEBGL,se.flipY),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,se.premultiplyAlpha),D.pixelStorei(D.UNPACK_ALIGNMENT,se.unpackAlignment);let Oe=D.getParameter(D.UNPACK_ROW_LENGTH),rt=D.getParameter(D.UNPACK_IMAGE_HEIGHT),sn=D.getParameter(D.UNPACK_SKIP_PIXELS),Nn=D.getParameter(D.UNPACK_SKIP_ROWS),Si=D.getParameter(D.UNPACK_SKIP_IMAGES),st=$.isCompressedTexture?$.mipmaps[te]:$.image;D.pixelStorei(D.UNPACK_ROW_LENGTH,st.width),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,st.height),D.pixelStorei(D.UNPACK_SKIP_PIXELS,R.min.x),D.pixelStorei(D.UNPACK_SKIP_ROWS,R.min.y),D.pixelStorei(D.UNPACK_SKIP_IMAGES,R.min.z),$.isDataTexture||$.isData3DTexture?D.texSubImage3D(De,te,X.x,X.y,X.z,de,xe,be,Pe,Ue,st.data):$.isCompressedArrayTexture?(console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: untested support for compressed srcTexture."),D.compressedTexSubImage3D(De,te,X.x,X.y,X.z,de,xe,be,Pe,st.data)):D.texSubImage3D(De,te,X.x,X.y,X.z,de,xe,be,Pe,Ue,st),D.pixelStorei(D.UNPACK_ROW_LENGTH,Oe),D.pixelStorei(D.UNPACK_IMAGE_HEIGHT,rt),D.pixelStorei(D.UNPACK_SKIP_PIXELS,sn),D.pixelStorei(D.UNPACK_SKIP_ROWS,Nn),D.pixelStorei(D.UNPACK_SKIP_IMAGES,Si),te===0&&se.generateMipmaps&&D.generateMipmap(De),T.unbindTexture()},this.initTexture=function(R){R.isCubeTexture?W.setTextureCube(R,0):R.isData3DTexture?W.setTexture3D(R,0):R.isDataArrayTexture||R.isCompressedArrayTexture?W.setTexture2DArray(R,0):W.setTexture2D(R,0),T.unbindTexture()},this.resetState=function(){b=0,M=0,S=null,T.reset(),Rt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return br}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=e===Wc?"display-p3":"srgb",t.unpackColorSpace=Ye.workingColorSpace===po?"display-p3":"srgb"}get outputEncoding(){return console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace===$e?Ni:xd}set outputEncoding(e){console.warn("THREE.WebGLRenderer: Property .outputEncoding has been removed. Use .outputColorSpace instead."),this.outputColorSpace=e===Ni?$e:Xn}get useLegacyLights(){return console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights}set useLegacyLights(e){console.warn("THREE.WebGLRenderer: The property .useLegacyLights has been deprecated. Migrate your lighting according to the following guide: https://discourse.threejs.org/t/updates-to-lighting-in-three-js-r155/53733."),this._useLegacyLights=e}},nc=class extends ys{};nc.prototype.isWebGL1Renderer=!0;var Ya=class i{constructor(e,t=1,n=1e3){this.isFog=!0,this.name="",this.color=new ge(e),this.near=t,this.far=n}clone(){return new i(this.color,this.near,this.far)}toJSON(){return{type:"Fog",name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},xs=class extends yt{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(e,t){return super.copy(e,t),e.background!==null&&(this.background=e.background.clone()),e.environment!==null&&(this.environment=e.environment.clone()),e.fog!==null&&(this.fog=e.fog.clone()),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,e.overrideMaterial!==null&&(this.overrideMaterial=e.overrideMaterial.clone()),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(t.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(t.object.backgroundIntensity=this.backgroundIntensity),t}},ic=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e!==void 0?e.length/t:0,this.usage=zl,this._updateRange={offset:0,count:-1},this.updateRanges=[],this.version=0,this.uuid=bn()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}get updateRange(){return console.warn("THREE.InterleavedBuffer: updateRange() is deprecated and will be removed in r169. Use addUpdateRange() instead."),this._updateRange}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,s=this.stride;r<s;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=bn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=this.array.slice(0).buffer);let t=new this.array.constructor(e.arrayBuffers[this.array.buffer._uuid]),n=new this.constructor(t,this.stride);return n.setUsage(this.usage),n}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){return e.arrayBuffers===void 0&&(e.arrayBuffers={}),this.array.buffer._uuid===void 0&&(this.array.buffer._uuid=bn()),e.arrayBuffers[this.array.buffer._uuid]===void 0&&(e.arrayBuffers[this.array.buffer._uuid]=Array.from(new Uint32Array(this.array.buffer))),{uuid:this.uuid,buffer:this.array.buffer._uuid,type:this.array.constructor.name,stride:this.stride}}},Ut=new A,Za=class i{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name="",this.data=e,this.itemSize=t,this.offset=n,this.normalized=r}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.applyMatrix4(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.applyNormalMatrix(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ut.fromBufferAttribute(this,t),Ut.transformDirection(e),this.setXYZ(t,Ut.x,Ut.y,Ut.z);return this}setX(e,t){return this.normalized&&(t=qe(t,this.array)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=qe(t,this.array)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=qe(t,this.array)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=qe(t,this.array)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=Sn(t,this.array)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=Sn(t,this.array)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=Sn(t,this.array)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=Sn(t,this.array)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=qe(t,this.array),n=qe(n,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=qe(t,this.array),n=qe(n,this.array),r=qe(r,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,s){return e=e*this.data.stride+this.offset,this.normalized&&(t=qe(t,this.array),n=qe(n,this.array),r=qe(r,this.array),s=qe(s,this.array)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=s,this}clone(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return new ze(new this.array.constructor(t),this.itemSize,this.normalized)}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.clone(e)),new i(e.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){console.log("THREE.InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.");let t=[];for(let n=0;n<this.count;n++){let r=n*this.data.stride+this.offset;for(let s=0;s<this.itemSize;s++)t.push(this.data.array[r+s])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:t,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}},Cr=class extends qn{constructor(e){super(),this.isSpriteMaterial=!0,this.type="SpriteMaterial",this.color=new ge(16777215),this.map=null,this.alphaMap=null,this.rotation=0,this.sizeAttenuation=!0,this.transparent=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.rotation=e.rotation,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},dr,ss=new A,pr=new A,mr=new A,fr=new ae,as=new ae,Ld=new Ce,_a=new A,os=new A,ya=new A,qu=new ae,Tl=new ae,Yu=new ae,Ms=class extends yt{constructor(e=new Cr){if(super(),this.isSprite=!0,this.type="Sprite",dr===void 0){dr=new Xe;let t=new Float32Array([-.5,-.5,0,0,0,.5,-.5,0,1,0,.5,.5,0,1,1,-.5,.5,0,0,1]),n=new ic(t,5);dr.setIndex([0,1,2,0,2,3]),dr.setAttribute("position",new Za(n,3,0,!1)),dr.setAttribute("uv",new Za(n,2,3,!1))}this.geometry=dr,this.material=e,this.center=new ae(.5,.5)}raycast(e,t){e.camera===null&&console.error('THREE.Sprite: "Raycaster.camera" needs to be set in order to raycast against sprites.'),pr.setFromMatrixScale(this.matrixWorld),Ld.copy(e.camera.matrixWorld),this.modelViewMatrix.multiplyMatrices(e.camera.matrixWorldInverse,this.matrixWorld),mr.setFromMatrixPosition(this.modelViewMatrix),e.camera.isPerspectiveCamera&&this.material.sizeAttenuation===!1&&pr.multiplyScalar(-mr.z);let n=this.material.rotation,r,s;n!==0&&(s=Math.cos(n),r=Math.sin(n));let a=this.center;xa(_a.set(-.5,-.5,0),mr,a,pr,r,s),xa(os.set(.5,-.5,0),mr,a,pr,r,s),xa(ya.set(.5,.5,0),mr,a,pr,r,s),qu.set(0,0),Tl.set(1,0),Yu.set(1,1);let o=e.ray.intersectTriangle(_a,os,ya,!1,ss);if(o===null&&(xa(os.set(-.5,.5,0),mr,a,pr,r,s),Tl.set(0,1),o=e.ray.intersectTriangle(_a,ya,os,!1,ss),o===null))return;let l=e.ray.origin.distanceTo(ss);l<e.near||l>e.far||t.push({distance:l,point:ss.clone(),uv:hi.getInterpolation(ss,_a,os,ya,qu,Tl,Yu,new ae),face:null,object:this})}copy(e,t){return super.copy(e,t),e.center!==void 0&&this.center.copy(e.center),this.material=e.material,this}};function xa(i,e,t,n,r,s){fr.subVectors(i,t).addScalar(.5).multiply(n),r!==void 0?(as.x=s*fr.x-r*fr.y,as.y=r*fr.x+s*fr.y):as.copy(fr),i.copy(e),i.x+=as.x,i.y+=as.y,i.applyMatrix4(Ld)}var Og=new A,Fg=new A;var Bg=new A,zg=new Ke,kg=new Ke,Hg=new A,Gg=new Ce,Vg=new A,Wg=new wn,Xg=new Ce,jg=new Oi;var Pr=class extends jt{constructor(e=null,t=1,n=1,r,s,a,o,l,c=1003,h=1003,p,u){super(null,a,o,l,c,h,r,s,p,u),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},qg=new Ce,Yg=new Ce;var Zg=new Ce,Jg=new Ce;var $g=new Tn,Kg=new Ce,Qg=new _t,ev=new wn;var rc=class{constructor(){this.index=0,this.pool=[],this.list=[]}push(e,t){let n=this.pool,r=this.list;this.index>=n.length&&n.push({start:-1,count:-1,z:-1});let s=n[this.index];r.push(s),this.index++,s.start=e.start,s.count=e.count,s.z=t}reset(){this.list.length=0,this.index=0}};var tv=new Ce,nv=new Ce,iv=new Ce,rv=new Ce,sv=new Ar,av=new Tn,ov=new wn,lv=new A,cv=new rc,hv=new _t;var uv=new A,dv=new A,pv=new Ce,mv=new Oi,fv=new wn;var gv=new A,vv=new A;var sc=class extends qn{constructor(e){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new ge(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Zu=new Ce,ac=new Oi,Ma=new wn,Sa=new A,gi=class extends yt{constructor(e=new Xe,t=new sc){super(),this.isPoints=!0,this.type="Points",this.geometry=e,this.material=t,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}raycast(e,t){let n=this.geometry,r=this.matrixWorld,s=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ma.copy(n.boundingSphere),Ma.applyMatrix4(r),Ma.radius+=s,e.ray.intersectsSphere(Ma)===!1)return;Zu.copy(r).invert(),ac.copy(e.ray).applyMatrix4(Zu);let o=s/((this.scale.x+this.scale.y+this.scale.z)/3),l=o*o,c=n.index,h=n.attributes.position;if(c!==null)for(let p=Math.max(0,a.start),u=Math.min(c.count,a.start+a.count);p<u;p++){let d=c.getX(p);Sa.fromBufferAttribute(h,d),Ju(Sa,d,l,r,e,t,this)}else for(let p=Math.max(0,a.start),u=Math.min(h.count,a.start+a.count);p<u;p++)Sa.fromBufferAttribute(h,p),Ju(Sa,p,l,r,e,t,this)}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,s=n.length;r<s;r++){let a=n[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Ju(i,e,t,n,r,s,a){let o=ac.distanceSqToPoint(i);if(o<t){let l=new A;ac.closestPointToPoint(i,l),l.applyMatrix4(n);let c=r.ray.origin.distanceTo(l);if(c<r.near||c>r.far)return;s.push({distance:c,distanceToRay:Math.sqrt(o),point:l,index:e,face:null,object:a})}}var An=class extends jt{constructor(e,t,n,r,s,a,o,l,c){super(e,t,n,r,s,a,o,l,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},en=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),s=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),s+=n.distanceTo(r),t.push(s),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t){let n=this.getLengths(),r=0,s=n.length,a;a=t||e*n[s-1];let o,l=0,c=s-1;for(;l<=c;)if(r=Math.floor(l+(c-l)/2),o=n[r]-a,o<0)l=r+1;else{if(!(o>0)){c=r;break}c=r-1}if(r=c,n[r]===a)return r/(s-1);let h=n[r];return(r+(a-h)/(n[r+1]-h))/(s-1)}getTangent(e,t){let r=e-1e-4,s=e+1e-4;r<0&&(r=0),s>1&&(s=1);let a=this.getPoint(r),o=this.getPoint(s),l=t||(a.isVector2?new ae:new A);return l.copy(o).sub(a).normalize(),l}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t){let n=new A,r=[],s=[],a=[],o=new A,l=new Ce;for(let d=0;d<=e;d++){let v=d/e;r[d]=this.getTangentAt(v,new A)}s[0]=new A,a[0]=new A;let c=Number.MAX_VALUE,h=Math.abs(r[0].x),p=Math.abs(r[0].y),u=Math.abs(r[0].z);h<=c&&(c=h,n.set(1,0,0)),p<=c&&(c=p,n.set(0,1,0)),u<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),s[0].crossVectors(r[0],o),a[0].crossVectors(r[0],s[0]);for(let d=1;d<=e;d++){if(s[d]=s[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(r[d-1],r[d]),o.length()>Number.EPSILON){o.normalize();let v=Math.acos(Tt(r[d-1].dot(r[d]),-1,1));s[d].applyMatrix4(l.makeRotationAxis(o,v))}a[d].crossVectors(r[d],s[d])}if(t===!0){let d=Math.acos(Tt(s[0].dot(s[e]),-1,1));d/=e,r[0].dot(o.crossVectors(s[0],s[e]))>0&&(d=-d);for(let v=1;v<=e;v++)s[v].applyMatrix4(l.makeRotationAxis(r[v],d*v)),a[v].crossVectors(r[v],s[v])}return{tangents:r,normals:s,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}toJSON(){let e={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this}},Ss=class extends en{constructor(e=0,t=0,n=1,r=1,s=0,a=2*Math.PI,o=!1,l=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=s,this.aEndAngle=a,this.aClockwise=o,this.aRotation=l}getPoint(e,t){let n=t||new ae,r=2*Math.PI,s=this.aEndAngle-this.aStartAngle,a=Math.abs(s)<Number.EPSILON;for(;s<0;)s+=r;for(;s>r;)s-=r;s<Number.EPSILON&&(s=a?0:r),this.aClockwise!==!0||a||(s===r?s=-r:s-=r);let o=this.aStartAngle+e*s,l=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let h=Math.cos(this.aRotation),p=Math.sin(this.aRotation),u=l-this.aX,d=c-this.aY;l=u*h-d*p+this.aX,c=u*p+d*h+this.aY}return n.set(l,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},oc=class extends Ss{constructor(e,t,n,r,s,a){super(e,t,n,n,r,s,a),this.isArcCurve=!0,this.type="ArcCurve"}};function jc(){let i=0,e=0,t=0,n=0;function r(s,a,o,l){i=s,e=o,t=-3*s+3*a-2*o-l,n=2*s-2*a+o+l}return{initCatmullRom:function(s,a,o,l,c){r(a,o,c*(o-s),c*(l-a))},initNonuniformCatmullRom:function(s,a,o,l,c,h,p){let u=(a-s)/c-(o-s)/(c+h)+(o-a)/h,d=(o-a)/h-(l-a)/(h+p)+(l-o)/p;u*=h,d*=h,r(a,o,u,d)},calc:function(s){let a=s*s;return i+e*s+t*a+n*(a*s)}}}var ba=new A,wl=new jc,Al=new jc,Rl=new jc,lc=class extends en{constructor(e=[],t=!1,n="centripetal",r=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new A){let n=t,r=this.points,s=r.length,a=(s-(this.closed?0:1))*e,o,l,c=Math.floor(a),h=a-c;this.closed?c+=c>0?0:(Math.floor(Math.abs(c)/s)+1)*s:h===0&&c===s-1&&(c=s-2,h=1),this.closed||c>0?o=r[(c-1)%s]:(ba.subVectors(r[0],r[1]).add(r[0]),o=ba);let p=r[c%s],u=r[(c+1)%s];if(this.closed||c+2<s?l=r[(c+2)%s]:(ba.subVectors(r[s-1],r[s-2]).add(r[s-1]),l=ba),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,v=Math.pow(o.distanceToSquared(p),d),y=Math.pow(p.distanceToSquared(u),d),m=Math.pow(u.distanceToSquared(l),d);y<1e-4&&(y=1),v<1e-4&&(v=y),m<1e-4&&(m=y),wl.initNonuniformCatmullRom(o.x,p.x,u.x,l.x,v,y,m),Al.initNonuniformCatmullRom(o.y,p.y,u.y,l.y,v,y,m),Rl.initNonuniformCatmullRom(o.z,p.z,u.z,l.z,v,y,m)}else this.curveType==="catmullrom"&&(wl.initCatmullRom(o.x,p.x,u.x,l.x,this.tension),Al.initCatmullRom(o.y,p.y,u.y,l.y,this.tension),Rl.initCatmullRom(o.z,p.z,u.z,l.z,this.tension));return n.set(wl.calc(h),Al.calc(h),Rl.calc(h)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(r.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let r=this.points[t];e.points.push(r.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(new A().fromArray(r))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function $u(i,e,t,n,r){let s=.5*(n-e),a=.5*(r-t),o=i*i;return(2*t-2*n+s+a)*(i*o)+(-3*t+3*n-2*s-a)*o+s*i+t}function ds(i,e,t,n){return(function(r,s){let a=1-r;return a*a*s})(i,e)+(function(r,s){return 2*(1-r)*r*s})(i,t)+(function(r,s){return r*r*s})(i,n)}function ps(i,e,t,n,r){return(function(s,a){let o=1-s;return o*o*o*a})(i,e)+(function(s,a){let o=1-s;return 3*o*o*s*a})(i,t)+(function(s,a){return 3*(1-s)*s*s*a})(i,n)+(function(s,a){return s*s*s*a})(i,r)}var Ja=class extends en{constructor(e=new ae,t=new ae,n=new ae,r=new ae){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new ae){let n=t,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(ps(e,r.x,s.x,a.x,o.x),ps(e,r.y,s.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},cc=class extends en{constructor(e=new A,t=new A,n=new A,r=new A){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new A){let n=t,r=this.v0,s=this.v1,a=this.v2,o=this.v3;return n.set(ps(e,r.x,s.x,a.x,o.x),ps(e,r.y,s.y,a.y,o.y),ps(e,r.z,s.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},$a=class extends en{constructor(e=new ae,t=new ae){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=e,this.v2=t}getPoint(e,t=new ae){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new ae){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},hc=class extends en{constructor(e=new A,t=new A){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=e,this.v2=t}getPoint(e,t=new A){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new A){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Ka=class extends en{constructor(e=new ae,t=new ae,n=new ae){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new ae){let n=t,r=this.v0,s=this.v1,a=this.v2;return n.set(ds(e,r.x,s.x,a.x),ds(e,r.y,s.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Qa=class extends en{constructor(e=new A,t=new A,n=new A){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new A){let n=t,r=this.v0,s=this.v1,a=this.v2;return n.set(ds(e,r.x,s.x,a.x),ds(e,r.y,s.y,a.y),ds(e,r.z,s.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},eo=class extends en{constructor(e=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=e}getPoint(e,t=new ae){let n=t,r=this.points,s=(r.length-1)*e,a=Math.floor(s),o=s-a,l=r[a===0?a:a-1],c=r[a],h=r[a>r.length-2?r.length-1:a+1],p=r[a>r.length-3?r.length-1:a+2];return n.set($u(o,l.x,c.x,h.x,p.x),$u(o,l.y,c.y,h.y,p.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(r.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let r=this.points[t];e.points.push(r.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let r=e.points[t];this.points.push(new ae().fromArray(r))}return this}},to=Object.freeze({__proto__:null,ArcCurve:oc,CatmullRomCurve3:lc,CubicBezierCurve:Ja,CubicBezierCurve3:cc,EllipseCurve:Ss,LineCurve:$a,LineCurve3:hc,QuadraticBezierCurve:Ka,QuadraticBezierCurve3:Qa,SplineCurve:eo}),uc=class extends en{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(e){this.curves.push(e)}closePath(){let e=this.curves[0].getPoint(0),t=this.curves[this.curves.length-1].getPoint(1);if(!e.equals(t)){let n=e.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new to[n](t,e))}return this}getPoint(e,t){let n=e*this.getLength(),r=this.getCurveLengths(),s=0;for(;s<r.length;){if(r[s]>=n){let a=r[s]-n,o=this.curves[s],l=o.getLength(),c=l===0?0:1-a/l;return o.getPointAt(c,t)}s++}return null}getLength(){let e=this.getCurveLengths();return e[e.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let e=[],t=0;for(let n=0,r=this.curves.length;n<r;n++)t+=this.curves[n].getLength(),e.push(t);return this.cacheLengths=e,e}getSpacedPoints(e=40){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return this.autoClose&&t.push(t[0]),t}getPoints(e=12){let t=[],n;for(let r=0,s=this.curves;r<s.length;r++){let a=s[r],o=a.isEllipseCurve?2*e:a.isLineCurve||a.isLineCurve3?1:a.isSplineCurve?e*a.points.length:e,l=a.getPoints(o);for(let c=0;c<l.length;c++){let h=l[c];n&&n.equals(h)||(t.push(h),n=h)}}return this.autoClose&&t.length>1&&!t[t.length-1].equals(t[0])&&t.push(t[0]),t}copy(e){super.copy(e),this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let r=e.curves[t];this.curves.push(r.clone())}return this.autoClose=e.autoClose,this}toJSON(){let e=super.toJSON();e.autoClose=this.autoClose,e.curves=[];for(let t=0,n=this.curves.length;t<n;t++){let r=this.curves[t];e.curves.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.autoClose=e.autoClose,this.curves=[];for(let t=0,n=e.curves.length;t<n;t++){let r=e.curves[t];this.curves.push(new to[r.type]().fromJSON(r))}return this}},bs=class extends uc{constructor(e){super(),this.type="Path",this.currentPoint=new ae,e&&this.setFromPoints(e)}setFromPoints(e){this.moveTo(e[0].x,e[0].y);for(let t=1,n=e.length;t<n;t++)this.lineTo(e[t].x,e[t].y);return this}moveTo(e,t){return this.currentPoint.set(e,t),this}lineTo(e,t){let n=new $a(this.currentPoint.clone(),new ae(e,t));return this.curves.push(n),this.currentPoint.set(e,t),this}quadraticCurveTo(e,t,n,r){let s=new Ka(this.currentPoint.clone(),new ae(e,t),new ae(n,r));return this.curves.push(s),this.currentPoint.set(n,r),this}bezierCurveTo(e,t,n,r,s,a){let o=new Ja(this.currentPoint.clone(),new ae(e,t),new ae(n,r),new ae(s,a));return this.curves.push(o),this.currentPoint.set(s,a),this}splineThru(e){let t=[this.currentPoint.clone()].concat(e),n=new eo(t);return this.curves.push(n),this.currentPoint.copy(e[e.length-1]),this}arc(e,t,n,r,s,a){let o=this.currentPoint.x,l=this.currentPoint.y;return this.absarc(e+o,t+l,n,r,s,a),this}absarc(e,t,n,r,s,a){return this.absellipse(e,t,n,n,r,s,a),this}ellipse(e,t,n,r,s,a,o,l){let c=this.currentPoint.x,h=this.currentPoint.y;return this.absellipse(e+c,t+h,n,r,s,a,o,l),this}absellipse(e,t,n,r,s,a,o,l){let c=new Ss(e,t,n,r,s,a,o,l);if(this.curves.length>0){let p=c.getPoint(0);p.equals(this.currentPoint)||this.lineTo(p.x,p.y)}this.curves.push(c);let h=c.getPoint(1);return this.currentPoint.copy(h),this}copy(e){return super.copy(e),this.currentPoint.copy(e.currentPoint),this}toJSON(){let e=super.toJSON();return e.currentPoint=this.currentPoint.toArray(),e}fromJSON(e){return super.fromJSON(e),this.currentPoint.fromArray(e.currentPoint),this}},no=class i extends Xe{constructor(e=[new ae(0,-.5),new ae(.5,0),new ae(0,.5)],t=12,n=0,r=2*Math.PI){super(),this.type="LatheGeometry",this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=Tt(r,0,2*Math.PI);let s=[],a=[],o=[],l=[],c=[],h=1/t,p=new A,u=new ae,d=new A,v=new A,y=new A,m=0,_=0;for(let f=0;f<=e.length-1;f++)switch(f){case 0:m=e[f+1].x-e[f].x,_=e[f+1].y-e[f].y,d.x=1*_,d.y=-m,d.z=0*_,y.copy(d),d.normalize(),l.push(d.x,d.y,d.z);break;case e.length-1:l.push(y.x,y.y,y.z);break;default:m=e[f+1].x-e[f].x,_=e[f+1].y-e[f].y,d.x=1*_,d.y=-m,d.z=0*_,v.copy(d),d.x+=y.x,d.y+=y.y,d.z+=y.z,d.normalize(),l.push(d.x,d.y,d.z),y.copy(v)}for(let f=0;f<=t;f++){let g=n+f*h*r,x=Math.sin(g),b=Math.cos(g);for(let M=0;M<=e.length-1;M++){p.x=e[M].x*x,p.y=e[M].y,p.z=e[M].x*b,a.push(p.x,p.y,p.z),u.x=f/t,u.y=M/(e.length-1),o.push(u.x,u.y);let S=l[3*M+0]*x,I=l[3*M+1],U=l[3*M+0]*b;c.push(S,I,U)}}for(let f=0;f<t;f++)for(let g=0;g<e.length-1;g++){let x=g+f*e.length,b=x,M=x+e.length,S=x+e.length+1,I=x+1;s.push(b,M,I),s.push(S,I,M)}this.setIndex(s),this.setAttribute("position",new we(a,3)),this.setAttribute("uv",new we(o,2)),this.setAttribute("normal",new we(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.points,e.segments,e.phiStart,e.phiLength)}},dc=class i extends no{constructor(e=1,t=1,n=4,r=8){let s=new bs;s.absarc(0,-t/2,e,1.5*Math.PI,0),s.absarc(0,t/2,e,0,.5*Math.PI),super(s.getPoints(n),r),this.type="CapsuleGeometry",this.parameters={radius:e,length:t,capSegments:n,radialSegments:r}}static fromJSON(e){return new i(e.radius,e.length,e.capSegments,e.radialSegments)}},Es=class i extends Xe{constructor(e=1,t=32,n=0,r=2*Math.PI){super(),this.type="CircleGeometry",this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let s=[],a=[],o=[],l=[],c=new A,h=new ae;a.push(0,0,0),o.push(0,0,1),l.push(.5,.5);for(let p=0,u=3;p<=t;p++,u+=3){let d=n+p/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),h.x=(a[u]/e+1)/2,h.y=(a[u+1]/e+1)/2,l.push(h.x,h.y)}for(let p=1;p<=t;p++)s.push(p,p+1,0);this.setIndex(s),this.setAttribute("position",new we(a,3)),this.setAttribute("normal",new we(o,3)),this.setAttribute("uv",new we(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.segments,e.thetaStart,e.thetaLength)}},io=class i extends Xe{constructor(e=1,t=1,n=1,r=32,s=1,a=!1,o=0,l=2*Math.PI){super(),this.type="CylinderGeometry",this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:s,openEnded:a,thetaStart:o,thetaLength:l};let c=this;r=Math.floor(r),s=Math.floor(s);let h=[],p=[],u=[],d=[],v=0,y=[],m=n/2,_=0;function f(g){let x=v,b=new ae,M=new A,S=0,I=g===!0?e:t,U=g===!0?1:-1;for(let F=1;F<=r;F++)p.push(0,m*U,0),u.push(0,U,0),d.push(.5,.5),v++;let L=v;for(let F=0;F<=r;F++){let C=F/r*l+o,B=Math.cos(C),k=Math.sin(C);M.x=I*k,M.y=m*U,M.z=I*B,p.push(M.x,M.y,M.z),u.push(0,U,0),b.x=.5*B+.5,b.y=.5*k*U+.5,d.push(b.x,b.y),v++}for(let F=0;F<r;F++){let C=x+F,B=L+F;g===!0?h.push(B,B+1,C):h.push(B+1,B,C),S+=3}c.addGroup(_,S,g===!0?1:2),_+=S}(function(){let g=new A,x=new A,b=0,M=(t-e)/n;for(let S=0;S<=s;S++){let I=[],U=S/s,L=U*(t-e)+e;for(let F=0;F<=r;F++){let C=F/r,B=C*l+o,k=Math.sin(B),ie=Math.cos(B);x.x=L*k,x.y=-U*n+m,x.z=L*ie,p.push(x.x,x.y,x.z),g.set(k,M,ie).normalize(),u.push(g.x,g.y,g.z),d.push(C,1-U),I.push(v++)}y.push(I)}for(let S=0;S<r;S++)for(let I=0;I<s;I++){let U=y[I][S],L=y[I+1][S],F=y[I+1][S+1],C=y[I][S+1];h.push(U,L,C),h.push(L,F,C),b+=6}c.addGroup(_,b,0),_+=b})(),a===!1&&(e>0&&f(!0),t>0&&f(!1)),this.setIndex(h),this.setAttribute("position",new we(p,3)),this.setAttribute("normal",new we(u,3)),this.setAttribute("uv",new we(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radiusTop,e.radiusBottom,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},pc=class i extends io{constructor(e=1,t=1,n=32,r=1,s=!1,a=0,o=2*Math.PI){super(0,e,t,n,r,s,a,o),this.type="ConeGeometry",this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:s,thetaStart:a,thetaLength:o}}static fromJSON(e){return new i(e.radius,e.height,e.radialSegments,e.heightSegments,e.openEnded,e.thetaStart,e.thetaLength)}},Fi=class i extends Xe{constructor(e=[],t=[],n=1,r=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:e,indices:t,radius:n,detail:r};let s=[],a=[];function o(u,d,v,y){let m=y+1,_=[];for(let f=0;f<=m;f++){_[f]=[];let g=u.clone().lerp(v,f/m),x=d.clone().lerp(v,f/m),b=m-f;for(let M=0;M<=b;M++)_[f][M]=M===0&&f===m?g:g.clone().lerp(x,M/b)}for(let f=0;f<m;f++)for(let g=0;g<2*(m-f)-1;g++){let x=Math.floor(g/2);g%2==0?(l(_[f][x+1]),l(_[f+1][x]),l(_[f][x])):(l(_[f][x+1]),l(_[f+1][x+1]),l(_[f+1][x]))}}function l(u){s.push(u.x,u.y,u.z)}function c(u,d){let v=3*u;d.x=e[v+0],d.y=e[v+1],d.z=e[v+2]}function h(u,d,v,y){y<0&&u.x===1&&(a[d]=u.x-1),v.x===0&&v.z===0&&(a[d]=y/2/Math.PI+.5)}function p(u){return Math.atan2(u.z,-u.x)}(function(u){let d=new A,v=new A,y=new A;for(let m=0;m<t.length;m+=3)c(t[m+0],d),c(t[m+1],v),c(t[m+2],y),o(d,v,y,u)})(r),(function(u){let d=new A;for(let v=0;v<s.length;v+=3)d.x=s[v+0],d.y=s[v+1],d.z=s[v+2],d.normalize().multiplyScalar(u),s[v+0]=d.x,s[v+1]=d.y,s[v+2]=d.z})(n),(function(){let u=new A;for(let v=0;v<s.length;v+=3){u.x=s[v+0],u.y=s[v+1],u.z=s[v+2];let y=p(u)/2/Math.PI+.5,m=(d=u,Math.atan2(-d.y,Math.sqrt(d.x*d.x+d.z*d.z))/Math.PI+.5);a.push(y,1-m)}var d;(function(){let v=new A,y=new A,m=new A,_=new A,f=new ae,g=new ae,x=new ae;for(let b=0,M=0;b<s.length;b+=9,M+=6){v.set(s[b+0],s[b+1],s[b+2]),y.set(s[b+3],s[b+4],s[b+5]),m.set(s[b+6],s[b+7],s[b+8]),f.set(a[M+0],a[M+1]),g.set(a[M+2],a[M+3]),x.set(a[M+4],a[M+5]),_.copy(v).add(y).add(m).divideScalar(3);let S=p(_);h(f,M+0,v,S),h(g,M+2,y,S),h(x,M+4,m,S)}})(),(function(){for(let v=0;v<a.length;v+=6){let y=a[v+0],m=a[v+2],_=a[v+4],f=Math.max(y,m,_),g=Math.min(y,m,_);f>.9&&g<.1&&(y<.2&&(a[v+0]+=1),m<.2&&(a[v+2]+=1),_<.2&&(a[v+4]+=1))}})()})(),this.setAttribute("position",new we(s,3)),this.setAttribute("normal",new we(s.slice(),3)),this.setAttribute("uv",new we(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals()}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.vertices,e.indices,e.radius,e.details)}},mc=class i extends Fi{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=1/n;super([-1,-1,-1,-1,-1,1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,1,1,1,-1,1,1,1,0,-r,-n,0,-r,n,0,r,-n,0,r,n,-r,-n,0,-r,n,0,r,-n,0,r,n,0,-n,0,-r,n,0,-r,-n,0,r,n,0,r],[3,11,7,3,7,15,3,15,13,7,19,17,7,17,6,7,6,15,17,4,8,17,8,10,17,10,6,8,0,16,8,16,2,8,2,10,0,12,1,0,1,18,0,18,16,6,10,2,6,2,13,6,13,15,2,16,18,2,18,3,2,3,13,18,1,9,18,9,11,18,11,3,4,14,12,4,12,0,4,0,8,11,9,5,11,5,19,11,19,7,19,5,14,19,14,4,19,4,17,1,12,14,1,14,5,1,5,9],e,t),this.type="DodecahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Ea=new A,Ta=new A,Cl=new A,wa=new hi,fc=class extends Xe{constructor(e=null,t=1){if(super(),this.type="EdgesGeometry",this.parameters={geometry:e,thresholdAngle:t},e!==null){let r=Math.pow(10,4),s=Math.cos(vr*t),a=e.getIndex(),o=e.getAttribute("position"),l=a?a.count:o.count,c=[0,0,0],h=["a","b","c"],p=new Array(3),u={},d=[];for(let v=0;v<l;v+=3){a?(c[0]=a.getX(v),c[1]=a.getX(v+1),c[2]=a.getX(v+2)):(c[0]=v,c[1]=v+1,c[2]=v+2);let{a:y,b:m,c:_}=wa;if(y.fromBufferAttribute(o,c[0]),m.fromBufferAttribute(o,c[1]),_.fromBufferAttribute(o,c[2]),wa.getNormal(Cl),p[0]=`${Math.round(y.x*r)},${Math.round(y.y*r)},${Math.round(y.z*r)}`,p[1]=`${Math.round(m.x*r)},${Math.round(m.y*r)},${Math.round(m.z*r)}`,p[2]=`${Math.round(_.x*r)},${Math.round(_.y*r)},${Math.round(_.z*r)}`,p[0]!==p[1]&&p[1]!==p[2]&&p[2]!==p[0])for(let f=0;f<3;f++){let g=(f+1)%3,x=p[f],b=p[g],M=wa[h[f]],S=wa[h[g]],I=`${x}_${b}`,U=`${b}_${x}`;U in u&&u[U]?(Cl.dot(u[U].normal)<=s&&(d.push(M.x,M.y,M.z),d.push(S.x,S.y,S.z)),u[U]=null):I in u||(u[I]={index0:c[f],index1:c[g],normal:Cl.clone()})}}for(let v in u)if(u[v]){let{index0:y,index1:m}=u[v];Ea.fromBufferAttribute(o,y),Ta.fromBufferAttribute(o,m),d.push(Ea.x,Ea.y,Ea.z),d.push(Ta.x,Ta.y,Ta.z)}this.setAttribute("position",new we(d,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}},ro=class extends bs{constructor(e){super(e),this.uuid=bn(),this.type="Shape",this.holes=[]}getPointsHoles(e){let t=[];for(let n=0,r=this.holes.length;n<r;n++)t[n]=this.holes[n].getPoints(e);return t}extractPoints(e){return{shape:this.getPoints(e),holes:this.getPointsHoles(e)}}copy(e){super.copy(e),this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let r=e.holes[t];this.holes.push(r.clone())}return this}toJSON(){let e=super.toJSON();e.uuid=this.uuid,e.holes=[];for(let t=0,n=this.holes.length;t<n;t++){let r=this.holes[t];e.holes.push(r.toJSON())}return e}fromJSON(e){super.fromJSON(e),this.uuid=e.uuid,this.holes=[];for(let t=0,n=e.holes.length;t<n;t++){let r=e.holes[t];this.holes.push(new bs().fromJSON(r))}return this}},$f=function(i,e,t=2){let n=e&&e.length,r=n?e[0]*t:i.length,s=Ku(i,0,r,t,!0),a=[];if(!s||s.next===s.prev)return a;let o,l,c,h,p,u,d;if(n&&(s=(function(v,y,m,_){let f=[],g,x,b,M,S;for(g=0,x=y.length;g<x;g++)b=y[g]*_,M=g<x-1?y[g+1]*_:v.length,S=Ku(v,b,M,_,!1),S===S.next&&(S.steiner=!0),f.push(s0(S));for(f.sort(n0),g=0;g<f.length;g++)m=i0(f[g],m);return m})(i,e,s,t)),i.length>80*t){o=c=i[0],l=h=i[1];for(let v=t;v<r;v+=t)p=i[v],u=i[v+1],p<o&&(o=p),u<l&&(l=u),p>c&&(c=p),u>h&&(h=u);d=Math.max(c-o,h-l),d=d!==0?32767/d:0}return Ts(s,a,t,o,l,d,0),a};function Ku(i,e,t,n,r){let s,a;if(r===(function(o,l,c,h){let p=0;for(let u=l,d=c-h;u<c;u+=h)p+=(o[d]-o[u])*(o[u+1]+o[d+1]),d=u;return p})(i,e,t,n)>0)for(s=e;s<t;s+=n)a=Qu(s,i[s],i[s+1],a);else for(s=t-n;s>=e;s-=n)a=Qu(s,i[s],i[s+1],a);return a&&go(a,a.next)&&(As(a),a=a.next),a}function Bi(i,e){if(!i)return i;e||(e=i);let t,n=i;do if(t=!1,n.steiner||!go(n,n.next)&&at(n.prev,n,n.next)!==0)n=n.next;else{if(As(n),n=e=n.prev,n===n.next)break;t=!0}while(t||n!==e);return e}function Ts(i,e,t,n,r,s,a){if(!i)return;!a&&s&&(function(h,p,u,d){let v=h;do v.z===0&&(v.z=gc(v.x,v.y,p,u,d)),v.prevZ=v.prev,v.nextZ=v.next,v=v.next;while(v!==h);v.prevZ.nextZ=null,v.prevZ=null,(function(y){let m,_,f,g,x,b,M,S,I=1;do{for(_=y,y=null,x=null,b=0;_;){for(b++,f=_,M=0,m=0;m<I&&(M++,f=f.nextZ,f);m++);for(S=I;M>0||S>0&&f;)M!==0&&(S===0||!f||_.z<=f.z)?(g=_,_=_.nextZ,M--):(g=f,f=f.nextZ,S--),x?x.nextZ=g:y=g,g.prevZ=x,x=g;_=f}x.nextZ=null,I*=2}while(b>1)})(v)})(i,n,r,s);let o,l,c=i;for(;i.prev!==i.next;)if(o=i.prev,l=i.next,s?Qf(i,n,r,s):Kf(i))e.push(o.i/t|0),e.push(i.i/t|0),e.push(l.i/t|0),As(i),i=l.next,c=l.next;else if((i=l)===c){a?a===1?Ts(i=e0(Bi(i),e,t),e,t,n,r,s,2):a===2&&t0(i,e,t,n,r,s):Ts(Bi(i),e,t,n,r,s,1);break}}function Kf(i){let e=i.prev,t=i,n=i.next;if(at(e,t,n)>=0)return!1;let r=e.x,s=t.x,a=n.x,o=e.y,l=t.y,c=n.y,h=r<s?r<a?r:a:s<a?s:a,p=o<l?o<c?o:c:l<c?l:c,u=r>s?r>a?r:a:s>a?s:a,d=o>l?o>c?o:c:l>c?l:c,v=n.next;for(;v!==e;){if(v.x>=h&&v.x<=u&&v.y>=p&&v.y<=d&&gr(r,o,s,l,a,c,v.x,v.y)&&at(v.prev,v,v.next)>=0)return!1;v=v.next}return!0}function Qf(i,e,t,n){let r=i.prev,s=i,a=i.next;if(at(r,s,a)>=0)return!1;let o=r.x,l=s.x,c=a.x,h=r.y,p=s.y,u=a.y,d=o<l?o<c?o:c:l<c?l:c,v=h<p?h<u?h:u:p<u?p:u,y=o>l?o>c?o:c:l>c?l:c,m=h>p?h>u?h:u:p>u?p:u,_=gc(d,v,e,t,n),f=gc(y,m,e,t,n),g=i.prevZ,x=i.nextZ;for(;g&&g.z>=_&&x&&x.z<=f;){if(g.x>=d&&g.x<=y&&g.y>=v&&g.y<=m&&g!==r&&g!==a&&gr(o,h,l,p,c,u,g.x,g.y)&&at(g.prev,g,g.next)>=0||(g=g.prevZ,x.x>=d&&x.x<=y&&x.y>=v&&x.y<=m&&x!==r&&x!==a&&gr(o,h,l,p,c,u,x.x,x.y)&&at(x.prev,x,x.next)>=0))return!1;x=x.nextZ}for(;g&&g.z>=_;){if(g.x>=d&&g.x<=y&&g.y>=v&&g.y<=m&&g!==r&&g!==a&&gr(o,h,l,p,c,u,g.x,g.y)&&at(g.prev,g,g.next)>=0)return!1;g=g.prevZ}for(;x&&x.z<=f;){if(x.x>=d&&x.x<=y&&x.y>=v&&x.y<=m&&x!==r&&x!==a&&gr(o,h,l,p,c,u,x.x,x.y)&&at(x.prev,x,x.next)>=0)return!1;x=x.nextZ}return!0}function e0(i,e,t){let n=i;do{let r=n.prev,s=n.next.next;!go(r,s)&&Id(r,n,n.next,s)&&ws(r,s)&&ws(s,r)&&(e.push(r.i/t|0),e.push(n.i/t|0),e.push(s.i/t|0),As(n),As(n.next),n=i=s),n=n.next}while(n!==i);return Bi(n)}function t0(i,e,t,n,r,s){let a=i;do{let o=a.next.next;for(;o!==a.prev;){if(a.i!==o.i&&a0(a,o)){let l=Ud(a,o);return a=Bi(a,a.next),l=Bi(l,l.next),Ts(a,e,t,n,r,s,0),void Ts(l,e,t,n,r,s,0)}o=o.next}a=a.next}while(a!==i)}function n0(i,e){return i.x-e.x}function i0(i,e){let t=(function(r,s){let a,o=s,l=-1/0,c=r.x,h=r.y;do{if(h<=o.y&&h>=o.next.y&&o.next.y!==o.y){let m=o.x+(h-o.y)*(o.next.x-o.x)/(o.next.y-o.y);if(m<=c&&m>l&&(l=m,a=o.x<o.next.x?o:o.next,m===c))return a}o=o.next}while(o!==s);if(!a)return null;let p=a,u=a.x,d=a.y,v,y=1/0;o=a;do c>=o.x&&o.x>=u&&c!==o.x&&gr(h<d?c:l,h,u,d,h<d?l:c,h,o.x,o.y)&&(v=Math.abs(h-o.y)/(c-o.x),ws(o,r)&&(v<y||v===y&&(o.x>a.x||o.x===a.x&&r0(a,o)))&&(a=o,y=v)),o=o.next;while(o!==p);return a})(i,e);if(!t)return e;let n=Ud(t,i);return Bi(n,n.next),Bi(t,t.next)}function r0(i,e){return at(i.prev,i,e.prev)<0&&at(e.next,i,i.next)<0}function gc(i,e,t,n,r){return(i=1431655765&((i=858993459&((i=252645135&((i=16711935&((i=(i-t)*r|0)|i<<8))|i<<4))|i<<2))|i<<1))|(e=1431655765&((e=858993459&((e=252645135&((e=16711935&((e=(e-n)*r|0)|e<<8))|e<<4))|e<<2))|e<<1))<<1}function s0(i){let e=i,t=i;do(e.x<t.x||e.x===t.x&&e.y<t.y)&&(t=e),e=e.next;while(e!==i);return t}function gr(i,e,t,n,r,s,a,o){return(r-a)*(e-o)>=(i-a)*(s-o)&&(i-a)*(n-o)>=(t-a)*(e-o)&&(t-a)*(s-o)>=(r-a)*(n-o)}function a0(i,e){return i.next.i!==e.i&&i.prev.i!==e.i&&!(function(t,n){let r=t;do{if(r.i!==t.i&&r.next.i!==t.i&&r.i!==n.i&&r.next.i!==n.i&&Id(r,r.next,t,n))return!0;r=r.next}while(r!==t);return!1})(i,e)&&(ws(i,e)&&ws(e,i)&&(function(t,n){let r=t,s=!1,a=(t.x+n.x)/2,o=(t.y+n.y)/2;do r.y>o!=r.next.y>o&&r.next.y!==r.y&&a<(r.next.x-r.x)*(o-r.y)/(r.next.y-r.y)+r.x&&(s=!s),r=r.next;while(r!==t);return s})(i,e)&&(at(i.prev,i,e.prev)||at(i,e.prev,e))||go(i,e)&&at(i.prev,i,i.next)>0&&at(e.prev,e,e.next)>0)}function at(i,e,t){return(e.y-i.y)*(t.x-e.x)-(e.x-i.x)*(t.y-e.y)}function go(i,e){return i.x===e.x&&i.y===e.y}function Id(i,e,t,n){let r=Ra(at(i,e,t)),s=Ra(at(i,e,n)),a=Ra(at(t,n,i)),o=Ra(at(t,n,e));return r!==s&&a!==o||!(r!==0||!Aa(i,t,e))||!(s!==0||!Aa(i,n,e))||!(a!==0||!Aa(t,i,n))||!(o!==0||!Aa(t,e,n))}function Aa(i,e,t){return e.x<=Math.max(i.x,t.x)&&e.x>=Math.min(i.x,t.x)&&e.y<=Math.max(i.y,t.y)&&e.y>=Math.min(i.y,t.y)}function Ra(i){return i>0?1:i<0?-1:0}function ws(i,e){return at(i.prev,i,i.next)<0?at(i,e,i.next)>=0&&at(i,i.prev,e)>=0:at(i,e,i.prev)<0||at(i,i.next,e)<0}function Ud(i,e){let t=new vc(i.i,i.x,i.y),n=new vc(e.i,e.x,e.y),r=i.next,s=e.prev;return i.next=e,e.prev=i,t.next=r,r.prev=t,n.next=t,t.prev=n,s.next=n,n.prev=s,n}function Qu(i,e,t,n){let r=new vc(i,e,t);return n?(r.next=n.next,r.prev=n,n.next.prev=r,n.next=r):(r.prev=r,r.next=r),r}function As(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function vc(i,e,t){this.i=i,this.x=e,this.y=t,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}var di=class i{static area(e){let t=e.length,n=0;for(let r=t-1,s=0;s<t;r=s++)n+=e[r].x*e[s].y-e[s].x*e[r].y;return .5*n}static isClockWise(e){return i.area(e)<0}static triangulateShape(e,t){let n=[],r=[],s=[];ed(e),td(n,e);let a=e.length;t.forEach(ed);for(let l=0;l<t.length;l++)r.push(a),a+=t[l].length,td(n,t[l]);let o=$f(n,r);for(let l=0;l<o.length;l+=3)s.push(o.slice(l,l+3));return s}};function ed(i){let e=i.length;e>2&&i[e-1].equals(i[0])&&i.pop()}function td(i,e){for(let t=0;t<e.length;t++)i.push(e[t].x),i.push(e[t].y)}var _c=class i extends Xe{constructor(e=new ro([new ae(.5,.5),new ae(-.5,.5),new ae(-.5,-.5),new ae(.5,-.5)]),t={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:e,options:t},e=Array.isArray(e)?e:[e];let n=this,r=[],s=[];for(let o=0,l=e.length;o<l;o++)a(e[o]);function a(o){let l=[],c=t.curveSegments!==void 0?t.curveSegments:12,h=t.steps!==void 0?t.steps:1,p=t.depth!==void 0?t.depth:1,u=t.bevelEnabled===void 0||t.bevelEnabled,d=t.bevelThickness!==void 0?t.bevelThickness:.2,v=t.bevelSize!==void 0?t.bevelSize:d-.1,y=t.bevelOffset!==void 0?t.bevelOffset:0,m=t.bevelSegments!==void 0?t.bevelSegments:3,_=t.extrudePath,f=t.UVGenerator!==void 0?t.UVGenerator:o0,g,x,b,M,S,I=!1;_&&(g=_.getSpacedPoints(h),I=!0,u=!1,x=_.computeFrenetFrames(h,!1),b=new A,M=new A,S=new A),u||(m=0,d=0,v=0,y=0);let U=o.extractPoints(c),L=U.shape,F=U.holes;if(!di.isClockWise(L)){L=L.reverse();for(let N=0,O=F.length;N<O;N++){let G=F[N];di.isClockWise(G)&&(F[N]=G.reverse())}}let C=di.triangulateShape(L,F),B=L;for(let N=0,O=F.length;N<O;N++){let G=F[N];L=L.concat(G)}function k(N,O,G){return O||console.error("THREE.ExtrudeGeometry: vec does not exist"),N.clone().addScaledVector(O,G)}let ie=L.length,le=C.length;function K(N,O,G){let ee,Q,T,ne=N.x-O.x,V=N.y-O.y,W=G.x-N.x,re=G.y-N.y,ue=ne*ne+V*V,pe=ne*re-V*W;if(Math.abs(pe)>Number.EPSILON){let fe=Math.sqrt(ue),ye=Math.sqrt(W*W+re*re),me=O.x-V/fe,ve=O.y+ne/fe,Ee=((G.x-re/ye-me)*re-(G.y+W/ye-ve)*W)/(ne*re-V*W);ee=me+ne*Ee-N.x,Q=ve+V*Ee-N.y;let ct=ee*ee+Q*Q;if(ct<=2)return new ae(ee,Q);T=Math.sqrt(ct/2)}else{let fe=!1;ne>Number.EPSILON?W>Number.EPSILON&&(fe=!0):ne<-Number.EPSILON?W<-Number.EPSILON&&(fe=!0):Math.sign(V)===Math.sign(re)&&(fe=!0),fe?(ee=-V,Q=ne,T=Math.sqrt(ue)):(ee=ne,Q=V,T=Math.sqrt(ue/2))}return new ae(ee/T,Q/T)}let j=[];for(let N=0,O=B.length,G=O-1,ee=N+1;N<O;N++,G++,ee++)G===O&&(G=0),ee===O&&(ee=0),j[N]=K(B[N],B[G],B[ee]);let J=[],H,Z=j.concat();for(let N=0,O=F.length;N<O;N++){let G=F[N];H=[];for(let ee=0,Q=G.length,T=Q-1,ne=ee+1;ee<Q;ee++,T++,ne++)T===Q&&(T=0),ne===Q&&(ne=0),H[ee]=K(G[ee],G[T],G[ne]);J.push(H),Z=Z.concat(H)}for(let N=0;N<m;N++){let O=N/m,G=d*Math.cos(O*Math.PI/2),ee=v*Math.sin(O*Math.PI/2)+y;for(let Q=0,T=B.length;Q<T;Q++){let ne=k(B[Q],j[Q],ee);w(ne.x,ne.y,-G)}for(let Q=0,T=F.length;Q<T;Q++){let ne=F[Q];H=J[Q];for(let V=0,W=ne.length;V<W;V++){let re=k(ne[V],H[V],ee);w(re.x,re.y,-G)}}}let ce=v+y;for(let N=0;N<ie;N++){let O=u?k(L[N],Z[N],ce):L[N];I?(M.copy(x.normals[0]).multiplyScalar(O.x),b.copy(x.binormals[0]).multiplyScalar(O.y),S.copy(g[0]).add(M).add(b),w(S.x,S.y,S.z)):w(O.x,O.y,0)}for(let N=1;N<=h;N++)for(let O=0;O<ie;O++){let G=u?k(L[O],Z[O],ce):L[O];I?(M.copy(x.normals[N]).multiplyScalar(G.x),b.copy(x.binormals[N]).multiplyScalar(G.y),S.copy(g[N]).add(M).add(b),w(S.x,S.y,S.z)):w(G.x,G.y,p/h*N)}for(let N=m-1;N>=0;N--){let O=N/m,G=d*Math.cos(O*Math.PI/2),ee=v*Math.sin(O*Math.PI/2)+y;for(let Q=0,T=B.length;Q<T;Q++){let ne=k(B[Q],j[Q],ee);w(ne.x,ne.y,p+G)}for(let Q=0,T=F.length;Q<T;Q++){let ne=F[Q];H=J[Q];for(let V=0,W=ne.length;V<W;V++){let re=k(ne[V],H[V],ee);I?w(re.x,re.y+g[h-1].y,g[h-1].x+G):w(re.x,re.y,p+G)}}}function E(N,O){let G=N.length;for(;--G>=0;){let ee=G,Q=G-1;Q<0&&(Q=N.length-1);for(let T=0,ne=h+2*m;T<ne;T++){let V=ie*T,W=ie*(T+1);Y(O+ee+V,O+Q+V,O+Q+W,O+ee+W)}}}function w(N,O,G){l.push(N),l.push(O),l.push(G)}function z(N,O,G){P(N),P(O),P(G);let ee=r.length/3,Q=f.generateTopUV(n,r,ee-3,ee-2,ee-1);q(Q[0]),q(Q[1]),q(Q[2])}function Y(N,O,G,ee){P(N),P(O),P(ee),P(O),P(G),P(ee);let Q=r.length/3,T=f.generateSideWallUV(n,r,Q-6,Q-3,Q-2,Q-1);q(T[0]),q(T[1]),q(T[3]),q(T[1]),q(T[2]),q(T[3])}function P(N){r.push(l[3*N+0]),r.push(l[3*N+1]),r.push(l[3*N+2])}function q(N){s.push(N.x),s.push(N.y)}(function(){let N=r.length/3;if(u){let O=0,G=ie*O;for(let ee=0;ee<le;ee++){let Q=C[ee];z(Q[2]+G,Q[1]+G,Q[0]+G)}O=h+2*m,G=ie*O;for(let ee=0;ee<le;ee++){let Q=C[ee];z(Q[0]+G,Q[1]+G,Q[2]+G)}}else{for(let O=0;O<le;O++){let G=C[O];z(G[2],G[1],G[0])}for(let O=0;O<le;O++){let G=C[O];z(G[0]+ie*h,G[1]+ie*h,G[2]+ie*h)}}n.addGroup(N,r.length/3-N,0)})(),(function(){let N=r.length/3,O=0;E(B,O),O+=B.length;for(let G=0,ee=F.length;G<ee;G++){let Q=F[G];E(Q,O),O+=Q.length}n.addGroup(N,r.length/3-N,1)})()}this.setAttribute("position",new we(r,3)),this.setAttribute("uv",new we(s,2)),this.computeVertexNormals()}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return(function(t,n,r){if(r.shapes=[],Array.isArray(t))for(let s=0,a=t.length;s<a;s++){let o=t[s];r.shapes.push(o.uuid)}else r.shapes.push(t.uuid);return r.options=Object.assign({},n),n.extrudePath!==void 0&&(r.options.extrudePath=n.extrudePath.toJSON()),r})(this.parameters.shapes,this.parameters.options,e)}static fromJSON(e,t){let n=[];for(let s=0,a=e.shapes.length;s<a;s++){let o=t[e.shapes[s]];n.push(o)}let r=e.options.extrudePath;return r!==void 0&&(e.options.extrudePath=new to[r.type]().fromJSON(r)),new i(n,e.options)}},o0={generateTopUV:function(i,e,t,n,r){let s=e[3*t],a=e[3*t+1],o=e[3*n],l=e[3*n+1],c=e[3*r],h=e[3*r+1];return[new ae(s,a),new ae(o,l),new ae(c,h)]},generateSideWallUV:function(i,e,t,n,r,s){let a=e[3*t],o=e[3*t+1],l=e[3*t+2],c=e[3*n],h=e[3*n+1],p=e[3*n+2],u=e[3*r],d=e[3*r+1],v=e[3*r+2],y=e[3*s],m=e[3*s+1],_=e[3*s+2];return Math.abs(o-h)<Math.abs(a-c)?[new ae(a,1-l),new ae(c,1-p),new ae(u,1-v),new ae(y,1-_)]:[new ae(o,1-l),new ae(h,1-p),new ae(d,1-v),new ae(m,1-_)]}},yc=class i extends Fi{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2;super([-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type="IcosahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},xc=class i extends Fi{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type="OctahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Mc=class i extends Xe{constructor(e=.5,t=1,n=32,r=1,s=0,a=2*Math.PI){super(),this.type="RingGeometry",this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:s,thetaLength:a},n=Math.max(3,n);let o=[],l=[],c=[],h=[],p=e,u=(t-e)/(r=Math.max(1,r)),d=new A,v=new ae;for(let y=0;y<=r;y++){for(let m=0;m<=n;m++){let _=s+m/n*a;d.x=p*Math.cos(_),d.y=p*Math.sin(_),l.push(d.x,d.y,d.z),c.push(0,0,1),v.x=(d.x/t+1)/2,v.y=(d.y/t+1)/2,h.push(v.x,v.y)}p+=u}for(let y=0;y<r;y++){let m=y*(n+1);for(let _=0;_<n;_++){let f=_+m,g=f,x=f+n+1,b=f+n+2,M=f+1;o.push(g,x,M),o.push(x,b,M)}}this.setIndex(o),this.setAttribute("position",new we(l,3)),this.setAttribute("normal",new we(c,3)),this.setAttribute("uv",new we(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.innerRadius,e.outerRadius,e.thetaSegments,e.phiSegments,e.thetaStart,e.thetaLength)}},Sc=class i extends Xe{constructor(e=new ro([new ae(0,.5),new ae(-.5,-.5),new ae(.5,-.5)]),t=12){super(),this.type="ShapeGeometry",this.parameters={shapes:e,curveSegments:t};let n=[],r=[],s=[],a=[],o=0,l=0;if(Array.isArray(e)===!1)c(e);else for(let h=0;h<e.length;h++)c(e[h]),this.addGroup(o,l,h),o+=l,l=0;function c(h){let p=r.length/3,u=h.extractPoints(t),d=u.shape,v=u.holes;di.isClockWise(d)===!1&&(d=d.reverse());for(let m=0,_=v.length;m<_;m++){let f=v[m];di.isClockWise(f)===!0&&(v[m]=f.reverse())}let y=di.triangulateShape(d,v);for(let m=0,_=v.length;m<_;m++){let f=v[m];d=d.concat(f)}for(let m=0,_=d.length;m<_;m++){let f=d[m];r.push(f.x,f.y,0),s.push(0,0,1),a.push(f.x,f.y)}for(let m=0,_=y.length;m<_;m++){let f=y[m],g=f[0]+p,x=f[1]+p,b=f[2]+p;n.push(g,x,b),l+=3}}this.setIndex(n),this.setAttribute("position",new we(r,3)),this.setAttribute("normal",new we(s,3)),this.setAttribute("uv",new we(a,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return(function(t,n){if(n.shapes=[],Array.isArray(t))for(let r=0,s=t.length;r<s;r++){let a=t[r];n.shapes.push(a.uuid)}else n.shapes.push(t.uuid);return n})(this.parameters.shapes,e)}static fromJSON(e,t){let n=[];for(let r=0,s=e.shapes.length;r<s;r++){let a=t[e.shapes[r]];n.push(a)}return new i(n,e.curveSegments)}},Rs=class i extends Xe{constructor(e=1,t=32,n=16,r=0,s=2*Math.PI,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:s,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let l=Math.min(a+o,Math.PI),c=0,h=[],p=new A,u=new A,d=[],v=[],y=[],m=[];for(let _=0;_<=n;_++){let f=[],g=_/n,x=0;_===0&&a===0?x=.5/t:_===n&&l===Math.PI&&(x=-.5/t);for(let b=0;b<=t;b++){let M=b/t;p.x=-e*Math.cos(r+M*s)*Math.sin(a+g*o),p.y=e*Math.cos(a+g*o),p.z=e*Math.sin(r+M*s)*Math.sin(a+g*o),v.push(p.x,p.y,p.z),u.copy(p).normalize(),y.push(u.x,u.y,u.z),m.push(M+x,1-g),f.push(c++)}h.push(f)}for(let _=0;_<n;_++)for(let f=0;f<t;f++){let g=h[_][f+1],x=h[_][f],b=h[_+1][f],M=h[_+1][f+1];(_!==0||a>0)&&d.push(g,x,M),(_!==n-1||l<Math.PI)&&d.push(x,b,M)}this.setIndex(d),this.setAttribute("position",new we(v,3)),this.setAttribute("normal",new we(y,3)),this.setAttribute("uv",new we(m,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.widthSegments,e.heightSegments,e.phiStart,e.phiLength,e.thetaStart,e.thetaLength)}},bc=class i extends Fi{constructor(e=1,t=0){super([1,1,1,-1,-1,1,-1,1,-1,1,-1,-1],[2,1,0,0,3,2,1,3,0,2,3,1],e,t),this.type="TetrahedronGeometry",this.parameters={radius:e,detail:t}}static fromJSON(e){return new i(e.radius,e.detail)}},Ec=class i extends Xe{constructor(e=1,t=.4,n=12,r=48,s=2*Math.PI){super(),this.type="TorusGeometry",this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:s},n=Math.floor(n),r=Math.floor(r);let a=[],o=[],l=[],c=[],h=new A,p=new A,u=new A;for(let d=0;d<=n;d++)for(let v=0;v<=r;v++){let y=v/r*s,m=d/n*Math.PI*2;p.x=(e+t*Math.cos(m))*Math.cos(y),p.y=(e+t*Math.cos(m))*Math.sin(y),p.z=t*Math.sin(m),o.push(p.x,p.y,p.z),h.x=e*Math.cos(y),h.y=e*Math.sin(y),u.subVectors(p,h).normalize(),l.push(u.x,u.y,u.z),c.push(v/r),c.push(d/n)}for(let d=1;d<=n;d++)for(let v=1;v<=r;v++){let y=(r+1)*d+v-1,m=(r+1)*(d-1)+v-1,_=(r+1)*(d-1)+v,f=(r+1)*d+v;a.push(y,m,f),a.push(m,_,f)}this.setIndex(a),this.setAttribute("position",new we(o,3)),this.setAttribute("normal",new we(l,3)),this.setAttribute("uv",new we(c,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.radialSegments,e.tubularSegments,e.arc)}},Tc=class i extends Xe{constructor(e=1,t=.4,n=64,r=8,s=2,a=3){super(),this.type="TorusKnotGeometry",this.parameters={radius:e,tube:t,tubularSegments:n,radialSegments:r,p:s,q:a},n=Math.floor(n),r=Math.floor(r);let o=[],l=[],c=[],h=[],p=new A,u=new A,d=new A,v=new A,y=new A,m=new A,_=new A;for(let g=0;g<=n;++g){let x=g/n*s*Math.PI*2;f(x,s,a,e,d),f(x+.01,s,a,e,v),m.subVectors(v,d),_.addVectors(v,d),y.crossVectors(m,_),_.crossVectors(y,m),y.normalize(),_.normalize();for(let b=0;b<=r;++b){let M=b/r*Math.PI*2,S=-t*Math.cos(M),I=t*Math.sin(M);p.x=d.x+(S*_.x+I*y.x),p.y=d.y+(S*_.y+I*y.y),p.z=d.z+(S*_.z+I*y.z),l.push(p.x,p.y,p.z),u.subVectors(p,d).normalize(),c.push(u.x,u.y,u.z),h.push(g/n),h.push(b/r)}}for(let g=1;g<=n;g++)for(let x=1;x<=r;x++){let b=(r+1)*(g-1)+(x-1),M=(r+1)*g+(x-1),S=(r+1)*g+x,I=(r+1)*(g-1)+x;o.push(b,M,I),o.push(M,S,I)}function f(g,x,b,M,S){let I=Math.cos(g),U=Math.sin(g),L=b/x*g,F=Math.cos(L);S.x=M*(2+F)*.5*I,S.y=M*(2+F)*U*.5,S.z=M*Math.sin(L)*.5}this.setIndex(o),this.setAttribute("position",new we(l,3)),this.setAttribute("normal",new we(c,3)),this.setAttribute("uv",new we(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(e){return new i(e.radius,e.tube,e.tubularSegments,e.radialSegments,e.p,e.q)}},wc=class i extends Xe{constructor(e=new Qa(new A(-1,-1,0),new A(-1,1,0),new A(1,1,0)),t=64,n=1,r=8,s=!1){super(),this.type="TubeGeometry",this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:s};let a=e.computeFrenetFrames(t,s);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new A,l=new A,c=new ae,h=new A,p=[],u=[],d=[],v=[];function y(m){h=e.getPointAt(m/t,h);let _=a.normals[m],f=a.binormals[m];for(let g=0;g<=r;g++){let x=g/r*Math.PI*2,b=Math.sin(x),M=-Math.cos(x);l.x=M*_.x+b*f.x,l.y=M*_.y+b*f.y,l.z=M*_.z+b*f.z,l.normalize(),u.push(l.x,l.y,l.z),o.x=h.x+n*l.x,o.y=h.y+n*l.y,o.z=h.z+n*l.z,p.push(o.x,o.y,o.z)}}(function(){for(let m=0;m<t;m++)y(m);y(s===!1?t:0),(function(){for(let m=0;m<=t;m++)for(let _=0;_<=r;_++)c.x=m/t,c.y=_/r,d.push(c.x,c.y)})(),(function(){for(let m=1;m<=t;m++)for(let _=1;_<=r;_++){let f=(r+1)*(m-1)+(_-1),g=(r+1)*m+(_-1),x=(r+1)*m+_,b=(r+1)*(m-1)+_;v.push(f,g,b),v.push(g,x,b)}})()})(),this.setIndex(v),this.setAttribute("position",new we(p,3)),this.setAttribute("normal",new we(u,3)),this.setAttribute("uv",new we(d,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(e){return new i(new to[e.path.type]().fromJSON(e.path),e.tubularSegments,e.radius,e.radialSegments,e.closed)}},Ac=class extends Xe{constructor(e=null){if(super(),this.type="WireframeGeometry",this.parameters={geometry:e},e!==null){let t=[],n=new Set,r=new A,s=new A;if(e.index!==null){let a=e.attributes.position,o=e.index,l=e.groups;l.length===0&&(l=[{start:0,count:o.count,materialIndex:0}]);for(let c=0,h=l.length;c<h;++c){let p=l[c],u=p.start;for(let d=u,v=u+p.count;d<v;d+=3)for(let y=0;y<3;y++){let m=o.getX(d+y),_=o.getX(d+(y+1)%3);r.fromBufferAttribute(a,m),s.fromBufferAttribute(a,_),nd(r,s,n)===!0&&(t.push(r.x,r.y,r.z),t.push(s.x,s.y,s.z))}}}else{let a=e.attributes.position;for(let o=0,l=a.count/3;o<l;o++)for(let c=0;c<3;c++){let h=3*o+c,p=3*o+(c+1)%3;r.fromBufferAttribute(a,h),s.fromBufferAttribute(a,p),nd(r,s,n)===!0&&(t.push(r.x,r.y,r.z),t.push(s.x,s.y,s.z))}}this.setAttribute("position",new we(t,3))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}};function nd(i,e,t){let n=`${i.x},${i.y},${i.z}-${e.x},${e.y},${e.z}`,r=`${e.x},${e.y},${e.z}-${i.x},${i.y},${i.z}`;return t.has(n)!==!0&&t.has(r)!==!0&&(t.add(n),t.add(r),!0)}var _v=Object.freeze({__proto__:null,BoxGeometry:Tr,CapsuleGeometry:dc,CircleGeometry:Es,ConeGeometry:pc,CylinderGeometry:io,DodecahedronGeometry:mc,EdgesGeometry:fc,ExtrudeGeometry:_c,IcosahedronGeometry:yc,LatheGeometry:no,OctahedronGeometry:xc,PlaneGeometry:fi,PolyhedronGeometry:Fi,RingGeometry:Mc,ShapeGeometry:Sc,SphereGeometry:Rs,TetrahedronGeometry:bc,TorusGeometry:Ec,TorusKnotGeometry:Tc,TubeGeometry:wc,WireframeGeometry:Ac});var Lr=class extends qn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new ge(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new ge(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new ae(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:""},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}};function Ca(i,e,t){return!i||!t&&i.constructor===e?i:typeof e.BYTES_PER_ELEMENT=="number"?new e(i):Array.prototype.slice.call(i)}function l0(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Ir=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r!==void 0?r:new t.constructor(n),this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],s=t[n-1];t:{e:{let a;n:{i:if(!(e<r)){for(let o=n+2;;){if(r===void 0){if(e<s)break i;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(s=r,r=t[++n],e<r)break e}a=t.length;break n}if(e>=s)break t;{let o=t[1];e<o&&(n=2,s=o);for(let l=n-2;;){if(s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===l)break;if(r=s,s=t[--n-1],e>=s)break e}a=n,n=0}}for(;n<a;){let o=n+a>>>1;e<t[o]?a=o:n=o+1}if(r=t[n],s=t[n-1],s===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,s,r)}return this.interpolate_(n,s,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,s=e*r;for(let a=0;a!==r;++a)t[a]=n[s+a];return t}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Rc=class extends Ir{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:su,endingEnd:su}}intervalChanged_(e,t,n){let r=this.parameterPositions,s=e-2,a=e+1,o=r[s],l=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case au:s=e,o=2*t-n;break;case ou:s=r.length-2,o=t+r[s]-r[s+1];break;default:s=e,o=n}if(l===void 0)switch(this.getSettings_().endingEnd){case au:a=e,l=2*n-t;break;case ou:a=1,l=n+r[1]-r[0];break;default:a=e-1,l=t}let c=.5*(n-t),h=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(l-n),this._offsetPrev=s*h,this._offsetNext=a*h}interpolate_(e,t,n,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=this._offsetPrev,p=this._offsetNext,u=this._weightPrev,d=this._weightNext,v=(n-t)/(r-t),y=v*v,m=y*v,_=-u*m+2*u*y-u*v,f=(1+u)*m+(-1.5-2*u)*y+(-.5+u)*v+1,g=(-1-d)*m+(1.5+d)*y+.5*v,x=d*m-d*y;for(let b=0;b!==o;++b)s[b]=_*a[h+b]+f*a[c+b]+g*a[l+b]+x*a[p+b];return s}},Cc=class extends Ir{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=e*o,c=l-o,h=(n-t)/(r-t),p=1-h;for(let u=0;u!==o;++u)s[u]=a[c+u]*p+a[l+u]*h;return s}},Pc=class extends Ir{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},dn=class{constructor(e,t,n,r){if(e===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(t===void 0||t.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+e);this.name=e,this.times=Ca(t,this.TimeBufferType),this.values=Ca(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ca(e.times,Array),values:Ca(e.values,Array)};let r=e.getInterpolation();r!==e.DefaultInterpolation&&(n.interpolation=r)}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Pc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Cc(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Rc(this.times,this.values,this.getValueSize(),e)}setInterpolation(e){let t;switch(e){case La:t=this.InterpolantFactoryMethodDiscrete;break;case Ia:t=this.InterpolantFactoryMethodLinear;break;case nl:t=this.InterpolantFactoryMethodSmooth}if(t===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0){if(e===this.DefaultInterpolation)throw new Error(n);this.setInterpolation(this.DefaultInterpolation)}return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return La;case this.InterpolantFactoryMethodLinear:return Ia;case this.InterpolantFactoryMethodSmooth:return nl}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e}return this}trim(e,t){let n=this.times,r=n.length,s=0,a=r-1;for(;s!==r&&n[s]<e;)++s;for(;a!==-1&&n[a]>t;)--a;if(++a,s!==0||a!==r){s>=a&&(a=Math.max(a,1),s=a-1);let o=this.getValueSize();this.times=n.slice(s,a),this.values=this.values.slice(s*o,a*o)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!=0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),e=!1);let n=this.times,r=this.values,s=n.length;s===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),e=!1);let a=null;for(let o=0;o!==s;o++){let l=n[o];if(typeof l=="number"&&isNaN(l)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,o,l),e=!1;break}if(a!==null&&a>l){console.error("THREE.KeyframeTrack: Out of order keys.",this,o,l,a),e=!1;break}a=l}if(r!==void 0&&l0(r))for(let o=0,l=r.length;o!==l;++o){let c=r[o];if(isNaN(c)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,o,c),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===nl,s=e.length-1,a=1;for(let o=1;o<s;++o){let l=!1,c=e[o];if(c!==e[o+1]&&(o!==1||c!==e[0]))if(r)l=!0;else{let h=o*n,p=h-n,u=h+n;for(let d=0;d!==n;++d){let v=t[h+d];if(v!==t[p+d]||v!==t[u+d]){l=!0;break}}}if(l){if(o!==a){e[a]=e[o];let h=o*n,p=a*n;for(let u=0;u!==n;++u)t[p+u]=t[h+u]}++a}}if(s>0){e[a]=e[s];for(let o=s*n,l=a*n,c=0;c!==n;++c)t[l+c]=t[o+c];++a}return a!==e.length?(this.times=e.slice(0,a),this.values=t.slice(0,a*n)):(this.times=e,this.values=t),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,n}};dn.prototype.TimeBufferType=Float32Array,dn.prototype.ValueBufferType=Float32Array,dn.prototype.DefaultInterpolation=Ia;var Li=class extends dn{};Li.prototype.ValueTypeName="bool",Li.prototype.ValueBufferType=Array,Li.prototype.DefaultInterpolation=La,Li.prototype.InterpolantFactoryMethodLinear=void 0,Li.prototype.InterpolantFactoryMethodSmooth=void 0;var Lc=class extends dn{};Lc.prototype.ValueTypeName="color";var Ic=class extends dn{};Ic.prototype.ValueTypeName="number";var Uc=class extends Ir{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let s=this.resultBuffer,a=this.sampleValues,o=this.valueSize,l=(n-t)/(r-t),c=e*o;for(let h=c+o;c!==h;c+=4)En.slerpFlat(s,0,a,c-o,a,c,l);return s}},ms=class extends dn{InterpolantFactoryMethodLinear(e){return new Uc(this.times,this.values,this.getValueSize(),e)}};ms.prototype.ValueTypeName="quaternion",ms.prototype.DefaultInterpolation=Ia,ms.prototype.InterpolantFactoryMethodSmooth=void 0;var Ii=class extends dn{};Ii.prototype.ValueTypeName="string",Ii.prototype.ValueBufferType=Array,Ii.prototype.DefaultInterpolation=La,Ii.prototype.InterpolantFactoryMethodLinear=void 0,Ii.prototype.InterpolantFactoryMethodSmooth=void 0;var Dc=class extends dn{};Dc.prototype.ValueTypeName="vector";var Nc=class{constructor(e,t,n){let r=this,s,a=!1,o=0,l=0,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this.itemStart=function(h){l++,a===!1&&r.onStart!==void 0&&r.onStart(h,o,l),a=!0},this.itemEnd=function(h){o++,r.onProgress!==void 0&&r.onProgress(h,o,l),o===l&&(a=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(h){r.onError!==void 0&&r.onError(h)},this.resolveURL=function(h){return s?s(h):h},this.setURLModifier=function(h){return s=h,this},this.addHandler=function(h,p){return c.push(h,p),this},this.removeHandler=function(h){let p=c.indexOf(h);return p!==-1&&c.splice(p,2),this},this.getHandler=function(h){for(let p=0,u=c.length;p<u;p+=2){let d=c[p],v=c[p+1];if(d.global&&(d.lastIndex=0),d.test(h))return v}return null}}},c0=new Nc,Oc=class{constructor(e){this.manager=e!==void 0?e:c0,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(e,t){let n=this;return new Promise((function(r,s){n.load(e,r,t,s)}))}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}};Oc.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ur=class extends yt{constructor(e,t=1){super(),this.isLight=!0,this.type="Light",this.color=new ge(e),this.intensity=t}dispose(){}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,this.groundColor!==void 0&&(t.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(t.object.distance=this.distance),this.angle!==void 0&&(t.object.angle=this.angle),this.decay!==void 0&&(t.object.decay=this.decay),this.penumbra!==void 0&&(t.object.penumbra=this.penumbra),this.shadow!==void 0&&(t.object.shadow=this.shadow.toJSON()),t}},so=class extends Ur{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(yt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new ge(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}},Pl=new Ce,id=new A,rd=new A,Cs=class{constructor(e){this.camera=e,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new ae(512,512),this.map=null,this.mapPass=null,this.matrix=new Ce,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Ar,this._frameExtents=new ae(1,1),this._viewportCount=1,this._viewports=[new Ke(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera,n=this.matrix;id.setFromMatrixPosition(e.matrixWorld),t.position.copy(id),rd.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(rd),t.updateMatrixWorld(),Pl.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Pl),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Pl)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.bias=e.bias,this.radius=e.radius,this.mapSize.copy(e.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return this.bias!==0&&(e.bias=this.bias),this.normalBias!==0&&(e.normalBias=this.normalBias),this.radius!==1&&(e.radius=this.radius),this.mapSize.x===512&&this.mapSize.y===512||(e.mapSize=this.mapSize.toArray()),e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Fc=class extends Cs{constructor(){super(new wt(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1}updateMatrices(e){let t=this.camera,n=2*Er*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height,s=e.distance||t.far;n===t.fov&&r===t.aspect&&s===t.far||(t.fov=n,t.aspect=r,t.far=s,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this}},ao=class extends Ur{constructor(e,t,n=0,r=Math.PI/3,s=0,a=2){super(e,t),this.isSpotLight=!0,this.type="SpotLight",this.position.copy(yt.DEFAULT_UP),this.updateMatrix(),this.target=new yt,this.distance=n,this.angle=r,this.penumbra=s,this.decay=a,this.map=null,this.shadow=new Fc}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}},sd=new Ce,ls=new A,Ll=new A,Bc=class extends Cs{constructor(){super(new wt(90,1,.5,500)),this.isPointLightShadow=!0,this._frameExtents=new ae(4,2),this._viewportCount=6,this._viewports=[new Ke(2,1,1,1),new Ke(0,1,1,1),new Ke(3,1,1,1),new Ke(1,1,1,1),new Ke(3,0,1,1),new Ke(1,0,1,1)],this._cubeDirections=[new A(1,0,0),new A(-1,0,0),new A(0,0,1),new A(0,0,-1),new A(0,1,0),new A(0,-1,0)],this._cubeUps=[new A(0,1,0),new A(0,1,0),new A(0,1,0),new A(0,1,0),new A(0,0,1),new A(0,0,-1)]}updateMatrices(e,t=0){let n=this.camera,r=this.matrix,s=e.distance||n.far;s!==n.far&&(n.far=s,n.updateProjectionMatrix()),ls.setFromMatrixPosition(e.matrixWorld),n.position.copy(ls),Ll.copy(n.position),Ll.add(this._cubeDirections[t]),n.up.copy(this._cubeUps[t]),n.lookAt(Ll),n.updateMatrixWorld(),r.makeTranslation(-ls.x,-ls.y,-ls.z),sd.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this._frustum.setFromProjectionMatrix(sd)}},zi=class extends Ur{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=r,this.shadow=new Bc}get power(){return 4*this.intensity*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}},zc=class extends Cs{constructor(){super(new ja(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},oo=class extends Ur{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(yt.DEFAULT_UP),this.updateMatrix(),this.target=new yt,this.shadow=new zc}dispose(){this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}};var yv=new Ce,xv=new Ce,Mv=new Ce;var lo=class{constructor(e=!0){this.autoStart=e,this.startTime=0,this.oldTime=0,this.elapsedTime=0,this.running=!1}start(){this.startTime=ad(),this.oldTime=this.startTime,this.elapsedTime=0,this.running=!0}stop(){this.getElapsedTime(),this.running=!1,this.autoStart=!1}getElapsedTime(){return this.getDelta(),this.elapsedTime}getDelta(){let e=0;if(this.autoStart&&!this.running)return this.start(),0;if(this.running){let t=ad();e=(t-this.oldTime)/1e3,this.oldTime=t,this.elapsedTime+=e}return e}};function ad(){return(typeof performance>"u"?Date:performance).now()}var Sv=new A,bv=new En,Ev=new A,Tv=new A;var wv=new A,Av=new En,Rv=new A,Cv=new A;var qc="\\[\\]\\.:\\/",h0=new RegExp("["+qc+"]","g"),Il="[^"+qc+"]",u0="[^"+qc.replace("\\.","")+"]",d0=new RegExp("^"+/((?:WC+[\/:])*)/.source.replace("WC",Il)+/(WCOD+)?/.source.replace("WCOD",u0)+/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Il)+/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Il)+"$"),p0=["material","materials","bones","map"],it=class i{constructor(e,t,n){this.path=t,this.parsedPath=n||i.parseTrackName(t),this.node=i.findNode(e,this.parsedPath.nodeName),this.rootNode=e,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(e,t,n){return e&&e.isAnimationObjectGroup?new i.Composite(e,t,n):new i(e,t,n)}static sanitizeNodeName(e){return e.replace(/\s/g,"_").replace(h0,"")}static parseTrackName(e){let t=d0.exec(e);if(t===null)throw new Error("PropertyBinding: Cannot parse trackName: "+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(".");if(r!==void 0&&r!==-1){let s=n.nodeName.substring(r+1);p0.indexOf(s)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=s)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+e);return n}static findNode(e,t){if(t===void 0||t===""||t==="."||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(s){for(let a=0;a<s.length;a++){let o=s[a];if(o.name===t||o.uuid===t)return o;let l=n(o.children);if(l)return l}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,s=n.length;r!==s;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let e=this.node,t=this.parsedPath,n=t.objectName,r=t.propertyName,s=t.propertyIndex;if(e||(e=i.findNode(this.rootNode,t.nodeName),this.node=e),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!e)return void console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");if(n){let c=t.objectIndex;switch(n){case"materials":if(!e.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!e.material.materials)return void console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);e=e.material.materials;break;case"bones":if(!e.skeleton)return void console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);e=e.skeleton.bones;for(let h=0;h<e.length;h++)if(e[h].name===c){c=h;break}break;case"map":if("map"in e){e=e.map;break}if(!e.material)return void console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);if(!e.material.map)return void console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);e=e.material.map;break;default:if(e[n]===void 0)return void console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);e=e[n]}if(c!==void 0){if(e[c]===void 0)return void console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,e);e=e[c]}}let a=e[r];if(a===void 0){let c=t.nodeName;return void console.error("THREE.PropertyBinding: Trying to update property for track: "+c+"."+r+" but it wasn't found.",e)}let o=this.Versioning.None;this.targetObject=e,e.needsUpdate!==void 0?o=this.Versioning.NeedsUpdate:e.matrixWorldNeedsUpdate!==void 0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let l=this.BindingType.Direct;if(s!==void 0){if(r==="morphTargetInfluences"){if(!e.geometry)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);if(!e.geometry.morphAttributes)return void console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);e.morphTargetDictionary[s]!==void 0&&(s=e.morphTargetDictionary[s])}l=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=s}else a.fromArray!==void 0&&a.toArray!==void 0?(l=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(l=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=r;this.getValue=this.GetterByBindingType[l],this.setValue=this.SetterByBindingTypeAndVersioning[l][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};it.Composite=class{constructor(i,e,t){let n=t||it.parseTrackName(e);this._targetGroup=i,this._bindings=i.subscribe_(e,n)}getValue(i,e){this.bind();let t=this._targetGroup.nCachedObjects_,n=this._bindings[t];n!==void 0&&n.getValue(i,e)}setValue(i,e){let t=this._bindings;for(let n=this._targetGroup.nCachedObjects_,r=t.length;n!==r;++n)t[n].setValue(i,e)}bind(){let i=this._bindings;for(let e=this._targetGroup.nCachedObjects_,t=i.length;e!==t;++e)i[e].bind()}unbind(){let i=this._bindings;for(let e=this._targetGroup.nCachedObjects_,t=i.length;e!==t;++e)i[e].unbind()}},it.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},it.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},it.prototype.GetterByBindingType=[it.prototype._getValue_direct,it.prototype._getValue_array,it.prototype._getValue_arrayElement,it.prototype._getValue_toArray],it.prototype.SetterByBindingTypeAndVersioning=[[it.prototype._setValue_direct,it.prototype._setValue_direct_setNeedsUpdate,it.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[it.prototype._setValue_array,it.prototype._setValue_array_setNeedsUpdate,it.prototype._setValue_array_setMatrixWorldNeedsUpdate],[it.prototype._setValue_arrayElement,it.prototype._setValue_arrayElement_setNeedsUpdate,it.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[it.prototype._setValue_fromArray,it.prototype._setValue_fromArray_setNeedsUpdate,it.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Pv=new Float32Array(1);var co=class{constructor(e,t,n=0,r=1/0){this.ray=new Oi(e,t),this.near=n,this.far=r,this.camera=null,this.layers=new gs,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(e,t){this.ray.set(e,t)}setFromCamera(e,t){t.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(e.x,e.y,.5).unproject(t).sub(this.ray.origin).normalize(),this.camera=t):t.isOrthographicCamera?(this.ray.origin.set(e.x,e.y,(t.near+t.far)/(t.near-t.far)).unproject(t),this.ray.direction.set(0,0,-1).transformDirection(t.matrixWorld),this.camera=t):console.error("THREE.Raycaster: Unsupported camera type: "+t.type)}intersectObject(e,t=!0,n=[]){return kc(e,this,n,t),n.sort(od),n}intersectObjects(e,t=!0,n=[]){for(let r=0,s=e.length;r<s;r++)kc(e[r],this,n,t);return n.sort(od),n}};function od(i,e){return i.distance-e.distance}function kc(i,e,t,n){if(i.layers.test(e.layers)&&i.raycast(e,t),n===!0){let r=i.children;for(let s=0,a=r.length;s<a;s++)kc(r[s],e,t,!0)}}var Lv=new ae;var Iv=new A,Uv=new A;var Dv=new A;var Nv=new A,Ov=new Ce,Fv=new Ce;var Bv=new A,zv=new ge,kv=new ge;var Hv=new A,Gv=new A,Vv=new A;var Wv=new A,Xv=new vs;var jv=new Tn;var qv=new A;typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"160"}})),typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="160");var Ze=1.5,tt=(i,e,t)=>new A(i,e,t),m0=i=>tt(-i.x,i.y,i.z);function Od(){let i=[],e=(g,x,b)=>i.push([g,x,b]),n=tt(0,.5,-.04),r=[],s=[];for(let g=0;g<6;g++){let x=g/6*Math.PI*2;r.push(tt(Math.sin(x)*.4,.37,-.04+Math.cos(x)*.46))}for(let g=0;g<12;g++){let x=g/12*Math.PI*2,b=g%2===0,M=b?1:.965;s.push(tt(Math.sin(x)*.8*M,b?.15:.05,-.04+Math.cos(x)*.92*M))}let a=tt(0,.025,-.04);for(let g=0;g<6;g++){let x=(g+1)%6,b=s[2*g],M=s[2*g+1],S=s[(2*g+2)%12];e(n,r[g],r[x]),e(r[g],b,M),e(r[g],M,r[x]),e(r[x],M,S)}for(let g=0;g<12;g++)e(a,s[(g+1)%12],s[g]);let o=tt(-.16,.035,.68),l=tt(.16,.035,.68),c=tt(0,.15,.7),h=tt(-.21,.04,1.1),p=tt(.21,.04,1.1),u=tt(0,.2,1.1),d=tt(0,.05,1.4);e(o,c,u),e(o,u,h),e(c,l,p),e(c,p,u),e(h,u,d),e(u,p,d),e(o,h,p),e(o,p,l),e(h,d,p),(g=>{g(x=>x),g(m0)})(g=>{let x=g(tt(-.52,.06,.55)),b=g(tt(-.74,.06,.12)),M=g(tt(-.62,.14,.36)),S=g(tt(-1,.075,.74)),I=g(tt(-1.42,.03,.8));e(x,M,S),e(M,I,S),e(M,b,I);let U=g(tt(-.5,.05,-.46)),L=g(tt(-.7,.05,-.12)),F=g(tt(-.62,.11,-.3)),C=g(tt(-1.06,.03,-.84));e(U,F,C),e(F,L,C)});let y=tt(-.12,.04,-.74),m=tt(.12,.04,-.74),_=tt(0,.095,-.78),f=tt(0,.02,-1.2);return e(y,_,f),e(_,m,f),i}function Fd(i){let e=new Float32Array(i.length*9),t=new Float32Array(i.length*6);i.forEach((r,s)=>{r.forEach((a,o)=>{e.set([a.x,a.y,a.z],s*9+o*3),t.set([(a.x+Ze)/(2*Ze),(a.z+Ze)/(2*Ze)],s*6+o*2)})});let n=new Xe;return n.setAttribute("position",new ze(e,3)),n.setAttribute("uv",new ze(t,2)),n.computeVertexNormals(),n}function _o(i,e){let t=new Uint8Array(e*e),n=new Float32Array(e*e),r=2*Ze/e;for(let[s,a,o]of i){let l=Math.min(s.x,a.x,o.x),c=Math.max(s.x,a.x,o.x),h=Math.min(s.z,a.z,o.z),p=Math.max(s.z,a.z,o.z),u=Math.max(0,Math.floor((l+Ze)/r)),d=Math.min(e-1,Math.ceil((c+Ze)/r)),v=Math.max(0,Math.floor((h+Ze)/r)),y=Math.min(e-1,Math.ceil((p+Ze)/r)),m=(a.z-o.z)*(s.x-o.x)+(o.x-a.x)*(s.z-o.z);if(!(Math.abs(m)<1e-6))for(let _=v;_<=y;_++){let f=-Ze+(_+.5)*r;for(let g=u;g<=d;g++){let x=-Ze+(g+.5)*r,b=((a.z-o.z)*(x-o.x)+(o.x-a.x)*(f-o.z))/m,M=((o.z-s.z)*(x-o.x)+(s.x-o.x)*(f-o.z))/m,S=1-b-M;if(b<-.02||M<-.02||S<-.02)continue;let I=_*e+g,U=b*s.y+M*a.y+S*o.y;(!t[I]||U>n[I])&&(n[I]=U),t[I]=1}}}return{mask:t,height:n}}function Yc(i,e){let t=i.map(([u,d,v])=>new A().subVectors(d,u).cross(new A().subVectors(v,u)).length()/2),n=t.reduce((u,d)=>u+d,0),r=[],s=new Set,a=u=>`${u.x.toFixed(3)},${u.y.toFixed(3)},${u.z.toFixed(3)}`;for(let u of i)for(let d=0;d<3;d++){let v=u[d],y=u[(d+1)%3],m=[a(v),a(y)].sort().join("|");s.has(m)||(s.add(m),r.push([v,y,v.distanceTo(y)]))}let o=r.reduce((u,d)=>u+d[2],0),l=new Float32Array(e*3),c=Math.floor(e*.32),h=(u,d,v)=>{let y=Math.random()*v;for(let m=0;m<u.length;m++)if(y-=d[m],y<=0)return u[m];return u[u.length-1]},p=new A;for(let u=0;u<e;u++){if(u<c){let[d,v]=h(r,r.map(y=>y[2]),o);p.lerpVectors(d,v,Math.random())}else{let[d,v,y]=h(i,t,n),m=Math.random(),_=Math.random();m+_>1&&(m=1-m,_=1-_),p.copy(d).addScaledVector(new A().subVectors(v,d),m).addScaledVector(new A().subVectors(y,d),_)}l.set([p.x,p.y,p.z],u*3)}return l}function Bd(i){let e=i>>>0;return()=>(e=e*1664525+1013904223>>>0,e/4294967296)}var vo=.4;function zd(i=1024){let e=Bd(7),t=m=>(m+Ze)/(2*Ze)*i,n=t(-vo),r=t(vo),s=t(-vo-.04),a=t(vo-.04),o=document.createElement("canvas");o.width=o.height=i;let l=o.getContext("2d");l.fillStyle="#b8894e",l.fillRect(0,0,i,i);for(let m=0;m<2600;m++){let _=e()*i,f=e()*i,g=6+e()*60,x=l.createRadialGradient(_,f,0,_,f,g),b=e()>.5;x.addColorStop(0,b?"rgba(90,55,25,0.08)":"rgba(230,190,130,0.07)"),x.addColorStop(1,"rgba(0,0,0,0)"),l.fillStyle=x,l.fillRect(_-g,f-g,g*2,g*2)}l.lineCap="round";for(let m=0;m<9e3;m++){let _=e()*i,f=e()*i,g=e()*Math.PI,x=2+e()*14;l.strokeStyle=e()>.55?`rgba(70,40,15,${.08+e()*.18})`:`rgba(240,205,150,${.06+e()*.16})`,l.lineWidth=.4+e()*.9,l.beginPath(),l.moveTo(_,f),l.lineTo(_+Math.cos(g)*x,f+Math.sin(g)*x),l.stroke()}let c=l.createLinearGradient(n,s,r,a);c.addColorStop(0,"#e9c873"),c.addColorStop(.45,"#c99a3c"),c.addColorStop(.7,"#f1d68e"),c.addColorStop(1,"#b8862f"),l.fillStyle=c,l.fillRect(n,s,r-n,a-s);for(let m=0;m<2200;m++){let _=n+e()*(r-n),f=s+e()*(a-s),g=2+e()*10;l.fillStyle=e()>.5?`rgba(255,236,180,${e()*.18})`:`rgba(120,80,20,${e()*.14})`,l.beginPath(),l.arc(_,f,g,0,Math.PI*2),l.fill()}let h=(r-n)*.09;l.strokeStyle="rgba(160,40,22,0.85)",l.lineWidth=i*.0045,l.strokeRect(n+h,s+h,r-n-h*2,a-s-h*2),l.lineWidth=i*.0018,l.strokeRect(n+h*1.45,s+h*1.45,r-n-h*2.9,a-s-h*2.9);let p=document.createElement("canvas");p.width=p.height=i;let u=p.getContext("2d");u.fillStyle="rgb(255,232,0)",u.fillRect(0,0,i,i),u.fillStyle="rgb(255,80,255)",u.fillRect(n,s,r-n,a-s);for(let m=0;m<1600;m++){let _=n+e()*(r-n),f=s+e()*(a-s);u.fillStyle=`rgba(255,${50+e()*90},255,0.5)`,u.beginPath(),u.arc(_,f,2+e()*8,0,Math.PI*2),u.fill()}u.strokeStyle="rgb(255,200,0)",u.lineWidth=i*.0045,u.strokeRect(n+h,s+h,r-n-h*2,a-s-h*2);let d=document.createElement("canvas");d.width=d.height=i;let v=d.getContext("2d");v.fillStyle="#808080",v.fillRect(0,0,i,i);for(let m=0;m<7e3;m++){let _=e()*i,f=e()*i,g=e()*Math.PI,x=3+e()*16;v.strokeStyle=e()>.5?"rgba(255,255,255,0.22)":"rgba(0,0,0,0.22)",v.lineWidth=.6+e(),v.beginPath(),v.moveTo(_,f),v.lineTo(_+Math.cos(g)*x,f+Math.sin(g)*x),v.stroke()}v.fillStyle="rgba(128,128,128,0.75)",v.fillRect(n,s,r-n,a-s);let y=(m,_)=>{let f=new An(m);return f.flipY=!1,f.anisotropy=8,_&&(f.colorSpace=$e),f};return{map:y(o,!0),orm:y(p,!1),bump:y(d,!1)}}function kd(i,e){let t=Bd(parseInt(e.slice(1),16)),n=new ge(e),r={};n.getHSL(r);let s=document.createElement("canvas");s.width=s.height=i;let a=s.getContext("2d");a.fillStyle=e,a.fillRect(0,0,i,i);for(let u=0;u<260;u++){let d=t()*i,v=t()*i,y=40+t()*160,m=a.createRadialGradient(d,v,0,d,v,y),_=Math.min(.92,Math.max(.06,r.l+(t()-.5)*.08)),f=new ge().setHSL(r.h,r.s*(.9+t()*.15),_);m.addColorStop(0,`rgba(${f.r*255|0},${f.g*255|0},${f.b*255|0},0.35)`),m.addColorStop(1,"rgba(0,0,0,0)"),a.fillStyle=m,a.fillRect(d-y,v-y,y*2,y*2)}a.lineCap="round";for(let u=0;u<5e3;u++){let d=t()*i,v=t()*i,y=t()*Math.PI,m=2+t()*10;a.strokeStyle=t()>.5?`rgba(255,255,255,${.03+t()*.06})`:`rgba(0,0,0,${.03+t()*.06})`,a.lineWidth=.4+t()*.7,a.beginPath(),a.moveTo(d,v),a.lineTo(d+Math.cos(y)*m,v+Math.sin(y)*m),a.stroke()}let o=document.createElement("canvas");o.width=o.height=4;let l=o.getContext("2d");l.fillStyle="rgb(255,190,0)",l.fillRect(0,0,4,4);let c=document.createElement("canvas");c.width=c.height=i/2;let h=c.getContext("2d");h.fillStyle="#808080",h.fillRect(0,0,i/2,i/2);for(let u=0;u<3e3;u++){let d=t()*i*.5,v=t()*i*.5,y=t()*Math.PI,m=2+t()*8;h.strokeStyle=t()>.5?"rgba(255,255,255,0.14)":"rgba(0,0,0,0.14)",h.lineWidth=.5+t()*.6,h.beginPath(),h.moveTo(d,v),h.lineTo(d+Math.cos(y)*m,v+Math.sin(y)*m),h.stroke()}let p=(u,d)=>{let v=new An(u);return v.flipY=!1,v.anisotropy=8,d&&(v.colorSpace=$e),v};return{map:p(s,!0),orm:p(o,!1),bump:p(c,!1)}}var Dd=`
uniform sampler2D uBurn;
uniform sampler2D uGlowMap;
uniform float uGlow;
uniform vec3 uGlowColor, uEdgeLo, uEdgeHi;
uniform float uTime;
uniform float uReveal;
float tHash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float tNoise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(tHash(i), tHash(i + vec2(1,0)), u.x), mix(tHash(i + vec2(0,1)), tHash(i + vec2(1,1)), u.x), u.y);
}
float tFbm(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ s += a * tNoise(p); p *= 2.07; a *= 0.5; } return s; }
`,Nd=`
  float tN = tFbm(vMapUv * 34.0);
  float tRaw = texture2D(uBurn, vMapUv).r;
  float tB = tRaw + (tN - 0.5) * 0.3 * smoothstep(0.0, 0.08, tRaw);
  float tR = tFbm(vMapUv * 5.0 + 3.1);
  if (tR > uReveal * 1.25 - 0.05) discard;
  if (tB > 0.8) discard;
`,f0=(()=>{let i=new Pr(new Uint8Array([0,0,0,255]),1,1);return i.needsUpdate=!0,i})(),g0=[1,.22,.03],v0=[1,.72,.32];function Hd(i,e,t={}){let n=t.edge||[g0,v0],r={uBurn:{value:e},uTime:{value:0},uReveal:{value:0},uGlowMap:{value:i.glow||f0},uGlow:{value:0},uGlowColor:{value:new ge(...t.glowColor||[0,0,0])},uEdgeLo:{value:new ge(...n[0])},uEdgeHi:{value:new ge(...n[1])}},s=new Lr({map:i.map,roughnessMap:i.orm,metalnessMap:i.orm,bumpMap:i.bump,bumpScale:.6,roughness:1,metalness:1,envMapIntensity:.9,side:ho});s.onBeforeCompile=o=>{Object.assign(o.uniforms,r),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
${Dd}`).replace("#include <map_fragment>",`#include <map_fragment>
${Nd}
  float tScorch = smoothstep(0.015, 0.3, tB);
  float tChar = smoothstep(0.2, 0.62, tB);
  diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.5, 0.33, 0.18), tScorch);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.022, 0.018, 0.016), tChar);`).replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, 1.0, tScorch);`).replace("#include <metalnessmap_fragment>",`#include <metalnessmap_fragment>
  metalnessFactor *= 1.0 - tScorch;`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
  float tFl = 0.7 + 0.3 * sin(uTime * 14.0 + tN * 31.0);
  float tGlow = smoothstep(0.52, 0.72, tB) * (1.0 - smoothstep(0.77, 0.8, tB));
  float tHot = smoothstep(0.68, 0.79, tB);
  totalEmissiveRadiance += mix(uEdgeLo, uEdgeHi, tHot) * tGlow * (2.0 + 3.5 * tHot) * tFl;
  float tEmb = pow(tFbm(vMapUv * 120.0 + vec2(uTime * 0.25, -uTime * 0.18)), 5.0);
  totalEmissiveRadiance += mix(uEdgeLo, uEdgeHi, 0.12) * tChar * (1.0 - tGlow) * tEmb * 9.0 * step(tRaw, 0.985);
  // Magic papers: strokes, stars or creases light up, and go out as the paper chars
  totalEmissiveRadiance += uGlowColor * texture2D(uGlowMap, vMapUv).r * uGlow * (1.0 - tScorch) * uReveal;
  float tEdge = 1.0 - smoothstep(0.0, 0.05, uReveal * 1.25 - 0.05 - tR);
  totalEmissiveRadiance += vec3(1.0, 0.74, 0.36) * tEdge * 2.4 * step(uReveal, 0.999);`)},s.customProgramCacheKey=()=>"paper-turtle-burn";let a=new _s({depthPacking:Md,map:i.map});return a.onBeforeCompile=o=>{Object.assign(o.uniforms,r),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
${Dd}`).replace("#include <alphatest_fragment>",`#include <alphatest_fragment>
${Nd}`)},a.customProgramCacheKey=()=>"paper-turtle-burn-depth",{mat:s,depth:a,uniforms:r}}var _0=2.4,Gd=.07,y0=14,Ls=.8,yo=class{constructor(e,t,n){this.N=e,this.mask=t,this.height=n,this.burn=new Float32Array(e*e),this.rate=new Float32Array(e*e).map(()=>.7+Math.random()*.6),this.data=new Uint8Array(e*e),this.tex=new Pr(this.data,e,e,fd,Wn),this.tex.magFilter=kt,this.tex.minFilter=kt,this.tex.needsUpdate=!0,this.total=t.reduce((r,s)=>r+s,0),this.cells=[];for(let r=0;r<e*e;r++)t[r]&&this.cells.push(r);this.halo=[];for(let r=0;r<e;r++)for(let s=0;s<e;s++){let a=r*e+s;if(t[a])continue;let o=-1;for(let l=1;l<=2&&o<0;l++)for(let c=-l;c<=l&&o<0;c++)for(let h=-l;h<=l;h++){let p=s+h,u=r+c;if(!(p<0||u<0||p>=e||u>=e)&&t[u*e+p]){o=u*e+p;break}}o>=0&&this.halo.push(a,o)}this.hot=[],this.gone=[],this.reset()}reset(){this.burn.fill(0),this.data.fill(0),this.tex.needsUpdate=!0,this.active=0,this.progress=0,this.lit=!1}uvToCell(e,t){let n=Math.min(this.N-1,Math.max(0,Math.floor(e*this.N)));return Math.min(this.N-1,Math.max(0,Math.floor(t*this.N)))*this.N+n}isGone(e,t){return this.burn[this.uvToCell(e,t)]>=Ls*.92}ignite(e,t,n){let r=this.N,s=e*r,a=t*r,o=n*r,l=0;for(let c=Math.floor(a-o);c<=Math.ceil(a+o);c++)if(!(c<0||c>=r))for(let h=Math.floor(s-o);h<=Math.ceil(s+o);h++){if(h<0||h>=r)continue;let p=h+.5-s,u=c+.5-a;if(p*p+u*u>o*o)continue;let d=c*r+h;this.mask[d]&&this.burn[d]===0&&(this.burn[d]=Gd*(.4+Math.random()*.8),l++)}return l&&(this.lit=!0),l}igniteRemaining(){for(let e of this.cells)this.burn[e]===0&&(this.burn[e]=.001+Math.random()*.2)}step(e){let{N:t,burn:n,mask:r,rate:s,data:a}=this,o=e/_0,l=e*y0,c=l*.5;this.hot.length=0,this.gone.length=0;let h=0,p=0;for(let d of this.cells){let v=n[d];if(v>0&&v<1){let y=v;if(v=Math.min(1,v+o*s[d]),n[d]=v,h++,y>=Gd&&v<.9){let m=d%t,_=(d-m)/t;m>0&&r[d-1]&&n[d-1]===0&&Math.random()<l&&(n[d-1]=1e-4),m<t-1&&r[d+1]&&n[d+1]===0&&Math.random()<l&&(n[d+1]=1e-4),_>0&&r[d-t]&&n[d-t]===0&&Math.random()<l&&(n[d-t]=1e-4),_<t-1&&r[d+t]&&n[d+t]===0&&Math.random()<l&&(n[d+t]=1e-4),m>0&&_>0&&r[d-t-1]&&n[d-t-1]===0&&Math.random()<c&&(n[d-t-1]=1e-4),m<t-1&&_<t-1&&r[d+t+1]&&n[d+t+1]===0&&Math.random()<c&&(n[d+t+1]=1e-4),m>0&&_<t-1&&r[d+t-1]&&n[d+t-1]===0&&Math.random()<c&&(n[d+t-1]=1e-4),m<t-1&&_>0&&r[d-t+1]&&n[d-t+1]===0&&Math.random()<c&&(n[d-t+1]=1e-4)}v>.3&&v<Ls&&this.hot.push(d),y<Ls&&v>=Ls&&this.gone.push(d)}v>=Ls&&p++,a[d]=v*255}let u=this.halo;for(let d=0;d<u.length;d+=2)a[u[d]]=a[u[d+1]];this.tex.needsUpdate=!0,this.active=h,this.progress=p/this.total}cellPosition(e,t){let n=this.N,r=e%n,s=(e-r)/n,a=2*Ze/n;return t.set(-Ze+(r+Math.random())*a,this.height[e]+.01,-Ze+(s+Math.random())*a)}};var Or={uScale:{value:600},uTime:{value:0}},Cn=Or,x0=`
uniform float uScale;
attribute float aSize;
attribute vec4 aColor;
attribute float aSeed;
varying vec4 vColor;
varying float vSeed;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * uScale / -mv.z;
  vColor = aColor;
  vSeed = aSeed;
}`,M0=`
uniform float uShape;
varying vec4 vColor;
varying float vSeed;
void main() {
  vec2 p = gl_PointCoord - 0.5;
  float a;
  if (uShape < 0.5) {
    float d = length(p);
    a = smoothstep(0.5, 0.0, d);
    a *= a;
  } else {
    // ash flake: an irregular, slightly rotated quad
    float c = cos(vSeed * 6.28), s = sin(vSeed * 6.28);
    p = mat2(c, -s, s, c) * p * vec2(1.0, 1.0 + vSeed);
    float d = max(abs(p.x), abs(p.y)) + 0.12 * sin(atan(p.y, p.x) * 5.0 + vSeed * 20.0);
    a = smoothstep(0.42, 0.3, d);
  }
  gl_FragColor = vec4(vColor.rgb, vColor.a * a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,ki=class{constructor(e,t){this.max=e,this.kind=t,this.p=new Float32Array(e*3),this.v=new Float32Array(e*3),this.age=new Float32Array(e).fill(1),this.life=new Float32Array(e).fill(1),this.sz=new Float32Array(e),this.seed=new Float32Array(e).map(()=>Math.random()),this.pal=new Uint8Array(e),this.cursor=0;let n=new Xe;this.aPos=new ze(new Float32Array(e*3),3).setUsage(mo),this.aSize=new ze(new Float32Array(e),1).setUsage(mo),this.aColor=new ze(new Float32Array(e*4),4).setUsage(mo),n.setAttribute("position",this.aPos),n.setAttribute("aSize",this.aSize),n.setAttribute("aColor",this.aColor),n.setAttribute("aSeed",new ze(this.seed,1));let r=new Ot({uniforms:{uScale:Or.uScale,uShape:{value:t.flake?1:0}},vertexShader:x0,fragmentShader:M0,transparent:!0,depthWrite:!1,blending:t.additive?Rn:cd});this.points=new gi(n,r),this.points.frustumCulled=!1,this.points.renderOrder=t.additive?3:2,this.col=[0,0,0,0]}spawn(e,t,n,r,s,a,o,l,c=0){let h=this.cursor;this.cursor=(h+1)%this.max,this.p.set([e,t,n],h*3),this.v.set([r,s,a],h*3),this.age[h]=0,this.life[h]=o,this.sz[h]=l,this.seed[h]=Math.random(),this.pal[h]=c}clear(){this.age.fill(1),this.life.fill(1)}update(e,t){let{p:n,v:r,age:s,life:a,sz:o,seed:l,pal:c,kind:h,col:p}=this,u=this.aPos.array,d=this.aSize.array,v=this.aColor.array,y=Math.exp(-h.drag*e);for(let m=0;m<this.max;m++){if(s[m]>=a[m]){d[m]=0;continue}s[m]+=e;let _=Math.min(1,s[m]/a[m]),f=m*3,g=l[m];r[f+1]+=h.lift*e,r[f]+=Math.sin(t*h.swirl+g*40+n[f+1]*3)*h.turb*e,r[f+2]+=Math.cos(t*h.swirl*.9+g*57+n[f+1]*3)*h.turb*e,r[f]*=y,r[f+1]*=y,r[f+2]*=y,n[f]+=r[f]*e,n[f+1]+=r[f+1]*e,n[f+2]+=r[f+2]*e,u[f]=n[f],u[f+1]=n[f+1],u[f+2]=n[f+2],h.color(_,g,p,t,c[m]),v.set(p,m*4),d[m]=o[m]*h.size(_,g,t)}this.aPos.needsUpdate=!0,this.aSize.needsUpdate=!0,this.aColor.needsUpdate=!0}},St=(i,e,t)=>i+(e-i)*t,Vd=i=>Math.max(0,Math.min(1,i)),Is={flame:{additive:!0,drag:1.2,lift:1.6,turb:1.2,swirl:6,size:i=>(1-i)*(.6+.4*Math.sin(i*Math.PI)),color(i,e,t,n,r){let s=Vd(1-i*3);r===1?(t[0]=1,t[1]=St(.07,.5,s)+e*.04,t[2]=St(.02,.24,s*s)):r===2&&e>.45?(t[0]=St(.3,.88,s),t[1]=St(.45,.93,s),t[2]=1):r===3?(t[0]=1,t[1]=St(.4,.9,s)+e*.04,t[2]=St(.06,.52,s*s)):(t[0]=1,t[1]=St(.18,.78,s)+e*.06,t[2]=St(.02,.38,s*s)),t[3]=(1-i)*(1-i)*.55}},ember:{additive:!0,drag:.6,lift:.35,turb:2.4,swirl:2.2,size:(i,e,t)=>(1-i*.6)*(.7+.3*Math.sin(t*20+e*90)),color(i,e,t,n,r){let s=.7+.3*Math.sin(n*17+e*70);r===1?(t[0]=1,t[1]=St(.32,.08,i),t[2]=St(.12,.03,i)):r===2?(t[0]=St(.78,.4,i),t[1]=St(.9,.62,i),t[2]=1):r===3?(t[0]=1,t[1]=St(.88,.52,i),t[2]=St(.55,.14,i)):(t[0]=1,t[1]=St(.55,.22,i),t[2]=St(.18,.03,i)),t[3]=(1-i)*s}},ash:{flake:!0,drag:.9,lift:.12,turb:.9,swirl:1.1,size:i=>1-i*.35,color(i,e,t){let n=Vd(1-i*6),r=.11+e*.12;t[0]=St(r,.95,n),t[1]=St(r*.96,.32,n),t[2]=St(r*.92,.08,n),t[3]=Math.min(1,i*12)*(1-i)*.9}},smoke:{drag:.5,lift:.25,turb:.35,swirl:.7,size:i=>.4+i*1.4,color(i,e,t){let n=.32+e*.08;t[0]=n,t[1]=n*.95,t[2]=n*.9,t[3]=Math.sin(i*Math.PI)*.06}}},xo=class{constructor(e=380){let t=new Float32Array(e*3),n=new Float32Array(e);for(let a=0;a<e;a++)t.set([(Math.random()-.5)*7,Math.random()*3.4,(Math.random()-.5)*6],a*3),n[a]=Math.random();let r=new Xe;r.setAttribute("position",new ze(t,3)),r.setAttribute("aSeed",new ze(n,1)),this.uniforms={uScale:Or.uScale,uTime:Or.uTime,uColor:{value:new ge(1,.92,.8)},uAlpha:{value:.5}};let s=new Ot({uniforms:this.uniforms,vertexShader:`
        uniform float uScale, uTime;
        attribute float aSeed;
        varying float vA;
        void main() {
          vec3 p = position;
          p.y = mod(p.y + uTime * (0.015 + aSeed * 0.03), 3.4);
          p.x += sin(uTime * 0.13 + aSeed * 30.0) * 0.35;
          p.z += cos(uTime * 0.11 + aSeed * 40.0) * 0.35;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = (0.012 + aSeed * 0.018) * uScale / -mv.z;
          float tw = 0.5 + 0.5 * sin(uTime * (0.6 + aSeed) + aSeed * 50.0);
          // brighter inside the cone of light over the plinth
          float beam = exp(-dot(p.xz, p.xz) * 0.35);
          vA = tw * smoothstep(0.0, 0.4, p.y) * smoothstep(3.4, 2.6, p.y) * (0.25 + beam);
        }`,fragmentShader:`
        uniform vec3 uColor;
        uniform float uAlpha;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float a = smoothstep(0.5, 0.0, d);
          gl_FragColor = vec4(uColor, a * a * vA * uAlpha);
        }`,transparent:!0,depthWrite:!1,blending:Rn});this.points=new gi(r,s),this.points.frustumCulled=!1}},Mo=class{constructor(e,t){let n=e.length/3,r=new Float32Array(n*3),s=new Float32Array(n),a=new Float32Array(n),o=new Float32Array(n);for(let h=0;h<n;h++){let p=e[h*3],u=e[h*3+2];r.set([p+(Math.random()-.5)*.12,-t+.01,u+(Math.random()-.5)*.12],h*3),s[h]=Math.min(.45,Math.hypot(p,u)*.18+Math.random()*.18),a[h]=Math.random(),o[h]=.009+Math.pow(Math.random(),7)*.04}let l=new Xe;l.setAttribute("position",new ze(e,3)),l.setAttribute("aStart",new ze(r,3)),l.setAttribute("aDelay",new ze(s,1)),l.setAttribute("aSeed",new ze(a,1)),l.setAttribute("aSize",new ze(o,1)),this.uniforms={uScale:Or.uScale,uTime:Or.uTime,uProgress:{value:0},uAlpha:{value:0}};let c=new Ot({uniforms:this.uniforms,vertexShader:`
        uniform float uScale, uTime, uProgress;
        attribute vec3 aStart;
        attribute float aDelay, aSeed, aSize;
        varying float vA;
        varying vec3 vC;
        void main() {
          float t = smoothstep(aDelay, aDelay + 0.55, uProgress);
          float s = sin(t * 3.14159);
          vec3 p = mix(aStart, position, t);
          p.x += sin(aSeed * 40.0 + uTime * 1.3) * 0.32 * s;
          p.z += cos(aSeed * 53.0 + uTime * 1.1) * 0.32 * s;
          p.y += s * 0.45 * aSeed;
          p += 0.006 * t * vec3(sin(uTime * 2.0 + aSeed * 90.0), sin(uTime * 1.7 + aSeed * 70.0), cos(uTime * 2.3 + aSeed * 50.0));
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * mv;
          float tw = 0.5 + 0.5 * sin(uTime * (1.2 + aSeed * 3.0) + aSeed * 100.0);
          float band = (position.x + position.z) * 0.7 - (mod(uTime * 0.45, 5.0) - 2.5);
          float sweep = exp(-band * band * 18.0) * t;
          gl_PointSize = aSize * uScale / -mv.z * (0.7 + 0.5 * tw + sweep * 1.4);
          vA = smoothstep(aDelay - 0.08, aDelay + 0.05, uProgress) * (0.3 + 0.5 * tw);
          vC = mix(vec3(1.0, 0.56, 0.2), vec3(1.0, 0.86, 0.62), tw * 0.7 + sweep);
        }`,fragmentShader:`
        uniform float uAlpha;
        varying float vA;
        varying vec3 vC;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          float core = smoothstep(0.5, 0.0, d);
          float a = core * core;
          gl_FragColor = vec4(vC * (1.0 + core * 1.5), a * vA * uAlpha);
        }`,transparent:!0,depthWrite:!1,blending:Rn});this.points=new gi(l,c),this.points.frustumCulled=!1,this.points.renderOrder=4}};var Fr='"Noto Serif TC", "Songti TC", "PMingLiU", serif',Us="\u3007\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D";function Wd(i){if(i<=10)return i===10?"\u5341":Us[i];if(i<20)return"\u5341"+Us[i-10];let e=Math.floor(i/10),t=i%10;return Us[e]+"\u5341"+(t?Us[t]:"")}function Zn(i){let[e,t,n]=i.split("-").map(Number);return`${String(e).split("").map(r=>Us[+r]).join("")}\u5E74${Wd(t)}\u6708${Wd(n)}\u65E5`}function So(i=240,e="\u6240\u9858\u7686\u6210"){let t=document.createElement("canvas");t.width=t.height=i;let n=t.getContext("2d"),r=i*.04,s=i*.05;n.fillStyle="#a8301c",n.beginPath(),n.roundRect(r,r,i-r*2,i-r*2,s),n.fill(),n.globalCompositeOperation="destination-out",n.strokeStyle="#000",n.lineWidth=i*.028,n.beginPath(),n.roundRect(r+i*.06,r+i*.06,i-r*2-i*.12,i-r*2-i*.12,s*.6),n.stroke(),n.font=`600 ${i*.34}px ${Fr}`,n.textAlign="center",n.textBaseline="middle",n.fillStyle="#000";let a=(i-r*2-i*.16)/2,o=r+i*.08,l=[...e];[[l[0],1,0],[l[1],1,1],[l[2],0,0],[l[3],0,1]].forEach(([c,h,p])=>{n.fillText(c,o+a*(h+.5),o+a*(p+.53))});for(let c=0;c<i*3;c++){let h=Math.random()*i,p=Math.random()*i;n.globalAlpha=Math.random()*.6,n.beginPath(),n.arc(h,p,Math.random()*i*.008,0,Math.PI*2),n.fill()}return n.globalAlpha=1,n.globalCompositeOperation="source-over",t}function Zc(i,e,t,n,r){let s=[...e],a=s.map(c=>i.measureText(c).width),o=a.reduce((c,h)=>c+h,0)+r*(s.length-1),l=t-o/2;i.textAlign="left",s.forEach((c,h)=>{i.fillText(c,l,n),l+=a[h]+r})}function S0(i,e,t,n){let r=[],s="";for(let a of e){let o=s+a;[...o].reduce((c,h)=>c+i.measureText(h).width,0)+n*([...o].length-1)>t&&s?(r.push(s),s=a):s=o}return s&&r.push(s),r}function Xd(i,e,t){let n=i.createLinearGradient(e,0,t,0);return n.addColorStop(0,"#8a6a32"),n.addColorStop(.3,"#e8cf92"),n.addColorStop(.5,"#fff1c8"),n.addColorStop(.7,"#d6b06a"),n.addColorStop(1,"#8a6a32"),n}async function jd({art:i,wish:e,place:t,date:n,seal:r}){await document.fonts.load(`300 60px ${Fr}`,e+t+n),await document.fonts.load(`400 24px ${Fr}`,"\u7D19\u9F9C\u7948\u798F"+t+n);let s=1080,a=1350,o=document.createElement("canvas");o.width=s,o.height=a;let l=o.getContext("2d");l.fillStyle="#080706",l.fillRect(0,0,s,a);let c=l.createRadialGradient(s/2,470,0,s/2,470,620);c.addColorStop(0,"rgba(150,98,38,0.28)"),c.addColorStop(1,"rgba(0,0,0,0)"),l.fillStyle=c,l.fillRect(0,0,s,a),l.globalCompositeOperation="screen",l.drawImage(i,40,-10,1e3,1e3),l.globalCompositeOperation="source-over";let h=l.createLinearGradient(0,760,0,960);h.addColorStop(0,"rgba(8,7,6,0)"),h.addColorStop(1,"rgba(8,7,6,1)"),l.fillStyle=h,l.fillRect(0,760,s,240);let p=l.getImageData(0,0,s,a);for(let _=0;_<p.data.length;_+=4){let f=(Math.random()-.5)*7;p.data[_]+=f,p.data[_+1]+=f,p.data[_+2]+=f}l.putImageData(p,0,0),l.strokeStyle=Xd(l,0,s),l.globalAlpha=.55,l.lineWidth=1.5,l.strokeRect(36,36,s-72,a-72),l.globalAlpha=.3,l.lineWidth=1,l.strokeRect(46,46,s-92,a-92),l.globalAlpha=1,l.textBaseline="alphabetic",l.font=`400 20px ${Fr}`,l.fillStyle="rgba(214,180,112,0.7)",Zc(l,"\u7D19\u9F9C\u7948\u798F",s/2,112,12),l.font=`300 58px ${Fr}`;let u=8,d=S0(l,e,800,u).slice(0,3),v=88,y=1010-(d.length-1)*v/2,m=l.createLinearGradient(0,y-60,0,y+v*d.length);return m.addColorStop(0,"#f8eed8"),m.addColorStop(1,"#d9b877"),l.fillStyle=m,d.forEach((_,f)=>Zc(l,_,s/2,y+f*v,u)),y+=(d.length-1)*v,l.fillStyle=Xd(l,s/2-60,s/2+60),l.fillRect(s/2-60,y+58,120,1),l.font=`400 22px ${Fr}`,l.fillStyle="rgba(214,180,112,0.92)",Zc(l,`${t}\u3000${n}`,s/2,y+118,8),l.drawImage(r,s-46-30-92,a-46-30-92,92,92),o}var bo=.42,b0=`
  uniform float uScale, uTime, uIntro, uSel, uSelT, uMinPx, uFar;
  attribute vec3 aCenter;
  attribute vec4 aTurtle; // heading, seed, index, order (0 newest \u2192 1 oldest)
  attribute float aSeed, aSize;
  varying float vA;
  varying vec3 vC;

  vec3 drift(vec3 c, float s, float t) {
    return c + vec3(sin(t * 0.13 + s * 20.0) * 0.22, sin(t * 0.21 + s * 31.0) * 0.14, cos(t * 0.11 + s * 17.0) * 0.22);
  }

  void main() {
    float s = aTurtle.y;
    float yaw = aTurtle.x + sin(uTime * 0.07 + s * 9.0) * 0.3;
    float pitch = sin(s * 47.0) * 0.22 + sin(uTime * 0.5 + s * 13.0) * 0.05;
    float cy = cos(yaw), sy = sin(yaw), cp = cos(pitch), sp = sin(pitch);
    vec3 l = position;
    l = vec3(l.x, l.y * cp - l.z * sp, l.y * sp + l.z * cp);
    l = vec3(l.x * cy + l.z * sy, l.y, -l.x * sy + l.z * cy);

    float appear = smoothstep(aTurtle.w * 0.6, aTurtle.w * 0.6 + 0.4, uIntro);
    vec3 p = drift(aCenter, s, uTime) + l;
    p.y -= (1.0 - appear) * 0.35;
    p += 0.004 * vec3(sin(uTime * 2.0 + aSeed * 90.0), sin(uTime * 1.7 + aSeed * 70.0), cos(uTime * 2.3 + aSeed * 50.0));

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;

    float sel = 1.0 - step(0.5, abs(aTurtle.z - uSel));
    float tw = 0.5 + 0.5 * sin(uTime * (1.2 + aSeed * 3.0) + aSeed * 100.0);
    float band = (l.x + l.z) * 1.6 - (mod(uTime * 0.35 + s * 7.0, 6.0) - 3.0);
    float sweep = exp(-band * band * 6.0);
    gl_PointSize = max(uMinPx, aSize * uScale / -mv.z * (0.7 + 0.5 * tw + sweep)) * (1.0 + sel * uSelT * 0.35);

    float depth = clamp(1.35 - -mv.z / uFar, 0.3, 1.0);
    float dim = 1.0 - uSelT * 0.55 * (1.0 - sel);
    vA = appear * (0.45 + 0.65 * tw) * depth * dim * (1.0 + sel * uSelT * 0.5);
    vC = mix(vec3(1.0, 0.52, 0.16), vec3(1.0, 0.84, 0.56), tw * 0.5 + sweep * 0.5 + sel * uSelT * 0.45);
  }`,E0=`
  uniform float uAlpha;
  varying float vA;
  varying vec3 vC;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vC * (1.0 + core * 1.5), core * core * vA * uAlpha);
  }`;function qd(i,e,t,n,r,s){return i.set(e+Math.sin(s*.13+r*20)*.22,t+Math.sin(s*.21+r*31)*.14,n+Math.cos(s*.11+r*17)*.22)}var Eo=class{constructor(e,t,n){let r=Math.max(36,Math.min(e.length/3,Math.floor(n/t))),s=Math.min(4.5,Math.max(1.35,Math.sqrt(4200/r))),a=r*t,o=new Float32Array(a*3),l=new Float32Array(a*3),c=new Float32Array(a*4),h=new Float32Array(a),p=new Float32Array(a);this.radius=t===1?0:1.05*Math.cbrt(t)+.5,this.count=t,this.centers=new Float32Array(t*3),this.seeds=new Float32Array(t);for(let v=0;v<t;v++){let y=t===1?0:this.radius*Math.cbrt((v+.5)/t),m=1-2*(v+.5)/t,_=Math.sqrt(Math.max(0,1-m*m)),f=v*2.39996;this.centers.set([Math.cos(f)*_*y,m*y*.5,Math.sin(f)*_*y],v*3),this.seeds[v]=Math.random()}let u=0;for(let v=0;v<t;v++){let y=Math.random()*Math.PI*2,m=t===1?0:v/(t-1),_=Math.floor(Math.random()*(e.length/3));for(let f=0;f<r;f++,u++){let g=(_+f)%(e.length/3)*3;o.set([e[g]*bo,e[g+1]*bo,e[g+2]*bo],u*3),l.set(this.centers.subarray(v*3,v*3+3),u*3),c.set([y,this.seeds[v],v,m],u*4),h[u]=Math.random(),p[u]=(.009+Math.pow(Math.random(),7)*.04)*bo*s}}let d=new Xe;d.setAttribute("position",new ze(o,3)),d.setAttribute("aCenter",new ze(l,3)),d.setAttribute("aTurtle",new ze(c,4)),d.setAttribute("aSeed",new ze(h,1)),d.setAttribute("aSize",new ze(p,1)),this.uniforms={uScale:Cn.uScale,uTime:Cn.uTime,uIntro:{value:0},uAlpha:{value:0},uSel:{value:-1},uSelT:{value:0},uMinPx:{value:1.4},uFar:{value:10}},this.points=new gi(d,new Ot({uniforms:this.uniforms,vertexShader:b0,fragmentShader:E0,transparent:!0,depthWrite:!1,blending:Rn})),this.points.frustumCulled=!1,this.points.renderOrder=4}dispose(){this.points.removeFromParent(),this.points.geometry.dispose(),this.points.material.dispose()}};function vi(i){let e=i>>>0;return()=>(e=e*1664525+1013904223>>>0,e/4294967296)}function pn(i){let e=document.createElement("canvas");return e.width=e.height=i,[e,e.getContext("2d")]}function To(i,e){let t=new An(i);return t.flipY=!1,t.anisotropy=8,e&&(t.colorSpace=$e),t}var zr=i=>e=>(e+Ze)/(2*Ze)*i,Jc=$e,Br=(i,e)=>{let t={};return i.getRGB(t,Jc),`rgba(${t.r*255|0},${t.g*255|0},${t.b*255|0},${e})`};function kr(i,e,t,n,{drift:r=.08,blotches:s=260,fibres:a=5e3,fibre:o=.06,long:l=10}={}){let c=new ge(t),h={};c.getHSL(h,Jc),i.fillStyle=t,i.fillRect(0,0,e,e);for(let p=0;p<s;p++){let u=n()*e,d=n()*e,v=e*(.04+n()*.16),y=i.createRadialGradient(u,d,0,u,d,v),m=Math.min(.95,Math.max(.03,h.l+(n()-.5)*r)),_=new ge().setHSL(h.h,h.s*(.9+n()*.15),m,Jc);y.addColorStop(0,Br(_,.35)),y.addColorStop(1,Br(_,0)),i.fillStyle=y,i.fillRect(u-v,d-v,v*2,v*2)}i.lineCap="round";for(let p=0;p<a;p++){let u=n()*e,d=n()*e,v=n()*Math.PI,y=2+n()*l;i.strokeStyle=n()>.5?`rgba(255,255,255,${o*(.5+n())})`:`rgba(0,0,0,${o*(.5+n())})`,i.lineWidth=.4+n()*.7,i.beginPath(),i.moveTo(u,d),i.lineTo(u+Math.cos(v)*y,d+Math.sin(v)*y),i.stroke()}}function Hr(i,e,t=3e3,n=.14){let[r,s]=pn(i);s.fillStyle="#808080",s.fillRect(0,0,i,i),s.lineCap="round";for(let a=0;a<t;a++){let o=e()*i,l=e()*i,c=e()*Math.PI,h=2+e()*10;s.strokeStyle=e()>.5?`rgba(255,255,255,${n})`:`rgba(0,0,0,${n})`,s.lineWidth=.5+e()*.7,s.beginPath(),s.moveTo(o,l),s.lineTo(o+Math.cos(c)*h,l+Math.sin(c)*h),s.stroke()}return[r,s]}function Hi(i,e,t){let[n,r]=pn(i);return r.fillStyle=`rgb(255,${e*255|0},${t*255|0})`,r.fillRect(0,0,i,i),[n,r]}var $n=(i,e)=>`rgb(255,${i*255|0},${e*255|0})`;function Gi(i){let[e,t]=pn(i);return t.fillStyle="#000",t.fillRect(0,0,i,i),[e,t]}var Vi=(i,e,t,n)=>({map:To(i,!0),orm:To(e,!1),bump:To(t,!1),glow:n?To(n,!1):null});function T0(i,e,t,{dry:n=.35,taperIn:r=.1}={}){let s=[0];for(let h=1;h<i.length;h++)s.push(s[h-1]+Math.hypot(i[h][0]-i[h-1][0],i[h][1]-i[h-1][1]));let a=s[s.length-1],o=[];if(!a)return o;let l=Math.max(.6,e*.22),c=1;for(let h=0;h<=a;h+=l){for(;c<i.length-1&&s[c]<h;)c++;let p=(h-s[c-1])/(s[c]-s[c-1]||1),u=i[c-1][0]+(i[c][0]-i[c-1][0])*p,d=i[c-1][1]+(i[c][1]-i[c-1][1])*p,v=h/a,y=(.55+.45*Math.min(1,v/r))*(1-Math.max(0,(v-.72)/.28)*.6),m=Math.max(0,(v-(1-n))/n);if(!(t()<m*.55)&&(o.push([u+(t()-.5)*e*.12,d+(t()-.5)*e*.12,e*y*(.92+t()*.16),.9-m*.45]),m>0&&t()<.5)){let _=(t()-.5)*e*1.6;o.push([u+_,d+_*.3,e*.18,.5*(1-m)])}}return o}function wo(i,e,t,n=1){i.fillStyle=t;for(let[r,s,a,o]of e)i.globalAlpha=o,i.beginPath(),i.arc(r*n,s*n,a*n,0,Math.PI*2),i.fill();i.globalAlpha=1}function Jn(i,e,t=60){let n=[];for(let r=0;r<=t;r++){let[s,a]=e(r/t);n.push([i(s),i(a)])}return n}function w0(i){let e=vi(1031),t=zr(i),[n,r]=pn(i);kr(r,i,"#d8ad3c",e,{drift:.1,blotches:320,fibres:9e3,fibre:.07,long:14});for(let _=0;_<1400;_++)r.fillStyle=`rgba(120,80,20,${.08+e()*.2})`,r.fillRect(e()*i,e()*i,.6+e()*1.8,.6+e()*1.8);let s=i/1024,a=[],o=(_,f,g)=>a.push(T0(_,f*1.45*s,e,g));for(let _=0;_<3;_++){let f=-1.02+_*.085,g=.2-_*.035;o(Jn(t,x=>[-g+2*g*x,f+Math.sin(x*Math.PI)*-.018]),9,{dry:.3})}o(Jn(t,_=>_<.8?[-.3+.75*_,-.7-.02*_]:[.3-(_-.8)*.3,-.716+(_-.8)*.6]),10),o(Jn(t,_=>[.055*Math.sin(_*13)*(1-_*.5),-.6+_*1.62],140),13,{dry:.25,taperIn:.04}),o(Jn(t,_=>{let f=-Math.PI/2+_*Math.PI*2*2.3,g=.22*(1-_*.78);return[Math.cos(f)*g*1.1,-.12+Math.sin(f)*g]},160),8,{dry:.4});for(let[_,f]of[[.24,.42],[.44,.34]])o(Jn(t,g=>{if(g<.85)return[-f+2*f*(g/.85),_+Math.sin(g/.85*Math.PI)*-.04];let x=(g-.85)/.15*Math.PI*1.4;return[f+Math.sin(x)*.05,_-(1-Math.cos(x))*.05]},90),9);for(let _ of[-1,1])for(let f=0;f<4;f++){let g=_*(.3+f%2*.06),x=-.42+f*.13;o(Jn(t,b=>[g+_*b*.05,x+b*.06],8),7,{dry:.6,taperIn:.3})}for(let[_,f,g]of[[-.46,.02,.04],[.46,.02,.04],[0,.66,.05],[0,-.86,.03]])o(Jn(t,x=>[_+Math.cos(x*Math.PI*2.15)*g,f+Math.sin(x*Math.PI*2.15)*g],40),5,{dry:.2});for(let _ of[-1,1])o(Jn(t,f=>[_*(.62+f*.5),.5+f*.18-Math.sin(f*Math.PI)*.06],30),8),o(Jn(t,f=>[_*(.6+f*.32),-.36-f*.3],24),7,{dry:.5});let l="#b0261a";for(let _ of a)wo(r,_,l);let c=(_,f,g,x=1)=>{let b=t(.29)*x,M=t(.38)*x,S=(t(.5)-t(.29))*x,I=vi(77);_.fillStyle=f,_.beginPath();let U=[[0,0],[1,0],[1,1],[0,1]];if(U.forEach(([L,F],C)=>{for(let B=0;B<6;B++){let[k,ie]=U[(C+1)%4],le=B/6,K=b+(L+(k-L)*le)*S+(I()-.5)*S*.03,j=M+(F+(ie-F)*le)*S+(I()-.5)*S*.03;C===0&&B===0?_.moveTo(K,j):_.lineTo(K,j)}}),_.closePath(),_.fill(),!!g){_.strokeStyle=g,_.lineCap="square",_.lineWidth=S*.045,_.strokeRect(b+S*.1,M+S*.1,S*.8,S*.8),_.lineWidth=S*.055;for(let L=0;L<4;L++){let F=b+S*(.18+L%2*.34),C=M+S*(.18+Math.floor(L/2)*.34),B=S*.3;for(let k=0;k<4;k++){let ie=I()>.45,le=.1+I()*.8,K=I()*.4,j=K+.35+I()*.25;_.beginPath(),ie?(_.moveTo(F+K*B,C+le*B),_.lineTo(F+Math.min(1,j)*B,C+le*B)):(_.moveTo(F+le*B,C+K*B),_.lineTo(F+le*B,C+Math.min(1,j)*B)),_.stroke()}}}};c(r,"rgba(176,34,22,0.92)","#d4a93e");let[h,p]=Hi(i,.95,0);for(let _ of a)wo(p,_,$n(.62,0));c(p,$n(.7,0),null);let[u,d]=Hr(i,e,6e3,.2);for(let _ of a)wo(d,_,"rgba(150,150,150,0.5)");let v=i/2,[y,m]=Gi(v);for(let _ of a)wo(m,_,"#fff",.5);return c(m,"#fff",null,.5),Vi(n,h,u,y)}var Ao=[[-.42,-.3],[-.2,-.36],[-.02,-.26],[.13,-.12],[.16,.12],[.44,.17],[.47,-.06]];function A0(i){let e=vi(4242),t=zr(i),n=i/1024,[r,s]=pn(i);kr(s,i,"#141b31",e,{drift:.05,blotches:300,fibres:4e3,fibre:.05});for(let f=0;f<160;f++){let g=e(),x=g*i,b=i*(.25+g*.5)+(e()-.5)*i*.18,M=i*(.02+e()*.06),S=s.createRadialGradient(x,b,0,x,b,M);S.addColorStop(0,"rgba(120,140,200,0.07)"),S.addColorStop(1,"rgba(120,140,200,0)"),s.fillStyle=S,s.fillRect(x-M,b-M,M*2,M*2)}let a=[];for(let f=0;f<1500;f++)a.push([e()*i,e()*i,(.4+Math.pow(e(),4)*1.6)*n,.12+e()*.5]);for(let[f,g,x,b]of a)s.fillStyle=e()>.8?`rgba(240,215,150,${b})`:`rgba(210,222,255,${b})`,s.beginPath(),s.arc(f,g,x,0,Math.PI*2),s.fill();let o=t(0),l=t(-.04),c=t(.66)-t(0),h=[];for(let[f,g,x]of[[-.95,.62,4],[.98,.6,3],[0,1.1,3],[-.72,-.62,3],[.72,-.6,4],[0,-.92,3]]){let b=[],M=f,S=g;for(let I=0;I<x;I++)b.push([M,S]),M+=(e()-.5)*.22,S+=(e()-.5)*.22;h.push(b)}let p=(f,g,x,b,M)=>{let S=L=>L*b;f.strokeStyle=g,f.lineWidth=S(2.4*n);for(let L of[c,c*.93])f.beginPath(),f.ellipse(S(o),S(l),S(L),S(L*1.12),0,0,Math.PI*2),f.stroke();for(let L=0;L<28;L++){let F=L/28*Math.PI*2,C=c*.93,B=L%7===0?c*1.06:c;f.beginPath(),f.moveTo(S(o+Math.cos(F)*C),S(l+Math.sin(F)*C*1.12)),f.lineTo(S(o+Math.cos(F)*B),S(l+Math.sin(F)*B*1.12)),f.stroke()}f.lineWidth=S(1.6*n),f.beginPath(),f.ellipse(S(o),S(l),S(c*.24),S(c*.27),0,0,Math.PI*2),f.stroke();let I=(L,F)=>{f.lineWidth=S(F*n),f.beginPath(),L.forEach(([C,B],k)=>k?f.lineTo(S(t(C)),S(t(B))):f.moveTo(S(t(C)),S(t(B)))),f.stroke()};I(Ao,2.2),I([Ao[3],Ao[6]],2.2),h.forEach(L=>I(L,1.6));let U=(L,F,C,B)=>{if(f.fillStyle=x,f.beginPath(),f.arc(S(t(L)),S(t(F)),S(C*n),0,Math.PI*2),f.fill(),!!B){f.lineWidth=S(1.1*n),f.strokeStyle=x;for(let[k,ie]of[[1,0],[0,1]])f.beginPath(),f.moveTo(S(t(L)-k*C*3.2*n),S(t(F)-ie*C*3.2*n)),f.lineTo(S(t(L)+k*C*3.2*n),S(t(F)+ie*C*3.2*n)),f.stroke();f.strokeStyle=g}};Ao.forEach(([L,F])=>U(L,F,M?8:6,!0)),h.forEach(L=>L.forEach(([F,C])=>U(F,C,M?5.5:4,!1)))};p(s,"rgba(232,200,126,0.95)","#f8e2a4",1,!1),s.strokeStyle="rgba(222,190,118,0.55)",s.lineWidth=1*n,s.beginPath(),s.ellipse(o,l,t(.76)-t(0),t(.88)-t(0),0,0,Math.PI*2),s.stroke();let[u,d]=Hi(i,.85,0);p(d,$n(.32,1),$n(.28,1),1,!1);let[v]=Hr(i,e,2400,.1),y=i/2,[m,_]=Gi(y);for(let[f,g,x,b]of a)b<.4||(_.fillStyle=`rgba(255,255,255,${b*.6})`,_.beginPath(),_.arc(f*.5,g*.5,x*.5+.4,0,Math.PI*2),_.fill());return p(_,"rgba(255,255,255,0.35)","#fff",.5,!0),Vi(r,u,v,m)}function R0(i){let e=vi(9001),t=i/1024,[n,r]=pn(i);kr(r,i,"#7a1715",e,{drift:.06,blotches:280,fibres:5e3,fibre:.05});let s=[];for(let m=0;m<700;m++){let f=(1.2+Math.pow(e(),3.6)*28)*t,g=4+Math.floor(e()*5),x=e()*Math.PI*2,b=[];for(let M=0;M<g;M++){let S=x+M/g*Math.PI*2+(e()-.5)*.7,I=f*(.45+e()*.65);b.push([Math.cos(S)*I,Math.sin(S)*I])}s.push({x:e()*i,y:e()*i,pts:b,tone:e(),rough:.18+e()*.35,alpha:.7+e()*.3})}let a=(m,_,f)=>{m.beginPath(),_.pts.forEach(([g,x],b)=>b?m.lineTo((_.x+g)*f,(_.y+x)*f):m.moveTo((_.x+g)*f,(_.y+x)*f)),m.closePath()},o=new ge("#a87a2c"),l=new ge("#f6e1a0");for(let m of s)a(r,m,1),r.fillStyle=Br(o.clone().lerp(l,m.tone),m.alpha),r.fill(),r.strokeStyle=`rgba(255,244,205,${.25*m.alpha})`,r.lineWidth=.6*t,r.stroke();for(let m=0;m<2600;m++)r.fillStyle=`rgba(240,210,140,${.25+e()*.5})`,r.fillRect(e()*i,e()*i,(.5+e())*t,(.5+e())*t);let[c,h]=Hi(i,.88,0);for(let m of s)a(h,m,1),h.fillStyle=$n(m.rough+.12,.82),h.fill();let[p,u]=Hr(i,e,3e3,.12);for(let m of s)a(u,m,1),u.fillStyle="rgba(170,170,170,0.6)",u.fill();let d=i/2,[v,y]=Gi(d);for(let m of s)a(y,m,.5),y.fillStyle=`rgba(255,255,255,${.4+m.tone*.5})`,y.fill();return Vi(n,c,p,v)}function C0(){let i=(e,t,n,r,s,a)=>{let o=[];for(let l=0;l<=70;l++){let c=l/70,h=a+s*c*r*Math.PI*2,p=n*(1-.78*c);o.push([e+Math.cos(h)*p,t+Math.sin(h)*p])}return o};return[i(0,0,.9,1.3,1,Math.PI*.9),i(-1.15,.38,.55,1.15,-1,Math.PI*.1),i(1.15,.38,.55,1.15,1,Math.PI*.9),Array.from({length:61},(e,t)=>{let n=t/60;return[-1.75+n*4.6,.95+Math.sin(n*Math.PI*1.5)*.08-n*n*.35]})]}function P0(i){let e=vi(2718),t=zr(i),n=i/1024,[r,s]=pn(i);kr(s,i,"#b5301e",e,{drift:.07,blotches:280,fibres:5e3,fibre:.05});let a=C0(),o=[],l=.56;for(let _=-4;_<=4;_++)for(let f=-4;f<=4;f++){let g=f*l+(_%2?l/2:0)+(e()-.5)*.08,x=_*l*.82+(e()-.5)*.06;if(Math.abs(g)>Ze+.2||Math.abs(x)>Ze+.2)continue;let b=.065+e()*.025,M=e()>.5?-1:1,S=(e()-.5)*.3;o.push(a.map(I=>I.map(([U,L])=>{let F=U*M;return[t(g+(F*Math.cos(S)-L*Math.sin(S))*b),t(x+(F*Math.sin(S)+L*Math.cos(S))*b)]})))}let c=(_,f,g,x)=>{_.strokeStyle=f,_.lineWidth=g*n*x,_.lineCap="round",_.lineJoin="round";for(let b of o)for(let M of b)_.beginPath(),M.forEach(([S,I],U)=>U?_.lineTo(S*x,I*x):_.moveTo(S*x,I*x)),_.stroke()};c(s,"rgba(120,20,10,0.35)",7,1),c(s,"rgba(232,198,124,0.78)",3.6,1);let[h,p]=Hi(i,.9,0);c(p,$n(.38,.85),4,1);let[u,d]=Hr(i,e,3e3,.12);c(d,"rgba(200,200,200,0.55)",4.5,1);let v=i/2,[y,m]=Gi(v);return c(m,"rgba(255,255,255,0.9)",4,.5),Vi(r,h,u,y)}function L0(i){let{height:t}=_o(i,160),n=2*Ze/160,r=o=>`${o.x.toFixed(3)},${o.z.toFixed(3)},${o.y.toFixed(3)}`,s=new Map;for(let o of i){let l=new A().subVectors(o[1],o[0]).cross(new A().subVectors(o[2],o[0])).normalize();if(!(Math.abs(l.y)<.05)){l.y<0&&l.negate();for(let c=0;c<3;c++){let h=o[c],p=o[(c+1)%3],u=[r(h),r(p)].sort().join("|");s.has(u)||s.set(u,{p:h,q:p,normals:[]}),s.get(u).normals.push(l)}}}let a=[];for(let{p:o,q:l,normals:c}of s.values()){if(!(c.length===1||c[0].dot(c[1])<.998))continue;let p=(o.x+l.x)/2,u=(o.z+l.z)/2,d=Math.min(159,Math.max(0,Math.floor((p+Ze)/n))),v=Math.min(159,Math.max(0,Math.floor((u+Ze)/n)));(o.y+l.y)/2<t[v*160+d]-.03||a.push([o.x,o.z,l.x,l.z])}return a}function I0(i,e){let t=vi(5150),n=zr(i),r=i/1024,[s,a]=pn(i);kr(a,i,"#141110",t,{drift:.04,blotches:200,fibres:4e3,fibre:.04});for(let m=0;m<70;m++){let _=t()*i,f=t()*i,g=i*(.05+t()*.18),x=a.createRadialGradient(_,f,g*.2,_,f,g);x.addColorStop(0,t()>.5?"rgba(52,44,38,0.22)":"rgba(4,3,3,0.3)"),x.addColorStop(.92,"rgba(70,60,50,0.06)"),x.addColorStop(1,"rgba(0,0,0,0)"),a.fillStyle=x,a.fillRect(_-g,f-g,g*2,g*2)}for(let m=0;m<500;m++)a.fillStyle=`rgba(210,170,90,${.15+t()*.4})`,a.fillRect(t()*i,t()*i,(.5+t()*1.2)*r,(.5+t()*1.2)*r);let o=L0(e),l=(m,_,f,g)=>{m.strokeStyle=_,m.lineWidth=f*r*g,m.lineCap="round";for(let[x,b,M,S]of o)m.beginPath(),m.moveTo(n(x)*g,n(b)*g),m.lineTo(n(M)*g,n(S)*g),m.stroke()};l(a,"rgba(200,150,60,0.18)",14,1),l(a,"rgba(214,170,84,0.45)",6,1),l(a,"rgba(246,220,150,0.95)",2,1);let[c,h]=Hi(i,.82,0);l(h,$n(.3,1),5,1);let[p,u]=Hr(i,t,2400,.1),d=i/2,[v,y]=Gi(d);return l(y,"rgba(255,255,255,0.25)",16,.5),l(y,"rgba(255,255,255,0.9)",4,.5),Vi(s,c,p,v)}function U0(i){let e=vi(808),t=zr(i),n=i/1024,[r,s]=pn(i);kr(s,i,"#ebe0c8",e,{drift:.05,blotches:240,fibres:3e3,fibre:.05}),s.lineCap="round";for(let f=0;f<900;f++){let g=e()*i,x=e()*i,b=e()*Math.PI*2,M=(14+e()*40)*n;s.strokeStyle=`rgba(255,252,240,${.18+e()*.25})`,s.lineWidth=(.5+e()*.8)*n,s.beginPath(),s.moveTo(g,x),s.quadraticCurveTo(g+Math.cos(b+.5)*M*.5,x+Math.sin(b+.5)*M*.5,g+Math.cos(b)*M,x+Math.sin(b)*M),s.stroke()}let a=0,o=.42,l=[];for(let[f,g,x]of[[0,.62,.17],[.42,.56,.16],[-.42,.56,.16],[.85,.46,.15],[-.85,.46,.15],[1.28,.34,.13],[-1.28,.34,.13]])l.push({ang:f,len:g*1.4,wid:x*1.4});let c=(f,g,x)=>{let b=-Math.PI/2+g.ang,M=Math.cos(b),S=Math.sin(b),I=-S,U=M,L=(z,Y)=>[t(a+M*z+I*Y)*x,t(o+S*z+U*Y)*x],[F,C]=L(0,0),[B,k]=L(g.len,0),[ie,le]=L(g.len*.45,g.wid),[K,j]=L(g.len*.45,-g.wid),[J,H]=L(g.len*.88,g.wid*.45),[Z,ce]=L(g.len*.88,-g.wid*.45);f.beginPath(),f.moveTo(F,C),f.bezierCurveTo(ie,le,J,H,B,k),f.bezierCurveTo(Z,ce,K,j,F,C);let[E,w]=L(g.len*.8,0);f.moveTo(F,C),f.lineTo(E,w)},h=(f,g)=>{for(let x=0;x<4;x++)f.beginPath(),f.ellipse(t(0)*g,t(o+.08)*g,(t(.42+x*.22)-t(0))*g,(t(.09+x*.05)-t(0))*g,0,.08*Math.PI,.92*Math.PI),f.stroke()},p=(f,g,x,b,M)=>{f.lineWidth=b*n*M,f.lineJoin="round",f.lineCap="round";for(let S of[...l].reverse())c(f,S,M),x&&(f.fillStyle=x,f.fill()),f.strokeStyle=g,f.stroke();f.strokeStyle=g,h(f,M)};p(s,"rgba(178,106,98,0.5)","rgba(236,176,168,0.22)",3,1);let[u]=Hi(i,.92,0),[d,v]=Hr(i,e,3200,.1);p(v,"rgba(210,210,210,0.6)","rgba(150,150,150,0.25)",3,1);let y=i/2,[m,_]=Gi(y);return p(_,"rgba(255,255,255,0.9)","rgba(255,255,255,0.12)",3,.5),Vi(r,u,d,m)}function D0(i){let e=vi(888),t=zr(i),n=i/1024,[r,s]=pn(i),[a,o]=Hi(i,.35,1),l=9,c=i/l,h=new ge("#a8741f"),p=new ge("#e8c46a");s.fillStyle="#b8862f",s.fillRect(0,0,i,i);for(let b=0;b<l;b++)for(let M=0;M<l;M++){let S=M*c+(e()-.5)*c*.08,I=b*c+(e()-.5)*c*.08,U=c*(1.04+e()*.05),L=s.createLinearGradient(S,I,S+U,I+U),F=e();L.addColorStop(0,Br(h.clone().lerp(p,.35+F*.4),1)),L.addColorStop(.55,Br(h.clone().lerp(p,.65+F*.35),1)),L.addColorStop(1,Br(h.clone().lerp(p,.3+F*.4),1)),s.fillStyle=L,s.fillRect(S,I,U,U),s.strokeStyle="rgba(120,80,25,0.28)",s.lineWidth=.8*n,s.strokeRect(S,I,U,U),o.fillStyle=$n(.22+e()*.2,1),o.fillRect(S,I,U,U)}for(let b=0;b<4e3;b++)s.fillStyle=e()>.5?`rgba(255,240,190,${e()*.14})`:`rgba(110,72,18,${e()*.1})`,s.beginPath(),s.arc(e()*i,e()*i,(1.5+e()*7)*n,0,Math.PI*2),s.fill();let u=t(0),d=t(-.04),v=(b,M,S)=>{b.fillStyle=M;for(let I=0;I<48;I++){let U=I/48*Math.PI*2,L=U+Math.PI*2/96;b.beginPath(),b.moveTo(u*S,d*S),b.lineTo((u+Math.cos(U)*i)*S,(d+Math.sin(U)*i)*S),b.lineTo((u+Math.cos(L)*i)*S,(d+Math.sin(L)*i)*S),b.closePath(),b.fill()}};v(s,"rgba(255,246,210,0.1)",1),s.strokeStyle="rgba(168,40,22,0.85)",s.lineWidth=4*n,s.beginPath(),s.ellipse(u,d,t(.6)-t(0),t(.68)-t(0),0,0,Math.PI*2),s.stroke(),s.lineWidth=1.8*n,s.beginPath(),s.ellipse(u,d,t(.55)-t(0),t(.63)-t(0),0,0,Math.PI*2),s.stroke(),s.fillStyle="rgba(168,40,22,0.85)",s.beginPath(),s.arc(u,d,t(.07)-t(0),0,Math.PI*2),s.fill(),o.strokeStyle=$n(.7,0),o.lineWidth=4*n,o.beginPath(),o.ellipse(u,d,t(.6)-t(0),t(.68)-t(0),0,0,Math.PI*2),o.stroke();let[y,m]=pn(i/2);m.fillStyle="#808080",m.fillRect(0,0,i/2,i/2);for(let b=0;b<2500;b++)m.fillStyle=e()>.5?"rgba(255,255,255,0.12)":"rgba(0,0,0,0.12)",m.beginPath(),m.arc(e()*i*.5,e()*i*.5,(1+e()*4)*n,0,Math.PI*2),m.fill();v(m,"rgba(255,255,255,0.08)",.5);let _=i/2,[f,g]=Gi(_),x=g.createRadialGradient(u*.5,d*.5,0,u*.5,d*.5,_*.55);return x.addColorStop(0,"rgba(255,255,255,0.9)"),x.addColorStop(1,"rgba(255,255,255,0.25)"),g.fillStyle=x,g.fillRect(0,0,_,_),v(g,"rgba(255,255,255,0.3)",.5),Vi(r,a,y,f)}var $c={talisman:{make:w0,fire:1,edge:[[1,.1,.04],[1,.45,.25]],glowColor:[1,.12,.02],glow:(i,e)=>e?1.15*(.8+.2*Math.sin(i*7)):0},stars:{make:A0,fire:2,edge:[[.25,.45,1],[.8,.9,1]],glowColor:[.75,.85,1],glow:(i,e)=>e?2:.35+.25*Math.sin(i*1.3)},kinpaku:{make:R0,fire:3,edge:[[1,.4,.06],[1,.85,.45]],glowColor:[1,.78,.4],glow:(i,e)=>e?1.1:0},cloud:{make:P0,fire:0,edge:null,glowColor:[1,.8,.45],glow:(i,e)=>e?1.3:0},ink:{make:I0,fire:3,edge:[[1,.4,.06],[1,.85,.45]],glowColor:[1,.74,.34],glow:(i,e)=>e?2.4:.18+.08*Math.sin(i*1.1)},lotus:{make:U0,fire:0,edge:null,glowColor:[1,.66,.6],glow:(i,e)=>e?1.4:0},heaven:{make:D0,fire:3,edge:[[1,.45,.08],[1,.9,.55]],glowColor:[1,.62,.22],glow:(i,e)=>e?1.2:.1+.07*Math.sin(i*1.6)}};var Zd="paper-turtle:ledger",N0="paper-turtle:burned",O0="paper-turtle:wishes",F0="paper-turtle-ledger";function B0(i,e){let t=Array.isArray(e)?e.filter(r=>typeof r=="string"):[],n=Math.max(Number.isFinite(i)?i:0,t.length);return{v:2,total:n,pending:Array(n-t.length).fill(null).concat(t),rounds:0,records:[]}}function z0(i){let e=Array.isArray(i?.pending)?i.pending.map(s=>typeof s=="string"?s:null):[],t=Array.isArray(i?.records)?i.records.filter(s=>s&&typeof s.id=="string"&&Array.isArray(s.wishes)&&s.rounds>0):[],n=Math.max(Number.isFinite(i?.total)?i.total:0,e.length+t.reduce((s,a)=>s+a.wishes.length,0)),r=Math.max(Number.isFinite(i?.rounds)?i.rounds:0,t.reduce((s,a)=>s+a.rounds,0));return{v:2,total:n,pending:e,rounds:r,records:t}}function _i(){let i;try{i=localStorage.getItem(Zd)}catch{return null}if(i)try{return z0(JSON.parse(i))}catch{}let e=0,t=[];try{e=parseInt(localStorage.getItem(N0),10)||0,t=JSON.parse(localStorage.getItem(O0)||"[]")}catch{}return B0(e,t)}function Jd(i){localStorage.setItem(Zd,JSON.stringify(i))}function $d(i){return navigator.locks?.request?navigator.locks.request(F0,async()=>i()):Promise.resolve().then(i)}var Qc=i=>({total:i.total,rounds:i.rounds,pending:i.pending.length});function Kd(i,e){return $d(()=>{let t=_i();if(!t)return null;t.total+=e;for(let n=0;n<e;n++)t.pending.push(i||null);try{Jd(t)}catch{return null}return Qc(t)})}var Ds=i=>Math.floor(i.pending.length/100);function eh(i,e,t=Date.now()){return $d(()=>{let n=_i();if(!n)return{error:"storage"};let r=n.records.find(c=>c.id===i);if(r)return{record:r,ledger:n,already:!0};let s=Math.min(e,Ds(n));if(s<1)return{error:"gone"};let a=s*100,o=n.total-n.pending.length+1,l={id:i,at:t,rounds:s,count:a,from:o,to:o+a-1,wishes:n.pending.slice(0,a)};n.pending=n.pending.slice(a),n.rounds+=s,n.records.push(l);try{Jd(n)}catch{return{error:"storage"}}return{record:l,ledger:n}})}var Qd=()=>crypto.randomUUID?crypto.randomUUID():`rite-${Date.now()}-${Math.random().toString(36).slice(2)}`,k0="\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D",H0=["\u5343","\u767E","\u5341",""];function Yd(i){let e="",t=!1,n=!1;return String(i).padStart(4,"0").split("").forEach((r,s)=>{let a=+r;if(!a){n&&(t=!0);return}t&&(e+="\u96F6"),t=!1,e+=k0[a]+H0[s],n=!0}),e}function Ht(i){if(i=Math.floor(i),i<=0)return"\u96F6";if(i<1e4){let t=Yd(i);return t.startsWith("\u4E00\u5341")?t.slice(1):t}let e=i%1e4;return`${Ht(Math.floor(i/1e4))}\u842C${e?(e<1e3?"\u96F6":"")+Yd(e):""}`}var Kc=i=>i.toLocaleString("en-US");function th({total:i,rounds:e,pending:t}){return e?`\u7D2F\u8A08\u71D2\u5316 ${Kc(i)} \u96BB\uFF0C\u8FF4\u5411${Ht(e)}\u8F2A\uFF0C\u9918 ${Kc(t)} \u96BB`:`\u7D2F\u8A08\u71D2\u5316 ${Kc(i)} \u96BB`}var qt=1600,Ft=2e3,yi='"Noto Serif TC", "Songti TC", "PMingLiU", serif',Ns="#28211b",Os="#a8301c",G0="#efe7d6",nh=16,ep=2,ih=10,tp=typeof Intl<"u"&&Intl.Segmenter?new Intl.Segmenter("zh-Hant",{granularity:"grapheme"}):null,Ro=i=>tp?[...tp.segment(i)].map(e=>e.segment):Array.from(i);function V0(i,e){let t=Ro(i.trim());return t.length<=e?t:[...t.slice(0,e-1),"\u2026"]}function W0(i){return i<=100?{maxSize:30,colGap:1.85}:i<=300?{maxSize:22,colGap:1.5}:i<=500?{maxSize:18,colGap:1.32}:{maxSize:16,colGap:1.26}}function X0(i,e,t){let n=i.length,{maxSize:r,colGap:s}=W0(n),a=1.06,o=i.map(x=>x==null?1:Ro(x.trim()).length||1),l=x=>o.reduce((b,M)=>b+Math.min(M,x)+1,0)-1,c=x=>({cols:Math.floor(e/(x*s)),rows:Math.floor(t/(x*a))}),h=ih,p=ep,u=!1;for(let x=r;x>=ih;x-=.5){let{cols:b,rows:M}=c(x);if(b*M>=l(nh)){h=x,p=nh,u=!0;break}}if(!u){let{cols:x,rows:b}=c(ih);for(let M=nh-1;M>=ep;M--)if(x*b>=l(M)){p=M,u=!0;break}}let{cols:d,rows:v}=c(h),y=d*v,m=[],_=0,f=0,g=u?0:v;for(let x=0;x<n;x++){let b=i[x]==null?null:V0(i[x],p),M=b?b.length:1;if(_+M>y-g)break;b?b.forEach(S=>m.push({col:Math.floor(_/v),row:_++%v,kind:"ch",ch:S})):m.push({col:Math.floor(_/v),row:_++%v,kind:"blank"}),f++,x<n-1&&_<y&&m.push({col:Math.floor(_/v),row:_++%v,kind:"sep"})}return{size:h,colGap:s,rowGap:a,cols:d,rows:v,maxChars:p,cells:m,shown:f,omitted:n-f}}function j0(i){let e=i>>>0;return()=>(e=e*1664525+1013904223>>>0,e/4294967296)}var q0=i=>{let e=new Date(i),t=n=>String(n).padStart(2,"0");return`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}`},Y0=i=>{let e=i.codePointAt(0);return e<11904&&!(e>=12288&&e<=12351)};function Z0(i,e){i.fillStyle=G0,i.fillRect(0,0,qt,Ft);for(let n=0;n<140;n++){let r=e()*qt,s=e()*Ft,a=80+e()*260,o=i.createRadialGradient(r,s,0,r,s,a),l=e()>.5;o.addColorStop(0,l?"rgba(170,140,95,0.07)":"rgba(255,252,240,0.09)"),o.addColorStop(1,l?"rgba(170,140,95,0)":"rgba(255,252,240,0)"),i.fillStyle=o,i.fillRect(r-a,s-a,a*2,a*2)}i.lineCap="round";for(let n=0;n<7e3;n++){let r=e()*qt,s=e()*Ft,a=e()*Math.PI,o=3+e()*16;i.strokeStyle=e()>.5?`rgba(255,255,250,${.12+e()*.2})`:`rgba(120,95,60,${.04+e()*.07})`,i.lineWidth=.5+e()*.8,i.beginPath(),i.moveTo(r,s),i.lineTo(r+Math.cos(a)*o,s+Math.sin(a)*o),i.stroke()}let t=i.createRadialGradient(qt/2,Ft/2,Ft*.35,qt/2,Ft/2,Ft*.75);t.addColorStop(0,"rgba(150,115,70,0)"),t.addColorStop(1,"rgba(150,115,70,0.16)"),i.fillStyle=t,i.fillRect(0,0,qt,Ft)}function Fs(i,e,t,n,r,s){let a=n;for(let o of Ro(e))rh(i,o,t,a+r/2,r),a+=r*s;return a}function rh(i,e,t,n,r){Y0(e)?(i.save(),i.translate(t,n),i.rotate(Math.PI/2),i.fillText(e,0,0),i.restore()):"\uFF0C\u3002\u3001\uFF0E".includes(e)?i.fillText(e,t+r*.28,n-r*.28):i.fillText(e,t,n)}function J0(i){let e=document.createElement("canvas");e.width=qt,e.height=Ft;let t=e.getContext("2d"),n=j0(i.at%2147483647||7);Z0(t,n);let r=96;t.strokeStyle="rgba(40,33,27,0.78)",t.lineWidth=2.2,t.strokeRect(r,r,qt-r*2,Ft-r*2),t.lineWidth=.8,t.strokeRect(r+12,r+12,qt-r*2-24,Ft-r*2-24);let s=qt-r-78;t.textAlign="center",t.textBaseline="middle",t.fillStyle=Ns,t.font=`600 78px ${yi}`;let a=Fs(t,"\u5341\u65B9\u8FF4\u5411",s,r+70,78,1.12);t.fillStyle=Os,t.beginPath(),t.arc(s,a+34,6,0,Math.PI*2),t.fill(),t.font=`600 36px ${yi}`,a=Fs(t,`${Ht(i.rounds)}\u8F2A\u5713\u6EFF`,s,a+74,36,1.18),t.fillStyle=Ns,t.font=`400 30px ${yi}`,Fs(t,`${Ht(i.count)}\u5247\u5FC3\u9858`,s,a+26,30,1.2),t.strokeStyle="rgba(40,33,27,0.5)",t.lineWidth=1,t.beginPath(),t.moveTo(qt-r-156,r+40),t.lineTo(qt-r-156,Ft-r-40),t.stroke();let o=r+74,l=So(240,"\u8FF4\u5411\u5713\u6EFF"),c=118,h=Ft-r-40-c;t.globalAlpha=.92,t.drawImage(l,o-c/2,h,c,c),t.globalAlpha=1,t.fillStyle=Ns,t.font=`400 26px ${yi}`;let p=Zn(q0(i.at)),u=Ro(p).length;Fs(t,p,o,h-40-u*26*1.22,26,1.22),t.beginPath(),t.moveTo(r+156,r+40),t.lineTo(r+156,Ft-r-40),t.stroke();let d=r+196,v=qt-r-196,y=r+56,m=Ft-r-56,_=X0(i.wishes,v-d,m-y),f=(d+v)/2,g=(y+m)/2;t.strokeStyle="rgba(168,48,28,0.13)",t.lineWidth=1.4,t.beginPath(),t.arc(f,g,470,0,Math.PI*2),t.stroke(),t.lineWidth=.8,t.beginPath(),t.arc(f,g,452,0,Math.PI*2),t.stroke();for(let I=0;I<10;I++){let U=I/10*Math.PI*2-Math.PI/2;t.beginPath(),t.moveTo(f+Math.cos(U)*452,g+Math.sin(U)*452),t.lineTo(f+Math.cos(U)*492,g+Math.sin(U)*492),t.stroke()}let x=_.size*_.colGap,b=_.size*_.rowGap,M=y+(m-y-_.rows*b)/2,S=I=>[v-x*(I.col+.5),M+b*(I.row+.5)];t.font=`400 ${_.size}px ${yi}`,t.textAlign="center",t.textBaseline="middle";for(let I of[0,1])for(let U of _.cells){let[L,F]=S(U);if(U.kind==="sep"){if(!I)continue;t.fillStyle=Os,t.globalAlpha=.85,t.beginPath(),t.arc(L,F,Math.max(1.4,_.size*.11),0,Math.PI*2),t.fill()}else U.kind==="blank"?(t.strokeStyle=I?Ns:Os,t.globalAlpha=I?.7:.08,t.lineWidth=Math.max(.8,_.size*.06),t.beginPath(),t.arc(L+(I?0:1.2),F+(I?0:.9),_.size*.3,0,Math.PI*2),t.stroke()):I?(t.fillStyle=Ns,t.globalAlpha=.8+n()*.2,rh(t,U.ch,L,F,_.size)):(t.fillStyle=Os,t.globalAlpha=.07,rh(t,U.ch,L+1.3,F+.9,_.size))}return t.globalAlpha=1,_.omitted&&(t.fillStyle=Os,t.font=`400 ${Math.max(14,_.size)}px ${yi}`,Fs(t,`\u53E6${Ht(_.omitted)}\u5247\u5FC3\u9858\u6536\u5B58\u65BC\u7D00\u9304`,d+x/2,y,Math.max(14,_.size),1.15)),e}async function np(i){let e="\u5341\u65B9\u8FF4\u5411\u8F2A\u5713\u6EFF\u5247\u5FC3\u9858\u5E74\u6708\u65E5\u53E6\u6536\u5B58\u65BC\u7D00\u9304\u96F6\u3007\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\u767E\u5343\u842C\u2026"+i.wishes.filter(Boolean).join("");try{await Promise.race([Promise.all([document.fonts.load(`400 20px ${yi}`,e),document.fonts.load(`600 20px ${yi}`,"\u5341\u65B9\u8FF4\u5411\u8F2A\u5713\u6EFF\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\u767E\u5343\u842C")]),new Promise(r=>setTimeout(r,6e3))])}catch{}await new Promise(r=>setTimeout(r,30));let t=J0(i);return await new Promise((r,s)=>t.toBlob(a=>a?r(a):s(new Error("toBlob failed")),"image/png"))}var ip="paper-turtle:mute",Co=class{constructor(){this.ctx=null,this.lastKnock=0,this.padVoices=[];try{this.muted=localStorage.getItem(ip)==="1"}catch{this.muted=!1}}start(e){if(this.level=e,!this.ctx){let t=window.AudioContext||window.webkitAudioContext;if(!t)return;let n=this.ctx=new t;this.limiter=n.createDynamicsCompressor(),this.limiter.threshold.value=-14,this.limiter.knee.value=10,this.limiter.ratio.value=8,this.limiter.release.value=.4,this.master=n.createGain(),this.master.gain.value=this.muted?0:.85,this.limiter.connect(this.master).connect(n.destination),this.dry=n.createGain(),this.dry.connect(this.limiter),this.verb=n.createConvolver(),this.verb.buffer=this.impulse(3.2),this.wet=n.createGain(),this.verb.connect(this.wet).connect(this.limiter)}this.ctx.resume?.(),this.wet.gain.value=.18+.07*Math.min(e,5)+(e>=4?.08:0)}impulse(e){let t=this.ctx,n=Math.floor(t.sampleRate*e),r=t.createBuffer(2,n,t.sampleRate);for(let s=0;s<2;s++){let a=r.getChannelData(s);for(let o=0;o<n;o++)a[o]=(Math.random()*2-1)*Math.pow(1-o/n,3.2)}return r}setMuted(e){this.muted=e;try{localStorage.setItem(ip,e?"1":"0")}catch{}this.ctx&&this.master.gain.setTargetAtTime(e?0:.85,this.ctx.currentTime,.05)}out(e=.5){let t=this.ctx.createGain();t.connect(this.dry);let n=this.ctx.createGain();return n.gain.value=e,t.connect(n).connect(this.verb),t}partial(e,t,n,r,s,a="sine"){let o=this.ctx,l=o.createOscillator(),c=o.createGain();l.type=a,l.frequency.value=e,c.gain.setValueAtTime(0,r),c.gain.linearRampToValueAtTime(t,r+.006),c.gain.exponentialRampToValueAtTime(1e-4,r+n),l.connect(c).connect(s),l.start(r),l.stop(r+n+.05)}bell(e=1,t=1,n=0){if(!this.ctx)return;let r=this.ctx.currentTime+n,s=this.out(.7),a=262*t;[[1,.34,7],[2.01,.16,5],[2.76,.12,4],[4.07,.07,2.6],[5.43,.04,1.6],[.5,.08,6]].forEach(([o,l,c])=>this.partial(a*o,l*e*.5,c,r,s))}knock(){if(!this.ctx)return;let e=this.ctx,t=e.currentTime;if(t-this.lastKnock<.07)return;this.lastKnock=t;let n=this.out(.35),r=e.createOscillator(),s=e.createGain();r.type="sine",r.frequency.setValueAtTime(560,t),r.frequency.exponentialRampToValueAtTime(410,t+.05),s.gain.setValueAtTime(0,t),s.gain.linearRampToValueAtTime(.5,t+.003),s.gain.exponentialRampToValueAtTime(1e-4,t+.22),r.connect(s).connect(n),r.start(t),r.stop(t+.25),this.partial(1130,.08,.08,t,n,"triangle");let a=Math.floor(e.sampleRate*.03),o=e.createBuffer(1,a,e.sampleRate),l=o.getChannelData(0);for(let u=0;u<a;u++)l[u]=(Math.random()*2-1)*(1-u/a);let c=e.createBufferSource();c.buffer=o;let h=e.createBiquadFilter();h.type="bandpass",h.frequency.value=1900,h.Q.value=2.5;let p=e.createGain();p.gain.value=.22,c.connect(h).connect(p).connect(n),c.start(t)}chime(e=0,t=0){if(!this.ctx)return;let n=[1568,1760,2093,2349,2637,3136],r=this.ctx.currentTime+t,s=this.out(.8),a=n[e%n.length];[[1,.05,2.2],[2.42,.02,1.2],[3.9,.01,.7]].forEach(([o,l,c])=>this.partial(a*o,l,c,r,s))}pad(e){if(!this.ctx)return;this.stopPad(.1);let t=this.ctx,n=t.currentTime,r=e>=5?[110,164.8,220,277.2,329.6,440]:e>=3?[110,164.8,220,277.2]:[110,164.8],s=e>=3?.11:.035,a=this.out(e>=4?.9:.6),o=t.createBiquadFilter();o.type="lowpass",o.frequency.value=e>=4?1400:900,o.connect(a),this.padVoices=r.flatMap((l,c)=>[0,1].map(h=>{let p=t.createOscillator(),u=t.createGain();return p.type=h?"triangle":"sine",p.frequency.value=l*(h?1.003:1),u.gain.setValueAtTime(0,n),u.gain.linearRampToValueAtTime(s/r.length/(h?2:1),n+3+c*.4),p.connect(u).connect(o),p.start(n),{o:p,g:u}}))}stopPad(e=4){if(!this.ctx)return;let t=this.ctx.currentTime;for(let{o:n,g:r}of this.padVoices)r.gain.cancelScheduledValues(t),r.gain.setValueAtTime(r.gain.value,t),r.gain.linearRampToValueAtTime(0,t+e),n.stop(t+e+.1);this.padVoices=[]}close(e){this.ctx&&(e>=2&&[1,1.25,1.5].slice(0,Math.min(3,e-1)).forEach((t,n)=>this.bell(.45,t,n*.35)),this.bell(.6,1,e>=2?1.6:0))}stop(){this.stopPad(.6)}};var $0=["\u0966","\u0967","\u0968","\u0969","\u096A","\u096B","\u096C","\u096D","\u096E","\u096F"],K0="\u092A\u094D\u0930\u0947\u092E",Yt={plan:i=>`${Ht(i*100)}\u7D19\u9F9C\uFF0C${Ht(i)}\u8F2A\u7948\u9858\u3002`,note:i=>`\u79AE\u6210\u5F8C\uFF0C${Ht(i*100)}\u7D19\u9F9C\u5C07\u6536\u5B58\u65BC\u8FF4\u5411\u7D00\u9304\u3002`,still:i=>i===1?"\u767E\u9858\u65E2\u96C6\uFF0C\u5B9C\u884C\u8FF4\u5411\u3002":`${Ht(i)}\u8F2A\u7948\u9858\uFF0C\u8FF4\u5411\u5341\u65B9\u3002`,hint:"\u8F15\u6572\u6728\u9B5A",blessings:["\u9858\u4EE5\u6B64\u756A\u5584\u5FF5\uFF0C\u8FF4\u5411\u5929\u5730\u4E00\u5207\u6709\u60C5\u3002","\u9858\u6674\u96E8\u5404\u5F97\u5176\u6642\uFF0C\u842C\u7269\u5404\u5F97\u5176\u5B89\u3002","\u6240\u9858\u7686\u5584\uFF0C\u6240\u884C\u7686\u9806\u3002"],title:i=>`\u5341\u65B9\u8FF4\u5411\u30FB${Ht(i)}\u8F2A\u5713\u6EFF`,sent:i=>`${Ht(i)}\u4EFD\u7948\u9858\uFF0C\u5DF2\u5BC4\u65BC\u5929\u5730\u3002`,peace:"\u9858\u6674\u96E8\u5404\u5F97\u5176\u6642\uFF0C\u842C\u7269\u7686\u5B89\u3002",making:"\u7D93\u5377\u6536\u675F\u4E2D",failed:"\u7D93\u5377\u66AB\u6642\u7121\u6CD5\u751F\u6210\u3002\u8FF4\u5411\u5DF2\u7D93\u5B8C\u6210\uFF0C\u53EF\u4EE5\u518D\u8A66\u4E00\u6B21\u3002",gone:"\u9019\u6279\u7D19\u9F9C\u5DF2\u5728\u5176\u4ED6\u5206\u9801\u5B8C\u6210\u8FF4\u5411\u3002",storage:"\u7D00\u9304\u66AB\u6642\u7121\u6CD5\u5BEB\u5165\uFF0C\u7D19\u9F9C\u90FD\u9084\u5728\u3002\u7A0D\u5F8C\u53EF\u4EE5\u518D\u8A66\u4E00\u6B21\u3002",privacy:"\u7D93\u5377\u4E0A\u6709\u4F60\u5BEB\u4E0B\u7684\u5FC3\u9858\uFF0C\u5206\u4EAB\u524D\u8ACB\u5148\u770B\u904E\u3002"},Q0={word:.5,line:1.8,count:5.2,fish:5.8,afterTen:1.1,blessing:[3.2,6.2,9.2],gather:12.6,gatherFor:2.4},eg={word:.2,line:.8,count:2.4,fish:2.6,afterTen:.6,blessing:[1.2,2.8,4.4],gather:6.6,gatherFor:1},Po=5,tg=450,Lo=[200,163,95],Gr=[234,214,164],Wi=(i,e,t,n)=>i+(e-i)*(1-Math.exp(-t*n)),rp=i=>i<.5?4*i*i*i:1-Math.pow(-2*i+2,3)/2,Pn=(i,e)=>`rgba(${i[0]},${i[1]},${i[2]},${e})`,sh=i=>{let e=new Date(i),t=n=>String(n).padStart(2,"0");return`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}`};function sp(i){let e=matchMedia("(prefers-reduced-motion: reduce)").matches,t=e?eg:Q0,n=document.getElementById("rite"),r=oe=>n.querySelector(oe),s=r(".rite-canvas"),a=s.getContext("2d"),o=r(".rite-word"),l=r(".rite-ring"),c=r(".rite-line"),h=r(".rite-fish"),p=r(".rite-hint"),u=r(".rite-mute"),d=r(".rite-leave"),v=r(".rite-done-title"),y=r(".rite-done-lines"),m=r(".rite-scroll"),_=m.querySelector("img"),f=r(".rite-scroll-msg"),g=r(".rite-retry"),x=r('[data-act="save"]'),b=r('[data-act="share"]'),M=r('[data-act="finish"]'),S=r(".rite-privacy"),I=r(".rite-history ol");o.textContent=K0,l.innerHTML=$0.map(oe=>`<li>${oe}</li>`).join("");let U=[...l.children],L=new Co,F=!1,C=null,B=0,k=0,ie=null,le=0,K=[],j=!1,J=null,H=null,Z=null,ce=0,E="idle",w=0,z=0,Y={w:0,h:0,dpr:1,cx:0,cy:0,R:0},P={inner:0,numRing:0,progress:0,glow:0,rays:0,layers:[],extra:0,gather:0,fade:1},q=[],N=null,O=(oe,D)=>K.push(setTimeout(D,oe*1e3)),G=()=>{K.forEach(clearTimeout),K=[]},ee=oe=>{C=oe,n.dataset.mode=oe};function Q(){let oe=n.clientWidth,D=n.clientHeight,Ne=Math.min(devicePixelRatio||1,2);Object.assign(Y,{w:oe,h:D,dpr:Ne,cx:oe/2,cy:D*(oe<700?.4:.44),R:Math.min(oe*.33,D*.23,300)}),s.width=oe*Ne,s.height=D*Ne;let{cx:ot,cy:ke,R:Bt}=Y;n.style.setProperty("--word",`${Math.max(40,Bt*.42)}px`),n.style.setProperty("--num",`${Math.max(16,Math.min(30,Bt*.15))}px`),o.style.left=`${ot}px`,o.style.top=`${ke}px`,U.forEach((Qe,ft)=>{let gt=-Math.PI/2+ft/10*Math.PI*2;Qe.style.left=`${ot+Math.cos(gt)*Bt}px`,Qe.style.top=`${ke+Math.sin(gt)*Bt}px`}),h.style.top=`${Math.min(D-120,ke+Bt*1.18+64)}px`,p.style.top=`${Math.min(D-62,ke+Bt*1.18+116)}px`}addEventListener("resize",()=>F&&Q());function T(oe){Z=document.activeElement,F=!0,j=!1,n.hidden=!1,Q(),ee(oe),requestAnimationFrame(()=>n.classList.add("open"))}function ne(){F&&(G(),L.stop(),cancelAnimationFrame(ce),ce=0,F=!1,n.classList.remove("open","lit","gathering"),i.onCover(!1),setTimeout(()=>{F||(n.hidden=!0)},500),H&&_.src&&URL.revokeObjectURL(_.src),_.removeAttribute("src"),H=null,i.onClose(j),Z?.focus?.(),!n.contains(document.activeElement)&&document.activeElement!==Z&&i.focusAfter?.())}function V(){let oe=_i();oe&&(B=Ds(oe),!(B<1)&&(k=Math.min(B,Po),ie=Qd(),r(".rite-plan").textContent=Yt.plan(B),r(".rite-note").textContent=Yt.note(B),T("prep"),r('[data-act="start"]').focus()))}function W(){let oe=_i();!oe||!oe.records.length||(I.innerHTML="",[...oe.records].reverse().forEach(D=>{let Ne=document.createElement("li"),ot=document.createElement("button");ot.type="button",ot.innerHTML=`<span>${Yt.title(D.rounds)}</span><small>${Zn(sh(D.at))}\u30FB${Ht(D.count)}\u5247</small>`,ot.addEventListener("click",()=>ve(D,!0)),Ne.append(ot),I.append(Ne)}),T("history"),I.querySelector("button")?.focus())}function re(){ee("rite"),i.onCover(!0),L.start(k),Ae(),le=0,U.forEach(oe=>oe.classList.remove("lit")),n.classList.remove("lit","gathering","counting","spreading","still"),Object.assign(P,{inner:0,numRing:0,progress:0,glow:0,rays:0,layers:Array(k).fill(0),extra:0,gather:0,fade:1}),q.length=0,c.textContent="",c.classList.remove("on"),mt("still"),z=performance.now(),ce=requestAnimationFrame(Rt),O(.25,()=>L.bell(1,1)),O(.4,()=>L.pad(1)),O(t.word,()=>n.classList.add("still")),O(t.line,()=>Yi(Yt.still(B))),O(t.count,()=>{mt("count"),Zi(),n.classList.add("counting")}),O(t.fish,()=>{n.classList.add("fish-on"),h.disabled=!1,h.focus({preventScroll:!0})}),d.focus({preventScroll:!0})}function ue(){E!=="count"||le>=10||(L.knock(),h.classList.remove("struck"),h.offsetWidth,h.classList.add("struck"),U[le].classList.add("lit"),le++,P.glow=Math.min(1.4,P.glow+.55),le===1&&p.classList.add("gone"),le===10&&(h.disabled=!0,O(t.afterTen,pe)))}h.addEventListener("click",ue);function pe(){if(mt("spread"),n.classList.remove("fish-on","counting"),n.classList.add("spreading","lit"),c.innerHTML="",L.bell(1,1),k>=3&&L.pad(k),k>=2)for(let D=0;D<Math.min(6,k+1);D++)L.chime(D,.6+D*.45);let oe=Math.min(tg,70+75*(k-1)+Math.max(0,Math.min(B-Po,10))*8);for(let D=0;D<oe;D++){let Ne=D%10;q.push({a:-Math.PI/2+Ne/10*Math.PI*2+(Math.random()-.5)*.5,r:Y.R*(1.05+Math.random()*.2),sp:Y.R*(.12+Math.random()*.5),orbit:(Math.random()-.5)*.06,born:(e?0:.8)+Math.random()*(e?.6:4.2),size:.7+Math.pow(Math.random(),3)*1.8,tw:Math.random()*10,x:0,y:0})}t.blessing.forEach((D,Ne)=>O(D,()=>{Un(Yt.blessings[Ne]),k>=2&&L.chime(Ne+2)})),O(t.gather,fe)}async function fe(){ye(null),n.classList.add("measuring");let oe=m.getBoundingClientRect(),D=n.getBoundingClientRect();N={x:oe.left-D.left,y:oe.top-D.top,w:oe.width,h:oe.height},n.classList.remove("measuring");for(let Qe of q)Qe.gx=N.x+N.w*(.08+Math.random()*.84),Qe.gy=N.y+N.h*(.06+Math.random()*.88);mt("gather"),n.classList.add("gathering"),L.stopPad(3);let Ne=eh(ie,B),ot=new Promise(Qe=>O(t.gatherFor,Qe)),ke=await Ne;if(!F)return;if(ke.error){await ot,F&&ct(ke.error);return}J=ke.record,j=!0;let Bt=Ee(J);await ot,F&&(mt("rest"),L.close(k),me(),await Bt)}function ye(oe){v.textContent=Yt.title(oe?oe.rounds:B),y.innerHTML="";for(let D of[Yt.sent(oe?oe.count:B*100),Yt.peace]){let Ne=document.createElement("p");Ne.textContent=D,y.append(Ne)}}function me(){ye(J),g.hidden=!0,M.textContent="\u79AE\u6210",ee("done"),n.classList.remove("gathering","spreading","still"),i.onCover(!0),M.focus({preventScroll:!0})}function ve(oe,D){J=oe,ye(oe);let Ne=document.createElement("p");Ne.className="rite-done-date",Ne.textContent=Zn(sh(oe.at)),y.prepend(Ne),M.textContent="\u8FD4\u56DE",M.dataset.back=D?"history":"",ee("record"),Ee(oe),M.focus({preventScroll:!0})}async function Ee(oe){H=null,m.classList.remove("ready","failed"),m.classList.add("making"),f.textContent=Yt.making,x.disabled=b.disabled=!0,g.hidden=!0;try{let D=await np(oe);if(J!==oe)return;H=D,_.src&&URL.revokeObjectURL(_.src),_.src=URL.createObjectURL(D),await _.decode().catch(()=>{}),m.classList.remove("making"),m.classList.add("ready"),f.textContent="",x.disabled=b.disabled=!1}catch{if(J!==oe)return;m.classList.remove("making"),m.classList.add("failed"),f.textContent=Yt.failed,g.hidden=!1}}function ct(oe){mt("rest"),v.textContent="\u5341\u65B9\u8FF4\u5411",y.innerHTML=`<p>${oe==="gone"?Yt.gone:Yt.storage}</p>`,m.classList.remove("ready","making"),m.classList.add("failed"),f.textContent="",g.hidden=oe!=="storage",g.dataset.kind="settle",M.textContent="\u8FD4\u56DE",ee("done"),n.classList.add("settle-failed"),n.classList.remove("gathering","spreading","still"),M.focus({preventScroll:!0})}g.addEventListener("click",async()=>{if(g.dataset.kind==="settle"){g.disabled=!0;let oe=await eh(ie,B);if(g.disabled=!1,oe.error)return ct(oe.error);g.dataset.kind="",n.classList.remove("settle-failed"),J=oe.record,j=!0,me(),Ee(J)}else J&&Ee(J)});let _e=oe=>`\u767E\u9858\u7D93\u5377-${sh(oe.at).replaceAll("-","")}.png`;x.addEventListener("click",()=>H&&i.save(H,_e(J))),b.addEventListener("click",()=>H&&i.share(H,_e(J))),b.hidden=!i.canShare,S.textContent=Yt.privacy,M.addEventListener("click",()=>{C==="record"&&M.dataset.back==="history"?Ie():ne()});function Ie(){let oe=Z,D=j;F=!1,W(),Z=oe,j=D}r('[data-act="start"]').addEventListener("click",re),r('[data-act="back"]').addEventListener("click",ne),r('.rite-history [data-act="close"]').addEventListener("click",ne),d.addEventListener("click",ne);function Ae(){u.setAttribute("aria-pressed",String(L.muted)),u.setAttribute("aria-label",L.muted?"\u958B\u555F\u8072\u97F3":"\u975C\u97F3")}u.addEventListener("click",()=>{L.setMuted(!L.muted),Ae()}),Ae();function Yi(oe){c.innerHTML="",Un(oe)}function Un(oe){let D=document.createElement("span");D.textContent=oe,c.append(D),c.classList.add("on"),requestAnimationFrame(()=>D.classList.add("in"))}function Zi(){c.classList.remove("on")}n.addEventListener("keydown",oe=>{if(oe.key==="Escape"){oe.preventDefault(),oe.stopPropagation(),C==="record"&&M.dataset.back==="history"?Ie():ne();return}if(oe.key!=="Tab")return;let D=[...n.querySelectorAll("button:not([disabled]):not([hidden])")].filter(ke=>ke.offsetParent!==null&&getComputedStyle(ke).visibility!=="hidden");if(!D.length)return;let Ne=D.indexOf(document.activeElement),ot=oe.shiftKey?Ne<=0?D.length-1:Ne-1:Ne===D.length-1?0:Ne+1;oe.preventDefault(),D[ot].focus()});function mt(oe){E=oe,w=performance.now()}function Rt(oe){if(!F)return;let D=Math.min(.05,(oe-z)/1e3);z=oe;let Ne=(oe-w)/1e3,{w:ot,h:ke,dpr:Bt,cx:Qe,cy:ft,R:gt}=Y,Mi=e?6:1.6,Jr=E==="gather"||E==="rest"?0:1;P.inner=Wi(P.inner,Jr,E==="still"?.7*Mi:2,D);let qs=E==="count"||E==="spread"?1:0;P.numRing=Wi(P.numRing,qs,1.5*Mi,D),P.progress=Wi(P.progress,le/10,6,D);let Ys=E==="spread"?.55+.09*k:E==="count"?.25:E==="still"?.18:0;if(P.glow=Wi(P.glow,Ys,1.4,D),P.rays=Wi(P.rays,E==="spread"?1:0,E==="spread"?.45*Mi:2.2,D),P.layers=P.layers.map((Ve,Te)=>Wi(Ve,E==="spread"&&Ne>.6+Te*.55?1:0,E==="spread"?.9*Mi:2.5,D)),P.extra=Wi(P.extra,E==="spread"&&B>Po&&Ne>3.4?1:0,.9,D),P.gather=E==="gather"?Math.min(1,Ne/t.gatherFor):E==="rest"?1:0,a.setTransform(Bt,0,0,Bt,0,0),a.clearRect(0,0,ot,ke),P.glow>.01){let Ve=a.createRadialGradient(Qe,ft,0,Qe,ft,gt*1.6);Ve.addColorStop(0,`rgba(255,186,110,${.2*P.glow})`),Ve.addColorStop(.45,`rgba(200,130,60,${.07*P.glow})`),Ve.addColorStop(1,"rgba(200,130,60,0)"),a.fillStyle=Ve,a.fillRect(0,0,ot,ke)}if(a.lineCap="round",P.inner>.002&&(a.strokeStyle=Pn(Gr,.5*Math.min(1,P.inner*1.4)),a.lineWidth=1,a.beginPath(),a.arc(Qe,ft,gt*.55,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,P.inner*1.05)),a.stroke(),a.strokeStyle=Pn(Lo,.22*P.inner),a.lineWidth=.6,a.beginPath(),a.arc(Qe,ft,gt*.61,0,Math.PI*2),a.stroke()),P.numRing>.002){let Ve=P.numRing;a.strokeStyle=Pn(Lo,.28*Ve),a.lineWidth=.7;for(let Te of[gt*.84,gt*1.16])a.beginPath(),a.arc(Qe,ft,Te,0,Math.PI*2),a.stroke();a.strokeStyle=Pn(Lo,.2*Ve);for(let Te=0;Te<60;Te++){let nt=Te/60*Math.PI*2,Je=gt*1.16;a.beginPath(),a.moveTo(Qe+Math.cos(nt)*Je,ft+Math.sin(nt)*Je),a.lineTo(Qe+Math.cos(nt)*(Je-(Te%6===0?7:3.5)),ft+Math.sin(nt)*(Je-(Te%6===0?7:3.5))),a.stroke()}P.progress>.001&&(a.strokeStyle=Pn(Gr,.9*Ve),a.lineWidth=1.6,a.beginPath(),a.arc(Qe,ft,gt*.84,-Math.PI/2,-Math.PI/2+Math.PI*2*P.progress),a.stroke())}if(P.rays>.002){let Ve=Math.hypot(ot,ke)*.6*rp(Math.min(1,P.rays)),Te=(.38+.06*k)*(1-P.gather);for(let nt=0;nt<10;nt++){let Je=-Math.PI/2+nt/10*Math.PI*2,rn=e?1:.85+.15*Math.sin(oe/900+nt*.7),Dn=Qe+Math.cos(Je)*gt*1.22,Jt=ft+Math.sin(Je)*gt*1.22,$r=Qe+Math.cos(Je)*(gt*1.22+Ve),R=ft+Math.sin(Je)*(gt*1.22+Ve),X=a.createLinearGradient(Dn,Jt,$r,R);X.addColorStop(0,Pn(Gr,Te*rn)),X.addColorStop(1,Pn(Gr,0)),a.strokeStyle=X,a.lineWidth=1,a.beginPath(),a.moveTo(Dn,Jt),a.lineTo($r,R),a.stroke(),a.globalAlpha=.12,a.lineWidth=7,a.stroke(),a.globalAlpha=1}}if(P.layers.forEach((Ve,Te)=>{if(Ve<.003)return;let nt=gt*(1.36+.21*Te)*(1-.25*P.gather),Je=10*(Te+1),rn=Math.PI*2*nt;a.save(),a.translate(Qe,ft),a.rotate(e?0:oe/1e3*.035*(Te%2?-1:1)*(1+Te*.2)),a.setLineDash([rn/Je*.55,rn/Je*.45]),a.strokeStyle=Pn(Lo,.32*Ve*(1-P.gather)*(1-Te*.1)),a.lineWidth=.8,a.beginPath(),a.arc(0,0,nt,0,Math.PI*2),a.stroke(),a.restore()}),P.extra>.003){let Ve=gt*(1.36+.21*Po),Te=10*Math.min(B,36);a.strokeStyle=Pn(Gr,.28*P.extra*(1-P.gather)),a.lineWidth=.6;for(let nt=0;nt<Te;nt++){let Je=nt/Te*Math.PI*2+(e?0:oe/26e3);a.beginPath(),a.moveTo(Qe+Math.cos(Je)*Ve,ft+Math.sin(Je)*Ve),a.lineTo(Qe+Math.cos(Je)*(Ve+4),ft+Math.sin(Je)*(Ve+4)),a.stroke()}}if(q.length){let Ve=E==="spread"?Ne:E==="gather"||E==="rest"?99:0;for(let Te of q){let nt,Je,rn;if(E==="spread"){let Jt=Ve-Te.born;if(Jt<0)continue;e||(Te.r+=Te.sp*D*Math.exp(-Jt*.35),Te.a+=Te.orbit*D),nt=Qe+Math.cos(Te.a)*Te.r,Je=ft+Math.sin(Te.a)*Te.r,Te.x=nt,Te.y=Je,rn=Math.min(1,Jt*1.5)}else{let Jt=rp(P.gather);nt=Te.x+(Te.gx-Te.x)*Jt,Je=Te.y+(Te.gy-Te.y)*Jt,rn=1-P.gather*.95}let Dn=e?.8:.55+.45*Math.sin(oe/420+Te.tw);a.fillStyle=Pn(Gr,rn*Dn*.9),a.beginPath(),a.arc(nt,Je,Te.size*(1-P.gather*.5),0,Math.PI*2),a.fill()}}ce=requestAnimationFrame(Rt)}return{openPrep:V,openHistory:W,close:ne,isOpen:()=>F}}var Ge=i=>document.querySelector(i),At=document.body,Zt=matchMedia("(prefers-reduced-motion: reduce)").matches,ni=matchMedia("(pointer: coarse)").matches,ng=()=>innerWidth<=860,je=(i,e,t,n)=>i+(e-i)*(1-Math.exp(-t*n));function dp(){let i=new Date;i.setDate(i.getDate()+1);let e=t=>String(t).padStart(2,"0");return`${i.getFullYear()}-${e(i.getMonth()+1)}-${e(i.getDate())}`}var pp=7;At.classList.add("loading");var nn=Ge("#gl"),bt=new ys({canvas:nn,antialias:!0,powerPreference:"high-performance"});bt.setPixelRatio(Math.min(devicePixelRatio,2));bt.outputColorSpace=$e;bt.toneMapping=Gc;bt.toneMappingExposure=1.05;bt.shadowMap.enabled=!0;bt.shadowMap.type=Hc;var pt=new xs,mp=new ge(591879);pt.background=mp;pt.fog=new Ya(mp,12,34);var tn=new wt(30,1,.1,80);{let i=new Rr(bt),e=new xs;e.add(new _t(new Rs(10,32,16),new Yn({color:789e3,side:It})));let t=(n,r,s,a,o,l)=>{let c=new _t(new fi(n,r),new Yn({color:new ge(l),side:ho}));c.position.set(s,a,o),c.lookAt(0,0,0),e.add(c)};t(6,6,2,8,3,new ge(3.2,2.8,2.3)),t(3,8,-7,2,-2,new ge(.7,.55,.4)),t(8,2,0,1,7,new ge(.35,.3,.25)),pt.environment=i.fromScene(e,.04).texture,i.dispose()}var Fo=new _t(new Es(30,96),new Lr({color:1380879,roughness:.94,metalness:0,envMapIntensity:.12}));Fo.rotation.x=-Math.PI/2;Fo.receiveShadow=!0;pt.add(Fo);var fp=60,Gt=new ao(16773338,fp,0,.36,.95,1.5);Gt.position.set(1.3,6.2,2.4);Gt.castShadow=!0;Gt.shadow.mapSize.setScalar(ni?1024:2048);Gt.shadow.bias=-3e-4;Gt.shadow.normalBias=.015;Gt.shadow.camera.near=3;Gt.shadow.camera.far=40;pt.add(Gt,Gt.target);var hh=new so(3814186,394500,.55);pt.add(hh);var gp=new oo(13226751,.35);gp.position.set(-4,2.5,-5);pt.add(gp);var zs=new zi(16741416,0,0,2),Xr=new zi(16752714,0,0,2),qr=new zi(16757596,0,0,2);qr.position.set(0,.25,0);pt.add(zs,Xr,qr);var ti=new _t(new fi(7,7),new Yn({map:fh([[0,"rgba(255,190,110,0.55)"],[.25,"rgba(210,140,60,0.18)"],[1,"rgba(0,0,0,0)"]]),transparent:!0,opacity:0,depthWrite:!1,blending:Rn}));ti.rotation.x=-Math.PI/2;ti.position.y=.004;pt.add(ti);function fh(i){let e=document.createElement("canvas");e.width=e.height=256;let t=e.getContext("2d"),n=t.createRadialGradient(128,128,0,128,128,128);i.forEach(([s,a])=>n.addColorStop(s,a)),t.fillStyle=n,t.fillRect(0,0,256,256);let r=new An(e);return r.colorSpace=$e,r}var vp=[{id:"joss",weight:2},{id:"vermilion",color:"#b3402b"},{id:"indigo",color:"#2e4776"},{id:"jade",color:"#3d7862"},{id:"sakura",color:"#d6919a"},{id:"wisteria",color:"#7b69a3"},{id:"yamabuki",color:"#d9a33b"},{id:"washi",color:"#e7ddca"},...["talisman","stars","kinpaku","cloud","ink","lotus"].map(i=>({id:i,...$c[i]}))],uh={id:"heaven",...$c.heaven,rare:!0},ig=.03,ap=[...vp,uh].find(i=>i.id===new URLSearchParams(location.search).get("paper")),rg=.12,sg=new URLSearchParams(location.search).get("fire")==="big",oh=new Map;function ag(i){if(!oh.has(i.id)){let e;i.make?e=i.make(1024,Vs):i.color?e=kd(1024,i.color):e=zd(ni?1024:2048),oh.set(i.id,e)}return oh.get(i.id)}function og(i){if(ap)return ap;if(!i.includes(uh.id)&&Math.random()<ig)return uh;let e=vp.filter(r=>!i.includes(r.id)),t=e.reduce((r,s)=>r+(s.weight||1),0),n=Math.random()*t;for(let r of e)if(n-=r.weight||1,n<=0)return r;return e[0]}var Vs=Od(),mn=160,{mask:_p,height:lg}=_o(Vs,mn),cg=Fd(Vs),hg=new fi(2*Ze,2*Ze),ug=pg(),dg=fh([[0,"rgba(255,214,140,0.7)"],[.3,"rgba(240,170,70,0.22)"],[1,"rgba(0,0,0,0)"]]);function pg(){let e=document.createElement("canvas");e.width=e.height=512;let t=e.getContext("2d"),n=512/mn;for(let s=0;s<mn*mn;s++){if(!_p[s]||Math.random()>.55)continue;let a=s%mn,o=(s-a)/mn,l=40+Math.random()*70;t.fillStyle=`rgba(${l},${l*.96},${l*.92},${.25+Math.random()*.5})`;let c=n*(.4+Math.random()*1.1);t.fillRect(a*n+Math.random()*n,o*n+Math.random()*n,c,c)}let r=new An(e);return r.colorSpace=$e,r}var dh=class{constructor(e){this.paperKind=e,this.sim=new yo(mn,_p,lg),this.paper=Hd(ag(e),this.sim.tex,e),this.group=new un,this.mesh=new _t(cg,this.paper.mat),this.mesh.customDepthMaterial=this.paper.depth,this.mesh.castShadow=!0,this.mesh.receiveShadow=!0,this.mesh.userData.turtle=this,this.ash=new _t(hg,new Yn({map:ug,transparent:!0,opacity:0,depthWrite:!1})),this.ash.rotation.x=-Math.PI/2,this.ash.position.y=.003,this.group.add(this.mesh,this.ash),this.reveal=0,this.slot=new ae,e.rare&&(this.aura=new Ms(new Cr({map:dg,transparent:!0,opacity:0,depthWrite:!1,blending:Rn})),this.aura.scale.setScalar(4.6),this.aura.position.y=.25,this.aura.renderOrder=3,this.group.add(this.aura),this.burst=!1)}dispose(){this.aura?.material.dispose(),this.group.removeFromParent(),this.paper.mat.dispose(),this.paper.depth.dispose(),this.ash.material.dispose(),this.sim.tex.dispose()}},ei=new un;pt.add(ei);var We=[];function yp(){let i=We.length,e=We.map((n,r)=>{let s=i===1?0:1.85*Math.sqrt(r+.5),a=r*2.39996+.6;return new ae(Math.cos(a)*s,Math.sin(a)*s)}),t=e.reduce((n,r)=>n.add(r),new ae).multiplyScalar(1/i);e.forEach((n,r)=>We[r].slot.copy(n.sub(t)))}function Bo(){return We.reduce((i,e)=>Math.max(i,e.slot.length()),0)+1.5}function gh(){if(We.length>=pp)return;let i=new dh(og(We.slice(-2).map(e=>e.paperKind.id)));i.group.rotation.y=We.length?(Math.random()-.5)*1.6:0,We.push(i),ei.add(i.group),yp(),We.length===1?i.group.position.set(0,0,0):i.group.position.set(i.slot.x,0,i.slot.y),yh(),Ws(Se.step)}var ks=[];function mg(){if(We.length<=1)return;let i=We.pop();ks.push(i),yp(),yh(),Ws(Se.step)}function fg(i){ks.splice(0).forEach(e=>e.dispose()),We.splice(0).forEach(e=>e.dispose());for(let e=0;e<i;e++)gh()}var Hs=new zi(16762992,0,0,2);pt.add(Hs);var Io=new A;function gg(i,e,t){let n=Math.max(0,1-i.sim.progress*1.6);if(i.aura.material.opacity=i.reveal*n*(.26+.1*Math.sin(t*1.8)),!i.burst&&i.reveal>.62&&!At.classList.contains("loading")){i.burst=!0,i.group.getWorldPosition(Io),Hs.position.copy(Io).add(ut.set(0,.9,0)),Hs.intensity=Zt?4:14;for(let r=0;r<(Zt?40:170);r++){let s=Math.random()*Math.PI*2,a=.3+Math.random()*.6,o=.4+Math.random()*.9;ji.spawn(Io.x+Math.cos(s)*a,.15+Math.random()*.35,Io.z+Math.sin(s)*a,Math.cos(s)*o,.6+Math.random()*1.3,Math.sin(s)*o,1.6+Math.random()*2,.02+Math.random()*.026,3)}}}var Yr=new ki(ni?600:1e3,Is.flame),ji=new ki(400,Is.ember),zo=new ki(ni?420:640,Is.ash),ko=new ki(110,Is.smoke),In=new xo(ni?240:380);pt.add(ko.points,zo.points,Yr.points,ji.points,In.points);var Oo=.42,fn=new un;fn.visible=!1;pt.add(fn);var Gs={uProgress:{value:0},uAlpha:{value:0}},op=[];function vg(){op.forEach(e=>{e.points.geometry.dispose(),e.points.material.dispose()}),fn.clear();let i=Math.max(1600,Math.round((ni?5200:8200)/We.length));op=We.map(e=>{let t=new Mo(Yc(Vs,i),Oo);return t.uniforms.uProgress=Gs.uProgress,t.uniforms.uAlpha=Gs.uAlpha,t.points.position.set(e.group.position.x,Oo,e.group.position.z),t.points.rotation.y=e.group.rotation.y,fn.add(t.points),t})}var lt={ox:0,oy:0,dist:8,elev:.55,azim:.42,ty:.12},Qn={...lt};function Ws(i){let e=innerWidth/innerHeight,t=Math.tan(Ps.degToRad(tn.fov/2)),n=t*e,r=ng(),s=Qn,a=Math.max(1.55,Bo());if(i==="intro"||i==="finale"){let o=i==="finale"?a-.1:a;r?(s.ox=0,s.oy=.15,s.dist=Math.max(o/(n*.94),o*.61/(t*.48))):(s.ox=.17,s.oy=0,s.dist=Math.max(o/(n*.54),o*.68/(t*.62))),s.elev=i==="finale"?.42:.5,s.ty=i==="finale"?Oo+.1:.15}else if(i==="gallery"){let o=(Me.sky?.radius??0)+.8;s.ox=0,s.oy=r?.07:.04,s.dist=Math.max(o/(n*(r?.9:.68)),o*.7/(t*(r?.55:.66))),s.elev=.5,s.ty=wh}else s.ox=0,s.oy=r?.02:0,s.dist=Math.max(a/(n*.9),a*.78/(t*.62)),s.elev=.78,s.ty=.05}function xp(){let i=innerWidth,e=innerHeight;bt.setSize(i,e,!1),tn.aspect=i/e,Ws(Se.step),Cn.uScale.value=e*bt.getPixelRatio()/(2*Math.tan(Ps.degToRad(tn.fov/2)))}function Mp(i,e,t,n){let r=new A(0,e.ty,0);i.position.set(Math.sin(e.azim)*Math.cos(e.elev),Math.sin(e.elev),Math.cos(e.azim)*Math.cos(e.elev)).multiplyScalar(e.dist).add(r),i.lookAt(r),e.ox||e.oy?i.setViewOffset(t,n,e.ox*t,e.oy*n,t,n):i.clearViewOffset(),i.updateProjectionMatrix()}var Se={step:"intro",done:!1,doneAt:0,prewarmed:!1,blaze:!1,blazeBurst:!1},Xs=Ge("#wish-form"),Zr=Ge("#place"),Vt=Ge("#wish"),gn=Ge("#date"),_g=Ge("#date-text"),vh=Xs.querySelector(".ignite"),Sp=Ge("#add"),bp=Ge("#remove"),_h=Ge("#hint"),Ep=Ge("#meter"),yg=Ep.parentElement,qi=Ge("#flame"),Tp=So(240);function js(i){Se.step=i,At.dataset.step=i,Ws(i)}function yh(){Sp.disabled=We.length>=pp||Se.done,bp.disabled=We.length<=1||Se.done}Sp.addEventListener("click",()=>{Se.step==="intro"&&gh()});bp.addEventListener("click",()=>{Se.step==="intro"&&mg()});gn.value=dp();function xh(){gn.value||(gn.value=dp()),_g.textContent=Zn(gn.value)}xh();gn.addEventListener("change",xh);gn.addEventListener("input",xh);gn.addEventListener("click",()=>{try{gn.showPicker()}catch{}});function Ho(){vh.disabled=!(Zr.value.trim()&&Vt.value.trim())}function Mh(){Vt.style.height="auto",Vt.style.height=`${Vt.scrollHeight}px`}function Sh(){for(let i of[Zr,Vt])i.parentElement.classList.toggle("filled",i.value.length>0)}for(let i of Xs.querySelectorAll(".clear")){let e=document.getElementById(i.dataset.for);i.addEventListener("pointerdown",t=>t.preventDefault()),i.addEventListener("click",t=>{t.preventDefault(),e.value="",e.dispatchEvent(new Event("input",{bubbles:!0})),e.focus()})}Xs.addEventListener("input",Sh);Zr.addEventListener("input",Ho);Zr.addEventListener("keydown",i=>{i.key==="Enter"&&(i.preventDefault(),Vt.focus())});Vt.addEventListener("input",()=>{Vt.value=Vt.value.replace(/\n/g,""),Mh(),Ho()});Vt.addEventListener("keydown",i=>{i.key==="Enter"&&(i.preventDefault(),vh.disabled||Xs.requestSubmit())});Xs.addEventListener("submit",i=>{i.preventDefault(),!vh.disabled&&(document.activeElement?.blur(),Ge("#burn-wish").textContent=Vt.value.trim(),_h.classList.remove("gone"),bh(0),Se.blaze=sg||Math.random()<rg,Se.blazeBurst=!1,At.classList.toggle("blaze",Se.blaze),js("burn"))});var lp=new co,cp=new ae,dt={down:!1,x:0,y:0,last:null,id:null};function wp(i){let e=i.pointerType==="touch"?34:0;dt.x=i.clientX,dt.y=i.clientY-e,qi.style.transform=`translate3d(${dt.x}px, ${dt.y}px, 0)`}function xg(){cp.set(dt.x/innerWidth*2-1,-(dt.y/innerHeight)*2+1),lp.setFromCamera(cp,tn);let i=We.map(e=>e.mesh);for(let e of lp.intersectObjects(i,!1)){let t=e.object.userData.turtle;if(t.reveal>.6&&!t.sim.isGone(e.uv.x,e.uv.y))return{hit:e,turtle:t}}return null}nn.addEventListener("pointerdown",i=>{Se.step!=="burn"||Se.done||(dt.down=!0,dt.id=i.pointerId,dt.last=null,nn.setPointerCapture(i.pointerId),wp(i),qi.classList.add("on","lit"))});nn.addEventListener("pointermove",i=>{Se.step==="burn"&&(wp(i),i.pointerType==="mouse"&&!Se.done&&qi.classList.add("on"))});var Ap=i=>{i.pointerId===dt.id&&(dt.down=!1,dt.last=null,qi.classList.remove("lit"),i.pointerType!=="mouse"&&qi.classList.remove("on"))};nn.addEventListener("pointerup",Ap);nn.addEventListener("pointercancel",Ap);nn.addEventListener("pointerleave",i=>{i.pointerType==="mouse"&&!dt.down&&qi.classList.remove("on")});addEventListener("keydown",i=>{if(Se.step!=="burn"||Se.done||i.key!=="Enter"&&i.key!==" "||i.target instanceof HTMLButtonElement)return;i.preventDefault();let e=We.find(n=>!n.sim.lit)||We[Math.random()*We.length|0],t=e.sim.cells[Math.random()*e.sim.cells.length|0];e.sim.ignite((t%mn+.5)/mn,(Math.floor(t/mn)+.5)/mn,.03)});function bh(i){Ep.style.transform=`scaleX(${i})`,yg.setAttribute("aria-valuenow",String(Math.round(i*100)))}var ut=new A,Uo=new A;function Mg(i,e){if(Xr.intensity=je(Xr.intensity,0,10,i),dt.down&&!Se.done){let l=xg();if(l){let{hit:c,turtle:h}=l,p=c.uv,u=dt.last&&dt.last.turtle===h?dt.last.uv:null,d=u?Math.min(12,Math.ceil(Math.hypot(p.x-u.x,p.y-u.y)/.008)):1;for(let v=1;v<=d;v++){let y=v/d;h.sim.ignite(u?u.x+(p.x-u.x)*y:p.x,u?u.y+(p.y-u.y)*y:p.y,Se.blaze?.045:.022)}dt.last={turtle:h,uv:p.clone()},Xr.position.copy(c.point).add(ut.set(0,.18,0)),Xr.intensity=Se.blaze?4.5:1.6,Se.blaze&&Sg(c.point,h.paperKind.fire||0,i),h.sim.lit&&_h.classList.add("gone")}else dt.last=null}ei.updateMatrixWorld();let t=1/Math.sqrt(We.length),n=0,r=0,s=!0;Uo.set(0,0,0);for(let l of We){let c=l.sim;c.step(i),r+=c.progress,c.progress<=.997&&(s=!1),c.lit&&c.active===0&&c.progress<=.997&&c.igniteRemaining();let h=c.hot,p=l.group.matrixWorld,u=l.paperKind.fire||0;if(h.length){n+=h.length;let d=Math.min(16,h.length*.05+1)*t*i*60;for(let _=0;_<d;_++)c.cellPosition(h[Math.random()*h.length|0],ut).applyMatrix4(p),Yr.spawn(ut.x,ut.y,ut.z,(Math.random()-.5)*.08,.15+Math.random()*.25,(Math.random()-.5)*.08,.35+Math.random()*.5,.07+Math.random()*.09,u);let v=Math.floor(Math.min(3,h.length*.004)*t*i*60+Math.random());for(let _=0;_<v;_++)c.cellPosition(h[Math.random()*h.length|0],ut).applyMatrix4(p),ji.spawn(ut.x,ut.y,ut.z,(Math.random()-.5)*.4,.3+Math.random()*.6,(Math.random()-.5)*.4,1.4+Math.random()*2.2,.012+Math.random()*.016,u);Math.random()<Math.min(1,h.length/300)*t*i*8&&(c.cellPosition(h[Math.random()*h.length|0],ut).applyMatrix4(p),ko.spawn(ut.x,ut.y+.1,ut.z,0,.12,0,2.6+Math.random()*1.6,.35+Math.random()*.3));let y=Math.min(24,h.length),m=new A;for(let _=0;_<y;_++)m.add(c.cellPosition(h[Math.random()*h.length|0],ut));Uo.add(m.multiplyScalar(1/y).applyMatrix4(p).multiplyScalar(h.length))}for(let d of c.gone)Math.random()>.075*t||(c.cellPosition(d,ut).applyMatrix4(p),zo.spawn(ut.x,ut.y,ut.z,(Math.random()-.5)*.12,.12+Math.random()*.22,(Math.random()-.5)*.12,2.6+Math.random()*3.2,.022+Math.random()*.03));Se.done||(l.ash.material.opacity=Math.min(.6,c.progress*.7))}n&&(Uo.multiplyScalar(1/n).add(ut.set(0,.35,0)),zs.position.lerp(Uo,zs.intensity<.05?1:.15));let a=Math.min(1,n/500),o=.75+.25*Math.sin(e*23)*Math.sin(e*7.3+1.3);zs.intensity=je(zs.intensity,a*7*o,12,i),Se.done||(bh(r/We.length),s&&Eg(e))}function Sg(i,e,t){if(!Se.blazeBurst){Se.blazeBurst=!0,Xr.intensity=14;for(let r=0;r<(Zt?40:150);r++){let s=Math.random()*Math.PI*2,a=Math.random()*.9;Yr.spawn(i.x,i.y+.05,i.z,Math.cos(s)*a,.6+Math.random()*1.6,Math.sin(s)*a,.6+Math.random()*.7,.16+Math.random()*.22,e)}for(let r=0;r<(Zt?20:70);r++){let s=Math.random()*Math.PI*2,a=.4+Math.random()*1.2;ji.spawn(i.x,i.y+.1,i.z,Math.cos(s)*a,.8+Math.random()*1.8,Math.sin(s)*a,1.2+Math.random()*1.8,.016+Math.random()*.02,e)}return}let n=Math.round(t*60*5);for(let r=0;r<n;r++)Yr.spawn(i.x+(Math.random()-.5)*.18,i.y+.04,i.z+(Math.random()-.5)*.18,(Math.random()-.5)*.16,.5+Math.random()*.7,(Math.random()-.5)*.16,.45+Math.random()*.45,.13+Math.random()*.14,e);Math.random()<t*20&&ji.spawn(i.x,i.y+.15,i.z,(Math.random()-.5)*.8,.8+Math.random()*1.2,(Math.random()-.5)*.8,1.2+Math.random()*1.6,.014+Math.random()*.016,e)}var Do=Ge("#f-tally");async function bg(i){let e=await Kd(Vt.value.trim(),i);if(Do.hidden=!e,!e)return;let t=th(e);Do.querySelector("span").textContent=t,Do.setAttribute("aria-label",`${t}\uFF0C\u89C0\u770B\u5DF2\u71D2\u5316\u7684\u7D19\u9F9C`)}function Eg(i){Se.done=!0,Se.doneAt=i,Se.prewarmed=!1,At.classList.add("done"),yh(),dt.down=!1,qi.classList.remove("on","lit"),_h.classList.add("gone"),bh(1),Ge("#f-wish").innerHTML="",[...Vt.value.trim()].forEach((e,t)=>{let n=document.createElement("span");n.textContent=e,n.style.setProperty("--i",t),Ge("#f-wish").append(n)}),Ge("#f-place").textContent=Zr.value.trim(),Ge("#f-date").textContent=Zn(gn.value),bg(We.length),xi=null}function Tg(i,e){let t=e-Se.doneAt;if(We.forEach(n=>n.mesh.visible=t<.5),t>1.1&&!fn.visible){vg(),fn.visible=!0,fn.rotation.y=ei.rotation.y,Gs.uProgress.value=0;let n=Bo();ti.scale.setScalar(Math.max(1,n/1.5))}if(fn.visible){let n=Gs;n.uProgress.value=Math.min(1,n.uProgress.value+i/(Zt?2.5:5.2)),n.uAlpha.value=je(n.uAlpha.value,1,3,i),fn.rotation.y+=i*.16*Math.min(1,n.uProgress.value*1.5),ti.material.opacity=je(ti.material.opacity,1,.8,i),qr.intensity=je(qr.intensity,2.6*Math.sqrt(We.length),1.2,i),We.forEach(r=>r.ash.material.opacity=je(r.ash.material.opacity,0,.9,i)),Gt.intensity=je(Gt.intensity,20,.8,i),In.uniforms.uColor.value.lerp(new ge(1,.75,.42),i),In.uniforms.uAlpha.value=je(In.uniforms.uAlpha.value,1.4,1,i)}t>3.6&&Se.step!=="finale"&&js("finale"),t>4.4&&!At.classList.contains("revealed")&&At.classList.add("revealed"),t>7&&!Se.prewarmed&&(Se.prewarmed=!0,Eh().catch(()=>{}))}var lh=Ge("#save"),No=Ge("#share"),jr=Ge("#viewer"),ch=jr.querySelector("img"),xi=null,Bs=null,Go=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1,Vo=(()=>{try{return!!navigator.canShare?.({files:[new File([new Blob(["x"])],"x.png",{type:"image/png"})]})}catch{return!1}})();No.hidden=!Vo||Go;function wg(){let e=innerWidth,t=innerHeight,n=bt.getPixelRatio(),r=Cn.uScale.value,s=tn.clone();s.far=200,s.aspect=1,s.fov=30;let a=Bo();Mp(s,{ox:0,oy:0,dist:5.9*Math.max(1,a/1.5),elev:.42,azim:lt.azim,ty:Oo+.02},1e3,1e3),bt.setPixelRatio(1),bt.setSize(1e3,1e3,!1),Cn.uScale.value=1e3/(2*Math.tan(Ps.degToRad(15))),bt.render(pt,s);let o=document.createElement("canvas");return o.width=o.height=1e3,o.getContext("2d").drawImage(bt.domElement,0,0),bt.setPixelRatio(n),bt.setSize(e,t,!1),Cn.uScale.value=r,bt.render(pt,tn),o}function Eh(){return xi?Promise.resolve(xi):Bs||(Bs=(async()=>{let i=await jd({art:wg(),wish:Vt.value.trim(),place:Zr.value.trim(),date:Zn(gn.value),seal:Tp});return xi=await new Promise(e=>i.toBlob(e,"image/png")),xi})().finally(()=>{Bs=null}),Bs)}var Rp=()=>`\u7D19\u9F9C\u7948\u798F-${gn.value.replaceAll("-","")}.png`;function Wo(i){ch.src&&URL.revokeObjectURL(ch.src),ch.src=URL.createObjectURL(i),jr.hidden=!1,requestAnimationFrame(()=>jr.classList.add("open"))}jr.addEventListener("click",()=>{jr.classList.remove("open"),setTimeout(()=>jr.hidden=!0,400)});async function Th(i,e){try{return await navigator.share({files:[new File([i],e,{type:"image/png"})]}),!0}catch(t){return t?.name==="AbortError"}}var Cp=i=>Th(i,Rp());async function Ag(i,e){Go?Vo&&await Th(i,e)||Wo(i):Pp(i,e)}function Pp(i,e){let t=document.createElement("a");t.href=URL.createObjectURL(i),t.download=e,document.body.append(t),t.click(),t.remove(),setTimeout(()=>URL.revokeObjectURL(t.href),4e3)}lh.addEventListener("click",async()=>{lh.disabled=!0;try{let i=xi||await Eh();Go?Vo&&await Cp(i)||Wo(i):Pp(i,Rp())}finally{lh.disabled=!1}});No.addEventListener("click",async()=>{No.disabled=!0;try{let i=xi||await Eh();await Cp(i)||Wo(i)}finally{No.disabled=!1}});Ge("#again").addEventListener("click",()=>{At.classList.remove("revealed","done"),Se.done=!1,fn.visible=!1,Gs.uAlpha.value=0,[Yr,ji,zo,ko].forEach(i=>i.clear()),xi=null,fg(We.length),Mh(),Ho(),Sh(),js("intro")});var wh=.7,Rg=ni?600:1e3,Cg=ni?22e3:4e4,vn=new un;vn.position.y=wh;vn.visible=!1;pt.add(vn);var Ln=new Ms(new Cr({map:fh([[0,"rgba(255,176,92,0.5)"],[.35,"rgba(190,120,50,0.16)"],[1,"rgba(0,0,0,0)"]]),transparent:!0,opacity:0,depthWrite:!1,blending:Rn}));Ln.renderOrder=3;Ln.visible=!1;pt.add(Ln);var Me={sky:null,entries:[],from:"intro",sel:-1,vel:0,drag:null,hinted:!1},Xi=Ge("#g-wish"),Pg=Ge("#g-count"),ph=[Fo,ei,fn,ti],Lp=[],Kn=null;function Lg(){if(Kn)return Kn;Kn=Yc(Vs,2600);for(let i=Kn.length/3-1;i>0;i--){let e=Math.random()*(i+1)|0;for(let t=0;t<3;t++)[Kn[i*3+t],Kn[e*3+t]]=[Kn[e*3+t],Kn[i*3+t]]}return Kn}var Vr=null;function Ip(i,e){if(Vr&&(clearTimeout(Vr.t),Vr.fn(),Vr=null),e||Zt){i();return}At.classList.add("fading"),Vr={fn:i,t:setTimeout(()=>{Vr=null,i(),requestAnimationFrame(()=>At.classList.remove("fading"))},520)}}function Up(i){Me.entries=i.pending.slice().reverse().slice(0,Rg),Me.sky?.dispose(),Me.sky=null,Me.entries.length&&(Me.sky=new Eo(Lg(),Me.entries.length,Cg),Me.sky.uniforms.uMinPx.value=1.3*bt.getPixelRatio(),vn.add(Me.sky.points)),Ln.position.set(0,wh,0),Ln.scale.setScalar(4+(Me.sky?.radius??0)*2.6),Ln.material.opacity=0,Ln.visible=!!Me.sky,Me.sel=-1,Me.vel=0,Me.hinted=Me.hinted||!Me.sky,Ig(i),Fp(null)}function Ig(i){Pg.textContent=th(Qc(i)),Ge("#g-rite").hidden=Ds(i)<1,Ge("#g-scrolls").hidden=!i.records.length}function Ah(i){let e=_i();return!e||!e.total?!1:(Ip(()=>{Me.from=Se.step==="gallery"?Me.from:Se.step,Lp=ph.map(t=>t.visible),ph.forEach(t=>t.visible=!1),vn.rotation.y=0,vn.visible=!0,Up(e),js("gallery"),Object.assign(lt,Qn)},i),!0)}var Dp=!1,Xo=sp({save:Ag,share:async(i,e)=>{await Th(i,e)||Wo(i)},canShare:Vo&&!Go,onCover:i=>Dp=i,focusAfter:()=>(Ge("#g-scrolls").hidden?Ge("#g-back"):Ge("#g-scrolls")).focus(),onClose:()=>{let i=_i();i&&Se.step==="gallery"&&(Up(i),Ws("gallery"))}});Ge("#g-rite").addEventListener("click",()=>Xo.openPrep());Ge("#g-scrolls").addEventListener("click",()=>Xo.openHistory());function Np(){Ip(()=>{vn.visible=!1,Ln.visible=!1,Me.sky?.dispose(),Me.sky=null,ph.forEach((i,e)=>i.visible=Lp[e]),At.classList.remove("dragging","over-turtle"),js(Me.from),Object.assign(lt,Qn)})}var Rh=()=>history.replaceState(null,"",location.pathname+location.search);function Op(){Se.step==="gallery"&&(history.state?.gallery?history.back():(Rh(),Np()))}Do.addEventListener("click",()=>{Se.step!=="gallery"&&Ah()&&history.pushState({gallery:!0},"","#gallery")});Ge("#g-back").addEventListener("click",Op);addEventListener("popstate",()=>{let i=location.hash==="#gallery";i&&Se.step!=="gallery"?Ah()||Rh():!i&&Se.step==="gallery"&&(Xo.close(),Np())});var hp=0;function Fp(i){clearTimeout(hp);let e=Xi.classList.contains("on");Xi.classList.remove("on"),hp=setTimeout(()=>{Xi.classList.toggle("hint",i==null),i==null?Xi.textContent=Me.hinted?"":`${ni?"\u8F15\u89F8":"\u9EDE\u9078"}\u4E00\u96BB\u7D19\u9F9C\uFF0C\u770B\u5B83\u7684\u5FC3\u9858`:Xi.textContent=Me.entries[i]??"\u7948\u9858",Xi.textContent&&Xi.classList.add("on")},e?320:0)}function mh(i){i!==Me.sel&&(Me.sel=i,i>=0&&(Me.hinted=!0),Fp(i<0?null:i))}var Wr=new A;function Bp(i,e){let t=Me.sky;if(!t)return-1;vn.updateMatrixWorld();let n=Cn.uTime.value,r=Math.tan(Ps.degToRad(tn.fov/2)),s=-1,a=1;for(let o=0;o<t.count;o++){let l=t.centers;qd(Wr,l[o*3],l[o*3+1],l[o*3+2],t.seeds[o],n).applyMatrix4(vn.matrixWorld);let c=Wr.distanceTo(tn.position);if(Wr.project(tn),Wr.z>1)continue;let h=Math.max(24,.55/(c*r)*(innerHeight/2)),p=Math.hypot((Wr.x+1)/2*innerWidth-i,(1-Wr.y)/2*innerHeight-e)/h;p<a&&(a=p,s=o)}return s}nn.addEventListener("pointerdown",i=>{Se.step==="gallery"&&(Me.drag={id:i.pointerId,x:i.clientX,y:i.clientY,lastX:i.clientX,lastT:i.timeStamp,moved:!1},nn.setPointerCapture(i.pointerId))});nn.addEventListener("pointermove",i=>{if(Se.step!=="gallery")return;let e=Me.drag;if(!e||e.id!==i.pointerId){i.pointerType==="mouse"&&At.classList.toggle("over-turtle",Bp(i.clientX,i.clientY)>=0);return}if(!e.moved&&Math.hypot(i.clientX-e.x,i.clientY-e.y)>8&&(e.moved=!0,At.classList.add("dragging")),!e.moved)return;let t=(i.clientX-e.lastX)/innerWidth*4,n=Math.max(1,i.timeStamp-e.lastT)/1e3;vn.rotation.y+=t,Me.vel=je(Me.vel,t/n,18,n),e.lastX=i.clientX,e.lastT=i.timeStamp});var zp=i=>{let e=Me.drag;!e||e.id!==i.pointerId||(Me.drag=null,At.classList.remove("dragging"),i.timeStamp-e.lastT>80&&(Me.vel=0),!e.moved&&i.type==="pointerup"&&mh(Bp(i.clientX,i.clientY)))};nn.addEventListener("pointerup",zp);nn.addEventListener("pointercancel",zp);addEventListener("keydown",i=>{if(Se.step!=="gallery"||Xo.isOpen())return;let e=Me.entries.length;if(i.key==="Escape")Op();else if(e)if(i.key==="ArrowRight"||i.key==="ArrowDown")mh((Me.sel+1)%e);else if(i.key==="ArrowLeft"||i.key==="ArrowUp")mh(Me.sel<=0?e-1:Me.sel-1);else return;else return;i.preventDefault()});var Ug=new ge(1,.8,.5);function Dg(i){let e=Me.sky;if(!e)return;let t=e.uniforms;t.uIntro.value=Math.min(1,t.uIntro.value+i/(Zt?.8:2.8)),t.uAlpha.value=je(t.uAlpha.value,1,3,i),Ln.material.opacity=je(Ln.material.opacity,.85,.8,i),Me.sel>=0&&(t.uSel.value=Me.sel),t.uSelT.value=je(t.uSelT.value,Me.sel>=0?1:0,4,i),t.uFar.value=lt.dist+e.radius,Me.drag||(vn.rotation.y+=(Me.vel+(Zt?.01:.035))*i,Me.vel=je(Me.vel,0,1.4,i)),In.uniforms.uColor.value.lerp(Ug,i),In.uniforms.uAlpha.value=je(In.uniforms.uAlpha.value,.8,1,i)}Ge("#seal").src=Tp.toDataURL();var up=new lo;function kp(){let i=Math.min(up.getDelta(),.05),e=up.elapsedTime;Cn.uTime.value=e;let t=At.classList.contains("loading");for(let a=ks.length-1;a>=0;a--){let o=ks[a];o.reveal=Math.max(0,o.reveal-i/(Zt?.4:1.1)),o.paper.uniforms.uReveal.value=o.reveal*o.reveal,o.paper.uniforms.uTime.value=e,o.aura&&(o.aura.material.opacity=o.reveal*.26),o.reveal<=0&&ks.splice(a,1)[0].dispose()}for(let a of We){if(t||(a.reveal=Math.min(1,a.reveal+i/(Zt?.6:2.6))),a.paper.uniforms.uReveal.value=1-Math.pow(1-a.reveal,2),a.paper.uniforms.uTime.value=e,a.paperKind.glow){let o=a.paper.uniforms.uGlow;o.value=je(o.value,a.paperKind.glow(e,a.sim.lit),4,i)}a.aura&&gg(a,i,e),a.group.position.x=je(a.group.position.x,a.slot.x,3,i),a.group.position.z=je(a.group.position.z,a.slot.y,3,i)}let n=Se.step;if(n==="gallery")Dg(i);else if(n==="intro")ei.rotation.y+=i*(Zt?.05:.14)/Math.max(1,Math.sqrt(We.length)*.8),ti.material.opacity=je(ti.material.opacity,0,2,i),qr.intensity=je(qr.intensity,0,2,i),Gt.intensity=je(Gt.intensity,fp,2,i),In.uniforms.uColor.value.lerp(new ge(1,.92,.8),i),In.uniforms.uAlpha.value=je(In.uniforms.uAlpha.value,.5,2,i);else{let a=Math.round(ei.rotation.y/(Math.PI*2))*Math.PI*2-.35;Se.done||(ei.rotation.y=je(ei.rotation.y,a,2.2,i)),Mg(i,e),Se.done&&Tg(i,e)}let r=Bo();Gt.angle=Math.min(.75,.36*Math.max(1,r/1.55)),hh.intensity=je(hh.intensity,Math.min(1.2,.55+.12*(We.length-1)),2,i),lt.ox=je(lt.ox,Qn.ox,1.8,i),lt.oy=je(lt.oy,Qn.oy,1.8,i),lt.dist=je(lt.dist,Qn.dist,1.6,i),lt.elev=je(lt.elev,Qn.elev,1.6,i),lt.ty=je(lt.ty,Qn.ty,1.6,i),lt.azim=.42+(Zt?0:Math.sin(e*.11)*.05);let s=Zt?0:Math.sin(e*.17)*.012;pt.fog.near=lt.dist*.85,pt.fog.far=lt.dist*2.4+6,tn.far=lt.dist*3+10,Mp(tn,{...lt,elev:lt.elev+s},innerWidth,innerHeight),Hs.intensity=je(Hs.intensity,0,1.6,i),ko.update(i,e),zo.update(i,e),Yr.update(i,e),ji.update(i,e),Dp||bt.render(pt,tn),requestAnimationFrame(kp)}gh();addEventListener("resize",xp);xp();Object.assign(lt,Qn);Mh();Ho();Sh();requestAnimationFrame(kp);location.hash==="#gallery"&&!Ah(!0)&&Rh();document.fonts.ready.then(()=>requestAnimationFrame(()=>At.classList.remove("loading")));setTimeout(()=>At.classList.remove("loading"),1200);
/**
 * @license
 * Copyright 2010-2023 Three.js Authors
 * SPDX-License-Identifier: MIT
 */
