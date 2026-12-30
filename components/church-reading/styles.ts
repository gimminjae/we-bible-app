import { valley } from "../valley";
// Reader-only styles stay inside the Expo DOM document or the web frame.
export const styles = String.raw`
*,:after,:before{--tw-border-spacing-x:0;--tw-border-spacing-y:0;--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness:proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgba(59,130,246,.5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }::backdrop{--tw-border-spacing-x:0;--tw-border-spacing-y:0;--tw-translate-x:0;--tw-translate-y:0;--tw-rotate:0;--tw-skew-x:0;--tw-skew-y:0;--tw-scale-x:1;--tw-scale-y:1;--tw-pan-x: ;--tw-pan-y: ;--tw-pinch-zoom: ;--tw-scroll-snap-strictness:proximity;--tw-gradient-from-position: ;--tw-gradient-via-position: ;--tw-gradient-to-position: ;--tw-ordinal: ;--tw-slashed-zero: ;--tw-numeric-figure: ;--tw-numeric-spacing: ;--tw-numeric-fraction: ;--tw-ring-inset: ;--tw-ring-offset-width:0px;--tw-ring-offset-color:#fff;--tw-ring-color:rgba(59,130,246,.5);--tw-ring-offset-shadow:0 0 #0000;--tw-ring-shadow:0 0 #0000;--tw-shadow:0 0 #0000;--tw-shadow-colored:0 0 #0000;--tw-blur: ;--tw-brightness: ;--tw-contrast: ;--tw-grayscale: ;--tw-hue-rotate: ;--tw-invert: ;--tw-saturate: ;--tw-sepia: ;--tw-drop-shadow: ;--tw-backdrop-blur: ;--tw-backdrop-brightness: ;--tw-backdrop-contrast: ;--tw-backdrop-grayscale: ;--tw-backdrop-hue-rotate: ;--tw-backdrop-invert: ;--tw-backdrop-opacity: ;--tw-backdrop-saturate: ;--tw-backdrop-sepia: ;--tw-contain-size: ;--tw-contain-layout: ;--tw-contain-paint: ;--tw-contain-style: }/*! tailwindcss v3.4.17 | MIT License | https://tailwindcss.com*/*,:after,:before{box-sizing:border-box;border:0 solid #e5e7eb}:after,:before{--tw-content:""}:host,html{line-height:1.5;-webkit-text-size-adjust:100%;-moz-tab-size:4;-o-tab-size:4;tab-size:4;font-family:ui-sans-serif,system-ui,sans-serif,Apple Color Emoji,Segoe UI Emoji,Segoe UI Symbol,Noto Color Emoji;font-feature-settings:normal;font-variation-settings:normal;-webkit-tap-highlight-color:transparent}body{margin:0;line-height:inherit}hr{height:0;color:inherit;border-top-width:1px}abbr:where([title]){-webkit-text-decoration:underline dotted;text-decoration:underline dotted}h1,h2,h3,h4,h5,h6{font-size:inherit;font-weight:inherit}a{color:inherit;text-decoration:inherit}b,strong{font-weight:bolder}code,kbd,pre,samp{font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,Liberation Mono,Courier New,monospace;font-feature-settings:normal;font-variation-settings:normal;font-size:1em}small{font-size:80%}sub,sup{font-size:75%;line-height:0;position:relative;vertical-align:baseline}sub{bottom:-.25em}sup{top:-.5em}table{text-indent:0;border-color:inherit;border-collapse:collapse}button,input,optgroup,select,textarea{font-family:inherit;font-feature-settings:inherit;font-variation-settings:inherit;font-size:100%;font-weight:inherit;line-height:inherit;letter-spacing:inherit;color:inherit;margin:0;padding:0}button,select{text-transform:none}button,input:where([type=button]),input:where([type=reset]),input:where([type=submit]){-webkit-appearance:button;background-color:transparent;background-image:none}:-moz-focusring{outline:auto}:-moz-ui-invalid{box-shadow:none}progress{vertical-align:baseline}::-webkit-inner-spin-button,::-webkit-outer-spin-button{height:auto}[type=search]{-webkit-appearance:textfield;outline-offset:-2px}::-webkit-search-decoration{-webkit-appearance:none}::-webkit-file-upload-button{-webkit-appearance:button;font:inherit}summary{display:list-item}blockquote,dd,dl,figure,h1,h2,h3,h4,h5,h6,hr,p,pre{margin:0}fieldset{margin:0}fieldset,legend{padding:0}menu,ol,ul{list-style:none;margin:0;padding:0}dialog{padding:0}textarea{resize:vertical}input::-moz-placeholder,textarea::-moz-placeholder{opacity:1;color:#9ca3af}input::placeholder,textarea::placeholder{opacity:1;color:#9ca3af}[role=button],button{cursor:pointer}:disabled{cursor:default}audio,canvas,embed,iframe,img,object,svg,video{display:block;vertical-align:middle}img,video{max-width:100%;height:auto}[hidden]:where(:not([hidden=until-found])){display:none}.sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border-width:0}.\!visible{visibility:visible!important}.visible{visibility:visible}.static{position:static}.fixed{position:fixed}.absolute{position:absolute}.relative{position:relative}.sticky{position:sticky}.isolate{isolation:isolate}.my-4{margin-top:1rem;margin-bottom:1rem}.my-5{margin-top:1.25rem;margin-bottom:1.25rem}.mb-2{margin-bottom:.5rem}.mb-3{margin-bottom:.75rem}.mb-4{margin-bottom:1rem}.mb-5{margin-bottom:1.25rem}.mt-1{margin-top:.25rem}.mt-2{margin-top:.5rem}.mt-3{margin-top:.75rem}.mt-4{margin-top:1rem}.mt-5{margin-top:1.25rem}.mt-6{margin-top:1.5rem}.block{display:block}.inline{display:inline}.flex{display:flex}.table{display:table}.grid{display:grid}.hidden{display:none}.w-full{width:100%}.min-w-0{min-width:0}.flex-1{flex:1 1 0%}.flex-shrink{flex-shrink:1}.shrink-0{flex-shrink:0}.grow{flex-grow:1}.transform{transform:translate(var(--tw-translate-x),var(--tw-translate-y)) rotate(var(--tw-rotate)) skewX(var(--tw-skew-x)) skewY(var(--tw-skew-y)) scaleX(var(--tw-scale-x)) scaleY(var(--tw-scale-y))}@keyframes spin{to{transform:rotate(1turn)}}.animate-spin{animation:spin 1s linear infinite}.resize{resize:both}.grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}.flex-wrap{flex-wrap:wrap}.items-center{align-items:center}.items-baseline{align-items:baseline}.justify-end{justify-content:flex-end}.justify-between{justify-content:space-between}.gap-1{gap:.25rem}.gap-2{gap:.5rem}.gap-2\.5{gap:.625rem}.gap-3{gap:.75rem}.gap-4{gap:1rem}.gap-x-2{-moz-column-gap:.5rem;column-gap:.5rem}.border{border-width:1px}.text-left{text-align:left}.text-right{text-align:right}.underline{text-decoration-line:underline}.outline{outline-style:solid}.blur{--tw-blur:blur(8px)}.blur,.filter{filter:var(--tw-blur) var(--tw-brightness) var(--tw-contrast) var(--tw-grayscale) var(--tw-hue-rotate) var(--tw-invert) var(--tw-saturate) var(--tw-sepia) var(--tw-drop-shadow)}.backdrop-filter{-webkit-backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia);backdrop-filter:var(--tw-backdrop-blur) var(--tw-backdrop-brightness) var(--tw-backdrop-contrast) var(--tw-backdrop-grayscale) var(--tw-backdrop-hue-rotate) var(--tw-backdrop-invert) var(--tw-backdrop-opacity) var(--tw-backdrop-saturate) var(--tw-backdrop-sepia)}.transition{transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,-webkit-backdrop-filter;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter;transition-property:color,background-color,border-color,text-decoration-color,fill,stroke,opacity,box-shadow,transform,filter,backdrop-filter,-webkit-backdrop-filter;transition-timing-function:cubic-bezier(.4,0,.2,1);transition-duration:.15s}

:root {
  --green: #0e756a;
  --forest: #124e46;
  --muted: #667970;
  --line: #e1e9e5;
  --pale: #e6f5ef;
  --paper: #f6f9f7;
  --shadow: 0 3px 9px #20573d04, 0 12px 25px #18453303;
}
* {
  box-sizing: border-box;
}
body {
  font-family: "Noto Sans KR Variable", system-ui, sans-serif;
  letter-spacing: -0.035em;
  background: var(--paper);
  color: #1d3430;
  word-break: keep-all;
  overflow-wrap: anywhere;
}
button,
input,
textarea,
select {
  font: inherit;
  letter-spacing: inherit;
}
button,
summary,
select {
  cursor: pointer;
  transition:
    background 0.17s,
    color 0.17s,
    box-shadow 0.17s;
}
button:disabled {
  cursor: default;
}
button:focus-visible,
summary:focus-visible,
.photo:focus-within {
  outline: 3px solid #59ae9a;
  outline-offset: 4px;
}
button:active:not(:disabled) {
  transform: translateY(1px);
}
svg {
  flex-shrink: 0;
  stroke-width: 1.85;
}
strong,
b {
  font-weight: 650;
}
h1,
h2,
.brand {
  font-weight: 720;
  line-height: 1.35;
  letter-spacing: -0.05em;
}
h1 {
  font-size: 1.85rem;
}
h2 {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.22rem;
}
small,
.muted,
footer,
.eyebrow {
  font-size: 0.89rem;
  color: var(--muted);
  font-weight: 450;
}
small {
  display: block;
  line-height: 1.55;
  margin-top: 3px;
}
input,
textarea,
select {
  box-sizing: border-box;
  width: 100%;
  background: white;
  color: #1a3630;
  min-height: 46px;
  border: 1px solid #d6e1dd;
  border-radius: 11px;
  padding: 10px 14px;
  font-size: 1rem;
  font-weight: 450;
  min-width: 0;
  outline: none;
}
input:focus,
textarea:focus,
select:focus {
  border-color: var(--green);
  box-shadow: 0 0 0 3px #0f766e15;
}
input::placeholder,
textarea::placeholder {
  color: #899791;
  font-weight: 400;
}
textarea {
  display: block;
  resize: vertical;
  line-height: 1.55;
}
input[type="color"] {
  padding: 4px;
}
label {
  display: grid;
  gap: 8px;
  font-size: 0.94rem;
  font-weight: 600;
  min-width: 0;
}
.select,
.pw,
.search,
.year {
  position: relative;
  display: flex;
  align-items: center;
}
.select svg,
.pw button {
  position: absolute;
  right: 11px;
}
.select svg {
  pointer-events: none;
}
.select select {
  padding-right: 34px;
  appearance: none;
}
.pw input {
  padding-right: 45px;
}
.pw .icon {
  right: 7px;
  color: #74867f;
}
.stack {
  display: grid;
  gap: 19px;
}
.between,
footer,
.top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.btn,
.soft,
.link,
.icon,
.chip,
.demo,
footer button {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
}
.btn,
.soft,
.chip,
.demo {
  border-radius: 11px;
  font-weight: 600;
  min-height: 44px;
  padding: 10px 17px;
  font-size: 0.95rem;
}
.btn {
  background: var(--green);
  color: white;
  box-shadow: 0 2px 4px #15594f11;
}
.btn.tall {
  min-height: 54px;
  margin-top: 6px;
  font-size: 1.04rem;
}
.btn:hover:not(:disabled) {
  background: #095d54;
}
.btn:disabled,
.soft:disabled {
  opacity: 0.55;
}
.soft,
.chip {
  background: white;
  border: 1px solid var(--line);
  color: #395b53;
  min-height: 40px;
  padding: 8px 13px;
  font-size: 0.9rem;
}
.chip {
  border-radius: 30px;
}
.btn svg,
.soft svg {
  width: 18px;
  height: 18px;
}
.link {
  font-weight: 550;
  font-size: 0.91rem;
  color: var(--green);
  gap: 4px;
  min-height: 36px;
}
.link svg {
  width: 16px;
  height: 16px;
}
.icon {
  width: 38px;
  height: 38px;
  border-radius: 50%;
}
.icon svg {
  width: 20px;
  height: 20px;
}
.soft:hover:not(:disabled),
.icon:hover,
.chip:hover,
.demo:hover {
  background: #eff8f5;
}
.link:hover {
  text-decoration: underline;
}
.welcome {
  min-height: 100svh;
  display: grid;
  grid-template-columns: minmax(0, 1.08fr) minmax(480px, 1fr);
  background: #fff;
  padding: 20px;
}
.scenery {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  border-radius: 26px;
  background: #d8ece0 url(${valley}) center center/cover no-repeat;
  padding: clamp(28px, 4.25vw, 80px);
}
.scenery:after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background: linear-gradient(180deg, #ddf0e6a3, transparent 43%);
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.21rem;
  color: #153c36;
  white-space: nowrap;
}
.brand strong {
  font-weight: 720;
  color: var(--green);
}
.verse {
  margin-top: clamp(46px, 9svh, 112px);
  color: #1e5147;
}
.verse h1 {
  font:
    600 clamp(1.7rem, 2.5vw, 2.9rem)/1.52 "AppleMyungjo",
    "Nanum Myeongjo",
    serif;
  letter-spacing: -0.065em;
}
.verse p {
  font-size: 1rem;
  margin-top: 18px;
  color: #487167;
  font-weight: 500;
}
.access {
  display: grid;
  place-items: center;
  padding: 45px;
}
.access-inner {
  width: min(100%, 390px);
}
.bookmark,
.square {
  display: grid;
  place-items: center;
  background: var(--pale);
  color: var(--green);
  width: 56px;
  height: 56px;
  border-radius: 17px;
}
.access h2 {
  font-size: 2rem;
  margin: 19px 0 9px;
}
.access p {
  color: var(--muted);
  font-size: 0.97rem;
  line-height: 1.65;
}
.access form {
  margin: 34px 0 20px;
  gap: 22px;
}
.access input {
  min-height: 53px;
  padding-left: 16px;
}
.access details {
  text-align: center;
  font-size: 0.91rem;
  color: var(--muted);
}
.access summary {
  list-style: none;
}
.access summary:hover {
  color: var(--green);
}
.access details p {
  margin-top: 12px;
  font-size: 0.9rem;
}
.demo {
  width: 100%;
  border: 1px solid #c8ded7;
  background: #f8fcfa;
  color: var(--green);
  margin-top: 30px;
  min-height: 49px;
}
header {
  border-bottom: 1px solid var(--line);
  background: #fff;
}
.wrap {
  max-width: 1140px;
  width: calc(100% - 84px);
  margin-inline: auto;
}
.top {
  height: 78px;
}
nav,
.tools,
nav button {
  display: flex;
  align-items: center;
}
nav {
  height: 100%;
  gap: clamp(7px, 1.5vw, 24px);
}
nav button {
  height: 100%;
  position: relative;
  gap: 7px;
  font-size: 0.96rem;
  font-weight: 520;
  color: #63716c;
  white-space: nowrap;
  padding: 0 4px;
}
nav button:hover,
nav button[aria-current] {
  color: var(--green);
}
nav button[aria-current] {
  font-weight: 700;
}
nav button[aria-current]:after {
  content: "";
  position: absolute;
  inset: auto 0 0;
  height: 3px;
  background: var(--green);
  border-radius: 3px 3px 0 0;
}
.tools {
  gap: 18px;
}
.year > svg {
  position: absolute;
  left: 11px;
  color: var(--green);
  z-index: 1;
  pointer-events: none;
}
.year select {
  font-size: 0.92rem;
  font-weight: 600;
  min-height: 38px;
  padding: 7px 30px 7px 36px;
}
.avatar {
  display: grid;
  place-items: center;
  overflow: hidden;
  flex-shrink: 0;
  border-radius: 50%;
  font-weight: 650;
}
.avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.page {
  padding: 35px 0 26px;
}
.eyebrow {
  font-weight: 500;
  margin-bottom: 5px;
  color: var(--muted);
}
.heading {
  margin: 0 0 23px;
}
.page > .link:first-child {
  margin-bottom: 14px;
}
.hero {
  position: relative;
  background: #e1f1e7;
  isolation: isolate;
  border-radius: 23px;
  overflow: hidden;
  border: 1px solid #d6e8de;
}
.hero:before,
.hero:after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
}
.hero:before {
  left: 29%;
  background: url(${valley}) center 46% / cover;
}
.hero:after {
  background: linear-gradient(
    90deg,
    #e4f3e9 29%,
    #e4f3e9ed 36%,
    #e4f3e980 50%,
    #e4f3e900 68%
  );
}
.hero-inner {
  padding: 30px 39px;
  width: 46%;
  max-width: 495px;
}
.hero.progressOnly:before {
  left: auto;
  width: min(100%, 410px);
  background-size: cover;
  background-position: center 48%;
  mask-image: linear-gradient(90deg, transparent, #000 50%);
}
.hero.progressOnly:after {
  background: linear-gradient(90deg, #e4f3e9 30%, transparent 72%);
}
.hero h2 {
  color: #235f53;
  font-size: 1.07rem;
}
.hero .btn {
  margin-top: 22px;
  padding: 11px 21px;
}
.baseline {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 14px;
  margin: 7px 0 10px;
}
.baseline strong {
  font-size: 2.65rem;
  letter-spacing: -0.055em;
  color: var(--forest);
  font-weight: 750;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
}
.baseline small {
  display: inline;
  font-size: 1.53rem;
  font-weight: 650;
  color: inherit;
  margin-left: 3px;
}
.baseline span {
  font-weight: 650;
  font-size: 1.04rem;
}
.baseline em {
  font-style: normal;
  color: #5a776e;
  font-weight: 450;
}
.bar {
  height: 8px;
  background: #edf2ef;
  border-radius: 12px;
  overflow: hidden;
}
.hero .bar {
  height: 11px;
  background: #c4ded2;
}
.bar div {
  height: 100%;
  background: var(--green);
  border-radius: inherit;
  transition: width 0.28s;
}
.substats {
  display: flex;
  gap: 20px;
  font-size: 0.88rem;
  color: #597268;
  margin-top: 10px;
}
.substats b {
  color: #264e45;
  margin-left: 4px;
}
.card {
  background: #fff;
  border: 1px solid var(--line);
  box-shadow: var(--shadow);
  border-radius: 19px;
  min-width: 0;
}
.pad {
  padding: 26px 29px;
}
.stats {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin-top: 20px;
  padding-block: 23px;
}
.stats button {
  display: flex;
  align-items: center;
  gap: 16px;
  text-align: left;
  color: var(--muted);
  font-size: 0.9rem;
  padding-left: clamp(14px, 3vw, 48px);
  font-weight: 500;
}
.stats button + button {
  border-left: 1px solid var(--line);
}
.stats strong {
  display: block;
  font-size: 1.42rem;
  color: #223c35;
  font-weight: 720;
}
.square {
  width: 46px;
  height: 46px;
  border-radius: 14px;
}
.stats button:nth-child(2) .square {
  color: #6f6aab;
  background: #f0eefa;
}
.stats button:nth-child(3) .square {
  color: #c78230;
  background: #fef3dd;
}
.stats button:nth-child(4) .square {
  color: #476fac;
  background: #e9f1fc;
}
.cols {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px;
}
.hero ~ .cols,
.summary + .cols {
  margin-top: 20px;
}
.listrow {
  display: flex;
  align-items: center;
  gap: 14px;
  text-align: left;
  width: 100%;
  padding: 15px 0;
  border-bottom: 1px solid #edf1ee;
  min-width: 0;
}
.listrow:last-child {
  border-bottom: none;
  padding-bottom: 4px;
}
button.listrow:not(:disabled):hover b,
.stats button:hover strong {
  color: var(--green);
}
button.interactive:hover {
  border-color: #82baa9;
}
.listrow .square {
  width: 39px;
  height: 39px;
  border-radius: 12px;
  background: #f1f7f4;
}
.listrow .square svg {
  width: 20px;
}
.listrow > svg {
  color: #8a9e94;
}
.team {
  min-height: 81px;
}
.team .bar {
  margin-top: 9px;
  height: 7px;
}
.team small {
  margin-top: 8px;
}
.place {
  min-width: 24px;
  text-align: center;
  color: #59766a;
  font-variant-numeric: tabular-nums;
}
.personBar {
  width: 28%;
}
.person > div.text-right {
  min-width: 77px;
}
footer {
  padding: 28px 0 0;
  color: #74867f;
}
.tabs {
  display: flex;
  padding: 5px;
  background: #eaf1ee;
  border-radius: 13px;
}
.tabs button {
  flex: 1;
  min-height: 42px;
  color: #597067;
  font-weight: 550;
  border-radius: 10px;
}
.tabs button[aria-pressed="true"] {
  background: #fff;
  color: var(--green);
  box-shadow: 0 1px 5px #214f3b14;
  font-weight: 680;
}
.filters {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  margin: 18px 0;
}
.search > svg {
  position: absolute;
  left: 12px;
  color: var(--muted);
}
.search input {
  padding-left: 38px;
  font-size: 0.94rem;
}
.highlight {
  padding: 15px 18px;
  border-radius: 12px;
  background: var(--pale);
  color: #126257;
  margin-top: 15px;
}
.summary {
  display: flex;
  align-items: center;
  gap: 22px;
  justify-content: space-between;
}
.summary .progress {
  width: 55%;
}
.summary .baseline {
  margin-top: 0;
}
.summary .baseline strong {
  font-size: 2rem;
}
.inlineDate {
  display: flex;
  align-items: center;
  white-space: nowrap;
}
.inlineDate input {
  min-height: 40px;
  font-size: 0.92rem;
  padding: 8px 10px;
}
.book {
  border-top: 1px solid var(--line);
}
.book > button {
  padding: 16px 4px;
}
.book > button[aria-expanded="true"] {
  color: var(--green);
}
.book > button[aria-expanded="true"] svg {
  transform: rotate(180deg);
}
.book .bar {
  width: 22%;
  max-width: 225px;
}
.book {
  scroll-margin-top: 16px;
}
.chapterPanel {
  padding: 6px 20px 20px;
  border-radius: 16px;
  background: #f6faf8;
  margin-bottom: 18px;
}
.reflection {
  width: 100%;
  border-radius: 12px;
  padding: 12px 16px;
  background: #f2f9f6;
  font-size: 0.95rem;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.reflection b {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--green);
  font-size: 0.84rem;
  margin-bottom: 3px;
}
.chapters {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(54px, 1fr));
  gap: 14px 9px;
}
.chapter {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}
.chapter button:first-child {
  position: relative;
  border: 1px solid #d5e5de;
  background: white;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  font-weight: 600;
}
.chapter button.read {
  background: var(--green);
  color: white;
  border: none;
}
.chapter button[data-pending="true"] {
  background: #e1f5ed;
  color: var(--forest);
  border: 2px solid var(--green);
}
.chapterCheck {
  position: absolute;
  top: -5px;
  left: -5px;
  padding: 2px;
  border-radius: 50%;
  background: var(--green);
  color: white;
  stroke-width: 3;
}
.pendingCount {
  padding: 3px 8px;
  border-radius: 12px;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--forest);
  background: var(--pale);
  white-space: nowrap;
}
.selectionBar {
  position: sticky;
  bottom: 16px;
  z-index: 2;
  max-width: 550px;
  margin: 14px auto 0;
  border-radius: 17px;
  border: 1px solid #b7d8cd;
  background: white;
  box-shadow: 0 5px 28px #124e4624;
  color: var(--forest);
}
.selectionActions,
.reviewSelection,
.selectionList button {
  display: flex;
  align-items: center;
  gap: 10px;
}
.selectionActions {
  padding: 10px 12px 10px 18px;
  gap: 18px;
}
.reviewSelection {
  flex: 1;
  text-align: left;
}
.reviewSelection[aria-expanded="true"] svg {
  transform: rotate(180deg);
}
.reviewSelection small {
  margin: 0;
  font-size: 0.79rem;
}
.selectionActions .link {
  color: var(--muted);
}
.selectionList {
  max-height: min(40dvh, 340px);
  overflow: auto;
  padding: 4px 16px 0;
}
.selectionList small {
  padding: 9px 0 4px;
  color: var(--muted);
}
.selectionList > div + div {
  margin-top: 6px;
}
.selectionList button:hover {
  color: var(--green);
  background: #f4faf7;
}
.selectionList button {
  width: 100%;
  text-align: left;
  font-size: 0.88rem;
  padding: 11px 0;
  border-bottom: 1px solid var(--line);
}
.selectionList span {
  flex: 1;
}
.selectionList b {
  flex-shrink: 0;
}
html:has(.selectionBar) {
  scroll-padding-bottom: 104px;
}
.chapter button:first-child:hover:not(:disabled) {
  box-shadow: 0 0 0 4px #abdacc;
}
.chapter sup {
  font-size: 0.72rem;
  color: #184c44;
  position: absolute;
  right: -5px;
  top: -5px;
  background: #d7f0df;
  padding: 4px;
  min-width: 22px;
  line-height: 1;
  border-radius: 18px;
  border: 1px solid white;
}
.chapter button + button {
  padding: 4px 12px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: white;
}
.chapter.reducing sup,
.pendingCount.reduction {
  color: #922e21;
  background: #ffebe4;
}
.chapter.reducing button:first-child {
  box-shadow: 0 0 0 2px #df826d;
}
.chapter button + button {
  min-height: 32px;
  justify-content: center;
}
.photo {
  display: inline-flex;
  position: relative;
  cursor: pointer;
  flex-shrink: 0;
}
.photoBadge {
  position: absolute;
  bottom: 0;
  right: -3px;
  border-radius: 50%;
  background: var(--green);
  padding: 7px;
  border: 2px solid white;
  color: white;
}
.log {
  border-top: 1px solid var(--line);
  padding: 16px 0;
}
.log p {
  font-size: 0.91rem;
  margin-top: 5px;
  color: #536e65;
}
dialog {
  margin: auto;
  width: min(calc(100vw - 32px), 435px);
  max-height: 90dvh;
  border: none;
  padding: 0;
  overflow: auto;
  border-radius: 22px;
  color: inherit;
  box-shadow: 0 20px 100px #093b3540;
}
dialog::backdrop {
  background: #142f2b69;
  backdrop-filter: blur(3px);
}
body:has(dialog[open]) {
  overflow: hidden;
}
dialog form {
  padding: 25px;
}
.toggle {
  display: flex;
  align-items: center;
  cursor: pointer;
  position: relative;
}
.toggle input {
  position: absolute;
  width: 20px;
  min-height: 20px;
  opacity: 0;
}
.toggle span {
  border: 1px solid #98b3ab;
  border-radius: 6px;
  width: 21px;
  height: 21px;
  color: white;
  display: grid;
  place-items: center;
}
.toggle input:focus-visible + span {
  outline: 3px solid #a0dccc;
}
.toggle input:checked + span {
  background: var(--green);
  border-color: var(--green);
}
.loading,
.empty {
  display: flex;
  gap: 15px;
  justify-content: center;
  align-items: center;
  color: var(--muted);
  min-height: 140px;
}
.loading {
  min-height: 100svh;
  flex-direction: column;
}
.alert,
.error,
.access .error,
.red {
  color: #b63b35;
}
.alert,
.error {
  background: #fff0ee;
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 0.91rem;
}
.alert {
  position: sticky;
  top: 18px;
  z-index: 3;
  margin-bottom: 18px;
}
.btn.danger {
  background: #bd4439;
}
.saving {
  position: fixed;
  top: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 6px;
  z-index: 15;
  pointer-events: none;
  padding: 9px 16px;
  border-radius: 18px;
  background: #164e45;
  color: white;
  font-size: 0.89rem;
}
.toast {
  position: fixed;
  pointer-events: none;
  bottom: 30px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 9px;
  border-radius: 14px;
  background: #163d35;
  color: white;
  box-shadow: 0 8px 30px #0002;
  padding: 14px 20px;
  white-space: nowrap;
  z-index: 10;
}
body:has(.selectionBar) .toast {
  top: 16px;
  bottom: auto;
  width: max-content;
  max-width: calc(100% - 32px);
  white-space: normal;
}

.pagePending strong {
  font-size: 1.65rem;
  color: var(--forest);
}
.pagePending .card {
  margin-top: 20px;
}
.pagePending i {
  display: block;
  margin: 14px 0;
  height: 16px;
  border-radius: 8px;
  background: linear-gradient(100deg, #e7efeb 30%, #f6faf8 50%, #e7efeb 70%);
  background-size: 250% 100%;
  animation: pageLoading 1.5s linear infinite;
}
.pagePending i:first-child {
  width: 38%;
  height: 24px;
}
.pagePending i:last-child {
  width: 72%;
}
@keyframes pageLoading {
  to {
    background-position: -250% 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .pagePending i {
    animation: none;
  }
}

.dailyTitle {
  display: block;
  color: var(--forest);
  font-size: clamp(1.2rem, 2.8vw, 1.65rem);
  margin: 8px 0 4px;
  line-height: 1.35;
}
.hero .dailyTitle ~ .progress {
  margin-top: 18px;
}
.hero .progress .baseline strong {
  font-size: 1.75rem;
}
.rangeFields {
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 14px;
  min-width: 0;
}
.builderLaunch {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  text-align: left;
  color: var(--forest);
  background: var(--pale);
  border-radius: 14px;
  padding: 15px;
  margin-top: 16px;
}
.builderLaunch:hover { background: #d9f0e6; }
.builderLaunch small { color: #40675d; }
dialog:has(.planBuilder) {
  width: min(calc(100vw - 20px), 510px);
  max-height: 94dvh;
}
dialog:has(.planBuilder) form {
  padding: 14px 18px 18px;
  grid-template-columns: minmax(0,1fr);
  gap: 10px;
}
.planBuilder {
  display: grid;
  gap: 12px;
  grid-template-columns: minmax(0,1fr);
}
.builderSteps, .builderPresets, .builderMode {
  display: grid;
  grid-template-columns: repeat(3,minmax(0,1fr));
  gap: 6px;
}
.builderSteps li {
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 5px;
  color: var(--muted);
  font-size: .82rem;
  padding-bottom: 10px;
  border-bottom: 3px solid var(--line);
}
.builderSteps li.reached { border-color: var(--green); color: var(--green); font-weight: 650; }
.builderSteps span, .builderBooks span {
  display: inline-grid;
  place-items: center;
  flex-shrink: 0;
  background: var(--line);
  border-radius: 50%;
  width: 19px;
  height: 19px;
  font-size: .72rem;
}
.builderSteps .reached span, .builderBooks span { background: var(--green); color: white; }
.builderScope, .builderActions, .builderOrder li, .builderPreview li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.builderScope {
  justify-content: space-between;
  flex-wrap: wrap;
  font-size: .9rem;
  color: var(--forest);
}
.builderScope span { color: var(--green); font-weight: 600; }
.builderPresets .soft { padding-inline: 2px; font-size: .84rem; min-height: 42px; }
.planBuilder > small { margin-top: -3px; font-size: .83rem; }
.builderScroll {
  overflow-y: auto;
  overscroll-behavior: contain;
  max-height: min(40dvh, 390px);
  padding: 2px;
}
.builderScroll h3 {
  font-weight: 650;
  color: var(--forest);
  margin: 4px 0 8px;
}
.builderScroll section + section { margin-top: 15px; }
.builderBooks {
  display: grid;
  gap: 6px;
  grid-template-columns: repeat(auto-fit,minmax(92px,1fr));
}
.builderBooks button {
  display: flex;
  gap: 4px;
  justify-content: center;
  align-items: center;
  min-height: 44px;
  border: 1px solid var(--line);
  border-radius: 10px;
  font-size: .83rem;
  padding: 4px;
}
.builderBooks button[aria-pressed=true] {
  background: var(--pale);
  border-color: #7bb6a6;
  color: var(--forest);
  font-weight: 650;
}
.planBuilder input[type=date] { padding-inline: 6px; appearance: none; font-size: .93rem; }
.builderMode {
  grid-template-columns: 1fr 1fr;
  background: #edf3f0;
  padding: 4px;
  border-radius: 12px;
}
.builderMode button { padding: 9px 4px; color: var(--muted); font-size: .88rem; }
.builderMode button[aria-pressed=true] {
  background: white;
  color: var(--green);
  border-radius: 9px;
  box-shadow: 0 1px 4px #103c2812;
  font-weight: 650;
}
.builderDaily { grid-template-columns: 1fr 90px; align-items: center; }
.builderDaily input { text-align: center; }
.builderEstimate, .builderWarning, .builderConfirm {
  border-radius: 12px;
  padding: 11px 13px;
  background: var(--pale);
  color: var(--forest);
  font-size: .91rem;
}
.builderEstimate small { color: #40675d; }
.builderWarning, .builderConfirm { background: #fff4dd; color: #834617; }
.builderWarning .link { color: #884414; text-decoration: underline; }
.builderOrder { max-height: min(26dvh, 230px); }
.builderOrder li, .builderPreview li {
  padding-block: 9px;
  border-bottom: 1px solid var(--line);
  font-size: .9rem;
}
.builderOrder .select { width: 62px; flex-shrink: 0; }
.builderOrder select { padding: 5px 23px 5px 9px; min-height: 39px; }
.builderOrder .select svg { right: 5px; }
.builderOrder small, .builderPreview small { margin-top: 0; font-size: .8rem; }
.builderOrder button:disabled, .planBuilder .link:disabled { opacity: .35; }
.builderOrder li { gap: 3px; }
.builderOrder .grow { margin-left: 5px; }
.builderPreview { max-height: min(32dvh, 310px); }
.builderPreview li { align-items: flex-start; }
.builderPreview b { min-width: 80px; color: var(--green); }
.builderPreview del { display: block; color: #95541b; font-size: .83rem; }
.builderConfirm { grid-template-columns: 21px 1fr; align-items: center; }
.builderConfirm input { min-height: 20px; accent-color: var(--green); }
.builderActions {
  position: sticky;
  bottom: 0;
  padding: 10px 0 6px;
  background: white;
  border-top: 1px solid var(--line);
}
.builderActions .soft { min-height: 44px; }
@media (max-width: 365px) {
  dialog:has(.planBuilder) form { padding-inline: 12px; }
  .builderSteps li, .builderPresets .soft { font-size: .76rem; }
  .builderOrder .icon { width: 33px; }
  .planBuilder input[type=date] { font-size: .85rem; }
}

.planRow {
  display: flex;
  align-items: center;
  text-align: left;
  gap: 16px;
  min-width: 0;
}
.dayIcon {
  display: grid;
  text-align: center;
  min-width: 47px;
  line-height: 1.2;
  padding: 8px;
  background: var(--paper);
  color: var(--forest);
  border-radius: 13px;
}
.dayIcon small {
  margin: 0;
  font-size: 0.76rem;
}
.dayIcon.currentDay,
.daily .chip[data-pending="true"] {
  background: var(--green);
  color: white;
}
.dayIcon.currentDay small {
  color: white;
}
.daily .chip:disabled {
  color: var(--muted);
  background: var(--paper);
}
.daily .icon:disabled {
  opacity: 0.35;
}

.missionActions {
  display: flex;
  gap: 9px;
  flex-wrap: wrap;
  margin-top: 20px;
  align-items: center;
}
.hero .missionActions .btn {
  margin-top: 0;
}
.hero .missionActions .soft {
  background: #ffffffeb;
}
.missionFeed {
  max-width: 780px;
  margin-inline: auto;
}
.missionPost {
  overflow: hidden;
}
.missionCover {
  background:
    linear-gradient(
      90deg,
      #e4f3e9 28%,
      #e4f3e9ed 51%,
      #e4f3e99e 68%,
      #e4f3e908 100%
    ),
    url(${valley}) right 47% / cover no-repeat,
    #e4f3e9;
  padding: clamp(20px, 4vw, 32px);
  color: var(--forest);
}
.missionCover small {
  color: #476960;
}
.missionCover h1 {
  margin: 20px 0 6px;
  line-height: 1.37;
}
.missionCover h1 span {
  display: inline-block;
  margin-right: 0.24em;
}
.missionCover p {
  font-size: 0.96rem;
  max-width: 70%;
  line-height: 1.7;
}
.missionBook {
  display: grid;
  place-items: center;
  border-radius: 14px;
  background: white;
  color: var(--green);
  width: 43px;
  height: 43px;
  flex-shrink: 0;
}
.missionCheck {
  padding-inline: clamp(18px, 4vw, 29px);
}
.missionCheck summary {
  padding-block: 17px;
  cursor: pointer;
  list-style: none;
  color: var(--green);
}
.missionCheck summary::-webkit-details-marker {
  display: none;
}
.missionCheck[open] summary svg {
  transform: rotate(180deg);
}
.missionCheck summary small {
  margin: 0 0 0 auto;
}
.missionControls {
  border-top: 1px solid var(--line);
  padding-bottom: 19px;
}
.missionControls .between > div:first-child small {
  font-size: 0.8rem;
}
.missionThread {
  scroll-margin-top: 90px;
}
.missionThread h2 span {
  color: var(--green);
}
.shareHint {
  display: flex;
  gap: 6px;
  align-items: center;
}
.shareHint svg {
  flex-shrink: 0;
}
.commentForm {
  margin-top: 18px;
  border-radius: 15px;
  border: 1px solid #d6e1dd;
  padding: 13px 16px;
}
.commentForm:focus-within {
  border-color: var(--green);
  box-shadow: 0 0 0 3px #0f766e15;
}
.commentForm textarea {
  background: transparent;
  display: block;
  padding: 0;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  line-height: 1.65;
  min-height: 76px;
}
.commentForm .between {
  margin-top: 10px;
}
.commentForm .btn {
  font-size: 0.9rem;
  padding: 8px 14px;
  min-height: 40px;
}
.missionComment {
  display: flex;
  gap: 12px;
  padding-top: 21px;
}
.missionComment + .missionComment {
  margin-top: 20px;
  border-top: 1px solid var(--line);
}
.missionComment small,
.missionComment .link {
  font-size: 0.82rem;
}
.missionComment .link {
  color: var(--muted);
  padding: 5px;
}
.missionComment p {
  white-space: pre-wrap;
  line-height: 1.7;
  margin-top: 4px;
  overflow-wrap: anywhere;
}
@media (max-width: 730px) {
  .missionActions {
    width: max-content;
    max-width: calc(100vw - 68px);
    margin-top: 15px;
    gap: 7px;
  }
  .hero .missionActions :is(.soft, .btn) {
    font-size: 0.86rem;
    min-height: 41px;
    padding: 9px 12px;
  }
  .missionCover {
    background-position:
      center,
      71% center;
  }
  .missionCheck summary small {
    font-size: 0.79rem;
  }
  .missionCover p {
    max-width: 84%;
    font-size: 0.9rem;
  }
  .shareHint {
    font-size: 0.8rem;
  }
  .commentForm {
    padding: 12px;
  }
  .missionComment {
    gap: 9px;
  }
}

.commentSummary {
  color: var(--forest);
  background: linear-gradient(105deg, #e3f4ed, #f3faf6);
  border-color: #d5eae1;
}
.commentSummary small {
  color: #4f6d63;
}
.commentSummary dl {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 22px;
}
.commentSummary dl > div + div {
  border-left: 1px solid #cde3d8;
  padding-left: clamp(12px, 4vw, 52px);
}
.commentSummary dt {
  display: flex;
  align-items: center;
  gap: 7px;
  font-weight: 550;
  color: #41665c;
}
.commentSummary dt svg {
  width: 18px;
  height: 18px;
}
.commentSummary dd {
  margin-top: 3px;
  font-size: clamp(1.65rem, 3vw, 2.1rem);
  font-weight: 750;
  font-variant-numeric: tabular-nums;
}
.commentSummary dd span {
  font-size: 1rem;
  margin-left: 4px;
  font-weight: 500;
}
.commentColumns {
  display: grid;
  grid-template-columns: minmax(320px, 2fr) minmax(0, 3fr);
  align-items: start;
  gap: 20px;
  margin-top: 20px;
}
.commentGroups {
  display: grid;
  gap: 5px;
  margin: 16px -10px -8px;
}
.commentGroups button,
.commentPeople li {
  display: flex;
  gap: 12px;
  align-items: center;
  text-align: left;
  padding: 12px;
  font-variant-numeric: tabular-nums;
}
.commentGroups button {
  border: 1px solid transparent;
  border-radius: 12px;
  color: #35564d;
}
.commentGroups button:hover {
  background: var(--paper);
}
.commentGroups button[aria-pressed="true"] {
  border-color: #a5d8c7;
  background: var(--pale);
  color: var(--green);
}
.groupMarker {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  flex-shrink: 0;
}
.commentGroups small,
.commentPeople small {
  font-size: 0.83rem;
  margin: 0;
}
.commentGroups svg {
  color: var(--muted);
  flex-shrink: 0;
}
.commentPeople li {
  padding-inline: 0;
}
.commentPeople li + li {
  border-top: 1px solid var(--line);
}
.commentPeople strong:not(.muted) {
  color: var(--green);
}
@media (max-width: 730px) {
  .commentColumns {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 14px;
    gap: 14px;
  }
  .commentSummary dl {
    margin-top: 16px;
  }
  .commentSummary dt {
    font-size: 0.84rem;
  }
  .commentSummary dt svg {
    display: none;
  }
  .commentSummary small {
    font-size: 0.81rem;
  }
  .commentGroups {
    margin-top: 12px;
    gap: 1px;
  }
  .commentGroups button {
    padding: 8px 10px;
    gap: 10px;
  }
  .commentSummary dd span {
    font-size: 0.85rem;
  }
}

.deletePlanTools {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 8px;
  background: white;
  padding: 8px 0;
  border-bottom: 1px solid var(--line);
}
.deletePlanTools .link {
  margin-right: auto;
  min-height: 42px;
}
.deletePlanTools .btn,
.deletePlanTools .soft {
  padding: 8px 12px;
  min-height: 41px;
}
.btn.danger:hover:not(:disabled) {
  background: #a3372d;
}
.planSelectionInfo {
  font-weight: 650;
  color: var(--forest);
  margin-top: 13px;
}
.planChoice {
  padding: 9px;
  border-radius: 12px;
  scroll-margin-top: 92px;
}
.planChoice > svg {
  color: var(--muted);
}
.planChoice[aria-pressed="true"] {
  background: var(--pale);
  box-shadow: inset 0 0 0 1px #82baa9;
}
.planChoice[aria-pressed="true"] > svg {
  color: var(--green);
}
.planDeletePreview {
  max-height: min(33vh, 260px);
  overflow: auto;
  border-block: 1px solid var(--line);
}
.planDeletePreview li {
  display: flex;
  gap: 10px;
  padding: 10px 3px;
  font-size: 0.91rem;
}
.planDeletePreview li + li {
  border-top: 1px solid var(--line);
}
.planDeletePreview b {
  min-width: 76px;
  color: var(--green);
}
@media (max-width: 430px) {
  .deletePlanTools {
    gap: 6px;
    flex-wrap: wrap;
  }
  .deletePlanTools .link,
  .deletePlanTools .soft,
  .deletePlanTools .btn {
    font-size: 0.83rem;
    gap: 4px;
  }
  .deletePlanTools .btn,
  .deletePlanTools .soft {
    padding: 8px 10px;
  }
}
@media (max-width: 369px) {
  .deletePlanTools .btn svg,
  .deletePlanTools .link svg {
    display: none;
  }
}

.personalBoard {
  max-width: 760px;
  margin: auto;
}
.personalBoard .heading {
  margin-top: 14px;
}
.personalBoard .tabs button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
}
.personalBoard .filters .select {
  flex: 1;
  min-width: 0;
}
.personalBoard .filters select {
  width: 100%;
  min-width: 0;
  text-overflow: ellipsis;
}
.personalBoard .bar {
  height: 5px;
  margin-top: 7px;
}
.personalBoard strong {
  flex-shrink: 0;
}
.boardTotal {
  color: var(--green);
  font-variant-numeric: tabular-nums;
}
.rankBadge {
  display: grid;
  place-items: center;
  min-width: 38px;
  height: 34px;
  font-size: 0.9rem;
  color: var(--muted);
  border-radius: 12px;
}
.rankBadge[data-rank="1"] {
  color: #895500;
  background: #fff0bd;
}
.rankBadge[data-rank="2"] {
  color: #475c72;
  background: #e9eff5;
}
.rankBadge[data-rank="3"] {
  color: #925732;
  background: #fae4d3;
}
@media (max-width: 389px) {
  .personalBoard .commentPeople li {
    gap: 7px;
  }
  .personalBoard .filters {
    gap: 6px;
  }
  .personalBoard .filters select {
    font-size: 0.83rem;
    padding-right: 23px;
  }
  .personalBoard .filters svg {
    width: 12px;
    right: 7px;
  }
}
.customAccess {
  background: var(--pale);
  color: var(--green);
  border-color: #a5d8c7;
}
.managed {
  flex-wrap: wrap;
}
.managed > .grow {
  min-width: min(160px, 70%);
}

.personalBoard > .between > small {
  display: flex;
  margin: 0;
}

@media (max-width: 1100px) {
  .wrap {
    width: calc(100% - 48px);
  }
  nav {
    gap: 10px;
  }
  nav button {
    font-size: 0.91rem;
    gap: 5px;
  }
  nav svg {
    display: none;
  }
  .hero-inner {
    width: 52%;
  }
  .stats button {
    padding-left: 23px;
    gap: 12px;
  }
  .scenery {
    background-size: auto 100%;
    background-position: 55% center;
  }
}
@media (max-width: 900px) {
  .wrap {
    max-width: 720px;
  }
  nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    height: auto;
    gap: 0;
    padding: 8px 5px calc(8px + env(safe-area-inset-bottom));
    background: white;
    border-top: 1px solid var(--line);
    z-index: 9;
    box-shadow: 0 -6px 25px #103a2a04;
  }
  nav button {
    flex: 1;
    flex-direction: column;
    height: 50px;
    justify-content: center;
    gap: 3px;
    font-size: 0.8rem;
  }
  nav button[aria-current]:after {
    display: none;
  }
  nav svg {
    display: block;
    width: 21px;
    height: 21px;
  }
  .page {
    padding: 26px 0 110px;
  }
  .top {
    height: 69px;
  }
  .pad {
    padding: 21px;
  }
  .cols {
    grid-template-columns: 1fr;
    gap: 15px;
  }
  .stats button {
    padding: 0 14px;
    justify-content: center;
  }
  .stats .square {
    display: none;
  }
  .stats strong {
    font-size: 1.2rem;
  }
  .hero-inner {
    padding: 27px 24px;
    width: 56%;
  }
  .hero:before {
    left: 25%;
  }
  .hero:after {
    background: linear-gradient(
      90deg,
      #e4f3e9 34%,
      #e4f3e9eb 45%,
      #e4f3e900 70%
    );
  }
  .toast {
    bottom: 100px;
  }
  .selectionBar {
    bottom: calc(75px + env(safe-area-inset-bottom));
  }
  html:has(.selectionBar) {
    scroll-padding-bottom: calc(165px + env(safe-area-inset-bottom));
  }
  .welcome {
    grid-template-columns: 1fr 1.15fr;
    padding: 12px;
  }
  .access {
    padding: 34px;
  }
  .verse h1 {
    font-size: 1.5rem;
  }
  .scenery {
    padding: 30px 24px;
  }
}
@media (max-width: 730px) {
  .welcome {
    display: block;
    padding: 0;
  }
  .scenery {
    height: clamp(230px, 34svh, 320px);
    border-radius: 0;
    background-size: cover;
    background-position: center 38%;
    padding: 23px 24px;
  }
  .scenery:after {
    background: linear-gradient(
      153deg,
      #d3ede5 0%,
      #e6f1e1c9 31%,
      transparent 59%
    );
  }
  .verse {
    margin-top: 17px;
  }
  .verse h1 {
    font-size: 1.23rem;
    line-height: 1.48;
  }
  .verse p {
    margin-top: 6px;
    font-size: 0.8rem;
  }
  .access {
    padding: 29px 24px 40px;
    display: block;
    position: relative;
    border-radius: 25px 25px 0 0;
    margin-top: -19px;
    background: white;
  }
  .access-inner {
    margin: auto;
    max-width: 460px;
    width: 100%;
  }
  .bookmark {
    display: none;
  }
  .access h2 {
    font-size: 1.5rem;
    margin: 0 0 8px;
  }
  .access p {
    font-size: 0.91rem;
  }
  .access form {
    margin: 23px 0 17px;
    gap: 16px;
  }
  .access input {
    min-height: 49px;
  }
  .demo {
    margin-top: 22px;
  }
  .wrap {
    width: calc(100% - 34px);
  }
  .brand {
    font-size: 1.04rem;
    gap: 7px;
  }
  .brand img {
    width: 32px;
    height: 32px;
  }
  .top {
    height: 64px;
  }
  .tools {
    gap: 9px;
  }
  .year > svg {
    display: none;
  }
  .year select {
    font-size: 0.85rem;
    padding: 6px 24px 6px 10px;
    min-height: 36px;
  }
  .year .select svg {
    right: 7px;
  }
  .tools .avatar {
    max-width: 32px;
    max-height: 32px;
  }
  h1 {
    font-size: 1.48rem;
  }
  h2 {
    font-size: 1.1rem;
  }
  .heading {
    margin-bottom: 17px;
  }
  .page {
    padding-top: 21px;
  }
  .pad {
    padding: 18px;
  }
  .card {
    border-radius: 16px;
  }
  .hero {
    border-radius: 18px;
  }
  .hero:before {
    left: 0;
    background-position: 80% 59%;
    background-size: auto 158%;
  }
  .hero:after {
    background: linear-gradient(
      90deg,
      #e4f3e9 16%,
      #e4f3e9ee 35%,
      #e4f3e91a 74%
    );
  }
  .hero-inner {
    padding: 22px 14px 22px 19px;
    width: 67%;
  }
  .hero .bar {
    max-width: 185px;
  }
  .hero h2 {
    font-size: 0.95rem;
  }
  .baseline {
    gap: 6px 10px;
  }
  .baseline strong {
    font-size: 2rem;
  }
  .baseline span,
  .baseline em {
    font-size: 0.87rem;
  }
  .substats {
    gap: 10px;
    flex-wrap: wrap;
    font-size: 0.78rem;
  }
  .substats b {
    margin-left: 1px;
  }
  .hero .btn {
    margin-top: 18px;
    min-height: 41px;
    padding: 9px 14px;
    font-size: 0.89rem;
  }
  .stats {
    margin-top: 14px;
    padding-block: 17px;
  }
  .stats button {
    font-size: 0.8rem;
    padding: 0 2px;
    white-space: nowrap;
    text-align: center;
  }
  .stats strong {
    font-size: 1.07rem;
    margin-top: 2px;
  }
  .hero ~ .cols,
  .summary + .cols {
    margin-top: 14px;
  }
  .listrow {
    gap: 10px;
    font-size: 0.95rem;
  }
  .place {
    min-width: 17px;
  }
  .personBar {
    display: none;
  }
  .person > div.text-right {
    min-width: 60px;
  }
  .person .avatar {
    max-width: 34px;
    max-height: 34px;
  }
  .listrow .grow {
    min-width: 0;
  }
  .team {
    min-height: 74px;
  }
  .managed {
    flex-wrap: wrap;
  }
  .managed > div:last-child {
    width: 100%;
    gap: 5px;
  }
  .managed button {
    padding: 7px 9px;
    font-size: 0.82rem;
    gap: 4px;
  }
  .managed button svg {
    display: none;
  }
  .filters select {
    font-size: 0.9rem;
    padding-left: 10px;
  }
  .summary {
    display: block;
  }
  .summary .progress {
    width: 100%;
    margin-top: 12px;
  }
  .chapterPanel {
    padding: 5px 6px 18px;
  }
  .chapters {
    grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
    gap: 13px 8px;
  }
  .chapter button:first-child {
    width: 43px;
    height: 43px;
  }
  .book > button:has(.pendingCount) .bar {
    display: none;
  }
  .selectionBar {
    width: 100%;
  }
  .selectionActions {
    padding: 8px 9px 8px 12px;
    gap: 12px;
  }
  .reviewSelection {
    gap: 4px;
    font-size: 0.91rem;
  }
  dialog form {
    padding: 20px;
  }
  .btn {
    padding-inline: 13px;
  }
  small,
  .muted,
  .eyebrow,
  footer {
    font-size: 0.83rem;
  }
  footer {
    padding-top: 20px;
  }
}
@media (min-width: 480px) and (max-width: 730px) {
  .scenery {
    background-position: 50% 51%;
  }
  .verse {
    margin-top: 17px;
  }
}
@media (max-width: 390px) {
  .selectionActions .btn svg {
    display: none;
  }
  .selectionActions {
    gap: 8px;
  }
  .top .brand {
    font-size: 0.95rem;
    gap: 5px;
  }
  .top .brand img {
    width: 28px;
    height: 28px;
  }
  .tools {
    gap: 6px;
  }
  .year select {
    max-width: 99px;
  }
  .hero-inner {
    width: 69%;
    padding: 19px 12px 19px 15px;
  }
  .substats {
    gap: 7px;
  }
  .filters {
    flex-wrap: wrap;
  }
  .filters .search {
    width: 100%;
  }
  .link {
    font-size: 0.83rem;
  }
}
@media (max-height: 750px) and (min-width: 731px) {
  .verse {
    margin-top: 36px;
  }
  .scenery {
    background-position: 50% 53%;
  }
  .welcome {
    min-height: 750px;
  }
}

@media (max-width: 420px) {
  nav button {
    font-size: 0.72rem;
    padding-inline: 1px;
  }
  .planRow {
    gap: 10px;
  }
  .daily .inlineDate {
    flex-wrap: wrap;
  }
  .daily .select select {
    min-width: 126px;
  }
  .daily .icon {
    width: 32px;
  }
}

.avatarArt,
.propArt {
  display: block;
  width: 100%;
  height: auto;
}
.avLink,
.avCredit,
.avBalance,
.avTabs button,
.avToggle,
.avTools,
.avPrice,
.avFree,
.avPalette,
.avPalette > div {
  display: flex;
  align-items: center;
}
.avLink {
  width: 100%;
  gap: 16px;
  padding: 12px 20px 12px 14px;
  text-align: left;
  margin: 16px 0;
  background: linear-gradient(105deg, #fff 55%, #fff9eb);
  color: var(--forest);
}
.avLink:hover {
  border-color: #96cbb4;
}
.avLinkArt {
  width: 62px;
  overflow: hidden;
  border-radius: 17px;
  flex-shrink: 0;
}
.avLink strong {
  font-size: 1.08rem;
}
.avLink small {
  font-size: 0.84rem;
}
.avLink > svg {
  color: #84958e;
}
.avCredit,
.avPrice,
.avFree {
  justify-content: center;
  gap: 6px;
  white-space: nowrap;
  font-weight: 720;
  letter-spacing: -0.015em;
}
.avCredit,
.avPrice {
  color: #955808;
}
.avCredit svg,
.avPrice svg {
  color: #bc7206;
  fill: #ffe187;
  stroke-width: 2.1;
}
.avCredit {
  padding: 6px 13px;
  background: #fff2cf;
  border-radius: 50px;
}
.avTitle {
  margin-bottom: 22px;
}
.avBalance {
  gap: 7px;
  color: #906822;
  border-radius: 50px;
  padding: 4px 12px 4px 0;
  background: #fff2cf;
}
.avBalance .avCredit {
  padding-right: 0;
}
.avOrder {
  display: grid;
  gap: 12px;
}
.avOrder .between:last-of-type {
  border-top: 1px dashed var(--line);
  padding-top: 12px;
}
.avLayout {
  display: grid;
  grid-template-columns: minmax(300px, 35fr) minmax(0, 65fr);
  align-items: start;
  gap: 22px;
}
.avLayout .card {
  border-radius: 24px;
}
.avStudio {
  position: sticky;
  top: 16px;
  padding: 20px;
  text-align: center;
  box-shadow: 0 8px 28px #164a3e08;
}
.avPortrait {
  position: relative;
  overflow: hidden;
  border-radius: 18px;
  aspect-ratio: 1;
  max-width: 346px;
  margin: auto;
  width: 100%;
}
.avName {
  margin: 16px 0;
}
.avName b {
  font-size: 1.22rem;
  font-weight: 740;
}
.avName small {
  margin: 2px 0 0;
}
.avTools {
  gap: 8px;
}
.avTools .soft {
  white-space: nowrap;
  flex: 1;
  padding: 7px 4px;
}
.avTools .soft:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
.avToggle {
  font-size: 0.92rem;
  font-weight: 550;
  gap: 9px;
  min-height: 48px;
}
.avFit .avToggle {
  width: 100%;
  justify-content: space-between;
  margin: 7px 0;
}
.avToggle i {
  display: block;
  border-radius: 18px;
  width: 36px;
  padding: 3px;
  background: #adbbb4;
}
.avToggle i:after {
  display: block;
  content: "";
  border-radius: 100%;
  width: 16px;
  height: 16px;
  background: white;
  box-shadow: 0 1px 3px #194a3424;
}
.avToggle[aria-pressed="true"] i {
  background: var(--green);
}
.avToggle[aria-pressed="true"] i:after {
  margin-left: auto;
}
.avSave {
  width: 100%;
  min-height: 49px;
  font-size: 1rem;
  border-radius: 14px;
}
.avShop {
  padding: 20px 24px 24px;
}
.avTabs {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  padding: 4px;
  background: #f0f5f2;
  border-radius: 15px;
  margin-bottom: 20px;
}
.avTabs button {
  height: 43px;
  white-space: nowrap;
  gap: 5px;
  justify-content: center;
  font-weight: 600;
  color: #5e716d;
  border-radius: 12px;
}
.avTabs button[aria-pressed="true"] {
  background: white;
  color: var(--green);
  box-shadow: 0 1px 5px #274a4020;
  font-weight: 740;
}
.avShop h2 {
  font-size: 1rem;
  margin: 18px 0 12px;
}
.avGrid,
.avFaces {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
.avTile,
.avFaces button {
  position: relative;
  border-radius: 17px;
  background: #f9fbfa;
  border: 1px solid #e5ece8;
  overflow: hidden;
  font-weight: 550;
}
.avTile {
  padding: 9px 3px 10px;
}
.avTile b,
.avName small {
  word-break: keep-all;
  overflow-wrap: anywhere;
}
.avTile b {
  display: block;
  margin-top: 6px;
  font-size: 0.95rem;
}
.avThumb {
  display: grid;
  place-items: center;
  border-radius: 50%;
  width: min(68%, 108px);
  aspect-ratio: 1;
  margin: auto;
  overflow: hidden;
  background: #e7f4f2;
  color: #7ba294;
}
.avThumb.avScene {
  border-radius: 18%;
}
.avTile:nth-child(3n + 2) .avThumb {
  background: #fff2d5;
}
.avTile:nth-child(3n) .avThumb {
  background: #f3eafa;
}
.avFree,
.avPrice {
  font-size: 0.82rem;
  margin-top: 2px;
  gap: 4px;
}
.avFree {
  font-weight: 550;
  color: var(--green);
}
.avTile[aria-pressed="true"],
.avFaces button[aria-pressed="true"] {
  background: #e9f9f2;
  border-color: #178172;
  box-shadow: inset 0 0 0 1px #178172;
  color: var(--forest);
}
.avTick {
  display: grid;
  place-items: center;
  position: absolute;
  right: 8px;
  top: 8px;
  width: 23px;
  height: 23px;
  border-radius: 100%;
  background: var(--green);
  color: white;
  box-shadow: 0 0 0 2px white;
}
.avTick svg {
  stroke-width: 3;
}
.avFaces {
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 9px;
}
.avFaces button {
  display: flex;
  align-items: center;
  flex-direction: column;
  justify-content: center;
  font-size: 0.8rem;
  padding: 5px 0;
}
.avFaces .avatarArt {
  width: 80%;
  border-radius: 50%;
  margin: 2px auto 5px;
}
.avPalette {
  gap: 16px;
  margin-top: 14px;
  font-size: 0.9rem;
}
.avPalette b {
  min-width: 56px;
}
.avPalette > div {
  gap: 4px;
}
.avPalette button {
  padding: 5px;
}
.avPalette span {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 1px solid #0001;
}
.avPalette [aria-pressed="true"] span {
  outline: 2px solid var(--green);
  outline-offset: 2px;
}
.avFeatures .avToggle {
  margin-top: 12px;
}
@media (hover: hover) {
  .avTile:hover,
  .avFaces button:hover {
    border-color: #4fa391;
    background: #ecf7f3;
  }
  .avTabs button:hover {
    color: var(--green);
  }
}
@media (max-width: 1000px) {
  .avLayout {
    gap: 14px;
  }
  .avShop {
    padding: 15px;
  }
  .avGrid {
    gap: 9px;
  }
  .avPalette {
    gap: 8px;
  }
}
@media (max-width: 900px) {
  .avLayout {
    grid-template-columns: 1fr;
  }
  .avStudio {
    display: grid;
    grid-template-columns: min(44%, 180px) 1fr;
    gap: 12px 18px;
    padding: 14px;
    align-items: center;
    z-index: 3;
    top: 5px;
  }
  .avPortrait {
    grid-row: span 2;
  }
  .avName {
    margin: 0 0 9px;
  }
  .avFit .avToggle {
    margin: 4px 0 0;
    min-height: 35px;
  }
  .avSave {
    min-height: 44px;
  }
  .avShop button {
    scroll-margin-top: 265px;
  }
  .avTitle {
    margin-bottom: 14px;
  }
}
@media (max-width: 580px) {
  .avLayout .card {
    border-radius: 19px;
  }
  .avLink {
    gap: 9px;
    padding: 10px;
  }
  .avLinkArt {
    width: 48px;
    border-radius: 14px;
  }
  .avLink small {
    font-size: 0.73rem;
  }
  .avLink strong {
    font-size: 0.98rem;
  }
  .avLink .avCredit {
    font-size: 0.85rem;
    padding: 5px 9px;
    gap: 3px;
  }
  .avLink > svg {
    display: none;
  }
  .avStudio {
    padding: 12px;
    gap: 10px 12px;
    box-shadow: 0 5px 15px #174c3510;
  }
  .avPortrait {
    grid-row: auto;
    border-radius: 14px;
  }
  .avName {
    margin: 0 0 9px;
    text-align: left;
  }
  .avName b {
    font-size: 1.05rem;
  }
  .avName small {
    font-size: 0.81rem;
  }
  .avToggle {
    font-size: 0.83rem;
  }
  .avTools {
    gap: 5px;
  }
  .avTools .soft {
    gap: 4px;
    min-height: 37px;
    font-size: 0.78rem;
    flex: auto;
    padding: 5px;
  }
  .avSave {
    grid-column: 1/-1;
    font-size: 0.95rem;
    border-radius: 12px;
  }
  .avShop {
    padding: 10px;
  }
  .avTabs {
    margin-bottom: 12px;
    padding: 3px;
  }
  .avTabs button {
    font-size: 0.84rem;
    gap: 4px;
    height: 39px;
  }
  .avTabs svg {
    width: 16px;
  }
  .avGrid {
    gap: 6px;
  }
  .avTile {
    padding: 7px 2px;
    border-radius: 14px;
  }
  .avThumb {
    width: 82%;
  }
  .avTick {
    width: 19px;
    height: 19px;
    right: 4px;
    top: 5px;
  }
  .avTile b {
    font-size: 0.8rem;
    margin-top: 4px;
  }
  .avFree,
  .avPrice {
    font-size: 0.76rem;
    margin-top: 1px;
  }
  .avPalette {
    font-size: 0.8rem;
    gap: 4px;
  }
  .avPalette b {
    min-width: 42px;
  }
  .avPalette > div {
    gap: 0;
  }
  .avPalette span {
    width: min(7.3vw, 34px);
    height: auto;
    aspect-ratio: 1;
  }
  .avFaces {
    grid-template-columns: repeat(3, 1fr);
    gap: 6px;
  }
  .avFaces .avatarArt {
    width: 65%;
  }
}
@media (max-width: 459px), (min-width: 901px) and (max-width: 1020px) {
  .avTabs svg {
    display: none;
  }
}
@media (max-width: 374px) {
  .avTools svg {
    display: none;
  }
  .avStudio {
    grid-template-columns: 42% 1fr;
    gap: 9px;
  }
  .avTile b {
    font-size: 0.74rem;
  }
  .avLink small {
    max-width: 123px;
  }
}
@media (max-height: 630px) {
  .avStudio {
    position: static;
  }
  .avShop button {
    scroll-margin-top: 8px;
  }
}

.tools > button .avatar {
  box-shadow:
    0 0 0 2px white,
    0 0 0 3px #cee5d9;
}
.profileIdentity {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 22px 24px;
  border-radius: 18px;
  background:
    linear-gradient(90deg, #e6f6ed 24%, #e6f6edeb 59%, #e6f6ed05 92%) right
      center / min(100%, 670px) 100% no-repeat,
    url(${valley}) right 49% / min(100%, 500px) auto no-repeat,
    #e6f6ed;
  margin-bottom: 6px;
}
.profileIdentity small,
.profileIdentity .muted {
  color: #405d52;
  text-shadow: 0 1px 3px #e6f6ed;
}
.profileIdentity h2 {
  font-size: 1.42rem;
}
.profilePortrait {
  position: relative;
  flex-shrink: 0;
  border-radius: 50%;
}
.profilePortrait .avatar {
  border-radius: 32%;
  box-shadow:
    0 0 0 4px white,
    0 6px 16px #185f4c22;
}
.profilePortrait > span:last-child {
  position: absolute;
  bottom: -4px;
  left: -5px;
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  color: white;
  background: var(--green);
  border: 2px solid white;
}
.profileWardrobe > svg:first-child {
  color: var(--green);
}
.profileUpload:hover b {
  color: var(--green);
}
.profileUpload small {
  font-size: 0.8rem;
}
.profileCard .avCredit {
  font-size: 0.9rem;
  padding: 5px 10px;
}
@media (max-width: 580px) {
  .profileIdentity {
    gap: 16px;
    padding: 18px 14px;
    background-size:
      134% 100%,
      100% auto;
    background-position:
      left center,
      right -48px center;
  }
  .profileIdentity h2 {
    font-size: 1.2rem;
  }
  .profileIdentity small,
  .profileIdentity .muted {
    font-size: 0.82rem;
  }
  .profilePortrait .avatar {
    max-width: 86px;
    max-height: 86px;
  }
  .profilePortrait > span:last-child {
    width: 28px;
    height: 28px;
  }
  .profileCard .avCredit {
    font-size: 0.8rem;
    padding: 4px 8px;
  }
}
@media (max-width: 360px) {
  .profileCard {
    padding: 14px;
  }
  .profileIdentity {
    padding: 16px 11px;
    gap: 13px;
  }
  .profilePortrait .avatar {
    max-width: 76px;
    max-height: 76px;
  }
}

html,body {margin:0;max-width:100%;background:#f6f9f7}
html body #root {display:block; height:auto; width:100%; overflow:visible}
html,body {overflow:auto; height:auto; min-height:100%}
body {overflow:visible}
.top .readerBack {
  min-width: 0;
  text-align: left;
  gap: 6px;
  min-height: 44px;
  margin-left: -6px;
}
.readerBack span {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
.readerBack strong { flex: none; }
.tools { flex: none; }
#from-reader { outline:3px solid #d58927; outline-offset:1px; }
.wordTools {
  display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); margin-top:16px; padding:10px 3px;
}
.wordTools button {
  display:flex; align-items:center; justify-content:center; flex-direction:column;
  gap:8px; padding:5px 1px; font-size:.87rem; font-weight:650;
}
.wordTools svg {color:var(--green); width:24px; height:24px;}
.wordTools button:nth-child(2) svg {color:#5673b1;}
.wordTools button:nth-child(3) svg {color:#b47c30;}
.wordTools button:nth-child(4) svg {color:#57873a;}
.accountTools {display:flex; gap:10px; margin-top:12px; flex-wrap:wrap;}
.accountTools button {
  display:flex; gap:6px; align-items:center; justify-content:center; flex:auto;
  font-weight:650; color:var(--forest); min-height:44px; background:white;
  border-radius:14px; border:1px solid var(--line);
}
.openPassage { text-align:left; font-weight:750; }
.openPassage svg { display:inline; vertical-align:middle; }
.churchLinks {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  margin-top: 16px;
  padding: 5px 0;
}
.churchLinks button {
  display: flex;
  gap: 7px;
  align-items: center;
  justify-content: center;
  position: relative;
  min-height: 46px;
  font-size: .94rem;
  font-weight: 650;
  color: #284a43;
}
.churchLinks button + button::before {
  content: "";
  position: absolute;
  left: 0;
  height: 21px;
  border-left: 1px solid var(--line);
}
.churchLinks button svg { color: var(--green); }
.churchLinks button:nth-child(2) svg { color: #bd6b58; }
.churchLinks button:nth-child(3) svg { color: #5477b7; }
.churchLinks button:active { background: var(--pale); }
.loading .churchLinks { width: min(92%, 420px); }
@media (max-width: 1080px) and (min-width: 901px) {
  .top { gap: 8px; }
  nav { gap: 6px; }
  nav button { font-size: .86rem; gap: 4px; }
  .top .readerBack { font-size: .95rem; }
  .top .readerBack strong { display: none; }
  .tools { gap: 8px; }
}
@media (max-width: 900px) {
  nav { padding-bottom: 8px; }
  .selectionBar { bottom: 72px; }
  .readerBack svg:nth-child(2) { width: 32px; height: 32px; }
}
@media (max-width: 560px) {
  .top { gap: 6px; }
  .top .readerBack { gap: 4px; font-size: 1rem; }
  .top .readerBack svg:first-child { margin-right: -3px; }
  .churchLinks button { font-size: .88rem; gap: 5px; }
}
@media (max-width: 380px) {
  .top .readerBack strong { display: none; }
  .churchLinks button { font-size: .83rem; gap: 4px; }
  .churchLinks svg { width: 17px; }
}

/* Keep seven tab labels legible without truncating English actions. */
:lang(en) .dailyTitle { text-wrap: balance; }
:lang(en) .selectionBar button, :lang(en) .missionActions button,
:lang(en) .avStudio button { white-space: normal; line-height: 1.24; }
@media (max-width: 900px) {
  nav:lang(en) button { min-width: 0; padding-inline: 1px; font-size: clamp(10px, 2.96vw, 13px); }
}
@media (max-width: 400px) {
  :lang(en) .avTabs { grid-template-columns: 1fr 0.85fr 1.35fr 0.8fr 1fr; }
  :lang(en) .avTabs button { font-size: clamp(11px, 3.55vw, 13px); padding-inline: 0; }
  :lang(en) .commentSummary dt { overflow-wrap: normal; }
  :lang(en) .churchLinks button { flex-direction: column; font-size: .8rem; }
  :lang(en) .missionActions { gap: 5px; }
  :lang(en) .missionActions button { padding-inline: 9px; }
}
`;
