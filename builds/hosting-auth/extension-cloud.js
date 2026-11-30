"use strict";(()=>{var f={projectId:"termleaf-515623",appId:"1:87617095209:web:841265fcabcdbb6e0efe38",apiKey:"AIzaSyAZwd6pXjSG1W6ClvfyDm4ZC3Ae34jlRA0",authDomain:"termleaf-515623.firebaseapp.com",messagingSenderId:"87617095209",siteKey:"6LdRKC8uAAAAAMoDX_bs4yYFH63aomuvn9XmjbWW"};async function _e(t){return[...new Uint8Array(await crypto.subtle.digest("SHA-256",new Uint8Array(t)))].map(e=>e.toString(16).padStart(2,"0")).join("")}var ve=t=>new TextEncoder().encode(t);var mt="Paste the judge setup URL from the private testing instructions.";async function N(t){if(!t.trim())throw Error(mt);let e="This address does not match this build. Copy the judge setup URL from the private testing instructions.",n;try{n=new URL(t.trim())}catch{throw Error(e)}if(n.protocol!=="https:"||!n.hostname.endsWith(".run.app")||n.username||n.password||n.port||n.search||n.hash||!["/","/reply","/reply/"].includes(n.pathname))throw Error(e);let r=n.origin+"/reply";if(await _e(ve(r))!=="6a14eaf738d7d7f4e6c773a15fc371040b0ee31ea7058ca78c3fc038897502b7")throw Error(e);return r}var ke=()=>{};var Ce=function(t){let e=[],n=0;for(let r=0;r<t.length;r++){let i=t.charCodeAt(r);i<128?e[n++]=i:i<2048?(e[n++]=i>>6|192,e[n++]=i&63|128):(i&64512)===55296&&r+1<t.length&&(t.charCodeAt(r+1)&64512)===56320?(i=65536+((i&1023)<<10)+(t.charCodeAt(++r)&1023),e[n++]=i>>18|240,e[n++]=i>>12&63|128,e[n++]=i>>6&63|128,e[n++]=i&63|128):(e[n++]=i>>12|224,e[n++]=i>>6&63|128,e[n++]=i&63|128)}return e},bt=function(t){let e=[],n=0,r=0;for(;n<t.length;){let i=t[n++];if(i<128)e[r++]=String.fromCharCode(i);else if(i>191&&i<224){let o=t[n++];e[r++]=String.fromCharCode((i&31)<<6|o&63)}else if(i>239&&i<365){let o=t[n++],s=t[n++],a=t[n++],c=((i&7)<<18|(o&63)<<12|(s&63)<<6|a&63)-65536;e[r++]=String.fromCharCode(55296+(c>>10)),e[r++]=String.fromCharCode(56320+(c&1023))}else{let o=t[n++],s=t[n++];e[r++]=String.fromCharCode((i&15)<<12|(o&63)<<6|s&63)}}return e.join("")},M={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,r=[];for(let i=0;i<t.length;i+=3){let o=t[i],s=i+1<t.length,a=s?t[i+1]:0,c=i+2<t.length,l=c?t[i+2]:0,b=o>>2,p=(o&3)<<4|a>>4,P=(a&15)<<2|l>>6,B=l&63;c||(B=64,s||(P=64)),r.push(n[b],n[p],n[P],n[B])}return r.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(Ce(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):bt(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();let n=e?this.charToByteMapWebSafe_:this.charToByteMap_,r=[];for(let i=0;i<t.length;){let o=n[t.charAt(i++)],a=i<t.length?n[t.charAt(i)]:0;++i;let l=i<t.length?n[t.charAt(i)]:64;++i;let p=i<t.length?n[t.charAt(i)]:64;if(++i,o==null||a==null||l==null||p==null)throw new W;let P=o<<2|a>>4;if(r.push(P),l!==64){let B=a<<4&240|l>>2;if(r.push(B),p!==64){let pt=l<<6&192|p;r.push(pt)}}}return r},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}},W=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},yt=function(t){let e=Ce(t);return M.encodeByteArray(e,!0)},V=function(t){return yt(t).replace(/\./g,"")},Se=function(t){try{return M.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};function K(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}var wt=()=>K().__FIREBASE_DEFAULTS__,Et=()=>{if(typeof process>"u"||typeof process.env>"u")return;let t=process.env.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},_t=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let e=t&&Se(t[1]);return e&&JSON.parse(e)},vt=()=>{try{return ke()||wt()||Et()||_t()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}};var q=()=>vt()?.config;var y=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}wrapCallback(e){return(n,r)=>{n?this.reject(n):this.resolve(r),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(n):e(n,r))}}};function I(){try{return typeof indexedDB=="object"}catch{return!1}}function Te(){return new Promise((t,e)=>{try{let n=!0,r="validate-browser-context-for-indexeddb-analytics-module",i=self.indexedDB.open(r);i.onsuccess=()=>{i.result.close(),n||self.indexedDB.deleteDatabase(r),t(!0)},i.onupgradeneeded=()=>{n=!1},i.onerror=()=>{e(i.error?.message||"")}}catch(n){e(n)}})}var kt="FirebaseError",v=class t extends Error{constructor(e,n,r){super(n),this.code=e,this.customData=r,this.name=kt,Object.setPrototypeOf(this,t.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,k.prototype.create)}},k=class{constructor(e,n,r){this.service=e,this.serviceName=n,this.errors=r}create(e,...n){let r=n[0]||{},i=`${this.service}/${e}`,o=this.errors[e],s=o?At(o,r):"Error",a=`${this.serviceName}: ${s} (${i}).`;return new v(i,a,r)}};function At(t,e){try{let n=0,r="";for(;n<t.length;){let i=t.indexOf("{$",n);if(i===-1){r+=t.substring(n);break}let o=t.indexOf("}",i+2);if(o===-1){r+=t.substring(n);break}let s=t.substring(i+2,o),a=e[s];r+=t.substring(n,i)+(a!=null?String(a):`<${s}?>`),n=o+1}return r}catch{return t}}function L(t,e){if(t===e)return!0;let n=Object.keys(t),r=Object.keys(e);for(let i of n){if(!r.includes(i))return!1;let o=t[i],s=e[i];if(Ae(o)&&Ae(s)){if(!L(o,s))return!1}else if(o!==s)return!1}for(let i of r)if(!n.includes(i))return!1;return!0}function Ae(t){return t!==null&&typeof t=="object"}var Ct=1e3,St=2,Tt=14400*1e3,Dt=.5;function De(t,e=Ct,n=St){let r=e*Math.pow(n,t),i=Math.round(Dt*r*(Math.random()-.5)*2);return Math.min(Tt,r+i)}function Ie(t){return t&&t._delegate?t._delegate:t}var g=class{constructor(e,n,r){this.name=e,this.instanceFactory=n,this.type=r,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}};var A="[DEFAULT]";var G=class{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){let n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){let r=new y;if(this.instancesDeferred.set(n,r),this.isInitialized(n)||this.shouldAutoInitialize())try{let i=this.getOrInitializeService({instanceIdentifier:n});i&&r.resolve(i)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){let n=this.normalizeInstanceIdentifier(e?.identifier),r=e?.optional??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(i){if(r)return null;throw i}else{if(r)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(xt(e))try{this.getOrInitializeService({instanceIdentifier:A})}catch{}for(let[n,r]of this.instancesDeferred.entries()){let i=this.normalizeInstanceIdentifier(n);try{let o=this.getOrInitializeService({instanceIdentifier:i});r.resolve(o)}catch{}}}}clearInstance(e=A){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){let e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=A){return this.instances.has(e)}getOptions(e=A){return this.instancesOptions.get(e)||{}}initialize(e={}){let{options:n={}}=e,r=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(r))throw Error(`${this.name}(${r}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let i=this.getOrInitializeService({instanceIdentifier:r,options:n});for(let[o,s]of this.instancesDeferred.entries()){let a=this.normalizeInstanceIdentifier(o);r===a&&s.resolve(i)}return i}onInit(e,n){let r=this.normalizeInstanceIdentifier(n),i=this.onInitCallbacks.get(r)??new Set;i.add(e),this.onInitCallbacks.set(r,i);let o=this.instances.get(r);return o&&e(o,r),()=>{i.delete(e)}}invokeOnInitCallbacks(e,n){let r=this.onInitCallbacks.get(n);if(r)for(let i of r)try{i(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let r=this.instances.get(e);if(!r&&this.component&&(r=this.component.instanceFactory(this.container,{instanceIdentifier:It(e),options:n}),this.instances.set(e,r),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(r,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,r)}catch{}return r||null}normalizeInstanceIdentifier(e=A){return this.component?this.component.multipleInstances?e:A:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function It(t){return t===A?void 0:t}function xt(t){return t.instantiationMode==="EAGER"}var $=class{constructor(e){this.name=e,this.providers=new Map}addComponent(e){let n=this.getProvider(e.name);if(n.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);n.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);let n=new G(e,this);return this.providers.set(e,n),n}getProviders(){return Array.from(this.providers.values())}};var Rt=[],u;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(u||(u={}));var Ot={debug:u.DEBUG,verbose:u.VERBOSE,info:u.INFO,warn:u.WARN,error:u.ERROR,silent:u.SILENT},Pt=u.INFO,Bt={[u.DEBUG]:"log",[u.VERBOSE]:"log",[u.INFO]:"info",[u.WARN]:"warn",[u.ERROR]:"error"},Nt=(t,e,...n)=>{if(e<t.logLevel)return;let r=new Date().toISOString(),i=Bt[e];if(i)console[i](`[${r}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)},S=class{constructor(e){this.name=e,this._logLevel=Pt,this._logHandler=Nt,this._userLogHandler=null,Rt.push(this)}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in u))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Ot[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,u.DEBUG,...e),this._logHandler(this,u.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,u.VERBOSE,...e),this._logHandler(this,u.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,u.INFO,...e),this._logHandler(this,u.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,u.WARN,...e),this._logHandler(this,u.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,u.ERROR,...e),this._logHandler(this,u.ERROR,...e)}};var Mt=(t,e)=>e.some(n=>t instanceof n),xe,Re;function Lt(){return xe||(xe=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function $t(){return Re||(Re=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var Oe=new WeakMap,X=new WeakMap,Pe=new WeakMap,J=new WeakMap,Z=new WeakMap;function Ft(t){let e=new Promise((n,r)=>{let i=()=>{t.removeEventListener("success",o),t.removeEventListener("error",s)},o=()=>{n(m(t.result)),i()},s=()=>{r(t.error),i()};t.addEventListener("success",o),t.addEventListener("error",s)});return e.then(n=>{n instanceof IDBCursor&&Oe.set(n,t)}).catch(()=>{}),Z.set(e,t),e}function Ht(t){if(X.has(t))return;let e=new Promise((n,r)=>{let i=()=>{t.removeEventListener("complete",o),t.removeEventListener("error",s),t.removeEventListener("abort",s)},o=()=>{n(),i()},s=()=>{r(t.error||new DOMException("AbortError","AbortError")),i()};t.addEventListener("complete",o),t.addEventListener("error",s),t.addEventListener("abort",s)});X.set(t,e)}var Y={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return X.get(t);if(e==="objectStoreNames")return t.objectStoreNames||Pe.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return m(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function Be(t){Y=t(Y)}function jt(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){let r=t.call(F(this),e,...n);return Pe.set(r,e.sort?e.sort():[e]),m(r)}:$t().includes(t)?function(...e){return t.apply(F(this),e),m(Oe.get(this))}:function(...e){return m(t.apply(F(this),e))}}function zt(t){return typeof t=="function"?jt(t):(t instanceof IDBTransaction&&Ht(t),Mt(t,Lt())?new Proxy(t,Y):t)}function m(t){if(t instanceof IDBRequest)return Ft(t);if(J.has(t))return J.get(t);let e=zt(t);return e!==t&&(J.set(t,e),Z.set(e,t)),e}var F=t=>Z.get(t);function Me(t,e,{blocked:n,upgrade:r,blocking:i,terminated:o}={}){let s=indexedDB.open(t,e),a=m(s);return r&&s.addEventListener("upgradeneeded",c=>{r(m(s.result),c.oldVersion,c.newVersion,m(s.transaction),c)}),n&&s.addEventListener("blocked",c=>n(c.oldVersion,c.newVersion,c)),a.then(c=>{o&&c.addEventListener("close",()=>o()),i&&c.addEventListener("versionchange",l=>i(l.oldVersion,l.newVersion,l))}).catch(()=>{}),a}var Ut=["get","getKey","getAll","getAllKeys","count"],Wt=["put","add","delete","clear"],Q=new Map;function Ne(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(Q.get(e))return Q.get(e);let n=e.replace(/FromIndex$/,""),r=e!==n,i=Wt.includes(n);if(!(n in(r?IDBIndex:IDBObjectStore).prototype)||!(i||Ut.includes(n)))return;let o=async function(s,...a){let c=this.transaction(s,i?"readwrite":"readonly"),l=c.store;return r&&(l=l.index(a.shift())),(await Promise.all([l[n](...a),i&&c.done]))[0]};return Q.set(e,o),o}Be(t=>({...t,get:(e,n,r)=>Ne(e,n)||t.get(e,n,r),has:(e,n)=>!!Ne(e,n)||t.has(e,n)}));var te=class{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(Vt(n)){let r=n.getImmediate();return`${r.library}/${r.version}`}else return null}).filter(n=>n).join(" ")}};function Vt(t){return t.getComponent()?.type==="VERSION"}var ne="@firebase/app",Le="0.16.2";var E=new S("@firebase/app"),Kt="@firebase/app-compat",qt="@firebase/analytics-compat",Gt="@firebase/analytics",Jt="@firebase/app-check-compat",Xt="@firebase/app-check",Yt="@firebase/auth",Zt="@firebase/auth-compat",Qt="@firebase/database",en="@firebase/data-connect",tn="@firebase/database-compat",nn="@firebase/functions",rn="@firebase/functions-compat",on="@firebase/installations",sn="@firebase/installations-compat",an="@firebase/messaging",cn="@firebase/messaging-compat",ln="@firebase/performance",un="@firebase/performance-compat",dn="@firebase/remote-config",fn="@firebase/remote-config-compat",hn="@firebase/storage",pn="@firebase/storage-compat",gn="@firebase/firestore",mn="@firebase/ai",bn="@firebase/firestore-compat",yn="firebase";var re="[DEFAULT]",wn={[ne]:"fire-core",[Kt]:"fire-core-compat",[Gt]:"fire-analytics",[qt]:"fire-analytics-compat",[Xt]:"fire-app-check",[Jt]:"fire-app-check-compat",[Yt]:"fire-auth",[Zt]:"fire-auth-compat",[Qt]:"fire-rtdb",[en]:"fire-data-connect",[tn]:"fire-rtdb-compat",[nn]:"fire-fn",[rn]:"fire-fn-compat",[on]:"fire-iid",[sn]:"fire-iid-compat",[an]:"fire-fcm",[cn]:"fire-fcm-compat",[ln]:"fire-perf",[un]:"fire-perf-compat",[dn]:"fire-rc",[fn]:"fire-rc-compat",[hn]:"fire-gcs",[pn]:"fire-gcs-compat",[gn]:"fire-fst",[bn]:"fire-fst-compat",[mn]:"fire-vertex","fire-js":"fire-js",[yn]:"fire-js-all"};var x=new Map,En=new Map,ie=new Map;function $e(t,e){try{t.container.addComponent(e)}catch(n){E.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function T(t){let e=t.name;if(ie.has(e))return E.debug(`There were multiple attempts to register component ${e}.`),!1;ie.set(e,t);for(let n of x.values())$e(n,t);for(let n of En.values())$e(n,t);return!0}function ce(t,e){let n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}var _n={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},w=new k("app","Firebase",_n);var oe=class{constructor(e,n,r){this._isDeleted=!1,this._options={...e},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=r,this.container.addComponent(new g("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw w.create("app-deleted",{appName:this._name})}};function le(t,e={}){let n=t;typeof e!="object"&&(e={name:e});let r={name:re,automaticDataCollectionEnabled:!0,...e},i=r.name;if(typeof i!="string"||!i)throw w.create("bad-app-name",{appName:String(i)});if(n||(n=q()),!n)throw w.create("no-options");let o=x.get(i);if(o)if(L(n,o.options)){if(L(r,o.config))return o;throw w.create("duplicate-app",{appName:i,mismatchedParam:"config",oldValue:JSON.stringify(o.config),newValue:JSON.stringify(r)})}else throw w.create("duplicate-app",{appName:i,mismatchedParam:"options",oldValue:JSON.stringify(o.options),newValue:JSON.stringify(n)});let s=new $(i);for(let c of ie.values())s.addComponent(c);let a=new oe(n,r,s);return x.set(i,a),a}function ze(t=re){let e=x.get(t);if(!e&&t===re&&q())return le();if(!e)throw w.create("no-app",{appName:t});return e}function Ue(){return Array.from(x.values())}function C(t,e,n){let r=wn[t]??t;n&&(r+=`-${n}`);let i=r.match(/\s|\//),o=e.match(/\s|\//);if(i||o){let s=[`Unable to register library "${r}" with version "${e}":`];i&&s.push(`library name "${r}" contains illegal characters (whitespace or "/")`),i&&o&&s.push("and"),o&&s.push(`version name "${e}" contains illegal characters (whitespace or "/")`),E.warn(s.join(" "));return}T(new g(`${r}-version`,()=>({library:r,version:e}),"VERSION"))}var vn="firebase-heartbeat-database",kn=1,R="firebase-heartbeat-store",ee=null;function We(){return ee||(ee=Me(vn,kn,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(R)}catch(n){console.warn(n)}}}}).catch(t=>{throw w.create("idb-open",{originalErrorMessage:t.message})})),ee}async function An(t){try{let n=(await We()).transaction(R),r=await n.objectStore(R).get(Ve(t));return await n.done,r}catch(e){if(e instanceof v)E.warn(e.message);else{let n=w.create("idb-get",{originalErrorMessage:e?.message});E.warn(n.message)}}}async function Fe(t,e){try{let r=(await We()).transaction(R,"readwrite");await r.objectStore(R).put(e,Ve(t)),await r.done}catch(n){if(n instanceof v)E.warn(n.message);else{let r=w.create("idb-set",{originalErrorMessage:n?.message});E.warn(r.message)}}}function Ve(t){return`${t.name}!${t.options.appId}`}var Cn=1024,Sn=30,se=class{constructor(e){this.container=e,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new ae(n),this._heartbeatsCachePromise=this._storage.read().then(r=>(this._heartbeatsCache=r,r))}async triggerHeartbeat(){try{let n=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=He();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(i=>i.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:n}),this._heartbeatsCache.heartbeats.length>Sn){let i=Dn(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(i,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(e){E.warn(e)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";let e=He(),{heartbeatsToSend:n,unsentEntries:r}=Tn(this._heartbeatsCache.heartbeats),i=V(JSON.stringify({version:2,heartbeats:n}));return this._heartbeatsCache.lastSentHeartbeatDate=e,r.length>0?(this._heartbeatsCache.heartbeats=r,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),i}catch(e){return E.warn(e),""}}};function He(){return new Date().toISOString().substring(0,10)}function Tn(t,e=Cn){let n=[],r=t.slice();for(let i of t){let o=n.find(s=>s.agent===i.agent);if(o){if(o.dates.push(i.date),je(n)>e){o.dates.pop();break}}else if(n.push({agent:i.agent,dates:[i.date]}),je(n)>e){n.pop();break}r=r.slice(1)}return{heartbeatsToSend:n,unsentEntries:r}}var ae=class{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return I()?Te().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await An(this.app);return n?.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){let r=await this.read();return Fe(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??r.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){let r=await this.read();return Fe(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??r.lastSentHeartbeatDate,heartbeats:[...r.heartbeats,...e.heartbeats]})}else return}};function je(t){return V(JSON.stringify({version:2,heartbeats:t})).length}function Dn(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let r=1;r<t.length;r++)t[r].date<n&&(n=t[r].date,e=r);return e}function In(t){T(new g("platform-logger",e=>new te(e),"PRIVATE")),T(new g("heartbeat",e=>new se(e),"PRIVATE")),C(ne,Le,t),C(ne,Le,"esm2020"),C("fire-js","")}In("");var xn="firebase",Rn="12.19.0";C(xn,Rn,"app");var fe=new Map,Ye={activated:!1,tokenObservers:[]},On={initialized:!1,enabled:!1};function d(t){return fe.get(t)||{...Ye}}function Pn(t,e){return fe.set(t,e),fe.get(t)}function U(){return On}var Ze="https://content-firebaseappcheck.googleapis.com/v1";var Bn="exchangeRecaptchaEnterpriseToken",Nn="exchangeDebugToken",Ke={RETRIAL_MIN_WAIT:30*1e3,RETRIAL_MAX_WAIT:960*1e3},Mn=1440*60*1e3;var he=class{constructor(e,n,r,i,o){if(this.operation=e,this.retryPolicy=n,this.getWaitDuration=r,this.lowerBound=i,this.upperBound=o,this.pending=null,this.nextErrorWaitInterval=i,i>o)throw new Error("Proactive refresh lower bound greater than upper bound!")}start(){this.nextErrorWaitInterval=this.lowerBound,this.process(!0).catch(()=>{})}stop(){this.pending&&(this.pending.reject("cancelled"),this.pending=null)}isRunning(){return!!this.pending}async process(e){this.stop();try{this.pending=new y,this.pending.promise.catch(n=>{}),await Ln(this.getNextRun(e)),this.pending.resolve(),await this.pending.promise,this.pending=new y,this.pending.promise.catch(n=>{}),await this.operation(),this.pending.resolve(),await this.pending.promise,this.process(!0).catch(()=>{})}catch(n){this.retryPolicy(n)?this.process(!1).catch(()=>{}):this.stop()}}getNextRun(e){if(e)return this.nextErrorWaitInterval=this.lowerBound,this.getWaitDuration();{let n=this.nextErrorWaitInterval;return this.nextErrorWaitInterval*=2,this.nextErrorWaitInterval>this.upperBound&&(this.nextErrorWaitInterval=this.upperBound),n}}};function Ln(t){return new Promise(e=>{setTimeout(e,t)})}var $n={"already-initialized":"You have already called initializeAppCheck() for FirebaseApp {$appName} with different options. To avoid this error, call initializeAppCheck() with the same options as when it was originally called. This will return the already initialized instance.","use-before-activation":"App Check is being used before initializeAppCheck() is called for FirebaseApp {$appName}. Call initializeAppCheck() before instantiating other Firebase services.","fetch-network-error":"Fetch failed to connect to a network. Check Internet connection. Original error: {$originalErrorMessage}.","fetch-parse-error":"Fetch client could not parse response. Original error: {$originalErrorMessage}.","fetch-status-error":"Fetch server returned an HTTP error status. HTTP status: {$httpStatus}.","storage-open":"Error thrown when opening storage. Original error: {$originalErrorMessage}.","storage-get":"Error thrown when reading from storage. Original error: {$originalErrorMessage}.","storage-set":"Error thrown when writing to storage. Original error: {$originalErrorMessage}.","recaptcha-error":"ReCAPTCHA error.","initial-throttle":"{$httpStatus} error. Attempts allowed again after {$time}",throttled:"Requests throttled due to previous {$httpStatus} error. Attempts allowed again after {$time}"},h=new k("appCheck","AppCheck",$n);function qe(t=!1){return t?self.grecaptcha?.enterprise:self.grecaptcha}function me(t){if(!d(t).activated)throw h.create("use-before-activation",{appName:t.name})}function Qe(t){let e=Math.round(t/1e3),n=Math.floor(e/(3600*24)),r=Math.floor((e-n*3600*24)/3600),i=Math.floor((e-n*3600*24-r*3600)/60),o=e-n*3600*24-r*3600-i*60,s="";return n&&(s+=H(n)+"d:"),r&&(s+=H(r)+"h:"),s+=H(i)+"m:"+H(o)+"s",s}function H(t){return t===0?"00":t>=10?t.toString():"0"+t}async function be({url:t,body:e},n){let r={"Content-Type":"application/json"},i=n.getImmediate({optional:!0});if(i){let p=await i.getHeartbeatsHeader();p&&(r["X-Firebase-Client"]=p)}let o={method:"POST",body:JSON.stringify(e),headers:r},s;try{s=await fetch(t,o)}catch(p){throw h.create("fetch-network-error",{originalErrorMessage:p?.message})}if(s.status!==200)throw h.create("fetch-status-error",{httpStatus:s.status});let a;try{a=await s.json()}catch(p){throw h.create("fetch-parse-error",{originalErrorMessage:p?.message})}let c=a.ttl.match(/^([\d.]+)(s)$/);if(!c||!c[2]||isNaN(Number(c[1])))throw h.create("fetch-parse-error",{originalErrorMessage:`ttl field (timeToLive) is not in standard Protobuf Duration format: ${a.ttl}`});let l=Number(c[1])*1e3,b=Date.now();return{token:a.token,expireTimeMillis:b+l,issuedAtTimeMillis:b}}function Fn(t,e){let{projectId:n,appId:r,apiKey:i}=t.options;return{url:`${Ze}/projects/${n}/apps/${r}:${Bn}?key=${i}`,body:{recaptcha_enterprise_token:e}}}function et(t,e){let{projectId:n,appId:r,apiKey:i}=t.options;return{url:`${Ze}/projects/${n}/apps/${r}:${Nn}?key=${i}`,body:{debug_token:e}}}var Hn="firebase-app-check-database",jn=1,O="firebase-app-check-store",tt="debug-token",j=null;function nt(){return j||(j=new Promise((t,e)=>{try{let n=indexedDB.open(Hn,jn);n.onsuccess=r=>{t(r.target.result)},n.onerror=r=>{e(h.create("storage-open",{originalErrorMessage:r.target.error?.message}))},n.onupgradeneeded=r=>{let i=r.target.result;switch(r.oldVersion){case 0:i.createObjectStore(O,{keyPath:"compositeKey"})}}}catch(n){e(h.create("storage-open",{originalErrorMessage:n?.message}))}}),j)}function zn(t){return it(ot(t))}function Un(t,e){return rt(ot(t),e)}function Wn(t){return rt(tt,t)}function Vn(){return it(tt)}async function rt(t,e){let r=(await nt()).transaction(O,"readwrite"),o=r.objectStore(O).put({compositeKey:t,value:e});return new Promise((s,a)=>{o.onsuccess=c=>{s()},r.onerror=c=>{a(h.create("storage-set",{originalErrorMessage:c.target.error?.message}))}})}async function it(t){let n=(await nt()).transaction(O,"readonly"),i=n.objectStore(O).get(t);return new Promise((o,s)=>{i.onsuccess=a=>{let c=a.target.result;o(c?c.value:void 0)},n.onerror=a=>{s(h.create("storage-get",{originalErrorMessage:a.target.error?.message}))}})}function ot(t){return`${t.options.appId}-${t.name}`}var _=new S("@firebase/app-check");async function Kn(t){if(I()){let e;try{e=await zn(t)}catch(n){_.warn(`Failed to read token from IndexedDB. Error: ${n}`)}return e}}function ue(t,e){return I()?Un(t,e).catch(n=>{_.warn(`Failed to write token to IndexedDB. Error: ${n}`)}):Promise.resolve()}async function qn(t){let e;try{e=await Vn()}catch{}if(e)return e;{let n=crypto.randomUUID(),r=`To use this token for app debugging, register it with your project.

Firebase App Check debug token: ${n}

`,i=t?.options.appId,o=t?.options.projectId;return o&&i?r+=`You can do so in the Firebase Console:
https://console.firebase.google.com/project/${o}/appcheck/apps?selectedAppId=${i}

Or using the Firebase CLI:
firebase appcheck:debugtokens:create ${n} --project ${o} --app ${i}

`:r+=`You will need to add it to your app's App Check settings in the Firebase Console for it to work.

`,r+=`Note: To keep your project secure, please revoke and delete this token using the
Firebase Console or the CLI (\`firebase appcheck:debugtokens:delete\`) when you finish debugging.

Warning: This debug token is a secret and should not be shared or uploaded to source code.

Debug Token Guide: https://firebase.google.com/docs/app-check/web/debug-provider
Firebase CLI install instructions: https://firebase.google.com/docs/cli
`,console.log(r),Wn(n).catch(s=>_.warn(`Failed to persist debug token to IndexedDB. Error: ${s}`)),n}}function ye(){return U().enabled}async function we(){let t=U();if(t.enabled&&t.token)return t.token.promise;throw Error(`
            Can't get debug token in production mode.
        `)}function Gn(t){let e=K(),n=U();if(n.initialized=!0,typeof e.FIREBASE_APPCHECK_DEBUG_TOKEN!="string"&&e.FIREBASE_APPCHECK_DEBUG_TOKEN!==!0)return;n.enabled=!0;let r=new y;n.token=r,typeof e.FIREBASE_APPCHECK_DEBUG_TOKEN=="string"?r.resolve(e.FIREBASE_APPCHECK_DEBUG_TOKEN):r.resolve(qn(t))}var Jn={error:"UNKNOWN_ERROR"};function Xn(t){return M.encodeString(JSON.stringify(t),!1)}async function pe(t,e=!1,n=!1){let r=t.app;me(r);let i=d(r),o=i.token,s;if(o&&!D(o)&&(i.token=void 0,o=void 0),!o){let l=await i.cachedTokenPromise;l&&(D(l)?o=l:await ue(r,void 0))}if(!e&&o&&D(o))return{token:o.token};let a=!1;if(ye())try{let l=await we();i.exchangeTokenPromise||(i.exchangeTokenPromise=be(et(r,l),t.heartbeatServiceProvider).finally(()=>{i.exchangeTokenPromise=void 0}),a=!0);let b=await i.exchangeTokenPromise;return await ue(r,b),i.token=b,{token:b.token}}catch(l){return l.code==="appCheck/throttled"||l.code==="appCheck/initial-throttle"?_.warn(l.message):n&&_.error(l),de(l)}try{i.exchangeTokenPromise||(i.exchangeTokenPromise=i.provider.getToken().finally(()=>{i.exchangeTokenPromise=void 0}),a=!0),o=await d(r).exchangeTokenPromise}catch(l){l.code==="appCheck/throttled"||l.code==="appCheck/initial-throttle"?_.warn(l.message):n&&_.error(l),s=l}let c;return o?s?D(o)?c={token:o.token,internalError:s}:c=de(s):(c={token:o.token},i.token=o,await ue(r,o)):c=de(s),a&&lt(r,c),c}async function st(t){let e=t.app;me(e);let{provider:n}=d(e);if(ye()){let r=await we(),i=et(e,r);i.body.limited_use=!0;let{token:o}=await be(i,t.heartbeatServiceProvider);return{token:o}}else{let{token:r}=await n.getToken(!0);return{token:r}}}function at(t,e,n,r){let{app:i}=t,o=d(i),s={next:n,error:r,type:e};if(o.tokenObservers=[...o.tokenObservers,s],o.token&&D(o.token)){let a=o.token;Promise.resolve().then(()=>{n({token:a.token}),Ge(t)}).catch(()=>{})}o.cachedTokenPromise.then(()=>Ge(t))}function ct(t,e){let n=d(t),r=n.tokenObservers.filter(i=>i.next!==e);r.length===0&&n.tokenRefresher&&n.tokenRefresher.isRunning()&&n.tokenRefresher.stop(),n.tokenObservers=r}function Ge(t){let{app:e}=t,n=d(e),r=n.tokenRefresher;r||(r=Yn(t),n.tokenRefresher=r),!r.isRunning()&&n.isTokenAutoRefreshEnabled&&r.start()}function Yn(t){let{app:e}=t;return new he(async()=>{let n=d(e),r;if(n.token?r=await pe(t,!0):r=await pe(t),r.error)throw r.error;if(r.internalError)throw r.internalError},()=>!0,()=>{let n=d(e);if(n.token){let r=n.token.issuedAtTimeMillis+(n.token.expireTimeMillis-n.token.issuedAtTimeMillis)*.5+3e5,i=n.token.expireTimeMillis-300*1e3;return r=Math.min(r,i),Math.max(0,r-Date.now())}else return 0},Ke.RETRIAL_MIN_WAIT,Ke.RETRIAL_MAX_WAIT)}function lt(t,e){let n=d(t).tokenObservers;for(let r of n)try{r.type==="EXTERNAL"&&e.error!=null?r.error(e.error):r.next(e)}catch{}}function D(t){return t.expireTimeMillis-Date.now()>0}function de(t){return{token:Xn(Jn),error:t}}var ge=class{constructor(e,n){this.app=e,this.heartbeatServiceProvider=n}_delete(){let{tokenObservers:e}=d(this.app);for(let n of e)ct(this.app,n.next);return Promise.resolve()}};function Zn(t,e){return new ge(t,e)}function Qn(t){return{getToken:e=>pe(t,e),getLimitedUseToken:()=>st(t),addTokenListener:e=>at(t,"INTERNAL",e),removeTokenListener:e=>ct(t.app,e)}}var er="@firebase/app-check",tr="0.13.1";var nr="https://www.google.com/recaptcha/enterprise.js";function rr(t,e){let n=new y,r=d(t);r.reCAPTCHAState={initialized:n};let i=ir(t),o=qe(!0);return o?Je(t,e,o,i,n):ar(()=>{let s=qe(!0);if(!s)throw new Error("no recaptcha");Je(t,e,s,i,n)}),n.promise}function Je(t,e,n,r,i){n.ready(()=>{sr(t,e,n,r),i.resolve(n)})}function ir(t){let e=`fire_app_check_${t.name}`,n=document.createElement("div");return n.id=e,n.style.display="none",document.body.appendChild(n),e}async function or(t){me(t);let n=await d(t).reCAPTCHAState.initialized.promise;return new Promise((r,i)=>{let o=d(t).reCAPTCHAState;n.ready(()=>{r(n.execute(o.widgetId,{action:"fire_app_check"}))})})}function sr(t,e,n,r){let i=n.render(r,{sitekey:e,size:"invisible",callback:()=>{d(t).reCAPTCHAState.succeeded=!0},"error-callback":()=>{d(t).reCAPTCHAState.succeeded=!1}}),o=d(t);o.reCAPTCHAState={...o.reCAPTCHAState,widgetId:i}}function ar(t){let e=document.createElement("script");e.src=nr+"?render=explicit",e.onload=t,document.head.appendChild(e)}var z=class t{constructor(e){this._siteKey=e,this._throttleData=null}async getToken(e=!1){lr(this._throttleData);let n=await or(this._app).catch(i=>{throw h.create("recaptcha-error")});if(!d(this._app).reCAPTCHAState?.succeeded)throw h.create("recaptcha-error");let r;try{let i=Fn(this._app,n);e&&(i.body.limited_use=!0),r=await be(i,this._heartbeatServiceProvider)}catch(i){throw i.code?.includes("fetch-status-error")?(this._throttleData=cr(Number(i.customData?.httpStatus),this._throttleData),h.create("initial-throttle",{time:Qe(this._throttleData.allowRequestsAfter-Date.now()),httpStatus:this._throttleData.httpStatus})):i}return this._throttleData=null,r}initialize(e){this._app=e,this._heartbeatServiceProvider=ce(e,"heartbeat"),rr(e,this._siteKey).catch(()=>{})}isEqual(e){return e instanceof t?this._siteKey===e._siteKey:!1}};function cr(t,e){if(t===404||t===403)return{backoffCount:1,allowRequestsAfter:Date.now()+Mn,httpStatus:t};{let n=e?e.backoffCount:0,r=De(n,1e3,2);return{backoffCount:n+1,allowRequestsAfter:Date.now()+r,httpStatus:t}}}function lr(t){if(t&&Date.now()-t.allowRequestsAfter<=0)throw h.create("throttled",{time:Qe(t.allowRequestsAfter-Date.now()),httpStatus:t.httpStatus})}function ut(t=ze(),e){t=Ie(t);let n=ce(t,"app-check");if(U().initialized||Gn(t),ye()&&we().then(i=>{console.log(`Firebase App Check debug token: ${i}`)}),n.isInitialized()){let i=n.getImmediate(),o=n.getOptions();if(o&&!!o.isTokenAutoRefreshEnabled==!!e.isTokenAutoRefreshEnabled&&o.provider?.isEqual(e.provider))return i;throw h.create("already-initialized",{appName:t.name})}let r=n.initialize({options:e});return ur(t,e.provider,e.isTokenAutoRefreshEnabled),d(t).isTokenAutoRefreshEnabled&&at(r,"INTERNAL",()=>{}),r}function ur(t,e,n=!1){let r=Pn(t,{...Ye});r.activated=!0,r.provider=e,r.cachedTokenPromise=Kn(t).then(i=>(i&&D(i)&&(r.token=i,lt(t,{token:i.token})),i)),r.isTokenAutoRefreshEnabled=n&&t.automaticDataCollectionEnabled,!t.automaticDataCollectionEnabled&&n&&_.warn("`isTokenAutoRefreshEnabled` is true but `automaticDataCollectionEnabled` was set to false during `initializeApp()`. This blocks automatic token refresh."),r.provider.initialize(t)}function dt(t){return st(t)}var dr="app-check",Xe="app-check-internal";function fr(){T(new g(dr,t=>{let e=t.getProvider("app").getImmediate(),n=t.getProvider("heartbeat");return Zn(e,n)},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((t,e,n)=>{t.getProvider(Xe).initialize()})),T(new g(Xe,t=>{let e=t.getProvider("app-check").getImmediate();return Qn(e)},"PUBLIC").setInstantiationMode("EXPLICIT")),C(er,tr)}fr();var Ee;async function ft(){if(!Ee){let t="Termleaf-web-attestation",e=Ue().find(n=>n.name===t)??le(f,t);Ee=ut(e,{provider:new z(f.siteKey)})}return(await dt(Ee)).token}async function ht(t,e,n,r,i){let o=await N(t),s=await fetch(o,{redirect:"error",referrerPolicy:"no-referrer",method:"POST",signal:i,cache:"no-store",credentials:"omit",headers:{"Content-Type":"application/json",Authorization:"Bearer "+e,"X-Firebase-AppCheck":n},body:JSON.stringify(r)}),a=await s.json().catch(()=>({}));if(!s.ok||typeof a.text!="string"||!a.text.trim())throw Error(a.error||"Online Gemini could not reply. Please try again.");return{text:a.text,route:"Cloud with permission"}}window.addEventListener("message",async t=>{if(window.parent===window||t.source!==window.parent||!/^chrome-extension:\/\/[a-p]{32}$/.test(t.origin)||t.data?.type!=="termleaf-clip-reply"||t.ports.length!==1)return;let e=t.ports[0];try{let{address:n,token:r,payload:i}=t.data;if(typeof n!="string"||typeof r!="string"||r.length>16384||typeof i?.text!="string")throw Error("Invalid clipping request.");e.postMessage(await ht(await N(n),r,await ft(),i,AbortSignal.timeout(75e3)))}catch(n){e.postMessage({error:n instanceof Error?n.message:"Online Gemini could not connect."})}finally{e.close()}});})();
/*! Bundled license information:

@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/logger/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/component/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

firebase/app/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
*/
