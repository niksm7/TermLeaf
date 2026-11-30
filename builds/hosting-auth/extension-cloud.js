"use strict";(()=>{var h={projectId:"termleaf-515623",appId:"1:87617095209:web:841265fcabcdbb6e0efe38",apiKey:"AIzaSyAZwd6pXjSG1W6ClvfyDm4ZC3Ae34jlRA0",authDomain:"termleaf-515623.firebaseapp.com",messagingSenderId:"87617095209",siteKey:"6LdRKC8uAAAAAMoDX_bs4yYFH63aomuvn9XmjbWW"};var ye=()=>{};var Ae=function(t){let e=[],n=0;for(let r=0;r<t.length;r++){let i=t.charCodeAt(r);i<128?e[n++]=i:i<2048?(e[n++]=i>>6|192,e[n++]=i&63|128):(i&64512)===55296&&r+1<t.length&&(t.charCodeAt(r+1)&64512)===56320?(i=65536+((i&1023)<<10)+(t.charCodeAt(++r)&1023),e[n++]=i>>18|240,e[n++]=i>>12&63|128,e[n++]=i>>6&63|128,e[n++]=i&63|128):(e[n++]=i>>12|224,e[n++]=i>>6&63|128,e[n++]=i&63|128)}return e},dt=function(t){let e=[],n=0,r=0;for(;n<t.length;){let i=t[n++];if(i<128)e[r++]=String.fromCharCode(i);else if(i>191&&i<224){let o=t[n++];e[r++]=String.fromCharCode((i&31)<<6|o&63)}else if(i>239&&i<365){let o=t[n++],s=t[n++],c=t[n++],a=((i&7)<<18|(o&63)<<12|(s&63)<<6|c&63)-65536;e[r++]=String.fromCharCode(55296+(a>>10)),e[r++]=String.fromCharCode(56320+(a&1023))}else{let o=t[n++],s=t[n++];e[r++]=String.fromCharCode((i&15)<<12|(o&63)<<6|s&63)}}return e.join("")},B={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,r=[];for(let i=0;i<t.length;i+=3){let o=t[i],s=i+1<t.length,c=s?t[i+1]:0,a=i+2<t.length,l=a?t[i+2]:0,b=o>>2,p=(o&3)<<4|c>>4,P=(c&15)<<2|l>>6,N=l&63;a||(N=64,s||(P=64)),r.push(n[b],n[p],n[P],n[N])}return r.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(Ae(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):dt(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();let n=e?this.charToByteMapWebSafe_:this.charToByteMap_,r=[];for(let i=0;i<t.length;){let o=n[t.charAt(i++)],c=i<t.length?n[t.charAt(i)]:0;++i;let l=i<t.length?n[t.charAt(i)]:64;++i;let p=i<t.length?n[t.charAt(i)]:64;if(++i,o==null||c==null||l==null||p==null)throw new U;let P=o<<2|c>>4;if(r.push(P),l!==64){let N=c<<4&240|l>>2;if(r.push(N),p!==64){let ut=l<<6&192|p;r.push(ut)}}}return r},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}},U=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},pt=function(t){let e=Ae(t);return B.encodeByteArray(e,!0)},W=function(t){return pt(t).replace(/\./g,"")},Ce=function(t){try{return B.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};function V(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}var gt=()=>V().__FIREBASE_DEFAULTS__,mt=()=>{if(typeof process>"u"||typeof process.env>"u")return;let t=process.env.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},bt=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let e=t&&Ce(t[1]);return e&&JSON.parse(e)},Et=()=>{try{return ye()||gt()||mt()||bt()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}};var K=()=>Et()?.config;var E=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}wrapCallback(e){return(n,r)=>{n?this.reject(n):this.resolve(r),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(n):e(n,r))}}};function I(){try{return typeof indexedDB=="object"}catch{return!1}}function ve(){return new Promise((t,e)=>{try{let n=!0,r="validate-browser-context-for-indexeddb-analytics-module",i=self.indexedDB.open(r);i.onsuccess=()=>{i.result.close(),n||self.indexedDB.deleteDatabase(r),t(!0)},i.onupgradeneeded=()=>{n=!1},i.onerror=()=>{e(i.error?.message||"")}}catch(n){e(n)}})}var _t="FirebaseError",A=class t extends Error{constructor(e,n,r){super(n),this.code=e,this.customData=r,this.name=_t,Object.setPrototypeOf(this,t.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,C.prototype.create)}},C=class{constructor(e,n,r){this.service=e,this.serviceName=n,this.errors=r}create(e,...n){let r=n[0]||{},i=`${this.service}/${e}`,o=this.errors[e],s=o?yt(o,r):"Error",c=`${this.serviceName}: ${s} (${i}).`;return new A(i,c,r)}};function yt(t,e){try{let n=0,r="";for(;n<t.length;){let i=t.indexOf("{$",n);if(i===-1){r+=t.substring(n);break}let o=t.indexOf("}",i+2);if(o===-1){r+=t.substring(n);break}let s=t.substring(i+2,o),c=e[s];r+=t.substring(n,i)+(c!=null?String(c):`<${s}?>`),n=o+1}return r}catch{return t}}function M(t,e){if(t===e)return!0;let n=Object.keys(t),r=Object.keys(e);for(let i of n){if(!r.includes(i))return!1;let o=t[i],s=e[i];if(we(o)&&we(s)){if(!M(o,s))return!1}else if(o!==s)return!1}for(let i of r)if(!n.includes(i))return!1;return!0}function we(t){return t!==null&&typeof t=="object"}var wt=1e3,At=2,Ct=14400*1e3,vt=.5;function ke(t,e=wt,n=At){let r=e*Math.pow(n,t),i=Math.round(vt*r*(Math.random()-.5)*2);return Math.min(Ct,r+i)}function Te(t){return t&&t._delegate?t._delegate:t}var g=class{constructor(e,n,r){this.name=e,this.instanceFactory=n,this.type=r,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}};var v="[DEFAULT]";var G=class{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){let n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){let r=new E;if(this.instancesDeferred.set(n,r),this.isInitialized(n)||this.shouldAutoInitialize())try{let i=this.getOrInitializeService({instanceIdentifier:n});i&&r.resolve(i)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){let n=this.normalizeInstanceIdentifier(e?.identifier),r=e?.optional??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(i){if(r)return null;throw i}else{if(r)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Tt(e))try{this.getOrInitializeService({instanceIdentifier:v})}catch{}for(let[n,r]of this.instancesDeferred.entries()){let i=this.normalizeInstanceIdentifier(n);try{let o=this.getOrInitializeService({instanceIdentifier:i});r.resolve(o)}catch{}}}}clearInstance(e=v){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){let e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=v){return this.instances.has(e)}getOptions(e=v){return this.instancesOptions.get(e)||{}}initialize(e={}){let{options:n={}}=e,r=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(r))throw Error(`${this.name}(${r}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let i=this.getOrInitializeService({instanceIdentifier:r,options:n});for(let[o,s]of this.instancesDeferred.entries()){let c=this.normalizeInstanceIdentifier(o);r===c&&s.resolve(i)}return i}onInit(e,n){let r=this.normalizeInstanceIdentifier(n),i=this.onInitCallbacks.get(r)??new Set;i.add(e),this.onInitCallbacks.set(r,i);let o=this.instances.get(r);return o&&e(o,r),()=>{i.delete(e)}}invokeOnInitCallbacks(e,n){let r=this.onInitCallbacks.get(n);if(r)for(let i of r)try{i(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let r=this.instances.get(e);if(!r&&this.component&&(r=this.component.instanceFactory(this.container,{instanceIdentifier:kt(e),options:n}),this.instances.set(e,r),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(r,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,r)}catch{}return r||null}normalizeInstanceIdentifier(e=v){return this.component?this.component.multipleInstances?e:v:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function kt(t){return t===v?void 0:t}function Tt(t){return t.instantiationMode==="EAGER"}var $=class{constructor(e){this.name=e,this.providers=new Map}addComponent(e){let n=this.getProvider(e.name);if(n.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);n.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);let n=new G(e,this);return this.providers.set(e,n),n}getProviders(){return Array.from(this.providers.values())}};var Dt=[],f;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(f||(f={}));var St={debug:f.DEBUG,verbose:f.VERBOSE,info:f.INFO,warn:f.WARN,error:f.ERROR,silent:f.SILENT},It=f.INFO,Ot={[f.DEBUG]:"log",[f.VERBOSE]:"log",[f.INFO]:"info",[f.WARN]:"warn",[f.ERROR]:"error"},xt=(t,e,...n)=>{if(e<t.logLevel)return;let r=new Date().toISOString(),i=Ot[e];if(i)console[i](`[${r}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)},T=class{constructor(e){this.name=e,this._logLevel=It,this._logHandler=xt,this._userLogHandler=null,Dt.push(this)}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in f))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?St[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,f.DEBUG,...e),this._logHandler(this,f.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,f.VERBOSE,...e),this._logHandler(this,f.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,f.INFO,...e),this._logHandler(this,f.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,f.WARN,...e),this._logHandler(this,f.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,f.ERROR,...e),this._logHandler(this,f.ERROR,...e)}};var Rt=(t,e)=>e.some(n=>t instanceof n),De,Se;function Pt(){return De||(De=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Nt(){return Se||(Se=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var Ie=new WeakMap,J=new WeakMap,Oe=new WeakMap,q=new WeakMap,Y=new WeakMap;function Bt(t){let e=new Promise((n,r)=>{let i=()=>{t.removeEventListener("success",o),t.removeEventListener("error",s)},o=()=>{n(m(t.result)),i()},s=()=>{r(t.error),i()};t.addEventListener("success",o),t.addEventListener("error",s)});return e.then(n=>{n instanceof IDBCursor&&Ie.set(n,t)}).catch(()=>{}),Y.set(e,t),e}function Mt(t){if(J.has(t))return;let e=new Promise((n,r)=>{let i=()=>{t.removeEventListener("complete",o),t.removeEventListener("error",s),t.removeEventListener("abort",s)},o=()=>{n(),i()},s=()=>{r(t.error||new DOMException("AbortError","AbortError")),i()};t.addEventListener("complete",o),t.addEventListener("error",s),t.addEventListener("abort",s)});J.set(t,e)}var X={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return J.get(t);if(e==="objectStoreNames")return t.objectStoreNames||Oe.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return m(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function xe(t){X=t(X)}function $t(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){let r=t.call(L(this),e,...n);return Oe.set(r,e.sort?e.sort():[e]),m(r)}:Nt().includes(t)?function(...e){return t.apply(L(this),e),m(Ie.get(this))}:function(...e){return m(t.apply(L(this),e))}}function Lt(t){return typeof t=="function"?$t(t):(t instanceof IDBTransaction&&Mt(t),Rt(t,Pt())?new Proxy(t,X):t)}function m(t){if(t instanceof IDBRequest)return Bt(t);if(q.has(t))return q.get(t);let e=Lt(t);return e!==t&&(q.set(t,e),Y.set(e,t)),e}var L=t=>Y.get(t);function Pe(t,e,{blocked:n,upgrade:r,blocking:i,terminated:o}={}){let s=indexedDB.open(t,e),c=m(s);return r&&s.addEventListener("upgradeneeded",a=>{r(m(s.result),a.oldVersion,a.newVersion,m(s.transaction),a)}),n&&s.addEventListener("blocked",a=>n(a.oldVersion,a.newVersion,a)),c.then(a=>{o&&a.addEventListener("close",()=>o()),i&&a.addEventListener("versionchange",l=>i(l.oldVersion,l.newVersion,l))}).catch(()=>{}),c}var Ft=["get","getKey","getAll","getAllKeys","count"],Ht=["put","add","delete","clear"],Z=new Map;function Re(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(Z.get(e))return Z.get(e);let n=e.replace(/FromIndex$/,""),r=e!==n,i=Ht.includes(n);if(!(n in(r?IDBIndex:IDBObjectStore).prototype)||!(i||Ft.includes(n)))return;let o=async function(s,...c){let a=this.transaction(s,i?"readwrite":"readonly"),l=a.store;return r&&(l=l.index(c.shift())),(await Promise.all([l[n](...c),i&&a.done]))[0]};return Z.set(e,o),o}xe(t=>({...t,get:(e,n,r)=>Re(e,n)||t.get(e,n,r),has:(e,n)=>!!Re(e,n)||t.has(e,n)}));var ee=class{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(zt(n)){let r=n.getImmediate();return`${r.library}/${r.version}`}else return null}).filter(n=>n).join(" ")}};function zt(t){return t.getComponent()?.type==="VERSION"}var te="@firebase/app",Ne="0.16.2";var y=new T("@firebase/app"),jt="@firebase/app-compat",Ut="@firebase/analytics-compat",Wt="@firebase/analytics",Vt="@firebase/app-check-compat",Kt="@firebase/app-check",Gt="@firebase/auth",qt="@firebase/auth-compat",Jt="@firebase/database",Xt="@firebase/data-connect",Yt="@firebase/database-compat",Zt="@firebase/functions",Qt="@firebase/functions-compat",en="@firebase/installations",tn="@firebase/installations-compat",nn="@firebase/messaging",rn="@firebase/messaging-compat",on="@firebase/performance",sn="@firebase/performance-compat",an="@firebase/remote-config",cn="@firebase/remote-config-compat",ln="@firebase/storage",fn="@firebase/storage-compat",un="@firebase/firestore",hn="@firebase/ai",dn="@firebase/firestore-compat",pn="firebase";var ne="[DEFAULT]",gn={[te]:"fire-core",[jt]:"fire-core-compat",[Wt]:"fire-analytics",[Ut]:"fire-analytics-compat",[Kt]:"fire-app-check",[Vt]:"fire-app-check-compat",[Gt]:"fire-auth",[qt]:"fire-auth-compat",[Jt]:"fire-rtdb",[Xt]:"fire-data-connect",[Yt]:"fire-rtdb-compat",[Zt]:"fire-fn",[Qt]:"fire-fn-compat",[en]:"fire-iid",[tn]:"fire-iid-compat",[nn]:"fire-fcm",[rn]:"fire-fcm-compat",[on]:"fire-perf",[sn]:"fire-perf-compat",[an]:"fire-rc",[cn]:"fire-rc-compat",[ln]:"fire-gcs",[fn]:"fire-gcs-compat",[un]:"fire-fst",[dn]:"fire-fst-compat",[hn]:"fire-vertex","fire-js":"fire-js",[pn]:"fire-js-all"};var O=new Map,mn=new Map,re=new Map;function Be(t,e){try{t.container.addComponent(e)}catch(n){y.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function D(t){let e=t.name;if(re.has(e))return y.debug(`There were multiple attempts to register component ${e}.`),!1;re.set(e,t);for(let n of O.values())Be(n,t);for(let n of mn.values())Be(n,t);return!0}function ae(t,e){let n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}var bn={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},_=new C("app","Firebase",bn);var ie=class{constructor(e,n,r){this._isDeleted=!1,this._options={...e},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=r,this.container.addComponent(new g("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw _.create("app-deleted",{appName:this._name})}};function ce(t,e={}){let n=t;typeof e!="object"&&(e={name:e});let r={name:ne,automaticDataCollectionEnabled:!0,...e},i=r.name;if(typeof i!="string"||!i)throw _.create("bad-app-name",{appName:String(i)});if(n||(n=K()),!n)throw _.create("no-options");let o=O.get(i);if(o)if(M(n,o.options)){if(M(r,o.config))return o;throw _.create("duplicate-app",{appName:i,mismatchedParam:"config",oldValue:JSON.stringify(o.config),newValue:JSON.stringify(r)})}else throw _.create("duplicate-app",{appName:i,mismatchedParam:"options",oldValue:JSON.stringify(o.options),newValue:JSON.stringify(n)});let s=new $(i);for(let a of re.values())s.addComponent(a);let c=new ie(n,r,s);return O.set(i,c),c}function Fe(t=ne){let e=O.get(t);if(!e&&t===ne&&K())return ce();if(!e)throw _.create("no-app",{appName:t});return e}function He(){return Array.from(O.values())}function k(t,e,n){let r=gn[t]??t;n&&(r+=`-${n}`);let i=r.match(/\s|\//),o=e.match(/\s|\//);if(i||o){let s=[`Unable to register library "${r}" with version "${e}":`];i&&s.push(`library name "${r}" contains illegal characters (whitespace or "/")`),i&&o&&s.push("and"),o&&s.push(`version name "${e}" contains illegal characters (whitespace or "/")`),y.warn(s.join(" "));return}D(new g(`${r}-version`,()=>({library:r,version:e}),"VERSION"))}var En="firebase-heartbeat-database",_n=1,x="firebase-heartbeat-store",Q=null;function ze(){return Q||(Q=Pe(En,_n,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(x)}catch(n){console.warn(n)}}}}).catch(t=>{throw _.create("idb-open",{originalErrorMessage:t.message})})),Q}async function yn(t){try{let n=(await ze()).transaction(x),r=await n.objectStore(x).get(je(t));return await n.done,r}catch(e){if(e instanceof A)y.warn(e.message);else{let n=_.create("idb-get",{originalErrorMessage:e?.message});y.warn(n.message)}}}async function Me(t,e){try{let r=(await ze()).transaction(x,"readwrite");await r.objectStore(x).put(e,je(t)),await r.done}catch(n){if(n instanceof A)y.warn(n.message);else{let r=_.create("idb-set",{originalErrorMessage:n?.message});y.warn(r.message)}}}function je(t){return`${t.name}!${t.options.appId}`}var wn=1024,An=30,oe=class{constructor(e){this.container=e,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new se(n),this._heartbeatsCachePromise=this._storage.read().then(r=>(this._heartbeatsCache=r,r))}async triggerHeartbeat(){try{let n=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),r=$e();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===r||this._heartbeatsCache.heartbeats.some(i=>i.date===r))return;if(this._heartbeatsCache.heartbeats.push({date:r,agent:n}),this._heartbeatsCache.heartbeats.length>An){let i=vn(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(i,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(e){y.warn(e)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";let e=$e(),{heartbeatsToSend:n,unsentEntries:r}=Cn(this._heartbeatsCache.heartbeats),i=W(JSON.stringify({version:2,heartbeats:n}));return this._heartbeatsCache.lastSentHeartbeatDate=e,r.length>0?(this._heartbeatsCache.heartbeats=r,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),i}catch(e){return y.warn(e),""}}};function $e(){return new Date().toISOString().substring(0,10)}function Cn(t,e=wn){let n=[],r=t.slice();for(let i of t){let o=n.find(s=>s.agent===i.agent);if(o){if(o.dates.push(i.date),Le(n)>e){o.dates.pop();break}}else if(n.push({agent:i.agent,dates:[i.date]}),Le(n)>e){n.pop();break}r=r.slice(1)}return{heartbeatsToSend:n,unsentEntries:r}}var se=class{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return I()?ve().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await yn(this.app);return n?.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){if(await this._canUseIndexedDBPromise){let r=await this.read();return Me(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??r.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){if(await this._canUseIndexedDBPromise){let r=await this.read();return Me(this.app,{lastSentHeartbeatDate:e.lastSentHeartbeatDate??r.lastSentHeartbeatDate,heartbeats:[...r.heartbeats,...e.heartbeats]})}else return}};function Le(t){return W(JSON.stringify({version:2,heartbeats:t})).length}function vn(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let r=1;r<t.length;r++)t[r].date<n&&(n=t[r].date,e=r);return e}function kn(t){D(new g("platform-logger",e=>new ee(e),"PRIVATE")),D(new g("heartbeat",e=>new oe(e),"PRIVATE")),k(te,Ne,t),k(te,Ne,"esm2020"),k("fire-js","")}kn("");var Tn="firebase",Dn="12.19.0";k(Tn,Dn,"app");var ue=new Map,qe={activated:!1,tokenObservers:[]},Sn={initialized:!1,enabled:!1};function u(t){return ue.get(t)||{...qe}}function In(t,e){return ue.set(t,e),ue.get(t)}function j(){return Sn}var Je="https://content-firebaseappcheck.googleapis.com/v1";var On="exchangeRecaptchaEnterpriseToken",xn="exchangeDebugToken",Ue={RETRIAL_MIN_WAIT:30*1e3,RETRIAL_MAX_WAIT:960*1e3},Rn=1440*60*1e3;var he=class{constructor(e,n,r,i,o){if(this.operation=e,this.retryPolicy=n,this.getWaitDuration=r,this.lowerBound=i,this.upperBound=o,this.pending=null,this.nextErrorWaitInterval=i,i>o)throw new Error("Proactive refresh lower bound greater than upper bound!")}start(){this.nextErrorWaitInterval=this.lowerBound,this.process(!0).catch(()=>{})}stop(){this.pending&&(this.pending.reject("cancelled"),this.pending=null)}isRunning(){return!!this.pending}async process(e){this.stop();try{this.pending=new E,this.pending.promise.catch(n=>{}),await Pn(this.getNextRun(e)),this.pending.resolve(),await this.pending.promise,this.pending=new E,this.pending.promise.catch(n=>{}),await this.operation(),this.pending.resolve(),await this.pending.promise,this.process(!0).catch(()=>{})}catch(n){this.retryPolicy(n)?this.process(!1).catch(()=>{}):this.stop()}}getNextRun(e){if(e)return this.nextErrorWaitInterval=this.lowerBound,this.getWaitDuration();{let n=this.nextErrorWaitInterval;return this.nextErrorWaitInterval*=2,this.nextErrorWaitInterval>this.upperBound&&(this.nextErrorWaitInterval=this.upperBound),n}}};function Pn(t){return new Promise(e=>{setTimeout(e,t)})}var Nn={"already-initialized":"You have already called initializeAppCheck() for FirebaseApp {$appName} with different options. To avoid this error, call initializeAppCheck() with the same options as when it was originally called. This will return the already initialized instance.","use-before-activation":"App Check is being used before initializeAppCheck() is called for FirebaseApp {$appName}. Call initializeAppCheck() before instantiating other Firebase services.","fetch-network-error":"Fetch failed to connect to a network. Check Internet connection. Original error: {$originalErrorMessage}.","fetch-parse-error":"Fetch client could not parse response. Original error: {$originalErrorMessage}.","fetch-status-error":"Fetch server returned an HTTP error status. HTTP status: {$httpStatus}.","storage-open":"Error thrown when opening storage. Original error: {$originalErrorMessage}.","storage-get":"Error thrown when reading from storage. Original error: {$originalErrorMessage}.","storage-set":"Error thrown when writing to storage. Original error: {$originalErrorMessage}.","recaptcha-error":"ReCAPTCHA error.","initial-throttle":"{$httpStatus} error. Attempts allowed again after {$time}",throttled:"Requests throttled due to previous {$httpStatus} error. Attempts allowed again after {$time}"},d=new C("appCheck","AppCheck",Nn);function We(t=!1){return t?self.grecaptcha?.enterprise:self.grecaptcha}function ge(t){if(!u(t).activated)throw d.create("use-before-activation",{appName:t.name})}function Xe(t){let e=Math.round(t/1e3),n=Math.floor(e/(3600*24)),r=Math.floor((e-n*3600*24)/3600),i=Math.floor((e-n*3600*24-r*3600)/60),o=e-n*3600*24-r*3600-i*60,s="";return n&&(s+=F(n)+"d:"),r&&(s+=F(r)+"h:"),s+=F(i)+"m:"+F(o)+"s",s}function F(t){return t===0?"00":t>=10?t.toString():"0"+t}async function me({url:t,body:e},n){let r={"Content-Type":"application/json"},i=n.getImmediate({optional:!0});if(i){let p=await i.getHeartbeatsHeader();p&&(r["X-Firebase-Client"]=p)}let o={method:"POST",body:JSON.stringify(e),headers:r},s;try{s=await fetch(t,o)}catch(p){throw d.create("fetch-network-error",{originalErrorMessage:p?.message})}if(s.status!==200)throw d.create("fetch-status-error",{httpStatus:s.status});let c;try{c=await s.json()}catch(p){throw d.create("fetch-parse-error",{originalErrorMessage:p?.message})}let a=c.ttl.match(/^([\d.]+)(s)$/);if(!a||!a[2]||isNaN(Number(a[1])))throw d.create("fetch-parse-error",{originalErrorMessage:`ttl field (timeToLive) is not in standard Protobuf Duration format: ${c.ttl}`});let l=Number(a[1])*1e3,b=Date.now();return{token:c.token,expireTimeMillis:b+l,issuedAtTimeMillis:b}}function Bn(t,e){let{projectId:n,appId:r,apiKey:i}=t.options;return{url:`${Je}/projects/${n}/apps/${r}:${On}?key=${i}`,body:{recaptcha_enterprise_token:e}}}function Ye(t,e){let{projectId:n,appId:r,apiKey:i}=t.options;return{url:`${Je}/projects/${n}/apps/${r}:${xn}?key=${i}`,body:{debug_token:e}}}var Mn="firebase-app-check-database",$n=1,R="firebase-app-check-store",Ze="debug-token",H=null;function Qe(){return H||(H=new Promise((t,e)=>{try{let n=indexedDB.open(Mn,$n);n.onsuccess=r=>{t(r.target.result)},n.onerror=r=>{e(d.create("storage-open",{originalErrorMessage:r.target.error?.message}))},n.onupgradeneeded=r=>{let i=r.target.result;switch(r.oldVersion){case 0:i.createObjectStore(R,{keyPath:"compositeKey"})}}}catch(n){e(d.create("storage-open",{originalErrorMessage:n?.message}))}}),H)}function Ln(t){return tt(nt(t))}function Fn(t,e){return et(nt(t),e)}function Hn(t){return et(Ze,t)}function zn(){return tt(Ze)}async function et(t,e){let r=(await Qe()).transaction(R,"readwrite"),o=r.objectStore(R).put({compositeKey:t,value:e});return new Promise((s,c)=>{o.onsuccess=a=>{s()},r.onerror=a=>{c(d.create("storage-set",{originalErrorMessage:a.target.error?.message}))}})}async function tt(t){let n=(await Qe()).transaction(R,"readonly"),i=n.objectStore(R).get(t);return new Promise((o,s)=>{i.onsuccess=c=>{let a=c.target.result;o(a?a.value:void 0)},n.onerror=c=>{s(d.create("storage-get",{originalErrorMessage:c.target.error?.message}))}})}function nt(t){return`${t.options.appId}-${t.name}`}var w=new T("@firebase/app-check");async function jn(t){if(I()){let e;try{e=await Ln(t)}catch(n){w.warn(`Failed to read token from IndexedDB. Error: ${n}`)}return e}}function le(t,e){return I()?Fn(t,e).catch(n=>{w.warn(`Failed to write token to IndexedDB. Error: ${n}`)}):Promise.resolve()}async function Un(t){let e;try{e=await zn()}catch{}if(e)return e;{let n=crypto.randomUUID(),r=`To use this token for app debugging, register it with your project.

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
`,console.log(r),Hn(n).catch(s=>w.warn(`Failed to persist debug token to IndexedDB. Error: ${s}`)),n}}function be(){return j().enabled}async function Ee(){let t=j();if(t.enabled&&t.token)return t.token.promise;throw Error(`
            Can't get debug token in production mode.
        `)}function Wn(t){let e=V(),n=j();if(n.initialized=!0,typeof e.FIREBASE_APPCHECK_DEBUG_TOKEN!="string"&&e.FIREBASE_APPCHECK_DEBUG_TOKEN!==!0)return;n.enabled=!0;let r=new E;n.token=r,typeof e.FIREBASE_APPCHECK_DEBUG_TOKEN=="string"?r.resolve(e.FIREBASE_APPCHECK_DEBUG_TOKEN):r.resolve(Un(t))}var Vn={error:"UNKNOWN_ERROR"};function Kn(t){return B.encodeString(JSON.stringify(t),!1)}async function de(t,e=!1,n=!1){let r=t.app;ge(r);let i=u(r),o=i.token,s;if(o&&!S(o)&&(i.token=void 0,o=void 0),!o){let l=await i.cachedTokenPromise;l&&(S(l)?o=l:await le(r,void 0))}if(!e&&o&&S(o))return{token:o.token};let c=!1;if(be())try{let l=await Ee();i.exchangeTokenPromise||(i.exchangeTokenPromise=me(Ye(r,l),t.heartbeatServiceProvider).finally(()=>{i.exchangeTokenPromise=void 0}),c=!0);let b=await i.exchangeTokenPromise;return await le(r,b),i.token=b,{token:b.token}}catch(l){return l.code==="appCheck/throttled"||l.code==="appCheck/initial-throttle"?w.warn(l.message):n&&w.error(l),fe(l)}try{i.exchangeTokenPromise||(i.exchangeTokenPromise=i.provider.getToken().finally(()=>{i.exchangeTokenPromise=void 0}),c=!0),o=await u(r).exchangeTokenPromise}catch(l){l.code==="appCheck/throttled"||l.code==="appCheck/initial-throttle"?w.warn(l.message):n&&w.error(l),s=l}let a;return o?s?S(o)?a={token:o.token,internalError:s}:a=fe(s):(a={token:o.token},i.token=o,await le(r,o)):a=fe(s),c&&st(r,a),a}async function rt(t){let e=t.app;ge(e);let{provider:n}=u(e);if(be()){let r=await Ee(),i=Ye(e,r);i.body.limited_use=!0;let{token:o}=await me(i,t.heartbeatServiceProvider);return{token:o}}else{let{token:r}=await n.getToken(!0);return{token:r}}}function it(t,e,n,r){let{app:i}=t,o=u(i),s={next:n,error:r,type:e};if(o.tokenObservers=[...o.tokenObservers,s],o.token&&S(o.token)){let c=o.token;Promise.resolve().then(()=>{n({token:c.token}),Ve(t)}).catch(()=>{})}o.cachedTokenPromise.then(()=>Ve(t))}function ot(t,e){let n=u(t),r=n.tokenObservers.filter(i=>i.next!==e);r.length===0&&n.tokenRefresher&&n.tokenRefresher.isRunning()&&n.tokenRefresher.stop(),n.tokenObservers=r}function Ve(t){let{app:e}=t,n=u(e),r=n.tokenRefresher;r||(r=Gn(t),n.tokenRefresher=r),!r.isRunning()&&n.isTokenAutoRefreshEnabled&&r.start()}function Gn(t){let{app:e}=t;return new he(async()=>{let n=u(e),r;if(n.token?r=await de(t,!0):r=await de(t),r.error)throw r.error;if(r.internalError)throw r.internalError},()=>!0,()=>{let n=u(e);if(n.token){let r=n.token.issuedAtTimeMillis+(n.token.expireTimeMillis-n.token.issuedAtTimeMillis)*.5+3e5,i=n.token.expireTimeMillis-300*1e3;return r=Math.min(r,i),Math.max(0,r-Date.now())}else return 0},Ue.RETRIAL_MIN_WAIT,Ue.RETRIAL_MAX_WAIT)}function st(t,e){let n=u(t).tokenObservers;for(let r of n)try{r.type==="EXTERNAL"&&e.error!=null?r.error(e.error):r.next(e)}catch{}}function S(t){return t.expireTimeMillis-Date.now()>0}function fe(t){return{token:Kn(Vn),error:t}}var pe=class{constructor(e,n){this.app=e,this.heartbeatServiceProvider=n}_delete(){let{tokenObservers:e}=u(this.app);for(let n of e)ot(this.app,n.next);return Promise.resolve()}};function qn(t,e){return new pe(t,e)}function Jn(t){return{getToken:e=>de(t,e),getLimitedUseToken:()=>rt(t),addTokenListener:e=>it(t,"INTERNAL",e),removeTokenListener:e=>ot(t.app,e)}}var Xn="@firebase/app-check",Yn="0.13.1";var Zn="https://www.google.com/recaptcha/enterprise.js";function Qn(t,e){let n=new E,r=u(t);r.reCAPTCHAState={initialized:n};let i=er(t),o=We(!0);return o?Ke(t,e,o,i,n):rr(()=>{let s=We(!0);if(!s)throw new Error("no recaptcha");Ke(t,e,s,i,n)}),n.promise}function Ke(t,e,n,r,i){n.ready(()=>{nr(t,e,n,r),i.resolve(n)})}function er(t){let e=`fire_app_check_${t.name}`,n=document.createElement("div");return n.id=e,n.style.display="none",document.body.appendChild(n),e}async function tr(t){ge(t);let n=await u(t).reCAPTCHAState.initialized.promise;return new Promise((r,i)=>{let o=u(t).reCAPTCHAState;n.ready(()=>{r(n.execute(o.widgetId,{action:"fire_app_check"}))})})}function nr(t,e,n,r){let i=n.render(r,{sitekey:e,size:"invisible",callback:()=>{u(t).reCAPTCHAState.succeeded=!0},"error-callback":()=>{u(t).reCAPTCHAState.succeeded=!1}}),o=u(t);o.reCAPTCHAState={...o.reCAPTCHAState,widgetId:i}}function rr(t){let e=document.createElement("script");e.src=Zn+"?render=explicit",e.onload=t,document.head.appendChild(e)}var z=class t{constructor(e){this._siteKey=e,this._throttleData=null}async getToken(e=!1){or(this._throttleData);let n=await tr(this._app).catch(i=>{throw d.create("recaptcha-error")});if(!u(this._app).reCAPTCHAState?.succeeded)throw d.create("recaptcha-error");let r;try{let i=Bn(this._app,n);e&&(i.body.limited_use=!0),r=await me(i,this._heartbeatServiceProvider)}catch(i){throw i.code?.includes("fetch-status-error")?(this._throttleData=ir(Number(i.customData?.httpStatus),this._throttleData),d.create("initial-throttle",{time:Xe(this._throttleData.allowRequestsAfter-Date.now()),httpStatus:this._throttleData.httpStatus})):i}return this._throttleData=null,r}initialize(e){this._app=e,this._heartbeatServiceProvider=ae(e,"heartbeat"),Qn(e,this._siteKey).catch(()=>{})}isEqual(e){return e instanceof t?this._siteKey===e._siteKey:!1}};function ir(t,e){if(t===404||t===403)return{backoffCount:1,allowRequestsAfter:Date.now()+Rn,httpStatus:t};{let n=e?e.backoffCount:0,r=ke(n,1e3,2);return{backoffCount:n+1,allowRequestsAfter:Date.now()+r,httpStatus:t}}}function or(t){if(t&&Date.now()-t.allowRequestsAfter<=0)throw d.create("throttled",{time:Xe(t.allowRequestsAfter-Date.now()),httpStatus:t.httpStatus})}function at(t=Fe(),e){t=Te(t);let n=ae(t,"app-check");if(j().initialized||Wn(t),be()&&Ee().then(i=>{console.log(`Firebase App Check debug token: ${i}`)}),n.isInitialized()){let i=n.getImmediate(),o=n.getOptions();if(o&&!!o.isTokenAutoRefreshEnabled==!!e.isTokenAutoRefreshEnabled&&o.provider?.isEqual(e.provider))return i;throw d.create("already-initialized",{appName:t.name})}let r=n.initialize({options:e});return sr(t,e.provider,e.isTokenAutoRefreshEnabled),u(t).isTokenAutoRefreshEnabled&&it(r,"INTERNAL",()=>{}),r}function sr(t,e,n=!1){let r=In(t,{...qe});r.activated=!0,r.provider=e,r.cachedTokenPromise=jn(t).then(i=>(i&&S(i)&&(r.token=i,st(t,{token:i.token})),i)),r.isTokenAutoRefreshEnabled=n&&t.automaticDataCollectionEnabled,!t.automaticDataCollectionEnabled&&n&&w.warn("`isTokenAutoRefreshEnabled` is true but `automaticDataCollectionEnabled` was set to false during `initializeApp()`. This blocks automatic token refresh."),r.provider.initialize(t)}function ct(t){return rt(t)}var ar="app-check",Ge="app-check-internal";function cr(){D(new g(ar,t=>{let e=t.getProvider("app").getImmediate(),n=t.getProvider("heartbeat");return qn(e,n)},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((t,e,n)=>{t.getProvider(Ge).initialize()})),D(new g(Ge,t=>{let e=t.getProvider("app-check").getImmediate();return Jn(e)},"PUBLIC").setInstantiationMode("EXPLICIT")),k(Xn,Yn)}cr();var lr="https://termleaf-judge-cloud-87617095209.us-central1.run.app/reply",_e;async function lt(){if(!_e){let t="Termleaf-web-attestation",e=He().find(n=>n.name===t)??ce(h,t);_e=at(e,{provider:new z(h.siteKey)})}return(await ct(_e)).token}async function ft(t,e,n,r){let i=await fetch(lr,{method:"POST",signal:r,cache:"no-store",credentials:"omit",headers:{"Content-Type":"application/json",Authorization:"Bearer "+t,"X-Firebase-AppCheck":e},body:JSON.stringify(n)}),o=await i.json().catch(()=>({}));if(!i.ok||typeof o.text!="string"||!o.text.trim())throw Error(o.error||"Online Gemini could not reply. Please try again.");return{text:o.text,route:"Cloud with permission"}}window.addEventListener("message",async t=>{if(window.parent===window||t.source!==window.parent||!/^chrome-extension:\/\/[a-p]{32}$/.test(t.origin)||t.data?.type!=="termleaf-clip-reply"||t.ports.length!==1)return;let e=t.ports[0];try{let{token:n,payload:r}=t.data;if(typeof n!="string"||n.length>16384||typeof r?.text!="string")throw Error("Invalid clipping request.");e.postMessage(await ft(n,await lt(),r,AbortSignal.timeout(75e3)))}catch(n){e.postMessage({error:n instanceof Error?n.message:"Online Gemini could not connect."})}finally{e.close()}});})();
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
