/* dsh-chatlike tiptap runtime begin */
var __DshChatlikeTiptap=(()=>{var Ca=Object.defineProperty;var E4=Object.getOwnPropertyDescriptor;var N4=Object.getOwnPropertyNames;var O4=Object.prototype.hasOwnProperty;var R4=(r,e)=>{for(var t in e)Ca(r,t,{get:e[t],enumerable:!0})},D4=(r,e,t,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let i of N4(e))!O4.call(r,i)&&i!==t&&Ca(r,i,{get:()=>e[i],enumerable:!(n=E4(e,i))||n.enumerable});return r};var I4=r=>D4(Ca({},"__esModule",{value:!0}),r);var o9={};R4(o9,{DshCodeBlock:()=>i9,DshImage:()=>s9,Editor:()=>Jf,Mathematics:()=>x4,StarterKit:()=>am,Table:()=>rc,TableCell:()=>Q0,TableHeader:()=>ec,TableRow:()=>tc,TaskItem:()=>$i,TaskList:()=>Hi});var au=Object.defineProperty,lu=(r,e)=>{let t={};for(var n in r)au(t,n,{get:r[n],enumerable:!0});return e||au(t,Symbol.toStringTag,{value:"Module"}),t};function We(r){this.content=r}We.prototype={constructor:We,find:function(r){for(var e=0;e<this.content.length;e+=2)if(this.content[e]===r)return e;return-1},get:function(r){var e=this.find(r);return e==-1?void 0:this.content[e+1]},update:function(r,e,t){var n=t&&t!=r?this.remove(t):this,i=n.find(r),s=n.content.slice();return i==-1?s.push(t||r,e):(s[i+1]=e,t&&(s[i]=t)),new We(s)},remove:function(r){var e=this.find(r);if(e==-1)return this;var t=this.content.slice();return t.splice(e,2),new We(t)},addToStart:function(r,e){return new We([r,e].concat(this.remove(r).content))},addToEnd:function(r,e){var t=this.remove(r).content.slice();return t.push(r,e),new We(t)},addBefore:function(r,e,t){var n=this.remove(e),i=n.content.slice(),s=n.find(r);return i.splice(s==-1?i.length:s,0,e,t),new We(i)},forEach:function(r){for(var e=0;e<this.content.length;e+=2)r(this.content[e],this.content[e+1])},prepend:function(r){return r=We.from(r),r.size?new We(r.content.concat(this.subtract(r).content)):this},append:function(r){return r=We.from(r),r.size?new We(this.subtract(r).content.concat(r.content)):this},subtract:function(r){var e=this;r=We.from(r);for(var t=0;t<r.content.length;t+=2)e=e.remove(r.content[t]);return e},toObject:function(){var r={};return this.forEach(function(e,t){r[e]=t}),r},get size(){return this.content.length>>1}};We.from=function(r){if(r instanceof We)return r;var e=[];if(r)for(var t in r)e.push(t,r[t]);return new We(e)};var Aa=We;function xu(r,e,t){for(let n=0;;n++){if(n==r.childCount||n==e.childCount)return r.childCount==e.childCount?null:t;let i=r.child(n),s=e.child(n);if(i==s){t+=i.nodeSize;continue}if(!i.sameMarkup(s))return t;if(i.isText&&i.text!=s.text){let o=i.text,a=s.text,l=0;for(;o[l]==a[l];l++)t++;return l&&l<o.length&&l<a.length&&Su(o.charCodeAt(l-1))&&ku(o.charCodeAt(l))&&t--,t}if(i.content.size||s.content.size){let o=xu(i.content,s.content,t+1);if(o!=null)return o}t+=i.nodeSize}}function wu(r,e,t,n){for(let i=r.childCount,s=e.childCount;;){if(i==0||s==0)return i==s?null:{a:t,b:n};let o=r.child(--i),a=e.child(--s),l=o.nodeSize;if(o==a){t-=l,n-=l;continue}if(!o.sameMarkup(a))return{a:t,b:n};if(o.isText&&o.text!=a.text){let c=o.text,u=a.text,d=c.length,h=u.length;for(;d>0&&h>0&&c[d-1]==u[h-1];)d--,h--,t--,n--;return d&&h&&d<c.length&&Su(c.charCodeAt(d-1))&&ku(c.charCodeAt(d))&&(t++,n++),{a:t,b:n}}if(o.content.size||a.content.size){let c=wu(o.content,a.content,t-1,n-1);if(c)return c}t-=l,n-=l}}function ku(r){return r>=56320&&r<57344}function Su(r){return r>=55296&&r<56320}var E=class r{constructor(e,t){if(this.content=e,this.size=t||0,t==null)for(let n=0;n<e.length;n++)this.size+=e[n].nodeSize}nodesBetween(e,t,n,i=0,s){for(let o=0,a=0;a<t;o++){let l=this.content[o],c=a+l.nodeSize;if(c>e&&n(l,i+a,s||null,o)!==!1&&l.content.size){let u=a+1;l.nodesBetween(Math.max(0,e-u),Math.min(l.content.size,t-u),n,i+u)}a=c}}descendants(e){this.nodesBetween(0,this.size,e)}textBetween(e,t,n,i){let s="",o=!0;return this.nodesBetween(e,t,(a,l)=>{let c=a.isText?a.text.slice(Math.max(e,l)-l,t-l):a.isLeaf?i?typeof i=="function"?i(a):i:a.type.spec.leafText?a.type.spec.leafText(a):"":"";a.isBlock&&(a.isLeaf&&c||a.isTextblock)&&n&&(o?o=!1:s+=n),s+=c},0),s}append(e){if(!e.size)return this;if(!this.size)return e;let t=this.lastChild,n=e.firstChild,i=this.content.slice(),s=0;for(t.isText&&t.sameMarkup(n)&&(i[i.length-1]=t.withText(t.text+n.text),s=1);s<e.content.length;s++)i.push(e.content[s]);return new r(i,this.size+e.size)}cut(e,t=this.size){if(e==0&&t==this.size)return this;let n=[],i=0;if(t>e)for(let s=0,o=0;o<t;s++){let a=this.content[s],l=o+a.nodeSize;l>e&&((o<e||l>t)&&(a.isText?a=a.cut(Math.max(0,e-o),Math.min(a.text.length,t-o)):a=a.cut(Math.max(0,e-o-1),Math.min(a.content.size,t-o-1))),n.push(a),i+=a.nodeSize),o=l}return new r(n,i)}cutByIndex(e,t){return e==t?r.empty:e==0&&t==this.content.length?this:new r(this.content.slice(e,t))}replaceChild(e,t){let n=this.content[e];if(n==t)return this;let i=this.content.slice(),s=this.size+t.nodeSize-n.nodeSize;return i[e]=t,new r(i,s)}addToStart(e){return new r([e].concat(this.content),this.size+e.nodeSize)}addToEnd(e){return new r(this.content.concat(e),this.size+e.nodeSize)}eq(e){if(this.content.length!=e.content.length)return!1;for(let t=0;t<this.content.length;t++)if(!this.content[t].eq(e.content[t]))return!1;return!0}get firstChild(){return this.content.length?this.content[0]:null}get lastChild(){return this.content.length?this.content[this.content.length-1]:null}get childCount(){return this.content.length}child(e){let t=this.content[e];if(!t)throw new RangeError("Index "+e+" out of range for "+this);return t}maybeChild(e){return this.content[e]||null}forEach(e){for(let t=0,n=0;t<this.content.length;t++){let i=this.content[t];e(i,n,t),n+=i.nodeSize}}findDiffStart(e,t=0){return xu(this,e,t)}findDiffEnd(e,t=this.size,n=e.size){return wu(this,e,t,n)}findIndex(e){if(e==0)return as(0,e);if(e==this.size)return as(this.content.length,e);if(e>this.size||e<0)throw new RangeError(`Position ${e} outside of fragment (${this})`);for(let t=0,n=0;;t++){let i=this.child(t),s=n+i.nodeSize;if(s>=e)return s==e?as(t+1,s):as(t,n);n=s}}toString(){return"<"+this.toStringInner()+">"}toStringInner(){return this.content.join(", ")}toJSON(){return this.content.length?this.content.map(e=>e.toJSON()):null}static fromJSON(e,t){if(!t)return r.empty;if(!Array.isArray(t))throw new RangeError("Invalid input for Fragment.fromJSON");return r.fromArray(t.map(e.nodeFromJSON))}static fromArray(e){if(!e.length)return r.empty;let t,n=0;for(let i=0;i<e.length;i++){let s=e[i];n+=s.nodeSize,i&&s.isText&&e[i-1].sameMarkup(s)?(t||(t=e.slice(0,i)),t[t.length-1]=s.withText(t[t.length-1].text+s.text)):t&&t.push(s)}return new r(t||e,n)}static from(e){if(!e)return r.empty;if(e instanceof r)return e;if(Array.isArray(e))return this.fromArray(e);if(e.attrs)return new r([e],e.nodeSize);throw new RangeError("Can not convert "+e+" to a Fragment"+(e.nodesBetween?" (looks like multiple versions of prosemirror-model were loaded)":""))}};E.empty=new E([],0);var Ta={index:0,offset:0};function as(r,e){return Ta.index=r,Ta.offset=e,Ta}function us(r,e){if(r===e)return!0;if(!(r&&typeof r=="object")||!(e&&typeof e=="object"))return!1;let t=Array.isArray(r);if(Array.isArray(e)!=t)return!1;if(t){if(r.length!=e.length)return!1;for(let n=0;n<r.length;n++)if(!us(r[n],e[n]))return!1}else{for(let n in r)if(!(n in e)||!us(r[n],e[n]))return!1;for(let n in e)if(!(n in r))return!1}return!0}var ne=class r{constructor(e,t){this.type=e,this.attrs=t}addToSet(e){let t,n=!1;for(let i=0;i<e.length;i++){let s=e[i];if(this.eq(s))return e;if(this.type.excludes(s.type))t||(t=e.slice(0,i));else{if(s.type.excludes(this.type))return e;!n&&s.type.rank>this.type.rank&&(t||(t=e.slice(0,i)),t.push(this),n=!0),t&&t.push(s)}}return t||(t=e.slice()),n||t.push(this),t}removeFromSet(e){for(let t=0;t<e.length;t++)if(this.eq(e[t]))return e.slice(0,t).concat(e.slice(t+1));return e}isInSet(e){for(let t=0;t<e.length;t++)if(this.eq(e[t]))return!0;return!1}eq(e){return this==e||this.type==e.type&&us(this.attrs,e.attrs)}toJSON(){let e={type:this.type.name};for(let t in this.attrs){e.attrs=this.attrs;break}return e}static fromJSON(e,t){if(!t)throw new RangeError("Invalid input for Mark.fromJSON");let n=e.marks[t.type];if(!n)throw new RangeError(`There is no mark type ${t.type} in this schema`);return n.create(t.attrs)}static sameSet(e,t){if(e==t)return!0;if(e.length!=t.length)return!1;for(let n=0;n<e.length;n++)if(!e[n].eq(t[n]))return!1;return!0}static setFrom(e){if(!e||Array.isArray(e)&&e.length==0)return r.none;if(e instanceof r)return[e];let t=e.slice();return t.sort((n,i)=>n.type.rank-i.type.rank),t}};ne.none=[];var pr=class extends Error{},B=class r{constructor(e,t,n){this.content=e,this.openStart=t,this.openEnd=n}get size(){return this.content.size-this.openStart-this.openEnd}insertAt(e,t){let n=Cu(this.content,e+this.openStart,t,this.openStart+1,this.openEnd+1);return n&&new r(n,this.openStart,this.openEnd)}removeBetween(e,t){return new r(Mu(this.content,e+this.openStart,t+this.openStart),this.openStart,this.openEnd)}eq(e){return this.content.eq(e.content)&&this.openStart==e.openStart&&this.openEnd==e.openEnd}toString(){return this.content+"("+this.openStart+","+this.openEnd+")"}toJSON(){if(!this.content.size)return null;let e={content:this.content.toJSON()};return this.openStart>0&&(e.openStart=this.openStart),this.openEnd>0&&(e.openEnd=this.openEnd),e}static fromJSON(e,t){if(!t)return r.empty;let n=t.openStart||0,i=t.openEnd||0;if(typeof n!="number"||typeof i!="number")throw new RangeError("Invalid input for Slice.fromJSON");return new r(E.fromJSON(e,t.content),n,i)}static maxOpen(e,t=!0){let n=0,i=0;for(let s=e.firstChild;s&&!s.isLeaf&&(t||!s.type.spec.isolating);s=s.firstChild)n++;for(let s=e.lastChild;s&&!s.isLeaf&&(t||!s.type.spec.isolating);s=s.lastChild)i++;return new r(e,n,i)}};B.empty=new B(E.empty,0,0);function Mu(r,e,t){let{index:n,offset:i}=r.findIndex(e),s=r.maybeChild(n),{index:o,offset:a}=r.findIndex(t);if(i==e||s.isText){if(a!=t&&!r.child(o).isText)throw new RangeError("Removing non-flat range");return r.cut(0,e).append(r.cut(t))}if(n!=o)throw new RangeError("Removing non-flat range");return r.replaceChild(n,s.copy(Mu(s.content,e-i-1,t-i-1)))}function Cu(r,e,t,n,i,s){let{index:o,offset:a}=r.findIndex(e),l=r.maybeChild(o);if(a==e||l.isText)return s&&n<=0&&i<=0&&!s.canReplace(o,o,t)?null:r.cut(0,e).append(t).append(r.cut(e));let c=Cu(l.content,e-a-1,t,o==0?n-1:0,o==r.childCount-1?i-1:0,l);return c&&r.replaceChild(o,l.copy(c))}function z4(r,e,t){if(t.openStart>r.depth)throw new pr("Inserted content deeper than insertion position");if(r.depth-t.openStart!=e.depth-t.openEnd)throw new pr("Inconsistent open depths");return Au(r,e,t,0)}function Au(r,e,t,n){let i=r.index(n),s=r.node(n);if(i==e.index(n)&&n<r.depth-t.openStart){let o=Au(r,e,t,n+1);return s.copy(s.content.replaceChild(i,o))}else if(t.content.size)if(!t.openStart&&!t.openEnd&&r.depth==n&&e.depth==n){let o=r.parent,a=o.content;return $r(o,a.cut(0,r.parentOffset).append(t.content).append(a.cut(e.parentOffset)))}else{let{start:o,end:a}=L4(t,r);return $r(s,Eu(r,o,a,e,n))}else return $r(s,ds(r,e,n))}function Tu(r,e){if(!e.type.compatibleContent(r.type))throw new pr("Cannot join "+e.type.name+" onto "+r.type.name)}function Ea(r,e,t){let n=r.node(t);return Tu(n,e.node(t)),n}function Pr(r,e){let t=e.length-1;t>=0&&r.isText&&r.sameMarkup(e[t])?e[t]=r.withText(e[t].text+r.text):e.push(r)}function Yn(r,e,t,n){let i=(e||r).node(t),s=0,o=e?e.index(t):i.childCount;r&&(s=r.index(t),r.depth>t?s++:r.textOffset&&(Pr(r.nodeAfter,n),s++));for(let a=s;a<o;a++)Pr(i.child(a),n);e&&e.depth==t&&e.textOffset&&Pr(e.nodeBefore,n)}function $r(r,e){if(!r.type.validContent(e))throw new pr("Invalid content for node "+r.type.name);return r.copy(e)}function Eu(r,e,t,n,i){let s=r.depth>i&&Ea(r,e,i+1),o=n.depth>i&&Ea(t,n,i+1),a=[];return Yn(null,r,i,a),s&&o&&e.index(i)==t.index(i)?(Tu(s,o),Pr($r(s,Eu(r,e,t,n,i+1)),a)):(s&&Pr($r(s,ds(r,e,i+1)),a),Yn(e,t,i,a),o&&Pr($r(o,ds(t,n,i+1)),a)),Yn(n,null,i,a),new E(a)}function ds(r,e,t){let n=[];if(Yn(null,r,t,n),r.depth>t){let i=Ea(r,e,t+1);Pr($r(i,ds(r,e,t+1)),n)}return Yn(e,null,t,n),new E(n)}function L4(r,e){let t=e.depth-r.openStart,i=e.node(t).copy(r.content);for(let s=t-1;s>=0;s--)i=e.node(s).copy(E.from(i));return{start:i.resolveNoCache(r.openStart+t),end:i.resolveNoCache(i.content.size-r.openEnd-t)}}var hs=class r{constructor(e,t,n){this.pos=e,this.path=t,this.parentOffset=n,this.depth=t.length/3-1}resolveDepth(e){return e==null?this.depth:e<0?this.depth+e:e}get parent(){return this.node(this.depth)}get doc(){return this.node(0)}node(e){return this.path[this.resolveDepth(e)*3]}index(e){return this.path[this.resolveDepth(e)*3+1]}indexAfter(e){return e=this.resolveDepth(e),this.index(e)+(e==this.depth&&!this.textOffset?0:1)}start(e){return e=this.resolveDepth(e),e==0?0:this.path[e*3-1]+1}end(e){return e=this.resolveDepth(e),this.start(e)+this.node(e).content.size}before(e){if(e=this.resolveDepth(e),!e)throw new RangeError("There is no position before the top-level node");return e==this.depth+1?this.pos:this.path[e*3-1]}after(e){if(e=this.resolveDepth(e),!e)throw new RangeError("There is no position after the top-level node");return e==this.depth+1?this.pos:this.path[e*3-1]+this.path[e*3].nodeSize}get textOffset(){return this.pos-this.path[this.path.length-1]}get nodeAfter(){let e=this.parent,t=this.index(this.depth);if(t==e.childCount)return null;let n=this.pos-this.path[this.path.length-1],i=e.child(t);return n?e.child(t).cut(n):i}get nodeBefore(){let e=this.index(this.depth),t=this.pos-this.path[this.path.length-1];return t?this.parent.child(e).cut(0,t):e==0?null:this.parent.child(e-1)}posAtIndex(e,t){t=this.resolveDepth(t);let n=this.path[t*3],i=t==0?0:this.path[t*3-1]+1;for(let s=0;s<e;s++)i+=n.child(s).nodeSize;return i}marks(){let e=this.parent,t=this.index();if(e.content.size==0)return ne.none;if(this.textOffset)return e.child(t).marks;let n=e.maybeChild(t-1),i=e.maybeChild(t);if(!n){let a=n;n=i,i=a}let s=n.marks;for(var o=0;o<s.length;o++)s[o].type.spec.inclusive===!1&&(!i||!s[o].isInSet(i.marks))&&(s=s[o--].removeFromSet(s));return s}marksAcross(e){let t=this.parent.maybeChild(this.index());if(!t||!t.isInline)return null;let n=t.marks,i=e.parent.maybeChild(e.index());for(var s=0;s<n.length;s++)n[s].type.spec.inclusive===!1&&(!i||!n[s].isInSet(i.marks))&&(n=n[s--].removeFromSet(n));return n}sharedDepth(e){for(let t=this.depth;t>0;t--)if(this.start(t)<=e&&this.end(t)>=e)return t;return 0}blockRange(e=this,t){if(e.pos<this.pos)return e.blockRange(this);for(let n=this.depth-(this.parent.inlineContent||this.pos==e.pos?1:0);n>=0;n--)if(e.pos<=this.end(n)&&(!t||t(this.node(n))))return new Hr(this,e,n);return null}sameParent(e){return this.pos-this.parentOffset==e.pos-e.parentOffset}max(e){return e.pos>this.pos?e:this}min(e){return e.pos<this.pos?e:this}toString(){let e="";for(let t=1;t<=this.depth;t++)e+=(e?"/":"")+this.node(t).type.name+"_"+this.index(t-1);return e+":"+this.parentOffset}static resolve(e,t){if(!(t>=0&&t<=e.content.size))throw new RangeError("Position "+t+" out of range");let n=[],i=0,s=t;for(let o=e;;){let{index:a,offset:l}=o.content.findIndex(s),c=s-l;if(n.push(o,a,i+l),!c||(o=o.child(a),o.isText))break;s=c-1,i+=l+1}return new r(t,n,s)}static resolveCached(e,t){let n=cu.get(e);if(n)for(let s=0;s<n.elts.length;s++){let o=n.elts[s];if(o.pos==t)return o}else cu.set(e,n=new Na);let i=n.elts[n.i]=r.resolve(e,t);return n.i=(n.i+1)%B4,i}},Na=class{constructor(){this.elts=[],this.i=0}},B4=12,cu=new WeakMap,Hr=class{constructor(e,t,n){this.$from=e,this.$to=t,this.depth=n}get start(){return this.$from.before(this.depth+1)}get end(){return this.$to.after(this.depth+1)}get parent(){return this.$from.node(this.depth)}get startIndex(){return this.$from.index(this.depth)}get endIndex(){return this.$to.indexAfter(this.depth)}},P4=Object.create(null),kt=class r{constructor(e,t,n,i=ne.none){this.type=e,this.attrs=t,this.marks=i,this.content=n||E.empty}get children(){return this.content.content}get nodeSize(){return this.isLeaf?1:2+this.content.size}get childCount(){return this.content.childCount}child(e){return this.content.child(e)}maybeChild(e){return this.content.maybeChild(e)}forEach(e){this.content.forEach(e)}nodesBetween(e,t,n,i=0){this.content.nodesBetween(e,t,n,i,this)}descendants(e){this.nodesBetween(0,this.content.size,e)}get textContent(){return this.isLeaf&&this.type.spec.leafText?this.type.spec.leafText(this):this.textBetween(0,this.content.size,"")}textBetween(e,t,n,i){return this.content.textBetween(e,t,n,i)}get firstChild(){return this.content.firstChild}get lastChild(){return this.content.lastChild}eq(e){return this==e||this.sameMarkup(e)&&this.content.eq(e.content)}sameMarkup(e){return this.hasMarkup(e.type,e.attrs,e.marks)}hasMarkup(e,t,n){return this.type==e&&us(this.attrs,t||e.defaultAttrs||P4)&&ne.sameSet(this.marks,n||ne.none)}copy(e=null){return e==this.content?this:new r(this.type,this.attrs,e,this.marks)}mark(e){return e==this.marks?this:new r(this.type,this.attrs,this.content,e)}cut(e,t=this.content.size){return e==0&&t==this.content.size?this:this.copy(this.content.cut(e,t))}slice(e,t=this.content.size,n=!1){if(e==t)return B.empty;let i=this.resolve(e),s=this.resolve(t),o=n?0:i.sharedDepth(t),a=i.start(o),c=i.node(o).content.cut(i.pos-a,s.pos-a);return new B(c,i.depth-o,s.depth-o)}replace(e,t,n){return z4(this.resolve(e),this.resolve(t),n)}nodeAt(e){for(let t=this;;){let{index:n,offset:i}=t.content.findIndex(e);if(t=t.maybeChild(n),!t)return null;if(i==e||t.isText)return t;e-=i+1}}childAfter(e){let{index:t,offset:n}=this.content.findIndex(e);return{node:this.content.maybeChild(t),index:t,offset:n}}childBefore(e){if(e==0)return{node:null,index:0,offset:0};let{index:t,offset:n}=this.content.findIndex(e);if(n<e)return{node:this.content.child(t),index:t,offset:n};let i=this.content.child(t-1);return{node:i,index:t-1,offset:n-i.nodeSize}}resolve(e){return hs.resolveCached(this,e)}resolveNoCache(e){return hs.resolve(this,e)}rangeHasMark(e,t,n){let i=!1;return t>e&&this.nodesBetween(e,t,s=>(n.isInSet(s.marks)&&(i=!0),!i)),i}get isBlock(){return this.type.isBlock}get isTextblock(){return this.type.isTextblock}get inlineContent(){return this.type.inlineContent}get isInline(){return this.type.isInline}get isText(){return this.type.isText}get isLeaf(){return this.type.isLeaf}get isAtom(){return this.type.isAtom}toString(){if(this.type.spec.toDebugString)return this.type.spec.toDebugString(this);let e=this.type.name;return this.content.size&&(e+="("+this.content.toStringInner()+")"),Nu(this.marks,e)}contentMatchAt(e){let t=this.type.contentMatch.matchFragment(this.content,0,e);if(!t)throw new Error("Called contentMatchAt on a node with invalid content");return t}canReplace(e,t,n=E.empty,i=0,s=n.childCount){let o=this.contentMatchAt(e).matchFragment(n,i,s),a=o&&o.matchFragment(this.content,t);if(!a||!a.validEnd)return!1;for(let l=i;l<s;l++)if(!this.type.allowsMarks(n.child(l).marks))return!1;return!0}canReplaceWith(e,t,n,i){if(i&&!this.type.allowsMarks(i))return!1;let s=this.contentMatchAt(e).matchType(n),o=s&&s.matchFragment(this.content,t);return o?o.validEnd:!1}canAppend(e){return e.content.size?this.canReplace(this.childCount,this.childCount,e.content):this.type.compatibleContent(e.type)}check(){this.type.checkContent(this.content),du(this.type.attrs,this.attrs,"node",this.type.name);let e=ne.none;for(let t=0;t<this.marks.length;t++){let n=this.marks[t];du(n.type.attrs,n.attrs,"mark",n.type.name),e=n.addToSet(e)}if(!ne.sameSet(e,this.marks))throw new RangeError(`Invalid collection of marks for node ${this.type.name}: ${this.marks.map(t=>t.type.name)}`);this.content.forEach(t=>t.check())}toJSON(){let e={type:this.type.name};for(let t in this.attrs){e.attrs=this.attrs;break}return this.content.size&&(e.content=this.content.toJSON()),this.marks.length&&(e.marks=this.marks.map(t=>t.toJSON())),e}static fromJSON(e,t){if(!t)throw new RangeError("Invalid input for Node.fromJSON");let n;if(t.marks){if(!Array.isArray(t.marks))throw new RangeError("Invalid mark data for Node.fromJSON");n=t.marks.map(e.markFromJSON)}if(t.type=="text"){if(typeof t.text!="string")throw new RangeError("Invalid text node in JSON");return e.text(t.text,n)}let i=E.fromJSON(e,t.content);return e.nodeType(t.type).create(t.attrs,i,n)}};kt.prototype.text=void 0;var uu=(()=>{let{stack:r}=new Error("/");if(!r||!/\n\s*at\s/.test(r))return t=>t;let e=Object.create(null);return t=>(e[t],t)})(),Oa=class r extends kt{constructor(e,t,n,i){if(super(e,t,null,i),!n)throw new RangeError("Empty text nodes are not allowed");this.text=n}toString(){return this.type.spec.toDebugString?this.type.spec.toDebugString(this):Nu(this.marks,JSON.stringify(this.text))}get textContent(){return this.text}textBetween(e,t){return uu(this.text.slice(e,t))}get nodeSize(){return this.text.length}mark(e){return e==this.marks?this:new r(this.type,this.attrs,this.text,e)}withText(e){return e==this.text?this:new r(this.type,this.attrs,e,this.marks)}cut(e=0,t=this.text.length){return e==0&&t==this.text.length?this:this.withText(uu(this.text.slice(e,t)))}eq(e){return this.sameMarkup(e)&&this.text==e.text}toJSON(){let e=super.toJSON();return e.text=this.text,e}};function Nu(r,e){for(let t=r.length-1;t>=0;t--)e=r[t].type.name+"("+e+")";return e}function du(r,e,t,n){for(let i in e)if(!(i in r))throw new RangeError(`Unsupported attribute ${i} for ${t} of type ${n}`);for(let i in r)r[i].validate&&r[i].validate(e[i])}var Fr=class r{constructor(e){this.validEnd=e,this.next=[],this.wrapCache=[]}static parse(e,t){let n=new Ra(e,t);if(n.next==null)return r.empty;let i=Ou(n);n.next&&n.err("Unexpected trailing text");let s=W4(V4(i));return U4(s,n),s}matchType(e){for(let t=0;t<this.next.length;t++)if(this.next[t].type==e)return this.next[t].next;return null}matchFragment(e,t=0,n=e.childCount){let i=this;for(let s=t;i&&s<n;s++)i=i.matchType(e.child(s).type);return i}get inlineContent(){return this.next.length!=0&&this.next[0].type.isInline}get defaultType(){for(let e=0;e<this.next.length;e++){let{type:t}=this.next[e];if(!(t.isText||t.hasRequiredAttrs()))return t}return null}compatible(e){for(let t=0;t<this.next.length;t++)for(let n=0;n<e.next.length;n++)if(this.next[t].type==e.next[n].type)return!0;return!1}fillBefore(e,t=!1,n=0){let i=[this];function s(o,a){let l=o.matchFragment(e,n);if(l&&(!t||l.validEnd))return E.from(a.map(c=>c.createAndFill()));for(let c=0;c<o.next.length;c++){let{type:u,next:d}=o.next[c];if(!(u.isText||u.hasRequiredAttrs())&&i.indexOf(d)==-1){i.push(d);let h=s(d,a.concat(u));if(h)return h}}return null}return s(this,[])}findWrapping(e){for(let n=0;n<this.wrapCache.length;n+=2)if(this.wrapCache[n]==e)return this.wrapCache[n+1];let t=this.computeWrapping(e);return this.wrapCache.push(e,t),t}computeWrapping(e){let t=Object.create(null),n=[{match:this,type:null,via:null}];for(;n.length;){let i=n.shift(),s=i.match;if(s.matchType(e)){let o=[];for(let a=i;a.type;a=a.via)o.push(a.type);return o.reverse()}for(let o=0;o<s.next.length;o++){let{type:a,next:l}=s.next[o];!a.isLeaf&&!a.hasRequiredAttrs()&&!(a.name in t)&&(!i.type||l.validEnd)&&(n.push({match:a.contentMatch,type:a,via:i}),t[a.name]=!0)}}return null}get edgeCount(){return this.next.length}edge(e){if(e>=this.next.length)throw new RangeError(`There's no ${e}th edge in this content match`);return this.next[e]}toString(){let e=[];function t(n){e.push(n);for(let i=0;i<n.next.length;i++)e.indexOf(n.next[i].next)==-1&&t(n.next[i].next)}return t(this),e.map((n,i)=>{let s=i+(n.validEnd?"*":" ")+" ";for(let o=0;o<n.next.length;o++)s+=(o?", ":"")+n.next[o].type.name+"->"+e.indexOf(n.next[o].next);return s}).join(`
`)}};Fr.empty=new Fr(!0);var Ra=class{constructor(e,t){this.string=e,this.nodeTypes=t,this.inline=null,this.pos=0,this.tokens=e.split(/\s*(?=\b|\W|$)/),this.tokens[this.tokens.length-1]==""&&this.tokens.pop(),this.tokens[0]==""&&this.tokens.shift()}get next(){return this.tokens[this.pos]}eat(e){return this.next==e&&(this.pos++||!0)}err(e){throw new SyntaxError(e+" (in content expression '"+this.string+"')")}};function Ou(r){let e=[];do e.push($4(r));while(r.eat("|"));return e.length==1?e[0]:{type:"choice",exprs:e}}function $4(r){let e=[];do e.push(H4(r));while(r.next&&r.next!=")"&&r.next!="|");return e.length==1?e[0]:{type:"seq",exprs:e}}function H4(r){let e=j4(r);for(;;)if(r.eat("+"))e={type:"plus",expr:e};else if(r.eat("*"))e={type:"star",expr:e};else if(r.eat("?"))e={type:"opt",expr:e};else if(r.eat("{"))e=F4(r,e);else break;return e}function hu(r){/\D/.test(r.next)&&r.err("Expected number, got '"+r.next+"'");let e=Number(r.next);return r.pos++,e}function F4(r,e){let t=hu(r),n=t;return r.eat(",")&&(r.next!="}"?n=hu(r):n=-1),r.eat("}")||r.err("Unclosed braced range"),{type:"range",min:t,max:n,expr:e}}function q4(r,e){let t=r.nodeTypes,n=t[e];if(n)return[n];let i=[];for(let s in t){let o=t[s];o.isInGroup(e)&&i.push(o)}return i.length==0&&r.err("No node type or group '"+e+"' found"),i}function j4(r){if(r.eat("(")){let e=Ou(r);return r.eat(")")||r.err("Missing closing paren"),e}else if(/\W/.test(r.next))r.err("Unexpected token '"+r.next+"'");else{let e=q4(r,r.next).map(t=>(r.inline==null?r.inline=t.isInline:r.inline!=t.isInline&&r.err("Mixing inline and block content"),{type:"name",value:t}));return r.pos++,e.length==1?e[0]:{type:"choice",exprs:e}}}function V4(r){let e=[[]];return i(s(r,0),t()),e;function t(){return e.push([])-1}function n(o,a,l){let c={term:l,to:a};return e[o].push(c),c}function i(o,a){o.forEach(l=>l.to=a)}function s(o,a){if(o.type=="choice")return o.exprs.reduce((l,c)=>l.concat(s(c,a)),[]);if(o.type=="seq")for(let l=0;;l++){let c=s(o.exprs[l],a);if(l==o.exprs.length-1)return c;i(c,a=t())}else if(o.type=="star"){let l=t();return n(a,l),i(s(o.expr,l),l),[n(l)]}else if(o.type=="plus"){let l=t();return i(s(o.expr,a),l),i(s(o.expr,l),l),[n(l)]}else{if(o.type=="opt")return[n(a)].concat(s(o.expr,a));if(o.type=="range"){let l=a;for(let c=0;c<o.min;c++){let u=t();i(s(o.expr,l),u),l=u}if(o.max==-1)i(s(o.expr,l),l);else for(let c=o.min;c<o.max;c++){let u=t();n(l,u),i(s(o.expr,l),u),l=u}return[n(l)]}else{if(o.type=="name")return[n(a,void 0,o.value)];throw new Error("Unknown expr type")}}}}function Ru(r,e){return e-r}function fu(r,e){let t=[];return n(e),t.sort(Ru);function n(i){let s=r[i];if(s.length==1&&!s[0].term)return n(s[0].to);t.push(i);for(let o=0;o<s.length;o++){let{term:a,to:l}=s[o];!a&&t.indexOf(l)==-1&&n(l)}}}function W4(r){let e=Object.create(null);return t(fu(r,0));function t(n){let i=[];n.forEach(o=>{r[o].forEach(({term:a,to:l})=>{if(!a)return;let c;for(let u=0;u<i.length;u++)i[u][0]==a&&(c=i[u][1]);fu(r,l).forEach(u=>{c||i.push([a,c=[]]),c.indexOf(u)==-1&&c.push(u)})})});let s=e[n.join(",")]=new Fr(n.indexOf(r.length-1)>-1);for(let o=0;o<i.length;o++){let a=i[o][1].sort(Ru);s.next.push({type:i[o][0],next:e[a.join(",")]||t(a)})}return s}}function U4(r,e){for(let t=0,n=[r];t<n.length;t++){let i=n[t],s=!i.validEnd,o=[];for(let a=0;a<i.next.length;a++){let{type:l,next:c}=i.next[a];o.push(l.name),s&&!(l.isText||l.hasRequiredAttrs())&&(s=!1),n.indexOf(c)==-1&&n.push(c)}s&&e.err("Only non-generatable nodes ("+o.join(", ")+") in a required position (see https://prosemirror.net/docs/guide/#generatable)")}}function Du(r){let e=Object.create(null);for(let t in r){let n=r[t];if(!n.hasDefault)return null;e[t]=n.default}return e}function Iu(r,e){let t=Object.create(null);for(let n in r){let i=r[n],s=e&&e[n];if(s===void 0)if(i.hasDefault)s=i.default;else throw new RangeError("No value supplied for attribute "+n);else i.validate&&i.validate(s);t[n]=s}return t}function zu(r,e){let t=Object.create(null);if(e)for(let n in e)t[n]=new Da(r,n,e[n]);return t}var dn=class r{constructor(e,t,n){this.name=e,this.schema=t,this.spec=n,this.markSet=null,this.groups=n.group?n.group.split(" "):[],this.attrs=zu(e,n.attrs),this.defaultAttrs=Du(this.attrs),this.contentMatch=null,this.inlineContent=null,this.isBlock=!(n.inline||e=="text"),this.isText=e=="text"}get isInline(){return!this.isBlock}get isTextblock(){return this.isBlock&&this.inlineContent}get isLeaf(){return this.contentMatch==Fr.empty}get isAtom(){return this.isLeaf||!!this.spec.atom}isInGroup(e){return this.groups.indexOf(e)>-1}get whitespace(){return this.spec.whitespace||(this.spec.code?"pre":"normal")}hasRequiredAttrs(){for(let e in this.attrs)if(this.attrs[e].isRequired)return!0;return!1}compatibleContent(e){return this==e||this.contentMatch.compatible(e.contentMatch)}computeAttrs(e){return!e&&this.defaultAttrs?this.defaultAttrs:Iu(this.attrs,e)}create(e=null,t,n){if(this.isText)throw new Error("NodeType.create can't construct text nodes");return new kt(this,this.computeAttrs(e),E.from(t),ne.setFrom(n))}createChecked(e=null,t,n){return t=E.from(t),this.checkContent(t),new kt(this,this.computeAttrs(e),t,ne.setFrom(n))}createAndFill(e=null,t,n){if(e=this.computeAttrs(e),t=E.from(t),t.size){let o=this.contentMatch.fillBefore(t);if(!o)return null;t=o.append(t)}let i=this.contentMatch.matchFragment(t),s=i&&i.fillBefore(E.empty,!0);return s?new kt(this,e,t.append(s),ne.setFrom(n)):null}validContent(e){let t=this.contentMatch.matchFragment(e);if(!t||!t.validEnd)return!1;for(let n=0;n<e.childCount;n++)if(!this.allowsMarks(e.child(n).marks))return!1;return!0}checkContent(e){if(!this.validContent(e))throw new RangeError(`Invalid content for node ${this.name}: ${e.toString().slice(0,50)}`)}checkAttrs(e){}allowsMarkType(e){return this.markSet==null||this.markSet.indexOf(e)>-1}allowsMarks(e){if(this.markSet==null)return!0;for(let t=0;t<e.length;t++)if(!this.allowsMarkType(e[t].type))return!1;return!0}allowedMarks(e){if(this.markSet==null)return e;let t;for(let n=0;n<e.length;n++)this.allowsMarkType(e[n].type)?t&&t.push(e[n]):t||(t=e.slice(0,n));return t?t.length?t:ne.none:e}static compile(e,t){let n=Object.create(null);e.forEach((s,o)=>n[s]=new r(s,t,o));let i=t.spec.topNode||"doc";if(!n[i])throw new RangeError("Schema is missing its top node type ('"+i+"')");if(!n.text)throw new RangeError("Every schema needs a 'text' type");for(let s in n.text.attrs)throw new RangeError("The text node type should not have attributes");return n}};function K4(r,e,t){let n=t.split("|");return i=>{let s=i===null?"null":typeof i;if(n.indexOf(s)<0)throw new RangeError(`Expected value of type ${n} for attribute ${e} on type ${r}, got ${s}`)}}var Da=class{constructor(e,t,n){this.hasDefault=Object.prototype.hasOwnProperty.call(n,"default"),this.default=n.default,this.validate=typeof n.validate=="string"?K4(e,t,n.validate):n.validate}get isRequired(){return!this.hasDefault}},Qn=class r{constructor(e,t,n,i){this.name=e,this.rank=t,this.schema=n,this.spec=i,this.attrs=zu(e,i.attrs),this.excluded=null;let s=Du(this.attrs);this.instance=s?new ne(this,s):null}create(e=null){return!e&&this.instance?this.instance:new ne(this,Iu(this.attrs,e))}static compile(e,t){let n=Object.create(null),i=0;return e.forEach((s,o)=>n[s]=new r(s,i++,t,o)),n}removeFromSet(e){for(var t=0;t<e.length;t++)e[t].type==this&&(e=e.slice(0,t).concat(e.slice(t+1)),t--);return e}isInSet(e){for(let t=0;t<e.length;t++)if(e[t].type==this)return e[t]}excludes(e){return this.excluded.indexOf(e)>-1}},qr=class{constructor(e){this.linebreakReplacement=null,this.cached=Object.create(null);let t=this.spec={};for(let i in e)t[i]=e[i];t.nodes=Aa.from(e.nodes),t.marks=Aa.from(e.marks||{}),this.nodes=dn.compile(this.spec.nodes,this),this.marks=Qn.compile(this.spec.marks,this);let n=Object.create(null);for(let i in this.nodes){if(i in this.marks)throw new RangeError(i+" can not be both a node and a mark");let s=this.nodes[i],o=s.spec.content||"",a=s.spec.marks;if(s.contentMatch=n[o]||(n[o]=Fr.parse(o,this.nodes)),s.inlineContent=s.contentMatch.inlineContent,s.spec.linebreakReplacement){if(this.linebreakReplacement)throw new RangeError("Multiple linebreak nodes defined");if(!s.isInline||!s.isLeaf)throw new RangeError("Linebreak replacement nodes must be inline leaf nodes");this.linebreakReplacement=s}s.markSet=a=="_"?null:a?pu(this,a.split(" ")):a==""||!s.inlineContent?[]:null}for(let i in this.marks){let s=this.marks[i],o=s.spec.excludes;s.excluded=o==null?[s]:o==""?[]:pu(this,o.split(" "))}this.nodeFromJSON=i=>kt.fromJSON(this,i),this.markFromJSON=i=>ne.fromJSON(this,i),this.topNodeType=this.nodes[this.spec.topNode||"doc"],this.cached.wrappings=Object.create(null)}node(e,t=null,n,i){if(typeof e=="string")e=this.nodeType(e);else if(e instanceof dn){if(e.schema!=this)throw new RangeError("Node type from different schema used ("+e.name+")")}else throw new RangeError("Invalid node type: "+e);return e.createChecked(t,n,i)}text(e,t){let n=this.nodes.text;return new Oa(n,n.defaultAttrs,e,ne.setFrom(t))}mark(e,t){return typeof e=="string"&&(e=this.marks[e]),e.create(t)}nodeType(e){let t=this.nodes[e];if(!t)throw new RangeError("Unknown node type: "+e);return t}};function pu(r,e){let t=[];for(let n=0;n<e.length;n++){let i=e[n],s=r.marks[i],o=s;if(s)t.push(s);else for(let a in r.marks){let l=r.marks[a];(i=="_"||l.spec.group&&l.spec.group.split(" ").indexOf(i)>-1)&&t.push(o=l)}if(!o)throw new SyntaxError("Unknown mark type: '"+e[n]+"'")}return t}function G4(r){return r.tag!=null}function J4(r){return r.style!=null}var Gt=class r{constructor(e,t){this.schema=e,this.rules=t,this.tags=[],this.styles=[];let n=this.matchedStyles=[];t.forEach(i=>{if(G4(i))this.tags.push(i);else if(J4(i)){let s=/[^=]*/.exec(i.style)[0];n.indexOf(s)<0&&n.push(s),this.styles.push(i)}}),this.normalizeLists=!this.tags.some(i=>{if(!/^(ul|ol)\b/.test(i.tag)||!i.node)return!1;let s=e.nodes[i.node];return s.contentMatch.matchType(s)})}parse(e,t={}){let n=new fs(this,t,!1);return n.addAll(e,ne.none,t.from,t.to),n.finish()}parseSlice(e,t={}){let n=new fs(this,t,!0);return n.addAll(e,ne.none,t.from,t.to),B.maxOpen(n.finish())}matchTag(e,t,n){for(let i=n?this.tags.indexOf(n)+1:0;i<this.tags.length;i++){let s=this.tags[i];if(Y4(e,s.tag)&&(s.namespace===void 0||e.namespaceURI==s.namespace)&&(!s.context||t.matchesContext(s.context))){if(s.getAttrs){let o=s.getAttrs(e);if(o===!1)continue;s.attrs=o||void 0}return s}}}matchStyle(e,t,n,i){for(let s=i?this.styles.indexOf(i)+1:0;s<this.styles.length;s++){let o=this.styles[s],a=o.style;if(!(a.indexOf(e)!=0||o.context&&!n.matchesContext(o.context)||a.length>e.length&&(a.charCodeAt(e.length)!=61||a.slice(e.length+1)!=t))){if(o.getAttrs){let l=o.getAttrs(t);if(l===!1)continue;o.attrs=l||void 0}return o}}}static schemaRules(e){let t=[];function n(i){let s=i.priority==null?50:i.priority,o=0;for(;o<t.length;o++){let a=t[o];if((a.priority==null?50:a.priority)<s)break}t.splice(o,0,i)}for(let i in e.marks){let s=e.marks[i].spec.parseDOM;s&&s.forEach(o=>{n(o=gu(o)),o.mark||o.ignore||o.clearMark||(o.mark=i)})}for(let i in e.nodes){let s=e.nodes[i].spec.parseDOM;s&&s.forEach(o=>{n(o=gu(o)),o.node||o.ignore||o.mark||(o.node=i)})}return t}static fromSchema(e){return e.cached.domParser||(e.cached.domParser=new r(e,r.schemaRules(e)))}},Lu={address:!0,article:!0,aside:!0,blockquote:!0,body:!0,canvas:!0,dd:!0,div:!0,dl:!0,fieldset:!0,figcaption:!0,figure:!0,footer:!0,form:!0,h1:!0,h2:!0,h3:!0,h4:!0,h5:!0,h6:!0,header:!0,hgroup:!0,hr:!0,li:!0,noscript:!0,ol:!0,output:!0,p:!0,pre:!0,section:!0,table:!0,tfoot:!0,ul:!0},X4={head:!0,noscript:!0,object:!0,script:!0,style:!0,title:!0},Bu={ol:!0,ul:!0},ei=1,Ia=2,Zn=4;function mu(r,e,t){return e!=null?(e?ei:0)|(e==="full"?Ia:0):r&&r.whitespace=="pre"?ei|Ia:t&~Zn}var un=class{constructor(e,t,n,i,s,o){this.type=e,this.attrs=t,this.marks=n,this.solid=i,this.options=o,this.content=[],this.activeMarks=ne.none,this.match=s||(o&Zn?null:e.contentMatch)}findWrapping(e){if(!this.match){if(!this.type)return[];let t=this.type.contentMatch.fillBefore(E.from(e));if(t)this.match=this.type.contentMatch.matchFragment(t);else{let n=this.type.contentMatch,i;return(i=n.findWrapping(e.type))?(this.match=n,i):null}}return this.match.findWrapping(e.type)}finish(e){if(!(this.options&ei)){let n=this.content[this.content.length-1],i;if(n&&n.isText&&(i=/[ \t\r\n\u000c]+$/.exec(n.text))){let s=n;n.text.length==i[0].length?this.content.pop():this.content[this.content.length-1]=s.withText(s.text.slice(0,s.text.length-i[0].length))}}let t=E.from(this.content);return!e&&this.match&&(t=t.append(this.match.fillBefore(E.empty,!0))),this.type?this.type.create(this.attrs,t,this.marks):t}inlineContext(e){return this.type?this.type.inlineContent:this.content.length?this.content[0].isInline:e.parentNode&&!Lu.hasOwnProperty(e.parentNode.nodeName.toLowerCase())}},fs=class{constructor(e,t,n){this.parser=e,this.options=t,this.isOpen=n,this.open=0,this.localPreserveWS=!1;let i=t.topNode,s,o=mu(null,t.preserveWhitespace,0)|(n?Zn:0);i?s=new un(i.type,i.attrs,ne.none,!0,t.topMatch||i.type.contentMatch,o):n?s=new un(null,null,ne.none,!0,null,o):s=new un(e.schema.topNodeType,null,ne.none,!0,null,o),this.nodes=[s],this.find=t.findPositions,this.needsBlock=!1}get top(){return this.nodes[this.open]}addDOM(e,t){e.nodeType==3?this.addTextNode(e,t):e.nodeType==1&&this.addElement(e,t)}addTextNode(e,t){let n=e.nodeValue,i=this.top,s=i.options&Ia?"full":this.localPreserveWS||(i.options&ei)>0,{schema:o}=this.parser;if(s==="full"||i.inlineContext(e)||/[^ \t\r\n\u000c]/.test(n)){if(s)if(s==="full")n=n.replace(/\r\n?/g,`
`);else if(o.linebreakReplacement&&/[\r\n]/.test(n)&&this.top.findWrapping(o.linebreakReplacement.create())){let a=n.split(/\r?\n|\r/);for(let l=0;l<a.length;l++)l&&this.insertNode(o.linebreakReplacement.create(),t,!0),a[l]&&this.insertNode(o.text(a[l]),t,!/\S/.test(a[l]));n=""}else n=n.replace(/\r?\n|\r/g," ");else if(n=n.replace(/[ \t\r\n\u000c]+/g," "),/^[ \t\r\n\u000c]/.test(n)&&this.open==this.nodes.length-1){let a=i.content[i.content.length-1],l=e.previousSibling;(!a||l&&l.nodeName=="BR"||a.isText&&/[ \t\r\n\u000c]$/.test(a.text))&&(n=n.slice(1))}n&&this.insertNode(o.text(n),t,!/\S/.test(n)),this.findInText(e)}else this.findInside(e)}addElement(e,t,n){let i=this.localPreserveWS,s=this.top;(e.tagName=="PRE"||/pre/.test(e.style&&e.style.whiteSpace))&&(this.localPreserveWS=!0);let o=e.nodeName.toLowerCase(),a;Bu.hasOwnProperty(o)&&this.parser.normalizeLists&&_4(e);let l=this.options.ruleFromNode&&this.options.ruleFromNode(e)||(a=this.parser.matchTag(e,this,n));e:if(l?l.ignore:X4.hasOwnProperty(o))this.findInside(e),this.ignoreFallback(e,t);else if(!l||l.skip||l.closeParent){l&&l.closeParent?this.open=Math.max(0,this.open-1):l&&l.skip.nodeType&&(e=l.skip);let c,u=this.needsBlock;if(Lu.hasOwnProperty(o))s.content.length&&s.content[0].isInline&&this.open&&(this.open--,s=this.top),c=!0,s.type||(this.needsBlock=!0);else if(!e.firstChild){this.leafFallback(e,t);break e}let d=l&&l.skip?t:this.readStyles(e,t);d&&this.addAll(e,d),c&&this.sync(s),this.needsBlock=u}else{let c=this.readStyles(e,t);c&&this.addElementByRule(e,l,c,l.consuming===!1?a:void 0)}this.localPreserveWS=i}leafFallback(e,t){e.nodeName=="BR"&&this.top.type&&this.top.type.inlineContent&&this.addTextNode(e.ownerDocument.createTextNode(`
`),t)}ignoreFallback(e,t){e.nodeName=="BR"&&(!this.top.type||!this.top.type.inlineContent)&&this.findPlace(this.parser.schema.text("-"),t,!0)}readStyles(e,t){let n=e.style;if(n&&n.length)for(let i=0;i<this.parser.matchedStyles.length;i++){let s=this.parser.matchedStyles[i],o=n.getPropertyValue(s);if(o)for(let a=void 0;;){let l=this.parser.matchStyle(s,o,this,a);if(!l)break;if(l.ignore)return null;if(l.clearMark?t=t.filter(c=>!l.clearMark(c)):t=t.concat(this.parser.schema.marks[l.mark].create(l.attrs)),l.consuming===!1)a=l;else break}}return t}addElementByRule(e,t,n,i){let s,o;if(t.node)if(o=this.parser.schema.nodes[t.node],o.isLeaf)this.insertNode(o.create(t.attrs),n,e.nodeName=="BR")||this.leafFallback(e,n);else{let l=this.enter(o,t.attrs||null,n,t.preserveWhitespace);l&&(s=!0,n=l)}else{let l=this.parser.schema.marks[t.mark];n=n.concat(l.create(t.attrs))}let a=this.top;if(o&&o.isLeaf)this.findInside(e);else if(i)this.addElement(e,n,i);else if(t.getContent)this.findInside(e),t.getContent(e,this.parser.schema).forEach(l=>this.insertNode(l,n,!1));else{let l=e;typeof t.contentElement=="string"?l=e.querySelector(t.contentElement):typeof t.contentElement=="function"?l=t.contentElement(e):t.contentElement&&(l=t.contentElement),this.findAround(e,l,!0),this.addAll(l,n),this.findAround(e,l,!1)}s&&this.sync(a)&&this.open--}addAll(e,t,n,i){let s=n||0;for(let o=n?e.childNodes[n]:e.firstChild,a=i==null?null:e.childNodes[i];o!=a;o=o.nextSibling,++s)this.findAtPoint(e,s),this.addDOM(o,t);this.findAtPoint(e,s)}findPlace(e,t,n){let i,s;for(let o=this.open,a=0;o>=0;o--){let l=this.nodes[o],c=l.findWrapping(e);if(c&&(!i||i.length>c.length+a)&&(i=c,s=l,!c.length))break;if(l.solid){if(n)break;a+=2}}if(!i)return null;this.sync(s);for(let o=0;o<i.length;o++)t=this.enterInner(i[o],null,t,!1);return t}insertNode(e,t,n){if(e.isInline&&this.needsBlock&&!this.top.type){let s=this.textblockFromContext();s&&(t=this.enterInner(s,null,t))}let i=this.findPlace(e,t,n);if(i){this.closeExtra();let s=this.top;s.match&&(s.match=s.match.matchType(e.type));let o=ne.none;for(let a of i.concat(e.marks))(s.type?s.type.allowsMarkType(a.type):yu(a.type,e.type))&&(o=a.addToSet(o));return s.content.push(e.mark(o)),!0}return!1}enter(e,t,n,i){let s=this.findPlace(e.create(t),n,!1);return s&&(s=this.enterInner(e,t,n,!0,i)),s}enterInner(e,t,n,i=!1,s){this.closeExtra();let o=this.top;o.match=o.match&&o.match.matchType(e);let a=mu(e,s,o.options);o.options&Zn&&o.content.length==0&&(a|=Zn);let l=ne.none;return n=n.filter(c=>(o.type?o.type.allowsMarkType(c.type):yu(c.type,e))?(l=c.addToSet(l),!1):!0),this.nodes.push(new un(e,t,l,i,null,a)),this.open++,n}closeExtra(e=!1){let t=this.nodes.length-1;if(t>this.open){for(;t>this.open;t--)this.nodes[t-1].content.push(this.nodes[t].finish(e));this.nodes.length=this.open+1}}finish(){return this.open=0,this.closeExtra(this.isOpen),this.nodes[0].finish(!!(this.isOpen||this.options.topOpen))}sync(e){for(let t=this.open;t>=0;t--){if(this.nodes[t]==e)return this.open=t,!0;this.localPreserveWS&&(this.nodes[t].options|=ei)}return!1}get currentPos(){this.closeExtra();let e=0;for(let t=this.open;t>=0;t--){let n=this.nodes[t].content;for(let i=n.length-1;i>=0;i--)e+=n[i].nodeSize;t&&e++}return e}findAtPoint(e,t){if(this.find)for(let n=0;n<this.find.length;n++)this.find[n].node==e&&this.find[n].offset==t&&(this.find[n].pos=this.currentPos)}findInside(e){if(this.find)for(let t=0;t<this.find.length;t++)this.find[t].pos==null&&e.nodeType==1&&e.contains(this.find[t].node)&&(this.find[t].pos=this.currentPos)}findAround(e,t,n){if(e!=t&&this.find)for(let i=0;i<this.find.length;i++)this.find[i].pos==null&&e.nodeType==1&&e.contains(this.find[i].node)&&t.compareDocumentPosition(this.find[i].node)&(n?2:4)&&(this.find[i].pos=this.currentPos)}findInText(e){if(this.find)for(let t=0;t<this.find.length;t++)this.find[t].node==e&&(this.find[t].pos=this.currentPos-(e.nodeValue.length-this.find[t].offset))}matchesContext(e){if(e.indexOf("|")>-1)return e.split(/\s*\|\s*/).some(this.matchesContext,this);let t=e.split("/"),n=this.options.context,i=!this.isOpen&&(!n||n.parent.type==this.nodes[0].type),s=-(n?n.depth+1:0)+(i?0:1),o=(a,l)=>{for(;a>=0;a--){let c=t[a];if(c==""){if(a==t.length-1||a==0)continue;for(;l>=s;l--)if(o(a-1,l))return!0;return!1}else{let u=l>0||l==0&&i?this.nodes[l].type:n&&l>=s?n.node(l-s).type:null;if(!u||u.name!=c&&!u.isInGroup(c))return!1;l--}}return!0};return o(t.length-1,this.open)}textblockFromContext(){let e=this.options.context;if(e)for(let t=e.depth;t>=0;t--){let n=e.node(t).contentMatchAt(e.indexAfter(t)).defaultType;if(n&&n.isTextblock&&n.defaultAttrs)return n}for(let t in this.parser.schema.nodes){let n=this.parser.schema.nodes[t];if(n.isTextblock&&n.defaultAttrs)return n}}};function _4(r){for(let e=r.firstChild,t=null;e;e=e.nextSibling){let n=e.nodeType==1?e.nodeName.toLowerCase():null;n&&Bu.hasOwnProperty(n)&&t?(t.appendChild(e),e=t):n=="li"?t=e:n&&(t=null)}}function Y4(r,e){return(r.matches||r.msMatchesSelector||r.webkitMatchesSelector||r.mozMatchesSelector).call(r,e)}function gu(r){let e={};for(let t in r)e[t]=r[t];return e}function yu(r,e){let t=e.schema.nodes;for(let n in t){let i=t[n];if(!i.allowsMarkType(r))continue;let s=[],o=a=>{s.push(a);for(let l=0;l<a.edgeCount;l++){let{type:c,next:u}=a.edge(l);if(c==e||s.indexOf(u)<0&&o(u))return!0}};if(o(i.contentMatch))return!0}}var Jt=class r{constructor(e,t){this.nodes=e,this.marks=t}serializeFragment(e,t={},n){n||(n=ls(t).createDocumentFragment());let i=n,s=[];return e.forEach(o=>{if(s.length||o.marks.length){let a=0,l=0;for(;a<s.length&&l<o.marks.length;){let c=o.marks[l];if(!this.marks[c.type.name]){l++;continue}if(!c.eq(s[a][0])||c.type.spec.spanning===!1)break;a++,l++}for(;a<s.length;)i=s.pop()[1];for(;l<o.marks.length;){let c=o.marks[l++],u=this.serializeMark(c,o.isInline,t);u&&(s.push([c,i]),i.appendChild(u.dom),i=u.contentDOM||u.dom)}}i.appendChild(this.serializeNodeInner(o,t))}),n}serializeNodeInner(e,t){if(e.isText)return ls(t).createTextNode(e.text);let{dom:n,contentDOM:i}=cs(ls(t),this.nodes[e.type.name](e),null,e.attrs);if(i){if(e.isLeaf)throw new RangeError("Content hole not allowed in a leaf node spec");this.serializeFragment(e.content,t,i)}return n}serializeNode(e,t={}){let n=this.serializeNodeInner(e,t);for(let i=e.marks.length-1;i>=0;i--){let s=this.serializeMark(e.marks[i],e.isInline,t);s&&((s.contentDOM||s.dom).appendChild(n),n=s.dom)}return n}serializeMark(e,t,n={}){let i=this.marks[e.type.name];return i&&cs(ls(n),i(e,t),null,e.attrs)}static renderSpec(e,t,n=null,i){return typeof t=="string"?{dom:e.createTextNode(t)}:cs(e,t,n,i)}static fromSchema(e){return e.cached.domSerializer||(e.cached.domSerializer=new r(this.nodesFromSchema(e),this.marksFromSchema(e)))}static nodesFromSchema(e){let t=vu(e.nodes);return t.text||(t.text=n=>n.text),t}static marksFromSchema(e){return vu(e.marks)}};function vu(r){let e={};for(let t in r){let n=r[t].spec.toDOM;n&&(e[t]=n)}return e}function ls(r){return r.document||window.document}var bu=new WeakMap;function Z4(r){let e=bu.get(r);return e===void 0&&bu.set(r,e=Q4(r)),e}function Q4(r){let e=null;function t(n){if(n&&typeof n=="object")if(Array.isArray(n))if(typeof n[0]=="string")e||(e=[]),e.push(n);else for(let i=0;i<n.length;i++)t(n[i]);else for(let i in n)t(n[i])}return t(r),e}function cs(r,e,t,n){if(e.nodeType==1)return{dom:e};if(e.dom&&e.dom.nodeType==1)return e;let i=e[0],s;if(typeof i!="string")throw new RangeError("Invalid array passed to renderSpec");if(n&&(s=Z4(n))&&s.indexOf(e)>-1)throw new RangeError("Using an array from an attribute object as a DOM spec. This may be an attempted cross site scripting attack.");let o=i.indexOf(" ");o>0&&(t=i.slice(0,o),i=i.slice(o+1));let a,l=t?r.createElementNS(t,i):r.createElement(i),c=e[1],u=1;if(c&&typeof c=="object"&&c.nodeType==null&&!Array.isArray(c)){u=2;for(let d in c)if(c[d]!=null){let h=d.indexOf(" ");h>0?l.setAttributeNS(d.slice(0,h),d.slice(h+1),c[d]):d=="style"&&l.style?l.style.cssText=c[d]:l.setAttribute(d,c[d])}}for(let d=u;d<e.length;d++){let h=e[d];if(h===0){if(d<e.length-1||d>u)throw new RangeError("Content hole must be the only child of its parent node");return{dom:l,contentDOM:l}}else if(typeof h=="string")l.appendChild(r.createTextNode(h));else{let{dom:f,contentDOM:g}=cs(r,h,t,n);if(l.appendChild(f),g){if(a)throw new RangeError("Multiple content holes");a=g}}}return{dom:l,contentDOM:a}}var qu=65535,ju=Math.pow(2,16);function eg(r,e){return r+e*ju}function Pu(r){return r&qu}function tg(r){return(r-(r&qu))/ju}var Vu=1,Wu=2,ps=4,Uu=8,ni=class{constructor(e,t,n){this.pos=e,this.delInfo=t,this.recover=n}get deleted(){return(this.delInfo&Uu)>0}get deletedBefore(){return(this.delInfo&(Vu|ps))>0}get deletedAfter(){return(this.delInfo&(Wu|ps))>0}get deletedAcross(){return(this.delInfo&ps)>0}},St=class r{constructor(e,t=!1){if(this.ranges=e,this.inverted=t,!e.length&&r.empty)return r.empty}recover(e){let t=0,n=Pu(e);if(!this.inverted)for(let i=0;i<n;i++)t+=this.ranges[i*3+2]-this.ranges[i*3+1];return this.ranges[n*3]+t+tg(e)}mapResult(e,t=1){return this._map(e,t,!1)}map(e,t=1){return this._map(e,t,!0)}_map(e,t,n){let i=0,s=this.inverted?2:1,o=this.inverted?1:2;for(let a=0;a<this.ranges.length;a+=3){let l=this.ranges[a]-(this.inverted?i:0);if(l>e)break;let c=this.ranges[a+s],u=this.ranges[a+o],d=l+c;if(e<=d){let h=c?e==l?-1:e==d?1:t:t,f=l+i+(h<0?0:u);if(n)return f;let g=e==(t<0?l:d)?null:eg(a/3,e-l),y=0;return c&&(y|=e==l?Wu:e==d?Vu:ps,(t<0?e!=l:e!=d)&&(y|=Uu)),new ni(f,y,g)}i+=u-c}return n?e+i:new ni(e+i,0,null)}touches(e,t){let n=0,i=Pu(t),s=this.inverted?2:1,o=this.inverted?1:2;for(let a=0;a<this.ranges.length;a+=3){let l=this.ranges[a]-(this.inverted?n:0);if(l>e)break;let c=this.ranges[a+s],u=l+c;if(e<=u&&a==i*3)return!0;n+=this.ranges[a+o]-c}return!1}forEach(e){let t=this.inverted?2:1,n=this.inverted?1:2;for(let i=0,s=0;i<this.ranges.length;i+=3){let o=this.ranges[i],a=o-(this.inverted?s:0),l=o+(this.inverted?0:s),c=this.ranges[i+t],u=this.ranges[i+n];e(a,a+c,l,l+u),s+=u-c}}invert(){return new r(this.ranges,!this.inverted)}compose(e){if(!this.ranges.length)return e;if(!e.ranges.length)return this;let t=new ms(this),n=new ms(e),i=[];for(;;){if(t.fromA==1e9&&n.fromA==1e9)return new r(i);let s,o,a,l;for(t.fromB<n.fromA?({fromA:s,del:a,ins:l}=t,o=t.fromB+l,t.next()):({del:a,ins:l}=n,s=n.fromA-t.off,o=n.fromA+a,n.next());;)if(t.fromB<n.fromA&&t.fromB<o){let c=Math.min(t.fromB+t.ins,o)-t.fromB;a+=t.del-c,l+=t.ins-c,o=Math.max(o,t.fromB+t.ins),t.next()}else if(n.fromA<o){let c=Math.min(n.fromA+n.del,o)-n.fromA;a+=n.del-c,l+=n.ins-c,o=Math.max(o,n.fromA+n.del),n.next()}else break;i.push(s,a,l)}}toString(){return(this.inverted?"-":"")+JSON.stringify(this.ranges)}static offset(e){return e==0?r.empty:new r(e<0?[0,-e,0]:[0,0,e])}};St.empty=new St([]);var ms=class{constructor(e){this.fromA=-1,this.fromB=-1,this.del=0,this.ins=0,this.off=0,this.i=0,this.ranges=e.ranges,this.inverted=e.inverted,this.next()}next(){return this.off+=this.ins-this.del,this.i==this.ranges.length?(this.fromA=this.fromB=1e9,this.ins=this.del=0):this.inverted?(this.fromB=this.ranges[this.i++],this.ins=this.ranges[this.i++],this.del=this.ranges[this.i++],this.fromA=this.fromB-this.off):(this.fromA=this.ranges[this.i++],this.del=this.ranges[this.i++],this.ins=this.ranges[this.i++],this.fromB=this.fromA+this.off),this}},ii=class r{constructor(e,t,n=0,i=e?e.length:0){this.mirror=t,this.from=n,this.to=i,this._maps=e||[],this.ownData=!(e||t)}get maps(){return this._maps}slice(e=0,t=this.maps.length){return new r(this._maps,this.mirror,e,t)}appendMap(e,t){this.ownData||(this._maps=this._maps.slice(),this.mirror=this.mirror&&this.mirror.slice(),this.ownData=!0),this.to=this._maps.push(e),t!=null&&this.setMirror(this._maps.length-1,t)}appendMapping(e){for(let t=e.from,n=this._maps.length;t<e.to;t++){let i=e.getMirror(t);i!=null&&(i=i<t&&i>=e.from?n+(i-e.from):void 0),this.appendMap(e._maps[t],i)}}getMirror(e){if(this.mirror){for(let t=0;t<this.mirror.length;t++)if(this.mirror[t]==e)return this.mirror[t+(t%2?-1:1)]}}setMirror(e,t){this.mirror||(this.mirror=[]),this.mirror.push(e,t)}appendMappingInverted(e){for(let t=e.to-1,n=this._maps.length+(e.to-e.from);t>=e.from;t--){let i=e.getMirror(t);i!=null&&(i=i>t&&i<e.to?n-(i-e.from)-1:void 0),this.appendMap(e._maps[t].invert(),i)}}invert(){let e=new r;return e.appendMappingInverted(this),e}map(e,t=1){if(this.mirror)return this._map(e,t,!0);for(let n=this.from;n<this.to;n++)e=this._maps[n].map(e,t);return e}mapResult(e,t=1){return this._map(e,t,!1)}_map(e,t,n){let i=0;for(let s=this.from;s<this.to;s++){let o=this._maps[s],a=o.mapResult(e,t);if(a.recover!=null){let l=this.getMirror(s);if(l!=null&&l>s&&l<this.to){s=l,e=this._maps[l].recover(a.recover);continue}}i|=a.delInfo,e=a.pos}return n?e:new ni(e,i,null)}},za=Object.create(null),Ae=class{getMap(){return St.empty}merge(e){return null}static fromJSON(e,t){if(!t||!t.stepType)throw new RangeError("Invalid input for Step.fromJSON");let n=za[t.stepType];if(!n)throw new RangeError(`No step type ${t.stepType} defined`);return n.fromJSON(e,t)}static jsonID(e,t){if(e in za)throw new RangeError("Duplicate use of step JSON ID "+e);return za[e]=t,t.prototype.jsonID=e,t}},Pe=class r{constructor(e,t){this.doc=e,this.failed=t}static ok(e){return new r(e,null)}static fail(e){return new r(null,e)}static fromReplace(e,t,n,i){try{return r.ok(e.replace(t,n,i))}catch(s){if(s instanceof pr)return r.fail(s.message);throw s}}};function $a(r,e,t){let n=[];for(let i=0;i<r.childCount;i++){let s=r.child(i);s.content.size&&(s=s.copy($a(s.content,e,s))),s.isInline&&(s=e(s,t,i)),n.push(s)}return E.fromArray(n)}var jr=class r extends Ae{constructor(e,t,n){super(),this.from=e,this.to=t,this.mark=n}apply(e){let t=e.slice(this.from,this.to),n=e.resolve(this.from),i=n.node(n.sharedDepth(this.to)),s=new B($a(t.content,(o,a)=>!o.isAtom||!a.type.allowsMarkType(this.mark.type)?o:o.mark(this.mark.addToSet(o.marks)),i),t.openStart,t.openEnd);return Pe.fromReplace(e,this.from,this.to,s)}invert(e){let t=[];return e.nodesBetween(this.from,this.to,(n,i)=>{if(n.isInline&&n.isAtom){let s=this.mark.addToSet(n.marks);if(!ne.sameSet(s,n.marks)){let o=Math.max(this.from,i),a=Math.min(this.to,i+n.nodeSize);gs(Ot,o,a,this.mark,t);for(let l of n.marks)l.isInSet(s)||gs(r,o,a,l,t)}}}),t.length==1?t[0]:new si(t)}map(e){let t=e.map(this.from,1),n=e.map(this.to,-1);return t>=n?null:new r(t,n,this.mark)}merge(e){return e instanceof r&&e.mark.eq(this.mark)&&this.from<=e.to&&this.to>=e.from?new r(Math.min(this.from,e.from),Math.max(this.to,e.to),this.mark):null}toJSON(){return{stepType:"addMark",mark:this.mark.toJSON(),from:this.from,to:this.to}}static fromJSON(e,t){if(typeof t.from!="number"||typeof t.to!="number")throw new RangeError("Invalid input for AddMarkStep.fromJSON");return new r(t.from,t.to,e.markFromJSON(t.mark))}};Ae.jsonID("addMark",jr);var Ot=class r extends Ae{constructor(e,t,n){super(),this.from=e,this.to=t,this.mark=n}apply(e){let t=e.slice(this.from,this.to),n=new B($a(t.content,i=>i.mark(this.mark.removeFromSet(i.marks)),e),t.openStart,t.openEnd);return Pe.fromReplace(e,this.from,this.to,n)}invert(e){let t=[];return e.nodesBetween(this.from,this.to,(n,i)=>{n.isInline&&n.isAtom&&this.mark.isInSet(n.marks)&&gs(jr,Math.max(this.from,i),Math.min(this.to,i+n.nodeSize),this.mark,t)}),t.length==1?t[0]:new si(t)}map(e){let t=e.map(this.from,1),n=e.map(this.to,-1);return t>=n?null:new r(t,n,this.mark)}merge(e){return e instanceof r&&e.mark.eq(this.mark)&&this.from<=e.to&&this.to>=e.from?new r(Math.min(this.from,e.from),Math.max(this.to,e.to),this.mark):null}toJSON(){return{stepType:"removeMark",mark:this.mark.toJSON(),from:this.from,to:this.to}}static fromJSON(e,t){if(typeof t.from!="number"||typeof t.to!="number")throw new RangeError("Invalid input for RemoveMarkStep.fromJSON");return new r(t.from,t.to,e.markFromJSON(t.mark))}};Ae.jsonID("removeMark",Ot);function gs(r,e,t,n,i){let s=i.length?i[i.length-1]:null;s&&s instanceof r&&s.to==e&&s.mark.eq(n)?i[i.length-1]=new r(s.from,t,n):i.push(new r(e,t,n))}var si=class r extends Ae{constructor(e){super(),this.steps=e}apply(e){for(let t of this.steps){let n=t.apply(e);if(!n.doc)return n;e=n.doc}return new Pe(e,null)}invert(e){let t=[];for(let n of this.steps){let i=n.invert(e);i instanceof r?i.steps.forEach(s=>t.push(s)):t.push(i)}return new r(t)}map(e){let t=[];for(let n of this.steps){let i=n.map(e);i&&t.push(i)}return t.length?new r(t):null}toJSON(){return{stepType:"markSet",steps:this.steps.map(e=>e.toJSON())}}static fromJSON(e,t){if(!Array.isArray(t.steps)||!t.steps.every(n=>n.stepType=="addMark"||n.stepType=="removeMark"))throw new RangeError("Invalid JSON for MarkSetStep");return new r(t.steps.map(n=>Ae.fromJSON(e,n)))}};Ae.jsonID("markSet",si);var oi=class r extends Ae{constructor(e,t){super(),this.pos=e,this.mark=t}apply(e){let t=e.nodeAt(this.pos);if(!t)return Pe.fail("No node at mark step's position");let n=t.type.create(t.attrs,null,this.mark.addToSet(t.marks));return Pe.fromReplace(e,this.pos,this.pos+1,new B(E.from(n),0,t.isLeaf?0:1))}invert(e){let t=e.nodeAt(this.pos);if(t){let n=this.mark.addToSet(t.marks);if(n.length==t.marks.length){for(let i=0;i<t.marks.length;i++)if(!t.marks[i].isInSet(n))return new r(this.pos,t.marks[i]);return new r(this.pos,this.mark)}}return new hn(this.pos,this.mark)}map(e){let t=e.mapResult(this.pos,1);return t.deletedAfter?null:new r(t.pos,this.mark)}toJSON(){return{stepType:"addNodeMark",pos:this.pos,mark:this.mark.toJSON()}}static fromJSON(e,t){if(typeof t.pos!="number")throw new RangeError("Invalid input for AddNodeMarkStep.fromJSON");return new r(t.pos,e.markFromJSON(t.mark))}};Ae.jsonID("addNodeMark",oi);var hn=class r extends Ae{constructor(e,t){super(),this.pos=e,this.mark=t}apply(e){let t=e.nodeAt(this.pos);if(!t)return Pe.fail("No node at mark step's position");let n=t.type.create(t.attrs,null,this.mark.removeFromSet(t.marks));return Pe.fromReplace(e,this.pos,this.pos+1,new B(E.from(n),0,t.isLeaf?0:1))}invert(e){let t=e.nodeAt(this.pos);return!t||!this.mark.isInSet(t.marks)?this:new oi(this.pos,this.mark)}map(e){let t=e.mapResult(this.pos,1);return t.deletedAfter?null:new r(t.pos,this.mark)}toJSON(){return{stepType:"removeNodeMark",pos:this.pos,mark:this.mark.toJSON()}}static fromJSON(e,t){if(typeof t.pos!="number")throw new RangeError("Invalid input for RemoveNodeMarkStep.fromJSON");return new r(t.pos,e.markFromJSON(t.mark))}};Ae.jsonID("removeNodeMark",hn);var Te=class r extends Ae{constructor(e,t,n,i=!1){super(),this.from=e,this.to=t,this.slice=n,this.structure=i}apply(e){return this.structure&&Ba(e,this.from,this.to)?Pe.fail("Structure replace would overwrite content"):Pe.fromReplace(e,this.from,this.to,this.slice)}getMap(){return new St([this.from,this.to-this.from,this.slice.size])}invert(e){return new r(this.from,this.from+this.slice.size,e.slice(this.from,this.to))}map(e){let t=e.mapResult(this.to,-1),n=this.from==this.to&&r.MAP_BIAS<0?t:e.mapResult(this.from,1);return n.deletedAcross&&t.deletedAcross?null:new r(n.pos,Math.max(n.pos,t.pos),this.slice,this.structure)}merge(e){if(!(e instanceof r)||e.structure||this.structure)return null;if(this.from+this.slice.size==e.from&&!this.slice.openEnd&&!e.slice.openStart){let t=this.slice.size+e.slice.size==0?B.empty:new B(this.slice.content.append(e.slice.content),this.slice.openStart,e.slice.openEnd);return new r(this.from,this.to+(e.to-e.from),t,this.structure)}else if(e.to==this.from&&!this.slice.openStart&&!e.slice.openEnd){let t=this.slice.size+e.slice.size==0?B.empty:new B(e.slice.content.append(this.slice.content),e.slice.openStart,this.slice.openEnd);return new r(e.from,this.to,t,this.structure)}else return null}toJSON(){let e={stepType:"replace",from:this.from,to:this.to};return this.slice.size&&(e.slice=this.slice.toJSON()),this.structure&&(e.structure=!0),e}static fromJSON(e,t){if(typeof t.from!="number"||typeof t.to!="number")throw new RangeError("Invalid input for ReplaceStep.fromJSON");return new r(t.from,t.to,B.fromJSON(e,t.slice),!!t.structure)}};Te.MAP_BIAS=1;Ae.jsonID("replace",Te);var Ee=class r extends Ae{constructor(e,t,n,i,s,o,a=!1){super(),this.from=e,this.to=t,this.gapFrom=n,this.gapTo=i,this.slice=s,this.insert=o,this.structure=a}apply(e){if(this.structure&&(Ba(e,this.from,this.gapFrom)||Ba(e,this.gapTo,this.to)))return Pe.fail("Structure gap-replace would overwrite content");let t=e.slice(this.gapFrom,this.gapTo);if(t.openStart||t.openEnd)return Pe.fail("Gap is not a flat range");let n=this.slice.insertAt(this.insert,t.content);return n?Pe.fromReplace(e,this.from,this.to,n):Pe.fail("Content does not fit in gap")}getMap(){return new St([this.from,this.gapFrom-this.from,this.insert,this.gapTo,this.to-this.gapTo,this.slice.size-this.insert])}invert(e){let t=this.gapTo-this.gapFrom;return new r(this.from,this.from+this.slice.size+t,this.from+this.insert,this.from+this.insert+t,e.slice(this.from,this.to).removeBetween(this.gapFrom-this.from,this.gapTo-this.from),this.gapFrom-this.from,this.structure)}map(e){let t=e.mapResult(this.from,1),n=e.mapResult(this.to,-1),i=this.from==this.gapFrom?t.pos:e.map(this.gapFrom,-1),s=this.to==this.gapTo?n.pos:e.map(this.gapTo,1);return t.deletedAcross&&n.deletedAcross||i<t.pos||s>n.pos||i>s?null:new r(t.pos,n.pos,i,s,this.slice,this.insert,this.structure)}toJSON(){let e={stepType:"replaceAround",from:this.from,to:this.to,gapFrom:this.gapFrom,gapTo:this.gapTo,insert:this.insert};return this.slice.size&&(e.slice=this.slice.toJSON()),this.structure&&(e.structure=!0),e}static fromJSON(e,t){if(typeof t.from!="number"||typeof t.to!="number"||typeof t.gapFrom!="number"||typeof t.gapTo!="number"||typeof t.insert!="number")throw new RangeError("Invalid input for ReplaceAroundStep.fromJSON");return new r(t.from,t.to,t.gapFrom,t.gapTo,B.fromJSON(e,t.slice),t.insert,!!t.structure)}};Ae.jsonID("replaceAround",Ee);function Ba(r,e,t){let n=r.resolve(e),i=t-e,s=n.depth;for(;i>0&&s>0&&n.indexAfter(s)==n.node(s).childCount;)s--,i--;if(i>0){let o=n.node(s).maybeChild(n.indexAfter(s));for(;i>0;){if(!o||o.isLeaf)return!0;o=o.firstChild,i--}}return!1}function rg(r,e,t,n){let i=[];r.doc.nodesBetween(e,t,(s,o,a)=>{if(!s.isInline)return;let l=s.marks;if(!n.isInSet(l)&&a.type.allowsMarkType(n.type)){let c=Math.max(o,e),u=Math.min(o+s.nodeSize,t);gs(jr,c,u,n,i)}}),i.forEach(s=>r.step(s))}function ng(r,e,t,n){let i=[],s=0;r.doc.nodesBetween(e,t,(o,a)=>{if(!o.isInline||!o.isAtom)return;s++;let l=null;if(n instanceof Qn){let c=o.marks,u;for(;u=n.isInSet(c);)(l||(l=[])).push(u),c=u.removeFromSet(c)}else n?n.isInSet(o.marks)&&(l=[n]):l=o.marks;if(l&&l.length){let c=Math.min(a+o.nodeSize,t);for(let u=0;u<l.length;u++){let d=l[u],h;for(let f=0;f<i.length;f++){let g=i[f];g.step==s-1&&d.eq(i[f].style)&&(h=g)}h?(h.to=c,h.step=s):i.push({style:d,from:Math.max(a,e),to:c,step:s})}}}),i.forEach(o=>r.step(new Ot(o.from,o.to,o.style)))}function Ha(r,e,t,n=t.contentMatch,i=!0){let s=r.doc.nodeAt(e),o=[],a=e+1;for(let l=0;l<s.childCount;l++){let c=s.child(l),u=a+c.nodeSize,d=n.matchType(c.type);if(!d)o.push(new Te(a,u,B.empty));else{n=d;for(let h=0;h<c.marks.length;h++)t.allowsMarkType(c.marks[h].type)||r.step(new Ot(a,u,c.marks[h]));if(i&&c.isText&&t.whitespace!="pre"){let h,f=/\r?\n|\r/g,g;for(;h=f.exec(c.text);)g||(g=new B(E.from(t.schema.text(" ",t.allowedMarks(c.marks))),0,0)),o.push(new Te(a+h.index,a+h.index+h[0].length,g))}}a=u}if(!n.validEnd){let l=n.fillBefore(E.empty,!0);r.replace(a,a,new B(l,0,0))}for(let l=o.length-1;l>=0;l--)r.step(o[l])}function ig(r,e,t){return(e==0||r.canReplace(e,r.childCount))&&(t==r.childCount||r.canReplace(0,t))}function _t(r){let t=r.parent.content.cutByIndex(r.startIndex,r.endIndex);for(let n=r.depth,i=0,s=0;;--n){let o=r.$from.node(n),a=r.$from.index(n)+i,l=r.$to.indexAfter(n)-s;if(n<r.depth&&o.canReplace(a,l,t))return n;if(n==0||o.type.spec.isolating||!ig(o,a,l))break;a&&(i=1),l<o.childCount&&(s=1)}return null}function sg(r,e,t){let{$from:n,$to:i,depth:s}=e,o=n.before(s+1),a=i.after(s+1),l=o,c=a,u=E.empty,d=0;for(let g=s,y=!1;g>t;g--)y||n.index(g)>0?(y=!0,u=E.from(n.node(g).copy(u)),d++):l--;let h=E.empty,f=0;for(let g=s,y=!1;g>t;g--)y||i.after(g+1)<i.end(g)?(y=!0,h=E.from(i.node(g).copy(h)),f++):c++;r.step(new Ee(l,c,o,a,new B(u.append(h),d,f),u.size-d,!0))}function pn(r,e,t=null,n=r){let i=og(r,e),s=i&&ag(n,e);return s?i.map($u).concat({type:e,attrs:t}).concat(s.map($u)):null}function $u(r){return{type:r,attrs:null}}function og(r,e){let{parent:t,startIndex:n,endIndex:i}=r,s=t.contentMatchAt(n).findWrapping(e);if(!s)return null;let o=s.length?s[0]:e;return t.canReplaceWith(n,i,o)?s:null}function ag(r,e){let{parent:t,startIndex:n,endIndex:i}=r,s=t.child(n),o=e.contentMatch.findWrapping(s.type);if(!o)return null;let l=(o.length?o[o.length-1]:e).contentMatch;for(let c=n;l&&c<i;c++)l=l.matchType(t.child(c).type);return!l||!l.validEnd?null:o}function lg(r,e,t){let n=E.empty;for(let o=t.length-1;o>=0;o--){if(n.size){let a=t[o].type.contentMatch.matchFragment(n);if(!a||!a.validEnd)throw new RangeError("Wrapper type given to Transform.wrap does not form valid content of its parent wrapper")}n=E.from(t[o].type.create(t[o].attrs,n))}let i=e.start,s=e.end;r.step(new Ee(i,s,i,s,new B(n,0,0),t.length,!0))}function cg(r,e,t,n,i){if(!n.isTextblock)throw new RangeError("Type given to setBlockType should be a textblock");let s=r.steps.length;r.doc.nodesBetween(e,t,(o,a)=>{let l=typeof i=="function"?i(o):i;if(o.isTextblock&&!o.hasMarkup(n,l)&&ug(r.doc,r.mapping.slice(s).map(a),n)){let c=null;if(n.schema.linebreakReplacement){let f=n.whitespace=="pre",g=!!n.contentMatch.matchType(n.schema.linebreakReplacement);f&&!g?c=!1:!f&&g&&(c=!0)}c===!1&&Gu(r,o,a,s),Ha(r,r.mapping.slice(s).map(a,1),n,void 0,c===null);let u=r.mapping.slice(s),d=u.map(a,1),h=u.map(a+o.nodeSize,1);return r.step(new Ee(d,h,d+1,h-1,new B(E.from(n.create(l,null,o.marks)),0,0),1,!0)),c===!0&&Ku(r,o,a,s),!1}})}function Ku(r,e,t,n){e.forEach((i,s)=>{if(i.isText){let o,a=/\r?\n|\r/g;for(;o=a.exec(i.text);){let l=r.mapping.slice(n).map(t+1+s+o.index);r.replaceWith(l,l+1,e.type.schema.linebreakReplacement.create())}}})}function Gu(r,e,t,n){e.forEach((i,s)=>{if(i.type==i.type.schema.linebreakReplacement){let o=r.mapping.slice(n).map(t+1+s);r.replaceWith(o,o+1,e.type.schema.text(`
`))}})}function ug(r,e,t){let n=r.resolve(e),i=n.index();return n.parent.canReplaceWith(i,i+1,t)}function dg(r,e,t,n,i){let s=r.doc.nodeAt(e);if(!s)throw new RangeError("No node at given position");t||(t=s.type);let o=t.create(n,null,i||s.marks);if(s.isLeaf)return r.replaceWith(e,e+s.nodeSize,o);if(!t.validContent(s.content))throw new RangeError("Invalid content for node type "+t.name);r.step(new Ee(e,e+s.nodeSize,e+1,e+s.nodeSize-1,new B(E.from(o),0,0),1,!0))}function ft(r,e,t=1,n){let i=r.resolve(e),s=i.depth-t,o=n&&n[n.length-1]||i.parent;if(s<0||i.parent.type.spec.isolating||!i.parent.canReplace(i.index(),i.parent.childCount)||!o.type.validContent(i.parent.content.cutByIndex(i.index(),i.parent.childCount)))return!1;for(let c=i.depth-1,u=t-2;c>s;c--,u--){let d=i.node(c),h=i.index(c);if(d.type.spec.isolating)return!1;let f=d.content.cutByIndex(h,d.childCount),g=n&&n[u+1];g&&(f=f.replaceChild(0,g.type.create(g.attrs)));let y=n&&n[u]||d;if(!d.canReplace(h+1,d.childCount)||!y.type.validContent(f))return!1}let a=i.indexAfter(s),l=n&&n[0];return i.node(s).canReplaceWith(a,a,l?l.type:i.node(s+1).type)}function hg(r,e,t=1,n){let i=r.doc.resolve(e),s=E.empty,o=E.empty;for(let a=i.depth,l=i.depth-t,c=t-1;a>l;a--,c--){s=E.from(i.node(a).copy(s));let u=n&&n[c];o=E.from(u?u.type.create(u.attrs,o):i.node(a).copy(o))}r.step(new Te(e,e,new B(s.append(o),t,t),!0))}function Mt(r,e){let t=r.resolve(e),n=t.index();return Ju(t.nodeBefore,t.nodeAfter)&&t.parent.canReplace(n,n+1)}function fg(r,e){e.content.size||r.type.compatibleContent(e.type);let t=r.contentMatchAt(r.childCount),{linebreakReplacement:n}=r.type.schema;for(let i=0;i<e.childCount;i++){let s=e.child(i),o=s.type==n?r.type.schema.nodes.text:s.type;if(t=t.matchType(o),!t||!r.type.allowsMarks(s.marks))return!1}return t.validEnd}function Ju(r,e){return!!(r&&e&&!r.isLeaf&&fg(r,e))}function mn(r,e,t=-1){let n=r.resolve(e);for(let i=n.depth;;i--){let s,o,a=n.index(i);if(i==n.depth?(s=n.nodeBefore,o=n.nodeAfter):t>0?(s=n.node(i+1),a++,o=n.node(i).maybeChild(a)):(s=n.node(i).maybeChild(a-1),o=n.node(i+1)),s&&!s.isTextblock&&Ju(s,o)&&n.node(i).canReplace(a,a+1))return e;if(i==0)break;e=t<0?n.before(i):n.after(i)}}function pg(r,e,t){let n=null,{linebreakReplacement:i}=r.doc.type.schema,s=r.doc.resolve(e-t),o=s.node().type;if(i&&o.inlineContent){let u=o.whitespace=="pre",d=!!o.contentMatch.matchType(i);u&&!d?n=!1:!u&&d&&(n=!0)}let a=r.steps.length;if(n===!1){let u=r.doc.resolve(e+t);Gu(r,u.node(),u.before(),a)}o.inlineContent&&Ha(r,e+t-1,o,s.node().contentMatchAt(s.index()),n==null);let l=r.mapping.slice(a),c=l.map(e-t);if(r.step(new Te(c,l.map(e+t,-1),B.empty,!0)),n===!0){let u=r.doc.resolve(c);Ku(r,u.node(),u.before(),r.steps.length)}return r}function mg(r,e,t){let n=r.resolve(e);if(n.parent.canReplaceWith(n.index(),n.index(),t))return e;if(n.parentOffset==0)for(let i=n.depth-1;i>=0;i--){let s=n.index(i);if(n.node(i).canReplaceWith(s,s,t))return n.before(i+1);if(s>0)return null}if(n.parentOffset==n.parent.content.size)for(let i=n.depth-1;i>=0;i--){let s=n.indexAfter(i);if(n.node(i).canReplaceWith(s,s,t))return n.after(i+1);if(s<n.node(i).childCount)return null}return null}function bs(r,e,t){let n=r.resolve(e);if(!t.content.size)return e;let i=t.content;for(let s=0;s<t.openStart;s++)i=i.firstChild.content;for(let s=1;s<=(t.openStart==0&&t.size?2:1);s++)for(let o=n.depth;o>=0;o--){let a=o==n.depth?0:n.pos<=(n.start(o+1)+n.end(o+1))/2?-1:1;for(let l=0;l<2;l++){if(l){if(!a)break;a=-a}let c=n.index(o)+(a>0?1:0),u=n.node(o),d=!1;if(s==1)d=u.canReplace(c,c,i);else{let h=u.contentMatchAt(c).findWrapping(i.firstChild.type);d=h&&u.canReplaceWith(c,c,h[0])}if(d)return a==0?n.pos:a<0?n.before(o+1):n.after(o+1)}}return null}function ai(r,e,t=e,n=B.empty){if(e==t&&!n.size)return null;let i=r.resolve(e),s=r.resolve(t);return Xu(i,s,n)?new Te(e,t,n):new Pa(i,s,n).fit()}function Xu(r,e,t){return!t.openStart&&!t.openEnd&&r.start()==e.start()&&r.parent.canReplace(r.index(),e.index(),t.content)}var Pa=class{constructor(e,t,n){this.$from=e,this.$to=t,this.unplaced=n,this.frontier=[],this.placed=E.empty;for(let i=0;i<=e.depth;i++){let s=e.node(i);this.frontier.push({type:s.type,match:s.contentMatchAt(e.indexAfter(i))})}for(let i=e.depth;i>0;i--)this.placed=E.from(e.node(i).copy(this.placed))}get depth(){return this.frontier.length-1}fit(){for(;this.unplaced.size;){let c=this.findFittable();c?this.placeNodes(c):this.openMore()||this.dropNode()}let e=this.mustMoveInline(),t=this.placed.size-this.depth-this.$from.depth,n=this.$from,i=this.close(e<0?this.$to:n.doc.resolve(e));if(!i)return null;let s=this.placed,o=n.depth,a=i.depth;for(;o&&a&&s.childCount==1;)s=s.firstChild.content,o--,a--;let l=new B(s,o,a);return e>-1?new Ee(n.pos,e,this.$to.pos,this.$to.end(),l,t):l.size||n.pos!=this.$to.pos?new Te(n.pos,i.pos,l):null}findFittable(){let e=this.unplaced.openStart;for(let t=this.unplaced.content,n=0,i=this.unplaced.openEnd;n<e;n++){let s=t.firstChild;if(t.childCount>1&&(i=0),s.type.spec.isolating&&i<=n){e=n;break}t=s.content}for(let t=1;t<=2;t++)for(let n=t==1?e:this.unplaced.openStart;n>=0;n--){let i,s=null;n?(s=Hu(this.unplaced.content,n-1).firstChild,i=s.content):i=this.unplaced.content;let o=i.firstChild;for(let a=this.depth;a>=0;a--){let{type:l,match:c}=this.frontier[a],u,d=null;if(t==1&&(o?c.matchType(o.type)||(d=c.fillBefore(E.from(o),!1)):s&&l.compatibleContent(s.type)))return{sliceDepth:n,frontierDepth:a,parent:s,inject:d};if(t==2&&o&&(u=c.findWrapping(o.type)))return{sliceDepth:n,frontierDepth:a,parent:s,wrap:u};if(s&&c.matchType(s.type))break}}}openMore(){let{content:e,openStart:t,openEnd:n}=this.unplaced;return Fu(e,-1)<=t?!1:(this.unplaced.size>1&&Fu(e,1)>n&&n++,this.unplaced=new B(e,t+1,n),!0)}dropNode(){let{content:e,openStart:t,openEnd:n}=this.unplaced,i=Hu(e,t);if(i.childCount<=1&&t>0){let s=e.size-t<=t+i.size;this.unplaced=new B(ti(e,t-1,1),t-1,s?t-1:n)}else this.unplaced=new B(ti(e,t,1),t,n)}placeNodes({sliceDepth:e,frontierDepth:t,parent:n,inject:i,wrap:s}){for(;this.depth>t;)this.closeFrontierNode();if(s)for(let y=0;y<s.length;y++)this.openFrontierNode(s[y]);let o=this.unplaced,a=n?n.content:o.content,l=o.openStart-e,c=0,u=[],{match:d,type:h}=this.frontier[t];if(i){for(let y=0;y<i.childCount;y++)u.push(i.child(y));d=d.matchFragment(i)}let f=a.size+e-(o.content.size-o.openEnd);for(;c<a.childCount;){let y=a.child(c),b=d.matchType(y.type);if(!b)break;c++,(c>1||l==0||y.content.size)&&(d=b,u.push(_u(y.mark(h.allowedMarks(y.marks)),c==1?l:0,c==a.childCount?f:-1)))}let g=c==a.childCount;g||(f=-1),this.placed=ri(this.placed,t,E.from(u)),this.frontier[t].match=d,g&&f<0&&n&&n.type==this.frontier[this.depth].type&&this.frontier.length>1&&this.closeFrontierNode();for(let y=0,b=u[u.length-1];b&&y<f;y++)this.frontier.push({type:b.type,match:b.contentMatchAt(b.childCount)}),b=b.lastChild;this.unplaced=g?e==0?B.empty:new B(ti(o.content,e-1,1),e-1,f<0?o.openEnd:e-1):new B(ti(o.content,e,c),e,o.openEnd)}mustMoveInline(){if(!this.$to.parent.isTextblock)return-1;let e=this.frontier[this.depth],t;if(!e.type.isTextblock||!La(this.$to,this.$to.depth,e.type,e.match,!1)||this.$to.depth==this.depth&&(t=this.findCloseLevel(this.$to))&&t.depth==this.depth)return-1;let{depth:n}=this.$to,i=this.$to.after(n);for(;n>1&&i==this.$to.end(--n);)++i;return i}findCloseLevel(e){e:for(let t=Math.min(this.depth,e.depth);t>=0;t--){let{match:n,type:i}=this.frontier[t],s=t<e.depth&&e.end(t+1)==e.pos+(e.depth-(t+1)),o=La(e,t,i,n,s);if(o){for(let a=t-1;a>=0;a--){let{match:l,type:c}=this.frontier[a],u=La(e,a,c,l,!0);if(!u||u.childCount)continue e}return{depth:t,fit:o,move:s?e.doc.resolve(e.after(t+1)):e}}}}close(e){let t=this.findCloseLevel(e);if(!t)return null;for(;this.depth>t.depth;)this.closeFrontierNode();t.fit.childCount&&(this.placed=ri(this.placed,t.depth,t.fit)),e=t.move;for(let n=t.depth+1;n<=e.depth;n++){let i=e.node(n),s=i.type.contentMatch.fillBefore(i.content,!0,e.index(n));this.openFrontierNode(i.type,i.attrs,s)}return e}openFrontierNode(e,t=null,n){let i=this.frontier[this.depth];i.match=i.match.matchType(e),this.placed=ri(this.placed,this.depth,E.from(e.create(t,n))),this.frontier.push({type:e,match:e.contentMatch})}closeFrontierNode(){let t=this.frontier.pop().match.fillBefore(E.empty,!0);t.childCount&&(this.placed=ri(this.placed,this.frontier.length,t))}};function ti(r,e,t){return e==0?r.cutByIndex(t,r.childCount):r.replaceChild(0,r.firstChild.copy(ti(r.firstChild.content,e-1,t)))}function ri(r,e,t){return e==0?r.append(t):r.replaceChild(r.childCount-1,r.lastChild.copy(ri(r.lastChild.content,e-1,t)))}function Hu(r,e){for(let t=0;t<e;t++)r=r.firstChild.content;return r}function _u(r,e,t){if(e<=0)return r;let n=r.content;return e>1&&(n=n.replaceChild(0,_u(n.firstChild,e-1,n.childCount==1?t-1:0))),e>0&&(n=r.type.contentMatch.fillBefore(n).append(n),t<=0&&(n=n.append(r.type.contentMatch.matchFragment(n).fillBefore(E.empty,!0)))),r.copy(n)}function La(r,e,t,n,i){let s=r.node(e),o=i?r.indexAfter(e):r.index(e);if(o==s.childCount&&!t.compatibleContent(s.type))return null;let a=n.fillBefore(s.content,!0,o);return a&&!gg(t,s.content,o)?a:null}function gg(r,e,t){for(let n=t;n<e.childCount;n++)if(!r.allowsMarks(e.child(n).marks))return!0;return!1}function yg(r){return r.spec.defining||r.spec.definingForContent}function Fu(r,e){for(let t=0;;t++){let n=e<0?r.firstChild:r.lastChild;if(!n||n.isAtom)return t;r=n.content}}function vg(r,e,t,n){if(!n.size)return r.deleteRange(e,t);let i=r.doc.resolve(e),s=r.doc.resolve(t);if(Xu(i,s,n))return r.step(new Te(e,t,n));let o=Zu(i,s);o[o.length-1]==0&&o.pop();let a=-(i.depth+1);o.unshift(a);for(let h=i.depth,f=i.pos-1;h>0;h--,f--){let g=i.node(h).type.spec;if(g.defining||g.definingAsContext||g.isolating)break;o.indexOf(h)>-1?a=h:i.before(h)==f&&o.splice(1,0,-h)}let l=o.indexOf(a),c=[],u=n.openStart;for(let h=n.content,f=0;;f++){let g=h.firstChild;if(c.push(g),f==n.openStart)break;h=g.content}for(let h=u-1;h>=0;h--){let f=c[h],g=yg(f.type);if(g&&!f.sameMarkup(i.node(Math.abs(a)-1)))u=h;else if(g||!f.type.isTextblock)break}for(let h=n.openStart;h>=0;h--){let f=(h+u+1)%(n.openStart+1),g=c[f];if(g)for(let y=0;y<o.length;y++){let b=o[(y+l)%o.length],w=!0;b<0&&(w=!1,b=-b);let C=i.node(b-1),A=i.index(b-1);if(C.canReplaceWith(A,A,g.type,g.marks))return r.replace(i.before(b),w?s.after(b):t,new B(Yu(n.content,0,n.openStart,f),f,n.openEnd))}}let d=r.steps.length;for(let h=o.length-1;h>=0&&(r.replace(e,t,n),!(r.steps.length>d));h--){let f=o[h];f<0||(e=i.before(f),t=s.after(f))}}function Yu(r,e,t,n,i){if(e<t){let s=r.firstChild;r=r.replaceChild(0,s.copy(Yu(s.content,e+1,t,n,s)))}if(e>n){let s=i.contentMatchAt(0),o=s.fillBefore(r).append(r);r=o.append(s.matchFragment(o).fillBefore(E.empty,!0))}return r}function bg(r,e,t,n){if(!n.isInline&&e==t&&r.doc.resolve(e).parent.content.size){let i=mg(r.doc,e,n.type);i!=null&&(e=t=i)}r.replaceRange(e,t,new B(E.from(n),0,0))}function xg(r,e,t){let n=r.doc.resolve(e),i=r.doc.resolve(t);if(n.parent.isTextblock&&i.parent.isTextblock&&n.start()!=i.start()&&n.parentOffset==0&&i.parentOffset==0){let o=n.sharedDepth(t),a=!1;for(let l=n.depth;l>o;l--)n.node(l).type.spec.isolating&&(a=!0);for(let l=i.depth;l>o;l--)i.node(l).type.spec.isolating&&(a=!0);if(!a){for(let l=n.depth;l>0&&e==n.start(l);l--)e=n.before(l);for(let l=i.depth;l>0&&t==i.start(l);l--)t=i.before(l);n=r.doc.resolve(e),i=r.doc.resolve(t)}}let s=Zu(n,i);for(let o=0;o<s.length;o++){let a=s[o],l=o==s.length-1;if(l&&a==0||n.node(a).type.contentMatch.validEnd)return r.delete(n.start(a),i.end(a));if(a>0&&(l||n.node(a-1).canReplace(n.index(a-1),i.indexAfter(a-1))))return r.delete(n.before(a),i.after(a))}for(let o=1;o<=n.depth&&o<=i.depth;o++)if(e-n.start(o)==n.depth-o&&t>n.end(o)&&i.end(o)-t!=i.depth-o&&n.start(o-1)==i.start(o-1)&&n.node(o-1).canReplace(n.index(o-1),i.index(o-1)))return r.delete(n.before(o),t);r.delete(e,t)}function Zu(r,e){let t=[],n=Math.min(r.depth,e.depth);for(let i=n;i>=0;i--){let s=r.start(i);if(s<r.pos-(r.depth-i)||e.end(i)>e.pos+(e.depth-i)||r.node(i).type.spec.isolating||e.node(i).type.spec.isolating)break;(s==e.start(i)||i==r.depth&&i==e.depth&&r.parent.inlineContent&&e.parent.inlineContent&&i&&e.start(i-1)==s-1)&&t.push(i)}return t}var ys=class r extends Ae{constructor(e,t,n){super(),this.pos=e,this.attr=t,this.value=n}apply(e){let t=e.nodeAt(this.pos);if(!t)return Pe.fail("No node at attribute step's position");let n=Object.create(null);for(let s in t.attrs)n[s]=t.attrs[s];n[this.attr]=this.value;let i=t.type.create(n,null,t.marks);return Pe.fromReplace(e,this.pos,this.pos+1,new B(E.from(i),0,t.isLeaf?0:1))}getMap(){return St.empty}invert(e){return new r(this.pos,this.attr,e.nodeAt(this.pos).attrs[this.attr])}map(e){let t=e.mapResult(this.pos,1);return t.deletedAfter?null:new r(t.pos,this.attr,this.value)}toJSON(){return{stepType:"attr",pos:this.pos,attr:this.attr,value:this.value}}static fromJSON(e,t){if(typeof t.pos!="number"||typeof t.attr!="string")throw new RangeError("Invalid input for AttrStep.fromJSON");return new r(t.pos,t.attr,t.value)}};Ae.jsonID("attr",ys);var vs=class r extends Ae{constructor(e,t){super(),this.attr=e,this.value=t}apply(e){let t=Object.create(null);for(let i in e.attrs)t[i]=e.attrs[i];t[this.attr]=this.value;let n=e.type.create(t,e.content,e.marks);return Pe.ok(n)}getMap(){return St.empty}invert(e){return new r(this.attr,e.attrs[this.attr])}map(e){return this}toJSON(){return{stepType:"docAttr",attr:this.attr,value:this.value}}static fromJSON(e,t){if(typeof t.attr!="string")throw new RangeError("Invalid input for DocAttrStep.fromJSON");return new r(t.attr,t.value)}};Ae.jsonID("docAttr",vs);var fn=class extends Error{};fn=function r(e){let t=Error.call(this,e);return t.__proto__=r.prototype,t};fn.prototype=Object.create(Error.prototype);fn.prototype.constructor=fn;fn.prototype.name="TransformError";var Xt=class{constructor(e){this.doc=e,this.steps=[],this.docs=[],this.mapping=new ii}get before(){return this.docs.length?this.docs[0]:this.doc}step(e){let t=this.maybeStep(e);if(t.failed)throw new fn(t.failed);return this}maybeStep(e){let t=e.apply(this.doc);return t.failed||this.addStep(e,t.doc),t}get docChanged(){return this.steps.length>0}changedRange(){let e=1e9,t=-1e9;for(let n=0;n<this.mapping.maps.length;n++){let i=this.mapping.maps[n];n&&(e=i.map(e,1),t=i.map(t,-1)),i.forEach((s,o,a,l)=>{e=Math.min(e,a),t=Math.max(t,l)})}return e==1e9?null:{from:e,to:t}}addStep(e,t){this.docs.push(this.doc),this.steps.push(e),this.mapping.appendMap(e.getMap()),this.doc=t}replace(e,t=e,n=B.empty){let i=ai(this.doc,e,t,n);return i&&this.step(i),this}replaceWith(e,t,n){return this.replace(e,t,new B(E.from(n),0,0))}delete(e,t){return this.replace(e,t,B.empty)}insert(e,t){return this.replaceWith(e,e,t)}replaceRange(e,t,n){return vg(this,e,t,n),this}replaceRangeWith(e,t,n){return bg(this,e,t,n),this}deleteRange(e,t){return xg(this,e,t),this}lift(e,t){return sg(this,e,t),this}join(e,t=1){return pg(this,e,t),this}wrap(e,t){return lg(this,e,t),this}setBlockType(e,t=e,n,i=null){return cg(this,e,t,n,i),this}setNodeMarkup(e,t,n=null,i){return dg(this,e,t,n,i),this}setNodeAttribute(e,t,n){return this.step(new ys(e,t,n)),this}setDocAttribute(e,t){return this.step(new vs(e,t)),this}addNodeMark(e,t){return this.step(new oi(e,t)),this}removeNodeMark(e,t){let n=this.doc.nodeAt(e);if(!n)throw new RangeError("No node at position "+e);if(t instanceof ne)t.isInSet(n.marks)&&this.step(new hn(e,t));else{let i=n.marks,s,o=[];for(;s=t.isInSet(i);)o.push(new hn(e,s)),i=s.removeFromSet(i);for(let a=o.length-1;a>=0;a--)this.step(o[a])}return this}split(e,t=1,n){return hg(this,e,t,n),this}addMark(e,t,n){return rg(this,e,t,n),this}removeMark(e,t,n){return ng(this,e,t,n),this}clearIncompatible(e,t,n){return Ha(this,e,t,n),this}};var Fa=Object.create(null),G=class{constructor(e,t,n){this.$anchor=e,this.$head=t,this.ranges=n||[new yn(e.min(t),e.max(t))]}get anchor(){return this.$anchor.pos}get head(){return this.$head.pos}get from(){return this.$from.pos}get to(){return this.$to.pos}get $from(){return this.ranges[0].$from}get $to(){return this.ranges[0].$to}get empty(){let e=this.ranges;for(let t=0;t<e.length;t++)if(e[t].$from.pos!=e[t].$to.pos)return!1;return!0}content(){return this.$from.doc.slice(this.from,this.to,!0)}replace(e,t=B.empty){let n=t.content.lastChild,i=null;for(let a=0;a<t.openEnd;a++)i=n,n=n.lastChild;let s=e.steps.length,o=this.ranges;for(let a=0;a<o.length;a++){let{$from:l,$to:c}=o[a],u=e.mapping.slice(s);e.replaceRange(u.map(l.pos),u.map(c.pos),a?B.empty:t),a==0&&td(e,s,(n?n.isInline:i&&i.isTextblock)?-1:1)}}replaceWith(e,t){let n=e.steps.length,i=this.ranges;for(let s=0;s<i.length;s++){let{$from:o,$to:a}=i[s],l=e.mapping.slice(n),c=l.map(o.pos),u=l.map(a.pos);s?e.deleteRange(c,u):(e.replaceRangeWith(c,u,t),td(e,n,t.isInline?-1:1))}}static findFrom(e,t,n=!1){let i=e.parent.inlineContent?new $(e):gn(e.node(0),e.parent,e.pos,e.index(),t,n);if(i)return i;for(let s=e.depth-1;s>=0;s--){let o=t<0?gn(e.node(0),e.node(s),e.before(s+1),e.index(s),t,n):gn(e.node(0),e.node(s),e.after(s+1),e.index(s)+1,t,n);if(o)return o}return null}static near(e,t=1){return this.findFrom(e,t)||this.findFrom(e,-t)||new Ye(e.node(0))}static atStart(e){return gn(e,e,0,0,1)||new Ye(e)}static atEnd(e){return gn(e,e,e.content.size,e.childCount,-1)||new Ye(e)}static fromJSON(e,t){if(!t||!t.type)throw new RangeError("Invalid input for Selection.fromJSON");let n=Fa[t.type];if(!n)throw new RangeError(`No selection type ${t.type} defined`);return n.fromJSON(e,t)}static jsonID(e,t){if(e in Fa)throw new RangeError("Duplicate use of selection JSON ID "+e);return Fa[e]=t,t.prototype.jsonID=e,t}getBookmark(){return $.between(this.$anchor,this.$head).getBookmark()}};G.prototype.visible=!0;var yn=class{constructor(e,t){this.$from=e,this.$to=t}},Qu=!1;function ed(r){!Qu&&!r.parent.inlineContent&&(Qu=!0,console.warn("TextSelection endpoint not pointing into a node with inline content ("+r.parent.type.name+")"))}var $=class r extends G{constructor(e,t=e){ed(e),ed(t),super(e,t)}get $cursor(){return this.$anchor.pos==this.$head.pos?this.$head:null}map(e,t){let n=e.resolve(t.map(this.head));if(!n.parent.inlineContent)return G.near(n);let i=e.resolve(t.map(this.anchor));return new r(i.parent.inlineContent?i:n,n)}replace(e,t=B.empty){if(super.replace(e,t),t==B.empty){let n=this.$from.marksAcross(this.$to);n&&e.ensureMarks(n)}}eq(e){return e instanceof r&&e.anchor==this.anchor&&e.head==this.head}getBookmark(){return new ws(this.anchor,this.head)}toJSON(){return{type:"text",anchor:this.anchor,head:this.head}}static fromJSON(e,t){if(typeof t.anchor!="number"||typeof t.head!="number")throw new RangeError("Invalid input for TextSelection.fromJSON");return new r(e.resolve(t.anchor),e.resolve(t.head))}static create(e,t,n=t){let i=e.resolve(t);return new this(i,n==t?i:e.resolve(n))}static between(e,t,n){let i=e.pos-t.pos;if((!n||i)&&(n=i>=0?1:-1),!t.parent.inlineContent){let s=G.findFrom(t,n,!0)||G.findFrom(t,-n,!0);if(s)t=s.$head;else return G.near(t,n)}return e.parent.inlineContent||(i==0?e=t:(e=(G.findFrom(e,-n,!0)||G.findFrom(e,n,!0)).$anchor,e.pos<t.pos!=i<0&&(e=t))),new r(e,t)}};G.jsonID("text",$);var ws=class r{constructor(e,t){this.anchor=e,this.head=t}map(e){return new r(e.map(this.anchor),e.map(this.head))}resolve(e){return $.between(e.resolve(this.anchor),e.resolve(this.head))}},U=class r extends G{constructor(e){let t=e.nodeAfter,n=e.node(0).resolve(e.pos+t.nodeSize);super(e,n),this.node=t}map(e,t){let{deleted:n,pos:i}=t.mapResult(this.anchor),s=e.resolve(i);return n?G.near(s):new r(s)}content(){return new B(E.from(this.node),0,0)}eq(e){return e instanceof r&&e.anchor==this.anchor}toJSON(){return{type:"node",anchor:this.anchor}}getBookmark(){return new ja(this.anchor)}static fromJSON(e,t){if(typeof t.anchor!="number")throw new RangeError("Invalid input for NodeSelection.fromJSON");return new r(e.resolve(t.anchor))}static create(e,t){return new r(e.resolve(t))}static isSelectable(e){return!e.isText&&e.type.spec.selectable!==!1}};U.prototype.visible=!1;G.jsonID("node",U);var ja=class r{constructor(e){this.anchor=e}map(e){let{deleted:t,pos:n}=e.mapResult(this.anchor);return t?new ws(n,n):new r(n)}resolve(e){let t=e.resolve(this.anchor),n=t.nodeAfter;return n&&U.isSelectable(n)?new U(t):G.near(t)}},Ye=class r extends G{constructor(e){super(e.resolve(0),e.resolve(e.content.size))}replace(e,t=B.empty){if(t==B.empty){e.delete(0,e.doc.content.size);let n=G.atStart(e.doc);n.eq(e.selection)||e.setSelection(n)}else super.replace(e,t)}toJSON(){return{type:"all"}}static fromJSON(e){return new r(e)}map(e){return new r(e)}eq(e){return e instanceof r}getBookmark(){return wg}};G.jsonID("all",Ye);var wg={map(){return this},resolve(r){return new Ye(r)}};function gn(r,e,t,n,i,s=!1){if(e.inlineContent)return $.create(r,t);for(let o=n-(i>0?0:1);i>0?o<e.childCount:o>=0;o+=i){let a=e.child(o);if(a.isAtom){if(!s&&U.isSelectable(a))return U.create(r,t-(i<0?a.nodeSize:0))}else{let l=gn(r,a,t+i,i<0?a.childCount:0,i,s);if(l)return l}t+=a.nodeSize*i}return null}function td(r,e,t){let n=r.steps.length-1;if(n<e)return;let i=r.steps[n];if(!(i instanceof Te||i instanceof Ee))return;let s=r.mapping.maps[n],o;s.forEach((a,l,c,u)=>{o==null&&(o=u)}),r.setSelection(G.near(r.doc.resolve(o),t))}var rd=1,xs=2,nd=4,Va=class extends Xt{constructor(e){super(e.doc),this.curSelectionFor=0,this.updated=0,this.meta=Object.create(null),this.time=Date.now(),this.curSelection=e.selection,this.storedMarks=e.storedMarks}get selection(){return this.curSelectionFor<this.steps.length&&(this.curSelection=this.curSelection.map(this.doc,this.mapping.slice(this.curSelectionFor)),this.curSelectionFor=this.steps.length),this.curSelection}setSelection(e){if(e.$from.doc!=this.doc)throw new RangeError("Selection passed to setSelection must point at the current document");return this.curSelection=e,this.curSelectionFor=this.steps.length,this.updated=(this.updated|rd)&~xs,this.storedMarks=null,this}get selectionSet(){return(this.updated&rd)>0}setStoredMarks(e){return this.storedMarks=e,this.updated|=xs,this}ensureMarks(e){return ne.sameSet(this.storedMarks||this.selection.$from.marks(),e)||this.setStoredMarks(e),this}addStoredMark(e){return this.ensureMarks(e.addToSet(this.storedMarks||this.selection.$head.marks()))}removeStoredMark(e){return this.ensureMarks(e.removeFromSet(this.storedMarks||this.selection.$head.marks()))}get storedMarksSet(){return(this.updated&xs)>0}addStep(e,t){super.addStep(e,t),this.updated=this.updated&~xs,this.storedMarks=null}setTime(e){return this.time=e,this}replaceSelection(e){return this.selection.replace(this,e),this}replaceSelectionWith(e,t=!0){let n=this.selection;return t&&(e=e.mark(this.storedMarks||(n.empty?n.$from.marks():n.$from.marksAcross(n.$to)||ne.none))),n.replaceWith(this,e),this}deleteSelection(){return this.selection.replace(this),this}insertText(e,t,n){let i=this.doc.type.schema;if(t==null)return e?this.replaceSelectionWith(i.text(e),!0):this.deleteSelection();{if(n==null&&(n=t),!e)return this.deleteRange(t,n);let s=this.storedMarks;if(!s){let o=this.doc.resolve(t);s=n==t?o.marks():o.marksAcross(this.doc.resolve(n))}return this.replaceRangeWith(t,n,i.text(e,s)),!this.selection.empty&&this.selection.to==t+e.length&&this.setSelection(G.near(this.selection.$to)),this}}setMeta(e,t){return this.meta[typeof e=="string"?e:e.key]=t,this}getMeta(e){return this.meta[typeof e=="string"?e:e.key]}get isGeneric(){for(let e in this.meta)return!1;return!0}scrollIntoView(){return this.updated|=nd,this}get scrolledIntoView(){return(this.updated&nd)>0}};function id(r,e){return!e||!r?r:r.bind(e)}var Vr=class{constructor(e,t,n){this.name=e,this.init=id(t.init,n),this.apply=id(t.apply,n)}},kg=[new Vr("doc",{init(r){return r.doc||r.schema.topNodeType.createAndFill()},apply(r){return r.doc}}),new Vr("selection",{init(r,e){return r.selection||G.atStart(e.doc)},apply(r){return r.selection}}),new Vr("storedMarks",{init(r){return r.storedMarks||null},apply(r,e,t,n){return n.selection.$cursor?r.storedMarks:null}}),new Vr("scrollToSelection",{init(){return 0},apply(r,e){return r.scrolledIntoView?e+1:e}})],li=class{constructor(e,t){this.schema=e,this.plugins=[],this.pluginsByKey=Object.create(null),this.fields=kg.slice(),t&&t.forEach(n=>{if(this.pluginsByKey[n.key])throw new RangeError("Adding different instances of a keyed plugin ("+n.key+")");this.plugins.push(n),this.pluginsByKey[n.key]=n,n.spec.state&&this.fields.push(new Vr(n.key,n.spec.state,n))})}},Wr=class r{constructor(e){this.config=e}get schema(){return this.config.schema}get plugins(){return this.config.plugins}apply(e){return this.applyTransaction(e).state}filterTransaction(e,t=-1){for(let n=0;n<this.config.plugins.length;n++)if(n!=t){let i=this.config.plugins[n];if(i.spec.filterTransaction&&!i.spec.filterTransaction.call(i,e,this))return!1}return!0}applyTransaction(e){if(!this.filterTransaction(e))return{state:this,transactions:[]};let t=[e],n=this.applyInner(e),i=null;for(;;){let s=!1;for(let o=0;o<this.config.plugins.length;o++){let a=this.config.plugins[o];if(a.spec.appendTransaction){let l=i?i[o].n:0,c=i?i[o].state:this,u=l<t.length&&a.spec.appendTransaction.call(a,l?t.slice(l):t,c,n);if(u&&n.filterTransaction(u,o)){if(u.setMeta("appendedTransaction",e),!i){i=[];for(let d=0;d<this.config.plugins.length;d++)i.push(d<o?{state:n,n:t.length}:{state:this,n:0})}t.push(u),n=n.applyInner(u),s=!0}i&&(i[o]={state:n,n:t.length})}}if(!s)return{state:n,transactions:t}}}applyInner(e){if(!e.before.eq(this.doc))throw new RangeError("Applying a mismatched transaction");let t=new r(this.config),n=this.config.fields;for(let i=0;i<n.length;i++){let s=n[i];t[s.name]=s.apply(e,this[s.name],this,t)}return t}get tr(){return new Va(this)}static create(e){let t=new li(e.doc?e.doc.type.schema:e.schema,e.plugins),n=new r(t);for(let i=0;i<t.fields.length;i++)n[t.fields[i].name]=t.fields[i].init(e,n);return n}reconfigure(e){let t=new li(this.schema,e.plugins),n=t.fields,i=new r(t);for(let s=0;s<n.length;s++){let o=n[s].name;i[o]=this.hasOwnProperty(o)?this[o]:n[s].init(e,i)}return i}toJSON(e){let t={doc:this.doc.toJSON(),selection:this.selection.toJSON()};if(this.storedMarks&&(t.storedMarks=this.storedMarks.map(n=>n.toJSON())),e&&typeof e=="object")for(let n in e){if(n=="doc"||n=="selection")throw new RangeError("The JSON fields `doc` and `selection` are reserved");let i=e[n],s=i.spec.state;s&&s.toJSON&&(t[n]=s.toJSON.call(i,this[i.key]))}return t}static fromJSON(e,t,n){if(!t)throw new RangeError("Invalid input for EditorState.fromJSON");if(!e.schema)throw new RangeError("Required config field 'schema' missing");let i=new li(e.schema,e.plugins),s=new r(i);return i.fields.forEach(o=>{if(o.name=="doc")s.doc=kt.fromJSON(e.schema,t.doc);else if(o.name=="selection")s.selection=G.fromJSON(s.doc,t.selection);else if(o.name=="storedMarks")t.storedMarks&&(s.storedMarks=t.storedMarks.map(e.schema.markFromJSON));else{if(n)for(let a in n){let l=n[a],c=l.spec.state;if(l.key==o.name&&c&&c.fromJSON&&Object.prototype.hasOwnProperty.call(t,a)){s[o.name]=c.fromJSON.call(l,e,t[a],s);return}}s[o.name]=o.init(e,s)}}),s}};function sd(r,e,t){for(let n in r){let i=r[n];i instanceof Function?i=i.bind(e):n=="handleDOMEvents"&&(i=sd(i,e,{})),t[n]=i}return t}var Q=class{constructor(e){this.spec=e,this.props={},e.props&&sd(e.props,this,this.props),this.key=e.key?e.key.key:od("plugin")}getState(e){return e[this.key]}},qa=Object.create(null);function od(r){return r in qa?r+"$"+ ++qa[r]:(qa[r]=0,r+"$")}var re=class{constructor(e="key"){this.key=od(e)}get(e){return e.config.pluginsByKey[this.key]}getState(e){return e[this.key]}};var ld=(r,e)=>r.selection.empty?!1:(e&&e(r.tr.deleteSelection().scrollIntoView()),!0);function cd(r,e){let{$cursor:t}=r.selection;return!t||(e?!e.endOfTextblock("backward",r):t.parentOffset>0)?null:t}var Ua=(r,e,t)=>{let n=cd(r,t);if(!n)return!1;let i=Ga(n);if(!i){let o=n.blockRange(),a=o&&_t(o);return a==null?!1:(e&&e(r.tr.lift(o,a).scrollIntoView()),!0)}let s=i.nodeBefore;if(gd(r,i,e,-1))return!0;if(n.parent.content.size==0&&(vn(s,"end")||U.isSelectable(s)))for(let o=n.depth;;o--){let a=ai(r.doc,n.before(o),n.after(o),B.empty);if(a&&a.slice.size<a.to-a.from){if(e){let l=r.tr.step(a);l.setSelection(vn(s,"end")?G.findFrom(l.doc.resolve(l.mapping.map(i.pos,-1)),-1):U.create(l.doc,i.pos-s.nodeSize)),e(l.scrollIntoView())}return!0}if(o==1||n.node(o-1).childCount>1)break}return s.isAtom&&i.depth==n.depth-1?(e&&e(r.tr.delete(i.pos-s.nodeSize,i.pos).scrollIntoView()),!0):!1},ks=(r,e,t)=>{let n=cd(r,t);if(!n)return!1;let i=Ga(n);return i?ud(r,i,e):!1},Ss=(r,e,t)=>{let n=dd(r,t);if(!n)return!1;let i=_a(n);return i?ud(r,i,e):!1};function ud(r,e,t){let n=e.nodeBefore,i=n,s=e.pos-1;for(;!i.isTextblock;s--){if(i.type.spec.isolating)return!1;let u=i.lastChild;if(!u)return!1;i=u}let o=e.nodeAfter,a=o,l=e.pos+1;for(;!a.isTextblock;l++){if(a.type.spec.isolating)return!1;let u=a.firstChild;if(!u)return!1;a=u}let c=ai(r.doc,s,l,B.empty);if(!c||c.from!=s||c instanceof Te&&c.slice.size>=l-s)return!1;if(t){let u=r.tr.step(c);u.setSelection($.create(u.doc,s)),t(u.scrollIntoView())}return!0}function vn(r,e,t=!1){for(let n=r;n;n=e=="start"?n.firstChild:n.lastChild){if(n.isTextblock)return!0;if(t&&n.childCount!=1)return!1}return!1}var Ka=(r,e,t)=>{let{$head:n,empty:i}=r.selection,s=n;if(!i)return!1;if(n.parent.isTextblock){if(t?!t.endOfTextblock("backward",r):n.parentOffset>0)return!1;s=Ga(n)}let o=s&&s.nodeBefore;return!o||!U.isSelectable(o)?!1:(e&&e(r.tr.setSelection(U.create(r.doc,s.pos-o.nodeSize)).scrollIntoView()),!0)};function Ga(r){if(!r.parent.type.spec.isolating)for(let e=r.depth-1;e>=0;e--){if(r.index(e)>0)return r.doc.resolve(r.before(e+1));if(r.node(e).type.spec.isolating)break}return null}function dd(r,e){let{$cursor:t}=r.selection;return!t||(e?!e.endOfTextblock("forward",r):t.parentOffset<t.parent.content.size)?null:t}var Ja=(r,e,t)=>{let n=dd(r,t);if(!n)return!1;let i=_a(n);if(!i)return!1;let s=i.nodeAfter;if(gd(r,i,e,1))return!0;if(n.parent.content.size==0&&(vn(s,"start")||U.isSelectable(s))){let o=ai(r.doc,n.before(),n.after(),B.empty);if(o&&o.slice.size<o.to-o.from){if(e){let a=r.tr.step(o);a.setSelection(vn(s,"start")?G.findFrom(a.doc.resolve(a.mapping.map(i.pos)),1):U.create(a.doc,a.mapping.map(i.pos))),e(a.scrollIntoView())}return!0}}return s.isAtom&&i.depth==n.depth-1?(e&&e(r.tr.delete(i.pos,i.pos+s.nodeSize).scrollIntoView()),!0):!1},Xa=(r,e,t)=>{let{$head:n,empty:i}=r.selection,s=n;if(!i)return!1;if(n.parent.isTextblock){if(t?!t.endOfTextblock("forward",r):n.parentOffset<n.parent.content.size)return!1;s=_a(n)}let o=s&&s.nodeAfter;return!o||!U.isSelectable(o)?!1:(e&&e(r.tr.setSelection(U.create(r.doc,s.pos)).scrollIntoView()),!0)};function _a(r){if(!r.parent.type.spec.isolating)for(let e=r.depth-1;e>=0;e--){let t=r.node(e);if(r.index(e)+1<t.childCount)return r.doc.resolve(r.after(e+1));if(t.type.spec.isolating)break}return null}var hd=(r,e)=>{let t=r.selection,n=t instanceof U,i;if(n){if(t.node.isTextblock||!Mt(r.doc,t.from))return!1;i=t.from}else if(i=mn(r.doc,t.from,-1),i==null)return!1;if(e){let s=r.tr.join(i);n&&s.setSelection(U.create(s.doc,i-r.doc.resolve(i).nodeBefore.nodeSize)),e(s.scrollIntoView())}return!0},fd=(r,e)=>{let t=r.selection,n;if(t instanceof U){if(t.node.isTextblock||!Mt(r.doc,t.to))return!1;n=t.to}else if(n=mn(r.doc,t.to,1),n==null)return!1;return e&&e(r.tr.join(n).scrollIntoView()),!0},pd=(r,e)=>{let{$from:t,$to:n}=r.selection,i=t.blockRange(n),s=i&&_t(i);return s==null?!1:(e&&e(r.tr.lift(i,s).scrollIntoView()),!0)},Ya=(r,e)=>{let{$head:t,$anchor:n}=r.selection;return!t.parent.type.spec.code||!t.sameParent(n)?!1:(e&&e(r.tr.insertText(`
`).scrollIntoView()),!0)};function Za(r){for(let e=0;e<r.edgeCount;e++){let{type:t}=r.edge(e);if(t.isTextblock&&!t.hasRequiredAttrs())return t}return null}var Qa=(r,e)=>{let{$head:t,$anchor:n}=r.selection;if(!t.parent.type.spec.code||!t.sameParent(n))return!1;let i=t.node(-1),s=t.indexAfter(-1),o=Za(i.contentMatchAt(s));if(!o||!i.canReplaceWith(s,s,o))return!1;if(e){let a=t.after(),l=r.tr.replaceWith(a,a,o.createAndFill());l.setSelection(G.near(l.doc.resolve(a),1)),e(l.scrollIntoView())}return!0},el=(r,e)=>{let t=r.selection,{$from:n,$to:i}=t;if(t instanceof Ye||n.parent.inlineContent||i.parent.inlineContent)return!1;let s=Za(i.parent.contentMatchAt(i.indexAfter()));if(!s||!s.isTextblock)return!1;if(e){let o=(!n.parentOffset&&i.index()<i.parent.childCount?n:i).pos,a=r.tr.insert(o,s.createAndFill());a.setSelection($.create(a.doc,o+1)),e(a.scrollIntoView())}return!0},tl=(r,e)=>{let{$cursor:t}=r.selection;if(!t||t.parent.content.size)return!1;if(t.depth>1&&t.after()!=t.end(-1)){let s=t.before();if(ft(r.doc,s))return e&&e(r.tr.split(s).scrollIntoView()),!0}let n=t.blockRange(),i=n&&_t(n);return i==null?!1:(e&&e(r.tr.lift(n,i).scrollIntoView()),!0)};function Sg(r){return(e,t)=>{if(e.selection instanceof U&&e.selection.node.isBlock){let{$from:f}=e.selection;return!f.parentOffset||!ft(e.doc,f.pos)?!1:(t&&t(e.tr.split(f.pos).scrollIntoView()),!0)}if(!e.selection.$from.depth)return!1;let n=e.tr;!e.selection.empty&&(e.selection instanceof $||e.selection instanceof Ye)&&n.deleteSelection();let{$from:i}=n.selection,s=n.steps.length,o=[],a,l,c=!1,u=!1;for(let f=i.depth;;f--)if(i.node(f).isBlock){c=i.end(f)==i.pos+(i.depth-f),u=i.start(f)==i.pos-(i.depth-f),l=Za(i.node(f-1).contentMatchAt(i.indexAfter(f-1)));let y=r&&r(i.parent,c,i);o.unshift(y||(c&&l?{type:l}:null)),a=f;break}else{if(f==1)return!1;o.unshift(null)}let d=i.pos,h=ft(n.doc,d,o.length,o);if(h||(o[0]=l?{type:l}:null,h=ft(n.doc,d,o.length,o)),!h)return!1;if(n.split(d,o.length,o),!c&&u&&i.node(a).type!=l){let f=n.mapping.slice(s),g=f.map(i.before(a)),y=n.doc.resolve(g);l&&i.node(a-1).canReplaceWith(y.index(),y.index()+1,l)&&n.setNodeMarkup(f.map(i.before(a)),l)}return t&&t(n.scrollIntoView()),!0}}var Mg=Sg();var md=(r,e)=>{let{$from:t,to:n}=r.selection,i,s=t.sharedDepth(n);return s==0?!1:(i=t.before(s),e&&e(r.tr.setSelection(U.create(r.doc,i))),!0)},Cg=(r,e)=>(e&&e(r.tr.setSelection(new Ye(r.doc))),!0);function Ag(r,e,t){let n=e.nodeBefore,i=e.nodeAfter,s=e.index();return!n||!i||!n.type.compatibleContent(i.type)?!1:!n.content.size&&e.parent.canReplace(s-1,s)?(t&&t(r.tr.delete(e.pos-n.nodeSize,e.pos).scrollIntoView()),!0):!e.parent.canReplace(s,s+1)||!(i.isTextblock||Mt(r.doc,e.pos))?!1:(t&&t(r.tr.join(e.pos).scrollIntoView()),!0)}function gd(r,e,t,n){let i=e.nodeBefore,s=e.nodeAfter,o,a,l=i.type.spec.isolating||s.type.spec.isolating;if(!l&&Ag(r,e,t))return!0;let c=!l&&e.parent.canReplace(e.index(),e.index()+1);if(c&&(o=(a=i.contentMatchAt(i.childCount)).findWrapping(s.type))&&a.matchType(o[0]||s.type).validEnd){if(t){let f=e.pos+s.nodeSize,g=E.empty;for(let w=o.length-1;w>=0;w--)g=E.from(o[w].create(null,g));g=E.from(i.copy(g));let y=r.tr.step(new Ee(e.pos-1,f,e.pos,f,new B(g,1,0),o.length,!0)),b=y.doc.resolve(f+2*o.length);b.nodeAfter&&b.nodeAfter.type==i.type&&Mt(y.doc,b.pos)&&y.join(b.pos),t(y.scrollIntoView())}return!0}let u=s.type.spec.isolating||n>0&&l?null:G.findFrom(e,1),d=u&&u.$from.blockRange(u.$to),h=d&&_t(d);if(h!=null&&h>=e.depth)return t&&t(r.tr.lift(d,h).scrollIntoView()),!0;if(c&&vn(s,"start",!0)&&vn(i,"end")){let f=i,g=[];for(;g.push(f),!f.isTextblock;)f=f.lastChild;let y=s,b=1;for(;!y.isTextblock;y=y.firstChild)b++;if(f.canReplace(f.childCount,f.childCount,y.content)){if(t){let w=E.empty;for(let A=g.length-1;A>=0;A--)w=E.from(g[A].copy(w));let C=r.tr.step(new Ee(e.pos-g.length,e.pos+s.nodeSize,e.pos+b,e.pos+s.nodeSize-b,new B(w,g.length,0),0,!0));t(C.scrollIntoView())}return!0}}return!1}function yd(r){return function(e,t){let n=e.selection,i=r<0?n.$from:n.$to,s=i.depth;for(;i.node(s).isInline;){if(!s)return!1;s--}return i.node(s).isTextblock?(t&&t(e.tr.setSelection($.create(e.doc,r<0?i.start(s):i.end(s)))),!0):!1}}var rl=yd(-1),nl=yd(1);function vd(r,e=null){return function(t,n){let{$from:i,$to:s}=t.selection,o=i.blockRange(s),a=o&&pn(o,r,e);return a?(n&&n(t.tr.wrap(o,a).scrollIntoView()),!0):!1}}function il(r,e=null){return function(t,n){let i=!1;for(let s=0;s<t.selection.ranges.length&&!i;s++){let{$from:{pos:o},$to:{pos:a}}=t.selection.ranges[s];t.doc.nodesBetween(o,a,(l,c)=>{if(i)return!1;if(!(!l.isTextblock||l.hasMarkup(r,e)))if(l.type==r)i=!0;else{let u=t.doc.resolve(c),d=u.index();i=u.parent.canReplaceWith(d,d+1,r)}})}if(!i)return!1;if(n){let s=t.tr;for(let o=0;o<t.selection.ranges.length;o++){let{$from:{pos:a},$to:{pos:l}}=t.selection.ranges[o];s.setBlockType(a,l,r,e)}n(s.scrollIntoView())}return!0}}function sl(...r){return function(e,t,n){for(let i=0;i<r.length;i++)if(r[i](e,t,n))return!0;return!1}}var Wa=sl(ld,Ua,Ka),ad=sl(ld,Ja,Xa),mr={Enter:sl(Ya,el,tl,Mg),"Mod-Enter":Qa,Backspace:Wa,"Mod-Backspace":Wa,"Shift-Backspace":Wa,Delete:ad,"Mod-Delete":ad,"Mod-a":Cg},Tg={"Ctrl-h":mr.Backspace,"Alt-Backspace":mr["Mod-Backspace"],"Ctrl-d":mr.Delete,"Ctrl-Alt-Backspace":mr["Mod-Delete"],"Alt-Delete":mr["Mod-Delete"],"Alt-d":mr["Mod-Delete"],"Ctrl-a":rl,"Ctrl-e":nl};for(let r in mr)Tg[r]=mr[r];var S9=typeof navigator<"u"?/Mac|iP(hone|[oa]d)/.test(navigator.platform):typeof os<"u"&&os.platform?os.platform()=="darwin":!1;function bd(r,e=null){return function(t,n){let{$from:i,$to:s}=t.selection,o=i.blockRange(s);if(!o)return!1;let a=n?t.tr:null;return Eg(a,o,r,e)?(n&&n(a.scrollIntoView()),!0):!1}}function Eg(r,e,t,n=null){let i=!1,s=e,o=e.$from.doc;if(e.depth>=2&&e.$from.node(e.depth-1).type.compatibleContent(t)&&e.startIndex==0){if(e.$from.index(e.depth-1)==0)return!1;let l=o.resolve(e.start-2);s=new Hr(l,l,e.depth),e.endIndex<e.parent.childCount&&(e=new Hr(e.$from,o.resolve(e.$to.end(e.depth)),e.depth)),i=!0}let a=pn(s,t,n,e);return a?(r&&Ng(r,e,a,i,t),!0):!1}function Ng(r,e,t,n,i){let s=E.empty;for(let u=t.length-1;u>=0;u--)s=E.from(t[u].type.create(t[u].attrs,s));r.step(new Ee(e.start-(n?2:0),e.end,e.start,e.end,new B(s,0,0),t.length,!0));let o=0;for(let u=0;u<t.length;u++)t[u].type==i&&(o=u+1);let a=t.length-o,l=e.start+t.length-(n?2:0),c=e.parent;for(let u=e.startIndex,d=e.endIndex,h=!0;u<d;u++,h=!1)!h&&a&&ft(r.doc,l,a)&&(r.split(l,a),l+=2*a),l+=c.child(u).nodeSize;return r}function Ms(r,e){return r instanceof dn?e==r:r.indexOf(e)>-1}function xd(r){return function(e,t){let{$from:n,$to:i}=e.selection,s=n.blockRange(i,o=>o.childCount>0&&Ms(r,o.firstChild.type));return s?t?Ms(r,n.node(s.depth-1).type)?Og(e,t,s):Rg(e,t,s):!0:!1}}function Og(r,e,t){let n=r.tr,i=t.end,s=t.$to.end(t.depth),o=t.parent.child(t.endIndex-1).type;i<s&&(n.step(new Ee(i-1,s,i,s,new B(E.from(o.create(null,t.parent.copy())),1,0),1,!0)),t=new Hr(n.doc.resolve(t.$from.pos),n.doc.resolve(s),t.depth));let a=_t(t);if(a==null)return!1;n.lift(t,a);let l=n.doc.resolve(n.mapping.map(i,-1)-1);return Mt(n.doc,l.pos)&&l.nodeBefore.type==l.nodeAfter.type&&n.join(l.pos),e(n.scrollIntoView()),!0}function Rg(r,e,t){let n=r.tr,i=t.parent;for(let f=t.end,g=t.endIndex-1,y=t.startIndex;g>y;g--)f-=i.child(g).nodeSize,n.delete(f-1,f+1);let s=n.doc.resolve(t.start),o=s.nodeAfter;if(n.mapping.map(t.end)!=t.start+s.nodeAfter.nodeSize)return!1;let a=t.startIndex==0,l=t.endIndex==i.childCount,c=s.node(-1),u=s.index(-1);if(!c.canReplace(u+(a?0:1),u+1,o.content.append(l?E.empty:E.from(i))))return!1;let d=s.pos,h=d+o.nodeSize;return n.step(new Ee(d-(a?1:0),h+(l?1:0),d+1,h-1,new B((a?E.empty:E.from(i.copy(E.empty))).append(l?E.empty:E.from(i.copy(E.empty))),a?0:1,l?0:1),a?0:1)),e(n.scrollIntoView()),!0}function wd(r){return function(e,t){let{$from:n,$to:i}=e.selection,s=n.blockRange(i,c=>c.childCount>0&&Ms(r,c.firstChild.type));if(!s)return!1;let o=s.startIndex;if(o==0)return!1;let a=s.parent,l=a.child(o-1);if(!Ms(r,l.type))return!1;if(t){let c=l.lastChild&&l.lastChild.type==a.type,u=E.from(c?l.lastChild.lastChild.type.create():null),d=new B(E.from(l.type.create(null,E.from(a.type.create(null,u)))),c?3:1,0),h=s.start,f=s.end;t(e.tr.step(new Ee(h-(c?3:1),f,h,f,d,1,!0)).scrollIntoView())}return!0}}var Ke=function(r){for(var e=0;;e++)if(r=r.previousSibling,!r)return e};function kn(r){let e=r.assignedSlot||r.parentNode;return e&&e.nodeType==11?e.host:e}var ul=null;function Rt(r,e,t){let n=ul||(ul=document.createRange());return n.setEnd(r,t??r.nodeValue.length),n.setStart(r,e||0),n}function Dg(){ul=null}function di(r,e,t,n){return t&&(Sd(r,e,t,n,-1)||Sd(r,e,t,n,1))}var kd=/^(img|br|input|textarea|hr)$/i;function Sd(r,e,t,n,i){for(var s;;){if(r==t&&e==n)return!0;if(e==(i<0?0:$e(r))){let o=r.parentNode;if(!o||!J(o)||J(r)&&pi(r)||kd.test(r.nodeName)||r.contentEditable=="false")return!1;e=Ke(r)+(i<0?0:1),r=o}else if(J(r)){let o=r.childNodes[e+(i<0?-1:0)];if(J(o)&&o.contentEditable=="false")if(!((s=o.pmViewDesc)===null||s===void 0)&&s.ignoreForSelection)e+=i;else return!1;else{if(J(o)&&pi(o)||kd.test(o.nodeName))return!1;r=o,e=i<0?$e(r):0}}else return!1}}function $e(r){return r.nodeType==3?r.nodeValue.length:r.childNodes.length}function J(r){return r.nodeType==1}function Ne(r){return r.nodeType==3}function Sn(r,e){return e?r.contains(J(e)?e:e.parentNode):!1}function El(r,e){for(;;){if(Ne(r)&&e)return r;if(J(r)&&e>0){if(r.contentEditable=="false")return null;r=r.childNodes[e-1],e=$e(r)}else if(r.parentNode&&!pi(r,!0))e=Ke(r),r=r.parentNode;else return null}}function Nl(r,e){for(;;){if(Ne(r)&&e<r.nodeValue.length)return r;if(J(r)&&e<r.childNodes.length){if(r.contentEditable=="false")return null;r=r.childNodes[e],e=0}else if(r.parentNode&&!pi(r,!0))e=Ke(r)+1,r=r.parentNode;else return null}}function Ig(r,e,t){for(let n=e==0,i=e==$e(r);n||i;){if(r==t)return!0;let s=Ke(r);if(r=r.parentNode,!r)return!1;n=n&&s==0,i=i&&s==$e(r)-1}return!1}function pi(r,e=!1){let t;for(let n=r;n&&!(t=n.pmViewDesc);n=n.parentNode);return t&&t.node&&(!e||t.node.isBlock)&&(t.dom==r||t.contentDOM==r)}function Is(r){return r.focusNode&&di(r.focusNode,r.focusOffset,r.anchorNode,r.anchorOffset)}function rh(r,e){r.collapse(e.anchorNode,e.anchorOffset),(e.focusNode!=e.anchorNode||e.focusOffset!=e.anchorOffset)&&r.extend(e.focusNode,e.focusOffset)}function zg(r,e){let t=document.createEvent("Event");return t.initEvent("keydown",!0,!0),t.keyCode=r,t.key=t.code=e,t}function Lg(r){let e=r.activeElement;for(;e&&e.shadowRoot;)e=e.shadowRoot.activeElement;return e}function Bg(r,e,t){if(r.caretPositionFromPoint)try{let n=r.caretPositionFromPoint(e,t);if(n)return{node:n.offsetNode,offset:Math.min($e(n.offsetNode),n.offset)}}catch{}if(r.caretRangeFromPoint){let n=r.caretRangeFromPoint(e,t);if(n)return{node:n.startContainer,offset:Math.min($e(n.startContainer),n.startOffset)}}}var It=typeof navigator<"u"?navigator:null,Md=typeof document<"u"?document:null,xr=It&&It.userAgent||"",Ct=/gecko\/(\d+)/i.test(xr)&&!/edge?\//i.test(xr);Ct&&+(/Firefox\/(\d+)/.exec(xr)||[0,0])[1];var dl=/Chrome\/(\d+)/.exec(xr),Ze=!!dl,nh=dl?+dl[1]:0,Fe=!!It&&/Apple Computer/.test(It.vendor),Pg=Fe?Number((/ Version\/(\d+(\.\d+)?)/.exec(xr)||[0,0])[1]):0,Mn=Fe&&(/Mobile\/\w+/.test(xr)||!!It&&It.maxTouchPoints>2),pt=Mn||(It?/Mac/.test(It.platform):!1),ih=It?/Win/.test(It.platform):!1,Zt=/Android \d/.test(xr),zs=!!Md&&"webkitFontSmoothing"in Md.documentElement.style,$g=zs?+(/\bAppleWebKit\/(\d+)/.exec(xr)||[0,0])[1]:0;function Hg(r){let e=r.defaultView&&r.defaultView.visualViewport;return e?{left:0,right:e.width,top:0,bottom:e.height}:{left:0,right:r.documentElement.clientWidth,top:0,bottom:r.documentElement.clientHeight}}function Yt(r,e){return typeof r=="number"?r:r[e]}function Fg(r){let e=r.getBoundingClientRect(),t=e.width/r.offsetWidth||1,n=e.height/r.offsetHeight||1;return{left:e.left,right:e.left+r.clientWidth*t,top:e.top,bottom:e.top+r.clientHeight*n}}function Cd(r,e,t){for(;;)if(t<0?e:e<$e(r)){if(Ne(r))return Dt(Rt(r,e+(t<0?-1:0),e+(t>0?1:0)),-t);let n=r.childNodes[t<0?e-1:e];if(Ne(n))r=n,e=t<0?n.nodeValue.length:0;else return J(n)?Dt(n,-t):null}else{if(pi(r,!0)||!r.parentNode)return null;e=Ke(r)+(t<0?0:1),r=r.parentNode}}function Ad(r,e,t){if(!fl(e)&&e.left==0)return;let n=r.someProp("scrollThreshold")||0,i=r.someProp("scrollMargin")||5,s=r.dom.ownerDocument;for(let o=t||r.dom;o;){if(!J(o)){o=kn(o);continue}let a=o==s.body,l=a?Hg(s):Fg(o),c=0,u=0;if(e.top<l.top+Yt(n,"top")?u=-(l.top-e.top+Yt(i,"top")):e.bottom>l.bottom-Yt(n,"bottom")&&(u=e.bottom-e.top>l.bottom-l.top?e.top+Yt(i,"top")-l.top:e.bottom-l.bottom+Yt(i,"bottom")),e.left<l.left+Yt(n,"left")?c=-(l.left-e.left+Yt(i,"left")):e.right>l.right-Yt(n,"right")&&(c=e.right-l.right+Yt(i,"right")),c||u)if(a)s.defaultView.scrollBy(c,u);else{let h=o.scrollLeft,f=o.scrollTop;u&&(o.scrollTop+=u),c&&(o.scrollLeft+=c);let g=o.scrollLeft-h,y=o.scrollTop-f;e={left:e.left-g,top:e.top-y,right:e.right-g,bottom:e.bottom-y}}let d=a?"fixed":getComputedStyle(o).position;if(/^(fixed|sticky)$/.test(d))break;o=d=="absolute"?o.offsetParent:kn(o)}}function qg(r){let e=r.dom.getBoundingClientRect(),t=Math.max(0,e.top),n,i;for(let s=(e.left+e.right)/2,o=t+1;o<Math.min(innerHeight,e.bottom);o+=5){let a=r.root.elementFromPoint(s,o);if(!a||a==r.dom||!r.dom.contains(a))continue;let l=a.getBoundingClientRect();if(l.top>=t-20){n=a,i=l.top;break}}return{refDOM:n,refTop:i,stack:sh(r.dom)}}function sh(r){let e=[],t=r.ownerDocument;for(let n=r;n&&(e.push({dom:n,top:n.scrollTop,left:n.scrollLeft}),r!=t);n=kn(n));return e}function jg({refDOM:r,refTop:e,stack:t}){let n=r?r.getBoundingClientRect().top:0;oh(t,n==0?0:n-e)}function oh(r,e){for(let t=0;t<r.length;t++){let{dom:n,top:i,left:s}=r[t];n.scrollTop!=i+e&&(n.scrollTop=i+e),n.scrollLeft!=s&&(n.scrollLeft=s)}}var bn=null;function ah(r){if(r.setActive)return r.setActive();if(bn)return r.focus(bn);let e=sh(r);r.focus(bn==null?{get preventScroll(){return bn={preventScroll:!0},!0}}:void 0),bn||(bn=!1,oh(e,0))}function lh(r,e){let t,n=2e8,i,s=0,o=e.top,a=e.top,l;for(let c=r.firstChild,u=0;c;c=c.nextSibling,u++){let d;if(J(c))d=c.getClientRects();else if(Ne(c))d=Rt(c).getClientRects();else continue;for(let h=0;h<d.length;h++){let f=d[h];if(f.top<=o&&f.bottom>=a){o=Math.max(f.bottom,o),a=Math.min(f.top,a);let g=f.left>e.left?f.left-e.left:f.right<e.left?e.left-f.right:0;if(g<n){t=c,n=g,i=g&&Ne(t)?{left:f.right<e.left?f.right:f.left,top:e.top}:e,J(c)&&g&&(s=u+(e.left>=(f.left+f.right)/2?1:0));continue}}else if(f.top>e.top&&(!l||l.rect.top<f.top-20)){let g=hl(e.left,f);(!l||(!g==!l.dx?l.rect.top>f.top:!g))&&(l={node:c,rect:f,dx:g,index:u})}!t&&(e.left>=f.right&&e.top>=f.top||e.left>=f.left&&e.top>=f.bottom)&&(s=u+1)}}return!t&&l&&(t=l.node,i={left:Math.max(l.rect.left,Math.min(l.rect.right,e.left)),top:l.rect.top},s=l.index,n=l.dx),t&&Ne(t)?Vg(t,i):!t||n?{node:r,offset:s}:lh(t,i)}function Vg(r,e){let t=r.nodeValue.length,n=document.createRange(),i;for(let s=0;s<t;s++){n.setEnd(r,s+1),n.setStart(r,s);let o=Dt(n,1);if(o.top!=o.bottom&&Ol(e,o)){i={node:r,offset:s+(e.left>=(o.left+o.right)/2?1:0)};break}}return n.detach(),i||{node:r,offset:0}}function Ol(r,e){return r.left>=e.left-1&&r.left<=e.right+1&&r.top>=e.top-1&&r.top<=e.bottom+1}function Wg(r,e){let t=r.parentNode;return t&&/^li$/i.test(t.nodeName)&&e.left<r.getBoundingClientRect().left?t:r}function Ug(r,e,t){let{node:n,offset:i}=lh(e,t),s=-1;if(J(n)&&!n.firstChild){let o=n.getBoundingClientRect();s=o.left!=o.right&&t.left>(o.left+o.right)/2?1:-1}return{pos:r.docView.posFromDOM(n,i,s),affinity:ch(n,i,t)}}function hl(r,e){return r<e.left?e.left-r:r>e.right?r-e.right:0}function ch(r,e,t){let n=Cd(r,e,-1),i=Cd(r,e,1);return n?i?n.bottom<=i.top?t.top>(n.bottom+i.top)/2?1:-1:hl(t.left,n)<hl(t.left,i)?-1:1:-1:1}function Kg(r,e,t,n){let i=-1,s=0;for(let o=e;o!=r.dom;){let a=r.docView.nearestDesc(o,!0),l;if(!a)return null;if(J(a.dom)&&((l=a.dom.getBoundingClientRect()).width||l.height)){if(!a.contentDOM&&!a.node.isText&&n.left>=l.left&&n.left<=l.right&&n.top>=l.top&&n.top<=l.bottom){let c=a.node.isBlock?n.top<(l.top+l.bottom)/2:n.left<(l.left+l.right)/2;return{pos:c?a.posBefore:a.posAfter,affinity:c?1:-1}}if(a.node.isBlock)if(a.parent&&(n.top<l.top||n.top>l.bottom))/^T(R|BODY|HEAD|FOOT)$/.test(a.dom.nodeName)||([i,s]=n.top<l.top?[a.posBefore,1]:[a.posAfter,-1]);else break}o=a.dom.parentNode}return i>-1?{pos:i,affinity:s}:{pos:r.docView.posFromDOM(e,t,-1),affinity:ch(e,t,n)}}function uh(r,e,t){let n=r.childNodes.length;if(n&&t.top<t.bottom)for(let i=Math.max(0,Math.min(n-1,Math.floor(n*(e.top-t.top)/(t.bottom-t.top))-2)),s=i;;){let o=r.childNodes[s];if(J(o)){let a=o.getClientRects();for(let l=0;l<a.length;l++){let c=a[l];if(Ol(e,c))return uh(o,e,c)}}if((s=(s+1)%n)==i)break}return r}function Gg(r,e){let t=r.dom.ownerDocument,n,i=0,s=Bg(t,e.left,e.top);s&&({node:n,offset:i}=s);let o=(r.root.elementFromPoint?r.root:t).elementFromPoint(e.left,e.top),a,l=0;if(!o||!r.dom.contains(o)){let u=r.dom.getBoundingClientRect();if(!Ol(e,u)||(o=uh(r.dom,e,u),!o))return null}if(Fe)for(let u=o;n&&u;u=kn(u))u.draggable&&(n=void 0);if(o=Wg(o,e),n){if(Ct&&J(n)&&(i=Math.min(i,n.childNodes.length),i<n.childNodes.length)){let d=n.childNodes[i],h;d.nodeName=="IMG"&&(h=d.getBoundingClientRect()).right<=e.left&&h.bottom>e.top&&i++}let u;if(zs&&i&&J(n)&&J(u=n.childNodes[i-1])&&u.contentEditable=="false"&&u.getBoundingClientRect().top>=e.top&&i--,n==r.dom&&i==n.childNodes.length-1&&J(n.lastChild)&&e.top>n.lastChild.getBoundingClientRect().bottom)a=r.state.doc.content.size;else if(i==0||!J(n)||n.childNodes[i-1].nodeName!="BR"){let d=Kg(r,n,i,e);d&&({pos:a,affinity:l}=d)}}a==null&&({pos:a,affinity:l}=Ug(r,o,e));let c=r.docView.nearestDesc(o,!0);return{pos:a,inside:c?c.posAtStart-c.border:-1,affinity:l}}function fl(r){return r.top<r.bottom||r.left<r.right}function Dt(r,e){let t=r.getClientRects();if(t.length){let n=t[e<0?0:t.length-1];if(fl(n))return n}return Array.prototype.find.call(t,fl)||r.getBoundingClientRect()}var Jg=/[\u0590-\u05f4\u0600-\u06ff\u0700-\u08ac]/;function dh(r,e,t){let{node:n,offset:i,atom:s}=r.docView.domFromPos(e,t<0?-1:1),o=zs||Ct;if(Ne(n))if(o&&(Jg.test(n.nodeValue)||(t<0?!i:i==n.nodeValue.length))){let l=Dt(Rt(n,i,i),t);if(Ct&&i&&/\s/.test(n.nodeValue[i-1])&&i<n.nodeValue.length){let c=Dt(Rt(n,i-1,i-1),-1);if(c.top==l.top){let u=Dt(Rt(n,i,i+1),-1);if(u.top!=l.top)return ci(u,u.left<c.left)}}return l}else{let l=i,c=i,u=t<0?1:-1;return t<0&&!i?(c++,u=-1):t>=0&&i==n.nodeValue.length?(l--,u=1):t<0?l--:c++,ci(Dt(Rt(n,l,c),u),u<0)}if(!r.state.doc.resolve(e-(s||0)).parent.inlineContent){if(s==null&&i&&(t<0||i==$e(n))){let l=n.childNodes[i-1];if(J(l))return ol(l.getBoundingClientRect(),!1)}if(s==null&&i<$e(n)){let l=n.childNodes[i];if(J(l))return ol(l.getBoundingClientRect(),!0)}return ol(n.getBoundingClientRect(),t>=0)}if(s==null&&i&&(t<0||i==$e(n))){let l=n.childNodes[i-1],c=Ne(l)?Rt(l,$e(l)-(o?0:1)):J(l)&&(l.nodeName!="BR"||!l.nextSibling)?l:null;if(c)return ci(Dt(c,1),!1)}if(s==null&&i<$e(n)){let l=n.childNodes[i];for(;l.pmViewDesc&&l.pmViewDesc.ignoreForCoords;)l=l.nextSibling;let c=l?Ne(l)?Rt(l,0,o?0:1):J(l)?l:null:null;if(c)return ci(Dt(c,-1),!0)}return ci(Dt(Ne(n)?Rt(n):n,-t),t>=0)}function ci(r,e){if(r.width==0)return r;let t=e?r.left:r.right;return{top:r.top,bottom:r.bottom,left:t,right:t}}function ol(r,e){if(r.height==0)return r;let t=e?r.top:r.bottom;return{top:t,bottom:t,left:r.left,right:r.right}}function hh(r,e,t){let n=r.state,i=r.root.activeElement;n!=e&&r.updateState(e),i!=r.dom&&r.focus();try{return t()}finally{n!=e&&r.updateState(n),i!=r.dom&&i&&i.focus()}}function Xg(r,e,t){let n=e.selection,i=t=="up"?n.$from:n.$to;return hh(r,e,()=>{let{node:s}=r.docView.domFromPos(i.pos,t=="up"?-1:1);for(;;){let a=r.docView.nearestDesc(s,!0);if(!a)break;if(a.node.isBlock){s=a.contentDOM||a.dom;break}s=a.dom.parentNode}let o=dh(r,i.pos,1);for(let a=s.firstChild;a;a=a.nextSibling){let l;if(J(a))l=a.getClientRects();else if(Ne(a))l=Rt(a,0,a.nodeValue.length).getClientRects();else continue;for(let c=0;c<l.length;c++){let u=l[c];if(u.bottom>u.top+1&&(t=="up"?o.top-u.top>(u.bottom-o.top)*2:u.bottom-o.bottom>(o.bottom-u.top)*2))return!1}}return!0})}var _g=/[\u0590-\u08ac]/;function Yg(r,e,t){let{$head:n}=e.selection;if(!n.parent.isTextblock)return!1;let i=n.parentOffset,s=!i,o=i==n.parent.content.size,a=r.domSelection();return a?!_g.test(n.parent.textContent)||!a.modify?t=="left"||t=="backward"?s:o:hh(r,e,()=>{let l=r.domSel.readRange(),c=a.caretBidiLevel;a.modify("move",t,"character");let u=n.depth?r.docView.domAfterPos(n.before()):r.dom,{focusNode:d,focusOffset:h}=r.domSel.readRange(),f=d&&!Sn(u,d)||l.focusNode==d&&l.focusOffset==h;return rh(a,l),c!=null&&(a.caretBidiLevel=c),f}):n.pos==n.start()||n.pos==n.end()}var Td=null,Ed=null,Nd=!1;function Zg(r,e,t){return Td==e&&Ed==t?Nd:(Td=e,Ed=t,Nd=t=="up"||t=="down"?Xg(r,e,t):Yg(r,e,t))}var Jr=class{constructor(e,t,n,i){this.parent=e,this.children=t,this.dom=n,this.contentDOM=i,this.damage=0,n.pmViewDesc=this}matchesWidget(e){return!1}matchesMark(e){return!1}matchesNode(e,t,n){return!1}matchesHack(e){return!1}parseRule(e){return null}stopEvent(e){return!1}get size(){let e=0;for(let t=0;t<this.children.length;t++)e+=this.children[t].size;return e}get border(){return 0}destroy(){this.parent=void 0,this.dom.pmViewDesc==this&&(this.dom.pmViewDesc=void 0);for(let e=0;e<this.children.length;e++)this.children[e].destroy()}posBeforeChild(e){for(let t=0,n=this.posAtStart;;t++){let i=this.children[t];if(i==e)return n;n+=i.size}}get posBefore(){return this.parent.posBeforeChild(this)}get posAtStart(){return this.parent?this.parent.posBeforeChild(this)+this.border:0}get posAfter(){return this.posBefore+this.size}get posAtEnd(){return this.posAtStart+this.size-2*this.border}localPosFromDOM(e,t,n){if(this.contentDOM&&Sn(this.contentDOM,e))if(n<0){let s,o;if(e==this.contentDOM)s=e.childNodes[t-1];else{for(;e.parentNode!=this.contentDOM;)e=e.parentNode;s=e.previousSibling}for(;s&&!((o=s.pmViewDesc)&&o.parent==this);)s=s.previousSibling;return s?this.posBeforeChild(o)+o.size:this.posAtStart}else{let s,o;if(e==this.contentDOM)s=e.childNodes[t];else{for(;e.parentNode!=this.contentDOM;)e=e.parentNode;s=e.nextSibling}for(;s&&!((o=s.pmViewDesc)&&o.parent==this);)s=s.nextSibling;return s?this.posBeforeChild(o):this.posAtEnd}let i;if(e==this.dom&&this.contentDOM)i=t>Ke(this.contentDOM);else if(this.contentDOM&&this.contentDOM!=this.dom&&this.dom.contains(this.contentDOM)){let s=e.compareDocumentPosition(this.contentDOM);s&16?i=t>Array.from(e.childNodes).findIndex(o=>o.contains(this.contentDOM)):i=!(s&4)}else if(this.dom.firstChild){if(t==0)for(let s=e;;s=s.parentNode){if(s==this.dom){i=!1;break}if(s.previousSibling)break}if(i==null&&t==e.childNodes.length)for(let s=e;;s=s.parentNode){if(s==this.dom){i=!0;break}if(s.nextSibling)break}}return i??n>0?this.posAtEnd:this.posAtStart}nearestDesc(e,t=!1){for(let n=!0,i=e;i;i=i.parentNode){let s=this.getDesc(i),o;if(s&&(!t||s.node))if(n&&(o=s.nodeDOM)&&!(J(o)?Sn(o,e):o==e))n=!1;else return s}}getDesc(e){let t=e.pmViewDesc;for(let n=t;n;n=n.parent)if(n==this)return t}posFromDOM(e,t,n){for(let i=e;i;i=i.parentNode){let s=this.getDesc(i);if(s)return s.localPosFromDOM(e,t,n)}return-1}descAt(e){for(let t=0,n=0;t<this.children.length;t++){let i=this.children[t],s=n+i.size;if(n==e&&s!=n){for(;!i.border&&i.children.length;)for(let o=0;o<i.children.length;o++){let a=i.children[o];if(a.size){i=a;break}}return i}if(e<s)return i.descAt(e-n-i.border);n=s}}domFromPos(e,t){if(!this.contentDOM)return{node:this.dom,offset:0,atom:e+1};let n=0,i=0;for(let s=0;n<this.children.length;n++){let o=this.children[n],a=s+o.size;if(a>e){i=e-s;break}s=a}if(i)return this.children[n].domFromPos(i-this.children[n].border,t);for(;n>0;n--){let s=this.children[n-1];if(s.size||!(s instanceof As||s instanceof Cs&&s.side>=0))break}if(t<=0){let s,o=!0;for(;s=n?this.children[n-1]:null,!(!s||s.dom.parentNode==this.contentDOM);n--,o=!1);return s&&t&&o&&!s.border&&!s.domAtom?s.domFromPos(s.size,t):{node:this.contentDOM,offset:s?Ke(s.dom)+1:0}}else{let s,o=!0;for(;s=n<this.children.length?this.children[n]:null,!(!s||s.dom.parentNode==this.contentDOM);n++,o=!1);return s&&o&&!s.border&&!s.domAtom?s.domFromPos(0,t):{node:this.contentDOM,offset:s?Ke(s.dom):this.contentDOM.childNodes.length}}}parseRange(e,t,n=0){if(this.children.length==0)return{node:this.contentDOM,from:e,to:t,fromOffset:0,toOffset:this.contentDOM.childNodes.length};let i=-1,s=-1;for(let o=n,a=0;;a++){let l=this.children[a],c=o+l.size;if(i==-1&&e<=c){let u=o+l.border;if(e>=u&&t<=c-l.border&&l.node&&l.contentDOM&&this.contentDOM.contains(l.contentDOM))return l.parseRange(e,t,u);e=o;for(let d=a;d>0;d--){let h=this.children[d-1];if(h.size&&h.dom.parentNode==this.contentDOM&&!h.emptyChildAt(1)){i=Ke(h.dom)+1;break}e-=h.size}i==-1&&(i=0)}if(i>-1&&(c>t||a==this.children.length-1)){t=c;for(let u=a+1;u<this.children.length;u++){let d=this.children[u];if(d.size&&d.dom.parentNode==this.contentDOM&&!d.emptyChildAt(-1)){s=Ke(d.dom);break}t+=d.size}s==-1&&(s=this.contentDOM.childNodes.length);break}o=c}return{node:this.contentDOM,from:e,to:t,fromOffset:i,toOffset:s}}emptyChildAt(e){if(this.border||!this.contentDOM||!this.children.length)return!1;let t=this.children[e<0?0:this.children.length-1];return t.size==0||t.emptyChildAt(e)}domAfterPos(e){let{node:t,offset:n}=this.domFromPos(e,0);if(!J(t)||n==t.childNodes.length)throw new RangeError("No node after pos "+e);return t.childNodes[n]}ignoreMutation(e){return!this.contentDOM&&e.type!="selection"}get contentLost(){return this.contentDOM&&this.contentDOM!=this.dom&&!this.dom.contains(this.contentDOM)}markDamage(e){e&&(this.damage|=e,this.markParentDamage())}markParentDamage(){for(let e=this;;){let{parent:t}=e;if(!t||t.damage&1)break;t.damage|=1,e=t}}get domAtom(){return!1}get ignoreForCoords(){return!1}get ignoreForSelection(){return!1}isText(e){return!1}},Cs=class extends Jr{constructor(e,t,n,i){let s,o=t.type.toDOM;if(typeof o=="function"&&(o=o(n,()=>{if(!s)return i;if(s.parent)return s.parent.posBeforeChild(s)})),!t.type.spec.raw){let a=J(o)?o:document.createElement("span");a!=o&&(a.appendChild(o),o=a),a.hasAttribute("contenteditable")||(a.contentEditable="false"),a.classList.add("ProseMirror-widget")}super(e,[],o,null),this.widget=t,this.widget=t,s=this}matchesWidget(e){return!this.damage&&e.type.eq(this.widget.type)}parseRule(){return{ignore:!0}}stopEvent(e){let t=this.widget.spec.stopEvent;return t?t(e):!1}ignoreMutation(e){return e.type!="selection"||this.widget.spec.ignoreSelection}destroy(){this.widget.type.destroy(this.dom),super.destroy()}get domAtom(){return!0}get ignoreForSelection(){return!!this.widget.type.spec.relaxedSide}get side(){return this.widget.type.side}},pl=class extends Jr{constructor(e,t,n,i){super(e,[],t,null),this.textDOM=n,this.text=i}get size(){return this.text.length}localPosFromDOM(e,t){return e!=this.textDOM?this.posAtStart+(t?this.size:0):this.posAtStart+t}domFromPos(e){return{node:this.textDOM,offset:e}}ignoreMutation(e){return e.type==="characterData"&&e.target.nodeValue==e.oldValue}},Kr=class r extends Jr{constructor(e,t,n,i,s){super(e,[],n,i),this.mark=t,this.spec=s}static create(e,t,n,i){let s=i.nodeViews[t.type.name],o=s&&s(t,i,n);return(!o||!o.dom)&&(o=Jt.renderSpec(document,t.type.spec.toDOM(t,n),null,t.attrs)),new r(e,t,o.dom,o.contentDOM||o.dom,o)}parseRule(){return this.damage&4||this.mark.type.spec.reparseInView?null:{mark:this.mark.type.name,attrs:this.mark.attrs,contentElement:this.contentDOM}}matchesMark(e){return!(this.damage&4)&&this.mark.eq(e)}markDamage(e){var t;this.damage|=e,(t=this.parent)===null||t===void 0||t.markDamage(2)}slice(e,t,n){let i=r.create(this.parent,this.mark,!0,n),s=this.children,o=this.size;t<o&&(s=gl(s,t,o,n)),e>0&&(s=gl(s,0,e,n));for(let a=0;a<s.length;a++)s[a].parent=i;return i.children=s,i}ignoreMutation(e){return this.spec.ignoreMutation?this.spec.ignoreMutation(e):super.ignoreMutation(e)}destroy(){this.spec.destroy&&this.spec.destroy(),super.destroy()}},br=class r extends Jr{constructor(e,t,n,i,s,o,a){super(e,[],s,o),this.node=t,this.outerDeco=n,this.innerDeco=i,this.nodeDOM=a}static create(e,t,n,i,s,o){let a=s.nodeViews[t.type.name],l,c=a&&a(t,s,()=>{if(!l)return o;if(l.parent)return l.parent.posBeforeChild(l)},n,i),u=c&&c.dom,d=c&&c.contentDOM;if(t.isText){if(!u)u=document.createTextNode(t.text);else if(!Ne(u))throw new RangeError("Text must be rendered as a DOM text node")}else u||({dom:u,contentDOM:d}=Jt.renderSpec(document,t.type.spec.toDOM(t),null,t.attrs));!d&&!t.isText&&u.nodeName!="BR"&&(u.hasAttribute("contenteditable")||(u.contentEditable="false"),t.type.spec.draggable&&(u.draggable=!0));let h=u;return u=ph(u,n,t),c?l=new Ts(e,t,n,i,u,d||null,h,c):t.isText?new mi(e,t,n,i,u,h):new r(e,t,n,i,u,d||null,h)}parseRule(e){if(this.node.type.spec.reparseInView)return null;let t={node:this.node.type.name,attrs:this.node.attrs};if(this.node.type.whitespace=="pre"&&(t.preserveWhitespace="full"),!this.contentDOM)t.getContent=()=>this.node.content;else if(!this.contentLost)t.contentElement=this.contentDOM;else{for(let n=this.children.length-1;n>=0;n--){let i=this.children[n];if(this.dom.contains(i.dom.parentNode)){t.contentElement=i.dom.parentNode;break}}if(!t.contentElement){let n=e&&e.find(i=>J(i)&&e.indexOf(i.parentNode)<0&&this.dom.contains(i));n?t.contentElement=n:t.getContent=()=>E.empty}}return t}matchesNode(e,t,n){return!this.damage&&e.eq(this.node)&&Es(t,this.outerDeco)&&n.eq(this.innerDeco)}get size(){return this.node.nodeSize}get border(){return this.node.isLeaf?0:1}updateChildren(e,t){let n=this.node.inlineContent,i=t,s=e.composing?this.localCompositionInfo(e,t):null,o=s&&s.pos>-1?s:null,a=s&&s.pos<0,l=new ml(this,o&&o.node,e),c=this.node.inlineContent,u=c&&this.node.isBlock;r2(this.node,this.innerDeco,(d,h,f)=>{d.spec.marks?l.syncToMarks(d.spec.marks,n,e,h):d.type.side>=0&&!f&&l.syncToMarks(h==this.node.childCount?ne.none:this.node.child(h).marks,n,e,h),l.placeWidget(d,e,i)},(d,h,f,g)=>{l.syncToMarks(d.marks,n,e,g),u&&d.isAtom&&!d.isText&&l.addHackNode("IMG",l.top);let y;l.findNodeMatch(d,h,f,g)||a&&e.state.selection.from>i&&e.state.selection.to<i+d.nodeSize&&(y=l.findIndexWithChild(s.node))>-1&&l.updateNodeAt(d,h,f,y,e,i)||l.updateNextNode(d,h,f,e,g,i)||l.addNode(d,h,f,e,i),i+=d.nodeSize,c&&(u=d.isAtom&&!d.isText)}),l.syncToMarks([],n,e,0),this.node.isTextblock&&l.addTextblockHacks(),l.destroyRest(),(l.changed||this.damage&2)&&(o&&this.protectLocalComposition(e,o),fh(this.contentDOM,this.children,e),Mn&&n2(this.dom))}localCompositionInfo(e,t){let{from:n,to:i}=e.state.selection;if(!(e.state.selection instanceof $)||n<t||i>t+this.node.content.size)return null;let s=e.input.compositionNode;if(!s||!this.dom.contains(s.parentNode))return null;if(this.node.inlineContent){let o=s.nodeValue,a=i2(this.node.content,o,n-t,i-t);return a<0?null:{node:s,pos:a,text:o}}else return{node:s,pos:-1,text:""}}protectLocalComposition(e,{node:t,pos:n,text:i}){if(this.getDesc(t))return;let s=t;for(;s.parentNode!=this.contentDOM;s=s.parentNode){for(;s.previousSibling;)s.parentNode.removeChild(s.previousSibling);for(;s.nextSibling;)s.parentNode.removeChild(s.nextSibling);s.pmViewDesc&&(s.pmViewDesc=void 0)}let o=new pl(this,s,t,i);e.input.compositionNodes.push(o),this.children=gl(this.children,n,n+i.length,e,o)}update(e,t,n,i,s){return this.damage&4||!e.sameMarkup(this.node)?!1:(this.updateInner(e,t,n,i,s),!0)}updateInner(e,t,n,i,s){this.updateOuterDeco(t),this.node=e,this.innerDeco=n,this.contentDOM&&this.updateChildren(i,s+1),this.damage=0}updateOuterDeco(e){if(Es(e,this.outerDeco))return;let t=!J(this.nodeDOM),n=this.dom;this.dom=Rl(this.dom,this.nodeDOM,gi(this.outerDeco,this.node,t),gi(e,this.node,t)),this.dom!=n&&(n.pmViewDesc=void 0,this.dom.pmViewDesc=this),this.outerDeco=e}selectNode(){J(this.nodeDOM)&&(this.nodeDOM.classList.add("ProseMirror-selectednode"),(this.contentDOM||!this.node.type.spec.draggable)&&(this.nodeDOM.draggable=!0))}deselectNode(){J(this.nodeDOM)&&(this.nodeDOM.classList.remove("ProseMirror-selectednode"),(this.contentDOM||!this.node.type.spec.draggable)&&this.nodeDOM.removeAttribute("draggable"))}get domAtom(){return this.node.isAtom}};function Od(r,e,t,n,i,s){s?Rl(n,n,gi(s,r,!1),gi(e,r,!1)):ph(n,e,r);let o=new br(void 0,r,e,t,n,n,n);return o.contentDOM&&o.updateChildren(i,0),o}var mi=class r extends br{constructor(e,t,n,i,s,o){super(e,t,n,i,s,null,o)}parseRule(){let e=this.nodeDOM.parentNode;for(;e&&e!=this.dom&&!e.pmIsDeco;)e=e.parentNode;return{skip:e||!0}}update(e,t,n,i){return this.damage&4||this.damage&&!this.inParent()||!e.sameMarkup(this.node)?!1:(this.updateOuterDeco(t),(this.damage&8||e.text!=this.node.text)&&e.text!=this.nodeDOM.nodeValue&&(this.nodeDOM.nodeValue=e.text,i.trackWrites==this.nodeDOM&&(i.trackWrites=null)),this.node=e,this.damage=0,!0)}inParent(){let e=this.parent.contentDOM;for(let t=this.nodeDOM;t;t=t.parentNode)if(t==e)return!0;return!1}domFromPos(e){return{node:this.nodeDOM,offset:e}}localPosFromDOM(e,t,n){return e==this.nodeDOM?this.posAtStart+Math.min(t,this.node.text.length):super.localPosFromDOM(e,t,n)}ignoreMutation(e){return!1}slice(e,t,n){let i=this.node.cut(e,t),s=document.createTextNode(i.text);return new r(this.parent,i,this.outerDeco,this.innerDeco,s,s)}get domAtom(){return!1}isText(e){return this.node.text==e}},As=class extends Jr{parseRule(){return{ignore:!0}}matchesHack(e){return!this.damage&&this.dom.nodeName==e}get domAtom(){return!0}get ignoreForCoords(){return this.dom.nodeName=="IMG"}},Ts=class extends br{constructor(e,t,n,i,s,o,a,l){super(e,t,n,i,s,o,a),this.spec=l}update(e,t,n,i,s){if(this.damage&4)return!1;if(this.spec.update&&(this.node.type==e.type||this.spec.multiType)){let o=this.spec.update(e,t,n);return o&&this.updateInner(e,t,n,i,s),o}else return!this.contentDOM&&!e.isLeaf?!1:super.update(e,t,n,i,s)}selectNode(){this.spec.selectNode?this.spec.selectNode():super.selectNode()}deselectNode(){this.spec.deselectNode?this.spec.deselectNode():super.deselectNode()}destroy(){this.spec.destroy&&this.spec.destroy(),super.destroy()}stopEvent(e){return this.spec.stopEvent?this.spec.stopEvent(e):!1}ignoreMutation(e){return this.spec.ignoreMutation?this.spec.ignoreMutation(e):super.ignoreMutation(e)}};function fh(r,e,t){let n=r.firstChild,i=!1;for(let s=0;s<e.length;s++){let o=e[s],a=o.dom;if(a.parentNode==r){for(;a!=n;)n=Rd(n),i=!0;n=n.nextSibling}else i=!0,r.insertBefore(a,n);if(o instanceof Kr){let l=n?n.previousSibling:r.lastChild;fh(o.contentDOM,o.children,t),n=l?l.nextSibling:r.firstChild}}for(;n;)n=Rd(n),i=!0;i&&t.trackWrites==r&&(t.trackWrites=null)}var hi=function(r){r&&(this.nodeName=r)};hi.prototype=Object.create(null);var Ur=[new hi];function gi(r,e,t){if(r.length==0)return Ur;let n=t?Ur[0]:new hi,i=[n];for(let s=0;s<r.length;s++){let o=r[s].type.attrs;if(o){o.nodeName&&i.push(n=new hi(o.nodeName));for(let a in o){let l=o[a];l!=null&&(t&&i.length==1&&i.push(n=new hi(e.isInline?"span":"div")),a=="class"?n.class=(n.class?n.class+" ":"")+l:a=="style"?n.style=(n.style?n.style+";":"")+l:a!="nodeName"&&(n[a]=l))}}}return i}function Rl(r,e,t,n){if(t==Ur&&n==Ur)return e;let i=e;for(let s=0;s<n.length;s++){let o=n[s],a=t[s];if(s){let l;a&&a.nodeName==o.nodeName&&i!=r&&(l=i.parentNode)&&l.nodeName.toLowerCase()==o.nodeName||(l=document.createElement(o.nodeName),l.pmIsDeco=!0,l.appendChild(i),a=Ur[0]),i=l}Qg(i,a||Ur[0],o)}return i}function Qg(r,e,t){for(let n in e)n!="class"&&n!="style"&&n!="nodeName"&&!(n in t)&&r.removeAttribute(n);for(let n in t)n!="class"&&n!="style"&&n!="nodeName"&&t[n]!=e[n]&&r.setAttribute(n,t[n]);if(e.class!=t.class){let n=e.class?e.class.split(" ").filter(Boolean):[],i=t.class?t.class.split(" ").filter(Boolean):[];for(let s=0;s<n.length;s++)i.indexOf(n[s])==-1&&r.classList.remove(n[s]);for(let s=0;s<i.length;s++)n.indexOf(i[s])==-1&&r.classList.add(i[s]);r.classList.length==0&&r.removeAttribute("class")}if(e.style!=t.style){if(e.style){let n=/\s*([\w\-\xa1-\uffff]+)\s*:(?:"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\(.*?\)|[^;])*/g,i;for(;i=n.exec(e.style);)r.style.removeProperty(i[1])}t.style&&(r.style.cssText+=t.style)}}function ph(r,e,t){return Rl(r,r,Ur,gi(e,t,!J(r)))}function Es(r,e){if(r.length!=e.length)return!1;for(let t=0;t<r.length;t++)if(!r[t].type.eq(e[t].type))return!1;return!0}function Rd(r){let e=r.nextSibling;return r.parentNode.removeChild(r),e}var ml=class{constructor(e,t,n){this.lock=t,this.view=n,this.index=0,this.stack=[],this.changed=!1,this.top=e,this.preMatch=e2(e.node.content,e)}destroyBetween(e,t){if(e!=t){for(let n=e;n<t;n++)this.top.children[n].destroy();this.top.children.splice(e,t-e),this.changed=!0}}destroyRest(){this.destroyBetween(this.index,this.top.children.length)}syncToMarks(e,t,n,i){let s=0,o=this.stack.length>>1,a=Math.min(o,e.length);for(;s<a&&(s==o-1?this.top:this.stack[s+1<<1]).matchesMark(e[s])&&e[s].type.spec.spanning!==!1;)s++;for(;s<o;)this.destroyRest(),this.top.damage=0,this.index=this.stack.pop(),this.top=this.stack.pop(),o--;for(;o<e.length;){this.stack.push(this.top,this.index+1);let l=-1,c=this.top.children.length;i<this.preMatch.index&&(c=Math.min(this.index+3,c));for(let u=this.index;u<c;u++){let d=this.top.children[u];if(d.matchesMark(e[o])&&!this.isLocked(d.dom)){l=u;break}}if(l<0&&this.index<this.top.children.length){let u=this.top.children[this.index];u instanceof Kr&&!(u.damage&4)&&u.mark.type==e[o].type&&u.spec.update&&!this.isLocked(u.dom)&&u.spec.update(e[o])&&(u.mark=e[o],l=this.index,this.changed=!0)}if(l>-1)l>this.index&&(this.changed=!0,this.destroyBetween(this.index,l)),this.top=this.top.children[this.index];else{let u=Kr.create(this.top,e[o],t,n);this.top.children.splice(this.index,0,u),this.top=u,this.changed=!0}this.index=0,o++}}findNodeMatch(e,t,n,i){let s=-1,o;if(i>=this.preMatch.index&&(o=this.preMatch.matches[i-this.preMatch.index]).parent==this.top&&o.matchesNode(e,t,n))s=this.top.children.indexOf(o,this.index);else for(let a=this.index,l=Math.min(this.top.children.length,a+5);a<l;a++){let c=this.top.children[a];if(c.matchesNode(e,t,n)&&!this.preMatch.matched.has(c)){s=a;break}}return s<0?!1:(this.destroyBetween(this.index,s),this.index++,!0)}updateNodeAt(e,t,n,i,s,o){let a=this.top.children[i];return a.damage&4&&a.dom==a.contentDOM&&(a.damage=2),a.update(e,t,n,s,o)?(this.destroyBetween(this.index,i),this.index++,!0):!1}findIndexWithChild(e){for(;;){let t=e.parentNode;if(!t)return-1;if(t==this.top.contentDOM){let n=e.pmViewDesc;if(n){for(let i=this.index;i<this.top.children.length;i++)if(this.top.children[i]==n)return i}return-1}e=t}}updateNextNode(e,t,n,i,s,o){for(let a=this.index;a<this.top.children.length;a++){let l=this.top.children[a];if(l instanceof br){let c=this.preMatch.matched.get(l);if(c!=null&&c!=s)return!1;let u=l.dom,d,h=this.isLocked(u)&&!(e.isText&&l.node&&l.node.isText&&l.nodeDOM.nodeValue==e.text&&!(l.damage&4)&&Es(t,l.outerDeco));if(!h&&l.update(e,t,n,i,o))return this.destroyBetween(this.index,a),l.dom!=u&&(this.changed=!0),this.index++,!0;if(!h&&(d=this.recreateWrapper(l,e,t,n,i,o)))return this.destroyBetween(this.index,a),this.top.children[this.index]=d,d.contentDOM&&(d.damage|=2,d.updateChildren(i,o+1),d.damage=0),this.changed=!0,this.index++,!0;break}}return!1}recreateWrapper(e,t,n,i,s,o){if(e.damage&3||t.isAtom||!e.children.length||!e.node.content.eq(t.content)||!Es(n,e.outerDeco)||!i.eq(e.innerDeco))return null;let a=br.create(this.top,t,n,i,s,o);if(a.contentDOM){a.children=e.children,e.children=[];for(let l of a.children)l.parent=a}return e.destroy(),a}addNode(e,t,n,i,s){let o=br.create(this.top,e,t,n,i,s);o.contentDOM&&o.updateChildren(i,s+1),this.top.children.splice(this.index++,0,o),this.changed=!0}placeWidget(e,t,n){let i=this.index<this.top.children.length?this.top.children[this.index]:null;if(i&&i.matchesWidget(e)&&(e==i.widget||!i.widget.type.toDOM.parentNode))this.index++;else{let s=new Cs(this.top,e,t,n);this.top.children.splice(this.index++,0,s),this.changed=!0}}addTextblockHacks(){let e=this.top.children[this.index-1],t=this.top;for(;e instanceof Kr;)t=e,e=t.children[t.children.length-1];(!e||!(e instanceof mi)||/\n$/.test(e.node.text)||this.view.requiresGeckoHackNode&&/\s$/.test(e.node.text))&&((Fe||Ze)&&e&&e.dom.contentEditable=="false"&&this.addHackNode("IMG",t),this.addHackNode("BR",this.top))}addHackNode(e,t){if(t==this.top&&this.index<t.children.length&&t.children[this.index].matchesHack(e))this.index++;else{let n=document.createElement(e);e=="IMG"&&(n.className="ProseMirror-separator",n.alt=""),e=="BR"&&(n.className="ProseMirror-trailingBreak");let i=new As(this.top,[],n,null);t!=this.top?t.children.push(i):t.children.splice(this.index++,0,i),this.changed=!0}}isLocked(e){return this.lock&&(e==this.lock||J(e)&&e.contains(this.lock.parentNode))}};function e2(r,e){let t=e,n=t.children.length,i=[],s=r.childCount,o=new Map,a=[];e:for(;s>0;){let l;for(;;)if(n){let u=t.children[n-1];if(u instanceof Kr)i.push(n-1),t=u,n=u.children.length;else{l=u,n--;break}}else{if(t==e)break e;n=i.pop(),t=t.parent}let c=l.node;if(c){if(c!=r.child(s-1))break;--s,o.set(l,s),a.push(l)}}return{index:s,matched:o,matches:a.reverse()}}function t2(r,e){return r.type.side-e.type.side}function r2(r,e,t,n){let i=e.locals(r),s=0;if(i.length==0){for(let c=0;c<r.childCount;c++){let u=r.child(c);n(u,i,e.forChild(s,u),c),s+=u.nodeSize}return}let o=0,a=[],l=null;for(let c=0;;){let u,d;for(;o<i.length&&i[o].to==s;){let b=i[o++];b.widget&&(u?(d||(d=[u])).push(b):u=b)}if(u)if(d){d.sort(t2);for(let b=0;b<d.length;b++)t(d[b],c,!!l)}else t(u,c,!!l);let h,f;if(l)f=-1,h=l,l=null;else if(c<r.childCount)f=c,h=r.child(c++);else break;for(let b=0;b<a.length;b++)a[b].to<=s&&a.splice(b--,1);for(;o<i.length&&i[o].from<=s&&i[o].to>s;)a.push(i[o++]);let g=s+h.nodeSize;if(h.isText){let b=g;o<i.length&&i[o].from<b&&(b=i[o].from);for(let w=0;w<a.length;w++)a[w].to<b&&(b=a[w].to);b<g&&(l=h.cut(b-s),h=h.cut(0,b-s),g=b,f=-1)}else for(;o<i.length&&i[o].to<g;)o++;let y=h.isInline&&!h.isLeaf?a.filter(b=>!b.inline):a.slice();n(h,y,e.forChild(s,h),f),s=g}}function n2(r){if(r.nodeName=="UL"||r.nodeName=="OL"){let e=r.style.cssText;r.style.cssText=e+"; list-style: square !important",window.getComputedStyle(r).listStyle,r.style.cssText=e}}function i2(r,e,t,n){for(let i=0,s=0;i<r.childCount&&s<=n;){let o=r.child(i++),a=s;if(s+=o.nodeSize,!o.isText)continue;let l=o.text;for(;i<r.childCount;){let c=r.child(i++);if(s+=c.nodeSize,!c.isText)break;l+=c.text}if(s>=t){if(s>=n&&l.slice(n-e.length-a,n-a)==e)return n-e.length;let c=a<n?l.lastIndexOf(e,n-a-1):-1;if(c>=0&&c+e.length+a>=t)return a+c;if(t==n&&l.length>=n+e.length-a&&l.slice(n-a,n-a+e.length)==e)return n}}return-1}function gl(r,e,t,n,i){let s=[];for(let o=0,a=0;o<r.length;o++){let l=r[o],c=a,u=a+=l.size;c>=t||u<=e?s.push(l):(c<e&&s.push(l.slice(0,e-c,n)),i&&(s.push(i),i=void 0),u>t&&s.push(l.slice(t-c,l.size,n)))}return s}function yl(r,e){let{$anchor:t,$head:n}=r.selection,i=e>0?t.max(n):t.min(n),s=i.parent.inlineContent?i.depth?r.doc.resolve(e>0?i.after():i.before()):null:i;return s&&G.findFrom(s,e)}function gr(r,e){return r.dispatch(r.state.tr.setSelection(e).scrollIntoView()),!0}function Dd(r,e,t){let n=r.state.selection;if(n instanceof $)if(t.indexOf("s")>-1){let{$head:i}=n,s=i.textOffset?null:e<0?i.nodeBefore:i.nodeAfter;if(!s||s.isText||!s.isLeaf)return!1;let o=r.state.doc.resolve(i.pos+s.nodeSize*(e<0?-1:1));return gr(r,new $(n.$anchor,o))}else if(n.empty){if(r.endOfTextblock(e>0?"forward":"backward")){let i=yl(r.state,e);return i&&i instanceof U?gr(r,i):!1}else if(!pt||t.indexOf("m")<0){let i=n.$head,s=i.textOffset?null:e<0?i.nodeBefore:i.nodeAfter,o;if(!s||s.isText)return!1;let a=e<0?i.pos-s.nodeSize:i.pos;return s.isAtom||(o=r.docView.descAt(a))&&!o.contentDOM?U.isSelectable(s)?gr(r,new U(e<0?r.state.doc.resolve(i.pos-s.nodeSize):i)):gr(r,new $(r.state.doc.resolve(e<0?a:a+s.nodeSize))):!1}}else return!1;else{if(n instanceof U&&n.node.isInline)return gr(r,new $(e>0?n.$to:n.$from));{let i=yl(r.state,e);return i?gr(r,i):!1}}}function fi(r,e){let t=r.pmViewDesc;return t?t.size==0&&(e<0||r.nextSibling||r.nodeName!="BR"):J(r)&&r.contentEditable=="false"}function xn(r,e){return e<0?s2(r):o2(r)}function s2(r){let e=r.domSel.readRange(),t=e.focusNode,n=e.focusOffset;if(!t)return;let i,s,o=!1;for(Ct&&J(t)&&n<$e(t)&&fi(t.childNodes[n],-1)&&(o=!0);;)if(n>0){if(!J(t))break;let a=t.childNodes[n-1];if(fi(a,-1))i=t,s=--n;else if(Ne(a))t=a,n=t.nodeValue.length;else break}else{if(mh(t))break;{let a=t.previousSibling;for(;a&&fi(a,-1);)i=t.parentNode,s=Ke(a),a=a.previousSibling;if(a)t=a,n=$e(t);else{if(t=t.parentNode,t==r.dom)break;n=0}}}o?vl(r,t,n):i&&vl(r,i,s)}function o2(r){let e=r.domSel.readRange(),t=e.focusNode,n=e.focusOffset;if(!t)return;let i=$e(t),s,o;for(;;)if(n<i){if(!J(t))break;let a=t.childNodes[n];if(fi(a,1))s=t,o=++n;else break}else{if(mh(t))break;{let a=t.nextSibling;for(;a&&fi(a,1);)s=a.parentNode,o=Ke(a)+1,a=a.nextSibling;if(a)t=a,n=0,i=$e(t);else{if(t=t.parentNode,t==r.dom)break;n=i=0}}}s&&vl(r,s,o)}function mh(r){for(let e=r;e;e=e.parentNode){let t=e.pmViewDesc;if(t)return t.node?t.node.isBlock:!1}return!1}function vl(r,e,t){if(!Ne(e)){let o,a;(a=Nl(e,t))?(e=a,t=0):(o=El(e,t))&&(e=o,t=o.nodeValue.length)}let n=r.domSelection(),i=r.domSel.readRange();if(!n)return;Is(i)?n.collapse(e,t):n.extend&&(n.collapse(i.anchorNode,i.anchorOffset),n.extend(e,t)),r.domSel.ignore();let{state:s}=r;setTimeout(()=>{r.state==s&&r.domSel.sync()},50)}function Id(r,e){let t=r.state.doc.resolve(e);if(!(Ze||ih)&&t.parent.inlineContent){let s=r.coordsAtPos(e);if(e>t.start()){let o=r.coordsAtPos(e-1),a=(o.top+o.bottom)/2;if(a>s.top&&a<s.bottom&&Math.abs(o.left-s.left)>1)return o.left<s.left?"ltr":"rtl"}if(e<t.end()){let o=r.coordsAtPos(e+1),a=(o.top+o.bottom)/2;if(a>s.top&&a<s.bottom&&Math.abs(o.left-s.left)>1)return o.left>s.left?"ltr":"rtl"}}let n=r.dom;for(let s=t.depth;s>0;s--)if(t.node(s).isBlock){n=r.nodeDOM(t.before(s))||n;break}return getComputedStyle(n).direction=="rtl"?"rtl":"ltr"}function zd(r,e,t){let n=r.state.selection;if(n instanceof $&&!n.empty||t.indexOf("s")>-1||pt&&t.indexOf("m")>-1)return!1;let{$from:i,$to:s}=n;if(!i.parent.inlineContent||r.endOfTextblock(e<0?"up":"down")){let o=yl(r.state,e);if(o&&o instanceof U)return gr(r,o)}if(!i.parent.inlineContent){let o=e<0?i:s,a=n instanceof Ye?G.near(o,e):G.findFrom(o,e);return a?gr(r,a):!1}return!1}function Ld(r,e){if(!(r.state.selection instanceof $))return!0;let{$head:t,$anchor:n,empty:i}=r.state.selection;if(!t.sameParent(n))return!0;if(!i)return!1;if(r.endOfTextblock(e>0?"forward":"backward"))return!0;let s=!t.textOffset&&(e<0?t.nodeBefore:t.nodeAfter);if(s&&!s.isText){let o=r.state.tr;return e<0?o.delete(t.pos-s.nodeSize,t.pos):o.delete(t.pos,t.pos+s.nodeSize),r.dispatch(o),!0}return!1}function Bd(r,e,t){r.domObserver.stopped(()=>e.contentEditable=t)}function a2(r){if(!Fe||r.state.selection.$head.parentOffset>0)return!1;let{focusNode:e,focusOffset:t}=r.domSel.readRange();if(e&&J(e)&&t==0&&e.firstChild&&J(e.firstChild)&&e.firstChild.contentEditable=="false"){let n=e.firstChild;Bd(r,n,"true"),setTimeout(()=>Bd(r,n,"false"),20)}return!1}function l2(r){let e="";return r.ctrlKey&&(e+="c"),r.metaKey&&(e+="m"),r.altKey&&(e+="a"),r.shiftKey&&(e+="s"),e}function c2(r,e){let t=e.keyCode,n=l2(e);if(t==8||pt&&t==72&&n=="c")return Ld(r,-1)||xn(r,-1);if(t==46&&!e.shiftKey||pt&&t==68&&n=="c")return Ld(r,1)||xn(r,1);if(t==13||t==27)return!0;if(t==37||pt&&t==66&&n=="c"){let i=t==37?Id(r,r.state.selection.from)=="ltr"?-1:1:-1;return Dd(r,i,n)||xn(r,i)}else if(t==39||pt&&t==70&&n=="c"){let i=t==39?Id(r,r.state.selection.from)=="ltr"?1:-1:1;return Dd(r,i,n)||xn(r,i)}else{if(t==38||pt&&t==80&&n=="c")return zd(r,-1,n)||xn(r,-1);if(t==40||pt&&t==78&&n=="c")return a2(r)||zd(r,1,n)||xn(r,1);if(n==(pt?"m":"c")&&(t==66||t==73||t==89||t==90))return!0}return!1}function Dl(r,e){r.someProp("transformCopied",f=>{e=f(e,r)});let t=[],{content:n,openStart:i,openEnd:s}=e;for(;i>1&&s>1&&n.childCount==1&&n.firstChild.childCount==1;){i--,s--;let f=n.firstChild;t.push(f.type.name,f.attrs!=f.type.defaultAttrs?f.attrs:null),n=f.content}let o=r.someProp("clipboardSerializer")||Jt.fromSchema(r.state.schema),a=xh(),l=a.createElement("div");l.appendChild(o.serializeFragment(n,{document:a}));let c=l.firstChild,u,d=0;for(;c&&J(c)&&(u=xl[c.nodeName.toLowerCase()]);){for(let f=u.length-1;f>=0;f--){let g=a.createElement(u[f]);for(;l.firstChild;)g.appendChild(l.firstChild);l.appendChild(g),d++}c=l.firstChild}c&&J(c)&&c.setAttribute("data-pm-slice",`${i} ${s}${d?` -${d}`:""} ${JSON.stringify(t)}`);let h=r.someProp("clipboardTextSerializer",f=>f(e,r))||e.content.textBetween(0,e.content.size,`

`);return{dom:l,text:h,slice:e}}function gh(r,e,t,n,i){let s=i.parent.type.spec.code,o,a;if(!t&&!e)return null;let l=!!e&&(n||s||!t);if(l){if(r.someProp("transformPastedText",h=>{e=h(e,s||n,r)}),s)return a=new B(E.from(r.state.schema.text(e.replace(/\r\n?/g,`
`))),0,0),r.someProp("transformPasted",h=>{a=h(a,r,!0)}),a;let d=r.someProp("clipboardTextParser",h=>h(e,i,n,r));if(d)a=d;else{let h=i.marks(),{schema:f}=r.state,g=Jt.fromSchema(f);o=document.createElement("div"),e.split(/(?:\r\n?|\n)+/).forEach(y=>{let b=o.appendChild(document.createElement("p"));y&&b.appendChild(g.serializeNode(f.text(y,h)))})}}else r.someProp("transformPastedHTML",d=>{t=d(t,r)}),o=f2(t),zs&&p2(o);let c=o&&o.querySelector("[data-pm-slice]"),u=c&&/^(\d+) (\d+)(?: -(\d+))? (.*)/.exec(c.getAttribute("data-pm-slice")||"");if(u&&u[3])for(let d=+u[3];d>0;d--){let h=o.firstChild;for(;h&&!J(h);)h=h.nextSibling;if(!h)break;o=h}if(a||(a=(r.someProp("clipboardParser")||r.someProp("domParser")||Gt.fromSchema(r.state.schema)).parseSlice(o,{preserveWhitespace:!!(l||u),context:i,ruleFromNode(h){return h.nodeName=="BR"&&!h.nextSibling&&h.parentNode&&!u2.test(h.parentNode.nodeName)?{ignore:!0}:null}})),u)a=m2(Pd(a,+u[1],+u[2]),u[4]);else if(a=B.maxOpen(d2(a.content,i),!0),a.openStart||a.openEnd){let d=0,h=0;for(let f=a.content.firstChild;d<a.openStart&&!f.type.spec.isolating;d++,f=f.firstChild);for(let f=a.content.lastChild;h<a.openEnd&&!f.type.spec.isolating;h++,f=f.lastChild);a=Pd(a,d,h)}return r.someProp("transformPasted",d=>{a=d(a,r,n)}),a}var u2=/^(a|abbr|acronym|b|cite|code|del|em|i|ins|kbd|label|output|q|ruby|s|samp|span|strong|sub|sup|time|u|tt|var)$/i;function d2(r,e){if(r.childCount<2)return r;for(let t=e.depth;t>=0;t--){let i=e.node(t).contentMatchAt(e.index(t)),s,o=[];if(r.forEach(a=>{if(!o)return;let l=i.findWrapping(a.type),c;if(!l)return o=null;if(c=o.length&&s.length&&vh(l,s,a,o[o.length-1],0))o[o.length-1]=c;else{o.length&&(o[o.length-1]=bh(o[o.length-1],s.length));let u=yh(a,l);o.push(u),i=i.matchType(u.type),s=l}}),o)return E.from(o)}return r}function yh(r,e,t=0){for(let n=e.length-1;n>=t;n--)r=e[n].create(null,E.from(r));return r}function vh(r,e,t,n,i){if(i<r.length&&i<e.length&&r[i]==e[i]){let s=vh(r,e,t,n.lastChild,i+1);if(s)return n.copy(n.content.replaceChild(n.childCount-1,s));if(n.contentMatchAt(n.childCount).matchType(i==r.length-1?t.type:r[i+1]))return n.copy(n.content.append(E.from(yh(t,r,i+1))))}}function bh(r,e){if(e==0)return r;let t=r.content.replaceChild(r.childCount-1,bh(r.lastChild,e-1)),n=r.contentMatchAt(r.childCount).fillBefore(E.empty,!0);return r.copy(t.append(n))}function bl(r,e,t,n,i,s){let o=e<0?r.firstChild:r.lastChild,a=o.content;return r.childCount>1&&(s=0),i<n-1&&(a=bl(a,e,t,n,i+1,s)),i>=t&&(a=e<0?o.contentMatchAt(0).fillBefore(a,s<=i).append(a):a.append(o.contentMatchAt(o.childCount).fillBefore(E.empty,!0))),r.replaceChild(e<0?0:r.childCount-1,o.copy(a))}function Pd(r,e,t){return e<r.openStart&&(r=new B(bl(r.content,-1,e,r.openStart,0,r.openEnd),e,r.openEnd)),t<r.openEnd&&(r=new B(bl(r.content,1,t,r.openEnd,0,0),r.openStart,t)),r}var xl={thead:["table"],tbody:["table"],tfoot:["table"],caption:["table"],colgroup:["table"],col:["table","colgroup"],tr:["table","tbody"],td:["table","tbody","tr"],th:["table","tbody","tr"]};function xh(){return document.implementation.createHTMLDocument("title")}var ui=null;function h2(r){let e=window.trustedTypes;if(!e)return r;if(!ui){if(ui=e.defaultPolicy)try{return ui.createHTML(r)}catch{}ui=e.createPolicy("ProseMirrorClipboard",{createHTML:t=>t})}return ui.createHTML(r)}function f2(r){let e=/^(\s*<meta [^>]*>)*/.exec(r);e&&(r=r.slice(e[0].length));let t=xh(),n=t.body,i=/<([a-z][^>\s]+)/i.exec(r),s=i&&i[1].toLowerCase(),o=s&&Object.prototype.hasOwnProperty.call(xl,s)&&xl[s];if(o&&(r=o.map(a=>"<"+a+">").join("")+r+o.map(a=>"</"+a+">").reverse().join("")),n.innerHTML=h2(r),o)for(let a=0;a<o.length;a++)n=n.querySelector(o[a])||n;for(let a=0;a<t.styleSheets.length;a++){let l=t.styleSheets[a];for(let c=0;c<l.rules.length;c++){let u=l.rules[c];if(u instanceof CSSStyleRule){let d=n.querySelectorAll(u.selectorText);for(let h=0;h<d.length;h++)d[h].style.cssText+=u.style.cssText}}}return n}function p2(r){let e=r.querySelectorAll(Ze?"span:not([class]):not([style])":"span.Apple-converted-space");for(let t=0;t<e.length;t++){let n=e[t];n.childNodes.length==1&&n.textContent==" "&&n.parentNode&&n.parentNode.replaceChild(r.ownerDocument.createTextNode(" "),n)}}function m2(r,e){if(!r.size)return r;let t=r.content.firstChild.type.schema,n;try{n=JSON.parse(e)}catch{return r}let{content:i,openStart:s,openEnd:o}=r;for(let a=n.length-2;a>=0;a-=2){let l=t.nodes[n[a]];if(!l||l.hasRequiredAttrs()||!l.createAndFill(null,i))break;try{i=E.from(l.create(n[a+1],i))}catch{break}s++,o++}return new B(i,s,o)}var ot=class r{constructor(e,t,n,i){this.anchorNode=e,this.anchorOffset=t,this.focusNode=n,this.focusOffset=i}static from(e){return e instanceof r?e:new r(e.anchorNode,e.anchorOffset,e.focusNode,e.focusOffset)}eq(e){return e.anchorNode==this.anchorNode&&e.anchorOffset==this.anchorOffset&&e.focusNode==this.focusNode&&e.focusOffset==this.focusOffset}};ot.null=new ot(null,0,null,0);var wl=class{constructor(e){this.view=e,this.range=ot.null,this.active=!1,this.synced=!1,this.suppress=!1,this.currentDocument=null,this.onSelectionChange=this.onSelectionChange.bind(this)}ensureListener(){let e=this.view.dom.ownerDocument;e!=this.currentDocument&&(this.currentDocument&&this.currentDocument.removeEventListener("selectionchange",this.onSelectionChange),this.currentDocument=e,e.addEventListener("selectionchange",this.onSelectionChange))}destroy(){this.currentDocument&&(this.currentDocument.removeEventListener("selectionchange",this.onSelectionChange),this.currentDocument=null),this.active=!1,this.range=ot.null}suppressChanges(){this.suppress=!0,setTimeout(()=>this.suppress=!1,50)}onSelectionChange(){if(this.suppress&&this.view.hasFocus())return this.sync();this.read()&&this.view.domObserver.flush(!1)}readRange(){let{view:e}=this,t=e.dom.isConnected!==!1&&e.domSelection();return t?Fe&&e.root.nodeType===11&&Lg(e.dom.ownerDocument)==e.dom?ot.from(g2(e,t)||t):ot.from(t):ot.null}read(){this.ensureListener();let e=Mh(this.view);return e?this.range.eq(e)&&this.active&&this.synced?!1:(this.active=!0,this.range=e,this.synced=!1,!0):(this.active=!1,this.range=ot.null,!1)}sync(e=!1){let{view:t}=this;t.docView&&(this.ensureListener(),t.domObserver.stopped(()=>{w2(t,t.state.selection);let n=t.state.selection;if(t.input.mouseSelecting||kh(t)){let{desc:i,start:s}=Sh(t.docView,n.from,n.to,0);t.cursorWrapper?x2(t):i instanceof Ts&&i.spec.setSelection?i.spec.setSelection(n.anchor-s,n.head-s,t.root):y2(t,e,i,s),this.synced=this.active=!0}n.visible==t.dom.classList.contains("ProseMirror-hideselection")&&(n.visible?t.dom.classList.remove("ProseMirror-hideselection"):(t.dom.classList.add("ProseMirror-hideselection"),b2(t))),this.range=this.readRange()}))}ignore(e=this.readRange()){this.range=ot.from(e),this.synced=!0}deactivate(){this.range=ot.null,this.active=this.synced=!1}};function wh(r,e){if(!e.getComposedRanges)return null;let t=e.getComposedRanges(Pg<19?r.root:{shadowRoots:[r.root]});return t.length?t[0]:null}function g2(r,e){let t=wh(r,e);if(t)return $d(r,t);let n;function i(s){s.preventDefault(),s.stopImmediatePropagation(),n=s.getTargetRanges()[0]}return r.dom.addEventListener("beforeinput",i,!0),document.execCommand("indent"),r.dom.removeEventListener("beforeinput",i,!0),n?$d(r,n):null}function $d(r,e){let t=e.startContainer,n=e.startOffset,i=e.endContainer,s=e.endOffset,o=r.domAtPos(r.state.selection.anchor);return di(o.node,o.offset,i,s)&&([t,n,i,s]=[i,s,t,n]),new ot(t,n,i,s)}function Il(r,e,t=null){let n=r.state.doc;if(!e.focusNode)return null;let i=r.docView.nearestDesc(e.focusNode),s=i&&i.size==0,o=r.docView.posFromDOM(e.focusNode,e.focusOffset,1);if(o<0)return null;let a=n.resolve(o),l,c;if(Is(e)){for(l=o;i&&!i.node;)i=i.parent;if(i&&i.node.isAtom&&U.isSelectable(i.node)&&i.parent&&!(i.node.isInline&&Ig(e.focusNode,e.focusOffset,i.dom))){let d=i.posBefore;c=new U(o==d?a:n.resolve(d))}else if(Ct&&t=="key"&&o>r.state.selection.to&&J(e.focusNode)&&e.focusOffset==e.focusNode.childNodes.length&&i&&i.posAtStart>r.state.selection.to)for(let d=e.focusNode;;d=d.parentNode){if(getComputedStyle(d).overflow!="visible"){c=G.findFrom(n.resolve(i.posAtStart),1);break}if(d==i.dom||d.nextSibling||!d.parentNode||!J(d.parentNode))break}}else{if(e instanceof r.dom.ownerDocument.defaultView.Selection&&e.rangeCount>1){let d=o,h=o;for(let f=0;f<e.rangeCount;f++){let g=e.getRangeAt(f);d=Math.min(d,r.docView.posFromDOM(g.startContainer,g.startOffset,1)),h=Math.max(h,r.docView.posFromDOM(g.endContainer,g.endOffset,-1))}if(d<0)return null;[l,o]=h==r.state.selection.anchor?[h,d]:[d,h],a=n.resolve(o)}else l=r.docView.posFromDOM(e.anchorNode,e.anchorOffset,1);if(l<0)return null}let u=n.resolve(l);if(!c){let d=t=="pointer"||r.state.selection.head<a.pos&&!s?1:-1;c=Cn(r,u,a,d)}return c}function kh(r){return r.editable?r.hasFocus():Ch(r,r.domSel.readRange())&&(!document.activeElement||document.activeElement.contains(r.dom))}function y2(r,e,t,n){let i=r.state.selection,{anchor:s,head:o}=i,a,l;Hd&&!(i instanceof $)&&(i.$from.parent.inlineContent||(a=Fd(r,i.from)),!i.empty&&!i.$from.parent.inlineContent&&(l=Fd(r,i.to)));let c=t.domFromPos(s-n,s>n?-1:1),u=o==s?c:t.domFromPos(o-n,o>n?-1:1);v2(s,o,c,u,r,e),Hd&&(a&&qd(a),l&&qd(l))}function Sh(r,e,t,n=0){for(let i=0,s=n;i<r.children.length;i++){let o=r.children[i],a=s+o.size;if(e>s&&t<a)return Sh(o,e,t,s+o.border);s=a}return{desc:r,start:n}}function v2(r,e,t,n,i,s){let o=!1;if((Ct||Fe)&&r==e){let{node:u,offset:d}=t;if(Ne(u)){if(o=!!(d&&u.nodeValue[d-1]==`
`),o&&d==u.nodeValue.length)for(let h=u,f;h;h=h.parentNode){if(f=h.nextSibling){f.nodeName=="BR"&&(t=n={node:f.parentNode,offset:Ke(f)+1});break}let g=h.pmViewDesc;if(g&&g.node&&g.node.isBlock)break}}else{let h=u.childNodes[d-1];o=h&&(h.nodeName=="BR"||h.contentEditable=="false")}}let a=i.domSel.readRange();if(Ct&&a.focusNode&&a.focusNode!=n.node&&J(a.focusNode)){let u=a.focusNode.childNodes[a.focusOffset];u&&u.contentEditable=="false"&&(s=!0)}if(!(s||o&&Fe)&&di(t.node,t.offset,a.anchorNode,a.anchorOffset)&&di(n.node,n.offset,a.focusNode,a.focusOffset))return;let l=i.domSelection(),c=i.input.mouseSelecting;if(c&&c.affinity&&r==e&&c.pos==r){let{affinity:u}=c,{node:d,offset:h}=n,f,g=0;if(Ne(d)&&(u>0?h<$e(d):h>0)?(f=d,g=h+u):(f=(u>0?Nl:El)(d,h),f&&(g=u>0?1:f.nodeValue.length-1)),f){l.collapse(f,g),l.modify("move",u>0?"backward":"forward","lineboundary");let{focusNode:y,focusOffset:b}=l;if(Fe&&i.root.nodeType==11){let w=wh(i,l);w&&(y=w.startContainer,b=w.startOffset)}if(di(d,h,y,b))return}}rh(l,{focusNode:n.node,focusOffset:n.offset,anchorNode:t.node,anchorOffset:t.offset})}var Hd=Fe||Ze&&nh<63;function Fd(r,e){let{node:t,offset:n}=r.docView.domFromPos(e,0),i=n<t.childNodes.length?t.childNodes[n]:null,s=n?t.childNodes[n-1]:null;if(Fe&&i&&i.contentEditable=="false")return al(i);if((!i||i.contentEditable=="false")&&(!s||s.contentEditable=="false")){if(i)return al(i);if(s)return al(s)}}function al(r){return r.contentEditable="true",Fe&&r.draggable&&(r.draggable=!1,r.wasDraggable=!0),r}function qd(r){r.contentEditable="false",r.wasDraggable&&(r.draggable=!0,r.wasDraggable=null)}function b2(r){let e=r.dom.ownerDocument;e.removeEventListener("selectionchange",r.input.hideSelectionGuard);let t=r.domSel.readRange(),n=t.anchorNode,i=t.anchorOffset;e.addEventListener("selectionchange",r.input.hideSelectionGuard=()=>{(t.anchorNode!=n||t.anchorOffset!=i)&&(e.removeEventListener("selectionchange",r.input.hideSelectionGuard),setTimeout(()=>{(!kh(r)||r.state.selection.visible)&&r.dom.classList.remove("ProseMirror-hideselection")},20))})}function x2(r){let e=r.domSelection();if(!e)return;let t=r.cursorWrapper.dom;t.nodeName=="IMG"?e.collapse(t.parentNode,Ke(t)+1):e.collapse(t,0)}function w2(r,e){if(e instanceof U){let t=r.docView.descAt(e.from);t!=r.lastSelectedViewDesc&&(jd(r),t&&t.selectNode(),r.lastSelectedViewDesc=t)}else jd(r)}function jd(r){r.lastSelectedViewDesc&&(r.lastSelectedViewDesc.parent&&r.lastSelectedViewDesc.deselectNode(),r.lastSelectedViewDesc=void 0)}function Cn(r,e,t,n){let i=r.someProp("createSelectionBetween",s=>s(r,e,t))||$.between(e,t,n);return r.someProp("adjustSelectionFromDOM",s=>{i=s(r,i)}),i}function Mh(r){if(r.editable&&!r.hasFocus())return null;let e=r.domSel.readRange();return e&&Ch(r,e)?e:null}function Ch(r,e){if(!e.anchorNode)return!1;try{return Sn(r.dom,e.anchorNode)&&(r.editable||Sn(r.dom,e.focusNode))}catch{return!1}}var qe={},Qe={},k2={touchstart:!0,touchmove:!0,touchend:!0,touchcancel:!0},kl=class{constructor(){this.shiftKey=!1,this.mouseDown=null,this.lastKeyCode=null,this.lastKeyCodeTime=0,this.lastKeyDispatched=!1,this.lastSelectionOrigin=null,this.lastSelectionTime=0,this.lastIOSEnter=0,this.lastIOSEnterFallbackTimeout=-1,this.lastFocus=0,this.lastTouch=0,this.activeTouch=null,this.lastChromeDelete=0,this.composing=!1,this.compositionNode=null,this.composingTimeout=-1,this.compositionNodes=[],this.compositionEndedAt=0,this.compositionID=1,this.mouseSelecting=null,this.badSafariComposition=!1,this.compositionPendingChanges=0,this.domChangeCount=0,this.eventHandlers=Object.create(null),this.hideSelectionGuard=null}};function S2(r){for(let e in qe){let t=qe[e];r.dom.addEventListener(e,r.input.eventHandlers[e]=n=>{if(!C2(r,n))return;let{type:i}=n;Fe&&(i=="keydown"||i=="keypress")&&n.key=="Enter"&&r.input.compositionEndedAt>Date.now()-200||(r.input.composing&&(n.type=="keydown"||n.type=="beforeinput")&&n.isComposing===!1&&Eh(r,!0),!zl(r,n)&&(r.editable||!(n.type in Qe))&&t(r,n))},k2[e]?{passive:!0}:void 0)}Fe&&r.dom.addEventListener("input",()=>null),Sl(r)}function Ls(r,e){r.input.lastSelectionOrigin=e,r.input.lastSelectionTime=Date.now()}function M2(r){r.input.mouseDown&&r.input.mouseDown.done(),r.domObserver.stop();for(let e in r.input.eventHandlers)r.dom.removeEventListener(e,r.input.eventHandlers[e]);clearTimeout(r.input.composingTimeout),clearTimeout(r.input.lastIOSEnterFallbackTimeout)}function Sl(r){r.someProp("handleDOMEvents",e=>{for(let t in e)r.input.eventHandlers[t]||r.dom.addEventListener(t,r.input.eventHandlers[t]=n=>zl(r,n))})}function zl(r,e){return r.someProp("handleDOMEvents",t=>{let n=t[e.type];return n?n(r,e)||e.defaultPrevented:!1})}function C2(r,e){if(!e.bubbles)return!0;if(e.defaultPrevented)return!1;for(let t=e.target;t!=r.dom;t=t.parentNode)if(!t||t.nodeType==11||t.pmViewDesc&&t.pmViewDesc.stopEvent(e))return!1;return!0}function A2(r,e){!zl(r,e)&&qe[e.type]&&(r.editable||!(e.type in Qe))&&qe[e.type](r,e)}function yr(r,e){let{input:t}=r;return t.lastKeyDispatched||r.composing?!1:(t.lastKeyDispatched=!0,typeof e=="string"&&(e=zg(e=="Backspace"?8:13,e)),r.someProp("handleKeyDown",n=>n(r,e)))}Qe.keydown=(r,e)=>{let t=e;if(r.input.shiftKey=t.keyCode==16||t.shiftKey,r.input.lastKeyCode=t.keyCode,r.input.lastKeyCodeTime=Date.now(),r.input.lastKeyDispatched=!1,!(Zt&&Ze&&t.keyCode==13)){if(Mn&&t.keyCode==13&&!t.ctrlKey&&!t.altKey&&!t.metaKey){let n=Date.now();r.input.lastIOSEnter=n,r.input.lastIOSEnterFallbackTimeout=setTimeout(()=>{r.input.lastIOSEnter==n&&(yr(r,"Enter"),r.input.lastIOSEnter=0)},200);return}t.keyCode!=229&&r.domObserver.forceFlush(!0),yr(r,t)||c2(r,t)?t.preventDefault():Ls(r,"key")}};Qe.keyup=(r,e)=>{e.keyCode==16&&(r.input.shiftKey=!1)};Qe.keypress=(r,e)=>{let t=e;if(!t.charCode||t.ctrlKey&&!t.altKey||pt&&t.metaKey)return;if(r.someProp("handleKeyPress",i=>i(r,t))){t.preventDefault();return}let n=r.state.selection;if(!(n instanceof $)||!n.$from.sameParent(n.$to)){let i=String.fromCharCode(t.charCode),s=()=>r.state.tr.insertText(i).scrollIntoView();!/[\r\n]/.test(i)&&!r.someProp("handleTextInput",o=>o(r,n.$from.pos,n.$to.pos,i,s))&&r.dispatch(s()),t.preventDefault()}};function yi(r){return{left:r.clientX,top:r.clientY}}function T2(r){if(r.touches.length!=1)return null;let e=r.touches[0];return{left:e.clientX,top:e.clientY}}function Ll(r,e,t,n,i){if(n==-1)return!1;let s=r.state.doc.resolve(n);for(let o=s.depth+1;o>0;o--)if(r.someProp(e,a=>o>s.depth?a(r,t,s.nodeAfter,s.before(o),i,!0):a(r,t,s.node(o),s.before(o),i,!1)))return!0;return!1}function Ah(r,e,t){if(r.focused||r.focus(),r.state.selection.eq(e))return;let n=r.state.tr.setSelection(e);n.setMeta("pointer",!0),r.dispatch(n)}function E2(r,e){if(e==-1)return!1;let t=r.state.doc.resolve(e),n=t.nodeAfter;return n&&n.isAtom&&U.isSelectable(n)?(Ah(r,new U(t)),!0):!1}function N2(r,e){if(e==-1)return!1;let t=r.state.selection,n,i;t instanceof U&&(n=t.node);let s=r.state.doc.resolve(e);for(let o=s.depth+1;o>0;o--){let a=o>s.depth?s.nodeAfter:s.node(o);if(U.isSelectable(a)){n&&t.$from.depth>0&&o>=t.$from.depth&&s.before(t.$from.depth+1)==t.$from.pos?i=s.before(t.$from.depth):i=s.before(o);break}}return i!=null?(Ah(r,U.create(r.state.doc,i)),!0):!1}function Th(r,e,t,n,i){return Ll(r,"handleClickOn",e,t,n)||r.someProp("handleClick",s=>s(r,e,n))||(i?N2(r,t):E2(r,t))}function O2(r,e,t,n){return Ll(r,"handleDoubleClickOn",e,t,n)||r.someProp("handleDoubleClick",i=>i(r,e,n))}function R2(r,e,t,n){return Ll(r,"handleTripleClickOn",e,t,n)||r.someProp("handleTripleClick",i=>i(r,e,n))}function Vd(r,e,t){if(e==-1)return r.inlineContent?$.create(r,0,r.content.size):null;let n=r.resolve(e);for(let i=n.depth+1;i>0;i--){let s=i>n.depth?n.nodeAfter:n.node(i),o=n.before(i);if(s.inlineContent)return $.create(r,o+1,o+1+s.content.size);if(t&&U.isSelectable(s))return U.create(r,o)}return null}var Ml=/[\w_\u00a1-\uffff]+/g;try{Ml=new RegExp("[\\p{L}\\p{N}_]+","gu")}catch{}function Wd(r,e){let t=r.resolve(e),n=t.node();if(!n.inlineContent)return null;let i="",s=e,o=e;for(let y=t.indexAfter(),b=!1;y>0;y--){let w=n.child(y-1);if(!w.text)break;let C=s==e?e-t.posAtIndex(y-1):w.text.length,A=C;for(;A>0;A--)if(/\S/.test(w.text[A-1]))b=!0;else if(b)break;if(i=w.text.slice(A,C)+i,s-=C-A,A||s<e-50)break}for(let y=t.index(),b=!1;y<n.childCount;y++){let w=n.child(y);if(!w.text)break;let C=o==e?e-t.posAtIndex(y):0,A=C;for(;A<w.text.length;A++)if(/\S/.test(w.text[A]))b=!0;else if(b)break;if(i+=w.text.slice(C,A),o+=A-C,A<w.text.length||o>e+50)break}let a=s,l=o;if(Intl.Segmenter){for(let y of new Intl.Segmenter(void 0,{granularity:"word"}).segment(i))if(y.isWordLike){let b=y.index+s,w=b+y.segment.length;if(w<e)a=w;else if(b>e){l=b;break}else return $.create(r,b,w)}}else{Ml.lastIndex=0;for(let y;y=Ml.exec(i);){let b=y.index+s,w=b+y[0].length;if(w<e)a=w;else if(b>e){l=b;break}else return $.create(r,b,w)}}let c=i.slice(a-s,e-s),u=i.slice(e-s,l-s),d=/\S*$/.exec(c)[0].length,h=/^\S*/.exec(u)[0].length;if(d||h)return $.create(r,e-d,e+h);let f=/\s*$/.exec(c)[0].length,g=/^\s*/.exec(u)[0].length;return $.create(r,e-f,e+g)}var D2=pt?"metaKey":"ctrlKey";qe.mousedown=(r,e)=>{let t=e,n=Date.now(),i=yi(t);if(r.input.shiftKey=t.shiftKey,Xr(r),r.input.lastTouch>n-300){let l=r.input.activeTouch;if(r.input.activeTouch=null,l&&l.start>n-400&&Math.max(Math.abs(l.left-i.left),Math.abs(l.top-i.top))<10){let c=r.posAtCoords(i);c!=null&&Th(r,c.pos,c.inside,t,!1)&&t.preventDefault()}return}let o=(typeof t.detail=="number"?t.detail:1)>=3?"tripleClick":t.detail==2?"doubleClick":"singleClick";r.input.mouseDown&&r.input.mouseDown.done();let a=r.posAtCoords(i);if(a)if(t.button==0){if(!r.hasFocus()){ah(r.dom);let c=r.root.activeElement;c&&!c.contains(r.dom)&&c.blur()}(r.input.mouseDown=new Cl(r,a,t,o)).mightDrag||t.preventDefault()}else Ls(r,"pointer")};var Cl=class{constructor(e,t,n,i){var s;this.view=e,this.startPos=t,this.event=n,this.type=i,this.didMove=!1,this.lastPos=-1,this.anchorRange=null,this.startDoc=e.state.doc,this.selectNode=!!n[D2],this.extend=n.shiftKey,this.anchorDoc=this.startDoc;let o=Ud(e);if(this.extend){let a=e.state.selection;this.anchorRange=a instanceof U?{from:a.from,to:a.to}:{from:a.anchor,to:a.anchor};let l=a instanceof U?e.nodeDOM(a.from).getBoundingClientRect():e.coordsAtPos(a.anchor);this.anchorOffset={x:(l.left+l.right)/2-o.x,y:(l.top+l.bottom)/2-o.y}}else this.anchorOffset={x:n.clientX-o.x,y:n.clientY-o.y};if(i=="singleClick"){let{selection:a}=e.state,l,c,u=!1;if(a instanceof U&&a.from<=t.pos&&a.to>=t.pos)c=a.from,l=a.node,u=!0;else if(t.inside>-1)l=e.state.doc.nodeAt(t.inside),c=t.inside;else{let d=e.state.doc.resolve(t.pos);l=d.parent,c=d.depth?d.before():-1}if(u||c>-1&&l.type.spec.draggable&&l.type.spec.selectable!==!1){let d=(s=e.docView.descAt(c))===null||s===void 0?void 0:s.nodeDOM;this.mightDrag={node:l,elt:d,pos:c,addAttr:!1},d&&!d.draggable&&(this.mightDrag.addAttr=!0,e.domObserver.stopped(()=>d.draggable=!0))}else this.mightDrag=I2(e,n)}else this.mightDrag=!1;e.root.addEventListener("mouseup",this.up=this.up.bind(this)),e.root.addEventListener("mousemove",this.move=this.move.bind(this)),this.mightDrag||this.select(this.startPos)}done(){this.view.root.removeEventListener("mouseup",this.up),this.view.root.removeEventListener("mousemove",this.move),this.view.input.mouseDown==this&&(this.view.input.mouseDown=null),typeof this.mightDrag=="object"&&this.mightDrag.addAttr&&this.view.domObserver.stopped(()=>this.mightDrag.elt.removeAttribute("draggable"))}maybeRunHandler(e,t){return!!(this.type=="singleClick"?Th:this.type=="doubleClick"?O2:R2)(this.view,e.pos,e.inside,t,this.selectNode)}up(e){if(this.done(),!this.view.dom.contains(e.target))return;let t=this.startPos;if(this.view.state.doc!=this.startDoc&&(t=this.view.posAtCoords(yi(e))),!t)return;let n=!1;this.didMove||(n=this.maybeRunHandler(t,e)),!n&&this.lastPos<0&&this.select(t),e.preventDefault()}move(e){if(e.buttons==0){this.done();return}if(!this.didMove&&(Math.abs(this.event.x-e.clientX)>8||Math.abs(this.event.y-e.clientY)>8)&&(this.didMove=!0,this.mightDrag=!1),!this.mightDrag){let t=this.view.posAtCoords(yi(e));t&&this.select(t)}e.preventDefault()}select(e){if(e.pos==this.lastPos)return;let t=this.lastPos<0;t||(this.didMove=!0),this.lastPos=e.pos;let{view:n}=this,{doc:i}=n.state,s=this.type=="singleClick"?Kd(n,i,e):this.type=="doubleClick"?Wd(i,e.pos):Vd(i,e.inside,t);s&&(t&&!this.extend?this.anchorRange=s:(!t||this.extend)&&(i.eq(this.anchorDoc)||this.restoreAnchor(),this.anchorRange&&this.anchorRange.from<s.from?s=Cn(n,i.resolve(this.anchorRange.from),i.resolve(s.to)):this.anchorRange&&this.anchorRange.to>s.to&&(s=Cn(n,i.resolve(this.anchorRange.to),i.resolve(s.from)))),(t||!s.eq(n.state.selection))&&(n.input.mouseSelecting=e,n.dispatch(n.state.tr.setSelection(s).setMeta("pointer",!0).scrollIntoView()),n.input.mouseSelecting=null))}restoreAnchor(){let e=this.anchorRange;if(!e)return;let t=this.anchorDoc,n=this.view.state.doc,i=t.content.findDiffStart(n.content),s;if(!(i!=null&&i>=e.to))if((s=t.content.findDiffEnd(n.content))&&s.a<=e.from){let o=n.content.size-t.content.size;this.anchorRange={from:e.from+o,to:e.to+o}}else{let o=Ud(this.view),a=this.view.posAtCoords({left:this.anchorOffset.x+o.x,top:this.anchorOffset.y+o.y});a?this.anchorRange=this.type=="singleClick"?Kd(this.view,n,a):this.type=="doubleClick"?Wd(n,a.pos):Vd(n,a.inside,!1):this.anchorRange=null}this.anchorDoc=n}};function Ud(r){let e=r.dom.getBoundingClientRect();return{x:e.left-r.dom.scrollLeft,y:e.top-r.dom.scrollTop}}function Kd(r,e,t){if(t.inside>-1){let i=e.nodeAt(t.inside);if(i.isAtom&&U.isSelectable(i))return U.create(e,t.inside)}let n=e.resolve(t.pos);return Cn(r,n,n,t.affinity)}function I2(r,e){let{selection:t}=r.state;if(t.empty)return!1;let n=r.domSelection();if(!n||n.rangeCount==0)return!0;let i=n.getRangeAt(0).getClientRects();for(let s=0;s<i.length;s++){let o=i[s];if(o.left<=e.clientX&&o.right>=e.clientX&&o.top<=e.clientY&&o.bottom>=e.clientY)return!0}return!1}qe.touchstart=(r,e)=>{r.input.lastTouch=Date.now(),Xr(r),Ls(r,"pointer");let t=T2(e);t&&(r.input.activeTouch=Object.assign({start:Date.now()},t))};qe.touchmove=r=>{r.input.lastTouch=Date.now(),Ls(r,"pointer")};qe.touchend=r=>{r.input.lastTouch=Date.now()};qe.touchcancel=r=>{r.input.lastTouch=Date.now(),r.input.activeTouch=null};qe.contextmenu=r=>Xr(r);var z2=Zt?5e3:-1;Qe.compositionstart=Qe.compositionupdate=r=>{if(!r.composing){r.domObserver.flush();let{state:e}=r,t=e.selection.$to;if(e.selection instanceof $&&e.selection.empty&&(e.storedMarks||!t.textOffset&&t.parentOffset&&t.nodeBefore.marks.some(n=>n.type.spec.inclusive===!1)||Ze&&ih&&L2(r)))r.markCursor=r.state.storedMarks||t.marks(),Xr(r,!0),r.markCursor=null;else if(Xr(r,!e.selection.empty),Ct&&r.domSel.active&&e.selection.empty&&t.parentOffset&&!t.textOffset&&t.nodeBefore.marks.length)for(let{focusNode:n,focusOffset:i}=r.domSel.range;n&&J(n)&&i!=0;){let s=i<0?n.lastChild:n.childNodes[i-1];if(!s)break;if(Ne(s)){let o=r.domSelection();o&&o.collapse(s,s.nodeValue.length);break}else n=s,i=-1}r.input.composing=!0}Nh(r,z2)};function L2(r){let{focusNode:e,focusOffset:t}=r.domSel.range;if(!e||!J(e)||t>=e.childNodes.length)return!1;let n=e.childNodes[t];return J(n)&&n.contentEditable=="false"}Qe.compositionend=(r,e)=>{r.composing&&Eh(r)};function Eh(r,e=!1){r.input.composing=!1,r.input.compositionEndedAt=Date.now(),r.input.compositionPendingChanges=r.domObserver.pendingRecords().length?r.input.compositionID:0,r.input.compositionNode=null,r.input.badSafariComposition?r.domObserver.forceFlush():r.input.compositionPendingChanges&&Promise.resolve().then(()=>r.domObserver.flush()),r.input.compositionID++,e?Xr(r):Nh(r,20)}function Nh(r,e){clearTimeout(r.input.composingTimeout),e>-1&&(r.input.composingTimeout=setTimeout(()=>Xr(r),e))}function Oh(r){r.composing&&(r.input.composing=!1,r.input.compositionEndedAt=Date.now());for(let e;e=r.input.compositionNodes.pop();)e.markParentDamage()}function B2(r){let e=r.domSel.range;if(!r.domSel.active||!e.focusNode)return null;let t=El(e.focusNode,e.focusOffset),n=Nl(e.focusNode,e.focusOffset);if(t&&n&&t!=n){let i=n.pmViewDesc,s=r.domObserver.lastChangedTextNode;if(t==s||n==s)return s;if(!i||!i.isText(n.nodeValue))return n;if(r.input.compositionNode==n){let o=t.pmViewDesc;if(!(!o||!o.isText(t.nodeValue)))return n}}return t||n}function Xr(r,e=!1){if(!(Zt&&r.domObserver.flushingSoon>=0)&&(r.domObserver.forceFlush(),Oh(r),e||r.docView&&r.docView.damage)){let t=Il(r,r.domSel.readRange()),n=r.state.selection;t&&!t.eq(n)?r.dispatch(r.state.tr.setSelection(t)):(r.markCursor||e)&&!n.$from.node(n.$from.sharedDepth(n.to)).inlineContent?r.dispatch(r.state.tr.deleteSelection()):r.updateState(r.state)}}function P2(r,e){if(!r.dom.parentNode)return;let t=r.dom.parentNode.appendChild(document.createElement("div"));t.appendChild(e),t.style.cssText="position: fixed; left: -10000px; top: 10px";let n=getSelection(),i=document.createRange();i.selectNodeContents(e),r.dom.blur(),n.removeAllRanges(),n.addRange(i),setTimeout(()=>{t.parentNode&&t.parentNode.removeChild(t),r.focus()},50)}var vi=Mn&&$g<604;qe.copy=Qe.cut=(r,e)=>{let t=e,n=r.state.selection,i=t.type=="cut";if(n.empty)return;let s=vi?null:t.clipboardData,o=n.content(),{dom:a,text:l}=Dl(r,o);s?(t.preventDefault(),s.clearData(),s.setData("text/html",a.innerHTML),s.setData("text/plain",l)):P2(r,a),i&&r.dispatch(r.state.tr.deleteSelection().scrollIntoView().setMeta("uiEvent","cut"))};function $2(r){return r.openStart==0&&r.openEnd==0&&r.content.childCount==1?r.content.firstChild:null}function H2(r,e){if(!r.dom.parentNode)return;let t=r.input.shiftKey||r.state.selection.$from.parent.type.spec.code,n=r.dom.parentNode.appendChild(document.createElement(t?"textarea":"div"));t||(n.contentEditable="true"),n.style.cssText="position: fixed; left: -10000px; top: 10px",n.focus();let i=r.input.shiftKey&&r.input.lastKeyCode!=45;setTimeout(()=>{r.focus(),n.parentNode&&n.parentNode.removeChild(n),t?bi(r,n.value,null,i,e):bi(r,n.textContent,n.innerHTML,i,e)},50)}function bi(r,e,t,n,i){let s=gh(r,e,t,n,r.state.selection.$from);if(r.someProp("handlePaste",l=>l(r,i,s||B.empty)))return!0;if(!s)return!1;let o=$2(s),a=o?r.state.tr.replaceSelectionWith(o,n):r.state.tr.replaceSelection(s);return r.dispatch(a.scrollIntoView().setMeta("paste",!0).setMeta("uiEvent","paste")),!0}function Rh(r){let e=r.getData("text/plain")||r.getData("Text");if(e)return e;let t=r.getData("text/uri-list");return t?t.replace(/\r?\n/g," "):""}Qe.paste=(r,e)=>{let t=e;if(r.composing&&!Zt)return;let n=vi?null:t.clipboardData,i=r.input.shiftKey&&r.input.lastKeyCode!=45;n&&bi(r,Rh(n),n.getData("text/html"),i,t)?t.preventDefault():H2(r,t)};var Ns=class{constructor(e,t,n){this.slice=e,this.move=t,this.node=n}},F2=pt?"altKey":"ctrlKey";function Dh(r,e){let t;return r.someProp("dragCopies",n=>{t=t||n(e)}),t!=null?!t:!e[F2]}qe.dragstart=(r,e)=>{let t=e,n=r.input.mouseDown;if(n&&n.done(),!t.dataTransfer)return;let i=r.state.selection,s=i.empty?null:r.posAtCoords(yi(t)),o;if(!(s&&s.pos>=i.from&&s.pos<=(i instanceof U?i.to-1:i.to))){if(n&&typeof n.mightDrag=="object")o=U.create(r.state.doc,n.mightDrag.pos);else if(t.target&&J(t.target)){let d=r.docView.nearestDesc(t.target,!0);d&&d.node.type.spec.draggable&&d!=r.docView&&(o=U.create(r.state.doc,d.posBefore))}}let a=(o||r.state.selection).content(),{dom:l,text:c,slice:u}=Dl(r,a);(!t.dataTransfer.files.length||!Ze||nh>120)&&t.dataTransfer.clearData(),t.dataTransfer.setData(vi?"Text":"text/html",l.innerHTML),t.dataTransfer.effectAllowed="copyMove",vi||t.dataTransfer.setData("text/plain",c),r.dragging=new Ns(u,Dh(r,t),o)};qe.dragend=r=>{let e=r.dragging;window.setTimeout(()=>{r.dragging==e&&(r.dragging=null)},50)};Qe.dragover=Qe.dragenter=(r,e)=>e.preventDefault();Qe.drop=(r,e)=>{try{q2(r,e,r.dragging)}finally{r.dragging=null}};function q2(r,e,t){if(!e.dataTransfer)return;let n=r.posAtCoords(yi(e));if(!n)return;let i=r.state.doc.resolve(n.pos),s=t&&t.slice;s?r.someProp("transformPasted",f=>{s=f(s,r,!1)}):s=gh(r,Rh(e.dataTransfer),vi?null:e.dataTransfer.getData("text/html"),!1,i);let o=!!(t&&Dh(r,e));if(r.someProp("handleDrop",f=>f(r,e,s||B.empty,o))){e.preventDefault();return}if(!s)return;e.preventDefault();let a=s?bs(r.state.doc,i.pos,s):i.pos;a==null&&(a=i.pos);let l=r.state.tr;if(o){let{node:f}=t;f?f.replace(l):l.deleteSelection()}let c=l.mapping.map(a),u=s.openStart==0&&s.openEnd==0&&s.content.childCount==1,d=l.doc;if(u?l.replaceRangeWith(c,c,s.content.firstChild):l.replaceRange(c,c,s),l.doc.eq(d))return;let h=l.doc.resolve(c);if(u&&U.isSelectable(s.content.firstChild)&&h.nodeAfter&&h.nodeAfter.sameMarkup(s.content.firstChild))l.setSelection(new U(h));else{let f=l.mapping.map(a);l.mapping.maps[l.mapping.maps.length-1].forEach((g,y,b,w)=>f=w),l.setSelection(Cn(r,h,l.doc.resolve(f)))}r.focus(),r.dispatch(l.setMeta("uiEvent","drop"))}qe.focus=r=>{if(r.input.lastFocus=Date.now(),!r.focused&&(r.domObserver.stopped(()=>r.dom.classList.add("ProseMirror-focused")),r.focused=!0,r.domSel.read(),!r.domSel.synced)){let e=r.domSel.range;setTimeout(()=>{let t=r.domSel.readRange();t&&e.eq(t)&&r.domSel.sync()},20)}};qe.blur=(r,e)=>{let t=e;r.focused&&(r.domObserver.stopped(()=>r.dom.classList.remove("ProseMirror-focused")),t.relatedTarget&&r.dom.contains(t.relatedTarget)&&r.domSel.deactivate(),r.focused=!1)};qe.beforeinput=(r,e)=>{if(Zt&&e.inputType=="deleteContentBackward"){r.domObserver.flushSoon();let{domChangeCount:n}=r.input;setTimeout(()=>{if(r.input.domChangeCount!=n||r.domObserver.pendingRecords().length||(r.dom.blur(),r.focus(),yr(r,"Backspace")))return;let{$cursor:i}=r.state.selection;i&&i.pos>0&&r.dispatch(r.state.tr.delete(i.pos-1,i.pos).scrollIntoView())},50)}};for(let r in Qe)qe[r]=Qe[r];function xi(r,e){if(r==e)return!0;for(let t in r)if(r[t]!==e[t])return!1;for(let t in e)if(!(t in r))return!1;return!0}var wi=class{constructor(e){this.frag=e,this.index=0,this.off=0}nodeAt(e){for(;this.off<=e&&this.index<this.frag.childCount;){let t=this.frag.child(this.index);if(this.off==e)return t;this.off+=t.nodeSize,this.index++}return null}},Os=class r{constructor(e,t){this.toDOM=e,this.spec=t||An,this.side=this.spec.side||0}map(e,t,n,i){let{pos:s,deleted:o}=e.mapResult(t.from+i,this.side<0?-1:1);return o?null:new ze(s-n,s-n,this)}valid(){return!0}eq(e){return this==e||e instanceof r&&(this.spec.key&&this.spec.key==e.spec.key||this.toDOM==e.toDOM&&xi(this.spec,e.spec))}destroy(e){this.spec.destroy&&this.spec.destroy(e)}},Gr=class r{constructor(e,t){this.attrs=e,this.spec=t||An}map(e,t,n,i){let s=e.map(t.from+i,this.spec.inclusiveStart?-1:1)-n,o=e.map(t.to+i,this.spec.inclusiveEnd?1:-1)-n;return s>=o?null:new ze(s,o,this)}valid(e,t){return t.from<t.to}eq(e){return this==e||e instanceof r&&xi(this.attrs,e.attrs)&&xi(this.spec,e.spec)}static is(e){return e.type instanceof r}destroy(){}},Al=class r{constructor(e,t){this.attrs=e,this.spec=t||An}map(e,t,n,i){let s=e.mapResult(t.from+i,1);if(s.deleted)return null;let o=e.mapResult(t.to+i,-1);return o.deleted||o.pos<=s.pos?null:new ze(s.pos-n,o.pos-n,this)}valid(e,t,n){let i=n.nodeAt(t.from);return!!i&&!i.isText&&t.from+i.nodeSize==t.to}eq(e){return this==e||e instanceof r&&xi(this.attrs,e.attrs)&&xi(this.spec,e.spec)}destroy(){}},ze=class r{constructor(e,t,n){this.from=e,this.to=t,this.type=n}copy(e,t){return new r(e,t,this.type)}eq(e,t=0){return this.type.eq(e.type)&&this.from+t==e.from&&this.to+t==e.to}map(e,t,n){return this.type.map(e,this,t,n)}static widget(e,t,n){return new r(e,e,new Os(t,n))}static inline(e,t,n,i){return new r(e,t,new Gr(n,i))}static node(e,t,n,i){return new r(e,t,new Al(n,i))}get spec(){return this.type.spec}get inline(){return this.type instanceof Gr}get widget(){return this.type instanceof Os}},wn=[],An={},se=class r{constructor(e,t){this.local=e.length?e:wn,this.children=t.length?t:wn}static create(e,t){return t.length?Ds(t,e,0,An):Ue}find(e,t,n){let i=[];return this.findInner(e??0,t??1e9,i,0,n),i}findInner(e,t,n,i,s){for(let o=0;o<this.local.length;o++){let a=this.local[o];if(a.from>t)break;a.to>=e&&(!s||s(a.spec))&&n.push(a.copy(a.from+i,a.to+i))}for(let o=0;o<this.children.length&&!(this.children[o]>=t);o+=3)if(this.children[o+1]>e){let a=this.children[o]+1;this.children[o+2].findInner(e-a,t-a,n,i+a,s)}}map(e,t,n){var i;if(this==Ue||e.maps.length==0)return this;let s=St.empty;for(let o=e.from;o<e.to;o++)s=s.compose(e.maps[o]);return this.mapInner(t,0,0,{mapping:e,composed:s,onRemove:(i=n?.onRemove)!==null&&i!==void 0?i:(()=>{})})}mapInner(e,t,n,i){let s;if(this.local.length){let o=new wi(e.content);for(let a=0;a<this.local.length;a++){let l=this.local[a].map(i.mapping,t,n);l&&l.type.valid(e,l,o)?(s||(s=[])).push(l):i.onRemove&&i.onRemove(this.local[a].spec)}}return this.children.length?j2(this.children,s||[],e,t,n,i):s?new r(s.sort(vr),wn):Ue}add(e,t){return t.length?this==Ue?r.create(e,t):this.addInner(e,t,0):this}addInner(e,t,n){let i,s=0;e.forEach((a,l)=>{let c=l+n,u;if(u=zh(t,a,c)){for(i||(i=this.children.slice());s<i.length&&i[s]<l;)s+=3;i[s]==l?i[s+2]=i[s+2].addInner(a,u,c+1):i.splice(s,0,l,l+a.nodeSize,Ds(u,a,c+1,An)),s+=3}});let o=Ih(s?Lh(t):t,-n).sort(vr);if(o.length){let a=new wi(e.content);for(let l=0;l<o.length;l++)o[l].type.valid(e,o[l],a)||o.splice(l--,1)}return new r(o.length?this.local.concat(o).sort(vr):this.local,i||this.children)}remove(e){return e.length==0||this==Ue?this:this.removeInner(e,0)}removeInner(e,t){let n=this.children,i=this.local;for(let s=0;s<n.length;s+=3){let o,a=n[s]+t,l=n[s+1]+t;for(let u=0,d;u<e.length;u++)(d=e[u])&&d.from>a&&d.to<l&&(e[u]=null,(o||(o=[])).push(d));if(!o)continue;n==this.children&&(n=this.children.slice());let c=n[s+2].removeInner(o,a+1);c!=Ue?n[s+2]=c:(n.splice(s,3),s-=3)}if(i.length){for(let s=0,o;s<e.length;s++)if(o=e[s])for(let a=0;a<i.length;a++)i[a].eq(o,t)&&(i==this.local&&(i=this.local.slice()),i.splice(a--,1))}return n==this.children&&i==this.local?this:i.length||n.length?new r(i,n):Ue}forChild(e,t){if(this==Ue)return this;if(t.isLeaf)return r.empty;let n,i,s=0,o=this.children.length/3;for(;s<o;){let c=s+o>>>1,u=c*3,d=this.children[u];if(d<e)s=c+1;else if(d>e)o=c;else{n=this.children[u+2];break}}let a=e+1,l=a+t.content.size;for(let c=0;c<this.local.length;c++){let u=this.local[c];if(u.from<l&&u.to>a&&u.type instanceof Gr){let d=Math.max(a,u.from)-a,h=Math.min(l,u.to)-a;d<h&&(i||(i=[])).push(u.copy(d,h))}}if(i){let c=new r(i.sort(vr),wn);return n?new Rs([c,n]):c}return n||Ue}eq(e){if(this==e)return!0;if(!(e instanceof r)||this.local.length!=e.local.length||this.children.length!=e.children.length)return!1;for(let t=0;t<this.local.length;t++)if(!this.local[t].eq(e.local[t]))return!1;for(let t=0;t<this.children.length;t+=3)if(this.children[t]!=e.children[t]||this.children[t+1]!=e.children[t+1]||!this.children[t+2].eq(e.children[t+2]))return!1;return!0}locals(e){return Bl(this.localsInner(e))}localsInner(e){if(this==Ue)return wn;if(e.inlineContent||!this.local.some(Gr.is))return this.local;let t=[];for(let n=0;n<this.local.length;n++)this.local[n].type instanceof Gr||t.push(this.local[n]);return t}forEachSet(e){e(this)}};se.empty=new se([],[]);se.removeOverlap=Bl;var Ue=se.empty,Rs=class r{constructor(e){this.members=e}map(e,t){let n=this.members.map(i=>i.map(e,t,An));return r.from(n)}forChild(e,t){if(t.isLeaf)return se.empty;let n=[];for(let i=0;i<this.members.length;i++){let s=this.members[i].forChild(e,t);s!=Ue&&(s instanceof r?n=n.concat(s.members):n.push(s))}return r.from(n)}eq(e){if(!(e instanceof r)||e.members.length!=this.members.length)return!1;for(let t=0;t<this.members.length;t++)if(!this.members[t].eq(e.members[t]))return!1;return!0}locals(e){let t,n=!0;for(let i=0;i<this.members.length;i++){let s=this.members[i].localsInner(e);if(s.length)if(!t)t=s;else{n&&(t=t.slice(),n=!1);for(let o=0;o<s.length;o++)t.push(s[o])}}return t?Bl(n?t:t.sort(vr)):wn}static from(e){switch(e.length){case 0:return Ue;case 1:return e[0];default:return new r(e.every(t=>t instanceof se)?e:e.reduce((t,n)=>t.concat(n instanceof se?n:n.members),[]))}}forEachSet(e){for(let t=0;t<this.members.length;t++)this.members[t].forEachSet(e)}};function j2(r,e,t,n,i,s){let o=r.slice(),a=s.composed.ranges;for(let c=0;c<o.length;c+=3){let u=o[c],d=o[c+1],h=u+i,f=d+i;for(let g=0;g<a.length;){let y=a[g++],b=a[g++],w=a[g++],C=y+b;if(y>f)break;C>=h?d=Math.min(d,y<=h?-2:-1):y>=i&&w!=b&&(u+=w-b,d>-1&&(d+=w-b))}o[c]=u,o[c+1]=d}let l=!1;for(let c=0;c<o.length;c+=3)if(o[c+1]<0){if(o[c+1]==-2){l=!0,o[c+1]=-1;continue}let u=s.mapping.map(r[c]+i),d=u-n;if(d<0||d>=t.content.size){l=!0;continue}let h=s.mapping.map(r[c+1]+i,-1),f=h-n,{index:g,offset:y}=t.content.findIndex(d),b=t.maybeChild(g);if(b&&y==d&&y+b.nodeSize==f){let w=o[c+2].mapInner(b,u+1,r[c]+i+1,s);w!=Ue?(o[c]=d,o[c+1]=f,o[c+2]=w):(o[c+1]=-2,l=!0)}else l=!0}if(l){let c=V2(o,r,e,n,i,s),u=Ds(c,t,0,s);e=u.local;for(let d=0;d<o.length;d+=3)o[d+1]<0&&(o.splice(d,3),d-=3);for(let d=0,h=0;d<u.children.length;d+=3){let f=u.children[d];for(;h<o.length&&o[h]<f;)h+=3;o.splice(h,0,u.children[d],u.children[d+1],u.children[d+2])}}return new se(e.sort(vr),o)}function Ih(r,e){if(!e||!r.length)return r;let t=[];for(let n=0;n<r.length;n++){let i=r[n];t.push(new ze(i.from+e,i.to+e,i.type))}return t}function V2(r,e,t,n,i,s){function o(a,l){for(let c=0;c<a.local.length;c++){let u=a.local[c].map(s.mapping,n,l);u?t.push(u):s.onRemove&&s.onRemove(a.local[c].spec)}for(let c=0;c<a.children.length;c+=3)o(a.children[c+2],a.children[c]+l+1)}for(let a=0;a<r.length;a+=3)r[a+1]==-1&&o(r[a+2],e[a]+i+1);return t}function zh(r,e,t){if(e.isLeaf)return null;let n=t+e.nodeSize,i=null;for(let s=0,o;s<r.length;s++)(o=r[s])&&o.from>t&&o.to<n&&((i||(i=[])).push(o),r[s]=null);return i}function Lh(r){let e=[];for(let t=0;t<r.length;t++)r[t]!=null&&e.push(r[t]);return e}function Ds(r,e,t,n){let i=[],s=!1;e.forEach((a,l)=>{let c=zh(r,a,l+t);if(c){s=!0;let u=Ds(c,a,t+l+1,n);u!=Ue&&i.push(l,l+a.nodeSize,u)}});let o=Ih(s?Lh(r):r,-t).sort(vr);if(o.length){let a=new wi(e.content);for(let l=0;l<o.length;l++)o[l].type.valid(e,o[l],a)||(n.onRemove&&n.onRemove(o[l].spec),o.splice(l--,1))}return o.length||i.length?new se(o,i):Ue}function vr(r,e){return r.from-e.from||r.to-e.to}function Bl(r){let e=r;for(let t=0;t<e.length-1;t++){let n=e[t];if(n.from!=n.to)for(let i=t+1;i<e.length;i++){let s=e[i];if(s.from==n.from){s.to!=n.to&&(e==r&&(e=r.slice()),e[i]=s.copy(s.from,n.to),Gd(e,i+1,s.copy(n.to,s.to)));continue}else{s.from<n.to&&(e==r&&(e=r.slice()),e[t]=n.copy(n.from,s.from),Gd(e,i,n.copy(s.from,n.to)));break}}}return e}function Gd(r,e,t){for(;e<r.length&&vr(t,r[e])>0;)e++;r.splice(e,0,t)}function ll(r){let e=[];return r.someProp("decorations",t=>{let n=t(r.state);n&&n!=Ue&&e.push(n)}),r.cursorWrapper&&e.push(se.create(r.state.doc,[r.cursorWrapper.deco])),Rs.from(e)}function W2(r,e,t,n){let{node:i,fromOffset:s,toOffset:o,from:a,to:l}=r.docView.parseRange(e,t),c=r.domSel.range,u,d=c.anchorNode;if(d&&Sn(r.dom,d)&&(u=[{node:d,offset:c.anchorOffset}],Is(c)||u.push({node:c.focusNode,offset:c.focusOffset})),Ze&&r.input.lastKeyCode===8)for(let w=o;w>s;w--){let C=i.childNodes[w-1],A=C.pmViewDesc;if(C.nodeName=="BR"&&!A){o=w;break}if(!A||A.size)break}let h=r.state.doc,f=r.someProp("domParser")||Gt.fromSchema(r.state.schema),g=h.resolve(a),y=null,b=f.parse(i,{topNode:g.parent,topMatch:g.parent.contentMatchAt(g.index()),topOpen:!0,from:s,to:o,preserveWhitespace:g.parent.type.whitespace=="pre"?"full":!0,findPositions:u,ruleFromNode:U2(n),context:g});if(u&&u[0].pos!=null){let w=u[0].pos,C=u[1]&&u[1].pos;C==null&&(C=w),y={anchor:w+a,head:C+a}}return{doc:b,sel:y,from:a,to:l}}var U2=r=>e=>{let t=e.pmViewDesc;if(t)return t.parseRule(r);if(e.nodeName=="BR"&&e.parentNode){if(Fe&&/^(ul|ol)$/i.test(e.parentNode.nodeName)){let n=document.createElement("div");return n.appendChild(document.createElement("li")),{skip:n}}else if(e.parentNode.lastChild==e||Fe&&/^(tr|table)$/i.test(e.parentNode.nodeName))return{ignore:!0}}else if(e.nodeName=="IMG"&&e.getAttribute("mark-placeholder"))return{ignore:!0};return null},K2=/^(a|abbr|acronym|b|bd[io]|big|br|button|cite|code|data(list)?|del|dfn|em|i|img|ins|kbd|label|map|mark|meter|output|q|ruby|s|samp|small|span|strong|su[bp]|time|u|tt|var)$/i;function G2(r,e,t,n,i,s){let o=r.input.compositionPendingChanges||(r.composing?r.input.compositionID:0);if(r.input.compositionPendingChanges=0,e<0){let P=r.input.lastSelectionTime>Date.now()-50?r.input.lastSelectionOrigin:null,j=Il(r,r.domSel.range,P);if(j&&!r.state.selection.eq(j)&&r.domSel.active){if(Ze&&Zt&&r.input.lastKeyCode===13&&Date.now()-100<r.input.lastKeyCodeTime&&yr(r,"Enter"))return;let W=r.state.tr.setSelection(j);P=="pointer"?W.setMeta("pointer",!0):P=="key"&&W.scrollIntoView(),o&&W.setMeta("composition",o),r.dispatch(W)}return}let a=r.state.doc.resolve(e),l=a.sharedDepth(t);e=a.before(l+1),t=r.state.doc.resolve(t).after(l+1);let c=r.state.selection,u=W2(r,e,t,s),d=r.state.doc,h=d.slice(u.from,u.to),f,g;r.input.lastKeyCode===8&&Date.now()-100<r.input.lastKeyCodeTime?(f=r.state.selection.to,g="end"):(f=r.state.selection.from,g="start"),r.input.lastKeyCode=null;let y=Y2(h.content,u.doc.content,u.from,f,g);if(y&&r.input.domChangeCount++,(Mn&&r.input.lastIOSEnter>Date.now()-225||Zt)&&s.some(P=>J(P)&&!K2.test(P.nodeName))&&(!y||y.endA>=y.endB)&&yr(r,"Enter")){r.input.lastIOSEnter=0;return}if(!y)if(i&&c instanceof $&&!c.empty&&c.$head.sameParent(c.$anchor)&&!r.composing&&!(u.sel&&u.sel.anchor!=u.sel.head))y={start:c.from,endA:c.to,endB:c.to};else{if(u.sel){let P=Jd(r,r.state.doc,u.sel);if(P&&!P.eq(r.state.selection)){let j=r.state.tr.setSelection(P);o&&j.setMeta("composition",o),r.dispatch(j)}}return}r.state.selection.from<r.state.selection.to&&y.start==y.endB&&r.state.selection instanceof $&&(y.start>r.state.selection.from&&y.start<=r.state.selection.from+2&&r.state.selection.from>=u.from?y.start=r.state.selection.from:y.endA<r.state.selection.to&&y.endA>=r.state.selection.to-2&&r.state.selection.to<=u.to&&(y.endB+=r.state.selection.to-y.endA,y.endA=r.state.selection.to));let b=u.doc.resolveNoCache(y.start-u.from),w=u.doc.resolveNoCache(y.endB-u.from),C=d.resolve(y.start),A=b.sameParent(w)&&b.parent.inlineContent&&C.end()>=y.endA;if((Mn&&r.input.lastIOSEnter>Date.now()-225&&(!A||s.some(P=>P.nodeName=="DIV"||P.nodeName=="P"))||!A&&_2(u.doc,b.pos,w.pos))&&yr(r,"Enter")){r.input.lastIOSEnter=0;return}if(r.state.selection.anchor>y.start&&(A?y.endA>y.start&&y.endB==y.start:X2(d,y.start,y.endA,b,w))&&yr(r,"Backspace")){Zt&&Ze&&r.domSel.suppressChanges();return}Ze&&y.endB==y.start&&(r.input.lastChromeDelete=Date.now()),Zt&&!A&&b.start()!=w.start()&&w.parentOffset==0&&b.depth==w.depth&&u.sel&&u.sel.anchor==u.sel.head&&u.sel.head==y.endA&&(y.endB-=2,w=u.doc.resolveNoCache(y.endB-u.from),setTimeout(()=>yr(r,"Enter"),20));let T=y.start,z=y.endA,q=P=>{let j=P||r.state.tr.replace(T,z,u.doc.slice(y.start-u.from,y.endB-u.from));if(u.sel){let W=Jd(r,j.doc,u.sel);W&&!(Ze&&r.composing&&W.empty&&(y.start!=y.endB||r.input.lastChromeDelete<Date.now()-100)&&(W.head==T||W.head==j.mapping.map(z)-1))&&j.setSelection(W)}return o&&j.setMeta("composition",o),j.scrollIntoView()},V;if(A)if(b.pos==w.pos){let P=q(r.state.tr.delete(T,z)),j=d.resolve(y.start).marksAcross(d.resolve(y.endA));j&&P.ensureMarks(j),r.dispatch(P)}else if(y.endA==y.endB&&(V=J2(b.parent.content.cut(b.parentOffset,w.parentOffset),C.parent.content.cut(C.parentOffset,y.endA-C.start())))){let P=q(r.state.tr);V.type=="add"?P.addMark(T,z,V.mark):P.removeMark(T,z,V.mark),r.dispatch(P)}else if(b.parent.child(b.index()).isText&&b.index()==w.index()-(w.textOffset?0:1)){let P=b.parent.textBetween(b.parentOffset,w.parentOffset),j=()=>q(r.state.tr.insertText(P,T,z));r.someProp("handleTextInput",W=>W(r,T,z,P,j))||r.dispatch(j())}else r.dispatch(q());else r.dispatch(q())}function Jd(r,e,t){return Math.max(t.anchor,t.head)>e.content.size?null:Cn(r,e.resolve(t.anchor),e.resolve(t.head))}function J2(r,e){let t=r.firstChild.marks,n=e.firstChild.marks,i=t,s=n,o,a,l;for(let u=0;u<n.length;u++)i=n[u].removeFromSet(i);for(let u=0;u<t.length;u++)s=t[u].removeFromSet(s);if(i.length==1&&s.length==0)a=i[0],o="add",l=u=>u.mark(a.addToSet(u.marks));else if(i.length==0&&s.length==1)a=s[0],o="remove",l=u=>u.mark(a.removeFromSet(u.marks));else return null;let c=[];for(let u=0;u<e.childCount;u++)c.push(l(e.child(u)));if(E.from(c).eq(r))return{mark:a,type:o}}function X2(r,e,t,n,i){if(t-e<=i.pos-n.pos||cl(n,!0,!1)<i.pos)return!1;let s=r.resolve(e);if(!n.parent.inlineContent){let a=s.nodeAfter;return a!=null&&t==e+a.nodeSize}if(s.parentOffset<s.parent.content.size||!s.parent.isTextblock)return!1;let o=r.resolve(cl(s,!0,!0));return!o.parent.isTextblock||o.pos>t||cl(o,!0,!1)<t?!1:n.parent.content.cut(n.parentOffset).eq(o.parent.content)}function _2(r,e,t){let n=0,i=0;return r.nodesBetween(e,t,(s,o)=>{s.isTextblock&&o>=e&&o<t?n++:(s.isText?/\S/.test(s.text.slice(Math.max(0,e-o),Math.min(s.nodeSize,t-o))):s.isLeaf)&&i++}),i==0&&n==1}function cl(r,e,t){let n=r.depth,i=e?r.end():r.pos;for(;n>0&&(e||r.indexAfter(n)==r.node(n).childCount);)n--,i++,e=!1;if(t){let s=r.node(n).maybeChild(r.indexAfter(n));for(;s&&!s.isLeaf;)s=s.firstChild,i++}return i}function Y2(r,e,t,n,i){let s=r.findDiffStart(e,t),o=t+r.size,a=t+e.size;if(s==null)return null;let{a:l,b:c}=r.findDiffEnd(e,o,a);if(i=="end"){let u=Math.max(0,s-Math.min(l,c));n-=l+u-s}if(l<s&&o<a){let u=n<=s&&n>=l?s-n:0;s-=u,c=s+(c-l),l=s}else if(c<s){let u=n<=s&&n>=c?s-n:0;s-=u,l=s+(l-c),c=s}return{start:s,endA:l,endB:c}}var Z2={childList:!0,characterData:!0,characterDataOldValue:!0,attributes:!0,attributeOldValue:!0,subtree:!0},Tl=class{constructor(e){this.view=e,this.queue=[],this.flushingSoon=-1,this.suppressingSelectionUpdates=!1,this.lastChangedTextNode=null,this.started=!1,this.observer=new window.MutationObserver(t=>{for(let n=0;n<t.length;n++)this.queue.push(t[n]);Fe&&e.composing&&t.some(n=>n.type=="childList"&&n.target.nodeName=="TR")?(e.input.badSafariComposition=!0,this.flushSoon()):this.flush()})}flushSoon(){this.flushingSoon<0&&(this.flushingSoon=window.setTimeout(()=>{this.flushingSoon=-1,this.flush()},20))}forceFlush(e=!1){this.flushingSoon>-1?(window.clearTimeout(this.flushingSoon),this.flushingSoon=-1,this.flush(!0)):e&&this.flush(!0)}start(){this.observer.takeRecords(),this.observer.observe(this.view.dom,Z2),this.started=!0}stop(){let e=this.observer.takeRecords();if(e.length){for(let t=0;t<e.length;t++)this.queue.push(e[t]);window.setTimeout(()=>this.flush(),20)}this.observer.disconnect(),this.started=!1}stopped(e){if(!this.started)return e();this.stop();try{return e()}finally{this.start()}}ignoreSelectionChange(e){if(!e.focusNode)return!0;let t=new Set,n;for(let s=e.focusNode;s;s=kn(s))t.add(s);for(let s=e.anchorNode;s;s=kn(s))if(t.has(s)){n=s;break}let i=n&&this.view.docView.nearestDesc(n);if(i&&i.ignoreMutation({type:"selection",target:Ne(n)?n.parentNode:n}))return this.view.domSel.ignore(e),!0}pendingRecords(){for(let e of this.observer.takeRecords())this.queue.push(e);return this.queue}flush(e=!0){let{view:t}=this;if(!t.docView||this.flushingSoon>-1)return;let n=this.pendingRecords();n.length&&(this.queue=[]),e&&t.domSel.read();let i=!t.domSel.suppress&&!t.domSel.synced&&!!Mh(t)&&!this.ignoreSelectionChange(t.domSel.range),s=-1,o=-1,a=!1,l=[];if(t.editable)for(let u=0;u<n.length;u++){let d=this.registerMutation(n[u],l);d&&(s=s<0?d.from:Math.min(d.from,s),o=o<0?d.to:Math.max(d.to,o),d.typeOver&&(a=!0))}if(l.some(u=>u.nodeName=="BR")&&(t.input.lastKeyCode==8||t.input.lastKeyCode==46||Ze&&(t.composing||t.input.compositionEndedAt>Date.now()-50)&&n.some(u=>u.type=="childList"&&u.removedNodes.length))){for(let u of l)if(u.nodeName=="BR"&&u.parentNode){let d=u.nextSibling;for(;d&&J(d);){if(d.contentEditable=="false"){u.parentNode.removeChild(u);break}d=d.firstChild}}}else if(Ct&&l.length){let u=l.filter(d=>d.nodeName=="BR");if(u.length==2){let[d,h]=u;d.parentNode&&d.parentNode.parentNode==h.parentNode?h.remove():d.remove()}else{let{focusNode:d}=t.domSel.range;for(let h of u){let f=h.parentNode;f&&f.nodeName=="LI"&&(!d||e5(t,d)!=f)&&h.remove()}}}let c=null;s<0&&i&&t.domSel.active&&t.input.lastFocus>Date.now()-200&&t.input.lastTouch<Date.now()-300&&Is(t.domSel.range)&&(c=Il(t,t.domSel.range))&&c.eq(G.near(t.state.doc.resolve(0),1))?(t.input.lastFocus=0,t.domSel.sync(),t.scrollToSelection()):(s>-1||i)&&(s>-1&&Q2(t),t.input.badSafariComposition&&(t.input.badSafariComposition=!1,t5(t,l)),G2(this.view,s,o,i,a,l),t.docView&&t.docView.damage?t.updateState(t.state):i&&t.domSel.sync())}registerMutation(e,t){var n;if(t.indexOf(e.target)>-1)return null;let i;for(let s=e.target;s&&!(i=this.view.docView.getDesc(s));s=s.parentNode);if(e.type=="attributes"&&(i==this.view.docView||e.attributeName=="contenteditable"||e.attributeName=="style"&&!e.oldValue&&!e.target.getAttribute("style"))||!i||i.ignoreMutation(e))return null;if(e.type=="childList"){for(let d=0;d<e.addedNodes.length;d++){let h=e.addedNodes[d];t.push(h),Ne(h)&&(this.lastChangedTextNode=h)}if(i.contentDOM&&i.contentDOM!=i.dom&&!i.contentDOM.contains(e.target))return i.markDamage(4),{from:i.posBefore,to:i.posAfter};let s=e.previousSibling,o=e.nextSibling,a=s&&s.parentNode==e.target?Ke(s)+1:0,l=i.localPosFromDOM(e.target,a,-1),c=o&&o.parentNode==e.target?Ke(o):e.target.childNodes.length,u=i.localPosFromDOM(e.target,c,1);return i.markDamage(!((n=i.contentDOM)===null||n===void 0)&&n.contains(e.target)?2:4),{from:l,to:u}}else return e.type=="attributes"?(i.markDamage(4),{from:i.posAtStart-i.border,to:i.posAtEnd+i.border}):(this.lastChangedTextNode=e.target,i.markDamage(i instanceof mi&&e.target==i.nodeDOM?8:4),{from:i.posAtStart,to:i.posAtEnd,typeOver:e.target.nodeValue==e.oldValue})}},Xd=new WeakMap,_d=!1;function Q2(r){if(!Xd.has(r)&&(Xd.set(r,null),["normal","nowrap","pre-line"].indexOf(getComputedStyle(r.dom).whiteSpace)!==-1)){if(r.requiresGeckoHackNode=Ct,_d)return;console.warn("ProseMirror expects the CSS white-space property to be set, preferably to 'pre-wrap'. It is recommended to load style/prosemirror.css from the prosemirror-view package."),_d=!0}}function e5(r,e){for(let t=e.parentNode;t&&t!=r.dom;t=t.parentNode){let n=r.docView.nearestDesc(t,!0);if(n&&n.node.isBlock)return t}return null}function t5(r,e){var t;let{focusNode:n,focusOffset:i}=r.domSel.range;for(let s of e)if(((t=s.parentNode)===null||t===void 0?void 0:t.nodeName)=="TR"){let o=s.nextSibling;for(;o&&o.nodeName!="TD"&&o.nodeName!="TH";)o=o.nextSibling;if(o){let a=o;for(;;){let l=a.firstChild;if(!l||!J(l)||l.contentEditable=="false"||/^(BR|IMG)$/.test(l.nodeName))break;a=l}a.insertBefore(s,a.firstChild),n==s&&r.domSelection().collapse(s,i)}else s.parentNode.removeChild(s)}}var ki=class{constructor(e,t){this._root=null,this.focused=!1,this.trackWrites=null,this.mounted=!1,this.markCursor=null,this.cursorWrapper=null,this.lastSelectedViewDesc=void 0,this.input=new kl,this.prevDirectPlugins=[],this.pluginViews=[],this.requiresGeckoHackNode=!1,this.dragging=null,this._props=t,this.state=t.state,this.directPlugins=t.plugins||[],this.directPlugins.forEach(th),this.dispatch=this.dispatch.bind(this),this.dom=e&&e.mount||document.createElement("div"),e&&(e.appendChild?e.appendChild(this.dom):typeof e=="function"?e(this.dom):e.mount&&(this.mounted=!0)),this.editable=Qd(this),Zd(this),this.nodeViews=eh(this),this.docView=Od(this.state.doc,Yd(this),ll(this),this.dom,this),this.domObserver=new Tl(this),this.domSel=new wl(this),this.domObserver.start(),this.domSel.read(),S2(this),this.updatePluginViews()}get composing(){return this.input.composing}get props(){if(this._props.state!=this.state){let e=this._props;this._props={};for(let t in e)this._props[t]=e[t];this._props.state=this.state}return this._props}update(e){e.handleDOMEvents!=this._props.handleDOMEvents&&Sl(this);let t=this._props;this._props=e,e.plugins&&(e.plugins.forEach(th),this.directPlugins=e.plugins),this.updateStateInner(e.state,t)}setProps(e){let t={};for(let n in this._props)t[n]=this._props[n];t.state=this.state;for(let n in e)t[n]=e[n];this.update(t)}updateState(e){this.updateStateInner(e,this._props)}updateStateInner(e,t){var n;let i=this.state,s=!1,o=!1;e.storedMarks&&this.composing&&(Oh(this),o=!0),this.state=e;let a=i.plugins!=e.plugins||this._props.plugins!=t.plugins;if(a||this._props.plugins!=t.plugins||this._props.nodeViews!=t.nodeViews){let f=eh(this);n5(f,this.nodeViews)&&(this.nodeViews=f,s=!0)}(a||t.handleDOMEvents!=this._props.handleDOMEvents)&&Sl(this),this.editable=Qd(this),Zd(this);let l=ll(this),c=Yd(this),u=i.plugins!=e.plugins&&!i.doc.eq(e.doc)?"reset":e.scrollToSelection>i.scrollToSelection?"to selection":"preserve",d=s||!this.docView.matchesNode(e.doc,c,l);(d||!e.selection.eq(i.selection)||!this.domSel.synced&&this.domSel.active)&&(o=!0);let h=u=="preserve"&&o&&this.dom.style.overflowAnchor==null&&qg(this);o&&this.domObserver.stopped(()=>{let f=d&&Ze&&!this.composing&&!i.selection.empty&&!e.selection.empty&&r5(i.selection,e.selection);if(d){let g=Ze?this.trackWrites=this.domSel.range.focusNode:null;if(this.composing&&(this.input.compositionNode=B2(this)),s||!this.docView.update(e.doc,c,l,this,-1)){let y=this.docView.outerDeco;this.docView.destroy(),this.docView=Od(e.doc,c,l,this.dom,this,y)}g&&(!this.trackWrites||!this.dom.contains(this.trackWrites))&&(f=!0)}this.domSel.sync(f)}),this.updatePluginViews(i),!((n=this.dragging)===null||n===void 0)&&n.node&&!i.doc.eq(e.doc)&&this.updateDraggedNode(this.dragging,i),u=="reset"?this.dom.scrollTop=0:u=="to selection"?this.scrollToSelection():h&&jg(h)}scrollToSelection(){let e=this.domSel.range.focusNode;if(!(!e||!this.domSel.active)){if(!this.someProp("handleScrollToSelection",t=>t(this)))if(this.state.selection instanceof U){let t=this.docView.domAfterPos(this.state.selection.from);J(t)&&Ad(this,t.getBoundingClientRect(),e)}else Ad(this,this.coordsAtPos(this.state.selection.head,1),e)}}destroyPluginViews(){let e;for(;e=this.pluginViews.pop();)e.destroy&&e.destroy()}updatePluginViews(e){if(!e||e.plugins!=this.state.plugins||this.directPlugins!=this.prevDirectPlugins){this.prevDirectPlugins=this.directPlugins,this.destroyPluginViews();for(let t=0;t<this.directPlugins.length;t++){let n=this.directPlugins[t];n.spec.view&&this.pluginViews.push(n.spec.view(this))}for(let t=0;t<this.state.plugins.length;t++){let n=this.state.plugins[t];n.spec.view&&this.pluginViews.push(n.spec.view(this))}}else for(let t=0;t<this.pluginViews.length;t++){let n=this.pluginViews[t];n.update&&n.update(this,e)}}updateDraggedNode(e,t){let n=e.node,i=-1;if(n.from<this.state.doc.content.size&&this.state.doc.nodeAt(n.from)==n.node)i=n.from;else{let s=n.from+(this.state.doc.content.size-t.doc.content.size);(s>0&&s<this.state.doc.content.size&&this.state.doc.nodeAt(s))==n.node&&(i=s)}this.dragging=new Ns(e.slice,e.move,i<0?void 0:U.create(this.state.doc,i))}someProp(e,t){let n=this._props&&this._props[e],i;if(n!=null&&(i=t?t(n):n))return i;for(let o=0;o<this.directPlugins.length;o++){let a=this.directPlugins[o].props[e];if(a!=null&&(i=t?t(a):a))return i}let s=this.state.plugins;if(s)for(let o=0;o<s.length;o++){let a=s[o].props[e];if(a!=null&&(i=t?t(a):a))return i}}hasFocus(){return this.root.activeElement==this.dom}focus(){this.editable&&ah(this.dom),this.domSel.sync()}get root(){let e=this.dom.isConnected!==!1;e||(this._root=null);let t=this._root;if(t==null&&e){for(let n=this.dom.parentNode;n;n=n.parentNode)if(n.nodeType==9||n.nodeType==11&&n.host)return n.getSelection||(Object.getPrototypeOf(n).getSelection=()=>n.ownerDocument.getSelection()),this._root=n}return t||document}updateRoot(){this._root=null}posAtCoords(e){return Gg(this,e)}coordsAtPos(e,t=1){return dh(this,e,t)}domAtPos(e,t=0){return this.docView.domFromPos(e,t)}nodeDOM(e){let t=this.docView.descAt(e);return t?t.nodeDOM:null}posAtDOM(e,t,n=-1){let i=this.docView.posFromDOM(e,t,n);if(i==null)throw new RangeError("DOM position not inside the editor");return i}endOfTextblock(e,t){return Zg(this,t||this.state,e)}pasteHTML(e,t){return bi(this,"",e,!1,t||new ClipboardEvent("paste"))}pasteText(e,t){return bi(this,e,null,!0,t||new ClipboardEvent("paste"))}serializeForClipboard(e){return Dl(this,e)}destroy(){this.docView&&(M2(this),this.domSel.destroy(),this.destroyPluginViews(),this.mounted?(this.docView.update(this.state.doc,[],ll(this),this,-1),this.dom.textContent=""):this.dom.parentNode&&this.dom.parentNode.removeChild(this.dom),this.docView.destroy(),this.docView=null,Dg())}get isDestroyed(){return this.docView==null}dispatchEvent(e){return A2(this,e)}domSelection(){return this.root.getSelection()}};ki.prototype.dispatch=function(r){let e=this._props.dispatchTransaction;e?e.call(this,r):this.updateState(this.state.apply(r))};function Yd(r){let e=Object.create(null);return e.class="ProseMirror",e.contenteditable=String(r.editable),r.someProp("attributes",t=>{if(typeof t=="function"&&(t=t(r.state)),t)for(let n in t)n=="class"?e.class+=" "+t[n]:n=="style"?e.style=(e.style?e.style+";":"")+t[n]:!e[n]&&n!="contenteditable"&&n!="nodeName"&&(e[n]=String(t[n]))}),e.translate||(e.translate="no"),[ze.node(0,r.state.doc.content.size,e)]}function Zd(r){if(r.markCursor){let e=document.createElement("img");e.className="ProseMirror-separator",e.setAttribute("mark-placeholder","true"),e.setAttribute("alt",""),r.cursorWrapper={dom:e,deco:ze.widget(r.state.selection.from,e,{raw:!0,marks:r.markCursor})}}else r.cursorWrapper=null}function Qd(r){return!r.someProp("editable",e=>e(r.state)===!1)}function r5(r,e){let t=Math.min(r.$anchor.sharedDepth(r.head),e.$anchor.sharedDepth(e.head));return r.$anchor.start(t)!=e.$anchor.start(t)}function eh(r){let e=Object.create(null);function t(n){for(let i in n)Object.prototype.hasOwnProperty.call(e,i)||(e[i]=n[i])}return r.someProp("nodeViews",t),r.someProp("markViews",t),e}function n5(r,e){let t=0,n=0;for(let i in r){if(r[i]!=e[i])return!0;t++}for(let i in e)n++;return t!=n}function th(r){if(r.spec.state||r.spec.filterTransaction||r.spec.appendTransaction)throw new RangeError("Plugins passed directly to the view must not have a state component")}var Qt={8:"Backspace",9:"Tab",10:"Enter",12:"NumLock",13:"Enter",16:"Shift",17:"Control",18:"Alt",20:"CapsLock",27:"Escape",32:" ",33:"PageUp",34:"PageDown",35:"End",36:"Home",37:"ArrowLeft",38:"ArrowUp",39:"ArrowRight",40:"ArrowDown",44:"PrintScreen",45:"Insert",46:"Delete",59:";",61:"=",91:"Meta",92:"Meta",106:"*",107:"+",108:",",109:"-",110:".",111:"/",144:"NumLock",145:"ScrollLock",160:"Shift",161:"Shift",162:"Control",163:"Control",164:"Alt",165:"Alt",173:"-",186:";",187:"=",188:",",189:"-",190:".",191:"/",192:"`",219:"[",220:"\\",221:"]",222:"'"},Ps={48:")",49:"!",50:"@",51:"#",52:"$",53:"%",54:"^",55:"&",56:"*",57:"(",59:":",61:"+",173:"_",186:":",187:"+",188:"<",189:"_",190:">",191:"?",192:"~",219:"{",220:"|",221:"}",222:'"'},i5=typeof navigator<"u"&&/Mac/.test(navigator.platform),s5=typeof navigator<"u"&&/MSIE \d|Trident\/(?:[7-9]|\d{2,})\..*rv:(\d+)/.exec(navigator.userAgent);for(Oe=0;Oe<10;Oe++)Qt[48+Oe]=Qt[96+Oe]=String(Oe);var Oe;for(Oe=1;Oe<=24;Oe++)Qt[Oe+111]="F"+Oe;var Oe;for(Oe=65;Oe<=90;Oe++)Qt[Oe]=String.fromCharCode(Oe+32),Ps[Oe]=String.fromCharCode(Oe);var Oe;for(Bs in Qt)Ps.hasOwnProperty(Bs)||(Ps[Bs]=Qt[Bs]);var Bs;function Bh(r){var e=i5&&r.metaKey&&r.shiftKey&&!r.ctrlKey&&!r.altKey||s5&&r.shiftKey&&r.key&&r.key.length==1||r.key=="Unidentified",t=!e&&r.key||(r.shiftKey?Ps:Qt)[r.keyCode]||r.key||"Unidentified";return t=="Esc"&&(t="Escape"),t=="Del"&&(t="Delete"),t=="Left"&&(t="ArrowLeft"),t=="Up"&&(t="ArrowUp"),t=="Right"&&(t="ArrowRight"),t=="Down"&&(t="ArrowDown"),t}var o5=typeof navigator<"u"&&/Mac|iP(hone|[oa]d)/.test(navigator.platform),a5=typeof navigator<"u"&&/Win/.test(navigator.platform);function l5(r){let e=r.split(/-(?!$)/),t=e[e.length-1];t=="Space"&&(t=" ");let n,i,s,o;for(let a=0;a<e.length-1;a++){let l=e[a];if(/^(cmd|meta|m)$/i.test(l))o=!0;else if(/^a(lt)?$/i.test(l))n=!0;else if(/^(c|ctrl|control)$/i.test(l))i=!0;else if(/^s(hift)?$/i.test(l))s=!0;else if(/^mod$/i.test(l))o5?o=!0:i=!0;else throw new Error("Unrecognized modifier name: "+l)}return n&&(t="Alt-"+t),i&&(t="Ctrl-"+t),o&&(t="Meta-"+t),s&&(t="Shift-"+t),t}function c5(r){let e=Object.create(null);for(let t in r)e[l5(t)]=r[t];return e}function Pl(r,e,t=!0){return e.altKey&&(r="Alt-"+r),e.ctrlKey&&(r="Ctrl-"+r),e.metaKey&&(r="Meta-"+r),t&&e.shiftKey&&(r="Shift-"+r),r}function Ph(r){return new Q({props:{handleKeyDown:Si(r)}})}function Si(r){let e=c5(r);return function(t,n){let i=Bh(n),s,o=e[Pl(i,n)];if(o&&o(t.state,t.dispatch,t))return!0;if(i.length==1&&i!=" "){if(n.shiftKey){let a=e[Pl(i,n,!1)];if(a&&a(t.state,t.dispatch,t))return!0}if((n.altKey||n.metaKey||n.ctrlKey)&&!(a5&&n.ctrlKey&&n.altKey)&&(s=Qt[n.keyCode])&&s!=i){let a=e[Pl(s,n)];if(a&&a(t.state,t.dispatch,t))return!0}}return!1}}var $s=200,je=function(){};je.prototype.append=function(e){return e.length?(e=je.from(e),!this.length&&e||e.length<$s&&this.leafAppend(e)||this.length<$s&&e.leafPrepend(this)||this.appendInner(e)):this};je.prototype.prepend=function(e){return e.length?je.from(e).append(this):this};je.prototype.appendInner=function(e){return new u5(this,e)};je.prototype.slice=function(e,t){return e===void 0&&(e=0),t===void 0&&(t=this.length),e>=t?je.empty:this.sliceInner(Math.max(0,e),Math.min(this.length,t))};je.prototype.get=function(e){if(!(e<0||e>=this.length))return this.getInner(e)};je.prototype.forEach=function(e,t,n){t===void 0&&(t=0),n===void 0&&(n=this.length),t<=n?this.forEachInner(e,t,n,0):this.forEachInvertedInner(e,t,n,0)};je.prototype.map=function(e,t,n){t===void 0&&(t=0),n===void 0&&(n=this.length);var i=[];return this.forEach(function(s,o){return i.push(e(s,o))},t,n),i};je.from=function(e){return e instanceof je?e:e&&e.length?new $h(e):je.empty};var $h=(function(r){function e(n){r.call(this),this.values=n}r&&(e.__proto__=r),e.prototype=Object.create(r&&r.prototype),e.prototype.constructor=e;var t={length:{configurable:!0},depth:{configurable:!0}};return e.prototype.flatten=function(){return this.values},e.prototype.sliceInner=function(i,s){return i==0&&s==this.length?this:new e(this.values.slice(i,s))},e.prototype.getInner=function(i){return this.values[i]},e.prototype.forEachInner=function(i,s,o,a){for(var l=s;l<o;l++)if(i(this.values[l],a+l)===!1)return!1},e.prototype.forEachInvertedInner=function(i,s,o,a){for(var l=s-1;l>=o;l--)if(i(this.values[l],a+l)===!1)return!1},e.prototype.leafAppend=function(i){if(this.length+i.length<=$s)return new e(this.values.concat(i.flatten()))},e.prototype.leafPrepend=function(i){if(this.length+i.length<=$s)return new e(i.flatten().concat(this.values))},t.length.get=function(){return this.values.length},t.depth.get=function(){return 0},Object.defineProperties(e.prototype,t),e})(je);je.empty=new $h([]);var u5=(function(r){function e(t,n){r.call(this),this.left=t,this.right=n,this.length=t.length+n.length,this.depth=Math.max(t.depth,n.depth)+1}return r&&(e.__proto__=r),e.prototype=Object.create(r&&r.prototype),e.prototype.constructor=e,e.prototype.flatten=function(){return this.left.flatten().concat(this.right.flatten())},e.prototype.getInner=function(n){return n<this.left.length?this.left.get(n):this.right.get(n-this.left.length)},e.prototype.forEachInner=function(n,i,s,o){var a=this.left.length;if(i<a&&this.left.forEachInner(n,i,Math.min(s,a),o)===!1||s>a&&this.right.forEachInner(n,Math.max(i-a,0),Math.min(this.length,s)-a,o+a)===!1)return!1},e.prototype.forEachInvertedInner=function(n,i,s,o){var a=this.left.length;if(i>a&&this.right.forEachInvertedInner(n,i-a,Math.max(s,a)-a,o+a)===!1||s<a&&this.left.forEachInvertedInner(n,Math.min(i,a),s,o)===!1)return!1},e.prototype.sliceInner=function(n,i){if(n==0&&i==this.length)return this;var s=this.left.length;return i<=s?this.left.slice(n,i):n>=s?this.right.slice(n-s,i-s):this.left.slice(n,s).append(this.right.slice(0,i-s))},e.prototype.leafAppend=function(n){var i=this.right.leafAppend(n);if(i)return new e(this.left,i)},e.prototype.leafPrepend=function(n){var i=this.left.leafPrepend(n);if(i)return new e(i,this.right)},e.prototype.appendInner=function(n){return this.left.depth>=Math.max(this.right.depth,n.depth)+1?new e(this.left,new e(this.right,n)):new e(this,n)},e})(je),$l=je;var d5=500,_r=class r{constructor(e,t){this.items=e,this.eventCount=t}popEvent(e,t){if(this.eventCount==0)return null;let n=this.items.length;for(;;n--)if(this.items.get(n-1).selection){--n;break}let i,s;t&&(i=this.remapping(n,this.items.length),s=i.maps.length);let o=e.tr,a,l,c=[],u=[];return this.items.forEach((d,h)=>{if(!d.step){i||(i=this.remapping(n,h+1),s=i.maps.length),s--,u.push(d);return}if(i){u.push(new zt(d.map));let f=d.step.map(i.slice(s)),g;f&&o.maybeStep(f).doc&&(g=o.mapping.maps[o.mapping.maps.length-1],c.push(new zt(g,void 0,void 0,c.length+u.length))),s--,g&&i.appendMap(g,s)}else o.maybeStep(d.step);if(d.selection)return a=i?d.selection.map(i.slice(s)):d.selection,l=new r(this.items.slice(0,n).append(u.reverse().concat(c)),this.eventCount-1),!1},this.items.length,0),{remaining:l,transform:o,selection:a}}addTransform(e,t,n,i){let s=[],o=this.eventCount,a=this.items,l=!i&&a.length?a.get(a.length-1):null;for(let u=0;u<e.steps.length;u++){let d=e.steps[u].invert(e.docs[u]),h=new zt(e.mapping.maps[u],d,t),f;(f=l&&l.merge(h))&&(h=f,u?s.pop():a=a.slice(0,a.length-1)),s.push(h),t&&(o++,t=void 0),i||(l=h)}let c=o-n.depth;return c>f5&&(a=h5(a,c),o-=c),new r(a.append(s),o)}remapping(e,t){let n=new ii;return this.items.forEach((i,s)=>{let o=i.mirrorOffset!=null&&s-i.mirrorOffset>=e?n.maps.length-i.mirrorOffset:void 0;n.appendMap(i.map,o)},e,t),n}addMaps(e){return this.eventCount==0?this:new r(this.items.append(e.map(t=>new zt(t))),this.eventCount)}rebased(e,t){if(!this.eventCount)return this;t=Math.min(this.items.length,t);let n=[],i=this.items.length-t,s=e.mapping,o=e.steps.length,a=this.eventCount;this.items.forEach(h=>{h.selection&&a--},i);let l=t;this.items.forEach(h=>{let f=s.getMirror(--l);if(f==null)return;o=Math.min(o,f);let g=s.maps[f];if(h.step){let y=e.steps[f].invert(e.docs[f]),b=h.selection&&h.selection.map(s.slice(l+1,f));b&&a++,n.push(new zt(g,y,b))}else n.push(new zt(g))},i);let c=[];for(let h=t;h<o;h++)c.push(new zt(s.maps[h]));let u=this.items.slice(0,i).append(c).append(n),d=new r(u,a);return d.emptyItemCount()>d5&&(d=d.compress(this.items.length-n.length)),d}emptyItemCount(){let e=0;return this.items.forEach(t=>{t.step||e++}),e}compress(e=this.items.length){let t=this.remapping(0,e),n=t.maps.length,i=[],s=0;return this.items.forEach((o,a)=>{if(a>=e)i.push(o),o.selection&&s++;else if(o.step){let l=o.step.map(t.slice(n)),c=l&&l.getMap();if(n--,c&&t.appendMap(c,n),l){let u=o.selection&&o.selection.map(t.slice(n));u&&s++;let d=new zt(c.invert(),l,u),h,f=i.length-1;(h=i.length&&i[f].merge(d))?i[f]=h:i.push(d)}}else o.map&&n--},this.items.length,0),new r($l.from(i.reverse()),s)}};_r.empty=new _r($l.empty,0);function h5(r,e){let t;return r.forEach((n,i)=>{if(n.selection&&e--==0)return t=i,!1}),r.slice(t)}var zt=class r{constructor(e,t,n,i){this.map=e,this.step=t,this.selection=n,this.mirrorOffset=i}merge(e){if(this.step&&e.step&&!e.selection){let t=e.step.merge(this.step);if(t)return new r(t.getMap().invert(),t,this.selection)}}},At=class{constructor(e,t,n,i,s,o){this.done=e,this.undone=t,this.prevRanges=n,this.prevTime=i,this.prevComposition=s,this.selectionMoved=o}},f5=20;function p5(r,e,t,n){let i=t.getMeta(wr),s;if(i)return i.historyState;t.getMeta(jh)&&(r=new At(r.done,r.undone,null,0,-1,r.selectionMoved));let o=t.getMeta("appendedTransaction");if(t.steps.length==0)return r.selectionMoved||!t.selectionSet?r:new At(r.done,r.undone,r.prevRanges,r.prevTime,r.prevComposition,!0);if(o&&o.getMeta(wr))return o.getMeta(wr).redo?new At(r.done.addTransform(t,void 0,n,Hs(e)),r.undone,Hh(t.mapping.maps),r.prevTime,r.prevComposition,r.selectionMoved):new At(r.done,r.undone.addTransform(t,void 0,n,Hs(e)),null,r.prevTime,r.prevComposition,r.selectionMoved);if(t.getMeta("addToHistory")!==!1&&!(o&&o.getMeta("addToHistory")===!1)){let a=t.getMeta("composition"),l=r.prevTime==0||!o&&r.prevComposition!=a&&(r.prevTime<(t.time||0)-n.newGroupDelay||!m5(t,r.prevRanges)),c=o?Hl(r.prevRanges,t.mapping):Hh(t.mapping.maps),u=r.done.addTransform(t,l?e.selection.getBookmark():void 0,n,Hs(e));return new At(u,_r.empty,c,t.time,a??r.prevComposition,!1)}else return(s=t.getMeta("rebased"))?new At(r.done.rebased(t,s),r.undone.rebased(t,s),Hl(r.prevRanges,t.mapping),r.prevTime,r.prevComposition,r.selectionMoved):new At(r.done.addMaps(t.mapping.maps),r.undone.addMaps(t.mapping.maps),Hl(r.prevRanges,t.mapping),r.prevTime,r.prevComposition,r.selectionMoved)}function m5(r,e){if(!e)return!1;if(!r.docChanged)return!0;let t=!1;return r.mapping.maps[0].forEach((n,i)=>{for(let s=0;s<e.length;s+=2)n<=e[s+1]&&i>=e[s]&&(t=!0)}),t}function Hh(r){let e=[];for(let t=r.length-1;t>=0&&e.length==0;t--)r[t].forEach((n,i,s,o)=>e.push(s,o));return e}function Hl(r,e){if(!r)return null;let t=[];for(let n=0;n<r.length;n+=2){let i=e.map(r[n],1),s=e.map(r[n+1],-1);i<=s&&t.push(i,s)}return t}function g5(r,e){for(let t=0;t<e.steps.length;t++){let n=e.mapping.maps[t],i=-1;if(n.forEach((s,o)=>i=o),i<0){let s=e.steps[t];(s instanceof jr||s instanceof Ot)&&(i=s.to)}if(i>-1)return G.near(r.doc.resolve(i))}return r.selection}function y5(r,e,t){let n=Hs(e),i=wr.get(e).spec.config,s=(t?r.undone:r.done).popEvent(e,n);if(!s)return null;let o=s.selection.resolve(s.transform.doc),a=(t?r.done:r.undone).addTransform(s.transform,(r.selectionMoved?g5(e,s.transform):e.selection).getBookmark(),i,n),l=new At(t?a:s.remaining,t?s.remaining:a,null,0,-1,!0);return s.transform.setSelection(o).setMeta(wr,{redo:t,historyState:l})}var Fl=!1,Fh=null;function Hs(r){let e=r.plugins;if(Fh!=e){Fl=!1,Fh=e;for(let t=0;t<e.length;t++)if(e[t].spec.historyPreserveItems){Fl=!0;break}}return Fl}function qh(r){return r.setMeta(jh,!0)}var wr=new re("history"),jh=new re("closeHistory");function Vh(r={}){return r={depth:r.depth||100,newGroupDelay:r.newGroupDelay||500},new Q({key:wr,state:{init(){return new At(_r.empty,_r.empty,null,0,-1,!1)},apply(e,t,n){return p5(t,n,e,r)}},config:r,props:{handleDOMEvents:{beforeinput(e,t){let n=t.inputType,i=n=="historyUndo"?ql:n=="historyRedo"?jl:null;return!i||!e.editable?!1:(t.preventDefault(),i(e.state,e.dispatch))}}}})}function Fs(r,e){return(t,n)=>{let i=wr.getState(t);if(!i||(r?i.undone:i.done).eventCount==0)return!1;if(n){let s=y5(i,t,r);s&&n(e?s.scrollIntoView():s)}return!0}}var ql=Fs(!1,!0),jl=Fs(!0,!0),Z9=Fs(!1,!1),Q9=Fs(!0,!1);function Wh(r){return r.getMeta(wr)!=null}function Xs(r){let{state:e,transaction:t}=r,{selection:n}=t,{doc:i}=t,{storedMarks:s}=t;return{...e,apply:e.apply.bind(e),applyTransaction:e.applyTransaction.bind(e),plugins:e.plugins,schema:e.schema,reconfigure:e.reconfigure.bind(e),toJSON:e.toJSON.bind(e),get storedMarks(){return s},get selection(){return n},get doc(){return i},get tr(){return n=t.selection,i=t.doc,s=t.storedMarks,t}}}var Rn=class df{constructor(e){this.editor=e.editor,this.rawCommands=this.editor.extensionManager.commands,this.customState=e.state}get hasCustomState(){return!!this.customState}get state(){return this.customState||this.editor.state}get commands(){let{rawCommands:e,editor:t,state:n}=this,{view:i}=t,{tr:s}=n,o=this.buildProps(s);return Object.fromEntries(Object.entries(e).map(([a,l])=>[a,(...u)=>{let d=l(...u)(o);return!s.getMeta("preventDispatch")&&!this.hasCustomState&&i.dispatch(s),d}]))}get chain(){return()=>this.createChain()}get can(){return()=>this.createCan()}createChain(e,t=!0){let{rawCommands:n,editor:i,state:s}=this,{view:o}=i,a=[],l=!!e,c=e||s.tr,u=()=>(!l&&t&&!c.getMeta("preventDispatch")&&!this.hasCustomState&&o.dispatch(c),a.every(h=>h===!0)),d={...Object.fromEntries(Object.entries(n).map(([h,f])=>[h,(...y)=>{let b=this.buildProps(c,t),w=f(...y)(b);return a.push(w),d}])),run:u};return d}static createFakeChain(){let e=new Proxy({},{get:(t,n)=>{if(n!=="then")return n==="run"?()=>!1:()=>e}});return e}createCan(e){let{rawCommands:t,state:n}=this,i=!1,s=e||n.tr,o=this.buildProps(s,i);return{...Object.fromEntries(Object.entries(t).map(([a,l])=>[a,(...c)=>l(...c)({...o,dispatch:void 0})])),chain:()=>this.createChain(s,i)}}static createFallbackCan(){let e=df.createFakeChain();return new Proxy({chain:()=>e},{get:(t,n)=>{if(n!=="then")return n==="chain"?t.chain:()=>!1}})}buildProps(e,t=!0){let{rawCommands:n,editor:i,state:s}=this,{view:o}=i,a={tr:e,editor:i,view:o,state:Xs({state:s,transaction:e}),dispatch:t?()=>{}:void 0,chain:()=>this.createChain(e,t),can:()=>this.createCan(e),get commands(){return Object.fromEntries(Object.entries(n).map(([l,c])=>[l,(...u)=>c(...u)(a)]))}};return a}},v5=()=>({editor:r,view:e})=>(requestAnimationFrame(()=>{if(!r.isDestroyed){var t;e.dom.blur(),(t=window)===null||t===void 0||(t=t.getSelection())===null||t===void 0||t.removeAllRanges()}}),!0),b5=(r=!0)=>({commands:e})=>e.setContent("",{emitUpdate:r}),x5=()=>({tr:r,dispatch:e})=>{let{selection:t}=r,{ranges:n}=t;if(!e)return!0;let i=r.mapping.maps.length;return n.forEach(({$from:s,$to:o})=>{let a=s.pos,l=o.pos,c=r.mapping.slice(i),u=1;r.doc.nodesBetween(c.map(a),c.map(l),(d,h)=>{u=Math.max(u,r.doc.resolve(h).depth+1)});for(let d=0;d<u;d+=1){let h=r.doc,f=r.mapping.maps.length,g=r.mapping.slice(i),y=f,b=r.mapping.slice(f),w=g.map(a),C=g.map(l);if(h.nodesBetween(w,C,(A,T)=>{if(A.type.isText)return;r.mapping.maps.length!==y&&(y=r.mapping.maps.length,b=r.mapping.slice(f));let z=r.doc.resolve(b.map(T)),q=r.doc.resolve(b.map(T+A.nodeSize)),V=z.blockRange(q);if(!V)return;let P=_t(V);if(A.type.isTextblock){let{defaultType:j}=z.parent.contentMatchAt(z.index()),W=r.doc.nodeAt(V.start);j&&W&&!W.hasMarkup(j)&&j.validContent(W.content)&&r.setNodeMarkup(V.start,j)}(P||P===0)&&r.lift(V,P)}),r.doc.eq(h))break}}),!0},w5=r=>e=>r(e),k5=()=>({state:r,dispatch:e})=>el(r,e),S5=(r,e)=>({editor:t,tr:n})=>{let{state:i}=t,s=i.doc.slice(r.from,r.to);n.deleteRange(r.from,r.to);let o=n.mapping.map(e);return n.insert(o,s.content),n.setSelection(new $(n.doc.resolve(Math.max(o-1,0)))),!0},M5=()=>({tr:r,dispatch:e})=>{let{selection:t}=r,n=t.$anchor.node();if(n.content.size>0)return!1;let i=r.selection.$anchor;for(let s=i.depth;s>0;s-=1)if(i.node(s).type===n.type){if(e){let o=i.before(s),a=i.after(s);r.delete(o,a).scrollIntoView()}return!0}return!1};function Re(r,e){if(typeof r=="string"){if(!e.nodes[r])throw Error(`There is no node type named '${r}'. Maybe you forgot to add the extension?`);return e.nodes[r]}return r}var C5=r=>({tr:e,state:t,dispatch:n})=>{let i=Re(r,t.schema),s=e.selection.$anchor;for(let o=s.depth;o>0;o-=1)if(s.node(o).type===i){if(n){let a=s.before(o),l=s.after(o);e.delete(a,l).scrollIntoView()}return!0}return!1},A5=r=>({tr:e,dispatch:t})=>{let{from:n,to:i}=r;return t&&e.delete(n,i),!0},T5=r=>r.content?/^text(\*|\+)/.test(r.content):!1,Uh=(r,e,t)=>{if(!r.parent.isInline||t==="left"&&r.pos>r.start()||t==="right"&&r.pos<r.end())return r.pos;let n=e.nodes[r.parent.type.name].spec;return T5(n)?t==="left"?r.start()-1:r.end()+1:r.pos},E5=(r,e,t)=>({from:Uh(r,t,"left"),to:Uh(e,t,"right")}),N5=()=>({state:r,dispatch:e})=>{if(r.selection.empty)return!1;if(e){let t=r.tr,{ranges:n}=r.selection,i=r.selection instanceof $?r.selection.$from.marksAcross(r.selection.$to):null,s=t.steps.length;n.forEach(o=>{let a=t.mapping.slice(s),l=t.doc.resolve(a.map(o.$from.pos)),c=t.doc.resolve(a.map(o.$to.pos)),{from:u,to:d}=E5(l,c,r.schema);t.deleteRange(u,d)}),t.selection.empty||t.setSelection($.near(t.doc.resolve(t.selection.from))),i&&t.ensureMarks(i),t.scrollIntoView(),e(t)}return!0},O5=()=>({commands:r})=>r.keyboardShortcut("Enter"),R5=()=>({state:r,dispatch:e})=>Qa(r,e);function Jl(r){return Object.prototype.toString.call(r)==="[object RegExp]"}function Gs(r,e,t={strict:!0}){let n=Object.keys(e);return n.length?n.every(i=>t.strict?e[i]===r[i]:Jl(e[i])?e[i].test(r[i]):e[i]===r[i]):!0}function hf(r,e,t={}){return r.find(n=>n.type===e&&Gs(Object.fromEntries(Object.keys(t).map(i=>[i,n.attrs[i]])),t))}function Kh(r,e,t={}){return!!hf(r,e,t)}function Xl(r,e,t){if(!r||!e)return;let n=r.parent.childAfter(r.parentOffset);if((!n.node||!n.node.marks.some(l=>l.type===e))&&(n=r.parent.childBefore(r.parentOffset)),!n.node||!n.node.marks.some(l=>l.type===e))return;if(!t){let l=n.node.marks.find(c=>c.type===e);l&&(t=l.attrs)}if(!hf([...n.node.marks],e,t))return;let i=n.index,s=r.start()+n.offset,o=i+1,a=s+n.node.nodeSize;for(;i>0&&Kh([...r.parent.child(i-1).marks],e,t);)i-=1,s-=r.parent.child(i).nodeSize;for(;o<r.parent.childCount&&Kh([...r.parent.child(o).marks],e,t);)a+=r.parent.child(o).nodeSize,o+=1;return{from:s,to:a}}function er(r,e){if(typeof r=="string"){if(!e.marks[r])throw Error(`There is no mark type named '${r}'. Maybe you forgot to add the extension?`);return e.marks[r]}return r}var D5=(r,e)=>({tr:t,state:n,dispatch:i})=>{let s=er(r,n.schema),{doc:o,selection:a}=t,{$from:l,from:c,to:u}=a;if(i){let d=Xl(l,s,e);if(d&&d.from<=c&&d.to>=u){let h=$.create(o,d.from,d.to);t.setSelection(h)}}return!0},I5=r=>e=>{let t=typeof r=="function"?r(e):r;for(let n=0;n<t.length;n+=1)if(t[n](e))return!0;return!1};function ff(r){return r instanceof $}function Yr(r=0,e=0,t=0){return Math.min(Math.max(r,e),t)}function Vl(r,e=null){if(!e)return null;let t=G.atStart(r),n=G.atEnd(r);if(e==="start"||e===!0)return t;if(e==="end")return n;let i=t.from,s=n.to;return e==="all"?$.create(r,Yr(0,i,s),Yr(r.content.size,i,s)):$.create(r,Yr(e,i,s),Yr(e,i,s))}function Wl(){return["Android"].includes(navigator.platform)||/android/i.test(navigator.userAgent)}function Js(){return["iPad Simulator","iPhone Simulator","iPod Simulator","iPad","iPhone","iPod"].includes(navigator.platform)||navigator.userAgent.includes("Mac")&&"ontouchend"in document}function z5(){return typeof navigator<"u"?/^((?!chrome|android).)*safari/i.test(navigator.userAgent):!1}var L5=(r=null,e={})=>({editor:t,view:n,tr:i,dispatch:s})=>{e={scrollIntoView:!0,...e};let o=()=>{(Js()||Wl())&&n.dom.focus(),z5()&&!Js()&&!Wl()&&n.dom.focus({preventScroll:!0}),requestAnimationFrame(()=>{t.isDestroyed||(n.focus(),e?.scrollIntoView&&t.commands.scrollIntoView())})};try{if(n.hasFocus()&&r===null||r===!1)return!0}catch{return!1}if(s&&r===null&&!ff(t.state.selection))return o(),!0;let a=Vl(i.doc,r)||t.state.selection,l=t.state.selection.eq(a);return s&&(l||i.setSelection(a),l&&i.storedMarks&&i.setStoredMarks(i.storedMarks),o()),!0},B5=(r,e)=>t=>r.every((n,i)=>e(n,{...t,index:i})),P5=(r,e)=>({tr:t,commands:n})=>n.insertContentAt({from:t.selection.from,to:t.selection.to},r,e),pf=r=>{let e=r.childNodes;for(let t=e.length-1;t>=0;t-=1){let n=e[t];n.nodeType===3&&n.nodeValue&&/^(\n\s\s|\n)$/.test(n.nodeValue)?r.removeChild(n):n.nodeType===1&&pf(n)}return r};function qs(r){if(typeof window>"u")throw new Error("[tiptap error]: there is no window object available, so this function cannot be used");let e=`<body>${r}</body>`,t=new window.DOMParser().parseFromString(e,"text/html").body;return pf(t)}function mf(r){return typeof r?.nodesBetween=="function"}function Dn(r,e,t){if(mf(r))return r;let n=typeof r=="object"&&r!==null;t={slice:!0,parseOptions:{},...t};let i=typeof r=="string";if(n)try{if(Array.isArray(r)&&r.length>0)return E.fromArray(r.map(o=>e.nodeFromJSON(o)));let s=e.nodeFromJSON(r);return t.errorOnInvalidContent&&s.check(),s}catch(s){if(t.errorOnInvalidContent)throw new Error("[tiptap error]: Invalid JSON content",{cause:s});return console.warn("[tiptap warn]: Invalid content.","Passed value:",r,"Error:",s),Dn("",e,t)}if(i){if(t.errorOnInvalidContent){let o=!1,a="",l=new qr({topNode:e.spec.topNode,marks:e.spec.marks,nodes:e.spec.nodes.append({__tiptap__private__unknown__catch__all__node:{content:"inline*",group:"block",parseDOM:[{tag:"*",getAttrs:c=>(o=!0,a=typeof c=="string"?c:c.outerHTML,null)}]}})});if(t.slice?Gt.fromSchema(l).parseSlice(qs(r),t.parseOptions):Gt.fromSchema(l).parse(qs(r),t.parseOptions),t.errorOnInvalidContent&&o)throw new Error("[tiptap error]: Invalid HTML content",{cause:new Error(`Invalid element found: ${a}`)})}let s=Gt.fromSchema(e);return t.slice?s.parseSlice(qs(r),t.parseOptions).content:s.parse(qs(r),t.parseOptions)}return Dn("",e,t)}function gf(r){return!("type"in r)}function yf(r,e,t){let n=r.steps.length-1;if(n<e)return;let i=r.steps[n];if(!(i instanceof Te||i instanceof Ee))return;let s=r.mapping.maps[n],o=0;s.forEach((a,l,c,u)=>{o===0&&(o=u)}),r.setSelection(G.near(r.doc.resolve(o),t))}var $5=(r,e,t)=>({tr:n,dispatch:i,editor:s})=>{if(i){t={parseOptions:s.options.parseOptions,updateSelection:!0,applyInputRules:!1,applyPasteRules:!1,...t};let a,l=b=>{s.emit("contentError",{editor:s,error:b,disableCollaboration:()=>{"collaboration"in s.storage&&typeof s.storage.collaboration=="object"&&s.storage.collaboration&&(s.storage.collaboration.isDisabled=!0)}})},c={preserveWhitespace:"full",...t.parseOptions};if(!t.errorOnInvalidContent&&!s.options.enableContentCheck&&s.options.emitContentError)try{Dn(e,s.schema,{parseOptions:c,errorOnInvalidContent:!0})}catch(b){l(b)}try{var o;a=Dn(e,s.schema,{parseOptions:c,errorOnInvalidContent:(o=t.errorOnInvalidContent)!==null&&o!==void 0?o:s.options.enableContentCheck})}catch(b){return l(b),!1}let{from:u,to:d}=typeof r=="number"?{from:r,to:r}:{from:r.from,to:r.to},h=!0,f=!0,g=gf(a)?a.content:[a];if(g.forEach(b=>{b.check(),h=h?b.isText&&b.marks.length===0:!1,f=f?b.isBlock:!1}),u===d&&f){let{parent:b}=n.doc.resolve(u);b.isTextblock&&!b.type.spec.code&&!b.childCount&&(u-=1,d+=1)}let y;if(h)Array.isArray(e)?y=e.map(b=>b.text||"").join(""):mf(e)?y=g.map(b=>{var w;return(w=b.text)!==null&&w!==void 0?w:""}).join(""):typeof e=="object"&&e&&e.text?y=e.text:y=e,n.insertText(y,u,d);else{y=E.from(g);let b=n.doc.resolve(u),w=b.node(),C=b.parentOffset===0,A=w.isText||w.isTextblock,T=w.content.size>0;C&&A&&T&&f&&(u=Math.max(0,u-1)),n.replaceWith(u,d,g)}t.updateSelection&&yf(n,n.steps.length-1,-1),t.applyInputRules&&n.setMeta("applyInputRules",{from:u,text:y}),t.applyPasteRules&&n.setMeta("applyPasteRules",{from:u,text:y})}return!0};function vf(r){for(let e=0;e<r.edgeCount;e+=1){let{type:t}=r.edge(e);if(t.isTextblock&&!t.hasRequiredAttrs())return t}return null}var H5=(r={})=>({tr:e,dispatch:t,editor:n})=>{let{pos:i,attrs:s,content:o,updateSelection:a=!0}=r,l;typeof i=="number"?l=e.doc.resolve(i):i?l=i:l=e.selection.$from;let c=vf(l.parent.contentMatchAt(l.index()));if(!c)return!1;let u=Object.keys(c.spec.attrs||{}),d=s?Object.fromEntries(Object.entries(s).filter(([f])=>u.includes(f))):{},h;if(o){let f=Dn(o,n.schema);h=c.createAndFill(d,f)}else h=c.createAndFill(d);return h?(t&&(e.insert(l.pos,h),a&&yf(e,e.steps.length-1,-1)),!0):!1},F5=()=>({state:r,dispatch:e})=>hd(r,e),q5=()=>({state:r,dispatch:e})=>fd(r,e),j5=()=>({state:r,dispatch:e})=>Ua(r,e),V5=()=>({state:r,dispatch:e})=>Ja(r,e),bf=(r,e)=>{let t=r.resolve(e),n=t.nodeBefore,i=t.nodeAfter;return!n||!i?!1:!n.type.spec.isolating&&!i.type.spec.isolating},W5=()=>({state:r,dispatch:e,tr:t})=>{try{let n=mn(r.doc,r.selection.$from.pos,-1);return n==null||!bf(r.doc,n)?!1:(t.join(n,2),e&&e(t),!0)}catch{return!1}},U5=()=>({state:r,dispatch:e,tr:t})=>{try{let n=mn(r.doc,r.selection.$from.pos,1);return n==null||!bf(r.doc,n)?!1:(t.join(n,2),e&&e(t),!0)}catch{return!1}},K5=()=>({state:r,dispatch:e})=>ks(r,e),G5=()=>({state:r,dispatch:e})=>Ss(r,e);function xf(){return typeof navigator<"u"?/Mac/.test(navigator.platform):!1}function J5(r){let e=r.split(/-(?!$)/),t=e[e.length-1];t==="Space"&&(t=" ");let n,i,s,o;for(let a=0;a<e.length-1;a+=1){let l=e[a];if(/^(cmd|meta|m)$/i.test(l))o=!0;else if(/^a(lt)?$/i.test(l))n=!0;else if(/^(c|ctrl|control)$/i.test(l))i=!0;else if(/^s(hift)?$/i.test(l))s=!0;else if(/^mod$/i.test(l))Js()||xf()?o=!0:i=!0;else throw new Error(`Unrecognized modifier name: ${l}`)}return n&&(t=`Alt-${t}`),i&&(t=`Ctrl-${t}`),o&&(t=`Meta-${t}`),s&&(t=`Shift-${t}`),t}var X5=r=>({editor:e,view:t,tr:n,dispatch:i})=>{let s=J5(r).split(/-(?!$)/),o=s.find(c=>!["Alt","Ctrl","Meta","Shift"].includes(c)),a=new KeyboardEvent("keydown",{key:o==="Space"?" ":o,altKey:s.includes("Alt"),ctrlKey:s.includes("Ctrl"),metaKey:s.includes("Meta"),shiftKey:s.includes("Shift"),bubbles:!0,cancelable:!0}),l=e.captureTransaction(()=>{t.someProp("handleKeyDown",c=>c(t,a))});return l?.steps.forEach(c=>{let u=c.map(n.mapping);u&&i&&n.maybeStep(u)}),!0};function Lt(r,e,t={}){let{from:n,to:i,empty:s}=r.selection,o=e?Re(e,r.schema):null,a=[];r.doc.nodesBetween(n,i,(u,d)=>{if(u.isText)return;let h=Math.max(n,d),f=Math.min(i,d+u.nodeSize);a.push({node:u,from:h,to:f})});let l=i-n,c=a.filter(u=>o?o.name===u.node.type.name:!0).filter(u=>Gs(u.node.attrs,t,{strict:!1}));return s?!!c.length:c.reduce((u,d)=>u+d.to-d.from,0)>=l}var _5=(r,e={})=>({state:t,dispatch:n})=>Lt(t,Re(r,t.schema),e)?pd(t,n):!1,Y5=()=>({state:r,dispatch:e})=>tl(r,e),Z5=r=>({state:e,dispatch:t})=>{let n=Re(r,e.schema);return xd(n)(e,t)},Q5=()=>({state:r,dispatch:e})=>Ya(r,e);function _s(r,e){return e.nodes[r]?"node":e.marks[r]?"mark":null}function Gh(r,e){let t=typeof e=="string"?[e]:e;return Object.keys(r).reduce((n,i)=>(t.includes(i)||(n[i]=r[i]),n),{})}var e3=(r,e)=>({tr:t,state:n,dispatch:i})=>{let s=null,o=null,a=_s(typeof r=="string"?r:r.name,n.schema);if(!a)return!1;a==="node"&&(s=Re(r,n.schema)),a==="mark"&&(o=er(r,n.schema));let l=!1;return t.selection.ranges.forEach(c=>{n.doc.nodesBetween(c.$from.pos,c.$to.pos,(u,d)=>{s&&s===u.type&&(l=!0,i&&t.setNodeMarkup(d,void 0,Gh(u.attrs,e))),o&&u.marks.length&&u.marks.forEach(h=>{o===h.type&&(l=!0,i&&t.addMark(d,d+u.nodeSize,o.create(Gh(h.attrs,e))))})})}),l},t3=()=>({tr:r,dispatch:e})=>(e&&r.scrollIntoView(),!0),r3=()=>({tr:r,dispatch:e})=>{if(e){let t=new Ye(r.doc);r.setSelection(t)}return!0},n3=()=>({state:r,dispatch:e})=>Ka(r,e),i3=()=>({state:r,dispatch:e})=>Xa(r,e),s3=()=>({state:r,dispatch:e})=>md(r,e),o3=()=>({state:r,dispatch:e})=>nl(r,e),a3=()=>({state:r,dispatch:e})=>rl(r,e);function Ul(r,e,t={},n={}){return Dn(r,e,{slice:!1,parseOptions:t,errorOnInvalidContent:n.errorOnInvalidContent})}var l3=(r,{errorOnInvalidContent:e,emitUpdate:t=!0,parseOptions:n={}}={})=>({editor:i,tr:s,dispatch:o,commands:a})=>{let{doc:l}=s;if(n.preserveWhitespace!=="full"){let c=Ul(r,i.schema,n,{errorOnInvalidContent:e??i.options.enableContentCheck});if(o){let u=gf(c)?c.content:[c];s.replaceWith(0,l.content.size,u).setMeta("preventUpdate",!t)}return!0}return o&&s.setMeta("preventUpdate",!t),a.insertContentAt({from:0,to:l.content.size},r,{parseOptions:n,errorOnInvalidContent:e??i.options.enableContentCheck})};function wf(r,e){let t=er(e,r.schema),{from:n,to:i,empty:s}=r.selection,o=[];s?(r.storedMarks&&o.push(...r.storedMarks),o.push(...r.selection.$head.marks())):r.doc.nodesBetween(n,i,l=>{o.push(...l.marks)});let a=o.find(l=>l.type.name===t.name);return a?{...a.attrs}:{}}function _l(r,e){let t=new Xt(r);return e.forEach(n=>{n.steps.forEach(i=>{t.step(i)})}),t}function kf(r,e,t){let n=[];return r.nodesBetween(e.from,e.to,(i,s)=>{t(i)&&n.push({node:i,pos:s})}),n}function zn(r,e){for(let t=r.depth;t>0;t-=1){let n=r.node(t);if(e(n))return{pos:t>0?r.before(t):0,start:r.start(t),depth:t,node:n}}}function Ys(r){return e=>zn(e.$from,r)}function K(r,e,t){return r.config[e]===void 0&&r.parent?K(r.parent,e,t):typeof r.config[e]=="function"?r.config[e].bind({...t,parent:r.parent?K(r.parent,e,t):null}):r.config[e]}function Yl(r){return r.map(e=>{let t=K(e,"addExtensions",{name:e.name,options:e.options,storage:e.storage});return t?[e,...Yl(t())]:e}).flat(10)}function Zl(r,e){let t=Jt.fromSchema(e).serializeFragment(r),n=document.implementation.createHTMLDocument().createElement("div");return n.appendChild(t),n.innerHTML}function Sf(r,e){let t=new Map;for(let i of r){var n;let s=(n=t.get(i.type))!==null&&n!==void 0?n:new Map;s.set(i.name,i),t.set(i.type,s)}return[...Object.values(e.nodes),...Object.values(e.marks)].flatMap(i=>{var s;return Object.entries((s=i.spec.attrs)!==null&&s!==void 0?s:{}).map(([o,a])=>{var l;let c=(l=t.get(i.name))===null||l===void 0?void 0:l.get(o),u=Object.hasOwn(a,"default");return{type:i.name,name:o,attribute:{rendered:!0,renderHTML:null,parseHTML:null,keepOnSplit:!0,...c?.attribute,default:a.default,isRequired:!u,validate:a.validate}}})})}var c3={content:"string",marks:"string",group:"string",inline:"boolean",atom:"boolean",selectable:"boolean",draggable:"boolean",code:"boolean",whitespace:["pre","normal"],definingAsContext:"boolean",definingForContent:"boolean",defining:"boolean",isolating:"boolean",linebreakReplacement:"boolean"},u3={inclusive:"boolean",excludes:"string",group:"string",spanning:"boolean",code:"boolean"};function d3(r,e,t){return Object.fromEntries(Object.entries(e).flatMap(([n,i])=>{let s=r[n];if(s===void 0)return[];if(!(typeof i=="string"?typeof s===i:typeof s=="string"&&i.includes(s)))throw new RangeError(`Invalid schemaSpec field '${t}.${n}'`);return[[n,s]]}))}function Jh(r,e,t,n){return{...Object.fromEntries(Object.entries(e).filter(([i])=>i!=="attrs"&&!Object.hasOwn(n,i))),...d3(t,n,r),attrs:t.attrs}}function Xh(r,e,t){for(let n of Object.keys(e))if(!Object.hasOwn(r,n))throw new RangeError(`schemaSpec requires a local ${t} extension named '${n}'`);for(let n of Object.keys(r))if(!Object.hasOwn(e,n))throw new RangeError(`Local ${t} extension '${n}' is not in schemaSpec`)}function h3(r,e){Xh(r.nodes,e.nodes,"node"),Xh(r.marks,e.marks,"mark");let t=e.spec.nodes,n=e.spec.marks;return e.spec.nodes.forEach((i,s)=>{t=t.update(i,Jh(i,r.nodes[i],s,c3))}),e.spec.marks.forEach((i,s)=>{n=n.update(i,Jh(i,r.marks[i],s,u3))}),{topNode:e.topNodeType.name,nodes:t,marks:n}}function Mf(r){let e=r.filter((t,n)=>r.indexOf(t)!==n);return Array.from(new Set(e))}function In(r){return{baseExtensions:r.filter(e=>e.type==="extension"),nodeExtensions:r.filter(e=>e.type==="node"),markExtensions:r.filter(e=>e.type==="mark")}}function Ql(r){let e=[],{nodeExtensions:t,markExtensions:n}=In(r),i=[...t,...n],s={default:null,validate:void 0,rendered:!0,renderHTML:null,parseHTML:null,keepOnSplit:!0,isRequired:!1},o=t.filter(c=>c.name!=="text").map(c=>c.name),a=n.map(c=>c.name),l=[...o,...a];return r.forEach(c=>{let u=K(c,"addGlobalAttributes",{name:c.name,options:c.options,storage:c.storage,extensions:i});u&&u().forEach(d=>{let h;Array.isArray(d.types)?h=d.types:d.types==="*"?h=l:d.types==="nodes"?h=o:d.types==="marks"?h=a:h=[],h.forEach(f=>{Object.entries(d.attributes).forEach(([g,y])=>{e.push({type:f,name:g,attribute:{...s,...y}})})})})}),i.forEach(c=>{let u=K(c,"addAttributes",{name:c.name,options:c.options,storage:c.storage});if(!u)return;let d=u();Object.entries(d).forEach(([h,f])=>{let g={...s,...f};typeof g?.default=="function"&&(g.default=g.default()),g?.isRequired&&g?.default===void 0&&delete g.default,e.push({type:c.name,name:h,attribute:g})})}),e}function Kl(r){return typeof r=="function"}function ie(r,e=void 0,...t){return Kl(r)?e?r.bind(e)(...t):r(...t):r}function f3(r={}){return Object.keys(r).length===0&&r.constructor===Object}function p3(r){let e=[],t="",n=!1,i=!1,s=0,o=r.length;for(let a=0;a<o;a+=1){let l=r[a];if(l==="'"&&!i){n=!n,t+=l;continue}if(l==='"'&&!n){i=!i,t+=l;continue}if(!n&&!i){if(l==="("){s+=1,t+=l;continue}if(l===")"&&s>0){s-=1,t+=l;continue}if(l===";"&&s===0){e.push(t),t="";continue}}t+=l}return t&&e.push(t),e}function _h(r){let e=[],t=p3(r||""),n=t.length;for(let i=0;i<n;i+=1){let s=t[i],o=s.indexOf(":");if(o===-1)continue;let a=s.slice(0,o).trim(),l=s.slice(o+1).trim();a&&l&&e.push([a,l])}return e}function Z(...r){return r.filter(e=>!!e).reduce((e,t)=>{let n={...e};return Object.entries(t).forEach(([i,s])=>{if(i==="__proto__"){Object.defineProperty(n,i,{configurable:!0,enumerable:!0,value:s,writable:!0});return}if(!n[i]){n[i]=s;return}if(i==="class"){let o=s?String(s).split(" "):[],a=n[i]?n[i].split(" "):[],l=o.filter(c=>!a.includes(c));n[i]=[...a,...l].join(" ")}else if(i==="style"){let o=new Map([..._h(n[i]),..._h(s)]);n[i]=Array.from(o.entries()).map(([a,l])=>`${a}: ${l}`).join("; ")}else n[i]=s}),n},{})}function kr(r,e){return e.filter(t=>t.type===r.type.name).filter(t=>t.attribute.rendered).map(t=>t.attribute.renderHTML?t.attribute.renderHTML(r.attrs)||{}:{[t.name]:r.attrs[t.name]}).reduce((t,n)=>Z(t,n),{})}function m3(r){return typeof r!="string"?r:r.match(/^[+-]?(?:\d*\.)?\d+$/)?Number(r):r==="true"?!0:r==="false"?!1:r}function Yh(r,e){return"style"in r?r:{...r,getAttrs:t=>{let n=r.getAttrs?r.getAttrs(t):r.attrs;if(n===!1)return!1;let i=e.reduce((s,o)=>{let a=o.attribute.parseHTML?o.attribute.parseHTML(t):m3(t.getAttribute(o.name));return a==null?s:{...s,[o.name]:a}},{});return{...n,...i}}}}function Zh(r){return Object.fromEntries(Object.entries(r).filter(([e,t])=>e==="attrs"&&f3(t)?!1:t!=null))}function Qh(r){var e,t;let n={};return!(!(r==null||(e=r.attribute)===null||e===void 0)&&e.isRequired)&&"default"in(r?.attribute||{})&&(n.default=r.attribute.default),(r==null||(t=r.attribute)===null||t===void 0?void 0:t.validate)!==void 0&&(n.validate=r.attribute.validate),[r.name,n]}function ef(r,e,t=Ql(r)){var n;let{nodeExtensions:i,markExtensions:s}=In(r);return{topNode:(n=i.find(o=>K(o,"topNode")))===null||n===void 0?void 0:n.name,nodes:Object.fromEntries(i.map(o=>{let a=t.filter(f=>f.type===o.name),l={name:o.name,options:o.options,storage:o.storage,editor:e},c=Zh({...r.reduce((f,g)=>{let y=K(g,"extendNodeSchema",l);return{...f,...y?y(o):{}}},{}),content:ie(K(o,"content",l)),marks:ie(K(o,"marks",l)),group:ie(K(o,"group",l)),inline:ie(K(o,"inline",l)),atom:ie(K(o,"atom",l)),selectable:ie(K(o,"selectable",l)),draggable:ie(K(o,"draggable",l)),code:ie(K(o,"code",l)),whitespace:ie(K(o,"whitespace",l)),linebreakReplacement:ie(K(o,"linebreakReplacement",l)),defining:ie(K(o,"defining",l)),isolating:ie(K(o,"isolating",l)),attrs:Object.fromEntries(a.map(Qh))}),u=ie(K(o,"parseHTML",l));u&&(c.parseDOM=u.map(f=>Yh(f,a)));let d=K(o,"renderHTML",l);d&&(c.toDOM=f=>d({node:f,HTMLAttributes:kr(f,a)}));let h=K(o,"renderText",l);return h&&(c.toText=h),[o.name,c]})),marks:Object.fromEntries(s.map(o=>{let a=t.filter(h=>h.type===o.name),l={name:o.name,options:o.options,storage:o.storage,editor:e},c=Zh({...r.reduce((h,f)=>{let g=K(f,"extendMarkSchema",l);return{...h,...g?g(o):{}}},{}),inclusive:ie(K(o,"inclusive",l)),excludes:ie(K(o,"excludes",l)),group:ie(K(o,"group",l)),spanning:ie(K(o,"spanning",l)),code:ie(K(o,"code",l)),attrs:Object.fromEntries(a.map(Qh))}),u=ie(K(o,"parseHTML",l));u&&(c.parseDOM=u.map(h=>Yh(h,a)));let d=K(o,"renderHTML",l);return d&&(c.toDOM=h=>d({mark:h,HTMLAttributes:kr(h,a)})),[o.name,c]}))}}function g3(r,e,t){if(t===void 0)return new qr(ef(r,e));let n=Mf(r.filter(o=>o.type!=="extension").map(o=>o.name));if(n.length)throw new RangeError(`Duplicate local schema types: ${n.join(", ")}`);let i=new qr(t),s=ef(r,e,Sf(Ql(r),i));return new qr(h3(s,i))}function Ai(r){return r.sort((t,n)=>{let i=K(t,"priority")||100,s=K(n,"priority")||100;return i>s?-1:i<s?1:0})}function Cf(r){let e=Ai(Yl(r)),t=Mf(e.map(n=>n.name));return t.length&&console.warn(`[tiptap warn]: Duplicate extension names found: [${t.map(n=>`'${n}'`).join(", ")}]. This can lead to issues.`),e}function Af(r,e,t){let{from:n,to:i}=e,{blockSeparator:s=`

`,textSerializers:o={}}=t||{},a="";return r.nodesBetween(n,i,(l,c,u,d)=>{l.isBlock&&c>n&&(a+=s);let h=o?.[l.type.name];if(h)return u&&(a+=h({node:l,pos:c,parent:u,index:d,range:e})),!1;if(l.isText){var f;a+=l==null||(f=l.text)===null||f===void 0?void 0:f.slice(Math.max(n,c)-c,i-c)}}),a}function y3(r,e){return Af(r,{from:0,to:r.content.size},e)}function Tf(r){return Object.fromEntries(Object.entries(r.nodes).filter(([,e])=>e.spec.toText).map(([e,t])=>[e,t.spec.toText]))}function v3(r,e){let t=Re(e,r.schema),{from:n,to:i}=r.selection,s=[];r.doc.nodesBetween(n,i,a=>{s.push(a)});let o=s.reverse().find(a=>a.type.name===t.name);return o?{...o.attrs}:{}}function e0(r,e){let t=_s(typeof e=="string"?e:e.name,r.schema);return t==="node"?v3(r,e):t==="mark"?wf(r,e):{}}function b3(r,e=JSON.stringify){let t={};return r.filter(n=>{let i=e(n);return Object.prototype.hasOwnProperty.call(t,i)?!1:t[i]=!0})}function x3(r){let e=b3(r);return e.length===1?e:e.filter((t,n)=>!e.filter((i,s)=>s!==n).some(i=>t.oldRange.from>=i.oldRange.from&&t.oldRange.to<=i.oldRange.to&&t.newRange.from>=i.newRange.from&&t.newRange.to<=i.newRange.to))}function Ln(r){let{mapping:e,steps:t}=r,n=[],i=e.invert();return e.maps.forEach((s,o)=>{let a=[];if(s.ranges.length)s.forEach((c,u)=>{a.push({from:c,to:u})});else{let{from:c,to:u}=t[o];if(c===void 0||u===void 0)return;a.push({from:c,to:u})}let l=e.slice(o);a.forEach(({from:c,to:u})=>{let d=l.map(c,-1),h=l.map(u),f=i.map(d,-1),g=i.map(h);n.push({oldRange:{from:f,to:g},newRange:{from:d,to:h}})})}),x3(n)}function Ti(r,e,t){let n=[];return r===e?t.resolve(r).marks().forEach(i=>{let s=Xl(t.resolve(r),i.type);s&&n.push({mark:i,...s})}):t.nodesBetween(r,e,(i,s)=>{!i||i?.nodeSize===void 0||n.push(...i.marks.map(o=>({from:s,to:s+i.nodeSize,mark:o})))}),n}var Ef=(r,e,t,n=20)=>{let i=r.doc.resolve(t),s=n,o=null;for(;s>0&&o===null;){let a=i.node(s);a?.type.name===e?o=a:s-=1}return[o,s]},Nf=r=>{let e=r.depth-1;if(e<0)return null;let t=r.index(e);return t===0?null:r.node(e).child(t-1)};function Tn(r,e){return e.nodes[r]||e.marks[r]||null}function Ks(r,e,t){return Object.fromEntries(Object.entries(t).filter(([n])=>{let i=r.find(s=>s.type===e&&s.name===n);return i?i.attribute.keepOnSplit:!1}))}var w3=(r,e=500)=>{let t="",n=r.parentOffset;return r.parent.nodesBetween(Math.max(0,n-e),n,(i,s,o,a)=>{var l,c;let u=((l=(c=i.type.spec).toText)===null||l===void 0?void 0:l.call(c,{node:i,pos:s,parent:o,index:a}))||i.textContent||"%leaf%";t+=i.isAtom&&!i.isText?u:u.slice(0,Math.max(0,n-s))}),t};function Gl(r,e,t={}){let{empty:n,ranges:i}=r.selection,s=e?er(e,r.schema):null;if(n)return!!(r.storedMarks||r.selection.$from.marks()).filter(u=>s?s.name===u.type.name:!0).find(u=>Gs(u.attrs,t,{strict:!1}));let o=0,a=[];if(i.forEach(({$from:u,$to:d})=>{let h=u.pos,f=d.pos;r.doc.nodesBetween(h,f,(g,y)=>{if(s&&g.inlineContent&&!g.type.allowsMarkType(s))return!1;if(!g.isText&&!g.marks.length)return;let b=Math.max(h,y),w=Math.min(f,y+g.nodeSize),C=w-b;o+=C,a.push(...g.marks.map(A=>({mark:A,from:b,to:w})))})}),o===0)return!1;let l=a.filter(u=>s?s.name===u.mark.type.name:!0).filter(u=>Gs(u.mark.attrs,t,{strict:!1})).reduce((u,d)=>u+d.to-d.from,0),c=a.filter(u=>s?u.mark.type!==s&&u.mark.type.excludes(s):!0).reduce((u,d)=>u+d.to-d.from,0);return(l>0?l+c:l)>=o}function k3(r,e,t={}){if(!e)return Lt(r,null,t)||Gl(r,null,t);let n=_s(e,r.schema);return n==="node"?Lt(r,e,t):n==="mark"?Gl(r,e,t):!1}var Of=(r,e)=>{let{$from:t,$to:n,$anchor:i}=r.selection;if(e){let s=Ys(a=>a.type.name===e)(r.selection);if(!s)return!1;let o=r.doc.resolve(s.pos+1);return i.pos+1===o.end()}return!(n.parentOffset<n.parent.nodeSize-2||t.pos!==n.pos)},Rf=r=>{let{$from:e,$to:t}=r.selection;return!(e.parentOffset>0||e.pos!==t.pos)};function tf(r,e){return Array.isArray(e)?e.some(t=>(typeof t=="string"?t:t.name)===r.name):e}function Mi(r,e){let{nodeExtensions:t}=In(e),n=t.find(s=>s.name===r);if(!n)return!1;let i=ie(K(n,"group",{name:n.name,options:n.options,storage:n.storage}));return typeof i!="string"?!1:i.split(" ").includes("list")}function Bn(r,{checkChildren:e=!0,ignoreWhitespace:t=!1}={}){if(t){if(r.type.name==="hardBreak")return!0;if(r.isText){var n;return!/\S/.test((n=r.text)!==null&&n!==void 0?n:"")}}if(r.isText)return!r.text;if(r.isAtom||r.isLeaf)return!1;if(r.content.childCount===0)return!0;if(e){let i=!0;return r.content.forEach(s=>{i!==!1&&(Bn(s,{ignoreWhitespace:t,checkChildren:e})||(i=!1))}),i}return!1}function Zs(r){return r instanceof U}function S3(r){if(r===null||typeof r!="object")return!1;let e=r;return!(typeof e.apply!="function"||typeof e.getMap!="function"||typeof e.invert!="function"||typeof e.map!="function"||typeof e.merge!="function"||typeof e.toJSON!="function")}function M3(r){if(r===null||typeof r!="object")return!1;let e=r;if(!S3(e))return!1;let t=e.toJSON();return!(t===null||typeof t!="object"||t.stepType!=="replace")}var Df=class If{constructor(e){this.position=e}static fromJSON(e){return new If(e.position)}toJSON(){return{position:this.position}}};function C3(r,e){let t=e.mapping.mapResult(r.position);return{position:new Df(t.pos),mapResult:t}}function A3(r){return new Df(r)}function T3(r,e,t){let{selection:n}=e,i=null;if(ff(n)&&(i=n.$cursor),i){var s;let a=(s=r.storedMarks)!==null&&s!==void 0?s:i.marks();return i.parent.type.allowsMarkType(t)&&(!!t.isInSet(a)||!a.some(l=>l.type.excludes(t)))}let{ranges:o}=n;return o.some(({$from:a,$to:l})=>{let c=a.depth===0?r.doc.inlineContent&&r.doc.type.allowsMarkType(t):!1;return r.doc.nodesBetween(a.pos,l.pos,(u,d,h)=>{if(c)return!1;if(u.isInline){let f=!h||h.type.allowsMarkType(t),g=!!t.isInSet(u.marks)||!u.marks.some(y=>y.type.excludes(t));c=f&&g}return!c}),c})}var E3=(r,e={})=>({tr:t,state:n,dispatch:i})=>{let{selection:s}=t,{empty:o,ranges:a}=s,l=er(r,n.schema);if(i)if(o){let c=wf(n,l);t.addStoredMark(l.create({...c,...e}))}else a.forEach(c=>{let u=c.$from.pos,d=c.$to.pos;n.doc.nodesBetween(u,d,(h,f)=>{let g=Math.max(f,u),y=Math.min(f+h.nodeSize,d);h.marks.find(b=>b.type===l)?h.marks.forEach(b=>{l===b.type&&t.addMark(g,y,l.create({...b.attrs,...e}))}):t.addMark(g,y,l.create(e))})});return T3(n,t,l)},N3=(r,e)=>({tr:t})=>(t.setMeta(r,e),!0),O3=(r,e={})=>({state:t,dispatch:n,chain:i})=>{let s=Re(r,t.schema),o;return t.selection.$anchor.sameParent(t.selection.$head)&&(o=t.selection.$anchor.parent.attrs),s.isTextblock?i().command(({commands:a})=>il(s,{...o,...e})(t)?!0:a.clearNodes()).command(({state:a})=>il(s,{...o,...e})(a,n)).run():(console.warn('[tiptap warn]: Currently "setNode()" only supports text block nodes.'),!1)},R3=r=>({tr:e,dispatch:t})=>{if(t){let{doc:n}=e,i=Yr(r,0,n.content.size),s=U.create(n,i);e.setSelection(s)}return!0},D3=(r,e)=>({tr:t,state:n,dispatch:i})=>{let{selection:s}=n,o,a;return typeof e=="number"?(o=e,a=e):e&&"from"in e&&"to"in e?(o=e.from,a=e.to):(o=s.from,a=s.to),i&&t.doc.nodesBetween(o,a,(l,c)=>{l.isText||t.setNodeMarkup(c,void 0,{...l.attrs,dir:r})}),!0},I3=r=>({tr:e,dispatch:t})=>{if(t){let{doc:n}=e,{from:i,to:s}=typeof r=="number"?{from:r,to:r}:r,o=$.atStart(n).from,a=$.atEnd(n).to,l=Yr(i,o,a),c=Yr(s,o,a),u=$.create(n,l,c);e.setSelection(u)}return!0},z3=r=>({state:e,dispatch:t})=>{let n=Re(r,e.schema);return wd(n)(e,t)};function rf(r,e){let t=r.storedMarks||r.selection.$to.parentOffset&&r.selection.$from.marks();if(t){let n=t.filter(i=>e?.includes(i.type.name));r.tr.ensureMarks(n)}}var L3=({keepMarks:r=!0}={})=>({tr:e,state:t,dispatch:n,editor:i})=>{let{selection:s,doc:o}=e,{$from:a,$to:l}=s,c=i.extensionManager.attributes,u=Ks(c,a.node().type.name,a.node().attrs);if(s instanceof U&&s.node.isBlock)return!a.parentOffset||!ft(o,a.pos)?!1:(n&&(r&&rf(t,i.extensionManager.splittableMarks),e.split(a.pos).scrollIntoView()),!0);if(!a.parent.isBlock)return!1;let d=l.parentOffset===l.parent.content.size,h=a.depth===0?void 0:vf(a.node(-1).contentMatchAt(a.indexAfter(-1))),f=d&&h?[{type:h,attrs:u}]:void 0,g=s instanceof $&&!s.empty?Wr.create({doc:e.doc,selection:s}).tr.deleteSelection():null,y=g?g.doc:e.doc,b=g?g.mapping.map(a.pos):a.pos,w=ft(y,b,1,f);if(!f&&!w&&ft(y,b,1,h?[{type:h}]:void 0)&&(w=!0,f=h?[{type:h,attrs:u}]:void 0),n){if(w){let C=e.steps.length;if(s instanceof $&&e.deleteSelection(),e.split(e.mapping.slice(C).map(a.pos),1,f),h&&!d&&!a.parentOffset&&a.parent.type!==h){let A=e.mapping.slice(C).map(a.before()),T=e.doc.resolve(A);a.node(-1).canReplaceWith(T.index(),T.index()+1,h)&&e.setNodeMarkup(e.mapping.slice(C).map(a.before()),h)}}r&&rf(t,i.extensionManager.splittableMarks),e.scrollIntoView()}return w},B3=(r,e={})=>({tr:t,state:n,dispatch:i,editor:s})=>{let o=Re(r,n.schema),{$from:a,$to:l}=n.selection,c=n.selection.node;if(c&&c.isBlock||a.depth<2||!a.sameParent(l))return!1;let u=a.node(-1);if(u.type!==o)return!1;let d=s.extensionManager.attributes;if(a.parent.content.size===0&&a.node(-1).childCount===a.indexAfter(-1)){if(a.depth===2||a.node(-3).type!==o||a.index(-2)!==a.node(-2).childCount-1)return!1;if(i){var h;let T=E.empty,z=a.index(-1)?1:a.index(-2)?2:3;for(let fe=a.depth-z;fe>=a.depth-3;fe-=1)T=E.from(a.node(fe).copy(T));let q=a.indexAfter(-1)<a.node(-2).childCount?1:a.indexAfter(-2)<a.node(-3).childCount?2:3,V={...Ks(d,a.node().type.name,a.node().attrs),...e},P=((h=o.contentMatch.defaultType)===null||h===void 0?void 0:h.createAndFill(V))||void 0;T=T.append(E.from(o.createAndFill(null,P)||void 0));let j=a.before(a.depth-(z-1));t.replace(j,a.after(-q),new B(T,4-z,0));let W=-1;t.doc.nodesBetween(j,t.doc.content.size,(fe,de)=>{if(W>-1)return!1;fe.isTextblock&&fe.content.size===0&&(W=de+1)}),W>-1&&t.setSelection($.near(t.doc.resolve(W))),t.scrollIntoView()}return!0}let f=l.pos===a.end()?u.contentMatchAt(0).defaultType:null,g={...Ks(d,u.type.name,u.attrs),...e},y={...Ks(d,a.node().type.name,a.node().attrs),...e},b=a.parentOffset===0&&a.index(-1)===0,w=a.before(-1);t.delete(a.pos,l.pos);let C=b?u.attrs:g,A=f?[{type:o,attrs:C},{type:f,attrs:y}]:[{type:o,attrs:C}];if(!ft(t.doc,a.pos,2))return!1;if(i){let{selection:T,storedMarks:z}=n,{splittableMarks:q}=s.extensionManager,V=z||T.$to.parentOffset&&T.$from.marks();if(t.split(a.pos,2,A).scrollIntoView(),b&&t.setNodeMarkup(w,void 0,g),!V||!i)return!0;let P=V.filter(j=>q.includes(j.type.name));t.ensureMarks(P)}return!0};function zf(r,e,t){if(!r.validContent(e))return null;try{return r.create(t,e)}catch{return null}}function t0(r,e){if(r.pendingContent.length===0)return!0;let t=zf(e,E.from(r.pendingContent));return t?(r.items.push(t),r.pendingContent=[],!0):!1}function P3(r,e,t){return t.validContent(E.from([...e.pendingContent,r]))?(e.pendingContent.push(r),!0):!t0(e,t)||!t.validContent(E.from(r))?!1:(e.pendingContent.push(r),!0)}function $3(r,e,t,n){let i=n(r,t);if(!i)return!1;let s=zf(t.listType,E.from(i),r.attrs);return s?t.itemType.validContent(E.from([...e.pendingContent,s]))?(e.pendingContent.push(s),!0):t0(e,t.itemType)?(e.items.push(...i),!0):!1:!1}function H3(r,e,t){let n={items:[],pendingContent:[]};for(let i=0;i<r.childCount;i+=1){let s=r.child(i);if(!(e.isListNode(s)?$3(s,n,e,t):P3(s,n,e.itemType)))return null}return t0(n,e.itemType)?n.items:null}function Lf(r,e){let t=[];for(let n=0;n<r.childCount;n+=1){let i=H3(r.child(n),e,Lf);if(!i)return null;t.push(...i)}return t}function nf(r,e){let t=null;return r.descendants((n,i)=>n!==e?!0:(t=i,!1)),t}function sf(r){return!r||r==="1"?null:r}function Bf(r,e){return sf(r)===sf(e)}var js=(r,e)=>{let t=Ys(s=>s.type===e)(r.selection);if(!t)return!0;let n=r.doc.resolve(Math.max(0,t.pos-1)).before(t.depth);if(n===void 0)return!0;let i=r.doc.nodeAt(n);return!(t.node.type===i?.type&&Mt(r.doc,t.pos))||!Bf(t.node.attrs.type,i?.attrs.type)||r.join(t.pos),!0},Vs=(r,e)=>{let t=Ys(s=>s.type===e)(r.selection);if(!t)return!0;let n=r.doc.resolve(t.start).after(t.depth);if(n===void 0)return!0;let i=r.doc.nodeAt(n);return!(t.node.type===i?.type&&Mt(r.doc,n))||!Bf(t.node.attrs.type,i?.attrs.type)||r.join(n),!0};function F3(r){let e=r.doc,t=e.firstChild;if(!t)return null;let n=e.resolve(1),i=e.resolve(t.nodeSize-1);return $.between(n,i)}var q3=(r,e,t,n={})=>({editor:i,tr:s,state:o,dispatch:a,chain:l,commands:c,can:u})=>{let{extensions:d,splittableMarks:h}=i.extensionManager,f=Re(r,o.schema),g=Re(e,o.schema),{selection:y,storedMarks:b}=o,{$from:w,$to:C}=y,A=w.blockRange(C),T=b||y.$to.parentOffset&&y.$from.marks();if(!A)return!1;let z=Ys(pe=>Mi(pe.type.name,d))(y),q=y.from===0&&y.to===o.doc.content.size,V=o.doc.content.content,P=V.length===1?V[0]:null,j=q&&P&&Mi(P.type.name,d)?{node:P,pos:0,depth:0}:null,W=z??j,fe=!!z&&A.depth>=1&&A.depth-z.depth<=1,de=!!j;if((fe||de)&&W){if(W.node.type===f)return q&&de?l().command(({tr:pe,dispatch:me})=>{let ye=F3(pe);return ye?(pe.setSelection(ye),me&&me(pe),!0):!1}).liftListItem(g).run():c.liftListItem(g);if(Mi(W.node.type.name,d)&&f.validContent(W.node.content))return l().command(()=>(s.setNodeMarkup(W.pos,f),!0)).command(()=>js(s,f)).command(()=>Vs(s,f)).run();if(Mi(W.node.type.name,d)){var He;let pe=(He=W.node.firstChild)===null||He===void 0?void 0:He.type;if(pe&&pe!==g){let me=Lf(W.node,{listType:f,itemType:g,isListNode:xt=>Mi(xt.type.name,d)}),ye=me?E.from(me):null;return!ye||!f.validContent(ye)?!1:l().command(()=>{let{$anchor:xt,$head:Kt}=s.selection,ln=xt.parent,wt=Kt.parent,Nt=xt.parentOffset,Lr=Kt.parentOffset,Ve;try{Ve=f.create(n,ye)}catch{return!1}if(s.replaceWith(W.pos,W.pos+W.node.nodeSize,Ve),ln.inlineContent&&wt.inlineContent){let Br=nf(Ve,ln),_n=nf(Ve,wt);if(Br!==null&&_n!==null){let Sa=W.pos+Br+2+Nt,fr=W.pos+_n+2+Lr;s.setSelection($.create(s.doc,Sa,fr))}}return!0}).command(()=>js(s,f)).command(()=>Vs(s,f)).run()}}}return!t||!T||!a?l().command(()=>u().wrapInList(f,n)?!0:c.clearNodes()).wrapInList(f,n).command(()=>js(s,f)).command(()=>Vs(s,f)).run():l().command(()=>{let pe=u().wrapInList(f,n),me=T.filter(ye=>h.includes(ye.type.name));return s.ensureMarks(me),pe?!0:c.clearNodes()}).wrapInList(f,n).command(()=>js(s,f)).command(()=>Vs(s,f)).run()},j3=(r,e={},t={})=>({state:n,commands:i})=>{let{extendEmptyMarkRange:s=!1}=t,o=er(r,n.schema);return Gl(n,o,e)?i.unsetMark(o,{extendEmptyMarkRange:s}):i.setMark(o,e)},V3=(r,e,t={})=>({state:n,commands:i})=>{let s=Re(r,n.schema),o=Re(e,n.schema),a=Lt(n,s,t),l;return n.selection.$anchor.sameParent(n.selection.$head)&&(l=n.selection.$anchor.parent.attrs),a?i.setNode(o,l):i.setNode(s,{...l,...t})},W3=(r,e={})=>({state:t,commands:n})=>{let i=Re(r,t.schema);return Lt(t,i,e)?n.lift(i):n.wrapIn(i,e)},U3=()=>({state:r,dispatch:e})=>{let t=r.plugins;for(let n=0;n<t.length;n+=1){let i=t[n],s;if(i.spec.isInputRules&&(s=i.getState(r))){if(e){let o=r.tr,a=s.transform;for(let l=a.steps.length-1;l>=0;l-=1)o.step(a.steps[l].invert(a.docs[l]));if(s.text){let l=o.doc.resolve(s.from).marks();o.replaceWith(s.from,s.to,r.schema.text(s.text,l))}else o.delete(s.from,s.to)}return!0}}return!1},K3=(r={})=>({tr:e,dispatch:t,editor:n})=>{let{ignoreClearable:i=!1}=r,{selection:s}=e,{empty:o,ranges:a}=s;if(o)return!0;let{nonClearableMarks:l}=n.extensionManager;if(t){let c=Object.values(n.schema.marks).filter(u=>i||!l.includes(u.name));a.forEach(u=>{for(let d of c)e.removeMark(u.$from.pos,u.$to.pos,d)})}return!0},G3=(r,e={})=>({tr:t,state:n,dispatch:i})=>{let{extendEmptyMarkRange:s=!1}=e,{selection:o}=t,a=er(r,n.schema),{$from:l,empty:c,ranges:u}=o;if(!i)return!0;if(c&&s){var d;let{from:h,to:f}=o,g=Xl(l,a,(d=l.marks().find(y=>y.type===a))===null||d===void 0?void 0:d.attrs);g&&(h=g.from,f=g.to),t.removeMark(h,f,a)}else u.forEach(h=>{t.removeMark(h.$from.pos,h.$to.pos,a)});return t.removeStoredMark(a),!0},J3=r=>({tr:e,state:t,dispatch:n})=>{let{selection:i}=t,s,o;return typeof r=="number"?(s=r,o=r):r&&"from"in r&&"to"in r?(s=r.from,o=r.to):(s=i.from,o=i.to),n&&e.doc.nodesBetween(s,o,(a,l)=>{if(a.isText)return;let c={...a.attrs};delete c.dir,e.setNodeMarkup(l,void 0,c)}),!0},X3=(r,e={})=>({tr:t,state:n,dispatch:i})=>{let s=null,o=null,a=_s(typeof r=="string"?r:r.name,n.schema);if(!a)return!1;a==="node"&&(s=Re(r,n.schema)),a==="mark"&&(o=er(r,n.schema));let l=!1;return t.selection.ranges.forEach(c=>{let u=c.$from.pos,d=c.$to.pos,h,f,g,y;t.selection.empty?n.doc.nodesBetween(u,d,(b,w)=>{s&&s===b.type&&(l=!0,g=Math.max(w,u),y=Math.min(w+b.nodeSize,d),h=w,f=b)}):n.doc.nodesBetween(u,d,(b,w)=>{w<u&&s&&s===b.type&&(l=!0,g=Math.max(w,u),y=Math.min(w+b.nodeSize,d),h=w,f=b),w>=u&&w<=d&&(s&&s===b.type&&(l=!0,i&&t.setNodeMarkup(w,void 0,{...b.attrs,...e})),o&&b.marks.length&&b.marks.forEach(C=>{if(o===C.type&&(l=!0,i)){let A=Math.max(w,u),T=Math.min(w+b.nodeSize,d);t.addMark(A,T,o.create({...C.attrs,...e}))}}))}),f&&(h!==void 0&&i&&t.setNodeMarkup(h,void 0,{...f.attrs,...e}),o&&f.marks.length&&f.marks.forEach(b=>{o===b.type&&i&&t.addMark(g,y,o.create({...b.attrs,...e}))}))}),l},Nn=new re("__tiptap_decorations__"),_3=r=>({tr:e,dispatch:t})=>(t&&e.setMeta(Nn,{type:"force",name:r}),!0),Y3=(r,e={})=>({state:t,dispatch:n})=>{let i=Re(r,t.schema);return vd(i,e)(t,n)},Z3=(r,e={})=>({state:t,dispatch:n})=>{let i=Re(r,t.schema);return bd(i,e)(t,n)},Q3=lu({blur:()=>v5,clearContent:()=>b5,clearNodes:()=>x5,command:()=>w5,createParagraphNear:()=>k5,cut:()=>S5,deleteCurrentNode:()=>M5,deleteNode:()=>C5,deleteRange:()=>A5,deleteSelection:()=>N5,enter:()=>O5,exitCode:()=>R5,extendMarkRange:()=>D5,first:()=>I5,focus:()=>L5,forEach:()=>B5,insertContent:()=>P5,insertContentAt:()=>$5,insertDefaultBlock:()=>H5,joinBackward:()=>j5,joinDown:()=>q5,joinForward:()=>V5,joinItemBackward:()=>W5,joinItemForward:()=>U5,joinTextblockBackward:()=>K5,joinTextblockForward:()=>G5,joinUp:()=>F5,keyboardShortcut:()=>X5,lift:()=>_5,liftEmptyBlock:()=>Y5,liftListItem:()=>Z5,newlineInCode:()=>Q5,resetAttributes:()=>e3,scrollIntoView:()=>t3,selectAll:()=>r3,selectNodeBackward:()=>n3,selectNodeForward:()=>i3,selectParentNode:()=>s3,selectTextblockEnd:()=>o3,selectTextblockStart:()=>a3,setContent:()=>l3,setMark:()=>E3,setMeta:()=>N3,setNode:()=>O3,setNodeSelection:()=>R3,setTextDirection:()=>D3,setTextSelection:()=>I3,sinkListItem:()=>z3,splitBlock:()=>L3,splitListItem:()=>B3,toggleList:()=>q3,toggleMark:()=>j3,toggleNode:()=>V3,toggleWrap:()=>W3,undoInputRule:()=>U3,unsetAllMarks:()=>K3,unsetMark:()=>G3,unsetTextDirection:()=>J3,updateAttributes:()=>X3,updateDecorations:()=>_3,wrapIn:()=>Y3,wrapInList:()=>Z3}),On=new WeakMap;function e6(r,e){var t;On.set(r,((t=On.get(r))!==null&&t!==void 0?t:0)+1);try{return e()}finally{var n;let i=((n=On.get(r))!==null&&n!==void 0?n:1)-1;i>0?On.set(r,i):On.delete(r)}}function t6(r){return On.has(r)}var r6=class{constructor(){this.callbacks={}}on(r,e){return this.callbacks[r]||(this.callbacks[r]=[]),this.callbacks[r].push(e),this}emit(r,...e){let t=this.callbacks[r];return t&&t.forEach(n=>n.apply(this,e)),this}off(r,e){let t=this.callbacks[r];return t&&(e?this.callbacks[r]=t.filter(n=>n!==e):delete this.callbacks[r]),this}once(r,e){let t=(...n)=>{this.off(r,t),e.apply(this,n)};return this.on(r,t)}removeAllListeners(){this.callbacks={}}},Pf=typeof process<"u"&&!1;function n6(r){return r.kind==="widget"}function $f(r,e){let t=[],n=new Set;for(let i of r)i.kind==="widget"&&n6(i)&&n.add(i.key),t.push(i.toPMDecoration(e));return{decorations:t,widgetKeys:n}}function i6(r,e,t){let{decorations:n,widgetKeys:i}=$f(e,t);return{set:se.create(r,n),widgetKeys:i}}function Hf({position:r,from:e,to:t,docSize:n}){return r<e?!1:r<t?!0:r===t&&t===n}function s6({decorations:r,from:e,to:t,docSize:n,extensionName:i,warnedExtensions:s}){return r.filter(o=>Hf({position:o.anchor,from:e,to:t,docSize:n})?!0:(o.anchor===t||s.has(i)||(s.add(i),console.warn(`[tiptap warn]: Extension "${i}" returned a decoration outside the requested range [${e}, ${t}). It was ignored.`)),!1))}function Ff(r){var e;let t=(e=r.spec)===null||e===void 0?void 0:e.key;return typeof t=="string"?t:void 0}function o6(r){let e=new Map,t=new Map;for(let o of r.find()){var n,i,s;let a=Ff(o);if(!a)continue;let l=(n=o.spec.extensionName)!==null&&n!==void 0?n:"unknown",c=(i=e.get(a))!==null&&i!==void 0?i:new Set;c.add(l),e.set(a,c),t.set(a,((s=t.get(a))!==null&&s!==void 0?s:0)+1)}return Array.from(e,([o,a])=>({key:o,extensions:a})).filter(({key:o})=>{var a;return((a=t.get(o))!==null&&a!==void 0?a:0)>1})}function qf(r){return r.jsonID==="attr"}function a6(r){let e=!1;if(r.getMap().forEach(()=>{e=!0}),e||qf(r))return!0;let t=r;return typeof t.from=="number"&&typeof t.to=="number"}function l6(r,e){let t=null,n=0,i=0;for(let s=0;s<r.childCount&&!(i>e.to);s+=1){let o=i+r.child(s).nodeSize;o>=e.from&&(t===null&&(t=i),n=o),i=o}return t===null?null:{from:t,to:n}}function c6(r,e){if(r.steps.some(s=>!a6(s)))return{type:"full"};let t=Ln(r).map(({newRange:s})=>s);r.steps.forEach((s,o)=>{if(!qf(s))return;let a=r.mapping.slice(o);t.push({from:a.map(s.pos,-1),to:a.map(s.pos+1)})});let n=[];for(let s of t){let o=l6(e,s);o&&n.push(o)}n.sort((s,o)=>s.from-o.from);let i=[];for(let s of n){let o=i[i.length-1];o&&s.from<=o.to?o.to=Math.max(o.to,s.to):i.push({...s})}return{type:"ranges",ranges:i}}function jf(r,e,t,n){return r.map(e,t,{onRemove:i=>{let s=i?.key;typeof s=="string"&&n.delete(s)}})}function u6(r,e,t){var n,i;let s=(n=e.decorationSetsByExtension[r])!==null&&n!==void 0?n:se.empty,o=new Set((i=e.widgetKeysByExtension[r])!==null&&i!==void 0?i:[]);return{set:jf(s,t.mapping,t.doc,o),widgetKeys:o}}function of(r,e){let t=Object.values(e).flatMap(n=>n.find());return se.create(r,t)}function af(r){let e=new Set;for(let t of Object.values(r))for(let n of t)e.add(n);return e}function d6(r,e){var t;switch((t=e.update)!==null&&t!==void 0?t:"document"){case"document":if(e.createInRange)throw new Error(`[tiptap error]: Extension "${r}" provides createInRange() but does not use the "changedRanges" decoration update strategy.`);return;case"changedRanges":if(!e.createInRange)throw new Error(`[tiptap error]: Extension "${r}" uses the "changedRanges" decoration update strategy but does not provide createInRange().`);return;case"manual":if(e.createInRange)throw new Error(`[tiptap error]: Extension "${r}" uses the "manual" decoration update strategy, which is not compatible with createInRange(). createInRange() requires the "changedRanges" strategy.`);if(e.shouldUpdate)throw new Error(`[tiptap error]: Extension "${r}" cannot combine the "manual" decoration update strategy with shouldUpdate().`);return;default:throw new Error(`[tiptap error]: Extension "${r}" uses an unknown decoration update strategy. Expected "document", "changedRanges", or "manual".`)}}function h6(r,e,t){return t?!0:r.update==="manual"?!1:r.shouldUpdate?r.shouldUpdate(e):e.tr.docChanged}var f6=new Set;var p6=class{constructor(r){this.warnedWidgetKeys=new Set,this.warnedOutOfRangeExtensions=new Set,this.handleBeforeTransaction=({nextState:e})=>{let t=Nn.getState(e);t&&this.warnDuplicateWidgetKeys(t)},this.editor=r.editor,this.entries=this.resolveEntries(r.entries),this.entries.forEach(({name:e,spec:t})=>d6(e,t)),this.plugin=this.entries.length>0?this.createPlugin():null,this.editor.on("beforeTransaction",this.handleBeforeTransaction)}destroy(){this.editor.off("beforeTransaction",this.handleBeforeTransaction)}liveWidgetKeys(){var r,e;return(r=(e=Nn.getState(this.editor.state))===null||e===void 0?void 0:e.widgetKeys)!==null&&r!==void 0?r:f6}get mountedView(){return this.editor.isDestroyed?null:this.editor.view}resolveEntries(r){let e=[];for(let{name:t,addDecorations:n}of r){let i=n();i&&e.push({name:t,spec:i})}return e}createPlugin(){let{editor:r,entries:e}=this;return new Q({key:Nn,state:{init:(t,n)=>{let i={},s={};for(let{name:a,spec:l}of e){let{set:c,widgetKeys:u}=this.buildFullSet(a,l,n);i[a]=c,s[a]=u}let o={decorationSetsByExtension:i,widgetKeysByExtension:s,mergedDecorationSet:this.buildMergedSet(n.doc,i),widgetKeys:af(s)};return this.warnDuplicateWidgetKeys(o),o},apply:(t,n,i,s)=>{let o=t.getMeta(Nn),a=o?.type==="force"&&!o.name,l=o?.type==="force"?o.name:void 0,c={},u={},d=new Set;return e6(r,()=>{for(let{name:h,spec:f}of e){let g=a||l===h;if(h6(f,{editor:r,tr:t,oldState:i,newState:s},g))if(f.update==="changedRanges"&&t.docChanged&&!g){let y=this.applyChangedRangesRecompute(h,f,n,t,s);c[h]=y.set,u[h]=y.widgetKeys,d.add(h)}else{let{set:y,widgetKeys:b}=this.buildFullSet(h,f,s);c[h]=y,u[h]=b,d.add(h)}else{let y=u6(h,n,t);c[h]=y.set,u[h]=y.widgetKeys}}}),d.size===0&&!t.docChanged?n:{decorationSetsByExtension:c,widgetKeysByExtension:u,mergedDecorationSet:this.mergeAfterApply({entries:e,previous:n,tr:t,decorationSetsByExtension:c,recomputedNames:d}),widgetKeys:af(u)}}},props:{decorations(t){var n,i;return(n=(i=Nn.getState(t))===null||i===void 0?void 0:i.mergedDecorationSet)!==null&&n!==void 0?n:se.empty}}})}applyChangedRangesRecompute(r,e,t,n,i){let s=c6(n,i.doc);return s.type==="full"?this.buildFullSet(r,e,i):this.rebuildRanges(r,e,t,n,i,s.ranges)}rebuildRanges(r,e,t,n,i,s){var o,a;let l=(o=t.decorationSetsByExtension[r])!==null&&o!==void 0?o:se.empty,c=new Set((a=t.widgetKeysByExtension[r])!==null&&a!==void 0?a:[]),u=jf(l,n.mapping,n.doc,c),d=i.doc.content.size;for(let{from:h,to:f}of s){let g=u.find(h,f).filter(w=>Hf({position:w.from,from:h,to:f,docSize:d}));for(let w of g){let C=Ff(w);C&&c.delete(C)}u=u.remove(g);let{decorations:y,widgetKeys:b}=$f(s6({decorations:this.runCreate(r,"createInRange",()=>e.createInRange({editor:this.editor,state:i,view:this.mountedView,from:h,to:f})),from:h,to:f,docSize:d,extensionName:r,warnedExtensions:this.warnedOutOfRangeExtensions}),r);u=u.add(i.doc,y);for(let w of b)c.add(w)}return{set:u,widgetKeys:c}}buildFullSet(r,e,t){let n=this.runCreate(r,"create",()=>e.create({editor:this.editor,state:t,view:this.mountedView}));return i6(t.doc,n,r)}runCreate(r,e,t){try{return t()}catch(n){return console.error(`[tiptap error]: Extension "${r}" threw in \`addDecorations().${e}()\`. Its decorations were dropped for this update.`,n),[]}}warnDuplicateWidgetKeys(r){if(!Pf)return;if(r.widgetKeys.size===0){this.warnedWidgetKeys.clear();return}let e=o6(r.mergedDecorationSet),t=new Set(e.map(({key:n})=>n));for(let{key:n,extensions:i}of e){if(this.warnedWidgetKeys.has(n))continue;let s=Array.from(i).map(o=>`"${o}"`).join(", ");console.warn(`[tiptap warn]: Duplicate widget decoration key "${n}" in extension${i.size===1?"":"s"} ${s}. Widget decoration keys must be globally unique, otherwise ProseMirror misplaces the widget DOM. Use a stable, unique key (e.g. \`comment-\${id}\`).`)}this.warnedWidgetKeys=t}buildMergedSet(r,e){let t=Object.keys(e);return t.length===1?e[t[0]]:of(r,e)}mergeAfterApply({entries:r,previous:e,tr:t,decorationSetsByExtension:n,recomputedNames:i}){return r.length===1?n[r[0].name]:i.size===0?e.mergedDecorationSet.map(t.mapping,t.doc):of(t.doc,n)}};function Vf(r,e){let{selection:t}=r,{$from:n}=t;if(t instanceof U){let s=n.index();return n.parent.canReplaceWith(s,s+1,e)}let i=n.depth;for(;i>=0;){let s=n.index(i);if(n.node(i).contentMatchAt(s).matchType(e))return!0;i-=1}return!1}function m6(r,e,t){let n=document.querySelector(`style[data-tiptap-style${t?`-${t}`:""}]`);if(n!==null)return n;let i=document.createElement("style");return e&&i.setAttribute("nonce",e),i.setAttribute(`data-tiptap-style${t?`-${t}`:""}`,""),i.innerHTML=r,document.getElementsByTagName("head")[0].appendChild(i),i}function g6(r){return typeof r=="number"}function y6(r){return Object.prototype.toString.call(r).slice(8,-1)}function Ws(r){return y6(r)!=="Object"?!1:r.constructor===Object&&Object.getPrototypeOf(r)===Object.prototype}function Wf(r){return typeof r=="string"&&r.trim().length>0&&!/[;{}]/.test(r)}function v6(r,e){return r.replace(/^[ \t]*/,t=>{let i=0;for(let s of t)i+=s==="	"?4-i%4:1;return" ".repeat(Math.max(0,i-e))})}function b6(r,e){let t=`text
${r}
`,n=e(t)[0];return(n?.type==="paragraph"||n?.type==="text")&&n.raw===t}function x6(r,e,t){var n;let i=e.split(`
`),s=(n=t.isParagraphContinuation)!==null&&n!==void 0?n:(a=>b6(a,t.blockTokens)),o=0;for(let a of i){if(!a.trim()||!s(a))break;o+=1}return{mainContent:[r,...i.slice(0,o).map(a=>a.trimStart())].join(`
`),nestedContent:i.slice(o).join(`
`)}}function r0(r,e,t){let n=r.split(`
`),i=[],s="",o=0,a=e.baseIndentSize||2;for(;o<n.length;){let u=n[o],d=u.match(e.itemPattern);if(!d){if(i.length>0)break;if(u.trim()===""){o+=1,s=`${s}${u}
`;continue}else return}let h=e.extractItemData(d),{indentLevel:f,mainContent:g}=h;s=`${s}${u}
`;let y=[g];for(o+=1;o<n.length;){var l;let A=n[o];if(A.trim()===""){var c;let T=n.slice(o+1).findIndex(z=>z.trim()!=="");if(T===-1)break;if((((c=n[o+1+T].match(/^(\s*)/))===null||c===void 0||(c=c[1])===null||c===void 0?void 0:c.length)||0)>f){y.push(A),s=`${s}${A}
`,o+=1;continue}else break}if((((l=A.match(/^(\s*)/))===null||l===void 0||(l=l[1])===null||l===void 0?void 0:l.length)||0)>f)y.push(A),s=`${s}${A}
`,o+=1;else break}let b,w=y.slice(1);if(w.length>0){let A=x6(g,w.map(z=>v6(z,f+a)).join(`
`),t);h.mainContent=A.mainContent;let T=A.nestedContent;T.trim()&&(e.customNestedParser?b=e.customNestedParser(T):b=t.blockTokens(T))}let C=e.createToken(h,b);i.push(C)}if(i.length!==0)return{items:i,raw:s.slice(0,r.length)}}var lf=4;function cf(r){let e=0;for(let t of r)e=t==="	"?e+lf-e%lf:e+1;return e}function n0(r,e,t,n,i){if(!r||!Array.isArray(r.content))return"";let s=typeof t=="function"?t(n):t,[o,...a]=r.content,l=e.renderChildren([o]),c=`${s}${i?.indentMainContent?l.split(`
`).map((u,d)=>d===0?u:e.indent(u)).join(`
`):l}`;return a&&a.length>0&&a.forEach((u,d)=>{var h,f;let g=(h=(f=e.renderChild)===null||f===void 0?void 0:f.call(e,u,d+1))!==null&&h!==void 0?h:e.renderChildren([u]);if(g!=null){let y=w=>{if(!i?.alignNestedToPrefix)return e.indent(w);let C=e.indent(""),A=cf(s);return(cf(C)>=A?C:" ".repeat(A))+w},b=g.split(`
`).map(w=>y(w||"")).join(`
`);c+=u.type==="paragraph"?`

${b}`:`
${b}`}}),c}function Uf(r,e){let t={...r};return Ws(r)&&Ws(e)&&Object.keys(e).forEach(n=>{Ws(e[n])&&Ws(r[n])?t[n]=Uf(r[n],e[n]):t[n]=e[n]}),t}function w6(r,e,t={}){let{state:n}=e,{doc:i,tr:s}=n,o=r;i.descendants((a,l)=>{let c=s.mapping.map(l),u=s.mapping.map(l)+a.nodeSize,d=null;if(a.marks.forEach(f=>{if(f!==o)return!1;d=f}),!d)return;let h=!1;if(Object.keys(t).forEach(f=>{t[f]!==d.attrs[f]&&(h=!0)}),h){let f=r.type.create({...r.attrs,...t});s.removeMark(c,u,r.type),s.addMark(c,u,f)}}),s.docChanged&&e.view.dispatch(s)}var tr=class{constructor(r){var e;this.find=r.find,this.handler=r.handler,this.undoable=(e=r.undoable)!==null&&e!==void 0?e:!0}},k6=(r,e)=>{if(Jl(e))return e.exec(r);let t=e(r);if(!t)return null;let n=[t.text];return n.index=t.index,n.input=r,n.data=t.data,t.replaceWith&&(t.text.includes(t.replaceWith)||console.warn('[tiptap warn]: "inputRuleMatch.replaceWith" must be part of "inputRuleMatch.text".'),n.push(t.replaceWith)),n};function S6(r){let{editor:e,from:t,to:n,text:i,insertText:s}=r;if(!s)return{inputTransaction:null,tr:e.view.state.tr};let o=e.view.state.tr.insertText(i,t,n);return{inputTransaction:o,tr:Wr.create({doc:o.doc,selection:o.selection,storedMarks:o.storedMarks}).tr}}function M6(r){let{editor:e,from:t,to:n,text:i,rule:s,match:o,plugin:a,insertText:l}=r,{view:c}=e,{inputTransaction:u,tr:d}=S6({editor:e,from:t,to:n,text:i,insertText:l}),h=u?t+i.length:n,f=Xs({state:c.state,transaction:d}),g={from:t-(o[0].length-i.length),to:h},{commands:y,chain:b,can:w}=new Rn({editor:e,state:f});return s.handler({state:f,range:g,match:o,commands:y,chain:b,can:w})===null||!d.steps.length?!1:(u&&(c.dispatch(u),!c.state.doc.eq(u.doc))||(qh(d),d.setMeta("inputRule",!0),s.undoable&&d.setMeta(a,{transform:d,from:t,to:h,text:i}),c.dispatch(d)),!0)}function C6(r,e,t){let n=e[0].length-t.length;if(n<=0)return!0;let i=r.parentOffset-n;return i>=0&&r.parent.textBetween(i,r.parentOffset)===e[0].slice(0,n)}function Us(r){var e;let{editor:t,from:n,to:i,text:s,rules:o,plugin:a,insertText:l}=r,{view:c}=t;if(c.composing)return!1;let u=c.state.doc.resolve(n);if(u.parent.type.spec.code||!((e=u.nodeBefore||u.nodeAfter)===null||e===void 0)&&e.marks.find(h=>h.type.spec.code))return!1;let d=w3(u)+s;for(let h of o){let f=k6(d,h.find);if(!(!f||!C6(u,f,s))&&M6({editor:t,from:n,to:i,text:s,rule:h,match:f,plugin:a,insertText:l}))return!0}return!1}function A6(r){let{editor:e,rules:t}=r,n=new Q({state:{init(){return null},apply(i,s,o){var a;let l=i.getMeta(n);if(l)return l;if(s&&(!((a=i.getMeta("appendedTransaction"))===null||a===void 0)&&a.getMeta(n))){let u=new Xt(s.transform.before);for(let d of[...s.transform.steps,...i.steps])u.step(d);return{...s,transform:u}}let c=i.getMeta("applyInputRules");return c&&setTimeout(()=>{let{text:u}=c;typeof u=="string"?u=u:u=Zl(E.from(u),o.schema);let{from:d}=c,h=d+u.length;Us({editor:e,from:d,to:h,text:u,rules:t,plugin:n})}),i.selectionSet||i.docChanged?null:s}},props:{handleTextInput(i,s,o,a){return Us({editor:e,from:s,to:o,text:a,rules:t,plugin:n,insertText:!0})},handleDOMEvents:{compositionend:i=>(setTimeout(()=>{let{$cursor:s}=i.state.selection;s&&Us({editor:e,from:s.pos,to:s.pos,text:"",rules:t,plugin:n})}),!1)},handleKeyDown(i,s){if(s.key!=="Enter")return!1;let{$cursor:o}=i.state.selection;return o?Us({editor:e,from:o.pos,to:o.pos,text:`
`,rules:t,plugin:n}):!1}},isInputRules:!0});return n}var i0=class{constructor(r={}){this.type="extendable",this.parent=null,this.child=null,this.name="",this.config={name:this.name},this.config={...this.config,...r},this.name=this.config.name}get options(){return{...ie(K(this,"addOptions",{name:this.name}))}}get storage(){return{...ie(K(this,"addStorage",{name:this.name,options:this.options}))}}configure(r={}){let e=this.extend({...this.config,addOptions:()=>Uf(this.options,r)});return e.name=this.name,e.parent=this.parent,this.child=null,e}extend(r={}){let e=new this.constructor({...this.config,...r});return e.parent=this,this.child=e,e.name="name"in r?r.name:e.parent.name,e}},at=class Kf extends i0{constructor(...e){super(...e),this.type="mark"}static create(e={}){let t=typeof e=="function"?e():e;return new Kf(t)}static handleExit({editor:e,mark:t}){let{tr:n}=e.state,i=e.state.selection.$from;if(i.pos===i.end()){let s=i.marks();if(!s.find(a=>a?.type.name===t.name))return!1;let o=s.find(a=>a?.type.name===t.name);return o&&n.removeStoredMark(o),n.insertText(" ",i.pos),e.view.dispatch(n),!0}return!1}configure(e){return super.configure(e)}extend(e){let t=typeof e=="function"?e():e;return super.extend(t)}},s0=class{constructor(r){this.find=r.find,this.handler=r.handler}},T6=(r,e,t)=>{if(Jl(e))return[...r.matchAll(e)];let n=e(r,t);return n?n.map(i=>{let s=[i.text];return s.index=i.index,s.input=r,s.data=i.data,i.replaceWith&&(i.text.includes(i.replaceWith)||console.warn('[tiptap warn]: "pasteRuleMatch.replaceWith" must be part of "pasteRuleMatch.text".'),s.push(i.replaceWith)),s}):[]};function E6(r){let{editor:e,state:t,from:n,to:i,rule:s,pasteEvent:o,dropEvent:a}=r,{commands:l,chain:c,can:u}=new Rn({editor:e,state:t}),d=[];return t.doc.nodesBetween(n,i,(h,f)=>{var g,y,b,w;if(!((g=h.type)===null||g===void 0||(g=g.spec)===null||g===void 0)&&g.code||!(h.isText||h.isTextblock||h.isInline))return;let C=(y=(b=(w=h.content)===null||w===void 0?void 0:w.size)!==null&&b!==void 0?b:h.nodeSize)!==null&&y!==void 0?y:0,A=Math.max(n,f),T=Math.min(i,f+C);if(A>=T)return;let z=h.isText?h.text||"":h.textBetween(A-f,T-f,void 0,"￼");T6(z,s.find,o).forEach(q=>{if(q.index===void 0)return;let V=A+q.index+1,P=V+q[0].length,j={from:t.tr.mapping.map(V),to:t.tr.mapping.map(P)},W=s.handler({state:t,range:j,match:q,commands:l,chain:c,can:u,pasteEvent:o,dropEvent:a});d.push(W)})}),d.every(h=>h!==null)}var En=null,N6=r=>{var e;let t=new ClipboardEvent("paste",{clipboardData:new DataTransfer});return(e=t.clipboardData)===null||e===void 0||e.setData("text/html",r),t};function O6(r){let{editor:e,rules:t}=r,n=null,i=!1,s=!1,o=typeof ClipboardEvent<"u"?new ClipboardEvent("paste"):null,a;try{a=typeof DragEvent<"u"?new DragEvent("drop"):null}catch{a=null}let l=({state:c,from:u,to:d,rule:h,pasteEvt:f})=>{let g=c.tr,y=Xs({state:c,transaction:g});if(!(!E6({editor:e,state:y,from:Math.max(u-1,0),to:d.b-1,rule:h,pasteEvent:f,dropEvent:a})||!g.steps.length)){try{a=typeof DragEvent<"u"?new DragEvent("drop"):null}catch{a=null}return o=typeof ClipboardEvent<"u"?new ClipboardEvent("paste"):null,g}};return e.on("destroy",()=>{En===e&&(En=null)}),t.map(c=>new Q({view(u){let d=f=>{var g;n=!((g=u.dom.parentElement)===null||g===void 0)&&g.contains(f.target)?u.dom.parentElement:null,n&&(En=e)},h=()=>{En&&(En=null)};return window.addEventListener("dragstart",d),window.addEventListener("dragend",h),{destroy(){window.removeEventListener("dragstart",d),window.removeEventListener("dragend",h)}}},props:{handleDOMEvents:{drop:(u,d)=>{if(s=n===u.dom.parentElement,a=d,!s){let h=En;h?.isEditable&&setTimeout(()=>{if(h.isDestroyed)return;let f=h.state.selection;f&&h.commands.deleteRange({from:f.from,to:f.to})},10)}return!1},paste:(u,d)=>{var h;let f=(h=d.clipboardData)===null||h===void 0?void 0:h.getData("text/html");return o=d,i=!!f?.includes("data-pm-slice"),!1}}},appendTransaction:(u,d,h)=>{let f=u[0],g=f.getMeta("uiEvent")==="paste"&&!i,y=f.getMeta("uiEvent")==="drop"&&!s,b=f.getMeta("applyPasteRules"),w=!!b;if(!g&&!y&&!w)return;if(w){let{text:T}=b;typeof T=="string"?T=T:T=Zl(E.from(T),h.schema);let{from:z}=b,q=z+T.length,V=N6(T);return l({rule:c,state:h,from:z,to:{b:q},pasteEvt:V})}let C=d.doc.content.findDiffStart(h.doc.content),A=d.doc.content.findDiffEnd(h.doc.content);if(!(!g6(C)||!A||C===A.b))return l({rule:c,state:h,from:C,to:A,pasteEvt:o})}}))}var Qs=class{constructor(r,e){this.splittableMarks=[],this.nonClearableMarks=[],this.decorationManager=null,this.editor=e,this.baseExtensions=r,this.extensions=Cf(r),this.hasSchemaSpec=e.options.schemaSpec!==void 0,this.schema=g3(this.extensions,e,e.options.schemaSpec),this.setupExtensions()}get commands(){return this.extensions.reduce((r,e)=>{let t=K(e,"addCommands",{name:e.name,options:e.options,storage:this.editor.extensionStorage[e.name],editor:this.editor,type:Tn(e.name,this.schema)});return t?{...r,...t()}:r},{})}get plugins(){let{editor:r}=this,e=Ai([...this.extensions].reverse()).flatMap(n=>{let i={name:n.name,options:n.options,storage:this.editor.extensionStorage[n.name],editor:r,type:Tn(n.name,this.schema)},s=[],o=K(n,"addKeyboardShortcuts",i),a={};if(n.type==="mark"&&K(n,"exitable",i)&&(a.ArrowRight=()=>at.handleExit({editor:r,mark:n})),o){let h=Object.fromEntries(Object.entries(o()).map(([f,g])=>[f,()=>g({editor:r})]));a={...a,...h}}let l=Ph(a);s.push(l);let c=K(n,"addInputRules",i);if(tf(n,r.options.enableInputRules)&&c){let h=c();if(h&&h.length){let f=A6({editor:r,rules:h}),g=Array.isArray(f)?f:[f];s.push(...g)}}let u=K(n,"addPasteRules",i);if(tf(n,r.options.enablePasteRules)&&u){let h=u();if(h&&h.length){let f=O6({editor:r,rules:h});s.push(...f)}}let d=K(n,"addProseMirrorPlugins",i);if(d){let h=d();s.push(...h)}return s}),t=this.createDecorationPlugin();return t&&e.push(t),e}createDecorationPlugin(){var r;let{editor:e}=this;(r=this.decorationManager)===null||r===void 0||r.destroy();let t=[];return this.extensions.forEach(n=>{let i=K(n,"addDecorations",{name:n.name,options:n.options,storage:this.editor.extensionStorage[n.name],editor:e,type:Tn(n.name,this.schema)});i&&t.push({name:n.name,addDecorations:i})}),this.decorationManager=new p6({editor:e,entries:t}),this.decorationManager.plugin}get attributes(){let r=Ql(this.extensions);return this.hasSchemaSpec?Sf(r,this.schema):r}get nodeViews(){let{editor:r}=this,{nodeExtensions:e}=In(this.extensions);return Object.fromEntries(e.filter(t=>!!K(t,"addNodeView")).map(t=>{let n=this.attributes.filter(a=>a.type===t.name),i=K(t,"addNodeView",{name:t.name,options:t.options,storage:this.editor.extensionStorage[t.name],editor:r,type:Re(t.name,this.schema)});if(!i)return[];let s=i();if(!s)return[];let o=(a,l,c,u,d)=>{let h=kr(a,n);return s({node:a,view:l,getPos:c,decorations:u,innerDecorations:d,editor:r,extension:t,HTMLAttributes:h})};return[t.name,o]}))}dispatchTransaction(r){let{editor:e}=this;return Ai([...this.extensions].reverse()).reduceRight((t,n)=>{let i={name:n.name,options:n.options,storage:this.editor.extensionStorage[n.name],editor:e,type:Tn(n.name,this.schema)},s=K(n,"dispatchTransaction",i);return s?o=>{s.call(i,{transaction:o,next:t})}:t},r)}transformPastedHTML(r){let{editor:e}=this;return Ai([...this.extensions]).reduce((t,n)=>{let i={name:n.name,options:n.options,storage:this.editor.extensionStorage[n.name],editor:e,type:Tn(n.name,this.schema)},s=K(n,"transformPastedHTML",i);return s?(o,a)=>{let l=t(o,a);return s.call(i,l)}:t},r||(t=>t))}get markViews(){let{editor:r}=this,{markExtensions:e}=In(this.extensions);return Object.fromEntries(e.filter(t=>!!K(t,"addMarkView")).map(t=>{let n=this.attributes.filter(o=>o.type===t.name),i=K(t,"addMarkView",{name:t.name,options:t.options,storage:this.editor.extensionStorage[t.name],editor:r,type:er(t.name,this.schema)});if(!i)return[];let s=(o,a,l)=>{let c=kr(o,n);return i()({mark:o,view:a,inline:l,editor:r,extension:t,HTMLAttributes:c,updateAttributes:u=>{w6(o,r,u)}})};return[t.name,s]}))}destroy(){var r;(r=this.decorationManager)===null||r===void 0||r.destroy(),this.extensions.forEach(e=>{let t=e;for(;t.parent;){let n=t.parent;n.child===t&&(n.child=null),t=n}}),this.extensions=[],this.baseExtensions=[],this.decorationManager=null,this.schema=null,this.editor=null}setupExtensions(){let r=this.extensions;this.editor.extensionStorage=Object.fromEntries(r.map(e=>[e.name,e.storage])),r.forEach(e=>{let t={name:e.name,options:e.options,storage:this.editor.extensionStorage[e.name],editor:this.editor,type:Tn(e.name,this.schema)};if(e.type==="mark"){var n,i;(!((n=ie(K(e,"keepOnSplit",t)))!==null&&n!==void 0)||n)&&this.splittableMarks.push(e.name),!((i=ie(K(e,"clearable",t)))!==null&&i!==void 0)||i||this.nonClearableMarks.push(e.name)}let s=K(e,"onBeforeCreate",t),o=K(e,"onCreate",t),a=K(e,"onUpdate",t),l=K(e,"onSelectionUpdate",t),c=K(e,"onTransaction",t),u=K(e,"onFocus",t),d=K(e,"onBlur",t),h=K(e,"onDestroy",t);s&&this.editor.on("beforeCreate",s),o&&this.editor.on("create",o),a&&this.editor.on("update",a),l&&this.editor.on("selectionUpdate",l),c&&this.editor.on("transaction",c),u&&this.editor.on("focus",u),d&&this.editor.on("blur",d),h&&this.editor.on("destroy",h)})}};Qs.resolve=Cf;Qs.sort=Ai;Qs.flatten=Yl;var ce=class Gf extends i0{constructor(...e){super(...e),this.type="extension"}static create(e={}){let t=typeof e=="function"?e():e;return new Gf(t)}configure(e){return super.configure(e)}extend(e){let t=typeof e=="function"?e():e;return super.extend(t)}},R6=ce.create({name:"clipboardTextSerializer",addOptions(){return{blockSeparator:void 0}},addProseMirrorPlugins(){return[new Q({key:new re("clipboardTextSerializer"),props:{clipboardTextSerializer:()=>{let{editor:r}=this,{state:e,schema:t}=r,{doc:n,selection:i}=e,s=Tf(t),{blockSeparator:o}=this.options,a={...o!==void 0?{blockSeparator:o}:{},textSerializers:s};return[...i.ranges].sort((l,c)=>l.$from.pos-c.$from.pos).map(({$from:l,$to:c})=>Af(n,{from:l.pos,to:c.pos},a)).join(o??`

`)}}})]}}),D6=ce.create({name:"commands",addCommands(){return{...Q3}}}),I6=ce.create({name:"delete",onUpdate({transaction:r,appendedTransactions:e}){var t,n;let i=()=>{var s,o,a;if((s=(o=this.editor.options.coreExtensionOptions)===null||o===void 0||(o=o.delete)===null||o===void 0||(a=o.filterTransaction)===null||a===void 0?void 0:a.call(o,r))!==null&&s!==void 0?s:r.getMeta("y-sync$"))return;let l=_l(r.before,[r,...e]);Ln(l).forEach(u=>{l.mapping.mapResult(u.oldRange.from).deletedAfter&&l.mapping.mapResult(u.oldRange.to).deletedBefore&&l.before.nodesBetween(u.oldRange.from,u.oldRange.to,(d,h)=>{let f=h+d.nodeSize-2,g=u.oldRange.from<=h&&f<=u.oldRange.to;this.editor.emit("delete",{type:"node",node:d,from:h,to:f,newFrom:l.mapping.map(h),newTo:l.mapping.map(f),deletedRange:u.oldRange,newRange:u.newRange,partial:!g,editor:this.editor,transaction:r,combinedTransform:l})})});let c=l.mapping;l.steps.forEach((u,d)=>{if(u instanceof Ot){var h,f;let g=c.slice(d).map(u.from,-1),y=c.slice(d).map(u.to),b=c.invert().map(g,-1),w=c.invert().map(y),C=g>0?(h=l.doc.nodeAt(g-1))===null||h===void 0?void 0:h.marks.some(T=>T.eq(u.mark)):!1,A=(f=l.doc.nodeAt(y))===null||f===void 0?void 0:f.marks.some(T=>T.eq(u.mark));this.editor.emit("delete",{type:"mark",mark:u.mark,from:u.from,to:u.to,deletedRange:{from:b,to:w},newRange:{from:g,to:y},partial:!!(A||C),editor:this.editor,transaction:r,combinedTransform:l})}})};!((t=(n=this.editor.options.coreExtensionOptions)===null||n===void 0||(n=n.delete)===null||n===void 0?void 0:n.async)!==null&&t!==void 0)||t?setTimeout(i,0):i()}}),z6=ce.create({name:"drop",addProseMirrorPlugins(){return[new Q({key:new re("tiptapDrop"),props:{handleDrop:(r,e,t,n)=>{this.editor.emit("drop",{editor:this.editor,event:e,slice:t,moved:n})}}})]}}),L6=ce.create({name:"editable",addProseMirrorPlugins(){return[new Q({key:new re("editable"),props:{editable:()=>this.editor.options.editable}})]}}),B6=new re("focusEvents"),P6=ce.create({name:"focusEvents",addProseMirrorPlugins(){let{editor:r}=this;return[new Q({key:B6,props:{handleDOMEvents:{focus:(e,t)=>{r.isFocused=!0;let n=r.state.tr.setMeta("focus",{event:t}).setMeta("addToHistory",!1);return e.dispatch(n),!1},blur:(e,t)=>{r.isFocused=!1;let n=r.state.tr.setMeta("blur",{event:t}).setMeta("addToHistory",!1);return e.dispatch(n),!1}}}})]}});function $6(){return new Q({key:new re("androidDelete"),props:{handleDOMEvents:{input(r,e){if(!Wl()||e.inputType!=="deleteContentBackward")return!1;let{domObserver:t}=r;return t.forceFlush(),t.flush(),!1}}}})}function H6(r){let{empty:e,from:t,to:n}=r.selection;return e?!1:t===G.atStart(r.doc).from&&n===G.atEnd(r.doc).to}var F6=ce.create({name:"keymap",addKeyboardShortcuts(){let r=()=>this.editor.commands.first(({commands:o})=>[()=>o.undoInputRule(),()=>o.command(({tr:a})=>{let{selection:l,doc:c}=a,{empty:u,$anchor:d}=l,{pos:h,parent:f}=d,g=d.parent.isTextblock&&h>0?a.doc.resolve(h-1):d,y=g.parent.type.spec.isolating,b=d.pos-d.parentOffset,w=y&&g.parent.childCount===1?b===d.pos:G.atStart(c).from===h;return!u||!f.type.isTextblock||f.textContent.length||!w||w&&d.parent.type.name==="paragraph"?!1:o.clearNodes()}),()=>o.deleteSelection(),()=>o.joinBackward(),()=>o.selectNodeBackward()]),e=()=>this.editor.commands.first(({commands:o})=>[()=>o.deleteSelection(),()=>o.deleteCurrentNode(),()=>o.joinForward(),()=>o.selectNodeForward()]),n={Enter:()=>this.editor.commands.first(({commands:o})=>[()=>o.newlineInCode(),()=>o.createParagraphNear(),()=>o.liftEmptyBlock(),()=>o.splitBlock()]),"Mod-Enter":()=>this.editor.commands.exitCode(),Backspace:r,"Mod-Backspace":r,"Shift-Backspace":r,Delete:e,"Mod-Delete":e,"Mod-a":()=>this.editor.commands.selectAll()},i={...n},s={...n,"Ctrl-h":r,"Alt-Backspace":r,"Ctrl-d":e,"Ctrl-Alt-Backspace":e,"Alt-Delete":e,"Alt-d":e,"Ctrl-a":()=>this.editor.commands.selectTextblockStart(),"Ctrl-e":()=>this.editor.commands.selectTextblockEnd()};return Js()||xf()?s:i},addProseMirrorPlugins(){return[$6(),new Q({key:new re("clearDocument"),appendTransaction:(r,e,t)=>{if(r.some(l=>l.getMeta("composition")))return;let n=r.some(l=>l.docChanged)&&!e.doc.eq(t.doc),i=r.some(l=>l.getMeta("preventClearDocument"));if(!n||i||!H6(e)||!Bn(t.doc))return;let s=t.tr,o=Xs({state:t,transaction:s}),{commands:a}=new Rn({editor:this.editor,state:o});if(a.clearNodes(),!(!s.steps.length&&!t.storedMarks))return s.setStoredMarks(null)}})]}}),q6=ce.create({name:"paste",addProseMirrorPlugins(){return[new Q({key:new re("tiptapPaste"),props:{handlePaste:(r,e,t)=>{this.editor.emit("paste",{editor:this.editor,event:e,slice:t})}}})]}}),j6=ce.create({name:"tabindex",addOptions(){return{value:void 0}},addProseMirrorPlugins(){return[new Q({key:new re("tabindex"),props:{attributes:()=>{var r;return!this.editor.isEditable&&this.options.value===void 0?{}:{tabindex:(r=this.options.value)!==null&&r!==void 0?r:"0"}}}})]}}),V6=ce.create({name:"textDirection",addOptions(){return{direction:void 0}},addGlobalAttributes(){if(!this.options.direction)return[];let{nodeExtensions:r}=In(this.extensions);return[{types:r.filter(e=>e.name!=="text").map(e=>e.name),attributes:{dir:{default:this.options.direction,parseHTML:e=>{let t=e.getAttribute("dir");return t&&(t==="ltr"||t==="rtl"||t==="auto")?t:this.options.direction},renderHTML:e=>e.dir?{dir:e.dir}:{}}}}]},addProseMirrorPlugins(){return[new Q({key:new re("textDirection"),props:{attributes:()=>{let r=this.options.direction;return r?{dir:r}:{}}}})]}});var uf=!1;function W6(r){if(uf)return;uf=!0;let e;try{let t=Te.fromJSON(r,{from:0,to:0});if(!M3(t))return;e=t.slice.content}catch{return}e instanceof E||console.warn("[tiptap warn]: prosemirror-model is loaded more than once. Wrapping and splitting nodes will fail. Deduplicate it in your lock file, or alias it to a single copy in your bundler.")}var U6=class Ci{get name(){return this.node.type.name}constructor(e,t,n=!1,i=null){this.currentNode=null,this.actualDepth=null,this.isBlock=n,this.resolvedPos=e,this.editor=t,this.currentNode=i}get node(){return this.currentNode||this.resolvedPos.node()}get element(){return this.editor.view.domAtPos(this.pos).node}get depth(){var e;return(e=this.actualDepth)!==null&&e!==void 0?e:this.resolvedPos.depth}get pos(){return this.resolvedPos.pos}get content(){return this.node.content}set content(e){let t=this.from,n=this.to;if(this.isBlock){if(this.content.size===0){console.error(`You can’t set content on a block node. Tried to set content on ${this.name} at ${this.pos}`);return}t=this.from+1,n=this.to-1}this.editor.commands.insertContentAt({from:t,to:n},e)}get attributes(){return this.node.attrs}get textContent(){return this.node.textContent}get size(){return this.node.nodeSize}get from(){return this.isBlock?this.pos:this.resolvedPos.start(this.resolvedPos.depth)}get range(){return{from:this.from,to:this.to}}get to(){return this.isBlock?this.pos+this.size:this.resolvedPos.end(this.resolvedPos.depth)+(this.node.isText?0:1)}get parent(){if(this.depth===0)return null;let e=this.resolvedPos.start(this.resolvedPos.depth-1),t=this.resolvedPos.doc.resolve(e);return new Ci(t,this.editor)}get before(){let e=this.resolvedPos.doc.resolve(this.from-(this.isBlock?1:2));return e.depth!==this.depth&&(e=this.resolvedPos.doc.resolve(this.from-3)),new Ci(e,this.editor)}get after(){let e=this.resolvedPos.doc.resolve(this.to+(this.isBlock?2:1));return e.depth!==this.depth&&(e=this.resolvedPos.doc.resolve(this.to+3)),new Ci(e,this.editor)}get children(){let e=[];return this.node.content.forEach((t,n)=>{let i=t.isBlock&&!t.isTextblock,s=t.isAtom&&!t.isText,o=t.isInline,a=this.pos+n+(s?0:1);if(a<0||a>this.resolvedPos.doc.nodeSize-2)return;let l=this.resolvedPos.doc.resolve(a);if(!i&&!o&&l.depth<=this.depth)return;let c=new Ci(l,this.editor,i,i||o?t:null);i&&(c.actualDepth=this.depth+1),e.push(c)}),e}get firstChild(){return this.children[0]||null}get lastChild(){let e=this.children;return e[e.length-1]||null}closest(e,t={}){let n=null,i=this.parent;for(;i&&!n;){if(i.node.type.name===e)if(Object.keys(t).length>0){let s=i.node.attrs,o=Object.keys(t);for(let a=0;a<o.length;a+=1){let l=o[a];if(s[l]!==t[l])break}}else n=i;i=i.parent}return n}querySelector(e,t={}){return this.querySelectorAll(e,t,!0)[0]||null}querySelectorAll(e,t={},n=!1){let i=[];if(!this.children||this.children.length===0)return i;let s=Object.keys(t);return this.children.forEach(o=>{n&&i.length>0||(o.node.type.name===e&&s.every(a=>t[a]===o.node.attrs[a])&&i.push(o),!(n&&i.length>0)&&(i=i.concat(o.querySelectorAll(e,t,n))))}),i}setAttribute(e){let{tr:t}=this.editor.state;t.setNodeMarkup(this.from,void 0,{...this.node.attrs,...e}),this.editor.view.dispatch(t)}},K6=`.ProseMirror {
  position: relative;
}

.ProseMirror {
  word-wrap: break-word;
  white-space: pre-wrap;
  white-space: break-spaces;
  -webkit-font-variant-ligatures: none;
  font-variant-ligatures: none;
  font-feature-settings: "liga" 0; /* the above doesn't seem to work in Edge */
}

.ProseMirror [contenteditable="false"] {
  white-space: normal;
}

.ProseMirror [contenteditable="false"] [contenteditable="true"] {
  white-space: pre-wrap;
}

.ProseMirror pre {
  white-space: pre-wrap;
}

img.ProseMirror-separator {
  display: inline !important;
  border: none !important;
  margin: 0 !important;
  width: 0 !important;
  height: 0 !important;
}

.ProseMirror-gapcursor {
  display: none;
  pointer-events: none;
  position: absolute;
  margin: 0;
}

.ProseMirror-gapcursor:after {
  content: "";
  display: block;
  position: absolute;
  top: -2px;
  width: 20px;
  border-top: 1px solid black;
  animation: ProseMirror-cursor-blink 1.1s steps(2, start) infinite;
}

@keyframes ProseMirror-cursor-blink {
  to {
    visibility: hidden;
  }
}

.ProseMirror-hideselection *::selection {
  background: transparent;
}

.ProseMirror-hideselection *::-moz-selection {
  background: transparent;
}

.ProseMirror-hideselection * {
  caret-color: transparent;
}

.ProseMirror-focused .ProseMirror-gapcursor {
  display: block;
}`,Jf=class extends r6{constructor(r={}){super(),this.css=null,this.className="tiptap",this.editorView=null,this.isFocused=!1,this.destroyed=!1,this.isInitialized=!1,this.extensionStorage={},this.instanceId=Math.random().toString(36).slice(2,9),this.hasWarnedStaleDecorationRead=!1,this.options={element:typeof document<"u"?document.createElement("div"):null,content:"",injectCSS:!0,injectNonce:void 0,extensions:[],autofocus:!1,editable:!0,textDirection:void 0,editorProps:{},parseOptions:{},coreExtensionOptions:{},enableInputRules:!0,enablePasteRules:!0,enableCoreExtensions:!0,enableContentCheck:!1,emitContentError:!1,onBeforeCreate:()=>null,onCreate:()=>null,onMount:()=>null,onUnmount:()=>null,onUpdate:()=>null,onSelectionUpdate:()=>null,onTransaction:()=>null,onFocus:()=>null,onBlur:()=>null,onDestroy:()=>null,onContentError:({error:t})=>{throw t},onPaste:()=>null,onDrop:()=>null,onDelete:()=>null,enableExtensionDispatchTransaction:!0},this.isCapturingTransaction=!1,this.capturedTransaction=null,this.utils={getUpdatedPosition:C3,createMappablePosition:A3},this.setOptions(r),this.createExtensionManager(),this.createCommandManager(),this.createSchema(),this.on("beforeCreate",this.options.onBeforeCreate),this.emit("beforeCreate",{editor:this}),this.on("mount",this.options.onMount),this.on("unmount",this.options.onUnmount),this.on("contentError",this.options.onContentError),this.on("create",this.options.onCreate),this.on("update",this.options.onUpdate),this.on("selectionUpdate",this.options.onSelectionUpdate),this.on("transaction",this.options.onTransaction),this.on("focus",this.options.onFocus),this.on("blur",this.options.onBlur),this.on("destroy",this.options.onDestroy),this.on("drop",({event:t,slice:n,moved:i})=>this.options.onDrop(t,n,i)),this.on("paste",({event:t,slice:n})=>this.options.onPaste(t,n)),this.on("delete",this.options.onDelete);let e=this.createDoc();if(!this.editorState){let t=Vl(e,this.options.autofocus);this.editorState=Wr.create({doc:e,schema:this.schema,selection:t||void 0})}W6(this.schema),this.options.element&&this.mount(this.options.element)}mount(r){if(typeof document>"u")throw new Error("[tiptap error]: The editor cannot be mounted because there is no 'document' defined in this environment.");this.createView(r),this.emit("mount",{editor:this}),this.css&&!document.head.contains(this.css)&&document.head.appendChild(this.css),window.setTimeout(()=>{this.isDestroyed||(this.options.autofocus!==!1&&this.options.autofocus!==null&&this.commands.focus(this.options.autofocus),this.emit("create",{editor:this}),this.isInitialized=!0)},0)}unmount(){if(this.editorView){this.editorState=this.editorView.state;let r=this.editorView.dom;r?.editor&&delete r.editor,this.editorView.destroy()}if(this.editorView=null,this.isInitialized=!1,this.css&&!document.querySelectorAll(`.${this.className}`).length)try{typeof this.css.remove=="function"?this.css.remove():this.css.parentNode&&this.css.parentNode.removeChild(this.css)}catch(r){console.warn("Failed to remove CSS element:",r)}this.css=null,this.emit("unmount",{editor:this})}get storage(){return this.extensionStorage}get commands(){return this.commandManager.commands}chain(){return this.commandManager?this.commandManager.chain():Rn.createFakeChain()}can(){return this.commandManager?this.commandManager.can():Rn.createFallbackCan()}injectCSS(){this.options.injectCSS&&typeof document<"u"&&(this.css=m6(K6,this.options.injectNonce))}setOptions(r={}){this.options={...this.options,...r},!(!this.editorView||!this.state||this.isDestroyed)&&(this.options.editorProps&&this.view.setProps({...this.options.editorProps,attributes:this.getEditorViewAttributes()}),this.view.updateState(this.state))}setEditable(r,e=!0){this.setOptions({editable:r}),e&&this.emit("update",{editor:this,transaction:this.state.tr,appendedTransactions:[]})}get isEditable(){return this.options.editable&&this.view&&this.view.editable}get view(){return this.editorView?this.editorView:new Proxy({state:this.editorState,updateState:r=>{this.editorState=r},dispatch:r=>{this.dispatchTransaction(r)},composing:!1,dragging:null,editable:!0,isDestroyed:!1},{get:(r,e)=>{if(this.editorView)return this.editorView[e];if(e==="state")return this.editorState;if(e in r)return Reflect.get(r,e);throw new Error(`[tiptap error]: The editor view is not available. Cannot access view['${e}']. The editor may not be mounted yet.`)}})}get state(){return Pf&&!this.hasWarnedStaleDecorationRead&&t6(this)&&(this.hasWarnedStaleDecorationRead=!0,console.warn("[tiptap warn]: `editor.state` was read while decoration `create()` was running. It returns the pre-transaction document. Use the `state` argument passed to `create()` instead. Helpers like `editor.isActive()` read `editor.state` too, so pass `state` to their standalone versions instead of calling them on the editor.")),this.editorView&&(this.editorState=this.view.state),this.editorState}registerPlugin(r,e){let t=Kl(e)?e(r,[...this.state.plugins]):[...this.state.plugins,r],n=this.state.reconfigure({plugins:t});return this.view.updateState(n),n}unregisterPlugin(r){if(this.isDestroyed)return;let e=this.state.plugins,t=e;if([].concat(r).forEach(i=>{let s=typeof i=="string"?`${i}$`:i.key;t=t.filter(o=>!o.key.startsWith(s))}),e.length===t.length)return;let n=this.state.reconfigure({plugins:t});return this.view.updateState(n),n}createExtensionManager(){var r,e;let t=[...this.options.enableCoreExtensions?[L6,R6.configure({blockSeparator:(r=this.options.coreExtensionOptions)===null||r===void 0||(r=r.clipboardTextSerializer)===null||r===void 0?void 0:r.blockSeparator}),D6,P6,F6,j6.configure({value:(e=this.options.coreExtensionOptions)===null||e===void 0||(e=e.tabindex)===null||e===void 0?void 0:e.value}),z6,q6,I6,V6.configure({direction:this.options.textDirection})].filter(n=>typeof this.options.enableCoreExtensions=="object"?this.options.enableCoreExtensions[n.name]!==!1:!0):[],...this.options.extensions].filter(n=>["extension","node","mark"].includes(n?.type));this.extensionManager=new Qs(t,this)}createCommandManager(){this.commandManager=new Rn({editor:this})}createSchema(){this.schema=this.extensionManager.schema}createDoc(){let r;try{r=Ul(this.options.content,this.schema,this.options.parseOptions,{errorOnInvalidContent:this.options.enableContentCheck})}catch(e){if(!(e instanceof Error)||!["[tiptap error]: Invalid JSON content","[tiptap error]: Invalid HTML content"].includes(e.message))throw e;let t=Ul(this.options.content,this.schema,this.options.parseOptions,{errorOnInvalidContent:!1});return this.editorState=Wr.create({doc:t,schema:this.schema,selection:Vl(t,this.options.autofocus)||void 0}),this.emit("contentError",{editor:this,error:e,disableCollaboration:()=>{"collaboration"in this.storage&&typeof this.storage.collaboration=="object"&&this.storage.collaboration&&(this.storage.collaboration.isDisabled=!0),this.options.extensions=this.options.extensions.filter(n=>n.name!=="collaboration"),this.createExtensionManager()}}),this.editorState.doc}return r}getEditorViewAttributes(){var r;let e=(r=this.options.editorProps)===null||r===void 0?void 0:r.attributes;return Kl(e)?t=>({role:"textbox",...e(t)}):{role:"textbox",...e}}createView(r){let{editorProps:e,enableExtensionDispatchTransaction:t}=this.options,n=e.dispatchTransaction||this.dispatchTransaction.bind(this),i=t?this.extensionManager.dispatchTransaction(n):n,s=e.transformPastedHTML,o=this.extensionManager.transformPastedHTML(s);this.editorView=new ki(r,{...e,attributes:this.getEditorViewAttributes(),dispatchTransaction:i,transformPastedHTML:o,state:this.editorState,markViews:this.extensionManager.markViews,nodeViews:this.extensionManager.nodeViews});let a=this.state.reconfigure({plugins:this.extensionManager.plugins});this.view.updateState(a),this.prependClass(),this.injectCSS();let l=this.view.dom;l.editor=this}createNodeViews(){this.view.isDestroyed||this.view.setProps({markViews:this.extensionManager.markViews,nodeViews:this.extensionManager.nodeViews})}prependClass(){this.view.dom.className=`${this.className} ${this.view.dom.className}`}captureTransaction(r){this.isCapturingTransaction=!0,r(),this.isCapturingTransaction=!1;let e=this.capturedTransaction;return this.capturedTransaction=null,e}dispatchTransaction(r){if(this.view.isDestroyed)return;if(this.isCapturingTransaction){if(!this.capturedTransaction){this.capturedTransaction=r;return}r.steps.forEach(c=>{var u;return(u=this.capturedTransaction)===null||u===void 0?void 0:u.step(c)});return}let{state:e,transactions:t}=this.state.applyTransaction(r),n=!this.state.selection.eq(e.selection),i=t.includes(r),s=this.state;if(this.emit("beforeTransaction",{editor:this,transaction:r,nextState:e}),!i)return;this.view.updateState(e),this.emit("transaction",{editor:this,transaction:r,appendedTransactions:t.slice(1)}),n&&this.emit("selectionUpdate",{editor:this,transaction:r});let o=t.findLast(c=>c.getMeta("focus")||c.getMeta("blur")),a=o?.getMeta("focus"),l=o?.getMeta("blur");a&&this.emit("focus",{editor:this,event:a.event,transaction:o}),l&&this.emit("blur",{editor:this,event:l.event,transaction:o}),!(r.getMeta("preventUpdate")||!t.some(c=>c.docChanged)||s.doc.eq(e.doc))&&this.emit("update",{editor:this,transaction:r,appendedTransactions:t.slice(1)})}getAttributes(r){return e0(this.state,r)}isActive(r,e){let t=typeof r=="string"?r:null,n=typeof r=="string"?e:r;return k3(this.state,t,n)}getJSON(){return this.state.doc.toJSON()}getHTML(){return Zl(this.state.doc.content,this.schema)}getText(r){let{blockSeparator:e=`

`,textSerializers:t={}}=r||{};return y3(this.state.doc,{blockSeparator:e,textSerializers:{...Tf(this.schema),...t}})}get isEmpty(){return Bn(this.state.doc)}destroy(){this.destroyed||(this.destroyed=!0,this.emit("destroy"),this.unmount(),this.removeAllListeners(),this.extensionManager.destroy(),this.extensionManager=null,this.schema=null,this.commandManager=null,this.extensionStorage={})}get isDestroyed(){var r,e;return(r=(e=this.editorView)===null||e===void 0?void 0:e.isDestroyed)!==null&&r!==void 0?r:!0}$node(r,e){var t;return((t=this.$doc)===null||t===void 0?void 0:t.querySelector(r,e))||null}$nodes(r,e){var t;return((t=this.$doc)===null||t===void 0?void 0:t.querySelectorAll(r,e))||null}$pos(r){let e=this.state.doc.resolve(r),t=r>0&&e.nodeAfter&&!e.nodeAfter.isText&&e.nodeAfter.isAtom?e.nodeAfter:null;return new U6(e,this,!1,t)}get $doc(){return this.$pos(0)}};function mt(r){return new tr({find:r.find,handler:({state:e,range:t,match:n})=>{let i=ie(r.getAttributes,void 0,n);if(i===!1||i===null)return null;let{tr:s}=e,o=n[n.length-1],a=n[0];if(o){let l=a.search(/\S/),c=t.from+a.indexOf(o),u=c+o.length;if(Ti(t.from,t.to,e.doc).filter(h=>h.mark.type.excluded.find(f=>f===r.type&&f!==h.mark.type)).filter(h=>h.to>c).length)return null;u<t.to&&s.delete(u,t.to),c>t.from&&s.delete(t.from+l,c);let d=t.from+l+o.length;s.addMark(t.from+l,d,r.type.create(i||{})),s.removeStoredMark(r.type)}},undoable:r.undoable})}function eo(r){return new tr({find:r.find,handler:({state:e,range:t,match:n})=>{let i=ie(r.getAttributes,void 0,n)||{},{tr:s}=e,o=t.from,a=t.to,l=r.type.create(i);if(n[1]){let c=o+n[0].lastIndexOf(n[1]);if(c>a?c=a:a=c+n[1].length,t.to-t.from<n[0].length){let u=n[0][n[0].length-1];s.insertText(u,o+n[0].length-1)}s.replaceWith(c,a,l)}else if(n[0]){let c=r.type.isInline?o:o-1;s.insert(c,r.type.create(i)).delete(s.mapping.map(o),s.mapping.map(a))}s.scrollIntoView()},undoable:r.undoable})}function Ei(r){return new tr({find:r.find,handler:({state:e,range:t,match:n})=>{let i=e.doc.resolve(t.from),s=ie(r.getAttributes,void 0,n)||{};if(!i.node(-1).canReplaceWith(i.index(-1),i.indexAfter(-1),r.type))return null;e.tr.delete(t.from,t.to).setBlockType(t.from,t.from,r.type,s)},undoable:r.undoable})}function Sr(r){return new tr({find:r.find,handler:({state:e,range:t,match:n,chain:i})=>{let s=ie(r.getAttributes,void 0,n)||{},o=e.tr.delete(t.from,t.to),a=o.doc.resolve(t.from).blockRange(),l=a&&pn(a,r.type,s);if(!l)return null;if(o.wrap(a,l),r.keepMarks&&r.editor){let{selection:u,storedMarks:d}=e,{splittableMarks:h}=r.editor.extensionManager,f=d||u.$to.parentOffset&&u.$from.marks();if(f){let g=f.filter(y=>h.includes(y.type.name));o.ensureMarks(g)}}if(r.keepAttributes){let u=r.type.name==="bulletList"||r.type.name==="orderedList"?"listItem":"taskList";i().updateAttributes(u,s).run()}let c=o.doc.resolve(t.from-1).nodeBefore;c&&c.type===r.type&&Mt(o.doc,t.from-1)&&(!r.joinPredicate||r.joinPredicate(n,c))&&o.join(t.from-1)},undoable:r.undoable})}var G6=r=>"touches"in r,Xf=class{constructor(r){var e,t,n,i,s,o;this.directions=["bottom-left","bottom-right","top-left","top-right"],this.minSize={height:8,width:8},this.preserveAspectRatio=!1,this.classNames={container:"",wrapper:"",handle:"",resizing:""},this.initialWidth=0,this.initialHeight=0,this.aspectRatio=1,this.isResizing=!1,this.activeHandle=null,this.startX=0,this.startY=0,this.startWidth=0,this.startHeight=0,this.isShiftKeyPressed=!1,this.lastEditableState=void 0,this.handleMap=new Map,this.handleEditorUpdate=()=>{let a=this.editor.isEditable;a!==this.lastEditableState&&(this.lastEditableState=a,a?a&&this.handleMap.size===0&&this.attachHandles():this.removeHandles())},this.handleMouseMove=a=>{if(!this.isResizing||!this.activeHandle)return;let l=a.clientX-this.startX,c=a.clientY-this.startY;this.handleResize(l,c)},this.handleTouchMove=a=>{if(!this.isResizing||!this.activeHandle)return;let l=a.touches[0];if(!l)return;let c=l.clientX-this.startX,u=l.clientY-this.startY;this.handleResize(c,u)},this.handleMouseUp=()=>{if(!this.isResizing)return;let a=this.element.offsetWidth,l=this.element.offsetHeight;this.onCommit(a,l),this.isResizing=!1,this.activeHandle=null,this.container.dataset.resizeState="false",this.classNames.resizing&&this.container.classList.remove(this.classNames.resizing),document.removeEventListener("mousemove",this.handleMouseMove),document.removeEventListener("mouseup",this.handleMouseUp),document.removeEventListener("keydown",this.handleKeyDown),document.removeEventListener("keyup",this.handleKeyUp)},this.handleKeyDown=a=>{a.key==="Shift"&&(this.isShiftKeyPressed=!0)},this.handleKeyUp=a=>{a.key==="Shift"&&(this.isShiftKeyPressed=!1)},this.node=r.node,this.editor=r.editor,this.element=r.element,this.element.draggable=!1,this.contentElement=r.contentElement,this.getPos=r.getPos,this.onResize=r.onResize,this.onCommit=r.onCommit,this.onUpdate=r.onUpdate,!((e=r.options)===null||e===void 0)&&e.min&&(this.minSize={...this.minSize,...r.options.min}),!((t=r.options)===null||t===void 0)&&t.max&&(this.maxSize=r.options.max),!(r==null||(n=r.options)===null||n===void 0)&&n.directions&&(this.directions=r.options.directions),!((i=r.options)===null||i===void 0)&&i.preserveAspectRatio&&(this.preserveAspectRatio=r.options.preserveAspectRatio),!((s=r.options)===null||s===void 0)&&s.className&&(this.classNames={container:r.options.className.container||"",wrapper:r.options.className.wrapper||"",handle:r.options.className.handle||"",resizing:r.options.className.resizing||""}),!((o=r.options)===null||o===void 0)&&o.createCustomHandle&&(this.createCustomHandle=r.options.createCustomHandle),this.wrapper=this.createWrapper(),this.container=this.createContainer(),this.applyInitialSize(),this.attachHandles(),this.editor.on("update",this.handleEditorUpdate)}get dom(){return this.container}get contentDOM(){var r;return(r=this.contentElement)!==null&&r!==void 0?r:null}update(r,e,t){return r.type!==this.node.type?!1:(this.node=r,this.onUpdate?this.onUpdate(r,e,t):!0)}destroy(){this.isResizing&&(this.container.dataset.resizeState="false",this.classNames.resizing&&this.container.classList.remove(this.classNames.resizing),document.removeEventListener("mousemove",this.handleMouseMove),document.removeEventListener("mouseup",this.handleMouseUp),document.removeEventListener("keydown",this.handleKeyDown),document.removeEventListener("keyup",this.handleKeyUp),this.isResizing=!1,this.activeHandle=null),this.editor.off("update",this.handleEditorUpdate),this.container.remove()}createContainer(){let r=document.createElement("div");return r.dataset.resizeContainer="",r.dataset.node=this.node.type.name,r.style.display=this.node.type.isInline?"inline-flex":"flex",this.classNames.container&&(r.className=this.classNames.container),r.appendChild(this.wrapper),r}createWrapper(){let r=document.createElement("div");return r.style.position="relative",r.style.display="block",r.dataset.resizeWrapper="",this.classNames.wrapper&&(r.className=this.classNames.wrapper),r.appendChild(this.element),r}createHandle(r){let e=document.createElement("div");return e.dataset.resizeHandle=r,e.style.position="absolute",this.classNames.handle&&(e.className=this.classNames.handle),e}positionHandle(r,e){let t=e.includes("top"),n=e.includes("bottom"),i=e.includes("left"),s=e.includes("right");t&&(r.style.top="0"),n&&(r.style.bottom="0"),i&&(r.style.left="0"),s&&(r.style.right="0"),(e==="top"||e==="bottom")&&(r.style.left="0",r.style.right="0"),(e==="left"||e==="right")&&(r.style.top="0",r.style.bottom="0")}attachHandles(){this.directions.forEach(r=>{let e;this.createCustomHandle?e=this.createCustomHandle(r):e=this.createHandle(r),e instanceof HTMLElement||(console.warn(`[ResizableNodeView] createCustomHandle("${r}") did not return an HTMLElement. Falling back to default handle.`),e=this.createHandle(r)),this.createCustomHandle||this.positionHandle(e,r),e.addEventListener("mousedown",t=>this.handleResizeStart(t,r)),e.addEventListener("touchstart",t=>this.handleResizeStart(t,r)),this.handleMap.set(r,e),this.wrapper.appendChild(e)})}removeHandles(){this.handleMap.forEach(r=>r.remove()),this.handleMap.clear()}applyInitialSize(){let r=this.node.attrs.width,e=this.node.attrs.height;r?(this.element.style.width=`${r}px`,this.initialWidth=r):this.initialWidth=this.element.offsetWidth,e?(this.element.style.height=`${e}px`,this.initialHeight=e):this.initialHeight=this.element.offsetHeight,this.initialWidth>0&&this.initialHeight>0&&(this.aspectRatio=this.initialWidth/this.initialHeight)}handleResizeStart(r,e){r.preventDefault(),r.stopPropagation(),this.isResizing=!0,this.activeHandle=e,G6(r)?(this.startX=r.touches[0].clientX,this.startY=r.touches[0].clientY):(this.startX=r.clientX,this.startY=r.clientY),this.startWidth=this.element.offsetWidth,this.startHeight=this.element.offsetHeight,this.startWidth>0&&this.startHeight>0&&(this.aspectRatio=this.startWidth/this.startHeight),this.getPos(),this.container.dataset.resizeState="true",this.classNames.resizing&&this.container.classList.add(this.classNames.resizing),document.addEventListener("mousemove",this.handleMouseMove),document.addEventListener("touchmove",this.handleTouchMove),document.addEventListener("mouseup",this.handleMouseUp),document.addEventListener("keydown",this.handleKeyDown),document.addEventListener("keyup",this.handleKeyUp)}handleResize(r,e){if(!this.activeHandle)return;let t=this.preserveAspectRatio||this.isShiftKeyPressed,{width:n,height:i}=this.calculateNewDimensions(this.activeHandle,r,e),s=this.applyConstraints(n,i,t);this.element.style.width=`${s.width}px`,this.element.style.height=`${s.height}px`,this.onResize&&this.onResize(s.width,s.height)}calculateNewDimensions(r,e,t){let n=this.startWidth,i=this.startHeight,s=r.includes("right"),o=r.includes("left"),a=r.includes("bottom"),l=r.includes("top");return s?n=this.startWidth+e:o&&(n=this.startWidth-e),a?i=this.startHeight+t:l&&(i=this.startHeight-t),(r==="right"||r==="left")&&(n=this.startWidth+(s?e:-e)),(r==="top"||r==="bottom")&&(i=this.startHeight+(a?t:-t)),this.preserveAspectRatio||this.isShiftKeyPressed?this.applyAspectRatio(n,i,r):{width:n,height:i}}applyConstraints(r,e,t){var n,i;if(!t){var s,o;let c=Math.max(this.minSize.width,r),u=Math.max(this.minSize.height,e);return!((s=this.maxSize)===null||s===void 0)&&s.width&&(c=Math.min(this.maxSize.width,c)),!((o=this.maxSize)===null||o===void 0)&&o.height&&(u=Math.min(this.maxSize.height,u)),{width:c,height:u}}let a=r,l=e;return a<this.minSize.width&&(a=this.minSize.width,l=a/this.aspectRatio),l<this.minSize.height&&(l=this.minSize.height,a=l*this.aspectRatio),!((n=this.maxSize)===null||n===void 0)&&n.width&&a>this.maxSize.width&&(a=this.maxSize.width,l=a/this.aspectRatio),!((i=this.maxSize)===null||i===void 0)&&i.height&&l>this.maxSize.height&&(l=this.maxSize.height,a=l*this.aspectRatio),{width:a,height:l}}applyAspectRatio(r,e,t){let n=t==="left"||t==="right",i=t==="top"||t==="bottom";return n?{width:r,height:r/this.aspectRatio}:i?{width:e*this.aspectRatio,height:e}:{width:r,height:r/this.aspectRatio}}};var oe=class _f extends i0{constructor(...e){super(...e),this.type="node"}static create(e={}){let t=typeof e=="function"?e():e;return new _f(t)}configure(e){return super.configure(e)}extend(e){let t=typeof e=="function"?e():e;return super.extend(t)}};function lt(r){return new s0({find:r.find,handler:({state:e,range:t,match:n,pasteEvent:i})=>{let s=ie(r.getAttributes,void 0,n,i);if(s===!1||s===null)return null;let{tr:o}=e,a=n[n.length-1],l=n[0],c=t.to;if(a){let u=l.search(/\S/),d=t.from+l.indexOf(a),h=d+a.length;if(Ti(t.from,t.to,e.doc).filter(f=>f.mark.type.excluded.find(g=>g===r.type&&g!==f.mark.type)).filter(f=>f.to>d).length)return null;h<t.to&&o.delete(h,t.to),d>t.from&&o.delete(t.from+u,d),c=t.from+u+a.length,o.addMark(t.from+u,c,r.type.create(s||{})),n.index!==void 0&&n.input!==void 0&&n.index+n[0].length>=n.input.length||o.removeStoredMark(r.type)}}})}var Yf=new WeakSet,Zf=new WeakSet;function Zr(r){let e=r;return Yf.add(e),e}function o0(r){return Array.isArray(r)&&Yf.has(r)}function Qf(r){return r.flatMap(e=>e==null?[]:Array.isArray(e)&&Zf.has(e)&&!o0(e)?Qf(e):[e])}function J6(r,e){if(r==="slot")return 0;if(r instanceof Function){let i=r(e);return Array.isArray(i)&&!o0(i)&&!Zf.has(i)?Zr(i):i}let{children:t,...n}=e??{};if(r==="svg")throw new Error("SVG elements are not supported in the JSX syntax, use the array syntax instead");if(Array.isArray(t)){if(o0(t))return Zr([r,n,t]);if(t.length===0)return Zr([r,n]);let i=Qf(t);return i.length===0?Zr([r,n]):Zr([r,n,...i])}return t!=null?Zr([r,n,t]):Zr([r,n])}var Pn=(r,e)=>J6(r,e);var X6=(r,e)=>{var t;let{state:n}=r,{selection:i}=n;if(!i.empty)return!1;let{$from:s}=i;if(s.parentOffset!==0)return!1;let o=s.depth-1;if(o<0)return!1;let a=s.node(o),l=s.index(o);if(l===0)return!1;if(a.type===e)return r.commands.lift(e.name);let c=a.child(l-1);if(c.type!==e||!(!((t=c.lastChild)===null||t===void 0)&&t.isTextblock))return!1;let u=s.before()-1-1;return r.commands.command(({tr:d,dispatch:h})=>{if(!h)return!0;let f=s.parent.content,g=new B(f,0,0);return d.replace(u,s.after(),g),d.setSelection($.create(d.doc,u)),d.scrollIntoView(),h(d),!0})},_6=/^\s*>\s$/,ep=oe.create({name:"blockquote",addOptions(){return{HTMLAttributes:{}}},content:"block+",group:"block",defining:!0,parseHTML(){return[{tag:"blockquote"}]},renderHTML({HTMLAttributes:r}){return Pn("blockquote",{...Z(this.options.HTMLAttributes,r),children:Pn("slot",{})})},parseMarkdown:(r,e)=>{var t;let n=(t=e.parseBlockChildren)!==null&&t!==void 0?t:e.parseChildren;return e.createNode("blockquote",void 0,n(r.tokens||[]))},renderMarkdown:(r,e)=>{if(!r.content)return"";let t=">",n=[];return r.content.forEach((i,s)=>{var o,a;let l=((o=(a=e.renderChild)===null||a===void 0?void 0:a.call(e,i,s))!==null&&o!==void 0?o:e.renderChildren([i])).split(`
`).map(c=>c.trim()===""?t:`${t} ${c}`);n.push(l.join(`
`))}),n.join(`
${t}
`)},addCommands(){return{setBlockquote:()=>({commands:r})=>r.wrapIn(this.name),toggleBlockquote:()=>({commands:r})=>r.toggleWrap(this.name),unsetBlockquote:()=>({commands:r})=>r.lift(this.name)}},addKeyboardShortcuts(){return{"Mod-Shift-b":()=>this.editor.commands.toggleBlockquote(),Backspace:()=>X6(this.editor,this.type)}},addInputRules(){return[Sr({find:_6,type:this.type})]}});var Y6=/(?:^|\s)(\*\*(?!\s+\*\*)((?:[^*]+))\*\*(?!\s+\*\*))$/,Z6=/(?:^|\s)(\*\*(?!\s+\*\*)((?:[^*]+))\*\*(?!\s+\*\*))/g,Q6=/(?:^|\s)(__(?!\s+__)((?:[^_]+))__(?!\s+__))$/,e7=/(?:^|\s)(__(?!\s+__)((?:[^_]+))__(?!\s+__))/g,tp=at.create({name:"bold",addOptions(){return{HTMLAttributes:{}}},parseHTML(){return[{tag:"strong"},{tag:"b",getAttrs:r=>r.style.fontWeight!=="normal"&&null},{style:"font-weight=400",clearMark:r=>r.type.name===this.name},{style:"font-weight",getAttrs:r=>/^(bold(er)?|[5-9]\d{2,})$/.test(r)&&null}]},renderHTML({HTMLAttributes:r}){return Pn("strong",{...Z(this.options.HTMLAttributes,r),children:Pn("slot",{})})},markdownTokenName:"strong",parseMarkdown:(r,e)=>e.applyMark("bold",e.parseInline(r.tokens||[])),markdownOptions:{htmlReopen:{open:"<strong>",close:"</strong>"}},renderMarkdown:(r,e)=>`**${e.renderChildren(r)}**`,addCommands(){return{setBold:()=>({commands:r})=>r.setMark(this.name),toggleBold:()=>({commands:r})=>r.toggleMark(this.name),unsetBold:()=>({commands:r})=>r.unsetMark(this.name)}},addKeyboardShortcuts(){return{"Mod-b":()=>this.editor.commands.toggleBold(),"Mod-B":()=>this.editor.commands.toggleBold()}},addInputRules(){return[mt({find:Y6,type:this.type}),mt({find:Q6,type:this.type})]},addPasteRules(){return[lt({find:Z6,type:this.type}),lt({find:e7,type:this.type})]}});var t7=r=>{let e=/`([^`]+)`(?!`)$/.exec(r);return!e||e.index>0&&r[e.index-1]==="`"?null:{index:e.index,text:e[0],replaceWith:e[1]}},r7=r=>{let e=/`([^`]+)`(?!`)/g,t=[],n;for(;(n=e.exec(r))!==null;)n.index>0&&r[n.index-1]==="`"||t.push({index:n.index,text:n[0],replaceWith:n[1]});return t};function n7(r){let e=new Set((r.match(/`+/g)||[]).map(n=>n.length)),t=1;for(;e.has(t);)t+=1;return t}var rp=at.create({name:"code",addOptions(){return{HTMLAttributes:{}}},excludes:"_",code:!0,exitable:!0,parseHTML(){return[{tag:"code"}]},renderHTML({HTMLAttributes:r}){return["code",Z(this.options.HTMLAttributes,r),0]},markdownTokenName:"codespan",parseMarkdown:(r,e)=>e.applyMark("code",[{type:"text",text:r.text||""}]),renderMarkdown:(r,e,t)=>{var n;if(!r.content)return"";let i=typeof(t==null||(n=t.meta)===null||n===void 0?void 0:n.markText)=="string"?t.meta.markText:"",s="`".repeat(n7(i)),o=i.startsWith("`")||i.endsWith("`")?" ":"";return`${s}${o}${e.renderChildren(r.content)}${o}${s}`},addCommands(){return{setCode:()=>({commands:r})=>r.setMark(this.name),toggleCode:()=>({commands:r})=>r.toggleMark(this.name),unsetCode:()=>({commands:r})=>r.unsetMark(this.name)}},addKeyboardShortcuts(){return{"Mod-e":()=>this.editor.commands.toggleCode()}},addInputRules(){return[mt({find:t7,type:this.type})]},addPasteRules(){return[lt({find:r7,type:this.type})]}});var a0=4,i7=/^```([a-z]+)?[\s\n]$/,s7=/^~~~([a-z]+)?[\s\n]$/,to=oe.create({name:"codeBlock",addOptions(){return{languageClassPrefix:"language-",exitOnTripleEnter:!0,exitOnArrowDown:!0,exitOnArrowUp:!0,defaultLanguage:null,enableTabIndentation:!1,tabSize:a0,HTMLAttributes:{}}},content:"text*",marks:"",group:"block",code:!0,defining:!0,addAttributes(){return{language:{default:this.options.defaultLanguage,parseHTML:r=>{var e;let{languageClassPrefix:t}=this.options;if(!t)return null;let n=[...((e=r.firstElementChild)===null||e===void 0?void 0:e.classList)||[]].filter(i=>i.startsWith(t)).map(i=>i.replace(t,""))[0];return n||null},rendered:!1}}},parseHTML(){return[{tag:"pre",preserveWhitespace:"full"}]},renderHTML({node:r,HTMLAttributes:e}){return["pre",Z(this.options.HTMLAttributes,e),["code",{class:r.attrs.language?this.options.languageClassPrefix+r.attrs.language:null},0]]},markdownTokenName:"code",parseMarkdown:(r,e)=>{var t,n;return((t=r.raw)===null||t===void 0?void 0:t.startsWith("```"))===!1&&((n=r.raw)===null||n===void 0?void 0:n.startsWith("~~~"))===!1&&r.codeBlockStyle!=="indented"?[]:e.createNode("codeBlock",{language:r.lang||null},r.text?[e.createTextNode(r.text)]:[])},renderMarkdown:(r,e)=>{var t;let n="",i=((t=r.attrs)===null||t===void 0?void 0:t.language)||"";return r.content?n=[`\`\`\`${i}`,e.renderChildren(r.content),"```"].join(`
`):n=`\`\`\`${i}

\`\`\``,n},addCommands(){return{setCodeBlock:r=>({commands:e})=>e.setNode(this.name,r),toggleCodeBlock:r=>({commands:e})=>e.toggleNode(this.name,"paragraph",r)}},addKeyboardShortcuts(){return{"Mod-Alt-c":()=>this.editor.commands.toggleCodeBlock(),Backspace:()=>{let{empty:r,$anchor:e}=this.editor.state.selection,t=e.pos===1;return!r||e.parent.type.name!==this.name?!1:t||!e.parent.textContent.length?this.editor.commands.clearNodes():!1},Tab:({editor:r})=>{var e;if(!this.options.enableTabIndentation)return!1;let t=(e=this.options.tabSize)!==null&&e!==void 0?e:a0,{state:n}=r,{selection:i}=n,{$from:s,empty:o}=i;if(s.parent.type!==this.type)return!1;let a=" ".repeat(t);return o?r.commands.insertContent(a):r.commands.command(({tr:l})=>{let{from:c,to:u}=i,d=n.doc.textBetween(c,u,`
`,`
`).split(`
`).map(h=>a+h).join(`
`);return l.replaceWith(c,u,n.schema.text(d)),!0})},"Shift-Tab":({editor:r})=>{var e;if(!this.options.enableTabIndentation)return!1;let t=(e=this.options.tabSize)!==null&&e!==void 0?e:a0,{state:n}=r,{selection:i}=n,{$from:s,empty:o}=i;return s.parent.type!==this.type?!1:o?r.commands.command(({tr:a})=>{var l;let{pos:c}=s,u=s.start(),d=s.end(),h=n.doc.textBetween(u,d,`
`,`
`).split(`
`),f=0,g=0,y=c-u;for(let A=0;A<h.length;A+=1){if(g+h[A].length>=y){f=A;break}g+=h[A].length+1}let b=((l=h[f].match(/^ */))===null||l===void 0?void 0:l[0])||"",w=Math.min(b.length,t);if(w===0)return!0;let C=u;for(let A=0;A<f;A+=1)C+=h[A].length+1;return a.delete(C,C+w),c-C<=w&&a.setSelection($.create(a.doc,C)),!0}):r.commands.command(({tr:a})=>{let{from:l,to:c}=i,u=n.doc.textBetween(l,c,`
`,`
`).split(`
`).map(d=>{var h;let f=((h=d.match(/^ */))===null||h===void 0?void 0:h[0])||"",g=Math.min(f.length,t);return d.slice(g)}).join(`
`);return a.replaceWith(l,c,n.schema.text(u)),!0})},Enter:({editor:r})=>{if(!this.options.exitOnTripleEnter)return!1;let{state:e}=r,{selection:t}=e,{$from:n,empty:i}=t;if(!i||n.parent.type!==this.type)return!1;let s=n.parentOffset===n.parent.nodeSize-2,o=n.parent.textContent.endsWith(`

`);return!s||!o?!1:r.chain().command(({tr:a})=>(a.delete(n.pos-2,n.pos),!0)).exitCode().run()},ArrowUp:({editor:r})=>{if(!this.options.exitOnArrowUp)return!1;let{state:e}=r,{selection:t}=e,{$from:n,empty:i}=t;if(!i||n.parent.type!==this.type||n.parentOffset!==0)return!1;let s=n.before();return s>0?!1:r.commands.insertDefaultBlock({pos:s})},ArrowDown:({editor:r})=>{if(!this.options.exitOnArrowDown)return!1;let{state:e}=r,{selection:t,doc:n}=e,{$from:i,empty:s}=t;if(!s||i.parent.type!==this.type||i.parentOffset!==i.parent.nodeSize-2)return!1;let o=i.after();return o===void 0?!1:n.nodeAt(o)?r.commands.command(({tr:a})=>(a.setSelection(G.near(n.resolve(o))),!0)):r.commands.exitCode()}}},addInputRules(){return[Ei({find:i7,type:this.type,getAttributes:r=>({language:r[1]})}),Ei({find:s7,type:this.type,getAttributes:r=>({language:r[1]})})]},addProseMirrorPlugins(){return[new Q({key:new re("codeBlockVSCodeHandler"),props:{handlePaste:(r,e)=>{if(!e.clipboardData||this.editor.isActive(this.type.name))return!1;let t=e.clipboardData.getData("text/plain"),n=e.clipboardData.getData("vscode-editor-data"),i=n?JSON.parse(n):void 0,s=i?.mode;if(!t||!s)return!1;let{tr:o,schema:a}=r.state,l=a.text(t.replace(/\r\n?/g,`
`));return o.replaceSelectionWith(this.type.create({language:s},l)),o.selection.$from.parent.type!==this.type&&o.setSelection($.near(o.doc.resolve(Math.max(0,o.selection.from-2)))),o.setMeta("paste",!0),r.dispatch(o),!0}}})]}});var np=oe.create({name:"doc",topNode:!0,content:"block+",renderMarkdown:(r,e)=>r.content?e.renderChildren(r.content,`

`):""});var ip=oe.create({name:"hardBreak",markdownTokenName:"br",addOptions(){return{keepMarks:!0,HTMLAttributes:{}}},inline:!0,group:"inline",selectable:!1,linebreakReplacement:!0,parseHTML(){return[{tag:"br"}]},renderHTML({HTMLAttributes:r}){return["br",Z(this.options.HTMLAttributes,r)]},renderText(){return`
`},renderMarkdown:()=>`
`,parseMarkdown:()=>({type:"hardBreak"}),addCommands(){return{setHardBreak:()=>({commands:r,chain:e,state:t,editor:n})=>r.first([()=>r.exitCode(),()=>r.command(()=>{let{selection:i,storedMarks:s}=t;if(i.$from.parent.type.spec.isolating)return!1;let{keepMarks:o}=this.options,{splittableMarks:a}=n.extensionManager,l=s||i.$to.parentOffset&&i.$from.marks();return e().insertContent({type:this.name}).command(({tr:c,dispatch:u})=>{if(u&&l&&o){let d=l.filter(h=>a.includes(h.type.name));c.ensureMarks(d)}return!0}).scrollIntoView().run()})])}},addKeyboardShortcuts(){return{"Mod-Enter":()=>this.editor.commands.setHardBreak(),"Shift-Enter":()=>this.editor.commands.setHardBreak()}}});var sp=oe.create({name:"heading",addOptions(){return{levels:[1,2,3,4,5,6],HTMLAttributes:{}}},content:"inline*",group:"block",defining:!0,addAttributes(){return{level:{default:1,rendered:!1}}},parseHTML(){return this.options.levels.map(r=>({tag:`h${r}`,attrs:{level:r}}))},renderHTML({node:r,HTMLAttributes:e}){return[`h${this.options.levels.includes(r.attrs.level)?r.attrs.level:this.options.levels[0]}`,Z(this.options.HTMLAttributes,e),0]},parseMarkdown(r,e){let t=r.depth||1;return this.options.levels.includes(t)?e.createNode("heading",{level:t},e.parseInline(r.tokens||[])):e.createNode("paragraph",void 0,e.parseInline(r.tokens||[]))},renderMarkdown:(r,e)=>{var t;let n=!((t=r.attrs)===null||t===void 0)&&t.level?parseInt(r.attrs.level,10):1,i="#".repeat(n);return r.content?`${i} ${e.renderChildren(r.content)}`:""},addCommands(){return{setHeading:r=>({commands:e})=>this.options.levels.includes(r.level)?e.setNode(this.name,r):!1,toggleHeading:r=>({commands:e})=>this.options.levels.includes(r.level)?e.toggleNode(this.name,"paragraph",r):!1}},addKeyboardShortcuts(){return this.options.levels.reduce((r,e)=>({...r,[`Mod-Alt-${e}`]:()=>this.editor.commands.toggleHeading({level:e})}),{})},addInputRules(){return this.options.levels.map(r=>Ei({find:new RegExp(`^(#{${Math.min(...this.options.levels)},${r}})\\s$`),type:this.type,getAttributes:{level:r}}))}});var op=oe.create({name:"horizontalRule",addOptions(){return{HTMLAttributes:{},nextNodeType:"paragraph"}},group:"block",parseHTML(){return[{tag:"hr"}]},renderHTML({HTMLAttributes:r}){return["hr",Z(this.options.HTMLAttributes,r)]},markdownTokenName:"hr",parseMarkdown:(r,e)=>e.createNode("horizontalRule"),renderMarkdown:()=>"---",addCommands(){return{setHorizontalRule:()=>({chain:r,state:e})=>{if(!Vf(e,e.schema.nodes[this.name]))return!1;let{selection:t}=e,{$to:n}=t,i=r();return Zs(t)?i.insertContentAt(n.pos,{type:this.name}):i.insertContent({type:this.name}),i.command(({state:s,tr:o,dispatch:a})=>{if(a){let{$to:l}=o.selection,c=l.end();if(l.nodeAfter)l.nodeAfter.isTextblock?o.setSelection($.create(o.doc,l.pos+1)):l.nodeAfter.isBlock?o.setSelection(U.create(o.doc,l.pos)):o.setSelection($.create(o.doc,l.pos));else{let u=s.schema.nodes[this.options.nextNodeType]||l.parent.type.contentMatch.defaultType,d=u?.create();d&&(o.insert(c,d),o.setSelection($.create(o.doc,c+1)))}o.scrollIntoView()}return!0}).run()}}},addInputRules(){return[eo({find:/^(?:---|—-|___\s|\*\*\*\s)$/,type:this.type})]}});var o7=/(?:^|\s)(\*(?!\s+\*)((?:[^*]+))\*(?!\s+\*))$/,a7=/(?:^|\s)(\*(?!\s+\*)((?:[^*]+))\*(?!\s+\*))/g,l7=/(?:^|\s)(_(?!\s+_)((?:[^_]+))_(?!\s+_))$/,c7=/(?:^|\s)(_(?!\s+_)((?:[^_]+))_(?!\s+_))/g,ap=at.create({name:"italic",addOptions(){return{HTMLAttributes:{}}},parseHTML(){return[{tag:"em"},{tag:"i",getAttrs:r=>r.style.fontStyle!=="normal"&&null},{style:"font-style=normal",clearMark:r=>r.type.name===this.name},{style:"font-style=italic"}]},renderHTML({HTMLAttributes:r}){return["em",Z(this.options.HTMLAttributes,r),0]},addCommands(){return{setItalic:()=>({commands:r})=>r.setMark(this.name),toggleItalic:()=>({commands:r})=>r.toggleMark(this.name),unsetItalic:()=>({commands:r})=>r.unsetMark(this.name)}},markdownTokenName:"em",parseMarkdown:(r,e)=>e.applyMark("italic",e.parseInline(r.tokens||[])),markdownOptions:{htmlReopen:{open:"<em>",close:"</em>"}},renderMarkdown:(r,e)=>`*${e.renderChildren(r)}*`,addKeyboardShortcuts(){return{"Mod-i":()=>this.editor.commands.toggleItalic(),"Mod-I":()=>this.editor.commands.toggleItalic()}},addInputRules(){return[mt({find:o7,type:this.type}),mt({find:l7,type:this.type})]},addPasteRules(){return[lt({find:a7,type:this.type}),lt({find:c7,type:this.type})]}});var u7="aaa1rp3bb0ott3vie4c1le2ogado5udhabi7c0ademy5centure6ountant0s9o1tor4d0s1ult4e0g1ro2tna4f0l1rica5g0akhan5ency5i0g1rbus3force5tel5kdn3l0ibaba4pay4lfinanz6state5y2sace3tom5m0azon4ericanexpress7family11x2fam3ica3sterdam8nalytics7droid5quan4z2o0l2partments8p0le4q0uarelle8r0ab1mco4chi3my2pa2t0e3s0da2ia2sociates9t0hleta5torney7u0ction5di0ble3o3spost5thor3o0s4w0s2x0a2z0ure5ba0by2idu3namex4d1k2r0celona5laycard4s5efoot5gains6seball5ketball8uhaus5yern5b0c1t1va3cg1n2d1e0ats2uty4er2rlin4st0buy5t2f1g1h0arti5i0ble3d1ke2ng0o3o1z2j1lack0friday9ockbuster8g1omberg7ue3m0s1w2n0pparibas9o0ats3ehringer8fa2m1nd2o0k0ing5sch2tik2on4t1utique6x2r0adesco6idgestone9oadway5ker3ther5ussels7s1t1uild0ers6siness6y1zz3v1w1y1z0h3ca0b1fe2l0l1vinklein9m0era3p2non3petown5ital0one8r0avan4ds2e0er0s4s2sa1e1h1ino4t0ering5holic7ba1n1re3c1d1enter4o1rn3f0a1d2g1h0anel2nel4rity4se2t2eap3intai5ristmas6ome4urch5i0priani6rcle4sco3tadel4i0c2y3k1l0aims4eaning6ick2nic1que6othing5ud3ub0med6m1n1o0ach3des3ffee4llege4ogne5m0mbank4unity6pany2re3uter5sec4ndos3struction8ulting7tact3ractors9oking4l1p2rsica5untry4pon0s4rses6pa2r0edit0card4union9icket5own3s1uise0s6u0isinella9v1w1x1y0mru3ou3z2dad1nce3ta1e1ing3sun4y2clk3ds2e0al0er2s3gree4livery5l1oitte5ta3mocrat6ntal2ist5si0gn4v2hl2iamonds6et2gital5rect0ory7scount3ver5h2y2j1k1m1np2o0cs1tor4g1mains5t1wnload7rive4tv2ubai3pont4rban5vag2r2z2earth3t2c0o2deka3u0cation8e1g1mail3erck5nergy4gineer0ing9terprises10pson4quipment8r0icsson6ni3s0q1tate5t1u0rovision8s2vents5xchange6pert3osed4ress5traspace10fage2il1rwinds6th3mily4n0s2rm0ers5shion4t3edex3edback6rrari3ero6i0delity5o2lm2nal1nce1ial7re0stone6mdale6sh0ing5t0ness6j1k1lickr3ghts4r2orist4wers5y2m1o0o0d1tball6rd1ex2sale4um3undation8x2r0ee1senius7l1ogans4ntier7tr2ujitsu5n0d2rniture7tbol5yi3ga0l0lery3o1up4me0s3p1rden4y2b0iz3d0n2e0a1nt0ing5orge5f1g0ee3h1i0ft0s3ves2ing5l0ass3e1obal2o4m0ail3bh2o1x2n1odaddy5ld0point6f2odyear5g0le4p1t1v2p1q1r0ainger5phics5tis4een3ipe3ocery4up4s1t1u0cci3ge2ide2tars5ru3w1y2hair2mburg5ngout5us3bo2dfc0bank7ealth0care8lp1sinki6re1mes5iphop4samitsu7tachi5v2k0t2m1n1ockey4ldings5iday5medepot5goods5s0ense7nda3rse3spital5t0ing5t0els3mail5use3w2r1sbc3t1u0ghes5yatt3undai7ibm2cbc2e1u2d1e0ee3fm2kano4l1m0amat4db2mo0bilien9n0c1dustries8finiti5o2g1k1stitute6urance4e4t0ernational10uit4vestments10o1piranga7q1r0ish4s0maili5t0anbul7t0au2v3jaguar4va3cb2e0ep2tzt3welry6io2ll2m0p2nj2o0bs1urg4t1y2p0morgan6rs3uegos6kaufen5ddi3e0rryhotels6properties14fh2g1h1i0a1ds2m1ndle4tchen5wi3m1n1oeln3matsu5sher5p0mg2n2r0d1ed3uokgroup8w1y0oto4z2la0caixa5mborghini8er3nd0rover6xess5salle5t0ino3robe5w0yer5b1c1ds2ease3clerc5frak4gal2o2xus4gbt3i0dl2fe0insurance9style7ghting6ke2lly3mited4o2ncoln4k2ve1ing5k1lc1p2oan0s3cker3us3l1ndon4tte1o3ve3pl0financial11r1s1t0d0a3u0ndbeck6xe1ury5v1y2ma0drid4if1son4keup4n0agement7go3p1rket0ing3s4riott5shalls7ttel5ba2c0kinsey7d1e0d0ia3et2lbourne7me1orial6n0u2rck0msd7g1h1iami3crosoft7l1ni1t2t0subishi9k1l0b1s2m0a2n1o0bi0le4da2e1i1m1nash3ey2ster5rmon3tgage6scow4to0rcycles9v0ie4p1q1r1s0d2t0n1r2u0seum3ic4v1w1x1y1z2na0b1goya4me2vy3ba2c1e0c1t0bank4flix4work5ustar5w0s2xt0direct7us4f0l2g0o2hk2i0co2ke1on3nja3ssan1y5l1o0kia3rton4w0ruz3tv4p1r0a1w2tt2u1yc2z2obi1server7ffice5kinawa6layan0group9lo3m0ega4ne1g1l0ine5oo2pen3racle3nge4g0anic5igins6saka4tsuka4t2vh3pa0ge2nasonic7ris2s1tners4s1y3y2ccw3e0t2f0izer5g1h0armacy6d1ilips5one2to0graphy6s4ysio5ics1tet2ures6d1n0g1k2oneer5zza4k1l0ace2y0station9umbing5s3m1n0c2ohl2ker3litie5rn2st3r0axi3ess3ime3o0d0uctions8f1gressive8mo2perties3y5tection8u0dential9s1t1ub2w0c2y2qa1pon3uebec3st5racing4dio4e0ad1lestate6tor2y4cipes5d0umbrella9hab3ise0n3t2liance6n0t0als5pair3ort3ublican8st0aurant8view0s5xroth6ich0ardli6oh3l1o1p2o0cks3deo3gers4om3s0vp3u0gby3hr2n2w0e2yukyu6sa0arland6fe0ty4kura4le1on3msclub4ung5ndvik0coromant12ofi4p1rl2s1ve2xo3b0i1s2c0b1haeffler7midt4olarships8ol3ule3warz5ience5ot3d1e0arch3t2cure1ity6ek2lect4ner3rvices6ven3w1x0y3fr2g1h0angrila6rp3ell3ia1ksha5oes2p0ping5uji3w3i0lk2na1gles5te3j1k0i0n2y0pe4l0ing4m0art3ile4n0cf3o0ccer3ial4ftbank4ware6hu2lar2utions7ng1y2y2pa0ce3ort2t3r0l2s1t0ada2ples4r1tebank4farm7c0group6ockholm6rage3e3ream4udio2y3yle4u0cks3pplies3y2ort5rf1gery5zuki5v1watch4iss4x1y0dney4stems6z2tab1ipei4lk2obao4rget4tamotors6r2too4x0i3c0i2d0k2eam2ch0nology8l1masek5nnis4va3f1g1h0d1eater2re6iaa2ckets5enda4ps2res2ol4j0maxx4x2k0maxx5l1m0all4n1o0day3kyo3ols3p1ray3shiba5tal3urs3wn2yota3s3r0ade1ing4ining5vel0ers0insurance16ust3v2t1ube2i1nes3shu4v0s2w1z2ua1bank3s2g1k1nicom3versity8o2ol2ps2s1y1z2va0cations7na1guard7c1e0gas3ntures6risign5mögensberater2ung14sicherung10t2g1i0ajes4deo3g1king4llas4n1p1rgin4sa1ion4va1o3laanderen9n1odka3lvo3te1ing3o2yage5u2wales2mart4ter4ng0gou5tch0es6eather0channel12b0cam3er2site5d0ding5ibo2r3f1hoswho6ien2ki2lliamhill9n0dows4e1ners6me2oodside6rk0s2ld3w2s1tc1f3xbox3erox4ihuan4n2xx2yz3yachts4hoo3maxun5ndex5e1odobashi7ga2kohama6u0tube6t1un3za0ppos4ra3ero3ip2m1one3uerich6w2",d7="ελ1υ2бг1ел3дети4ею2католик6ом3мкд2он1сква6онлайн5рг3рус2ф2сайт3рб3укр3қаз3հայ3ישראל5קום3ابوظبي5رامكو5لاردن4بحرين5جزائر5سعودية6عليان5مغرب5مارات5یران5بارت2زار4يتك3ھارت5تونس4سودان3رية5شبكة4عراق2ب2مان4فلسطين6قطر3كاثوليك6وم3مصر2ليسيا5وريتانيا7قع4همراه5پاکستان7ڀارت4कॉम3नेट3भारत0म्3ोत5संगठन5বাংলা5ভারত2ৰত4ਭਾਰਤ4ભારત4ଭାରତ4இந்தியா6லங்கை6சிங்கப்பூர்11భారత్5ಭಾರತ4ഭാരതം5ලංකා4คอม3ไทย3ລາວ3გე2みんな3アマゾン4クラウド4グーグル4コム2ストア3セール3ファッション6ポイント4世界2中信1国1國1文网3亚马逊3企业2佛山2信息2健康2八卦2公司1益2台湾1灣2商城1店1标2嘉里0大酒店5在线2大拿2天主教3娱乐2家電2广东2微博2慈善2我爱你3手机2招聘2政务1府2新加坡2闻2时尚2書籍2机构2淡马锡3游戏2澳門2点看2移动2组织机构4网址1店1站1络2联通2谷歌2购物2通販2集团2電訊盈科4飞利浦3食品2餐厅2香格里拉3港2닷넷1컴2삼성2한국2",f0="numeric",p0="ascii",m0="alpha",Oi="asciinumeric",Ni="alphanumeric",g0="domain",fp="emoji",h7="scheme",f7="slashscheme",l0="whitespace";function p7(r,e){return r in e||(e[r]=[]),e[r]}function en(r,e,t){e[f0]&&(e[Oi]=!0,e[Ni]=!0),e[p0]&&(e[Oi]=!0,e[m0]=!0),e[Oi]&&(e[Ni]=!0),e[m0]&&(e[Ni]=!0),e[Ni]&&(e[g0]=!0),e[fp]&&(e[g0]=!0);for(let n in e){let i=p7(n,t);i.indexOf(r)<0&&i.push(r)}}function m7(r,e){let t={};for(let n in e)e[n].indexOf(r)>=0&&(t[n]=!0);return t}function it(r=null){this.j={},this.jr=[],this.jd=null,this.t=r}it.groups={};it.prototype={accepts(){return!!this.t},go(r){let e=this,t=e.j[r];if(t)return t;for(let n=0;n<e.jr.length;n++){let i=e.jr[n][0],s=e.jr[n][1];if(s&&i.test(r))return s}return e.jd},has(r,e=!1){return e?r in this.j:!!this.go(r)},ta(r,e,t,n){for(let i=0;i<r.length;i++)this.tt(r[i],e,t,n)},tr(r,e,t,n){n=n||it.groups;let i;return e&&e.j?i=e:(i=new it(e),t&&n&&en(e,t,n)),this.jr.push([r,i]),i},ts(r,e,t,n){let i=this,s=r.length;if(!s)return i;for(let o=0;o<s-1;o++)i=i.tt(r[o]);return i.tt(r[s-1],e,t,n)},tt(r,e,t,n){n=n||it.groups;let i=this;if(e&&e.j)return i.j[r]=e,e;let s=e,o,a=i.go(r);if(a?(o=new it,Object.assign(o.j,a.j),o.jr.push.apply(o.jr,a.jr),o.jd=a.jd,o.t=a.t):o=new it,s){if(n)if(o.t&&typeof o.t=="string"){let l=Object.assign(m7(o.t,n),t);en(s,l,n)}else t&&en(s,t,n);o.t=s}return i.j[r]=o,o}};var ee=(r,e,t,n,i)=>r.ta(e,t,n,i),Se=(r,e,t,n,i)=>r.tr(e,t,n,i),lp=(r,e,t,n,i)=>r.ts(e,t,n,i),R=(r,e,t,n,i)=>r.tt(e,t,n,i),ir="WORD",y0="UWORD",pp="ASCIINUMERICAL",mp="ALPHANUMERICAL",Li="LOCALHOST",v0="TLD",b0="UTLD",so="SCHEME",$n="SLASH_SCHEME",w0="NUM",x0="WS",k0="NL",Ri="OPENBRACE",Di="CLOSEBRACE",ao="OPENBRACKET",lo="CLOSEBRACKET",co="OPENPAREN",uo="CLOSEPAREN",ho="OPENANGLEBRACKET",fo="CLOSEANGLEBRACKET",po="FULLWIDTHLEFTPAREN",mo="FULLWIDTHRIGHTPAREN",go="LEFTCORNERBRACKET",yo="RIGHTCORNERBRACKET",vo="LEFTWHITECORNERBRACKET",bo="RIGHTWHITECORNERBRACKET",xo="FULLWIDTHLESSTHAN",wo="FULLWIDTHGREATERTHAN",ko="AMPERSAND",So="APOSTROPHE",Mo="ASTERISK",Cr="AT",Co="BACKSLASH",Ao="BACKTICK",To="CARET",tn="COLON",S0="COMMA",Eo="DOLLAR",Bt="DOT",No="EQUALS",M0="EXCLAMATION",yt="HYPHEN",Ii="PERCENT",Oo="PIPE",Ro="PLUS",Fn="POUND",Qr="QUERY",C0="QUOTE",gp="FULLWIDTHMIDDLEDOT",A0="SEMI",Pt="SLASH",zi="TILDE",Do="UNDERSCORE",yp="EMOJI",Io="SYM",vp=Object.freeze({__proto__:null,ALPHANUMERICAL:mp,AMPERSAND:ko,APOSTROPHE:So,ASCIINUMERICAL:pp,ASTERISK:Mo,AT:Cr,BACKSLASH:Co,BACKTICK:Ao,CARET:To,CLOSEANGLEBRACKET:fo,CLOSEBRACE:Di,CLOSEBRACKET:lo,CLOSEPAREN:uo,COLON:tn,COMMA:S0,DOLLAR:Eo,DOT:Bt,EMOJI:yp,EQUALS:No,EXCLAMATION:M0,FULLWIDTHGREATERTHAN:wo,FULLWIDTHLEFTPAREN:po,FULLWIDTHLESSTHAN:xo,FULLWIDTHMIDDLEDOT:gp,FULLWIDTHRIGHTPAREN:mo,HYPHEN:yt,LEFTCORNERBRACKET:go,LEFTWHITECORNERBRACKET:vo,LOCALHOST:Li,NL:k0,NUM:w0,OPENANGLEBRACKET:ho,OPENBRACE:Ri,OPENBRACKET:ao,OPENPAREN:co,PERCENT:Ii,PIPE:Oo,PLUS:Ro,POUND:Fn,QUERY:Qr,QUOTE:C0,RIGHTCORNERBRACKET:yo,RIGHTWHITECORNERBRACKET:bo,SCHEME:so,SEMI:A0,SLASH:Pt,SLASH_SCHEME:$n,SYM:Io,TILDE:zi,TLD:v0,UNDERSCORE:Do,UTLD:b0,UWORD:y0,WORD:ir,WS:x0}),rr=/[a-z]/,Hn=/[a-z]/i,oo=/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]|\u{FE0F}/u;try{Hn=new RegExp("\\p{L}","u"),oo=new RegExp("\\p{Emoji}","u")}catch{}var nr=/\d/,c0=/\s/;var cp="\r",u0=`
`,g7="️",y7="‍",d0="￼",ro=null,no=null;function v7(r=[]){let e={};it.groups=e;let t=new it;ro==null&&(ro=up(u7)),no==null&&(no=up(d7)),R(t,"'",So),R(t,"{",Ri),R(t,"}",Di),R(t,"[",ao),R(t,"]",lo),R(t,"(",co),R(t,")",uo),R(t,"<",ho),R(t,">",fo),R(t,"（",po),R(t,"）",mo),R(t,"「",go),R(t,"」",yo),R(t,"『",vo),R(t,"』",bo),R(t,"＜",xo),R(t,"＞",wo),R(t,"&",ko),R(t,"*",Mo),R(t,"@",Cr),R(t,"`",Ao),R(t,"^",To),R(t,":",tn),R(t,",",S0),R(t,"$",Eo),R(t,".",Bt),R(t,"=",No),R(t,"!",M0),R(t,"-",yt),R(t,"%",Ii),R(t,"|",Oo),R(t,"+",Ro),R(t,"#",Fn),R(t,"?",Qr),R(t,'"',C0),R(t,"/",Pt),R(t,";",A0),R(t,"~",zi),R(t,"_",Do),R(t,"\\",Co),R(t,"・",gp);let n=Se(t,nr,w0,{[f0]:!0});Se(n,nr,n);let i=Se(n,rr,pp,{[Oi]:!0}),s=Se(n,Hn,mp,{[Ni]:!0}),o=Se(t,rr,ir,{[p0]:!0});Se(o,nr,i),Se(o,rr,o),Se(i,nr,i),Se(i,rr,i);let a=Se(t,Hn,y0,{[m0]:!0});Se(a,rr),Se(a,nr,s),Se(a,Hn,a),Se(s,nr,s),Se(s,rr),Se(s,Hn,s);let l=R(t,u0,k0,{[l0]:!0}),c=R(t,cp,x0,{[l0]:!0}),u=Se(t,c0,x0,{[l0]:!0});R(t,d0,u),R(c,u0,l),R(c,d0,u),Se(c,c0,u),R(u,cp),R(u,u0),Se(u,c0,u),R(u,d0,u);let d=Se(t,oo,yp,{[fp]:!0});R(d,"#"),Se(d,oo,d),R(d,g7,d);let h=R(d,y7);R(h,"#"),Se(h,oo,d);let f=[[rr,o],[nr,i]],g=[[rr,null],[Hn,a],[nr,s]];for(let y=0;y<ro.length;y++)Mr(t,ro[y],v0,ir,f);for(let y=0;y<no.length;y++)Mr(t,no[y],b0,y0,g);en(v0,{tld:!0,ascii:!0},e),en(b0,{utld:!0,alpha:!0},e),Mr(t,"file",so,ir,f),Mr(t,"mailto",so,ir,f),Mr(t,"http",$n,ir,f),Mr(t,"https",$n,ir,f),Mr(t,"ftp",$n,ir,f),Mr(t,"ftps",$n,ir,f),en(so,{scheme:!0,ascii:!0},e),en($n,{slashscheme:!0,ascii:!0},e),r=r.sort((y,b)=>y[0]>b[0]?1:-1);for(let y=0;y<r.length;y++){let b=r[y][0],C=r[y][1]?{[h7]:!0}:{[f7]:!0};b.indexOf("-")>=0?C[g0]=!0:rr.test(b)?nr.test(b)?C[Oi]=!0:C[p0]=!0:C[f0]=!0,lp(t,b,b,C)}return lp(t,"localhost",Li,{ascii:!0}),t.jd=new it(Io),{start:t,tokens:Object.assign({groups:e},vp)}}function bp(r,e){let t=b7(e.replace(/[A-Z]/g,a=>a.toLowerCase())),n=t.length,i=[],s=0,o=0;for(;o<n;){let a=r,l=null,c=0,u=null,d=-1,h=-1;for(;o<n&&(l=a.go(t[o]));)a=l,a.accepts()?(d=0,h=0,u=a):d>=0&&(d+=t[o].length,h++),c+=t[o].length,s+=t[o].length,o++;s-=d,o-=h,c-=d,i.push({t:u.t,v:e.slice(s-c,s),s:s-c,e:s})}return i}function b7(r){let e=[],t=r.length,n=0;for(;n<t;){let i=r.charCodeAt(n),s,o=i<55296||i>56319||n+1===t||(s=r.charCodeAt(n+1))<56320||s>57343?r[n]:r.slice(n,n+2);e.push(o),n+=o.length}return e}function Mr(r,e,t,n,i){let s,o=e.length;for(let a=0;a<o-1;a++){let l=e[a];r.j[l]?s=r.j[l]:(s=new it(n),s.jr=i.slice(),r.j[l]=s),r=s}return s=new it(t),s.jr=i.slice(),r.j[e[o-1]]=s,s}function up(r){let e=[],t=[],n=0,i="0123456789";for(;n<r.length;){let s=0;for(;i.indexOf(r[n+s])>=0;)s++;if(s>0){e.push(t.join(""));for(let o=parseInt(r.substring(n,n+s),10);o>0;o--)t.pop();n+=s}else t.push(r[n]),n++}return e}var Bi={defaultProtocol:"http",events:null,format:dp,formatHref:dp,nl2br:!1,tagName:"a",target:null,rel:null,validate:!0,truncate:1/0,className:null,attributes:null,ignoreTags:[],ignoreClasses:[],render:null};function T0(r,e=null){let t=Object.assign({},Bi);r&&(t=Object.assign(t,r instanceof T0?r.o:r));let n=t.ignoreTags,i=[];for(let s=0;s<n.length;s++)i.push(n[s].toUpperCase());this.o=t,e&&(this.defaultRender=e),this.ignoreTags=i,this.ignoreClasses=t.ignoreClasses.slice()}T0.prototype={o:Bi,ignoreTags:[],ignoreClasses:[],isIgnoredClass(r){if(typeof r!="string"||this.ignoreClasses.length===0)return!1;let e=r.split(/\s+/);for(let t=0;t<e.length;t++)if(this.ignoreClasses.indexOf(e[t])>=0)return!0;return!1},defaultRender(r){return r},check(r){return this.get("validate",r.toString(),r)},get(r,e,t){let n=e!=null,i=this.o[r];return i&&(typeof i=="object"?(i=t.t in i?i[t.t]:Bi[r],typeof i=="function"&&n&&(i=i(e,t))):typeof i=="function"&&n&&(i=i(e,t.t,t)),i)},getObj(r,e,t){let n=this.o[r];return typeof n=="function"&&e!=null&&(n=n(e,t.t,t)),n},render(r){let e=r.render(this);return(this.get("render",null,r)||this.defaultRender)(e,r.t,r)}};function dp(r){return r}function xp(r,e){this.t="token",this.v=r,this.tk=e}xp.prototype={isLink:!1,toString(){return this.v},toHref(r){return this.toString()},toFormattedString(r){let e=this.toString(),t=r.get("truncate",e,this),n=r.get("format",e,this);return t&&n.length>t?n.substring(0,t)+"…":n},toFormattedHref(r){return r.get("formatHref",this.toHref(r.get("defaultProtocol")),this)},startIndex(){return this.tk[0].s},endIndex(){return this.tk[this.tk.length-1].e},toObject(r=Bi.defaultProtocol){return{type:this.t,value:this.toString(),isLink:this.isLink,href:this.toHref(r),start:this.startIndex(),end:this.endIndex()}},toFormattedObject(r){return{type:this.t,value:this.toFormattedString(r),isLink:this.isLink,href:this.toFormattedHref(r),start:this.startIndex(),end:this.endIndex()}},validate(r){return r.get("validate",this.toString(),this)},render(r){let e=this,t=this.toHref(r.get("defaultProtocol")),n=r.get("formatHref",t,this),i=r.get("tagName",t,e),s=this.toFormattedString(r),o={},a=r.get("className",t,e),l=r.get("target",t,e),c=r.get("rel",t,e),u=r.getObj("attributes",t,e),d=r.getObj("events",t,e);return o.href=n,a&&(o.class=a),l&&(o.target=l),c&&(o.rel=c),u&&Object.assign(o,u),{tagName:i,attributes:o,content:s,eventListeners:d}}};function zo(r,e){class t extends xp{constructor(i,s){super(i,s),this.t=r}}for(let n in e)t.prototype[n]=e[n];return t.t=r,t}var x7=zo("email",{isLink:!0,toHref(){return"mailto:"+this.toString()}}),hp=zo("text"),w7=zo("nl"),io=zo("url",{isLink:!0,toHref(r=Bi.defaultProtocol){return this.hasProtocol()?this.v:`${r}://${this.v}`},hasProtocol(){let r=this.tk;return r.length>=2&&r[0].t!==Li&&r[1].t===tn}});var gt=r=>new it(r);function k7({groups:r}){let e=r.domain.concat([ko,Mo,Cr,Co,Ao,To,Eo,No,yt,w0,Ii,Oo,Ro,Fn,Pt,Io,zi,Do]),t=[So,tn,S0,Bt,M0,Ii,Qr,C0,A0,ho,fo,Ri,Di,lo,ao,co,uo,po,mo,go,yo,vo,bo,xo,wo],n=[ko,So,Mo,Co,Ao,To,Eo,No,yt,Ri,Di,Ii,Oo,Ro,Fn,Qr,Pt,Io,zi,Do],i=gt(),s=R(i,zi);ee(s,n,s),ee(s,r.domain,s);let o=gt(),a=gt(),l=gt();ee(i,r.domain,o),ee(i,r.scheme,a),ee(i,r.slashscheme,l),ee(o,n,s),ee(o,r.domain,o);let c=R(o,Cr);R(s,Cr,c),R(a,Cr,c),R(l,Cr,c);let u=R(s,Bt);ee(u,n,s),ee(u,r.domain,s);let d=gt();ee(c,r.domain,d),ee(d,r.domain,d);let h=R(d,Bt);ee(h,r.domain,d);let f=gt(x7);ee(h,r.tld,f),ee(h,r.utld,f),R(c,Li,f);let g=R(d,yt);R(g,yt,g),ee(g,r.domain,d),ee(f,r.domain,d),R(f,Bt,h),R(f,yt,g);let y=R(o,yt),b=R(o,Bt);R(y,yt,y),ee(y,r.domain,o),ee(b,n,s),ee(b,r.domain,o);let w=gt(io);ee(b,r.tld,w),ee(b,r.utld,w),ee(w,r.domain,o),ee(w,n,s),R(w,Bt,b),R(w,yt,y),R(w,Cr,c);let C=R(w,tn),A=gt(io);ee(C,r.numeric,A);let T=gt(io),z=gt();ee(T,e,T),ee(T,t,z),ee(z,e,T),ee(z,t,z),R(w,Pt,T),R(A,Pt,T),R(w,Qr,z),R(w,Fn,T),R(A,Qr,z),R(A,Fn,T);let q=R(a,tn),V=R(l,tn),P=R(V,Pt),j=R(P,Pt);ee(a,r.domain,o),R(a,Bt,b),R(a,yt,y),ee(l,r.domain,o),R(l,Bt,b),R(l,yt,y),ee(q,r.domain,T),R(q,Pt,T),R(q,Qr,T),ee(j,r.domain,T),ee(j,e,T),R(j,Pt,T);let W=[[Ri,Di],[ao,lo],[co,uo],[ho,fo],[po,mo],[go,yo],[vo,bo],[xo,wo]];for(let fe=0;fe<W.length;fe++){let[de,He]=W[fe],pe=R(T,de);R(z,de,pe);let me=gt(io);ee(pe,e,me);let ye=gt();ee(pe,t,ye),R(pe,He,T),ee(me,e,me),ee(me,t,ye),ee(ye,e,me),ee(ye,t,ye),R(me,He,T),R(ye,He,T)}return R(i,Li,w),R(i,k0,w7),{start:i,tokens:vp}}function S7(r,e,t){let n=t.length,i=0,s=[],o=[],a=[];for(;i<n;){let l=r,c=null,u=null,d=0,h=null,f=-1,g=[];for(;i<n&&!(c=l.go(t[i].t));)o.push(t[i++]);for(;i<n&&(u=c||l.go(t[i].t));)if(c=null,l=u,i++,d++,l.accepts())f=0,h=l,g=[];else if(f>=0&&f++,g.push(l),a[i]&&a[i].has(l))break;for(let y=0,b=i-g.length+1;y<g.length;y++,b++)(a[b]||(a[b]=new Set)).add(g[y]);if(f<0)i-=d,i<n&&(o.push(t[i]),i++);else{o.length>0&&(s.push(h0(hp,e,o)),o=[]),i-=f,d-=f;let y=h.t,b=t.slice(i-d,i);s.push(h0(y,e,b))}}return o.length>0&&s.push(h0(hp,e,o)),s}function h0(r,e,t){let n=t[0].s,i=t[t.length-1].e,s=e.slice(n,i);return new r(s,t)}var M7=typeof console<"u"&&console&&console.warn||(()=>{}),C7="until manual call of linkify.init(). Register all schemes and plugins before invoking linkify the first time.",ge={scanner:null,parser:null,tokenQueue:[],pluginQueue:[],customSchemes:[],initialized:!1};function wp(){return it.groups={},ge.scanner=null,ge.parser=null,ge.tokenQueue=[],ge.pluginQueue=[],ge.customSchemes=[],ge.initialized=!1,ge}function E0(r,e=!1){if(ge.initialized&&M7(`linkifyjs: already initialized - will not register custom scheme "${r}" ${C7}`),!/^[0-9a-z]+(-[0-9a-z]+)*$/.test(r))throw new Error(`linkifyjs: incorrect scheme format.
1. Must only contain digits, lowercase ASCII letters or "-"
2. Cannot start or end with "-"
3. "-" cannot repeat`);ge.customSchemes.push([r,e])}function A7(){ge.scanner=v7(ge.customSchemes);for(let r=0;r<ge.tokenQueue.length;r++)ge.tokenQueue[r][1]({scanner:ge.scanner});ge.parser=k7(ge.scanner.tokens);for(let r=0;r<ge.pluginQueue.length;r++)ge.pluginQueue[r][1]({scanner:ge.scanner,parser:ge.parser});return ge.initialized=!0,ge}function Lo(r){return ge.initialized||A7(),S7(ge.parser.start,r,bp(ge.scanner.start,r))}Lo.scan=bp;function N0(r,e=null,t=null){if(e&&typeof e=="object"){if(t)throw Error(`linkifyjs: Invalid link type ${e}; must be a string`);t=e,e=null}let n=new T0(t),i=Lo(r),s=[];for(let o=0;o<i.length;o++){let a=i[o];a.isLink&&(!e||a.t===e)&&n.check(a)&&s.push(a.toFormattedObject(n))}return s}var Bo="[\0-   ᠎ -\u2029 　]",T7=new RegExp(Bo),E7=new RegExp(`${Bo}$`),N7=new RegExp(`${Bo}+$`),O7=new RegExp(Bo,"g");function R7(r,e,t){var n,i;let s=r.doc.resolve(e.to);if(!(!((n=s.nodeBefore)===null||n===void 0)&&n.isText))return;let o=(i=r.doc.textBetween(e.from,e.to,"￼","￼").match(N7))===null||i===void 0?void 0:i[0];if(!o)return;let a=e.to-o.length,l=Ti(a,e.to,r.doc).filter(d=>d.mark.type===t);if(!l.length)return;let{nodeAfter:c}=s;if(c&&l.some(d=>d.mark.isInSet(c.marks)))return;let u=r.storedMarks;r.removeMark(a,e.to,t),r.setStoredMarks(u),r.selection.empty&&r.selection.from===e.to&&r.removeStoredMark(t)}function D7(r){return r.length===1?r[0].isLink:r.length===3&&r[1].isLink?["()","[]"].includes(r[0].value+r[2].value):!1}function I7(r){return new Q({key:new re("autolink"),appendTransaction:(e,t,n)=>{let i=e.some(l=>l.docChanged)&&!t.doc.eq(n.doc),s=e.some(l=>l.getMeta("preventAutolink"));if(!i||s)return;let{tr:o}=n,a=_l(t.doc,[...e]);if(!e.some(Wh)){let l=[];a.steps.forEach((c,u)=>{if(!(c instanceof Te)||!c.slice.size)return;let d=a.mapping.slice(u+1),h=d.map(c.from,1),f=d.map(c.from+c.slice.size,-1);h<f&&l.push({from:h,to:f})}),l.sort((c,u)=>u.to-c.to),l.forEach(c=>R7(o,c,r.type))}if(Ln(a).forEach(({newRange:l})=>{let c=kf(n.doc,l,h=>h.isTextblock),u,d;if(c.length>1)u=c[0],d=n.doc.textBetween(u.pos,u.pos+u.node.nodeSize,void 0," ");else if(c.length){let h=n.doc.textBetween(l.from,l.to," "," ");if(!E7.test(h))return;u=c[0],d=n.doc.textBetween(u.pos,l.to,void 0," ")}if(u&&d){let h=d.split(T7).filter(Boolean);if(h.length<=0)return!1;let f=h[h.length-1],g=u.pos+d.lastIndexOf(f);if(!f)return!1;let y=Lo(f).map(b=>b.toObject(r.defaultProtocol));if(!D7(y))return!1;y.filter(b=>b.isLink).map(b=>({...b,from:g+b.start+1,to:g+b.end+1})).filter(b=>n.schema.marks.code?!n.doc.rangeHasMark(b.from,b.to,n.schema.marks.code):!0).filter(b=>r.validate(b.value)).filter(b=>r.shouldAutoLink(b.value)).forEach(b=>{Ti(b.from,b.to,n.doc).some(w=>w.mark.type===r.type)||o.addMark(b.from,b.to,r.type.create({href:b.href}))})}}),!!o.steps.length)return o}})}function z7(r){return new Q({key:new re("handleClickLink"),props:{handleClick:(e,t,n)=>{if(n.button!==0||!e.editable)return!1;let i=null;if(n.target instanceof HTMLAnchorElement)i=n.target;else{let l=n.target;if(!l)return!1;let c=r.editor.view.dom;i=l.closest("a"),i&&!c.contains(i)&&(i=null)}if(!i)return!1;let s=!1;if(r.enableClickSelection&&(s=r.editor.commands.extendMarkRange(r.type.name)),r.openOnClick){var o,a;let l=e0(e.state,r.type.name),c=(o=i.href)!==null&&o!==void 0?o:l.href,u=(a=i.target)!==null&&a!==void 0?a:l.target;c&&(window.open(c,u),s=!0)}return s}}})}var L7=/\[([^[\]]+)\]\(((?:[^\s()]|\([^\s()]*\))+)(?:\s+(?:(["'])(.*?)\3|“(.*?)”|‘(.*?)’))?\)$/,B7=/\[([^[\]]+)\]\(((?:[^\s()]|\([^\s()]*\))+)(?:\s+(?:(["'])(.*?)\3|“(.*?)”|‘(.*?)’))?\)/g;function kp(r,e){let t=0;for(let n=e-1;n>=0&&r[n]==="\\";n-=1)t+=1;return t%2===1}function P7(r,e){let t=0,n=0;for(;n<e;){if(r[n]!=="`"){n+=1;continue}if(t===0&&kp(r,n)){n+=1;continue}let i=0;for(;n<e&&r[n]==="`";)i+=1,n+=1;t===0?t=i:i===t&&(t=0)}return t>0}function Sp(r,e,t){var n,i;let[,s,o]=e;return(e.index?r[e.index-1]:void 0)==="!"||kp(r,(n=e.index)!==null&&n!==void 0?n:0)||P7(r,(i=e.index)!==null&&i!==void 0?i:0)?!1:!!s.trim()&&t(o)}function Mp(r){var e,t;let[n,i,s,,o,a,l]=r,c=(e=o??a)!==null&&e!==void 0?e:l;return{index:(t=r.index)!==null&&t!==void 0?t:0,text:n,replaceWith:i,data:{href:s,title:c||null,markdown:!0}}}function $7(r,e){return r.index<e.index+e.text.length&&e.index<r.index+r.text.length}function Cp(r){var e,t,n;return{href:(e=r.data)===null||e===void 0?void 0:e.href,title:(t=(n=r.data)===null||n===void 0?void 0:n.title)!==null&&t!==void 0?t:null}}function H7(r){let e=mt({find:t=>{let n=L7.exec(t);return!n||!Sp(t,n,r.isAllowedHref)?null:Mp(n)},type:r.type,getAttributes:Cp});return new tr({find:e.find,handler:t=>{let n=e.handler(t);return n!==null&&t.state.tr.steps.length&&t.state.tr.setMeta("preventAutolink",!0),n}})}function F7(r){let e=lt({find:t=>{var n,i;let s=[];for(let a of t.matchAll(B7))Sp(t,a,r.isAllowedHref)&&s.push(Mp(a));let o=((n=(i=r.findPlainUrls)===null||i===void 0?void 0:i.call(r,t))!==null&&n!==void 0?n:[]).filter(a=>!s.some(l=>$7(l,a)));return[...s,...o]},type:r.type,getAttributes:Cp});return new s0({find:e.find,handler:t=>{var n;let i=e.handler(t);return i!==null&&t.state.tr.steps.length&&(!((n=t.match.data)===null||n===void 0)&&n.markdown)&&t.state.tr.setMeta("preventAutolink",!0),i}})}function q7(r){return new Q({key:new re("handlePasteLink"),props:{handlePaste:(e,t,n)=>{let{shouldAutoLink:i}=r,{state:s}=e,{selection:o}=s,{empty:a}=o;if(a)return!1;let l="";n.content.forEach(u=>{l+=u.textContent});let c=N0(l,{defaultProtocol:r.defaultProtocol}).find(u=>u.isLink&&u.value===l);return!l||!c||i!==void 0&&!i(c.value)?!1:r.editor.commands.setMark(r.type,{href:c.href})}}})}function sr(r,e){let t=["http","https","ftp","ftps","mailto","tel","callto","sms","cid","xmpp"];return e&&e.forEach(n=>{let i=typeof n=="string"?n:n.scheme;i&&t.push(i)}),!r||r.replace(O7,"").match(new RegExp(`^(?:(?:${t.map(n=>n.replace(/[-/\\^$*+?.()|[\]{}]/g,"\\$&")).join("|")}):|[^a-z]|[a-z0-9+.\\-]+(?:[^a-z+.\\-:]|$))`,"i"))}var Ap=at.create({name:"link",priority:1e3,keepOnSplit:!1,exitable:!0,onCreate(){this.options.validate&&!this.options.shouldAutoLink&&(this.options.shouldAutoLink=this.options.validate,console.warn("The `validate` option is deprecated. Rename to the `shouldAutoLink` option instead.")),this.options.protocols.forEach(r=>{if(typeof r=="string"){E0(r);return}E0(r.scheme,r.optionalSlashes)})},onDestroy(){wp()},inclusive(){return this.options.autolink},addOptions(){return{openOnClick:!0,enableClickSelection:!1,linkOnPaste:!0,markdownLinks:!1,autolink:!0,protocols:[],defaultProtocol:"http",HTMLAttributes:{target:"_blank",rel:"noopener noreferrer nofollow",class:null},isAllowedUri:(r,e)=>!!sr(r,e.protocols),validate:r=>!!r,shouldAutoLink:r=>{let e=/^[a-z][a-z0-9+.-]*:\/\//i.test(r),t=/^[a-z][a-z0-9+.-]*:/i.test(r);if(e||t&&!r.includes("@"))return!0;let n=(r.includes("@")?r.split("@").pop():r).split(/[/?#:]/)[0];return!(/^\d{1,3}(\.\d{1,3}){3}$/.test(n)||!/\./.test(n))}}},addAttributes(){var r,e,t;return{href:{default:null,parseHTML(n){return n.getAttribute("href")}},target:{default:(r=this.options.HTMLAttributes.target)!==null&&r!==void 0?r:null},rel:{default:(e=this.options.HTMLAttributes.rel)!==null&&e!==void 0?e:null},class:{default:(t=this.options.HTMLAttributes.class)!==null&&t!==void 0?t:null},title:{default:null}}},parseHTML(){return[{tag:"a[href]",getAttrs:r=>{let e=r.getAttribute("href");return!e||!this.options.isAllowedUri(e,{defaultValidate:t=>!!sr(t,this.options.protocols),protocols:this.options.protocols,defaultProtocol:this.options.defaultProtocol})?!1:null}}]},renderHTML({HTMLAttributes:r}){return this.options.isAllowedUri(r.href,{defaultValidate:e=>!!sr(e,this.options.protocols),protocols:this.options.protocols,defaultProtocol:this.options.defaultProtocol})?["a",Z(this.options.HTMLAttributes,r),0]:["a",Z(this.options.HTMLAttributes,{...r,href:""}),0]},markdownTokenName:"link",parseMarkdown:(r,e)=>e.applyMark("link",e.parseInline(r.tokens||[]),{href:r.href,title:r.title||null}),renderMarkdown:(r,e)=>{var t,n,i,s;let o=(t=(n=r.attrs)===null||n===void 0?void 0:n.href)!==null&&t!==void 0?t:"",a=(i=(s=r.attrs)===null||s===void 0?void 0:s.title)!==null&&i!==void 0?i:"",l=e.renderChildren(r);return a?`[${l}](${o} "${a}")`:`[${l}](${o})`},addCommands(){return{setLink:r=>({chain:e})=>{let{href:t}=r;return this.options.isAllowedUri(t,{defaultValidate:n=>!!sr(n,this.options.protocols),protocols:this.options.protocols,defaultProtocol:this.options.defaultProtocol})?e().setMark(this.name,r).setMeta("preventAutolink",!0).run():!1},toggleLink:r=>({chain:e})=>{let{href:t}=r||{};return t&&!this.options.isAllowedUri(t,{defaultValidate:n=>!!sr(n,this.options.protocols),protocols:this.options.protocols,defaultProtocol:this.options.defaultProtocol})?!1:e().toggleMark(this.name,r,{extendEmptyMarkRange:!0}).setMeta("preventAutolink",!0).run()},unsetLink:()=>({chain:r})=>r().unsetMark(this.name,{extendEmptyMarkRange:!0}).setMeta("preventAutolink",!0).run()}},addInputRules(){return this.options.markdownLinks?[H7({type:this.type,isAllowedHref:r=>this.options.isAllowedUri(r,{defaultValidate:e=>!!sr(e,this.options.protocols),protocols:this.options.protocols,defaultProtocol:this.options.defaultProtocol})})]:[]},addPasteRules(){let r=e=>{let t=[];if(e){let{protocols:n,defaultProtocol:i}=this.options;N0(e,{defaultProtocol:i}).filter(s=>s.isLink&&this.options.isAllowedUri(s.value,{defaultValidate:o=>!!sr(o,n),protocols:n,defaultProtocol:i})).forEach(s=>{this.options.shouldAutoLink(s.value)&&t.push({text:s.value,data:{href:s.href},index:s.start})})}return t};return this.options.markdownLinks?[F7({type:this.type,isAllowedHref:e=>this.options.isAllowedUri(e,{defaultValidate:t=>!!sr(t,this.options.protocols),protocols:this.options.protocols,defaultProtocol:this.options.defaultProtocol}),findPlainUrls:r})]:[lt({find:r,type:this.type,getAttributes:e=>{var t;return{href:(t=e.data)===null||t===void 0?void 0:t.href}}})]},addProseMirrorPlugins(){let r=[],{protocols:e,defaultProtocol:t}=this.options;return this.options.autolink&&r.push(I7({type:this.type,defaultProtocol:this.options.defaultProtocol,validate:n=>this.options.isAllowedUri(n,{defaultValidate:i=>!!sr(i,e),protocols:e,defaultProtocol:t}),shouldAutoLink:this.options.shouldAutoLink})),r.push(z7({type:this.type,editor:this.editor,openOnClick:this.options.openOnClick==="whenNotEditable"?!0:this.options.openOnClick,enableClickSelection:this.options.enableClickSelection})),this.options.linkOnPaste&&r.push(q7({editor:this.editor,defaultProtocol:this.options.defaultProtocol,type:this.type,shouldAutoLink:this.options.shouldAutoLink})),r}});var j7="listItem",Tp="textStyle",Ep=/^\s*([-+*])\s$/,O0=oe.create({name:"bulletList",addOptions(){return{itemTypeName:"listItem",HTMLAttributes:{},keepMarks:!1,keepAttributes:!1}},group:"block list",content(){return`${this.options.itemTypeName}+`},parseHTML(){return[{tag:"ul"}]},renderHTML({HTMLAttributes:r}){return["ul",Z(this.options.HTMLAttributes,r),0]},markdownTokenName:"list",parseMarkdown:(r,e)=>r.type!=="list"||r.ordered?[]:{type:"bulletList",content:r.items?e.parseChildren(r.items):[]},renderMarkdown:(r,e)=>r.content?e.renderChildren(r.content,`
`):"",markdownOptions:{indentsContent:!0},addCommands(){return{toggleBulletList:()=>({commands:r,chain:e})=>this.options.keepAttributes?e().toggleList(this.name,this.options.itemTypeName,this.options.keepMarks).updateAttributes(j7,this.editor.getAttributes(Tp)).run():r.toggleList(this.name,this.options.itemTypeName,this.options.keepMarks)}},addKeyboardShortcuts(){return{"Mod-Shift-8":()=>this.editor.commands.toggleBulletList()}},addInputRules(){let r=Sr({find:Ep,type:this.type});return(this.options.keepMarks||this.options.keepAttributes)&&(r=Sr({find:Ep,type:this.type,keepMarks:this.options.keepMarks,keepAttributes:this.options.keepAttributes,getAttributes:()=>this.editor.getAttributes(Tp),editor:this.editor})),[r]}}),V7=(r,e,t)=>{let{selection:n}=r;if(!n.empty)return null;let{$from:i}=n;if(!i.parent.isTextblock||i.parentOffset!==i.parent.content.size)return null;let s=-1;for(let f=i.depth;f>0;f-=1)if(i.node(f).type.name===e){s=f;break}if(s<0)return null;let o=i.node(s),a=i.index(s);if(a+1>=o.childCount)return null;let l=o.child(a+1);if(!t.includes(l.type.name))return null;let c=r.schema.nodes[e],u=!1;if(l.forEach(f=>{f.type===c&&f.childCount>1&&(u=!0)}),!u)return null;let d=r.doc.resolve(i.after()).nodeAfter;if(!d||!t.includes(d.type.name))return null;let h=[];return d.forEach(f=>{h.push(f)}),h.length===0?null:{listItemDepth:s,nestedList:d,nestedListPos:i.after(),insertPos:i.after(s),items:h}},W7=(r,e,t,n)=>{let i=V7(r,t,n);if(!i)return!1;let{selection:s}=r,{nestedList:o,nestedListPos:a,insertPos:l,items:c}=i,u=r.tr;u.delete(a,a+o.nodeSize);let d=u.mapping.map(l);return u.insert(d,E.from(c)),u.setSelection(s.map(u.doc,u.mapping)),e&&e(u),!0},U7=(r,e,t)=>W7(r.state,r.view.dispatch,e,t),Pp=(r,e)=>ce.create({name:`${r}BranchingDeleteKeymap`,priority:101,addKeyboardShortcuts(){let t=()=>U7(this.editor,r,e);return{Delete:t,"Mod-Delete":t}}}),$p=[[1e3,"m"],[900,"cm"],[500,"d"],[400,"cd"],[100,"c"],[90,"xc"],[50,"l"],[40,"xl"],[10,"x"],[9,"ix"],[5,"v"],[4,"iv"],[1,"i"]],Po="abcdefghijklmnopqrstuvwxyz",Hp=String.raw`\d+|[ivxlcdmIVXLCDM]+|${"[a-zA-Z]{1,2}"}`;function Fo(r){let e=r,t="";for(let[n,i]of $p)for(;e>=n;)t+=i,e-=n;return t}function R0(r){return Fo(r).toUpperCase()}function Fp(r){let e=r.toLowerCase(),t=0,n=0;for(;t<e.length;){let i=!1;for(let[s,o]of $p)if(e.startsWith(o,t)){n+=s,t+=o.length,i=!0;break}if(!i)return 0}return n}function K7(r){if(!/^[ivxlcdmIVXLCDM]+$/.test(r))return!1;let e=Fp(r);return e<=0?!1:(r===r.toLowerCase()?Fo(e):R0(e))===r}function G7(r){let e=r.toLowerCase();if(e.length===1)return e.charCodeAt(0)-97+1;if(e.length===2){let t=e.charCodeAt(0)-97,n=e.charCodeAt(1)-97;return(t+1)*26+n+1}return 0}function $o(r){if(r<=26)return Po[r-1];let e=Math.floor((r-1)/26)-1,t=(r-1)%26;return e<0?Po[t]:Po[e]+Po[t]}function Pi(r){if(!(!r||/^\d+$/.test(r))){if(K7(r))return r===r.toLowerCase()?"i":"I";if(/^[a-z]{1,2}$/.test(r))return"a";if(/^[A-Z]{1,2}$/.test(r))return"A"}}function D0(r){if(/^\d+$/.test(r))return parseInt(r,10);let e=Pi(r);if(e==="i"||e==="I")return Fp(r);if(e==="a"||e==="A"){let n=G7(r);return n>0?n:1}let t=parseInt(r,10);return Number.isNaN(t)?1:t}function J7(r,e){if(r==="numeric")return String(e);switch(r){case"a":return $o(e);case"A":return $o(e).toUpperCase();case"i":return Fo(e);case"I":return R0(e);default:return String(e)}}function X7(r){var e;if(r.length===0)return!1;let t=(e=Pi(r[0]))!==null&&e!==void 0?e:"numeric",n=D0(r[0]);if(n<1)return!1;for(let i=0;i<r.length;i++){let s=J7(t,n+i);if(r[i]!==s)return!1}return!0}function _7(r){return{type:Pi(r),start:D0(r)}}function Y7(r){let{type:e,start:t}=_7(r),n={};return e&&(n.type=e),t!==1&&(n.start=t),n}function Z7(r,e,t=". "){let n=e+1;if(!r||r==="1")return`${n}${t}`;switch(r){case"a":return`${$o(n)}${t}`;case"A":return`${$o(n).toUpperCase()}${t}`;case"i":return`${Fo(n)}${t}`;case"I":return`${R0(n)}${t}`;default:return`${n}${t}`}}function Q7(r){return!r[0]||r[0].type==="paragraph"?r:[{type:"paragraph",content:[]},...r]}function e8(r){var e,t;let n=(e=r.content)===null||e===void 0?void 0:e[0];return n?.type==="paragraph"&&!(!((t=n.content)===null||t===void 0)&&t.length)}var t8="&nbsp;",Np=1,r8=r=>{var e;return((e=r?.level)!==null&&e!==void 0?e:Np)>Np};function n8(r){var e,t;let n=(e=r.tokens)===null||e===void 0?void 0:e[0];return!!(r.text&&((t=r.tokens)===null||t===void 0?void 0:t.length)===1&&n?.type==="list"&&n.ordered&&n.raw===r.text)}function i8(r,e){return e.tokenizeInline?e.parseInline(e.tokenizeInline(r)):e.parseInline([{type:"text",raw:r,text:r}])}var I0=oe.create({name:"listItem",addOptions(){return{HTMLAttributes:{},bulletListTypeName:"bulletList",orderedListTypeName:"orderedList"}},content:"paragraph block*",defining:!0,parseHTML(){return[{tag:"li"}]},renderHTML({HTMLAttributes:r}){return["li",Z(this.options.HTMLAttributes,r),0]},markdownTokenName:"list_item",parseMarkdown:(r,e)=>{var t;if(r.type!=="list_item")return[];let n=(t=e.parseBlockChildren)!==null&&t!==void 0?t:e.parseChildren,i=[];if(r.tokens&&r.tokens.length>0){if(n8(r))return{type:"listItem",content:[{type:"paragraph",content:i8(r.text||"",e)}]};let[o,...a]=r.tokens;if(o.type==="heading"){var s;return{type:"listItem",content:[{type:"paragraph",content:e.parseInline((s=o.tokens)!==null&&s!==void 0?s:[])},...a.length>0?n(a):[]]}}if(r.tokens.some(l=>l.type==="paragraph"))i=n(r.tokens);else if(o.type==="text"&&o.tokens&&o.tokens.length>0){if(i=[{type:"paragraph",content:e.parseInline(o.tokens)}],r.tokens.length>1){let l=n(r.tokens.slice(1));i.push(...l)}}else i=n(r.tokens)}return i.length===0&&(i=[{type:"paragraph",content:[]}]),{type:"listItem",content:Q7(i)}},renderMarkdown:(r,e,t)=>{let n=o=>{if(o.parentType==="bulletList")return"- ";if(o.parentType==="orderedList"){var a,l;let c=((a=o.meta)===null||a===void 0||(a=a.parentAttrs)===null||a===void 0?void 0:a.start)||1;return Z7((l=o.meta)===null||l===void 0||(l=l.parentAttrs)===null||l===void 0?void 0:l.type,c-1+(o.index||0),". ")}return"- "},i=n0(r,e,n,t,{alignNestedToPrefix:t?.parentType==="orderedList"});if(!e8(r)||!r8(t))return i;let s=n(t);return`${s}${t8}${i.slice(s.length)}`},addExtensions(){return[Pp(this.name,[this.options.bulletListTypeName,this.options.orderedListTypeName])]},addKeyboardShortcuts(){return{Enter:()=>this.editor.commands.splitListItem(this.name),Tab:()=>this.editor.commands.sinkListItem(this.name),"Shift-Tab":()=>this.editor.commands.liftListItem(this.name)}}}),z0=(r,e)=>{let{$from:t}=e.selection,n=Re(r,e.schema),i=null,s=t.depth,o=t.pos,a=null;for(;s>0&&a===null;)i=t.node(s),i.type===n?a=s:(s-=1,o-=1);return a===null?null:{$pos:e.doc.resolve(o),depth:a}},qp=(r,e)=>{let t=z0(r,e);if(!t)return!1;let[,n]=Ef(e,r,t.$pos.pos+4);return n},s8=(r,e,t)=>{let{$anchor:n}=r.selection,i=Math.max(0,n.pos-2),s=r.doc.resolve(i).node();return!(!s||!t.includes(s.type.name))},Op=(r,e,t)=>{if(r.commands.undoInputRule())return!0;if(r.state.selection.from!==r.state.selection.to)return!1;if(!Lt(r.state,e)&&s8(r.state,e,t)){let{$anchor:s}=r.state.selection,o=r.state.doc.resolve(s.before()-1),a=[];o.node().descendants((u,d)=>{u.type.name===e&&a.push({node:u,pos:d})});let l=a.at(-1);if(!l)return!1;let c=r.state.doc.resolve(o.start()+l.pos+1);return r.chain().command(({tr:u})=>{let d=c.end();return u.delete(s.before(),s.after()).insert(d,s.parent),u.setSelection($.create(u.doc,d+1)),!0}).command(({state:u,dispatch:d})=>(ks(u,d),!0)).run()}if(!Lt(r.state,e)||!Rf(r.state))return!1;let{$from:n}=r.state.selection,i=n.depth-1;return n.node(i).type!==r.schema.nodes[e]||n.index(i)!==0?!1:r.chain().liftListItem(e).run()},o8=(r,e)=>{let t=qp(r,e),n=z0(r,e);return!n||!t?!1:t>n.depth},a8=(r,e)=>{let t=qp(r,e),n=z0(r,e);return!n||!t?!1:t<n.depth},Rp=(r,e)=>!Lt(r.state,e)||!Of(r.state,e)||!r.state.selection.empty?!1:o8(e,r.state)?r.chain().focus(r.state.selection.from+4).lift(e).joinBackward().run():a8(e,r.state)?r.commands.command(({state:t,dispatch:n})=>Ss(t,n)):r.commands.joinItemForward(),l8=(r,e,t)=>{let{state:n}=r,{selection:i}=n;if(!i.empty)return!1;let{$from:s}=i;if(s.parentOffset!==0||!s.parent.isTextblock||Lt(n,e))return!1;let o=Nf(s);if(!o||!t.includes(o.type.name))return!1;let a=o.lastChild;if(!a||a.type.name!==e)return!1;let l=s.parent;if(!a.canReplace(a.childCount,a.childCount,E.from(l)))return!1;let c=s.before(),u=s.after(),d=c-2;return r.commands.command(({tr:h,dispatch:f})=>(f&&(h.delete(c,u).insert(d,E.from(l)),h.setSelection($.create(h.doc,d+1)),h.scrollIntoView()),!0))};var L0=ce.create({name:"listKeymap",addOptions(){return{listTypes:[{itemName:"listItem",wrapperNames:["bulletList","orderedList"]},{itemName:"taskItem",wrapperNames:["taskList"]}]}},addKeyboardShortcuts(){return{Delete:({editor:r})=>{let e=!1;return this.options.listTypes.forEach(({itemName:t})=>{r.state.schema.nodes[t]!==void 0&&Rp(r,t)&&(e=!0)}),e},"Mod-Delete":({editor:r})=>{let e=!1;return this.options.listTypes.forEach(({itemName:t})=>{r.state.schema.nodes[t]!==void 0&&Rp(r,t)&&(e=!0)}),e},Backspace:({editor:r})=>{let e=!1;return this.options.listTypes.forEach(({itemName:t,wrapperNames:n})=>{r.state.schema.nodes[t]!==void 0&&Op(r,t,n)&&(e=!0)}),e},"Mod-Backspace":({editor:r})=>{let e=!1;return this.options.listTypes.forEach(({itemName:t,wrapperNames:n})=>{r.state.schema.nodes[t]!==void 0&&Op(r,t,n)&&(e=!0)}),e},Tab:({editor:r})=>{for(let{itemName:e,wrapperNames:t}of this.options.listTypes)if(r.state.schema.nodes[e]!==void 0&&l8(r,e,t))return!0;return!1}}}}),c8=new RegExp(`^(\\s*)(${Hp})([.)])\\s+(.*)$`);function Ho(r){let e=r.match(c8);if(!e)return;let[,,t]=e;if(/^\d+$/.test(t)||Pi(t))return e}var u8=/^\s/,qn={heading:/^#{1,6}(?:\s|$)/,bulletItem:/^[-+*]\s+/,codeFence:/^(?:```|~~~)/,blockMath:/^\$\$/,thematicBreak:/^(?:(?:-[ \t]*){3,}|(?:_[ \t]*){3,}|(?:\*[ \t]*){3,})$/};function d8(r){return Ho(r.trimStart())!==void 0}function h8(r){let e=r.trimStart();return qn.bulletItem.test(e)||d8(e)||qn.heading.test(e)||qn.thematicBreak.test(e)&&!e.startsWith("-")||/^>\s?/.test(e)||qn.codeFence.test(e)||qn.blockMath.test(e)}function f8(r){return Object.values(qn).some(e=>e.test(r))}function p8(r){let e=[],t=[],n=!1;return r.forEach(i=>{if(n){t.push(i);return}if(i.trim()===""){n=!0,t.push(i);return}if(e.length>0&&h8(i)){n=!0,t.push(i);return}e.push(i)}),{paragraphLines:e,blockLines:t}}function Dp(r){let e=[],t=0,n=0;for(;t<r.length;){let i=r[t],s=Ho(i);if(!s)break;let[,o,a,l,c]=s,u=o.length,d=parseInt(a,10),h=isNaN(d)?Pi(a):void 0,f=isNaN(d)?D0(a):d,g=[c],y=t+1,b=[i],w=!1;for(;y<r.length;){let C=r[y];if(Ho(C))break;if(C.trim()==="")b.push(C),g.push(""),w=!0,y+=1;else if(C.match(u8)){let A=C.length-C.trimStart().length,T=u+a.length+1;b.push(C),g.push(C.slice(Math.min(A,T))),y+=1}else{if(w||f8(C))break;b.push(C),g.push(C),y+=1}}e.push({indent:u,number:f,type:h,content:g.join(`
`).trim(),contentLines:g,raw:b.join(`
`)}),n=y,t=y}return[e,n]}var m8=new RegExp(`^(${Hp})([.)])\\s+(.+)$`);function g8(r){let e=r.split(`
`).filter(n=>n.trim().length>0);if(e.length===0)return null;let t=[];for(let n of e){let i=n.trim().match(m8);if(!i)return null;t.push({marker:i[1],content:i[3]})}return X7(t.map(n=>n.marker))?{type:"orderedList",attrs:Y7(t[0].marker),content:t.map(n=>({type:"listItem",content:[{type:"paragraph",content:[{type:"text",text:n.content}]}]}))}:null}function jp(r,e,t){let n=[],i=0;for(;i<r.length;){let s=r[i];if(s.indent===e){let{paragraphLines:o,blockLines:a}=p8(s.contentLines),l=o.join(`
`).trim(),c=[];l&&c.push({type:"paragraph",raw:l,tokens:t.inlineTokens(l)});let u=a.join(`
`).trim();if(u){let f=t.blockTokens(u);c.push(...f)}let d=i+1,h=[];for(;d<r.length&&r[d].indent>e;)h.push(r[d]),d+=1;if(h.length>0){let f=jp(h,Math.min(...h.map(g=>g.indent)),t);c.push({type:"list",ordered:!0,start:h[0].number,typeMarker:h[0].type,items:f,raw:h.map(g=>g.raw).join(`
`)})}n.push({type:"list_item",raw:s.raw,tokens:c}),i=d}else i+=1}return n}function y8(r,e){return r.map(t=>{if(t.type!=="list_item")return e.parseChildren([t])[0];let n=[];return t.tokens&&t.tokens.length>0&&t.tokens.forEach(i=>{if(i.type==="paragraph"||i.type==="list"||i.type==="blockquote"||i.type==="code")n.push(...e.parseChildren([i]));else if(i.type==="text"&&i.tokens){let s=e.parseChildren([i]);n.push({type:"paragraph",content:s})}else{let s=e.parseChildren([i]);s.length>0&&n.push(...s)}}),{type:"listItem",content:n}})}var v8=64;function Ip(r,e){let t=[],n=0;for(;t.length<e;){let i=r.indexOf(`
`,n);if(i===-1)return t.push(r.slice(n)),t;t.push(r.slice(n,i)),n=i+1}return t}function b8(r){let e=r.indexOf(`
`);if(!Ho(e===-1?r:r.slice(0,e)))return[[],0,[]];let t=v8,n=Ip(r,t),i=Dp(n);for(;i[1]===n.length&&n.length===t;)t*=2,n=Ip(r,t),i=Dp(n);return[i[0],i[1],n]}var x8="listItem",zp="textStyle",Lp=/^(\d+)\.\s$/;function Bp(r){let e=r.match(/list-style-type\s*:\s*([^;]+)/i);if(!e)return null;switch(e[1].trim().toLowerCase()){case"upper-roman":return"I";case"lower-roman":return"i";case"upper-alpha":case"upper-latin":return"A";case"lower-alpha":case"lower-latin":return"a";default:return null}}var B0=oe.create({name:"orderedList",addOptions(){return{itemTypeName:"listItem",HTMLAttributes:{},keepMarks:!1,keepAttributes:!1}},group:"block list",content(){return`${this.options.itemTypeName}+`},addAttributes(){return{start:{default:1,parseHTML:r=>r.hasAttribute("start")?parseInt(r.getAttribute("start")||"",10):1},type:{default:null,parseHTML:r=>{let e=r.getAttribute("type");if(e)return e;let t=r.getAttribute("style");if(t){let i=Bp(t);if(i)return i}let n=r.querySelector("li");if(n){let i=n.getAttribute("style");if(i){let s=Bp(i);if(s)return s}}return null}}}},parseHTML(){return[{tag:"ol"}]},renderHTML({HTMLAttributes:r}){let{start:e,type:t,...n}=r,i=Z(this.options.HTMLAttributes,n);return e!==1&&(i.start=e),t&&t!=="1"&&(i.type=t),["ol",i,0]},markdownTokenName:"list",parseMarkdown:(r,e)=>{if(r.type!=="list"||!r.ordered)return[];let t=r.start||1,n=r.typeMarker,i=r.items?y8(r.items,e):[],s={};return t!==1&&(s.start=t),n&&(s.type=n),Object.keys(s).length>0?{type:"orderedList",attrs:s,content:i}:{type:"orderedList",content:i}},renderMarkdown:(r,e)=>r.content?e.renderChildren(r.content,`
`):"",markdownTokenizer:{name:"orderedList",level:"block",start:()=>-1,tokenize:(r,e,t)=>{var n,i;let[s,o,a]=b8(r);if(s.length===0)return;let l=jp(s,s[0].indent,t);if(l.length!==0)return{type:"list",ordered:!0,start:((n=s[0])===null||n===void 0?void 0:n.number)||1,typeMarker:(i=s[0])===null||i===void 0?void 0:i.type,items:l,raw:a.slice(0,o).join(`
`)}}},markdownOptions:{indentsContent:!0},addCommands(){return{toggleOrderedList:()=>({commands:r,chain:e})=>this.options.keepAttributes?e().toggleList(this.name,this.options.itemTypeName,this.options.keepMarks).updateAttributes(x8,this.editor.getAttributes(zp)).run():r.toggleList(this.name,this.options.itemTypeName,this.options.keepMarks)}},addKeyboardShortcuts(){return{"Mod-Shift-7":()=>this.editor.commands.toggleOrderedList()}},addProseMirrorPlugins(){return[new Q({props:{handlePaste:(r,e)=>{var t,n;let i=(t=e.clipboardData)===null||t===void 0?void 0:t.getData("text/html");if(i?.trim())return!1;let s=(n=e.clipboardData)===null||n===void 0?void 0:n.getData("text/plain");if(!s)return!1;let o=g8(s);if(!o)return!1;try{let a=r.state.schema.nodeFromJSON(o),l=r.state.tr.replaceSelectionWith(a);return r.dispatch(l),!0}catch{return!1}}}})]},addInputRules(){let r=(t,n)=>(!n.attrs.type||n.attrs.type==="1")&&n.childCount+n.attrs.start===+t[1],e=Sr({find:Lp,type:this.type,getAttributes:t=>({start:+t[1]}),joinPredicate:r});return(this.options.keepMarks||this.options.keepAttributes)&&(e=Sr({find:Lp,type:this.type,keepMarks:this.options.keepMarks,keepAttributes:this.options.keepAttributes,getAttributes:t=>({start:+t[1],...this.editor.getAttributes(zp)}),joinPredicate:r,editor:this.editor})),[e]}}),w8=/^\s*(\[([( |x])?\])\s$/,k8="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0",S8=(r,e,t)=>{var n;return(t==null||(n=t.checkboxLabel)===null||n===void 0?void 0:n.call(t,r,e))||`Task item checkbox for ${r.textContent||"empty task item"}`},$i=oe.create({name:"taskItem",addOptions(){return{nested:!1,HTMLAttributes:{},taskListTypeName:"taskList",a11y:void 0}},content(){return this.options.nested?"paragraph block*":"paragraph+"},defining:!0,addAttributes(){return{checked:{default:!1,keepOnSplit:!1,parseHTML:r=>{let e=r.getAttribute("data-checked");return e===""||e==="true"},renderHTML:r=>({"data-checked":r.checked})}}},parseHTML(){return[{tag:`li[data-type="${this.name}"]`,priority:51,contentElement:r=>{var e;return(e=r.querySelector("div"))!==null&&e!==void 0?e:r}}]},renderHTML({node:r,HTMLAttributes:e}){return["li",Z(this.options.HTMLAttributes,e,{"data-type":this.name}),["label",["input",{type:"checkbox",checked:r.attrs.checked?"checked":null}],["span"]],["div",0]]},parseMarkdown:(r,e)=>{let t=[];if(r.tokens&&r.tokens.length>0?t.push(e.createNode("paragraph",{},e.parseInline(r.tokens))):r.text?t.push(e.createNode("paragraph",{},[e.createNode("text",{text:r.text})])):t.push(e.createNode("paragraph",{},[])),r.nestedTokens&&r.nestedTokens.length>0){let n=e.parseChildren(r.nestedTokens);t.push(...n)}return e.createNode("taskItem",{checked:r.checked||!1},t)},renderMarkdown:(r,e)=>{var t;let n=`- [${!((t=r.attrs)===null||t===void 0)&&t.checked?"x":" "}] `;return n0(r,e,n,void 0,{indentMainContent:!0})},addExtensions(){return this.options.nested?[Pp(this.name,[this.options.taskListTypeName])]:[]},addKeyboardShortcuts(){let r={Enter:()=>this.editor.commands.splitListItem(this.name),"Shift-Tab":()=>this.editor.commands.liftListItem(this.name)};return this.options.nested?{...r,Tab:()=>this.editor.commands.sinkListItem(this.name)}:r},addNodeView(){return({node:r,HTMLAttributes:e,getPos:t,editor:n})=>{let i=document.createElement("li"),s=document.createElement("label"),o=document.createElement("span"),a=document.createElement("input"),l=document.createElement("div");o.style.cssText=k8;let c=d=>{let h=S8(d,d.attrs.checked,this.options.a11y);a.setAttribute("aria-label",h),o.textContent=h};c(r),s.contentEditable="false",a.type="checkbox",a.addEventListener("mousedown",d=>d.preventDefault()),a.addEventListener("change",d=>{if(!n.isEditable&&!this.options.onReadOnlyChecked){a.checked=!a.checked;return}let{checked:h}=d.target;n.isEditable&&typeof t=="function"&&n.chain().focus(void 0,{scrollIntoView:!1}).command(({tr:f})=>{let g=t();if(typeof g!="number")return!1;let y=f.doc.nodeAt(g);return f.setNodeMarkup(g,void 0,{...y?.attrs,checked:h}),!0}).run(),!n.isEditable&&this.options.onReadOnlyChecked&&(this.options.onReadOnlyChecked(r,h)||(a.checked=!a.checked))}),Object.entries(this.options.HTMLAttributes).forEach(([d,h])=>{i.setAttribute(d,h)}),i.dataset.checked=r.attrs.checked,a.checked=r.attrs.checked,s.append(a,o),i.append(s,l),Object.entries(e).forEach(([d,h])=>{i.setAttribute(d,h)});let u=new Set(Object.keys(e));return{dom:i,contentDOM:l,update:d=>{if(d.type!==this.type)return!1;i.dataset.checked=d.attrs.checked,a.checked=d.attrs.checked,c(d);let h=n.extensionManager.attributes,f=kr(d,h),g=new Set(Object.keys(f)),y=this.options.HTMLAttributes;return u.forEach(b=>{g.has(b)||(b in y?i.setAttribute(b,y[b]):i.removeAttribute(b))}),Object.entries(f).forEach(([b,w])=>{w==null?b in y?i.setAttribute(b,y[b]):i.removeAttribute(b):i.setAttribute(b,w)}),u=g,!0}}}},addInputRules(){return[Sr({find:w8,type:this.type,getAttributes:r=>({checked:r[r.length-1]==="x"})})]}}),Hi=oe.create({name:"taskList",addOptions(){return{itemTypeName:"taskItem",HTMLAttributes:{}}},group:"block list",content(){return`${this.options.itemTypeName}+`},parseHTML(){return[{tag:`ul[data-type="${this.name}"]`,priority:51}]},renderHTML({HTMLAttributes:r}){return["ul",Z(this.options.HTMLAttributes,r,{"data-type":this.name}),0]},parseMarkdown:(r,e)=>e.createNode("taskList",{},e.parseChildren(r.items||[])),renderMarkdown:(r,e)=>r.content?e.renderChildren(r.content,`
`):"",markdownTokenizer:{name:"taskList",level:"block",start(r){var e;let t=(e=r.match(/^\s*[-+*]\s+\[([ xX])\]\s+/))===null||e===void 0?void 0:e.index;return t!==void 0?t:-1},tokenize(r,e,t){let n=s=>{let o=r0(s,{itemPattern:/^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/,extractItemData:a=>({indentLevel:a[1].length,mainContent:a[4],checked:a[3].toLowerCase()==="x"}),createToken:(a,l)=>({type:"taskItem",raw:"",mainContent:a.mainContent,indentLevel:a.indentLevel,checked:a.checked,text:a.mainContent,tokens:t.inlineTokens(a.mainContent),nestedTokens:l}),customNestedParser:n},t);if(o){let a={type:"taskList",raw:o.raw,items:o.items},l=s.slice(o.raw.length);return l.trim()?[a,...t.blockTokens(l)]:[a]}return t.blockTokens(s)},i=r0(r,{itemPattern:/^(\s*)([-+*])\s+\[([ xX])\]\s+(.*)$/,extractItemData:s=>({indentLevel:s[1].length,mainContent:s[4],checked:s[3].toLowerCase()==="x"}),createToken:(s,o)=>({type:"taskItem",raw:"",mainContent:s.mainContent,indentLevel:s.indentLevel,checked:s.checked,text:s.mainContent,tokens:t.inlineTokens(s.mainContent),nestedTokens:o}),customNestedParser:n},t);if(i)return{type:"taskList",raw:i.raw,items:i.items}}},markdownOptions:{indentsContent:!0},addCommands(){return{toggleTaskList:()=>({commands:r})=>r.toggleList(this.name,this.options.itemTypeName)}},addKeyboardShortcuts(){return{"Mod-Shift-9":()=>this.editor.commands.toggleTaskList()}}}),ow=ce.create({name:"listKit",addExtensions(){let r=[];return this.options.bulletList!==!1&&r.push(O0.configure(this.options.bulletList)),this.options.listItem!==!1&&r.push(I0.configure(this.options.listItem)),this.options.listKeymap!==!1&&r.push(L0.configure(this.options.listKeymap)),this.options.orderedList!==!1&&r.push(B0.configure(this.options.orderedList)),this.options.taskItem!==!1&&r.push($i.configure(this.options.taskItem)),this.options.taskList!==!1&&r.push(Hi.configure(this.options.taskList)),r}});var qo="&nbsp;",P0=" ",Vp=oe.create({name:"paragraph",priority:1e3,addOptions(){return{HTMLAttributes:{}}},group:"block",content:"inline*",parseHTML(){return[{tag:"p"}]},renderHTML({HTMLAttributes:r}){return["p",Z(this.options.HTMLAttributes,r),0]},parseMarkdown:(r,e)=>{let t=r.tokens||[];if(t.length===1&&t[0].type==="image")return e.parseChildren([t[0]]);let n=e.parseInline(t);return t.length===1&&t[0].type==="text"&&(t[0].raw===qo||t[0].text===qo||t[0].raw===P0||t[0].text===P0)&&n.length===1&&n[0].type==="text"&&(n[0].text===qo||n[0].text===P0)?e.createNode("paragraph",void 0,[]):e.createNode("paragraph",void 0,n)},renderMarkdown:(r,e,t)=>{if(!r)return"";let n=Array.isArray(r.content)?r.content:[];if(n.length===0){var i,s;let o=Array.isArray(t==null||(i=t.previousNode)===null||i===void 0?void 0:i.content)?t.previousNode.content:[];return(t==null||(s=t.previousNode)===null||s===void 0?void 0:s.type)==="paragraph"&&o.length===0?qo:""}return e.renderChildren(n)},addCommands(){return{setParagraph:()=>({commands:r})=>r.setNode(this.name)}},addKeyboardShortcuts(){return{"Mod-Alt-0":()=>this.editor.commands.setParagraph()}}});var M8=/(?:^|\s)(~~(?!\s+~~)((?:[^~]+))~~(?!\s+~~))$/,C8=/(?:^|\s)(~~(?!\s+~~)((?:[^~]+))~~(?!\s+~~))/g,Wp=at.create({name:"strike",addOptions(){return{HTMLAttributes:{}}},parseHTML(){return[{tag:"s"},{tag:"del"},{tag:"strike"},{style:"text-decoration",consuming:!1,getAttrs:r=>r.includes("line-through")?{}:!1}]},renderHTML({HTMLAttributes:r}){return["s",Z(this.options.HTMLAttributes,r),0]},markdownTokenName:"del",parseMarkdown:(r,e)=>e.applyMark("strike",e.parseInline(r.tokens||[])),renderMarkdown:(r,e)=>`~~${e.renderChildren(r)}~~`,addCommands(){return{setStrike:()=>({commands:r})=>r.setMark(this.name),toggleStrike:()=>({commands:r})=>r.toggleMark(this.name),unsetStrike:()=>({commands:r})=>r.unsetMark(this.name)}},addKeyboardShortcuts(){return{"Mod-Shift-s":()=>this.editor.commands.toggleStrike()}},addInputRules(){return[mt({find:M8,type:this.type})]},addPasteRules(){return[lt({find:C8,type:this.type})]}});var Up=oe.create({name:"text",group:"inline",parseMarkdown:r=>({type:"text",text:r.text||""}),renderMarkdown:r=>r.text||""});var Kp=at.create({name:"underline",addOptions(){return{HTMLAttributes:{}}},parseHTML(){return[{tag:"u"},{style:"text-decoration",consuming:!1,getAttrs:r=>r.includes("underline")?{}:!1}]},renderHTML({HTMLAttributes:r}){return["u",Z(this.options.HTMLAttributes,r),0]},parseMarkdown(r,e){return e.applyMark(this.name||"underline",e.parseInline(r.tokens||[]))},renderMarkdown(r,e){return`<u>${e.renderChildren(r)}</u>`},markdownTokenizer:{name:"underline",level:"inline",start(r){return r.toLowerCase().indexOf("<u>")},tokenize(r,e,t){if(!/^<u>/i.test(r))return;let n=/\\[\s\S]|`+|<\/u>/gi;n.lastIndex=3;let i=n.exec(r);for(;i;){if(i[0].startsWith("`")){let s=/^(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/.exec(r.slice(i.index));s&&(n.lastIndex=i.index+s[0].length)}else if(!i[0].startsWith("\\")){let s=r.slice(3,i.index);return s?{type:"underline",raw:r.slice(0,n.lastIndex),text:s,tokens:t.inlineTokens(s)}:void 0}i=n.exec(r)}}},addCommands(){return{setUnderline:()=>({commands:r})=>r.setMark(this.name),toggleUnderline:()=>({commands:r})=>r.toggleMark(this.name),unsetUnderline:()=>({commands:r})=>r.unsetMark(this.name)}},addKeyboardShortcuts(){return{"Mod-u":()=>this.editor.commands.toggleUnderline(),"Mod-U":()=>this.editor.commands.toggleUnderline()}}});function Gp(r={}){return new Q({view(e){return new $0(e,r)}})}var $0=class{constructor(e,t){var n;this.editorView=e,this.cursorPos=null,this.element=null,this.timeout=-1,this.lastDragEvent=null,this.width=(n=t.width)!==null&&n!==void 0?n:1,this.color=t.color===!1?void 0:t.color||"black",this.class=t.class,this.handlers=["dragover","dragend","drop","dragleave"].map(i=>{let s=o=>{this[i](o)};return e.dom.addEventListener(i,s),{name:i,handler:s}})}destroy(){this.setCursor(null),this.handlers.forEach(({name:e,handler:t})=>this.editorView.dom.removeEventListener(e,t))}update(e,t){if(this.cursorPos!=null&&t.doc!=e.state.doc)if(this.lastDragEvent){let n=this.computeTarget(this.lastDragEvent);n==this.cursorPos?this.updateOverlay():this.setCursor(n)}else this.updateOverlay()}setCursor(e){e!=this.cursorPos&&(this.cursorPos=e,e==null?(this.element.parentNode.removeChild(this.element),this.element=null):this.updateOverlay())}updateOverlay(){let e=this.editorView.state.doc.resolve(this.cursorPos),t=!e.parent.inlineContent,n,i=this.editorView.dom,s=i.getBoundingClientRect(),o=s.width/i.offsetWidth,a=s.height/i.offsetHeight;if(t){let d=e.nodeBefore,h=e.nodeAfter;if(d||h){let f=this.editorView.nodeDOM(this.cursorPos-(d?d.nodeSize:0));if(f){let g=f.getBoundingClientRect(),y=d?g.bottom:g.top;d&&h&&(y=(y+this.editorView.nodeDOM(this.cursorPos).getBoundingClientRect().top)/2);let b=this.width/2*a;n={left:g.left,right:g.right,top:y-b,bottom:y+b}}}}if(!n){let d=this.editorView.coordsAtPos(this.cursorPos),h=this.width/2*o;n={left:d.left-h,right:d.left+h,top:d.top,bottom:d.bottom}}let l=this.editorView.dom.offsetParent;this.element||(this.element=l.appendChild(document.createElement("div")),this.class&&(this.element.className=this.class),this.element.style.cssText="position: absolute; z-index: 50; pointer-events: none;",this.color&&(this.element.style.backgroundColor=this.color)),this.element.classList.toggle("prosemirror-dropcursor-block",t),this.element.classList.toggle("prosemirror-dropcursor-inline",!t);let c,u;if(!l||l==document.body&&getComputedStyle(l).position=="static")c=-pageXOffset,u=-pageYOffset;else{let d=l.getBoundingClientRect(),h=d.width/l.offsetWidth,f=d.height/l.offsetHeight;c=d.left-l.scrollLeft*h,u=d.top-l.scrollTop*f}this.element.style.left=(n.left-c)/o+"px",this.element.style.top=(n.top-u)/a+"px",this.element.style.width=(n.right-n.left)/o+"px",this.element.style.height=(n.bottom-n.top)/a+"px"}scheduleRemoval(e){clearTimeout(this.timeout),this.timeout=setTimeout(()=>this.setCursor(null),e)}computeTarget(e){let t=this.editorView.posAtCoords({left:e.clientX,top:e.clientY}),n=t&&t.inside>=0&&this.editorView.state.doc.nodeAt(t.inside),i=n&&n.type.spec.disableDropCursor,s=typeof i=="function"?i(this.editorView,t,e):i;if(!t||s)return null;let o=t.pos;if(this.editorView.dragging&&this.editorView.dragging.slice){let a=bs(this.editorView.state.doc,o,this.editorView.dragging.slice);a!=null&&(o=a)}return o}dragover(e){if(!this.editorView.editable)return;this.lastDragEvent=e;let t=this.computeTarget(e);t!=null&&(this.setCursor(t),this.scheduleRemoval(5e3))}dragend(){this.scheduleRemoval(20)}drop(){this.scheduleRemoval(20)}dragleave(e){this.editorView.dom.contains(e.relatedTarget)||this.setCursor(null)}};var Ge=class r extends G{constructor(e){super(e,e)}map(e,t){let n=e.resolve(t.map(this.head));return r.valid(n)?new r(n):G.near(n)}content(){return B.empty}eq(e){return e instanceof r&&e.head==this.head}toJSON(){return{type:"gapcursor",pos:this.head}}static fromJSON(e,t){if(typeof t.pos!="number")throw new RangeError("Invalid input for GapCursor.fromJSON");return new r(e.resolve(t.pos))}getBookmark(){return new H0(this.anchor)}static valid(e){let t=e.parent;if(t.inlineContent||!A8(e)||!T8(e))return!1;let n=t.type.spec.allowGapCursor;if(n!=null)return n;let i=t.contentMatchAt(e.index()).defaultType;return i&&i.isTextblock}static findGapCursorFrom(e,t,n=!1){e:for(;;){if(!n&&r.valid(e))return e;let i=e.pos,s=null;for(let o=e.depth;;o--){let a=e.node(o);if(t>0?e.indexAfter(o)<a.childCount:e.index(o)>0){s=a.child(t>0?e.indexAfter(o):e.index(o)-1);break}else if(o==0)return null;i+=t;let l=e.doc.resolve(i);if(r.valid(l))return l}for(;;){let o=t>0?s.firstChild:s.lastChild;if(!o){if(s.isAtom&&!s.isText&&!U.isSelectable(s)){e=e.doc.resolve(i+s.nodeSize*t),n=!1;continue e}break}s=o,i+=t;let a=e.doc.resolve(i);if(r.valid(a))return a}return null}}};Ge.prototype.visible=!1;Ge.findFrom=Ge.findGapCursorFrom;G.jsonID("gapcursor",Ge);var H0=class r{constructor(e){this.pos=e}map(e){return new r(e.map(this.pos))}resolve(e){let t=e.resolve(this.pos);return Ge.valid(t)?new Ge(t):G.near(t)}};function Jp(r){return r.isAtom||r.spec.isolating||r.spec.createGapCursor}function A8(r){for(let e=r.depth;e>=0;e--){let t=r.index(e),n=r.node(e);if(t==0){if(n.type.spec.isolating)return!0;continue}for(let i=n.child(t-1);;i=i.lastChild){if(i.childCount==0&&!i.inlineContent||Jp(i.type))return!0;if(i.inlineContent)return!1}}return!0}function T8(r){for(let e=r.depth;e>=0;e--){let t=r.indexAfter(e),n=r.node(e);if(t==n.childCount){if(n.type.spec.isolating)return!0;continue}for(let i=n.child(t);;i=i.firstChild){if(i.childCount==0&&!i.inlineContent||Jp(i.type))return!0;if(i.inlineContent)return!1}}return!0}function Xp(){return new Q({props:{decorations:R8,createSelectionBetween(r,e,t){return e.pos==t.pos&&Ge.valid(t)?new Ge(t):null},handleClick:N8,handleKeyDown:E8,handleDOMEvents:{beforeinput:O8}}})}var E8=Si({ArrowLeft:jo("horiz",-1),ArrowRight:jo("horiz",1),ArrowUp:jo("vert",-1),ArrowDown:jo("vert",1)});function jo(r,e){let t=r=="vert"?e>0?"down":"up":e>0?"right":"left";return function(n,i,s){let o=n.selection,a=e>0?o.$to:o.$from,l=o.empty;if(o instanceof $){if(!s.endOfTextblock(t)||a.depth==0)return!1;l=!1,a=n.doc.resolve(e>0?a.after():a.before())}let c=Ge.findGapCursorFrom(a,e,l);return c?(i&&i(n.tr.setSelection(new Ge(c))),!0):!1}}function N8(r,e,t){if(!r||!r.editable)return!1;let n=r.state.doc.resolve(e);if(!Ge.valid(n))return!1;let i=r.posAtCoords({left:t.clientX,top:t.clientY});return i&&i.inside>-1&&U.isSelectable(r.state.doc.nodeAt(i.inside))?!1:(r.dispatch(r.state.tr.setSelection(new Ge(n))),!0)}function O8(r,e){if(e.inputType!="insertCompositionText"||!(r.state.selection instanceof Ge))return!1;let{$from:t}=r.state.selection,n=t.parent.contentMatchAt(t.index()).findWrapping(r.state.schema.nodes.text);if(!n)return!1;let i=E.empty;for(let o=n.length-1;o>=0;o--)i=E.from(n[o].createAndFill(null,i));let s=r.state.tr.replace(t.pos,t.pos,new B(i,0,0));return s.setSelection($.near(s.doc.resolve(t.pos+1))),r.dispatch(s),!1}function R8(r){if(!(r.selection instanceof Ge))return null;let e=document.createElement("div");return e.className="ProseMirror-gapcursor",se.create(r.doc,[ze.widget(r.selection.head,e,{key:"gapcursor"})])}var zw=ce.create({name:"characterCount",addOptions(){return{limit:null,autoTrim:!0,mode:"textSize",textCounter:r=>r.length,wordCounter:r=>r.split(" ").filter(e=>e!=="").length}},addStorage(){return{characters:()=>0,words:()=>0}},onBeforeCreate(){this.storage.characters=r=>{let e=r?.node||this.editor.state.doc;if((r?.mode||this.options.mode)==="textSize"){let t=e.textBetween(0,e.content.size,void 0," ");return this.options.textCounter(t)}return e.nodeSize},this.storage.words=r=>{let e=r?.node||this.editor.state.doc,t=e.textBetween(0,e.content.size," "," ");return this.options.wordCounter(t)}},addProseMirrorPlugins(){let r=!1;return[new Q({key:new re("characterCount"),appendTransaction:(e,t,n)=>{if(r)return;let i=this.options.limit,s=this.options.autoTrim;if(i==null||i===0||s===!1){r=!0;return}let o=this.storage.characters({node:n.doc});if(o>i){let a=o-i,l=0,c=a;console.warn(`[CharacterCount] Initial content exceeded limit of ${i} characters. Content was automatically trimmed.`);let u=n.tr.deleteRange(l,c);return r=!0,u}r=!0},filterTransaction:(e,t)=>{let n=this.options.limit;if(!e.docChanged||n===0||n===null||n===void 0)return!0;let i=this.storage.characters({node:t.doc}),s=this.storage.characters({node:e.doc});if(s<=n||i>n&&s>n&&s<=i)return!0;if(i>n&&s>n&&s>i||!e.getMeta("paste"))return!1;let o=e.selection.$head.pos,a=o-(s-n),l=o;return e.deleteRange(a,l),!(this.storage.characters({node:e.doc})>n)}})]}}),Zp=ce.create({name:"dropCursor",addOptions(){return{color:"currentColor",width:1,class:void 0}},addProseMirrorPlugins(){return[Gp(this.options)]}}),Lw=ce.create({name:"focus",addOptions(){return{className:"has-focus",mode:"all"}},addProseMirrorPlugins(){return[new Q({key:new re("focus"),props:{decorations:({doc:r,selection:e})=>{let{isEditable:t,isFocused:n}=this.editor,{anchor:i}=e,s=[];if(!t||!n)return se.create(r,[]);let o=0;this.options.mode==="deepest"&&r.descendants((l,c)=>{if(!l.isText){if(!(i>=c&&i<=c+l.nodeSize-1))return!1;o+=1}});let a=0;return r.descendants((l,c)=>{if(l.isText||!(i>=c&&i<=c+l.nodeSize-1))return!1;if(a+=1,this.options.mode==="deepest"&&o-a>0||this.options.mode==="shallowest"&&a>1)return this.options.mode==="deepest";s.push(ze.node(c,c+l.nodeSize,{class:this.options.className}))}),se.create(r,s)}}})]}}),Qp=ce.create({name:"gapCursor",addProseMirrorPlugins(){return[Xp()]},extendNodeSchema(r){var e;let t={name:r.name,options:r.options,storage:r.storage};return{allowGapCursor:(e=ie(K(r,"allowGapCursor",t)))!==null&&e!==void 0?e:null}}}),em="placeholder",_p=new re("tiptap__placeholder");function tm(r){let{editor:e,placeholder:t,dataAttribute:n,pos:i,node:s,isEmptyDoc:o,hasAnchor:a,classes:{emptyNode:l,emptyEditor:c}}=r,u=[l];return o&&u.push(c),ze.node(i,i+s.nodeSize,{class:u.join(" "),[n]:typeof t=="function"?t({editor:e,node:s,pos:i,hasAnchor:a}):t})}function rm(r,e){return typeof r=="function"?r(e):r}function nm({editor:r,options:e,dataAttribute:t,doc:n,selection:i,from:s,to:o}){let{anchor:a}=i,l=[],c=r.isEmpty;return n.nodesBetween(s,o,(u,d)=>{let h=a>=d&&a<=d+u.nodeSize,f=!u.isLeaf&&Bn(u);return u.type.isTextblock&&(h||!e.showOnlyCurrent)&&f&&l.push(tm({editor:r,isEmptyDoc:c,dataAttribute:t,hasAnchor:h,placeholder:e.placeholder,classes:{emptyEditor:e.emptyEditorClass,emptyNode:rm(e.emptyNodeClass,{editor:r,node:u,pos:d,hasAnchor:h})},node:u,pos:d})),e.includeChildren}),l}function im({editor:r,options:e,dataAttribute:t,doc:n,selection:i}){if(!(r.isEditable||!e.showOnlyWhenEditable))return null;let{anchor:s}=i,o=[],a=r.isEmpty;if(e.showOnlyCurrent&&!e.includeChildren){let l=n.resolve(s),c=l.depth>0?l.node(1):l.nodeAfter,u=l.depth>0?l.before(1):s;if(c&&c.type.isTextblock&&Bn(c)){let d=s>=u&&s<=u+c.nodeSize;o.push(tm({editor:r,isEmptyDoc:a,dataAttribute:t,hasAnchor:d,placeholder:e.placeholder,classes:{emptyEditor:e.emptyEditorClass,emptyNode:rm(e.emptyNodeClass,{editor:r,node:c,pos:u,hasAnchor:d})},node:c,pos:u}))}}else o.push(...nm({editor:r,options:e,dataAttribute:t,doc:n,selection:i,from:0,to:n.content.size}));return se.create(n,o)}function Fi(r,e){let t=r.resolve(e);if(t.depth===0){var n;let s=(n=t.nodeAfter)!==null&&n!==void 0?n:t.nodeBefore;if(!s)return{from:e,to:e};let o=t.nodeAfter?e:e-s.nodeSize;return{from:o,to:o+s.nodeSize}}let i=t.before(1);return{from:i,to:i+t.node(1).nodeSize}}function qi(r,e){return{from:Math.max(0,e.from),to:Math.min(r.content.size,e.to)}}function D8(r,e,t){let n=[];return r.forEach((i,s)=>{let o=s,a=o+i.nodeSize,l=o+1,c=a+1;l<t&&c>e&&n.push({from:o,to:a})}),n}function I8(r){if(r.length===0)return[];let e=[...r].sort((n,i)=>n.from-i.from),t=[{...e[0]}];for(let n=1;n<e.length;n+=1){let i=t[t.length-1],s=e[n];s.from<=i.to?i.to=Math.max(i.to,s.to):t.push({...s})}return t}function z8(r,e){let t=D8(r,e.from,e.to);return t.push(qi(r,Fi(r,e.from))),e.to>e.from?t.push(qi(r,Fi(r,Math.min(e.to,r.content.size+1)-1))):e.from<r.content.size+1&&t.push(qi(r,Fi(r,Math.min(e.from+1,r.content.size)))),t}function L8(r,e,t){let n=[];if(r.docChanged){let i=Ln(r);for(let s of i)n.push(...z8(t.doc,s.newRange))}return r.selectionSet&&(n.push(qi(t.doc,Fi(t.doc,r.mapping.map(e.selection.anchor)))),n.push(qi(t.doc,Fi(t.doc,t.selection.anchor)))),I8(n)}function B8(r,e,t){let n=Math.max(0,Math.min(r,t.content.size));return{from:n,to:Math.max(n,Math.min(e,t.content.size))}}function P8({decorations:r,ranges:e,editor:t,options:n,dataAttribute:i,doc:s,selection:o}){let a=r;for(let l of e){let{from:c,to:u}=B8(l.from,l.to,s),d=a.find(c,u).filter(f=>f.from>=c&&f.to<=u);d.length&&(a=a.remove(d));let h=nm({editor:t,options:n,dataAttribute:i,doc:s,selection:o,from:c,to:u});h.length&&(a=a.add(s,h))}return a}function $8({editor:r,options:e,dataAttribute:t}){return{init(n,i){let s=im({editor:r,options:e,dataAttribute:t,doc:i.doc,selection:i.selection});return s??se.empty},apply(n,i,s,o){return!n.docChanged&&!n.selectionSet?i:P8({decorations:i.map(n.mapping,n.doc),ranges:L8(n,s,o),editor:r,options:e,dataAttribute:t,doc:o.doc,selection:o.selection})}}}function H8(r){return r.replace(/\s+/g,"-").replace(/[^a-zA-Z0-9-]/g,"").replace(/^[0-9-]+/,"").replace(/^-+/,"").toLowerCase()}function F8({editor:r,options:e}){let t=e.dataAttribute?`data-${H8(e.dataAttribute)}`:`data-${em}`,n=e.showOnlyCurrent&&!e.includeChildren;return new Q({key:_p,...n?{}:{state:$8({editor:r,options:e,dataAttribute:t})},props:{decorations:n?({doc:i,selection:s})=>im({editor:r,options:e,dataAttribute:t,doc:i,selection:s}):i=>{var s;return e.showOnlyWhenEditable&&!r.isEditable?se.empty:(s=_p.getState(i))!==null&&s!==void 0?s:se.empty}}})}var Bw=ce.create({name:"placeholder",addOptions(){return{emptyEditorClass:"is-editor-empty",emptyNodeClass:"is-empty",dataAttribute:em,placeholder:"Write something …",showOnlyWhenEditable:!0,showOnlyCurrent:!0,includeChildren:!1}},addProseMirrorPlugins(){return[F8({editor:this.editor,options:this.options})]}});function F0(r,e){return!r.selection.empty&&!Zs(r.selection)&&e.isEditable}function q8(r,e){return F0(r,e)&&!e.isFocused&&!e.view.dragging}function j8(){var r;(r=window.getSelection())===null||r===void 0||r.removeAllRanges()}function V8(r){r.focus()}var Pw=ce.create({name:"selection",addOptions(){return{className:"selection"}},addProseMirrorPlugins(){let{editor:r,options:e}=this;return[new Q({key:new re("selection"),props:{decorations(t){return q8(t,r)?se.create(t.doc,[ze.inline(t.selection.from,t.selection.to,{class:e.className})]):null},handleDOMEvents:{blur(t){return F0(t.state,r)&&j8(),!1},focus(t){return F0(t.state,r)&&requestAnimationFrame(()=>{!r.isDestroyed&&t.hasFocus()&&V8(t)}),!1}}}})]}});function Yp({types:r,node:e}){return e&&Array.isArray(r)&&r.includes(e.type)||e?.type===r}var sm=ce.create({name:"trailingNode",addOptions(){return{node:void 0,notAfter:[]}},addProseMirrorPlugins(){var r;let e=new re(this.name),t=this.options.node||((r=this.editor.schema.topNodeType.contentMatch.defaultType)===null||r===void 0?void 0:r.name)||"paragraph",n=Object.entries(this.editor.schema.nodes).map(([,i])=>i).filter(i=>(this.options.notAfter||[]).concat(t).includes(i.name));return[new Q({key:e,appendTransaction:(i,s,o)=>{let{doc:a,tr:l,schema:c}=o,u=e.getState(o),d=a.content.size,h=c.nodes[t];if(!i.some(f=>f.getMeta("skipTrailingNode"))&&u)return l.insert(d,h.create())},state:{init:(i,s)=>{let o=s.tr.doc.lastChild;return!Yp({node:o,types:n})},apply:(i,s)=>{if(!i.docChanged||i.getMeta("__uniqueIDTransaction"))return s;let o=i.doc.lastChild;return!Yp({node:o,types:n})}}})]}}),om=ce.create({name:"undoRedo",addOptions(){return{depth:100,newGroupDelay:500}},addCommands(){return{undo:()=>({state:r,dispatch:e})=>ql(r,e),redo:()=>({state:r,dispatch:e})=>jl(r,e)}},addProseMirrorPlugins(){return[Vh(this.options)]},addKeyboardShortcuts(){return{"Mod-z":()=>this.editor.commands.undo(),"Shift-Mod-z":()=>this.editor.commands.redo(),"Mod-y":()=>this.editor.commands.redo(),"Mod-я":()=>this.editor.commands.undo(),"Shift-Mod-я":()=>this.editor.commands.redo()}}});var W8=ce.create({name:"starterKit",addExtensions(){let r=[];if(this.options.bold!==!1&&r.push(tp.configure(this.options.bold)),this.options.blockquote!==!1&&r.push(ep.configure(this.options.blockquote)),this.options.bulletList!==!1&&r.push(O0.configure(this.options.bulletList)),this.options.code!==!1&&r.push(rp.configure(this.options.code)),this.options.codeBlock!==!1&&r.push(to.configure(this.options.codeBlock)),this.options.document!==!1&&r.push(np.configure(this.options.document)),this.options.dropcursor!==!1&&r.push(Zp.configure(this.options.dropcursor)),this.options.gapcursor!==!1&&r.push(Qp.configure(this.options.gapcursor)),this.options.hardBreak!==!1&&r.push(ip.configure(this.options.hardBreak)),this.options.heading!==!1&&r.push(sp.configure(this.options.heading)),this.options.undoRedo!==!1&&r.push(om.configure(this.options.undoRedo)),this.options.horizontalRule!==!1&&r.push(op.configure(this.options.horizontalRule)),this.options.italic!==!1&&r.push(ap.configure(this.options.italic)),this.options.listItem!==!1&&r.push(I0.configure(this.options.listItem)),this.options.listKeymap!==!1){var e;r.push(L0.configure((e=this.options)===null||e===void 0?void 0:e.listKeymap))}if(this.options.link!==!1){var t;r.push(Ap.configure((t=this.options)===null||t===void 0?void 0:t.link))}if(this.options.orderedList!==!1&&r.push(B0.configure(this.options.orderedList)),this.options.paragraph!==!1&&r.push(Vp.configure(this.options.paragraph)),this.options.strike!==!1&&r.push(Wp.configure(this.options.strike)),this.options.text!==!1&&r.push(Up.configure(this.options.text)),this.options.underline!==!1){var n;r.push(Kp.configure((n=this.options)===null||n===void 0?void 0:n.underline))}if(this.options.trailingNode!==!1){var i;r.push(sm.configure((i=this.options)===null||i===void 0?void 0:i.trailingNode))}return r}}),am=W8;var j0,V0;if(typeof WeakMap<"u"){let r=new WeakMap;j0=e=>r.get(e),V0=(e,t)=>(r.set(e,t),t)}else{let r=[],t=0;j0=n=>{for(let i=0;i<r.length;i+=2)if(r[i]==n)return r[i+1]},V0=(n,i)=>(t==10&&(t=0),r[t++]=n,r[t++]=i)}var Me=class{constructor(r,e,t,n){this.width=r,this.height=e,this.map=t,this.problems=n}findCell(r){for(let e=0;e<this.map.length;e++){let t=this.map[e];if(t!=r)continue;let n=e%this.width,i=e/this.width|0,s=n+1,o=i+1;for(let a=1;s<this.width&&this.map[e+a]==t;a++)s++;for(let a=1;o<this.height&&this.map[e+this.width*a]==t;a++)o++;return{left:n,top:i,right:s,bottom:o}}throw new RangeError(`No cell with offset ${r} found`)}colCount(r){for(let e=0;e<this.map.length;e++)if(this.map[e]==r)return e%this.width;throw new RangeError(`No cell with offset ${r} found`)}nextCell(r,e,t){let{left:n,right:i,top:s,bottom:o}=this.findCell(r);return e=="horiz"?(t<0?n==0:i==this.width)?null:this.map[s*this.width+(t<0?n-1:i)]:(t<0?s==0:o==this.height)?null:this.map[n+this.width*(t<0?s-1:o)]}rectBetween(r,e){let{left:t,right:n,top:i,bottom:s}=this.findCell(r),{left:o,right:a,top:l,bottom:c}=this.findCell(e);return{left:Math.min(t,o),top:Math.min(i,l),right:Math.max(n,a),bottom:Math.max(s,c)}}cellsInRect(r){let e=[],t={};for(let n=r.top;n<r.bottom;n++)for(let i=r.left;i<r.right;i++){let s=n*this.width+i,o=this.map[s];t[o]||(t[o]=!0,!(i==r.left&&i&&this.map[s-1]==o||n==r.top&&n&&this.map[s-this.width]==o)&&e.push(o))}return e}positionAt(r,e,t){for(let n=0,i=0;;n++){let s=i+t.child(n).nodeSize;if(n==r){let o=e+r*this.width,a=(r+1)*this.width;for(;o<a&&this.map[o]<i;)o++;return o==a?s-1:this.map[o]}i=s}}static get(r){return j0(r)||V0(r,U8(r))}};function U8(r){if(r.type.spec.tableRole!="table")throw new RangeError("Not a table node: "+r.type.name);let e=K8(r),t=r.childCount,n=[],i=0,s=null,o=[];for(let c=0,u=e*t;c<u;c++)n[c]=0;for(let c=0,u=0;c<t;c++){let d=r.child(c);u++;for(let g=0;;g++){for(;i<n.length&&n[i]!=0;)i++;if(g==d.childCount)break;let y=d.child(g),{colspan:b,rowspan:w,colwidth:C}=y.attrs;for(let A=0;A<w;A++){if(A+c>=t){(s||(s=[])).push({type:"overlong_rowspan",pos:u,n:w-A});break}let T=i+A*e;for(let z=0;z<b;z++){n[T+z]==0?n[T+z]=u:(s||(s=[])).push({type:"collision",row:c,pos:u,n:b-z});let q=C&&C[z];if(q){let V=(T+z)%e*2,P=o[V];P==null||P!=q&&o[V+1]==1?(o[V]=q,o[V+1]=1):P==q&&o[V+1]++}}}i+=b,u+=y.nodeSize}let h=(c+1)*e,f=0;for(;i<h;)n[i++]==0&&f++;f&&(s||(s=[])).push({type:"missing",row:c,n:f}),u++}(e===0||t===0)&&(s||(s=[])).push({type:"zero_sized"});let a=new Me(e,t,n,s),l=!1;for(let c=0;!l&&c<o.length;c+=2)o[c]!=null&&o[c+1]<t&&(l=!0);return l&&G8(a,o,r),a}function K8(r){let e=-1,t=!1;for(let n=0;n<r.childCount;n++){let i=r.child(n),s=0;if(t)for(let o=0;o<n;o++){let a=r.child(o);for(let l=0;l<a.childCount;l++){let c=a.child(l);o+c.attrs.rowspan>n&&(s+=c.attrs.colspan)}}for(let o=0;o<i.childCount;o++){let a=i.child(o);s+=a.attrs.colspan,a.attrs.rowspan>1&&(t=!0)}e==-1?e=s:e!=s&&(e=Math.max(e,s))}return e}function G8(r,e,t){r.problems||(r.problems=[]);let n={};for(let i=0;i<r.map.length;i++){let s=r.map[i];if(n[s])continue;n[s]=!0;let o=t.nodeAt(s);if(!o)throw new RangeError(`No cell with offset ${s} found`);let a=null,l=o.attrs;for(let c=0;c<l.colspan;c++){let u=e[(i+c)%r.width*2];u!=null&&(!l.colwidth||l.colwidth[c]!=u)&&((a||(a=J8(l)))[c]=u)}a&&r.problems.unshift({type:"colwidth mismatch",pos:s,colwidth:a})}}function J8(r){if(r.colwidth)return r.colwidth.slice();let e=[];for(let t=0;t<r.colspan;t++)e.push(0);return e}function Je(r){let e=r.cached.tableNodeTypes;if(!e){e=r.cached.tableNodeTypes={};for(let t in r.nodes){let n=r.nodes[t],i=n.spec.tableRole;i&&(e[i]=n)}}return e}var Ar=new re("selectingCells");function rn(r){for(let e=r.depth-1;e>0;e--)if(r.node(e).type.spec.tableRole=="row")return r.node(0).resolve(r.before(e+1));return null}function X8(r){for(let e=r.depth;e>0;e--){let t=r.node(e).type.spec.tableRole;if(t==="cell"||t==="header_cell")return r.node(e)}return null}function Tt(r){let e=r.selection.$head;for(let t=e.depth;t>0;t--)if(e.node(t).type.spec.tableRole=="row")return!0;return!1}function Jo(r){let e=r.selection;if("$anchorCell"in e&&e.$anchorCell)return e.$anchorCell.pos>e.$headCell.pos?e.$anchorCell:e.$headCell;if("node"in e&&e.node&&e.node.type.spec.tableRole=="cell")return e.$anchor;let t=rn(e.$head)||_8(e.$head);if(t)return t;throw new RangeError(`No cell found around position ${e.head}`)}function _8(r){for(let e=r.nodeAfter,t=r.pos;e;e=e.firstChild,t++){let n=e.type.spec.tableRole;if(n=="cell"||n=="header_cell")return r.doc.resolve(t)}for(let e=r.nodeBefore,t=r.pos;e;e=e.lastChild,t--){let n=e.type.spec.tableRole;if(n=="cell"||n=="header_cell")return r.doc.resolve(t-e.nodeSize)}}function W0(r){return r.parent.type.spec.tableRole=="row"&&!!r.nodeAfter}function Y8(r){return r.node(0).resolve(r.pos+r.nodeAfter.nodeSize)}function G0(r,e){return r.depth==e.depth&&r.pos>=e.start(-1)&&r.pos<=e.end(-1)}function ym(r,e,t){let n=r.node(-1),i=Me.get(n),s=r.start(-1),o=i.nextCell(r.pos-s,e,t);return o==null?null:r.node(0).resolve(s+o)}function nn(r,e,t=1){let n={...r,colspan:r.colspan-t};return n.colwidth&&(n.colwidth=n.colwidth.slice(),n.colwidth.splice(e,t),n.colwidth.some(i=>i>0)||(n.colwidth=null)),n}function vm(r,e,t=1){let n={...r,colspan:r.colspan+t};if(n.colwidth){n.colwidth=n.colwidth.slice();for(let i=0;i<t;i++)n.colwidth.splice(e,0,0)}return n}function Z8(r,e,t){let n=Je(e.type.schema).header_cell;for(let i=0;i<r.height;i++)if(e.nodeAt(r.map[t+i*r.width]).type!=n)return!1;return!0}var he=class or extends G{constructor(e,t=e){let n=e.node(-1),i=Me.get(n),s=e.start(-1),o=i.rectBetween(e.pos-s,t.pos-s),a=e.node(0),l=i.cellsInRect(o).filter(u=>u!=t.pos-s);l.unshift(t.pos-s);let c=l.map(u=>{let d=n.nodeAt(u);if(!d)throw new RangeError(`No cell with offset ${u} found`);let h=s+u+1;return new yn(a.resolve(h),a.resolve(h+d.content.size))});super(c[0].$from,c[0].$to,c),this.$anchorCell=e,this.$headCell=t}map(e,t){let n=e.resolve(t.map(this.$anchorCell.pos)),i=e.resolve(t.map(this.$headCell.pos));if(W0(n)&&W0(i)&&G0(n,i)){let s=this.$anchorCell.node(-1)!=n.node(-1);return s&&this.isRowSelection()?or.rowSelection(n,i):s&&this.isColSelection()?or.colSelection(n,i):new or(n,i)}return $.between(n,i)}content(){let e=this.$anchorCell.node(-1),t=Me.get(e),n=this.$anchorCell.start(-1),i=t.rectBetween(this.$anchorCell.pos-n,this.$headCell.pos-n),s={},o=[];for(let l=i.top;l<i.bottom;l++){let c=[];for(let u=l*t.width+i.left,d=i.left;d<i.right;d++,u++){let h=t.map[u];if(s[h])continue;s[h]=!0;let f=t.findCell(h),g=e.nodeAt(h);if(!g)throw new RangeError(`No cell with offset ${h} found`);let y=i.left-f.left,b=f.right-i.right;if(y>0||b>0){let w=g.attrs;if(y>0&&(w=nn(w,0,y)),b>0&&(w=nn(w,w.colspan-b,b)),f.left<i.left){if(g=g.type.createAndFill(w),!g)throw new RangeError(`Could not create cell with attrs ${JSON.stringify(w)}`)}else g=g.type.create(w,g.content)}if(f.top<i.top||f.bottom>i.bottom){let w={...g.attrs,rowspan:Math.min(f.bottom,i.bottom)-Math.max(f.top,i.top)};f.top<i.top?g=g.type.createAndFill(w):g=g.type.create(w,g.content)}c.push(g)}o.push(e.child(l).copy(E.from(c)))}let a=this.isColSelection()&&this.isRowSelection()?e:o;return new B(E.from(a),1,1)}replace(e,t=B.empty){let n=e.steps.length,i=this.ranges;for(let o=0;o<i.length;o++){let{$from:a,$to:l}=i[o],c=e.mapping.slice(n);e.replace(c.map(a.pos),c.map(l.pos),o?B.empty:t)}let s=G.findFrom(e.doc.resolve(e.mapping.slice(n).map(this.to)),-1);s&&e.setSelection(s)}replaceWith(e,t){this.replace(e,new B(E.from(t),0,0))}forEachCell(e){let t=this.$anchorCell.node(-1),n=Me.get(t),i=this.$anchorCell.start(-1),s=n.cellsInRect(n.rectBetween(this.$anchorCell.pos-i,this.$headCell.pos-i));for(let o=0;o<s.length;o++)e(t.nodeAt(s[o]),i+s[o])}isColSelection(){let e=this.$anchorCell.index(-1),t=this.$headCell.index(-1);if(Math.min(e,t)>0)return!1;let n=e+this.$anchorCell.nodeAfter.attrs.rowspan,i=t+this.$headCell.nodeAfter.attrs.rowspan;return Math.max(n,i)==this.$headCell.node(-1).childCount}static colSelection(e,t=e){let n=e.node(-1),i=Me.get(n),s=e.start(-1),o=i.findCell(e.pos-s),a=i.findCell(t.pos-s),l=e.node(0);return o.top<=a.top?(o.top>0&&(e=l.resolve(s+i.map[o.left])),a.bottom<i.height&&(t=l.resolve(s+i.map[i.width*(i.height-1)+a.right-1]))):(a.top>0&&(t=l.resolve(s+i.map[a.left])),o.bottom<i.height&&(e=l.resolve(s+i.map[i.width*(i.height-1)+o.right-1]))),new or(e,t)}isRowSelection(){let e=this.$anchorCell.node(-1),t=Me.get(e),n=this.$anchorCell.start(-1),i=t.colCount(this.$anchorCell.pos-n),s=t.colCount(this.$headCell.pos-n);if(Math.min(i,s)>0)return!1;let o=i+this.$anchorCell.nodeAfter.attrs.colspan,a=s+this.$headCell.nodeAfter.attrs.colspan;return Math.max(o,a)==t.width}eq(e){return e instanceof or&&e.$anchorCell.pos==this.$anchorCell.pos&&e.$headCell.pos==this.$headCell.pos}static rowSelection(e,t=e){let n=e.node(-1),i=Me.get(n),s=e.start(-1),o=i.findCell(e.pos-s),a=i.findCell(t.pos-s),l=e.node(0);return o.left<=a.left?(o.left>0&&(e=l.resolve(s+i.map[o.top*i.width])),a.right<i.width&&(t=l.resolve(s+i.map[i.width*(a.top+1)-1]))):(a.left>0&&(t=l.resolve(s+i.map[a.top*i.width])),o.right<i.width&&(e=l.resolve(s+i.map[i.width*(o.top+1)-1]))),new or(e,t)}toJSON(){return{type:"cell",anchor:this.$anchorCell.pos,head:this.$headCell.pos}}static fromJSON(e,t){return new or(e.resolve(t.anchor),e.resolve(t.head))}static create(e,t,n=t){return new or(e.resolve(t),e.resolve(n))}getBookmark(){return new Q8(this.$anchorCell.pos,this.$headCell.pos)}};he.prototype.visible=!1;G.jsonID("cell",he);var Q8=class bm{constructor(e,t){this.anchor=e,this.head=t}map(e){return new bm(e.map(this.anchor),e.map(this.head))}resolve(e){let t=e.resolve(this.anchor),n=e.resolve(this.head);return t.parent.type.spec.tableRole=="row"&&n.parent.type.spec.tableRole=="row"&&t.index()<t.parent.childCount&&n.index()<n.parent.childCount&&G0(t,n)?new he(t,n):G.near(n,1)}};function ey(r){if(!(r.selection instanceof he))return null;let e=[];return r.selection.forEachCell((t,n)=>{e.push(ze.node(n,n+t.nodeSize,{class:"selectedCell"}))}),se.create(r.doc,e)}function ty({$from:r,$to:e}){if(r.pos==e.pos||r.pos<e.pos-6)return!1;let t=r.pos,n=e.pos,i=r.depth;for(;i>=0&&!(r.after(i+1)<r.end(i));i--,t++);for(let s=e.depth;s>=0&&!(e.before(s+1)>e.start(s));s--,n--);return t==n&&/row|table/.test(r.node(i).type.spec.tableRole)}function ry({$from:r,$to:e}){let t,n;for(let i=r.depth;i>0;i--){let s=r.node(i);if(s.type.spec.tableRole==="cell"||s.type.spec.tableRole==="header_cell"){t=s;break}}for(let i=e.depth;i>0;i--){let s=e.node(i);if(s.type.spec.tableRole==="cell"||s.type.spec.tableRole==="header_cell"){n=s;break}}return t!==n&&e.parentOffset===0}function ny(r,e,t){let n=(e||r).selection,i=(e||r).doc,s,o;if(n instanceof U&&(o=n.node.type.spec.tableRole)){if(o=="cell"||o=="header_cell")s=he.create(i,n.from);else if(o=="row"){let a=i.resolve(n.from+1);s=he.rowSelection(a,a)}else if(!t){let a=Me.get(n.node),l=n.from+1,c=l+a.map[a.width*a.height-1];s=he.create(i,l+1,c)}}else n instanceof $&&ty(n)?s=$.create(i,n.from):n instanceof $&&ry(n)&&(s=$.create(i,n.$from.start(),n.$from.end()));return s&&(e||(e=r.tr)).setSelection(s),e}var iy=new re("fix-tables");function xm(r,e,t,n){let i=r.childCount,s=e.childCount;e:for(let o=0,a=0;o<s;o++){let l=e.child(o);for(let c=a,u=Math.min(i,o+3);c<u;c++)if(r.child(c)==l){a=c+1,t+=l.nodeSize;continue e}n(l,t),a<i&&r.child(a).sameMarkup(l)?xm(r.child(a),l,t+1,n):l.nodesBetween(0,l.content.size,n,t+1),t+=l.nodeSize}}function J0(r,e){let t,n=(i,s)=>{i.type.spec.tableRole=="table"&&(t=sy(r,i,s,t))};return e?e.doc!=r.doc&&xm(e.doc,r.doc,0,n):r.doc.descendants(n),t}function sy(r,e,t,n){let i=Me.get(e);if(!i.problems)return n;n||(n=r.tr);let s=[];for(let l=0;l<i.height;l++)s.push(0);for(let l=0;l<i.problems.length;l++){let c=i.problems[l];if(c.type=="collision"){let u=e.nodeAt(c.pos);if(!u)continue;let d=u.attrs;for(let h=0;h<d.rowspan;h++)s[c.row+h]+=c.n;n.setNodeMarkup(n.mapping.map(t+1+c.pos),null,nn(d,d.colspan-c.n,c.n))}else if(c.type=="missing")s[c.row]+=c.n;else if(c.type=="overlong_rowspan"){let u=e.nodeAt(c.pos);if(!u)continue;n.setNodeMarkup(n.mapping.map(t+1+c.pos),null,{...u.attrs,rowspan:u.attrs.rowspan-c.n})}else if(c.type=="colwidth mismatch"){let u=e.nodeAt(c.pos);if(!u)continue;n.setNodeMarkup(n.mapping.map(t+1+c.pos),null,{...u.attrs,colwidth:c.colwidth})}else if(c.type=="zero_sized"){let u=n.mapping.map(t);n.delete(u,u+e.nodeSize)}}let o,a;for(let l=0;l<s.length;l++)s[l]&&(o==null&&(o=l),a=l);for(let l=0,c=t+1;l<i.height;l++){let u=e.child(l),d=c+u.nodeSize,h=s[l];if(h>0){let f="cell";u.firstChild&&(f=u.firstChild.type.spec.tableRole);let g=[];for(let b=0;b<h;b++){let w=Je(r.schema)[f].createAndFill();w&&g.push(w)}let y=(l==0||o==l-1)&&a==l?c+1:d-1;n.insert(n.mapping.map(y),g)}c=d}return n.setMeta(iy,{fixTables:!0})}function $t(r){let e=r.selection,t=Jo(r),n=t.node(-1),i=t.start(-1),s=Me.get(n);return{...e instanceof he?s.rectBetween(e.$anchorCell.pos-i,e.$headCell.pos-i):s.findCell(t.pos-i),tableStart:i,map:s,table:n}}function wm(r,{map:e,tableStart:t,table:n},i){let s=i>0?-1:0;Z8(e,n,i+s)&&(s=i==0||i==e.width?null:0);for(let o=0;o<e.height;o++){let a=o*e.width+i;if(i>0&&i<e.width&&e.map[a-1]==e.map[a]){let l=e.map[a],c=n.nodeAt(l);r.setNodeMarkup(r.mapping.map(t+l),null,vm(c.attrs,i-e.colCount(l))),o+=c.attrs.rowspan-1}else{let l=s==null?Je(n.type.schema).cell:n.nodeAt(e.map[a+s]).type,c=e.positionAt(o,i,n);r.insert(r.mapping.map(t+c),l.createAndFill())}}return r}function km(r,e){if(!Tt(r))return!1;if(e){let t=$t(r);e(wm(r.tr,t,t.left))}return!0}function Sm(r,e){if(!Tt(r))return!1;if(e){let t=$t(r);e(wm(r.tr,t,t.right))}return!0}function oy(r,{map:e,table:t,tableStart:n},i){let s=r.mapping.maps.length;for(let o=0;o<e.height;){let a=o*e.width+i,l=e.map[a],c=t.nodeAt(l),u=c.attrs;if(i>0&&e.map[a-1]==l||i<e.width-1&&e.map[a+1]==l)r.setNodeMarkup(r.mapping.slice(s).map(n+l),null,nn(u,i-e.colCount(l)));else{let d=r.mapping.slice(s).map(n+l);r.delete(d,d+c.nodeSize)}o+=u.rowspan}}function Mm(r,e){if(!Tt(r))return!1;if(e){let t=$t(r),n=r.tr;if(t.left==0&&t.right==t.map.width)return!1;for(let i=t.right-1;oy(n,t,i),i!=t.left;i--){let s=t.tableStart?n.doc.nodeAt(t.tableStart-1):n.doc;if(!s)throw new RangeError("No table found");t.table=s,t.map=Me.get(s)}e(n)}return!0}function ay(r,e,t){var n;let i=Je(e.type.schema).header_cell;for(let s=0;s<r.width;s++)if(((n=e.nodeAt(r.map[s+t*r.width]))===null||n===void 0?void 0:n.type)!=i)return!1;return!0}function Cm(r,{map:e,tableStart:t,table:n},i){let s=t;for(let c=0;c<i;c++)s+=n.child(c).nodeSize;let o=[],a=i>0?-1:0;ay(e,n,i+a)&&(a=i==0||i==e.height?null:0);for(let c=0,u=e.width*i;c<e.width;c++,u++)if(i>0&&i<e.height&&e.map[u]==e.map[u-e.width]){let d=e.map[u],h=n.nodeAt(d).attrs;r.setNodeMarkup(t+d,null,{...h,rowspan:h.rowspan+1}),c+=h.colspan-1}else{var l;let d=a==null?Je(n.type.schema).cell:(l=n.nodeAt(e.map[u+a*e.width]))===null||l===void 0?void 0:l.type,h=d?.createAndFill();h&&o.push(h)}return r.insert(s,Je(n.type.schema).row.create(null,o)),r}function Am(r,e){if(!Tt(r))return!1;if(e){let t=$t(r);e(Cm(r.tr,t,t.top))}return!0}function Tm(r,e){if(!Tt(r))return!1;if(e){let t=$t(r);e(Cm(r.tr,t,t.bottom))}return!0}function ly(r,{map:e,table:t,tableStart:n},i){let s=0;for(let c=0;c<i;c++)s+=t.child(c).nodeSize;let o=s+t.child(i).nodeSize,a=r.mapping.maps.length;r.delete(s+n,o+n);let l=new Set;for(let c=0,u=i*e.width;c<e.width;c++,u++){let d=e.map[u];if(!l.has(d)){if(l.add(d),i>0&&d==e.map[u-e.width]){let h=t.nodeAt(d).attrs;r.setNodeMarkup(r.mapping.slice(a).map(d+n),null,{...h,rowspan:h.rowspan-1}),c+=h.colspan-1}else if(i<e.height&&d==e.map[u+e.width]){let h=t.nodeAt(d),f=h.attrs,g=h.type.create({...f,rowspan:h.attrs.rowspan-1},h.content),y=e.positionAt(i+1,c,t);r.insert(r.mapping.slice(a).map(n+y),g),c+=f.colspan-1}}}}function Em(r,e){if(!Tt(r))return!1;if(e){let t=$t(r),n=r.tr;if(t.top==0&&t.bottom==t.map.height)return!1;for(let i=t.bottom-1;ly(n,t,i),i!=t.top;i--){let s=t.tableStart?n.doc.nodeAt(t.tableStart-1):n.doc;if(!s)throw new RangeError("No table found");t.table=s,t.map=Me.get(t.table)}e(n)}return!0}function lm(r){let e=r.content;return e.childCount==1&&e.child(0).isTextblock&&e.child(0).childCount==0}function cy({width:r,height:e,map:t},n){let i=n.top*r+n.left,s=i,o=(n.bottom-1)*r+n.left,a=i+(n.right-n.left-1);for(let l=n.top;l<n.bottom;l++){if(n.left>0&&t[s]==t[s-1]||n.right<r&&t[a]==t[a+1])return!0;s+=r,a+=r}for(let l=n.left;l<n.right;l++){if(n.top>0&&t[i]==t[i-r]||n.bottom<e&&t[o]==t[o+r])return!0;i++,o++}return!1}function X0(r,e){let t=r.selection;if(!(t instanceof he)||t.$anchorCell.pos==t.$headCell.pos)return!1;let n=$t(r),{map:i}=n;if(cy(i,n))return!1;if(e){let s=r.tr,o={},a=E.empty,l,c;for(let u=n.top;u<n.bottom;u++)for(let d=n.left;d<n.right;d++){let h=i.map[u*i.width+d],f=n.table.nodeAt(h);if(!(o[h]||!f))if(o[h]=!0,l==null)l=h,c=f;else{lm(f)||(a=a.append(f.content));let g=s.mapping.map(h+n.tableStart);s.delete(g,g+f.nodeSize)}}if(l==null||c==null)return!0;if(s.setNodeMarkup(l+n.tableStart,null,{...vm(c.attrs,c.attrs.colspan,n.right-n.left-c.attrs.colspan),rowspan:n.bottom-n.top}),a.size>0){let u=l+1+c.content.size,d=lm(c)?l+1:u;s.replaceWith(d+n.tableStart,u+n.tableStart,a)}s.setSelection(new he(s.doc.resolve(l+n.tableStart))),e(s)}return!0}function _0(r,e){let t=Je(r.schema);return uy(({node:n})=>t[n.type.spec.tableRole])(r,e)}function uy(r){return(e,t)=>{let n=e.selection,i,s;if(n instanceof he){if(n.$anchorCell.pos!=n.$headCell.pos)return!1;i=n.$anchorCell.nodeAfter,s=n.$anchorCell.pos}else{var o;if(i=X8(n.$from),!i)return!1;s=(o=rn(n.$from))===null||o===void 0?void 0:o.pos}if(i==null||s==null||i.attrs.colspan==1&&i.attrs.rowspan==1)return!1;if(t){let a=i.attrs,l=[],c=a.colwidth;a.rowspan>1&&(a={...a,rowspan:1}),a.colspan>1&&(a={...a,colspan:1});let u=$t(e),d=e.tr;for(let f=0;f<u.right-u.left;f++)l.push(c?{...a,colwidth:c&&c[f]?[c[f]]:null}:a);let h;for(let f=u.top;f<u.bottom;f++){let g=u.map.positionAt(f,u.left,u.table);f==u.top&&(g+=i.nodeSize);for(let y=u.left,b=0;y<u.right;y++,b++)y==u.left&&f==u.top||d.insert(h=d.mapping.map(g+u.tableStart,1),r({node:i,row:f,col:y}).createAndFill(l[b]))}d.setNodeMarkup(s,r({node:i,row:u.top,col:u.left}),l[0]),n instanceof he&&d.setSelection(new he(d.doc.resolve(n.$anchorCell.pos),h?d.doc.resolve(h):void 0)),t(d)}return!0}}function Nm(r,e){return function(t,n){if(!Tt(t))return!1;let i=Jo(t);if(i.nodeAfter.attrs[r]===e)return!1;if(n){let s=t.tr;t.selection instanceof he?t.selection.forEachCell((o,a)=>{o.attrs[r]!==e&&s.setNodeMarkup(a,null,{...o.attrs,[r]:e})}):s.setNodeMarkup(i.pos,null,{...i.nodeAfter.attrs,[r]:e}),n(s)}return!0}}function dy(r){return function(e,t){if(!Tt(e))return!1;if(t){let n=Je(e.schema),i=$t(e),s=e.tr,o=i.map.cellsInRect(r=="column"?{left:i.left,top:0,right:i.right,bottom:i.map.height}:r=="row"?{left:0,top:i.top,right:i.map.width,bottom:i.bottom}:i),a=o.map(l=>i.table.nodeAt(l));for(let l=0;l<o.length;l++)a[l].type==n.header_cell&&s.setNodeMarkup(i.tableStart+o[l],n.cell,a[l].attrs);if(s.steps.length===0)for(let l=0;l<o.length;l++)s.setNodeMarkup(i.tableStart+o[l],n.header_cell,a[l].attrs);t(s)}return!0}}function cm(r,e,t){let n=e.map.cellsInRect({left:0,top:0,right:r=="row"?e.map.width:1,bottom:r=="column"?e.map.height:1});for(let i=0;i<n.length;i++){let s=e.table.nodeAt(n[i]);if(s&&s.type!==t.header_cell)return!1}return!0}function jn(r,e){return e=e||{useDeprecatedLogic:!1},e.useDeprecatedLogic?dy(r):function(t,n){if(!Tt(t))return!1;if(n){let i=Je(t.schema),s=$t(t),o=t.tr,a=cm("row",s,i),l=cm("column",s,i),c=(r==="column"?a:r==="row"&&l)?1:0,u=r=="column"?{left:0,top:c,right:1,bottom:s.map.height}:r=="row"?{left:c,top:0,right:s.map.width,bottom:1}:s,d=r=="column"?l?i.cell:i.header_cell:r=="row"?a?i.cell:i.header_cell:i.cell;s.map.cellsInRect(u).forEach(h=>{let f=h+s.tableStart,g=o.doc.nodeAt(f);g&&o.setNodeMarkup(f,d,g.attrs)}),n(o)}return!0}}var lk=jn("row",{useDeprecatedLogic:!0}),ck=jn("column",{useDeprecatedLogic:!0}),Om=jn("cell",{useDeprecatedLogic:!0});function hy(r,e){if(e<0){let t=r.nodeBefore;if(t)return r.pos-t.nodeSize;for(let n=r.index(-1)-1,i=r.before();n>=0;n--){let s=r.node(-1).child(n),o=s.lastChild;if(o)return i-1-o.nodeSize;i-=s.nodeSize}}else{if(r.index()<r.parent.childCount-1)return r.pos+r.nodeAfter.nodeSize;let t=r.node(-1);for(let n=r.indexAfter(-1),i=r.after();n<t.childCount;n++){let s=t.child(n);if(s.childCount)return i+1;i+=s.nodeSize}}return null}function Y0(r){return function(e,t){if(!Tt(e))return!1;let n=hy(Jo(e),r);if(n==null)return!1;if(t){let i=e.doc.resolve(n);t(e.tr.setSelection($.between(i,Y8(i))).scrollIntoView())}return!0}}function Rm(r,e){let t=r.selection.$anchor;for(let n=t.depth;n>0;n--)if(t.node(n).type.spec.tableRole=="table")return e&&e(r.tr.delete(t.before(n),t.after(n)).scrollIntoView()),!0;return!1}function Vo(r,e){let t=r.selection;if(!(t instanceof he))return!1;if(e){let n=r.tr,i=Je(r.schema).cell.createAndFill().content;t.forEachCell((s,o)=>{s.content.eq(i)||n.replace(n.mapping.map(o+1),n.mapping.map(o+s.nodeSize-1),new B(i,0,0))}),n.docChanged&&e(n)}return!0}function fy(r){if(r.size===0)return null;let{content:e,openStart:t,openEnd:n}=r;for(;e.childCount==1&&(t>0&&n>0||e.child(0).type.spec.tableRole=="table");)t--,n--,e=e.child(0).content;let i=e.child(0),s=i.type.spec.tableRole,o=i.type.schema,a=[];if(s=="row")for(let l=0;l<e.childCount;l++){let c=e.child(l).content,u=l?0:Math.max(0,t-1),d=l<e.childCount-1?0:Math.max(0,n-1);(u||d)&&(c=U0(Je(o).row,new B(c,u,d)).content),a.push(c)}else if(s=="cell"||s=="header_cell")a.push(t||n?U0(Je(o).row,new B(e,t,n)).content:e);else return null;return py(o,a)}function py(r,e){let t=[];for(let i=0;i<e.length;i++){let s=e[i];for(let o=s.childCount-1;o>=0;o--){let{rowspan:a,colspan:l}=s.child(o).attrs;for(let c=i;c<i+a;c++)t[c]=(t[c]||0)+l}}let n=0;for(let i=0;i<t.length;i++)n=Math.max(n,t[i]);for(let i=0;i<t.length;i++)if(i>=e.length&&e.push(E.empty),t[i]<n){let s=Je(r).cell.createAndFill(),o=[];for(let a=t[i];a<n;a++)o.push(s);e[i]=e[i].append(E.from(o))}return{height:e.length,width:n,rows:e}}function U0(r,e){let t=r.createAndFill();return new Xt(t).replace(0,t.content.size,e).doc}function my({width:r,height:e,rows:t},n,i){if(r!=n){let s=[],o=[];for(let a=0;a<t.length;a++){let l=t[a],c=[];for(let u=s[a]||0,d=0;u<n;d++){let h=l.child(d%l.childCount);u+h.attrs.colspan>n&&(h=h.type.createChecked(nn(h.attrs,h.attrs.colspan,u+h.attrs.colspan-n),h.content)),c.push(h),u+=h.attrs.colspan;for(let f=1;f<h.attrs.rowspan;f++)s[a+f]=(s[a+f]||0)+h.attrs.colspan}o.push(E.from(c))}t=o,r=n}if(e!=i){let s=[];for(let o=0,a=0;o<i;o++,a++){let l=[],c=t[a%e];for(let u=0;u<c.childCount;u++){let d=c.child(u);o+d.attrs.rowspan>i&&(d=d.type.create({...d.attrs,rowspan:Math.max(1,i-d.attrs.rowspan)},d.content)),l.push(d)}s.push(E.from(l))}t=s,e=i}return{width:r,height:e,rows:t}}function gy(r,e,t,n,i,s,o){let a=r.doc.type.schema,l=Je(a),c,u;if(i>e.width)for(let d=0,h=0;d<e.height;d++){let f=t.child(d);h+=f.nodeSize;let g=[],y;f.lastChild==null||f.lastChild.type==l.cell?y=c||(c=l.cell.createAndFill()):y=u||(u=l.header_cell.createAndFill());for(let b=e.width;b<i;b++)g.push(y);r.insert(r.mapping.slice(o).map(h-1+n),g)}if(s>e.height){let d=[];for(let g=0,y=(e.height-1)*e.width;g<Math.max(e.width,i);g++){let b=g>=e.width?!1:t.nodeAt(e.map[y+g]).type==l.header_cell;d.push(b?u||(u=l.header_cell.createAndFill()):c||(c=l.cell.createAndFill()))}let h=l.row.create(null,E.from(d)),f=[];for(let g=e.height;g<s;g++)f.push(h);r.insert(r.mapping.slice(o).map(n+t.nodeSize-2),f)}return!!(c||u)}function um(r,e,t,n,i,s,o,a){if(o==0||o==e.height)return!1;let l=!1;for(let c=i;c<s;c++){let u=o*e.width+c,d=e.map[u];if(e.map[u-e.width]==d){l=!0;let h=t.nodeAt(d),{top:f,left:g}=e.findCell(d);r.setNodeMarkup(r.mapping.slice(a).map(d+n),null,{...h.attrs,rowspan:o-f}),r.insert(r.mapping.slice(a).map(e.positionAt(o,g,t)),h.type.createAndFill({...h.attrs,rowspan:f+h.attrs.rowspan-o})),c+=h.attrs.colspan-1}}return l}function dm(r,e,t,n,i,s,o,a){if(o==0||o==e.width)return!1;let l=!1;for(let c=i;c<s;c++){let u=c*e.width+o,d=e.map[u];if(e.map[u-1]==d){l=!0;let h=t.nodeAt(d),f=e.colCount(d),g=r.mapping.slice(a).map(d+n);r.setNodeMarkup(g,null,nn(h.attrs,o-f,h.attrs.colspan-(o-f))),r.insert(g+h.nodeSize,h.type.createAndFill(nn(h.attrs,0,o-f))),c+=h.attrs.rowspan-1}}return l}function hm(r,e,t,n,i){let s=t?r.doc.nodeAt(t-1):r.doc;if(!s)throw new Error("No table found");let o=Me.get(s),{top:a,left:l}=n,c=l+i.width,u=a+i.height,d=r.tr,h=0;function f(){if(s=t?d.doc.nodeAt(t-1):d.doc,!s)throw new Error("No table found");o=Me.get(s),h=d.mapping.maps.length}gy(d,o,s,t,c,u,h)&&f(),um(d,o,s,t,l,c,a,h)&&f(),um(d,o,s,t,l,c,u,h)&&f(),dm(d,o,s,t,a,u,l,h)&&f(),dm(d,o,s,t,a,u,c,h)&&f();for(let g=a;g<u;g++){let y=o.positionAt(g,l,s),b=o.positionAt(g,c,s);d.replace(d.mapping.slice(h).map(y+t),d.mapping.slice(h).map(b+t),new B(i.rows[g-a],0,0))}f(),d.setSelection(new he(d.doc.resolve(t+o.positionAt(a,l,s)),d.doc.resolve(t+o.positionAt(u-1,c-1,s)))),e(d)}var yy=Si({ArrowLeft:Wo("horiz",-1),ArrowRight:Wo("horiz",1),ArrowUp:Wo("vert",-1),ArrowDown:Wo("vert",1),"Shift-ArrowLeft":Uo("horiz",-1),"Shift-ArrowRight":Uo("horiz",1),"Shift-ArrowUp":Uo("vert",-1),"Shift-ArrowDown":Uo("vert",1),Backspace:Vo,"Mod-Backspace":Vo,Delete:Vo,"Mod-Delete":Vo});function Ko(r,e,t){return t.eq(r.selection)?!1:(e&&e(r.tr.setSelection(t).scrollIntoView()),!0)}function Wo(r,e){return(t,n,i)=>{if(!i)return!1;let s=t.selection;if(s instanceof he)return Ko(t,n,G.near(s.$headCell,e));if(r!="horiz"&&!s.empty)return!1;let o=Dm(i,r,e);if(o==null)return!1;if(r=="horiz")return Ko(t,n,G.near(t.doc.resolve(s.head+e),e));{let a=t.doc.resolve(o),l=ym(a,r,e),c;return l?c=G.near(l,1):e<0?c=G.near(t.doc.resolve(a.before(-1)),-1):c=G.near(t.doc.resolve(a.after(-1)),1),Ko(t,n,c)}}}function Uo(r,e){return(t,n,i)=>{if(!i)return!1;let s=t.selection,o;if(s instanceof he)o=s;else{let l=Dm(i,r,e);if(l==null)return!1;o=new he(t.doc.resolve(l))}let a=ym(o.$headCell,r,e);return a?Ko(t,n,new he(o.$anchorCell,a)):!1}}function vy(r,e){let t=r.state.doc,n=rn(t.resolve(e));return n?(r.dispatch(r.state.tr.setSelection(new he(n))),!0):!1}function by(r,e,t){if(!Tt(r.state))return!1;let n=fy(t),i=r.state.selection;if(i instanceof he){n||(n={width:1,height:1,rows:[E.from(U0(Je(r.state.schema).cell,t))]});let s=i.$anchorCell.node(-1),o=i.$anchorCell.start(-1),a=Me.get(s).rectBetween(i.$anchorCell.pos-o,i.$headCell.pos-o);return n=my(n,a.right-a.left,a.bottom-a.top),hm(r.state,r.dispatch,o,a,n),!0}else if(n){let s=Jo(r.state),o=s.start(-1);return hm(r.state,r.dispatch,o,Me.get(s.node(-1)).findCell(s.pos-o),n),!0}else return!1}function xy(r,e){var t;if(e.button!=0||e.ctrlKey||e.metaKey)return;let n=fm(r,e.target),i;if(e.shiftKey&&r.state.selection instanceof he)s(r.state.selection.$anchorCell,e),e.preventDefault();else if(e.shiftKey&&n&&(i=rn(r.state.selection.$anchor))!=null&&((t=q0(r,e))===null||t===void 0?void 0:t.pos)!=i.pos)s(i,e),e.preventDefault();else if(!n)return;function s(l,c){let u=q0(r,c),d=Ar.getState(r.state)==null;if(!u||!G0(l,u))if(d)u=l;else return;let h=new he(l,u);if(d||!r.state.selection.eq(h)){let f=r.state.tr.setSelection(h);d&&f.setMeta(Ar,l.pos),r.dispatch(f)}}function o(){r.root.removeEventListener("mouseup",o),r.root.removeEventListener("dragstart",o),r.root.removeEventListener("mousemove",a),Ar.getState(r.state)!=null&&r.dispatch(r.state.tr.setMeta(Ar,-1))}function a(l){let c=l,u=Ar.getState(r.state),d;if(u!=null)d=r.state.doc.resolve(u);else if(fm(r,c.target)!=n&&(d=q0(r,e),!d))return o();d&&s(d,c)}r.root.addEventListener("mouseup",o),r.root.addEventListener("dragstart",o),r.root.addEventListener("mousemove",a)}function Dm(r,e,t){if(!(r.state.selection instanceof $))return null;let{$head:n}=r.state.selection;for(let i=n.depth-1;i>=0;i--){let s=n.node(i);if((t<0?n.index(i):n.indexAfter(i))!=(t<0?0:s.childCount))return null;if(s.type.spec.tableRole=="cell"||s.type.spec.tableRole=="header_cell"){let o=n.before(i),a=e=="vert"?t>0?"down":"up":t>0?"right":"left";return r.endOfTextblock(a)?o:null}}return null}function fm(r,e){for(;e&&e!=r.dom;e=e.parentNode)if(e.nodeName=="TD"||e.nodeName=="TH")return e;return null}function q0(r,e){let t=r.posAtCoords({left:e.clientX,top:e.clientY});if(!t)return null;let{inside:n,pos:i}=t;return n>=0&&rn(r.state.doc.resolve(n))||rn(r.state.doc.resolve(i))}var wy=class{constructor(r,e){this.node=r,this.defaultCellMinWidth=e,this.dom=document.createElement("div"),this.dom.className="tableWrapper",this.table=this.dom.appendChild(document.createElement("table")),this.table.style.setProperty("--default-cell-min-width",`${e}px`),this.colgroup=this.table.appendChild(document.createElement("colgroup")),K0(r,this.colgroup,this.table,e),this.contentDOM=this.table.appendChild(document.createElement("tbody"))}update(r){return r.type!=this.node.type?!1:(this.node=r,K0(r,this.colgroup,this.table,this.defaultCellMinWidth),!0)}ignoreMutation(r){return r.type=="attributes"&&(r.target==this.table||this.colgroup.contains(r.target))}};function K0(r,e,t,n,i,s){let o=0,a=!0,l=e.firstChild,c=r.firstChild;if(c){for(let d=0,h=0;d<c.childCount;d++){let{colspan:f,colwidth:g}=c.child(d).attrs;for(let y=0;y<f;y++,h++){let b=i==h?s:g&&g[y],w=b?b+"px":"";if(o+=b||n,b||(a=!1),l)l.style.width!=w&&(l.style.width=w),l=l.nextSibling;else{let C=document.createElement("col");C.style.width=w,e.appendChild(C)}}}for(;l;){var u;let d=l.nextSibling;(u=l.parentNode)===null||u===void 0||u.removeChild(l),l=d}a?(t.style.width=o+"px",t.style.minWidth=""):(t.style.width="",t.style.minWidth=o+"px")}}var ct=new re("tableColumnResizing");function Im({handleWidth:r=5,cellMinWidth:e=25,defaultCellMinWidth:t=100,View:n=wy,lastColumnResizable:i=!0}={}){let s=new Q({key:ct,state:{init(o,a){var l;let c=(l=s.spec)===null||l===void 0||(l=l.props)===null||l===void 0?void 0:l.nodeViews,u=Je(a.schema).table.name;return n&&c&&(c[u]=(d,h)=>new n(d,t,h)),new ky(-1,!1)},apply(o,a){return a.apply(o)}},props:{attributes:o=>{let a=ct.getState(o);return a&&a.activeHandle>-1?{class:"resize-cursor"}:{}},handleDOMEvents:{mousemove:(o,a)=>{Sy(o,a,r,i)},mouseleave:o=>{My(o)},mousedown:(o,a)=>{Cy(o,a,e,t)}},decorations:o=>{let a=ct.getState(o);if(a&&a.activeHandle>-1)return Oy(o,a.activeHandle)},nodeViews:{}}});return s}var ky=class Go{constructor(e,t){this.activeHandle=e,this.dragging=t}apply(e){let t=this,n=e.getMeta(ct);if(n&&n.setHandle!=null)return new Go(n.setHandle,!1);if(n&&n.setDragging!==void 0)return new Go(t.activeHandle,n.setDragging);if(t.activeHandle>-1&&e.docChanged){let i=e.mapping.map(t.activeHandle,-1);return W0(e.doc.resolve(i))||(i=-1),new Go(i,t.dragging)}return t}};function Sy(r,e,t,n){if(!r.editable)return;let i=ct.getState(r.state);if(i&&!i.dragging){let s=Ty(e.target),o=-1;if(s){let{left:a,right:l}=s.getBoundingClientRect();e.clientX-a<=t?o=pm(r,e,"left",t):l-e.clientX<=t&&(o=pm(r,e,"right",t))}if(o!=i.activeHandle){if(!n&&o!==-1){let a=r.state.doc.resolve(o),l=a.node(-1),c=Me.get(l),u=a.start(-1);if(c.colCount(a.pos-u)+a.nodeAfter.attrs.colspan-1==c.width-1)return}zm(r,o)}}}function My(r){if(!r.editable)return;let e=ct.getState(r.state);e&&e.activeHandle>-1&&!e.dragging&&zm(r,-1)}function Cy(r,e,t,n){var i;if(!r.editable)return!1;let s=(i=r.dom.ownerDocument.defaultView)!==null&&i!==void 0?i:window,o=ct.getState(r.state);if(!o||o.activeHandle==-1||o.dragging)return!1;let a=r.state.doc.nodeAt(o.activeHandle),l=Ay(r,o.activeHandle,a.attrs);r.dispatch(r.state.tr.setMeta(ct,{setDragging:{startX:e.clientX,startWidth:l}}));function c(d){s.removeEventListener("mouseup",c),s.removeEventListener("mousemove",u);let h=ct.getState(r.state);h?.dragging&&(Ey(r,h.activeHandle,mm(h.dragging,d,t)),r.dispatch(r.state.tr.setMeta(ct,{setDragging:null})))}function u(d){if(!d.which)return c(d);let h=ct.getState(r.state);if(h&&h.dragging){let f=mm(h.dragging,d,t);gm(r,h.activeHandle,f,n)}}return gm(r,o.activeHandle,l,n),s.addEventListener("mouseup",c),s.addEventListener("mousemove",u),e.preventDefault(),!0}function Ay(r,e,{colspan:t,colwidth:n}){let i=n&&n[n.length-1];if(i)return i;let s=r.domAtPos(e),o=s.node.childNodes[s.offset].offsetWidth,a=t;if(n)for(let l=0;l<t;l++)n[l]&&(o-=n[l],a--);return o/a}function Ty(r){for(;r&&r.nodeName!="TD"&&r.nodeName!="TH";)r=r.classList&&r.classList.contains("ProseMirror")?null:r.parentNode;return r}function pm(r,e,t,n){let i=t=="right"?-n:n,s=r.posAtCoords({left:e.clientX+i,top:e.clientY});if(!s)return-1;let{pos:o}=s,a=rn(r.state.doc.resolve(o));if(!a)return-1;if(t=="right")return a.pos;let l=Me.get(a.node(-1)),c=a.start(-1),u=l.map.indexOf(a.pos-c);return u%l.width==0?-1:c+l.map[u-1]}function mm(r,e,t){let n=e.clientX-r.startX;return Math.max(t,r.startWidth+n)}function zm(r,e){r.dispatch(r.state.tr.setMeta(ct,{setHandle:e}))}function Ey(r,e,t){let n=r.state.doc.resolve(e),i=n.node(-1),s=Me.get(i),o=n.start(-1),a=s.colCount(n.pos-o)+n.nodeAfter.attrs.colspan-1,l=r.state.tr;for(let c=0;c<s.height;c++){let u=c*s.width+a;if(c&&s.map[u]==s.map[u-s.width])continue;let d=s.map[u],h=i.nodeAt(d).attrs,f=h.colspan==1?0:a-s.colCount(d);if(h.colwidth&&h.colwidth[f]==t)continue;let g=h.colwidth?h.colwidth.slice():Ny(h.colspan);g[f]=t,l.setNodeMarkup(o+d,null,{...h,colwidth:g})}l.docChanged&&r.dispatch(l)}function gm(r,e,t,n){let i=r.state.doc.resolve(e),s=i.node(-1),o=i.start(-1),a=Me.get(s).colCount(i.pos-o)+i.nodeAfter.attrs.colspan-1,l=r.domAtPos(i.start(-1)).node;for(;l&&l.nodeName!="TABLE";)l=l.parentNode;l&&K0(s,l.firstChild,l,n,a,t)}function Ny(r){return Array(r).fill(0)}function Oy(r,e){let t=[],n=r.doc.resolve(e),i=n.node(-1);if(!i)return se.empty;let s=Me.get(i),o=n.start(-1),a=s.colCount(n.pos-o)+n.nodeAfter.attrs.colspan-1;for(let c=0;c<s.height;c++){let u=a+c*s.width;if((a==s.width-1||s.map[u]!=s.map[u+1])&&(c==0||s.map[u]!=s.map[u-s.width])){var l;let d=s.map[u],h=o+d+i.nodeAt(d).nodeSize-1,f=document.createElement("div");f.className="column-resize-handle",!((l=ct.getState(r))===null||l===void 0)&&l.dragging&&t.push(ze.node(o+d,o+d+i.nodeAt(d).nodeSize,{class:"column-resize-dragging"})),t.push(ze.widget(h,f))}}return se.create(r.doc,t)}function Lm({allowTableNodeSelection:r=!1}={}){return new Q({key:Ar,state:{init(){return null},apply(e,t){let n=e.getMeta(Ar);if(n!=null)return n==-1?null:n;if(t==null||!e.docChanged)return t;let{deleted:i,pos:s}=e.mapping.mapResult(t);return i?null:s}},props:{decorations:ey,handleDOMEvents:{mousedown:xy},createSelectionBetween(e){return Ar.getState(e.state)!=null?e.state.selection:null},handleTripleClick:vy,handleKeyDown:yy,handlePaste:by},appendTransaction(e,t,n){return ny(n,J0(n,t),r)}})}function ji(r){return r==="left"||r==="right"||r==="center"?r:null}function Ry(r){let e=(r.style.textAlign||"").trim().toLowerCase(),t=(r.getAttribute("align")||"").trim().toLowerCase();return ji(e||t)}function Dy(r){return ji(r?.align)}function Fm(){return{default:null,parseHTML:r=>Ry(r),renderHTML:r=>{let e=ji(r.align);return Wf(e)?{style:`text-align: ${e}`}:{}}}}function Iy(r){var e;let t=r.parentElement,n=r.closest("table");if(!t||!n)return null;let i=Array.from(t.children).indexOf(r),s=(e=n.querySelectorAll("colgroup > col")[i])===null||e===void 0?void 0:e.getAttribute("width");return s?[parseInt(s,10)]:null}function qm(r){let e=r.getAttribute("colwidth");return e?e.split(",").map(t=>parseInt(t,10)):Iy(r)}var zy=/[ \t\r\n\f]+/g;function jm(r){var e;return r.children.length>0?!1:((e=r.textContent)!==null&&e!==void 0?e:"").replace(zy,"")===""}function Vm(r){let e=r.createAndFill();if(!e)throw new Error(`[tiptap error]: "${r.name}" has no default content to backfill.`);return e.content}function _o(r,e,t){if(!(t in e))return;let n=e[t];(n===1||n==="1"||n===null||n===void 0)&&delete r[t]}var Q0=oe.create({name:"tableCell",addOptions(){return{HTMLAttributes:{}}},content:"block+",addAttributes(){return{colspan:{default:1},rowspan:{default:1},colwidth:{default:null,parseHTML:qm},align:Fm()}},tableRole:"cell",isolating:!0,parseHTML(){return[{tag:"td",getAttrs:r=>jm(r)?{}:!1,getContent:(r,e)=>Vm(e.nodes[this.name])},{tag:"td"}]},renderHTML({HTMLAttributes:r}){let e=Z(this.options.HTMLAttributes,r);return _o(e,r,"colspan"),_o(e,r,"rowspan"),["td",e,0]}}),ec=oe.create({name:"tableHeader",addOptions(){return{HTMLAttributes:{}}},content:"block+",addAttributes(){return{colspan:{default:1},rowspan:{default:1},colwidth:{default:null,parseHTML:qm},align:Fm()}},tableRole:"header_cell",isolating:!0,parseHTML(){return[{tag:"th",getAttrs:r=>jm(r)?{}:!1,getContent:(r,e)=>Vm(e.nodes[this.name])},{tag:"th"}]},renderHTML({HTMLAttributes:r}){let e=Z(this.options.HTMLAttributes,r);return _o(e,r,"colspan"),_o(e,r,"rowspan"),["th",e,0]}}),tc=oe.create({name:"tableRow",addOptions(){return{HTMLAttributes:{}}},content:"(tableCell | tableHeader)*",tableRole:"row",parseHTML(){return[{tag:"tr"}]},renderHTML({HTMLAttributes:r}){return["tr",Z(this.options.HTMLAttributes,r),0]}});function Z0(r,e){return e?["width",`${Math.max(e,r)}px`]:["min-width",`${r}px`]}function Bm(r,e,t,n,i,s){let o=0,a=!0,l=e.firstChild,c=r.firstChild;if(c!==null)for(let h=0,f=0;h<c.childCount;h+=1){let{colspan:g,colwidth:y}=c.child(h).attrs;for(let b=0;b<g;b+=1,f+=1){let w=i===f?s:y&&y[b],C=w?`${w}px`:"";if(o+=w||n,w||(a=!1),l){if(l.style.width!==C){let[A,T]=Z0(n,w);l.style.setProperty(A,T)}l=l.nextSibling}else{let A=document.createElement("col"),[T,z]=Z0(n,w);A.style.setProperty(T,z),e.appendChild(A)}}}for(;l;){var u;let h=l.nextSibling;(u=l.parentNode)===null||u===void 0||u.removeChild(l),l=h}let d=r.attrs.style&&typeof r.attrs.style=="string"&&/\bwidth\s*:/i.test(r.attrs.style);a&&!d?(t.style.width=`${o}px`,t.style.minWidth=""):(t.style.width="",t.style.minWidth=`${o}px`)}var Ly=class{constructor(r,e,t,n={}){this.node=r,this.cellMinWidth=e,this.dom=document.createElement("div"),this.dom.className="tableWrapper",this.table=this.dom.appendChild(document.createElement("table"));for(let[i,s]of Object.entries(n))s!=null&&(i==="style"?this.table.style.cssText=String(s):this.table.setAttribute(i,String(s)));r.attrs.style&&(this.table.style.cssText=r.attrs.style),this.colgroup=this.table.appendChild(document.createElement("colgroup")),Bm(r,this.colgroup,this.table,e),this.contentDOM=this.table.appendChild(document.createElement("tbody"))}update(r){return r.sameMarkup(this.node)?(this.node=r,Bm(r,this.colgroup,this.table,this.cellMinWidth),!0):!1}ignoreMutation(r){let e=r.target,t=this.dom.contains(e),n=this.contentDOM.contains(e);return!!(t&&!n&&(r.type==="attributes"||r.type==="childList"||r.type==="characterData"))}};function By(r,e,t,n){let i=0,s=!0,o=[],a=r.firstChild;if(!a)return{};for(let u=0,d=0;u<a.childCount;u+=1){let{colspan:h,colwidth:f}=a.child(u).attrs;for(let g=0;g<h;g+=1,d+=1){let y=t===d?n:f&&f[g];i+=y||e,y||(s=!1);let[b,w]=Z0(e,y);o.push(["col",{style:`${b}: ${w}`}])}}let l=s?`${i}px`:"",c=s?"":`${i}px`;return{colgroup:["colgroup",{},...o],tableWidth:l,tableMinWidth:c}}function Pm(r,e){return e?r.createChecked(null,e):r.createAndFill()}function Py(r){if(r.cached.tableNodeTypes)return r.cached.tableNodeTypes;let e={};return Object.keys(r.nodes).forEach(t=>{let n=r.nodes[t];n.spec.tableRole&&(e[n.spec.tableRole]=n)}),r.cached.tableNodeTypes=e,e}function $y(r,e,t,n,i){let s=Py(r),o=[],a=[];for(let c=0;c<t;c+=1){let u=Pm(s.cell,i);if(u&&a.push(u),n){let d=Pm(s.header_cell,i);d&&o.push(d)}}let l=[];for(let c=0;c<e;c+=1)l.push(s.row.createChecked(null,n&&c===0?o:a));return s.table.createChecked(null,l)}function Wm(r){return r instanceof he}var Xo=({editor:r})=>{let{selection:e}=r.state;if(!Wm(e))return!1;let t=0,n=zn(e.ranges[0].$from,i=>i.type.name==="table");return n?.node.descendants(i=>{if(i.type.name==="table")return!1;["tableCell","tableHeader"].includes(i.type.name)&&(t+=1)}),t!==e.ranges.length?!1:(r.commands.deleteTable(),!0)};function $m(r,e){let t=r.mapping.map(e),n=zn(r.selection.$from,o=>o.type.name==="table");if(n?.pos===t)return;let i=r.doc.nodeAt(t);if(!i)return;let s=t+i.nodeSize-1;r.setSelection($.near(r.doc.resolve(s),-1))}function Hy(r){let e="",t=0;for(;t<r.length;){if(r[t]==="\\"&&t+1<r.length){e+=r[t]+r[t+1],t+=2;continue}if(r[t]!=="`"){e+=r[t++];continue}let n=0;for(;t+n<r.length&&r[t+n]==="`";)n+=1;let i=t+n,s=!1;for(;i<r.length;){if(r[i]!=="`"){i+=1;continue}let o=0;for(;i+o<r.length&&r[i+o]==="`";)o+=1;if(o===n){let a=r.slice(t+n,i);e+=r.slice(t,t+n)+a.replace(/\\\||\|/g,l=>l==="|"?"\\|":l)+r.slice(i,i+n),t=i+n,s=!0;break}i+=o}s||(e+=r.slice(t,t+n),t+=n)}return e}function Fy(r){return r.split(`
`).map(e=>!e.includes("|")||!e.includes("`")?e:Hy(e)).join(`
`)}function qy(r){return(r||"").replaceAll(""," ").replace(/\s+/g," ").trim()}function Hm(r,e){return e?r.split(e).join(`
`):r}function jy(r){return r.replace(/\\.|\|/g,e=>e==="|"?"\\|":e)}function Vy(r,e,t={}){if(!r||!r.content||r.content.length===0)return"";let n=[];r.content.forEach(h=>{let f=[];h.content&&h.content.forEach(g=>{let y="";g.content&&Array.isArray(g.content)&&g.content.length>1?y=g.content.map(A=>Hm(e.renderChildren(A),t.cellLineSeparator)).join(`
`):y=Hm(g.content?e.renderChildren(g.content):"",t.cellLineSeparator);let b=jy(qy(y.replace(/[ \t]*\r?\n[ \t]*/g,"<br>"))),w=g.type==="tableHeader",C=Dy(g.attrs);f.push({text:b,isHeader:w,align:C})}),n.push(f)});let i=n.reduce((h,f)=>Math.max(h,f.length),0);if(i===0)return"";let s=Array.from({length:i}).fill(0);n.forEach(h=>{for(let g=0;g<i;g+=1){var f;let y=(((f=h[g])===null||f===void 0?void 0:f.text)||"").length;y>s[g]&&(s[g]=y),s[g]<3&&(s[g]=3)}});let o=(h,f)=>h+" ".repeat(Math.max(0,f-h.length)),a=n[0],l=a.some(h=>h.isHeader),c=Array.from({length:i}).fill(null);n.forEach(h=>{for(let g=0;g<i;g+=1){var f;!c[g]&&(!((f=h[g])===null||f===void 0)&&f.align)&&(c[g]=h[g].align)}});let u=`
`,d=Array.from({length:i}).map((h,f)=>l&&a[f]&&a[f].text||"");return u+=`| ${d.map((h,f)=>o(h,s[f])).join(" | ")} |
`,u+=`| ${s.map((h,f)=>{let g=Math.max(3,h),y=c[f];return y==="left"?`:${"-".repeat(g)}`:y==="right"?`${"-".repeat(g)}:`:y==="center"?`:${"-".repeat(g)}:`:"-".repeat(g)}).join(" | ")} |
`,(l?n.slice(1):n).forEach(h=>{u+=`| ${Array.from({length:i}).fill(0).map((f,g)=>o(h[g]&&h[g].text||"",s[g])).join(" | ")} |
`}),u}var Wy=new re("preserveCellSelectionOnContextMenu");function Uy(r,e){let t=r.posAtCoords({left:e.clientX,top:e.clientY});if(t)return t.pos;if(!(e.target instanceof Node))return null;try{return r.posAtDOM(e.target,0)}catch{return null}}function Ky(r,e){let t=!1;return r.forEachCell((n,i)=>{e>=i&&e<i+n.nodeSize&&(t=!0)}),t}function Gy(){return new Q({key:Wy,props:{handleDOMEvents:{mousedown(r,e){if(e.button!==2)return!1;let{selection:t}=r.state;if(!Wm(t)||t.ranges.length<2)return!1;let n=Uy(r,e);return n==null||!Ky(t,n)?!1:(e.preventDefault(),!0)}}}})}var rc=oe.create({name:"table",addOptions(){return{HTMLAttributes:{},resizable:!1,renderWrapper:!1,handleWidth:5,cellMinWidth:25,View:Ly,lastColumnResizable:!0,allowTableNodeSelection:!1}},content:"tableRow+",tableRole:"table",isolating:!0,group:"block",parseHTML(){return[{tag:"table"}]},renderHTML({node:r,HTMLAttributes:e}){let{colgroup:t,tableWidth:n,tableMinWidth:i}=By(r,this.options.cellMinWidth),s=e.style;function o(){return s||(n?`width: ${n}`:`min-width: ${i}`)}let a=["table",Z(this.options.HTMLAttributes,e,{style:o()}),t,["tbody",0]];return this.options.renderWrapper?["div",{class:"tableWrapper"},a]:a},parseMarkdown:(r,e)=>{let t=[],n=Array.isArray(r.align)?r.align:[];if(r.header){let i=[];r.header.forEach((s,o)=>{var a;let l=ji((a=n[o])!==null&&a!==void 0?a:s.align),c=l?{align:l}:{};i.push(e.createNode("tableHeader",c,[{type:"paragraph",content:e.parseInline(s.tokens)}]))}),t.push(e.createNode("tableRow",{},i))}return r.rows&&r.rows.forEach(i=>{let s=[];i.forEach((o,a)=>{var l;let c=ji((l=n[a])!==null&&l!==void 0?l:o.align),u=c?{align:c}:{};s.push(e.createNode("tableCell",u,[{type:"paragraph",content:e.parseInline(o.tokens)}]))}),t.push(e.createNode("tableRow",{},s))}),e.createNode("table",void 0,t)},renderMarkdown:(r,e)=>Vy(r,e),markdownTokenizer:{name:"table",level:"block",start:r=>{let e=r.split(`
`);if(e.length<2)return-1;let t=e[1];return!/^[ \t|:]*-[ \t|:-]*$/.test(t)||!t.includes("|")?-1:e[0].includes("|")?0:-1},tokenize(r,e,t){let n=r.indexOf(`

`),i=n>=0?r.slice(0,n):r,s=i.split(`
`);if(s.length<2)return;let o=s[1];if(!/^[ \t|:]*-[ \t|:-]*$/.test(o)||!o.includes("|"))return;let a=Fy(i);if(a===i)return;let l=t.blockTokens(a)[0];if(l?.type!=="table"||!l.raw)return;let c=l.raw.split(`
`).length,u=r.split(`
`).slice(0,c).join(`
`);return{...l,raw:u}}},addCommands(){return{insertTable:({rows:r=3,cols:e=3,withHeaderRow:t=!0}={})=>({tr:n,dispatch:i,editor:s})=>{let o=$y(s.schema,r,e,t);if(i){let a=n.selection.from+1;n.replaceSelectionWith(o).scrollIntoView().setSelection($.near(n.doc.resolve(a)))}return!0},addColumnBefore:()=>({state:r,dispatch:e})=>km(r,e),addColumnAfter:()=>({state:r,dispatch:e})=>Sm(r,e),deleteColumn:()=>({state:r,dispatch:e})=>{let t=zn(r.selection.$from,n=>n.type.name==="table");return Mm(r,e&&(n=>{t&&$m(n,t.pos),e(n)}))},addRowBefore:()=>({state:r,dispatch:e})=>Am(r,e),addRowAfter:()=>({state:r,dispatch:e})=>Tm(r,e),deleteRow:()=>({state:r,dispatch:e})=>{let t=zn(r.selection.$from,n=>n.type.name==="table");return Em(r,e&&(n=>{t&&$m(n,t.pos),e(n)}))},deleteTable:()=>({state:r,dispatch:e})=>Rm(r,e),mergeCells:()=>({state:r,dispatch:e})=>X0(r,e),splitCell:()=>({state:r,dispatch:e})=>_0(r,e),toggleHeaderColumn:()=>({state:r,dispatch:e})=>jn("column")(r,e),toggleHeaderRow:()=>({state:r,dispatch:e})=>jn("row")(r,e),toggleHeaderCell:()=>({state:r,dispatch:e})=>Om(r,e),mergeOrSplit:()=>({state:r,dispatch:e})=>X0(r,e)?!0:_0(r,e),setCellAttribute:(r,e)=>({state:t,dispatch:n})=>Nm(r,e)(t,n),goToNextCell:()=>({state:r,dispatch:e})=>Y0(1)(r,e),goToPreviousCell:()=>({state:r,dispatch:e})=>Y0(-1)(r,e),fixTables:()=>({state:r,dispatch:e})=>(e&&J0(r),!0),setCellSelection:r=>({tr:e,dispatch:t})=>{if(t){let n=he.create(e.doc,r.anchorCell,r.headCell);e.setSelection(n)}return!0}}},addKeyboardShortcuts(){return{Tab:()=>this.editor.commands.goToNextCell()?!0:this.editor.can().addRowAfter()?this.editor.chain().addRowAfter().goToNextCell().run():!1,"Shift-Tab":()=>this.editor.commands.goToPreviousCell(),Backspace:Xo,"Mod-Backspace":Xo,Delete:Xo,"Mod-Delete":Xo}},addProseMirrorPlugins(){return[...this.options.resizable&&this.editor.isEditable?[Im({handleWidth:this.options.handleWidth,cellMinWidth:this.options.cellMinWidth,defaultCellMinWidth:this.options.cellMinWidth,View:null,lastColumnResizable:this.options.lastColumnResizable})]:[],Lm({allowTableNodeSelection:this.options.allowTableNodeSelection}),Gy()]},addNodeView(){let r=this.options.View;return r?({node:e,view:t,HTMLAttributes:n})=>{let i=Z(this.options.HTMLAttributes,n);return new r(e,this.options.cellMinWidth,t,i)}:null},extendNodeSchema(r){let e={name:r.name,options:r.options,storage:r.storage};return{tableRole:ie(K(r,"tableRole",e))}}}),vk=ce.create({name:"tableKit",addExtensions(){let r=[];return this.options.table!==!1&&r.push(rc.configure(this.options.table)),this.options.tableCell!==!1&&r.push(Q0.configure(this.options.tableCell)),this.options.tableHeader!==!1&&r.push(ec.configure(this.options.tableHeader)),this.options.tableRow!==!1&&r.push(tc.configure(this.options.tableRow)),r}});var Jy=/(?:^|\s)(!\[(.+|:?)]\((\S+)(?:(?:\s+)["'](\S+)["'])?\))$/,Um=oe.create({name:"image",addOptions(){return{inline:!1,allowBase64:!1,HTMLAttributes:{},resize:!1}},inline(){return this.options.inline},group(){return this.options.inline?"inline":"block"},draggable:!0,addAttributes(){return{src:{default:null},alt:{default:null},title:{default:null},width:{default:null},height:{default:null}}},parseHTML(){return[{tag:this.options.allowBase64?"img[src]":'img[src]:not([src^="data:"])'}]},renderHTML({HTMLAttributes:r}){return["img",Z(this.options.HTMLAttributes,r)]},parseMarkdown:(r,e)=>e.createNode("image",{src:r.href,title:r.title,alt:r.text}),renderMarkdown:r=>{var e,t,n,i,s,o;let a=(e=(t=r.attrs)===null||t===void 0?void 0:t.src)!==null&&e!==void 0?e:"",l=(n=(i=r.attrs)===null||i===void 0?void 0:i.alt)!==null&&n!==void 0?n:"",c=(s=(o=r.attrs)===null||o===void 0?void 0:o.title)!==null&&s!==void 0?s:"";return c?`![${l}](${a} "${c}")`:`![${l}](${a})`},addNodeView(){if(!this.options.resize||!this.options.resize.enabled||typeof document>"u")return null;let{directions:r,minWidth:e,minHeight:t,alwaysPreserveAspectRatio:n}=this.options.resize,i=new Set(["src","width","height"]);return({node:s,getPos:o,HTMLAttributes:a,editor:l})=>{let c=document.createElement("img");c.draggable=!1;let u=Z(this.options.HTMLAttributes,a);Object.entries(u).forEach(([w,C])=>{if(C!=null)switch(w){case"src":case"width":case"height":break;default:c.setAttribute(w,C)}}),u.src!==null&&(c.src=u.src);let d={...a},h=w=>{if(typeof w=="string"&&w!==""){c.getAttribute("src")!==w&&(c.src=w);return}c.hasAttribute("src")&&c.removeAttribute("src"),c.src!==""&&(c.src="")};h(a.src);let f=w=>{if(w.type!==s.type)return!1;let C=l.extensionManager.attributes.filter(T=>T.type===w.type.name),A=kr(w,C);return Object.keys(d).forEach(T=>{!i.has(T)&&!(T in A)&&c.removeAttribute(T)}),Object.entries(A).forEach(([T,z])=>{i.has(T)||(z!=null?c.setAttribute(T,z):c.removeAttribute(T))}),h(A.src),d=A,!0},g=new Xf({element:c,editor:l,node:s,getPos:o,onResize:(w,C)=>{c.style.width=`${w}px`,c.style.height=`${C}px`},onCommit:(w,C)=>{let A=o();A!==void 0&&this.editor.chain().setNodeSelection(A).updateAttributes(this.name,{width:w,height:C}).run()},onUpdate:f,options:{directions:r,min:{width:e,height:t},preserveAspectRatio:n===!0}}),y=g.dom,b=()=>{y.style.visibility="",y.style.pointerEvents=""};return y.style.visibility="hidden",y.style.pointerEvents="none",c.complete&&c.naturalWidth>0?b():(c.onload=b,c.onerror=b),g}},addCommands(){return{setImage:r=>({commands:e})=>e.insertContent({type:this.name,attrs:r})}},addInputRules(){return[eo({find:Jy,type:this.type,getAttributes:r=>{let[,,e,t,n]=r;return{src:t,alt:e,title:n}}})]}});var D=class r extends Error{constructor(e,t){var n="KaTeX parse error: "+e,i,s,o=t&&t.loc;if(o&&o.start<=o.end){var a=o.lexer.input;i=o.start,s=o.end,i===a.length?n+=" at end of input: ":n+=" at position "+(i+1)+": ";var l=a.slice(i,s).replace(/[^]/g,"$&̲"),c;i>15?c="…"+a.slice(i-15,i):c=a.slice(0,i);var u;s+15<a.length?u=a.slice(s,s+15)+"…":u=a.slice(s),n+=c+l+u}super(n),this.name="ParseError",this.position=void 0,this.length=void 0,this.rawMessage=void 0,Object.setPrototypeOf(this,r.prototype),this.position=i,i!=null&&s!=null&&(this.length=s-i),this.rawMessage=e}},Xy=/([A-Z])/g,_y=r=>r.replace(Xy,"-$1").toLowerCase(),Yy={"&":"&amp;",">":"&gt;","<":"&lt;",'"':"&quot;","'":"&#x27;"},Zy=/[&><"']/g,_e=r=>String(r).replace(Zy,e=>Yy[e]),oa=r=>r.type==="ordgroup"||r.type==="color"?r.body.length===1?oa(r.body[0]):r:r.type==="font"?oa(r.body):r,Qy=new Set(["mathord","textord","atom"]),ur=r=>Qy.has(oa(r).type),ev=r=>{var e=/^[\x00-\x20]*([^\\/#?]*?)(:|&#0*58|&#x0*3a|&colon)/i.exec(r);return e?e[2]!==":"||!/^[a-zA-Z][a-zA-Z0-9+\-.]*$/.test(e[1])?null:e[1].toLowerCase():"_relative"},gc={displayMode:{type:"boolean",description:"Render math in display mode, which puts the math in display style (so \\int and \\sum are large, for example), and centers the math on the page on its own line.",cli:"-d, --display-mode"},output:{type:{enum:["htmlAndMathml","html","mathml"]},description:"Determines the markup language of the output.",cli:"-F, --format <type>"},leqno:{type:"boolean",description:"Render display math in leqno style (left-justified tags)."},fleqn:{type:"boolean",description:"Render display math flush left."},throwOnError:{type:"boolean",default:!0,cli:"-t, --no-throw-on-error",cliDescription:"Render errors (in the color given by --error-color) instead of throwing a ParseError exception when encountering an error."},errorColor:{type:"string",default:"#cc0000",cli:"-c, --error-color <color>",cliDescription:"A color string given in the format 'rgb' or 'rrggbb' (no #). This option determines the color of errors rendered by the -t option.",cliProcessor:r=>"#"+r},macros:{type:"object",cli:"-m, --macro <def>",cliDescription:"Define custom macro of the form '\\foo:expansion' (use multiple -m arguments for multiple macros).",cliDefault:[],cliProcessor:(r,e)=>(e.push(r),e)},minRuleThickness:{type:"number",description:"Specifies a minimum thickness, in ems, for fraction lines, `\\sqrt` top lines, `{array}` vertical lines, `\\hline`, `\\hdashline`, `\\underline`, `\\overline`, and the borders of `\\fbox`, `\\boxed`, and `\\fcolorbox`.",processor:r=>Math.max(0,r),cli:"--min-rule-thickness <size>",cliProcessor:parseFloat},colorIsTextColor:{type:"boolean",description:"Makes \\color behave like LaTeX's 2-argument \\textcolor, instead of LaTeX's one-argument \\color mode change.",cli:"-b, --color-is-text-color"},strict:{type:[{enum:["warn","ignore","error"]},"boolean","function"],description:"Turn on strict / LaTeX faithfulness mode, which throws an error if the input uses features that are not supported by LaTeX.",cli:"-S, --strict",cliDefault:!1},trust:{type:["boolean","function"],description:"Trust the input, enabling all HTML features such as \\url.",cli:"-T, --trust"},maxSize:{type:"number",default:1/0,description:"If non-zero, all user-specified sizes, e.g. in \\rule{500em}{500em}, will be capped to maxSize ems. Otherwise, elements and spaces can be arbitrarily large",processor:r=>Math.max(0,r),cli:"-s, --max-size <n>",cliProcessor:parseInt},maxExpand:{type:"number",default:1e3,description:"Limit the number of macro expansions to the specified number, to prevent e.g. infinite macro loops. If set to Infinity, the macro expander will try to fully expand as in LaTeX.",processor:r=>Math.max(0,r),cli:"-e, --max-expand <n>",cliProcessor:r=>r==="Infinity"?1/0:parseInt(r)},globalGroup:{type:"boolean",cli:!1}};function tv(r){if(typeof r!="string")return r.enum[0];switch(r){case"boolean":return!1;case"string":return"";case"number":return 0;case"object":return{};default:throw new Error("Unexpected schema type; settings must declare an explicit default.")}}function rv(r){if(Object.prototype.hasOwnProperty.call(r,"default")&&r.default!==void 0)return r.default;var e=Array.isArray(r.type)?r.type[0]:r.type;return tv(e)}function nv(r,e,t,n){var i=Object.prototype.hasOwnProperty.call(t,e)?t[e]:void 0,s=Object.prototype.hasOwnProperty.call(n,"processor")?n.processor:void 0;r[e]=i!==void 0?s?s(i):i:rv(n)}var Gi=class{constructor(e){e===void 0&&(e={}),this.displayMode=void 0,this.output=void 0,this.leqno=void 0,this.fleqn=void 0,this.throwOnError=void 0,this.errorColor=void 0,this.macros=void 0,this.minRuleThickness=void 0,this.colorIsTextColor=void 0,this.strict=void 0,this.trust=void 0,this.maxSize=void 0,this.maxExpand=void 0,this.globalGroup=void 0,e=e||{};for(var t of Object.keys(gc)){var n=gc[t];n&&nv(this,t,e,n)}}reportNonstrict(e,t,n){var i=this.strict;if(typeof i=="function"&&(i=i(e,t,n)),!(!i||i==="ignore")){if(i===!0||i==="error")throw new D("LaTeX-incompatible input and strict mode is set to 'error': "+(t+" ["+e+"]"),n);i==="warn"?typeof console<"u"&&console.warn("LaTeX-incompatible input and strict mode is set to 'warn': "+(t+" ["+e+"]")):typeof console<"u"&&console.warn("LaTeX-incompatible input and strict mode is set to "+("unrecognized '"+i+"': "+t+" ["+e+"]"))}}useStrictBehavior(e,t,n){var i=this.strict;if(typeof i=="function")try{i=i(e,t,n)}catch{i="error"}return!i||i==="ignore"?!1:i===!0||i==="error"?!0:i==="warn"?(typeof console<"u"&&console.warn("LaTeX-incompatible input and strict mode is set to 'warn': "+(t+" ["+e+"]")),!1):(typeof console<"u"&&console.warn("LaTeX-incompatible input and strict mode is set to "+("unrecognized '"+i+"': "+t+" ["+e+"]")),!1)}isTrusted(e){if("url"in e&&e.url&&!e.protocol){var t=ev(e.url);if(t==null)return!1;e.protocol=t}var n=typeof this.trust=="function"?this.trust(e):this.trust;return!!n}},Ht=class{constructor(e,t,n){this.id=void 0,this.size=void 0,this.cramped=void 0,this.id=e,this.size=t,this.cramped=n}sup(){return Ft[iv[this.id]]}sub(){return Ft[sv[this.id]]}fracNum(){return Ft[ov[this.id]]}fracDen(){return Ft[av[this.id]]}cramp(){return Ft[lv[this.id]]}text(){return Ft[cv[this.id]]}isTight(){return this.size>=2}},Pc=0,la=1,Wn=2,cr=3,Ji=4,vt=5,Un=6,tt=7,Ft=[new Ht(Pc,0,!1),new Ht(la,0,!0),new Ht(Wn,1,!1),new Ht(cr,1,!0),new Ht(Ji,2,!1),new Ht(vt,2,!0),new Ht(Un,3,!1),new Ht(tt,3,!0)],iv=[Ji,vt,Ji,vt,Un,tt,Un,tt],sv=[vt,vt,vt,vt,tt,tt,tt,tt],ov=[Wn,cr,Ji,vt,Un,tt,Un,tt],av=[cr,cr,vt,vt,tt,tt,tt,tt],lv=[la,la,cr,cr,vt,vt,tt,tt],cv=[Pc,la,Wn,cr,Wn,cr,Wn,cr],Y={DISPLAY:Ft[Pc],TEXT:Ft[Wn],SCRIPT:Ft[Ji],SCRIPTSCRIPT:Ft[Un]},yc=[{name:"latin",blocks:[[256,591],[768,879]]},{name:"cyrillic",blocks:[[1024,1279]]},{name:"armenian",blocks:[[1328,1423]]},{name:"brahmic",blocks:[[2304,4255]]},{name:"georgian",blocks:[[4256,4351]]},{name:"cjk",blocks:[[12288,12543],[19968,40879],[65280,65376]]},{name:"hangul",blocks:[[44032,55215]]}];function uv(r){for(var e=0;e<yc.length;e++)for(var t=yc[e],n=0;n<t.blocks.length;n++){var i=t.blocks[n];if(r>=i[0]&&r<=i[1])return t.name}return null}var aa=[];yc.forEach(r=>r.blocks.forEach(e=>aa.push(...e)));function N1(r){for(var e=0;e<aa.length;e+=2)if(r>=aa[e]&&r<=aa[e+1])return!0;return!1}var Le=r=>r+" "+r,Vn=80,dv=function(e,t){return"M95,"+(622+e+t)+`
c-2.7,0,-7.17,-2.7,-13.5,-8c-5.8,-5.3,-9.5,-10,-9.5,-14
c0,-2,0.3,-3.3,1,-4c1.3,-2.7,23.83,-20.7,67.5,-54
c44.2,-33.3,65.8,-50.3,66.5,-51c1.3,-1.3,3,-2,5,-2c4.7,0,8.7,3.3,12,10
s173,378,173,378c0.7,0,35.3,-71,104,-213c68.7,-142,137.5,-285,206.5,-429
c69,-144,104.5,-217.7,106.5,-221
l`+e/2.075+" -"+e+`
c5.3,-9.3,12,-14,20,-14
H400000v`+(40+e)+`H845.2724
s-225.272,467,-225.272,467s-235,486,-235,486c-2.7,4.7,-9,7,-19,7
c-6,0,-10,-1,-12,-3s-194,-422,-194,-422s-65,47,-65,47z
M`+(834+e)+" "+t+"h400000v"+(40+e)+"h-400000z"},hv=function(e,t){return"M263,"+(601+e+t)+`c0.7,0,18,39.7,52,119
c34,79.3,68.167,158.7,102.5,238c34.3,79.3,51.8,119.3,52.5,120
c340,-704.7,510.7,-1060.3,512,-1067
l`+e/2.084+" -"+e+`
c4.7,-7.3,11,-11,19,-11
H40000v`+(40+e)+`H1012.3
s-271.3,567,-271.3,567c-38.7,80.7,-84,175,-136,283c-52,108,-89.167,185.3,-111.5,232
c-22.3,46.7,-33.8,70.3,-34.5,71c-4.7,4.7,-12.3,7,-23,7s-12,-1,-12,-1
s-109,-253,-109,-253c-72.7,-168,-109.3,-252,-110,-252c-10.7,8,-22,16.7,-34,26
c-22,17.3,-33.3,26,-34,26s-26,-26,-26,-26s76,-59,76,-59s76,-60,76,-60z
M`+(1001+e)+" "+t+"h400000v"+(40+e)+"h-400000z"},fv=function(e,t){return"M983 "+(10+e+t)+`
l`+e/3.13+" -"+e+`
c4,-6.7,10,-10,18,-10 H400000v`+(40+e)+`
H1013.1s-83.4,268,-264.1,840c-180.7,572,-277,876.3,-289,913c-4.7,4.7,-12.7,7,-24,7
s-12,0,-12,0c-1.3,-3.3,-3.7,-11.7,-7,-25c-35.3,-125.3,-106.7,-373.3,-214,-744
c-10,12,-21,25,-33,39s-32,39,-32,39c-6,-5.3,-15,-14,-27,-26s25,-30,25,-30
c26.7,-32.7,52,-63,76,-91s52,-60,52,-60s208,722,208,722
c56,-175.3,126.3,-397.3,211,-666c84.7,-268.7,153.8,-488.2,207.5,-658.5
c53.7,-170.3,84.5,-266.8,92.5,-289.5z
M`+(1001+e)+" "+t+"h400000v"+(40+e)+"h-400000z"},pv=function(e,t){return"M424,"+(2398+e+t)+`
c-1.3,-0.7,-38.5,-172,-111.5,-514c-73,-342,-109.8,-513.3,-110.5,-514
c0,-2,-10.7,14.3,-32,49c-4.7,7.3,-9.8,15.7,-15.5,25c-5.7,9.3,-9.8,16,-12.5,20
s-5,7,-5,7c-4,-3.3,-8.3,-7.7,-13,-13s-13,-13,-13,-13s76,-122,76,-122s77,-121,77,-121
s209,968,209,968c0,-2,84.7,-361.7,254,-1079c169.3,-717.3,254.7,-1077.7,256,-1081
l`+e/4.223+" -"+e+`c4,-6.7,10,-10,18,-10 H400000
v`+(40+e)+`H1014.6
s-87.3,378.7,-272.6,1166c-185.3,787.3,-279.3,1182.3,-282,1185
c-2,6,-10,9,-24,9
c-8,0,-12,-0.7,-12,-2z M`+(1001+e)+" "+t+`
h400000v`+(40+e)+"h-400000z"},mv=function(e,t){return"M473,"+(2713+e+t)+`
c339.3,-1799.3,509.3,-2700,510,-2702 l`+e/5.298+" -"+e+`
c3.3,-7.3,9.3,-11,18,-11 H400000v`+(40+e)+`H1017.7
s-90.5,478,-276.2,1466c-185.7,988,-279.5,1483,-281.5,1485c-2,6,-10,9,-24,9
c-8,0,-12,-0.7,-12,-2c0,-1.3,-5.3,-32,-16,-92c-50.7,-293.3,-119.7,-693.3,-207,-1200
c0,-1.3,-5.3,8.7,-16,30c-10.7,21.3,-21.3,42.7,-32,64s-16,33,-16,33s-26,-26,-26,-26
s76,-153,76,-153s77,-151,77,-151c0.7,0.7,35.7,202,105,604c67.3,400.7,102,602.7,104,
606zM`+(1001+e)+" "+t+"h400000v"+(40+e)+"H1017.7z"},gv=function(e){var t=e/2;return"M400000 "+e+" H0 L"+t+" 0 l65 45 L145 "+(e-80)+" H400000z"},yv=function(e,t,n){var i=n-54-t-e;return"M702 "+(e+t)+"H400000"+(40+e)+`
H742v`+i+`l-4 4-4 4c-.667.7 -2 1.5-4 2.5s-4.167 1.833-6.5 2.5-5.5 1-9.5 1
h-12l-28-84c-16.667-52-96.667 -294.333-240-727l-212 -643 -85 170
c-4-3.333-8.333-7.667-13 -13l-13-13l77-155 77-156c66 199.333 139 419.667
219 661 l218 661zM702 `+t+"H400000v"+(40+e)+"H742z"},vv=function(e,t,n){t=1e3*t;var i="";switch(e){case"sqrtMain":i=dv(t,Vn);break;case"sqrtSize1":i=hv(t,Vn);break;case"sqrtSize2":i=fv(t,Vn);break;case"sqrtSize3":i=pv(t,Vn);break;case"sqrtSize4":i=mv(t,Vn);break;case"sqrtTall":i=yv(t,Vn,n)}return i},bv=function(e,t){switch(e){case"⎜":return Le("M291 0 H417 V"+t+" H291z");case"∣":return Le("M145 0 H188 V"+t+" H145z");case"∥":return Le("M145 0 H188 V"+t+" H145z")+Le("M367 0 H410 V"+t+" H367z");case"⎟":return Le("M457 0 H583 V"+t+" H457z");case"⎢":return Le("M319 0 H403 V"+t+" H319z");case"⎥":return Le("M263 0 H347 V"+t+" H263z");case"⎪":return Le("M384 0 H504 V"+t+" H384z");case"⏐":return Le("M312 0 H355 V"+t+" H312z");case"‖":return Le("M257 0 H300 V"+t+" H257z")+Le("M478 0 H521 V"+t+" H478z");default:return""}},Km={doubleleftarrow:`M262 157
l10-10c34-36 62.7-77 86-123 3.3-8 5-13.3 5-16 0-5.3-6.7-8-20-8-7.3
 0-12.2.5-14.5 1.5-2.3 1-4.8 4.5-7.5 10.5-49.3 97.3-121.7 169.3-217 216-28
 14-57.3 25-88 33-6.7 2-11 3.8-13 5.5-2 1.7-3 4.2-3 7.5s1 5.8 3 7.5
c2 1.7 6.3 3.5 13 5.5 68 17.3 128.2 47.8 180.5 91.5 52.3 43.7 93.8 96.2 124.5
 157.5 9.3 8 15.3 12.3 18 13h6c12-.7 18-4 18-10 0-2-1.7-7-5-15-23.3-46-52-87
-86-123l-10-10h399738v-40H218c328 0 0 0 0 0l-10-8c-26.7-20-65.7-43-117-69 2.7
-2 6-3.7 10-5 36.7-16 72.3-37.3 107-64l10-8h399782v-40z
m8 0v40h399730v-40zm0 194v40h399730v-40z`,doublerightarrow:`M399738 392l
-10 10c-34 36-62.7 77-86 123-3.3 8-5 13.3-5 16 0 5.3 6.7 8 20 8 7.3 0 12.2-.5
 14.5-1.5 2.3-1 4.8-4.5 7.5-10.5 49.3-97.3 121.7-169.3 217-216 28-14 57.3-25 88
-33 6.7-2 11-3.8 13-5.5 2-1.7 3-4.2 3-7.5s-1-5.8-3-7.5c-2-1.7-6.3-3.5-13-5.5-68
-17.3-128.2-47.8-180.5-91.5-52.3-43.7-93.8-96.2-124.5-157.5-9.3-8-15.3-12.3-18
-13h-6c-12 .7-18 4-18 10 0 2 1.7 7 5 15 23.3 46 52 87 86 123l10 10H0v40h399782
c-328 0 0 0 0 0l10 8c26.7 20 65.7 43 117 69-2.7 2-6 3.7-10 5-36.7 16-72.3 37.3
-107 64l-10 8H0v40zM0 157v40h399730v-40zm0 194v40h399730v-40z`,leftarrow:`M400000 241H110l3-3c68.7-52.7 113.7-120
 135-202 4-14.7 6-23 6-25 0-7.3-7-11-21-11-8 0-13.2.8-15.5 2.5-2.3 1.7-4.2 5.8
-5.5 12.5-1.3 4.7-2.7 10.3-4 17-12 48.7-34.8 92-68.5 130S65.3 228.3 18 247
c-10 4-16 7.7-18 11 0 8.7 6 14.3 18 17 47.3 18.7 87.8 47 121.5 85S196 441.3 208
 490c.7 2 1.3 5 2 9s1.2 6.7 1.5 8c.3 1.3 1 3.3 2 6s2.2 4.5 3.5 5.5c1.3 1 3.3
 1.8 6 2.5s6 1 10 1c14 0 21-3.7 21-11 0-2-2-10.3-6-25-20-79.3-65-146.7-135-202
 l-3-3h399890zM100 241v40h399900v-40z`,leftbrace:`M6 548l-6-6v-35l6-11c56-104 135.3-181.3 238-232 57.3-28.7 117
-45 179-50h399577v120H403c-43.3 7-81 15-113 26-100.7 33-179.7 91-237 174-2.7
 5-6 9-10 13-.7 1-7.3 1-20 1H6z`,leftbraceunder:`M0 6l6-6h17c12.688 0 19.313.3 20 1 4 4 7.313 8.3 10 13
 35.313 51.3 80.813 93.8 136.5 127.5 55.688 33.7 117.188 55.8 184.5 66.5.688
 0 2 .3 4 1 18.688 2.7 76 4.3 172 5h399450v120H429l-6-1c-124.688-8-235-61.7
-331-161C60.687 138.7 32.312 99.3 7 54L0 41V6z`,leftgroup:`M400000 80
H435C64 80 168.3 229.4 21 260c-5.9 1.2-18 0-18 0-2 0-3-1-3-3v-38C76 61 257 0
 435 0h399565z`,leftgroupunder:`M400000 262
H435C64 262 168.3 112.6 21 82c-5.9-1.2-18 0-18 0-2 0-3 1-3 3v38c76 158 257 219
 435 219h399565z`,leftharpoon:`M0 267c.7 5.3 3 10 7 14h399993v-40H93c3.3
-3.3 10.2-9.5 20.5-18.5s17.8-15.8 22.5-20.5c50.7-52 88-110.3 112-175 4-11.3 5
-18.3 3-21-1.3-4-7.3-6-18-6-8 0-13 .7-15 2s-4.7 6.7-8 16c-42 98.7-107.3 174.7
-196 228-6.7 4.7-10.7 8-12 10-1.3 2-2 5.7-2 11zm100-26v40h399900v-40z`,leftharpoonplus:`M0 267c.7 5.3 3 10 7 14h399993v-40H93c3.3-3.3 10.2-9.5
 20.5-18.5s17.8-15.8 22.5-20.5c50.7-52 88-110.3 112-175 4-11.3 5-18.3 3-21-1.3
-4-7.3-6-18-6-8 0-13 .7-15 2s-4.7 6.7-8 16c-42 98.7-107.3 174.7-196 228-6.7 4.7
-10.7 8-12 10-1.3 2-2 5.7-2 11zm100-26v40h399900v-40zM0 435v40h400000v-40z
m0 0v40h400000v-40z`,leftharpoondown:`M7 241c-4 4-6.333 8.667-7 14 0 5.333.667 9 2 11s5.333
 5.333 12 10c90.667 54 156 130 196 228 3.333 10.667 6.333 16.333 9 17 2 .667 5
 1 9 1h5c10.667 0 16.667-2 18-6 2-2.667 1-9.667-3-21-32-87.333-82.667-157.667
-152-211l-3-3h399907v-40zM93 281 H400000 v-40L7 241z`,leftharpoondownplus:`M7 435c-4 4-6.3 8.7-7 14 0 5.3.7 9 2 11s5.3 5.3 12
 10c90.7 54 156 130 196 228 3.3 10.7 6.3 16.3 9 17 2 .7 5 1 9 1h5c10.7 0 16.7
-2 18-6 2-2.7 1-9.7-3-21-32-87.3-82.7-157.7-152-211l-3-3h399907v-40H7zm93 0
v40h399900v-40zM0 241v40h399900v-40zm0 0v40h399900v-40z`,lefthook:`M400000 281 H103s-33-11.2-61-33.5S0 197.3 0 164s14.2-61.2 42.5
-83.5C70.8 58.2 104 47 142 47 c16.7 0 25 6.7 25 20 0 12-8.7 18.7-26 20-40 3.3
-68.7 15.7-86 37-10 12-15 25.3-15 40 0 22.7 9.8 40.7 29.5 54 19.7 13.3 43.5 21
 71.5 23h399859zM103 281v-40h399897v40z`,leftlinesegment:Le("M40 281 V428 H0 V94 H40 V241 H400000 v40z"),leftbracketunder:Le("M0 0 h120 V290 H399995 v120 H0z"),leftbracketover:Le("M0 440 h120 V150 H399995 v-120 H0z"),leftmapsto:Le("M40 281 V448H0V74H40V241H400000v40z"),leftToFrom:`M0 147h400000v40H0zm0 214c68 40 115.7 95.7 143 167h22c15.3 0 23
-.3 23-1 0-1.3-5.3-13.7-16-37-18-35.3-41.3-69-70-101l-7-8h399905v-40H95l7-8
c28.7-32 52-65.7 70-101 10.7-23.3 16-35.7 16-37 0-.7-7.7-1-23-1h-22C115.7 265.3
 68 321 0 361zm0-174v-40h399900v40zm100 154v40h399900v-40z`,longequal:Le("M0 50 h400000 v40H0z m0 194h40000v40H0z"),midbrace:`M200428 334
c-100.7-8.3-195.3-44-280-108-55.3-42-101.7-93-139-153l-9-14c-2.7 4-5.7 8.7-9 14
-53.3 86.7-123.7 153-211 199-66.7 36-137.3 56.3-212 62H0V214h199568c178.3-11.7
 311.7-78.3 403-201 6-8 9.7-12 11-12 .7-.7 6.7-1 18-1s17.3.3 18 1c1.3 0 5 4 11
 12 44.7 59.3 101.3 106.3 170 141s145.3 54.3 229 60h199572v120z`,midbraceunder:`M199572 214
c100.7 8.3 195.3 44 280 108 55.3 42 101.7 93 139 153l9 14c2.7-4 5.7-8.7 9-14
 53.3-86.7 123.7-153 211-199 66.7-36 137.3-56.3 212-62h199568v120H200432c-178.3
 11.7-311.7 78.3-403 201-6 8-9.7 12-11 12-.7.7-6.7 1-18 1s-17.3-.3-18-1c-1.3 0
-5-4-11-12-44.7-59.3-101.3-106.3-170-141s-145.3-54.3-229-60H0V214z`,oiintSize1:`M512.6 71.6c272.6 0 320.3 106.8 320.3 178.2 0 70.8-47.7 177.6
-320.3 177.6S193.1 320.6 193.1 249.8c0-71.4 46.9-178.2 319.5-178.2z
m368.1 178.2c0-86.4-60.9-215.4-368.1-215.4-306.4 0-367.3 129-367.3 215.4 0 85.8
60.9 214.8 367.3 214.8 307.2 0 368.1-129 368.1-214.8z`,oiintSize2:`M757.8 100.1c384.7 0 451.1 137.6 451.1 230 0 91.3-66.4 228.8
-451.1 228.8-386.3 0-452.7-137.5-452.7-228.8 0-92.4 66.4-230 452.7-230z
m502.4 230c0-111.2-82.4-277.2-502.4-277.2s-504 166-504 277.2
c0 110 84 276 504 276s502.4-166 502.4-276z`,oiiintSize1:`M681.4 71.6c408.9 0 480.5 106.8 480.5 178.2 0 70.8-71.6 177.6
-480.5 177.6S202.1 320.6 202.1 249.8c0-71.4 70.5-178.2 479.3-178.2z
m525.8 178.2c0-86.4-86.8-215.4-525.7-215.4-437.9 0-524.7 129-524.7 215.4 0
85.8 86.8 214.8 524.7 214.8 438.9 0 525.7-129 525.7-214.8z`,oiiintSize2:`M1021.2 53c603.6 0 707.8 165.8 707.8 277.2 0 110-104.2 275.8
-707.8 275.8-606 0-710.2-165.8-710.2-275.8C311 218.8 415.2 53 1021.2 53z
m770.4 277.1c0-131.2-126.4-327.6-770.5-327.6S248.4 198.9 248.4 330.1
c0 130 128.8 326.4 772.7 326.4s770.5-196.4 770.5-326.4z`,rightarrow:`M0 241v40h399891c-47.3 35.3-84 78-110 128
-16.7 32-27.7 63.7-33 95 0 1.3-.2 2.7-.5 4-.3 1.3-.5 2.3-.5 3 0 7.3 6.7 11 20
 11 8 0 13.2-.8 15.5-2.5 2.3-1.7 4.2-5.5 5.5-11.5 2-13.3 5.7-27 11-41 14.7-44.7
 39-84.5 73-119.5s73.7-60.2 119-75.5c6-2 9-5.7 9-11s-3-9-9-11c-45.3-15.3-85
-40.5-119-75.5s-58.3-74.8-73-119.5c-4.7-14-8.3-27.3-11-40-1.3-6.7-3.2-10.8-5.5
-12.5-2.3-1.7-7.5-2.5-15.5-2.5-14 0-21 3.7-21 11 0 2 2 10.3 6 25 20.7 83.3 67
 151.7 139 205zm0 0v40h399900v-40z`,rightbrace:`M400000 542l
-6 6h-17c-12.7 0-19.3-.3-20-1-4-4-7.3-8.3-10-13-35.3-51.3-80.8-93.8-136.5-127.5
s-117.2-55.8-184.5-66.5c-.7 0-2-.3-4-1-18.7-2.7-76-4.3-172-5H0V214h399571l6 1
c124.7 8 235 61.7 331 161 31.3 33.3 59.7 72.7 85 118l7 13v35z`,rightbraceunder:`M399994 0l6 6v35l-6 11c-56 104-135.3 181.3-238 232-57.3
 28.7-117 45-179 50H-300V214h399897c43.3-7 81-15 113-26 100.7-33 179.7-91 237
-174 2.7-5 6-9 10-13 .7-1 7.3-1 20-1h17z`,rightgroup:`M0 80h399565c371 0 266.7 149.4 414 180 5.9 1.2 18 0 18 0 2 0
 3-1 3-3v-38c-76-158-257-219-435-219H0z`,rightgroupunder:`M0 262h399565c371 0 266.7-149.4 414-180 5.9-1.2 18 0 18
 0 2 0 3 1 3 3v38c-76 158-257 219-435 219H0z`,rightharpoon:`M0 241v40h399993c4.7-4.7 7-9.3 7-14 0-9.3
-3.7-15.3-11-18-92.7-56.7-159-133.7-199-231-3.3-9.3-6-14.7-8-16-2-1.3-7-2-15-2
-10.7 0-16.7 2-18 6-2 2.7-1 9.7 3 21 15.3 42 36.7 81.8 64 119.5 27.3 37.7 58
 69.2 92 94.5zm0 0v40h399900v-40z`,rightharpoonplus:`M0 241v40h399993c4.7-4.7 7-9.3 7-14 0-9.3-3.7-15.3-11
-18-92.7-56.7-159-133.7-199-231-3.3-9.3-6-14.7-8-16-2-1.3-7-2-15-2-10.7 0-16.7
 2-18 6-2 2.7-1 9.7 3 21 15.3 42 36.7 81.8 64 119.5 27.3 37.7 58 69.2 92 94.5z
m0 0v40h399900v-40z m100 194v40h399900v-40zm0 0v40h399900v-40z`,rightharpoondown:`M399747 511c0 7.3 6.7 11 20 11 8 0 13-.8 15-2.5s4.7-6.8
 8-15.5c40-94 99.3-166.3 178-217 13.3-8 20.3-12.3 21-13 5.3-3.3 8.5-5.8 9.5
-7.5 1-1.7 1.5-5.2 1.5-10.5s-2.3-10.3-7-15H0v40h399908c-34 25.3-64.7 57-92 95
-27.3 38-48.7 77.7-64 119-3.3 8.7-5 14-5 16zM0 241v40h399900v-40z`,rightharpoondownplus:`M399747 705c0 7.3 6.7 11 20 11 8 0 13-.8
 15-2.5s4.7-6.8 8-15.5c40-94 99.3-166.3 178-217 13.3-8 20.3-12.3 21-13 5.3-3.3
 8.5-5.8 9.5-7.5 1-1.7 1.5-5.2 1.5-10.5s-2.3-10.3-7-15H0v40h399908c-34 25.3
-64.7 57-92 95-27.3 38-48.7 77.7-64 119-3.3 8.7-5 14-5 16zM0 435v40h399900v-40z
m0-194v40h400000v-40zm0 0v40h400000v-40z`,righthook:`M399859 241c-764 0 0 0 0 0 40-3.3 68.7-15.7 86-37 10-12 15-25.3
 15-40 0-22.7-9.8-40.7-29.5-54-19.7-13.3-43.5-21-71.5-23-17.3-1.3-26-8-26-20 0
-13.3 8.7-20 26-20 38 0 71 11.2 99 33.5 0 0 7 5.6 21 16.7 14 11.2 21 33.5 21
 66.8s-14 61.2-42 83.5c-28 22.3-61 33.5-99 33.5L0 241z M0 281v-40h399859v40z`,rightlinesegment:Le("M399960 241 V94 h40 V428 h-40 V281 H0 v-40z"),rightbracketunder:Le("M399995 0 h-120 V290 H0 v120 H400000z"),rightbracketover:Le("M399995 440 h-120 V150 H0 v-120 H399995z"),rightToFrom:`M400000 167c-70.7-42-118-97.7-142-167h-23c-15.3 0-23 .3-23
 1 0 1.3 5.3 13.7 16 37 18 35.3 41.3 69 70 101l7 8H0v40h399905l-7 8c-28.7 32
-52 65.7-70 101-10.7 23.3-16 35.7-16 37 0 .7 7.7 1 23 1h23c24-69.3 71.3-125 142
-167z M100 147v40h399900v-40zM0 341v40h399900v-40z`,twoheadleftarrow:`M0 167c68 40
 115.7 95.7 143 167h22c15.3 0 23-.3 23-1 0-1.3-5.3-13.7-16-37-18-35.3-41.3-69
-70-101l-7-8h125l9 7c50.7 39.3 85 86 103 140h46c0-4.7-6.3-18.7-19-42-18-35.3
-40-67.3-66-96l-9-9h399716v-40H284l9-9c26-28.7 48-60.7 66-96 12.7-23.333 19
-37.333 19-42h-46c-18 54-52.3 100.7-103 140l-9 7H95l7-8c28.7-32 52-65.7 70-101
 10.7-23.333 16-35.7 16-37 0-.7-7.7-1-23-1h-22C115.7 71.3 68 127 0 167z`,twoheadrightarrow:`M400000 167
c-68-40-115.7-95.7-143-167h-22c-15.3 0-23 .3-23 1 0 1.3 5.3 13.7 16 37 18 35.3
 41.3 69 70 101l7 8h-125l-9-7c-50.7-39.3-85-86-103-140h-46c0 4.7 6.3 18.7 19 42
 18 35.3 40 67.3 66 96l9 9H0v40h399716l-9 9c-26 28.7-48 60.7-66 96-12.7 23.333
-19 37.333-19 42h46c18-54 52.3-100.7 103-140l9-7h125l-7 8c-28.7 32-52 65.7-70
 101-10.7 23.333-16 35.7-16 37 0 .7 7.7 1 23 1h22c27.3-71.3 75-127 143-167z`,tilde1:`M200 55.538c-77 0-168 73.953-177 73.953-3 0-7
-2.175-9-5.437L2 97c-1-2-2-4-2-6 0-4 2-7 5-9l20-12C116 12 171 0 207 0c86 0
 114 68 191 68 78 0 168-68 177-68 4 0 7 2 9 5l12 19c1 2.175 2 4.35 2 6.525 0
 4.35-2 7.613-5 9.788l-19 13.05c-92 63.077-116.937 75.308-183 76.128
-68.267.847-113-73.952-191-73.952z`,tilde2:`M344 55.266c-142 0-300.638 81.316-311.5 86.418
-8.01 3.762-22.5 10.91-23.5 5.562L1 120c-1-2-1-3-1-4 0-5 3-9 8-10l18.4-9C160.9
 31.9 283 0 358 0c148 0 188 122 331 122s314-97 326-97c4 0 8 2 10 7l7 21.114
c1 2.14 1 3.21 1 4.28 0 5.347-3 9.626-7 10.696l-22.3 12.622C852.6 158.372 751
 181.476 676 181.476c-149 0-189-126.21-332-126.21z`,tilde3:`M786 59C457 59 32 175.242 13 175.242c-6 0-10-3.457
-11-10.37L.15 138c-1-7 3-12 10-13l19.2-6.4C378.4 40.7 634.3 0 804.3 0c337 0
 411.8 157 746.8 157 328 0 754-112 773-112 5 0 10 3 11 9l1 14.075c1 8.066-.697
 16.595-6.697 17.492l-21.052 7.31c-367.9 98.146-609.15 122.696-778.15 122.696
 -338 0-409-156.573-744-156.573z`,tilde4:`M786 58C457 58 32 177.487 13 177.487c-6 0-10-3.345
-11-10.035L.15 143c-1-7 3-12 10-13l22-6.7C381.2 35 637.15 0 807.15 0c337 0 409
 177 744 177 328 0 754-127 773-127 5 0 10 3 11 9l1 14.794c1 7.805-3 13.38-9
 14.495l-20.7 5.574c-366.85 99.79-607.3 139.372-776.3 139.372-338 0-409
 -175.236-744-175.236z`,vec:`M377 20c0-5.333 1.833-10 5.5-14S391 0 397 0c4.667 0 8.667 1.667 12 5
3.333 2.667 6.667 9 10 19 6.667 24.667 20.333 43.667 41 57 7.333 4.667 11
10.667 11 18 0 6-1 10-3 12s-6.667 5-14 9c-28.667 14.667-53.667 35.667-75 63
-1.333 1.333-3.167 3.5-5.5 6.5s-4 4.833-5 5.5c-1 .667-2.5 1.333-4.5 2s-4.333 1
-7 1c-4.667 0-9.167-1.833-13.5-5.5S337 184 337 178c0-12.667 15.667-32.333 47-59
H213l-171-1c-8.667-6-13-12.333-13-19 0-4.667 4.333-11.333 13-20h359
c-16-25.333-24-45-24-59z`,widehat1:`M529 0h5l519 115c5 1 9 5 9 10 0 1-1 2-1 3l-4 22
c-1 5-5 9-11 9h-2L532 67 19 159h-2c-5 0-9-4-11-9l-5-22c-1-6 2-12 8-13z`,widehat2:`M1181 0h2l1171 176c6 0 10 5 10 11l-2 23c-1 6-5 10
-11 10h-1L1182 67 15 220h-1c-6 0-10-4-11-10l-2-23c-1-6 4-11 10-11z`,widehat3:`M1181 0h2l1171 236c6 0 10 5 10 11l-2 23c-1 6-5 10
-11 10h-1L1182 67 15 280h-1c-6 0-10-4-11-10l-2-23c-1-6 4-11 10-11z`,widehat4:`M1181 0h2l1171 296c6 0 10 5 10 11l-2 23c-1 6-5 10
-11 10h-1L1182 67 15 340h-1c-6 0-10-4-11-10l-2-23c-1-6 4-11 10-11z`,widecheck1:`M529,159h5l519,-115c5,-1,9,-5,9,-10c0,-1,-1,-2,-1,-3l-4,-22c-1,
-5,-5,-9,-11,-9h-2l-512,92l-513,-92h-2c-5,0,-9,4,-11,9l-5,22c-1,6,2,12,8,13z`,widecheck2:`M1181,220h2l1171,-176c6,0,10,-5,10,-11l-2,-23c-1,-6,-5,-10,
-11,-10h-1l-1168,153l-1167,-153h-1c-6,0,-10,4,-11,10l-2,23c-1,6,4,11,10,11z`,widecheck3:`M1181,280h2l1171,-236c6,0,10,-5,10,-11l-2,-23c-1,-6,-5,-10,
-11,-10h-1l-1168,213l-1167,-213h-1c-6,0,-10,4,-11,10l-2,23c-1,6,4,11,10,11z`,widecheck4:`M1181,340h2l1171,-296c6,0,10,-5,10,-11l-2,-23c-1,-6,-5,-10,
-11,-10h-1l-1168,273l-1167,-273h-1c-6,0,-10,4,-11,10l-2,23c-1,6,4,11,10,11z`,baraboveleftarrow:`M400000 620h-399890l3 -3c68.7 -52.7 113.7 -120 135 -202
c4 -14.7 6 -23 6 -25c0 -7.3 -7 -11 -21 -11c-8 0 -13.2 0.8 -15.5 2.5
c-2.3 1.7 -4.2 5.8 -5.5 12.5c-1.3 4.7 -2.7 10.3 -4 17c-12 48.7 -34.8 92 -68.5 130
s-74.2 66.3 -121.5 85c-10 4 -16 7.7 -18 11c0 8.7 6 14.3 18 17c47.3 18.7 87.8 47
121.5 85s56.5 81.3 68.5 130c0.7 2 1.3 5 2 9s1.2 6.7 1.5 8c0.3 1.3 1 3.3 2 6
s2.2 4.5 3.5 5.5c1.3 1 3.3 1.8 6 2.5s6 1 10 1c14 0 21 -3.7 21 -11
c0 -2 -2 -10.3 -6 -25c-20 -79.3 -65 -146.7 -135 -202l-3 -3h399890z
M100 620v40h399900v-40z M0 241v40h399900v-40zM0 241v40h399900v-40z`,rightarrowabovebar:`M0 241v40h399891c-47.3 35.3-84 78-110 128-16.7 32
-27.7 63.7-33 95 0 1.3-.2 2.7-.5 4-.3 1.3-.5 2.3-.5 3 0 7.3 6.7 11 20 11 8 0
13.2-.8 15.5-2.5 2.3-1.7 4.2-5.5 5.5-11.5 2-13.3 5.7-27 11-41 14.7-44.7 39
-84.5 73-119.5s73.7-60.2 119-75.5c6-2 9-5.7 9-11s-3-9-9-11c-45.3-15.3-85-40.5
-119-75.5s-58.3-74.8-73-119.5c-4.7-14-8.3-27.3-11-40-1.3-6.7-3.2-10.8-5.5
-12.5-2.3-1.7-7.5-2.5-15.5-2.5-14 0-21 3.7-21 11 0 2 2 10.3 6 25 20.7 83.3 67
151.7 139 205zm96 379h399894v40H0zm0 0h399904v40H0z`,baraboveshortleftharpoon:`M507,435c-4,4,-6.3,8.7,-7,14c0,5.3,0.7,9,2,11
c1.3,2,5.3,5.3,12,10c90.7,54,156,130,196,228c3.3,10.7,6.3,16.3,9,17
c2,0.7,5,1,9,1c0,0,5,0,5,0c10.7,0,16.7,-2,18,-6c2,-2.7,1,-9.7,-3,-21
c-32,-87.3,-82.7,-157.7,-152,-211c0,0,-3,-3,-3,-3l399351,0l0,-40
c-398570,0,-399437,0,-399437,0z M593 435 v40 H399500 v-40z
M0 281 v-40 H399908 v40z M0 281 v-40 H399908 v40z`,rightharpoonaboveshortbar:`M0,241 l0,40c399126,0,399993,0,399993,0
c4.7,-4.7,7,-9.3,7,-14c0,-9.3,-3.7,-15.3,-11,-18c-92.7,-56.7,-159,-133.7,-199,
-231c-3.3,-9.3,-6,-14.7,-8,-16c-2,-1.3,-7,-2,-15,-2c-10.7,0,-16.7,2,-18,6
c-2,2.7,-1,9.7,3,21c15.3,42,36.7,81.8,64,119.5c27.3,37.7,58,69.2,92,94.5z
M0 241 v40 H399908 v-40z M0 475 v-40 H399500 v40z M0 475 v-40 H399500 v40z`,shortbaraboveleftharpoon:`M7,435c-4,4,-6.3,8.7,-7,14c0,5.3,0.7,9,2,11
c1.3,2,5.3,5.3,12,10c90.7,54,156,130,196,228c3.3,10.7,6.3,16.3,9,17c2,0.7,5,1,9,
1c0,0,5,0,5,0c10.7,0,16.7,-2,18,-6c2,-2.7,1,-9.7,-3,-21c-32,-87.3,-82.7,-157.7,
-152,-211c0,0,-3,-3,-3,-3l399907,0l0,-40c-399126,0,-399993,0,-399993,0z
M93 435 v40 H400000 v-40z M500 241 v40 H400000 v-40z M500 241 v40 H400000 v-40z`,shortrightharpoonabovebar:`M53,241l0,40c398570,0,399437,0,399437,0
c4.7,-4.7,7,-9.3,7,-14c0,-9.3,-3.7,-15.3,-11,-18c-92.7,-56.7,-159,-133.7,-199,
-231c-3.3,-9.3,-6,-14.7,-8,-16c-2,-1.3,-7,-2,-15,-2c-10.7,0,-16.7,2,-18,6
c-2,2.7,-1,9.7,3,21c15.3,42,36.7,81.8,64,119.5c27.3,37.7,58,69.2,92,94.5z
M500 241 v40 H399408 v-40z M500 435 v40 H400000 v-40z`},xv=function(e,t){switch(e){case"lbrack":return"M403 1759 V84 H666 V0 H319 V1759 v"+t+` v1759 v84 h347 v-84
H403z M403 1759 V0 H319 V1759 v`+t+" v1759 v84 h84z";case"rbrack":return"M347 1759 V0 H0 V84 H263 V1759 v"+t+` v1759 H0 v84 H347z
M347 1759 V0 H263 V1759 v`+t+" v1759 h84z";case"vert":return"M145 15 v585 v"+t+` v585 c2.667,10,9.667,15,21,15
c10,0,16.667,-5,20,-15 v-585 v`+-t+` v-585 c-2.667,-10,-9.667,-15,-21,-15
c-10,0,-16.667,5,-20,15z M188 15 H145 v585 v`+t+" v585 h43z";case"doublevert":return"M145 15 v585 v"+t+` v585 c2.667,10,9.667,15,21,15
c10,0,16.667,-5,20,-15 v-585 v`+-t+` v-585 c-2.667,-10,-9.667,-15,-21,-15
c-10,0,-16.667,5,-20,15z M188 15 H145 v585 v`+t+` v585 h43z
M367 15 v585 v`+t+` v585 c2.667,10,9.667,15,21,15
c10,0,16.667,-5,20,-15 v-585 v`+-t+` v-585 c-2.667,-10,-9.667,-15,-21,-15
c-10,0,-16.667,5,-20,15z M410 15 H367 v585 v`+t+" v585 h43z";case"lfloor":return"M319 602 V0 H403 V602 v"+t+` v1715 h263 v84 H319z
MM319 602 V0 H403 V602 v`+t+" v1715 H319z";case"rfloor":return"M319 602 V0 H403 V602 v"+t+` v1799 H0 v-84 H319z
MM319 602 V0 H403 V602 v`+t+" v1715 H319z";case"lceil":return"M403 1759 V84 H666 V0 H319 V1759 v"+t+` v602 h84z
M403 1759 V0 H319 V1759 v`+t+" v602 h84z";case"rceil":return"M347 1759 V0 H0 V84 H263 V1759 v"+t+` v602 h84z
M347 1759 V0 h-84 V1759 v`+t+" v602 h84z";case"lparen":return`M863,9c0,-2,-2,-5,-6,-9c0,0,-17,0,-17,0c-12.7,0,-19.3,0.3,-20,1
c-5.3,5.3,-10.3,11,-15,17c-242.7,294.7,-395.3,682,-458,1162c-21.3,163.3,-33.3,349,
-36,557 l0,`+(t+84)+`c0.2,6,0,26,0,60c2,159.3,10,310.7,24,454c53.3,528,210,
949.7,470,1265c4.7,6,9.7,11.7,15,17c0.7,0.7,7,1,19,1c0,0,18,0,18,0c4,-4,6,-7,6,-9
c0,-2.7,-3.3,-8.7,-10,-18c-135.3,-192.7,-235.5,-414.3,-300.5,-665c-65,-250.7,-102.5,
-544.7,-112.5,-882c-2,-104,-3,-167,-3,-189
l0,-`+(t+92)+`c0,-162.7,5.7,-314,17,-454c20.7,-272,63.7,-513,129,-723c65.3,
-210,155.3,-396.3,270,-559c6.7,-9.3,10,-15.3,10,-18z`;case"rparen":return`M76,0c-16.7,0,-25,3,-25,9c0,2,2,6.3,6,13c21.3,28.7,42.3,60.3,
63,95c96.7,156.7,172.8,332.5,228.5,527.5c55.7,195,92.8,416.5,111.5,664.5
c11.3,139.3,17,290.7,17,454c0,28,1.7,43,3.3,45l0,`+(t+9)+`
c-3,4,-3.3,16.7,-3.3,38c0,162,-5.7,313.7,-17,455c-18.7,248,-55.8,469.3,-111.5,664
c-55.7,194.7,-131.8,370.3,-228.5,527c-20.7,34.7,-41.7,66.3,-63,95c-2,3.3,-4,7,-6,11
c0,7.3,5.7,11,17,11c0,0,11,0,11,0c9.3,0,14.3,-0.3,15,-1c5.3,-5.3,10.3,-11,15,-17
c242.7,-294.7,395.3,-681.7,458,-1161c21.3,-164.7,33.3,-350.7,36,-558
l0,-`+(t+144)+`c-2,-159.3,-10,-310.7,-24,-454c-53.3,-528,-210,-949.7,
-470,-1265c-4.7,-6,-9.7,-11.7,-15,-17c-0.7,-0.7,-6.7,-1,-18,-1z`;default:throw new Error("Unknown stretchy delimiter.")}};function wv(r){return"toText"in r}var Nr=class{constructor(e){this.children=void 0,this.classes=void 0,this.height=void 0,this.depth=void 0,this.maxFontSize=void 0,this.style=void 0,this.children=e,this.classes=[],this.height=0,this.depth=0,this.maxFontSize=0,this.style={}}hasClass(e){return this.classes.includes(e)}toNode(){for(var e=document.createDocumentFragment(),t=0;t<this.children.length;t++)e.appendChild(this.children[t].toNode());return e}toMarkup(){for(var e="",t=0;t<this.children.length;t++)e+=this.children[t].toMarkup();return e}toText(){return this.children.map(e=>{if(wv(e))return e.toText();throw new Error("Expected MathDomNode with toText, got "+e.constructor.name)}).join("")}},vc={pt:1,mm:7227/2540,cm:7227/254,in:72.27,bp:803/800,pc:12,dd:1238/1157,cc:14856/1157,nd:685/642,nc:1370/107,sp:1/65536,px:803/800},kv={ex:!0,em:!0,mu:!0},O1=function(e){return typeof e!="string"&&(e=e.unit),e in vc||e in kv||e==="ex"},ke=function(e,t){var n;if(e.unit in vc)n=vc[e.unit]/t.fontMetrics().ptPerEm/t.sizeMultiplier;else if(e.unit==="mu")n=t.fontMetrics().cssEmPerMu;else{var i;if(t.style.isTight()?i=t.havingStyle(t.style.text()):i=t,e.unit==="ex")n=i.fontMetrics().xHeight;else if(e.unit==="em")n=i.fontMetrics().quad;else throw new D("Invalid unit: '"+e.unit+"'");i!==t&&(n*=i.sizeMultiplier/t.sizeMultiplier)}return Math.min(e.number*n,t.maxSize)},L=function(e){return+e.toFixed(4)+"em"},Or=function(e){return e.filter(t=>t).join(" ")},$c=function(e){var t="";for(var n of Object.keys(e)){var i=e[n];i!==void 0&&(t+=_y(n)+":"+i+";")}return t},R1=function(e,t,n){if(this.classes=e||[],this.attributes={},this.height=0,this.depth=0,this.maxFontSize=0,this.style=n||{},t){t.style.isTight()&&this.classes.push("mtight");var i=t.getColor();i&&(this.style.color=i)}},D1=function(e){var t=document.createElement(e);t.className=Or(this.classes),Object.assign(t.style,this.style);for(var n of Object.keys(this.attributes))t.setAttribute(n,this.attributes[n]);for(var i=0;i<this.children.length;i++)t.appendChild(this.children[i].toNode());return t},Sv=/[\s"'>/=\x00-\x1f]/,I1=function(e){var t="<"+e;this.classes.length&&(t+=' class="'+_e(Or(this.classes))+'"');var n=$c(this.style);n&&(t+=' style="'+_e(n)+'"');for(var i of Object.keys(this.attributes)){if(Sv.test(i))throw new D("Invalid attribute name '"+i+"'");t+=" "+i+'="'+_e(this.attributes[i])+'"'}t+=">";for(var s=0;s<this.children.length;s++)t+=this.children[s].toMarkup();return t+="</"+e+">",t},Rr=class{constructor(e,t,n,i){this.children=void 0,this.attributes=void 0,this.classes=void 0,this.height=void 0,this.depth=void 0,this.width=void 0,this.maxFontSize=void 0,this.style=void 0,this.italic=void 0,R1.call(this,e,n,i),this.children=t||[]}setAttribute(e,t){this.attributes[e]=t}hasClass(e){return this.classes.includes(e)}toNode(){return D1.call(this,"span")}toMarkup(){return I1.call(this,"span")}},Kn=class{constructor(e,t,n,i){this.children=void 0,this.attributes=void 0,this.classes=void 0,this.height=void 0,this.depth=void 0,this.maxFontSize=void 0,this.style=void 0,R1.call(this,t,i),this.children=n||[],this.setAttribute("href",e)}setAttribute(e,t){this.attributes[e]=t}hasClass(e){return this.classes.includes(e)}toNode(){return D1.call(this,"a")}toMarkup(){return I1.call(this,"a")}},bc=class{constructor(e,t,n){this.src=void 0,this.alt=void 0,this.classes=void 0,this.height=void 0,this.depth=void 0,this.maxFontSize=void 0,this.style=void 0,this.alt=t,this.src=e,this.classes=["mord"],this.height=0,this.depth=0,this.maxFontSize=0,this.style=n}hasClass(e){return this.classes.includes(e)}toNode(){var e=document.createElement("img");return e.src=this.src,e.alt=this.alt,e.className="mord",Object.assign(e.style,this.style),e}toMarkup(){var e='<img src="'+_e(this.src)+'"'+(' alt="'+_e(this.alt)+'"'),t=$c(this.style);return t&&(e+=' style="'+_e(t)+'"'),e+="'/>",e}},Mv={î:"ı̂",ï:"ı̈",í:"ı́",ì:"ı̀"},rt=class{constructor(e,t,n,i,s,o,a,l){this.text=void 0,this.height=void 0,this.depth=void 0,this.italic=void 0,this.skew=void 0,this.width=void 0,this.maxFontSize=void 0,this.classes=void 0,this.style=void 0,this.text=e,this.height=t||0,this.depth=n||0,this.italic=i||0,this.skew=s||0,this.width=o||0,this.classes=a||[],this.style=l||{},this.maxFontSize=0;var c=uv(this.text.charCodeAt(0));c&&this.classes.push(c+"_fallback"),/[îïíì]/.test(this.text)&&(this.text=Mv[this.text])}hasClass(e){return this.classes.includes(e)}toNode(){var e=document.createTextNode(this.text),t=null;return this.italic>0&&(t=document.createElement("span"),t.style.marginRight=L(this.italic)),this.classes.length>0&&(t=t||document.createElement("span"),t.className=Or(this.classes)),Object.keys(this.style).length>0&&(t=t||document.createElement("span"),Object.assign(t.style,this.style)),t?(t.appendChild(e),t):e}toMarkup(){var e=!1,t="<span";this.classes.length&&(e=!0,t+=' class="',t+=_e(Or(this.classes)),t+='"');var n="";this.italic>0&&(n+="margin-right:"+L(this.italic)+";"),n+=$c(this.style),n&&(e=!0,t+=' style="'+_e(n)+'"');var i=_e(this.text);return e?(t+=">",t+=i,t+="</span>",t):i}},Et=class{constructor(e,t){this.children=void 0,this.attributes=void 0,this.children=e||[],this.attributes=t||{}}toNode(){var e="http://www.w3.org/2000/svg",t=document.createElementNS(e,"svg");for(var n of Object.keys(this.attributes))t.setAttribute(n,this.attributes[n]);for(var i=0;i<this.children.length;i++)t.appendChild(this.children[i].toNode());return t}toMarkup(){var e='<svg xmlns="http://www.w3.org/2000/svg"';for(var t of Object.keys(this.attributes))e+=" "+t+'="'+_e(this.attributes[t])+'"';e+=">";for(var n=0;n<this.children.length;n++)e+=this.children[n].toMarkup();return e+="</svg>",e}},jt=class{constructor(e,t){this.pathName=void 0,this.alternate=void 0,this.pathName=e,this.alternate=t}toNode(){var e="http://www.w3.org/2000/svg",t=document.createElementNS(e,"path");return this.alternate?t.setAttribute("d",this.alternate):t.setAttribute("d",Km[this.pathName]),t}toMarkup(){return this.alternate?'<path d="'+_e(this.alternate)+'"/>':'<path d="'+_e(Km[this.pathName])+'"/>'}},Xi=class{constructor(e){this.attributes=void 0,this.attributes=e||{}}toNode(){var e="http://www.w3.org/2000/svg",t=document.createElementNS(e,"line");for(var n of Object.keys(this.attributes))t.setAttribute(n,this.attributes[n]);return t}toMarkup(){var e="<line";for(var t of Object.keys(this.attributes))e+=" "+t+'="'+_e(this.attributes[t])+'"';return e+="/>",e}};function Cv(r){if(r instanceof rt)return r;throw new Error("Expected symbolNode but got "+String(r)+".")}function Av(r){if(r instanceof Rr)return r;throw new Error("Expected span<HtmlDomNode> but got "+String(r)+".")}var Tv=r=>r instanceof Rr||r instanceof Kn||r instanceof Nr,qt={"AMS-Regular":{32:[0,0,0,0,.25],65:[0,.68889,0,0,.72222],66:[0,.68889,0,0,.66667],67:[0,.68889,0,0,.72222],68:[0,.68889,0,0,.72222],69:[0,.68889,0,0,.66667],70:[0,.68889,0,0,.61111],71:[0,.68889,0,0,.77778],72:[0,.68889,0,0,.77778],73:[0,.68889,0,0,.38889],74:[.16667,.68889,0,0,.5],75:[0,.68889,0,0,.77778],76:[0,.68889,0,0,.66667],77:[0,.68889,0,0,.94445],78:[0,.68889,0,0,.72222],79:[.16667,.68889,0,0,.77778],80:[0,.68889,0,0,.61111],81:[.16667,.68889,0,0,.77778],82:[0,.68889,0,0,.72222],83:[0,.68889,0,0,.55556],84:[0,.68889,0,0,.66667],85:[0,.68889,0,0,.72222],86:[0,.68889,0,0,.72222],87:[0,.68889,0,0,1],88:[0,.68889,0,0,.72222],89:[0,.68889,0,0,.72222],90:[0,.68889,0,0,.66667],107:[0,.68889,0,0,.55556],160:[0,0,0,0,.25],165:[0,.675,.025,0,.75],174:[.15559,.69224,0,0,.94666],240:[0,.68889,0,0,.55556],295:[0,.68889,0,0,.54028],710:[0,.825,0,0,2.33334],732:[0,.9,0,0,2.33334],770:[0,.825,0,0,2.33334],771:[0,.9,0,0,2.33334],989:[.08167,.58167,0,0,.77778],1008:[0,.43056,.04028,0,.66667],8245:[0,.54986,0,0,.275],8463:[0,.68889,0,0,.54028],8487:[0,.68889,0,0,.72222],8498:[0,.68889,0,0,.55556],8502:[0,.68889,0,0,.66667],8503:[0,.68889,0,0,.44445],8504:[0,.68889,0,0,.66667],8513:[0,.68889,0,0,.63889],8592:[-.03598,.46402,0,0,.5],8594:[-.03598,.46402,0,0,.5],8602:[-.13313,.36687,0,0,1],8603:[-.13313,.36687,0,0,1],8606:[.01354,.52239,0,0,1],8608:[.01354,.52239,0,0,1],8610:[.01354,.52239,0,0,1.11111],8611:[.01354,.52239,0,0,1.11111],8619:[0,.54986,0,0,1],8620:[0,.54986,0,0,1],8621:[-.13313,.37788,0,0,1.38889],8622:[-.13313,.36687,0,0,1],8624:[0,.69224,0,0,.5],8625:[0,.69224,0,0,.5],8630:[0,.43056,0,0,1],8631:[0,.43056,0,0,1],8634:[.08198,.58198,0,0,.77778],8635:[.08198,.58198,0,0,.77778],8638:[.19444,.69224,0,0,.41667],8639:[.19444,.69224,0,0,.41667],8642:[.19444,.69224,0,0,.41667],8643:[.19444,.69224,0,0,.41667],8644:[.1808,.675,0,0,1],8646:[.1808,.675,0,0,1],8647:[.1808,.675,0,0,1],8648:[.19444,.69224,0,0,.83334],8649:[.1808,.675,0,0,1],8650:[.19444,.69224,0,0,.83334],8651:[.01354,.52239,0,0,1],8652:[.01354,.52239,0,0,1],8653:[-.13313,.36687,0,0,1],8654:[-.13313,.36687,0,0,1],8655:[-.13313,.36687,0,0,1],8666:[.13667,.63667,0,0,1],8667:[.13667,.63667,0,0,1],8669:[-.13313,.37788,0,0,1],8672:[-.064,.437,0,0,1.334],8674:[-.064,.437,0,0,1.334],8705:[0,.825,0,0,.5],8708:[0,.68889,0,0,.55556],8709:[.08167,.58167,0,0,.77778],8717:[0,.43056,0,0,.42917],8722:[-.03598,.46402,0,0,.5],8724:[.08198,.69224,0,0,.77778],8726:[.08167,.58167,0,0,.77778],8733:[0,.69224,0,0,.77778],8736:[0,.69224,0,0,.72222],8737:[0,.69224,0,0,.72222],8738:[.03517,.52239,0,0,.72222],8739:[.08167,.58167,0,0,.22222],8740:[.25142,.74111,0,0,.27778],8741:[.08167,.58167,0,0,.38889],8742:[.25142,.74111,0,0,.5],8756:[0,.69224,0,0,.66667],8757:[0,.69224,0,0,.66667],8764:[-.13313,.36687,0,0,.77778],8765:[-.13313,.37788,0,0,.77778],8769:[-.13313,.36687,0,0,.77778],8770:[-.03625,.46375,0,0,.77778],8774:[.30274,.79383,0,0,.77778],8776:[-.01688,.48312,0,0,.77778],8778:[.08167,.58167,0,0,.77778],8782:[.06062,.54986,0,0,.77778],8783:[.06062,.54986,0,0,.77778],8785:[.08198,.58198,0,0,.77778],8786:[.08198,.58198,0,0,.77778],8787:[.08198,.58198,0,0,.77778],8790:[0,.69224,0,0,.77778],8791:[.22958,.72958,0,0,.77778],8796:[.08198,.91667,0,0,.77778],8806:[.25583,.75583,0,0,.77778],8807:[.25583,.75583,0,0,.77778],8808:[.25142,.75726,0,0,.77778],8809:[.25142,.75726,0,0,.77778],8812:[.25583,.75583,0,0,.5],8814:[.20576,.70576,0,0,.77778],8815:[.20576,.70576,0,0,.77778],8816:[.30274,.79383,0,0,.77778],8817:[.30274,.79383,0,0,.77778],8818:[.22958,.72958,0,0,.77778],8819:[.22958,.72958,0,0,.77778],8822:[.1808,.675,0,0,.77778],8823:[.1808,.675,0,0,.77778],8828:[.13667,.63667,0,0,.77778],8829:[.13667,.63667,0,0,.77778],8830:[.22958,.72958,0,0,.77778],8831:[.22958,.72958,0,0,.77778],8832:[.20576,.70576,0,0,.77778],8833:[.20576,.70576,0,0,.77778],8840:[.30274,.79383,0,0,.77778],8841:[.30274,.79383,0,0,.77778],8842:[.13597,.63597,0,0,.77778],8843:[.13597,.63597,0,0,.77778],8847:[.03517,.54986,0,0,.77778],8848:[.03517,.54986,0,0,.77778],8858:[.08198,.58198,0,0,.77778],8859:[.08198,.58198,0,0,.77778],8861:[.08198,.58198,0,0,.77778],8862:[0,.675,0,0,.77778],8863:[0,.675,0,0,.77778],8864:[0,.675,0,0,.77778],8865:[0,.675,0,0,.77778],8872:[0,.69224,0,0,.61111],8873:[0,.69224,0,0,.72222],8874:[0,.69224,0,0,.88889],8876:[0,.68889,0,0,.61111],8877:[0,.68889,0,0,.61111],8878:[0,.68889,0,0,.72222],8879:[0,.68889,0,0,.72222],8882:[.03517,.54986,0,0,.77778],8883:[.03517,.54986,0,0,.77778],8884:[.13667,.63667,0,0,.77778],8885:[.13667,.63667,0,0,.77778],8888:[0,.54986,0,0,1.11111],8890:[.19444,.43056,0,0,.55556],8891:[.19444,.69224,0,0,.61111],8892:[.19444,.69224,0,0,.61111],8901:[0,.54986,0,0,.27778],8903:[.08167,.58167,0,0,.77778],8905:[.08167,.58167,0,0,.77778],8906:[.08167,.58167,0,0,.77778],8907:[0,.69224,0,0,.77778],8908:[0,.69224,0,0,.77778],8909:[-.03598,.46402,0,0,.77778],8910:[0,.54986,0,0,.76042],8911:[0,.54986,0,0,.76042],8912:[.03517,.54986,0,0,.77778],8913:[.03517,.54986,0,0,.77778],8914:[0,.54986,0,0,.66667],8915:[0,.54986,0,0,.66667],8916:[0,.69224,0,0,.66667],8918:[.0391,.5391,0,0,.77778],8919:[.0391,.5391,0,0,.77778],8920:[.03517,.54986,0,0,1.33334],8921:[.03517,.54986,0,0,1.33334],8922:[.38569,.88569,0,0,.77778],8923:[.38569,.88569,0,0,.77778],8926:[.13667,.63667,0,0,.77778],8927:[.13667,.63667,0,0,.77778],8928:[.30274,.79383,0,0,.77778],8929:[.30274,.79383,0,0,.77778],8934:[.23222,.74111,0,0,.77778],8935:[.23222,.74111,0,0,.77778],8936:[.23222,.74111,0,0,.77778],8937:[.23222,.74111,0,0,.77778],8938:[.20576,.70576,0,0,.77778],8939:[.20576,.70576,0,0,.77778],8940:[.30274,.79383,0,0,.77778],8941:[.30274,.79383,0,0,.77778],8994:[.19444,.69224,0,0,.77778],8995:[.19444,.69224,0,0,.77778],9416:[.15559,.69224,0,0,.90222],9484:[0,.69224,0,0,.5],9488:[0,.69224,0,0,.5],9492:[0,.37788,0,0,.5],9496:[0,.37788,0,0,.5],9585:[.19444,.68889,0,0,.88889],9586:[.19444,.74111,0,0,.88889],9632:[0,.675,0,0,.77778],9633:[0,.675,0,0,.77778],9650:[0,.54986,0,0,.72222],9651:[0,.54986,0,0,.72222],9654:[.03517,.54986,0,0,.77778],9660:[0,.54986,0,0,.72222],9661:[0,.54986,0,0,.72222],9664:[.03517,.54986,0,0,.77778],9674:[.11111,.69224,0,0,.66667],9733:[.19444,.69224,0,0,.94445],10003:[0,.69224,0,0,.83334],10016:[0,.69224,0,0,.83334],10731:[.11111,.69224,0,0,.66667],10846:[.19444,.75583,0,0,.61111],10877:[.13667,.63667,0,0,.77778],10878:[.13667,.63667,0,0,.77778],10885:[.25583,.75583,0,0,.77778],10886:[.25583,.75583,0,0,.77778],10887:[.13597,.63597,0,0,.77778],10888:[.13597,.63597,0,0,.77778],10889:[.26167,.75726,0,0,.77778],10890:[.26167,.75726,0,0,.77778],10891:[.48256,.98256,0,0,.77778],10892:[.48256,.98256,0,0,.77778],10901:[.13667,.63667,0,0,.77778],10902:[.13667,.63667,0,0,.77778],10933:[.25142,.75726,0,0,.77778],10934:[.25142,.75726,0,0,.77778],10935:[.26167,.75726,0,0,.77778],10936:[.26167,.75726,0,0,.77778],10937:[.26167,.75726,0,0,.77778],10938:[.26167,.75726,0,0,.77778],10949:[.25583,.75583,0,0,.77778],10950:[.25583,.75583,0,0,.77778],10955:[.28481,.79383,0,0,.77778],10956:[.28481,.79383,0,0,.77778],57350:[.08167,.58167,0,0,.22222],57351:[.08167,.58167,0,0,.38889],57352:[.08167,.58167,0,0,.77778],57353:[0,.43056,.04028,0,.66667],57356:[.25142,.75726,0,0,.77778],57357:[.25142,.75726,0,0,.77778],57358:[.41951,.91951,0,0,.77778],57359:[.30274,.79383,0,0,.77778],57360:[.30274,.79383,0,0,.77778],57361:[.41951,.91951,0,0,.77778],57366:[.25142,.75726,0,0,.77778],57367:[.25142,.75726,0,0,.77778],57368:[.25142,.75726,0,0,.77778],57369:[.25142,.75726,0,0,.77778],57370:[.13597,.63597,0,0,.77778],57371:[.13597,.63597,0,0,.77778]},"Caligraphic-Regular":{32:[0,0,0,0,.25],65:[0,.68333,0,.19445,.79847],66:[0,.68333,.03041,.13889,.65681],67:[0,.68333,.05834,.13889,.52653],68:[0,.68333,.02778,.08334,.77139],69:[0,.68333,.08944,.11111,.52778],70:[0,.68333,.09931,.11111,.71875],71:[.09722,.68333,.0593,.11111,.59487],72:[0,.68333,.00965,.11111,.84452],73:[0,.68333,.07382,0,.54452],74:[.09722,.68333,.18472,.16667,.67778],75:[0,.68333,.01445,.05556,.76195],76:[0,.68333,0,.13889,.68972],77:[0,.68333,0,.13889,1.2009],78:[0,.68333,.14736,.08334,.82049],79:[0,.68333,.02778,.11111,.79611],80:[0,.68333,.08222,.08334,.69556],81:[.09722,.68333,0,.11111,.81667],82:[0,.68333,0,.08334,.8475],83:[0,.68333,.075,.13889,.60556],84:[0,.68333,.25417,0,.54464],85:[0,.68333,.09931,.08334,.62583],86:[0,.68333,.08222,0,.61278],87:[0,.68333,.08222,.08334,.98778],88:[0,.68333,.14643,.13889,.7133],89:[.09722,.68333,.08222,.08334,.66834],90:[0,.68333,.07944,.13889,.72473],160:[0,0,0,0,.25]},"Fraktur-Regular":{32:[0,0,0,0,.25],33:[0,.69141,0,0,.29574],34:[0,.69141,0,0,.21471],38:[0,.69141,0,0,.73786],39:[0,.69141,0,0,.21201],40:[.24982,.74947,0,0,.38865],41:[.24982,.74947,0,0,.38865],42:[0,.62119,0,0,.27764],43:[.08319,.58283,0,0,.75623],44:[0,.10803,0,0,.27764],45:[.08319,.58283,0,0,.75623],46:[0,.10803,0,0,.27764],47:[.24982,.74947,0,0,.50181],48:[0,.47534,0,0,.50181],49:[0,.47534,0,0,.50181],50:[0,.47534,0,0,.50181],51:[.18906,.47534,0,0,.50181],52:[.18906,.47534,0,0,.50181],53:[.18906,.47534,0,0,.50181],54:[0,.69141,0,0,.50181],55:[.18906,.47534,0,0,.50181],56:[0,.69141,0,0,.50181],57:[.18906,.47534,0,0,.50181],58:[0,.47534,0,0,.21606],59:[.12604,.47534,0,0,.21606],61:[-.13099,.36866,0,0,.75623],63:[0,.69141,0,0,.36245],65:[0,.69141,0,0,.7176],66:[0,.69141,0,0,.88397],67:[0,.69141,0,0,.61254],68:[0,.69141,0,0,.83158],69:[0,.69141,0,0,.66278],70:[.12604,.69141,0,0,.61119],71:[0,.69141,0,0,.78539],72:[.06302,.69141,0,0,.7203],73:[0,.69141,0,0,.55448],74:[.12604,.69141,0,0,.55231],75:[0,.69141,0,0,.66845],76:[0,.69141,0,0,.66602],77:[0,.69141,0,0,1.04953],78:[0,.69141,0,0,.83212],79:[0,.69141,0,0,.82699],80:[.18906,.69141,0,0,.82753],81:[.03781,.69141,0,0,.82699],82:[0,.69141,0,0,.82807],83:[0,.69141,0,0,.82861],84:[0,.69141,0,0,.66899],85:[0,.69141,0,0,.64576],86:[0,.69141,0,0,.83131],87:[0,.69141,0,0,1.04602],88:[0,.69141,0,0,.71922],89:[.18906,.69141,0,0,.83293],90:[.12604,.69141,0,0,.60201],91:[.24982,.74947,0,0,.27764],93:[.24982,.74947,0,0,.27764],94:[0,.69141,0,0,.49965],97:[0,.47534,0,0,.50046],98:[0,.69141,0,0,.51315],99:[0,.47534,0,0,.38946],100:[0,.62119,0,0,.49857],101:[0,.47534,0,0,.40053],102:[.18906,.69141,0,0,.32626],103:[.18906,.47534,0,0,.5037],104:[.18906,.69141,0,0,.52126],105:[0,.69141,0,0,.27899],106:[0,.69141,0,0,.28088],107:[0,.69141,0,0,.38946],108:[0,.69141,0,0,.27953],109:[0,.47534,0,0,.76676],110:[0,.47534,0,0,.52666],111:[0,.47534,0,0,.48885],112:[.18906,.52396,0,0,.50046],113:[.18906,.47534,0,0,.48912],114:[0,.47534,0,0,.38919],115:[0,.47534,0,0,.44266],116:[0,.62119,0,0,.33301],117:[0,.47534,0,0,.5172],118:[0,.52396,0,0,.5118],119:[0,.52396,0,0,.77351],120:[.18906,.47534,0,0,.38865],121:[.18906,.47534,0,0,.49884],122:[.18906,.47534,0,0,.39054],160:[0,0,0,0,.25],8216:[0,.69141,0,0,.21471],8217:[0,.69141,0,0,.21471],58112:[0,.62119,0,0,.49749],58113:[0,.62119,0,0,.4983],58114:[.18906,.69141,0,0,.33328],58115:[.18906,.69141,0,0,.32923],58116:[.18906,.47534,0,0,.50343],58117:[0,.69141,0,0,.33301],58118:[0,.62119,0,0,.33409],58119:[0,.47534,0,0,.50073]},"Main-Bold":{32:[0,0,0,0,.25],33:[0,.69444,0,0,.35],34:[0,.69444,0,0,.60278],35:[.19444,.69444,0,0,.95833],36:[.05556,.75,0,0,.575],37:[.05556,.75,0,0,.95833],38:[0,.69444,0,0,.89444],39:[0,.69444,0,0,.31944],40:[.25,.75,0,0,.44722],41:[.25,.75,0,0,.44722],42:[0,.75,0,0,.575],43:[.13333,.63333,0,0,.89444],44:[.19444,.15556,0,0,.31944],45:[0,.44444,0,0,.38333],46:[0,.15556,0,0,.31944],47:[.25,.75,0,0,.575],48:[0,.64444,0,0,.575],49:[0,.64444,0,0,.575],50:[0,.64444,0,0,.575],51:[0,.64444,0,0,.575],52:[0,.64444,0,0,.575],53:[0,.64444,0,0,.575],54:[0,.64444,0,0,.575],55:[0,.64444,0,0,.575],56:[0,.64444,0,0,.575],57:[0,.64444,0,0,.575],58:[0,.44444,0,0,.31944],59:[.19444,.44444,0,0,.31944],60:[.08556,.58556,0,0,.89444],61:[-.10889,.39111,0,0,.89444],62:[.08556,.58556,0,0,.89444],63:[0,.69444,0,0,.54305],64:[0,.69444,0,0,.89444],65:[0,.68611,0,0,.86944],66:[0,.68611,0,0,.81805],67:[0,.68611,0,0,.83055],68:[0,.68611,0,0,.88194],69:[0,.68611,0,0,.75555],70:[0,.68611,0,0,.72361],71:[0,.68611,0,0,.90416],72:[0,.68611,0,0,.9],73:[0,.68611,0,0,.43611],74:[0,.68611,0,0,.59444],75:[0,.68611,0,0,.90138],76:[0,.68611,0,0,.69166],77:[0,.68611,0,0,1.09166],78:[0,.68611,0,0,.9],79:[0,.68611,0,0,.86388],80:[0,.68611,0,0,.78611],81:[.19444,.68611,0,0,.86388],82:[0,.68611,0,0,.8625],83:[0,.68611,0,0,.63889],84:[0,.68611,0,0,.8],85:[0,.68611,0,0,.88472],86:[0,.68611,.01597,0,.86944],87:[0,.68611,.01597,0,1.18888],88:[0,.68611,0,0,.86944],89:[0,.68611,.02875,0,.86944],90:[0,.68611,0,0,.70277],91:[.25,.75,0,0,.31944],92:[.25,.75,0,0,.575],93:[.25,.75,0,0,.31944],94:[0,.69444,0,0,.575],95:[.31,.13444,.03194,0,.575],97:[0,.44444,0,0,.55902],98:[0,.69444,0,0,.63889],99:[0,.44444,0,0,.51111],100:[0,.69444,0,0,.63889],101:[0,.44444,0,0,.52708],102:[0,.69444,.10903,0,.35139],103:[.19444,.44444,.01597,0,.575],104:[0,.69444,0,0,.63889],105:[0,.69444,0,0,.31944],106:[.19444,.69444,0,0,.35139],107:[0,.69444,0,0,.60694],108:[0,.69444,0,0,.31944],109:[0,.44444,0,0,.95833],110:[0,.44444,0,0,.63889],111:[0,.44444,0,0,.575],112:[.19444,.44444,0,0,.63889],113:[.19444,.44444,0,0,.60694],114:[0,.44444,0,0,.47361],115:[0,.44444,0,0,.45361],116:[0,.63492,0,0,.44722],117:[0,.44444,0,0,.63889],118:[0,.44444,.01597,0,.60694],119:[0,.44444,.01597,0,.83055],120:[0,.44444,0,0,.60694],121:[.19444,.44444,.01597,0,.60694],122:[0,.44444,0,0,.51111],123:[.25,.75,0,0,.575],124:[.25,.75,0,0,.31944],125:[.25,.75,0,0,.575],126:[.35,.34444,0,0,.575],160:[0,0,0,0,.25],163:[0,.69444,0,0,.86853],168:[0,.69444,0,0,.575],172:[0,.44444,0,0,.76666],176:[0,.69444,0,0,.86944],177:[.13333,.63333,0,0,.89444],184:[.17014,0,0,0,.51111],198:[0,.68611,0,0,1.04166],215:[.13333,.63333,0,0,.89444],216:[.04861,.73472,0,0,.89444],223:[0,.69444,0,0,.59722],230:[0,.44444,0,0,.83055],247:[.13333,.63333,0,0,.89444],248:[.09722,.54167,0,0,.575],305:[0,.44444,0,0,.31944],338:[0,.68611,0,0,1.16944],339:[0,.44444,0,0,.89444],567:[.19444,.44444,0,0,.35139],710:[0,.69444,0,0,.575],711:[0,.63194,0,0,.575],713:[0,.59611,0,0,.575],714:[0,.69444,0,0,.575],715:[0,.69444,0,0,.575],728:[0,.69444,0,0,.575],729:[0,.69444,0,0,.31944],730:[0,.69444,0,0,.86944],732:[0,.69444,0,0,.575],733:[0,.69444,0,0,.575],915:[0,.68611,0,0,.69166],916:[0,.68611,0,0,.95833],920:[0,.68611,0,0,.89444],923:[0,.68611,0,0,.80555],926:[0,.68611,0,0,.76666],928:[0,.68611,0,0,.9],931:[0,.68611,0,0,.83055],933:[0,.68611,0,0,.89444],934:[0,.68611,0,0,.83055],936:[0,.68611,0,0,.89444],937:[0,.68611,0,0,.83055],8211:[0,.44444,.03194,0,.575],8212:[0,.44444,.03194,0,1.14999],8216:[0,.69444,0,0,.31944],8217:[0,.69444,0,0,.31944],8220:[0,.69444,0,0,.60278],8221:[0,.69444,0,0,.60278],8224:[.19444,.69444,0,0,.51111],8225:[.19444,.69444,0,0,.51111],8242:[0,.55556,0,0,.34444],8407:[0,.72444,.15486,0,.575],8463:[0,.69444,0,0,.66759],8465:[0,.69444,0,0,.83055],8467:[0,.69444,0,0,.47361],8472:[.19444,.44444,0,0,.74027],8476:[0,.69444,0,0,.83055],8501:[0,.69444,0,0,.70277],8592:[-.10889,.39111,0,0,1.14999],8593:[.19444,.69444,0,0,.575],8594:[-.10889,.39111,0,0,1.14999],8595:[.19444,.69444,0,0,.575],8596:[-.10889,.39111,0,0,1.14999],8597:[.25,.75,0,0,.575],8598:[.19444,.69444,0,0,1.14999],8599:[.19444,.69444,0,0,1.14999],8600:[.19444,.69444,0,0,1.14999],8601:[.19444,.69444,0,0,1.14999],8636:[-.10889,.39111,0,0,1.14999],8637:[-.10889,.39111,0,0,1.14999],8640:[-.10889,.39111,0,0,1.14999],8641:[-.10889,.39111,0,0,1.14999],8656:[-.10889,.39111,0,0,1.14999],8657:[.19444,.69444,0,0,.70277],8658:[-.10889,.39111,0,0,1.14999],8659:[.19444,.69444,0,0,.70277],8660:[-.10889,.39111,0,0,1.14999],8661:[.25,.75,0,0,.70277],8704:[0,.69444,0,0,.63889],8706:[0,.69444,.06389,0,.62847],8707:[0,.69444,0,0,.63889],8709:[.05556,.75,0,0,.575],8711:[0,.68611,0,0,.95833],8712:[.08556,.58556,0,0,.76666],8715:[.08556,.58556,0,0,.76666],8722:[.13333,.63333,0,0,.89444],8723:[.13333,.63333,0,0,.89444],8725:[.25,.75,0,0,.575],8726:[.25,.75,0,0,.575],8727:[-.02778,.47222,0,0,.575],8728:[-.02639,.47361,0,0,.575],8729:[-.02639,.47361,0,0,.575],8730:[.18,.82,0,0,.95833],8733:[0,.44444,0,0,.89444],8734:[0,.44444,0,0,1.14999],8736:[0,.69224,0,0,.72222],8739:[.25,.75,0,0,.31944],8741:[.25,.75,0,0,.575],8743:[0,.55556,0,0,.76666],8744:[0,.55556,0,0,.76666],8745:[0,.55556,0,0,.76666],8746:[0,.55556,0,0,.76666],8747:[.19444,.69444,.12778,0,.56875],8764:[-.10889,.39111,0,0,.89444],8768:[.19444,.69444,0,0,.31944],8771:[.00222,.50222,0,0,.89444],8773:[.027,.638,0,0,.894],8776:[.02444,.52444,0,0,.89444],8781:[.00222,.50222,0,0,.89444],8801:[.00222,.50222,0,0,.89444],8804:[.19667,.69667,0,0,.89444],8805:[.19667,.69667,0,0,.89444],8810:[.08556,.58556,0,0,1.14999],8811:[.08556,.58556,0,0,1.14999],8826:[.08556,.58556,0,0,.89444],8827:[.08556,.58556,0,0,.89444],8834:[.08556,.58556,0,0,.89444],8835:[.08556,.58556,0,0,.89444],8838:[.19667,.69667,0,0,.89444],8839:[.19667,.69667,0,0,.89444],8846:[0,.55556,0,0,.76666],8849:[.19667,.69667,0,0,.89444],8850:[.19667,.69667,0,0,.89444],8851:[0,.55556,0,0,.76666],8852:[0,.55556,0,0,.76666],8853:[.13333,.63333,0,0,.89444],8854:[.13333,.63333,0,0,.89444],8855:[.13333,.63333,0,0,.89444],8856:[.13333,.63333,0,0,.89444],8857:[.13333,.63333,0,0,.89444],8866:[0,.69444,0,0,.70277],8867:[0,.69444,0,0,.70277],8868:[0,.69444,0,0,.89444],8869:[0,.69444,0,0,.89444],8900:[-.02639,.47361,0,0,.575],8901:[-.02639,.47361,0,0,.31944],8902:[-.02778,.47222,0,0,.575],8968:[.25,.75,0,0,.51111],8969:[.25,.75,0,0,.51111],8970:[.25,.75,0,0,.51111],8971:[.25,.75,0,0,.51111],8994:[-.13889,.36111,0,0,1.14999],8995:[-.13889,.36111,0,0,1.14999],9651:[.19444,.69444,0,0,1.02222],9657:[-.02778,.47222,0,0,.575],9661:[.19444,.69444,0,0,1.02222],9667:[-.02778,.47222,0,0,.575],9711:[.19444,.69444,0,0,1.14999],9824:[.12963,.69444,0,0,.89444],9825:[.12963,.69444,0,0,.89444],9826:[.12963,.69444,0,0,.89444],9827:[.12963,.69444,0,0,.89444],9837:[0,.75,0,0,.44722],9838:[.19444,.69444,0,0,.44722],9839:[.19444,.69444,0,0,.44722],10216:[.25,.75,0,0,.44722],10217:[.25,.75,0,0,.44722],10815:[0,.68611,0,0,.9],10927:[.19667,.69667,0,0,.89444],10928:[.19667,.69667,0,0,.89444],57376:[.19444,.69444,0,0,0]},"Main-BoldItalic":{32:[0,0,0,0,.25],33:[0,.69444,.11417,0,.38611],34:[0,.69444,.07939,0,.62055],35:[.19444,.69444,.06833,0,.94444],37:[.05556,.75,.12861,0,.94444],38:[0,.69444,.08528,0,.88555],39:[0,.69444,.12945,0,.35555],40:[.25,.75,.15806,0,.47333],41:[.25,.75,.03306,0,.47333],42:[0,.75,.14333,0,.59111],43:[.10333,.60333,.03306,0,.88555],44:[.19444,.14722,0,0,.35555],45:[0,.44444,.02611,0,.41444],46:[0,.14722,0,0,.35555],47:[.25,.75,.15806,0,.59111],48:[0,.64444,.13167,0,.59111],49:[0,.64444,.13167,0,.59111],50:[0,.64444,.13167,0,.59111],51:[0,.64444,.13167,0,.59111],52:[.19444,.64444,.13167,0,.59111],53:[0,.64444,.13167,0,.59111],54:[0,.64444,.13167,0,.59111],55:[.19444,.64444,.13167,0,.59111],56:[0,.64444,.13167,0,.59111],57:[0,.64444,.13167,0,.59111],58:[0,.44444,.06695,0,.35555],59:[.19444,.44444,.06695,0,.35555],61:[-.10889,.39111,.06833,0,.88555],63:[0,.69444,.11472,0,.59111],64:[0,.69444,.09208,0,.88555],65:[0,.68611,0,0,.86555],66:[0,.68611,.0992,0,.81666],67:[0,.68611,.14208,0,.82666],68:[0,.68611,.09062,0,.87555],69:[0,.68611,.11431,0,.75666],70:[0,.68611,.12903,0,.72722],71:[0,.68611,.07347,0,.89527],72:[0,.68611,.17208,0,.8961],73:[0,.68611,.15681,0,.47166],74:[0,.68611,.145,0,.61055],75:[0,.68611,.14208,0,.89499],76:[0,.68611,0,0,.69777],77:[0,.68611,.17208,0,1.07277],78:[0,.68611,.17208,0,.8961],79:[0,.68611,.09062,0,.85499],80:[0,.68611,.0992,0,.78721],81:[.19444,.68611,.09062,0,.85499],82:[0,.68611,.02559,0,.85944],83:[0,.68611,.11264,0,.64999],84:[0,.68611,.12903,0,.7961],85:[0,.68611,.17208,0,.88083],86:[0,.68611,.18625,0,.86555],87:[0,.68611,.18625,0,1.15999],88:[0,.68611,.15681,0,.86555],89:[0,.68611,.19803,0,.86555],90:[0,.68611,.14208,0,.70888],91:[.25,.75,.1875,0,.35611],93:[.25,.75,.09972,0,.35611],94:[0,.69444,.06709,0,.59111],95:[.31,.13444,.09811,0,.59111],97:[0,.44444,.09426,0,.59111],98:[0,.69444,.07861,0,.53222],99:[0,.44444,.05222,0,.53222],100:[0,.69444,.10861,0,.59111],101:[0,.44444,.085,0,.53222],102:[.19444,.69444,.21778,0,.4],103:[.19444,.44444,.105,0,.53222],104:[0,.69444,.09426,0,.59111],105:[0,.69326,.11387,0,.35555],106:[.19444,.69326,.1672,0,.35555],107:[0,.69444,.11111,0,.53222],108:[0,.69444,.10861,0,.29666],109:[0,.44444,.09426,0,.94444],110:[0,.44444,.09426,0,.64999],111:[0,.44444,.07861,0,.59111],112:[.19444,.44444,.07861,0,.59111],113:[.19444,.44444,.105,0,.53222],114:[0,.44444,.11111,0,.50167],115:[0,.44444,.08167,0,.48694],116:[0,.63492,.09639,0,.385],117:[0,.44444,.09426,0,.62055],118:[0,.44444,.11111,0,.53222],119:[0,.44444,.11111,0,.76777],120:[0,.44444,.12583,0,.56055],121:[.19444,.44444,.105,0,.56166],122:[0,.44444,.13889,0,.49055],126:[.35,.34444,.11472,0,.59111],160:[0,0,0,0,.25],168:[0,.69444,.11473,0,.59111],176:[0,.69444,0,0,.94888],184:[.17014,0,0,0,.53222],198:[0,.68611,.11431,0,1.02277],216:[.04861,.73472,.09062,0,.88555],223:[.19444,.69444,.09736,0,.665],230:[0,.44444,.085,0,.82666],248:[.09722,.54167,.09458,0,.59111],305:[0,.44444,.09426,0,.35555],338:[0,.68611,.11431,0,1.14054],339:[0,.44444,.085,0,.82666],567:[.19444,.44444,.04611,0,.385],710:[0,.69444,.06709,0,.59111],711:[0,.63194,.08271,0,.59111],713:[0,.59444,.10444,0,.59111],714:[0,.69444,.08528,0,.59111],715:[0,.69444,0,0,.59111],728:[0,.69444,.10333,0,.59111],729:[0,.69444,.12945,0,.35555],730:[0,.69444,0,0,.94888],732:[0,.69444,.11472,0,.59111],733:[0,.69444,.11472,0,.59111],915:[0,.68611,.12903,0,.69777],916:[0,.68611,0,0,.94444],920:[0,.68611,.09062,0,.88555],923:[0,.68611,0,0,.80666],926:[0,.68611,.15092,0,.76777],928:[0,.68611,.17208,0,.8961],931:[0,.68611,.11431,0,.82666],933:[0,.68611,.10778,0,.88555],934:[0,.68611,.05632,0,.82666],936:[0,.68611,.10778,0,.88555],937:[0,.68611,.0992,0,.82666],8211:[0,.44444,.09811,0,.59111],8212:[0,.44444,.09811,0,1.18221],8216:[0,.69444,.12945,0,.35555],8217:[0,.69444,.12945,0,.35555],8220:[0,.69444,.16772,0,.62055],8221:[0,.69444,.07939,0,.62055]},"Main-Italic":{32:[0,0,0,0,.25],33:[0,.69444,.12417,0,.30667],34:[0,.69444,.06961,0,.51444],35:[.19444,.69444,.06616,0,.81777],37:[.05556,.75,.13639,0,.81777],38:[0,.69444,.09694,0,.76666],39:[0,.69444,.12417,0,.30667],40:[.25,.75,.16194,0,.40889],41:[.25,.75,.03694,0,.40889],42:[0,.75,.14917,0,.51111],43:[.05667,.56167,.03694,0,.76666],44:[.19444,.10556,0,0,.30667],45:[0,.43056,.02826,0,.35778],46:[0,.10556,0,0,.30667],47:[.25,.75,.16194,0,.51111],48:[0,.64444,.13556,0,.51111],49:[0,.64444,.13556,0,.51111],50:[0,.64444,.13556,0,.51111],51:[0,.64444,.13556,0,.51111],52:[.19444,.64444,.13556,0,.51111],53:[0,.64444,.13556,0,.51111],54:[0,.64444,.13556,0,.51111],55:[.19444,.64444,.13556,0,.51111],56:[0,.64444,.13556,0,.51111],57:[0,.64444,.13556,0,.51111],58:[0,.43056,.0582,0,.30667],59:[.19444,.43056,.0582,0,.30667],61:[-.13313,.36687,.06616,0,.76666],63:[0,.69444,.1225,0,.51111],64:[0,.69444,.09597,0,.76666],65:[0,.68333,0,0,.74333],66:[0,.68333,.10257,0,.70389],67:[0,.68333,.14528,0,.71555],68:[0,.68333,.09403,0,.755],69:[0,.68333,.12028,0,.67833],70:[0,.68333,.13305,0,.65277],71:[0,.68333,.08722,0,.77361],72:[0,.68333,.16389,0,.74333],73:[0,.68333,.15806,0,.38555],74:[0,.68333,.14028,0,.525],75:[0,.68333,.14528,0,.76888],76:[0,.68333,0,0,.62722],77:[0,.68333,.16389,0,.89666],78:[0,.68333,.16389,0,.74333],79:[0,.68333,.09403,0,.76666],80:[0,.68333,.10257,0,.67833],81:[.19444,.68333,.09403,0,.76666],82:[0,.68333,.03868,0,.72944],83:[0,.68333,.11972,0,.56222],84:[0,.68333,.13305,0,.71555],85:[0,.68333,.16389,0,.74333],86:[0,.68333,.18361,0,.74333],87:[0,.68333,.18361,0,.99888],88:[0,.68333,.15806,0,.74333],89:[0,.68333,.19383,0,.74333],90:[0,.68333,.14528,0,.61333],91:[.25,.75,.1875,0,.30667],93:[.25,.75,.10528,0,.30667],94:[0,.69444,.06646,0,.51111],95:[.31,.12056,.09208,0,.51111],97:[0,.43056,.07671,0,.51111],98:[0,.69444,.06312,0,.46],99:[0,.43056,.05653,0,.46],100:[0,.69444,.10333,0,.51111],101:[0,.43056,.07514,0,.46],102:[.19444,.69444,.21194,0,.30667],103:[.19444,.43056,.08847,0,.46],104:[0,.69444,.07671,0,.51111],105:[0,.65536,.1019,0,.30667],106:[.19444,.65536,.14467,0,.30667],107:[0,.69444,.10764,0,.46],108:[0,.69444,.10333,0,.25555],109:[0,.43056,.07671,0,.81777],110:[0,.43056,.07671,0,.56222],111:[0,.43056,.06312,0,.51111],112:[.19444,.43056,.06312,0,.51111],113:[.19444,.43056,.08847,0,.46],114:[0,.43056,.10764,0,.42166],115:[0,.43056,.08208,0,.40889],116:[0,.61508,.09486,0,.33222],117:[0,.43056,.07671,0,.53666],118:[0,.43056,.10764,0,.46],119:[0,.43056,.10764,0,.66444],120:[0,.43056,.12042,0,.46389],121:[.19444,.43056,.08847,0,.48555],122:[0,.43056,.12292,0,.40889],126:[.35,.31786,.11585,0,.51111],160:[0,0,0,0,.25],168:[0,.66786,.10474,0,.51111],176:[0,.69444,0,0,.83129],184:[.17014,0,0,0,.46],198:[0,.68333,.12028,0,.88277],216:[.04861,.73194,.09403,0,.76666],223:[.19444,.69444,.10514,0,.53666],230:[0,.43056,.07514,0,.71555],248:[.09722,.52778,.09194,0,.51111],338:[0,.68333,.12028,0,.98499],339:[0,.43056,.07514,0,.71555],710:[0,.69444,.06646,0,.51111],711:[0,.62847,.08295,0,.51111],713:[0,.56167,.10333,0,.51111],714:[0,.69444,.09694,0,.51111],715:[0,.69444,0,0,.51111],728:[0,.69444,.10806,0,.51111],729:[0,.66786,.11752,0,.30667],730:[0,.69444,0,0,.83129],732:[0,.66786,.11585,0,.51111],733:[0,.69444,.1225,0,.51111],915:[0,.68333,.13305,0,.62722],916:[0,.68333,0,0,.81777],920:[0,.68333,.09403,0,.76666],923:[0,.68333,0,0,.69222],926:[0,.68333,.15294,0,.66444],928:[0,.68333,.16389,0,.74333],931:[0,.68333,.12028,0,.71555],933:[0,.68333,.11111,0,.76666],934:[0,.68333,.05986,0,.71555],936:[0,.68333,.11111,0,.76666],937:[0,.68333,.10257,0,.71555],8211:[0,.43056,.09208,0,.51111],8212:[0,.43056,.09208,0,1.02222],8216:[0,.69444,.12417,0,.30667],8217:[0,.69444,.12417,0,.30667],8220:[0,.69444,.1685,0,.51444],8221:[0,.69444,.06961,0,.51444],8463:[0,.68889,0,0,.54028]},"Main-Regular":{32:[0,0,0,0,.25],33:[0,.69444,0,0,.27778],34:[0,.69444,0,0,.5],35:[.19444,.69444,0,0,.83334],36:[.05556,.75,0,0,.5],37:[.05556,.75,0,0,.83334],38:[0,.69444,0,0,.77778],39:[0,.69444,0,0,.27778],40:[.25,.75,0,0,.38889],41:[.25,.75,0,0,.38889],42:[0,.75,0,0,.5],43:[.08333,.58333,0,0,.77778],44:[.19444,.10556,0,0,.27778],45:[0,.43056,0,0,.33333],46:[0,.10556,0,0,.27778],47:[.25,.75,0,0,.5],48:[0,.64444,0,0,.5],49:[0,.64444,0,0,.5],50:[0,.64444,0,0,.5],51:[0,.64444,0,0,.5],52:[0,.64444,0,0,.5],53:[0,.64444,0,0,.5],54:[0,.64444,0,0,.5],55:[0,.64444,0,0,.5],56:[0,.64444,0,0,.5],57:[0,.64444,0,0,.5],58:[0,.43056,0,0,.27778],59:[.19444,.43056,0,0,.27778],60:[.0391,.5391,0,0,.77778],61:[-.13313,.36687,0,0,.77778],62:[.0391,.5391,0,0,.77778],63:[0,.69444,0,0,.47222],64:[0,.69444,0,0,.77778],65:[0,.68333,0,0,.75],66:[0,.68333,0,0,.70834],67:[0,.68333,0,0,.72222],68:[0,.68333,0,0,.76389],69:[0,.68333,0,0,.68056],70:[0,.68333,0,0,.65278],71:[0,.68333,0,0,.78472],72:[0,.68333,0,0,.75],73:[0,.68333,0,0,.36111],74:[0,.68333,0,0,.51389],75:[0,.68333,0,0,.77778],76:[0,.68333,0,0,.625],77:[0,.68333,0,0,.91667],78:[0,.68333,0,0,.75],79:[0,.68333,0,0,.77778],80:[0,.68333,0,0,.68056],81:[.19444,.68333,0,0,.77778],82:[0,.68333,0,0,.73611],83:[0,.68333,0,0,.55556],84:[0,.68333,0,0,.72222],85:[0,.68333,0,0,.75],86:[0,.68333,.01389,0,.75],87:[0,.68333,.01389,0,1.02778],88:[0,.68333,0,0,.75],89:[0,.68333,.025,0,.75],90:[0,.68333,0,0,.61111],91:[.25,.75,0,0,.27778],92:[.25,.75,0,0,.5],93:[.25,.75,0,0,.27778],94:[0,.69444,0,0,.5],95:[.31,.12056,.02778,0,.5],97:[0,.43056,0,0,.5],98:[0,.69444,0,0,.55556],99:[0,.43056,0,0,.44445],100:[0,.69444,0,0,.55556],101:[0,.43056,0,0,.44445],102:[0,.69444,.07778,0,.30556],103:[.19444,.43056,.01389,0,.5],104:[0,.69444,0,0,.55556],105:[0,.66786,0,0,.27778],106:[.19444,.66786,0,0,.30556],107:[0,.69444,0,0,.52778],108:[0,.69444,0,0,.27778],109:[0,.43056,0,0,.83334],110:[0,.43056,0,0,.55556],111:[0,.43056,0,0,.5],112:[.19444,.43056,0,0,.55556],113:[.19444,.43056,0,0,.52778],114:[0,.43056,0,0,.39167],115:[0,.43056,0,0,.39445],116:[0,.61508,0,0,.38889],117:[0,.43056,0,0,.55556],118:[0,.43056,.01389,0,.52778],119:[0,.43056,.01389,0,.72222],120:[0,.43056,0,0,.52778],121:[.19444,.43056,.01389,0,.52778],122:[0,.43056,0,0,.44445],123:[.25,.75,0,0,.5],124:[.25,.75,0,0,.27778],125:[.25,.75,0,0,.5],126:[.35,.31786,0,0,.5],160:[0,0,0,0,.25],163:[0,.69444,0,0,.76909],167:[.19444,.69444,0,0,.44445],168:[0,.66786,0,0,.5],172:[0,.43056,0,0,.66667],176:[0,.69444,0,0,.75],177:[.08333,.58333,0,0,.77778],182:[.19444,.69444,0,0,.61111],184:[.17014,0,0,0,.44445],198:[0,.68333,0,0,.90278],215:[.08333,.58333,0,0,.77778],216:[.04861,.73194,0,0,.77778],223:[0,.69444,0,0,.5],230:[0,.43056,0,0,.72222],247:[.08333,.58333,0,0,.77778],248:[.09722,.52778,0,0,.5],305:[0,.43056,0,0,.27778],338:[0,.68333,0,0,1.01389],339:[0,.43056,0,0,.77778],567:[.19444,.43056,0,0,.30556],710:[0,.69444,0,0,.5],711:[0,.62847,0,0,.5],713:[0,.56778,0,0,.5],714:[0,.69444,0,0,.5],715:[0,.69444,0,0,.5],728:[0,.69444,0,0,.5],729:[0,.66786,0,0,.27778],730:[0,.69444,0,0,.75],732:[0,.66786,0,0,.5],733:[0,.69444,0,0,.5],915:[0,.68333,0,0,.625],916:[0,.68333,0,0,.83334],920:[0,.68333,0,0,.77778],923:[0,.68333,0,0,.69445],926:[0,.68333,0,0,.66667],928:[0,.68333,0,0,.75],931:[0,.68333,0,0,.72222],933:[0,.68333,0,0,.77778],934:[0,.68333,0,0,.72222],936:[0,.68333,0,0,.77778],937:[0,.68333,0,0,.72222],8211:[0,.43056,.02778,0,.5],8212:[0,.43056,.02778,0,1],8216:[0,.69444,0,0,.27778],8217:[0,.69444,0,0,.27778],8220:[0,.69444,0,0,.5],8221:[0,.69444,0,0,.5],8224:[.19444,.69444,0,0,.44445],8225:[.19444,.69444,0,0,.44445],8230:[0,.123,0,0,1.172],8242:[0,.55556,0,0,.275],8407:[0,.71444,.15382,0,.5],8463:[0,.68889,0,0,.54028],8465:[0,.69444,0,0,.72222],8467:[0,.69444,0,.11111,.41667],8472:[.19444,.43056,0,.11111,.63646],8476:[0,.69444,0,0,.72222],8501:[0,.69444,0,0,.61111],8592:[-.13313,.36687,0,0,1],8593:[.19444,.69444,0,0,.5],8594:[-.13313,.36687,0,0,1],8595:[.19444,.69444,0,0,.5],8596:[-.13313,.36687,0,0,1],8597:[.25,.75,0,0,.5],8598:[.19444,.69444,0,0,1],8599:[.19444,.69444,0,0,1],8600:[.19444,.69444,0,0,1],8601:[.19444,.69444,0,0,1],8614:[.011,.511,0,0,1],8617:[.011,.511,0,0,1.126],8618:[.011,.511,0,0,1.126],8636:[-.13313,.36687,0,0,1],8637:[-.13313,.36687,0,0,1],8640:[-.13313,.36687,0,0,1],8641:[-.13313,.36687,0,0,1],8652:[.011,.671,0,0,1],8656:[-.13313,.36687,0,0,1],8657:[.19444,.69444,0,0,.61111],8658:[-.13313,.36687,0,0,1],8659:[.19444,.69444,0,0,.61111],8660:[-.13313,.36687,0,0,1],8661:[.25,.75,0,0,.61111],8704:[0,.69444,0,0,.55556],8706:[0,.69444,.05556,.08334,.5309],8707:[0,.69444,0,0,.55556],8709:[.05556,.75,0,0,.5],8711:[0,.68333,0,0,.83334],8712:[.0391,.5391,0,0,.66667],8715:[.0391,.5391,0,0,.66667],8722:[.08333,.58333,0,0,.77778],8723:[.08333,.58333,0,0,.77778],8725:[.25,.75,0,0,.5],8726:[.25,.75,0,0,.5],8727:[-.03472,.46528,0,0,.5],8728:[-.05555,.44445,0,0,.5],8729:[-.05555,.44445,0,0,.5],8730:[.2,.8,0,0,.83334],8733:[0,.43056,0,0,.77778],8734:[0,.43056,0,0,1],8736:[0,.69224,0,0,.72222],8739:[.25,.75,0,0,.27778],8741:[.25,.75,0,0,.5],8743:[0,.55556,0,0,.66667],8744:[0,.55556,0,0,.66667],8745:[0,.55556,0,0,.66667],8746:[0,.55556,0,0,.66667],8747:[.19444,.69444,.11111,0,.41667],8764:[-.13313,.36687,0,0,.77778],8768:[.19444,.69444,0,0,.27778],8771:[-.03625,.46375,0,0,.77778],8773:[-.022,.589,0,0,.778],8776:[-.01688,.48312,0,0,.77778],8781:[-.03625,.46375,0,0,.77778],8784:[-.133,.673,0,0,.778],8801:[-.03625,.46375,0,0,.77778],8804:[.13597,.63597,0,0,.77778],8805:[.13597,.63597,0,0,.77778],8810:[.0391,.5391,0,0,1],8811:[.0391,.5391,0,0,1],8826:[.0391,.5391,0,0,.77778],8827:[.0391,.5391,0,0,.77778],8834:[.0391,.5391,0,0,.77778],8835:[.0391,.5391,0,0,.77778],8838:[.13597,.63597,0,0,.77778],8839:[.13597,.63597,0,0,.77778],8846:[0,.55556,0,0,.66667],8849:[.13597,.63597,0,0,.77778],8850:[.13597,.63597,0,0,.77778],8851:[0,.55556,0,0,.66667],8852:[0,.55556,0,0,.66667],8853:[.08333,.58333,0,0,.77778],8854:[.08333,.58333,0,0,.77778],8855:[.08333,.58333,0,0,.77778],8856:[.08333,.58333,0,0,.77778],8857:[.08333,.58333,0,0,.77778],8866:[0,.69444,0,0,.61111],8867:[0,.69444,0,0,.61111],8868:[0,.69444,0,0,.77778],8869:[0,.69444,0,0,.77778],8872:[.249,.75,0,0,.867],8900:[-.05555,.44445,0,0,.5],8901:[-.05555,.44445,0,0,.27778],8902:[-.03472,.46528,0,0,.5],8904:[.005,.505,0,0,.9],8942:[.03,.903,0,0,.278],8943:[-.19,.313,0,0,1.172],8945:[-.1,.823,0,0,1.282],8968:[.25,.75,0,0,.44445],8969:[.25,.75,0,0,.44445],8970:[.25,.75,0,0,.44445],8971:[.25,.75,0,0,.44445],8994:[-.14236,.35764,0,0,1],8995:[-.14236,.35764,0,0,1],9136:[.244,.744,0,0,.412],9137:[.244,.745,0,0,.412],9651:[.19444,.69444,0,0,.88889],9657:[-.03472,.46528,0,0,.5],9661:[.19444,.69444,0,0,.88889],9667:[-.03472,.46528,0,0,.5],9711:[.19444,.69444,0,0,1],9824:[.12963,.69444,0,0,.77778],9825:[.12963,.69444,0,0,.77778],9826:[.12963,.69444,0,0,.77778],9827:[.12963,.69444,0,0,.77778],9837:[0,.75,0,0,.38889],9838:[.19444,.69444,0,0,.38889],9839:[.19444,.69444,0,0,.38889],10216:[.25,.75,0,0,.38889],10217:[.25,.75,0,0,.38889],10222:[.244,.744,0,0,.412],10223:[.244,.745,0,0,.412],10229:[.011,.511,0,0,1.609],10230:[.011,.511,0,0,1.638],10231:[.011,.511,0,0,1.859],10232:[.024,.525,0,0,1.609],10233:[.024,.525,0,0,1.638],10234:[.024,.525,0,0,1.858],10236:[.011,.511,0,0,1.638],10815:[0,.68333,0,0,.75],10927:[.13597,.63597,0,0,.77778],10928:[.13597,.63597,0,0,.77778],57376:[.19444,.69444,0,0,0]},"Math-BoldItalic":{32:[0,0,0,0,.25],48:[0,.44444,0,0,.575],49:[0,.44444,0,0,.575],50:[0,.44444,0,0,.575],51:[.19444,.44444,0,0,.575],52:[.19444,.44444,0,0,.575],53:[.19444,.44444,0,0,.575],54:[0,.64444,0,0,.575],55:[.19444,.44444,0,0,.575],56:[0,.64444,0,0,.575],57:[.19444,.44444,0,0,.575],65:[0,.68611,0,0,.86944],66:[0,.68611,.04835,0,.8664],67:[0,.68611,.06979,0,.81694],68:[0,.68611,.03194,0,.93812],69:[0,.68611,.05451,0,.81007],70:[0,.68611,.15972,0,.68889],71:[0,.68611,0,0,.88673],72:[0,.68611,.08229,0,.98229],73:[0,.68611,.07778,0,.51111],74:[0,.68611,.10069,0,.63125],75:[0,.68611,.06979,0,.97118],76:[0,.68611,0,0,.75555],77:[0,.68611,.11424,0,1.14201],78:[0,.68611,.11424,0,.95034],79:[0,.68611,.03194,0,.83666],80:[0,.68611,.15972,0,.72309],81:[.19444,.68611,0,0,.86861],82:[0,.68611,.00421,0,.87235],83:[0,.68611,.05382,0,.69271],84:[0,.68611,.15972,0,.63663],85:[0,.68611,.11424,0,.80027],86:[0,.68611,.25555,0,.67778],87:[0,.68611,.15972,0,1.09305],88:[0,.68611,.07778,0,.94722],89:[0,.68611,.25555,0,.67458],90:[0,.68611,.06979,0,.77257],97:[0,.44444,0,0,.63287],98:[0,.69444,0,0,.52083],99:[0,.44444,0,0,.51342],100:[0,.69444,0,0,.60972],101:[0,.44444,0,0,.55361],102:[.19444,.69444,.11042,0,.56806],103:[.19444,.44444,.03704,0,.5449],104:[0,.69444,0,0,.66759],105:[0,.69326,0,0,.4048],106:[.19444,.69326,.0622,0,.47083],107:[0,.69444,.01852,0,.6037],108:[0,.69444,.0088,0,.34815],109:[0,.44444,0,0,1.0324],110:[0,.44444,0,0,.71296],111:[0,.44444,0,0,.58472],112:[.19444,.44444,0,0,.60092],113:[.19444,.44444,.03704,0,.54213],114:[0,.44444,.03194,0,.5287],115:[0,.44444,0,0,.53125],116:[0,.63492,0,0,.41528],117:[0,.44444,0,0,.68102],118:[0,.44444,.03704,0,.56666],119:[0,.44444,.02778,0,.83148],120:[0,.44444,0,0,.65903],121:[.19444,.44444,.03704,0,.59028],122:[0,.44444,.04213,0,.55509],160:[0,0,0,0,.25],915:[0,.68611,.15972,0,.65694],916:[0,.68611,0,0,.95833],920:[0,.68611,.03194,0,.86722],923:[0,.68611,0,0,.80555],926:[0,.68611,.07458,0,.84125],928:[0,.68611,.08229,0,.98229],931:[0,.68611,.05451,0,.88507],933:[0,.68611,.15972,0,.67083],934:[0,.68611,0,0,.76666],936:[0,.68611,.11653,0,.71402],937:[0,.68611,.04835,0,.8789],945:[0,.44444,0,0,.76064],946:[.19444,.69444,.03403,0,.65972],947:[.19444,.44444,.06389,0,.59003],948:[0,.69444,.03819,0,.52222],949:[0,.44444,0,0,.52882],950:[.19444,.69444,.06215,0,.50833],951:[.19444,.44444,.03704,0,.6],952:[0,.69444,.03194,0,.5618],953:[0,.44444,0,0,.41204],954:[0,.44444,0,0,.66759],955:[0,.69444,0,0,.67083],956:[.19444,.44444,0,0,.70787],957:[0,.44444,.06898,0,.57685],958:[.19444,.69444,.03021,0,.50833],959:[0,.44444,0,0,.58472],960:[0,.44444,.03704,0,.68241],961:[.19444,.44444,0,0,.6118],962:[.09722,.44444,.07917,0,.42361],963:[0,.44444,.03704,0,.68588],964:[0,.44444,.13472,0,.52083],965:[0,.44444,.03704,0,.63055],966:[.19444,.44444,0,0,.74722],967:[.19444,.44444,0,0,.71805],968:[.19444,.69444,.03704,0,.75833],969:[0,.44444,.03704,0,.71782],977:[0,.69444,0,0,.69155],981:[.19444,.69444,0,0,.7125],982:[0,.44444,.03194,0,.975],1009:[.19444,.44444,0,0,.6118],1013:[0,.44444,0,0,.48333],57649:[0,.44444,0,0,.39352],57911:[.19444,.44444,0,0,.43889]},"Math-Italic":{32:[0,0,0,0,.25],48:[0,.43056,0,0,.5],49:[0,.43056,0,0,.5],50:[0,.43056,0,0,.5],51:[.19444,.43056,0,0,.5],52:[.19444,.43056,0,0,.5],53:[.19444,.43056,0,0,.5],54:[0,.64444,0,0,.5],55:[.19444,.43056,0,0,.5],56:[0,.64444,0,0,.5],57:[.19444,.43056,0,0,.5],65:[0,.68333,0,.13889,.75],66:[0,.68333,.05017,.08334,.75851],67:[0,.68333,.07153,.08334,.71472],68:[0,.68333,.02778,.05556,.82792],69:[0,.68333,.05764,.08334,.7382],70:[0,.68333,.13889,.08334,.64306],71:[0,.68333,0,.08334,.78625],72:[0,.68333,.08125,.05556,.83125],73:[0,.68333,.07847,.11111,.43958],74:[0,.68333,.09618,.16667,.55451],75:[0,.68333,.07153,.05556,.84931],76:[0,.68333,0,.02778,.68056],77:[0,.68333,.10903,.08334,.97014],78:[0,.68333,.10903,.08334,.80347],79:[0,.68333,.02778,.08334,.76278],80:[0,.68333,.13889,.08334,.64201],81:[.19444,.68333,0,.08334,.79056],82:[0,.68333,.00773,.08334,.75929],83:[0,.68333,.05764,.08334,.6132],84:[0,.68333,.13889,.08334,.58438],85:[0,.68333,.10903,.02778,.68278],86:[0,.68333,.22222,0,.58333],87:[0,.68333,.13889,0,.94445],88:[0,.68333,.07847,.08334,.82847],89:[0,.68333,.22222,0,.58056],90:[0,.68333,.07153,.08334,.68264],97:[0,.43056,0,0,.52859],98:[0,.69444,0,0,.42917],99:[0,.43056,0,.05556,.43276],100:[0,.69444,0,.16667,.52049],101:[0,.43056,0,.05556,.46563],102:[.19444,.69444,.10764,.16667,.48959],103:[.19444,.43056,.03588,.02778,.47697],104:[0,.69444,0,0,.57616],105:[0,.65952,0,0,.34451],106:[.19444,.65952,.05724,0,.41181],107:[0,.69444,.03148,0,.5206],108:[0,.69444,.01968,.08334,.29838],109:[0,.43056,0,0,.87801],110:[0,.43056,0,0,.60023],111:[0,.43056,0,.05556,.48472],112:[.19444,.43056,0,.08334,.50313],113:[.19444,.43056,.03588,.08334,.44641],114:[0,.43056,.02778,.05556,.45116],115:[0,.43056,0,.05556,.46875],116:[0,.61508,0,.08334,.36111],117:[0,.43056,0,.02778,.57246],118:[0,.43056,.03588,.02778,.48472],119:[0,.43056,.02691,.08334,.71592],120:[0,.43056,0,.02778,.57153],121:[.19444,.43056,.03588,.05556,.49028],122:[0,.43056,.04398,.05556,.46505],160:[0,0,0,0,.25],915:[0,.68333,.13889,.08334,.61528],916:[0,.68333,0,.16667,.83334],920:[0,.68333,.02778,.08334,.76278],923:[0,.68333,0,.16667,.69445],926:[0,.68333,.07569,.08334,.74236],928:[0,.68333,.08125,.05556,.83125],931:[0,.68333,.05764,.08334,.77986],933:[0,.68333,.13889,.05556,.58333],934:[0,.68333,0,.08334,.66667],936:[0,.68333,.11,.05556,.61222],937:[0,.68333,.05017,.08334,.7724],945:[0,.43056,.0037,.02778,.6397],946:[.19444,.69444,.05278,.08334,.56563],947:[.19444,.43056,.05556,0,.51773],948:[0,.69444,.03785,.05556,.44444],949:[0,.43056,0,.08334,.46632],950:[.19444,.69444,.07378,.08334,.4375],951:[.19444,.43056,.03588,.05556,.49653],952:[0,.69444,.02778,.08334,.46944],953:[0,.43056,0,.05556,.35394],954:[0,.43056,0,0,.57616],955:[0,.69444,0,0,.58334],956:[.19444,.43056,0,.02778,.60255],957:[0,.43056,.06366,.02778,.49398],958:[.19444,.69444,.04601,.11111,.4375],959:[0,.43056,0,.05556,.48472],960:[0,.43056,.03588,0,.57003],961:[.19444,.43056,0,.08334,.51702],962:[.09722,.43056,.07986,.08334,.36285],963:[0,.43056,.03588,0,.57141],964:[0,.43056,.1132,.02778,.43715],965:[0,.43056,.03588,.02778,.54028],966:[.19444,.43056,0,.08334,.65417],967:[.19444,.43056,0,.05556,.62569],968:[.19444,.69444,.03588,.11111,.65139],969:[0,.43056,.03588,0,.62245],977:[0,.69444,0,.08334,.59144],981:[.19444,.69444,0,.08334,.59583],982:[0,.43056,.02778,0,.82813],1009:[.19444,.43056,0,.08334,.51702],1013:[0,.43056,0,.05556,.4059],57649:[0,.43056,0,.02778,.32246],57911:[.19444,.43056,0,.08334,.38403]},"SansSerif-Bold":{32:[0,0,0,0,.25],33:[0,.69444,0,0,.36667],34:[0,.69444,0,0,.55834],35:[.19444,.69444,0,0,.91667],36:[.05556,.75,0,0,.55],37:[.05556,.75,0,0,1.02912],38:[0,.69444,0,0,.83056],39:[0,.69444,0,0,.30556],40:[.25,.75,0,0,.42778],41:[.25,.75,0,0,.42778],42:[0,.75,0,0,.55],43:[.11667,.61667,0,0,.85556],44:[.10556,.13056,0,0,.30556],45:[0,.45833,0,0,.36667],46:[0,.13056,0,0,.30556],47:[.25,.75,0,0,.55],48:[0,.69444,0,0,.55],49:[0,.69444,0,0,.55],50:[0,.69444,0,0,.55],51:[0,.69444,0,0,.55],52:[0,.69444,0,0,.55],53:[0,.69444,0,0,.55],54:[0,.69444,0,0,.55],55:[0,.69444,0,0,.55],56:[0,.69444,0,0,.55],57:[0,.69444,0,0,.55],58:[0,.45833,0,0,.30556],59:[.10556,.45833,0,0,.30556],61:[-.09375,.40625,0,0,.85556],63:[0,.69444,0,0,.51945],64:[0,.69444,0,0,.73334],65:[0,.69444,0,0,.73334],66:[0,.69444,0,0,.73334],67:[0,.69444,0,0,.70278],68:[0,.69444,0,0,.79445],69:[0,.69444,0,0,.64167],70:[0,.69444,0,0,.61111],71:[0,.69444,0,0,.73334],72:[0,.69444,0,0,.79445],73:[0,.69444,0,0,.33056],74:[0,.69444,0,0,.51945],75:[0,.69444,0,0,.76389],76:[0,.69444,0,0,.58056],77:[0,.69444,0,0,.97778],78:[0,.69444,0,0,.79445],79:[0,.69444,0,0,.79445],80:[0,.69444,0,0,.70278],81:[.10556,.69444,0,0,.79445],82:[0,.69444,0,0,.70278],83:[0,.69444,0,0,.61111],84:[0,.69444,0,0,.73334],85:[0,.69444,0,0,.76389],86:[0,.69444,.01528,0,.73334],87:[0,.69444,.01528,0,1.03889],88:[0,.69444,0,0,.73334],89:[0,.69444,.0275,0,.73334],90:[0,.69444,0,0,.67223],91:[.25,.75,0,0,.34306],93:[.25,.75,0,0,.34306],94:[0,.69444,0,0,.55],95:[.35,.10833,.03056,0,.55],97:[0,.45833,0,0,.525],98:[0,.69444,0,0,.56111],99:[0,.45833,0,0,.48889],100:[0,.69444,0,0,.56111],101:[0,.45833,0,0,.51111],102:[0,.69444,.07639,0,.33611],103:[.19444,.45833,.01528,0,.55],104:[0,.69444,0,0,.56111],105:[0,.69444,0,0,.25556],106:[.19444,.69444,0,0,.28611],107:[0,.69444,0,0,.53056],108:[0,.69444,0,0,.25556],109:[0,.45833,0,0,.86667],110:[0,.45833,0,0,.56111],111:[0,.45833,0,0,.55],112:[.19444,.45833,0,0,.56111],113:[.19444,.45833,0,0,.56111],114:[0,.45833,.01528,0,.37222],115:[0,.45833,0,0,.42167],116:[0,.58929,0,0,.40417],117:[0,.45833,0,0,.56111],118:[0,.45833,.01528,0,.5],119:[0,.45833,.01528,0,.74445],120:[0,.45833,0,0,.5],121:[.19444,.45833,.01528,0,.5],122:[0,.45833,0,0,.47639],126:[.35,.34444,0,0,.55],160:[0,0,0,0,.25],168:[0,.69444,0,0,.55],176:[0,.69444,0,0,.73334],180:[0,.69444,0,0,.55],184:[.17014,0,0,0,.48889],305:[0,.45833,0,0,.25556],567:[.19444,.45833,0,0,.28611],710:[0,.69444,0,0,.55],711:[0,.63542,0,0,.55],713:[0,.63778,0,0,.55],728:[0,.69444,0,0,.55],729:[0,.69444,0,0,.30556],730:[0,.69444,0,0,.73334],732:[0,.69444,0,0,.55],733:[0,.69444,0,0,.55],915:[0,.69444,0,0,.58056],916:[0,.69444,0,0,.91667],920:[0,.69444,0,0,.85556],923:[0,.69444,0,0,.67223],926:[0,.69444,0,0,.73334],928:[0,.69444,0,0,.79445],931:[0,.69444,0,0,.79445],933:[0,.69444,0,0,.85556],934:[0,.69444,0,0,.79445],936:[0,.69444,0,0,.85556],937:[0,.69444,0,0,.79445],8211:[0,.45833,.03056,0,.55],8212:[0,.45833,.03056,0,1.10001],8216:[0,.69444,0,0,.30556],8217:[0,.69444,0,0,.30556],8220:[0,.69444,0,0,.55834],8221:[0,.69444,0,0,.55834]},"SansSerif-Italic":{32:[0,0,0,0,.25],33:[0,.69444,.05733,0,.31945],34:[0,.69444,.00316,0,.5],35:[.19444,.69444,.05087,0,.83334],36:[.05556,.75,.11156,0,.5],37:[.05556,.75,.03126,0,.83334],38:[0,.69444,.03058,0,.75834],39:[0,.69444,.07816,0,.27778],40:[.25,.75,.13164,0,.38889],41:[.25,.75,.02536,0,.38889],42:[0,.75,.11775,0,.5],43:[.08333,.58333,.02536,0,.77778],44:[.125,.08333,0,0,.27778],45:[0,.44444,.01946,0,.33333],46:[0,.08333,0,0,.27778],47:[.25,.75,.13164,0,.5],48:[0,.65556,.11156,0,.5],49:[0,.65556,.11156,0,.5],50:[0,.65556,.11156,0,.5],51:[0,.65556,.11156,0,.5],52:[0,.65556,.11156,0,.5],53:[0,.65556,.11156,0,.5],54:[0,.65556,.11156,0,.5],55:[0,.65556,.11156,0,.5],56:[0,.65556,.11156,0,.5],57:[0,.65556,.11156,0,.5],58:[0,.44444,.02502,0,.27778],59:[.125,.44444,.02502,0,.27778],61:[-.13,.37,.05087,0,.77778],63:[0,.69444,.11809,0,.47222],64:[0,.69444,.07555,0,.66667],65:[0,.69444,0,0,.66667],66:[0,.69444,.08293,0,.66667],67:[0,.69444,.11983,0,.63889],68:[0,.69444,.07555,0,.72223],69:[0,.69444,.11983,0,.59722],70:[0,.69444,.13372,0,.56945],71:[0,.69444,.11983,0,.66667],72:[0,.69444,.08094,0,.70834],73:[0,.69444,.13372,0,.27778],74:[0,.69444,.08094,0,.47222],75:[0,.69444,.11983,0,.69445],76:[0,.69444,0,0,.54167],77:[0,.69444,.08094,0,.875],78:[0,.69444,.08094,0,.70834],79:[0,.69444,.07555,0,.73611],80:[0,.69444,.08293,0,.63889],81:[.125,.69444,.07555,0,.73611],82:[0,.69444,.08293,0,.64584],83:[0,.69444,.09205,0,.55556],84:[0,.69444,.13372,0,.68056],85:[0,.69444,.08094,0,.6875],86:[0,.69444,.1615,0,.66667],87:[0,.69444,.1615,0,.94445],88:[0,.69444,.13372,0,.66667],89:[0,.69444,.17261,0,.66667],90:[0,.69444,.11983,0,.61111],91:[.25,.75,.15942,0,.28889],93:[.25,.75,.08719,0,.28889],94:[0,.69444,.0799,0,.5],95:[.35,.09444,.08616,0,.5],97:[0,.44444,.00981,0,.48056],98:[0,.69444,.03057,0,.51667],99:[0,.44444,.08336,0,.44445],100:[0,.69444,.09483,0,.51667],101:[0,.44444,.06778,0,.44445],102:[0,.69444,.21705,0,.30556],103:[.19444,.44444,.10836,0,.5],104:[0,.69444,.01778,0,.51667],105:[0,.67937,.09718,0,.23889],106:[.19444,.67937,.09162,0,.26667],107:[0,.69444,.08336,0,.48889],108:[0,.69444,.09483,0,.23889],109:[0,.44444,.01778,0,.79445],110:[0,.44444,.01778,0,.51667],111:[0,.44444,.06613,0,.5],112:[.19444,.44444,.0389,0,.51667],113:[.19444,.44444,.04169,0,.51667],114:[0,.44444,.10836,0,.34167],115:[0,.44444,.0778,0,.38333],116:[0,.57143,.07225,0,.36111],117:[0,.44444,.04169,0,.51667],118:[0,.44444,.10836,0,.46111],119:[0,.44444,.10836,0,.68334],120:[0,.44444,.09169,0,.46111],121:[.19444,.44444,.10836,0,.46111],122:[0,.44444,.08752,0,.43472],126:[.35,.32659,.08826,0,.5],160:[0,0,0,0,.25],168:[0,.67937,.06385,0,.5],176:[0,.69444,0,0,.73752],184:[.17014,0,0,0,.44445],305:[0,.44444,.04169,0,.23889],567:[.19444,.44444,.04169,0,.26667],710:[0,.69444,.0799,0,.5],711:[0,.63194,.08432,0,.5],713:[0,.60889,.08776,0,.5],714:[0,.69444,.09205,0,.5],715:[0,.69444,0,0,.5],728:[0,.69444,.09483,0,.5],729:[0,.67937,.07774,0,.27778],730:[0,.69444,0,0,.73752],732:[0,.67659,.08826,0,.5],733:[0,.69444,.09205,0,.5],915:[0,.69444,.13372,0,.54167],916:[0,.69444,0,0,.83334],920:[0,.69444,.07555,0,.77778],923:[0,.69444,0,0,.61111],926:[0,.69444,.12816,0,.66667],928:[0,.69444,.08094,0,.70834],931:[0,.69444,.11983,0,.72222],933:[0,.69444,.09031,0,.77778],934:[0,.69444,.04603,0,.72222],936:[0,.69444,.09031,0,.77778],937:[0,.69444,.08293,0,.72222],8211:[0,.44444,.08616,0,.5],8212:[0,.44444,.08616,0,1],8216:[0,.69444,.07816,0,.27778],8217:[0,.69444,.07816,0,.27778],8220:[0,.69444,.14205,0,.5],8221:[0,.69444,.00316,0,.5]},"SansSerif-Regular":{32:[0,0,0,0,.25],33:[0,.69444,0,0,.31945],34:[0,.69444,0,0,.5],35:[.19444,.69444,0,0,.83334],36:[.05556,.75,0,0,.5],37:[.05556,.75,0,0,.83334],38:[0,.69444,0,0,.75834],39:[0,.69444,0,0,.27778],40:[.25,.75,0,0,.38889],41:[.25,.75,0,0,.38889],42:[0,.75,0,0,.5],43:[.08333,.58333,0,0,.77778],44:[.125,.08333,0,0,.27778],45:[0,.44444,0,0,.33333],46:[0,.08333,0,0,.27778],47:[.25,.75,0,0,.5],48:[0,.65556,0,0,.5],49:[0,.65556,0,0,.5],50:[0,.65556,0,0,.5],51:[0,.65556,0,0,.5],52:[0,.65556,0,0,.5],53:[0,.65556,0,0,.5],54:[0,.65556,0,0,.5],55:[0,.65556,0,0,.5],56:[0,.65556,0,0,.5],57:[0,.65556,0,0,.5],58:[0,.44444,0,0,.27778],59:[.125,.44444,0,0,.27778],61:[-.13,.37,0,0,.77778],63:[0,.69444,0,0,.47222],64:[0,.69444,0,0,.66667],65:[0,.69444,0,0,.66667],66:[0,.69444,0,0,.66667],67:[0,.69444,0,0,.63889],68:[0,.69444,0,0,.72223],69:[0,.69444,0,0,.59722],70:[0,.69444,0,0,.56945],71:[0,.69444,0,0,.66667],72:[0,.69444,0,0,.70834],73:[0,.69444,0,0,.27778],74:[0,.69444,0,0,.47222],75:[0,.69444,0,0,.69445],76:[0,.69444,0,0,.54167],77:[0,.69444,0,0,.875],78:[0,.69444,0,0,.70834],79:[0,.69444,0,0,.73611],80:[0,.69444,0,0,.63889],81:[.125,.69444,0,0,.73611],82:[0,.69444,0,0,.64584],83:[0,.69444,0,0,.55556],84:[0,.69444,0,0,.68056],85:[0,.69444,0,0,.6875],86:[0,.69444,.01389,0,.66667],87:[0,.69444,.01389,0,.94445],88:[0,.69444,0,0,.66667],89:[0,.69444,.025,0,.66667],90:[0,.69444,0,0,.61111],91:[.25,.75,0,0,.28889],93:[.25,.75,0,0,.28889],94:[0,.69444,0,0,.5],95:[.35,.09444,.02778,0,.5],97:[0,.44444,0,0,.48056],98:[0,.69444,0,0,.51667],99:[0,.44444,0,0,.44445],100:[0,.69444,0,0,.51667],101:[0,.44444,0,0,.44445],102:[0,.69444,.06944,0,.30556],103:[.19444,.44444,.01389,0,.5],104:[0,.69444,0,0,.51667],105:[0,.67937,0,0,.23889],106:[.19444,.67937,0,0,.26667],107:[0,.69444,0,0,.48889],108:[0,.69444,0,0,.23889],109:[0,.44444,0,0,.79445],110:[0,.44444,0,0,.51667],111:[0,.44444,0,0,.5],112:[.19444,.44444,0,0,.51667],113:[.19444,.44444,0,0,.51667],114:[0,.44444,.01389,0,.34167],115:[0,.44444,0,0,.38333],116:[0,.57143,0,0,.36111],117:[0,.44444,0,0,.51667],118:[0,.44444,.01389,0,.46111],119:[0,.44444,.01389,0,.68334],120:[0,.44444,0,0,.46111],121:[.19444,.44444,.01389,0,.46111],122:[0,.44444,0,0,.43472],126:[.35,.32659,0,0,.5],160:[0,0,0,0,.25],168:[0,.67937,0,0,.5],176:[0,.69444,0,0,.66667],184:[.17014,0,0,0,.44445],305:[0,.44444,0,0,.23889],567:[.19444,.44444,0,0,.26667],710:[0,.69444,0,0,.5],711:[0,.63194,0,0,.5],713:[0,.60889,0,0,.5],714:[0,.69444,0,0,.5],715:[0,.69444,0,0,.5],728:[0,.69444,0,0,.5],729:[0,.67937,0,0,.27778],730:[0,.69444,0,0,.66667],732:[0,.67659,0,0,.5],733:[0,.69444,0,0,.5],915:[0,.69444,0,0,.54167],916:[0,.69444,0,0,.83334],920:[0,.69444,0,0,.77778],923:[0,.69444,0,0,.61111],926:[0,.69444,0,0,.66667],928:[0,.69444,0,0,.70834],931:[0,.69444,0,0,.72222],933:[0,.69444,0,0,.77778],934:[0,.69444,0,0,.72222],936:[0,.69444,0,0,.77778],937:[0,.69444,0,0,.72222],8211:[0,.44444,.02778,0,.5],8212:[0,.44444,.02778,0,1],8216:[0,.69444,0,0,.27778],8217:[0,.69444,0,0,.27778],8220:[0,.69444,0,0,.5],8221:[0,.69444,0,0,.5]},"Script-Regular":{32:[0,0,0,0,.25],65:[0,.7,.22925,0,.80253],66:[0,.7,.04087,0,.90757],67:[0,.7,.1689,0,.66619],68:[0,.7,.09371,0,.77443],69:[0,.7,.18583,0,.56162],70:[0,.7,.13634,0,.89544],71:[0,.7,.17322,0,.60961],72:[0,.7,.29694,0,.96919],73:[0,.7,.19189,0,.80907],74:[.27778,.7,.19189,0,1.05159],75:[0,.7,.31259,0,.91364],76:[0,.7,.19189,0,.87373],77:[0,.7,.15981,0,1.08031],78:[0,.7,.3525,0,.9015],79:[0,.7,.08078,0,.73787],80:[0,.7,.08078,0,1.01262],81:[0,.7,.03305,0,.88282],82:[0,.7,.06259,0,.85],83:[0,.7,.19189,0,.86767],84:[0,.7,.29087,0,.74697],85:[0,.7,.25815,0,.79996],86:[0,.7,.27523,0,.62204],87:[0,.7,.27523,0,.80532],88:[0,.7,.26006,0,.94445],89:[0,.7,.2939,0,.70961],90:[0,.7,.24037,0,.8212],160:[0,0,0,0,.25]},"Size1-Regular":{32:[0,0,0,0,.25],40:[.35001,.85,0,0,.45834],41:[.35001,.85,0,0,.45834],47:[.35001,.85,0,0,.57778],91:[.35001,.85,0,0,.41667],92:[.35001,.85,0,0,.57778],93:[.35001,.85,0,0,.41667],123:[.35001,.85,0,0,.58334],125:[.35001,.85,0,0,.58334],160:[0,0,0,0,.25],710:[0,.72222,0,0,.55556],732:[0,.72222,0,0,.55556],770:[0,.72222,0,0,.55556],771:[0,.72222,0,0,.55556],8214:[-99e-5,.601,0,0,.77778],8593:[1e-5,.6,0,0,.66667],8595:[1e-5,.6,0,0,.66667],8657:[1e-5,.6,0,0,.77778],8659:[1e-5,.6,0,0,.77778],8719:[.25001,.75,0,0,.94445],8720:[.25001,.75,0,0,.94445],8721:[.25001,.75,0,0,1.05556],8730:[.35001,.85,0,0,1],8739:[-.00599,.606,0,0,.33333],8741:[-.00599,.606,0,0,.55556],8747:[.30612,.805,.19445,0,.47222],8748:[.306,.805,.19445,0,.47222],8749:[.306,.805,.19445,0,.47222],8750:[.30612,.805,.19445,0,.47222],8896:[.25001,.75,0,0,.83334],8897:[.25001,.75,0,0,.83334],8898:[.25001,.75,0,0,.83334],8899:[.25001,.75,0,0,.83334],8968:[.35001,.85,0,0,.47222],8969:[.35001,.85,0,0,.47222],8970:[.35001,.85,0,0,.47222],8971:[.35001,.85,0,0,.47222],9168:[-99e-5,.601,0,0,.66667],10216:[.35001,.85,0,0,.47222],10217:[.35001,.85,0,0,.47222],10752:[.25001,.75,0,0,1.11111],10753:[.25001,.75,0,0,1.11111],10754:[.25001,.75,0,0,1.11111],10756:[.25001,.75,0,0,.83334],10758:[.25001,.75,0,0,.83334]},"Size2-Regular":{32:[0,0,0,0,.25],40:[.65002,1.15,0,0,.59722],41:[.65002,1.15,0,0,.59722],47:[.65002,1.15,0,0,.81111],91:[.65002,1.15,0,0,.47222],92:[.65002,1.15,0,0,.81111],93:[.65002,1.15,0,0,.47222],123:[.65002,1.15,0,0,.66667],125:[.65002,1.15,0,0,.66667],160:[0,0,0,0,.25],710:[0,.75,0,0,1],732:[0,.75,0,0,1],770:[0,.75,0,0,1],771:[0,.75,0,0,1],8719:[.55001,1.05,0,0,1.27778],8720:[.55001,1.05,0,0,1.27778],8721:[.55001,1.05,0,0,1.44445],8730:[.65002,1.15,0,0,1],8747:[.86225,1.36,.44445,0,.55556],8748:[.862,1.36,.44445,0,.55556],8749:[.862,1.36,.44445,0,.55556],8750:[.86225,1.36,.44445,0,.55556],8896:[.55001,1.05,0,0,1.11111],8897:[.55001,1.05,0,0,1.11111],8898:[.55001,1.05,0,0,1.11111],8899:[.55001,1.05,0,0,1.11111],8968:[.65002,1.15,0,0,.52778],8969:[.65002,1.15,0,0,.52778],8970:[.65002,1.15,0,0,.52778],8971:[.65002,1.15,0,0,.52778],10216:[.65002,1.15,0,0,.61111],10217:[.65002,1.15,0,0,.61111],10752:[.55001,1.05,0,0,1.51112],10753:[.55001,1.05,0,0,1.51112],10754:[.55001,1.05,0,0,1.51112],10756:[.55001,1.05,0,0,1.11111],10758:[.55001,1.05,0,0,1.11111]},"Size3-Regular":{32:[0,0,0,0,.25],40:[.95003,1.45,0,0,.73611],41:[.95003,1.45,0,0,.73611],47:[.95003,1.45,0,0,1.04445],91:[.95003,1.45,0,0,.52778],92:[.95003,1.45,0,0,1.04445],93:[.95003,1.45,0,0,.52778],123:[.95003,1.45,0,0,.75],125:[.95003,1.45,0,0,.75],160:[0,0,0,0,.25],710:[0,.75,0,0,1.44445],732:[0,.75,0,0,1.44445],770:[0,.75,0,0,1.44445],771:[0,.75,0,0,1.44445],8730:[.95003,1.45,0,0,1],8968:[.95003,1.45,0,0,.58334],8969:[.95003,1.45,0,0,.58334],8970:[.95003,1.45,0,0,.58334],8971:[.95003,1.45,0,0,.58334],10216:[.95003,1.45,0,0,.75],10217:[.95003,1.45,0,0,.75]},"Size4-Regular":{32:[0,0,0,0,.25],40:[1.25003,1.75,0,0,.79167],41:[1.25003,1.75,0,0,.79167],47:[1.25003,1.75,0,0,1.27778],91:[1.25003,1.75,0,0,.58334],92:[1.25003,1.75,0,0,1.27778],93:[1.25003,1.75,0,0,.58334],123:[1.25003,1.75,0,0,.80556],125:[1.25003,1.75,0,0,.80556],160:[0,0,0,0,.25],710:[0,.825,0,0,1.8889],732:[0,.825,0,0,1.8889],770:[0,.825,0,0,1.8889],771:[0,.825,0,0,1.8889],8730:[1.25003,1.75,0,0,1],8968:[1.25003,1.75,0,0,.63889],8969:[1.25003,1.75,0,0,.63889],8970:[1.25003,1.75,0,0,.63889],8971:[1.25003,1.75,0,0,.63889],9115:[.64502,1.155,0,0,.875],9116:[1e-5,.6,0,0,.875],9117:[.64502,1.155,0,0,.875],9118:[.64502,1.155,0,0,.875],9119:[1e-5,.6,0,0,.875],9120:[.64502,1.155,0,0,.875],9121:[.64502,1.155,0,0,.66667],9122:[-99e-5,.601,0,0,.66667],9123:[.64502,1.155,0,0,.66667],9124:[.64502,1.155,0,0,.66667],9125:[-99e-5,.601,0,0,.66667],9126:[.64502,1.155,0,0,.66667],9127:[1e-5,.9,0,0,.88889],9128:[.65002,1.15,0,0,.88889],9129:[.90001,0,0,0,.88889],9130:[0,.3,0,0,.88889],9131:[1e-5,.9,0,0,.88889],9132:[.65002,1.15,0,0,.88889],9133:[.90001,0,0,0,.88889],9143:[.88502,.915,0,0,1.05556],10216:[1.25003,1.75,0,0,.80556],10217:[1.25003,1.75,0,0,.80556],57344:[-.00499,.605,0,0,1.05556],57345:[-.00499,.605,0,0,1.05556],57680:[0,.12,0,0,.45],57681:[0,.12,0,0,.45],57682:[0,.12,0,0,.45],57683:[0,.12,0,0,.45]},"Typewriter-Regular":{32:[0,0,0,0,.525],33:[0,.61111,0,0,.525],34:[0,.61111,0,0,.525],35:[0,.61111,0,0,.525],36:[.08333,.69444,0,0,.525],37:[.08333,.69444,0,0,.525],38:[0,.61111,0,0,.525],39:[0,.61111,0,0,.525],40:[.08333,.69444,0,0,.525],41:[.08333,.69444,0,0,.525],42:[0,.52083,0,0,.525],43:[-.08056,.53055,0,0,.525],44:[.13889,.125,0,0,.525],45:[-.08056,.53055,0,0,.525],46:[0,.125,0,0,.525],47:[.08333,.69444,0,0,.525],48:[0,.61111,0,0,.525],49:[0,.61111,0,0,.525],50:[0,.61111,0,0,.525],51:[0,.61111,0,0,.525],52:[0,.61111,0,0,.525],53:[0,.61111,0,0,.525],54:[0,.61111,0,0,.525],55:[0,.61111,0,0,.525],56:[0,.61111,0,0,.525],57:[0,.61111,0,0,.525],58:[0,.43056,0,0,.525],59:[.13889,.43056,0,0,.525],60:[-.05556,.55556,0,0,.525],61:[-.19549,.41562,0,0,.525],62:[-.05556,.55556,0,0,.525],63:[0,.61111,0,0,.525],64:[0,.61111,0,0,.525],65:[0,.61111,0,0,.525],66:[0,.61111,0,0,.525],67:[0,.61111,0,0,.525],68:[0,.61111,0,0,.525],69:[0,.61111,0,0,.525],70:[0,.61111,0,0,.525],71:[0,.61111,0,0,.525],72:[0,.61111,0,0,.525],73:[0,.61111,0,0,.525],74:[0,.61111,0,0,.525],75:[0,.61111,0,0,.525],76:[0,.61111,0,0,.525],77:[0,.61111,0,0,.525],78:[0,.61111,0,0,.525],79:[0,.61111,0,0,.525],80:[0,.61111,0,0,.525],81:[.13889,.61111,0,0,.525],82:[0,.61111,0,0,.525],83:[0,.61111,0,0,.525],84:[0,.61111,0,0,.525],85:[0,.61111,0,0,.525],86:[0,.61111,0,0,.525],87:[0,.61111,0,0,.525],88:[0,.61111,0,0,.525],89:[0,.61111,0,0,.525],90:[0,.61111,0,0,.525],91:[.08333,.69444,0,0,.525],92:[.08333,.69444,0,0,.525],93:[.08333,.69444,0,0,.525],94:[0,.61111,0,0,.525],95:[.09514,0,0,0,.525],96:[0,.61111,0,0,.525],97:[0,.43056,0,0,.525],98:[0,.61111,0,0,.525],99:[0,.43056,0,0,.525],100:[0,.61111,0,0,.525],101:[0,.43056,0,0,.525],102:[0,.61111,0,0,.525],103:[.22222,.43056,0,0,.525],104:[0,.61111,0,0,.525],105:[0,.61111,0,0,.525],106:[.22222,.61111,0,0,.525],107:[0,.61111,0,0,.525],108:[0,.61111,0,0,.525],109:[0,.43056,0,0,.525],110:[0,.43056,0,0,.525],111:[0,.43056,0,0,.525],112:[.22222,.43056,0,0,.525],113:[.22222,.43056,0,0,.525],114:[0,.43056,0,0,.525],115:[0,.43056,0,0,.525],116:[0,.55358,0,0,.525],117:[0,.43056,0,0,.525],118:[0,.43056,0,0,.525],119:[0,.43056,0,0,.525],120:[0,.43056,0,0,.525],121:[.22222,.43056,0,0,.525],122:[0,.43056,0,0,.525],123:[.08333,.69444,0,0,.525],124:[.08333,.69444,0,0,.525],125:[.08333,.69444,0,0,.525],126:[0,.61111,0,0,.525],127:[0,.61111,0,0,.525],160:[0,0,0,0,.525],176:[0,.61111,0,0,.525],184:[.19445,0,0,0,.525],305:[0,.43056,0,0,.525],567:[.22222,.43056,0,0,.525],711:[0,.56597,0,0,.525],713:[0,.56555,0,0,.525],714:[0,.61111,0,0,.525],715:[0,.61111,0,0,.525],728:[0,.61111,0,0,.525],730:[0,.61111,0,0,.525],770:[0,.61111,0,0,.525],771:[0,.61111,0,0,.525],776:[0,.61111,0,0,.525],915:[0,.61111,0,0,.525],916:[0,.61111,0,0,.525],920:[0,.61111,0,0,.525],923:[0,.61111,0,0,.525],926:[0,.61111,0,0,.525],928:[0,.61111,0,0,.525],931:[0,.61111,0,0,.525],933:[0,.61111,0,0,.525],934:[0,.61111,0,0,.525],936:[0,.61111,0,0,.525],937:[0,.61111,0,0,.525],8216:[0,.61111,0,0,.525],8217:[0,.61111,0,0,.525],8242:[0,.61111,0,0,.525],9251:[.11111,.21944,0,0,.525]}},nc={slant:[.25,.25,.25],space:[0,0,0],stretch:[0,0,0],shrink:[0,0,0],xHeight:[.431,.431,.431],quad:[1,1.171,1.472],extraSpace:[0,0,0],num1:[.677,.732,.925],num2:[.394,.384,.387],num3:[.444,.471,.504],denom1:[.686,.752,1.025],denom2:[.345,.344,.532],sup1:[.413,.503,.504],sup2:[.363,.431,.404],sup3:[.289,.286,.294],sub1:[.15,.143,.2],sub2:[.247,.286,.4],supDrop:[.386,.353,.494],subDrop:[.05,.071,.1],delim1:[2.39,1.7,1.98],delim2:[1.01,1.157,1.42],axisHeight:[.25,.25,.25],defaultRuleThickness:[.04,.049,.049],bigOpSpacing1:[.111,.111,.111],bigOpSpacing2:[.166,.166,.166],bigOpSpacing3:[.2,.2,.2],bigOpSpacing4:[.6,.611,.611],bigOpSpacing5:[.1,.143,.143],sqrtRuleThickness:[.04,.04,.04],ptPerEm:[10,10,10],doubleRuleSep:[.2,.2,.2],arrayRuleWidth:[.04,.04,.04],fboxsep:[.3,.3,.3],fboxrule:[.04,.04,.04]},Gm={Å:"A",Ð:"D",Þ:"o",å:"a",ð:"d",þ:"o",А:"A",Б:"B",В:"B",Г:"F",Д:"A",Е:"E",Ж:"K",З:"3",И:"N",Й:"N",К:"K",Л:"N",М:"M",Н:"H",О:"O",П:"N",Р:"P",С:"C",Т:"T",У:"y",Ф:"O",Х:"X",Ц:"U",Ч:"h",Ш:"W",Щ:"W",Ъ:"B",Ы:"X",Ь:"B",Э:"3",Ю:"X",Я:"R",а:"a",б:"b",в:"a",г:"r",д:"y",е:"e",ж:"m",з:"e",и:"n",й:"n",к:"n",л:"n",м:"m",н:"n",о:"o",п:"n",р:"p",с:"c",т:"o",у:"y",ф:"b",х:"x",ц:"n",ч:"n",ш:"w",щ:"w",ъ:"a",ы:"m",ь:"a",э:"e",ю:"m",я:"r"};function Ev(r,e){qt[r]=e}function Hc(r,e,t){if(!qt[e])throw new Error("Font metrics not found for font: "+e+".");var n=r.charCodeAt(0),i=qt[e][n];if(!i&&r[0]in Gm&&(n=Gm[r[0]].charCodeAt(0),i=qt[e][n]),!i&&t==="text"&&N1(n)&&(i=qt[e][77]),i)return{depth:i[0],height:i[1],italic:i[2],skew:i[3],width:i[4]}}var ic={};function Nv(r){var e;if(r>=5?e=0:r>=3?e=1:e=2,!ic[e]){var t=ic[e]={cssEmPerMu:nc.quad[e]/18};for(var n of Object.keys(nc))t[n]=nc[n][e]}return ic[e]}var ve={math:{},text:{}};function p(r,e,t,n,i,s){ve[r][i]={font:e,group:t,replace:n},s&&n&&(ve[r][n]=ve[r][i])}var m="math",N="text",v="main",k="ams",be="accent-token",F="bin",nt="close",Xn="inner",X="mathord",Ie="op-token",dt="open",es="punct",S="rel",dr="spacing",M="textord";p(m,v,S,"≡","\\equiv",!0);p(m,v,S,"≺","\\prec",!0);p(m,v,S,"≻","\\succ",!0);p(m,v,S,"∼","\\sim",!0);p(m,v,S,"⊥","\\perp");p(m,v,S,"⪯","\\preceq",!0);p(m,v,S,"⪰","\\succeq",!0);p(m,v,S,"≃","\\simeq",!0);p(m,v,S,"∣","\\mid",!0);p(m,v,S,"≪","\\ll",!0);p(m,v,S,"≫","\\gg",!0);p(m,v,S,"≍","\\asymp",!0);p(m,v,S,"∥","\\parallel");p(m,v,S,"⋈","\\bowtie",!0);p(m,v,S,"⌣","\\smile",!0);p(m,v,S,"⊑","\\sqsubseteq",!0);p(m,v,S,"⊒","\\sqsupseteq",!0);p(m,v,S,"≐","\\doteq",!0);p(m,v,S,"⌢","\\frown",!0);p(m,v,S,"∋","\\ni",!0);p(m,v,S,"∝","\\propto",!0);p(m,v,S,"⊢","\\vdash",!0);p(m,v,S,"⊣","\\dashv",!0);p(m,v,S,"∋","\\owns");p(m,v,es,".","\\ldotp");p(m,v,es,"⋅","\\cdotp");p(m,v,es,"⋅","·");p(N,v,M,"⋅","·");p(m,v,M,"#","\\#");p(N,v,M,"#","\\#");p(m,v,M,"&","\\&");p(N,v,M,"&","\\&");p(m,v,M,"ℵ","\\aleph",!0);p(m,v,M,"∀","\\forall",!0);p(m,v,M,"ℏ","\\hbar",!0);p(m,v,M,"∃","\\exists",!0);p(m,v,M,"∇","\\nabla",!0);p(m,v,M,"♭","\\flat",!0);p(m,v,M,"ℓ","\\ell",!0);p(m,v,M,"♮","\\natural",!0);p(m,v,M,"♣","\\clubsuit",!0);p(m,v,M,"℘","\\wp",!0);p(m,v,M,"♯","\\sharp",!0);p(m,v,M,"♢","\\diamondsuit",!0);p(m,v,M,"ℜ","\\Re",!0);p(m,v,M,"♡","\\heartsuit",!0);p(m,v,M,"ℑ","\\Im",!0);p(m,v,M,"♠","\\spadesuit",!0);p(m,v,M,"§","\\S",!0);p(N,v,M,"§","\\S");p(m,v,M,"¶","\\P",!0);p(N,v,M,"¶","\\P");p(m,v,M,"†","\\dag");p(N,v,M,"†","\\dag");p(N,v,M,"†","\\textdagger");p(m,v,M,"‡","\\ddag");p(N,v,M,"‡","\\ddag");p(N,v,M,"‡","\\textdaggerdbl");p(m,v,nt,"⎱","\\rmoustache",!0);p(m,v,dt,"⎰","\\lmoustache",!0);p(m,v,nt,"⟯","\\rgroup",!0);p(m,v,dt,"⟮","\\lgroup",!0);p(m,v,F,"∓","\\mp",!0);p(m,v,F,"⊖","\\ominus",!0);p(m,v,F,"⊎","\\uplus",!0);p(m,v,F,"⊓","\\sqcap",!0);p(m,v,F,"∗","\\ast");p(m,v,F,"⊔","\\sqcup",!0);p(m,v,F,"◯","\\bigcirc",!0);p(m,v,F,"∙","\\bullet",!0);p(m,v,F,"‡","\\ddagger");p(m,v,F,"≀","\\wr",!0);p(m,v,F,"⨿","\\amalg");p(m,v,F,"&","\\And");p(m,v,S,"⟵","\\longleftarrow",!0);p(m,v,S,"⇐","\\Leftarrow",!0);p(m,v,S,"⟸","\\Longleftarrow",!0);p(m,v,S,"⟶","\\longrightarrow",!0);p(m,v,S,"⇒","\\Rightarrow",!0);p(m,v,S,"⟹","\\Longrightarrow",!0);p(m,v,S,"↔","\\leftrightarrow",!0);p(m,v,S,"⟷","\\longleftrightarrow",!0);p(m,v,S,"⇔","\\Leftrightarrow",!0);p(m,v,S,"⟺","\\Longleftrightarrow",!0);p(m,v,S,"↦","\\mapsto",!0);p(m,v,S,"⟼","\\longmapsto",!0);p(m,v,S,"↗","\\nearrow",!0);p(m,v,S,"↩","\\hookleftarrow",!0);p(m,v,S,"↪","\\hookrightarrow",!0);p(m,v,S,"↘","\\searrow",!0);p(m,v,S,"↼","\\leftharpoonup",!0);p(m,v,S,"⇀","\\rightharpoonup",!0);p(m,v,S,"↙","\\swarrow",!0);p(m,v,S,"↽","\\leftharpoondown",!0);p(m,v,S,"⇁","\\rightharpoondown",!0);p(m,v,S,"↖","\\nwarrow",!0);p(m,v,S,"⇌","\\rightleftharpoons",!0);p(m,k,S,"≮","\\nless",!0);p(m,k,S,"","\\@nleqslant");p(m,k,S,"","\\@nleqq");p(m,k,S,"⪇","\\lneq",!0);p(m,k,S,"≨","\\lneqq",!0);p(m,k,S,"","\\@lvertneqq");p(m,k,S,"⋦","\\lnsim",!0);p(m,k,S,"⪉","\\lnapprox",!0);p(m,k,S,"⊀","\\nprec",!0);p(m,k,S,"⋠","\\npreceq",!0);p(m,k,S,"⋨","\\precnsim",!0);p(m,k,S,"⪹","\\precnapprox",!0);p(m,k,S,"≁","\\nsim",!0);p(m,k,S,"","\\@nshortmid");p(m,k,S,"∤","\\nmid",!0);p(m,k,S,"⊬","\\nvdash",!0);p(m,k,S,"⊭","\\nvDash",!0);p(m,k,S,"⋪","\\ntriangleleft");p(m,k,S,"⋬","\\ntrianglelefteq",!0);p(m,k,S,"⊊","\\subsetneq",!0);p(m,k,S,"","\\@varsubsetneq");p(m,k,S,"⫋","\\subsetneqq",!0);p(m,k,S,"","\\@varsubsetneqq");p(m,k,S,"≯","\\ngtr",!0);p(m,k,S,"","\\@ngeqslant");p(m,k,S,"","\\@ngeqq");p(m,k,S,"⪈","\\gneq",!0);p(m,k,S,"≩","\\gneqq",!0);p(m,k,S,"","\\@gvertneqq");p(m,k,S,"⋧","\\gnsim",!0);p(m,k,S,"⪊","\\gnapprox",!0);p(m,k,S,"⊁","\\nsucc",!0);p(m,k,S,"⋡","\\nsucceq",!0);p(m,k,S,"⋩","\\succnsim",!0);p(m,k,S,"⪺","\\succnapprox",!0);p(m,k,S,"≆","\\ncong",!0);p(m,k,S,"","\\@nshortparallel");p(m,k,S,"∦","\\nparallel",!0);p(m,k,S,"⊯","\\nVDash",!0);p(m,k,S,"⋫","\\ntriangleright");p(m,k,S,"⋭","\\ntrianglerighteq",!0);p(m,k,S,"","\\@nsupseteqq");p(m,k,S,"⊋","\\supsetneq",!0);p(m,k,S,"","\\@varsupsetneq");p(m,k,S,"⫌","\\supsetneqq",!0);p(m,k,S,"","\\@varsupsetneqq");p(m,k,S,"⊮","\\nVdash",!0);p(m,k,S,"⪵","\\precneqq",!0);p(m,k,S,"⪶","\\succneqq",!0);p(m,k,S,"","\\@nsubseteqq");p(m,k,F,"⊴","\\unlhd");p(m,k,F,"⊵","\\unrhd");p(m,k,S,"↚","\\nleftarrow",!0);p(m,k,S,"↛","\\nrightarrow",!0);p(m,k,S,"⇍","\\nLeftarrow",!0);p(m,k,S,"⇏","\\nRightarrow",!0);p(m,k,S,"↮","\\nleftrightarrow",!0);p(m,k,S,"⇎","\\nLeftrightarrow",!0);p(m,k,S,"△","\\vartriangle");p(m,k,M,"ℏ","\\hslash");p(m,k,M,"▽","\\triangledown");p(m,k,M,"◊","\\lozenge");p(m,k,M,"Ⓢ","\\circledS");p(m,k,M,"®","\\circledR");p(N,k,M,"®","\\circledR");p(m,k,M,"∡","\\measuredangle",!0);p(m,k,M,"∄","\\nexists");p(m,k,M,"℧","\\mho");p(m,k,M,"Ⅎ","\\Finv",!0);p(m,k,M,"⅁","\\Game",!0);p(m,k,M,"‵","\\backprime");p(m,k,M,"▲","\\blacktriangle");p(m,k,M,"▼","\\blacktriangledown");p(m,k,M,"■","\\blacksquare");p(m,k,M,"⧫","\\blacklozenge");p(m,k,M,"★","\\bigstar");p(m,k,M,"∢","\\sphericalangle",!0);p(m,k,M,"∁","\\complement",!0);p(m,k,M,"ð","\\eth",!0);p(N,v,M,"ð","ð");p(m,k,M,"╱","\\diagup");p(m,k,M,"╲","\\diagdown");p(m,k,M,"□","\\square");p(m,k,M,"□","\\Box");p(m,k,M,"◊","\\Diamond");p(m,k,M,"¥","\\yen",!0);p(N,k,M,"¥","\\yen",!0);p(m,k,M,"✓","\\checkmark",!0);p(N,k,M,"✓","\\checkmark");p(m,k,M,"ℶ","\\beth",!0);p(m,k,M,"ℸ","\\daleth",!0);p(m,k,M,"ℷ","\\gimel",!0);p(m,k,M,"ϝ","\\digamma",!0);p(m,k,M,"ϰ","\\varkappa");p(m,k,dt,"┌","\\@ulcorner",!0);p(m,k,nt,"┐","\\@urcorner",!0);p(m,k,dt,"└","\\@llcorner",!0);p(m,k,nt,"┘","\\@lrcorner",!0);p(m,k,S,"≦","\\leqq",!0);p(m,k,S,"⩽","\\leqslant",!0);p(m,k,S,"⪕","\\eqslantless",!0);p(m,k,S,"≲","\\lesssim",!0);p(m,k,S,"⪅","\\lessapprox",!0);p(m,k,S,"≊","\\approxeq",!0);p(m,k,F,"⋖","\\lessdot");p(m,k,S,"⋘","\\lll",!0);p(m,k,S,"≶","\\lessgtr",!0);p(m,k,S,"⋚","\\lesseqgtr",!0);p(m,k,S,"⪋","\\lesseqqgtr",!0);p(m,k,S,"≑","\\doteqdot");p(m,k,S,"≓","\\risingdotseq",!0);p(m,k,S,"≒","\\fallingdotseq",!0);p(m,k,S,"∽","\\backsim",!0);p(m,k,S,"⋍","\\backsimeq",!0);p(m,k,S,"⫅","\\subseteqq",!0);p(m,k,S,"⋐","\\Subset",!0);p(m,k,S,"⊏","\\sqsubset",!0);p(m,k,S,"≼","\\preccurlyeq",!0);p(m,k,S,"⋞","\\curlyeqprec",!0);p(m,k,S,"≾","\\precsim",!0);p(m,k,S,"⪷","\\precapprox",!0);p(m,k,S,"⊲","\\vartriangleleft");p(m,k,S,"⊴","\\trianglelefteq");p(m,k,S,"⊨","\\vDash",!0);p(m,k,S,"⊪","\\Vvdash",!0);p(m,k,S,"⌣","\\smallsmile");p(m,k,S,"⌢","\\smallfrown");p(m,k,S,"≏","\\bumpeq",!0);p(m,k,S,"≎","\\Bumpeq",!0);p(m,k,S,"≧","\\geqq",!0);p(m,k,S,"⩾","\\geqslant",!0);p(m,k,S,"⪖","\\eqslantgtr",!0);p(m,k,S,"≳","\\gtrsim",!0);p(m,k,S,"⪆","\\gtrapprox",!0);p(m,k,F,"⋗","\\gtrdot");p(m,k,S,"⋙","\\ggg",!0);p(m,k,S,"≷","\\gtrless",!0);p(m,k,S,"⋛","\\gtreqless",!0);p(m,k,S,"⪌","\\gtreqqless",!0);p(m,k,S,"≖","\\eqcirc",!0);p(m,k,S,"≗","\\circeq",!0);p(m,k,S,"≜","\\triangleq",!0);p(m,k,S,"∼","\\thicksim");p(m,k,S,"≈","\\thickapprox");p(m,k,S,"⫆","\\supseteqq",!0);p(m,k,S,"⋑","\\Supset",!0);p(m,k,S,"⊐","\\sqsupset",!0);p(m,k,S,"≽","\\succcurlyeq",!0);p(m,k,S,"⋟","\\curlyeqsucc",!0);p(m,k,S,"≿","\\succsim",!0);p(m,k,S,"⪸","\\succapprox",!0);p(m,k,S,"⊳","\\vartriangleright");p(m,k,S,"⊵","\\trianglerighteq");p(m,k,S,"⊩","\\Vdash",!0);p(m,k,S,"∣","\\shortmid");p(m,k,S,"∥","\\shortparallel");p(m,k,S,"≬","\\between",!0);p(m,k,S,"⋔","\\pitchfork",!0);p(m,k,S,"∝","\\varpropto");p(m,k,S,"◀","\\blacktriangleleft");p(m,k,S,"∴","\\therefore",!0);p(m,k,S,"∍","\\backepsilon");p(m,k,S,"▶","\\blacktriangleright");p(m,k,S,"∵","\\because",!0);p(m,k,S,"⋘","\\llless");p(m,k,S,"⋙","\\gggtr");p(m,k,F,"⊲","\\lhd");p(m,k,F,"⊳","\\rhd");p(m,k,S,"≂","\\eqsim",!0);p(m,v,S,"⋈","\\Join");p(m,k,S,"≑","\\Doteq",!0);p(m,k,F,"∔","\\dotplus",!0);p(m,k,F,"∖","\\smallsetminus");p(m,k,F,"⋒","\\Cap",!0);p(m,k,F,"⋓","\\Cup",!0);p(m,k,F,"⩞","\\doublebarwedge",!0);p(m,k,F,"⊟","\\boxminus",!0);p(m,k,F,"⊞","\\boxplus",!0);p(m,k,F,"⋇","\\divideontimes",!0);p(m,k,F,"⋉","\\ltimes",!0);p(m,k,F,"⋊","\\rtimes",!0);p(m,k,F,"⋋","\\leftthreetimes",!0);p(m,k,F,"⋌","\\rightthreetimes",!0);p(m,k,F,"⋏","\\curlywedge",!0);p(m,k,F,"⋎","\\curlyvee",!0);p(m,k,F,"⊝","\\circleddash",!0);p(m,k,F,"⊛","\\circledast",!0);p(m,k,F,"⋅","\\centerdot");p(m,k,F,"⊺","\\intercal",!0);p(m,k,F,"⋒","\\doublecap");p(m,k,F,"⋓","\\doublecup");p(m,k,F,"⊠","\\boxtimes",!0);p(m,k,S,"⇢","\\dashrightarrow",!0);p(m,k,S,"⇠","\\dashleftarrow",!0);p(m,k,S,"⇇","\\leftleftarrows",!0);p(m,k,S,"⇆","\\leftrightarrows",!0);p(m,k,S,"⇚","\\Lleftarrow",!0);p(m,k,S,"↞","\\twoheadleftarrow",!0);p(m,k,S,"↢","\\leftarrowtail",!0);p(m,k,S,"↫","\\looparrowleft",!0);p(m,k,S,"⇋","\\leftrightharpoons",!0);p(m,k,S,"↶","\\curvearrowleft",!0);p(m,k,S,"↺","\\circlearrowleft",!0);p(m,k,S,"↰","\\Lsh",!0);p(m,k,S,"⇈","\\upuparrows",!0);p(m,k,S,"↿","\\upharpoonleft",!0);p(m,k,S,"⇃","\\downharpoonleft",!0);p(m,v,S,"⊶","\\origof",!0);p(m,v,S,"⊷","\\imageof",!0);p(m,k,S,"⊸","\\multimap",!0);p(m,k,S,"↭","\\leftrightsquigarrow",!0);p(m,k,S,"⇉","\\rightrightarrows",!0);p(m,k,S,"⇄","\\rightleftarrows",!0);p(m,k,S,"↠","\\twoheadrightarrow",!0);p(m,k,S,"↣","\\rightarrowtail",!0);p(m,k,S,"↬","\\looparrowright",!0);p(m,k,S,"↷","\\curvearrowright",!0);p(m,k,S,"↻","\\circlearrowright",!0);p(m,k,S,"↱","\\Rsh",!0);p(m,k,S,"⇊","\\downdownarrows",!0);p(m,k,S,"↾","\\upharpoonright",!0);p(m,k,S,"⇂","\\downharpoonright",!0);p(m,k,S,"⇝","\\rightsquigarrow",!0);p(m,k,S,"⇝","\\leadsto");p(m,k,S,"⇛","\\Rrightarrow",!0);p(m,k,S,"↾","\\restriction");p(m,v,M,"‘","`");p(m,v,M,"$","\\$");p(N,v,M,"$","\\$");p(N,v,M,"$","\\textdollar");p(m,v,M,"%","\\%");p(N,v,M,"%","\\%");p(m,v,M,"_","\\_");p(N,v,M,"_","\\_");p(N,v,M,"_","\\textunderscore");p(m,v,M,"∠","\\angle",!0);p(m,v,M,"∞","\\infty",!0);p(m,v,M,"′","\\prime");p(m,v,M,"△","\\triangle");p(m,v,M,"Γ","\\Gamma",!0);p(m,v,M,"Δ","\\Delta",!0);p(m,v,M,"Θ","\\Theta",!0);p(m,v,M,"Λ","\\Lambda",!0);p(m,v,M,"Ξ","\\Xi",!0);p(m,v,M,"Π","\\Pi",!0);p(m,v,M,"Σ","\\Sigma",!0);p(m,v,M,"Υ","\\Upsilon",!0);p(m,v,M,"Φ","\\Phi",!0);p(m,v,M,"Ψ","\\Psi",!0);p(m,v,M,"Ω","\\Omega",!0);p(m,v,M,"A","Α");p(m,v,M,"B","Β");p(m,v,M,"E","Ε");p(m,v,M,"Z","Ζ");p(m,v,M,"H","Η");p(m,v,M,"I","Ι");p(m,v,M,"K","Κ");p(m,v,M,"M","Μ");p(m,v,M,"N","Ν");p(m,v,M,"O","Ο");p(m,v,M,"P","Ρ");p(m,v,M,"T","Τ");p(m,v,M,"X","Χ");p(m,v,M,"¬","\\neg",!0);p(m,v,M,"¬","\\lnot");p(m,v,M,"⊤","\\top");p(m,v,M,"⊥","\\bot");p(m,v,M,"∅","\\emptyset");p(m,k,M,"∅","\\varnothing");p(m,v,X,"α","\\alpha",!0);p(m,v,X,"β","\\beta",!0);p(m,v,X,"γ","\\gamma",!0);p(m,v,X,"δ","\\delta",!0);p(m,v,X,"ϵ","\\epsilon",!0);p(m,v,X,"ζ","\\zeta",!0);p(m,v,X,"η","\\eta",!0);p(m,v,X,"θ","\\theta",!0);p(m,v,X,"ι","\\iota",!0);p(m,v,X,"κ","\\kappa",!0);p(m,v,X,"λ","\\lambda",!0);p(m,v,X,"μ","\\mu",!0);p(m,v,X,"ν","\\nu",!0);p(m,v,X,"ξ","\\xi",!0);p(m,v,X,"ο","\\omicron",!0);p(m,v,X,"π","\\pi",!0);p(m,v,X,"ρ","\\rho",!0);p(m,v,X,"σ","\\sigma",!0);p(m,v,X,"τ","\\tau",!0);p(m,v,X,"υ","\\upsilon",!0);p(m,v,X,"ϕ","\\phi",!0);p(m,v,X,"χ","\\chi",!0);p(m,v,X,"ψ","\\psi",!0);p(m,v,X,"ω","\\omega",!0);p(m,v,X,"ε","\\varepsilon",!0);p(m,v,X,"ϑ","\\vartheta",!0);p(m,v,X,"ϖ","\\varpi",!0);p(m,v,X,"ϱ","\\varrho",!0);p(m,v,X,"ς","\\varsigma",!0);p(m,v,X,"φ","\\varphi",!0);p(m,v,F,"∗","*",!0);p(m,v,F,"+","+");p(m,v,F,"−","-",!0);p(m,v,F,"⋅","\\cdot",!0);p(m,v,F,"∘","\\circ",!0);p(m,v,F,"÷","\\div",!0);p(m,v,F,"±","\\pm",!0);p(m,v,F,"×","\\times",!0);p(m,v,F,"∩","\\cap",!0);p(m,v,F,"∪","\\cup",!0);p(m,v,F,"∖","\\setminus",!0);p(m,v,F,"∧","\\land");p(m,v,F,"∨","\\lor");p(m,v,F,"∧","\\wedge",!0);p(m,v,F,"∨","\\vee",!0);p(m,v,M,"√","\\surd");p(m,v,dt,"⟨","\\langle",!0);p(m,v,dt,"∣","\\lvert");p(m,v,dt,"∥","\\lVert");p(m,v,nt,"?","?");p(m,v,nt,"!","!");p(m,v,nt,"⟩","\\rangle",!0);p(m,v,nt,"∣","\\rvert");p(m,v,nt,"∥","\\rVert");p(m,v,S,"=","=");p(m,v,S,":",":");p(m,v,S,"≈","\\approx",!0);p(m,v,S,"≅","\\cong",!0);p(m,v,S,"≥","\\ge");p(m,v,S,"≥","\\geq",!0);p(m,v,S,"←","\\gets");p(m,v,S,">","\\gt",!0);p(m,v,S,"∈","\\in",!0);p(m,v,S,"","\\@not");p(m,v,S,"⊂","\\subset",!0);p(m,v,S,"⊃","\\supset",!0);p(m,v,S,"⊆","\\subseteq",!0);p(m,v,S,"⊇","\\supseteq",!0);p(m,k,S,"⊈","\\nsubseteq",!0);p(m,k,S,"⊉","\\nsupseteq",!0);p(m,v,S,"⊨","\\models");p(m,v,S,"←","\\leftarrow",!0);p(m,v,S,"≤","\\le");p(m,v,S,"≤","\\leq",!0);p(m,v,S,"<","\\lt",!0);p(m,v,S,"→","\\rightarrow",!0);p(m,v,S,"→","\\to");p(m,k,S,"≱","\\ngeq",!0);p(m,k,S,"≰","\\nleq",!0);p(m,v,dr," ","\\ ");p(m,v,dr," ","\\space");p(m,v,dr," ","\\nobreakspace");p(N,v,dr," ","\\ ");p(N,v,dr," "," ");p(N,v,dr," ","\\space");p(N,v,dr," ","\\nobreakspace");p(m,v,dr,"","\\nobreak");p(m,v,dr,"","\\allowbreak");p(m,v,es,",",",");p(m,v,es,";",";");p(m,k,F,"⊼","\\barwedge",!0);p(m,k,F,"⊻","\\veebar",!0);p(m,v,F,"⊙","\\odot",!0);p(m,v,F,"⊕","\\oplus",!0);p(m,v,F,"⊗","\\otimes",!0);p(m,v,M,"∂","\\partial",!0);p(m,v,F,"⊘","\\oslash",!0);p(m,k,F,"⊚","\\circledcirc",!0);p(m,k,F,"⊡","\\boxdot",!0);p(m,v,F,"△","\\bigtriangleup");p(m,v,F,"▽","\\bigtriangledown");p(m,v,F,"†","\\dagger");p(m,v,F,"⋄","\\diamond");p(m,v,F,"⋆","\\star");p(m,v,F,"◃","\\triangleleft");p(m,v,F,"▹","\\triangleright");p(m,v,dt,"{","\\{");p(N,v,M,"{","\\{");p(N,v,M,"{","\\textbraceleft");p(m,v,nt,"}","\\}");p(N,v,M,"}","\\}");p(N,v,M,"}","\\textbraceright");p(m,v,dt,"{","\\lbrace");p(m,v,nt,"}","\\rbrace");p(m,v,dt,"[","\\lbrack",!0);p(N,v,M,"[","\\lbrack",!0);p(m,v,nt,"]","\\rbrack",!0);p(N,v,M,"]","\\rbrack",!0);p(m,v,dt,"(","\\lparen",!0);p(m,v,nt,")","\\rparen",!0);p(N,v,M,"<","\\textless",!0);p(N,v,M,">","\\textgreater",!0);p(m,v,dt,"⌊","\\lfloor",!0);p(m,v,nt,"⌋","\\rfloor",!0);p(m,v,dt,"⌈","\\lceil",!0);p(m,v,nt,"⌉","\\rceil",!0);p(m,v,M,"\\","\\backslash");p(m,v,M,"∣","|");p(m,v,M,"∣","\\vert");p(N,v,M,"|","\\textbar",!0);p(m,v,M,"∥","\\|");p(m,v,M,"∥","\\Vert");p(N,v,M,"∥","\\textbardbl");p(N,v,M,"~","\\textasciitilde");p(N,v,M,"\\","\\textbackslash");p(N,v,M,"^","\\textasciicircum");p(m,v,S,"↑","\\uparrow",!0);p(m,v,S,"⇑","\\Uparrow",!0);p(m,v,S,"↓","\\downarrow",!0);p(m,v,S,"⇓","\\Downarrow",!0);p(m,v,S,"↕","\\updownarrow",!0);p(m,v,S,"⇕","\\Updownarrow",!0);p(m,v,Ie,"∐","\\coprod");p(m,v,Ie,"⋁","\\bigvee");p(m,v,Ie,"⋀","\\bigwedge");p(m,v,Ie,"⨄","\\biguplus");p(m,v,Ie,"⋂","\\bigcap");p(m,v,Ie,"⋃","\\bigcup");p(m,v,Ie,"∫","\\int");p(m,v,Ie,"∫","\\intop");p(m,v,Ie,"∬","\\iint");p(m,v,Ie,"∭","\\iiint");p(m,v,Ie,"∏","\\prod");p(m,v,Ie,"∑","\\sum");p(m,v,Ie,"⨂","\\bigotimes");p(m,v,Ie,"⨁","\\bigoplus");p(m,v,Ie,"⨀","\\bigodot");p(m,v,Ie,"∮","\\oint");p(m,v,Ie,"∯","\\oiint");p(m,v,Ie,"∰","\\oiiint");p(m,v,Ie,"⨆","\\bigsqcup");p(m,v,Ie,"∫","\\smallint");p(N,v,Xn,"…","\\textellipsis");p(m,v,Xn,"…","\\mathellipsis");p(N,v,Xn,"…","\\ldots",!0);p(m,v,Xn,"…","\\ldots",!0);p(m,v,Xn,"⋯","\\@cdots",!0);p(m,v,Xn,"⋱","\\ddots",!0);p(m,v,M,"⋮","\\varvdots");p(N,v,M,"⋮","\\varvdots");p(m,v,be,"ˊ","\\acute");p(m,v,be,"ˋ","\\grave");p(m,v,be,"¨","\\ddot");p(m,v,be,"~","\\tilde");p(m,v,be,"ˉ","\\bar");p(m,v,be,"˘","\\breve");p(m,v,be,"ˇ","\\check");p(m,v,be,"^","\\hat");p(m,v,be,"⃗","\\vec");p(m,v,be,"˙","\\dot");p(m,v,be,"˚","\\mathring");p(m,v,X,"","\\@imath");p(m,v,X,"","\\@jmath");p(m,v,M,"ı","ı");p(m,v,M,"ȷ","ȷ");p(N,v,M,"ı","\\i",!0);p(N,v,M,"ȷ","\\j",!0);p(N,v,M,"ß","\\ss",!0);p(N,v,M,"æ","\\ae",!0);p(N,v,M,"œ","\\oe",!0);p(N,v,M,"ø","\\o",!0);p(N,v,M,"Æ","\\AE",!0);p(N,v,M,"Œ","\\OE",!0);p(N,v,M,"Ø","\\O",!0);p(N,v,be,"ˊ","\\'");p(N,v,be,"ˋ","\\`");p(N,v,be,"ˆ","\\^");p(N,v,be,"˜","\\~");p(N,v,be,"ˉ","\\=");p(N,v,be,"˘","\\u");p(N,v,be,"˙","\\.");p(N,v,be,"¸","\\c");p(N,v,be,"˚","\\r");p(N,v,be,"ˇ","\\v");p(N,v,be,"¨",'\\"');p(N,v,be,"˝","\\H");p(N,v,be,"◯","\\textcircled");var z1={"--":!0,"---":!0,"``":!0,"''":!0};p(N,v,M,"–","--",!0);p(N,v,M,"–","\\textendash");p(N,v,M,"—","---",!0);p(N,v,M,"—","\\textemdash");p(N,v,M,"‘","`",!0);p(N,v,M,"‘","\\textquoteleft");p(N,v,M,"’","'",!0);p(N,v,M,"’","\\textquoteright");p(N,v,M,"“","``",!0);p(N,v,M,"“","\\textquotedblleft");p(N,v,M,"”","''",!0);p(N,v,M,"”","\\textquotedblright");p(m,v,M,"°","\\degree",!0);p(N,v,M,"°","\\degree");p(N,v,M,"°","\\textdegree",!0);p(m,v,M,"£","\\pounds");p(m,v,M,"£","\\mathsterling",!0);p(N,v,M,"£","\\pounds");p(N,v,M,"£","\\textsterling",!0);p(m,k,M,"✠","\\maltese");p(N,k,M,"✠","\\maltese");var Jm='0123456789/@."';for(Yo=0;Yo<Jm.length;Yo++)sc=Jm.charAt(Yo),p(m,v,M,sc,sc);var sc,Yo,Xm='0123456789!@*()-=+";:?/.,';for(Zo=0;Zo<Xm.length;Zo++)oc=Xm.charAt(Zo),p(N,v,M,oc,oc);var oc,Zo,ca="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";for(Qo=0;Qo<ca.length;Qo++)Vi=ca.charAt(Qo),p(m,v,X,Vi,Vi),p(N,v,M,Vi,Vi);var Vi,Qo;p(m,k,M,"C","ℂ");p(N,k,M,"C","ℂ");p(m,k,M,"H","ℍ");p(N,k,M,"H","ℍ");p(m,k,M,"N","ℕ");p(N,k,M,"N","ℕ");p(m,k,M,"P","ℙ");p(N,k,M,"P","ℙ");p(m,k,M,"Q","ℚ");p(N,k,M,"Q","ℚ");p(m,k,M,"R","ℝ");p(N,k,M,"R","ℝ");p(m,k,M,"Z","ℤ");p(N,k,M,"Z","ℤ");p(m,v,X,"h","ℎ");p(N,v,X,"h","ℎ");var _;for(Xe=0;Xe<ca.length;Xe++)xe=ca.charAt(Xe),_=String.fromCharCode(55349,56320+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_),_=String.fromCharCode(55349,56372+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_),_=String.fromCharCode(55349,56424+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_),_=String.fromCharCode(55349,56580+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_),_=String.fromCharCode(55349,56684+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_),_=String.fromCharCode(55349,56736+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_),_=String.fromCharCode(55349,56788+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_),_=String.fromCharCode(55349,56840+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_),_=String.fromCharCode(55349,56944+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_),Xe<26&&(_=String.fromCharCode(55349,56632+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_),_=String.fromCharCode(55349,56476+Xe),p(m,v,X,xe,_),p(N,v,M,xe,_));var xe,Xe;_="𝕜";p(m,v,X,"k",_);p(N,v,M,"k",_);for(Tr=0;Tr<10;Tr++)ar=Tr.toString(),_=String.fromCharCode(55349,57294+Tr),p(m,v,X,ar,_),p(N,v,M,ar,_),_=String.fromCharCode(55349,57314+Tr),p(m,v,X,ar,_),p(N,v,M,ar,_),_=String.fromCharCode(55349,57324+Tr),p(m,v,X,ar,_),p(N,v,M,ar,_),_=String.fromCharCode(55349,57334+Tr),p(m,v,X,ar,_),p(N,v,M,ar,_);var ar,Tr,xc="ÐÞþ";for(ea=0;ea<xc.length;ea++)Wi=xc.charAt(ea),p(m,v,X,Wi,Wi),p(N,v,M,Wi,Wi);var Wi,ea,wc={mathClass:"mathbf",textClass:"textbf",font:"Main-Bold"},_m={mathClass:"mathnormal",textClass:"textit",font:"Math-Italic"},Ym={mathClass:"boldsymbol",textClass:"boldsymbol",font:"Main-BoldItalic"},Ov={mathClass:"mathscr",textClass:"textscr",font:"Script-Regular"},on={mathClass:"",textClass:"",font:""},Zm={mathClass:"mathfrak",textClass:"textfrak",font:"Fraktur-Regular"},Qm={mathClass:"mathbb",textClass:"textbb",font:"AMS-Regular"},e1={mathClass:"mathboldfrak",textClass:"textboldfrak",font:"Fraktur-Regular"},kc={mathClass:"mathsf",textClass:"textsf",font:"SansSerif-Regular"},Sc={mathClass:"mathboldsf",textClass:"textboldsf",font:"SansSerif-Bold"},t1={mathClass:"mathitsf",textClass:"textitsf",font:"SansSerif-Italic"},Mc={mathClass:"mathtt",textClass:"texttt",font:"Typewriter-Regular"},r1=[wc,wc,_m,_m,Ym,Ym,Ov,on,on,on,Zm,Zm,Qm,Qm,e1,e1,kc,kc,Sc,Sc,t1,t1,on,on,Mc,Mc],Rv=[wc,on,kc,Sc,Mc],Dv=r=>{var e=r.charCodeAt(0),t=r.charCodeAt(1),n=(e-55296)*1024+(t-56320)+65536;if(119808<=n&&n<120484){var i=Math.floor((n-119808)/26);return r1[i]}else if(120782<=n&&n<=120831){var s=Math.floor((n-120782)/10);return Rv[s]}else{if(n===120485||n===120486)return r1[0];if(120486<n&&n<120782)return on;throw new D("Unsupported character: "+r)}},pa=function(e,t,n){if(ve[n][e]){var i=ve[n][e].replace;i&&(e=i)}return{value:e,metrics:Hc(e,t,n)}},et=function(e,t,n,i,s){var o=pa(e,t,n),a=o.metrics;e=o.value;var l;if(a){var c=a.italic;(n==="text"||i&&i.font==="mathit")&&(c=0),l=new rt(e,a.height,a.depth,c,a.skew,a.width,s)}else typeof console<"u"&&console.warn("No character metrics "+("for '"+e+"' in style '"+t+"' and mode '"+n+"'")),l=new rt(e,0,0,0,0,0,s);if(i){l.maxFontSize=i.sizeMultiplier,i.style.isTight()&&l.classes.push("mtight");var u=i.getColor();u&&(l.style.color=u)}return l},Fc=function(e,t,n,i){return i===void 0&&(i=[]),n.font==="boldsymbol"&&pa(e,"Main-Bold",t).metrics?et(e,"Main-Bold",t,n,i.concat(["mathbf"])):e==="\\"||ve[t][e].font==="main"?et(e,"Main-Regular",t,n,i):et(e,"AMS-Regular",t,n,i.concat(["amsrm"]))},Iv=function(e,t,n){return n!=="textord"&&pa(e,"Math-BoldItalic",t).metrics?{fontName:"Math-BoldItalic",fontClass:"boldsymbol"}:{fontName:"Main-Bold",fontClass:"mathbf"}},ma=function(e,t){var n=e.type==="mathord"?"mathord":"textord",i=e.mode,s=e.text,o=["mord"],a=t.font,l=t.fontFamily,c=t.fontWeight,u=t.fontShape,d=i==="math"||i==="text"&&!!a,h=d?a:l,f="",g="";if(s.charCodeAt(0)===55349){var y=Dv(s);f=y.font,g=y[i+"Class"]}if(f)return et(s,f,i,t,o.concat(g));if(h){var b,w;if(h==="boldsymbol"){var C=Iv(s,i,n);b=C.fontName,w=[C.fontClass]}else d?(b=Cc[a].fontName,w=[a]):(b=ta(l,c,u),w=[l,c,u]);if(pa(s,b,i).metrics)return et(s,b,i,t,o.concat(w));if(Object.prototype.hasOwnProperty.call(z1,s)&&b.slice(0,10)==="Typewriter"){for(var A=[],T=0;T<s.length;T++)A.push(et(s[T],b,i,t,o.concat(w)));return hr(A)}}if(n==="mathord")return et(s,"Math-Italic",i,t,o.concat(["mathnormal"]));if(n==="textord"){var z=ve[i][s]&&ve[i][s].font;if(z==="ams"){var q=ta("amsrm",c,u);return et(s,q,i,t,o.concat("amsrm",c,u))}else if(z==="main"||!z){var V=ta("textrm",c,u);return et(s,V,i,t,o.concat(c,u))}else{var P=ta(z,c,u);return et(s,P,i,t,o.concat(P,c,u))}}else throw new Error("unexpected type: "+n+" in makeOrd")},zv=(r,e)=>{if(Or(r.classes)!==Or(e.classes)||r.skew!==e.skew||r.maxFontSize!==e.maxFontSize||r.italic!==0&&r.hasClass("mathnormal"))return!1;if(r.classes.length===1){var t=r.classes[0];if(t==="mbin"||t==="mord")return!1}for(var n of Object.keys(r.style))if(r.style[n]!==e.style[n])return!1;for(var i of Object.keys(e.style))if(r.style[i]!==e.style[i])return!1;return!0},L1=r=>{for(var e=0;e<r.length-1;e++){var t=r[e],n=r[e+1];t instanceof rt&&n instanceof rt&&zv(t,n)&&(t.text+=n.text,t.height=Math.max(t.height,n.height),t.depth=Math.max(t.depth,n.depth),t.italic=n.italic,r.splice(e+1,1),e--)}return r},qc=function(e){for(var t=0,n=0,i=0,s=0;s<e.children.length;s++){var o=e.children[s];o.height>t&&(t=o.height),o.depth>n&&(n=o.depth),o.maxFontSize>i&&(i=o.maxFontSize)}e.height=t,e.depth=n,e.maxFontSize=i},O=function(e,t,n,i){var s=new Rr(e,t,n,i);return qc(s),s},Dr=(r,e,t,n)=>new Rr(r,e,t,n),Gn=function(e,t,n){var i=O([e],[],t);return i.height=Math.max(n||t.fontMetrics().defaultRuleThickness,t.minRuleThickness),i.style.borderBottomWidth=L(i.height),i.maxFontSize=1,i},Lv=function(e,t,n,i){var s=new Kn(e,t,n,i);return qc(s),s},hr=function(e){var t=new Nr(e);return qc(t),t},Jn=function(e,t){return e instanceof Nr?O([],[e],t):e},Bv=function(e){if(e.positionType==="individualShift"){for(var t=e.children,n=[t[0]],i=-t[0].shift-t[0].elem.depth,s=i,o=1;o<t.length;o++){var a=-t[o].shift-s-t[o].elem.depth,l=a-(t[o-1].elem.height+t[o-1].elem.depth);s=s+a,n.push({type:"kern",size:l}),n.push(t[o])}return{children:n,depth:i}}var c;if(e.positionType==="top"){for(var u=e.positionData,d=0;d<e.children.length;d++){var h=e.children[d];u-=h.type==="kern"?h.size:h.elem.height+h.elem.depth}c=u}else if(e.positionType==="bottom")c=-e.positionData;else{var f=e.children[0];if(f.type!=="elem")throw new Error('First child must have type "elem".');if(e.positionType==="shift")c=-f.elem.depth-e.positionData;else if(e.positionType==="firstBaseline")c=-f.elem.depth;else throw new Error("Invalid positionType "+e.positionType+".")}return{children:e.children,depth:c}},le=function(e,t){for(var n=Bv(e),i=n.children,s=n.depth,o=0,a=0;a<i.length;a++){var l=i[a];if(l.type==="elem"){var c=l.elem;o=Math.max(o,c.maxFontSize,c.height)}}o+=2;var u=O(["pstrut"],[]);u.style.height=L(o);for(var d=[],h=s,f=s,g=s,y=0;y<i.length;y++){var b=i[y];if(b.type==="kern")g+=b.size;else{var w=b.elem,C=b.wrapperClasses||[],A=b.wrapperStyle||{},T=O(C,[u,w],void 0,A);T.style.top=L(-o-g-w.depth),b.marginLeft&&(T.style.marginLeft=b.marginLeft),b.marginRight&&(T.style.marginRight=b.marginRight),d.push(T),g+=w.height+w.depth}h=Math.min(h,g),f=Math.max(f,g)}var z=O(["vlist"],d);z.style.height=L(f);var q;if(h<0){var V=O([],[]),P=O(["vlist"],[V]);P.style.height=L(-h);var j=O(["vlist-s"],[new rt("​")]);q=[O(["vlist-r"],[z,j]),O(["vlist-r"],[P])]}else q=[O(["vlist-r"],[z])];var W=O(["vlist-t"],q);return q.length===2&&W.classes.push("vlist-t2"),W.height=f,W.depth=-h,W},B1=(r,e)=>{var t=O(["mspace"],[],e),n=ke(r,e);return t.style.marginRight=L(n),t},ta=(r,e,t)=>{var n,i;switch(r){case"amsrm":n="AMS";break;case"textrm":n="Main";break;case"textsf":n="SansSerif";break;case"texttt":n="Typewriter";break;default:n=r}return e==="textbf"&&t==="textit"?i="BoldItalic":e==="textbf"?i="Bold":t==="textit"?i="Italic":i="Regular",n+"-"+i},Cc={mathbf:{variant:"bold",fontName:"Main-Bold"},mathrm:{variant:"normal",fontName:"Main-Regular"},textit:{variant:"italic",fontName:"Main-Italic"},mathit:{variant:"italic",fontName:"Main-Italic"},mathnormal:{variant:"italic",fontName:"Math-Italic"},mathsfit:{variant:"sans-serif-italic",fontName:"SansSerif-Italic"},mathbb:{variant:"double-struck",fontName:"AMS-Regular"},mathcal:{variant:"script",fontName:"Caligraphic-Regular"},mathfrak:{variant:"fraktur",fontName:"Fraktur-Regular"},mathscr:{variant:"script",fontName:"Script-Regular"},mathsf:{variant:"sans-serif",fontName:"SansSerif-Regular"},mathtt:{variant:"monospace",fontName:"Typewriter-Regular"}},P1={vec:["vec",.471,.714],oiintSize1:["oiintSize1",.957,.499],oiintSize2:["oiintSize2",1.472,.659],oiiintSize1:["oiiintSize1",1.304,.499],oiiintSize2:["oiiintSize2",1.98,.659]},$1=function(e,t){var n=P1[e],i=n[0],s=n[1],o=n[2],a=new jt(i),l=new Et([a],{width:L(s),height:L(o),style:"width:"+L(s),viewBox:"0 0 "+1e3*s+" "+1e3*o,preserveAspectRatio:"xMinYMin"}),c=Dr(["katex-overlay"],[l],t);return c.height=o,c.style.height=L(o),c.style.width=L(s),c},we={number:3,unit:"mu"},sn={number:4,unit:"mu"},lr={number:5,unit:"mu"},Pv={mord:{mop:we,mbin:sn,mrel:lr,minner:we},mop:{mord:we,mop:we,mrel:lr,minner:we},mbin:{mord:sn,mop:sn,mopen:sn,minner:sn},mrel:{mord:lr,mop:lr,mopen:lr,minner:lr},mopen:{},mclose:{mop:we,mbin:sn,mrel:lr,minner:we},mpunct:{mord:we,mop:we,mrel:lr,mopen:we,mclose:we,mpunct:we,minner:we},minner:{mord:we,mop:we,mbin:sn,mrel:lr,mopen:we,mpunct:we,minner:we}},$v={mord:{mop:we},mop:{mord:we,mop:we},mbin:{},mrel:{},mopen:{},mclose:{mop:we},mpunct:{},minner:{mop:we}},H1={},_i={},Yi={};function H(r){for(var e=r.type,t=r.names,n=r.htmlBuilder,i=r.mathmlBuilder,s=0;s<t.length;++s)H1[t[s]]=r;e&&(n&&(_i[e]=n),i&&(Yi[e]=i))}function an(r){var e=r.type,t=r.htmlBuilder,n=r.mathmlBuilder;t&&(_i[e]=t),n&&(Yi[e]=n)}var Zi=function(e){return e.type==="ordgroup"&&e.body.length===1?e.body[0]:e},De=function(e){return e.type==="ordgroup"?e.body:[e]},Hv=new Set(["leftmost","mbin","mopen","mrel","mop","mpunct"]),Fv=new Set(["rightmost","mrel","mclose","mpunct"]),qv={display:Y.DISPLAY,text:Y.TEXT,script:Y.SCRIPT,scriptscript:Y.SCRIPTSCRIPT},jv={mord:"mord",mop:"mop",mbin:"mbin",mrel:"mrel",mopen:"mopen",mclose:"mclose",mpunct:"mpunct",minner:"minner"},Be=function(e,t,n,i){i===void 0&&(i=[null,null]);for(var s=[],o=0;o<e.length;o++){var a=ae(e[o],t);if(a instanceof Nr){var l=a.children;s.push(...l)}else s.push(a)}if(L1(s),!n)return s;var c=t;if(e.length===1){var u=e[0];u.type==="sizing"?c=t.havingSize(u.size):u.type==="styling"&&(c=t.havingStyle(qv[u.style]))}var d=O([i[0]||"leftmost"],[],t),h=O([i[1]||"rightmost"],[],t),f=n==="root";return Ac(s,(g,y)=>{var b=y.classes[0],w=g.classes[0];b==="mbin"&&Fv.has(w)?y.classes[0]="mord":w==="mbin"&&Hv.has(b)&&(g.classes[0]="mord")},{node:d},h,f),Ac(s,(g,y)=>{var b,w,C=Ec(y),A=Ec(g),T=C&&A?g.hasClass("mtight")?(b=$v[C])==null?void 0:b[A]:(w=Pv[C])==null?void 0:w[A]:null;if(T)return B1(T,c)},{node:d},h,f),s},Ac=function(e,t,n,i,s){i&&e.push(i);for(var o=0;o<e.length;o++){var a=e[o],l=F1(a);if(l){Ac(l.children,t,n,null,s);continue}var c=!a.hasClass("mspace");if(c){var u=t(a,n.node);u&&(n.insertAfter?n.insertAfter(u):(e.unshift(u),o++))}c?n.node=a:s&&a.hasClass("katex-newline")&&(n.node=O(["leftmost"])),n.insertAfter=(d=>h=>{e.splice(d+1,0,h),o++})(o)}i&&e.pop()},F1=function(e){return e instanceof Nr||e instanceof Kn||e instanceof Rr&&e.hasClass("enclosing")?e:null},Tc=function(e,t){var n=F1(e);if(n){var i=n.children;if(i.length){if(t==="right")return Tc(i[i.length-1],"right");if(t==="left")return Tc(i[0],"left")}}return e},Ec=function(e,t){if(!e)return null;t&&(e=Tc(e,t));var n=e.classes[0];return jv[n]||null},Qi=function(e,t){var n=["nulldelimiter"].concat(e.baseSizingClasses());return O(t.concat(n))},ae=function(e,t,n){if(!e)return O();if(_i[e.type]){var i=_i[e.type](e,t);if(n&&t.size!==n.size){i=O(t.sizingClasses(n),[i],t);var s=t.sizeMultiplier/n.sizeMultiplier;i.height*=s,i.depth*=s}return i}else throw new D("Got group of unknown type: '"+e.type+"'")};function ra(r,e){var t=O(["katex-base"],r,e),n=O(["katex-strut"]);return n.style.height=L(t.height+t.depth),t.depth&&(n.style.verticalAlign=L(-t.depth)),t.children.unshift(n),t}function Nc(r,e){var t=null;r.length===1&&r[0].type==="tag"&&(t=r[0].tag,r=r[0].body);var n=Be(r,e,"root"),i;n.length===2&&n[1].hasClass("katex-tag")&&(i=n.pop());for(var s=[],o=[],a=0;a<n.length;a++)if(o.push(n[a]),n[a].hasClass("mbin")||n[a].hasClass("mrel")||n[a].hasClass("allowbreak")){for(var l=!1;a<n.length-1&&n[a+1].hasClass("mspace")&&!n[a+1].hasClass("katex-newline");)a++,o.push(n[a]),n[a].hasClass("nobreak")&&(l=!0);l||(s.push(ra(o,e)),o=[])}else n[a].hasClass("katex-newline")&&(o.pop(),o.length>0&&(s.push(ra(o,e)),o=[]),s.push(n[a]));o.length>0&&s.push(ra(o,e));var c;t?(c=ra(Be(t,e,!0),e),c.classes=["katex-tag"],s.push(c)):i&&s.push(i);var u=O(["katex-html"],s);if(u.setAttribute("aria-hidden","true"),c){var d=c.children[0];d.style.height=L(u.height+u.depth),u.depth&&(d.style.verticalAlign=L(-u.depth))}return u}function q1(r){return new Nr(r)}var I=class{constructor(e,t,n){this.type=void 0,this.attributes=void 0,this.children=void 0,this.classes=void 0,this.type=e,this.attributes={},this.children=t||[],this.classes=n||[]}setAttribute(e,t){this.attributes[e]=t}getAttribute(e){return this.attributes[e]}toNode(){var e=document.createElementNS("http://www.w3.org/1998/Math/MathML",this.type);for(var t of Object.entries(this.attributes)){var n=t[0],i=t[1];e.setAttribute(n,i)}this.classes.length>0&&(e.className=Or(this.classes));for(var s=0;s<this.children.length;s++)if(this.children[s]instanceof Ce&&this.children[s+1]instanceof Ce){for(var o=this.children[s].toText()+this.children[++s].toText();this.children[s+1]instanceof Ce;)o+=this.children[++s].toText();e.appendChild(new Ce(o).toNode())}else e.appendChild(this.children[s].toNode());return e}toMarkup(){var e="<"+this.type;for(var t of Object.entries(this.attributes)){var n=t[0],i=t[1];e+=" "+n+'="',e+=_e(i),e+='"'}this.classes.length>0&&(e+=' class ="'+_e(Or(this.classes))+'"'),e+=">";for(var s=0;s<this.children.length;s++)e+=this.children[s].toMarkup();return e+="</"+this.type+">",e}toText(){return this.children.map(e=>e.toText()).join("")}},Ce=class{constructor(e){this.text=void 0,this.text=e}toNode(){return document.createTextNode(this.text)}toMarkup(){return _e(this.toText())}toText(){return this.text}},ua=class{constructor(e){this.width=void 0,this.character=void 0,this.width=e,e>=.05555&&e<=.05556?this.character=" ":e>=.1666&&e<=.1667?this.character=" ":e>=.2222&&e<=.2223?this.character=" ":e>=.2777&&e<=.2778?this.character="  ":e>=-.05556&&e<=-.05555?this.character=" ⁣":e>=-.1667&&e<=-.1666?this.character=" ⁣":e>=-.2223&&e<=-.2222?this.character=" ⁣":e>=-.2778&&e<=-.2777?this.character=" ⁣":this.character=null}toNode(){if(this.character)return document.createTextNode(this.character);var e=document.createElementNS("http://www.w3.org/1998/Math/MathML","mspace");return e.setAttribute("width",L(this.width)),e}toMarkup(){return this.character?"<mtext>"+this.character+"</mtext>":'<mspace width="'+L(this.width)+'"/>'}toText(){return this.character?this.character:" "}},Vv=new Set(["\\imath","\\jmath"]),Wv=new Set(["mrow","mtable"]),bt=function(e,t,n){var i,s;return ve[t][e]&&ve[t][e].replace&&e.charCodeAt(0)!==55349&&!(Object.prototype.hasOwnProperty.call(z1,e)&&((n==null||(i=n.fontFamily)==null?void 0:i.slice(4,6))==="tt"||(n==null||(s=n.font)==null?void 0:s.slice(4,6))==="tt"))&&(e=ve[t][e].replace),new Ce(e)},jc=function(e){return e.length===1?e[0]:new I("mrow",e)},Uv={mathit:"italic",boldsymbol:r=>r.type==="textord"?"bold":"bold-italic",mathbf:"bold",mathbb:"double-struck",mathsfit:"sans-serif-italic",mathfrak:"fraktur",mathscr:"script",mathcal:"script",mathsf:"sans-serif",mathtt:"monospace"},Vc=(r,e)=>{if(r.mode==="text"){if(e.fontFamily==="texttt")return"monospace";if(e.fontFamily==="textsf")return e.fontShape==="textit"&&e.fontWeight==="textbf"?"sans-serif-bold-italic":e.fontShape==="textit"?"sans-serif-italic":e.fontWeight==="textbf"?"bold-sans-serif":"sans-serif";if(e.fontShape==="textit"&&e.fontWeight==="textbf")return"bold-italic";if(e.fontShape==="textit")return"italic";if(e.fontWeight==="textbf")return"bold"}var t=e.font;if(!t||t==="mathnormal")return null;var n=r.mode,i=Uv[t];if(i)return typeof i=="function"?i(r):i;var s=r.text;if(Vv.has(s))return null;if(ve[n][s]){var o=ve[n][s].replace;o&&(s=o)}var a=Cc[t].fontName;return Hc(s,a,n)?Cc[t].variant:null};function ac(r){if(!r)return!1;if(r.type==="mi"&&r.children.length===1){var e=r.children[0];return e instanceof Ce&&e.text==="."}else if(r.type==="mo"&&r.children.length===1&&r.getAttribute("separator")==="true"&&r.getAttribute("lspace")==="0em"&&r.getAttribute("rspace")==="0em"){var t=r.children[0];return t instanceof Ce&&t.text===","}else return!1}var ht=function(e,t,n){if(e.length===1){var i=ue(e[0],t);return n&&i instanceof I&&i.type==="mo"&&(i.setAttribute("lspace","0em"),i.setAttribute("rspace","0em")),[i]}for(var s=[],o,a=0;a<e.length;a++){var l=ue(e[a],t);if(l instanceof I&&o instanceof I){if(l.type==="mtext"&&o.type==="mtext"&&l.getAttribute("mathvariant")===o.getAttribute("mathvariant")){o.children.push(...l.children);continue}else if(l.type==="mn"&&o.type==="mn"){o.children.push(...l.children);continue}else if(ac(l)&&o.type==="mn"){o.children.push(...l.children);continue}else if(l.type==="mn"&&ac(o))l.children=[...o.children,...l.children],s.pop();else if((l.type==="msup"||l.type==="msub")&&l.children.length>=1&&(o.type==="mn"||ac(o))){var c=l.children[0];c instanceof I&&c.type==="mn"&&(c.children=[...o.children,...c.children],s.pop())}else if(o.type==="mi"&&o.children.length===1){var u=o.children[0];if(u instanceof Ce&&u.text==="̸"&&(l.type==="mo"||l.type==="mi"||l.type==="mn")){var d=l.children[0];d instanceof Ce&&d.text.length>0&&(d.text=d.text.slice(0,1)+"̸"+d.text.slice(1),s.pop())}}}s.push(l),o=l}return s},Ir=function(e,t,n){return jc(ht(e,t,n))},ue=function(e,t){if(!e)return new I("mrow");if(Yi[e.type])return Yi[e.type](e,t);throw new D("Got group of unknown type: '"+e.type+"'")};function n1(r,e,t,n,i){var s=ht(r,t),o;s.length===1&&s[0]instanceof I&&Wv.has(s[0].type)?o=s[0]:o=new I("mrow",s);var a=new I("annotation",[new Ce(e)]);a.setAttribute("encoding","application/x-tex");var l=new I("semantics",[o,a]),c=new I("math",[l]);c.setAttribute("xmlns","http://www.w3.org/1998/Math/MathML"),n&&c.setAttribute("display","block");var u=i?"katex":"katex-mathml";return O([u],[c])}var Kv=[[1,1,1],[2,1,1],[3,1,1],[4,2,1],[5,2,1],[6,3,1],[7,4,2],[8,6,3],[9,7,6],[10,8,7],[11,10,9]],i1=[.5,.6,.7,.8,.9,1,1.2,1.44,1.728,2.074,2.488],s1=function(e,t){return t.size<2?e:Kv[e-1][t.size-1]},da=class r{constructor(e){this.style=void 0,this.color=void 0,this.size=void 0,this.textSize=void 0,this.phantom=void 0,this.font=void 0,this.fontFamily=void 0,this.fontWeight=void 0,this.fontShape=void 0,this.sizeMultiplier=void 0,this.maxSize=void 0,this.minRuleThickness=void 0,this._fontMetrics=void 0,this.style=e.style,this.color=e.color,this.size=e.size||r.BASESIZE,this.textSize=e.textSize||this.size,this.phantom=!!e.phantom,this.font=e.font||"",this.fontFamily=e.fontFamily||"",this.fontWeight=e.fontWeight||"",this.fontShape=e.fontShape||"",this.sizeMultiplier=i1[this.size-1],this.maxSize=e.maxSize,this.minRuleThickness=e.minRuleThickness,this._fontMetrics=void 0}extend(e){var t={style:this.style,size:this.size,textSize:this.textSize,color:this.color,phantom:this.phantom,font:this.font,fontFamily:this.fontFamily,fontWeight:this.fontWeight,fontShape:this.fontShape,maxSize:this.maxSize,minRuleThickness:this.minRuleThickness};return Object.assign(t,e),new r(t)}havingStyle(e){return this.style===e?this:this.extend({style:e,size:s1(this.textSize,e)})}havingCrampedStyle(){return this.havingStyle(this.style.cramp())}havingSize(e){return this.size===e&&this.textSize===e?this:this.extend({style:this.style.text(),size:e,textSize:e,sizeMultiplier:i1[e-1]})}havingBaseStyle(e){e=e||this.style.text();var t=s1(r.BASESIZE,e);return this.size===t&&this.textSize===r.BASESIZE&&this.style===e?this:this.extend({style:e,size:t})}havingBaseSizing(){var e;switch(this.style.id){case 4:case 5:e=3;break;case 6:case 7:e=1;break;default:e=6}return this.extend({style:this.style.text(),size:e})}withColor(e){return this.extend({color:e})}withPhantom(){return this.extend({phantom:!0})}withFont(e){return this.extend({font:e})}withTextFontFamily(e){return this.extend({fontFamily:e,font:""})}withTextFontWeight(e){return this.extend({fontWeight:e,font:""})}withTextFontShape(e){return this.extend({fontShape:e,font:""})}sizingClasses(e){return e.size!==this.size?["katex-sizing","reset-size"+e.size,"size"+this.size]:[]}baseSizingClasses(){return this.size!==r.BASESIZE?["katex-sizing","reset-size"+this.size,"size"+r.BASESIZE]:[]}fontMetrics(){return this._fontMetrics||(this._fontMetrics=Nv(this.size)),this._fontMetrics}getColor(){return this.phantom?"transparent":this.color}};da.BASESIZE=6;var j1=function(e){return new da({style:e.displayMode?Y.DISPLAY:Y.TEXT,maxSize:e.maxSize,minRuleThickness:e.minRuleThickness})},V1=function(e,t){if(t.displayMode){var n=["katex-display"];t.leqno&&n.push("leqno"),t.fleqn&&n.push("fleqn"),e=O(n,[e])}return e},Gv=function(e,t,n){var i=j1(n),s;if(n.output==="mathml")return n1(e,t,i,n.displayMode,!0);if(n.output==="html"){var o=Nc(e,i);s=O(["katex"],[o])}else{var a=n1(e,t,i,n.displayMode,!1),l=Nc(e,i);s=O(["katex"],[a,l])}return V1(s,n)},Jv=function(e,t,n){var i=j1(n),s=Nc(e,i),o=O(["katex"],[s]);return V1(o,n)},Xv={widehat:"^",widecheck:"ˇ",widetilde:"~",utilde:"~",overleftarrow:"←",underleftarrow:"←",xleftarrow:"←",overrightarrow:"→",underrightarrow:"→",xrightarrow:"→",underbrace:"⏟",overbrace:"⏞",underbracket:"⎵",overbracket:"⎴",overgroup:"⏠",undergroup:"⏡",overleftrightarrow:"↔",underleftrightarrow:"↔",xleftrightarrow:"↔",Overrightarrow:"⇒",xRightarrow:"⇒",overleftharpoon:"↼",xleftharpoonup:"↼",overrightharpoon:"⇀",xrightharpoonup:"⇀",xLeftarrow:"⇐",xLeftrightarrow:"⇔",xhookleftarrow:"↩",xhookrightarrow:"↪",xmapsto:"↦",xrightharpoondown:"⇁",xleftharpoondown:"↽",xrightleftharpoons:"⇌",xleftrightharpoons:"⇋",xtwoheadleftarrow:"↞",xtwoheadrightarrow:"↠",xlongequal:"=",xtofrom:"⇄",xrightleftarrows:"⇄",xrightequilibrium:"⇌",xleftequilibrium:"⇋","\\cdrightarrow":"→","\\cdleftarrow":"←","\\cdlongequal":"="},ga=function(e){var t=new I("mo",[new Ce(Xv[e.replace(/^\\/,"")])]);return t.setAttribute("stretchy","true"),t},_v={overrightarrow:[["rightarrow"],.888,522,"xMaxYMin"],overleftarrow:[["leftarrow"],.888,522,"xMinYMin"],underrightarrow:[["rightarrow"],.888,522,"xMaxYMin"],underleftarrow:[["leftarrow"],.888,522,"xMinYMin"],xrightarrow:[["rightarrow"],1.469,522,"xMaxYMin"],"\\cdrightarrow":[["rightarrow"],3,522,"xMaxYMin"],xleftarrow:[["leftarrow"],1.469,522,"xMinYMin"],"\\cdleftarrow":[["leftarrow"],3,522,"xMinYMin"],Overrightarrow:[["doublerightarrow"],.888,560,"xMaxYMin"],xRightarrow:[["doublerightarrow"],1.526,560,"xMaxYMin"],xLeftarrow:[["doubleleftarrow"],1.526,560,"xMinYMin"],overleftharpoon:[["leftharpoon"],.888,522,"xMinYMin"],xleftharpoonup:[["leftharpoon"],.888,522,"xMinYMin"],xleftharpoondown:[["leftharpoondown"],.888,522,"xMinYMin"],overrightharpoon:[["rightharpoon"],.888,522,"xMaxYMin"],xrightharpoonup:[["rightharpoon"],.888,522,"xMaxYMin"],xrightharpoondown:[["rightharpoondown"],.888,522,"xMaxYMin"],xlongequal:[["longequal"],.888,334,"xMinYMin"],"\\cdlongequal":[["longequal"],3,334,"xMinYMin"],xtwoheadleftarrow:[["twoheadleftarrow"],.888,334,"xMinYMin"],xtwoheadrightarrow:[["twoheadrightarrow"],.888,334,"xMaxYMin"],overleftrightarrow:[["leftarrow","rightarrow"],.888,522],overbrace:[["leftbrace","midbrace","rightbrace"],1.6,548],underbrace:[["leftbraceunder","midbraceunder","rightbraceunder"],1.6,548],underleftrightarrow:[["leftarrow","rightarrow"],.888,522],xleftrightarrow:[["leftarrow","rightarrow"],1.75,522],xLeftrightarrow:[["doubleleftarrow","doublerightarrow"],1.75,560],xrightleftharpoons:[["leftharpoondownplus","rightharpoonplus"],1.75,716],xleftrightharpoons:[["leftharpoonplus","rightharpoondownplus"],1.75,716],xhookleftarrow:[["leftarrow","righthook"],1.08,522],xhookrightarrow:[["lefthook","rightarrow"],1.08,522],overlinesegment:[["leftlinesegment","rightlinesegment"],.888,522],underlinesegment:[["leftlinesegment","rightlinesegment"],.888,522],overbracket:[["leftbracketover","rightbracketover"],1.6,440],underbracket:[["leftbracketunder","rightbracketunder"],1.6,410],overgroup:[["leftgroup","rightgroup"],.888,342],undergroup:[["leftgroupunder","rightgroupunder"],.888,342],xmapsto:[["leftmapsto","rightarrow"],1.5,522],xtofrom:[["leftToFrom","rightToFrom"],1.75,528],xrightleftarrows:[["baraboveleftarrow","rightarrowabovebar"],1.75,901],xrightequilibrium:[["baraboveshortleftharpoon","rightharpoonaboveshortbar"],1.75,716],xleftequilibrium:[["shortbaraboveleftharpoon","shortrightharpoonabovebar"],1.75,716]},Yv=new Set(["widehat","widecheck","widetilde","utilde"]),ya=function(e,t){function n(){var l=4e5,c=e.label.slice(1);if(Yv.has(c)&&"base"in e){var u=e.base.type==="ordgroup"?e.base.body.length:1,d,h,f;if(u>5)c==="widehat"||c==="widecheck"?(d=420,l=2364,f=.42,h=c+"4"):(d=312,l=2340,f=.34,h="tilde4");else{var g=[1,1,2,2,3,3][u];c==="widehat"||c==="widecheck"?(l=[0,1062,2364,2364,2364][g],d=[0,239,300,360,420][g],f=[0,.24,.3,.3,.36,.42][g],h=c+g):(l=[0,600,1033,2339,2340][g],d=[0,260,286,306,312][g],f=[0,.26,.286,.3,.306,.34][g],h="tilde"+g)}var y=new jt(h),b=new Et([y],{width:"100%",height:L(f),viewBox:"0 0 "+l+" "+d,preserveAspectRatio:"none"});return{span:Dr([],[b],t),minWidth:0,height:f}}else{var w=[],C=_v[c];if(!C)throw new Error('No SVG data for "'+c+'".');var A=C[0],T=C[1],z=C[2],q=z/1e3,V=A.length,P,j;if(V===1){if(C.length!==4)throw new Error('Expected 4-tuple for single-path SVG data "'+c+'".');P=["hide-tail"],j=[C[3]]}else if(V===2)P=["halfarrow-left","halfarrow-right"],j=["xMinYMin","xMaxYMin"];else if(V===3)P=["brace-left","brace-center","brace-right"],j=["xMinYMin","xMidYMin","xMaxYMin"];else throw new Error(`Correct katexImagesData or update code here to support
                    `+V+" children.");for(var W=0;W<V;W++){var fe=new jt(A[W]),de=new Et([fe],{width:"400em",height:L(q),viewBox:"0 0 "+l+" "+z,preserveAspectRatio:j[W]+" slice"}),He=Dr([P[W]],[de],t);if(V===1)return{span:He,minWidth:T,height:q};He.style.height=L(q),w.push(He)}return{span:O(["katex-stretchy"],w,t),minWidth:T,height:q}}}var i=n(),s=i.span,o=i.minWidth,a=i.height;return s.height=a,s.style.height=L(a),o>0&&(s.style.minWidth=L(o)),s},Zv=function(e,t,n,i,s){var o,a=e.height+e.depth+n+i;if(/fbox|color|angl/.test(t)){if(o=O(["katex-stretchy",t],[],s),t==="fbox"){var l=s.color&&s.getColor();l&&(o.style.borderColor=l)}}else{var c=[];/^[bx]cancel$/.test(t)&&c.push(new Xi({x1:"0",y1:"0",x2:"100%",y2:"100%","stroke-width":"0.046em"})),/^x?cancel$/.test(t)&&c.push(new Xi({x1:"0",y1:"100%",x2:"100%",y2:"0","stroke-width":"0.046em"}));var u=new Et(c,{width:"100%",height:L(a)});o=Dr([],[u],s)}return o.height=a,o.style.height=L(a),o},Qv=["bin","close","inner","open","punct","rel"],eb=["accent-token","mathord","op-token","spacing","textord"],tb=new Set(Qv),rb=new Set(eb);function nb(r){return tb.has(r)}function te(r,e){if(!r||r.type!==e)throw new Error("Expected node of type "+e+", but got "+(r?"node of type "+r.type:String(r)));return r}function va(r){var e=ba(r);if(!e)throw new Error("Expected node of symbol group type, but got "+(r?"node of type "+r.type:String(r)));return e}function ba(r){return r.type==="atom"||rb.has(r.type)?r:null}function Wc(r,e,t){var n="";for(var i of r.body)if(i.type==="textord")n+=i.text;else if(t&&i.type==="spacing"&&i.text===" ")n+=" ";else throw new D(e,r);return n}var W1=r=>{if(r instanceof rt)return r;if(Tv(r)&&r.children.length===1)return W1(r.children[0])},U1=(r,e)=>{var t,n,i;r&&r.type==="supsub"?(n=te(r.base,"accent"),t=n.base,r.base=t,i=Av(ae(r,e)),r.base=n):(n=te(r,"accent"),t=n.base);var s=ae(t,e.havingCrampedStyle()),o=n.isShifty&&ur(t),a=0;if(o){var l,c;a=(l=(c=W1(s))==null?void 0:c.skew)!=null?l:0}var u=n.label==="\\c",d=u?s.height+s.depth:Math.min(s.height,e.fontMetrics().xHeight),h;if(n.isStretchy)h=ya(n,e),h=le({positionType:"firstBaseline",children:[{type:"elem",elem:s},{type:"elem",elem:h,wrapperClasses:["svg-align"],wrapperStyle:a>0?{width:"calc(100% - "+L(2*a)+")",marginLeft:L(2*a)}:void 0}]});else{var f,g;n.label==="\\vec"?(f=$1("vec",e),g=P1.vec[1]):(f=ma({type:"textord",mode:n.mode,text:n.label},e),f=Cv(f),f.italic=0,g=f.width,u&&(d+=f.depth)),h=O(["accent-body"],[f]);var y=n.label==="\\textcircled";y&&(h.classes.push("accent-full"),d=s.height);var b=a;y||(b-=g/2),h.style.left=L(b),n.label==="\\textcircled"&&(h.style.top=".2em"),h=le({positionType:"firstBaseline",children:[{type:"elem",elem:s},{type:"kern",size:-d},{type:"elem",elem:h}]})}var w=O(["mord","katex-accent"],[h],e);return i?(i.children[0]=w,i.height=Math.max(w.height,i.height),i.classes[0]="mord",i):w},ib=(r,e)=>{var t=r.isStretchy?ga(r.label):new I("mo",[bt(r.label,r.mode)]),n=new I("mover",[ue(r.base,e),t]);return n.setAttribute("accent","true"),n},sb=new RegExp(["\\acute","\\grave","\\ddot","\\tilde","\\bar","\\breve","\\check","\\hat","\\vec","\\dot","\\mathring"].map(r=>"\\"+r).join("|"));H({type:"accent",names:["\\acute","\\grave","\\ddot","\\tilde","\\bar","\\breve","\\check","\\hat","\\vec","\\dot","\\mathring","\\widecheck","\\widehat","\\widetilde","\\overrightarrow","\\overleftarrow","\\Overrightarrow","\\overleftrightarrow","\\overgroup","\\overlinesegment","\\overleftharpoon","\\overrightharpoon"],numArgs:1,handler:(r,e)=>{var t=Zi(e[0]),n=!sb.test(r.funcName),i=!n||r.funcName==="\\widehat"||r.funcName==="\\widetilde"||r.funcName==="\\widecheck";return{type:"accent",mode:r.parser.mode,label:r.funcName,isStretchy:n,isShifty:i,base:t}},htmlBuilder:U1,mathmlBuilder:ib});H({type:"accent",names:["\\'","\\`","\\^","\\~","\\=","\\u","\\.",'\\"',"\\c","\\r","\\H","\\v","\\textcircled"],numArgs:1,allowedInText:!0,allowedInMath:!0,argTypes:["primitive"],handler:(r,e)=>{var t=e[0],n=r.parser.mode;return n==="math"&&(r.parser.settings.reportNonstrict("mathVsTextAccents","LaTeX's accent "+r.funcName+" works only in text mode"),n="text"),{type:"accent",mode:n,label:r.funcName,isStretchy:!1,isShifty:!0,base:t}}});H({type:"accentUnder",names:["\\underleftarrow","\\underrightarrow","\\underleftrightarrow","\\undergroup","\\underlinesegment","\\utilde"],numArgs:1,handler:(r,e)=>{var t=r.parser,n=r.funcName,i=e[0];return{type:"accentUnder",mode:t.mode,label:n,base:i}},htmlBuilder:(r,e)=>{var t=ae(r.base,e),n=ya(r,e),i=r.label==="\\utilde"?.12:0,s=le({positionType:"top",positionData:t.height,children:[{type:"elem",elem:n,wrapperClasses:["svg-align"]},{type:"kern",size:i},{type:"elem",elem:t}]});return O(["mord","accentunder"],[s],e)},mathmlBuilder:(r,e)=>{var t=ga(r.label),n=new I("munder",[ue(r.base,e),t]);return n.setAttribute("accentunder","true"),n}});var na=r=>{var e=new I("mpadded",r?[r]:[]);return e.setAttribute("width","+0.6em"),e.setAttribute("lspace","0.3em"),e};H({type:"xArrow",names:["\\xleftarrow","\\xrightarrow","\\xLeftarrow","\\xRightarrow","\\xleftrightarrow","\\xLeftrightarrow","\\xhookleftarrow","\\xhookrightarrow","\\xmapsto","\\xrightharpoondown","\\xrightharpoonup","\\xleftharpoondown","\\xleftharpoonup","\\xrightleftharpoons","\\xleftrightharpoons","\\xlongequal","\\xtwoheadrightarrow","\\xtwoheadleftarrow","\\xtofrom","\\xrightleftarrows","\\xrightequilibrium","\\xleftequilibrium","\\\\cdrightarrow","\\\\cdleftarrow","\\\\cdlongequal"],numArgs:1,numOptionalArgs:1,handler(r,e,t){var n=r.parser,i=r.funcName;return{type:"xArrow",mode:n.mode,label:i,body:e[0],below:t[0]}},htmlBuilder(r,e){var t=e.style,n=e.havingStyle(t.sup()),i=Jn(ae(r.body,n,e),e),s=r.label.slice(0,2)==="\\x"?"x":"cd";i.classes.push(s+"-arrow-pad");var o;r.below&&(n=e.havingStyle(t.sub()),o=Jn(ae(r.below,n,e),e),o.classes.push(s+"-arrow-pad"));var a=ya(r,e),l=-e.fontMetrics().axisHeight+.5*a.height,c=-e.fontMetrics().axisHeight-.5*a.height-.111;(i.depth>.25||r.label==="\\xleftequilibrium")&&(c-=i.depth);var u;if(o){var d=-e.fontMetrics().axisHeight+o.height+.5*a.height+.111;u=le({positionType:"individualShift",children:[{type:"elem",elem:i,shift:c},{type:"elem",elem:a,shift:l,wrapperClasses:["svg-align"]},{type:"elem",elem:o,shift:d}]})}else u=le({positionType:"individualShift",children:[{type:"elem",elem:i,shift:c},{type:"elem",elem:a,shift:l,wrapperClasses:["svg-align"]}]});return O(["mrel","x-arrow"],[u],e)},mathmlBuilder(r,e){var t=ga(r.label);t.setAttribute("minsize",r.label.charAt(0)==="x"?"1.75em":"3.0em");var n;if(r.body){var i=na(ue(r.body,e));if(r.below){var s=na(ue(r.below,e));n=new I("munderover",[t,s,i])}else n=new I("mover",[t,i])}else if(r.below){var o=na(ue(r.below,e));n=new I("munder",[t,o])}else n=na(),n=new I("mover",[t,n]);return n}});function ob(r,e){var t=Be(r.body,e,!0);return O([r.mclass],t,e)}function ab(r,e){var t,n=ht(r.body,e);return r.mclass==="minner"?t=new I("mpadded",n):r.mclass==="mord"?r.isCharacterBox?(t=n[0],t.type="mi"):t=new I("mi",n):(r.isCharacterBox?(t=n[0],t.type="mo"):t=new I("mo",n),r.mclass==="mbin"?(t.attributes.lspace="0.22em",t.attributes.rspace="0.22em"):r.mclass==="mpunct"?(t.attributes.lspace="0em",t.attributes.rspace="0.17em"):(r.mclass==="mopen"||r.mclass==="mclose")&&(t.attributes.lspace="0em",t.attributes.rspace="0em")),t}H({type:"mclass",names:["\\mathord","\\mathbin","\\mathrel","\\mathopen","\\mathclose","\\mathpunct","\\mathinner"],numArgs:1,primitive:!0,handler(r,e){var t=r.parser,n=r.funcName,i=e[0];return{type:"mclass",mode:t.mode,mclass:"m"+n.slice(5),body:De(i),isCharacterBox:ur(i)}},htmlBuilder:ob,mathmlBuilder:ab});var xa=r=>{var e=r.type==="ordgroup"&&r.body.length?r.body[0]:r;return e.type==="atom"&&(e.family==="bin"||e.family==="rel")?"m"+e.family:"mord"};H({type:"mclass",names:["\\@binrel"],numArgs:2,handler(r,e){var t=r.parser;return{type:"mclass",mode:t.mode,mclass:xa(e[0]),body:De(e[1]),isCharacterBox:ur(e[1])}}});H({type:"mclass",names:["\\stackrel","\\overset","\\underset"],numArgs:2,handler(r,e){var t=r.parser,n=r.funcName,i=e[1],s=e[0],o;n!=="\\stackrel"?o=xa(i):o="mrel";var a={type:"op",mode:i.mode,limits:!0,alwaysHandleSupSub:!0,parentIsSupSub:!1,symbol:!1,suppressBaseShift:n!=="\\stackrel",body:De(i)},l=n==="\\underset"?{type:"supsub",mode:s.mode,base:a,sub:s}:{type:"supsub",mode:s.mode,base:a,sup:s};return{type:"mclass",mode:t.mode,mclass:o,body:[l],isCharacterBox:ur(l)}}});H({type:"pmb",names:["\\pmb"],numArgs:1,allowedInText:!0,handler(r,e){var t=r.parser;return{type:"pmb",mode:t.mode,mclass:xa(e[0]),body:De(e[0])}},htmlBuilder(r,e){var t=Be(r.body,e,!0),n=O([r.mclass],t,e);return n.style.textShadow="0.02em 0.01em 0.04px",n},mathmlBuilder(r,e){var t=ht(r.body,e),n=new I("mstyle",t);return n.setAttribute("style","text-shadow: 0.02em 0.01em 0.04px"),n}});var lb={">":"\\\\cdrightarrow","<":"\\\\cdleftarrow","=":"\\\\cdlongequal",A:"\\uparrow",V:"\\downarrow","|":"\\Vert",".":"no arrow"},o1=()=>({type:"styling",body:[],mode:"math",style:"display",resetFont:!0}),a1=r=>r.type==="textord"&&r.text==="@",cb=(r,e)=>(r.type==="mathord"||r.type==="atom")&&r.text===e;function ub(r,e,t){var n=lb[r];switch(n){case"\\\\cdrightarrow":case"\\\\cdleftarrow":return t.callFunction(n,[e[0]],[e[1]]);case"\\uparrow":case"\\downarrow":{var i=t.callFunction("\\\\cdleft",[e[0]],[]),s={type:"atom",text:n,mode:"math",family:"rel"},o=t.callFunction("\\Big",[s],[]),a=t.callFunction("\\\\cdright",[e[1]],[]),l={type:"ordgroup",mode:"math",body:[i,o,a]};return t.callFunction("\\\\cdparent",[l],[])}case"\\\\cdlongequal":return t.callFunction("\\\\cdlongequal",[],[]);case"\\Vert":{var c={type:"textord",text:"\\Vert",mode:"math"};return t.callFunction("\\Big",[c],[])}default:return{type:"textord",text:" ",mode:"math"}}}function db(r){var e=[];for(r.gullet.beginGroup(),r.gullet.macros.set("\\cr","\\\\\\relax"),r.gullet.beginGroup();;){e.push(r.parseExpression(!1,"\\\\")),r.gullet.endGroup(),r.gullet.beginGroup();var t=r.fetch().text;if(t==="&"||t==="\\\\")r.consume();else if(t==="\\end"){e[e.length-1].length===0&&e.pop();break}else throw new D("Expected \\\\ or \\cr or \\end",r.nextToken)}for(var n=[],i=[n],s=0;s<e.length;s++){for(var o=e[s],a=o1(),l=0;l<o.length;l++)if(!a1(o[l]))a.body.push(o[l]);else{n.push(a),l+=1;var c=va(o[l]).text,u=new Array(2);if(u[0]={type:"ordgroup",mode:"math",body:[]},u[1]={type:"ordgroup",mode:"math",body:[]},!"=|.".includes(c))if("<>AV".includes(c))for(var d=0;d<2;d++){for(var h=!0,f=l+1;f<o.length;f++){if(cb(o[f],c)){h=!1,l=f;break}if(a1(o[f]))throw new D("Missing a "+c+" character to complete a CD arrow.",o[f]);u[d].body.push(o[f])}if(h)throw new D("Missing a "+c+" character to complete a CD arrow.",o[l])}else throw new D('Expected one of "<>AV=|." after @',o[l]);var g=ub(c,u,r),y={type:"styling",body:[g],mode:"math",style:"display",resetFont:!0};n.push(y),a=o1()}s%2===0?n.push(a):n.shift(),n=[],i.push(n)}r.gullet.endGroup(),r.gullet.endGroup();var b=new Array(i[0].length).fill({type:"align",align:"c",pregap:.25,postgap:.25});return{type:"array",mode:"math",body:i,arraystretch:1,addJot:!0,rowGaps:[null],cols:b,colSeparationType:"CD",hLinesBeforeRow:new Array(i.length+1).fill([])}}H({type:"cdlabel",names:["\\\\cdleft","\\\\cdright"],numArgs:1,handler(r,e){var t=r.parser,n=r.funcName;return{type:"cdlabel",mode:t.mode,side:n.slice(4),label:e[0]}},htmlBuilder(r,e){var t=e.havingStyle(e.style.sup()),n=Jn(ae(r.label,t,e),e);return n.classes.push("cd-label-"+r.side),n.style.bottom=L(.8-n.depth),n.height=0,n.depth=0,n},mathmlBuilder(r,e){var t=new I("mrow",[ue(r.label,e)]);return t=new I("mpadded",[t]),t.setAttribute("width","0"),r.side==="left"&&t.setAttribute("lspace","-1width"),t.setAttribute("voffset","0.7em"),t=new I("mstyle",[t]),t.setAttribute("displaystyle","false"),t.setAttribute("scriptlevel","1"),t}});H({type:"cdlabelparent",names:["\\\\cdparent"],numArgs:1,handler(r,e){var t=r.parser;return{type:"cdlabelparent",mode:t.mode,fragment:e[0]}},htmlBuilder(r,e){var t=Jn(ae(r.fragment,e),e);return t.classes.push("cd-vert-arrow"),t},mathmlBuilder(r,e){return new I("mrow",[ue(r.fragment,e)])}});H({type:"textord",names:["\\@char"],numArgs:1,allowedInText:!0,handler(r,e){var t=r.parser,n=te(e[0],"ordgroup"),i=Wc(n,"\\@char has non-numeric argument"),s=parseInt(i),o;if(isNaN(s))throw new D("\\@char has non-numeric argument "+i);if(s<0||s>1114111)throw new D("\\@char with invalid code point "+i);return s<=65535?o=String.fromCharCode(s):(s-=65536,o=String.fromCharCode((s>>10)+55296,(s&1023)+56320)),{type:"textord",mode:t.mode,text:o}}});var hb=(r,e)=>{var t=Be(r.body,e.withColor(r.color),!1);return hr(t)},fb=(r,e)=>{var t=ht(r.body,e.withColor(r.color)),n=new I("mstyle",t);return n.setAttribute("mathcolor",r.color),n};H({type:"color",names:["\\textcolor"],numArgs:2,allowedInText:!0,argTypes:["color","original"],handler(r,e){var t=r.parser,n=te(e[0],"color-token").color,i=e[1];return{type:"color",mode:t.mode,color:n,body:De(i)}},htmlBuilder:hb,mathmlBuilder:fb});H({type:"color",names:["\\color"],numArgs:1,allowedInText:!0,argTypes:["color"],handler(r,e){var t=r.parser,n=r.breakOnTokenText,i=te(e[0],"color-token").color;t.gullet.macros.set("\\current@color",i);var s=t.parseExpression(!0,n);return{type:"color",mode:t.mode,color:i,body:s}}});H({type:"cr",names:["\\\\"],numArgs:0,numOptionalArgs:0,allowedInText:!0,handler(r,e,t){var n=r.parser,i=n.gullet.future().text==="["?n.parseSizeGroup(!0):null,s=!n.settings.displayMode||!n.settings.useStrictBehavior("newLineInDisplayMode","In LaTeX, \\\\ or \\newline does nothing in display mode");return{type:"cr",mode:n.mode,newLine:s,size:i&&te(i,"size").value}},htmlBuilder(r,e){var t=O(["mspace"],[],e);return r.newLine&&(t.classes.push("katex-newline"),r.size&&(t.style.marginTop=L(ke(r.size,e)))),t},mathmlBuilder(r,e){var t=new I("mspace");return r.newLine&&(t.setAttribute("linebreak","newline"),r.size&&t.setAttribute("height",L(ke(r.size,e)))),t}});var Oc={"\\global":"\\global","\\long":"\\\\globallong","\\\\globallong":"\\\\globallong","\\def":"\\gdef","\\gdef":"\\gdef","\\edef":"\\xdef","\\xdef":"\\xdef","\\let":"\\\\globallet","\\futurelet":"\\\\globalfuture"},K1=r=>{var e=r.text;if(/^(?:[\\{}$&#^_]|EOF)$/.test(e))throw new D("Expected a control sequence",r);return e},pb=r=>{var e=r.gullet.popToken();return e.text==="="&&(e=r.gullet.popToken(),e.text===" "&&(e=r.gullet.popToken())),e},G1=(r,e,t,n)=>{var i=r.gullet.macros.get(t.text);i==null&&(t.noexpand=!0,i={tokens:[t],numArgs:0,unexpandable:!r.gullet.isExpandable(t.text)}),r.gullet.macros.set(e,i,n)};H({type:"internal",names:["\\global","\\long","\\\\globallong"],numArgs:0,allowedInText:!0,handler(r){var e=r.parser,t=r.funcName;e.consumeSpaces();var n=e.fetch();if(Oc[n.text])return(t==="\\global"||t==="\\\\globallong")&&(n.text=Oc[n.text]),te(e.parseFunction(),"internal");throw new D("Invalid token after macro prefix",n)}});H({type:"internal",names:["\\def","\\gdef","\\edef","\\xdef"],numArgs:0,allowedInText:!0,primitive:!0,handler(r){var e=r.parser,t=r.funcName,n=e.gullet.popToken(),i=n.text;if(/^(?:[\\{}$&#^_]|EOF)$/.test(i))throw new D("Expected a control sequence",n);for(var s=0,o,a=[[]];e.gullet.future().text!=="{";)if(n=e.gullet.popToken(),n.text==="#"){if(e.gullet.future().text==="{"){o=e.gullet.future(),a[s].push("{");break}if(n=e.gullet.popToken(),!/^[1-9]$/.test(n.text))throw new D('Invalid argument number "'+n.text+'"');if(parseInt(n.text)!==s+1)throw new D('Argument number "'+n.text+'" out of order');s++,a.push([])}else{if(n.text==="EOF")throw new D("Expected a macro definition");a[s].push(n.text)}var l=e.gullet.consumeArg(),c=l.tokens;return o&&c.unshift(o),(t==="\\edef"||t==="\\xdef")&&(c=e.gullet.expandTokens(c),c.reverse()),e.gullet.macros.set(i,{tokens:c,numArgs:s,delimiters:a},t===Oc[t]),{type:"internal",mode:e.mode}}});H({type:"internal",names:["\\let","\\\\globallet"],numArgs:0,allowedInText:!0,primitive:!0,handler(r){var e=r.parser,t=r.funcName,n=K1(e.gullet.popToken());e.gullet.consumeSpaces();var i=pb(e);return G1(e,n,i,t==="\\\\globallet"),{type:"internal",mode:e.mode}}});H({type:"internal",names:["\\futurelet","\\\\globalfuture"],numArgs:0,allowedInText:!0,primitive:!0,handler(r){var e=r.parser,t=r.funcName,n=K1(e.gullet.popToken()),i=e.gullet.popToken(),s=e.gullet.popToken();return G1(e,n,s,t==="\\\\globalfuture"),e.gullet.pushToken(s),e.gullet.pushToken(i),{type:"internal",mode:e.mode}}});var Ui=function(e,t,n){var i=ve.math[e]&&ve.math[e].replace,s=Hc(i||e,t,n);if(!s)throw new Error("Unsupported symbol "+e+" and font size "+t+".");return s},Uc=function(e,t,n,i){var s=n.havingBaseStyle(t),o=O(i.concat(s.sizingClasses(n)),[e],n),a=s.sizeMultiplier/n.sizeMultiplier;return o.height*=a,o.depth*=a,o.maxFontSize=s.sizeMultiplier,o},J1=function(e,t,n){var i=t.havingBaseStyle(n),s=(1-t.sizeMultiplier/i.sizeMultiplier)*t.fontMetrics().axisHeight;e.classes.push("delimcenter"),e.style.top=L(s),e.height-=s,e.depth+=s},mb=function(e,t,n,i,s,o){var a=et(e,"Main-Regular",s,i),l=Uc(a,t,i,o);return n&&J1(l,i,t),l},gb=function(e,t,n,i){return et(e,"Size"+t+"-Regular",n,i)},X1=function(e,t,n,i,s,o){var a=gb(e,t,s,i),l=Uc(O(["delimsizing","size"+t],[a],i),Y.TEXT,i,o);return n&&J1(l,i,Y.TEXT),l},lc=function(e,t,n){var i;t==="Size1-Regular"?i="delim-size1":i="delim-size4";var s=O(["delimsizinginner",i],[O([],[et(e,t,n)])]);return{type:"elem",elem:s}},cc=function(e,t,n){var i=qt["Size4-Regular"][e.charCodeAt(0)]?qt["Size4-Regular"][e.charCodeAt(0)][4]:qt["Size1-Regular"][e.charCodeAt(0)][4],s=new jt("inner",bv(e,Math.round(1e3*t))),o=new Et([s],{width:L(i),height:L(t),style:"width:"+L(i),viewBox:"0 0 "+1e3*i+" "+Math.round(1e3*t),preserveAspectRatio:"xMinYMin"}),a=Dr([],[o],n);return a.height=t,a.style.height=L(t),a.style.width=L(i),{type:"elem",elem:a}},Rc=.008,ia={type:"kern",size:-1*Rc},yb=new Set(["|","\\lvert","\\rvert","\\vert"]),vb=new Set(["\\|","\\lVert","\\rVert","\\Vert"]),_1=function(e,t,n,i,s,o){var a,l,c,u,d="",h=0;a=c=u=e,l=null;var f="Size1-Regular";e==="\\uparrow"?c=u="⏐":e==="\\Uparrow"?c=u="‖":e==="\\downarrow"?a=c="⏐":e==="\\Downarrow"?a=c="‖":e==="\\updownarrow"?(a="\\uparrow",c="⏐",u="\\downarrow"):e==="\\Updownarrow"?(a="\\Uparrow",c="‖",u="\\Downarrow"):yb.has(e)?(c="∣",d="vert",h=333):vb.has(e)?(c="∥",d="doublevert",h=556):e==="["||e==="\\lbrack"?(a="⎡",c="⎢",u="⎣",f="Size4-Regular",d="lbrack",h=667):e==="]"||e==="\\rbrack"?(a="⎤",c="⎥",u="⎦",f="Size4-Regular",d="rbrack",h=667):e==="\\lfloor"||e==="⌊"?(c=a="⎢",u="⎣",f="Size4-Regular",d="lfloor",h=667):e==="\\lceil"||e==="⌈"?(a="⎡",c=u="⎢",f="Size4-Regular",d="lceil",h=667):e==="\\rfloor"||e==="⌋"?(c=a="⎥",u="⎦",f="Size4-Regular",d="rfloor",h=667):e==="\\rceil"||e==="⌉"?(a="⎤",c=u="⎥",f="Size4-Regular",d="rceil",h=667):e==="("||e==="\\lparen"?(a="⎛",c="⎜",u="⎝",f="Size4-Regular",d="lparen",h=875):e===")"||e==="\\rparen"?(a="⎞",c="⎟",u="⎠",f="Size4-Regular",d="rparen",h=875):e==="\\{"||e==="\\lbrace"?(a="⎧",l="⎨",u="⎩",c="⎪",f="Size4-Regular"):e==="\\}"||e==="\\rbrace"?(a="⎫",l="⎬",u="⎭",c="⎪",f="Size4-Regular"):e==="\\lgroup"||e==="⟮"?(a="⎧",u="⎩",c="⎪",f="Size4-Regular"):e==="\\rgroup"||e==="⟯"?(a="⎫",u="⎭",c="⎪",f="Size4-Regular"):e==="\\lmoustache"||e==="⎰"?(a="⎧",u="⎭",c="⎪",f="Size4-Regular"):(e==="\\rmoustache"||e==="⎱")&&(a="⎫",u="⎩",c="⎪",f="Size4-Regular");var g=Ui(a,f,s),y=g.height+g.depth,b=Ui(c,f,s),w=b.height+b.depth,C=Ui(u,f,s),A=C.height+C.depth,T=0,z=1;if(l!==null){var q=Ui(l,f,s);T=q.height+q.depth,z=2}var V=y+A+T,P=Math.max(0,Math.ceil((t-V)/(z*w))),j=V+P*z*w,W=i.fontMetrics().axisHeight;n&&(W*=i.sizeMultiplier);var fe=j/2-W,de=[];if(d.length>0){var He=j-y-A,pe=Math.round(j*1e3),me=xv(d,Math.round(He*1e3)),ye=new jt(d,me),xt=L(h/1e3),Kt=L(pe/1e3),ln=new Et([ye],{width:xt,height:Kt,viewBox:"0 0 "+h+" "+pe}),wt=Dr([],[ln],i);wt.height=pe/1e3,wt.style.width=xt,wt.style.height=Kt,de.push({type:"elem",elem:wt})}else{if(de.push(lc(u,f,s)),de.push(ia),l===null){var Nt=j-y-A+2*Rc;de.push(cc(c,Nt,i))}else{var Lr=(j-y-A-T)/2+2*Rc;de.push(cc(c,Lr,i)),de.push(ia),de.push(lc(l,f,s)),de.push(ia),de.push(cc(c,Lr,i))}de.push(ia),de.push(lc(a,f,s))}var Ve=i.havingBaseStyle(Y.TEXT),Br=le({positionType:"bottom",positionData:fe,children:de});return Uc(O(["delimsizing","mult"],[Br],Ve),Y.TEXT,i,o)},uc=80,dc=.08,hc=function(e,t,n,i,s){var o=vv(e,i,n),a=new jt(e,o),l=new Et([a],{width:"400em",height:L(t),viewBox:"0 0 400000 "+n,preserveAspectRatio:"xMinYMin slice"});return Dr(["hide-tail"],[l],s)},bb=function(e,t){var n=t.havingBaseSizing(),i=t4("\\surd",e*n.sizeMultiplier,e4,n),s=n.sizeMultiplier,o=Math.max(0,t.minRuleThickness-t.fontMetrics().sqrtRuleThickness),a,l,c,u,d;return i.type==="small"?(u=1e3+1e3*o+uc,e<1?s=1:e<1.4&&(s=.7),l=(1+o+dc)/s,c=(1+o)/s,a=hc("sqrtMain",l,u,o,t),a.style.minWidth="0.853em",d=.833/s):i.type==="large"?(u=(1e3+uc)*Ki[i.size],c=(Ki[i.size]+o)/s,l=(Ki[i.size]+o+dc)/s,a=hc("sqrtSize"+i.size,l,u,o,t),a.style.minWidth="1.02em",d=1/s):(l=e+o+dc,c=e+o,u=Math.floor(1e3*e+o)+uc,a=hc("sqrtTall",l,u,o,t),a.style.minWidth="0.742em",d=1.056),a.height=c,a.style.height=L(l),{span:a,advanceWidth:d,ruleWidth:(t.fontMetrics().sqrtRuleThickness+o)*s}},Y1=new Set(["(","\\lparen",")","\\rparen","[","\\lbrack","]","\\rbrack","\\{","\\lbrace","\\}","\\rbrace","\\lfloor","\\rfloor","⌊","⌋","\\lceil","\\rceil","⌈","⌉","\\surd"]),xb=new Set(["\\uparrow","\\downarrow","\\updownarrow","\\Uparrow","\\Downarrow","\\Updownarrow","|","\\|","\\vert","\\Vert","\\lvert","\\rvert","\\lVert","\\rVert","\\lgroup","\\rgroup","⟮","⟯","\\lmoustache","\\rmoustache","⎰","⎱"]),Z1=new Set(["<",">","\\langle","\\rangle","/","\\backslash","\\lt","\\gt"]),Ki=[0,1.2,1.8,2.4,3],Q1=function(e,t,n,i,s){if(e==="<"||e==="\\lt"||e==="⟨"?e="\\langle":(e===">"||e==="\\gt"||e==="⟩")&&(e="\\rangle"),Y1.has(e)||Z1.has(e))return X1(e,t,!1,n,i,s);if(xb.has(e))return _1(e,Ki[t],!1,n,i,s);throw new D("Illegal delimiter: '"+e+"'")},wb=[{type:"small",style:Y.SCRIPTSCRIPT},{type:"small",style:Y.SCRIPT},{type:"small",style:Y.TEXT},{type:"large",size:1},{type:"large",size:2},{type:"large",size:3},{type:"large",size:4}],kb=[{type:"small",style:Y.SCRIPTSCRIPT},{type:"small",style:Y.SCRIPT},{type:"small",style:Y.TEXT},{type:"stack"}],e4=[{type:"small",style:Y.SCRIPTSCRIPT},{type:"small",style:Y.SCRIPT},{type:"small",style:Y.TEXT},{type:"large",size:1},{type:"large",size:2},{type:"large",size:3},{type:"large",size:4},{type:"stack"}],Sb=function(e){if(e.type==="small")return"Main-Regular";if(e.type==="large")return"Size"+e.size+"-Regular";if(e.type==="stack")return"Size4-Regular";var t=e.type;throw new Error("Add support for delim type '"+t+"' here.")},t4=function(e,t,n,i){for(var s=Math.min(2,3-i.style.size),o=s;o<n.length;o++){var a=n[o];if(a.type==="stack")break;var l=Ui(e,Sb(a),"math"),c=l.height+l.depth;if(a.type==="small"){var u=i.havingBaseStyle(a.style);c*=u.sizeMultiplier}if(c>t)return a}return n[n.length-1]},Dc=function(e,t,n,i,s,o){e==="<"||e==="\\lt"||e==="⟨"?e="\\langle":(e===">"||e==="\\gt"||e==="⟩")&&(e="\\rangle");var a;Z1.has(e)?a=wb:Y1.has(e)?a=e4:a=kb;var l=t4(e,t,a,i);return l.type==="small"?mb(e,l.style,n,i,s,o):l.type==="large"?X1(e,l.size,n,i,s,o):_1(e,t,n,i,s,o)},fc=function(e,t,n,i,s,o){var a=i.fontMetrics().axisHeight*i.sizeMultiplier,l=901,c=5/i.fontMetrics().ptPerEm,u=Math.max(t-a,n+a),d=Math.max(u/500*l,2*u-c);return Dc(e,d,!0,i,s,o)},l1={"\\bigl":{mclass:"mopen",size:1},"\\Bigl":{mclass:"mopen",size:2},"\\biggl":{mclass:"mopen",size:3},"\\Biggl":{mclass:"mopen",size:4},"\\bigr":{mclass:"mclose",size:1},"\\Bigr":{mclass:"mclose",size:2},"\\biggr":{mclass:"mclose",size:3},"\\Biggr":{mclass:"mclose",size:4},"\\bigm":{mclass:"mrel",size:1},"\\Bigm":{mclass:"mrel",size:2},"\\biggm":{mclass:"mrel",size:3},"\\Biggm":{mclass:"mrel",size:4},"\\big":{mclass:"mord",size:1},"\\Big":{mclass:"mord",size:2},"\\bigg":{mclass:"mord",size:3},"\\Bigg":{mclass:"mord",size:4}},Mb=new Set(["(","\\lparen",")","\\rparen","[","\\lbrack","]","\\rbrack","\\{","\\lbrace","\\}","\\rbrace","\\lfloor","\\rfloor","⌊","⌋","\\lceil","\\rceil","⌈","⌉","<",">","\\langle","⟨","\\rangle","⟩","\\lt","\\gt","\\lvert","\\rvert","\\lVert","\\rVert","\\lgroup","\\rgroup","⟮","⟯","\\lmoustache","\\rmoustache","⎰","⎱","/","\\backslash","|","\\vert","\\|","\\Vert","\\uparrow","\\Uparrow","\\downarrow","\\Downarrow","\\updownarrow","\\Updownarrow","."]);function c1(r){return"isMiddle"in r}function wa(r,e){var t=ba(r);if(t&&Mb.has(t.text))return t;throw t?new D("Invalid delimiter '"+t.text+"' after '"+e.funcName+"'",r):new D("Invalid delimiter type '"+r.type+"'",r)}H({type:"delimsizing",names:["\\bigl","\\Bigl","\\biggl","\\Biggl","\\bigr","\\Bigr","\\biggr","\\Biggr","\\bigm","\\Bigm","\\biggm","\\Biggm","\\big","\\Big","\\bigg","\\Bigg"],numArgs:1,argTypes:["primitive"],handler:(r,e)=>{var t=wa(Zi(e[0]),r);return{type:"delimsizing",mode:r.parser.mode,size:l1[r.funcName].size,mclass:l1[r.funcName].mclass,delim:t.text}},htmlBuilder:(r,e)=>r.delim==="."?O([r.mclass]):Q1(r.delim,r.size,e,r.mode,[r.mclass]),mathmlBuilder:r=>{var e=[];r.delim!=="."&&e.push(bt(r.delim,r.mode));var t=new I("mo",e);r.mclass==="mopen"||r.mclass==="mclose"?t.setAttribute("fence","true"):t.setAttribute("fence","false"),t.setAttribute("stretchy","true");var n=L(Ki[r.size]);return t.setAttribute("minsize",n),t.setAttribute("maxsize",n),t}});function u1(r){if(!r.body)throw new Error("Bug: The leftright ParseNode wasn't fully parsed.")}H({type:"leftright-right",names:["\\right"],numArgs:1,primitive:!0,handler:(r,e)=>{var t=r.parser.gullet.macros.get("\\current@color");if(t&&typeof t!="string")throw new D("\\current@color set to non-string in \\right");return{type:"leftright-right",mode:r.parser.mode,delim:wa(e[0],r).text,color:t}}});H({type:"leftright",names:["\\left"],numArgs:1,primitive:!0,handler:(r,e)=>{var t=wa(e[0],r),n=r.parser;++n.leftrightDepth;var i=n.parseExpression(!1);--n.leftrightDepth,n.expect("\\right",!1);var s=te(n.parseFunction(),"leftright-right");return{type:"leftright",mode:n.mode,body:i,left:t.text,right:s.delim,rightColor:s.color}},htmlBuilder:(r,e)=>{u1(r);for(var t=Be(r.body,e,!0,["mopen","mclose"]),n=0,i=0,s=!1,o=0;o<t.length;o++){var a=t[o];c1(a)?s=!0:(n=Math.max(t[o].height,n),i=Math.max(t[o].depth,i))}n*=e.sizeMultiplier,i*=e.sizeMultiplier;var l;if(r.left==="."?l=Qi(e,["mopen"]):l=fc(r.left,n,i,e,r.mode,["mopen"]),t.unshift(l),s)for(var c=1;c<t.length;c++){var u=t[c];if(c1(u)){var d=u.isMiddle;t[c]=fc(d.delim,n,i,d.options,r.mode,[])}}var h;if(r.right===".")h=Qi(e,["mclose"]);else{var f=r.rightColor?e.withColor(r.rightColor):e;h=fc(r.right,n,i,f,r.mode,["mclose"])}return t.push(h),O(["minner"],t,e)},mathmlBuilder:(r,e)=>{u1(r);var t=ht(r.body,e);if(r.left!=="."){var n=new I("mo",[bt(r.left,r.mode)]);n.setAttribute("fence","true"),t.unshift(n)}if(r.right!=="."){var i=new I("mo",[bt(r.right,r.mode)]);i.setAttribute("fence","true"),r.rightColor&&i.setAttribute("mathcolor",r.rightColor),t.push(i)}return jc(t)}});H({type:"middle",names:["\\middle"],numArgs:1,primitive:!0,handler:(r,e)=>{var t=wa(e[0],r);if(!r.parser.leftrightDepth)throw new D("\\middle without preceding \\left",t);return{type:"middle",mode:r.parser.mode,delim:t.text}},htmlBuilder:(r,e)=>{var t;return r.delim==="."?t=Qi(e,[]):(t=Q1(r.delim,1,e,r.mode,[]),t.isMiddle={delim:r.delim,options:e}),t},mathmlBuilder:(r,e)=>{var t=r.delim==="\\vert"||r.delim==="|"?bt("|","text"):bt(r.delim,r.mode),n=new I("mo",[t]);return n.setAttribute("fence","true"),n.setAttribute("lspace","0.05em"),n.setAttribute("rspace","0.05em"),n}});var Cb=(r,e)=>{var t=Jn(ae(r.body,e),e),n=r.label.slice(1),i=e.sizeMultiplier,s,o,a=ur(r.body);if(n==="sout")s=O(["katex-stretchy","katex-sout"]),s.height=e.fontMetrics().defaultRuleThickness/i,o=-.5*e.fontMetrics().xHeight;else if(n==="phase"){var l=ke({number:.6,unit:"pt"},e),c=ke({number:.35,unit:"ex"},e),u=e.havingBaseSizing();i=i/u.sizeMultiplier;var d=t.height+t.depth+l+c;t.style.paddingLeft=L(d/2+l);var h=Math.floor(1e3*d*i),f=gv(h),g=new Et([new jt("phase",f)],{width:"400em",height:L(h/1e3),viewBox:"0 0 400000 "+h,preserveAspectRatio:"xMinYMin slice"});s=Dr(["hide-tail"],[g],e),s.style.height=L(d),o=t.depth+l+c}else{/cancel/.test(n)?a||t.classes.push("cancel-pad"):n==="angl"?t.classes.push("anglpad"):t.classes.push("boxpad");var y,b,w=0;/box/.test(n)?(w=Math.max(e.fontMetrics().fboxrule,e.minRuleThickness),y=e.fontMetrics().fboxsep+(n==="colorbox"?0:w),b=y):n==="angl"?(w=Math.max(e.fontMetrics().defaultRuleThickness,e.minRuleThickness),y=4*w,b=Math.max(0,.25-t.depth)):(y=a?.2:0,b=y),s=Zv(t,n,y,b,e),/fbox|boxed|fcolorbox/.test(n)?(s.style.borderStyle="solid",s.style.borderWidth=L(w)):n==="angl"&&w!==.049&&(s.style.borderTopWidth=L(w),s.style.borderRightWidth=L(w)),o=t.depth+b,r.backgroundColor&&(s.style.backgroundColor=r.backgroundColor,r.borderColor&&(s.style.borderColor=r.borderColor))}var C;if(r.backgroundColor)C=le({positionType:"individualShift",children:[{type:"elem",elem:s,shift:o},{type:"elem",elem:t,shift:0}]});else{var A=/cancel|phase/.test(n)?["svg-align"]:[];C=le({positionType:"individualShift",children:[{type:"elem",elem:t,shift:0},{type:"elem",elem:s,shift:o,wrapperClasses:A}]})}return/cancel/.test(n)&&(C.height=t.height,C.depth=t.depth),/cancel/.test(n)&&!a?O(["mord","cancel-lap"],[C],e):O(["mord"],[C],e)},Ab=(r,e)=>{var t,n=new I(r.label.includes("colorbox")?"mpadded":"menclose",[ue(r.body,e)]);switch(r.label){case"\\cancel":n.setAttribute("notation","updiagonalstrike");break;case"\\bcancel":n.setAttribute("notation","downdiagonalstrike");break;case"\\phase":n.setAttribute("notation","phasorangle");break;case"\\sout":n.setAttribute("notation","horizontalstrike");break;case"\\fbox":n.setAttribute("notation","box");break;case"\\angl":n.setAttribute("notation","actuarial");break;case"\\fcolorbox":case"\\colorbox":if(t=e.fontMetrics().fboxsep*e.fontMetrics().ptPerEm,n.setAttribute("width","+"+2*t+"pt"),n.setAttribute("height","+"+2*t+"pt"),n.setAttribute("lspace",t+"pt"),n.setAttribute("voffset",t+"pt"),r.label==="\\fcolorbox"){var i=Math.max(e.fontMetrics().fboxrule,e.minRuleThickness);n.setAttribute("style","border: "+L(i)+" solid "+r.borderColor)}break;case"\\xcancel":n.setAttribute("notation","updiagonalstrike downdiagonalstrike");break}return r.backgroundColor&&n.setAttribute("mathbackground",r.backgroundColor),n};H({type:"enclose",names:["\\colorbox"],numArgs:2,allowedInText:!0,argTypes:["color","hbox"],handler(r,e,t){var n=r.parser,i=r.funcName,s=te(e[0],"color-token").color,o=e[1];return{type:"enclose",mode:n.mode,label:i,backgroundColor:s,body:o}},htmlBuilder:Cb,mathmlBuilder:Ab});H({type:"enclose",names:["\\fcolorbox"],numArgs:3,allowedInText:!0,argTypes:["color","color","hbox"],handler(r,e,t){var n=r.parser,i=r.funcName,s=te(e[0],"color-token").color,o=te(e[1],"color-token").color,a=e[2];return{type:"enclose",mode:n.mode,label:i,backgroundColor:o,borderColor:s,body:a}}});H({type:"enclose",names:["\\fbox"],numArgs:1,argTypes:["hbox"],allowedInText:!0,handler(r,e){var t=r.parser;return{type:"enclose",mode:t.mode,label:"\\fbox",body:e[0]}}});H({type:"enclose",names:["\\cancel","\\bcancel","\\xcancel","\\phase"],numArgs:1,handler(r,e){var t=r.parser,n=r.funcName,i=e[0];return{type:"enclose",mode:t.mode,label:n,body:i}}});H({type:"enclose",names:["\\sout"],numArgs:1,allowedInText:!0,handler(r,e){var t=r.parser,n=r.funcName;t.mode==="math"&&t.settings.reportNonstrict("mathVsSout","LaTeX's \\sout works only in text mode");var i=e[0];return{type:"enclose",mode:t.mode,label:n,body:i}}});H({type:"enclose",names:["\\angl"],numArgs:1,argTypes:["hbox"],allowedInText:!1,handler(r,e){var t=r.parser;return{type:"enclose",mode:t.mode,label:"\\angl",body:e[0]}}});var r4={};function Vt(r){for(var e=r.type,t=r.names,n=r.props,i=r.handler,s=r.htmlBuilder,o=r.mathmlBuilder,a={type:e,numArgs:n.numArgs||0,allowedInText:!1,numOptionalArgs:0,handler:i},l=0;l<t.length;++l)r4[t[l]]=a;s&&(_i[e]=s),o&&(Yi[e]=o)}var n4={};function x(r,e){n4[r]=e}var st=class r{constructor(e,t,n){this.lexer=void 0,this.start=void 0,this.end=void 0,this.lexer=e,this.start=t,this.end=n}static range(e,t){return t?!e||!e.loc||!t.loc||e.loc.lexer!==t.loc.lexer?null:new r(e.loc.lexer,e.loc.start,t.loc.end):e&&e.loc}},ut=class r{constructor(e,t){this.text=void 0,this.loc=void 0,this.noexpand=void 0,this.treatAsRelax=void 0,this.text=e,this.loc=t}range(e,t){return new r(t,st.range(this,e))}};function d1(r){var e=[];r.consumeSpaces();var t=r.fetch().text;for(t==="\\relax"&&(r.consume(),r.consumeSpaces(),t=r.fetch().text);t==="\\hline"||t==="\\hdashline";)r.consume(),e.push(t==="\\hdashline"),r.consumeSpaces(),t=r.fetch().text;return e}var ka=r=>{var e=r.parser.settings;if(!e.displayMode)throw new D("{"+r.envName+"} can be used only in display mode.")},Tb=new Set(["gather","gather*"]);function Kc(r){if(!r.includes("ed"))return!r.includes("*")}function zr(r,e,t){var n=e.hskipBeforeAndAfter,i=e.addJot,s=e.cols,o=e.arraystretch,a=e.colSeparationType,l=e.autoTag,c=e.singleRow,u=e.emptySingleRow,d=e.maxNumCols,h=e.leqno;if(r.gullet.beginGroup(),c||r.gullet.macros.set("\\cr","\\\\\\relax"),!o){var f=r.gullet.expandMacroAsText("\\arraystretch");if(f==null)o=1;else if(o=parseFloat(f),!o||o<0)throw new D("Invalid \\arraystretch: "+f)}r.gullet.beginGroup();var g=[],y=[g],b=[],w=[],C=l!=null?[]:void 0;function A(){l&&r.gullet.macros.set("\\@eqnsw","1",!0)}function T(){C&&(r.gullet.macros.get("\\df@tag")?(C.push(r.subparse([new ut("\\df@tag")])),r.gullet.macros.set("\\df@tag",void 0,!0)):C.push(!!l&&r.gullet.macros.get("\\@eqnsw")==="1"))}for(A(),w.push(d1(r));;){var z=r.parseExpression(!1,c?"\\end":"\\\\");r.gullet.endGroup(),r.gullet.beginGroup();var q={type:"ordgroup",mode:r.mode,body:z};t&&(q={type:"styling",mode:r.mode,style:t,resetFont:!0,body:[q]}),g.push(q);var V=r.fetch().text;if(V==="&"){if(d&&g.length===d){if(c||a)throw new D("Too many tab characters: &",r.nextToken);r.settings.reportNonstrict("textEnv","Too few columns specified in the {array} column argument.")}r.consume()}else if(V==="\\end"){T(),g.length===1&&q.type==="styling"&&q.body.length===1&&q.body[0].type==="ordgroup"&&q.body[0].body.length===0&&(y.length>1||!u)&&!Array.isArray(C?.[C.length-1])&&!(l&&C?.[C.length-1]===!0)&&y.pop(),w.length<y.length+1&&w.push([]);break}else if(V==="\\\\"){r.consume();var P=void 0;r.gullet.future().text!==" "&&(P=r.parseSizeGroup(!0)),b.push(P?P.value:null),T(),w.push(d1(r)),g=[],y.push(g),A()}else throw new D("Expected & or \\\\ or \\cr or \\end",r.nextToken)}return r.gullet.endGroup(),r.gullet.endGroup(),{type:"array",mode:r.mode,addJot:i,arraystretch:o,body:y,cols:s,rowGaps:b,hskipBeforeAndAfter:n,hLinesBeforeRow:w,colSeparationType:a,tags:C,leqno:h}}function Gc(r){return r.slice(0,1)==="d"?"display":"text"}var Wt=function(e,t){var n,i,s=e.body.length,o=e.hLinesBeforeRow,a=0,l=new Array(s),c=[],u=Math.max(t.fontMetrics().arrayRuleWidth,t.minRuleThickness),d=1/t.fontMetrics().ptPerEm,h=5*d;if(e.colSeparationType&&e.colSeparationType==="small"){var f=t.havingStyle(Y.SCRIPT).sizeMultiplier;h=.2778*(f/t.sizeMultiplier)}var g=e.colSeparationType==="CD"?ke({number:3,unit:"ex"},t):12*d,y=3*d,b=e.arraystretch*g,w=.7*b,C=.3*b,A=0;function T(is){for(var ss=0;ss<is.length;++ss)ss>0&&(A+=.25),c.push({pos:A,isDashed:is[ss]})}for(T(o[0]),n=0;n<e.body.length;++n){var z=e.body[n],q=w,V=C;a<z.length&&(a=z.length);var P={cells:new Array(z.length),height:0,depth:0,pos:0};for(i=0;i<z.length;++i){var j=ae(z[i],t);V<j.depth&&(V=j.depth),q<j.height&&(q=j.height),P.cells[i]=j}var W=e.rowGaps[n],fe=0;W&&(fe=ke(W,t),fe>0&&(fe+=C,V<fe&&(V=fe),fe=0)),e.addJot&&n<e.body.length-1&&(V+=y),P.height=q,P.depth=V,A+=q,P.pos=A,A+=V+fe,l[n]=P,T(o[n+1])}var de=A/2+t.fontMetrics().axisHeight,He=e.cols||[],pe=[],me,ye,xt=[];if(e.tags&&e.tags.some(is=>is))for(n=0;n<s;++n){var Kt=l[n],ln=Kt.pos-de,wt=e.tags[n],Nt=void 0;wt===!0?Nt=O(["eqn-num"],[],t):wt===!1?Nt=O([],[],t):Nt=O([],Be(wt,t,!0),t),Nt.depth=Kt.depth,Nt.height=Kt.height,xt.push({type:"elem",elem:Nt,shift:ln})}for(i=0,ye=0;i<a||ye<He.length;++i,++ye){for(var Lr,Ve=He[ye],Br=!0;((_n=Ve)==null?void 0:_n.type)==="separator";){var _n;if(Br||(me=O(["arraycolsep"],[]),me.style.width=L(t.fontMetrics().doubleRuleSep),pe.push(me)),Ve.separator==="|"||Ve.separator===":"){var Sa=Ve.separator==="|"?"solid":"dashed",fr=O(["vertical-separator"],[],t);fr.style.height=L(A),fr.style.borderRightWidth=L(u),fr.style.borderRightStyle=Sa,fr.style.margin="0 "+L(-u/2);var Qc=A-de;Qc&&(fr.style.verticalAlign=L(-Qc)),pe.push(fr)}else throw new D("Invalid separator type: "+Ve.separator);ye++,Ve=He[ye],Br=!1}if(!(i>=a)){var cn=void 0;if(i>0||e.hskipBeforeAndAfter){var eu,tu;cn=(eu=(tu=Ve)==null?void 0:tu.pregap)!=null?eu:h,cn!==0&&(me=O(["arraycolsep"],[]),me.style.width=L(cn),pe.push(me))}var ru=[];for(n=0;n<s;++n){var ts=l[n],rs=ts.cells[i];if(rs){var w4=ts.pos-de;rs.depth=ts.depth,rs.height=ts.height,ru.push({type:"elem",elem:rs,shift:w4})}}var k4=le({positionType:"individualShift",children:ru}),S4=O(["col-align-"+(((Lr=Ve)==null?void 0:Lr.align)||"c")],[k4]);if(pe.push(S4),i<a-1||e.hskipBeforeAndAfter){var nu,iu;cn=(nu=(iu=Ve)==null?void 0:iu.postgap)!=null?nu:h,cn!==0&&(me=O(["arraycolsep"],[]),me.style.width=L(cn),pe.push(me))}}}var ns=O(["mtable"],pe);if(c.length>0){for(var M4=Gn("katex-hline",t,u),C4=Gn("katex-hdashline",t,u),Ma=[{type:"elem",elem:ns,shift:0}];c.length>0;){var su=c.pop(),ou=su.pos-de;su.isDashed?Ma.push({type:"elem",elem:C4,shift:ou}):Ma.push({type:"elem",elem:M4,shift:ou})}ns=le({positionType:"individualShift",children:Ma})}if(xt.length===0)return O(["mord"],[ns],t);var A4=le({positionType:"individualShift",children:xt}),T4=O(["katex-tag"],[A4],t);return hr([ns,T4])},Eb={c:"center ",l:"left ",r:"right "},Ut=function(e,t){for(var n=[],i=new I("mtd",[],["mtr-glue"]),s=new I("mtd",[],["mml-eqn-num"]),o=0;o<e.body.length;o++){for(var a=e.body[o],l=[],c=0;c<a.length;c++)l.push(new I("mtd",[ue(a[c],t)]));e.tags&&e.tags[o]&&(l.unshift(i),l.push(i),e.leqno?l.unshift(s):l.push(s)),n.push(new I("mtr",l))}var u=new I("mtable",n),d=e.arraystretch===.5?.1:.16+e.arraystretch-1+(e.addJot?.09:0);u.setAttribute("rowspacing",L(d));var h="",f="";if(e.cols&&e.cols.length>0){var g=e.cols,y="",b=!1,w=0,C=g.length;g[0].type==="separator"&&(h+="top ",w=1),g[g.length-1].type==="separator"&&(h+="bottom ",C-=1);for(var A=w;A<C;A++){var T=g[A];T.type==="align"?(f+=Eb[T.align],b&&(y+="none "),b=!0):T.type==="separator"&&b&&(y+=T.separator==="|"?"solid ":"dashed ",b=!1)}u.setAttribute("columnalign",f.trim()),/[sd]/.test(y)&&u.setAttribute("columnlines",y.trim())}if(e.colSeparationType==="align"){for(var z=e.cols||[],q="",V=1;V<z.length;V++)q+=V%2?"0em ":"1em ";u.setAttribute("columnspacing",q.trim())}else e.colSeparationType==="alignat"||e.colSeparationType==="gather"?u.setAttribute("columnspacing","0em"):e.colSeparationType==="small"?u.setAttribute("columnspacing","0.2778em"):e.colSeparationType==="CD"?u.setAttribute("columnspacing","0.5em"):u.setAttribute("columnspacing","1em");var P="",j=e.hLinesBeforeRow;h+=j[0].length>0?"left ":"",h+=j[j.length-1].length>0?"right ":"";for(var W=1;W<j.length-1;W++)P+=j[W].length===0?"none ":j[W][0]?"dashed ":"solid ";return/[sd]/.test(P)&&u.setAttribute("rowlines",P.trim()),h!==""&&(u=new I("menclose",[u]),u.setAttribute("notation",h.trim())),e.arraystretch&&e.arraystretch<1&&(u=new I("mstyle",[u]),u.setAttribute("scriptlevel","1")),u},i4=function(e,t){e.envName.includes("ed")||ka(e);var n=[],i=e.envName==="split",s=zr(e.parser,{cols:n,addJot:!0,autoTag:i?void 0:Kc(e.envName),emptySingleRow:!0,colSeparationType:e.envName.includes("at")?"alignat":"align",maxNumCols:i?2:void 0,leqno:e.parser.settings.leqno},"display"),o=0,a=0,l={type:"ordgroup",mode:e.mode,body:[]};if(t[0]&&t[0].type==="ordgroup"){var c="Number of columns should be a positive integer",u=Wc(t[0],c);if(!/^[0-9]+$/.test(u)||Number(u)<1)throw new D(c,t[0]);o=Number(u),a=o*2}var d=!a;s.body.forEach(function(y){for(var b=1;b<y.length;b+=2){var w=te(y[b],"styling"),C=te(w.body[0],"ordgroup");C.body.unshift(l)}if(d)a<y.length&&(a=y.length);else{var A=y.length/2;if(o<A)throw new D("Too many math in a row: "+("expected "+o+", but got "+A),y[0])}});for(var h=0;h<a;++h){var f="r",g=0;h%2===1?f="l":h>0&&d&&(g=1),n[h]={type:"align",align:f,pregap:g,postgap:0}}return s.colSeparationType=d?"align":"alignat",s};Vt({type:"array",names:["array","darray"],props:{numArgs:1},handler(r,e){var t=ba(e[0]),n=t?[e[0]]:te(e[0],"ordgroup").body,i=n.map(function(o){var a=va(o),l=a.text;if("lcr".includes(l))return{type:"align",align:l};if(l==="|")return{type:"separator",separator:"|"};if(l===":")return{type:"separator",separator:":"};throw new D("Unknown column alignment: "+l,o)}),s={cols:i,hskipBeforeAndAfter:!0,maxNumCols:i.length};return zr(r.parser,s,Gc(r.envName))},htmlBuilder:Wt,mathmlBuilder:Ut});Vt({type:"array",names:["matrix","pmatrix","bmatrix","Bmatrix","vmatrix","Vmatrix","matrix*","pmatrix*","bmatrix*","Bmatrix*","vmatrix*","Vmatrix*"],props:{numArgs:0},handler(r){var e={matrix:null,pmatrix:["(",")"],bmatrix:["[","]"],Bmatrix:["\\{","\\}"],vmatrix:["|","|"],Vmatrix:["\\Vert","\\Vert"]}[r.envName.replace("*","")],t="c",n={hskipBeforeAndAfter:!1,cols:[{type:"align",align:t}]};if(r.envName.charAt(r.envName.length-1)==="*"){var i=r.parser;if(i.consumeSpaces(),i.fetch().text==="["){if(i.consume(),i.consumeSpaces(),t=i.fetch().text,!"lcr".includes(t))throw new D("Expected l or c or r",i.nextToken);i.consume(),i.consumeSpaces(),i.expect("]"),i.consume(),n.cols=[{type:"align",align:t}]}}var s=zr(r.parser,n,Gc(r.envName)),o=Math.max(0,...s.body.map(a=>a.length));return s.cols=new Array(o).fill({type:"align",align:t}),e?{type:"leftright",mode:r.mode,body:[s],left:e[0],right:e[1],rightColor:void 0}:s},htmlBuilder:Wt,mathmlBuilder:Ut});Vt({type:"array",names:["smallmatrix"],props:{numArgs:0},handler(r){var e={arraystretch:.5},t=zr(r.parser,e,"script");return t.colSeparationType="small",t},htmlBuilder:Wt,mathmlBuilder:Ut});Vt({type:"array",names:["subarray"],props:{numArgs:1},handler(r,e){var t=ba(e[0]),n=t?[e[0]]:te(e[0],"ordgroup").body,i=n.map(function(a){var l=va(a),c=l.text;if("lc".includes(c))return{type:"align",align:c};throw new D("Unknown column alignment: "+c,a)});if(i.length>1)throw new D("{subarray} can contain only one column");var s={cols:i,hskipBeforeAndAfter:!1,arraystretch:.5},o=zr(r.parser,s,"script");if(o.body.length>0&&o.body[0].length>1)throw new D("{subarray} can contain only one column");return o},htmlBuilder:Wt,mathmlBuilder:Ut});Vt({type:"array",names:["cases","dcases","rcases","drcases"],props:{numArgs:0},handler(r){var e={arraystretch:1.2,cols:[{type:"align",align:"l",pregap:0,postgap:1},{type:"align",align:"l",pregap:0,postgap:0}]},t=zr(r.parser,e,Gc(r.envName));return{type:"leftright",mode:r.mode,body:[t],left:r.envName.includes("r")?".":"\\{",right:r.envName.includes("r")?"\\}":".",rightColor:void 0}},htmlBuilder:Wt,mathmlBuilder:Ut});Vt({type:"array",names:["align","align*","aligned","split"],props:{numArgs:0},handler:i4,htmlBuilder:Wt,mathmlBuilder:Ut});Vt({type:"array",names:["gathered","gather","gather*"],props:{numArgs:0},handler(r){Tb.has(r.envName)&&ka(r);var e={cols:[{type:"align",align:"c"}],addJot:!0,colSeparationType:"gather",autoTag:Kc(r.envName),emptySingleRow:!0,leqno:r.parser.settings.leqno};return zr(r.parser,e,"display")},htmlBuilder:Wt,mathmlBuilder:Ut});Vt({type:"array",names:["alignat","alignat*","alignedat"],props:{numArgs:1},handler:i4,htmlBuilder:Wt,mathmlBuilder:Ut});Vt({type:"array",names:["equation","equation*"],props:{numArgs:0},handler(r){ka(r);var e={autoTag:Kc(r.envName),emptySingleRow:!0,singleRow:!0,maxNumCols:1,leqno:r.parser.settings.leqno};return zr(r.parser,e,"display")},htmlBuilder:Wt,mathmlBuilder:Ut});Vt({type:"array",names:["CD"],props:{numArgs:0},handler(r){return ka(r),db(r.parser)},htmlBuilder:Wt,mathmlBuilder:Ut});x("\\nonumber","\\gdef\\@eqnsw{0}");x("\\notag","\\nonumber");H({type:"text",names:["\\hline","\\hdashline"],numArgs:0,allowedInText:!0,allowedInMath:!0,handler(r,e){throw new D(r.funcName+" valid only within array environment")}});var h1=r4;H({type:"environment",names:["\\begin","\\end"],numArgs:1,argTypes:["text"],handler(r,e){var t=r.parser,n=r.funcName,i=e[0];if(i.type!=="ordgroup")throw new D("Invalid environment name",i);var s=Wc(i,"Environment name should contain only text characters and spaces",!0);if(n==="\\begin"){if(!Object.prototype.hasOwnProperty.call(h1,s))throw new D("No such environment: "+s,i);var o=h1[s],a=t.parseArguments("\\begin{"+s+"}",o),l=a.args,c=a.optArgs,u={mode:t.mode,envName:s,parser:t},d=o.handler(u,l,c);t.expect("\\end",!1);var h=t.nextToken,f=te(t.parseFunction(),"environment");if(f.name!==s)throw new D("Mismatch: \\begin{"+s+"} matched by \\end{"+f.name+"}",h);return d}return{type:"environment",mode:t.mode,name:s,nameGroup:i}}});var Nb=(r,e)=>{var t=r.font,n=e.withFont(t);return ae(r.body,n)},Ob=(r,e)=>{var t=r.font,n=e.withFont(t);return ue(r.body,n)},f1={"\\Bbb":"\\mathbb","\\bold":"\\mathbf","\\frak":"\\mathfrak"};H({type:"font",names:["\\mathrm","\\mathit","\\mathbf","\\mathnormal","\\mathsfit","\\mathbb","\\mathcal","\\mathfrak","\\mathscr","\\mathsf","\\mathtt","\\Bbb","\\bold","\\frak"],numArgs:1,allowedInArgument:!0,handler:(r,e)=>{var t=r.parser,n=r.funcName,i=Zi(e[0]),s=n in f1?f1[n]:n;return{type:"font",mode:t.mode,font:s.slice(1),body:i}},htmlBuilder:Nb,mathmlBuilder:Ob});H({type:"mclass",names:["\\boldsymbol","\\bm"],numArgs:1,handler:(r,e)=>{var t=r.parser,n=e[0];return{type:"mclass",mode:t.mode,mclass:xa(n),body:[{type:"font",mode:t.mode,font:"boldsymbol",body:n}],isCharacterBox:ur(n)}}});H({type:"font",names:["\\rm","\\sf","\\tt","\\bf","\\it","\\cal"],numArgs:0,allowedInText:!0,handler:(r,e)=>{var t=r.parser,n=r.funcName,i=r.breakOnTokenText,s=t.mode,o=t.parseExpression(!0,i);return{type:"font",mode:s,font:"math"+n.slice(1),body:{type:"ordgroup",mode:t.mode,body:o}}}});var Rb=(r,e)=>{var t=e.style,n=t.fracNum(),i=t.fracDen(),s;s=e.havingStyle(n);var o=ae(r.numer,s,e);if(r.continued){var a=8.5/e.fontMetrics().ptPerEm,l=3.5/e.fontMetrics().ptPerEm;o.height=o.height<a?a:o.height,o.depth=o.depth<l?l:o.depth}s=e.havingStyle(i);var c=ae(r.denom,s,e),u,d,h;r.hasBarLine?(r.barSize?(d=ke(r.barSize,e),u=Gn("frac-line",e,d)):u=Gn("frac-line",e),d=u.height,h=u.height):(u=null,d=0,h=e.fontMetrics().defaultRuleThickness);var f,g,y;t.size===Y.DISPLAY.size?(f=e.fontMetrics().num1,d>0?g=3*h:g=7*h,y=e.fontMetrics().denom1):(d>0?(f=e.fontMetrics().num2,g=h):(f=e.fontMetrics().num3,g=3*h),y=e.fontMetrics().denom2);var b;if(u){var C=e.fontMetrics().axisHeight;f-o.depth-(C+.5*d)<g&&(f+=g-(f-o.depth-(C+.5*d))),C-.5*d-(c.height-y)<g&&(y+=g-(C-.5*d-(c.height-y)));var A=-(C-.5*d);b=le({positionType:"individualShift",children:[{type:"elem",elem:c,shift:y},{type:"elem",elem:u,shift:A},{type:"elem",elem:o,shift:-f}]})}else{var w=f-o.depth-(c.height-y);w<g&&(f+=.5*(g-w),y+=.5*(g-w)),b=le({positionType:"individualShift",children:[{type:"elem",elem:c,shift:y},{type:"elem",elem:o,shift:-f}]})}s=e.havingStyle(t),b.height*=s.sizeMultiplier/e.sizeMultiplier,b.depth*=s.sizeMultiplier/e.sizeMultiplier;var T;t.size===Y.DISPLAY.size?T=e.fontMetrics().delim1:t.size===Y.SCRIPTSCRIPT.size?T=e.havingStyle(Y.SCRIPT).fontMetrics().delim2:T=e.fontMetrics().delim2;var z,q;return r.leftDelim==null?z=Qi(e,["mopen"]):z=Dc(r.leftDelim,T,!0,e.havingStyle(t),r.mode,["mopen"]),r.continued?q=O([]):r.rightDelim==null?q=Qi(e,["mclose"]):q=Dc(r.rightDelim,T,!0,e.havingStyle(t),r.mode,["mclose"]),O(["mord"].concat(s.sizingClasses(e)),[z,O(["mfrac"],[b]),q],e)},Db=(r,e)=>{var t=new I("mfrac",[ue(r.numer,e),ue(r.denom,e)]);if(!r.hasBarLine)t.setAttribute("linethickness","0px");else if(r.barSize){var n=ke(r.barSize,e);t.setAttribute("linethickness",L(n))}if(r.leftDelim!=null||r.rightDelim!=null){var i=[];if(r.leftDelim!=null){var s=new I("mo",[new Ce(r.leftDelim.replace("\\",""))]);s.setAttribute("fence","true"),i.push(s)}if(i.push(t),r.rightDelim!=null){var o=new I("mo",[new Ce(r.rightDelim.replace("\\",""))]);o.setAttribute("fence","true"),i.push(o)}return jc(i)}return t},s4=(r,e)=>{if(!e)return r;var t={type:"styling",mode:r.mode,style:e,body:[r]};return t};H({type:"genfrac",names:["\\cfrac","\\dfrac","\\frac","\\tfrac","\\dbinom","\\binom","\\tbinom","\\\\atopfrac","\\\\bracefrac","\\\\brackfrac"],numArgs:2,allowedInArgument:!0,handler:(r,e)=>{var t=r.parser,n=r.funcName,i=e[0],s=e[1],o,a=null,l=null;switch(n){case"\\cfrac":case"\\dfrac":case"\\frac":case"\\tfrac":o=!0;break;case"\\\\atopfrac":o=!1;break;case"\\dbinom":case"\\binom":case"\\tbinom":o=!1,a="(",l=")";break;case"\\\\bracefrac":o=!1,a="\\{",l="\\}";break;case"\\\\brackfrac":o=!1,a="[",l="]";break;default:throw new Error("Unrecognized genfrac command")}var c=n==="\\cfrac",u=null;return c||n.startsWith("\\d")?u="display":n.startsWith("\\t")&&(u="text"),s4({type:"genfrac",mode:t.mode,numer:i,denom:s,continued:c,hasBarLine:o,leftDelim:a,rightDelim:l,barSize:null},u)},htmlBuilder:Rb,mathmlBuilder:Db});H({type:"infix",names:["\\over","\\choose","\\atop","\\brace","\\brack"],numArgs:0,infix:!0,handler(r){var e=r.parser,t=r.funcName,n=r.token,i;switch(t){case"\\over":i="\\frac";break;case"\\choose":i="\\binom";break;case"\\atop":i="\\\\atopfrac";break;case"\\brace":i="\\\\bracefrac";break;case"\\brack":i="\\\\brackfrac";break;default:throw new Error("Unrecognized infix genfrac command")}return{type:"infix",mode:e.mode,replaceWith:i,token:n}}});var p1=["display","text","script","scriptscript"],m1=function(e){var t=null;return e.length>0&&(t=e,t=t==="."?null:t),t};H({type:"genfrac",names:["\\genfrac"],numArgs:6,allowedInArgument:!0,argTypes:["math","math","size","text","math","math"],handler(r,e){var t=r.parser,n=e[4],i=e[5],s=Zi(e[0]),o=s.type==="atom"&&s.family==="open"?m1(s.text):null,a=Zi(e[1]),l=a.type==="atom"&&a.family==="close"?m1(a.text):null,c=te(e[2],"size"),u,d=null;c.isBlank?u=!0:(d=c.value,u=d.number>0);var h=null,f=e[3];if(f.type==="ordgroup"){if(f.body.length>0){var g=te(f.body[0],"textord");h=p1[Number(g.text)]}}else f=te(f,"textord"),h=p1[Number(f.text)];return s4({type:"genfrac",mode:t.mode,numer:n,denom:i,continued:!1,hasBarLine:u,barSize:d,leftDelim:o,rightDelim:l},h)}});H({type:"infix",names:["\\above"],numArgs:1,argTypes:["size"],infix:!0,handler(r,e){var t=r.parser;r.funcName;var n=r.token;return{type:"infix",mode:t.mode,replaceWith:"\\\\abovefrac",size:te(e[0],"size").value,token:n}}});H({type:"genfrac",names:["\\\\abovefrac"],numArgs:3,argTypes:["math","size","math"],handler:(r,e)=>{var t=r.parser;r.funcName;var n=e[0],i=te(e[1],"infix").size;if(!i)throw new Error("\\\\abovefrac expected size, but got "+String(i));var s=e[2],o=i.number>0;return{type:"genfrac",mode:t.mode,numer:n,denom:s,continued:!1,hasBarLine:o,barSize:i,leftDelim:null,rightDelim:null}}});var o4=(r,e)=>{var t=e.style,n,i;r.type==="supsub"?(n=r.sup?ae(r.sup,e.havingStyle(t.sup()),e):ae(r.sub,e.havingStyle(t.sub()),e),i=te(r.base,"horizBrace")):i=te(r,"horizBrace");var s=ae(i.base,e.havingBaseStyle(Y.DISPLAY)),o=ya(i,e),a;if(i.isOver?a=le({positionType:"firstBaseline",children:[{type:"elem",elem:s},{type:"kern",size:.1},{type:"elem",elem:o,wrapperClasses:["svg-align"]}]}):a=le({positionType:"bottom",positionData:s.depth+.1+o.height,children:[{type:"elem",elem:o,wrapperClasses:["svg-align"]},{type:"kern",size:.1},{type:"elem",elem:s}]}),n){var l=O(["minner",i.isOver?"mover":"munder"],[a],e);i.isOver?a=le({positionType:"firstBaseline",children:[{type:"elem",elem:l},{type:"kern",size:.2},{type:"elem",elem:n}]}):a=le({positionType:"bottom",positionData:l.depth+.2+n.height+n.depth,children:[{type:"elem",elem:n},{type:"kern",size:.2},{type:"elem",elem:l}]})}return O(["minner",i.isOver?"mover":"munder"],[a],e)},Ib=(r,e)=>{var t=ga(r.label);return new I(r.isOver?"mover":"munder",[ue(r.base,e),t])};H({type:"horizBrace",names:["\\overbrace","\\underbrace","\\overbracket","\\underbracket"],numArgs:1,handler(r,e){var t=r.parser,n=r.funcName;return{type:"horizBrace",mode:t.mode,label:n,isOver:n.includes("\\over"),base:e[0]}},htmlBuilder:o4,mathmlBuilder:Ib});H({type:"href",names:["\\href"],numArgs:2,argTypes:["url","original"],allowedInText:!0,handler:(r,e)=>{var t=r.parser,n=e[1],i=te(e[0],"url").url;return t.settings.isTrusted({command:"\\href",url:i})?{type:"href",mode:t.mode,href:i,body:De(n)}:t.formatUnsupportedCmd("\\href")},htmlBuilder:(r,e)=>{var t=Be(r.body,e,!1);return Lv(r.href,[],t,e)},mathmlBuilder:(r,e)=>{var t=Ir(r.body,e);return t instanceof I||(t=new I("mrow",[t])),t.setAttribute("href",r.href),t}});H({type:"href",names:["\\url"],numArgs:1,argTypes:["url"],allowedInText:!0,handler:(r,e)=>{var t=r.parser,n=te(e[0],"url").url;if(!t.settings.isTrusted({command:"\\url",url:n}))return t.formatUnsupportedCmd("\\url");for(var i=[],s=0;s<n.length;s++){var o=n[s];o==="~"&&(o="\\textasciitilde"),i.push({type:"textord",mode:"text",text:o})}var a={type:"text",mode:t.mode,font:"\\texttt",body:i};return{type:"href",mode:t.mode,href:n,body:De(a)}}});H({type:"hbox",names:["\\hbox"],numArgs:1,argTypes:["text"],allowedInText:!0,primitive:!0,handler(r,e){var t=r.parser;return{type:"hbox",mode:t.mode,body:De(e[0])}},htmlBuilder(r,e){var t=Be(r.body,e.withFont(""),!1);return hr(t)},mathmlBuilder(r,e){return new I("mrow",ht(r.body,e.withFont("")))}});H({type:"html",names:["\\htmlClass","\\htmlId","\\htmlStyle","\\htmlData"],numArgs:2,argTypes:["raw","original"],allowedInText:!0,handler:(r,e)=>{var t=r.parser,n=r.funcName;r.token;var i=te(e[0],"raw").string,s=e[1];t.settings.strict&&t.settings.reportNonstrict("htmlExtension","HTML extension is disabled on strict mode");var o,a={};switch(n){case"\\htmlClass":a.class=i,o={command:"\\htmlClass",class:i};break;case"\\htmlId":a.id=i,o={command:"\\htmlId",id:i};break;case"\\htmlStyle":a.style=i,o={command:"\\htmlStyle",style:i};break;case"\\htmlData":{for(var l="{,}",c=[],u="",d=0;d<i.length;d++)i.startsWith(l,d)?(u+=",",d+=l.length-1):i[d]===","?(c.push(u),u=""):u+=i[d];c.push(u);for(var h=0;h<c.length;h++){var f=c[h],g=f.indexOf("=");if(g<0)throw new D("\\htmlData key/value '"+f+"' missing equals sign");var y=f.slice(0,g),b=f.slice(g+1);a["data-"+y.trim()]=b}o={command:"\\htmlData",attributes:a};break}default:throw new Error("Unrecognized html command")}return t.settings.isTrusted(o)?{type:"html",mode:t.mode,attributes:a,body:De(s)}:t.formatUnsupportedCmd(n)},htmlBuilder:(r,e)=>{var t=Be(r.body,e,!1),n=["enclosing"];r.attributes.class&&n.push(...r.attributes.class.trim().split(/\s+/));var i=O(n,t,e);for(var s of Object.entries(r.attributes)){var o=s[0],a=s[1];o!=="class"&&i.setAttribute(o,a)}return i},mathmlBuilder:(r,e)=>Ir(r.body,e)});H({type:"htmlmathml",names:["\\html@mathml"],numArgs:2,allowedInArgument:!0,allowedInText:!0,handler:(r,e)=>{var t=r.parser;return{type:"htmlmathml",mode:t.mode,html:De(e[0]),mathml:De(e[1])}},htmlBuilder:(r,e)=>{var t=Be(r.html,e,!1);return hr(t)},mathmlBuilder:(r,e)=>Ir(r.mathml,e)});var pc=function(e){if(/^[-+]? *(\d+(\.\d*)?|\.\d+)$/.test(e))return{number:+e,unit:"bp"};var t=/([-+]?) *(\d+(?:\.\d*)?|\.\d+) *([a-z]{2})/.exec(e);if(!t)throw new D("Invalid size: '"+e+"' in \\includegraphics");var n={number:+(t[1]+t[2]),unit:t[3]};if(!O1(n))throw new D("Invalid unit: '"+n.unit+"' in \\includegraphics.");return n};H({type:"includegraphics",names:["\\includegraphics"],numArgs:1,numOptionalArgs:1,argTypes:["raw","url"],allowedInText:!1,handler:(r,e,t)=>{var n=r.parser,i={number:0,unit:"em"},s={number:.9,unit:"em"},o={number:0,unit:"em"},a="";if(t[0])for(var l=te(t[0],"raw").string,c=l.split(","),u=0;u<c.length;u++){var d=c[u].split("=");if(d.length===2){var h=d[1].trim();switch(d[0].trim()){case"alt":a=h;break;case"width":i=pc(h);break;case"height":s=pc(h);break;case"totalheight":o=pc(h);break;default:throw new D("Invalid key: '"+d[0]+"' in \\includegraphics.")}}}var f=te(e[0],"url").url;return a===""&&(a=f,a=a.replace(/^.*[\\/]/,""),a=a.substring(0,a.lastIndexOf("."))),n.settings.isTrusted({command:"\\includegraphics",url:f})?{type:"includegraphics",mode:n.mode,alt:a,width:i,height:s,totalheight:o,src:f}:n.formatUnsupportedCmd("\\includegraphics")},htmlBuilder:(r,e)=>{var t=ke(r.height,e),n=0;r.totalheight.number>0&&(n=ke(r.totalheight,e)-t);var i=0;r.width.number>0&&(i=ke(r.width,e));var s={height:L(t+n)};i>0&&(s.width=L(i)),n>0&&(s.verticalAlign=L(-n));var o=new bc(r.src,r.alt,s);return o.height=t,o.depth=n,o},mathmlBuilder:(r,e)=>{var t=new I("mglyph",[]);t.setAttribute("alt",r.alt);var n=ke(r.height,e),i=0;if(r.totalheight.number>0&&(i=ke(r.totalheight,e)-n,t.setAttribute("valign",L(-i))),t.setAttribute("height",L(n+i)),r.width.number>0){var s=ke(r.width,e);t.setAttribute("width",L(s))}return t.setAttribute("src",r.src),t}});H({type:"kern",names:["\\kern","\\mkern","\\hskip","\\mskip"],numArgs:1,argTypes:["size"],primitive:!0,allowedInText:!0,handler(r,e){var t=r.parser,n=r.funcName,i=te(e[0],"size");if(t.settings.strict){var s=n[1]==="m",o=i.value.unit==="mu";s?(o||t.settings.reportNonstrict("mathVsTextUnits","LaTeX's "+n+" supports only mu units, "+("not "+i.value.unit+" units")),t.mode!=="math"&&t.settings.reportNonstrict("mathVsTextUnits","LaTeX's "+n+" works only in math mode")):o&&t.settings.reportNonstrict("mathVsTextUnits","LaTeX's "+n+" doesn't support mu units")}return{type:"kern",mode:t.mode,dimension:i.value}},htmlBuilder(r,e){return B1(r.dimension,e)},mathmlBuilder(r,e){var t=ke(r.dimension,e);return new ua(t)}});H({type:"lap",names:["\\mathllap","\\mathrlap","\\mathclap"],numArgs:1,allowedInText:!0,handler:(r,e)=>{var t=r.parser,n=r.funcName,i=e[0];return{type:"lap",mode:t.mode,alignment:n.slice(5),body:i}},htmlBuilder:(r,e)=>{var t;r.alignment==="clap"?(t=O([],[ae(r.body,e)]),t=O(["katex-inner"],[t],e)):t=O(["katex-inner"],[ae(r.body,e)]);var n=O(["katex-fix"],[]),i=O([r.alignment],[t,n],e),s=O(["katex-strut"]);return s.style.height=L(i.height+i.depth),i.depth&&(s.style.verticalAlign=L(-i.depth)),i.children.unshift(s),i=O(["katex-thinbox"],[i],e),O(["mord","katex-vbox"],[i],e)},mathmlBuilder:(r,e)=>{var t=new I("mpadded",[ue(r.body,e)]);if(r.alignment!=="rlap"){var n=r.alignment==="llap"?"-1":"-0.5";t.setAttribute("lspace",n+"width")}return t.setAttribute("width","0px"),t}});H({type:"styling",names:["\\(","$"],numArgs:0,allowedInText:!0,allowedInMath:!1,handler(r,e){var t=r.funcName,n=r.parser,i=n.mode;n.switchMode("math");var s=t==="\\("?"\\)":"$",o=n.parseExpression(!1,s);return n.expect(s),n.switchMode(i),{type:"styling",mode:n.mode,style:"text",resetFont:!0,body:o}}});H({type:"text",names:["\\)","\\]"],numArgs:0,allowedInText:!0,allowedInMath:!1,handler(r,e){throw new D("Mismatched "+r.funcName)}});var g1=(r,e)=>{switch(e.style.size){case Y.DISPLAY.size:return r.display;case Y.TEXT.size:return r.text;case Y.SCRIPT.size:return r.script;case Y.SCRIPTSCRIPT.size:return r.scriptscript;default:return r.text}};H({type:"mathchoice",names:["\\mathchoice"],numArgs:4,primitive:!0,handler:(r,e)=>{var t=r.parser;return{type:"mathchoice",mode:t.mode,display:De(e[0]),text:De(e[1]),script:De(e[2]),scriptscript:De(e[3])}},htmlBuilder:(r,e)=>{var t=g1(r,e),n=Be(t,e,!1);return hr(n)},mathmlBuilder:(r,e)=>{var t=g1(r,e);return Ir(t,e)}});var a4=(r,e,t,n,i,s,o)=>{r=O([],[r]);var a=t&&ur(t),l,c;if(e){var u=ae(e,n.havingStyle(i.sup()),n);c={elem:u,kern:Math.max(n.fontMetrics().bigOpSpacing1,n.fontMetrics().bigOpSpacing3-u.depth)}}if(t){var d=ae(t,n.havingStyle(i.sub()),n);l={elem:d,kern:Math.max(n.fontMetrics().bigOpSpacing2,n.fontMetrics().bigOpSpacing4-d.height)}}var h;if(c&&l){var f=n.fontMetrics().bigOpSpacing5+l.elem.height+l.elem.depth+l.kern+r.depth+o;h=le({positionType:"bottom",positionData:f,children:[{type:"kern",size:n.fontMetrics().bigOpSpacing5},{type:"elem",elem:l.elem,marginLeft:L(-s)},{type:"kern",size:l.kern},{type:"elem",elem:r},{type:"kern",size:c.kern},{type:"elem",elem:c.elem,marginLeft:L(s)},{type:"kern",size:n.fontMetrics().bigOpSpacing5}]})}else if(l){var g=r.height-o;h=le({positionType:"top",positionData:g,children:[{type:"kern",size:n.fontMetrics().bigOpSpacing5},{type:"elem",elem:l.elem,marginLeft:L(-s)},{type:"kern",size:l.kern},{type:"elem",elem:r}]})}else if(c){var y=r.depth+o;h=le({positionType:"bottom",positionData:y,children:[{type:"elem",elem:r},{type:"kern",size:c.kern},{type:"elem",elem:c.elem,marginLeft:L(s)},{type:"kern",size:n.fontMetrics().bigOpSpacing5}]})}else return r;var b=[h];if(l&&s!==0&&!a){var w=O(["mspace"],[],n);w.style.marginRight=L(s),b.unshift(w)}return O(["mop","op-limits"],b,n)},l4=new Set(["\\smallint"]),c4=(r,e)=>{var t,n,i=!1,s;r.type==="supsub"?(t=r.sup,n=r.sub,s=te(r.base,"op"),i=!0):s=te(r,"op");var o=e.style,a=!1;o.size===Y.DISPLAY.size&&s.symbol&&!l4.has(s.name)&&(a=!0);var l,c;if(s.symbol){var u=a?"Size2-Regular":"Size1-Regular",d="";if((s.name==="\\oiint"||s.name==="\\oiiint")&&(d=s.name.slice(1),s.name=d==="oiint"?"\\iint":"\\iiint"),l=et(s.name,u,"math",e,["mop","op-symbol",a?"large-op":"small-op"]),c=l.italic,d.length>0){var h=$1(d+"Size"+(a?"2":"1"),e);l=le({positionType:"individualShift",children:[{type:"elem",elem:l,shift:0},{type:"elem",elem:h,shift:a?.08:0}]}),s.name="\\"+d,l.classes.unshift("mop"),l.italic=c}}else if(s.body){var f=Be(s.body,e,!0);f.length===1&&f[0]instanceof rt?(l=f[0],l.classes[0]="mop"):l=O(["mop"],f,e)}else{for(var g=[],y=1;y<s.name.length;y++)g.push(Fc(s.name[y],s.mode,e));l=O(["mop"],g,e)}var b=0,w=0;if((l instanceof rt||s.name==="\\oiint"||s.name==="\\oiiint")&&!s.suppressBaseShift){var C;b=(l.height-l.depth)/2-e.fontMetrics().axisHeight,w=(C=l.italic)!=null?C:0}return i?a4(l,t,n,e,o,w,b):(b&&(l.style.position="relative",l.style.top=L(b)),l)},zb=(r,e)=>{var t;if(r.symbol)t=new I("mo",[bt(r.name,r.mode)]),l4.has(r.name)&&t.setAttribute("largeop","false");else if(r.body)t=new I("mo",ht(r.body,e));else{t=new I("mi",[new Ce(r.name.slice(1))]);var n=new I("mo",[bt("⁡","text")]);r.parentIsSupSub?t=new I("mrow",[t,n]):t=q1([t,n])}return t},Lb={"∏":"\\prod","∐":"\\coprod","∑":"\\sum","⋀":"\\bigwedge","⋁":"\\bigvee","⋂":"\\bigcap","⋃":"\\bigcup","⨀":"\\bigodot","⨁":"\\bigoplus","⨂":"\\bigotimes","⨄":"\\biguplus","⨆":"\\bigsqcup"};H({type:"op",names:["\\coprod","\\bigvee","\\bigwedge","\\biguplus","\\bigcap","\\bigcup","\\intop","\\prod","\\sum","\\bigotimes","\\bigoplus","\\bigodot","\\bigsqcup","\\smallint","∏","∐","∑","⋀","⋁","⋂","⋃","⨀","⨁","⨂","⨄","⨆"],numArgs:0,handler:(r,e)=>{var t=r.parser,n=r.funcName,i=n;return i.length===1&&(i=Lb[i]),{type:"op",mode:t.mode,limits:!0,parentIsSupSub:!1,symbol:!0,name:i}},htmlBuilder:c4,mathmlBuilder:zb});H({type:"op",names:["\\mathop"],numArgs:1,primitive:!0,handler:(r,e)=>{var t=r.parser,n=e[0];return{type:"op",mode:t.mode,limits:!1,parentIsSupSub:!1,symbol:!1,body:De(n)}}});var Bb={"∫":"\\int","∬":"\\iint","∭":"\\iiint","∮":"\\oint","∯":"\\oiint","∰":"\\oiiint"};H({type:"op",names:["\\arcsin","\\arccos","\\arctan","\\arctg","\\arcctg","\\arg","\\ch","\\cos","\\cosec","\\cosh","\\cot","\\cotg","\\coth","\\csc","\\ctg","\\cth","\\deg","\\dim","\\exp","\\hom","\\ker","\\lg","\\ln","\\log","\\sec","\\sin","\\sinh","\\sh","\\tan","\\tanh","\\tg","\\th"],numArgs:0,handler(r){var e=r.parser,t=r.funcName;return{type:"op",mode:e.mode,limits:!1,parentIsSupSub:!1,symbol:!1,name:t}}});H({type:"op",names:["\\det","\\gcd","\\inf","\\lim","\\max","\\min","\\Pr","\\sup"],numArgs:0,handler(r){var e=r.parser,t=r.funcName;return{type:"op",mode:e.mode,limits:!0,parentIsSupSub:!1,symbol:!1,name:t}}});H({type:"op",names:["\\int","\\iint","\\iiint","\\oint","\\oiint","\\oiiint","∫","∬","∭","∮","∯","∰"],numArgs:0,allowedInArgument:!0,handler(r){var e=r.parser,t=r.funcName,n=t;return n.length===1&&(n=Bb[n]),{type:"op",mode:e.mode,limits:!1,parentIsSupSub:!1,symbol:!0,name:n}}});var u4=(r,e)=>{var t,n,i=!1,s;r.type==="supsub"?(t=r.sup,n=r.sub,s=te(r.base,"operatorname"),i=!0):s=te(r,"operatorname");var o;if(s.body.length>0){for(var a=s.body.map(d=>{var h="text"in d?d.text:void 0;return typeof h=="string"?{type:"textord",mode:d.mode,text:h}:d}),l=Be(a,e.withFont("mathrm"),!0),c=0;c<l.length;c++){var u=l[c];u instanceof rt&&(u.text=u.text.replace(/\u2212/,"-").replace(/\u2217/,"*"))}o=O(["mop"],l,e)}else o=O(["mop"],[],e);return i?a4(o,t,n,e,e.style,0,0):o},Pb=(r,e)=>{for(var t=ht(r.body,e.withFont("mathrm")),n=!0,i=0;i<t.length;i++){var s=t[i];if(!(s instanceof ua))if(s instanceof I)switch(s.type){case"mi":case"mn":case"mspace":case"mtext":break;case"mo":{var o=s.children[0];s.children.length===1&&o instanceof Ce?o.text=o.text.replace(/\u2212/,"-").replace(/\u2217/,"*"):n=!1;break}default:n=!1}else n=!1}if(n){var a=t.map(u=>u.toText()).join("");t=[new Ce(a)]}var l=new I("mi",t);l.setAttribute("mathvariant","normal");var c=new I("mo",[bt("⁡","text")]);return r.parentIsSupSub?new I("mrow",[l,c]):q1([l,c])};H({type:"operatorname",names:["\\operatorname@","\\operatornamewithlimits"],numArgs:1,handler:(r,e)=>{var t=r.parser,n=r.funcName,i=e[0];return{type:"operatorname",mode:t.mode,body:De(i),alwaysHandleSupSub:n==="\\operatornamewithlimits",limits:!1,parentIsSupSub:!1}},htmlBuilder:u4,mathmlBuilder:Pb});x("\\operatorname","\\@ifstar\\operatornamewithlimits\\operatorname@");an({type:"ordgroup",htmlBuilder(r,e){return r.semisimple?hr(Be(r.body,e,!1)):O(["mord"],Be(r.body,e,!0),e)},mathmlBuilder(r,e){return Ir(r.body,e,!0)}});H({type:"overline",names:["\\overline"],numArgs:1,handler(r,e){var t=r.parser,n=e[0];return{type:"overline",mode:t.mode,body:n}},htmlBuilder(r,e){var t=ae(r.body,e.havingCrampedStyle()),n=Gn("overline-line",e),i=e.fontMetrics().defaultRuleThickness,s=le({positionType:"firstBaseline",children:[{type:"elem",elem:t},{type:"kern",size:3*i},{type:"elem",elem:n},{type:"kern",size:i}]});return O(["mord","katex-overline"],[s],e)},mathmlBuilder(r,e){var t=new I("mo",[new Ce("‾")]);t.setAttribute("stretchy","true");var n=new I("mover",[ue(r.body,e),t]);return n.setAttribute("accent","true"),n}});H({type:"phantom",names:["\\phantom"],numArgs:1,allowedInText:!0,handler:(r,e)=>{var t=r.parser,n=e[0];return{type:"phantom",mode:t.mode,body:De(n)}},htmlBuilder:(r,e)=>{var t=Be(r.body,e.withPhantom(),!1);return hr(t)},mathmlBuilder:(r,e)=>{var t=ht(r.body,e);return new I("mphantom",t)}});x("\\hphantom","\\smash{\\phantom{#1}}");H({type:"vphantom",names:["\\vphantom"],numArgs:1,allowedInText:!0,handler:(r,e)=>{var t=r.parser,n=e[0];return{type:"vphantom",mode:t.mode,body:n}},htmlBuilder:(r,e)=>{var t=O(["katex-inner"],[ae(r.body,e.withPhantom())]),n=O(["katex-fix"],[]);return O(["mord","rlap"],[t,n],e)},mathmlBuilder:(r,e)=>{var t=ht(De(r.body),e),n=new I("mphantom",t),i=new I("mpadded",[n]);return i.setAttribute("width","0px"),i}});H({type:"raisebox",names:["\\raisebox"],numArgs:2,argTypes:["size","hbox"],allowedInText:!0,handler(r,e){var t=r.parser,n=te(e[0],"size").value,i=e[1];return{type:"raisebox",mode:t.mode,dy:n,body:i}},htmlBuilder(r,e){var t=ae(r.body,e),n=ke(r.dy,e);return le({positionType:"shift",positionData:-n,children:[{type:"elem",elem:t}]})},mathmlBuilder(r,e){var t=new I("mpadded",[ue(r.body,e)]),n=r.dy.number+r.dy.unit;return t.setAttribute("voffset",n),t}});var d4=(r,e)=>{var t=r.parser;return{type:"reflectbox",mode:t.mode,body:e[0]}};H({type:"reflectbox",names:["\\reflectbox"],numArgs:1,argTypes:["hbox"],allowedInText:!0,handler:d4,htmlBuilder(r,e){return O(["mord","reflectbox"],[ae(r.body,e)],e)},mathmlBuilder(r,e){return ue(r.body,e)}});H({type:"reflectbox",names:["\\mathreflectbox"],numArgs:1,argTypes:["math"],handler:d4});H({type:"internal",names:["\\relax"],numArgs:0,allowedInText:!0,allowedInArgument:!0,handler(r){var e=r.parser;return{type:"internal",mode:e.mode}}});H({type:"rule",names:["\\rule"],numArgs:2,numOptionalArgs:1,allowedInText:!0,allowedInMath:!0,argTypes:["size","size","size"],handler(r,e,t){var n=r.parser,i=t[0],s=te(e[0],"size"),o=te(e[1],"size");return{type:"rule",mode:n.mode,shift:i&&te(i,"size").value,width:s.value,height:o.value}},htmlBuilder(r,e){var t=O(["mord","katex-rule"],[],e),n=ke(r.width,e),i=ke(r.height,e),s=r.shift?ke(r.shift,e):0;return t.style.borderRightWidth=L(n),t.style.borderTopWidth=L(i),t.style.bottom=L(s),t.width=n,t.height=i+s,t.depth=-s,t.maxFontSize=i*1.125*e.sizeMultiplier,t},mathmlBuilder(r,e){var t=ke(r.width,e),n=ke(r.height,e),i=r.shift?ke(r.shift,e):0,s=e.color&&e.getColor()||"black",o=new I("mspace");o.setAttribute("mathbackground",s),o.setAttribute("width",L(t)),o.setAttribute("height",L(n));var a=new I("mpadded",[o]);return i>=0?a.setAttribute("height",L(i)):(a.setAttribute("height",L(i)),a.setAttribute("depth",L(-i))),a.setAttribute("voffset",L(i)),a}});function h4(r,e,t){for(var n=Be(r,e,!1),i=e.sizeMultiplier/t.sizeMultiplier,s=0;s<n.length;s++){var o=n[s].classes.indexOf("katex-sizing");o<0?Array.prototype.push.apply(n[s].classes,e.sizingClasses(t)):n[s].classes[o+1]==="reset-size"+e.size&&(n[s].classes[o+1]="reset-size"+t.size),n[s].height*=i,n[s].depth*=i}return hr(n)}var y1=["\\tiny","\\sixptsize","\\scriptsize","\\footnotesize","\\small","\\normalsize","\\large","\\Large","\\LARGE","\\huge","\\Huge"],$b=(r,e)=>{var t=e.havingSize(r.size);return h4(r.body,t,e)};H({type:"sizing",names:y1,numArgs:0,allowedInText:!0,handler:(r,e)=>{var t=r.breakOnTokenText,n=r.funcName,i=r.parser,s=i.parseExpression(!1,t);return{type:"sizing",mode:i.mode,size:y1.indexOf(n)+1,body:s}},htmlBuilder:$b,mathmlBuilder:(r,e)=>{var t=e.havingSize(r.size),n=ht(r.body,t),i=new I("mstyle",n);return i.setAttribute("mathsize",L(t.sizeMultiplier)),i}});H({type:"smash",names:["\\smash"],numArgs:1,numOptionalArgs:1,allowedInText:!0,handler:(r,e,t)=>{var n=r.parser,i=!1,s=!1,o=t[0]&&te(t[0],"ordgroup");if(o)for(var a,l=0;l<o.body.length;++l){var c=o.body[l];if(a=va(c).text,a==="t")i=!0;else if(a==="b")s=!0;else{i=!1,s=!1;break}}else i=!0,s=!0;var u=e[0];return{type:"smash",mode:n.mode,body:u,smashHeight:i,smashDepth:s}},htmlBuilder:(r,e)=>{var t=O([],[ae(r.body,e)]);if(!r.smashHeight&&!r.smashDepth)return t;if(r.smashHeight&&(t.height=0),r.smashDepth&&(t.depth=0),r.smashHeight&&r.smashDepth)return O(["mord","katex-smash"],[t],e);if(t.children)for(var n=0;n<t.children.length;n++)r.smashHeight&&(t.children[n].height=0),r.smashDepth&&(t.children[n].depth=0);var i=le({positionType:"firstBaseline",children:[{type:"elem",elem:t}]});return O(["mord"],[i],e)},mathmlBuilder:(r,e)=>{var t=new I("mpadded",[ue(r.body,e)]);return r.smashHeight&&t.setAttribute("height","0px"),r.smashDepth&&t.setAttribute("depth","0px"),t}});H({type:"sqrt",names:["\\sqrt"],numArgs:1,numOptionalArgs:1,handler(r,e,t){var n=r.parser,i=t[0],s=e[0];return{type:"sqrt",mode:n.mode,body:s,index:i}},htmlBuilder(r,e){var t=ae(r.body,e.havingCrampedStyle());t.height===0&&(t.height=e.fontMetrics().xHeight),t=Jn(t,e);var n=e.fontMetrics(),i=n.defaultRuleThickness,s=i;e.style.id<Y.TEXT.id&&(s=e.fontMetrics().xHeight);var o=i+s/4,a=t.height+t.depth+o+i,l=bb(a,e),c=l.span,u=l.ruleWidth,d=l.advanceWidth,h=c.height-u;h>t.height+t.depth+o&&(o=(o+h-t.height-t.depth)/2);var f=c.height-t.height-o-u;t.style.paddingLeft=L(d);var g=le({positionType:"firstBaseline",children:[{type:"elem",elem:t,wrapperClasses:["svg-align"]},{type:"kern",size:-(t.height+f)},{type:"elem",elem:c},{type:"kern",size:u}]});if(r.index){var y=e.havingStyle(Y.SCRIPTSCRIPT),b=ae(r.index,y,e),w=.6*(g.height-g.depth),C=le({positionType:"shift",positionData:-w,children:[{type:"elem",elem:b}]}),A=O(["katex-root"],[C]);return O(["mord","sqrt"],[A,g],e)}else return O(["mord","sqrt"],[g],e)},mathmlBuilder(r,e){var t=r.body,n=r.index;return n?new I("mroot",[ue(t,e),ue(n,e)]):new I("msqrt",[ue(t,e)])}});var Ic={display:Y.DISPLAY,text:Y.TEXT,script:Y.SCRIPT,scriptscript:Y.SCRIPTSCRIPT};function Hb(r){return r in Ic}H({type:"styling",names:["\\displaystyle","\\textstyle","\\scriptstyle","\\scriptscriptstyle"],numArgs:0,allowedInText:!0,primitive:!0,handler(r,e){var t=r.breakOnTokenText,n=r.funcName,i=r.parser,s=i.parseExpression(!0,t),o=n.slice(1,n.length-5);if(!Hb(o))throw new Error("Unknown style: "+o);return{type:"styling",mode:i.mode,style:o,body:s}},htmlBuilder(r,e){var t=Ic[r.style],n=e.havingStyle(t);return r.resetFont&&(n=n.withFont("")),h4(r.body,n,e)},mathmlBuilder(r,e){var t=Ic[r.style],n=e.havingStyle(t);r.resetFont&&(n=n.withFont(""));var i=ht(r.body,n),s=new I("mstyle",i),o={display:["0","true"],text:["0","false"],script:["1","false"],scriptscript:["2","false"]},a=o[r.style];return s.setAttribute("scriptlevel",a[0]),s.setAttribute("displaystyle",a[1]),s}});var Fb=function(e,t){var n=e.base;if(n)if(n.type==="op"){var i=n.limits&&(t.style.size===Y.DISPLAY.size||n.alwaysHandleSupSub);return i?c4:null}else if(n.type==="operatorname"){var s=n.alwaysHandleSupSub&&(t.style.size===Y.DISPLAY.size||n.limits);return s?u4:null}else{if(n.type==="accent")return ur(n.base)?U1:null;if(n.type==="horizBrace"){var o=!e.sub;return o===n.isOver?o4:null}else return null}else return null};an({type:"supsub",htmlBuilder(r,e){var t=Fb(r,e);if(t)return t(r,e);var n=r.base,i=r.sup,s=r.sub,o=ae(n,e),a,l,c=e.fontMetrics(),u=0,d=0,h=n&&ur(n);if(i){var f=e.havingStyle(e.style.sup());a=ae(i,f,e),h||(u=o.height-f.fontMetrics().supDrop*f.sizeMultiplier/e.sizeMultiplier)}if(s){var g=e.havingStyle(e.style.sub());l=ae(s,g,e),h||(d=o.depth+g.fontMetrics().subDrop*g.sizeMultiplier/e.sizeMultiplier)}var y;e.style===Y.DISPLAY?y=c.sup1:e.style.cramped?y=c.sup3:y=c.sup2;var b=e.sizeMultiplier,w=L(.5/c.ptPerEm/b),C=null;if(l){var A=r.base&&r.base.type==="op"&&r.base.name&&(r.base.name==="\\oiint"||r.base.name==="\\oiiint");if(o instanceof rt||A){var T;C=L(-((T=o.italic)!=null?T:0))}}var z;if(a&&l){u=Math.max(u,y,a.depth+.25*c.xHeight),d=Math.max(d,c.sub2);var q=c.defaultRuleThickness,V=4*q;if(u-a.depth-(l.height-d)<V){d=V-(u-a.depth)+l.height;var P=.8*c.xHeight-(u-a.depth);P>0&&(u+=P,d-=P)}var j=[{type:"elem",elem:l,shift:d,marginRight:w,marginLeft:C},{type:"elem",elem:a,shift:-u,marginRight:w}];z=le({positionType:"individualShift",children:j})}else if(l){d=Math.max(d,c.sub1,l.height-.8*c.xHeight);var W=[{type:"elem",elem:l,marginLeft:C,marginRight:w}];z=le({positionType:"shift",positionData:d,children:W})}else if(a)u=Math.max(u,y,a.depth+.25*c.xHeight),z=le({positionType:"shift",positionData:-u,children:[{type:"elem",elem:a,marginRight:w}]});else throw new Error("supsub must have either sup or sub.");var fe=Ec(o,"right")||"mord";return O([fe],[o,O(["msupsub"],[z])],e)},mathmlBuilder(r,e){var t=!1,n,i;r.base&&r.base.type==="horizBrace"&&(i=!!r.sup,i===r.base.isOver&&(t=!0,n=r.base.isOver)),r.base&&(r.base.type==="op"||r.base.type==="operatorname")&&(r.base.parentIsSupSub=!0);var s=[ue(r.base,e)];r.sub&&s.push(ue(r.sub,e)),r.sup&&s.push(ue(r.sup,e));var o;if(t)o=n?"mover":"munder";else if(r.sub)if(r.sup){var c=r.base;c&&c.type==="op"&&c.limits&&e.style===Y.DISPLAY||c&&c.type==="operatorname"&&c.alwaysHandleSupSub&&(e.style===Y.DISPLAY||c.limits)?o="munderover":o="msubsup"}else{var l=r.base;l&&l.type==="op"&&l.limits&&(e.style===Y.DISPLAY||l.alwaysHandleSupSub)||l&&l.type==="operatorname"&&l.alwaysHandleSupSub&&(l.limits||e.style===Y.DISPLAY)?o="munder":o="msub"}else{var a=r.base;a&&a.type==="op"&&a.limits&&(e.style===Y.DISPLAY||a.alwaysHandleSupSub)||a&&a.type==="operatorname"&&a.alwaysHandleSupSub&&(a.limits||e.style===Y.DISPLAY)?o="mover":o="msup"}return new I(o,s)}});an({type:"atom",htmlBuilder(r,e){return Fc(r.text,r.mode,e,["m"+r.family])},mathmlBuilder(r,e){var t=new I("mo",[bt(r.text,r.mode)]);if(r.family==="bin"){var n=Vc(r,e);n==="bold-italic"&&t.setAttribute("mathvariant",n)}else r.family==="punct"?t.setAttribute("separator","true"):(r.family==="open"||r.family==="close")&&t.setAttribute("stretchy","false");return t}});var f4={mi:"italic",mn:"normal",mtext:"normal"};an({type:"mathord",htmlBuilder(r,e){return ma(r,e)},mathmlBuilder(r,e){var t=new I("mi",[bt(r.text,r.mode,e)]),n=Vc(r,e)||"italic";return n!==f4[t.type]&&t.setAttribute("mathvariant",n),t}});an({type:"textord",htmlBuilder(r,e){return ma(r,e)},mathmlBuilder(r,e){var t=bt(r.text,r.mode,e),n=Vc(r,e)||"normal",i;return r.mode==="text"?i=new I("mtext",[t]):/[0-9]/.test(r.text)?i=new I("mn",[t]):r.text==="\\prime"?i=new I("mo",[t]):i=new I("mi",[t]),n!==f4[i.type]&&i.setAttribute("mathvariant",n),i}});var v1=new Map([["\\nobreak","nobreak"],["\\allowbreak","allowbreak"]]),b1=new Map([[" ",{}],["\\ ",{}],["~",{className:"nobreak"}],["\\space",{}],["\\nobreakspace",{className:"nobreak"}]]);an({type:"spacing",htmlBuilder(r,e){var t=b1.get(r.text),n=v1.get(r.text);if(t){var i=t.className||"";if(r.mode==="text"){var s=ma(r,e);return s.classes.push(i),s}else return O(["mspace",i],[Fc(r.text,r.mode,e)],e)}else{if(n)return O(["mspace",n],[],e);throw new D('Unknown type of space "'+r.text+'"')}},mathmlBuilder(r,e){var t;if(b1.has(r.text))t=new I("mtext",[new Ce(" ")]);else{if(v1.has(r.text))return new I("mspace");throw new D('Unknown type of space "'+r.text+'"')}return t}});var x1=()=>{var r=new I("mtd",[]);return r.setAttribute("width","50%"),r};an({type:"tag",mathmlBuilder(r,e){var t=new I("mtable",[new I("mtr",[x1(),new I("mtd",[Ir(r.body,e)]),x1(),new I("mtd",[Ir(r.tag,e)])])]);return t.setAttribute("width","100%"),t}});var w1={"\\text":void 0,"\\textrm":"textrm","\\textsf":"textsf","\\texttt":"texttt","\\textnormal":"textrm"},k1={"\\textbf":"textbf","\\textmd":"textmd"},qb={"\\textit":"textit","\\textup":"textup"},S1=(r,e)=>{var t=r.font;if(t){if(w1[t])return e.withTextFontFamily(w1[t]);if(k1[t])return e.withTextFontWeight(k1[t]);if(t==="\\emph")return e.fontShape==="textit"?e.withTextFontShape("textup"):e.withTextFontShape("textit")}else return e;return e.withTextFontShape(qb[t])};H({type:"text",names:["\\text","\\textrm","\\textsf","\\texttt","\\textnormal","\\textbf","\\textmd","\\textit","\\textup","\\emph"],numArgs:1,argTypes:["text"],allowedInArgument:!0,allowedInText:!0,handler(r,e){var t=r.parser,n=r.funcName,i=e[0];return{type:"text",mode:t.mode,body:De(i),font:n}},htmlBuilder(r,e){var t=S1(r,e),n=Be(r.body,t,!0);return O(["mord","text"],n,t)},mathmlBuilder(r,e){var t=S1(r,e);return Ir(r.body,t)}});H({type:"underline",names:["\\underline"],numArgs:1,allowedInText:!0,handler(r,e){var t=r.parser;return{type:"underline",mode:t.mode,body:e[0]}},htmlBuilder(r,e){var t=ae(r.body,e),n=Gn("underline-line",e),i=e.fontMetrics().defaultRuleThickness,s=le({positionType:"top",positionData:t.height,children:[{type:"kern",size:i},{type:"elem",elem:n},{type:"kern",size:3*i},{type:"elem",elem:t}]});return O(["mord","katex-underline"],[s],e)},mathmlBuilder(r,e){var t=new I("mo",[new Ce("‾")]);t.setAttribute("stretchy","true");var n=new I("munder",[ue(r.body,e),t]);return n.setAttribute("accentunder","true"),n}});H({type:"vcenter",names:["\\vcenter"],numArgs:1,argTypes:["original"],allowedInText:!1,handler(r,e){var t=r.parser;return{type:"vcenter",mode:t.mode,body:e[0]}},htmlBuilder(r,e){var t=ae(r.body,e),n=e.fontMetrics().axisHeight,i=.5*(t.height-n-(t.depth+n));return le({positionType:"shift",positionData:i,children:[{type:"elem",elem:t}]})},mathmlBuilder(r,e){var t=new I("mpadded",[ue(r.body,e)],["vcenter"]);return new I("mrow",[t])}});H({type:"verb",names:["\\verb"],numArgs:0,allowedInText:!0,handler(r,e,t){throw new D("\\verb ended by end of line instead of matching delimiter")},htmlBuilder(r,e){for(var t=M1(r),n=[],i=e.havingStyle(e.style.text()),s=0;s<t.length;s++){var o=t[s];o==="~"&&(o="\\textasciitilde"),n.push(et(o,"Typewriter-Regular",r.mode,i,["mord","texttt"]))}return O(["mord","text"].concat(i.sizingClasses(e)),L1(n),i)},mathmlBuilder(r,e){var t=new Ce(M1(r)),n=new I("mtext",[t]);return n.setAttribute("mathvariant","monospace"),n}});var M1=r=>r.body.replace(/ /g,r.star?"␣":" "),Er=H1,p4=`[ \r
	]`,jb="\\\\[a-zA-Z@]+",Vb="\\\\[^\uD800-\uDFFF]",Wb="("+jb+")"+p4+"*",Ub=`\\\\(
|[ \r	]+
?)[ \r	]*`,zc="[̀-ͯ]",Kb=new RegExp(zc+"+$"),Gb="("+p4+"+)|"+(Ub+"|")+"([!-\\[\\]-‧‪-퟿豈-￿]"+(zc+"*")+"|[\uD800-\uDBFF][\uDC00-\uDFFF]"+(zc+"*")+"|\\\\verb\\*([^]).*?\\4|\\\\verb([^*a-zA-Z]).*?\\5"+("|"+Wb)+("|"+Vb+")"),ha=class{constructor(e,t){this.input=void 0,this.settings=void 0,this.tokenRegex=void 0,this.catcodes=void 0,this.input=e,this.settings=t,this.tokenRegex=new RegExp(Gb,"g"),this.catcodes={"%":14,"~":13}}setCatcode(e,t){this.catcodes[e]=t}lex(){var e=this.input,t=this.tokenRegex.lastIndex;if(t===e.length)return new ut("EOF",new st(this,t,t));var n=this.tokenRegex.exec(e);if(n===null||n.index!==t)throw new D("Unexpected character: '"+e[t]+"'",new ut(e[t],new st(this,t,t+1)));var i=n[6]||n[3]||(n[2]?"\\ ":" ");if(this.catcodes[i]===14){var s=e.indexOf(`
`,this.tokenRegex.lastIndex);return s===-1?(this.tokenRegex.lastIndex=e.length,this.settings.reportNonstrict("commentAtEnd","% comment has no terminating newline; LaTeX would fail because of commenting the end of math mode (e.g. $)")):this.tokenRegex.lastIndex=s+1,this.lex()}return new ut(i,new st(this,t,this.tokenRegex.lastIndex))}},Lc=class{constructor(e,t){e===void 0&&(e={}),t===void 0&&(t={}),this.current=void 0,this.builtins=void 0,this.undefStack=void 0,this.current=t,this.builtins=e,this.undefStack=[]}beginGroup(){this.undefStack.push({})}endGroup(){if(this.undefStack.length===0)throw new D("Unbalanced namespace destruction: attempt to pop global namespace; please report this as a bug");var e=this.undefStack.pop();for(var t of Object.keys(e))e[t]===void 0?delete this.current[t]:this.current[t]=e[t]}endGroups(){for(;this.undefStack.length>0;)this.endGroup()}has(e){return Object.prototype.hasOwnProperty.call(this.current,e)||Object.prototype.hasOwnProperty.call(this.builtins,e)}get(e){return Object.prototype.hasOwnProperty.call(this.current,e)?this.current[e]:Object.prototype.hasOwnProperty.call(this.builtins,e)?this.builtins[e]:void 0}set(e,t,n){if(n===void 0&&(n=!1),n){for(var i=0;i<this.undefStack.length;i++)delete this.undefStack[i][e];this.undefStack.length>0&&(this.undefStack[this.undefStack.length-1][e]=t)}else{var s=this.undefStack[this.undefStack.length-1];s&&!Object.prototype.hasOwnProperty.call(s,e)&&(s[e]=Object.prototype.hasOwnProperty.call(this.current,e)?this.current[e]:void 0)}t==null?delete this.current[e]:this.current[e]=t}},Jb=n4;x("\\noexpand",function(r){var e=r.popToken();return r.isExpandable(e.text)&&(e.noexpand=!0,e.treatAsRelax=!0),{tokens:[e],numArgs:0}});x("\\expandafter",function(r){var e=r.popToken();return r.expandOnce(!0),{tokens:[e],numArgs:0}});x("\\@firstoftwo",function(r){var e=r.consumeArgs(2);return{tokens:e[0],numArgs:0}});x("\\@secondoftwo",function(r){var e=r.consumeArgs(2);return{tokens:e[1],numArgs:0}});x("\\@ifnextchar",function(r){var e=r.consumeArgs(3);r.consumeSpaces();var t=r.future();return e[0].length===1&&e[0][0].text===t.text?{tokens:e[1],numArgs:0}:{tokens:e[2],numArgs:0}});x("\\@ifstar","\\@ifnextchar *{\\@firstoftwo{#1}}");x("\\TextOrMath",function(r){var e=r.consumeArgs(2);return r.mode==="text"?{tokens:e[0],numArgs:0}:{tokens:e[1],numArgs:0}});var C1={0:0,1:1,2:2,3:3,4:4,5:5,6:6,7:7,8:8,9:9,a:10,A:10,b:11,B:11,c:12,C:12,d:13,D:13,e:14,E:14,f:15,F:15};x("\\char",function(r){var e=r.popToken(),t,n=0;if(e.text==="'")t=8,e=r.popToken();else if(e.text==='"')t=16,e=r.popToken();else if(e.text==="`")if(e=r.popToken(),e.text[0]==="\\")n=e.text.charCodeAt(1);else{if(e.text==="EOF")throw new D("\\char` missing argument");n=e.text.charCodeAt(0)}else t=10;if(t){if(n=C1[e.text],n==null||n>=t)throw new D("Invalid base-"+t+" digit "+e.text);for(var i;(i=C1[r.future().text])!=null&&i<t;)n*=t,n+=i,r.popToken()}return"\\@char{"+n+"}"});var Jc=(r,e,t,n)=>{var i=r.consumeArg().tokens;if(i.length!==1)throw new D("\\newcommand's first argument must be a macro name");var s=i[0].text,o=r.isDefined(s);if(o&&!e)throw new D("\\newcommand{"+s+"} attempting to redefine "+(s+"; use \\renewcommand"));if(!o&&!t)throw new D("\\renewcommand{"+s+"} when command "+s+" does not yet exist; use \\newcommand");var a=0;if(i=r.consumeArg().tokens,i.length===1&&i[0].text==="["){for(var l="",c=r.expandNextToken();c.text!=="]"&&c.text!=="EOF";)l+=c.text,c=r.expandNextToken();if(!l.match(/^\s*[0-9]+\s*$/))throw new D("Invalid number of arguments: "+l);a=parseInt(l),i=r.consumeArg().tokens}return o&&n||r.macros.set(s,{tokens:i,numArgs:a}),""};x("\\newcommand",r=>Jc(r,!1,!0,!1));x("\\renewcommand",r=>Jc(r,!0,!1,!1));x("\\providecommand",r=>Jc(r,!0,!0,!0));x("\\message",r=>{var e=r.consumeArgs(1)[0];return console.log(e.reverse().map(t=>t.text).join("")),""});x("\\errmessage",r=>{var e=r.consumeArgs(1)[0];return console.error(e.reverse().map(t=>t.text).join("")),""});x("\\show",r=>{var e=r.popToken(),t=e.text;return console.log(e,r.macros.get(t),Er[t],ve.math[t],ve.text[t]),""});x("\\bgroup","{");x("\\egroup","}");x("~","\\nobreakspace");x("\\lq","`");x("\\rq","'");x("\\aa","\\r a");x("\\AA","\\r A");x("\\textcopyright","\\html@mathml{\\textcircled{c}}{\\char`©}");x("\\copyright","\\TextOrMath{\\textcopyright}{\\text{\\textcopyright}}");x("\\textregistered","\\html@mathml{\\textcircled{\\scriptsize R}}{\\char`®}");x("ℬ","\\mathscr{B}");x("ℰ","\\mathscr{E}");x("ℱ","\\mathscr{F}");x("ℋ","\\mathscr{H}");x("ℐ","\\mathscr{I}");x("ℒ","\\mathscr{L}");x("ℳ","\\mathscr{M}");x("ℛ","\\mathscr{R}");x("ℭ","\\mathfrak{C}");x("ℌ","\\mathfrak{H}");x("ℨ","\\mathfrak{Z}");x("\\Bbbk","\\Bbb{k}");x("\\llap","\\mathllap{\\textrm{#1}}");x("\\rlap","\\mathrlap{\\textrm{#1}}");x("\\clap","\\mathclap{\\textrm{#1}}");x("\\mathstrut","\\vphantom{(}");x("\\underbar","\\underline{\\text{#1}}");x("\\not",'\\html@mathml{\\mathrel{\\mathrlap\\@not}\\nobreak}{\\char"338}');x("\\neq","\\html@mathml{\\mathrel{\\not=}}{\\mathrel{\\char`≠}}");x("\\ne","\\neq");x("≠","\\neq");x("\\notin","\\html@mathml{\\mathrel{{\\in}\\mathllap{/\\mskip1mu}}}{\\mathrel{\\char`∉}}");x("∉","\\notin");x("≘","\\html@mathml{\\mathrel{=\\kern{-1em}\\raisebox{0.4em}{$\\scriptsize\\frown$}}}{\\mathrel{\\char`≘}}");x("≙","\\html@mathml{\\stackrel{\\tiny\\wedge}{=}}{\\mathrel{\\char`≘}}");x("≚","\\html@mathml{\\stackrel{\\tiny\\vee}{=}}{\\mathrel{\\char`≚}}");x("≛","\\html@mathml{\\stackrel{\\scriptsize\\star}{=}}{\\mathrel{\\char`≛}}");x("≝","\\html@mathml{\\stackrel{\\tiny\\mathrm{def}}{=}}{\\mathrel{\\char`≝}}");x("≞","\\html@mathml{\\stackrel{\\tiny\\mathrm{m}}{=}}{\\mathrel{\\char`≞}}");x("≟","\\html@mathml{\\stackrel{\\tiny?}{=}}{\\mathrel{\\char`≟}}");x("⟂","\\perp");x("‼","\\mathclose{!\\mkern-0.8mu!}");x("∌","\\notni");x("⌜","\\ulcorner");x("⌝","\\urcorner");x("⌞","\\llcorner");x("⌟","\\lrcorner");x("©","\\copyright");x("®","\\textregistered");x("\\ulcorner",'\\html@mathml{\\@ulcorner}{\\mathop{\\char"231c}}');x("\\urcorner",'\\html@mathml{\\@urcorner}{\\mathop{\\char"231d}}');x("\\llcorner",'\\html@mathml{\\@llcorner}{\\mathop{\\char"231e}}');x("\\lrcorner",'\\html@mathml{\\@lrcorner}{\\mathop{\\char"231f}}');x("\\vdots","{\\varvdots\\rule{0pt}{15pt}}");x("⋮","\\vdots");x("\\varGamma","\\mathit{\\Gamma}");x("\\varDelta","\\mathit{\\Delta}");x("\\varTheta","\\mathit{\\Theta}");x("\\varLambda","\\mathit{\\Lambda}");x("\\varXi","\\mathit{\\Xi}");x("\\varPi","\\mathit{\\Pi}");x("\\varSigma","\\mathit{\\Sigma}");x("\\varUpsilon","\\mathit{\\Upsilon}");x("\\varPhi","\\mathit{\\Phi}");x("\\varPsi","\\mathit{\\Psi}");x("\\varOmega","\\mathit{\\Omega}");x("\\substack","\\begin{subarray}{c}#1\\end{subarray}");x("\\colon","\\nobreak\\mskip2mu\\mathpunct{}\\mathchoice{\\mkern-3mu}{\\mkern-3mu}{}{}{:}\\mskip6mu\\relax");x("\\boxed","\\fbox{$\\displaystyle{#1}$}");x("\\iff","\\DOTSB\\;\\Longleftrightarrow\\;");x("\\implies","\\DOTSB\\;\\Longrightarrow\\;");x("\\impliedby","\\DOTSB\\;\\Longleftarrow\\;");x("\\dddot","{\\overset{\\raisebox{-0.1ex}{\\normalsize ...}}{#1}}");x("\\ddddot","{\\overset{\\raisebox{-0.1ex}{\\normalsize ....}}{#1}}");var A1={",":"\\dotsc","\\not":"\\dotsb","+":"\\dotsb","=":"\\dotsb","<":"\\dotsb",">":"\\dotsb","-":"\\dotsb","*":"\\dotsb",":":"\\dotsb","\\DOTSB":"\\dotsb","\\coprod":"\\dotsb","\\bigvee":"\\dotsb","\\bigwedge":"\\dotsb","\\biguplus":"\\dotsb","\\bigcap":"\\dotsb","\\bigcup":"\\dotsb","\\prod":"\\dotsb","\\sum":"\\dotsb","\\bigotimes":"\\dotsb","\\bigoplus":"\\dotsb","\\bigodot":"\\dotsb","\\bigsqcup":"\\dotsb","\\And":"\\dotsb","\\longrightarrow":"\\dotsb","\\Longrightarrow":"\\dotsb","\\longleftarrow":"\\dotsb","\\Longleftarrow":"\\dotsb","\\longleftrightarrow":"\\dotsb","\\Longleftrightarrow":"\\dotsb","\\mapsto":"\\dotsb","\\longmapsto":"\\dotsb","\\hookrightarrow":"\\dotsb","\\doteq":"\\dotsb","\\mathbin":"\\dotsb","\\mathrel":"\\dotsb","\\relbar":"\\dotsb","\\Relbar":"\\dotsb","\\xrightarrow":"\\dotsb","\\xleftarrow":"\\dotsb","\\DOTSI":"\\dotsi","\\int":"\\dotsi","\\oint":"\\dotsi","\\iint":"\\dotsi","\\iiint":"\\dotsi","\\iiiint":"\\dotsi","\\idotsint":"\\dotsi","\\DOTSX":"\\dotsx"},Xb=new Set(["bin","rel"]);x("\\dots",function(r){var e="\\dotso",t=r.expandAfterFuture().text;return t in A1?e=A1[t]:(t.slice(0,4)==="\\not"||t in ve.math&&Xb.has(ve.math[t].group))&&(e="\\dotsb"),e});var Xc={")":!0,"]":!0,"\\rbrack":!0,"\\}":!0,"\\rbrace":!0,"\\rangle":!0,"\\rceil":!0,"\\rfloor":!0,"\\rgroup":!0,"\\rmoustache":!0,"\\right":!0,"\\bigr":!0,"\\biggr":!0,"\\Bigr":!0,"\\Biggr":!0,$:!0,";":!0,".":!0,",":!0};x("\\dotso",function(r){var e=r.future().text;return e in Xc?"\\ldots\\,":"\\ldots"});x("\\dotsc",function(r){var e=r.future().text;return e in Xc&&e!==","?"\\ldots\\,":"\\ldots"});x("\\cdots",function(r){var e=r.future().text;return e in Xc?"\\@cdots\\,":"\\@cdots"});x("\\dotsb","\\cdots");x("\\dotsm","\\cdots");x("\\dotsi","\\!\\cdots");x("\\dotsx","\\ldots\\,");x("\\DOTSI","\\relax");x("\\DOTSB","\\relax");x("\\DOTSX","\\relax");x("\\tmspace","\\TextOrMath{\\kern#1#3}{\\mskip#1#2}\\relax");x("\\,","\\tmspace+{3mu}{.1667em}");x("\\thinspace","\\,");x("\\>","\\mskip{4mu}");x("\\:","\\tmspace+{4mu}{.2222em}");x("\\medspace","\\:");x("\\;","\\tmspace+{5mu}{.2777em}");x("\\thickspace","\\;");x("\\!","\\tmspace-{3mu}{.1667em}");x("\\negthinspace","\\!");x("\\negmedspace","\\tmspace-{4mu}{.2222em}");x("\\negthickspace","\\tmspace-{5mu}{.277em}");x("\\enspace","\\kern.5em ");x("\\enskip","\\hskip.5em\\relax");x("\\quad","\\hskip1em\\relax");x("\\qquad","\\hskip2em\\relax");x("\\tag","\\@ifstar\\tag@literal\\tag@paren");x("\\tag@paren","\\tag@literal{({#1})}");x("\\tag@literal",r=>{if(r.macros.get("\\df@tag"))throw new D("Multiple \\tag");return"\\gdef\\df@tag{\\text{#1}}"});x("\\bmod","\\mathchoice{\\mskip1mu}{\\mskip1mu}{\\mskip5mu}{\\mskip5mu}\\mathbin{\\rm mod}\\mathchoice{\\mskip1mu}{\\mskip1mu}{\\mskip5mu}{\\mskip5mu}");x("\\pod","\\allowbreak\\mathchoice{\\mkern18mu}{\\mkern8mu}{\\mkern8mu}{\\mkern8mu}(#1)");x("\\pmod","\\pod{{\\rm mod}\\mkern6mu#1}");x("\\mod","\\allowbreak\\mathchoice{\\mkern18mu}{\\mkern12mu}{\\mkern12mu}{\\mkern12mu}{\\rm mod}\\,\\,#1");x("\\newline","\\\\\\relax");x("\\TeX","\\textrm{\\html@mathml{T\\kern-.1667em\\raisebox{-.5ex}{E}\\kern-.125emX}{TeX}}");var m4=L(qt["Main-Regular"][84][1]-.7*qt["Main-Regular"][65][1]);x("\\LaTeX","\\textrm{\\html@mathml{"+("L\\kern-.36em\\raisebox{"+m4+"}{\\scriptstyle A}")+"\\kern-.15em\\TeX}{LaTeX}}");x("\\KaTeX","\\textrm{\\html@mathml{"+("K\\kern-.17em\\raisebox{"+m4+"}{\\scriptstyle A}")+"\\kern-.15em\\TeX}{KaTeX}}");x("\\hspace","\\@ifstar\\@hspacer\\@hspace");x("\\@hspace","\\hskip #1\\relax");x("\\@hspacer","\\rule{0pt}{0pt}\\hskip #1\\relax");x("\\ordinarycolon",":");x("\\vcentcolon","\\mathrel{\\mathop\\ordinarycolon}");x("\\dblcolon",'\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-.9mu}\\vcentcolon}}{\\mathop{\\char"2237}}');x("\\coloneqq",'\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}=}}{\\mathop{\\char"2254}}');x("\\Coloneqq",'\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}=}}{\\mathop{\\char"2237\\char"3d}}');x("\\coloneq",'\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}\\mathrel{-}}}{\\mathop{\\char"3a\\char"2212}}');x("\\Coloneq",'\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}\\mathrel{-}}}{\\mathop{\\char"2237\\char"2212}}');x("\\eqqcolon",'\\html@mathml{\\mathrel{=\\mathrel{\\mkern-1.2mu}\\vcentcolon}}{\\mathop{\\char"2255}}');x("\\Eqqcolon",'\\html@mathml{\\mathrel{=\\mathrel{\\mkern-1.2mu}\\dblcolon}}{\\mathop{\\char"3d\\char"2237}}');x("\\eqcolon",'\\html@mathml{\\mathrel{\\mathrel{-}\\mathrel{\\mkern-1.2mu}\\vcentcolon}}{\\mathop{\\char"2239}}');x("\\Eqcolon",'\\html@mathml{\\mathrel{\\mathrel{-}\\mathrel{\\mkern-1.2mu}\\dblcolon}}{\\mathop{\\char"2212\\char"2237}}');x("\\colonapprox",'\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}\\approx}}{\\mathop{\\char"3a\\char"2248}}');x("\\Colonapprox",'\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}\\approx}}{\\mathop{\\char"2237\\char"2248}}');x("\\colonsim",'\\html@mathml{\\mathrel{\\vcentcolon\\mathrel{\\mkern-1.2mu}\\sim}}{\\mathop{\\char"3a\\char"223c}}');x("\\Colonsim",'\\html@mathml{\\mathrel{\\dblcolon\\mathrel{\\mkern-1.2mu}\\sim}}{\\mathop{\\char"2237\\char"223c}}');x("∷","\\dblcolon");x("∹","\\eqcolon");x("≔","\\coloneqq");x("≕","\\eqqcolon");x("⩴","\\Coloneqq");x("\\ratio","\\vcentcolon");x("\\coloncolon","\\dblcolon");x("\\colonequals","\\coloneqq");x("\\coloncolonequals","\\Coloneqq");x("\\equalscolon","\\eqqcolon");x("\\equalscoloncolon","\\Eqqcolon");x("\\colonminus","\\coloneq");x("\\coloncolonminus","\\Coloneq");x("\\minuscolon","\\eqcolon");x("\\minuscoloncolon","\\Eqcolon");x("\\coloncolonapprox","\\Colonapprox");x("\\coloncolonsim","\\Colonsim");x("\\simcolon","\\mathrel{\\sim\\mathrel{\\mkern-1.2mu}\\vcentcolon}");x("\\simcoloncolon","\\mathrel{\\sim\\mathrel{\\mkern-1.2mu}\\dblcolon}");x("\\approxcolon","\\mathrel{\\approx\\mathrel{\\mkern-1.2mu}\\vcentcolon}");x("\\approxcoloncolon","\\mathrel{\\approx\\mathrel{\\mkern-1.2mu}\\dblcolon}");x("\\notni","\\html@mathml{\\not\\ni}{\\mathrel{\\char`∌}}");x("\\limsup","\\DOTSB\\operatorname*{lim\\,sup}");x("\\liminf","\\DOTSB\\operatorname*{lim\\,inf}");x("\\injlim","\\DOTSB\\operatorname*{inj\\,lim}");x("\\projlim","\\DOTSB\\operatorname*{proj\\,lim}");x("\\varlimsup","\\DOTSB\\operatorname*{\\overline{lim}}");x("\\varliminf","\\DOTSB\\operatorname*{\\underline{lim}}");x("\\varinjlim","\\DOTSB\\operatorname*{\\underrightarrow{lim}}");x("\\varprojlim","\\DOTSB\\operatorname*{\\underleftarrow{lim}}");x("\\gvertneqq","\\html@mathml{\\@gvertneqq}{≩}");x("\\lvertneqq","\\html@mathml{\\@lvertneqq}{≨}");x("\\ngeqq","\\html@mathml{\\@ngeqq}{≱}");x("\\ngeqslant","\\html@mathml{\\@ngeqslant}{≱}");x("\\nleqq","\\html@mathml{\\@nleqq}{≰}");x("\\nleqslant","\\html@mathml{\\@nleqslant}{≰}");x("\\nshortmid","\\html@mathml{\\@nshortmid}{∤}");x("\\nshortparallel","\\html@mathml{\\@nshortparallel}{∦}");x("\\nsubseteqq","\\html@mathml{\\@nsubseteqq}{⊈}");x("\\nsupseteqq","\\html@mathml{\\@nsupseteqq}{⊉}");x("\\varsubsetneq","\\html@mathml{\\@varsubsetneq}{⊊}");x("\\varsubsetneqq","\\html@mathml{\\@varsubsetneqq}{⫋}");x("\\varsupsetneq","\\html@mathml{\\@varsupsetneq}{⊋}");x("\\varsupsetneqq","\\html@mathml{\\@varsupsetneqq}{⫌}");x("\\imath","\\html@mathml{\\@imath}{ı}");x("\\jmath","\\html@mathml{\\@jmath}{ȷ}");x("\\llbracket","\\html@mathml{\\mathopen{[\\mkern-3.2mu[}}{\\mathopen{\\char`⟦}}");x("\\rrbracket","\\html@mathml{\\mathclose{]\\mkern-3.2mu]}}{\\mathclose{\\char`⟧}}");x("⟦","\\llbracket");x("⟧","\\rrbracket");x("\\lBrace","\\html@mathml{\\mathopen{\\{\\mkern-3.2mu[}}{\\mathopen{\\char`⦃}}");x("\\rBrace","\\html@mathml{\\mathclose{]\\mkern-3.2mu\\}}}{\\mathclose{\\char`⦄}}");x("↤","\\mapsfrom");x("\\mapsfrom","\\html@mathml{\\mathrel{\\mathreflectbox{\\mapsto}}}{\\mathrel{\\char`↤}}");x("⦃","\\lBrace");x("⦄","\\rBrace");x("\\minuso","\\mathbin{\\html@mathml{{\\mathrlap{\\mathchoice{\\kern{0.145em}}{\\kern{0.145em}}{\\kern{0.1015em}}{\\kern{0.0725em}}\\circ}{-}}}{\\char`⦵}}");x("⦵","\\minuso");x("\\darr","\\downarrow");x("\\dArr","\\Downarrow");x("\\Darr","\\Downarrow");x("\\lang","\\langle");x("\\rang","\\rangle");x("\\uarr","\\uparrow");x("\\uArr","\\Uparrow");x("\\Uarr","\\Uparrow");x("\\N","\\mathbb{N}");x("\\R","\\mathbb{R}");x("\\Z","\\mathbb{Z}");x("\\alef","\\aleph");x("\\alefsym","\\aleph");x("\\Alpha","\\mathrm{A}");x("\\Beta","\\mathrm{B}");x("\\bull","\\bullet");x("\\Chi","\\mathrm{X}");x("\\clubs","\\clubsuit");x("\\cnums","\\mathbb{C}");x("\\Complex","\\mathbb{C}");x("\\Dagger","\\ddagger");x("\\diamonds","\\diamondsuit");x("\\empty","\\emptyset");x("\\Epsilon","\\mathrm{E}");x("\\Eta","\\mathrm{H}");x("\\exist","\\exists");x("\\harr","\\leftrightarrow");x("\\hArr","\\Leftrightarrow");x("\\Harr","\\Leftrightarrow");x("\\hearts","\\heartsuit");x("\\image","\\Im");x("\\infin","\\infty");x("\\Iota","\\mathrm{I}");x("\\isin","\\in");x("\\Kappa","\\mathrm{K}");x("\\larr","\\leftarrow");x("\\lArr","\\Leftarrow");x("\\Larr","\\Leftarrow");x("\\lrarr","\\leftrightarrow");x("\\lrArr","\\Leftrightarrow");x("\\Lrarr","\\Leftrightarrow");x("\\Mu","\\mathrm{M}");x("\\natnums","\\mathbb{N}");x("\\Nu","\\mathrm{N}");x("\\Omicron","\\mathrm{O}");x("\\plusmn","\\pm");x("\\rarr","\\rightarrow");x("\\rArr","\\Rightarrow");x("\\Rarr","\\Rightarrow");x("\\real","\\Re");x("\\reals","\\mathbb{R}");x("\\Reals","\\mathbb{R}");x("\\Rho","\\mathrm{P}");x("\\sdot","\\cdot");x("\\sect","\\S");x("\\spades","\\spadesuit");x("\\sub","\\subset");x("\\sube","\\subseteq");x("\\supe","\\supseteq");x("\\Tau","\\mathrm{T}");x("\\thetasym","\\vartheta");x("\\weierp","\\wp");x("\\Zeta","\\mathrm{Z}");x("\\argmin","\\DOTSB\\operatorname*{arg\\,min}");x("\\argmax","\\DOTSB\\operatorname*{arg\\,max}");x("\\plim","\\DOTSB\\mathop{\\operatorname{plim}}\\limits");x("\\bra","\\mathinner{\\langle{#1}|}");x("\\ket","\\mathinner{|{#1}\\rangle}");x("\\braket","\\mathinner{\\langle{#1}\\rangle}");x("\\Bra","\\left\\langle#1\\right|");x("\\Ket","\\left|#1\\right\\rangle");var g4=r=>e=>{var t=e.consumeArg().tokens,n=e.consumeArg().tokens,i=e.consumeArg().tokens,s=e.consumeArg().tokens,o=e.macros.get("|"),a=e.macros.get("\\|");e.macros.beginGroup();var l=d=>h=>{r&&(h.macros.set("|",o),i.length&&h.macros.set("\\|",a));var f=d;if(!d&&i.length){var g=h.future();g.text==="|"&&(h.popToken(),f=!0)}return{tokens:f?i:n,numArgs:0}};e.macros.set("|",l(!1)),i.length&&e.macros.set("\\|",l(!0));var c=e.consumeArg().tokens,u=e.expandTokens([...s,...c,...t]);return e.macros.endGroup(),{tokens:u.reverse(),numArgs:0}};x("\\bra@ket",g4(!1));x("\\bra@set",g4(!0));x("\\Braket","\\bra@ket{\\left\\langle}{\\,\\middle\\vert\\,}{\\,\\middle\\vert\\,}{\\right\\rangle}");x("\\Set","\\bra@set{\\left\\{\\:}{\\;\\middle\\vert\\;}{\\;\\middle\\Vert\\;}{\\:\\right\\}}");x("\\set","\\bra@set{\\{\\,}{\\mid}{}{\\,\\}}");x("\\angln","{\\angl n}");x("\\blue","\\textcolor{##6495ed}{#1}");x("\\orange","\\textcolor{##ffa500}{#1}");x("\\pink","\\textcolor{##ff00af}{#1}");x("\\red","\\textcolor{##df0030}{#1}");x("\\green","\\textcolor{##28ae7b}{#1}");x("\\gray","\\textcolor{gray}{#1}");x("\\purple","\\textcolor{##9d38bd}{#1}");x("\\blueA","\\textcolor{##ccfaff}{#1}");x("\\blueB","\\textcolor{##80f6ff}{#1}");x("\\blueC","\\textcolor{##63d9ea}{#1}");x("\\blueD","\\textcolor{##11accd}{#1}");x("\\blueE","\\textcolor{##0c7f99}{#1}");x("\\tealA","\\textcolor{##94fff5}{#1}");x("\\tealB","\\textcolor{##26edd5}{#1}");x("\\tealC","\\textcolor{##01d1c1}{#1}");x("\\tealD","\\textcolor{##01a995}{#1}");x("\\tealE","\\textcolor{##208170}{#1}");x("\\greenA","\\textcolor{##b6ffb0}{#1}");x("\\greenB","\\textcolor{##8af281}{#1}");x("\\greenC","\\textcolor{##74cf70}{#1}");x("\\greenD","\\textcolor{##1fab54}{#1}");x("\\greenE","\\textcolor{##0d923f}{#1}");x("\\goldA","\\textcolor{##ffd0a9}{#1}");x("\\goldB","\\textcolor{##ffbb71}{#1}");x("\\goldC","\\textcolor{##ff9c39}{#1}");x("\\goldD","\\textcolor{##e07d10}{#1}");x("\\goldE","\\textcolor{##a75a05}{#1}");x("\\redA","\\textcolor{##fca9a9}{#1}");x("\\redB","\\textcolor{##ff8482}{#1}");x("\\redC","\\textcolor{##f9685d}{#1}");x("\\redD","\\textcolor{##e84d39}{#1}");x("\\redE","\\textcolor{##bc2612}{#1}");x("\\maroonA","\\textcolor{##ffbde0}{#1}");x("\\maroonB","\\textcolor{##ff92c6}{#1}");x("\\maroonC","\\textcolor{##ed5fa6}{#1}");x("\\maroonD","\\textcolor{##ca337c}{#1}");x("\\maroonE","\\textcolor{##9e034e}{#1}");x("\\purpleA","\\textcolor{##ddd7ff}{#1}");x("\\purpleB","\\textcolor{##c6b9fc}{#1}");x("\\purpleC","\\textcolor{##aa87ff}{#1}");x("\\purpleD","\\textcolor{##7854ab}{#1}");x("\\purpleE","\\textcolor{##543b78}{#1}");x("\\mintA","\\textcolor{##f5f9e8}{#1}");x("\\mintB","\\textcolor{##edf2df}{#1}");x("\\mintC","\\textcolor{##e0e5cc}{#1}");x("\\grayA","\\textcolor{##f6f7f7}{#1}");x("\\grayB","\\textcolor{##f0f1f2}{#1}");x("\\grayC","\\textcolor{##e3e5e6}{#1}");x("\\grayD","\\textcolor{##d6d8da}{#1}");x("\\grayE","\\textcolor{##babec2}{#1}");x("\\grayF","\\textcolor{##888d93}{#1}");x("\\grayG","\\textcolor{##626569}{#1}");x("\\grayH","\\textcolor{##3b3e40}{#1}");x("\\grayI","\\textcolor{##21242c}{#1}");x("\\kaBlue","\\textcolor{##314453}{#1}");x("\\kaGreen","\\textcolor{##71B307}{#1}");var y4={"^":!0,_:!0,"\\limits":!0,"\\nolimits":!0},Bc=class{constructor(e,t,n){this.settings=void 0,this.expansionCount=void 0,this.lexer=void 0,this.macros=void 0,this.stack=void 0,this.mode=void 0,this.settings=t,this.expansionCount=0,this.feed(e),this.macros=new Lc(Jb,t.macros),this.mode=n,this.stack=[]}feed(e){this.lexer=new ha(e,this.settings)}switchMode(e){this.mode=e}beginGroup(){this.macros.beginGroup()}endGroup(){this.macros.endGroup()}endGroups(){this.macros.endGroups()}future(){return this.stack.length===0&&this.pushToken(this.lexer.lex()),this.stack[this.stack.length-1]}popToken(){return this.future(),this.stack.pop()}pushToken(e){this.stack.push(e)}pushTokens(e){this.stack.push(...e)}scanArgument(e){var t,n,i;if(e){if(this.consumeSpaces(),this.future().text!=="[")return null;t=this.popToken();var s=this.consumeArg(["]"]);i=s.tokens,n=s.end}else{var o=this.consumeArg();i=o.tokens,t=o.start,n=o.end}return this.pushToken(new ut("EOF",n.loc)),this.pushTokens(i),new ut("",st.range(t,n))}consumeSpaces(){for(;;){var e=this.future();if(e.text===" ")this.stack.pop();else break}}consumeArg(e){var t=[],n=e&&e.length>0;n||this.consumeSpaces();var i=this.future(),s,o=0,a=0;do{if(s=this.popToken(),t.push(s),s.text==="{")++o;else if(s.text==="}"){if(--o,o===-1)throw new D("Extra }",s)}else if(s.text==="EOF")throw new D("Unexpected end of input in a macro argument, expected '"+(e&&n?e[a]:"}")+"'",s);if(e&&n)if((o===0||o===1&&e[a]==="{")&&s.text===e[a]){if(++a,a===e.length){t.splice(-a,a);break}}else a=0}while(o!==0||n);return i.text==="{"&&t[t.length-1].text==="}"&&(t.pop(),t.shift()),t.reverse(),{tokens:t,start:i,end:s}}consumeArgs(e,t){if(t){if(t.length!==e+1)throw new D("The length of delimiters doesn't match the number of args!");for(var n=t[0],i=0;i<n.length;i++){var s=this.popToken();if(n[i]!==s.text)throw new D("Use of the macro doesn't match its definition",s)}}for(var o=[],a=0;a<e;a++)o.push(this.consumeArg(t&&t[a+1]).tokens);return o}countExpansion(e){if(this.expansionCount+=e,this.expansionCount>this.settings.maxExpand)throw new D("Too many expansions: infinite loop or need to increase maxExpand setting")}expandOnce(e){var t=this.popToken(),n=t.text,i=t.noexpand?null:this._getExpansion(n);if(i==null||e&&i.unexpandable){if(e&&i==null&&n[0]==="\\"&&!this.isDefined(n))throw new D("Undefined control sequence: "+n);return this.pushToken(t),!1}this.countExpansion(1);var s=i.tokens,o=this.consumeArgs(i.numArgs,i.delimiters);if(i.numArgs){s=s.slice();for(var a=s.length-1;a>=0;--a){var l=s[a];if(l.text==="#"){if(a===0)throw new D("Incomplete placeholder at end of macro body",l);if(l=s[--a],l.text==="#")s.splice(a+1,1);else if(/^[1-9]$/.test(l.text))s.splice(a,2,...o[+l.text-1]);else throw new D("Not a valid argument number",l)}}}return this.pushTokens(s),s.length}expandAfterFuture(){return this.expandOnce(),this.future()}expandNextToken(){for(;;)if(this.expandOnce()===!1){var e=this.stack.pop();return e.treatAsRelax&&(e.text="\\relax"),e}}expandMacro(e){return this.macros.has(e)?this.expandTokens([new ut(e)]):void 0}expandTokens(e){var t=[],n=this.stack.length;for(this.pushTokens(e);this.stack.length>n;)if(this.expandOnce(!0)===!1){var i=this.stack.pop();i.treatAsRelax&&(i.noexpand=!1,i.treatAsRelax=!1),t.push(i)}return this.countExpansion(t.length),t}expandMacroAsText(e){var t=this.expandMacro(e);return t&&t.map(n=>n.text).join("")}_getExpansion(e){var t=this.macros.get(e);if(t==null)return t;if(e.length===1){var n=this.lexer.catcodes[e];if(n!=null&&n!==13)return}var i=typeof t=="function"?t(this):t;if(typeof i=="string"){var s=0;if(i.includes("#"))for(var o=i.replace(/##/g,"");o.includes("#"+(s+1));)++s;for(var a=new ha(i,this.settings),l=[],c=a.lex();c.text!=="EOF";)l.push(c),c=a.lex();l.reverse();var u={tokens:l,numArgs:s};return u}return i}isDefined(e){return this.macros.has(e)||Object.prototype.hasOwnProperty.call(Er,e)||Object.prototype.hasOwnProperty.call(ve.math,e)||Object.prototype.hasOwnProperty.call(ve.text,e)||Object.prototype.hasOwnProperty.call(y4,e)}isExpandable(e){var t=this.macros.get(e);return t!=null?typeof t=="string"||typeof t=="function"||!t.unexpandable:Object.prototype.hasOwnProperty.call(Er,e)&&!Er[e].primitive}},T1=/^[₊₋₌₍₎₀₁₂₃₄₅₆₇₈₉ₐₑₕᵢⱼₖₗₘₙₒₚᵣₛₜᵤᵥₓᵦᵧᵨᵩᵪ]/,sa=Object.freeze({"₊":"+","₋":"-","₌":"=","₍":"(","₎":")","₀":"0","₁":"1","₂":"2","₃":"3","₄":"4","₅":"5","₆":"6","₇":"7","₈":"8","₉":"9","ₐ":"a","ₑ":"e","ₕ":"h","ᵢ":"i","ⱼ":"j","ₖ":"k","ₗ":"l","ₘ":"m","ₙ":"n","ₒ":"o","ₚ":"p","ᵣ":"r","ₛ":"s","ₜ":"t","ᵤ":"u","ᵥ":"v","ₓ":"x","ᵦ":"β","ᵧ":"γ","ᵨ":"ρ","ᵩ":"ϕ","ᵪ":"χ","⁺":"+","⁻":"-","⁼":"=","⁽":"(","⁾":")","⁰":"0","¹":"1","²":"2","³":"3","⁴":"4","⁵":"5","⁶":"6","⁷":"7","⁸":"8","⁹":"9","ᴬ":"A","ᴮ":"B","ᴰ":"D","ᴱ":"E","ᴳ":"G","ᴴ":"H","ᴵ":"I","ᴶ":"J","ᴷ":"K","ᴸ":"L","ᴹ":"M","ᴺ":"N","ᴼ":"O","ᴾ":"P","ᴿ":"R","ᵀ":"T","ᵁ":"U","ⱽ":"V","ᵂ":"W","ᵃ":"a","ᵇ":"b","ᶜ":"c","ᵈ":"d","ᵉ":"e","ᶠ":"f","ᵍ":"g",ʰ:"h","ⁱ":"i",ʲ:"j","ᵏ":"k",ˡ:"l","ᵐ":"m",ⁿ:"n","ᵒ":"o","ᵖ":"p",ʳ:"r",ˢ:"s","ᵗ":"t","ᵘ":"u","ᵛ":"v",ʷ:"w",ˣ:"x",ʸ:"y","ᶻ":"z","ᵝ":"β","ᵞ":"γ","ᵟ":"δ","ᵠ":"ϕ","ᵡ":"χ","ᶿ":"θ"}),mc={"́":{text:"\\'",math:"\\acute"},"̀":{text:"\\`",math:"\\grave"},"̈":{text:'\\"',math:"\\ddot"},"̃":{text:"\\~",math:"\\tilde"},"̄":{text:"\\=",math:"\\bar"},"̆":{text:"\\u",math:"\\breve"},"̌":{text:"\\v",math:"\\check"},"̂":{text:"\\^",math:"\\hat"},"̇":{text:"\\.",math:"\\dot"},"̊":{text:"\\r",math:"\\mathring"},"̋":{text:"\\H"},"̧":{text:"\\c"}},E1={á:"á",à:"à",ä:"ä",ǟ:"ǟ",ã:"ã",ā:"ā",ă:"ă",ắ:"ắ",ằ:"ằ",ẵ:"ẵ",ǎ:"ǎ",â:"â",ấ:"ấ",ầ:"ầ",ẫ:"ẫ",ȧ:"ȧ",ǡ:"ǡ",å:"å",ǻ:"ǻ",ḃ:"ḃ",ć:"ć",ḉ:"ḉ",č:"č",ĉ:"ĉ",ċ:"ċ",ç:"ç",ď:"ď",ḋ:"ḋ",ḑ:"ḑ",é:"é",è:"è",ë:"ë",ẽ:"ẽ",ē:"ē",ḗ:"ḗ",ḕ:"ḕ",ĕ:"ĕ",ḝ:"ḝ",ě:"ě",ê:"ê",ế:"ế",ề:"ề",ễ:"ễ",ė:"ė",ȩ:"ȩ",ḟ:"ḟ",ǵ:"ǵ",ḡ:"ḡ",ğ:"ğ",ǧ:"ǧ",ĝ:"ĝ",ġ:"ġ",ģ:"ģ",ḧ:"ḧ",ȟ:"ȟ",ĥ:"ĥ",ḣ:"ḣ",ḩ:"ḩ",í:"í",ì:"ì",ï:"ï",ḯ:"ḯ",ĩ:"ĩ",ī:"ī",ĭ:"ĭ",ǐ:"ǐ",î:"î",ǰ:"ǰ",ĵ:"ĵ",ḱ:"ḱ",ǩ:"ǩ",ķ:"ķ",ĺ:"ĺ",ľ:"ľ",ļ:"ļ",ḿ:"ḿ",ṁ:"ṁ",ń:"ń",ǹ:"ǹ",ñ:"ñ",ň:"ň",ṅ:"ṅ",ņ:"ņ",ó:"ó",ò:"ò",ö:"ö",ȫ:"ȫ",õ:"õ",ṍ:"ṍ",ṏ:"ṏ",ȭ:"ȭ",ō:"ō",ṓ:"ṓ",ṑ:"ṑ",ŏ:"ŏ",ǒ:"ǒ",ô:"ô",ố:"ố",ồ:"ồ",ỗ:"ỗ",ȯ:"ȯ",ȱ:"ȱ",ő:"ő",ṕ:"ṕ",ṗ:"ṗ",ŕ:"ŕ",ř:"ř",ṙ:"ṙ",ŗ:"ŗ",ś:"ś",ṥ:"ṥ",š:"š",ṧ:"ṧ",ŝ:"ŝ",ṡ:"ṡ",ş:"ş",ẗ:"ẗ",ť:"ť",ṫ:"ṫ",ţ:"ţ",ú:"ú",ù:"ù",ü:"ü",ǘ:"ǘ",ǜ:"ǜ",ǖ:"ǖ",ǚ:"ǚ",ũ:"ũ",ṹ:"ṹ",ū:"ū",ṻ:"ṻ",ŭ:"ŭ",ǔ:"ǔ",û:"û",ů:"ů",ű:"ű",ṽ:"ṽ",ẃ:"ẃ",ẁ:"ẁ",ẅ:"ẅ",ŵ:"ŵ",ẇ:"ẇ",ẘ:"ẘ",ẍ:"ẍ",ẋ:"ẋ",ý:"ý",ỳ:"ỳ",ÿ:"ÿ",ỹ:"ỹ",ȳ:"ȳ",ŷ:"ŷ",ẏ:"ẏ",ẙ:"ẙ",ź:"ź",ž:"ž",ẑ:"ẑ",ż:"ż",Á:"Á",À:"À",Ä:"Ä",Ǟ:"Ǟ",Ã:"Ã",Ā:"Ā",Ă:"Ă",Ắ:"Ắ",Ằ:"Ằ",Ẵ:"Ẵ",Ǎ:"Ǎ",Â:"Â",Ấ:"Ấ",Ầ:"Ầ",Ẫ:"Ẫ",Ȧ:"Ȧ",Ǡ:"Ǡ",Å:"Å",Ǻ:"Ǻ",Ḃ:"Ḃ",Ć:"Ć",Ḉ:"Ḉ",Č:"Č",Ĉ:"Ĉ",Ċ:"Ċ",Ç:"Ç",Ď:"Ď",Ḋ:"Ḋ",Ḑ:"Ḑ",É:"É",È:"È",Ë:"Ë",Ẽ:"Ẽ",Ē:"Ē",Ḗ:"Ḗ",Ḕ:"Ḕ",Ĕ:"Ĕ",Ḝ:"Ḝ",Ě:"Ě",Ê:"Ê",Ế:"Ế",Ề:"Ề",Ễ:"Ễ",Ė:"Ė",Ȩ:"Ȩ",Ḟ:"Ḟ",Ǵ:"Ǵ",Ḡ:"Ḡ",Ğ:"Ğ",Ǧ:"Ǧ",Ĝ:"Ĝ",Ġ:"Ġ",Ģ:"Ģ",Ḧ:"Ḧ",Ȟ:"Ȟ",Ĥ:"Ĥ",Ḣ:"Ḣ",Ḩ:"Ḩ",Í:"Í",Ì:"Ì",Ï:"Ï",Ḯ:"Ḯ",Ĩ:"Ĩ",Ī:"Ī",Ĭ:"Ĭ",Ǐ:"Ǐ",Î:"Î",İ:"İ",Ĵ:"Ĵ",Ḱ:"Ḱ",Ǩ:"Ǩ",Ķ:"Ķ",Ĺ:"Ĺ",Ľ:"Ľ",Ļ:"Ļ",Ḿ:"Ḿ",Ṁ:"Ṁ",Ń:"Ń",Ǹ:"Ǹ",Ñ:"Ñ",Ň:"Ň",Ṅ:"Ṅ",Ņ:"Ņ",Ó:"Ó",Ò:"Ò",Ö:"Ö",Ȫ:"Ȫ",Õ:"Õ",Ṍ:"Ṍ",Ṏ:"Ṏ",Ȭ:"Ȭ",Ō:"Ō",Ṓ:"Ṓ",Ṑ:"Ṑ",Ŏ:"Ŏ",Ǒ:"Ǒ",Ô:"Ô",Ố:"Ố",Ồ:"Ồ",Ỗ:"Ỗ",Ȯ:"Ȯ",Ȱ:"Ȱ",Ő:"Ő",Ṕ:"Ṕ",Ṗ:"Ṗ",Ŕ:"Ŕ",Ř:"Ř",Ṙ:"Ṙ",Ŗ:"Ŗ",Ś:"Ś",Ṥ:"Ṥ",Š:"Š",Ṧ:"Ṧ",Ŝ:"Ŝ",Ṡ:"Ṡ",Ş:"Ş",Ť:"Ť",Ṫ:"Ṫ",Ţ:"Ţ",Ú:"Ú",Ù:"Ù",Ü:"Ü",Ǘ:"Ǘ",Ǜ:"Ǜ",Ǖ:"Ǖ",Ǚ:"Ǚ",Ũ:"Ũ",Ṹ:"Ṹ",Ū:"Ū",Ṻ:"Ṻ",Ŭ:"Ŭ",Ǔ:"Ǔ",Û:"Û",Ů:"Ů",Ű:"Ű",Ṽ:"Ṽ",Ẃ:"Ẃ",Ẁ:"Ẁ",Ẅ:"Ẅ",Ŵ:"Ŵ",Ẇ:"Ẇ",Ẍ:"Ẍ",Ẋ:"Ẋ",Ý:"Ý",Ỳ:"Ỳ",Ÿ:"Ÿ",Ỹ:"Ỹ",Ȳ:"Ȳ",Ŷ:"Ŷ",Ẏ:"Ẏ",Ź:"Ź",Ž:"Ž",Ẑ:"Ẑ",Ż:"Ż",ά:"ά",ὰ:"ὰ",ᾱ:"ᾱ",ᾰ:"ᾰ",έ:"έ",ὲ:"ὲ",ή:"ή",ὴ:"ὴ",ί:"ί",ὶ:"ὶ",ϊ:"ϊ",ΐ:"ΐ",ῒ:"ῒ",ῑ:"ῑ",ῐ:"ῐ",ό:"ό",ὸ:"ὸ",ύ:"ύ",ὺ:"ὺ",ϋ:"ϋ",ΰ:"ΰ",ῢ:"ῢ",ῡ:"ῡ",ῠ:"ῠ",ώ:"ώ",ὼ:"ὼ",Ύ:"Ύ",Ὺ:"Ὺ",Ϋ:"Ϋ",Ῡ:"Ῡ",Ῠ:"Ῠ",Ώ:"Ώ",Ὼ:"Ὼ"},fa=class r{constructor(e,t){this.mode=void 0,this.gullet=void 0,this.settings=void 0,this.leftrightDepth=void 0,this.nextToken=void 0,this.mode="math",this.gullet=new Bc(e,t,this.mode),this.settings=t,this.leftrightDepth=0,this.nextToken=null}expect(e,t){if(t===void 0&&(t=!0),this.fetch().text!==e)throw new D("Expected '"+e+"', got '"+this.fetch().text+"'",this.fetch());t&&this.consume()}consume(){this.nextToken=null}fetch(){return this.nextToken==null&&(this.nextToken=this.gullet.expandNextToken()),this.nextToken}switchMode(e){this.mode=e,this.gullet.switchMode(e)}parse(){this.settings.globalGroup||this.gullet.beginGroup(),this.settings.colorIsTextColor&&this.gullet.macros.set("\\color","\\textcolor");try{var e=this.parseExpression(!1);return this.expect("EOF"),this.settings.globalGroup||this.gullet.endGroup(),e}finally{this.gullet.endGroups()}}subparse(e){var t=this.nextToken;this.consume(),this.gullet.pushToken(new ut("}")),this.gullet.pushTokens(e);var n=this.parseExpression(!1);return this.expect("}"),this.nextToken=t,n}parseExpression(e,t){for(var n=[];;){this.mode==="math"&&this.consumeSpaces();var i=this.fetch();if(r.endOfExpression.has(i.text)||t&&i.text===t||e&&Er[i.text]&&Er[i.text].infix)break;var s=this.parseAtom(t);if(s){if(s.type==="internal")continue}else break;n.push(s)}return this.mode==="text"&&this.formLigatures(n),this.handleInfixNodes(n)}handleInfixNodes(e){for(var t=-1,n,i=0;i<e.length;i++){var s=e[i];if(s.type==="infix"){if(t!==-1)throw new D("only one infix operator per group",s.token);t=i,n=s.replaceWith}}if(t!==-1&&n){var o,a,l=e.slice(0,t),c=e.slice(t+1);l.length===1&&l[0].type==="ordgroup"?o=l[0]:o={type:"ordgroup",mode:this.mode,body:l},c.length===1&&c[0].type==="ordgroup"?a=c[0]:a={type:"ordgroup",mode:this.mode,body:c};var u;return n==="\\\\abovefrac"?u=this.callFunction(n,[o,e[t],a],[]):u=this.callFunction(n,[o,a],[]),[u]}else return e}handleSupSubscript(e){var t=this.fetch(),n=t.text;this.consume(),this.consumeSpaces();var i;do{var s;i=this.parseGroup(e)}while(((s=i)==null?void 0:s.type)==="internal");if(!i)throw new D("Expected group after '"+n+"'",t);return i}formatUnsupportedCmd(e){for(var t=[],n=0;n<e.length;n++)t.push({type:"textord",mode:"text",text:e[n]});var i={type:"text",mode:this.mode,body:t},s={type:"color",mode:this.mode,color:this.settings.errorColor,body:[i]};return s}parseAtom(e){var t=this.parseGroup("atom",e);if(t?.type==="internal"||this.mode==="text")return t;for(var n,i;;){this.consumeSpaces();var s=this.fetch();if(s.text==="\\limits"||s.text==="\\nolimits"){if(t&&t.type==="op")t.limits=s.text==="\\limits",t.alwaysHandleSupSub=!0;else if(t&&t.type==="operatorname")t.alwaysHandleSupSub&&(t.limits=s.text==="\\limits");else throw new D("Limit controls must follow a math operator",s);this.consume()}else if(s.text==="^"){if(n)throw new D("Double superscript",s);n=this.handleSupSubscript("superscript")}else if(s.text==="_"){if(i)throw new D("Double subscript",s);i=this.handleSupSubscript("subscript")}else if(s.text==="'"){if(n)throw new D("Double superscript",s);var o={type:"textord",mode:this.mode,text:"\\prime"},a=[o];for(this.consume();this.fetch().text==="'";)a.push(o),this.consume();this.fetch().text==="^"&&a.push(this.handleSupSubscript("superscript")),n={type:"ordgroup",mode:this.mode,body:a}}else if(sa[s.text]){var l=T1.test(s.text),c=[];for(c.push(new ut(sa[s.text])),this.consume();;){var u=this.fetch().text;if(!sa[u]||T1.test(u)!==l)break;c.unshift(new ut(sa[u])),this.consume()}var d=this.subparse(c);l?i={type:"ordgroup",mode:"math",body:d}:n={type:"ordgroup",mode:"math",body:d}}else break}return n&&i?{type:"supsub",mode:this.mode,base:t,sup:n,sub:i}:n?{type:"supsub",mode:this.mode,base:t,sup:n}:i?{type:"supsub",mode:this.mode,base:t,sub:i}:t}parseFunction(e,t){var n=this.fetch(),i=n.text,s=Er[i];if(!s)return null;if(this.consume(),t&&t!=="atom"&&!s.allowedInArgument)throw new D("Got function '"+i+"' with no arguments"+(t?" as "+t:""),n);if(this.mode==="text"&&!s.allowedInText)throw new D("Can't use function '"+i+"' in text mode",n);if(this.mode==="math"&&s.allowedInMath===!1)throw new D("Can't use function '"+i+"' in math mode",n);var o=this.parseArguments(i,s),a=o.args,l=o.optArgs;return this.callFunction(i,a,l,n,e)}callFunction(e,t,n,i,s){var o={funcName:e,parser:this,token:i,breakOnTokenText:s},a=Er[e];if(a&&a.handler)return a.handler(o,t,n);throw new D("No function handler for "+e)}parseArguments(e,t){var n,i=(n=t.numOptionalArgs)!=null?n:0,s=t.numArgs+i;if(s===0)return{args:[],optArgs:[]};for(var o=[],a=[],l=0;l<s;l++){var c,u=(c=t.argTypes)==null?void 0:c[l],d=l<i;("primitive"in t&&t.primitive&&u==null||t.type==="sqrt"&&l===1&&a[0]==null)&&(u="primitive");var h=this.parseGroupOfType("argument to '"+e+"'",u,d);if(d)a.push(h);else if(h!=null)o.push(h);else throw new D("Null argument, please report this as a bug")}return{args:o,optArgs:a}}parseGroupOfType(e,t,n){switch(t){case"color":return this.parseColorGroup(n);case"size":return this.parseSizeGroup(n);case"url":return this.parseUrlGroup(n);case"math":case"text":return this.parseArgumentGroup(n,t);case"hbox":{var i=this.parseArgumentGroup(n,"text");return i!=null?{type:"styling",mode:i.mode,body:[i],style:"text",resetFont:!0}:null}case"raw":{var s=this.parseStringGroup(n);return s!=null?{type:"raw",mode:"text",string:s.text}:null}case"primitive":{if(n)throw new D("A primitive argument cannot be optional");var o=this.parseGroup(e);if(o==null)throw new D("Expected group as "+e,this.fetch());return o}case"original":case void 0:return this.parseArgumentGroup(n);default:throw new D("Unknown group type as "+e,this.fetch())}}consumeSpaces(){for(;this.fetch().text===" ";)this.consume()}parseStringGroup(e){var t=this.gullet.scanArgument(e);if(t==null)return null;for(var n="",i;(i=this.fetch()).text!=="EOF";)n+=i.text,this.consume();return this.consume(),t.text=n,t}parseRegexGroup(e,t){for(var n=this.fetch(),i=n,s="",o;(o=this.fetch()).text!=="EOF"&&e.test(s+o.text);)i=o,s+=i.text,this.consume();if(s==="")throw new D("Invalid "+t+": '"+n.text+"'",n);return n.range(i,s)}parseColorGroup(e){var t=this.parseStringGroup(e);if(t==null)return null;var n=/^(#[a-f0-9]{3,4}|#[a-f0-9]{6}|#[a-f0-9]{8}|[a-f0-9]{6}|[a-z]+)$/i.exec(t.text);if(!n)throw new D("Invalid color: '"+t.text+"'",t);var i=n[0];return/^[0-9a-f]{6}$/i.test(i)&&(i="#"+i),{type:"color-token",mode:this.mode,color:i}}parseSizeGroup(e){var t,n=!1;if(this.gullet.consumeSpaces(),!e&&this.gullet.future().text!=="{"?t=this.parseRegexGroup(/^[-+]? *(?:$|\d+|\d+\.\d*|\.\d*) *[a-z]{0,2} *$/,"size"):t=this.parseStringGroup(e),!t)return null;!e&&t.text.length===0&&(t.text="0pt",n=!0);var i=/([-+]?) *(\d+(?:\.\d*)?|\.\d+) *([a-z]{2})/.exec(t.text);if(!i)throw new D("Invalid size: '"+t.text+"'",t);var s={number:+(i[1]+i[2]),unit:i[3]};if(!O1(s))throw new D("Invalid unit: '"+s.unit+"'",t);return{type:"size",mode:this.mode,value:s,isBlank:n}}parseUrlGroup(e){this.gullet.lexer.setCatcode("%",13),this.gullet.lexer.setCatcode("~",12);var t=this.parseStringGroup(e);if(this.gullet.lexer.setCatcode("%",14),this.gullet.lexer.setCatcode("~",13),t==null)return null;var n=t.text.replace(/\\([#$%&~_^{}])/g,"$1");return{type:"url",mode:this.mode,url:n}}parseArgumentGroup(e,t){var n=this.gullet.scanArgument(e);if(n==null)return null;var i=this.mode;t&&this.switchMode(t),this.gullet.beginGroup();var s=this.parseExpression(!1,"EOF");this.expect("EOF"),this.gullet.endGroup();var o={type:"ordgroup",mode:this.mode,loc:n.loc,body:s};return t&&this.switchMode(i),o}parseGroup(e,t){var n=this.fetch(),i=n.text,s;if(i==="{"||i==="\\begingroup"){this.consume();var o=i==="{"?"}":"\\endgroup";this.gullet.beginGroup();var a=this.parseExpression(!1,o),l=this.fetch();this.expect(o),this.gullet.endGroup(),s={type:"ordgroup",mode:this.mode,loc:st.range(n,l),body:a,semisimple:i==="\\begingroup"||void 0}}else if(s=this.parseFunction(t,e)||this.parseSymbol(),s==null&&i[0]==="\\"&&!Object.prototype.hasOwnProperty.call(y4,i)){if(this.settings.throwOnError)throw new D("Undefined control sequence: "+i,n);s=this.formatUnsupportedCmd(i),this.consume()}return s}formLigatures(e){for(var t=e.length-1,n=0;n<t;++n){var i=e[n];if(i.type==="textord"){var s=i.text,o=e[n+1];if(!(!o||o.type!=="textord")){if(s==="-"&&o.text==="-"){var a=e[n+2];n+1<t&&a&&a.type==="textord"&&a.text==="-"?(e.splice(n,3,{type:"textord",mode:"text",loc:st.range(i,a),text:"---"}),t-=2):(e.splice(n,2,{type:"textord",mode:"text",loc:st.range(i,o),text:"--"}),t-=1)}(s==="'"||s==="`")&&o.text===s&&(e.splice(n,2,{type:"textord",mode:"text",loc:st.range(i,o),text:s+s}),t-=1)}}}}parseSymbol(){var e=this.fetch(),t=e.text;if(/^\\verb[^a-zA-Z]/.test(t)){this.consume();var n=t.slice(5),i=n.charAt(0)==="*";if(i&&(n=n.slice(1)),n.length<2||n.charAt(0)!==n.slice(-1))throw new D(`\\verb assertion failed --
                    please report what input caused this bug`);return n=n.slice(1,-1),{type:"verb",mode:"text",body:n,star:i}}Object.prototype.hasOwnProperty.call(E1,t[0])&&!ve[this.mode][t[0]]&&(this.settings.strict&&this.mode==="math"&&this.settings.reportNonstrict("unicodeTextInMathMode",'Accented Unicode text character "'+t[0]+'" used in math mode',e),t=E1[t[0]]+t.slice(1));var s=Kb.exec(t);s&&(t=t.substring(0,s.index),t==="i"?t="ı":t==="j"&&(t="ȷ"));var o;if(ve[this.mode][t]){this.settings.strict&&this.mode==="math"&&xc.includes(t)&&this.settings.reportNonstrict("unicodeTextInMathMode",'Latin-1/Unicode text character "'+t[0]+'" used in math mode',e);var a=ve[this.mode][t].group,l=st.range(e),c;nb(a)?c={type:"atom",mode:this.mode,family:a,loc:l,text:t}:c={type:a,mode:this.mode,loc:l,text:t},o=c}else if(t.charCodeAt(0)>=128)this.settings.strict&&(N1(t.charCodeAt(0))?this.mode==="math"&&this.settings.reportNonstrict("unicodeTextInMathMode",'Unicode text character "'+t[0]+'" used in math mode',e):this.settings.reportNonstrict("unknownSymbol",'Unrecognized Unicode character "'+t[0]+'"'+(" ("+t.charCodeAt(0)+")"),e)),o={type:"textord",mode:"text",loc:st.range(e),text:t};else return null;if(this.consume(),s)for(var u=0;u<s[0].length;u++){var d=s[0][u];if(!mc[d])throw new D("Unknown accent ' "+d+"'",e);var h=mc[d][this.mode]||mc[d].text;if(!h)throw new D("Accent "+d+" unsupported in "+this.mode+" mode",e);o={type:"accent",mode:this.mode,loc:st.range(e),label:h,isStretchy:!1,isShifty:!0,base:o}}return o}};fa.endOfExpression=new Set(["}","\\endgroup","\\end","\\right","&"]);var _c=function(e,t){if(!(typeof e=="string"||e instanceof String))throw new TypeError("KaTeX can only parse string typed expression");var n=new fa(e,t);delete n.gullet.macros.current["\\df@tag"];var i=n.parse();if(delete n.gullet.macros.current["\\current@color"],delete n.gullet.macros.current["\\color"],n.gullet.macros.get("\\df@tag")){if(!t.displayMode)throw new D("\\tag works only in display equations");i=[{type:"tag",mode:"text",body:i,tag:n.subparse([new ut("\\df@tag")])}]}return i},v4=function(e,t,n){t.textContent="";var i=Yc(e,n).toNode();t.appendChild(i)};typeof document<"u"&&document.compatMode!=="CSS1Compat"&&(typeof console<"u"&&console.warn("Warning: KaTeX doesn't work in quirks mode. Make sure your website has a suitable doctype."),v4=function(){throw new D("KaTeX doesn't work in quirks mode.")});var _b=function(e,t){var n=Yc(e,t).toMarkup();return n},Yb=function(e,t){var n=new Gi(t);return _c(e,n)},b4=function(e,t,n){if(n.throwOnError||!(e instanceof D))throw e;var i=O(["katex-error"],[new rt(t)]);return i.setAttribute("title",e.toString()),i.setAttribute("style","color:"+n.errorColor),i},Yc=function(e,t){var n=new Gi(t);try{var i=_c(e,n);return Gv(i,e,n)}catch(s){return b4(s,e,n)}},Zb=function(e,t){var n=new Gi(t);try{var i=_c(e,n);return Jv(i,e,n)}catch(s){return b4(s,e,n)}},Qb="0.18.10",e9={Span:Rr,Anchor:Kn,SymbolNode:rt,SvgNode:Et,PathNode:jt,LineNode:Xi},Zc={version:Qb,render:v4,renderToString:_b,ParseError:D,SETTINGS_SCHEMA:gc,__parse:Yb,__renderToDomTree:Yc,__renderToHTMLTree:Zb,__setFontMetrics:Ev,__defineSymbol:p,__defineFunction:H,__defineMacro:x,__domTree:e9};var t9=oe.create({name:"blockMath",group:"block",atom:!0,addOptions(){return{onClick:void 0,katexOptions:void 0}},addAttributes(){return{latex:{default:"",parseHTML:r=>r.getAttribute("data-latex"),renderHTML:r=>({"data-latex":r.latex})}}},addCommands(){return{insertBlockMath:r=>({commands:e,editor:t})=>{let{latex:n,pos:i}=r;return n?e.insertContentAt(i??t.state.selection.from,{type:this.name,attrs:{latex:n}}):!1},deleteBlockMath:r=>({editor:e,tr:t})=>{var n;let i=(n=r?.pos)!==null&&n!==void 0?n:e.state.selection.$from.pos,s=e.state.doc.nodeAt(i);return!s||s.type.name!==this.name?!1:(t.delete(i,i+s.nodeSize),!0)},updateBlockMath:r=>({editor:e,tr:t})=>{let n=r?.latex,i=r?.pos;i===void 0&&(i=e.state.selection.$from.pos);let s=e.state.doc.nodeAt(i);return!s||s.type.name!==this.name?!1:(t.setNodeMarkup(i,this.type,{...s.attrs,latex:n??s.attrs.latex}),!0)}}},parseHTML(){return[{tag:'div[data-type="block-math"]'}]},renderHTML({HTMLAttributes:r}){return["div",Z(r,{"data-type":"block-math"})]},parseMarkdown:r=>({type:"blockMath",attrs:{latex:r.latex}}),renderMarkdown:r=>{var e;return["$$",((e=r.attrs)===null||e===void 0?void 0:e.latex)||"","$$"].join(`
`)},markdownTokenizer:{name:"blockMath",level:"block",start:r=>r.indexOf("$$"),tokenize:r=>{let e=r.match(/^\$\$([^$]+)\$\$/);if(!e)return;let[t,n]=e;return{type:"blockMath",raw:t,latex:n.trim()}}},addInputRules(){return[new tr({find:/^\$\$\$([^$]+)\$\$\$$/,handler:({state:r,range:e,match:t})=>{let[,n]=t,{tr:i}=r,s=r.doc.resolve(e.from),o=this.type.create({latex:n}),a=s.depth>0&&s.parent.isTextblock&&e.from===s.start()&&e.to===s.end()&&s.node(-1).canReplaceWith(s.index(-1),s.indexAfter(-1),this.type)?{from:s.before(),to:s.after()}:e;i.replaceWith(a.from,a.to,o)}})]},addNodeView(){let{katexOptions:r}=this.options;return({node:e,getPos:t})=>{let n=document.createElement("div"),i=document.createElement("div");n.className="tiptap-mathematics-render",this.editor.isEditable&&n.classList.add("tiptap-mathematics-render--editable"),i.className="block-math-inner",n.dataset.type="block-math",n.setAttribute("data-latex",e.attrs.latex),n.appendChild(i);function s(){try{Zc.render(e.attrs.latex,i,r),n.classList.remove("block-math-error")}catch{n.textContent=e.attrs.latex,n.classList.add("block-math-error")}}let o=a=>{a.preventDefault(),a.stopPropagation();let l=t();l!=null&&this.options.onClick&&this.options.onClick(e,l)};return this.options.onClick&&n.addEventListener("click",o),s(),{dom:n,destroy(){n.removeEventListener("click",o)}}}}}),r9=r=>{let e=/\$\$([^$\n]+?)\$\$(?!\$)/g,t=e.exec(r);for(;t!==null;){if(t.index===0||r[t.index-1]!=="$")return{index:t.index,text:t[0],data:{latex:t[1]}};e.lastIndex=t.index+1,t=e.exec(r)}return null},n9=oe.create({name:"inlineMath",group:"inline",inline:!0,atom:!0,addOptions(){return{onClick:void 0,katexOptions:void 0}},addAttributes(){return{latex:{default:"",parseHTML:r=>r.getAttribute("data-latex"),renderHTML:r=>({"data-latex":r.latex})}}},addCommands(){return{insertInlineMath:r=>({editor:e,tr:t})=>{var n;let i=r.latex,s=(n=r?.pos)!==null&&n!==void 0?n:e.state.selection.from;return i?(t.replaceWith(s,s,this.type.create({latex:i})),!0):!1},deleteInlineMath:r=>({editor:e,tr:t})=>{var n;let i=(n=r?.pos)!==null&&n!==void 0?n:e.state.selection.$from.pos,s=e.state.doc.nodeAt(i);return!s||s.type.name!==this.name?!1:(t.delete(i,i+s.nodeSize),!0)},updateInlineMath:r=>({editor:e,tr:t})=>{let n=r?.latex,i=r?.pos;i===void 0&&(i=e.state.selection.$from.pos);let s=e.state.doc.nodeAt(i);return!s||s.type.name!==this.name?!1:(t.setNodeMarkup(i,this.type,{...s.attrs,latex:n}),!0)}}},parseHTML(){return[{tag:'span[data-type="inline-math"]'}]},renderHTML({HTMLAttributes:r}){return["span",Z(r,{"data-type":"inline-math"})]},parseMarkdown:r=>({type:"inlineMath",attrs:{latex:r.latex}}),renderMarkdown:r=>{var e;return`$${((e=r.attrs)===null||e===void 0?void 0:e.latex)||""}$`},markdownTokenizer:{name:"inlineMath",level:"inline",start:r=>r.indexOf("$"),tokenize:r=>{let e=r.match(/^\$([^$]+)\$(?!\$)/);if(!e)return;let[t,n]=e;return{type:"inlineMath",raw:t,latex:n.trim()}}},addInputRules(){return[new tr({find:r9,handler:({state:r,range:e,match:t})=>{var n;let i=(n=t.data)===null||n===void 0?void 0:n.latex;if(typeof i!="string")return null;let{tr:s}=r,o=e.from,a=e.to;s.replaceWith(o,a,this.type.create({latex:i}))}})]},addNodeView(){let{katexOptions:r}=this.options;return({node:e,getPos:t})=>{let n=document.createElement("span");n.className="tiptap-mathematics-render",this.editor.isEditable&&n.classList.add("tiptap-mathematics-render--editable"),n.dataset.type="inline-math",n.setAttribute("data-latex",e.attrs.latex);function i(){try{Zc.render(e.attrs.latex,n,r),n.classList.remove("inline-math-error")}catch{n.textContent=e.attrs.latex,n.classList.add("inline-math-error")}}let s=o=>{o.preventDefault(),o.stopPropagation();let a=t();a!=null&&this.options.onClick&&this.options.onClick(e,a)};return this.options.onClick&&n.addEventListener("click",s),i(),{dom:n,destroy(){n.removeEventListener("click",s)}}}}}),x4=ce.create({name:"Mathematics",addOptions(){return{inlineOptions:void 0,blockOptions:void 0,katexOptions:void 0}},addExtensions(){return[t9.configure({...this.options.blockOptions,katexOptions:this.options.katexOptions}),n9.configure({...this.options.inlineOptions,katexOptions:this.options.katexOptions})]}});var i9=to.extend({addOptions(){return{...this.parent?.(),copyLabel:"Copy",copiedLabel:"Copied"}},addAttributes(){let r=this.parent?.()??{};return{...r,language:{...r.language,rendered:!0,parseHTML:e=>e.getAttribute("data-dshcl-lang")??null,renderHTML:e=>e.language?{"data-dshcl-lang":e.language}:{}}}},addNodeView(){return({node:r})=>{let e=globalThis.document,t=e.createElement("div");t.className="dshcl-code-block";let n=e.createElement("div");n.className="dshcl-code-banner",n.setAttribute("data-code-block-banner",""),n.contentEditable="false";let i=e.createElement("div");i.className="dshcl-code-language",i.setAttribute("data-text-interaction-exclude","");let s=e.createElement("div");s.className="dshcl-code-actions";let o=e.createElement("button");o.type="button",o.className="dshcl-code-copy",s.appendChild(o),n.append(i,s);let a=e.createElement("pre");a.className="dshcl-code-pre",a.tabIndex=0;let l=e.createElement("code");a.appendChild(l),t.append(n,a);let c=!1,u=null,d=!1,h=()=>{o.textContent=c?this.options.copiedLabel:this.options.copyLabel},f=w=>{let C=String(w.attrs.language??"").trim();i.textContent=C===""?"":C.split(/[ \t]+/)[0]};h(),f(r);let g=w=>{let C=globalThis.navigator?.clipboard;if(C?.writeText)return C.writeText(w).then(()=>!0,()=>!1);try{let A=e.createElement("textarea");A.value=w,A.style.position="fixed",A.style.opacity="0",e.body.appendChild(A),A.select();let T=e.execCommand("copy");return A.remove(),Promise.resolve(T)}catch{return Promise.resolve(!1)}},y=()=>{c||g(l.textContent??"").then(w=>{!w||d||(c=!0,h(),u=globalThis.setTimeout(()=>{c=!1,h(),u=null},1e3))})},b=w=>{w.preventDefault(),w.stopPropagation()};return o.addEventListener("mousedown",b),o.addEventListener("click",w=>{w.preventDefault(),w.stopPropagation(),y()}),{dom:t,contentDOM:l,update(w){return w.type!==r.type?!1:(f(w),!0)},stopEvent(w){return n.contains(w.target)},destroy(){d=!0,u!==null&&globalThis.clearTimeout(u)}}}}}),s9=Um.extend({addAttributes(){return{...this.parent?.(),attachmentId:{default:null,parseHTML:r=>r.getAttribute("data-dshcl-attachment-id")??null,renderHTML:r=>r.attachmentId?{"data-dshcl-attachment-id":r.attachmentId}:{}}}}});return I4(o9);})();
/* dsh-chatlike tiptap runtime end */
window.__ModuleLoader__.load({
  id: 'dsh-chatlike',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useState, useEffect, useRef } = React
    const TiptapRuntime = globalThis.__DshChatlikeTiptap

    const NS = 'chatlike'
    const API = '/dsh-chatlike'
    const SETTINGS_NAMESPACE = 'dsh-chatlike'
    const BOLD_UI_FIELD = 'boldUi'
    const CHAT_MODE_ONLY_FIELD = 'chatModeOnly'
    const CONFIRM_REGENERATE_FIELD = 'confirmRegenerate'
    const ASSISTANT_IMAGE_TEXT_ENABLED_FIELD = 'assistantImageTextEnabled'
    const ASSISTANT_IMAGE_TEXT_FIELD = 'assistantImageText'
    const DEFAULT_ASSISTANT_IMAGE_TEXT = '[image]'
    const UI_SETTING_FIELDS = [
      BOLD_UI_FIELD, CHAT_MODE_ONLY_FIELD, CONFIRM_REGENERATE_FIELD,
      ASSISTANT_IMAGE_TEXT_ENABLED_FIELD, ASSISTANT_IMAGE_TEXT_FIELD,
    ]
    const BUILT_IN_LOCALES = ['en', 'zh', 'ja', 'es', 'fr', 'de', 'ru', 'pt']

    const EN = {
      'action.edit': 'Edit',
      'action.regenerate': 'Regenerate',
      'action.retry': 'Retry',
      'action.hideTurn': 'Hide',
      'action.showTurn': 'Show',
      'hidden.badge': 'Hidden from model',
      'unfinished.badge': 'Unfinished',
      'action.deleteTurn': 'Delete',
      'branch.previous': 'Previous version',
      'branch.next': 'Next version',
      'branch.label': '{index}/{total}',
      'branch.current': 'Version {index} of {total}',
      'clock.md': '{m}/{d}',
      'clock.ymd': '{y}/{m}/{d}',
      'edit.title.user': 'Edit user message',
      'edit.title.assistant': 'Edit model reply',
      'edit.caution.user': 'Editing will regenerate the reply.',
      'edit.placeholder': 'Write a message...',
      'edit.hint': '{save} to save · {newline} for a new line',
      'edit.save': 'Save',
      'edit.saving': 'Saving...',
      'edit.mode.title': 'Editing message',
      'edit.mode.editing': 'Editing',
      'edit.mode.message': 'Editing turn {turn}: “{preview}”',
      'edit.mode.messageWithoutTurn': 'Editing message: “{preview}”',
      'edit.mode.exit': 'Exit edit mode',
      'edit.mode.locate': 'Go to edited message',
      'edit.mode.send': 'Save edit and regenerate',
      'edit.mode.attachmentsLoading': 'Loading original attachments...',
      'edit.mode.attachmentsFailed': 'Could not load the original message attachments.',
      'edit.mode.attachmentsNotReady': 'Attachments are still uploading. Try again in a moment.',
      'editor.region': 'Reply editor',
      'editor.undo': 'Undo (Ctrl+Z)',
      'editor.redo': 'Redo (Ctrl+Shift+Z)',
      'editor.historyGroup': 'History',
      'editor.h4': 'Heading 4',
      'editor.h5': 'Heading 5',
      'editor.h6': 'Heading 6',
      'editor.horizontalRule': 'Horizontal rule',
      'editor.lineBreak': 'Line break',
      'editor.inlineMath': 'Inline math',
      'editor.blockMath': 'Display math',
      'editor.clearFormatting': 'Clear formatting',
      'editor.actionGroup': 'Insert and clear',
      'editor.tableGroup': 'Table tools',
      'editor.tableAddRowBefore': 'Insert row above',
      'editor.tableAddRowAfter': 'Insert row below',
      'editor.tableDeleteRow': 'Delete row',
      'editor.tableAddColumnBefore': 'Insert column left',
      'editor.tableAddColumnAfter': 'Insert column right',
      'editor.tableDeleteColumn': 'Delete column',
      'editor.tableDeleteTable': 'Delete table',
      'editor.tableAlignLeft': 'Align column left',
      'editor.tableAlignCenter': 'Align column center',
      'editor.tableAlignRight': 'Align column right',
      'editor.tableAlignDefault': 'Clear column alignment',
      'editor.codeBlockGroup': 'Code block tools',
      'editor.codeLanguage': 'Code block language',
      'editor.codeLanguagePrompt': 'Code block language (empty for plain text)',
      'editor.codeLanguageInvalid': 'Use a language name without spaces or backticks.',
      'editor.copyCode': 'Copy',
      'editor.copiedCode': 'Copied',
      'editor.bold': 'Bold',
      'editor.italic': 'Italic',
      'editor.strike': 'Strikethrough',
      'editor.inlineCode': 'Inline code',
      'editor.link': 'Link',
      'editor.inlineGroup': 'Independent inline styles',
      'editor.blockGroup': 'Block style (one at a time)',
      'editor.h1': 'Heading 1',
      'editor.paragraph': 'Paragraph',
      'editor.h2': 'Heading 2',
      'editor.h3': 'Heading 3',
      'editor.bulletedList': 'Bulleted list',
      'editor.numberedList': 'Numbered list',
      'editor.taskList': 'Task list',
      'editor.quote': 'Block quote',
      'editor.codeBlock': 'Code block',
      'editor.table': 'Table',
      'editor.source': 'Markdown source',
      'editor.visual': 'Back to visual editor',
      'editor.unsupported': 'This Markdown uses syntax that visual editing does not support yet. You can still edit the Markdown source.',
      'editor.sourceUnavailable': 'Could not switch to visual editing for this Markdown. Edit the source or cancel.',
      'editor.sourceWithImages': 'Markdown source mode cannot preserve image positions. Remove the images or stay in visual editing.',
      'editor.linkPrompt': 'Link URL',
      'editor.linkText': 'Displayed text',
      'editor.removeLink': 'Remove link',
      'editor.linkInvalid': 'Use an http(s), mailto, or local file link.',
      'editor.tablePrompt': 'Table columns x rows (for example 2x2)',
      'editor.tableInvalid': 'Enter 1 to 8 columns and 1 to 8 rows, such as 2x2.',
      'editor.inlineMathPrompt': 'Inline LaTeX formula ($…$)',
      'editor.blockMathPrompt': 'Display LaTeX formula ($$…$$)',
      'editor.mathRequired': 'Enter a LaTeX formula.',
      'editor.mathInvalid': 'Could not insert the formula here.',
      'editor.hint': 'Ctrl+Enter to save · in a code block: exit · Esc to cancel',
      'editor.sourceLabel': 'Markdown source editor',
      'editor.apply': 'Apply',
      'editor.images': 'Images',
      'editor.addImage': 'Add images',
      'editor.removeImage': 'Remove image',
      'editor.image': 'Image',
      'editor.imageInvalid': 'Only PNG, JPEG, WebP, or GIF images can be added here.',
      'editor.imageReadFailed': 'Could not read the selected image.',
      'editor.imageTopLevelOnly': 'Place the cursor in a top-level paragraph before inserting images (not inside a list, quote, table or code block).',
      'editor.imageWarning': 'Experimental: images stay visible in this reply, but DeepSeek requests receive [image] text placeholders and the model cannot see the picture content.',
      'delete.title': 'Delete',
      'delete.scope': 'What to delete',
      'delete.option.current': 'Delete this message',
      'delete.option.currentAndDependents': 'Delete this message and its dependent messages',
      'delete.warning': 'This cannot be undone.',
      'delete.deleting': 'Deleting...',
      'delete.unflushed': 'The current version was removed from this view, but DSH could not confirm its deletion was saved to disk. It may return after a reload or restart.',
      'dialog.cancel': 'Cancel',
      'dialog.close': 'Close',
      'notice.dismiss': 'Close',
      'notice.deletedMerged': 'Deleted the current version. Later messages were kept, and the following turn now occupies the deleted version’s slot alongside the remaining same-turn versions.',
      'notice.deletedPromptOnly': 'Deleted the prompt; later messages were kept.',
      'notice.deletedPromptSubtree': 'Deleted the prompt and all later messages.',
      'notice.deletedQuestionKept': 'The question version and its other answer versions remain.',
      'notice.deletedQuestionRemoved': 'The question version was removed too.',
      'notice.deletedReattached': 'Deleted the current version. Later messages were kept and reattached.',
      'notice.deletedSubtree': 'Deleted the current version and all its later messages.',
      'notice.deletedVersion': 'Deleted the current version.',
      'notice.edited': 'Saved as version {index}/{total}.',
      'notice.hidden': 'This version is hidden from the model. Other versions keep their own states; later messages and descendants are unaffected.',
      'notice.regenerated': 'Created a new reply version, {index}/{total}.',
      'notice.regenerateAbortedKept': 'Regeneration was stopped. This attempt was kept as an unfinished version.',
      'notice.regenerateFailedKept': 'Regeneration failed. This attempt was kept as an unfinished version.',
      'notice.shown': 'This version is visible to the model again.',
      'error.busy': 'The session is generating or compacting. Try again when it is idle.',
      'error.pending': 'Another action is already running for this session.',
      'error.editingLocked': 'Exit edit mode before editing, regenerating, deleting, hiding, or switching versions.',
      'error.goalLocked': 'This message is part of the goal path and is read-only.',
      'error.stale': 'This message is no longer in the current context.',
      'error.unavailable': 'This turn cannot be changed right now.',
      'error.empty': 'The message body cannot be empty.',
      'error.unsupported': 'This session or message type does not support this action.',
      'error.multiText': 'This message has several text blocks; editing it here would reorder its content.',
      'error.branchFailed': 'Could not save or switch the version.',
      'error.deleteFailed': 'Could not delete the selected version.',
      'error.visibilityFailed': 'Could not change whether the model can read this version.',
      'error.visibilityFlush': 'DSH could not confirm the visibility change was saved to disk; it may revert after a reload.',
      'error.service': 'A required DSH service is unavailable.',
      'error.forbidden': 'This action is only available from the local DSH window.',
      'error.invalid': 'The request was invalid.',
      'error.tooLarge': 'The message is too large.',
      'error.workspaceAttach': 'The branch was created, but it was not added to the workspace and may not appear in the sidebar.',
      'error.storage': 'The branch store is unavailable. Check DSH storage.',
      'error.network': 'Could not reach the DSH session service.',
      'error.editUnavailable': 'This message cannot create a new version. It needs a completed question and reply, and the edited side needs exactly one text block.',
      'error.regenerateUnavailable': 'This reply cannot be regenerated because it or its prompt does not have a single editable text block.',
      'error.regenerateFailed': 'Could not regenerate the reply.',
      'error.regenerateAborted': 'Regeneration was cancelled.',
      'error.nativeRequired': 'This unfinished reply needs the native streaming path; file attachments or an unavailable session agent prevent retry.',
      'error.attachmentFailed': 'The edited message attachments could not be prepared for regeneration.',
      'error.unfinishedNotPreserved': 'The unfinished attempt could not be saved as a branch version (the branch may have changed during generation).',
      'error.branchUpdateFailed': 'The new reply remains on the conversation surface, but its branch version could not be recorded. Refresh the conversation to retry.',
      'error.nativeTimeoutKept': 'The native turn did not reach a terminal outcome in time. It remains on the conversation surface; refresh after it stops to materialize its branch version.',
      'error.treeInconsistent': 'The visible branch tree does not match the saved paths. Refresh the conversation and try again.',
      'composer.branchBusy': 'Updating branches or running direct regeneration. Wait for this operation to finish.',
      'error.branchFlush': 'The version changed, but DSH could not confirm the session log was saved; it may revert after a reload.',
      'error.generationLost': 'The regenerated reply was not saved; the generation may have been interrupted.',
      'error.recoveryPending': 'An interrupted native regeneration could not be finished automatically. Refresh the conversation; if this persists, check the session log before making branch changes.',
      'error.generic': 'The action failed.',
      'settings.boldUi.title': 'Bold Chatlike icons',
      'settings.boldUi.description': 'Use bolder lines for the icons and arrows in Chatlike’s message actions. The stronger outline makes the buttons easier to notice and helps remind you to avoid accidental clicks. Turning this off keeps the same icon sizes and spacing with regular strokes.',
      'settings.boldUi.error': 'Could not save this setting. Try again.',
      'settings.boldUi.readOnly': 'This setting is read-only in this DSH deployment.',
      'settings.chatModeOnly.title': 'Show Chatlike only in Chat mode',
      'settings.chatModeOnly.description': 'When on, Chatlike’s message actions, version switchers, and hidden markers appear only in conversations using Chat mode. Standard, Creator, and other modes keep the native DSH interface. When off, Chatlike appears in every mode. Default: off.',
      'settings.chatModeOnly.error': 'Could not save this setting. Try again.',
      'settings.chatModeOnly.readOnly': 'This setting is read-only in this DSH deployment.',
      'settings.confirmRegenerate.title': 'Confirm before regenerating',
      'settings.confirmRegenerate.description': 'Ask for confirmation before Regenerate or Retry is sent. Regenerating sends a real model request, may call tools, use tokens, and have real side effects. Saving an edited prompt with the composer’s round pencil button goes directly into its save-and-regenerate flow and does not ask again. Default: off.',
      'settings.confirmRegenerate.error': 'Could not save this setting. Try again.',
      'settings.confirmRegenerate.readOnly': 'This setting is read-only in this DSH deployment.',
      'settings.assistantImageTextEnabled.title': 'Map images in model messages to text',
      'settings.assistantImageTextEnabled.description': 'Recommended on. For DeepSeek requests only, replace each image block in assistant messages with the replacement text below before sending. This avoids UNSUPPORTED_CONTENT. The transcript, editor and other providers stay unchanged, but the model sees only the text and not the image. If off, later DeepSeek turns with assistant images will likely fail. Default: on.',
      'settings.assistantImageTextEnabled.error': 'Could not save this setting. Try again.',
      'settings.assistantImageTextEnabled.readOnly': 'This setting is read-only in this DSH deployment.',
      'settings.assistantImageText.title': 'Replacement text',
      'settings.assistantImageText.description': 'Text used for each assistant image when mapping is on. Default: [image].',
      'settings.assistantImageText.saveLabel': 'Save text',
      'settings.assistantImageText.error': 'Could not save this setting. Try again.',
      'settings.assistantImageText.readOnly': 'This setting is read-only in this DSH deployment.',
      'settings.reset.label': 'Restore default settings',
      'settings.reset.note': 'Resets only Chatlike’s settings. Conversations and branch history are not changed.',
      'settings.reset.error': 'Could not restore the defaults. Try again.',
      'exportVersions.label': 'Export version conversations',
      'exportVersions.description': 'Export every leaf version with branch history as an independent conversation. This does not uninstall the plugin.',
      'exportVersions.busy': 'Exporting...',
      'exportVersions.done': 'Exported {count} conversations',
      'exportVersions.doneSkipped': 'Exported {count} conversations; skipped {skipped}',
      'exportVersions.none': 'No version conversations to export',
      'exportVersions.error': 'Could not export the version conversations. Try again.',
      'regenerateConfirm.title': 'Confirm regenerate?',
      'regenerateConfirm.confirm': 'Regenerate',
    }

    const ZH = {
      'action.edit': '编辑',
      'action.regenerate': '重新生成',
      'action.retry': '重试',
      'action.hideTurn': '隐藏',
      'action.showTurn': '显示',
      'hidden.badge': '已对模型隐藏',
      'unfinished.badge': '未完成',
      'action.deleteTurn': '删除',
      'branch.previous': '上一个版本',
      'branch.next': '下一个版本',
      'branch.label': '{index}/{total}',
      'branch.current': '第 {index} 个版本，共 {total} 个',
      'clock.md': '{m}月{d}日',
      'clock.ymd': '{y}年{m}月{d}日',
      'edit.title.user': '编辑用户消息',
      'edit.title.assistant': '编辑模型回复',
      'edit.caution.user': '编辑后会重新生成',
      'edit.placeholder': '输入消息…',
      'edit.hint': '{save} 保存 · {newline} 换行',
      'edit.save': '保存',
      'edit.saving': '保存中…',
      'edit.mode.title': '正在编辑消息',
      'edit.mode.editing': '正在编辑',
      'edit.mode.message': '正在编辑第 {turn} 轮消息：“{preview}”',
      'edit.mode.messageWithoutTurn': '正在编辑消息：“{preview}”',
      'edit.mode.exit': '退出编辑模式',
      'edit.mode.locate': '定位到被编辑消息',
      'edit.mode.send': '保存修改并重新生成',
      'edit.mode.attachmentsLoading': '正在载入原消息附件…',
      'edit.mode.attachmentsFailed': '无法载入原消息的附件。',
      'edit.mode.attachmentsNotReady': '附件还在上传，请稍候再试。',
      'editor.region': '回复正文编辑器',
      'editor.undo': '撤销 (Ctrl+Z)',
      'editor.redo': '重做 (Ctrl+Shift+Z)',
      'editor.historyGroup': '撤销与重做',
      'editor.h4': '标题 4',
      'editor.h5': '标题 5',
      'editor.h6': '标题 6',
      'editor.horizontalRule': '分隔线',
      'editor.lineBreak': '换行',
      'editor.inlineMath': '行内公式',
      'editor.blockMath': '块级公式',
      'editor.clearFormatting': '清除格式',
      'editor.actionGroup': '插入与清除格式',
      'editor.tableGroup': '表格工具',
      'editor.tableAddRowBefore': '上方插入行',
      'editor.tableAddRowAfter': '下方插入行',
      'editor.tableDeleteRow': '删除行',
      'editor.tableAddColumnBefore': '左侧插入列',
      'editor.tableAddColumnAfter': '右侧插入列',
      'editor.tableDeleteColumn': '删除列',
      'editor.tableDeleteTable': '删除表格',
      'editor.tableAlignLeft': '整列左对齐',
      'editor.tableAlignCenter': '整列居中',
      'editor.tableAlignRight': '整列右对齐',
      'editor.tableAlignDefault': '清除整列对齐',
      'editor.codeBlockGroup': '代码块工具',
      'editor.codeLanguage': '代码块语言',
      'editor.codeLanguagePrompt': '代码块语言（留空为纯文本）',
      'editor.codeLanguageInvalid': '请输入不含空格或反引号的语言名。',
      'editor.copyCode': '复制',
      'editor.copiedCode': '已复制',
      'editor.bold': '加粗',
      'editor.italic': '斜体',
      'editor.strike': '删除线',
      'editor.inlineCode': '行内代码',
      'editor.link': '链接',
      'editor.inlineGroup': '可叠加的行内样式',
      'editor.blockGroup': '互斥的块样式',
      'editor.h1': '标题 1',
      'editor.paragraph': '正文',
      'editor.h2': '标题 2',
      'editor.h3': '标题 3',
      'editor.bulletedList': '无序列表',
      'editor.numberedList': '有序列表',
      'editor.taskList': '任务列表',
      'editor.quote': '引用块',
      'editor.codeBlock': '代码块',
      'editor.table': '表格',
      'editor.source': 'Markdown 源码',
      'editor.visual': '返回可视化编辑',
      'editor.unsupported': '这段 Markdown 使用了暂不支持可视化编辑的语法，仍可在源码中编辑。',
      'editor.sourceUnavailable': '这段 Markdown 暂时无法切换到可视化编辑。请继续编辑源码或取消。',
      'editor.sourceWithImages': 'Markdown 源码模式无法保留图片的位置。请移除图片或继续使用可视化编辑。',
      'editor.linkPrompt': '链接地址',
      'editor.linkText': '显示文本',
      'editor.removeLink': '移除链接',
      'editor.linkInvalid': '请使用 http(s)、mailto 或本地文件链接。',
      'editor.tablePrompt': '表格列数 x 行数（例如 2x2）',
      'editor.tableInvalid': '请输入 1 到 8 列、1 到 8 行，例如 2x2。',
      'editor.inlineMathPrompt': '行内 LaTeX 公式（$…$）',
      'editor.blockMathPrompt': '块级 LaTeX 公式（$$…$$）',
      'editor.mathRequired': '请输入 LaTeX 公式。',
      'editor.mathInvalid': '无法在这个位置插入公式。',
      'editor.hint': 'Ctrl+Enter 保存 · 代码块内退出代码块 · Esc 取消',
      'editor.sourceLabel': 'Markdown 源码编辑器',
      'editor.apply': '应用',
      'editor.images': '图片',
      'editor.addImage': '添加图片',
      'editor.removeImage': '移除图片',
      'editor.image': '图片',
      'editor.imageInvalid': '这里只能添加 PNG、JPEG、WebP 或 GIF 图片。',
      'editor.imageReadFailed': '无法读取所选图片。',
      'editor.imageTopLevelOnly': '请先把光标放在顶层段落中再插入图片（不能在列表、引用、表格或代码块内插入）。',
      'editor.imageWarning': '实验性：图片仍会保留在回答里并可见，但发往 DeepSeek 时只会以 [image] 文本占位，模型看不到图片内容。',
      'delete.title': '删除',
      'delete.scope': '删除范围',
      'delete.option.current': '删除当前消息',
      'delete.option.currentAndDependents': '删除当前以及后续依赖消息',
      'delete.warning': '删除后无法撤销。',
      'delete.deleting': '删除中…',
      'delete.unflushed': '当前版本已从当前视图移除，但无法确认已写入磁盘；刷新页面或重启后可能恢复。',
      'dialog.cancel': '取消',
      'dialog.close': '关闭',
      'notice.dismiss': '关闭',
      'notice.deletedMerged': '已删除当前版本；后续消息已保留，后续第一个消息已放到被删除版本原来的位置，同轮剩余版本也一并保留。',
      'notice.deletedPromptOnly': '已删除该提问；后续消息保留。',
      'notice.deletedPromptSubtree': '已删除该提问及所有后续消息。',
      'notice.deletedQuestionKept': '提问版本和其它回答版本保留。',
      'notice.deletedQuestionRemoved': '提问版本也一并删除。',
      'notice.deletedReattached': '已删除当前版本；后续消息已保留并重新接续到上一轮。',
      'notice.deletedSubtree': '已删除当前版本及其所有后续消息。',
      'notice.deletedVersion': '已删除当前版本。',
      'notice.edited': '已保存为第 {index}/{total} 个版本。',
      'notice.hidden': '当前版本已对模型隐藏；同轮其它版本各有自己的状态，后续消息和后代不受影响。',
      'notice.regenerated': '已生成新的回答版本，第 {index}/{total} 个。',
      'notice.regenerateAbortedKept': '重新生成已停止；这次尝试已作为未完成版本保留。',
      'notice.regenerateFailedKept': '重新生成失败；这次尝试已作为未完成版本保留。',
      'notice.shown': '当前版本已恢复模型读取。',
      'error.busy': '会话正在生成或压缩中，请稍后再试。',
      'error.pending': '这个会话已有操作正在进行，请稍候。',
      'error.editingLocked': '请先退出编辑模式，再编辑、重新生成、删除、隐藏或切换版本。',
      'error.goalLocked': '这条消息位于目标相关的对话路径中，当前为只读，不能编辑或切换版本。',
      'error.stale': '这条消息已经不在当前上下文中。',
      'error.unavailable': '当前无法操作这一轮消息。',
      'error.empty': '消息正文不能为空。',
      'error.unsupported': '当前会话或消息类型不支持这个操作。',
      'error.multiText': '这条消息包含多个文本块，直接编辑会打乱内容顺序。',
      'error.branchFailed': '无法保存或切换版本。',
      'error.deleteFailed': '无法删除当前选中的版本。',
      'error.visibilityFailed': '无法改变模型是否可以读取当前版本。',
      'error.visibilityFlush': '无法确认这次的隐藏状态已写入磁盘；刷新页面后可能回退。',
      'error.service': '所需的 DSH 服务当前不可用。',
      'error.forbidden': '这个操作只能从本机 DSH 窗口发起。',
      'error.invalid': '请求内容无效。',
      'error.tooLarge': '消息内容过大。',
      'error.workspaceAttach': '分支已创建，但未能加入工作区，可能不会出现在侧边栏中。',
      'error.storage': '无法读写分支存储，请检查 DSH 的存储服务。',
      'error.network': '无法连接到 DSH 会话服务。',
      'error.editUnavailable': '这条消息暂时不能创建新版本；需要一轮完整的问答，并且被编辑的一侧只有一个文本块。',
      'error.regenerateUnavailable': '这条回答暂时不能重新生成；回答和对应提问都需要有可编辑的文本。',
      'error.regenerateFailed': '重新生成失败。',
      'error.regenerateAborted': '重新生成已取消。',
      'error.nativeRequired': '这个未完成回答需要走原生流式路径；带文件附件或当前会话代理不可用，暂时无法重试。',
      'error.attachmentFailed': '无法为重新生成准备编辑后的消息附件。',
      'error.unfinishedNotPreserved': '这次未完成尝试未能保存为分支版本（生成期间分支可能发生了变化）。',
      'error.branchUpdateFailed': '新回答仍留在对话表面，但未能记录为分支版本；刷新对话后会再次尝试补齐。',
      'error.nativeTimeoutKept': '原生回合未在等待时间内结束；它会保留在对话表面，待停止后刷新以补建分支版本。',
      'error.treeInconsistent': '当前显示的分支路径与保存的分支树不一致，请刷新对话后重试。',
      'composer.branchBusy': '正在更新分支或直接重生成，请稍候。',
      'error.branchFlush': '版本已经切换，但无法确认会话日志已写入磁盘；刷新后可能回退。',
      'error.generationLost': '重新生成的结果没有保存；生成过程可能被中断。',
      'error.recoveryPending': '一次中断的原生重新生成未能自动完成恢复。请刷新对话；如果仍然存在，先检查会话日志再进行分支操作。',
      'error.generic': '操作失败。',
      'settings.boldUi.title': '加粗 Chatlike 的按钮图标',
      'settings.boldUi.description': '加粗 Chatlike 在消息操作栏里的图标和箭头，让按钮更醒目，也提醒你留意点击，帮助减少误触。关闭后图标大小和排列不变，只换回普通线宽。',
      'settings.boldUi.error': '无法保存这个设置，请重试。',
      'settings.boldUi.readOnly': '当前 DSH 部署将此设置设为只读。',
      'settings.chatModeOnly.title': '仅在聊天模式中显示 Chatlike UI',
      'settings.chatModeOnly.description': '开启后，只有使用聊天模式的对话才显示 Chatlike 的消息按钮、版本切换器和隐藏标记；标准模式、创造模式等其他模式保持 DSH 原生界面。关闭时所有模式都显示 Chatlike。默认关闭。',
      'settings.chatModeOnly.error': '无法保存这个设置，请重试。',
      'settings.chatModeOnly.readOnly': '当前 DSH 部署将此设置设为只读。',
      'settings.confirmRegenerate.title': '重新生成前确认',
      'settings.confirmRegenerate.description': '点击消息操作栏的“重新生成”或未完成回答的“重试”时，先弹出确认窗口。重新生成会发送真实的模型请求，可能调用工具、消耗用量并产生实际副作用。用输入框的圆形铅笔保存提问编辑会直接进入保存并重新生成流程，不再重复询问。默认关闭。',
      'settings.confirmRegenerate.error': '无法保存这个设置，请重试。',
      'settings.confirmRegenerate.readOnly': '当前 DSH 部署将此设置设为只读。',
      'settings.assistantImageTextEnabled.title': '将模型消息中的图片映射成文本',
      'settings.assistantImageTextEnabled.description': '建议开启。仅对 DeepSeek 请求生效：发送前把 assistant 消息中的每个图片块原位替换成下方的文本，避免 UNSUPPORTED_CONTENT。聊天记录、编辑器和其他 provider 不变，但模型只看到替换文本，看不到图片内容。关闭后，后续包含 assistant 图片的 DeepSeek 轮次很可能报错。默认开启。',
      'settings.assistantImageTextEnabled.error': '无法保存这个设置，请重试。',
      'settings.assistantImageTextEnabled.readOnly': '当前 DSH 部署将此设置设为只读。',
      'settings.assistantImageText.title': '替换文本',
      'settings.assistantImageText.description': '开启映射时用来替代每张 assistant 图片的文本。默认：[image]。',
      'settings.assistantImageText.saveLabel': '保存文本',
      'settings.assistantImageText.error': '无法保存这个设置，请重试。',
      'settings.assistantImageText.readOnly': '当前 DSH 部署将此设置设为只读。',
      'settings.reset.label': '恢复默认设置',
      'settings.reset.note': '只恢复 Chatlike 的设置，不会改动对话内容或分支历史。',
      'settings.reset.error': '无法恢复默认设置，请重试。',
      'exportVersions.label': '导出各版本会话',
      'exportVersions.description': '把带版本历史的每个分支叶子版本导出成独立会话。不会卸载插件。',
      'exportVersions.busy': '正在导出…',
      'exportVersions.done': '已导出 {count} 个会话',
      'exportVersions.doneSkipped': '已导出 {count} 个会话，跳过 {skipped} 个',
      'exportVersions.none': '没有可导出的版本会话',
      'exportVersions.error': '导出失败，请重试。',
      'regenerateConfirm.title': '确认重新生成？',
      'regenerateConfirm.confirm': '确认重新生成',
    }

    const CSS = `
[data-dshcl-hidden="1"]{display:none!important}
/* DSH's built-in history pager can leave a materialized Chatlike path half reloaded. */
html:not([data-dshcl-ui-visible="0"]) [data-chat-history]{display:none!important}
html[data-dshcl-ui-visible="0"] .dshcl-backdrop,html[data-dshcl-ui-visible="0"] .dshcl-notice{display:none!important}
[class*="_actions"]:has(.dshcl-branch-group){opacity:1!important}
[class*="_actions"]:has(.dshcl-hidden-tag){opacity:1!important}
[class*="_actions"]:has(.dshcl-unfinished-tag){opacity:1!important}
[class*="_actions"]:has(.dshcl-editing-badge){opacity:1!important}
[data-dshcl-reveal="1"] [class*="_actions"]{opacity:1!important}
/* Host message actions are flex: lift the switcher left of copy/feedback, after the user clock. */
[data-clock="start"]:has(.dshcl-branch-group)>:first-child{order:-2}
.dshcl-actions{display:inline-flex;align-items:center;gap:8px}
.dshcl-branch-group{display:inline-flex;align-items:center;order:-1}
.dshcl-branch-label{font-size:12px;line-height:1;color:var(--dsw-alias-label-secondary);padding:0 2px;font-variant-numeric:tabular-nums;user-select:none;white-space:nowrap}
.dshcl-hidden-tag,.dshcl-unfinished-tag{display:inline-flex;align-items:center;height:22px;padding:0 7px;border:1px solid var(--dsw-alias-border-l1);border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 4%,transparent);color:var(--dsw-alias-label-secondary);font-size:11px;line-height:1;white-space:nowrap;margin-right:2px;user-select:none}
.dshcl-editing-badge{display:inline-flex;align-items:center;height:22px;padding:0 8px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 28%,var(--dsw-alias-border-l1));border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,transparent);color:var(--dsw-alias-brand-primary);font-size:11px;line-height:1;white-space:nowrap;margin-right:2px;user-select:none}
.dshcl-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer}
.dshcl-icon-btn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dshcl-icon-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dshcl-icon-btn[aria-disabled="true"]{opacity:.45;cursor:default}
.dshcl-icon-btn[aria-disabled="true"]:hover{background:transparent;color:var(--dsw-alias-label-secondary)}
.dshcl-icon{display:inline-flex;pointer-events:none}
.dshcl-icon svg{width:calc(18px + var(--dsh-content-font-delta,0px));height:calc(18px + var(--dsh-content-font-delta,0px));flex:none}
[data-clock="start"] .dshcl-icon svg{width:calc(17px + var(--dsh-content-font-delta,0px));height:calc(17px + var(--dsh-content-font-delta,0px))}
html[data-dshcl-ui-weight="regular"] .dshcl-icon svg{stroke-width:1.05}
.dshcl-setting-row{display:flex;justify-content:space-between;align-items:center;gap:24px;padding:16px 0;border-bottom:.5px solid var(--dsw-alias-border-l2)}
.dshcl-setting-copy{min-width:0}
.dshcl-setting-title{font-size:14px;line-height:20px}
.dshcl-setting-description{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dshcl-setting-readonly{margin-top:4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
.dshcl-setting-error{margin-top:4px;color:var(--dsw-alias-state-error-primary);font-size:12px;line-height:18px}
.dshcl-setting-switch{box-sizing:border-box;flex:none;width:36px;height:20px;padding:2px;border:0;border-radius:999px;background:var(--dsw-alias-border-l3);cursor:pointer;position:relative}
.dshcl-setting-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary)}
.dshcl-setting-switch:disabled{cursor:default;opacity:.5}
.dshcl-setting-switch:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.dshcl-setting-thumb{display:block;width:16px;height:16px;border-radius:50%;background:var(--dsw-alias-switch-thumb);transition:transform .12s}
.dshcl-setting-switch[aria-checked="true"] .dshcl-setting-thumb{background:var(--dsw-alias-label-primary-foreground);transform:translate(16px)}
.dshcl-setting-row-text{flex-wrap:wrap}
.dshcl-setting-text-control{display:flex;align-items:center;flex:none;gap:8px;max-width:100%}
.dshcl-setting-input{box-sizing:border-box;width:180px;max-width:60vw;height:32px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:13px}
.dshcl-setting-input:focus-visible{outline:var(--dsw-focus-ring-width) solid var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary));outline-offset:2px}
.dshcl-setting-input:disabled{opacity:.5}
.dshcl-settings-footer{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;padding-top:12px}
.dshcl-settings-note{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:18px}
[class*="_detailActions"]:has(.dshcl-export-action){flex-wrap:wrap;row-gap:8px}
.dshcl-export-action{display:inline-flex;align-items:center;flex-wrap:wrap;gap:6px 8px;min-width:0}
.dshcl-export-button{height:28px;padding:0 10px;font-size:12px}
.dshcl-export-status{color:var(--dsw-alias-label-secondary);font-size:12px;line-height:16px}
.dshcl-export-error{color:var(--dsw-alias-state-error-primary)}
/* Edit mode reuses the native composer; only its submit glyph becomes Chatlike's pencil. */
[data-conversation-session]:has(.dshcl-edit-submit) [data-composer-card] button[class$="_primary"]{visibility:hidden!important;pointer-events:none!important}
/* The edit strip is a normal conversation.input.dock card, matching GoalBar's row. */
.dshcl-edit-dock{box-sizing:border-box;flex:none;width:calc(100% - var(--dsh-composer-side-clearance) - var(--dsh-composer-side-clearance) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));max-width:calc(var(--dsh-composer-card-max-width) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset) - var(--dsh-composer-dock-inset));margin:0 auto}
.dshcl-edit-dock-bar{position:relative;isolation:isolate;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;max-width:calc(var(--dsh-composer-card-max-width) - 4 * var(--dsh-composer-dock-inset));height:36px;margin:0 auto;padding:4px 5px 4px 12px;border:0;--dsw-elevation-stroke-color:var(--dsw-alias-border-l1);border-radius:var(--dsw-radius-md);box-shadow:var(--dsw-elevation-panel)}
.dshcl-edit-dock-bar::before{position:absolute;z-index:-1;inset:0;border-radius:inherit;background:var(--dsw-specific-menu);backdrop-filter:var(--dsw-menu-backdrop-filter);content:'';pointer-events:none}
.dshcl-edit-dock-glyph{display:inline-flex;flex:none;align-items:center;justify-content:center;color:var(--dsw-alias-label-tertiary)}
.dshcl-edit-dock-glyph svg{display:block;width:14px;height:14px}
.dshcl-edit-dock-title{flex:none;font-size:13px;line-height:24px;font-weight:500;color:var(--dsw-alias-label-primary);white-space:nowrap}
.dshcl-edit-dock-detail,.dshcl-edit-dock-error{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;line-height:20px}
.dshcl-edit-dock-detail{color:var(--dsw-alias-label-secondary)}
.dshcl-edit-dock-error{color:var(--dsw-alias-state-error-primary)}
.dshcl-edit-dock-actions{display:inline-flex;align-items:center;gap:2px;flex:none;margin-left:auto}
.dshcl-edit-dock-locate,.dshcl-edit-dock-close{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:999px;corner-shape:round;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:18px;line-height:1;cursor:pointer}
.dshcl-edit-dock-locate svg{display:block;width:15px;height:15px}
.dshcl-edit-dock-locate:hover:not(:disabled),.dshcl-edit-dock-close:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dshcl-edit-dock-locate:disabled,.dshcl-edit-dock-close:disabled{opacity:.4;cursor:default}
.dshcl-edit-dock-locate:focus-visible,.dshcl-edit-dock-close:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dshcl-edit-submit{position:absolute;right:8px;bottom:8px;z-index:5;display:grid;place-items:center;width:32px;height:32px;padding:0;border:0;border-radius:999px;corner-shape:round;background:var(--dsw-alias-button-info-fill);color:var(--dsw-alias-label-on-color);cursor:pointer;transition:background-color 100ms ease}
.dshcl-edit-submit:hover:not(:disabled){background:var(--dsw-alias-button-info-hover)}
.dshcl-edit-submit:disabled{opacity:.4;cursor:default}
.dshcl-edit-submit:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dshcl-backdrop{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;background:var(--dsw-alias-bg-mask-1);backdrop-filter:var(--dsw-mask-blur);pointer-events:auto}
.dshcl-dialog{box-sizing:border-box;width:min(560px,100%);max-height:min(82vh,720px);overflow:auto;border:1px solid var(--dsw-alias-border-l1);border-radius:12px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);padding:20px;box-shadow:var(--dsw-elevation-prominent)}
.dshcl-dialog h2{margin:0 0 10px;font-size:17px;line-height:1.35;font-weight:600}
.dshcl-dialog-header{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:10px}
.dshcl-dialog-header h2{margin:0}
.dshcl-dialog-close{flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:18px;line-height:1;cursor:pointer}
.dshcl-dialog-close:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dshcl-dialog-close:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dshcl-dialog-close[aria-disabled="true"]{opacity:.45;cursor:default}
.dshcl-dialog p{margin:0 0 10px;font-size:13px;line-height:1.6;color:var(--dsw-alias-label-secondary)}
.dshcl-dialog p.dshcl-warning{color:var(--dsw-alias-state-error-primary)}
.dshcl-dialog textarea{box-sizing:border-box;width:100%;min-height:160px;resize:vertical;margin:4px 0 0;padding:10px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;line-height:1.55}
.dshcl-dialog textarea:focus{outline:none;border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 25%,transparent)}
.dshcl-delete-options{display:grid;gap:8px;margin:8px 0 12px;padding:10px 12px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;min-width:0}
.dshcl-delete-options legend{padding:0 4px;color:var(--dsw-alias-label-secondary);font-size:12px;line-height:1.5}
.dshcl-delete-options[disabled]{opacity:.6}
.dshcl-delete-options .dshcl-delete-option{display:flex;align-items:flex-start;gap:8px;cursor:pointer;user-select:none}
.dshcl-delete-options[disabled] .dshcl-delete-option{cursor:default}
.dshcl-delete-options .dshcl-delete-option *{cursor:inherit}
.dshcl-delete-option input{flex:none;margin:3px 0 0;accent-color:var(--dsw-alias-brand-primary)}
.dshcl-delete-option-title{color:var(--dsw-alias-label-primary);font-size:13px;line-height:1.45}
.dshcl-error{margin:10px 0 0!important;color:var(--dsw-alias-state-error-primary)!important}
.dshcl-dialog-footer{display:flex;align-items:center;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:14px}
.dshcl-hint{margin-right:auto!important;font-size:12px!important;color:var(--dsw-alias-label-secondary)!important}
.dshcl-btn{height:32px;padding:0 14px;border:1px solid transparent;border-radius:8px;font:inherit;font-size:13px;cursor:pointer;background:transparent;color:var(--dsw-alias-label-primary)}
.dshcl-btn:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dshcl-btn:disabled,.dshcl-btn[aria-disabled="true"]{opacity:.5;cursor:default}
.dshcl-btn-secondary{border-color:var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.dshcl-btn-primary{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base)}
.dshcl-btn-danger{background:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-bg-base)}
.dshcl-notice{position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:10001;display:flex;align-items:center;gap:10px;max-width:min(520px,calc(100vw - 32px));padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-overlay);color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent);font-size:13px;line-height:1.5;pointer-events:auto}
.dshcl-notice-text{min-width:0}
.dshcl-notice-action{flex:none;padding:3px 9px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:transparent;color:var(--dsw-alias-brand-primary);font:inherit;font-size:12px;cursor:pointer}
.dshcl-notice-action:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dshcl-notice-action:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.dshcl-notice-close{border:0;background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;font-size:16px;line-height:1;padding:2px 4px;border-radius:4px}
.dshcl-notice-close:hover{color:var(--dsw-alias-label-primary)}
.dshcl-inline-shell{display:flex;flex-direction:column;width:100%;max-width:100%;min-width:0;margin-top:16px;gap:6px}
.dshcl-inline-request{display:flex;flex-wrap:wrap;align-items:center;gap:6px;box-sizing:border-box;width:100%;padding:6px 8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2)}
.dshcl-inline-request-label{display:flex;align-items:center;gap:6px;flex:1 1 220px;min-width:0;font-size:12px;line-height:18px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dshcl-inline-request-input{flex:1 1 130px;min-width:100px;box-sizing:border-box;height:28px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;outline:none}
.dshcl-inline-request-input:focus{border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 20%,transparent)}
.dshcl-inline-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:3px 4px;box-sizing:border-box;width:100%;padding:5px 6px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dshcl-inline-tool{display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;padding:0 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:6px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary);font:inherit;font-size:12px;font-weight:500;line-height:1;white-space:nowrap;cursor:pointer;user-select:none}
.dshcl-inline-tool:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dshcl-inline-tool:disabled{opacity:.45;cursor:default}
.dshcl-inline-tool:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:1px}
.dshcl-inline-tool[aria-pressed="true"]{border-color:color-mix(in srgb,var(--dsw-alias-brand-primary) 50%,var(--dsw-alias-border-l2));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 14%,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-brand-primary)}
.dshcl-inline-tool-group{display:inline-flex;align-items:center;flex-wrap:wrap;gap:3px;min-width:0}
.dshcl-inline-subtoolbar{display:flex;flex-wrap:wrap;align-items:center;gap:3px 4px;box-sizing:border-box;width:100%;padding:4px 6px;border:1px dashed var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-primary)}
.dshcl-inline-subtoolbar-label{margin:0 4px 0 2px;font-size:11px;line-height:18px;color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dshcl-inline-tool[data-role="strong"]{font-weight:700}
.dshcl-inline-tool[data-role="italic"]{font-style:italic}
.dshcl-inline-tool[data-role="strike"]{text-decoration:line-through}
.dshcl-inline-tool[data-role="inlineCode"]{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.dshcl-inline-tool-separator{width:1px;height:18px;margin:0 3px;background:var(--dsw-alias-border-l2);flex:none}
.dshcl-inline-toolbar-spacer{flex:1 1 8px}
.dshcl-inline-tool-primary{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);font-weight:600}
.dshcl-inline-tool-primary:hover:not(:disabled){background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-bg-base);opacity:.9}
.dshcl-inline-note,.dshcl-inline-error{margin:0;font-size:12px;line-height:18px}
.dshcl-inline-note{color:var(--dsw-alias-label-secondary)}
.dshcl-inline-error{color:var(--dsw-alias-state-error-primary)}
.dshcl-inline-editor{box-sizing:border-box;width:100%;max-width:100%;min-width:0;min-height:2.8em;margin:0;padding:0;border:0;border-radius:0;background:transparent;text-align:left;white-space:normal;outline:none;caret-color:var(--dsw-alias-brand-primary)}
.dshcl-inline-editor:focus-visible{outline:none}
.dshcl-inline-editor .ProseMirror,.dshcl-inline-editor .ProseMirror:focus,.dshcl-inline-editor .ProseMirror:focus-visible{outline:none !important}
.dshcl-inline-editor:not(.dshcl-native-markdown){color:var(--dsw-alias-label-primary);font-size:14px;line-height:1.65;letter-spacing:0;overflow-wrap:anywhere}
.dshcl-inline-editor:not(.dshcl-native-markdown) > :first-child{margin-top:0}
.dshcl-inline-editor:not(.dshcl-native-markdown) > :last-child{margin-bottom:0}
.dshcl-inline-editor:not(.dshcl-native-markdown) p{margin:0 0 .6em;white-space:pre-wrap}
.dshcl-inline-editor:not(.dshcl-native-markdown) :is(h1,h2,h3,h4,h5,h6){margin:.65em 0 .35em;font-weight:600;line-height:1.35}
.dshcl-inline-editor:not(.dshcl-native-markdown) h1{font-size:1.55em}
.dshcl-inline-editor:not(.dshcl-native-markdown) h2{font-size:1.35em}
.dshcl-inline-editor:not(.dshcl-native-markdown) h3{font-size:1.18em}
.dshcl-inline-editor:not(.dshcl-native-markdown) :is(h4,h5,h6){font-size:1em}
.dshcl-inline-editor:not(.dshcl-native-markdown) :is(ul,ol){margin:.35em 0 .7em;padding-left:1.6em}
.dshcl-inline-editor:not(.dshcl-native-markdown) li{padding-left:.15em;margin:.12em 0}
.dshcl-inline-editor ul[data-type="taskList"]{list-style:none;padding-left:0}
.dshcl-inline-editor ul[data-type="taskList"] li{display:flex;align-items:flex-start;gap:6px;padding-left:0}
.dshcl-inline-editor ul[data-type="taskList"] li>label{display:inline-flex;flex:none;align-items:center;margin-top:.28em;user-select:none}
.dshcl-inline-editor ul[data-type="taskList"] li>label input{margin:0;accent-color:var(--dsw-alias-brand-primary)}
.dshcl-inline-editor ul[data-type="taskList"] li>div{flex:1 1 auto;min-width:0}
.dshcl-inline-editor ul[data-type="taskList"] li>div>p:first-child{margin-top:0}
.dshcl-inline-editor ul[data-type="taskList"] li>div>p:last-child{margin-bottom:0}
.dshcl-inline-editor .tiptap-mathematics-render{display:inline-block}
.dshcl-inline-editor .tiptap-mathematics-render[data-type="block-math"]{display:block;margin:.6em 0;text-align:center}
.dshcl-inline-editor:not(.dshcl-native-markdown) blockquote{margin:.45em 0 .75em;padding:.05em 0 .05em .85em;border-left:3px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary)}
.dshcl-inline-editor:not(.dshcl-native-markdown) blockquote p{margin:.3em 0}
.dshcl-inline-editor pre{box-sizing:border-box;max-width:100%;margin:.55em 0 .8em;padding:10px 12px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);overflow-x:auto;white-space:pre-wrap;overflow-wrap:anywhere;tab-size:2}
.dshcl-inline-editor:not(.dshcl-native-markdown) code{padding:.08em .32em;border-radius:4px;background:var(--dsw-alias-bg-layer-2);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:.93em}
.dshcl-inline-editor pre code{padding:0;border:0;background:transparent;font-size:.92em}
.dshcl-inline-editor .dshcl-code-block{--dsl-code-block-banner-background-color:var(--dsw-alias-markdown-code-block-banner);--dsl-code-block-border-radius:var(--dsw-radius-lg);--dsl-code-block-content-font:var(--dsw-font-markdown-code-block);--dsl-code-block-background:var(--dsw-alias-markdown-code-block);position:relative;margin:16px 0;color:var(--dsw-alias-label-primary);border-radius:var(--dsl-code-block-border-radius)}
.dshcl-inline-editor .dshcl-code-block:not(:last-child){margin-bottom:11px}
.dshcl-inline-editor .dshcl-code-banner{background:var(--dsl-code-block-banner-background-color);padding:9px 14px;display:flex;justify-content:space-between;align-items:center;gap:12px;font:11px/18px var(--dsw-font-family);border-top-left-radius:var(--dsl-code-block-border-radius);border-top-right-radius:var(--dsl-code-block-border-radius)}
.dshcl-inline-editor .dshcl-code-language{color:var(--dsw-alias-label-primary);font-family:var(--ds-font-family-code);font-size:11px;line-height:18px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dshcl-inline-editor .dshcl-code-actions{display:flex;align-items:center;flex-shrink:0}
.dshcl-inline-editor .dshcl-code-copy{background-color:transparent;border:none;padding:0;margin:0;color:inherit;cursor:pointer;font:inherit}
.dshcl-inline-editor .dshcl-code-block pre{font:var(--dsl-code-block-content-font);padding:16px;margin:0 !important;overflow-x:auto;white-space:pre-wrap;word-break:break-all;background:var(--dsl-code-block-background);border:0;border-radius:0 0 var(--dsl-code-block-border-radius) var(--dsl-code-block-border-radius);font-size:inherit}
.dshcl-inline-editor .dshcl-code-block pre code{font:inherit;background:none;padding:0;border:0;font-size:inherit}
.dshcl-inline-editor:not(.dshcl-native-markdown) a{color:var(--dsw-alias-brand-primary);text-decoration:underline;text-underline-offset:2px;cursor:pointer}
.dshcl-inline-editor:not(.dshcl-native-markdown) del{opacity:.75}
.dshcl-inline-editor:not(.dshcl-native-markdown) hr{margin:.9em 0;border:0;border-top:1px solid var(--dsw-alias-border-l2)}
.dshcl-inline-editor .tableWrapper{max-width:100%;overflow-x:auto;overscroll-behavior-x:contain}
.dshcl-inline-editor .tableWrapper table{border-collapse:collapse;table-layout:auto;width:100%;max-width:none;margin:.5em 0 .8em}
.dshcl-inline-editor .tableWrapper:has(th:nth-child(4)) table{width:max-content;max-width:max-content}
.dshcl-inline-editor .tableWrapper th{text-align:start;padding:10px 16px;border:0;border-bottom:.5px solid var(--dsw-alias-border-l3);font:var(--dsw-font-markdown-table-head);max-width:min(30vw,320px);min-width:100px;vertical-align:top;background:transparent}
.dshcl-inline-editor .tableWrapper td{padding:10px 16px;border:0;border-bottom:.5px solid var(--dsw-alias-border-l2);font:var(--dsw-font-markdown-table);max-width:min(30vw,320px);min-width:100px;vertical-align:top}
.dshcl-inline-editor .tableWrapper th:first-child,.dshcl-inline-editor .tableWrapper td:first-child{padding-left:0}
.dshcl-inline-editor .tableWrapper td:last-child{padding-right:0}
.dshcl-inline-editor .tableWrapper p{margin:0 !important}
.dshcl-inline-editor .tableWrapper table code{font-size:11px}
.dshcl-inline-editor th[data-dshcl-align="center"],.dshcl-inline-editor td[data-dshcl-align="center"]{text-align:center}
.dshcl-inline-editor th[data-dshcl-align="right"],.dshcl-inline-editor td[data-dshcl-align="right"]{text-align:right}
.dshcl-inline-source{display:block;padding:0;border:0;background:transparent;box-shadow:none}
.dshcl-inline-source-input{display:block;box-sizing:border-box;width:100%;min-height:180px;max-height:65vh;resize:vertical;padding:9px 12px;border:1px solid color-mix(in srgb,var(--dsw-alias-brand-primary) 48%,var(--dsw-alias-border-l1));border-radius:8px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:13px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;tab-size:2}
.dshcl-inline-source-input:focus{outline:none;border-color:var(--dsw-alias-brand-primary);box-shadow:0 0 0 2px color-mix(in srgb,var(--dsw-alias-brand-primary) 24%,transparent)}
.dshcl-inline-image-add{cursor:pointer}
.dshcl-inline-image-add[aria-disabled="true"]{opacity:.45;cursor:default;pointer-events:none}
.dshcl-inline-image-input{display:none}
.dshcl-inline-editor .dshcl-inline-image-node{display:block;box-sizing:border-box;max-width:min(240px,100%);max-height:240px;margin:16px 0;border:.5px solid var(--dsw-alias-border-l2-darkmode-thin);border-radius:var(--dsw-radius-xl);background:var(--dsw-alias-interactive-bg-hover);object-fit:cover}
/* A text block after an image starts a new native MarkdownText root in DSH,
   so its first child has no top margin. Tiptap merges both into one document;
   restore the heading reset so an h1–h6 does not gain an extra 32px gap. */
.dshcl-inline-editor .dshcl-inline-image-node + :is(h1,h2,h3,h4,h5,h6){margin-top:0 !important}
/* DSH switches a contiguous image run to 64px gallery tiles. */
.dshcl-inline-editor .dshcl-inline-image-node:has(+ .dshcl-inline-image-node),.dshcl-inline-editor .dshcl-inline-image-node + .dshcl-inline-image-node{width:64px;height:64px;min-width:64px;min-height:64px;object-fit:cover}
.dshcl-inline-editor .dshcl-inline-image-node:has(+ .dshcl-inline-image-node){margin-bottom:10px}
.dshcl-inline-editor .dshcl-inline-image-node + .dshcl-inline-image-node{margin-top:10px}
.dshcl-inline-images{display:flex;flex-wrap:wrap;gap:6px;align-items:flex-start}
.dshcl-inline-image{display:inline-flex;align-items:center;gap:6px;max-width:100%;min-height:34px;padding:3px 4px 3px 4px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:12px}
.dshcl-inline-image-glyph{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border-radius:5px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-tertiary);font-size:15px;flex:none}
.dshcl-inline-image-name{max-width:180px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary)}
.dshcl-inline-image-type{opacity:.65;white-space:nowrap}
.dshcl-inline-image-remove{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:0;border-radius:5px;background:transparent;color:var(--dsw-alias-label-secondary);font-size:16px;line-height:1;cursor:pointer;flex:none}
.dshcl-inline-image-remove:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dshcl-inline-image-remove:disabled{opacity:.45;cursor:default}
/* Visual editing makes DSH's own Markdown DOM editable instead of replacing it. */
`

    // ---------------------------------------------------------------------
    // Inline reply editor. Markdown is parsed into a deliberately small set
    // of semantic editor nodes. The same subset is serialized after DOM
    // editing, so arbitrary model replies can be inspected before they are
    // opened: unsupported Markdown falls back to source editing.
    // ---------------------------------------------------------------------
    const EDITOR_VOID_TAGS = new Set(['br', 'hr', 'img', 'input', 'meta', 'link', 'area', 'base', 'col', 'embed', 'param', 'source', 'track', 'wbr'])
    const EDITOR_BLOCK_TAGS = new Set(['p', 'div', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li', 'blockquote', 'pre', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td', 'hr', 'section', 'article'])

    function editorEscapeHtml(value) {
      return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
    }

    function editorDecodeHtml(value) {
      return String(value).replace(/&(?:#x([0-9a-f]+)|#(\d+)|(amp|lt|gt|quot|apos|nbsp));/gi, (all, hex, decimal, named) => {
        if (hex !== undefined) {
          const point = Number.parseInt(hex, 16)
          return Number.isFinite(point) && point >= 0 && point <= 0x10ffff ? String.fromCodePoint(point) : all
        }
        if (decimal !== undefined) {
          const point = Number.parseInt(decimal, 10)
          return Number.isFinite(point) && point >= 0 && point <= 0x10ffff ? String.fromCodePoint(point) : all
        }
        switch (String(named).toLowerCase()) {
          case 'amp': return '&'
          case 'lt': return '<'
          case 'gt': return '>'
          case 'quot': return '"'
          case 'apos': return "'"
          case 'nbsp': return '\u00a0'
          default: return all
        }
      })
    }

    function editorParseAttributes(raw) {
      const attrs = {}
      const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g
      let match
      while ((match = re.exec(String(raw))) !== null) {
        attrs[match[1].toLowerCase()] = editorDecodeHtml(match[2] ?? match[3] ?? match[4] ?? '')
      }
      return attrs
    }

    /** Parse browser innerHTML into tiny plain objects; enough for editor output, not a general HTML parser. */
    function editorParseHtml(html) {
      const root = { tag: '#root', attrs: {}, children: [] }
      const stack = [root]
      const re = /<!--[\s\S]*?-->|<\/\s*([a-zA-Z][\w:-]*)\s*>|<\s*([a-zA-Z][\w:-]*)([^<>]*?)>|([^<]+)/g
      let match
      while ((match = re.exec(String(html))) !== null) {
        if (match[1] !== undefined) {
          const tag = match[1].toLowerCase()
          for (let index = stack.length - 1; index > 0; index -= 1) {
            if (stack[index].tag === tag) {
              stack.length = index
              break
            }
          }
          continue
        }
        if (match[2] !== undefined) {
          const tag = match[2].toLowerCase()
          const raw = match[3] ?? ''
          const node = { tag, attrs: editorParseAttributes(raw), children: [] }
          stack[stack.length - 1].children.push(node)
          if (!EDITOR_VOID_TAGS.has(tag) && !/\/\s*$/.test(raw)) stack.push(node)
          continue
        }
        if (match[4] !== undefined) stack[stack.length - 1].children.push({ text: editorDecodeHtml(match[4]) })
      }
      return root
    }

    function editorTextOf(node) {
      if (node === undefined) return ''
      if (node.text !== undefined) return node.text
      return (node.children ?? []).map(editorTextOf).join('')
    }

    function editorInlineTextEscape(value) {
      return String(value).replace(/\u00a0/g, ' ').replace(/\\/g, '\\\\')
        .replace(/([`*_[\]~<>$])/g, '\\$1')
    }

    function editorCodeSpan(value) {
      const text = String(value).replace(/\n/g, ' ')
      let run = 1
      for (const match of text.matchAll(/`+/g)) run = Math.max(run, match[0].length)
      const delimiter = '`'.repeat(run)
      const pad = /^[` ]|[` ]$/.test(text) ? ' ' : ''
      return `${delimiter}${pad}${text}${pad}${delimiter}`
    }

    function editorInlineFromNode(node) {
      if (node.text !== undefined) return editorInlineTextEscape(node.text)
      const tag = node.tag
      if (tag === 'svg' || node.attrs?.['data-text-interaction-exclude'] !== undefined
        || node.attrs?.['data-code-block-banner'] !== undefined) return ''
      const children = node.children ?? []
      const inner = () => children.map(editorInlineFromNode).join('')
      if (tag === 'br') return '\n'
      if (tag === 'strong' || tag === 'b') return `**${inner()}**`
      if (tag === 'em' || tag === 'i') return `*${inner()}*`
      if (tag === 'del' || tag === 's' || tag === 'strike') return `~~${inner()}~~`
      if (tag === 'code' && (node.attrs?.class ?? '').split(/\s+/).every(name => !name.startsWith('language-'))) {
        return editorCodeSpan(editorTextOf(node))
      }
      if (tag === 'a') {
        const href = node.attrs?.href ?? ''
        if (href === '') return inner()
        const destination = /[\s()<>]/.test(href) ? `<${href.replace(/>/g, '%3E')}>` : href
        return `[${inner() || editorInlineTextEscape(href)}](${destination})`
      }
      if (tag === 'span' && node.attrs?.['data-type'] === 'inline-math') {
        const latex = String(node.attrs?.['data-latex'] ?? '')
        return latex === '' ? '' : `$${latex}$`
      }
      if (tag === 'span') {
        const style = node.attrs?.style ?? ''
        let text = inner()
        if (/font-weight\s*:\s*(?:bold|[6-9]00)/i.test(style)) text = `**${text}**`
        if (/font-style\s*:\s*italic/i.test(style)) text = `*${text}*`
        if (/text-decoration[^;]*line-through/i.test(style)) text = `~~${text}~~`
        return text
      }
      if (EDITOR_BLOCK_TAGS.has(tag) && tag !== 'p' && tag !== 'div') return inner()
      return inner()
    }

    function editorClosingDelimiter(source, delimiter, from) {
      let at = source.indexOf(delimiter, from)
      while (at >= 0) {
        let slashes = 0
        for (let index = at - 1; index >= 0 && source[index] === '\\'; index -= 1) slashes += 1
        if (slashes % 2 === 0) return at
        at = source.indexOf(delimiter, at + 1)
      }
      return -1
    }

    function editorInlineMathMatch(source, index) {
      let run = 1
      while (source[index + run] === '$') run += 1
      if (run > 2) return undefined
      if (run === 1 && index > 0 && /[A-Za-z0-9`\\]/.test(source[index - 1])) return undefined
      let at = index + run
      while (at < source.length) {
        if (source[at] === '\\') { at += 2; continue }
        if (source[at] !== '$') { at += 1; continue }
        let close = 1
        while (source[at + close] === '$') close += 1
        if (close === run) {
          const latex = source.slice(index + run, at)
          const after = source[at + close] ?? ''
          if (latex.trim() !== '' && (run !== 1 || !/[A-Za-z0-9`\\]/.test(after))) {
            return { latex, end: at + close }
          }
          if (run === 1) return undefined
        }
        at += close
      }
      return undefined
    }

    /** The destination shapes DSH's renderer accepts as local file links. */
    function editorLocalFilePath(value) {
      const raw = String(value)
      const hash = raw.indexOf('#')
      const destination = hash < 0 ? raw : raw.slice(0, hash)
      if (destination.includes('?')) return undefined
      let path
      try {
        path = decodeURIComponent(destination)
      } catch {
        return undefined
      }
      if (path.length === 0 || /[\u0000-\u001f\u007f]/.test(path)) return undefined
      const explicit = /^(?:[\\/]|\.{1,2}[\\/]|[a-z]:[\\/])/i.test(path)
      // A parseable non-explicit URL (javascript:, file:, https:, ...) is not
      // a local path. A drive path was accepted above because Windows drive
      // letters look like URL schemes.
      if (!explicit && /^[a-z][a-z0-9+.-]*:/i.test(path)) return undefined
      return path
    }

    function editorLinkAllowed(value) {
      const url = String(value).trim()
      if (/^(?:https?:|mailto:)/i.test(url)) return true
      return editorLocalFilePath(url) !== undefined
    }

    /** Convert one inline Markdown fragment to the editor's semantic HTML. Null means unsupported syntax. */
    function editorInlineHtml(source) {
      let out = ''
      let index = 0
      while (index < source.length) {
        const char = source[index]
        // DSH renders these through non-text node types (KaTeX, footnote
        // links, HTML/autolinks). The small editor subset cannot serialize
        // their rendered DOM back to the original Markdown safely.
        if (char === '$') {
          const math = editorInlineMathMatch(source, index)
          if (math !== undefined) {
            out += `<span data-type="inline-math" data-latex="${editorEscapeHtml(math.latex)}"></span>`
            index = math.end
            continue
          }
          out += '$'
          index += 1
          continue
        }
        if (char === '<' && /[a-zA-Z/!?]/.test(source[index + 1] ?? '')) return null
        if (char === '\\' && index + 1 < source.length && /[\\`*_{}[\]()#+\-.!>~|$]/.test(source[index + 1])) {
          out += editorEscapeHtml(source[index + 1])
          index += 2
          continue
        }
        if (char === '`') {
          let run = 1
          while (source[index + run] === '`') run += 1
          const delimiter = '`'.repeat(run)
          let at = source.indexOf(delimiter, index + run)
          while (at >= 0) {
            let after = at
            while (source[after] === '`') after += 1
            if (after - at === run) break
            at = source.indexOf(delimiter, after)
          }
          if (at >= 0) {
            let code = source.slice(index + run, at).replace(/\n/g, ' ')
            if (code.length >= 2 && code.startsWith(' ') && code.endsWith(' ') && code.trim() !== '') code = code.slice(1, -1)
            out += `<code>${editorEscapeHtml(code)}</code>`
            index = at + run
            continue
          }
        }
        if (char === '!' && source[index + 1] === '[') return null
        if (source.startsWith('***', index)) {
          const end = editorClosingDelimiter(source, '***', index + 3)
          if (end > index + 3) {
            const inner = editorInlineHtml(source.slice(index + 3, end))
            if (inner === null) return null
            out += `<strong><em>${inner}</em></strong>`
            index = end + 3
            continue
          }
        }
        const strongDelimiter = source.startsWith('**', index) ? '**' : source.startsWith('__', index) ? '__' : ''
        if (strongDelimiter !== '') {
          const end = editorClosingDelimiter(source, strongDelimiter, index + 2)
          if (end > index + 2) {
            const inner = editorInlineHtml(source.slice(index + 2, end))
            if (inner === null) return null
            out += `<strong>${inner}</strong>`
            index = end + 2
            continue
          }
        }
        if (source.startsWith('~~', index)) {
          const end = editorClosingDelimiter(source, '~~', index + 2)
          if (end > index + 2) {
            const inner = editorInlineHtml(source.slice(index + 2, end))
            if (inner === null) return null
            out += `<del>${inner}</del>`
            index = end + 2
            continue
          }
        }
        if (char === '*') {
          const next = source[index + 1]
          if (next !== undefined && next !== '*' && next.trim() !== '') {
            const end = editorClosingDelimiter(source, '*', index + 1)
            if (end > index + 1 && source[end - 1] !== ' ' && source[end - 1] !== '\\') {
              const inner = editorInlineHtml(source.slice(index + 1, end))
              if (inner === null) return null
              out += `<em>${inner}</em>`
              index = end + 1
              continue
            }
          }
        }
        if (char === '[') {
          if (source[index + 1] === '^' || /^\[[^\]\n]+\]\[[^\]\n]*\]/.test(source.slice(index))) return null
          const rest = source.slice(index)
          const link = /^\[([^\]\n]+)\]\(<([^<>\n]+)>(?:\s+"([^"\n]*)")?\)/.exec(rest)
            ?? /^\[([^\]\n]+)\]\(([^\s)\n]+)(?:\s+"([^"\n]*)")?\)/.exec(rest)
          if (link !== null) {
            if (link[3] !== undefined || !editorLinkAllowed(link[2])) return null
            const inner = editorInlineHtml(link[1])
            if (inner === null) return null
            out += `<a href="${editorEscapeHtml(link[2])}">${inner}</a>`
            index += link[0].length
            continue
          }
        }
        out += editorEscapeHtml(char)
        index += 1
      }
      // Tiptap's ProseMirror parser collapses raw newline whitespace. Preserve
      // Markdown soft line breaks as <br>, which the serializer turns back
      // into the same newline text.
      return out.replace(/\n/g, '<br>')
    }

    function editorIsHr(line) {
      const text = line.replace(/^ {0,3}/, '').replace(/[ \t]+$/, '')
      return /^(?:\*[ \t]*){3,}$/.test(text) || /^(?:-[ \t]*){3,}$/.test(text) || /^(?:_[ \t]*){3,}$/.test(text)
    }

    function editorSplitTableRow(line) {
      let text = line.trim()
      if (text.startsWith('|')) text = text.slice(1)
      if (text.endsWith('|') && !text.endsWith('\\|')) text = text.slice(0, -1)
      const cells = []
      let cell = ''
      for (let index = 0; index < text.length; index += 1) {
        const char = text[index]
        if (char === '\\' && text[index + 1] === '|') {
          cell += '|'
          index += 1
          continue
        }
        if (char === '|') {
          cells.push(cell.trim())
          cell = ''
          continue
        }
        cell += char
      }
      cells.push(cell.trim())
      return cells
    }

    function editorTableStart(lines, index) {
      if (index + 1 >= lines.length || !lines[index].includes('|') || !lines[index + 1].includes('|')) return false
      const cells = editorSplitTableRow(lines[index + 1])
      return cells.length > 0 && cells.every(cell => /^:?-+:?$/.test(cell.trim()))
    }

    function editorTableAlign(cell) {
      const text = cell.trim()
      const left = text.startsWith(':')
      const right = text.endsWith(':')
      return left && right ? 'center' : left ? 'left' : right ? 'right' : ''
    }

    function editorListMatch(line) {
      const match = /^( *)([-+*]|\d{1,9}[.)])[ \t]+(.*)$/.exec(line)
      if (match === null) return undefined
      return { indent: match[1].length, marker: match[2], ordered: /^\d/.test(match[2]), text: match[3] }
    }

    function editorTaskItemMatch(line) {
      const item = editorListMatch(line)
      if (item === undefined || item.ordered || item.indent !== 0) return undefined
      const match = /^\[([ xX])\](?:[ \t]+(.*))?$/.exec(item.text)
      if (match === null) return undefined
      return { ...item, checked: match[1].toLowerCase() === 'x', text: match[2] ?? '' }
    }

    function editorReadDisplayMath(lines, index) {
      const opening = /^ {0,3}\$\$/.exec(lines[index])
      if (opening === null || lines[index][opening[0].length] === '$') return undefined
      const after = lines[index].slice(opening[0].length)
      const close = after.lastIndexOf('$$')
      if (close >= 0) {
        if (after.slice(close + 2).trim() !== '') return undefined
        return { latex: after.slice(0, close), next: index + 1 }
      }
      const collected = [after]
      let at = index + 1
      while (at < lines.length) {
        const ending = lines[at].lastIndexOf('$$')
        if (ending >= 0 && lines[at].slice(ending + 2).trim() === '') {
          collected.push(lines[at].slice(0, ending))
          return { latex: collected.join('\n'), next: at + 1 }
        }
        collected.push(lines[at])
        at += 1
      }
      return null
    }

    function editorStartsBlock(lines, index) {
      const line = lines[index]
      return editorIsHr(line) || /^ {0,3}(?:#{1,6}[ \t]|`{3,}|~{3,}|>)/.test(line)
        || /^ {0,3}\$\$/.test(line)
        || editorListMatch(line) !== undefined || editorTableStart(lines, index) || /^ {4}\S/.test(line)
    }

    function editorSetTableColumnAlign(editor, align) {
      const { $from } = editor.state.selection
      let tableDepth = -1
      let cellDepth = -1
      for (let depth = $from.depth; depth > 0; depth -= 1) {
        const name = $from.node(depth).type.name
        if (name === 'table' && tableDepth < 0) tableDepth = depth
        if ((name === 'tableCell' || name === 'tableHeader') && cellDepth < 0) cellDepth = depth
      }
      if (tableDepth < 0 || cellDepth <= tableDepth) return false
      const column = $from.index(cellDepth - 1)
      const table = $from.node(tableDepth)
      const tablePosition = $from.before(tableDepth)
      const transaction = editor.state.tr
      let changed = false
      let rowPosition = tablePosition + 1
      for (let rowIndex = 0; rowIndex < table.childCount; rowIndex += 1) {
        const row = table.child(rowIndex)
        let cellPosition = rowPosition + 1
        let atColumn = 0
        for (let cellIndex = 0; cellIndex < row.childCount; cellIndex += 1) {
          const cell = row.child(cellIndex)
          const colspan = cell.attrs.colspan ?? 1
          if (column >= atColumn && column < atColumn + colspan && cell.attrs.align !== align) {
            transaction.setNodeMarkup(cellPosition, undefined, { ...cell.attrs, align })
            changed = true
          }
          cellPosition += cell.nodeSize
          atColumn += colspan
        }
        rowPosition += row.nodeSize
      }
      if (changed) editor.view.dispatch(transaction)
      return changed
    }

    /**
     * Parse the Markdown subset that can be edited visually. Returns null when
     * the input contains syntax that the editor must not rewrite blindly.
     */
    function markdownToEditorHtml(markdown) {
      const source = String(markdown).replace(/\r\n?/g, '\n')
      const lines = source.split('\n')
      const blocks = []
      let index = 0
      const fail = () => null
      while (index < lines.length) {
        const line = lines[index]
        if (line.trim() === '') {
          index += 1
          continue
        }
        const fence = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line)
        if (fence !== null) {
          const marker = fence[1]
          const char = marker[0]
          const closed = new RegExp(`^ {0,3}${char === '`' ? '`' : '~'}{${marker.length},}[ \\t]*$`)
          const body = []
          index += 1
          let done = false
          while (index < lines.length) {
            if (closed.test(lines[index])) {
              done = true
              index += 1
              break
            }
            body.push(lines[index])
            index += 1
          }
          if (!done) return fail()
          if (fence[2].trim().toLowerCase() === 'math') {
            blocks.push(`<div data-type="block-math" data-latex="${editorEscapeHtml(body.join('\n'))}"></div>`)
            continue
          }
          blocks.push(`<pre data-dshcl-lang="${editorEscapeHtml(fence[2].trim())}"><code>${editorEscapeHtml(body.join('\n'))}</code></pre>`)
          continue
        }
        const displayMath = editorReadDisplayMath(lines, index)
        if (displayMath !== undefined) {
          if (displayMath === null) return fail()
          blocks.push(`<div data-type="block-math" data-latex="${editorEscapeHtml(displayMath.latex.trim())}"></div>`)
          index = displayMath.next
          continue
        }
        const heading = /^ {0,3}(#{1,6})[ \t]+(.*)$/.exec(line)
        if (heading !== null) {
          const inner = editorInlineHtml(heading[2])
          if (inner === null) return fail()
          blocks.push(`<h${heading[1].length}>${inner}</h${heading[1].length}>`)
          index += 1
          continue
        }
        if (editorIsHr(line)) {
          blocks.push('<hr>')
          index += 1
          continue
        }
        if (/^ {0,3}>/.test(line)) {
          const quote = []
          while (index < lines.length) {
            const match = /^ {0,3}> ?(.*)$/.exec(lines[index])
            if (match === null) break
            quote.push(match[1])
            index += 1
          }
          const inner = markdownToEditorHtml(quote.join('\n'))
          if (inner === null) return fail()
          blocks.push(`<blockquote>${inner.html}</blockquote>`)
          continue
        }
        if (editorTableStart(lines, index)) {
          const header = editorSplitTableRow(lines[index])
          const separator = editorSplitTableRow(lines[index + 1])
          const aligns = separator.map(editorTableAlign)
          let table = '<table><thead><tr>'
          for (let column = 0; column < header.length; column += 1) {
            const inner = editorInlineHtml(header[column])
            if (inner === null) return fail()
            const align = aligns[column] ?? ''
            table += `<th${align === '' ? '' : ` data-dshcl-align="${align}" style="text-align:${align}"`}>${inner}</th>`
          }
          table += '</tr></thead><tbody>'
          index += 2
          while (index < lines.length && lines[index].trim() !== '' && lines[index].includes('|')) {
            const row = editorSplitTableRow(lines[index])
            table += '<tr>'
            for (let column = 0; column < row.length; column += 1) {
              const inner = editorInlineHtml(row[column])
              if (inner === null) return fail()
            const align = aligns[column] ?? ''
            table += `<td${align === '' ? '' : ` data-dshcl-align="${align}" style="text-align:${align}"`}>${inner}</td>`
            }
            table += '</tr>'
            index += 1
          }
          table += '</tbody></table>'
          blocks.push(table)
          continue
        }
        const firstTask = editorTaskItemMatch(line)
        if (firstTask !== undefined) {
          const items = []
          while (index < lines.length) {
            const task = editorTaskItemMatch(lines[index])
            if (task === undefined) break
            const inner = editorInlineHtml(task.text)
            if (inner === null) return fail()
            items.push(`<li data-type="taskItem" data-checked="${task.checked}"><div><p>${inner}</p></div></li>`)
            index += 1
          }
          if (index < lines.length && lines[index].trim() !== '') return fail()
          blocks.push(`<ul data-type="taskList">${items.join('')}</ul>`)
          continue
        }
        const firstList = editorListMatch(line)
        if (firstList !== undefined) {
          if (firstList.indent !== 0) return fail()
          const items = []
          while (index < lines.length) {
            const item = editorListMatch(lines[index])
            if (item === undefined || item.indent !== 0 || item.ordered !== firstList.ordered) break
            if (/^\[[ xX]\](?:[ \t]|$)/.test(item.text)) return fail()
            const inner = editorInlineHtml(item.text)
            if (inner === null) return fail()
            items.push(`<li>${inner}</li>`)
            index += 1
          }
          if (index < lines.length && lines[index].trim() !== '' && editorListMatch(lines[index]) === undefined) return fail()
          const tag = firstList.ordered ? 'ol' : 'ul'
          const start = firstList.ordered ? Number.parseInt(firstList.marker, 10) : 1
          blocks.push(`<${tag}${firstList.ordered && start !== 1 ? ` start="${start}"` : ''}>${items.join('')}</${tag}>`)
          continue
        }
        if (/^ {4}\S/.test(line) || /^\s*<\/?[a-zA-Z][^>]*>/.test(line) || /^\s*\[[^\]\n]+\]:\s*\S+/.test(line)) return fail()
        if (index + 1 < lines.length && /^ {0,3}(?:=+|-+)[ \t]*$/.test(lines[index + 1])) return fail()
        const paragraph = []
        while (index < lines.length && lines[index].trim() !== '') {
          if (paragraph.length > 0 && editorStartsBlock(lines, index)) break
          if (paragraph.length > 0 && index + 1 < lines.length && /^ {0,3}(?:=+|-+)[ \t]*$/.test(lines[index + 1])) return fail()
          paragraph.push(lines[index])
          index += 1
        }
        const inner = editorInlineHtml(paragraph.join('\n'))
        if (inner === null) return fail()
        blocks.push(`<p>${inner}</p>`)
      }
      return { html: blocks.join('\n'), ok: true }
    }

    function editorEscapeParagraphStarts(markdown) {
      return markdown.split('\n').map(line => {
        if (/^ {0,3}(?:#{1,6}[ \t]|>|`{3,}|~{3,})/.test(line)) return `\\${line}`
        if (/^ {0,3}[-+][ \t]/.test(line)) return `\\${line}`
        if (/^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(line)) return `\\${line}`
        if (/^ {0,3}\d+[.)][ \t]/.test(line)) return line.replace(/^(\s*\d+)([.)])/, '$1\\$2')
        return line
      }).join('\n')
    }

    function editorInlineChildren(node) {
      return (node.children ?? []).map(editorInlineFromNode).join('')
    }

    function editorSerializeList(node, depth = 0) {
      const ordered = node.tag === 'ol'
      const taskList = node.attrs?.['data-type'] === 'taskList'
      let number = Number.parseInt(node.attrs?.start ?? '1', 10)
      if (!Number.isFinite(number)) number = 1
      const lines = []
      for (const child of node.children ?? []) {
        if (child.tag !== 'li') continue
        const taskMarker = taskList
          ? (child.attrs?.['data-checked'] === 'true' ? '- [x]' : '- [ ]')
          : (ordered ? `${number}.` : '-')
        let inlineNodes = []
        let inlineText = ''
        for (const part of child.children ?? []) {
          if (part.tag === 'ul' || part.tag === 'ol') {
            inlineText += editorInlineChildren({ children: inlineNodes })
            lines.push(`${'  '.repeat(depth)}${taskMarker} ${inlineText.trim()}`)
            inlineText = ''
            inlineNodes = []
            lines.push(editorSerializeList(part, depth + 1))
            continue
          }
          inlineNodes.push(part)
        }
        inlineText += editorInlineChildren({ children: inlineNodes })
        const marker = taskMarker
        lines.push(`${'  '.repeat(depth)}${marker} ${inlineText.trim().replace(/\n+/g, `\n${'  '.repeat(depth + 1)}`)}`)
        number += 1
      }
      return lines.join('\n')
    }

    function editorFindDescendant(node, predicate) {
      for (const child of node.children ?? []) {
        if (child.tag === undefined) continue
        if (predicate(child)) return child
        const found = editorFindDescendant(child, predicate)
        if (found !== undefined) return found
      }
      return undefined
    }

    function editorTableCellAlign(cell) {
      const explicit = cell.attrs?.['data-dshcl-align']
      if (explicit === 'left' || explicit === 'center' || explicit === 'right') return explicit
      const match = /(?:^|;)\s*text-align\s*:\s*(left|center|right)/i.exec(cell.attrs?.style ?? '')
      return match === null ? '' : match[1].toLowerCase()
    }

    function editorSerializeCodeFence(code, language) {
      let run = 3
      for (const match of code.matchAll(/`+/g)) run = Math.max(run, match[0].length + 1)
      const fence = '`'.repeat(run)
      return `${fence}${language}\n${code}\n${fence}`
    }

    function editorSerializeTable(node) {
      const rows = []
      const visit = (current) => {
        for (const child of current.children ?? []) {
          if (child.tag === 'tr') rows.push(child)
          else if (child.tag === 'thead' || child.tag === 'tbody' || child.tag === 'tfoot') visit(child)
        }
      }
      visit(node)
      if (rows.length === 0) return ''
      const cells = rows.map(row => (row.children ?? []).filter(child => child.tag === 'th' || child.tag === 'td')
        .map(cell => editorInlineChildren(cell).replace(/\s*\n+\s*/g, ' ').trim().replace(/\|/g, '\\|')))
      const width = Math.max(...cells.map(row => row.length))
      if (width === 0) return ''
      const padded = cells.map(row => Array.from({ length: width }, (_, column) => row[column] ?? ''))
      const aligns = (rows[0].children ?? []).filter(child => child.tag === 'th' || child.tag === 'td')
        .map(editorTableCellAlign)
      const separator = aligns.map(align => align === 'center' ? ':---:' : align === 'left' ? ':---' : align === 'right' ? '---:' : '---')
      return [padded[0], separator, ...padded.slice(1)].map(row => `| ${row.join(' | ')} |`).join('\n')
    }

    function editorSerializeBlock(node) {
      const tag = node.tag
      if (tag === 'h1' || tag === 'h2' || tag === 'h3' || tag === 'h4' || tag === 'h5' || tag === 'h6') {
        const inner = editorInlineChildren(node).trim()
        return inner === '' ? '' : `${'#'.repeat(Number(tag[1]))} ${inner}`
      }
      if (tag === 'hr') return '---'
      if (tag === 'pre') {
        const code = editorTextOf(node).replace(/\r\n?/g, '\n').replace(/^\n/, '').replace(/\n$/, '')
        const language = node.attrs?.['data-dshcl-lang'] ?? ''
        return editorSerializeCodeFence(code, language)
      }
      if (tag === 'div' && node.attrs?.['data-type'] === 'block-math') {
        const latex = String(node.attrs?.['data-latex'] ?? '')
        return latex.trim() === '' ? '' : `$$\n${latex}\n$$`
      }
      if (tag === 'div' && /(^|\s)md-code-block(\s|$)/.test(node.attrs?.class ?? '')) {
        const content = editorFindDescendant(node, child => child.attrs?.['data-code-block-content'] !== undefined)
        if (content === undefined) return ''
        const pre = editorFindDescendant(content, child => child.tag === 'pre')
        const codeNode = pre ?? content
        let code = editorTextOf(codeNode).replace(/\r\n?/g, '\n').replace(/^\n/, '')
        code = code.replace(/\n$/, '')
        const language = pre?.attrs?.['data-dshcl-lang'] ?? node.attrs?.['data-dshcl-lang'] ?? ''
        return editorSerializeCodeFence(code, language)
      }
      if (tag === 'blockquote') {
        const body = editorSerializeBlocks(node.children ?? [])
        return body.split('\n').map(line => line === '' ? '>' : `> ${line}`).join('\n')
      }
      if (tag === 'ul' || tag === 'ol') return editorSerializeList(node)
      if (tag === 'table') return editorSerializeTable(node)
      if (tag === 'p' || tag === 'div' || tag === 'section' || tag === 'article') {
        const hasBlock = (node.children ?? []).some(child => child.tag !== undefined && EDITOR_BLOCK_TAGS.has(child.tag)
          && child.tag !== 'span' && child.tag !== 'code' && child.tag !== 'strong' && child.tag !== 'em')
        if (hasBlock) return editorSerializeBlocks(node.children ?? [])
        const text = editorInlineChildren(node).replace(/^\n+|\n+$/g, '')
        return text.trim() === '' ? '' : editorEscapeParagraphStarts(text)
      }
      return ''
    }

    function editorSerializeBlocks(nodes) {
      const blocks = []
      let inlineNodes = []
      const flush = () => {
        if (inlineNodes.length === 0) return
        const text = editorInlineChildren({ children: inlineNodes }).replace(/^\n+|\n+$/g, '')
        if (text.trim() !== '') blocks.push(editorEscapeParagraphStarts(text))
        inlineNodes = []
      }
      for (const node of nodes ?? []) {
        if (node.text !== undefined || node.tag === undefined || !EDITOR_BLOCK_TAGS.has(node.tag)
          || node.tag === 'span' || node.tag === 'code' || node.tag === 'strong' || node.tag === 'em') {
          inlineNodes.push(node)
          continue
        }
        flush()
        const block = editorSerializeBlock(node)
        if (block.trim() !== '') blocks.push(block)
      }
      flush()
      return blocks.join('\n\n')
    }

    function editorHtmlToMarkdown(html) {
      return editorSerializeBlocks(editorParseHtml(html).children)
    }

    const ERROR_KEYS = {
      busy: 'error.busy',
      pending: 'error.pending',
      'not-on-surface': 'error.stale',
      'not-available': 'error.unavailable',
      'native-required': 'error.nativeRequired',
      'attachment-failed': 'error.attachmentFailed',
      empty: 'error.empty',
      'goal-locked': 'error.goalLocked',
      unsupported: 'error.unsupported',
      'multiple-text-blocks': 'error.multiText',
      'fork-failed': 'error.branchFailed',
      'branch-create-failed': 'error.branchFailed',
      'agent-preset-failed': 'error.branchFailed',
      'model-selection-failed': 'error.branchFailed',
      'followup-failed': 'error.branchFailed',
      'invalid-branch': 'error.branchFailed',
      'branch-record-failed': 'error.branchFailed',
      'branch-store-failed': 'error.branchFailed',
      'projection-unavailable': 'error.branchFailed',
      'branch-unavailable': 'error.service',
      'regenerate-failed': 'error.regenerateFailed',
      'empty-answer': 'error.regenerateFailed',
      'model-unavailable': 'error.regenerateFailed',
      aborted: 'error.regenerateAborted',
      'target-gone': 'error.generationLost',
      'idle-timeout': 'error.generationLost',
      'generation-lost': 'error.generationLost',
      'tree-inconsistent': 'error.treeInconsistent',
      'recovery-pending': 'error.recoveryPending',
      disposed: 'error.generic',
      'delete-failed': 'error.deleteFailed',
      'service-unavailable': 'error.service',
      'storage-unavailable': 'error.storage',
      'storage-failed': 'error.storage',
      network: 'error.network',
      forbidden: 'error.forbidden',
      invalid: 'error.invalid',
      'too-large': 'error.tooLarge',
      'session-not-found': 'error.stale',
      'session/not-found': 'error.stale',
      'session/agent-busy': 'error.busy',
      'gateway/internal': 'error.generic',
    }

    function createStore(initial) {
      let value = initial
      const listeners = new Set()
      return {
        get() { return value },
        set(next) {
          value = next
          for (const listener of [...listeners]) listener()
        },
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
      }
    }

    function useStore(store) {
      const [value, setValue] = useState(() => store.get())
      useEffect(() => {
        const update = () => { setValue(store.get()) }
        const unsubscribe = store.subscribe(update)
        update()
        return unsubscribe
      }, [store])
      return value
    }

    const emptyEditingStore = createStore({})
    const emptyInlineEditingStore = createStore({})
    const uiPreferences = createStore({ chatModeOnly: false, confirmRegenerate: false })
    const DEFAULT_FIXED_SHORTCUTS = {
      send: { id: 'fixed.send', keys: ['Enter'], bindings: [{ code: 'Enter', modifiers: [] }] },
      newline: { id: 'fixed.newline', keys: ['Shift+Enter'], bindings: [{ code: 'Enter', modifiers: ['shift'] }] },
    }
    const fixedShortcuts = createStore(DEFAULT_FIXED_SHORTCUTS)

    function useNoopProjection() {
      return undefined
    }

    function useChatlikeUiVisible(useProjection) {
      const preferences = useStore(uiPreferences)
      const readProjection = typeof useProjection === 'function' ? useProjection : useNoopProjection
      const agentPreset = readProjection('agentPreset')
      return preferences.chatModeOnly !== true || agentPreset === 'chat'
    }

    function fixedShortcutLabel(shortcut, fallback) {
      const keys = Array.isArray(shortcut?.keys) ? shortcut.keys.filter(key => typeof key === 'string' && key.length > 0) : []
      return keys.length > 0 ? keys.join(' / ') : fallback
    }

    function matchesFixedShortcut(event, shortcut) {
      if (event === null || event === undefined) return false
      const code = typeof event.code === 'string' && event.code.length > 0 ? event.code : event.key
      if (typeof code !== 'string') return false
      const bindings = Array.isArray(shortcut?.bindings) ? shortcut.bindings : []
      return bindings.some(binding => {
        if (binding === null || binding === undefined || binding.code !== code) return false
        const modifiers = new Set(Array.isArray(binding.modifiers) ? binding.modifiers : [])
        return (modifiers.has('control') === true) === (event.ctrlKey === true)
          && (modifiers.has('meta') === true) === (event.metaKey === true)
          && (modifiers.has('shift') === true) === (event.shiftKey === true)
          && (modifiers.has('alt') === true) === (event.altKey === true)
      })
    }

    let noticeSequence = 0
    function showNotice(store, message, options = {}) {
      noticeSequence += 1
      const notice = {
        id: noticeSequence,
        message,
        tone: options.tone === 'error' ? 'error' : 'info',
        persistent: options.persistent === true,
        actionLabel: options.actionLabel,
        onAction: options.onAction,
      }
      store.set(notice)
      return notice
    }

    function localizedError(error, t) {
      const key = error === null || error === undefined ? undefined : ERROR_KEYS[error.code]
      if (key !== undefined) return t(key)
      return t('error.generic')
    }

    function localizedGenerationError(error, t, generation) {
      const warnings = []
      if (generation?.preserveWarning === 'unfinished-not-preserved') {
        warnings.push(t('error.unfinishedNotPreserved'))
      } else if (generation?.preserveWarning === 'branch-update-failed') {
        warnings.push(t('error.branchUpdateFailed'))
      } else if (generation?.preserveWarning === 'native-outcome-timeout') {
        warnings.push(t('error.nativeTimeoutKept'))
      }
      const warningText = warnings.join(' ')
      if (error?.code === 'aborted') return warningText
      const base = generation?.result !== undefined
        ? t('notice.regenerateFailedKept')
        : localizedError(error, t)
      return warningText === '' ? base : `${base} ${warningText}`
    }

    function formatWarnings(warnings, t) {
      if (!Array.isArray(warnings) || warnings.length === 0) return ''
      const keys = {
        'workspace-attach-failed': 'error.workspaceAttach',
        'branch-flush-failed': 'error.branchFlush',
      }
      return warnings.map((warning) => {
        if (typeof warning === 'string' && keys[warning] !== undefined) return t(keys[warning])
        return t('error.generic')
      }).join(' ')
    }

    function hiddenCacheKey(sessionId) {
      return `dsh-chatlike:hidden:${sessionId}`
    }

    function readHiddenCache(sessionId) {
      try {
        if (typeof localStorage === 'undefined') return []
        const raw = localStorage.getItem(hiddenCacheKey(sessionId))
        if (raw === null) return []
        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []
        return parsed
          .filter(value => Number.isInteger(value) && value > 0)
          .sort((a, b) => a - b)
      } catch {
        return []
      }
    }

    function writeHiddenCache(sessionId, turns) {
      try {
        if (typeof localStorage === 'undefined') return
        localStorage.setItem(hiddenCacheKey(sessionId), JSON.stringify(turns))
      } catch {
        // The cache is an optional flash-prevention aid; the host remains authoritative.
      }
    }

    const EDITING_CACHE_KEY = 'dsh-chatlike:editing:v1'
    const EDIT_DRAFTS_CACHE_KEY = 'dsh-chatlike:edit-drafts:v1'

    function isDraftSnapshotShape(value) {
      return value !== null && typeof value === 'object' && !Array.isArray(value)
        && typeof value.text === 'string' && Array.isArray(value.references)
    }

    function readEditingCache() {
      try {
        if (typeof localStorage === 'undefined') return {}
        const raw = localStorage.getItem(EDITING_CACHE_KEY)
        if (raw === null) return {}
        const parsed = JSON.parse(raw)
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
        const clean = {}
        for (const [sessionId, record] of Object.entries(parsed)) {
          if (typeof sessionId !== 'string' || sessionId === ''
            || record === null || typeof record !== 'object'
            || typeof record.messageId !== 'string' || record.messageId === '') continue
          clean[sessionId] = {
            messageId: record.messageId,
            seeded: record.seeded === true,
            ...(Number.isInteger(record.turn) ? { turn: record.turn } : {}),
            ...(typeof record.preview === 'string' ? { preview: record.preview.slice(0, 160) } : {}),
            ...(isDraftSnapshotShape(record.normalSnapshot)
              ? { normalSnapshot: record.normalSnapshot }
              : {}),
            ...(Array.isArray(record.normalAttachmentIds)
              ? { normalAttachmentIds: record.normalAttachmentIds.filter(id => typeof id === 'string') }
              : {}),
          }
        }
        return clean
      } catch {
        return {}
      }
    }

    function writeEditingCache(value) {
      try {
        if (typeof localStorage === 'undefined') return
        localStorage.setItem(EDITING_CACHE_KEY, JSON.stringify(value))
      } catch {
        // Editing still works in memory when storage is unavailable.
      }
    }

    function readEditDraftsCache() {
      try {
        if (typeof localStorage === 'undefined') return {}
        const raw = localStorage.getItem(EDIT_DRAFTS_CACHE_KEY)
        if (raw === null) return {}
        const parsed = JSON.parse(raw)
        if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) return {}
        const clean = {}
        for (const [sessionId, entries] of Object.entries(parsed)) {
          if (typeof sessionId !== 'string' || sessionId === ''
            || entries === null || typeof entries !== 'object' || Array.isArray(entries)) continue
          const drafts = {}
          for (const [messageId, record] of Object.entries(entries)) {
            if (typeof messageId !== 'string' || messageId === ''
              || record === null || typeof record !== 'object'
              || !isDraftSnapshotShape(record.snapshot)) continue
            drafts[messageId] = {
              snapshot: record.snapshot,
              attachmentIds: Array.isArray(record.attachmentIds)
                ? record.attachmentIds.filter(id => typeof id === 'string')
                : [],
            }
          }
          if (Object.keys(drafts).length > 0) clean[sessionId] = drafts
        }
        return clean
      } catch {
        return {}
      }
    }

    function writeEditDraftsCache(value) {
      try {
        if (typeof localStorage === 'undefined') return
        localStorage.setItem(EDIT_DRAFTS_CACHE_KEY, JSON.stringify(value))
      } catch {
        // The per-message draft survives mode switches in memory even without storage.
      }
    }

    async function requestJson(path, init) {
      let response
      try {
        response = await fetch(API + path, {
          credentials: 'same-origin',
          ...(init === undefined ? {} : init),
          headers: {
            'content-type': 'application/json',
            ...(init?.headers === undefined ? {} : init.headers),
          },
        })
      } catch {
        const error = new Error('network')
        error.code = 'network'
        throw error
      }
      let data
      try {
        data = await response.json()
      } catch {
        data = undefined
      }
      if (!response.ok || data?.ok !== true) {
        const error = new Error(data?.error || `HTTP ${response.status}`)
        error.code = data?.code || (response.ok ? 'invalid-response' : `http-${response.status}`)
        throw error
      }
      return data
    }

    function pendingError() {
      const error = new Error('pending')
      error.code = 'pending'
      return error
    }

    const GENERATION_POLL_MS = 700

    function branch2TotalOf(state, messageId) {
      const info = state?.messages?.[messageId]
      return info?.branch2?.total ?? 1
    }

    function createController(ctx, sessionId) {
      let snapshot = {
        loaded: false,
        loading: false,
        error: null,
        busy: false,
        pending: null,
        writable: false,
        hiddenTurns: readHiddenCache(sessionId),
        messages: {},
        generation: null,
      }
      const listeners = new Set()
      const waiters = []
      let disposed = false
      let loadPromise = null
      let pollActive = false
      let pollTimer = null

      const emit = () => {
        for (const listener of [...listeners]) listener()
      }
      const update = (patch) => {
        snapshot = { ...snapshot, ...patch }
        emit()
      }
      const setPending = (pending) => {
        if (disposed) return
        snapshot = { ...snapshot, pending }
        emit()
      }

      function applyServerState(data) {
        if (disposed) return
        snapshot = {
          ...snapshot,
          loaded: true,
          loading: false,
          error: null,
          busy: data?.busy === true,
          writable: data?.writable === true,
          hiddenTurns: [...new Set([
            ...(Array.isArray(data?.hiddenTurns) ? data.hiddenTurns : []),
            ...(Array.isArray(data?.supersededTurns) ? data.supersededTurns : []),
          ])].sort((a, b) => a - b),
          messages: data?.messages !== null && typeof data?.messages === 'object' ? data.messages : {},
          generation: data?.generation !== null && typeof data?.generation === 'object' ? data.generation : null,
        }
        writeHiddenCache(sessionId, snapshot.hiddenTurns)
        emit()
        if (snapshot.generation?.pending === true) startGenerationPolling()
      }

      function load(force = false) {
        if (disposed) return Promise.resolve()
        if (loadPromise !== null) return loadPromise
        if (!force && snapshot.loaded) return Promise.resolve()
        update({ loading: true })
        loadPromise = requestJson(`/state?sessionId=${encodeURIComponent(sessionId)}`)
          .then((data) => {
            applyServerState(data)
          })
          .catch((error) => {
            if (disposed) return
            snapshot = {
              ...snapshot,
              loading: false,
              error: { code: error?.code, message: error?.message },
            }
            emit()
          })
          .finally(() => { loadPromise = null })
        return loadPromise
      }

      function ensureLoaded() {
        if (disposed || snapshot.loaded || snapshot.loading || loadPromise !== null) return
        void load(false)
      }

      function startGenerationPolling() {
        if (disposed || pollActive) return
        if (snapshot.generation?.pending !== true) return
        pollActive = true
        const tick = async () => {
          if (disposed) {
            pollActive = false
            return
          }
          await load(true)
          if (disposed) {
            pollActive = false
            return
          }
          if (snapshot.generation?.pending !== true) {
            pollActive = false
            pollTimer = null
            drainWaiters()
            return
          }
          pollTimer = setTimeout(() => { void tick() }, GENERATION_POLL_MS)
        }
        pollTimer = setTimeout(() => { void tick() }, GENERATION_POLL_MS)
      }

      function drainWaiters() {
        if (waiters.length === 0) return
        const result = { state: snapshot, error: snapshot.generation?.error ?? null }
        for (const resolve of waiters.splice(0)) resolve(result)
      }

      function waitForGeneration() {
        if (snapshot.generation?.pending !== true) {
          return Promise.resolve({ state: snapshot, error: snapshot.generation?.error ?? null })
        }
        return new Promise((resolve) => {
          waiters.push(resolve)
          startGenerationPolling()
        })
      }

      function assertCanMutate() {
        if (snapshot.pending !== null) throw pendingError()
        if (snapshot.generation?.pending === true) throw pendingError()
      }

      async function applyMutation(path, payload, pending, options = {}) {
        assertCanMutate()
        const previousHiddenTurns = snapshot.hiddenTurns
        let optimisticHidden = false
        if (Number.isInteger(options.hideFromTurn)) {
          // A path switch keeps the old rows in the DOM until the response
          // arrives, while DSH's live stream can already render the replayed
          // copies below them. Hide the replaced suffix first to avoid a
          // one-frame duplicate of the same messages.
          const hidden = new Set(snapshot.hiddenTurns)
          hidden.add(options.hideFromTurn)
          for (const message of Object.values(snapshot.messages ?? {})) {
            if (Number.isInteger(message?.turn) && message.turn >= options.hideFromTurn) hidden.add(message.turn)
          }
          const nextHidden = [...hidden].sort((left, right) => left - right)
          if (nextHidden.length !== snapshot.hiddenTurns.length
            || nextHidden.some((turn, index) => turn !== snapshot.hiddenTurns[index])) {
            update({ hiddenTurns: nextHidden })
            optimisticHidden = true
          }
        }
        setPending(pending)
        try {
          const data = await requestJson(path, {
            method: 'POST',
            body: JSON.stringify({ sessionId, ...payload }),
          })
          if (data?.state !== undefined) applyServerState(data.state)
          else await load(true)
          return data
        } catch (error) {
          if (optimisticHidden) update({ hiddenTurns: previousHiddenTurns })
          throw error
        } finally {
          setPending(null)
        }
      }

      function applyEdit(messageId, text, options = {}) {
        const body = { messageId, text }
        if (options?.regenerate === true) body.regenerate = true
        if (Array.isArray(options?.attachments)) body.attachments = options.attachments
        if (Array.isArray(options?.images)) body.images = options.images
        if (Array.isArray(options?.blocks)) body.blocks = options.blocks
        return applyMutation('/edit', body, { kind: 'edit', messageId })
      }

      function selectBranch1(messageId, index) {
        return applyMutation(
          '/branch1',
          { messageId, index },
          { kind: 'branch1', messageId },
          { hideFromTurn: snapshot.messages?.[messageId]?.turn },
        )
      }

      function selectBranch2(messageId, index) {
        return applyMutation(
          '/branch2',
          { messageId, index },
          { kind: 'branch2', messageId },
          { hideFromTurn: snapshot.messages?.[messageId]?.turn },
        )
      }

      function deleteTurn(turn, mode = 'only') {
        return applyMutation('/delete', { turn, mode }, { kind: 'delete', turn, mode })
      }

      function setHidden(turn, hidden) {
        return applyMutation(
          '/visibility',
          { turn, hidden },
          { kind: 'visibility', turn, hidden },
        )
      }

      async function regenerate(messageId) {
        assertCanMutate()
        setPending({ kind: 'regenerate', messageId })
        try {
          const beforeTotal = branch2TotalOf(snapshot, messageId)
          const data = await requestJson('/regenerate', {
            method: 'POST',
            body: JSON.stringify({ sessionId, messageId }),
          })
          if (data?.state !== undefined) applyServerState(data.state)
          else await load(true)
          const result = snapshot.generation?.pending === true
            ? await waitForGeneration()
            : { state: snapshot, error: snapshot.generation?.error ?? null }
          if (snapshot.generation?.pending === true) {
            return {
              ok: false,
              error: { code: 'pending', message: 'pending' },
              state: snapshot,
            }
          }
          if (result.error !== null && result.error !== undefined) {
            return { ok: false, error: result.error, state: result.state ?? snapshot }
          }
          if (snapshot.generation?.result !== undefined) {
            return {
              ok: true,
              error: null,
              state: result.state ?? snapshot,
              messageId: snapshot.generation.result.messageId,
              branch2: snapshot.generation.result.branch2,
            }
          }
          if (branch2TotalOf(result.state ?? snapshot, messageId) <= beforeTotal) {
            return {
              ok: false,
              error: { code: 'generation-lost', message: 'generation-lost' },
              state: result.state ?? snapshot,
            }
          }
          return {
            ok: true,
            error: null,
            state: result.state ?? snapshot,
            messageId,
            branch2: (result.state ?? snapshot).messages?.[messageId]?.branch2,
          }
        } finally {
          setPending(null)
        }
      }

      function dispose() {
        disposed = true
        if (pollTimer !== null) clearTimeout(pollTimer)
        pollTimer = null
        pollActive = false
        const error = { code: 'disposed', message: 'The conversation was closed.' }
        for (const resolve of waiters.splice(0)) resolve({ state: snapshot, error })
        listeners.clear()
      }

      return {
        get: () => snapshot,
        getSnapshot: () => snapshot,
        subscribe(listener) {
          listeners.add(listener)
          return () => { listeners.delete(listener) }
        },
        load,
        ensureLoaded,
        applyEdit,
        selectBranch1,
        selectBranch2,
        deleteTurn,
        setHidden,
        regenerate,
        dispose,
      }
    }

    const variantPatchDescriptors = new Map()
    const variantPatchDom = new Map()
    let variantPatchObserver = null
    let variantPatchFrame = 0

    function cloneWithoutIds(node) {
      if (typeof node.id === 'string' && node.id !== '') node.removeAttribute('id')
      if (typeof node.querySelectorAll === 'function') {
        for (const child of node.querySelectorAll('[id]')) child.removeAttribute('id')
      }
    }

    function rowsByNodeKeyForSession(sessionId) {
      const map = new Map()
      const roots = sessionRoots(sessionId)
      const scopes = roots.length > 0 ? roots : [document]
      for (const scope of scopes) {
        for (const row of scope.querySelectorAll('[data-chat-node-key]')) {
          const key = row.getAttribute('data-chat-node-key')
          if (typeof key !== 'string' || key === '') continue
          let list = map.get(key)
          if (list === undefined) {
            list = []
            map.set(key, list)
          }
          list.push(row)
        }
      }
      return map
    }

    function locateEditedMessage(sessionId, nodeKey, turn) {
      if (typeof document === 'undefined') return false
      const roots = sessionRoots(sessionId)
      if (roots.length === 0) return false
      let row
      if (typeof nodeKey === 'string' && nodeKey !== '') {
        const rows = rowsByNodeKeyForSession(sessionId).get(nodeKey) ?? []
        row = rows.find(candidate => candidate.getAttribute('data-chat-flow-kind') === 'user') ?? rows[0]
      }
      if (row === undefined && Number.isInteger(turn)) {
        for (const root of roots) {
          for (const candidate of root.querySelectorAll('[data-chat-turn]')) {
            if (candidate.getAttribute('data-chat-turn') !== String(turn)) continue
            if (candidate.getAttribute('data-chat-flow-kind') !== 'user') continue
            row = candidate
            break
          }
          if (row !== undefined) break
        }
      }
      if (row === undefined || typeof row.scrollIntoView !== 'function') return false
      // A user row can sit in a searchable fold whose ancestors use
      // hidden="until-found"; let the browser/DSH reveal those before scrolling.
      const folded = []
      for (let element = row; element !== null && element !== undefined && element !== document.body; element = element.parentElement) {
        if (element.getAttribute('hidden') === 'until-found') folded.push(element)
      }
      for (const element of folded.reverse()) {
        try {
          element.dispatchEvent(new Event('beforematch'))
        } catch {
          // Older engines do not support hidden="until-found"; scroll still works.
        }
      }
      const reducedMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      row.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'center', inline: 'nearest' })
      return true
    }

    function findVariantTarget(descriptor, rowsByNodeKey) {
      if (typeof descriptor.nodeKey !== 'string' || descriptor.nodeKey === '') return undefined
      const rows = rowsByNodeKey.get(descriptor.nodeKey)
      if (rows === undefined) return undefined
      if (descriptor.role === 'user') {
        for (const row of rows) {
          const bubble = row.querySelector('[data-message-bubble]:not([data-dshcl-variant-bubble])')
          if (bubble !== null) return bubble
        }
        return undefined
      }
      for (const row of rows) {
        const root = row.querySelector(
          '[data-text-interaction-source]:not([data-markdown-variant="compact"]):not([data-dshcl-variant-content])',
        )
        if (root !== null) return root
      }
      return undefined
    }

    function findInlineReplyTarget(sessionId, nodeKey) {
      if (typeof nodeKey !== 'string' || nodeKey === '') return undefined
      const rows = rowsByNodeKeyForSession(sessionId).get(nodeKey) ?? []
      let candidate
      for (const row of rows) {
        if (row.getAttribute('data-chat-group-part') === 'reasoning') continue
        const roots = row.querySelectorAll(
          '[data-text-interaction-source]:not([data-markdown-variant="compact"]):not([data-dshcl-variant-content])',
        )
        for (const root of roots) {
          if (root.closest('[data-dshcl-inline-hidden="1"], [data-dshcl-inline-editor="1"]') !== null) continue
          if (root.closest('[hidden]') !== null) continue
          candidate = root
        }
      }
      return candidate
    }

    function restoreVariantDom(id) {
      const state = variantPatchDom.get(id)
      if (state === undefined) return
      if (state.clone !== undefined && state.clone.isConnected === true) state.clone.remove()
      if (state.original !== undefined && state.original.isConnected === true
        && state.original.hasAttribute('data-dshcl-variant-hidden')) {
        state.original.hidden = state.priorHidden === true
        state.original.removeAttribute('data-dshcl-variant-hidden')
      }
      variantPatchDom.delete(id)
    }

    function createVariantClone(descriptor, original) {
      const clone = original.cloneNode(true)
      cloneWithoutIds(clone)
      if (descriptor.role === 'user') {
        clone.removeAttribute('data-message-bubble')
        clone.setAttribute('data-dshcl-variant-bubble', '1')
        let textRoot
        for (const child of clone.children) {
          if (child.tagName === 'SPAN') {
            textRoot = child
            break
          }
        }
        if (textRoot === undefined) {
          textRoot = document.createElement('span')
          clone.appendChild(textRoot)
        }
        textRoot.textContent = descriptor.activeText
        textRoot.style.whiteSpace = 'pre-wrap'
        return { clone, textRoot }
      }
      clone.removeAttribute('data-text-interaction-source')
      clone.setAttribute('data-dshcl-variant-content', '1')
      clone.textContent = descriptor.activeText
      clone.style.whiteSpace = 'pre-wrap'
      return { clone, textRoot: undefined }
    }

    function applyVariantPatch(id, descriptor, rowsByNodeKey) {
      const wants = typeof descriptor.nodeKey === 'string'
        && descriptor.nodeKey !== ''
        && typeof descriptor.activeText === 'string'
        && typeof descriptor.nativeText === 'string'
        && descriptor.activeText !== descriptor.nativeText
      if (!wants) {
        restoreVariantDom(id)
        return
      }
      let state = variantPatchDom.get(id)
      const original = findVariantTarget(descriptor, rowsByNodeKey)
      if (original === undefined) {
        if (state !== undefined) restoreVariantDom(id)
        return
      }
      if (state !== undefined && (state.original !== original
        || state.nodeKey !== descriptor.nodeKey
        || state.role !== descriptor.role)) {
        restoreVariantDom(id)
        state = undefined
      }
      if (state === undefined) {
        const parent = original.parentNode
        if (parent === null) return
        const created = createVariantClone(descriptor, original)
        const priorHidden = original.hidden === true
        parent.insertBefore(created.clone, original)
        original.hidden = true
        original.setAttribute('data-dshcl-variant-hidden', '1')
        variantPatchDom.set(id, {
          original,
          clone: created.clone,
          textRoot: created.textRoot,
          priorHidden,
          nodeKey: descriptor.nodeKey,
          role: descriptor.role,
        })
        return
      }
      if (state.clone.isConnected !== true) {
        if (state.clone.parentNode !== null) state.clone.remove()
        const parent = original.parentNode
        if (parent === null) return
        const created = createVariantClone(descriptor, original)
        parent.insertBefore(created.clone, original)
        state.clone = created.clone
        state.textRoot = created.textRoot
      }
      if (original.hidden !== true) original.hidden = true
      if (original.getAttribute('data-dshcl-variant-hidden') !== '1') {
        original.setAttribute('data-dshcl-variant-hidden', '1')
      }
      if (descriptor.role === 'user' && state.textRoot !== undefined && state.textRoot.isConnected === true) {
        if (state.textRoot.textContent !== descriptor.activeText) state.textRoot.textContent = descriptor.activeText
      } else if (state.clone.textContent !== descriptor.activeText) {
        state.clone.textContent = descriptor.activeText
      }
    }

    function applyAllVariantPatches() {
      if (typeof document === 'undefined' || variantPatchDescriptors.size === 0) return
      const cache = new Map()
      for (const [id, descriptor] of [...variantPatchDescriptors]) {
        let rows = cache.get(descriptor.sessionId)
        if (rows === undefined) {
          rows = rowsByNodeKeyForSession(descriptor.sessionId)
          cache.set(descriptor.sessionId, rows)
        }
        applyVariantPatch(id, descriptor, rows)
      }
    }

    function scheduleVariantApply() {
      if (variantPatchFrame !== 0) return
      if (typeof requestAnimationFrame === 'function') {
        variantPatchFrame = requestAnimationFrame(() => {
          variantPatchFrame = 0
          applyAllVariantPatches()
        })
        return
      }
      variantPatchFrame = setTimeout(() => {
        variantPatchFrame = 0
        applyAllVariantPatches()
      }, 0)
    }

    function ensureVariantObserver() {
      if (typeof MutationObserver === 'undefined' || typeof document === 'undefined') return
      if (variantPatchObserver !== null) return
      variantPatchObserver = new MutationObserver(scheduleVariantApply)
      variantPatchObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'data-chat-node-key', 'data-chat-flow-key'],
      })
    }

    function registerVariantPatch(id, descriptor) {
      variantPatchDescriptors.set(id, descriptor)
      ensureVariantObserver()
      scheduleVariantApply()
    }

    function updateVariantPatch(id, descriptor) {
      if (!variantPatchDescriptors.has(id)) {
        registerVariantPatch(id, descriptor)
        return
      }
      variantPatchDescriptors.set(id, descriptor)
      scheduleVariantApply()
    }

    function removeVariantPatch(id) {
      variantPatchDescriptors.delete(id)
      restoreVariantDom(id)
      if (variantPatchDescriptors.size === 0) {
        if (variantPatchObserver !== null) {
          variantPatchObserver.disconnect()
          variantPatchObserver = null
        }
        if (variantPatchFrame !== 0) {
          if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(variantPatchFrame)
          else clearTimeout(variantPatchFrame)
          variantPatchFrame = 0
        }
      }
    }

    function disposeVariantPatches() {
      for (const id of [...variantPatchDescriptors.keys()]) {
        variantPatchDescriptors.delete(id)
        restoreVariantDom(id)
      }
      if (variantPatchObserver !== null) {
        variantPatchObserver.disconnect()
        variantPatchObserver = null
      }
      if (variantPatchFrame !== 0) {
        if (typeof cancelAnimationFrame === 'function') cancelAnimationFrame(variantPatchFrame)
        else clearTimeout(variantPatchFrame)
        variantPatchFrame = 0
      }
    }

    function findChatNodeKey(snapshot, role, messageId) {
      const store = snapshot?.nodes
      if (store === undefined || store === null || typeof store.values !== 'function') return undefined
      for (const node of store.values()) {
        if (role === 'user') {
          if (node.kind === 'user' && String(node.data?.messageId) === String(messageId)) return node.key
        } else if (node.kind === 'assistant-step'
          && String(node.data?.finalNode?.messageId) === String(messageId)) {
          return node.key
        }
      }
      return undefined
    }

    function findChatUserNode(snapshot, messageId) {
      const store = snapshot?.nodes
      if (store === undefined || store === null || typeof store.values !== 'function') return undefined
      for (const node of store.values()) {
        if (node.kind === 'user' && String(node.data?.messageId) === String(messageId)) return node
      }
      return undefined
    }

    function useNoopChat() {
      return undefined
    }

    function formatBranchClock(ms, t, now = Date.now()) {
      const date = new Date(ms)
      const current = new Date(now)
      const clock = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
      if (date.getFullYear() === current.getFullYear()
        && date.getMonth() === current.getMonth()
        && date.getDate() === current.getDate()) return clock
      const params = { y: date.getFullYear(), m: date.getMonth() + 1, d: date.getDate() }
      return `${t(date.getFullYear() === current.getFullYear() ? 'clock.md' : 'clock.ymd', params)} ${clock}`
    }

    function useVariantPatch({ id, sessionId, role, nodeKey, activeText, nativeText }) {
      const enabled = typeof nodeKey === 'string' && nodeKey !== ''
        && typeof activeText === 'string' && typeof nativeText === 'string'
        && activeText !== nativeText
      useEffect(() => {
        if (!enabled) return undefined
        registerVariantPatch(id, { sessionId, role, nodeKey, activeText, nativeText })
        return () => { removeVariantPatch(id) }
      }, [id, enabled])
      useEffect(() => {
        if (!enabled) return
        updateVariantPatch(id, { sessionId, role, nodeKey, activeText, nativeText })
      }, [id, enabled, sessionId, role, nodeKey, activeText, nativeText])
    }

    function VariantPatchBridge({
      sessionId, role, messageId, activeText, nativeText, displayTime, useChat, t,
    }) {
      const chatHook = typeof useChat === 'function' ? useChat : useNoopChat
      const nodeKey = chatHook(snapshot => findChatNodeKey(snapshot, role, messageId))
      const timeAnchor = useRef(null)
      useVariantPatch({
        id: `${sessionId}:${role}:${messageId}`,
        sessionId,
        role,
        nodeKey,
        activeText,
        nativeText,
      })
      useEffect(() => {
        const anchor = timeAnchor.current
        if (anchor === null || typeof displayTime !== 'number') return
        const row = anchor.closest('[data-clock]')
        if (row === null) return
        const target = row.querySelector(
          row.getAttribute('data-clock') === 'start' ? '[class*="timeStart"]' : '[class*="timeEnd"]',
        )
        if (target === null) return
        const label = formatBranchClock(displayTime, t)
        if (target.textContent !== label) target.textContent = label
      }, [displayTime, nodeKey, t])
      return typeof displayTime === 'number'
        ? h('span', { ref: timeAnchor, hidden: true, 'aria-hidden': 'true' })
        : null
    }

    function Icon({ children }) {
      return h('svg', {
        viewBox: '0 0 16 16',
        width: 18,
        height: 18,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.4,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      }, children)
    }

    function EditIcon() {
      return h(Icon, null,
        h('path', { d: 'M11.4 2.6l2 2M3.2 12.8l.6-2.6 7.2-7.2 2 2-7.2 7.2-2.6.6z' }),
      )
    }

    function LocateIcon() {
      return h(Icon, null,
        h('circle', { cx: '8', cy: '8', r: '4.2' }),
        h('path', { d: 'M8 1.6v2.1M8 12.3v2.1M1.6 8h2.1M12.3 8h2.1' }),
      )
    }

    function RegenerateIcon() {
      return h(Icon, null,
        h('path', { d: 'M13 6.2A5.2 5.2 0 1 0 13.3 9.6' }),
        h('path', { d: 'M13.2 2.6v3.9H9.3' }),
      )
    }

    function TrashIcon() {
      return h(Icon, null,
        h('path', { d: 'M3 4.5h10M6 4.5V3h4v1.5M4.6 4.5l.6 8.2h5.6l.6-8.2M6.6 7v3.4M9.4 7v3.4' }),
      )
    }

    function EyeOffIcon() {
      return h(Icon, null,
        h('path', { d: 'M2.1 8s2.1-3.6 5.9-3.6S13.9 8 13.9 8s-2.1 3.6-5.9 3.6S2.1 8 2.1 8z' }),
        h('circle', { cx: '8', cy: '8', r: '1.6' }),
        h('path', { d: 'M2.8 2.8l10.4 10.4' }),
      )
    }

    function EyeIcon() {
      return h(Icon, null,
        h('path', { d: 'M2.1 8s2.1-3.6 5.9-3.6S13.9 8 13.9 8s-2.1 3.6-5.9 3.6S2.1 8 2.1 8z' }),
        h('circle', { cx: '8', cy: '8', r: '1.6' }),
      )
    }

    function ChevronLeftIcon() {
      return h(Icon, null, h('path', { d: 'M10 3.2L5.2 8 10 12.8' }))
    }

    function ChevronRightIcon() {
      return h(Icon, null, h('path', { d: 'M6 3.2L10.8 8 6 12.8' }))
    }

    function IconButton({ label, description, disabled, ongoing, onClick, children }) {
      return h('button', {
        type: 'button',
        className: 'dshcl-icon-btn',
        title: label,
        'aria-label': label,
        'aria-description': description !== undefined && description !== label ? description : undefined,
        'aria-disabled': disabled === true ? 'true' : undefined,
        'data-action-ongoing': ongoing === true ? '' : undefined,
        onClick: disabled === true ? undefined : onClick,
      }, h('span', { className: 'dshcl-icon', 'aria-hidden': 'true' }, children))
    }

    function BranchSwitcher({ info, onSwitch, disabled, t }) {
      const previousIndex = info.index - 1
      const nextIndex = info.index + 1
      const label = t('branch.label', { index: info.index, total: info.total })
      return h('span', { className: 'dshcl-branch-group' },
        h(IconButton, {
          label: t('branch.previous'),
          disabled: disabled || previousIndex < 1,
          onClick: () => { if (!disabled && previousIndex >= 1) onSwitch(previousIndex) },
        }, h(ChevronLeftIcon)),
        h('span', {
          className: 'dshcl-branch-label',
          'aria-label': t('branch.current', { index: info.index, total: info.total }),
        }, label),
        h(IconButton, {
          label: t('branch.next'),
          disabled: disabled || nextIndex > info.total,
          onClick: () => { if (!disabled && nextIndex <= info.total) onSwitch(nextIndex) },
        }, h(ChevronRightIcon)),
      )
    }

    function showResultWarnings(notice, result, t) {
      if (Array.isArray(result?.warnings) && result.warnings.length > 0) {
        showNotice(notice, formatWarnings(result.warnings, t), { tone: 'error' })
        return true
      }
      return false
    }

    function changeModelVisibility(controller, notice, turn, hidden, t) {
      return controller.setHidden(turn, hidden)
        .then((result) => {
          if (Array.isArray(result?.warnings) && result.warnings.length > 0) {
            showNotice(notice, t('error.visibilityFlush'), { tone: 'error' })
          }
          return result
        })
        .catch((error) => {
          const message = error?.code === 'branch-record-failed'
            || error?.code === 'branch-store-failed'
            || error?.code === 'branch-flush-failed'
            ? t('error.visibilityFailed')
            : localizedError(error, t)
          showNotice(notice, message, { tone: 'error' })
          void controller.load(true).catch(() => {})
          return null
        })
    }

    function HiddenTag({ t }) {
      return h('span', {
        className: 'dshcl-hidden-tag',
      }, t('hidden.badge'))
    }

    function UnfinishedTag({ t }) {
      return h('span', {
        className: 'dshcl-unfinished-tag',
      }, t('unfinished.badge'))
    }

    function UserMessageActions({ sessionId, messageId, controller, notice, editing, setEditing, inlineEditing, t, useChat, useProjection }) {
      const state = useStore(controller)
      const editingState = useStore(editing ?? emptyEditingStore)
      const inlineEditingState = useStore(inlineEditing ?? emptyInlineEditingStore)
      const chatlikeUiVisible = useChatlikeUiVisible(useProjection)
      useEffect(() => {
        controller.ensureLoaded()
      }, [controller])
      const info = state.messages?.[messageId]
      if (!chatlikeUiVisible || info === undefined || state.writable !== true) return null

      const pending = state.pending !== null
      const busy = state.busy === true || pending
      const editLocked = editingState[sessionId] !== undefined || inlineEditingState[sessionId] !== undefined
      const goalLocked = info.goalLocked === true
      const editingThis = editingState[sessionId] !== undefined && editingState[sessionId]?.messageId === messageId
      const locked = busy || editLocked
      const busyTitle = pending ? t('error.pending') : t('error.busy')
      const lockTitle = editLocked ? t('error.editingLocked') : busyTitle
      const hidden = info.hidden === true
      const switchBranch1 = (index) => {
        if (locked || info.canBranch === false) return
        controller.selectBranch1(messageId, index)
          .then((result) => { showResultWarnings(notice, result, t) })
          .catch((error) => { showNotice(notice, localizedError(error, t), { tone: 'error' }) })
      }
      const startEdit = () => {
        if (locked || info.canEdit !== true) return
        const preview = typeof info.text === 'string'
          ? info.text.replace(/\s+/g, ' ').trim().slice(0, 80)
          : ''
        setEditing(sessionId, {
          messageId,
          seeded: false,
          ...(Number.isInteger(info.turn) ? { turn: info.turn } : {}),
          ...(preview === '' ? {} : { preview }),
        })
      }
      const editDescription = info.canEdit !== true
        ? (goalLocked ? t('error.goalLocked') : t('error.editUnavailable'))
        : locked ? lockTitle : undefined
      const branch1 = info.branch1
      return h(React.Fragment, null,
        branch1 !== undefined && branch1.total > 1
          ? h(BranchSwitcher, { info: branch1, onSwitch: switchBranch1, disabled: locked || info.canBranch === false, t })
          : null,
        h('span', { className: 'dshcl-actions' },
          editingThis
            ? h('span', { className: 'dshcl-editing-badge', role: 'status' }, t('edit.mode.editing'))
            : null,
          h(IconButton, {
            label: t('action.edit'),
            description: editDescription,
            disabled: locked || info.canEdit !== true,
            onClick: startEdit,
          }, h(EditIcon)),
          hidden ? h(HiddenTag, { t }) : null,
          h(VariantPatchBridge, {
            sessionId,
            role: 'user',
            messageId,
            activeText: info.text,
            nativeText: info.nativeText,
            displayTime: info.createdAt,
            useChat,
            t,
          }),
        ),
      )
    }

    function editorImagePartFromFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => {
          const result = typeof reader.result === 'string' ? reader.result : ''
          const comma = result.indexOf(',')
          if (comma < 0) {
            reject(new Error('image read failed'))
            return
          }
          resolve({
            type: 'image', mediaType: file.type, data: result.slice(comma + 1),
            ...(typeof file.name === 'string' && file.name !== '' ? { name: file.name } : {}),
          })
        }
        reader.onerror = () => reject(reader.error ?? new Error('image read failed'))
        reader.readAsDataURL(file)
      })
    }

    function editorFormatStateFromSelection(field) {
      const state = {
        active: false, bold: false, italic: false, strike: false,
        inlineCode: false, link: false, block: 'paragraph',
      }
      if (typeof window === 'undefined' || typeof document === 'undefined'
        || field === null || typeof field.contains !== 'function') return state
      const selection = window.getSelection()
      if (selection === null || selection.rangeCount === 0 || selection.anchorNode === null) return state
      const anchorNode = selection.anchorNode
      const anchorElement = anchorNode.nodeType === 1 ? anchorNode : anchorNode.parentElement
      if (anchorElement === null || anchorElement === undefined || field.contains(anchorElement) !== true) return state
      state.active = true
      const closest = (selector) => {
        const element = anchorElement.closest(selector)
        return element === null || element === field || field.contains(element) !== true ? null : element
      }
      const commandState = (name) => {
        try {
          return typeof document.queryCommandState === 'function' && document.queryCommandState(name) === true
        } catch {
          return false
        }
      }
      state.bold = closest('strong, b') !== null || commandState('bold')
      state.italic = closest('em, i') !== null || commandState('italic')
      state.strike = closest('del, s, strike') !== null || commandState('strikeThrough')
      const pre = closest('pre')
      state.inlineCode = pre === null && closest('code') !== null
      state.link = closest('a') !== null
      if (pre !== null) state.block = 'codeBlock'
      else {
        const heading = closest('h1, h2, h3, h4, h5, h6')
        const listItem = closest('li')
        if (heading !== null) state.block = heading.tagName.toLowerCase()
        else if (listItem !== null) state.block = listItem.parentElement?.tagName === 'OL' ? 'numberedList' : 'bulletList'
        else if (closest('blockquote') !== null) state.block = 'quote'
      }
      return state
    }

    function editorAssistantRegion(content) {
      if (!Array.isArray(content)) return undefined
      let start = -1
      for (let index = 0; index < content.length; index += 1) {
        const type = content[index]?.type
        if (type === 'text' || type === 'image') { start = index; break }
      }
      if (start < 0) return undefined
      let end = start
      while (end < content.length) {
        const type = content[end]?.type
        if (type !== 'text' && type !== 'image') break
        end += 1
      }
      if (!content.slice(start, end).some(block => block?.type === 'text')) return undefined
      if (content.slice(end).some(block => block?.type === 'text')) return undefined
      return { start, end }
    }

    function editorImageBlockHtml(block, src) {
      const attachment = block.attachment ?? block
      const name = typeof attachment.name === 'string' && attachment.name !== '' ? attachment.name : 'image'
      const attributes = [
        `src="${editorEscapeHtml(src ?? '')}"`,
        `alt="${editorEscapeHtml(name)}"`,
      ]
      const fit = editorImageFit(Number(attachment.width), Number(attachment.height))
      if (fit !== undefined) {
        attributes.push(`width="${fit.width}"`, `height="${fit.height}"`)
      }
      if (typeof attachment.attachmentId === 'string' && attachment.attachmentId !== '') {
        attributes.push(`data-dshcl-attachment-id="${editorEscapeHtml(attachment.attachmentId)}"`)
      }
      return `<img ${attributes.join(' ')}>`
    }

    /** DSH's assistant gallery single-image fit (long edge at most 240px). */
    function editorImageFit(width, height) {
      if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return undefined
      const natural = width / height
      const ratio = Math.min(4, Math.max(0.25, natural))
      const box = ratio >= 1 ? { width: 240, height: 240 / ratio } : { width: 240 * ratio, height: 240 }
      const scale = Math.min(1, width / box.width, height / box.height)
      return {
        width: Math.max(1, Math.round(box.width * scale)),
        height: Math.max(1, Math.round(box.height * scale)),
      }
    }

    function editorHasNestedImage(node) {
      for (const child of node.children ?? []) {
        if (child.tag === 'img') return true
        if (child.tag !== undefined && editorHasNestedImage(child)) return true
      }
      return false
    }

    /**
     * Turn Tiptap's top-level HTML into the ordered text/image blocks that the
     * host accepts. Block images (including DSH attachment refs and data-URL
     * previews for newly selected images) are preserved at their exact place.
     */
    function editorBlocksFromEditorHtml(html) {
      const root = editorParseHtml(html)
      const blocks = []
      let segment = []
      const flush = () => {
        if (segment.length === 0) return
        const text = editorSerializeBlocks(segment)
        if (text.trim() !== '') blocks.push({ type: 'text', text })
        segment = []
      }
      for (const node of root.children) {
        if (node.tag === 'img') {
          flush()
          const attrs = node.attrs ?? {}
          const attachmentId = attrs['data-dshcl-attachment-id'] ?? ''
          if (attachmentId !== '') {
            blocks.push({ type: 'image', attachment: { attachmentId } })
            continue
          }
          const dataUrl = /^data:(image\/[a-z0-9.+-]+);base64,([\s\S]+)$/i.exec(attrs.src ?? '')
          if (dataUrl === null) return undefined
          blocks.push({ type: 'image', mediaType: dataUrl[1], data: dataUrl[2], ...(attrs.alt ? { name: attrs.alt } : {}) })
          continue
        }
        if (editorHasNestedImage(node)) return undefined
        segment.push(node)
      }
      flush()
      return blocks
    }

    function InlineReplyEditor({ sessionId, messageId, inlineEditing, setInlineEditing, controller, notice, t, useChat, getUiConversation }) {
      const editingState = useStore(inlineEditing)
      const controllerState = useStore(controller)
      const info = controllerState.messages?.[messageId]
      const entry = editingState[sessionId]?.messageId === messageId ? editingState[sessionId] : undefined
      const initialText = typeof entry?.text === 'string' ? entry.text : ''
      const initialContent = Array.isArray(info?.content) ? info.content : undefined
      const initialRegion = editorAssistantRegion(initialContent)
      const initialUsesBlocks = initialRegion !== undefined
        && initialRegion.end - initialRegion.start > 1
      let initialParsed = null
      if (initialUsesBlocks) {
        const ui = typeof getUiConversation === 'function' ? getUiConversation() : undefined
        const parts = []
        for (const block of initialContent.slice(initialRegion.start, initialRegion.end)) {
          if (block?.type === 'text') {
            const parsedBlock = typeof block.text === 'string' ? markdownToEditorHtml(block.text) : null
            if (parsedBlock === null) { parts.length = 0; break }
            parts.push(parsedBlock.html)
          } else if (block?.type === 'image' && block.attachment !== undefined) {
            let preview
            try {
              preview = typeof ui?.peekImageUrl === 'function' ? ui.peekImageUrl(sessionId, block.attachment) : undefined
            } catch { preview = undefined }
            parts.push(editorImageBlockHtml(block, preview))
          } else {
            parts.length = 0
            break
          }
        }
        if (parts.length > 0) initialParsed = { ok: true, html: parts.join('\n') }
      } else {
        initialParsed = markdownToEditorHtml(initialText)
      }
      const [mode, setMode] = useState(initialParsed === null ? 'source' : 'visual')
      const [unsupported, setUnsupported] = useState(initialParsed === null)
      const [busy, setBusy] = useState(false)
      const [imageBusy, setImageBusy] = useState(false)
      const [error, setError] = useState(null)
      const [formatState, setFormatState] = useState(null)
      const [inputRequest, setInputRequest] = useState(null)
      const draftRef = useRef(initialText)
      const editorRef = useRef(null)
      const liveHtmlRef = useRef(null)
      const liveMarkdownSnapshotRef = useRef(null)
      const pendingGeneratedRef = useRef(false)
      const initialBlocksSignatureRef = useRef(null)
      // A visual-start editor captures its ordered-block baseline on first
      // attach. A source-start editor stays on the text fallback so its
      // first later switch to visual does not become a false baseline.
      const baselineBlocksReadyRef = useRef(initialParsed === null)
      const initialSeedHtmlRef = useRef(initialParsed?.html ?? null)
      const saveRef = useRef(null)
      const cancelRef = useRef(null)
      const busyRef = useRef(false)
      const imageBusyRef = useRef(false)
      const formatStateRef = useRef(null)
      const refreshFormatStateRef = useRef(null)
      const shellRef = useRef(null)
      const requestInputRef = useRef(null)
      const chatHook = typeof useChat === 'function' ? useChat : useNoopChat
      const nodeKey = chatHook(snapshot => findChatNodeKey(snapshot, 'assistant', messageId))

      const readDraft = () => {
        const current = editorRef.current
        if (current === null) return draftRef.current
        if (current.mode === 'source') draftRef.current = current.field.value
        else if (current.editor) draftRef.current = editorHtmlToMarkdown(current.editor.getHTML())
        return draftRef.current
      }

      const currentRichEditor = () => {
        const current = editorRef.current
        return current !== null && current.mode === 'visual' ? current.editor ?? null : null
      }

      const readEditorBlocks = () => {
        const editor = currentRichEditor()
        if (editor === null) return undefined
        return editorBlocksFromEditorHtml(editor.getHTML())
      }

      const refreshFormatState = () => {
        if (mode !== 'visual') return
        const editor = currentRichEditor()
        if (editor === null || editor.isDestroyed) return
        let imageCount = 0
        editor.state.doc.descendants(node => { if (node.type.name === 'image') imageCount += 1 })
        const next = {
          active: true, bold: editor.isActive('bold'), italic: editor.isActive('italic'),
          strike: editor.isActive('strike'), inlineCode: editor.isActive('code'),
          link: editor.isActive('link'), block: 'paragraph',
          inTable: editor.isActive('table'),
          inTableHeader: editor.isActive('tableHeader'),
          tableAlign: editor.isActive('tableHeader')
            ? (editor.getAttributes('tableHeader').align ?? null)
            : editor.isActive('tableCell') ? (editor.getAttributes('tableCell').align ?? null) : null,
          canUndo: editor.can().undo(),
          canRedo: editor.can().redo(),
          codeLanguage: editor.isActive('codeBlock')
            ? (editor.getAttributes('codeBlock').language ?? '')
            : '',
          imageCount,
        }
        const selection = editor.state.selection
        for (let depth = selection.$from.depth; depth > 0; depth -= 1) {
          const node = selection.$from.node(depth)
          const name = node.type.name
          if (name === 'codeBlock') { next.block = 'codeBlock'; break }
          if (name === 'heading') { next.block = `h${node.attrs.level}`; break }
          if (name === 'taskList') { next.block = 'taskList'; break }
          if (name === 'bulletList') { next.block = 'bulletList'; break }
          if (name === 'orderedList') { next.block = 'numberedList'; break }
          if (name === 'blockquote') { next.block = 'quote'; break }
        }
        const previous = formatStateRef.current
        if (previous !== null && JSON.stringify(previous) === JSON.stringify(next)) return
        formatStateRef.current = next
        setFormatState(next)
      }
      refreshFormatStateRef.current = refreshFormatState

      const runRich = (build) => {
        if (mode !== 'visual' || busyRef.current) return false
        const editor = currentRichEditor()
        if (editor === null) return false
        let changed = false
        try { changed = build(editor.chain().focus()).run() === true } catch { changed = false }
        if (changed) setError(null)
        return changed
      }

      const toggleInlineCode = () => {
        if (mode !== 'visual' || busyRef.current) return
        const editor = currentRichEditor()
        if (editor === null) return
        if (editor.isActive('code') !== true && editor.state.selection.empty) return
        editor.chain().focus().toggleCode().run()
        setError(null)
      }

      const toggleLink = () => {
        if (mode !== 'visual' || busyRef.current) return
        const editor = currentRichEditor()
        if (editor === null) return
        const hadLink = editor.isActive('link')
        if (hadLink && editor.state.selection.empty) {
          editor.chain().focus().extendMarkRange('link').run()
        }
        const selection = editor.state.selection
        const text = editor.state.doc.textBetween(selection.from, selection.to, ' ')
        setError(null)
        setInputRequest({
          kind: 'link', value: hadLink ? (editor.getAttributes('link').href ?? '') : 'https://',
          text, hadLink,
        })
      }

      const insertTable = () => {
        if (mode !== 'visual' || busyRef.current || currentRichEditor() === null) return
        setError(null)
        setInputRequest({ kind: 'table', value: '2x2' })
      }

      const setTableColumnAlign = (align) => {
        if (mode !== 'visual' || busyRef.current) return
        const editor = currentRichEditor()
        if (editor === null) return
        editorSetTableColumnAlign(editor, align)
        setError(null)
      }

      const openCodeLanguageRequest = () => {
        if (mode !== 'visual' || busyRef.current || currentRichEditor() === null) return
        if (formatStateRef.current?.block !== 'codeBlock') return
        setError(null)
        setInputRequest({ kind: 'codeLanguage', value: formatStateRef.current.codeLanguage || '' })
      }

      const cancelInputRequest = () => {
        setInputRequest(null)
        setError(null)
        currentRichEditor()?.commands.focus()
      }

      const applyLinkRequest = (request) => {
        const url = request.value.trim()
        if (!editorLinkAllowed(url)) {
          setError(t('editor.linkInvalid'))
          return
        }
        const text = request.text.trim() || url
        const editor = currentRichEditor()
        if (editor === null) return
        editor.chain().focus().insertContent({
          type: 'text', text, marks: [{ type: 'link', attrs: { href: url } }],
        }).run()
        setInputRequest(null)
        setError(null)
      }

      const removeLinkRequest = () => {
        const editor = currentRichEditor()
        if (editor === null) return
        editor.chain().focus().extendMarkRange('link').unsetLink().run()
        setInputRequest(null)
        setError(null)
      }

      const applyTableRequest = (value) => {
        const dimensions = /^\s*([1-8])\s*[xX×*]\s*([1-8])\s*$/.exec(value)
        if (dimensions === null) {
          setError(t('editor.tableInvalid'))
          return
        }
        const editor = currentRichEditor()
        if (editor === null) return
        editor.chain().focus().insertTable({
          rows: Number(dimensions[2]), cols: Number(dimensions[1]), withHeaderRow: true,
        }).run()
        setInputRequest(null)
        setError(null)
      }

      const applyCodeLanguageRequest = (value) => {
        const language = value.trim()
        if (language !== '' && !/^[^\s`]{1,32}$/.test(language)) {
          setError(t('editor.codeLanguageInvalid'))
          return
        }
        const editor = currentRichEditor()
        if (editor === null) return
        editor.chain().focus().updateAttributes('codeBlock', {
          language: language === '' ? null : language,
        }).run()
        setInputRequest(null)
        setError(null)
      }

      const openMathRequest = (kind) => {
        if (mode !== 'visual' || busyRef.current || currentRichEditor() === null) return
        setError(null)
        setInputRequest({ kind, value: '' })
      }

      const applyMathRequest = (kind, value) => {
        const latex = value.trim()
        if (latex === '') {
          setError(t('editor.mathRequired'))
          return
        }
        const editor = currentRichEditor()
        if (editor === null) return
        const inserted = kind === 'mathBlock'
          ? editor.chain().focus().insertBlockMath({ latex }).run()
          : editor.chain().focus().insertInlineMath({ latex }).run()
        if (!inserted) {
          setError(t('editor.mathInvalid'))
          return
        }
        setInputRequest(null)
        setError(null)
      }

      const submitInputRequest = () => {
        if (inputRequest === null || busyRef.current) return
        if (inputRequest.kind === 'link') applyLinkRequest(inputRequest)
        else if (inputRequest.kind === 'table') applyTableRequest(inputRequest.value)
        else if (inputRequest.kind === 'codeLanguage') applyCodeLanguageRequest(inputRequest.value)
        else applyMathRequest(inputRequest.kind, inputRequest.value)
      }

      const updateInputRequest = (field, value) => {
        setInputRequest(previous => previous === null ? previous : { ...previous, [field]: value })
      }

      const onRequestKeyDown = (event) => {
        if (event.key !== 'Escape') return
        event.preventDefault()
        event.stopPropagation()
        cancelInputRequest()
      }

      const toggleSource = () => {
        if (busyRef.current) return
        if (mode === 'visual') {
          const editor = currentRichEditor()
          let hasImages = false
          if (editor !== null) {
            editor.state.doc.descendants(node => { if (node.type.name === 'image') hasImages = true })
          }
          if (hasImages) {
            setError(t('editor.sourceWithImages'))
            return
          }
          if (editorRef.current?.editor) {
            const html = editorRef.current.editor.getHTML()
            draftRef.current = editorHtmlToMarkdown(html)
            liveHtmlRef.current = html
            liveMarkdownSnapshotRef.current = draftRef.current
          }
          setError(null)
          setFormatState(null)
          formatStateRef.current = null
          setMode('source')
          return
        }
        const candidate = editorRef.current === null ? draftRef.current : editorRef.current.field.value
        if (markdownToEditorHtml(candidate) === null) {
          setError(t('editor.sourceUnavailable'))
          return
        }
        draftRef.current = candidate
        pendingGeneratedRef.current = !(liveHtmlRef.current !== null
          && liveMarkdownSnapshotRef.current === candidate)
        setUnsupported(false)
        setError(null)
        setMode('visual')
      }

      const addImages = async (event) => {
        const files = [...(event.target.files ?? [])]
        event.target.value = ''
        if (files.length === 0 || busyRef.current || imageBusyRef.current) return
        const editor = currentRichEditor()
        if (editor === null) return
        const selection = editor.state.selection
        if (selection.$from.depth > 1 || selection.$to.depth > 1 || editor.isActive('codeBlock')) {
          setError(t('editor.imageTopLevelOnly'))
          return
        }
        const mediaTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
        if (files.some(file => !mediaTypes.includes(file.type))) {
          setError(t('editor.imageInvalid'))
          return
        }
        if (typeof FileReader !== 'function') {
          setError(t('editor.imageReadFailed'))
          return
        }
        imageBusyRef.current = true
        setImageBusy(true)
        try {
          const additions = []
          for (const file of files) {
            const part = await editorImagePartFromFile(file)
            const src = `data:${part.mediaType};base64,${part.data}`
            additions.push({ part, src })
          }
          editor.chain().focus().insertContent(additions.map(({ part, src }) => ({
            type: 'image',
            attrs: {
              src,
              alt: part.name ?? 'image',
              attachmentId: null,
            },
          }))).run()
          setError(null)
        } catch {
          setError(t('editor.imageReadFailed'))
        } finally {
          imageBusyRef.current = false
          setImageBusy(false)
        }
      }

      const removeImage = (index) => {
        const editor = currentRichEditor()
        if (editor === null || busyRef.current || imageBusyRef.current) return
        // Positions captured during the last React render go stale as soon as
        // the document changes (typing before an image shifts every later
        // position). Resolve the current image position by document order at
        // click time instead of using the old nodeSize/position closure.
        let position = -1
        let seen = 0
        editor.state.doc.descendants((node, at) => {
          if (node.type.name !== 'image') return
          if (seen === index) position = at
          seen += 1
        })
        if (position < 0) return
        const image = editor.state.doc.nodeAt(position)
        if (image === null) return
        const removed = editor.chain().focus().deleteRange({ from: position, to: position + image.nodeSize }).run()
        if (removed) {
          // deleteRange can leave ProseMirror with a NodeSelection on the
          // next picture. If the user then adds an image, insertContent
          // would replace that selected picture. Collapse into nearby text.
          try { editor.commands.setTextSelection(Math.min(position, editor.state.doc.content.size)) }
          catch { try { editor.commands.setTextSelection(1) } catch { /* leave as-is */ } }
        }
        setError(null)
      }

      useEffect(() => {
        if (inputRequest === null) return
        const input = requestInputRef.current
        if (input === null) return
        try {
          input.focus()
          input.select()
        } catch { /* focus is best-effort */ }
      }, [inputRequest?.kind])

      useEffect(() => {
        if (typeof document === 'undefined' || entry === undefined) return undefined
        const onChange = () => { refreshFormatStateRef.current?.() }
        document.addEventListener('selectionchange', onChange)
        return () => { document.removeEventListener('selectionchange', onChange) }
      }, [entry?.startedAt])

      useEffect(() => {
        if (typeof document === 'undefined' || entry === undefined) return undefined
        const shell = shellRef.current
        if (shell === null) return undefined
        const row = shell.closest('[data-clock]')
        if (row === null) return undefined
        const priorRowStyle = {
          height: row.style.height, minHeight: row.style.minHeight,
          flexWrap: row.style.flexWrap, rowGap: row.style.rowGap,
        }
        // DSH sizes the normal action row at one 28px icon line. The editor
        // toolbar is taller and has an explicit top margin, so let this row
        // grow with its content and push following messages down in flow.
        row.style.height = 'auto'
        row.style.minHeight = '0'
        row.style.flexWrap = 'wrap'
        row.style.rowGap = '6px'
        const hidden = new Map()
        const hideSiblingsAlongPath = () => {
          let branch = shell
          while (branch !== null && branch !== row) {
            const parent = branch.parentElement
            if (parent === null) break
            for (const sibling of parent.children) {
              if (sibling === branch) continue
              if (!hidden.has(sibling)) hidden.set(sibling, sibling.style.display)
              sibling.style.display = 'none'
            }
            branch = parent
          }
        }
        hideSiblingsAlongPath()
        const observer = typeof MutationObserver === 'function'
          ? new MutationObserver(hideSiblingsAlongPath)
          : null
        if (observer !== null) observer.observe(row, { childList: true, subtree: true })
        return () => {
          if (observer !== null) observer.disconnect()
          for (const [sibling, display] of hidden) sibling.style.display = display
          row.style.height = priorRowStyle.height
          row.style.minHeight = priorRowStyle.minHeight
          row.style.flexWrap = priorRowStyle.flexWrap
          row.style.rowGap = priorRowStyle.rowGap
        }
      }, [entry?.startedAt])

      useEffect(() => {
        if (entry === undefined || typeof document === 'undefined') return undefined
        let disposed = false
        let timer
        let target
        let root
        let field
        let hiddenSiblings = []
        let editor = null
        let tries = 0
        const onEditorKeyDown = (event) => {
          if (event.isComposing) return
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            if (cancelRef.current !== null) cancelRef.current()
            return
          }
          if ((event.ctrlKey || event.metaKey) && (event.key === 'Enter' || String(event.key).toLowerCase() === 's')) {
            event.preventDefault()
            if (event.key === 'Enter' && editor !== null && editor.isActive('codeBlock')) {
              event.stopPropagation()
              editor.commands.exitCode()
              return
            }
            if (saveRef.current !== null) void saveRef.current()
          }
        }
        const onEditorClick = (event) => {
          const clicked = event.target
          if (typeof clicked?.closest !== 'function') return
          if (clicked.closest('a') !== null) event.preventDefault()
        }
        const attach = () => {
          if (disposed) return
          target = findInlineReplyTarget(sessionId, nodeKey)
          if (target === undefined) {
            if (tries < 20) {
              tries += 1
              timer = setTimeout(attach, 40)
            } else {
              setError(t('error.editUnavailable'))
            }
            return
          }
          let initialHtml = null
          let nativeMarkdownClass = ''
          if (mode === 'visual') {
            if (TiptapRuntime === undefined) {
              setUnsupported(true)
              setMode('source')
              return
            }
            const parsed = initialSeedHtmlRef.current === null
              ? markdownToEditorHtml(draftRef.current)
              : { ok: true, html: initialSeedHtmlRef.current }
            initialSeedHtmlRef.current = null
            if (parsed === null) {
              setUnsupported(true)
              setMode('source')
              return
            }
            const reuseLiveHtml = pendingGeneratedRef.current !== true && liveHtmlRef.current !== null
              && liveMarkdownSnapshotRef.current === draftRef.current
            pendingGeneratedRef.current = false
            initialHtml = reuseLiveHtml ? liveHtmlRef.current : parsed.html
            root = document.createElement('div')
            nativeMarkdownClass = typeof target.className === 'string' ? target.className.trim() : ''
            root.className = nativeMarkdownClass === ''
              ? 'dshcl-inline-editor dshcl-tiptap-editor'
              : 'dshcl-inline-editor dshcl-tiptap-editor dshcl-native-markdown'
            root.setAttribute('data-dshcl-inline-editor', '1')
            root.setAttribute('role', 'textbox')
            root.setAttribute('aria-multiline', 'true')
            root.setAttribute('aria-label', t('editor.region'))
            root.setAttribute('spellcheck', 'true')
            root.addEventListener('keydown', onEditorKeyDown)
            root.addEventListener('click', onEditorClick, true)
            field = root
          } else {
            root = document.createElement('div')
            root.setAttribute('data-dshcl-inline-editor', '1')
            root.className = 'dshcl-inline-editor dshcl-inline-source'
            const source = document.createElement('textarea')
            source.className = 'dshcl-inline-source-input'
            source.setAttribute('aria-label', t('editor.sourceLabel'))
            source.value = draftRef.current
            source.addEventListener('keydown', onEditorKeyDown)
            source.addEventListener('input', () => { draftRef.current = source.value })
            root.appendChild(source)
            field = source
          }
          target.setAttribute('data-dshcl-inline-hidden', '1')
          target.parentNode.insertBefore(root, target)
          // The editable content can be split into several MarkdownText roots
          // and native image-gallery siblings (one slot output per contiguous
          // image group). Hide every sibling in this AssistantMarkdown body so
          // the editor's Tiptap document is the only rendered copy while
          // editing; cleanup restores each sibling's previous display.
          for (const sibling of target.parentElement?.children ?? []) {
            if (sibling === root) continue
            hiddenSiblings.push([sibling, sibling.style.display])
            sibling.style.display = 'none'
          }
          editorRef.current = { root, field, mode, target, editor: null }
          try {
            if (mode === 'visual') {
              editor = new TiptapRuntime.Editor({
                element: root,
                extensions: [
                  TiptapRuntime.StarterKit.configure({
                    underline: false,
                    codeBlock: false,
                    link: {
                      openOnClick: false,
                      autolink: false,
                      // Tiptap's default allowlist rejects Windows drive paths.
                      // Use the same local-link boundary as the Markdown parser.
                      isAllowedUri: value => editorLinkAllowed(value),
                    },
                  }),
                  TiptapRuntime.DshCodeBlock.configure({
                    copyLabel: t('editor.copyCode'),
                    copiedLabel: t('editor.copiedCode'),
                  }),
                  TiptapRuntime.DshImage.configure({
                    allowBase64: true,
                    HTMLAttributes: { class: 'dshcl-inline-image-node' },
                  }),
                  TiptapRuntime.TaskList,
                  TiptapRuntime.TaskItem,
                  TiptapRuntime.Mathematics.configure({
                    katexOptions: { throwOnError: false },
                  }),
                  TiptapRuntime.Table,
                  TiptapRuntime.TableCell,
                  TiptapRuntime.TableHeader,
                  TiptapRuntime.TableRow,
                ],
                content: initialHtml,
                editable: busyRef.current !== true,
                // Tiptap otherwise injects ProseMirror's default stylesheet
                // (white-space, wrapping, etc.) after our DSH-native styles
                // and the native typography loses the cascade.
                injectCSS: false,
                onTransaction: () => { refreshFormatStateRef.current?.() },
              })
              // Tiptap mounts its own editable child inside our outer div.
              // DSH's direct-child rules (.markdown > *:first-child etc.)
              // must live on that content element, not on the outer wrapper.
              if (nativeMarkdownClass !== '') {
                for (const name of nativeMarkdownClass.split(/\s+/)) {
                  if (name !== '') editor.view.dom.classList.add(name)
                }
              }
              const currentImages = new Map()
              if (Array.isArray(initialContent)) {
                for (const block of initialContent) {
                  if (block?.type === 'image' && typeof block.attachment?.attachmentId === 'string') {
                    currentImages.set(block.attachment.attachmentId, block)
                  }
                }
              }
              const uiConversation = typeof getUiConversation === 'function' ? getUiConversation() : undefined
              if (uiConversation !== undefined && typeof uiConversation.imageUrl === 'function') {
                const missing = new Map()
                editor.state.doc.descendants((node) => {
                  if (node.type.name !== 'image' || typeof node.attrs.attachmentId !== 'string') return
                  const block = currentImages.get(node.attrs.attachmentId)
                  if (block !== undefined && !node.attrs.src) missing.set(node.attrs.attachmentId, block.attachment)
                })
                for (const [attachmentId, attachment] of missing) {
                  Promise.resolve(uiConversation.imageUrl(sessionId, attachment)).then((url) => {
                    if (disposed || editor === null || editor.isDestroyed || typeof url !== 'string') return
                    const tr = editor.state.tr
                    let changed = false
                    editor.state.doc.descendants((node, pos) => {
                      if (node.type.name !== 'image' || node.attrs.attachmentId !== attachmentId
                        || node.attrs.src === url) return
                      tr.setNodeMarkup(pos, undefined, { ...node.attrs, src: url })
                      changed = true
                    })
                    if (changed) editor.view.dispatch(tr)
                  }).catch(() => {})
                }
              }
              if (baselineBlocksReadyRef.current !== true) {
                const initialBlocks = editorBlocksFromEditorHtml(editor.getHTML())
                initialBlocksSignatureRef.current = initialBlocks === undefined ? null : JSON.stringify(initialBlocks)
                baselineBlocksReadyRef.current = true
              }
              editorRef.current = { root, field, mode, target, editor }
              editor.commands.focus('end')
              refreshFormatStateRef.current?.()
            } else {
              field.focus()
              field.setSelectionRange(field.value.length, field.value.length)
            }
          } catch (editorError) {
            setError(localizedError(editorError, t))
            setUnsupported(true)
            setMode('source')
          }
        }
        attach()
        return () => {
          disposed = true
          if (timer !== undefined) clearTimeout(timer)
          if (editor !== null) {
            try { editor.destroy() } catch { /* already detached */ }
            editor = null
          }
          if (root?.parentNode) root.parentNode.removeChild(root)
          for (const [sibling, display] of hiddenSiblings) sibling.style.display = display
          hiddenSiblings = []
          if (target !== undefined) target.removeAttribute('data-dshcl-inline-hidden')
          if (editorRef.current?.root === root) editorRef.current = null
        }
      }, [sessionId, messageId, nodeKey, mode, entry?.startedAt])
      useEffect(() => {
        const current = editorRef.current
        if (current === null) return
        if (current.mode === 'visual' && current.editor) current.editor.setEditable(!busy)
        else current.field.disabled = busy
        current.root.setAttribute('aria-busy', busy ? 'true' : 'false')
      }, [busy, mode])

      saveRef.current = async () => {
        if (busyRef.current || imageBusyRef.current || inputRequest !== null) return
        const text = readDraft()
        const blocks = mode === 'visual' ? readEditorBlocks() : undefined
        if (mode === 'visual' && blocks === undefined) {
          setError(t('editor.imageTopLevelOnly'))
          return
        }
        if (text.trim() === '') {
          setError(t('error.empty'))
          return
        }
        const signature = blocks === undefined ? null : JSON.stringify(blocks)
        const initialSignature = initialBlocksSignatureRef.current
        const changed = mode === 'visual' && signature !== null && initialSignature !== null
          ? signature !== initialSignature
          : text !== entry?.text
        if (!changed) {
          setInlineEditing(sessionId, null)
          return
        }
        busyRef.current = true
        setBusy(true)
        setError(null)
        try {
          const options = blocks === undefined ? undefined : { blocks }
          const result = await controller.applyEdit(messageId, text, options)
          showResultWarnings(notice, result, t)
          busyRef.current = false
          setInlineEditing(sessionId, null)
        } catch (submitError) {
          busyRef.current = false
          setBusy(false)
          setError(localizedError(submitError, t))
        }
      }
      cancelRef.current = () => {
        if (busyRef.current) return
        setInlineEditing(sessionId, null)
      }

      if (entry === undefined) return null
      const blockKind = formatState?.block ?? ''
      const placedImages = []
      const placedEditor = currentRichEditor()
      if (placedEditor !== null) {
        placedEditor.state.doc.descendants((node, position) => {
          if (node.type.name === 'image') placedImages.push({ node, position })
        })
      }
      const tools = []
      if (mode === 'visual') {
        tools.push(
          { key: 'h1', label: 'H1', name: 'editor.h1', run: () => runRich(chain => chain.toggleHeading({ level: 1 })), pressed: blockKind === 'h1' },
          { key: 'h2', label: 'H2', name: 'editor.h2', run: () => runRich(chain => chain.toggleHeading({ level: 2 })), pressed: blockKind === 'h2' },
          { key: 'h3', label: 'H3', name: 'editor.h3', run: () => runRich(chain => chain.toggleHeading({ level: 3 })), pressed: blockKind === 'h3' },
          { key: 'h4', label: 'H4', name: 'editor.h4', run: () => runRich(chain => chain.toggleHeading({ level: 4 })), pressed: blockKind === 'h4' },
          { key: 'h5', label: 'H5', name: 'editor.h5', run: () => runRich(chain => chain.toggleHeading({ level: 5 })), pressed: blockKind === 'h5' },
          { key: 'h6', label: 'H6', name: 'editor.h6', run: () => runRich(chain => chain.toggleHeading({ level: 6 })), pressed: blockKind === 'h6' },
          { key: 'paragraph', label: 'P', name: 'editor.paragraph', run: () => runRich(chain => chain.setParagraph()), pressed: blockKind === 'paragraph' },
          { key: 'ul', label: '•', name: 'editor.bulletedList', run: () => runRich(chain => chain.toggleBulletList()), pressed: blockKind === 'bulletList' },
          { key: 'ol', label: '1.', name: 'editor.numberedList', run: () => runRich(chain => chain.toggleOrderedList()), pressed: blockKind === 'numberedList' },
          { key: 'task', label: '☑', name: 'editor.taskList', run: () => runRich(chain => chain.toggleTaskList()), pressed: blockKind === 'taskList' },
          { key: 'quote', label: '❝', name: 'editor.quote', run: () => runRich(chain => chain.toggleBlockquote()), pressed: blockKind === 'quote' },
          { key: 'pre', label: '</>', name: 'editor.codeBlock', run: () => runRich(chain => chain.toggleCodeBlock()), pressed: blockKind === 'codeBlock' },
          { key: 'table', label: '▦', name: 'editor.table', run: insertTable },
        )
      }
      const formatting = mode === 'visual'
        ? [
          { key: 'bold', label: 'B', role: 'strong', name: 'editor.bold', run: () => runRich(chain => chain.toggleBold()), pressed: formatState?.bold === true },
          { key: 'italic', label: 'I', role: 'italic', name: 'editor.italic', run: () => runRich(chain => chain.toggleItalic()), pressed: formatState?.italic === true },
          { key: 'strike', label: 'S', role: 'strike', name: 'editor.strike', run: () => runRich(chain => chain.toggleStrike()), pressed: formatState?.strike === true },
          { key: 'code', label: '`x`', role: 'inlineCode', name: 'editor.inlineCode', run: toggleInlineCode, pressed: formatState?.inlineCode === true },
          { key: 'link', label: '↗', name: 'editor.link', run: toggleLink, pressed: formatState?.link === true },
        ]
        : []
      const historyTools = mode === 'visual'
        ? [
          { key: 'undo', label: '↶', name: 'editor.undo', run: () => runRich(chain => chain.undo()), disabled: formatState?.canUndo !== true },
          { key: 'redo', label: '↷', name: 'editor.redo', run: () => runRich(chain => chain.redo()), disabled: formatState?.canRedo !== true },
        ]
        : []
      const actionTools = mode === 'visual'
        ? [
          { key: 'rule', label: '―', name: 'editor.horizontalRule', run: () => runRich(chain => chain.setHorizontalRule()) },
          { key: 'break', label: '↵', name: 'editor.lineBreak', run: () => runRich(chain => chain.setHardBreak()) },
          { key: 'math-inline', label: '$x$', name: 'editor.inlineMath', run: () => openMathRequest('mathInline') },
          { key: 'math-block', label: '∑', name: 'editor.blockMath', run: () => openMathRequest('mathBlock') },
          { key: 'clear', label: 'Tx', name: 'editor.clearFormatting', run: () => runRich(chain => chain.unsetAllMarks().clearNodes()) },
        ]
        : []
      const tableTools = mode === 'visual' && formatState?.inTable === true
        ? [
          { key: 'table-align-left', label: '左', name: 'editor.tableAlignLeft', run: () => setTableColumnAlign('left'), pressed: formatState?.tableAlign === 'left' },
          { key: 'table-align-center', label: '中', name: 'editor.tableAlignCenter', run: () => setTableColumnAlign('center'), pressed: formatState?.tableAlign === 'center' },
          { key: 'table-align-right', label: '右', name: 'editor.tableAlignRight', run: () => setTableColumnAlign('right'), pressed: formatState?.tableAlign === 'right' },
          { key: 'table-align-default', label: '默认', name: 'editor.tableAlignDefault', run: () => setTableColumnAlign(null), pressed: formatState?.tableAlign === null },
          { key: 'table-row-before', label: '+行↑', name: 'editor.tableAddRowBefore', run: () => runRich(chain => chain.addRowBefore()), disabled: formatState?.inTableHeader === true },
          { key: 'table-row-after', label: '+行↓', name: 'editor.tableAddRowAfter', run: () => runRich(chain => chain.addRowAfter()) },
          { key: 'table-row-delete', label: '删行', name: 'editor.tableDeleteRow', run: () => runRich(chain => chain.deleteRow()) },
          { key: 'table-column-before', label: '+列←', name: 'editor.tableAddColumnBefore', run: () => runRich(chain => chain.addColumnBefore()) },
          { key: 'table-column-after', label: '+列→', name: 'editor.tableAddColumnAfter', run: () => runRich(chain => chain.addColumnAfter()) },
          { key: 'table-column-delete', label: '删列', name: 'editor.tableDeleteColumn', run: () => runRich(chain => chain.deleteColumn()) },
          { key: 'table-delete', label: '删表', name: 'editor.tableDeleteTable', run: () => runRich(chain => chain.deleteTable()) },
        ]
        : []
      const codeBlockTools = mode === 'visual' && blockKind === 'codeBlock'
        ? [
          {
            key: 'code-language', label: `${t('editor.codeLanguage')}: ${formatState?.codeLanguage || '—'}`,
            name: 'editor.codeLanguage', run: openCodeLanguageRequest,
          },
        ]
        : []
      return h('div', { className: 'dshcl-inline-shell', ref: shellRef },
        unsupported && mode === 'source'
          ? h('div', { className: 'dshcl-inline-note', role: 'status' }, t('editor.unsupported'))
          : null,
        h('div', { className: 'dshcl-inline-toolbar', role: 'toolbar', 'aria-label': t('editor.region') },
          h('span', { className: 'dshcl-editing-badge' }, t('edit.mode.editing')),
          historyTools.length > 0
            ? h('span', { className: 'dshcl-inline-tool-group', role: 'group', 'aria-label': t('editor.historyGroup') },
              ...historyTools.map(tool => h('button', {
                key: tool.key, type: 'button', className: 'dshcl-inline-tool', 'data-role': tool.key,
                title: t(tool.name), 'aria-label': t(tool.name),
                disabled: busy || tool.disabled === true,
                onMouseDown: (event) => { event.preventDefault() },
                onClick: tool.run,
              }, tool.label)))
            : null,
          historyTools.length > 0 ? h('span', { className: 'dshcl-inline-tool-separator', 'aria-hidden': 'true' }) : null,
          formatting.length > 0
            ? h('span', { className: 'dshcl-inline-tool-group', role: 'group', 'aria-label': t('editor.inlineGroup') },
              ...formatting.map(tool => h('button', {
                key: tool.key, type: 'button', className: 'dshcl-inline-tool', 'data-role': tool.role ?? tool.key,
                title: t(tool.name), 'aria-label': t(tool.name), 'aria-pressed': tool.pressed,
                disabled: busy || blockKind === 'codeBlock',
                onMouseDown: (event) => { event.preventDefault() },
                onClick: tool.run,
              }, tool.label)))
            : null,
          formatting.length > 0 ? h('span', { className: 'dshcl-inline-tool-separator', 'aria-hidden': 'true' }) : null,
          tools.length > 0
            ? h('span', { className: 'dshcl-inline-tool-group', role: 'group', 'aria-label': t('editor.blockGroup') },
              ...tools.map(tool => h('button', {
                key: tool.key, type: 'button', className: 'dshcl-inline-tool',
                title: t(tool.name), 'aria-label': t(tool.name), 'aria-pressed': tool.pressed,
                disabled: busy,
                onMouseDown: (event) => { event.preventDefault() },
                onClick: tool.run,
              }, tool.label)))
            : null,
          actionTools.length > 0
            ? h('span', { className: 'dshcl-inline-tool-group', role: 'group', 'aria-label': t('editor.actionGroup') },
              ...actionTools.map(tool => h('button', {
                key: tool.key, type: 'button', className: 'dshcl-inline-tool', 'data-role': tool.key,
                title: t(tool.name), 'aria-label': t(tool.name),
                disabled: busy,
                onMouseDown: (event) => { event.preventDefault() },
                onClick: tool.run,
              }, tool.label)))
            : null,
          h('span', { className: 'dshcl-inline-tool-separator', 'aria-hidden': 'true' }),
          h('label', {
            className: 'dshcl-inline-tool dshcl-inline-image-add',
            title: t('editor.addImage'),
            'aria-disabled': busy || imageBusy ? 'true' : undefined,
          },
          t('editor.addImage'),
          h('input', {
            type: 'file',
            className: 'dshcl-inline-image-input',
            accept: 'image/png,image/jpeg,image/webp,image/gif',
            multiple: true,
            disabled: busy || imageBusy,
            onChange: (event) => { void addImages(event) },
          })),
          h('span', { className: 'dshcl-inline-toolbar-spacer' }),
          h('button', {
            type: 'button', className: 'dshcl-inline-tool',
            title: mode === 'visual' ? t('editor.source') : t('editor.visual'),
            onClick: toggleSource,
          }, mode === 'visual' ? t('editor.source') : t('editor.visual')),
          h('button', {
            type: 'button', className: 'dshcl-inline-tool dshcl-inline-tool-primary',
            disabled: busy || inputRequest !== null, onClick: () => { void saveRef.current?.() },
          }, busy ? t('edit.saving') : t('edit.save')),
          h('button', {
            type: 'button', className: 'dshcl-inline-tool', disabled: busy,
            onClick: () => { cancelRef.current?.() },
          }, t('dialog.cancel')),
        ),
        tableTools.length > 0
          ? h('div', { className: 'dshcl-inline-subtoolbar', role: 'group', 'aria-label': t('editor.tableGroup') },
            h('span', { className: 'dshcl-inline-subtoolbar-label' }, t('editor.tableGroup')),
            ...tableTools.map(tool => h('button', {
              key: tool.key, type: 'button', className: 'dshcl-inline-tool', 'data-role': tool.key,
              title: t(tool.name), 'aria-label': t(tool.name),
              'aria-pressed': tool.pressed === true ? 'true' : undefined,
              disabled: busy || tool.disabled === true,
              onMouseDown: (event) => { event.preventDefault() },
              onClick: tool.run,
            }, tool.label)))
          : null,
        codeBlockTools.length > 0
          ? h('div', { className: 'dshcl-inline-subtoolbar', role: 'group', 'aria-label': t('editor.codeBlockGroup') },
            h('span', { className: 'dshcl-inline-subtoolbar-label' }, t('editor.codeBlockGroup')),
            ...codeBlockTools.map(tool => h('button', {
              key: tool.key, type: 'button', className: 'dshcl-inline-tool', 'data-role': tool.key,
              title: t(tool.name), 'aria-label': t(tool.name),
              disabled: busy,
              onMouseDown: (event) => { event.preventDefault() },
              onClick: tool.run,
            }, tool.label)))
          : null,
        inputRequest !== null
          ? h('form', {
            className: 'dshcl-inline-request',
            onSubmit: (event) => { event.preventDefault(); submitInputRequest() },
          },
            inputRequest.kind === 'link'
              ? h(React.Fragment, null,
                h('label', { className: 'dshcl-inline-request-label' },
                  t('editor.linkPrompt'),
                  h('input', {
                    ref: requestInputRef,
                    className: 'dshcl-inline-request-input',
                    type: 'text',
                    value: inputRequest.value,
                    spellCheck: false,
                    onChange: (event) => updateInputRequest('value', event.target.value),
                    onKeyDown: onRequestKeyDown,
                  })),
                h('label', { className: 'dshcl-inline-request-label' },
                  t('editor.linkText'),
                  h('input', {
                    className: 'dshcl-inline-request-input',
                    type: 'text',
                    value: inputRequest.text ?? '',
                    placeholder: t('editor.linkText'),
                    spellCheck: false,
                    onChange: (event) => updateInputRequest('text', event.target.value),
                    onKeyDown: onRequestKeyDown,
                  })))
              : h('label', { className: 'dshcl-inline-request-label' },
                inputRequest.kind === 'table'
                  ? t('editor.tablePrompt')
                  : inputRequest.kind === 'codeLanguage'
                    ? t('editor.codeLanguagePrompt')
                    : inputRequest.kind === 'mathBlock'
                      ? t('editor.blockMathPrompt')
                      : t('editor.inlineMathPrompt'),
                h('input', {
                  ref: requestInputRef,
                  className: 'dshcl-inline-request-input',
                  type: 'text',
                  value: inputRequest.value,
                  placeholder: inputRequest.kind === 'codeLanguage'
                    ? 'ts'
                    : inputRequest.kind === 'mathBlock' || inputRequest.kind === 'mathInline'
                      ? 'E = mc^2'
                      : undefined,
                  spellCheck: false,
                  onChange: (event) => updateInputRequest('value', event.target.value),
                  onKeyDown: onRequestKeyDown,
                })),
            inputRequest.kind === 'link' && inputRequest.hadLink === true
              ? h('button', {
                type: 'button', className: 'dshcl-inline-tool', onClick: removeLinkRequest,
              }, t('editor.removeLink'))
              : null,
            h('button', { type: 'submit', className: 'dshcl-inline-tool dshcl-inline-tool-primary' }, t('editor.apply')),
            h('button', { type: 'button', className: 'dshcl-inline-tool', onClick: cancelInputRequest }, t('dialog.cancel')),
          )
          : null,
        placedImages.length > 0
          ? h('div', { className: 'dshcl-inline-images', role: 'group', 'aria-label': t('editor.images') },
            ...placedImages.map(({ node, position }, index) => {
              const name = node.attrs.alt || node.attrs.attachmentId || `${t('editor.image')} ${index + 1}`
              return h('div', { className: 'dshcl-inline-image', key: `${node.attrs.attachmentId ?? 'new'}:${position}:${index}` },
                // The actual picture is already in the Tiptap document above.
                // This row is only a position-ordered remove control, so do
                // not repeat a second thumbnail of the same image here.
                h('span', { className: 'dshcl-inline-image-glyph', 'aria-hidden': 'true' }, '▧'),
                h('span', { className: 'dshcl-inline-image-name' }, name),
                h('button', {
                  type: 'button', className: 'dshcl-inline-image-remove',
                  title: t('editor.removeImage'),
                  'aria-label': `${t('editor.removeImage')}: ${name}`,
                  disabled: busy || imageBusy,
                  onClick: () => removeImage(index),
                }, '×'))
            }))
          : null,
        error !== null ? h('div', { className: 'dshcl-inline-error', role: 'alert' }, error) : null,
        placedImages.length > 0 ? h('div', { className: 'dshcl-inline-note', role: 'status' }, t('editor.imageWarning')) : null,
        h('div', { className: 'dshcl-inline-note' }, t('editor.hint')),
      )
    }

    function AssistantMessageActions({ sessionId, messageId, controller, dialog, notice, editing, inlineEditing, setInlineEditing, t, useChat, useProjection, getUiConversation }) {
      const state = useStore(controller)
      const editingState = useStore(editing ?? emptyEditingStore)
      const inlineEditingState = useStore(inlineEditing ?? emptyInlineEditingStore)
      const chatlikeUiVisible = useChatlikeUiVisible(useProjection)
      const [regenerating, setRegenerating] = useState(false)
      useEffect(() => {
        controller.ensureLoaded()
      }, [controller])
      const inlineActive = inlineEditingState[sessionId]
      useEffect(() => {
        if (state.loaded === true && inlineActive !== undefined
          && state.messages?.[inlineActive.messageId] === undefined
          && typeof setInlineEditing === 'function') setInlineEditing(sessionId, null)
      }, [state.loaded, state.messages, inlineActive?.messageId, sessionId, setInlineEditing])
      const info = state.messages?.[messageId]
      if (!chatlikeUiVisible || info === undefined) return null
      if (inlineActive !== undefined && inlineActive.messageId === messageId) {
        return h(InlineReplyEditor, {
          sessionId, messageId, inlineEditing, setInlineEditing, controller, notice, t, useChat, getUiConversation,
        })
      }
      if (state.writable !== true) return null

      const pending = state.pending !== null
      const busy = state.busy === true || pending
      const busyTitle = pending ? t('error.pending') : t('error.busy')
      const editLocked = editingState[sessionId] !== undefined || inlineActive !== undefined
      const goalLocked = info.goalLocked === true
      const lockTitle = editLocked ? t('error.editingLocked') : busyTitle
      const goalReason = goalLocked ? t('error.goalLocked') : undefined
      const locked = busy || regenerating || editLocked
      const hidden = info.hidden === true
      const switchBranch2 = (index) => {
        if (locked || info.canBranch === false) return
        controller.selectBranch2(messageId, index)
          .then((result) => { showResultWarnings(notice, result, t) })
          .catch((error) => { showNotice(notice, localizedError(error, t), { tone: 'error' }) })
      }
      const startEdit = () => {
        if (locked || info.canEdit !== true) return
        if (typeof setInlineEditing === 'function') {
          setInlineEditing(sessionId, {
            messageId, text: info.text, startedAt: Date.now(),
            ...(Number.isInteger(info.turn) ? { turn: info.turn } : {}),
          })
        }
      }
      const startDelete = () => {
        if (locked || info.canDelete !== true) return
        dialog.set({
          kind: 'delete',
          sessionId,
          turn: info.turn,
          reload: () => controller.load(true),
          submit: (mode) => controller.deleteTurn(info.turn, mode),
        })
      }
      const startRegenerate = () => {
        if (locked || info.canRegenerate !== true) return
        const run = () => {
          setRegenerating(true)
          return controller.regenerate(messageId)
            .then((result) => {
              if (result?.ok !== true || result?.error !== null && result?.error !== undefined) {
                const message = localizedGenerationError(
                  result?.error ?? { code: 'regenerate-failed' },
                  t,
                  result?.state?.generation,
                )
                if (message !== '') showNotice(notice, message, { tone: 'error' })
                return
              }
            })
            .catch((error) => { showNotice(notice, localizedError(error, t), { tone: 'error' }) })
            .finally(() => { setRegenerating(false) })
        }
        if (uiPreferences.get().confirmRegenerate === true) {
          dialog.set({ kind: 'regenerateConfirm', submit: run })
          return
        }
        void run()
      }
      const toggleHidden = () => {
        if (locked || info.canHide !== true) return
        void changeModelVisibility(controller, notice, info.turn, !hidden, t)
      }
      const editDescription = info.canEdit !== true
        ? (goalLocked ? goalReason : t('error.editUnavailable'))
        : locked ? lockTitle : undefined
      const regenerateDescription = info.canRegenerate !== true
        ? (goalLocked ? goalReason : t('error.regenerateUnavailable'))
        : locked ? lockTitle : undefined
      const hideDescription = locked
        ? lockTitle
        : info.canHide === true ? undefined : (goalLocked ? goalReason : t('error.unavailable'))
      const deleteDescription = locked ? lockTitle : undefined
      const branch2 = info.branch2
      return h(React.Fragment, null,
        branch2 !== undefined && branch2.total > 1
          ? h(BranchSwitcher, { info: branch2, onSwitch: switchBranch2, disabled: locked || info.canBranch === false, t })
          : null,
        h('span', { className: 'dshcl-actions' },
          hidden ? h(HiddenTag, { t }) : null,
          info.unfinished === true ? h(UnfinishedTag, { t }) : null,
          hidden || info.canHide === true
            ? h(IconButton, {
              label: hidden ? t('action.showTurn') : t('action.hideTurn'),
              description: hideDescription,
              disabled: locked || info.canHide !== true,
              ongoing: hidden,
              onClick: toggleHidden,
            }, hidden ? h(EyeIcon) : h(EyeOffIcon))
            : null,
          h(IconButton, {
            label: t('action.edit'),
            description: editDescription,
            disabled: locked || info.canEdit !== true,
            onClick: startEdit,
          }, h(EditIcon)),
          h(IconButton, {
            label: t('action.regenerate'),
            description: regenerateDescription,
            disabled: locked || info.canRegenerate !== true,
            ongoing: regenerating,
            onClick: startRegenerate,
          }, h(RegenerateIcon)),
          info.canDelete === true
            ? h(IconButton, {
              label: t('action.deleteTurn'),
              description: deleteDescription,
              disabled: locked,
              onClick: startDelete,
            }, h(TrashIcon))
            : null,
          h(VariantPatchBridge, {
            sessionId,
            role: 'assistant',
            messageId,
            activeText: info.text,
            nativeText: info.nativeText,
            displayTime: info.createdAt,
            useChat,
            t,
          }),
        ),
      )
    }

    function UnfinishedTurnActions({ sessionId, turn: turnOwner, controller, dialog, notice, editing, inlineEditing, t, useProjection }) {
      const state = useStore(controller)
      const editingState = useStore(editing ?? emptyEditingStore)
      const inlineEditingState = useStore(inlineEditing ?? emptyInlineEditingStore)
      const chatlikeUiVisible = useChatlikeUiVisible(useProjection)
      const [regenerating, setRegenerating] = useState(false)
      useEffect(() => {
        controller.ensureLoaded()
      }, [controller])
      // DSH passes a TurnLocation here; older builds passed its numeric turn.
      const turn = typeof turnOwner === 'number' ? turnOwner : turnOwner?.turn
      const entry = Number.isSafeInteger(turn)
        ? Object.entries(state.messages ?? {}).find(
          ([, item]) => item?.role === 'user' && item.turn === turn,
        )
        : undefined
      if (!chatlikeUiVisible || entry === undefined || state.writable !== true || entry[1].hostActions !== false) return null
      const [userMessageId, info] = entry

      const pending = state.pending !== null
      const busy = state.busy === true || pending
      const editLocked = editingState[sessionId] !== undefined || inlineEditingState[sessionId] !== undefined
      const busyTitle = pending ? t('error.pending') : t('error.busy')
      const lockTitle = editLocked ? t('error.editingLocked') : busyTitle
      const locked = busy || regenerating || editLocked
      const hidden = info.hidden === true
      const toggleHidden = () => {
        if (locked || (!hidden && info.canHide !== true)) return
        void changeModelVisibility(controller, notice, turn, !hidden, t)
      }
      const startRegenerate = () => {
        if (locked || info.unfinished !== true) return
        const run = () => {
          setRegenerating(true)
          return controller.regenerate(userMessageId)
            .then((result) => {
              if (result?.ok !== true || result?.error !== null && result?.error !== undefined) {
                const message = localizedGenerationError(
                  result?.error ?? { code: 'regenerate-failed' },
                  t,
                  result?.state?.generation,
                )
                if (message !== '') showNotice(notice, message, { tone: 'error' })
                return
              }
            })
            .catch((error) => { showNotice(notice, localizedError(error, t), { tone: 'error' }) })
            .finally(() => { setRegenerating(false) })
        }
        if (uiPreferences.get().confirmRegenerate === true) {
          dialog.set({ kind: 'regenerateConfirm', submit: run })
          return
        }
        void run()
      }
      const switchBranch2 = (index) => {
        if (locked) return
        controller.selectBranch2(userMessageId, index)
          .then((result) => { showResultWarnings(notice, result, t) })
          .catch((error) => { showNotice(notice, localizedError(error, t), { tone: 'error' }) })
      }
      const startDelete = () => {
        if (locked || info.canDelete !== true) return
        dialog.set({
          kind: 'delete',
          sessionId,
          turn,
          reload: () => controller.load(true),
          submit: (mode) => controller.deleteTurn(turn, mode),
        })
      }
      const hideDescription = locked
        ? lockTitle
        : hidden ? undefined : info.canHide === true ? undefined : t('error.unavailable')
      const retryDescription = locked ? lockTitle : undefined
      const deleteDescription = locked ? lockTitle : undefined
      return h(React.Fragment, null,
        info.branch2 !== undefined && info.branch2.total > 1
          ? h(BranchSwitcher, { info: info.branch2, onSwitch: switchBranch2, disabled: locked, t })
          : null,
        h('span', { className: 'dshcl-actions' },
          hidden ? h(HiddenTag, { t }) : null,
          info.unfinished === true ? h(UnfinishedTag, { t }) : null,
          hidden || info.canHide === true
            ? h(IconButton, {
              label: hidden ? t('action.showTurn') : t('action.hideTurn'),
              description: hideDescription,
              disabled: locked || (!hidden && info.canHide !== true),
              ongoing: hidden,
              onClick: toggleHidden,
            }, hidden ? h(EyeIcon) : h(EyeOffIcon))
            : null,
          info.unfinished === true
            ? h(IconButton, {
              label: t('action.retry'),
              description: retryDescription,
              disabled: locked,
              ongoing: regenerating,
              onClick: startRegenerate,
            }, h(RegenerateIcon))
            : null,
          info.canDelete === true
            ? h(IconButton, {
              label: t('action.deleteTurn'),
              description: deleteDescription,
              disabled: locked,
              onClick: startDelete,
            }, h(TrashIcon))
            : null,
        ),
      )
    }

    function sessionRoots(sessionId) {
      const roots = []
      if (typeof document === 'undefined') return roots
      for (const element of document.querySelectorAll('[data-conversation-session]')) {
        if (element.getAttribute('data-conversation-session') === sessionId) roots.push(element)
      }
      return roots
    }

    function TranscriptPatcher({ sessionId, controller, notice, useSession, useProjection, t, getComposerBlocks, getSessionBinding }) {
      const state = useStore(controller)
      const chatlikeUiVisible = useChatlikeUiVisible(useProjection)
      const running = useSession(snapshot => snapshot.running)
      const historyOpenState = useSession(snapshot => snapshot.openState)
      const historyHasMore = useSession(snapshot => snapshot.hasMore)
      const historyLoadStatus = useSession(snapshot => snapshot.historyLoadStatus)
      const visibleTurnNumbers = [...new Set(
        Object.values(state.messages ?? {})
          .filter(message => Number.isInteger(message?.turn))
          .map(message => message.turn),
      )].sort((left, right) => left - right)
      const visibleTurnKey = visibleTurnNumbers.join(',')
      const lastError = useRef(null)
      const errorNoticeId = useRef(null)
      const lastGenerationError = useRef(null)
      const nativePending = state.generation?.pending === true && state.generation?.mode === 'native'
      const generationPending = state.generation?.pending === true
      // Native regeneration runs on the ordinary DSH agent loop, which already
      // supports the stock busy composer (queue or steer). Leave the input,
      // permission picker, attachment button, and Stop control to DSH. Only a
      // branch mutation (edit/switch/delete/visibility) or the direct-model
      // fallback, which bypasses that loop, needs the temporary block.
      const composerBusyReason = nativePending
        ? undefined
        : generationPending || state.pending !== null
          ? t('composer.branchBusy')
          : undefined

      useEffect(() => {
        if (typeof document === 'undefined') return undefined
        const root = document.documentElement
        if (root === undefined || root === null) return undefined
        root.setAttribute('data-dshcl-ui-visible', chatlikeUiVisible ? '1' : '0')
        return () => {
          root.removeAttribute('data-dshcl-ui-visible')
        }
      }, [chatlikeUiVisible, sessionId])

      useEffect(() => {
        void controller.load(true)
      }, [controller, running])

      useEffect(() => {
        if (typeof document === 'undefined' || visibleTurnNumbers.length === 0) return undefined
        if (historyOpenState !== 'open' || historyHasMore !== true || historyLoadStatus !== 'idle') return undefined
        if (typeof getSessionBinding !== 'function') return undefined
        const binding = getSessionBinding(sessionId)
        const session = binding?.session
        if (session === undefined || typeof session.loadThrough !== 'function') return undefined
        const outline = session.projections?.faceOf?.('turnOutline')?.getSnapshot?.()
        if (!Array.isArray(outline)) return undefined
        const firstVisible = visibleTurnNumbers[0]
        const target = outline.find(entry => Number(entry?.turn) === firstVisible)
        if (target === undefined || typeof target.seq !== 'number') return undefined
        // Native history is a tail page. Branching appends many hidden replay
        // turns, so the current visible path's first turn can be older than that
        // page. Load only through that visible turn (turn/start is the jump
        // anchor) instead of hiding the native "load earlier" control forever.
        void Promise.resolve(session.loadThrough(target.seq)).catch(() => {})
      }, [sessionId, visibleTurnKey, historyOpenState, historyHasMore, historyLoadStatus, getSessionBinding])

      useEffect(() => {
        const composerBlocks = typeof getComposerBlocks === 'function' ? getComposerBlocks() : undefined
        if (composerBusyReason === undefined || composerBlocks === undefined) return undefined
        if (typeof composerBlocks.storeFor !== 'function' || typeof composerBlocks.set !== 'function') return undefined
        const store = composerBlocks.storeFor(sessionId)
        const current = typeof store?.getSnapshot === 'function' ? store.getSnapshot() : undefined
        // Respect a block another plugin already raised; this registry stores
        // one block per session. The Stop control remains available through the
        // composer while the host agent turn is running.
        if (current !== undefined && current.reason !== composerBusyReason) return undefined
        composerBlocks.set(sessionId, { reason: composerBusyReason })
        return () => {
          const now = typeof store?.getSnapshot === 'function' ? store.getSnapshot() : undefined
          if (now?.reason === composerBusyReason) composerBlocks.set(sessionId, undefined)
        }
      }, [sessionId, getComposerBlocks, composerBusyReason])

      useEffect(() => {
        if (state.error === null || state.error === undefined) {
          if (errorNoticeId.current !== null && notice.get()?.id === errorNoticeId.current) notice.set(null)
          errorNoticeId.current = null
          lastError.current = null
          return
        }
        if (lastError.current === state.error) return
        lastError.current = state.error
        const shown = showNotice(notice, localizedError(state.error, t), {
          tone: 'error',
          persistent: true,
          actionLabel: t('action.retry'),
          onAction: () => {
            if (errorNoticeId.current !== null && notice.get()?.id === errorNoticeId.current) notice.set(null)
            errorNoticeId.current = null
            lastError.current = null
            void controller.load(true)
          },
        })
        errorNoticeId.current = shown.id
      }, [state.error, notice, t, controller])

      useEffect(() => () => {
        if (errorNoticeId.current !== null && notice.get()?.id === errorNoticeId.current) notice.set(null)
        errorNoticeId.current = null
      }, [notice])

      const generationError = state.generation?.error
      const generationStartedAt = state.generation?.startedAt ?? ''
      const generationPreserveWarning = state.generation?.preserveWarning ?? ''
      useEffect(() => {
        if (generationError === null || generationError === undefined) {
          lastGenerationError.current = null
          return
        }
        if (state.error !== null && state.error !== undefined) return
        const key = `${generationStartedAt}:${generationError.code ?? ''}:${generationError.message ?? ''}:${generationPreserveWarning}`
        if (lastGenerationError.current === key) return
        lastGenerationError.current = key
        const message = localizedGenerationError(generationError, t, state.generation)
        if (message !== '') showNotice(notice, message, { tone: 'error' })
      }, [generationError, generationStartedAt, generationPreserveWarning, state.error, notice, t])

      const hiddenKey = state.hiddenTurns.join(',')
      useEffect(() => {
        if (typeof document === 'undefined') return undefined
        if (state.hiddenTurns.length === 0) return undefined
        const hidden = new Set(state.hiddenTurns)
        let frame = 0

        const markElement = (element, shouldHide) => {
          const wasMarked = element.hasAttribute('data-dshcl-hidden')
          if (shouldHide) {
            if (!wasMarked && element.hidden === true) element.setAttribute('data-dshcl-was-hidden', '1')
            if (element.hidden !== true) element.hidden = true
            element.setAttribute('data-dshcl-hidden', '1')
          } else if (wasMarked) {
            element.removeAttribute('data-dshcl-hidden')
            element.hidden = element.getAttribute('data-dshcl-was-hidden') === '1'
            element.removeAttribute('data-dshcl-was-hidden')
          }
        }

        const patch = () => {
          for (const root of sessionRoots(sessionId)) {
            for (const marked of root.querySelectorAll('[data-dshcl-reveal]')) {
              marked.removeAttribute('data-dshcl-reveal')
            }
            for (const row of root.querySelectorAll('[data-chat-turn]')) {
              if (row.hasAttribute('data-chat-group-key')) continue
              const turn = Number(row.getAttribute('data-chat-turn'))
              markElement(row, Number.isFinite(turn) && hidden.has(turn))
            }
            for (const group of root.querySelectorAll('[data-chat-group-key]')) {
              const leaves = group.querySelectorAll('[data-chat-turn]:not([data-chat-group-key])')
              let hasLeaf = false
              let visibleLeaf = false
              for (const leaf of leaves) {
                const turn = Number(leaf.getAttribute('data-chat-turn'))
                if (!Number.isFinite(turn)) {
                  visibleLeaf = true
                  break
                }
                hasLeaf = true
                if (!hidden.has(turn)) {
                  visibleLeaf = true
                  break
                }
              }
              markElement(group, hasLeaf && !visibleLeaf)
            }
            // DSH fades an action row when its message has another visible
            // message after it. Its selectors also count DOM rows that this
            // plugin hid with [hidden], and its state-based last-response
            // check still sees superseded turns. Restore only the real visible
            // endpoints: the last visible message/tail and the last visible
            // user or steering prompt. Other messages keep the native fade.
            const visible = [...root.querySelectorAll(
              '[data-chat-flow-key]:not([data-chat-group-key]):not([data-chat-flow-kind="turn-process"])',
            )].filter((item) => (
              item.closest('[hidden]') === null
              && item.getAttribute('data-chat-flow-kind') !== null
            ))
            if (visible.length === 0) continue
            visible[visible.length - 1].setAttribute('data-dshcl-reveal', '1')
            for (let index = visible.length - 1; index >= 0; index -= 1) {
              const kind = visible[index].getAttribute('data-chat-flow-kind')
              if (kind === 'user' || kind === 'steering') {
                visible[index].setAttribute('data-dshcl-reveal', '1')
                break
              }
            }
          }
        }

        const schedule = () => {
          if (frame !== 0) return
          frame = requestAnimationFrame(() => {
            frame = 0
            patch()
          })
        }

        patch()
        const observer = new MutationObserver(schedule)
        observer.observe(document.body, {
          childList: true,
          subtree: true,
          attributes: true,
          attributeFilter: ['data-chat-turn', 'data-chat-flow-key', 'data-chat-group-key'],
        })
        return () => {
          observer.disconnect()
          if (frame !== 0) cancelAnimationFrame(frame)
          for (const root of sessionRoots(sessionId)) {
            for (const marked of root.querySelectorAll('[data-dshcl-reveal]')) {
              marked.removeAttribute('data-dshcl-reveal')
            }
            for (const marker of root.querySelectorAll('[data-dshcl-hidden]')) {
              marker.removeAttribute('data-dshcl-hidden')
              marker.hidden = marker.getAttribute('data-dshcl-was-hidden') === '1'
              marker.removeAttribute('data-dshcl-was-hidden')
            }
          }
        }
      }, [sessionId, hiddenKey])

      return null
    }

    async function waitForDraftUploads(conversation, ids) {
      const uploads = conversation?.fileUploads
      if (ids.length === 0 || typeof uploads?.getSnapshot !== 'function') return
      for (let attempt = 0; attempt < 300; attempt += 1) {
        const snapshot = uploads.getSnapshot()
        let waiting = false
        for (const id of ids) {
          const upload = snapshot?.[id]
          if (upload?.status === 'error') throw new Error('attachment-upload-failed')
          if (upload?.status !== 'ready') waiting = true
        }
        if (!waiting) return
        await new Promise(resolve => setTimeout(resolve, 100))
      }
      throw new Error('attachment-upload-timeout')
    }

    function draftFileFromAttachment(answer, block) {
      const binary = atob(answer.data)
      const bytes = new Uint8Array(binary.length)
      for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index)
      const name = typeof answer.name === 'string' && answer.name !== ''
        ? answer.name
        : (block?.type === 'image' ? 'image' : 'file')
      return new File([bytes], name, {
        type: typeof answer.mediaType === 'string' && answer.mediaType !== ''
          ? answer.mediaType
          : 'application/octet-stream',
      })
    }

    /**
     * Rebuild the composer's semantic draft from the sent message text. DSH's
     * UserText evaluator recognizes the same canonical @file, @folder and
     * @session mentions and Markdown quotes that it renders in the transcript.
     * Restoring them as structured spans keeps the composer chips instead of
     * leaving their clipboard spelling as ordinary text.
     */
    function draftSnapshotFromUserText(text, nodes) {
      const references = []
      const quotes = []
      for (const node of Array.isArray(nodes) ? nodes : []) {
        if (node === null || node === undefined || typeof node.start !== 'number'
          || typeof node.end !== 'number' || node.end <= node.start) continue
        if (node.id === 'file' || node.id === 'folder' || node.id === 'session' || node.id === 'plugin') {
          const mention = text.slice(node.start, node.end)
          const rawLabel = node.data?.label
          const label = typeof rawLabel === 'string' && rawLabel !== ''
            ? (node.id === 'folder' ? `${rawLabel.replace(/\/+$/u, '')}/` : rawLabel)
            : mention
          references.push({
            source: node.id === 'plugin' ? 'plugin' : 'reference',
            ref: mention,
            label,
            ...(node.id === 'plugin' ? {} : { appearance: node.id }),
            offset: node.start,
            length: node.end - node.start,
            clipboardText: mention,
          })
        } else if (node.id === 'quote') {
          quotes.push({
            offset: node.start,
            length: node.end - node.start,
            text: typeof node.data?.text === 'string' ? node.data.text : text.slice(node.start, node.end),
          })
        }
      }
      if (references.length === 0 && quotes.length === 0) return text
      return {
        text,
        references,
        ...(quotes.length === 0 ? {} : { quotes }),
      }
    }

    function draftSnapshotFromInputState(input) {
      const references = []
      for (const occurrence of Array.isArray(input?.occurrences) ? input.occurrences : []) {
        if (occurrence === null || occurrence === undefined || typeof occurrence !== 'object') continue
        const { occurrenceId: _occurrenceId, ...reference } = occurrence
        references.push(reference)
      }
      return { text: typeof input?.draft === 'string' ? input.draft : '', references }
    }

    function isEditDraftEmpty(draft) {
      return typeof draft?.snapshot?.text === 'string' && draft.snapshot.text.trim() === ''
        && (!Array.isArray(draft.attachmentIds) || draft.attachmentIds.length === 0)
    }

    /**
     * Native-composer edit mode. The built-in editor keeps owning the draft
     * (text, reference chips and attachment rail); Chatlike only supplies the
     * mode indicator and the pencil send action that replaces DSH's Send.
     */
    function ComposerEditBar({
      sessionId, controller, notice, t, editing, setEditing, getConversation, getUiConversation,
      getEditDraft, setEditDraft, editStatus, setEditStatus, editActions, readCurrentDraftSnapshot,
      useInput, inputActions, useChat,
    }) {
      const editingState = useStore(editing)
      const state = useStore(controller)
      const input = useInput(current => current)
      const statusState = useStore(editStatus)
      const target = editingState[sessionId]
      const targetId = target?.messageId
      const targetMessage = targetId === undefined ? undefined : state.messages?.[targetId]
      const chatHook = typeof useChat === 'function' ? useChat : useNoopChat
      const chatUserNode = chatHook(snapshot => findChatUserNode(snapshot, targetId))
      const chatNodeKey = chatUserNode?.key
      const referenceLabels = chatUserNode?.data?.referenceLabels
      const skillNames = chatUserNode?.data?.skillNames
      const status = statusState[sessionId] ?? {}
      const busy = status.busy === true
      const hydrating = status.hydrating === true
      const error = typeof status.error === 'string' ? status.error : null
      const setBusy = value => { setEditStatus(sessionId, { busy: value === true }) }
      const setHydrating = value => { setEditStatus(sessionId, { hydrating: value === true }) }
      const setError = value => { setEditStatus(sessionId, { error: value ?? null }) }
      const busyRef = useRef(false)
      const submitRef = useRef(null)

      useEffect(() => {
        busyRef.current = false
        setBusy(false)
        setHydrating(false)
        setError(null)
      }, [targetId])

      const liveAttachmentIds = (conversation, ids) => {
        if (!Array.isArray(ids) || ids.length === 0) return []
        if (typeof conversation?.resolveDraftAttachments !== 'function') return []
        try {
          const live = new Set((conversation.resolveDraftAttachments(ids) ?? []).map(item => item?.id))
          return ids.filter(id => live.has(id))
        } catch {
          return []
        }
      }

      useEffect(() => {
        if (target === undefined || target.seeded === true || state.loaded !== true) return undefined
        if (typeof useChat === 'function' && chatUserNode === undefined) return undefined
        const targetMessage = state.messages?.[target.messageId]
        if (targetMessage === undefined) {
          setError(t('error.stale'))
          setEditing(sessionId, { ...target, seeded: true })
          return undefined
        }
        let alive = true
        const markSeeded = () => {
          const current = editing.get()[sessionId]
          if (current?.messageId !== target.messageId || current.seeded === true) return
          setEditing(sessionId, { ...current, seeded: true })
        }
        const normalSnapshot = isDraftSnapshotShape(target.normalSnapshot)
          ? target.normalSnapshot
          : (typeof readCurrentDraftSnapshot === 'function'
            ? readCurrentDraftSnapshot(sessionId)
            : undefined) ?? draftSnapshotFromInputState(input)
        const normalAttachmentIds = Array.isArray(target.normalAttachmentIds)
          ? target.normalAttachmentIds
          : [...input.attachmentIds]
        setEditing(sessionId, { ...target, normalSnapshot, normalAttachmentIds })
        setHydrating(true)
        void (async () => {
          try {
            const conversation = typeof getConversation === 'function' ? getConversation() : undefined
            const saved = typeof getEditDraft === 'function' ? getEditDraft(sessionId, target.messageId) : undefined
            let draft
            let savedAttachmentIds = []
            let useSaved = false
            if (isDraftSnapshotShape(saved?.snapshot)) {
              savedAttachmentIds = liveAttachmentIds(conversation, saved.attachmentIds)
              if (!isEditDraftEmpty({ snapshot: saved.snapshot, attachmentIds: savedAttachmentIds })) {
                draft = saved.snapshot
                useSaved = true
              }
            }
            if (!useSaved) {
              draft = targetMessage.text
              try {
                const userText = typeof getUiConversation === 'function' ? getUiConversation()?.userText : undefined
                if (typeof userText?.createEvaluator === 'function') {
                  const facts = {
                    ...(Array.isArray(referenceLabels) ? { sessionLabels: referenceLabels } : {}),
                    ...(Array.isArray(skillNames) ? { skillNames } : {}),
                  }
                  const nodes = userText.createEvaluator()({ text: targetMessage.text, facts })
                  draft = draftSnapshotFromUserText(targetMessage.text, nodes)
                }
              } catch {
                // The plain text remains a valid draft if the renderer's optional
                // UserText registry is unavailable.
              }
            }
            // Detach the normal draft's attachments without releasing their
            // runtime objects: they must still resolve when edit mode closes.
            for (const id of input.attachmentIds) inputActions.removeAttachment(id)
            inputActions.setDraft(draft)
            if (useSaved) {
              if (savedAttachmentIds.length > 0) inputActions.addAttachments(savedAttachmentIds)
            } else {
              const blocks = Array.isArray(targetMessage.attachments) ? targetMessage.attachments : []
              if (blocks.length > 0) {
                const answers = await Promise.all(blocks.map(block => requestJson('/attachment', {
                  method: 'POST',
                  body: JSON.stringify({ sessionId, block }),
                })))
                if (!alive) return
                const files = answers.map((answer, index) => draftFileFromAttachment(answer, blocks[index]))
                if (conversation === undefined || typeof conversation.createDrafts !== 'function') {
                  throw new Error('attachment-intake-unavailable')
                }
                const drafts = conversation.createDrafts(sessionId, files, true)
                if (!alive) return
                inputActions.addAttachments(drafts.map(item => item.id))
                await waitForDraftUploads(conversation, drafts.map(item => item.id))
                if (!alive) return
              }
            }
            markSeeded()
          } catch {
            if (!alive) return
            setError(t('edit.mode.attachmentsFailed'))
            markSeeded()
          } finally {
            if (alive) setHydrating(false)
          }
        })()
        return () => { alive = false }
      }, [sessionId, target?.messageId, target?.seeded, state.loaded, chatNodeKey, inputActions, getEditDraft, readCurrentDraftSnapshot])

      const exitEditing = () => {
        if (busyRef.current || hydrating || target === undefined || target.seeded !== true) return
        // The store update below is synchronous, but React may not remove the
        // × button before a second click. Keep the writer single-shot.
        busyRef.current = true
        const conversation = typeof getConversation === 'function' ? getConversation() : undefined
        const snapshot = typeof readCurrentDraftSnapshot === 'function'
          ? readCurrentDraftSnapshot(sessionId)
          : undefined
        if (typeof setEditDraft === 'function') {
          setEditDraft(sessionId, target.messageId, {
            snapshot: isDraftSnapshotShape(snapshot) ? snapshot : draftSnapshotFromInputState(input),
            attachmentIds: [...input.attachmentIds],
          })
        }
        for (const id of input.attachmentIds) inputActions.removeAttachment(id)
        inputActions.setDraft(isDraftSnapshotShape(target.normalSnapshot) ? target.normalSnapshot : '')
        if (Array.isArray(target.normalAttachmentIds)) {
          const normalIds = liveAttachmentIds(conversation, target.normalAttachmentIds)
          if (normalIds.length > 0) inputActions.addAttachments(normalIds)
        }
        setEditing(sessionId, null)
      }

      const submitEdit = async () => {
        if (busyRef.current || hydrating) return
        if (target === undefined || target.seeded !== true) return
        if (targetMessage === undefined || targetMessage.canEdit !== true || state.writable !== true) {
          setError(t('error.editUnavailable'))
          return
        }
        if (state.busy === true || state.pending !== null || state.generation?.pending === true) {
          setError(t('error.busy'))
          return
        }
        if (input.draft.trim() === '' && input.attachmentIds.length === 0) {
          setError(t('error.empty'))
          return
        }
        busyRef.current = true
        setBusy(true)
        setError(null)
        const attachmentIds = [...input.attachmentIds]
        const conversation = typeof getConversation === 'function' ? getConversation() : undefined
        try {
          let attachments = []
          if (attachmentIds.length > 0) {
            if (typeof conversation?.serializeDraftAttachments !== 'function') {
              setError(t('edit.mode.attachmentsFailed'))
              return
            }
            try {
              await waitForDraftUploads(conversation, attachmentIds)
              attachments = (await conversation.serializeDraftAttachments(attachmentIds)).attachments
            } catch {
              setError(t('edit.mode.attachmentsNotReady'))
              return
            }
          }
          const result = await controller.applyEdit(target.messageId, input.draft, {
            regenerate: true,
            attachments,
          })
          showResultWarnings(notice, result, t)
          if (result?.autoRegenerate?.error !== undefined) {
            showNotice(notice, localizedError(result.autoRegenerate.error, t), { tone: 'error' })
          }
          if (typeof setEditDraft === 'function') setEditDraft(sessionId, target.messageId, null)
          const normalIds = Array.isArray(target.normalAttachmentIds)
            ? liveAttachmentIds(conversation, target.normalAttachmentIds)
            : []
          for (const id of attachmentIds) inputActions.removeAttachment(id)
          inputActions.setDraft(isDraftSnapshotShape(target.normalSnapshot) ? target.normalSnapshot : '')
          if (normalIds.length > 0) inputActions.addAttachments(normalIds)
          for (const id of attachmentIds) {
            if (normalIds.includes(id)) continue
            if (typeof conversation?.releaseDraftAttachment === 'function') {
              conversation.releaseDraftAttachment(id)
            }
          }
          setEditing(sessionId, null)
        } catch (submitError) {
          setError(localizedError(submitError, t))
        } finally {
          busyRef.current = false
          setBusy(false)
          setHydrating(false)
        }
      }

      submitRef.current = submitEdit

      useEffect(() => {
        if (targetId === undefined || typeof window === 'undefined') return undefined
        const onKeyDown = (event) => {
          if (event.key !== 'Enter' || event.defaultPrevented || event.repeat) return
          if (event.isComposing || event.keyCode === 229) return
          const origin = event.target
          if (origin === null || origin === undefined || typeof origin.closest !== 'function') return
          if (origin.closest('[contenteditable="true"], [role="textbox"]') === null) return
          if (!sessionRoots(sessionId).some(root => root.contains(origin))) return
          const plain = !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey
          const accelerated = event.key === 'Enter'
            && (event.ctrlKey || event.metaKey) !== (event.ctrlKey && event.metaKey)
            && !event.altKey && !event.shiftKey
          if (!plain && !accelerated) return
          event.preventDefault()
          event.stopPropagation()
          void submitRef.current?.()
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => { window.removeEventListener('keydown', onKeyDown, true) }
      }, [sessionId, targetId])

      editActions.set(sessionId, { exit: exitEditing, submit: submitEdit })
      useEffect(() => () => { editActions.delete(sessionId) }, [sessionId, editActions])

      if (target === undefined) return null

      const sendDisabled = busy || hydrating || target.seeded !== true
        || input.phase !== 'plain' || (input.draft.trim() === '' && input.attachmentIds.length === 0)
        || state.pending !== null || state.busy === true || state.generation?.pending === true
      return h('button', {
        type: 'button',
        className: 'dshcl-edit-submit',
        'aria-label': t('edit.mode.send'),
        title: t('edit.mode.send'),
        disabled: sendDisabled,
        onClick: () => { void submitEdit() },
      }, h('span', { className: 'dshcl-icon', 'aria-hidden': 'true' }, h(EditIcon)))
    }

    /**
     * The edit-mode strip lives in DSH's conversation.input.dock list, beside
     * the Todo, Goal, Queue, and Task cards. It is a normal in-flow dock item,
     * never an overlay on top of those cards or the composer.
     */
    function ComposerEditDock({ sessionId, editing, editStatus, editActions, useChat, t }) {
      const editingState = useStore(editing)
      const target = editingState[sessionId]
      const status = useStore(editStatus)[sessionId] ?? {}
      const chatHook = typeof useChat === 'function' ? useChat : useNoopChat
      const nodeKey = chatHook(snapshot => target === undefined
        ? undefined
        : findChatNodeKey(snapshot, 'user', target.messageId))
      if (target === undefined) return null
      const busy = status.busy === true
      const hydrating = status.hydrating === true
      const error = typeof status.error === 'string' ? status.error : null
      return h('div', { className: 'dshcl-edit-dock' },
        h('div', { className: 'dshcl-edit-dock-bar', role: 'status' },
          h('span', { className: 'dshcl-edit-dock-glyph', 'aria-hidden': 'true' }, h(EditIcon)),
          h('span', { className: 'dshcl-edit-dock-title' }, t('edit.mode.title')),
          hydrating
            ? h('span', { className: 'dshcl-edit-dock-detail' }, t('edit.mode.attachmentsLoading'))
            : null,
          error === null
            ? null
            : h('span', { className: 'dshcl-edit-dock-error', role: 'alert' }, error),
          h('span', { className: 'dshcl-edit-dock-actions' },
            h('button', {
              type: 'button',
              className: 'dshcl-edit-dock-locate',
              'aria-label': t('edit.mode.locate'),
              title: t('edit.mode.locate'),
              onClick: () => {
                locateEditedMessage(sessionId, nodeKey, Number.isInteger(target.turn) ? target.turn : undefined)
              },
            }, h(LocateIcon)),
            h('button', {
              type: 'button',
              className: 'dshcl-edit-dock-close',
              'aria-label': t('edit.mode.exit'),
              title: t('edit.mode.exit'),
              disabled: busy || hydrating || target.seeded !== true,
              onClick: () => { editActions.get(sessionId)?.exit?.() },
            }, '×'),
          ),
        ),
      )
    }

    function focusConversationFallback() {
      if (typeof document === 'undefined') return
      const selectors = '[contenteditable="true"], textarea, [role="textbox"]'
      for (const scope of document.querySelectorAll('[data-conversation-session]')) {
        const candidate = scope.querySelector(selectors)
        if (candidate !== null && typeof candidate.focus === 'function') {
          candidate.focus()
          return
        }
      }
      const fallback = document.querySelector(selectors)
      if (fallback !== null && typeof fallback.focus === 'function') fallback.focus()
    }

    function DialogHost({ dialog, notice, t }) {
      const active = useStore(dialog)
      const toast = useStore(notice)
      const shortcuts = useStore(fixedShortcuts)
      const [text, setText] = useState('')
      const [busy, setBusy] = useState(false)
      const [error, setError] = useState(null)
      const [completed, setCompleted] = useState(false)
      const [deleteMode, setDeleteMode] = useState(null)
      const previousFocus = useRef(null)
      const textareaRef = useRef(null)
      const cancelRef = useRef(null)
      const completedCloseRef = useRef(null)
      const dialogRef = useRef(null)

      useEffect(() => {
        setBusy(false)
        setError(null)
        setCompleted(false)
        setDeleteMode(null)
        if (active?.kind === 'edit') setText(active.text ?? '')
        else setText('')
        if (active !== null) {
          previousFocus.current = document.activeElement
          const timer = setTimeout(() => {
            if (active.kind === 'edit') {
              const element = textareaRef.current
              if (element !== null) {
                element.focus()
                const end = element.value.length
                try { element.setSelectionRange(end, end) } catch { /* non-text controls */ }
              }
            } else if (cancelRef.current !== null) {
              cancelRef.current.focus()
            }
          }, 0)
          return () => { clearTimeout(timer) }
        }
        const previous = previousFocus.current
        previousFocus.current = null
        if (previous !== null) {
          if (previous !== document.body
            && previous.isConnected !== false
            && typeof previous.focus === 'function') {
            previous.focus()
          } else {
            focusConversationFallback()
          }
        }
        return undefined
      }, [active])

      useEffect(() => {
        if (toast === null || toast.persistent === true) return undefined
        const timer = setTimeout(() => {
          if (notice.get()?.id === toast.id) notice.set(null)
        }, 6000)
        return () => { clearTimeout(timer) }
      }, [toast, notice])

      useEffect(() => {
        if (completed && completedCloseRef.current !== null) completedCloseRef.current.focus()
      }, [completed])

      useEffect(() => {
        if (active === null) return undefined
        const onKeyDown = (event) => {
          if (event.isComposing) return
          if (event.key === 'Escape' && !busy) {
            event.preventDefault()
            event.stopPropagation()
            dialog.set(null)
            return
          }
          if (event.key !== 'Tab' || dialogRef.current === null) return
          const focusables = [...dialogRef.current.querySelectorAll(
            'button:not(:disabled), textarea:not(:disabled), [href], input:not(:disabled), select:not(:disabled), [tabindex]:not([tabindex="-1"])',
          )]
          if (focusables.length === 0) return
          const first = focusables[0]
          const last = focusables[focusables.length - 1]
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault()
            last.focus()
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault()
            first.focus()
          }
        }
        window.addEventListener('keydown', onKeyDown, true)
        return () => { window.removeEventListener('keydown', onKeyDown, true) }
      }, [active, busy, dialog])

      const close = () => {
        if (!busy) dialog.set(null)
      }

      const saveEdit = async () => {
        if (busy || active?.kind !== 'edit') return
        if (text.trim() === '') {
          setError(t('error.empty'))
          return
        }
        setBusy(true)
        setError(null)
        try {
          const result = await active.submit(text)
          showResultWarnings(notice, result, t)
          if (result?.autoRegenerate?.error !== undefined) {
            showNotice(notice, localizedError(result.autoRegenerate.error, t), { tone: 'error' })
          }
          dialog.set(null)
        } catch (submitError) {
          setCompleted(true)
          setError(localizedError(submitError, t))
          setBusy(false)
        }
      }

      const confirmDelete = async () => {
        if (busy || active?.kind !== 'delete' || deleteMode === null) return
        setBusy(true)
        setError(null)
        try {
          const mode = deleteMode
          const result = await active.submit(mode)
          if (result?.flushed !== true) {
            setCompleted(true)
            setError(t('delete.unflushed'))
            setBusy(false)
            if (typeof active.reload === 'function') void active.reload().catch(() => {})
            return
          }
          dialog.set(null)
        } catch (submitError) {
          setError(localizedError(submitError, t))
          setBusy(false)
          if (typeof active.reload === 'function') void active.reload().catch(() => {})
        }
      }

      const confirmRegenerate = () => {
        if (busy || active?.kind !== 'regenerateConfirm') return
        const submit = active.submit
        setBusy(true)
        setError(null)
        // controller.regenerate() resolves only after the new reply finishes.
        // Close the confirmation now; the existing action flow reports results
        // or errors itself when the request returns.
        dialog.set(null)
        Promise.resolve().then(() => submit()).catch((submitError) => {
          showNotice(notice, localizedError(submitError, t), { tone: 'error' })
        })
      }

      const onTextKeyDown = (event) => {
        if (event.isComposing || event.nativeEvent?.isComposing || event.keyCode === 229) return
        if (matchesFixedShortcut(event, shortcuts.send)) {
          event.preventDefault()
          void saveEdit()
          return
        }
        if (matchesFixedShortcut(event, shortcuts.newline)) {
          event.preventDefault()
          const target = event.target
          if (target !== null && target !== undefined && typeof target.setRangeText === 'function') {
            const start = typeof target.selectionStart === 'number' ? target.selectionStart : target.value.length
            const end = typeof target.selectionEnd === 'number' ? target.selectionEnd : start
            target.setRangeText('\n', start, end, 'end')
            setText(target.value)
          } else {
            setText(current => `${current}\n`)
          }
        }
      }

      const deleteConfirmDisabled = busy || deleteMode === null
      const deleteConfirmLabel = busy ? t('delete.deleting') : t('action.deleteTurn')
      const editCaution = active?.kind === 'edit' && active.role === 'user'
        ? t('edit.caution.user')
        : null
      const editDescribedBy = [
        editCaution === null ? null : 'dshcl-edit-caution',
        'dshcl-edit-hint',
        error === null ? null : 'dshcl-dialog-error',
      ].filter(Boolean).join(' ')
      const editShortcutHint = t('edit.hint', {
        save: fixedShortcutLabel(shortcuts.send, 'Enter'),
        newline: fixedShortcutLabel(shortcuts.newline, 'Shift+Enter'),
      })
      let body = null
      if (active?.kind === 'edit') {
        body = h(React.Fragment, null,
          h('div', { className: 'dshcl-dialog-header' },
            h('h2', { id: 'dshcl-dialog-title' },
              t(active.role === 'assistant' ? 'edit.title.assistant' : 'edit.title.user')),
            h('button', {
              type: 'button',
              className: 'dshcl-dialog-close',
              'aria-label': t('dialog.close'),
              title: t('dialog.close'),
              'aria-disabled': busy ? 'true' : undefined,
              onClick: () => { if (!busy) dialog.set(null) },
            }, '×'),
          ),
          editCaution === null ? null : h('p', { id: 'dshcl-edit-caution' }, editCaution),
          h('textarea', {
            ref: textareaRef,
            className: 'dshcl-textarea',
            value: text,
            rows: 8,
            spellCheck: true,
            placeholder: t('edit.placeholder'),
            'aria-label': t(active.role === 'assistant' ? 'edit.title.assistant' : 'edit.title.user'),
            'aria-describedby': editDescribedBy,
            readOnly: busy,
            onChange: (event) => { setText(event.target.value) },
            onKeyDown: onTextKeyDown,
          }),
          error === null ? null : h('p', { id: 'dshcl-dialog-error', className: 'dshcl-error', role: 'alert' }, error),
          h('div', { className: 'dshcl-dialog-footer' },
            h('span', { id: 'dshcl-edit-hint', className: 'dshcl-hint' }, editShortcutHint),
            h('button', {
              type: 'button',
              className: 'dshcl-btn dshcl-btn-secondary',
              'aria-disabled': busy ? 'true' : undefined,
              onClick: close,
            }, t('dialog.cancel')),
            h('button', {
              type: 'button',
              className: 'dshcl-btn dshcl-btn-primary',
              'aria-disabled': busy ? 'true' : undefined,
              onClick: () => { void saveEdit() },
            }, busy ? t('edit.saving') : t('edit.save')),
          ),
        )
      } else if (active?.kind === 'regenerateConfirm') {
        body = h(React.Fragment, null,
          h('h2', { id: 'dshcl-dialog-title' }, t('regenerateConfirm.title')),
          error === null ? null : h('p', { id: 'dshcl-dialog-error', className: 'dshcl-error', role: 'alert' }, error),
          h('div', { className: 'dshcl-dialog-footer' },
            h('button', {
              type: 'button',
              ref: cancelRef,
              className: 'dshcl-btn dshcl-btn-secondary',
              'aria-disabled': busy ? 'true' : undefined,
              onClick: close,
            }, t('dialog.cancel')),
            h('button', {
              type: 'button',
              className: 'dshcl-btn dshcl-btn-primary',
              disabled: busy,
              'aria-disabled': busy ? 'true' : undefined,
              onClick: () => { void confirmRegenerate() },
            }, t('regenerateConfirm.confirm')),
          ),
        )
      } else if (active?.kind === 'delete') {
        body = h(React.Fragment, null,
          h('div', { className: 'dshcl-dialog-header' },
            h('h2', { id: 'dshcl-dialog-title' }, t('delete.title')),
            h('button', {
              type: 'button',
              className: 'dshcl-dialog-close',
              'aria-label': t('dialog.close'),
              title: t('dialog.close'),
              'aria-disabled': busy ? 'true' : undefined,
              onClick: () => { if (!busy) dialog.set(null) },
            }, '×'),
          ),
          completed ? null : h('fieldset', {
            className: 'dshcl-delete-options',
            disabled: busy,
          },
            h('legend', null, t('delete.scope')),
            h('label', {
              className: 'dshcl-delete-option',
            },
              h('input', {
                id: 'dshcl-delete-mode-only',
                type: 'radio',
                name: 'dshcl-delete-mode',
                value: 'only',
                checked: deleteMode === 'only',
                disabled: busy,
                'aria-labelledby': 'dshcl-delete-only-title',
                onChange: () => { setDeleteMode('only') },
              }),
              h('span', { id: 'dshcl-delete-only-title', className: 'dshcl-delete-option-title' }, t('delete.option.current')),
            ),
            h('label', {
              className: 'dshcl-delete-option',
            },
              h('input', {
                id: 'dshcl-delete-mode-subtree',
                type: 'radio',
                name: 'dshcl-delete-mode',
                value: 'subtree',
                checked: deleteMode === 'subtree',
                disabled: busy,
                'aria-labelledby': 'dshcl-delete-subtree-title',
                onChange: () => { setDeleteMode('subtree') },
              }),
              h('span', { id: 'dshcl-delete-subtree-title', className: 'dshcl-delete-option-title' }, t('delete.option.currentAndDependents')),
            ),
          ),
          completed ? null : h('p', { id: 'dshcl-delete-warning', className: 'dshcl-warning' }, t('delete.warning')),
          error === null ? null : h('p', { id: 'dshcl-dialog-error', className: 'dshcl-error', role: 'alert' }, error),
          h('div', { className: 'dshcl-dialog-footer' },
            completed
              ? h('button', {
                type: 'button',
                ref: completedCloseRef,
                className: 'dshcl-btn dshcl-btn-secondary',
                onClick: close,
              }, t('dialog.close'))
              : [
                h('button', {
                  key: 'delete-cancel',
                  type: 'button',
                  ref: cancelRef,
                  className: 'dshcl-btn dshcl-btn-secondary',
                  'aria-disabled': busy ? 'true' : undefined,
                  onClick: close,
                }, t('dialog.cancel')),
                h('button', {
                  key: 'delete-confirm',
                  type: 'button',
                  className: 'dshcl-btn dshcl-btn-danger',
                  disabled: deleteConfirmDisabled,
                  'aria-disabled': deleteConfirmDisabled ? 'true' : undefined,
                  onClick: () => { void confirmDelete() },
                }, deleteConfirmLabel),
              ],
          ),
        )
      }

      const describedBy = active?.kind === 'delete'
        ? [
          completed ? null : 'dshcl-delete-warning',
          error === null ? null : 'dshcl-dialog-error',
        ].filter(Boolean).join(' ') || undefined
        : active?.kind === 'regenerateConfirm'
          ? [
            error === null ? null : 'dshcl-dialog-error',
          ].filter(Boolean).join(' ') || undefined
        : active?.kind === 'edit'
          ? [
            editCaution === null ? null : 'dshcl-edit-caution',
            error === null ? null : 'dshcl-dialog-error',
          ].filter(Boolean).join(' ') || undefined
          : undefined

      return h(React.Fragment, null,
        h('style', { 'data-dshcl-style': '1' }, CSS),
        active === null || body === null ? null : h('div', {
          className: 'dshcl-backdrop',
          onMouseDown: (event) => {
            if (event.target === event.currentTarget) close()
          },
        }, h('div', {
          ref: dialogRef,
          className: 'dshcl-dialog',
          role: active?.kind === 'delete' ? 'alertdialog' : 'dialog',
          'aria-modal': 'true',
          'aria-labelledby': 'dshcl-dialog-title',
          'aria-describedby': describedBy,
          'aria-busy': busy ? 'true' : undefined,
        }, body)),
        toast === null ? null : h('div', {
          className: 'dshcl-notice',
          role: toast.tone === 'error' ? 'alert' : 'status',
        },
          h('span', { className: 'dshcl-notice-text' }, toast.message),
          toast.actionLabel === undefined || typeof toast.onAction !== 'function' ? null : h('button', {
            type: 'button',
            className: 'dshcl-notice-action',
            onClick: () => {
              const action = toast.onAction
              notice.set(null)
              action()
            },
          }, toast.actionLabel),
          h('button', {
            type: 'button',
            className: 'dshcl-notice-close',
            'aria-label': t('notice.dismiss'),
            title: t('notice.dismiss'),
            onClick: () => { notice.set(null) },
          }, '×'),
        ),
      )
    }

    function useConfigFormSnapshot(form) {
      const [snapshot, setSnapshot] = useState(() => form.getSnapshot())
      useEffect(() => {
        const update = () => { setSnapshot(form.getSnapshot()) }
        const unsubscribe = form.subscribe(update)
        update()
        return unsubscribe
      }, [form])
      return snapshot
    }

    function ChatlikeSettingsPanel({ configForm, view, t }) {
      const snapshot = useConfigFormSnapshot(configForm)
      const [saving, setSaving] = useState(null)
      const [failed, setFailed] = useState(null)
      const values = snapshot.value ?? {}
      const configuredImageText = typeof values.assistantImageText === 'string' && values.assistantImageText !== ''
        ? values.assistantImageText
        : DEFAULT_ASSISTANT_IMAGE_TEXT
      const [imageTextDraft, setImageTextDraft] = useState(configuredImageText)
      useEffect(() => {
        setImageTextDraft(configuredImageText)
      }, [configuredImageText])
      if (view === 'summary' || snapshot.status !== 'ready') return null
      const writable = snapshot.writable === true
      const toggle = (field, next) => {
        if (saving !== null || !writable) return
        setFailed(null)
        setSaving(field)
        Promise.resolve(configForm.set(field, next))
          .then(saved => { if (saved === false) setFailed(field) }, () => { setFailed(field) })
          .finally(() => { setSaving(current => current === field ? null : current) })
      }
      const saveImageText = () => {
        if (saving !== null || !writable) return
        const next = imageTextDraft.trim() === '' ? DEFAULT_ASSISTANT_IMAGE_TEXT : imageTextDraft
        setFailed(null)
        setSaving(ASSISTANT_IMAGE_TEXT_FIELD)
        Promise.resolve(configForm.set(ASSISTANT_IMAGE_TEXT_FIELD, next))
          .then(saved => {
            if (saved === false) {
              setFailed(ASSISTANT_IMAGE_TEXT_FIELD)
              return
            }
            setImageTextDraft(next)
          }, () => { setFailed(ASSISTANT_IMAGE_TEXT_FIELD) })
          .finally(() => { setSaving(current => current === ASSISTANT_IMAGE_TEXT_FIELD ? null : current) })
      }
      const resetDefaults = async () => {
        if (saving !== null || !writable) return
        setFailed(null)
        setSaving('reset')
        try {
          for (const field of UI_SETTING_FIELDS) {
            const saved = await configForm.unset(field)
            if (saved === false) {
              setFailed('reset')
              return
            }
          }
        } catch {
          setFailed('reset')
        } finally {
          setSaving(null)
        }
      }
      const settingRow = (field, key, enabled) => {
        const prefix = `settings.${key}`
        const descriptionId = `dshcl-settings-${key}-description`
        return h('div', { className: 'dshcl-setting-row' },
          h('div', { className: 'dshcl-setting-copy' },
            h('div', { className: 'dshcl-setting-title' }, t(`${prefix}.title`)),
            h('div', { className: 'dshcl-setting-description', id: descriptionId }, t(`${prefix}.description`)),
            writable ? null : h('div', { className: 'dshcl-setting-readonly' }, t(`${prefix}.readOnly`)),
            failed === field ? h('div', { className: 'dshcl-setting-error', role: 'alert' }, t(`${prefix}.error`)) : null,
          ),
          h('button', {
            type: 'button',
            role: 'switch',
            className: 'dshcl-setting-switch',
            'aria-checked': enabled ? 'true' : 'false',
            'aria-label': t(`${prefix}.title`),
            'aria-describedby': descriptionId,
            title: t(`${prefix}.title`),
            disabled: saving !== null || !writable,
            onClick: () => { toggle(field, !enabled) },
          }, h('span', { className: 'dshcl-setting-thumb' })),
        )
      }
      const settingTextField = (field, key) => {
        const prefix = `settings.${key}`
        const descriptionId = `dshcl-settings-${key}-description`
        const textSaving = saving === field
        return h('div', { className: 'dshcl-setting-row dshcl-setting-row-text' },
          h('div', { className: 'dshcl-setting-copy' },
            h('div', { className: 'dshcl-setting-title' }, t(`${prefix}.title`)),
            h('div', { className: 'dshcl-setting-description', id: descriptionId }, t(`${prefix}.description`)),
            writable ? null : h('div', { className: 'dshcl-setting-readonly' }, t(`${prefix}.readOnly`)),
            failed === field ? h('div', { className: 'dshcl-setting-error', role: 'alert' }, t(`${prefix}.error`)) : null,
          ),
          h('div', { className: 'dshcl-setting-text-control' },
            h('input', {
              type: 'text',
              className: 'dshcl-setting-input',
              value: imageTextDraft,
              placeholder: DEFAULT_ASSISTANT_IMAGE_TEXT,
              'aria-label': t(`${prefix}.title`),
              'aria-describedby': descriptionId,
              disabled: saving !== null || !writable,
              onChange: (event) => { setImageTextDraft(event.target.value) },
              onKeyDown: (event) => {
                if (event.key !== 'Enter') return
                event.preventDefault()
                saveImageText()
              },
            }),
            h('button', {
              type: 'button',
              className: 'dshcl-btn dshcl-btn-secondary dshcl-setting-text-save',
              disabled: saving !== null || !writable || imageTextDraft === configuredImageText,
              onClick: saveImageText,
              title: t(`${prefix}.title`),
            }, textSaving ? t('edit.saving') : t(`${prefix}.saveLabel`)),
          ),
        )
      }
      return h(React.Fragment, null,
        settingRow(ASSISTANT_IMAGE_TEXT_ENABLED_FIELD, 'assistantImageTextEnabled', values.assistantImageTextEnabled !== false),
        values.assistantImageTextEnabled !== false
          ? settingTextField(ASSISTANT_IMAGE_TEXT_FIELD, 'assistantImageText')
          : null,
        settingRow(BOLD_UI_FIELD, 'boldUi', values.boldUi !== false),
        settingRow(CHAT_MODE_ONLY_FIELD, 'chatModeOnly', values.chatModeOnly === true),
        settingRow(CONFIRM_REGENERATE_FIELD, 'confirmRegenerate', values.confirmRegenerate === true),
        h('div', { className: 'dshcl-settings-footer' },
          h('button', {
            type: 'button',
            className: 'dshcl-btn dshcl-btn-secondary',
            disabled: saving !== null || !writable,
            onClick: () => { void resetDefaults() },
          }, t('settings.reset.label')),
          h('span', { className: 'dshcl-settings-note' }, t('settings.reset.note')),
        ),
        failed === 'reset' ? h('div', { className: 'dshcl-setting-error', role: 'alert' }, t('settings.reset.error')) : null,
      )
    }

    function ExportVersionsButton({ subject, t }) {
      const target = subject?.kind === 'bundle'
        && subject.pkg?.name === SETTINGS_NAMESPACE
        && subject.pkg?.installed === true
      const [busy, setBusy] = useState(false)
      const [result, setResult] = useState(null)
      if (!target) return null
      const run = () => {
        if (busy) return
        setBusy(true)
        setResult(null)
        requestJson('/export-versions', {
          method: 'POST',
          body: '{}',
        })
          .then((answer) => {
            const count = Array.isArray(answer.exported) ? answer.exported.length : 0
            const skipped = Number.isSafeInteger(answer.skipped) ? answer.skipped : 0
            if (count === 0 && skipped === 0) {
              setResult({ tone: 'status', key: 'exportVersions.none' })
            } else if (skipped > 0) {
              setResult({ tone: 'status', key: 'exportVersions.doneSkipped', params: { count, skipped } })
            } else {
              setResult({ tone: 'status', key: 'exportVersions.done', params: { count } })
            }
            setBusy(false)
          })
          .catch(() => {
            setResult({ tone: 'error', key: 'exportVersions.error' })
            setBusy(false)
          })
      }
      return h('div', { className: 'dshcl-export-action' },
        h('button', {
          type: 'button',
          className: 'dshcl-btn dshcl-btn-secondary dshcl-export-button',
          title: t('exportVersions.description'),
          disabled: busy,
          onClick: run,
        }, busy ? t('exportVersions.busy') : t('exportVersions.label')),
        result === null ? null : h('span', {
          className: `dshcl-export-status${result.tone === 'error' ? ' dshcl-export-error' : ''}`,
          role: result.tone === 'error' ? 'alert' : 'status',
        }, t(result.key, result.params)),
      )
    }

    function apply(ctx) {
      const dialogStore = createStore(null)
      const noticeStore = createStore(null)
      const editingStore = createStore(readEditingCache())
      const inlineEditingStore = createStore({})
      const editDraftsStore = createStore(readEditDraftsCache())
      const editStatusStore = createStore({})
      const editActions = new Map()
      const controllers = new Map()
      const configForms = typeof ctx.get === 'function' ? ctx.get('configForms') : undefined
      const settingsForm = configForms !== undefined && configForms !== null && typeof configForms.get === 'function'
        ? configForms.get(SETTINGS_NAMESPACE)
        : null
      const shortcuts = typeof ctx.get === 'function' ? ctx.get('shortcuts') : undefined
      const getConversation = () => {
        try {
          return typeof ctx.get === 'function' ? ctx.get('conversation') : undefined
        } catch {
          return undefined
        }
      }
      const getUiConversation = () => {
        try {
          if (typeof ctx.get === 'function') {
            const service = ctx.get('uiConversation')
            if (service !== undefined) return service
          }
          return ctx.uiConversation
        } catch {
          return undefined
        }
      }
      const getComposerBlocks = () => getConversation()?.blocks
      const readCurrentDraftSnapshot = (sessionId) => {
        try {
          const conversation = getConversation()
          if (conversation === undefined || conversation === null) return undefined
          let scope
          try {
            scope = getSessionBinding(sessionId)?.ctx
          } catch {
            scope = undefined
          }
          if ((scope === undefined || scope === null) && typeof ctx.get === 'function') {
            scope = ctx.get('sessions')?.scope?.(sessionId)
          }
          if (scope === undefined || scope === null || typeof conversation.input?.for !== 'function') return undefined
          const snapshot = conversation.input.for(scope)?.draftSnapshot
          return isDraftSnapshotShape(snapshot) ? snapshot : undefined
        } catch {
          return undefined
        }
      }
      const setEditingTarget = (sessionId, next) => {
        const current = editingStore.get()
        const nextState = { ...current }
        if (next === null) delete nextState[sessionId]
        else nextState[sessionId] = next
        editingStore.set(nextState)
        writeEditingCache(nextState)
        if (next === null) setEditStatus(sessionId, null)
      }
      const setInlineEditingTarget = (sessionId, next) => {
        const current = inlineEditingStore.get()
        const nextState = { ...current }
        if (next === null) delete nextState[sessionId]
        else nextState[sessionId] = next
        inlineEditingStore.set(nextState)
      }
      function setEditStatus(sessionId, patch) {
        const current = editStatusStore.get()
        const nextState = { ...current }
        if (patch === null) delete nextState[sessionId]
        else nextState[sessionId] = { ...(current[sessionId] ?? {}), ...patch }
        editStatusStore.set(nextState)
      }
      const getEditDraft = (sessionId, messageId) => editDraftsStore.get()[sessionId]?.[messageId]
      const setEditDraft = (sessionId, messageId, draft) => {
        const current = editDraftsStore.get()
        const entries = { ...(current[sessionId] ?? {}) }
        if (draft === null || draft === undefined) delete entries[messageId]
        else entries[messageId] = draft
        const nextState = { ...current }
        if (Object.keys(entries).length === 0) delete nextState[sessionId]
        else nextState[sessionId] = entries
        editDraftsStore.set(nextState)
        writeEditDraftsCache(nextState)
      }
      const getSessionBinding = (sessionId) => {
        try {
          return typeof ctx.get === 'function' ? ctx.get('sessions')?.binding(sessionId) : undefined
        } catch {
          return undefined
        }
      }

      const controllerFor = (sessionId) => {
        let controller = controllers.get(sessionId)
        if (controller === undefined) {
          controller = createController(ctx, sessionId)
          controllers.set(sessionId, controller)
        }
        return controller
      }

      ctx.effect(() => () => {
        for (const controller of controllers.values()) controller.dispose()
        controllers.clear()
        disposeVariantPatches()
        dialogStore.set(null)
        noticeStore.set(null)
        editStatusStore.set({})
        editActions.clear()
        editingStore.set({})
        inlineEditingStore.set({})
        writeEditingCache({})
      }, 'dsh-chatlike: per-session state')

      ctx.effect(() => {
        const disposers = BUILT_IN_LOCALES.map(locale =>
          ctx.locale.register(NS, locale, locale === 'zh' ? ZH : EN))
        return () => {
          for (const dispose of disposers) dispose()
        }
      }, 'dsh-chatlike: dictionaries')

      if (settingsForm !== null) {
        ctx.effect(() => {
          const applyUiPreferences = () => {
            const snapshot = settingsForm.getSnapshot()
            const value = snapshot.status === 'ready' ? snapshot.value : undefined
            const root = typeof document === 'undefined' ? undefined : document.documentElement
            if (root !== undefined && root !== null) {
              if (value?.boldUi === false) root.setAttribute('data-dshcl-ui-weight', 'regular')
              else root.removeAttribute('data-dshcl-ui-weight')
            }
            const chatModeOnly = value?.chatModeOnly === true
            const confirmRegenerate = value?.confirmRegenerate === true
            const previous = uiPreferences.get()
            if (previous.chatModeOnly !== chatModeOnly || previous.confirmRegenerate !== confirmRegenerate) {
              uiPreferences.set({ chatModeOnly, confirmRegenerate })
            }
          }
          applyUiPreferences()
          const unsubscribe = settingsForm.subscribe(applyUiPreferences)
          return () => {
            unsubscribe()
            const root = typeof document === 'undefined' ? undefined : document.documentElement
            if (root !== undefined && root !== null) root.removeAttribute('data-dshcl-ui-weight')
            uiPreferences.set({ chatModeOnly: false, confirmRegenerate: false })
          }
        }, 'dsh-chatlike: ui preferences')

        if (typeof configForms.whileServed === 'function') {
          ctx.effect(() => configForms.whileServed([SETTINGS_NAMESPACE], () =>
            ctx.slots.inject('plugins.bundle.config', () =>
              ctx.slots.register({
                name: 'plugins.bundle.config',
                key: SETTINGS_NAMESPACE,
                locale: NS,
                inject: () => ({ configForm: settingsForm }),
              }, ChatlikeSettingsPanel),
            ),
          ), 'dsh-chatlike: plugin detail settings')
        }
      }

      const fixedCatalog = shortcuts?.fixedCatalog
      if (fixedCatalog !== undefined && fixedCatalog !== null
        && typeof fixedCatalog.getSnapshot === 'function'
        && typeof fixedCatalog.subscribe === 'function') {
        ctx.effect(() => {
          const sync = () => {
            const rows = fixedCatalog.getSnapshot()
            const byId = id => Array.isArray(rows) ? rows.find(row => row?.id === id) : undefined
            fixedShortcuts.set({
              send: byId('fixed.send') ?? DEFAULT_FIXED_SHORTCUTS.send,
              newline: byId('fixed.newline') ?? DEFAULT_FIXED_SHORTCUTS.newline,
            })
          }
          sync()
          const unsubscribe = fixedCatalog.subscribe(sync)
          return () => {
            unsubscribe()
            fixedShortcuts.set(DEFAULT_FIXED_SHORTCUTS)
          }
        }, 'dsh-chatlike: fixed shortcut references')
      }

      const injectSession = sessionId => ({
        controller: controllerFor(sessionId),
        dialog: dialogStore,
        notice: noticeStore,
        editing: editingStore,
        setEditing: setEditingTarget,
        inlineEditing: inlineEditingStore,
        setInlineEditing: setInlineEditingTarget,
        editDrafts: editDraftsStore,
        getEditDraft,
        setEditDraft,
        editStatus: editStatusStore,
        setEditStatus,
        editActions,
        readCurrentDraftSnapshot,
        getComposerBlocks,
        getConversation,
        getUiConversation,
        getSessionBinding,
      })

      ctx.slots.inject('conversation.chat.user-actions', () =>
        ctx.slots.register({
          name: 'conversation.chat.user-actions',
          id: 'chatlike',
          order: 30,
          locale: NS,
          inject: injectSession,
        }, UserMessageActions),
      )

      ctx.slots.inject('conversation.chat.assistant-actions', () =>
        ctx.slots.register({
          name: 'conversation.chat.assistant-actions',
          id: 'chatlike',
          order: 30,
          locale: NS,
          inject: injectSession,
        }, AssistantMessageActions),
      )

      ctx.slots.inject('conversation.chat.turnTail', () =>
        ctx.slots.register({
          name: 'conversation.chat.turnTail',
          id: 'chatlike-turn-tail',
          order: 30,
          locale: NS,
          inject: injectSession,
        }, UnfinishedTurnActions),
      )

      ctx.slots.inject('conversation.input.overlay', () =>
        ctx.slots.register({
          name: 'conversation.input.overlay',
          id: 'chatlike-hidden-rows',
          order: 60,
          locale: NS,
          inject: injectSession,
        }, TranscriptPatcher),
      )

      ctx.slots.inject('conversation.input.right', () =>
        ctx.slots.register({
          name: 'conversation.input.right',
          id: 'chatlike-edit-mode',
          order: 0,
          locale: NS,
          inject: injectSession,
        }, ComposerEditBar),
      )

      ctx.slots.inject('conversation.input.dock', () =>
        ctx.slots.register({
          name: 'conversation.input.dock',
          id: 'chatlike-edit-mode',
          order: 100,
          locale: NS,
          inject: injectSession,
        }, ComposerEditDock),
      )

      ctx.slots.inject('shell.overlay', () =>
        ctx.slots.register({
          name: 'shell.overlay',
          id: 'chatlike-dialog',
          order: 200,
          locale: NS,
          inject: () => ({ dialog: dialogStore, notice: noticeStore }),
        }, DialogHost),
      )

      ctx.slots.inject('plugins.detail.actions', () =>
        ctx.slots.register({
          name: 'plugins.detail.actions',
          id: 'chatlike-export-versions',
          order: 0,
          locale: NS,
          inject: () => ({}),
        }, ExportVersionsButton),
      )
    }

    return {
      inject: ['slots', 'locale', 'configForms', 'shortcuts'],
      apply,
      __chatlikeEditor: { markdownToEditorHtml, editorHtmlToMarkdown, editorFormatStateFromSelection, editorBlocksFromEditorHtml, editorImageFit, editorSetTableColumnAlign },
    }
  },
})
