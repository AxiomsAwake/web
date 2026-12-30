const GameDirections = {"world":["Tour the district or take the controls. Tools changes what a click in the scene does.",[["Change camera","Use 1 for Overview, 2 for Rover, 3 for Drone or 4 for Street."],["Explore","Tour follows a route. Photo clears the view for a picture."],["Change the scene","Open Menu for the world and display settings. Open Tools to try a blast."],["More controls","Shift H opens the world guide. Press Esc to leave a tool. M opens the menu. P toggles Photo."],["Before and after","Keep view saves the scene without the controls. Make a change, choose Compare and drag the divider. Clear the saved view to start again."],["Try a Lab effect","Open Explosion Lab and choose Test in Living World. The back arrow returns to the same setup."]]],"planet":["Drag across the globe and use the wheel to travel between orbit and the surface.",[["Pick a planet","Open the command drawer with Ctrl K or ⌘ K. Choose a seed, a landmark or a visual style. V cycles through map layers."],["Orbit or ground","Home pulls back to orbit. End takes you down to the ground."],["Sculpt","Change Inspect to a terrain tool. Use Ctrl Z to undo a stroke."],["Compare landscapes","Relief opens a second view of the same seed. Return to keep the current terrain."],["Visit the city","Choose Living World in the drawer. The back arrow returns to your planet."]]],"explosions":["Use Fire for a fresh run. Pause at the impact and step through the debris one frame at a time.",[["Change the event","Run offers Destruction, Shot and Collision. Destruction also enables Explore."],["Explore","Lift the spark or pull the side handles. All four previews change together. Choose a look, lock a trait and Shuffle. Undo backs up one choice."],["Air & ground","Drag the windsock sideways for wind and down for gravity. Drag the bounce point sideways for friction or up for more bounce."],["Aim in scene","In Tune, choose Environment and Brick shed. Use See impact at the start. Choose Aim in scene, move the target and finish to see that frame again. Arrow keys move 5 cm."],["Compare an edit","Pin a baseline in Tune. Change a value and select Compare. Back to edit restores your changes."],["Fine control","Drag a number or select it and type. Use the return arrow next to a changed value to reset it. In Timing, drag a marker to move a cue."],["View","Right-drag in the preview to orbit and scroll to zoom. Graphics changes display settings."],["Keep an effect","Use Presets, Copy JSON or Paste JSON. In Explore, select a look first."],["Compare blasts","See two destruction setups at the same instant. Open the object name to copy the current Lab settings."],["Test in Living World","Sends your effect to the city. The back arrow returns to this Lab."]]],"compare":["Both views share the camera and clock. Each keeps its own object, blast location and settings.",[["Change one object","Choose its name. On a small screen, Switch moves between the two objects."],["Place the charge","Move blast reveals a target. Drag it or use the arrow keys. Choose Done to return to the frame you were inspecting."],["Replay","F fires. Space toggles playback. Home rewinds. Left and right step a frame."],["Change the view","Drag to orbit. Scroll or pinch to zoom. Camera restores a fixed angle."],["Edit one side","Use Tune for the main settings or Open in Lab editor for the complete recipe. Apply to comparison brings the result back."],["Take it outside","Test in Living World sends one setup to the city. Presets saves or loads either side."]]],"entities":["Presentation Suite plays the motion. Capability Studies lets you inspect the individual techniques.",[["Watch a gait","Choose Walk or Run. Drag the figure along the path or try Heavy and Light. In Creature Motion, turn on Loop to repeat that gait in place. Turn it off to continue."],["Move a group","Choose 20 or 100 actors. Together keeps the original take. In waves starts the rows in sequence. Each dot shows a start time."],["Direct the cast","In Mixed, choose Idle, Walk or Run and tap or drag over the actors. Done returns to playback if it was running. Undo reverses one stroke or shuffle."],["Compare","Hold for reference shows the original. Release to see your edit again. Restore returns all values to their starting point."],["Change the scene","Switch Creature Motion to Camera and drag the figure to frame it. In Environment / Lighting, drag the sun to change the light."],["Try a cue","Choose Action Feedback and try a hit or a repair. Enable sound to hear the cues."],["Fine control","Drag a number, type a value or use the arrow keys. Use the return arrow beside a changed value to undo just that change."],["Keep a take","Save preset keeps the group. Use Reload to open it later. For the original player, open Inspect and save without group settings. On small screens, Edit candidate reveals the controls."],["More studies","Open All studies or the Capability Studies tab. Help & credits lists the controls."]]],"workbench":["Start with an empty site. Choose a part from the shelf or use Place Quay house to insert a complete drawing.",[["Change the house","Select the house, then use − and + beside its width to change the number of bays. Undo and Redo work on these edits too."],["Inspect a part","Select it and open Inspect. Frame centers the view. Plan and 3D show the same draft."],["Run the draft","Play opens the Player. Pause and Restart control the run. Return to Edit brings back the draft."],["Keep your work","Use Save before closing this tab. Use Open to restore a file. A new tab starts a separate session."]]]};
const theme = document.createElement("style");
theme.textContent = ":root{color-scheme:dark;--coal:#211f1e;--dark:#11100f;--milk:#f4f2ed;--soft:#c2bfb9;--fire:#ff8a52;--line:#44413c;--g:clamp(20px,2.15vw,42px);--rail:3.4rem}\n*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}\n[hidden]{display:none!important}\nhtml,body{background:var(--coal);color:var(--milk);height:100%;margin:0;overflow:hidden}\nbody{display:grid;grid-template-rows:auto minmax(0,1fr);font:clamp(15px,1.18vw,19px)/1.3 'Liberation Sans',Arial,sans-serif;overscroll-behavior:none;font-variant-numeric:tabular-nums}\na,button,select,input{color:inherit;font:inherit;font-variant-numeric:inherit;cursor:pointer;background:none;border:0;padding:0;text-decoration:none;border-radius:0}\nbutton,a,label,select,h1,svg,output{user-select:none;-webkit-user-select:none}\nbutton,a,#rate,.row{display:inline-flex;align-items:center;justify-content:center;gap:.46em}\nbutton,a{min-height:40px;white-space:nowrap;touch-action:manipulation}\nbutton:disabled{opacity:.42;cursor:default}\nsvg{width:1.34em;height:1.34em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none;flex:none}\nselect{appearance:none;padding:0 1.35em 0 0;height:43px}\nselect+svg{margin-left:-1.37em;width:1em;height:1em}\noption{background:var(--coal);color:var(--milk)}\nbutton:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible,[tabindex]:focus-visible{outline:2px solid #ffb287;outline-offset:2px}\nheader{display:flex;align-items:center;gap:1.35em;padding:0 var(--g);height:clamp(54px,7vh,76px)}\nheader a{margin-left:-.42em}\nh1{font-size:clamp(20px,1.86vw,34px);line-height:1.28;letter-spacing:-.022em;padding-left:.98em;margin:0;border-left:1px solid #625f5b}\nnav{margin-left:auto;display:flex;align-items:center;gap:clamp(.94em,2.5vw,2.4em)}\n#angles svg,#file svg,.pick svg{width:.96em;height:.96em}\n#help{font:600 1.19em/1 'Liberation Sans',sans-serif;min-width:1.4em}\n#copy{color:var(--soft)}\n#editTitle{margin-right:auto;font-size:1.09em}\nmain{position:relative;display:grid;grid-template-rows:minmax(0,1fr) auto auto}\n#scene{background:var(--dark);position:relative;overflow:hidden;isolation:isolate}\n#canvas,#aiming{position:absolute;width:100%;height:100%;inset:0;display:block;outline:none;touch-action:none}\n#aiming{display:flex;align-items:stretch}\n#aiming .zone{position:relative;cursor:grab;touch-action:none;overflow:hidden}\n.zone,.lane{width:50%;flex:auto}\n.zone+.zone:after{content:\"\";position:absolute;inset:0 auto 0 0;width:2px;background:var(--dark);pointer-events:none}\n#aiming .zone:active{cursor:grabbing}\n#aiming .place{cursor:crosshair}\n#aiming .target{position:absolute;width:56px;height:56px;touch-action:none;transform:translate(-50%,-50%);color:#ffc35b;cursor:move}\n.target svg{position:absolute;inset:0;width:100%;height:100%;stroke:none;overflow:visible;filter:drop-shadow(0 1px 1px #0006)}\n#hint,#notice{position:absolute;left:50%;transform:translateX(-50%);background:var(--dark);padding:10px 16px;max-width:calc(100vw - 24px);width:max-content;font-size:.95em;text-align:center;bottom:17px;pointer-events:none;z-index:1}\n#notice{bottom:auto;top:clamp(60px,7.9vh,84px);border-left:3px solid var(--fire);z-index:5}\n#bays{display:flex;background:var(--dark)}\n.lane{display:flex;align-items:center;height:clamp(58px,7.45vh,75px);position:relative;padding:0 var(--g);gap:clamp(12px,1.8vw,32px)}\n.lane+.lane:before{content:\"\";position:absolute;inset:19% auto 19% 0;width:1px;background:var(--line)}\n.pick{margin-right:auto;font-size:1.22em;letter-spacing:-.012em;font-weight:700;display:flex;gap:.42em}\n.lane button:not(.pick),.plain{color:var(--soft)}\n.lane .setting svg{width:1.19em;height:1.19em}\n.lane .solo{margin-right:-.38em;min-width:35px}\n.lane button[aria-pressed=true],.lane button[aria-expanded=true],button[aria-expanded=true]{color:var(--fire)}\nbody[data-solo=\"0\"] .second,body[data-solo=\"1\"] .first{display:none}\nbody[data-solo=\"1\"] .second:after,body[data-solo=\"1\"] .second:before{display:none}\nbody:not([data-solo=\"-1\"]) .zone,body:not([data-solo=\"-1\"]) .lane{width:100%}\n#deck{padding:0 var(--g) clamp(14px,2.4vh,36px)}\n#film{position:relative;height:clamp(61px,8.6vh,86px);margin-inline:12px;--top:31%;--at:7.222%}\n#ruler{position:absolute;top:var(--top);width:100%;height:19px;border-top:1px solid #706c66;background:repeating-linear-gradient(90deg,#aea9a2 0 1px,transparent 1px calc(100% / 12)) 0 0/100% 15px no-repeat,repeating-linear-gradient(90deg,#928f89 0 1px,transparent 1px calc(100% / 60)) 0 0/100% 9px no-repeat,repeating-linear-gradient(90deg,#726f69 0 1px,transparent 1px calc(100% / 360)) 0 0/100% 5px no-repeat}\n#ruler:after{content:'';position:absolute;right:0;width:1px;height:15px;background:#a9a49b}\n#units{position:absolute;top:calc(var(--top) + 18px);left:-12px;right:-12px;display:flex;justify-content:space-between;color:var(--soft);font-size:.82em}\n#units span{width:24px;text-align:center}\n#scrub{position:absolute;appearance:none;inset:0 -10px;margin:0;width:calc(100% + 20px);height:100%;cursor:ew-resize;touch-action:none;z-index:1}\n#scrub::-webkit-slider-thumb{appearance:none;width:20px;height:24px;background:none}\n#scrub::-moz-range-thumb{opacity:0;width:20px}\n#pointer{position:absolute;left:var(--at);top:calc(var(--top) - 11px);width:16px;height:32px;background:var(--fire);transform:translateX(-50%);clip-path:polygon(0 0,100% 0,100% 35%,55% 56%,55% 100%,45% 100%,45% 56%,0 35%)}\n#transport,#frames,#clock{display:flex;align-items:center;gap:1.25em}\n#transport{height:var(--rail)}\n#transport button,#apply{height:100%;padding:0 1.18em;border-radius:3px;font-size:1.03em}\n#fire,#apply{color:#191310;background:var(--fire);box-shadow:inset 0 1px #ffad84,inset 0 -2px #aa4827,0 2px 5px #0004}\n#apply{height:42px}\n#fire{min-width:8.4em}\n#frames{height:100%;gap:3px}\n#frames button{background:linear-gradient(#504e4a,#3a3835);box-shadow:inset 0 1px #696660,0 2px 4px #0004;min-width:var(--rail);padding:0 .85em}\n#frames #play{min-width:6.8em;background:linear-gradient(#faf9f6,#d3d1cb);color:#1b1918}\n#frames #rewind,#transport .plain{box-shadow:none;background:none;padding:0 .45em}\n#clock{margin-left:auto;gap:1.1em;font-size:1.15em}\n#number{width:3ch;outline-offset:4px;cursor:text;border-bottom:1px solid #716d67}\n#number,#clock label{font-weight:bold}\n#elapsed{font-size:.95em;width:5.7ch;text-align:right;font-family:'Liberation Mono',monospace;white-space:nowrap}\n#transport .plain{font-size:.96em;margin-right:-.4em;border-left:1px solid var(--line);border-radius:0;padding-left:1.4em;height:72%}\n#flyout{position:fixed;z-index:4;min-width:224px;max-width:calc(100vw - 16px);max-height:calc(100dvh - 20px);overflow:auto;padding:7px 0;background:#f7f5f0;color:#1d1916;box-shadow:0 6px 36px #0008,0 0 0 1px #0005;border-radius:4px}\n#flyout button{display:flex;justify-content:start;text-align:left;white-space:normal;width:100%;padding:.55em 1.2em;min-height:42px}\n#flyout button.checked{font-weight:700;background:#e8e3d8}\n.checked:after{content:'✓';margin-left:auto;padding-left:14px}\n#flyout hr{border:0;border-top:1px solid #d3cec6;margin:6px 0}\n#flyout p,#flyout h2{margin:0;padding:.45em 1.18em;max-width:23em}\n#flyout p{font-size:.9em}\n#flyout h2{font-size:1em}\n#flyout button:focus-visible{outline-offset:-3px;outline-color:#aa481d}\n#flyout label{display:flex;padding:10px 18px;flex-wrap:wrap;justify-content:space-between;column-gap:1.5em}\n#flyout input[type=range]{flex:1 0 100%;height:30px;accent-color:#a03814}\n#flyout input[type=range]:focus-visible{outline-color:#aa481d}\n#loading{position:fixed;inset:0;display:grid;align-items:center;justify-items:center;background:#181715}\n#loading strong{font-size:1.5em}\n#loading a{text-decoration:underline;color:var(--soft);text-underline-offset:4px}\nbody.editing main{display:block}body.editing #scene{height:100%}\n.editing #bays,.editing #deck,.editing #aiming{display:none}\n@media(hover:hover){\n button:not(:disabled):hover,a:hover,select:hover,#transport .plain:hover,.lane button:not(.pick):hover,#copy:hover{color:#ffac7c}\n #frames button:not(:disabled,:first-child):hover{filter:brightness(1.19);color:white}\n #fire:hover,#apply:hover{background:#ffa46b;color:#15120f}\n #frames #play:hover{color:#171411}\n #flyout button:hover{background:#e9dfd4;color:#6a2b0b}\n}\nbutton:active:not(:disabled){transform:translateY(1px)}\n@media(max-width:1120px){\n :root{--g:20px;--rail:48px}\n #transport{gap:1em}\n #transport .plain{display:none}\n .lane{gap:.83em}.lane .setting svg{display:none}\n}\n@media(max-width:930px){\n :root{--g:16px;--rail:44px}\n .lane{gap:.74em}\n #frames button{padding:0 .5em;min-width:41px}\n #transport{gap:.78em}\n #transport button{padding-left:.46em;padding-right:.46em}\n .pick{font-size:1.1em}\n #clock{font-size:1em;gap:.7em}\n #copy{display:none}\n .lane .setting span{display:none}.lane .setting svg{display:block;width:1.36em;height:1.36em}\n .lane .setting{min-width:34px}\n}\n@media(max-width:760px){\n #elapsed{display:none}\n header{gap:.6em}\n h1{padding-left:.6em}\n #demos span{display:none}#demos{width:32px}\n #frames #play{min-width:46px}#play b{display:none}\n .lane{gap:.57em}.pick{font-size:1em}.lane .solo{min-width:32px}\n}\n@media(max-width:699px){\n :root{--g:12px}\n header{height:51px}nav{gap:1em}\n h1{font-size:1.26em;border:none;padding-left:0}\n header button{font-size:.94em}\n #file{display:none}\n #head #angles{gap:1px}\n #editTitle{display:none}#apply{margin-left:auto;font-size:1em}\n .lane{height:56px;gap:.94em}\n .pick{font-size:1.14em}\n #deck{padding-bottom:clamp(9px,1.6vh,19px)}\n #film{height:62px}\n #ruler{background:repeating-linear-gradient(90deg,#aaa59f 0 1px,transparent 1px calc(100% / 12)) 0 0/100% 15px no-repeat,repeating-linear-gradient(90deg,#736f6b 0 1px,transparent 1px calc(100% / 60)) 0 0/100% 7px no-repeat}\n #transport{display:grid;height:auto;grid-template-columns:auto auto 1fr;grid-template-rows:40px 45px;gap:7px 14px}\n #fire{grid-row:2;grid-column:1/3;min-width:0}\n #frames{grid-row:2;grid-column:3;justify-content:end}\n #clock{display:flex;grid-area:1/1/2/3;margin:0;gap:.62em}\n #elapsed{display:block}\n #rate{grid-area:1/3;justify-self:end}\n #frames #rewind{margin-right:1vw}\n #frames button,#frames #play{min-width:42px}\n #transport button{font-size:1em}\n #hint{font-size:.91em}\n #help{min-width:34px}\n}\n@media(max-width:408px){\n #elapsed{display:none}\n #frames #rewind{margin-right:0}\n #frames button,#frames #play{min-width:40px}\n .lane{gap:.35em}\n}\n@media(max-width:367px){\n nav{gap:5px}\n #demos{width:24px}h1{font-size:1.08em}header{gap:.26em}\n #frames #rewind{display:none}\n #transport{column-gap:8px}\n .pick{font-size:1em}\n .lane{gap:.25em}\n .lane .solo{min-width:30px}\n}\n@media(max-height:560px) and (min-width:700px){\n :root{--rail:40px}\n header{height:40px}h1{font-size:1.15em}\n #deck{padding-bottom:7px;display:flex;align-items:center;gap:14px}\n #film{height:49px;flex:1;--top:26%}\n #units{top:calc(var(--top) + 15px);font-size:.76em}\n #ruler{height:13px}\n #clock,#transport .plain,#frames #rewind{display:none}\n #frames #play,#frames button{min-width:41px;padding:0 .42em}\n #play b{display:none}#fire{min-width:6em;padding:0 .45em!important}\n #transport{gap:.55em}\n .lane{height:43px}\n #hint{bottom:7px;font-size:.9em}\n}\n@media(max-width:699px) and (max-height:520px){\n header{height:40px}\n #film{height:44px;--top:22%}\n #units{top:calc(var(--top) + 13px)}\n #ruler{height:11px}\n #transport{display:flex;gap:8px;height:40px}\n #frames{flex:1;justify-content:center}\n #clock{display:none}\n .lane{height:42px}\n #deck{padding-bottom:6px}\n}\n.lane{min-width:0}.pick{min-width:0;flex-shrink:1;justify-content:flex-start}.nameArea{display:block;min-width:0;max-width:100%;text-align:left}\n.nameArea>span{display:block;overflow:hidden;text-overflow:ellipsis}\n.nameArea>span svg{vertical-align:-.1em;width:.85em}\n.nameArea small{display:block;font-size:max(13px,.715em);font-weight:400;line-height:1.25;letter-spacing:0;color:#d5d1ca;overflow:hidden;text-overflow:ellipsis}\n.lane button:not(.pick){flex:none}\n#flyout label{align-items:center;column-gap:.74em}\n#flyout select{padding-right:1em;max-width:13em}\n#flyout label svg{pointer-events:none;margin-left:-2em}\n#flyout select:hover{color:#9d3413}\n#flyout select option{color:#1c1816;background:#f7f5f0}\n.target:focus-visible{outline:none!important}.target:focus-visible svg{color:white;filter:drop-shadow(0 0 4px #f96000)}\n@media(max-height:560px) and (min-width:700px){.nameArea small{font-size:12px}.nameArea{line-height:1.1}}\n#adjust{height:var(--rail);display:flex;align-items:center;gap:clamp(15px,2.8vw,45px)}\n#knobs{flex:1;display:grid;grid-template-columns:1fr 1fr minmax(190px,1fr);gap:clamp(15px,2.8vw,45px)}\n#adjust label{position:relative;min-width:0;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;align-content:center}\n#adjust output{color:var(--milk);font-family:'Liberation Mono',monospace}\n#adjust label span,#adjust output{font-size:max(13px,.88em);line-height:1.24}\n#adjust label input{flex:1 0 100%;width:100%;height:2em;margin:0;accent-color:var(--fire)}\n#adjust label span{color:var(--soft)}\n#adjust label select{width:100%;height:2em;line-height:1.2;font-size:.96em}\n#adjust label svg{position:absolute;bottom:.4em;right:0;color:var(--milk)}\n#adjust button:not(#editor){height:90%;padding:0 1.2em;border-radius:3px}\n#editor{text-decoration:underline;text-decoration-color:#9e9b92;text-underline-offset:4px}\n#quickFire{background:var(--fire);font-weight:bold;color:#191410}\n#finish{background:#f4f2ed;color:#181511;font-weight:bold}\n#adjust #quickFire:hover,#adjust #finish:hover{background:#ffc399;color:#151312}\n@media(max-width:1010px){\n #adjust,#knobs{gap:15px}\n #adjust button:not(#editor){padding:0 .6em}\n #editor{font-size:.92em}\n}\n@media(max-width:900px){\n #adjust{height:auto;display:grid;grid-template-columns:1fr 1.5fr 1fr;grid-template-rows:auto 42px;row-gap:5px}\n #knobs{grid-row:1;grid-column:1/-1}\n}\n@media(max-width:699px){\n #knobs{grid-template-columns:1fr 1fr;gap:6px 18px}\n #adjust label:last-child{grid-column:1/-1;flex-wrap:nowrap;gap:14px;border-top:1px solid var(--line)}\n #adjust label select{flex:1}\n #adjust{column-gap:9px}\n}\n@media(max-width:366px){#adjust #quickFire svg{display:none}#adjust label span,#adjust output{font-size:12px}#knobs{gap:4px 12px}}\n@media(max-height:560px) and (min-width:700px){\n #deck:has(#adjust:not([hidden])){display:block}\n #deck:has(#adjust:not([hidden])) #film{display:none}\n #adjust{height:49px;display:flex}\n #adjust button:not(#editor){height:40px}\n #adjust,#knobs{gap:12px}\n #adjust #quickFire svg{display:none}\n #adjust #editor{font-size:.86em}\n #adjust label span,#adjust output{font-size:12.5px}\n #knobs{grid-template-columns:1fr 1fr 145px}\n}\n\n@media(max-width:699px){\n .lane .solo{padding-inline:5px}\n .lane .setting{min-width:36px}\n .lane .pick{font-size:1.05em}\n}\n\n:root{--page:#111c23;--coal:#1b2931;--dark:var(--page);--milk:#edf1ed;--line:#364952;--soft:#bdcccf;--field:#121f27;--face:#25363e;--over:#31474e;--fire:#a5dfc2;--pen:#122a23;--bar:46px;--g:clamp(12px,1.3vw,26px);--rail:44px}\nbody{display:flex;flex-direction:column;position:relative;background:var(--page);font:15px/1.3 'Liberation Sans',Arial,sans-serif}\nbody>main{min-height:0;flex:1}\n.native main{display:block}\n.native #head,.native #editHead,.native #bays,.native #deck,.native #aiming,.native #flyout,.native #hint{display:none}\n.native #scene{height:100%;width:100%;background:#0d181e}\n#canvas{touch-action:none}\n#mast,.returnLine{display:flex;align-items:stretch;flex:none;gap:8px;height:var(--bar);padding:0 clamp(8px,1vw,26px);background:var(--page);border-bottom:1px solid var(--line);font-size:14px;color:var(--milk);position:relative;z-index:7}\n#mast button,.returnLine button{min-height:0;padding:0 11px;gap:7px;color:var(--soft);font-size:inherit}\n#mast #homeMenu{color:var(--milk);border-right:1px solid var(--line);padding:0 17px 0 6px;margin:8px 5px 8px 0}\n#mast #homeMenu svg{width:24px;height:24px;color:var(--fire);stroke-width:1.6}\n#labTabs{display:flex;align-items:stretch;gap:2px;margin:0}\n#labTabs button{position:relative;font-weight:500}\n#labTabs button[aria-current=page]{color:var(--milk);font-weight:bold}\n#labTabs button[aria-current=page]::after{position:absolute;inset:auto 9px 0;height:3px;background:var(--fire);content:\"\"}\n#mast #less{padding:0 8px}\n#mast #less svg{width:17px;height:17px}\n#mast #directions{padding-inline:6px}\n#mast #directions svg{width:18px;height:18px}\n#mast button:not(:disabled):is(:hover,:focus-visible),.returnLine button:hover,#moreNav:hover,dialog button:hover{color:var(--fire);background:var(--face)}\n#mast button:focus-visible,dialog button:focus-visible{outline-offset:-3px}\n#mast .accent,#mast #origin{height:32px;align-self:center;border-radius:4px;border:1px solid #57716b;color:var(--fire);font-weight:600;padding:0 12px}\n#neighbors{margin-left:auto;display:flex;gap:8px;align-items:center}\n#neighbors #origin{padding-left:5px}\n#frontage{display:flex;align-items:center;gap:9px;white-space:nowrap}\n#frontage span{font-size:13px;color:var(--soft);font-variant-numeric:tabular-nums}\n#frontage button{background:var(--face);border-radius:4px;border:1px solid var(--line);font-size:19px;height:32px;width:32px}\n#choose{display:none;padding:0 9px;gap:3px;align-items:center;position:relative;font-size:inherit;min-width:0;color:var(--milk);font-weight:bold}\n#choose select{position:absolute;inset:0;opacity:0;width:100%;height:100%}\n#choose:focus-within{outline:2px solid var(--fire);outline-offset:-3px}\n#here{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n#choose svg{width:16px;height:16px;color:var(--fire)}\n#moreNav{position:absolute;right:12px;top:0;min-height:32px;z-index:6;background:var(--coal);color:var(--milk);font-size:13px;gap:3px;padding:3px 10px;border:1px solid var(--line);border-radius:0 0 4px 4px}\n#moreNav svg{height:15px;width:15px}\n#head,#editHead{height:48px;border-bottom:1px solid var(--line);background:var(--coal);flex:none;font-size:14px;gap:10px}\n#head nav{width:100%;margin:0;gap:10px}\n#head #copy{margin-right:auto;color:var(--milk)}\n#head #help{display:none}\n#head button,#adjust #editor,.lane button:not(.pick),#adjust #finish,#backBench,#transport .plain,#frames button,#frames #play,#frames #rewind,#flyout{background:var(--face);color:var(--milk);border:1px solid var(--line);border-radius:4px;box-shadow:none}\n#head button,.lane button:not(.pick),#adjust #editor,#backBench{min-height:34px;padding:0 12px;text-decoration:none}\n#head #fieldTest,#apply,#fire,#quickFire,#adjust #quickFire,#adjust #finish{background:var(--fire);color:var(--pen);box-shadow:none;border-radius:4px;font-weight:bold}\n#apply{height:35px}\n#fire{min-width:112px}\n#deck{padding-block:9px 14px;background:var(--coal)}\n#bays{background:var(--page)}\n.lane{height:59px;gap:9px}\n.lane .pick{font-size:16px;color:var(--milk)}\n#adjust label select{background:var(--field);border:1px solid var(--line);border-radius:3px;padding-left:6px}\n#adjust #editor{height:40px}\n.nameArea small{font-size:13px;color:var(--soft)}\n#transport{gap:16px}\n#frames{gap:5px}\n#frames button{min-width:40px}\n#transport button,#copy,.lane button:not(.pick),#adjust,#clock{font-size:14px}\n#flyout{background:var(--coal);color:var(--milk);box-shadow:0 10px 36px #0006;z-index:10}\n#flyout hr{border-color:var(--line)}\n#flyout button.checked{background:#25483f;color:var(--fire)}\n#head #copy:hover,#head button:not(:disabled):hover,.lane button:not(:disabled):hover,#adjust #editor:hover,#transport button:not(:disabled):hover,#frames #play:hover,#transport .plain:hover,#flyout button:hover,#backBench:hover{background:var(--over);color:#fff;border-color:var(--fire)}\n#head #fieldTest:hover,#transport #fire:hover,#adjust #finish:hover,#adjust #quickFire:hover,#apply:hover{color:var(--pen);background:#c9f2db}\n#flyout button:focus-visible,button:focus-visible,a:focus-visible,select:focus-visible,input:focus-visible,[tabindex]:focus-visible{outline-color:var(--fire)}\n#flyout button{padding:9px 16px;font-size:14px;min-height:38px}\n#pointer:before{background:var(--fire)}\n#loading{z-index:6;inset:var(--bar) 0 0;background:var(--page);color:var(--milk);font-size:16px}\n#loading>div{width:min(340px,82vw);display:grid;grid-template-columns:1fr auto;align-items:center;text-align:left;gap:12px}\n#loading strong{font-size:23px;grid-column:1/-1}\n#loading p{margin:0;grid-column:1/-1;color:var(--soft);font-size:15px}\n#loading progress{width:100%;grid-column:1/-1;height:5px;accent-color:var(--fire)}\n#loading a{text-decoration:underline;text-underline-offset:3px;color:var(--milk)}\n#watch{position:absolute;bottom:52px;left:50%;transform:translateX(-50%);background:var(--page);padding:11px 15px;box-shadow:0 2px 10px #0004;z-index:8;border-left:3px solid var(--fire);max-width:min(480px,94vw);width:max-content;pointer-events:none}\ndialog{padding:0;background:var(--page);border:1px solid var(--line);color:var(--milk);max-width:100vw;max-height:100%;outline:none}\ndialog::backdrop{background:#070f14b7}\n#frontDoor,#reference{margin:0;border:0;width:100%;height:100%;overflow:hidden}\ndialog:not([open]){display:none}\ndialog iframe{width:100%;height:calc(100% - var(--bar));display:block;border:none}\n.returnLine{align-items:center;justify-content:space-between}\n.returnLine button{height:100%}\n#notes{width:min(535px,94vw);max-height:90dvh;overflow:auto;overscroll-behavior:contain;padding:20px 25px;box-shadow:0 16px 68px #0009;border-radius:5px}\n#notes div:first-child{display:flex;align-items:center;justify-content:space-between}\n#notes h2{margin:0;font-size:21px}#notes h3{font-size:15px;color:var(--fire);margin:0 0 8px}\n#notes button{width:40px}\n#notes p{line-height:1.52;margin:.9em 0 1.15em;color:var(--soft)}\n#notes strong{color:var(--milk)}\n#notes dl{margin:0}\n#notes dl div{display:grid;grid-template-columns:minmax(108px,36%) 1fr;gap:18px;padding:10px 0;border-top:1px solid var(--line);font-size:14px}\n#notes dl dd{margin:0;color:var(--soft)}\n#notes footer{display:flex;gap:24px;margin-top:13px}\n#notes a{color:var(--fire);text-decoration:underline;text-underline-offset:3px}\n@media(min-width:1700px){:root{--bar:52px}#mast{font-size:16px}#labTabs button{padding:0 16px}}\n@media(max-width:1180px){#mast{gap:3px;padding-inline:6px}#mast button{padding-inline:9px}#mast #homeMenu{padding-right:11px}#directions span{display:none}#labTabs{gap:0}}\n@media(max-width:1030px){#choose{display:flex}#labTabs{display:none}#mast #directions span{display:inline}}\n@media(max-width:930px){\n #head #copy{display:inline-flex}\n #transport{gap:7px}\n #head nav,.lane{gap:6px}#head button,.lane button:not(.pick){padding:0 7px}\n #bays .lane{padding:0 10px}\n #deck{padding-block:7px}\n}\n@media(max-width:699px){\n #mast #directions span,#mast #homeMenu b{display:none}\n #mast #homeMenu{padding-right:8px;margin-right:0}\n #mast{gap:2px}#mast .accent,#mast #origin{padding:0 8px;font-size:13px}\n #choose{padding-inline:4px}\n #head button,#head #file,#head #copy{display:inline-flex;font-size:13px;padding:0 6px}\n #head nav{gap:6px;justify-content:space-between}\n #head #angles svg,#head #file svg,#head #copy{display:none}\n #head #file{margin-left:auto}\n #head #fieldTest{margin-right:auto}\n #head{padding-inline:10px;height:45px}\n #film{height:48px}#deck{padding-bottom:9px}\n #bays .lane .pick{font-size:15px}\n #frontage{gap:4px}#frontage span{font-size:12px}\n #apply{font-size:13px}\n #transport #frames button,#transport #fire{min-width:36px}\n #editHead button{font-size:13px}\n}\n@media(max-width:410px){\n #neighbors .accent,#mast #origin{max-width:106px;font-size:12px}\n #choose svg{width:12px}\n #mast{font-size:13px}\n #mast #directions,#mast #less{padding-inline:4px}\n #bays .lane{gap:4px;padding-inline:7px}\n #frontage span{font-size:11px}\n #frontage button{height:29px;width:27px}\n #head button{padding-inline:6px}\n}\n@media(max-height:565px){:root{--bar:39px}#head,#editHead{height:40px}#head #fieldTest{font-size:13px}#bays .lane{height:47px}#transport{min-height:39px}#deck{padding-block:5px}}\n#jsonExchange{width:min(542px,94vw);max-height:92dvh;padding:18px 21px;background:var(--coal);border-radius:6px}\n#jsonExchange header,#jsonExchange footer{display:flex;gap:14px;align-items:center}\n#jsonExchange header{justify-content:space-between}\n#jsonExchange footer{justify-content:flex-end;margin-top:12px}\n#jsonExchange h2{font-size:20px;margin:0}\n#jsonExchange .return{width:35px}\n#transferStatus{color:var(--soft);margin:10px 0 15px}\n#recipeText{display:block;resize:vertical;width:100%;height:clamp(125px,43vh,460px);font:14px/1.45 monospace;background:var(--field);color:var(--milk);border:1px solid var(--line);border-radius:4px;padding:11px;tab-size:2}\n#jsonExchange footer button{padding:0 14px;min-height:36px;border-radius:4px;background:var(--face);border:1px solid var(--line)}\n#jsonExchange footer #transferGo{color:var(--pen);background:var(--fire);font-weight:bold}\n#jsonExchange footer button:hover{filter:brightness(1.12)}\n#jsonExchange textarea:focus-visible{outline:2px solid var(--fire);outline-offset:-1px}\n#mast #streetView{border-radius:4px;color:var(--milk);border:1px solid var(--line);background:var(--face);height:32px;padding:0 10px}\n#mast #streetView:hover{border-color:var(--fire);color:var(--fire)}\n#comparison{position:fixed;margin:0;inset:0;border:0;width:100%;height:100%;padding:0;overflow:hidden}\n#comparison button{height:36px;border-radius:4px}\n#views{position:relative;width:100%;height:calc(100% - var(--bar));--cut:50%}\n#views canvas{position:absolute;inset:0;background:var(--page);width:100%;height:100%;object-fit:contain;pointer-events:none}\n#beforeView{clip-path:inset(0 calc(100% - var(--cut)) 0 0)}\n#views span{position:absolute;top:16px;background:var(--page);padding:7px 15px;line-height:20px;font-weight:bold;border-radius:4px;pointer-events:none}\n#then{left:16px}#now{right:16px}\n#handle{position:absolute;inset:0 auto 0 var(--cut);pointer-events:none;width:2px;background:white;box-shadow:0 0 6px #0007}\n#handle svg{position:absolute;top:50%;left:0;transform:translate(-50%,-50%);padding:7px;width:44px;height:44px;border:2px solid white;border-radius:50%;background:var(--page);color:white}\n#boundary{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:none}\n#views:has(:focus-visible) #handle svg{outline:3px solid var(--fire)}\n@media(max-width:600px){#mast #streetView{font-size:12px;padding:0 6px}#neighbors{gap:4px}#mast #origin{padding:0 4px;font-size:12px}}\n\n#instrument {\n --ink:#f1f3e9;--sub:#b8c9c9;--honey:#ffcd85;--pale:#a5dfc2;--seam:#3a4d53;\n --tap:29px;--fieldH:36px;--side:14px;\n z-index:3;position:fixed;contain:strict;isolation:isolate;overflow:hidden;background:var(--coal);\n display:flex;flex-direction:column;font:normal 14px/1.27 'Liberation Sans',Arial,sans-serif;\n color:var(--ink);text-align:left;letter-spacing:.002em;font-variant-numeric:tabular-nums;user-select:none;\n}\nbody[data-loading] #instrument,body:has(dialog[open]) #instrument{visibility:hidden}\n#instrument button{min-height:var(--tap);line-height:1.1;border-radius:4px;padding:0 7px;gap:5px;\n color:var(--ink);font-weight:500;letter-spacing:0;outline-offset:-2px}\n#instrument button:active:not(:disabled){transform:none}\n#instrument button:focus-visible,#instrument .artKey:focus-visible,#instrument .check:has(:focus-visible),#instrument select:focus-visible{\n outline:2px solid var(--honey);outline-offset:-2px\n}\n#instrument .sheet{\n overflow:auto;flex:auto;min-height:0;scrollbar-width:thin;scrollbar-color:#5a7178 transparent;\n overscroll-behavior:contain;padding:0 var(--side) 8px\n}\n#instrument[data-tool=lab]{--side:3px}\n#instrument[data-tool=lab] .sheet{padding-right:8px}\n#instrument .sheet{scroll-padding-block:10px 42px}\n#instrument .part{display:block;margin:0;min-width:0;padding:0 0 6px}\n#instrument .part+.part{border-top:1px solid var(--seam);padding-top:6px}\n#instrument .partHead,#instrument .reading,#instrument .legend{\n display:flex;align-items:center;justify-content:space-between;gap:6px;min-height:33px\n}\n#instrument .partHead{margin-bottom:2px}\n#instrument .part:first-of-type .partHead{margin-top:6px}\n#instrument[data-tool=lab] .part:first-of-type .partHead{margin-top:0}\n#instrument h3{margin:0;padding:0;color:var(--ink);font-size:17px;letter-spacing:-.012em;line-height:1.22;font-weight:700}\n#instrument .note{font-size:12.5px;color:var(--sub);line-height:1.25;text-align:right}\n#instrument .reading{margin:7px 0 1px;font-size:13px;color:var(--honey)}\n:is(#instrument,#knobs) .symbol,:is(#instrument,#knobs) .legend i{width:16px;display:inline-flex;flex:none;align-items:center;justify-content:center}\n:is(#instrument,#knobs) .symbol svg,:is(#instrument,#knobs) .legend svg{width:100%;height:auto;stroke-width:1.8}\n#instrument .auditions{display:flex;gap:1px}\n#instrument button.textBtn{color:var(--pale);font-size:13.5px;padding:0 6px;gap:3px}\n#instrument button.textBtn .symbol{width:15px}\n#instrument .auditions .current{color:var(--honey)}\n#instrument .auditions .current .symbol{width:15px;color:var(--honey)}\n#instrument .direct{position:relative;cursor:ew-resize;touch-action:none;outline:0;margin:2px 0 0}\n#instrument .paper{overflow:hidden;pointer-events:none;background:#14272e;border-radius:4px}\n#instrument .paper svg{width:100%;height:auto;display:block}\n#instrument .artKey{position:absolute;inset:0;border-radius:4px;outline:none;touch-action:none}\n#instrument .direct.origin{cursor:ns-resize}\n#instrument .direct.locked{cursor:default}\n#instrument .direct[data-drag=spread]{cursor:ew-resize!important}\n#instrument .direct[data-drag=burst_height]{cursor:ns-resize!important}\n#instrument .legend{font-size:12.5px;color:var(--sub);min-height:30px;padding:0 1px 3px}\n#instrument .legend span{display:inline-flex;align-items:center;gap:3px}\n#instrument .legend span:first-child{color:var(--honey)}\n#instrument .legend span i{width:14px}\n#instrument .segments{display:flex;flex:0 0 48%;border-radius:4px;gap:1px;border:1px solid #40545a;overflow:hidden;background:#40545a}\n#instrument .segments button{flex:1;color:var(--sub);font-size:14px;background:#19262d;border-radius:0;padding:0 5px}\n#instrument .segments button[aria-pressed=true]{background:var(--pale);color:var(--pen);font-weight:bold}\n#instrument .segments button[aria-pressed=true]:disabled{opacity:.82}\n#instrument .styleRow{margin:5px 0 3px}\n:is(#instrument,#knobs) .number,:is(#instrument,#knobs) .cast,:is(#instrument,#knobs) .selectRow{display:flex;align-items:center;min-height:var(--fieldH);gap:2px;position:relative}\n:is(#instrument,#knobs) .number{cursor:ew-resize}\n:is(#instrument,#knobs) .grab{display:flex;align-items:center;gap:10px;flex:1;touch-action:pan-y;align-self:stretch}\n:is(#instrument,#knobs) .specimen{height:25px;width:33px;flex:none;display:inline-flex;align-items:center;justify-content:center}\n:is(#instrument,#knobs) .specimen svg{width:100%;height:auto;display:block}\n:is(#instrument,#knobs) .fieldName{line-height:1.12}\n:is(#instrument,#knobs) .number .adjust{display:flex;flex:none;gap:0;align-items:center;justify-content:space-between;border-radius:4px;border:1px solid transparent;background:#142229}\n:is(#instrument,#knobs) .amount{display:flex;align-items:center;justify-content:center;gap:2px;line-height:1;touch-action:none;cursor:ew-resize;min-width:63px;height:var(--tap);color:var(--pale);font-size:14.5px}\n:is(#instrument,#knobs) .amount input{width:4.45ch;line-height:1;height:100%;text-align:right;cursor:ew-resize;outline:none;letter-spacing:.01em;min-width:0;padding:0;touch-action:none}\n:is(#instrument,#knobs) .amount input:focus{cursor:text;user-select:text}\n:is(#instrument,#knobs) .amount input::selection{background:#8bdcbd;color:#102729}\n:is(#instrument,#knobs) .amount .suffix{width:1.4ch;display:block;text-align:left;margin-right:2px}\n:is(#instrument,#knobs) .amount:has(.suffix:empty) input{width:5.65ch;text-align:center}\n:is(#instrument,#knobs) .suffix:empty{display:none}\n:is(#instrument,#knobs) .number .step{font:normal 17px/1 Arial,sans-serif;min-height:var(--tap);width:25px;color:#b1c3c4;padding:0;touch-action:manipulation}\n:is(#instrument,#knobs) .number .step:disabled{opacity:.26}\n:is(#instrument,#knobs) .revert{width:26px;flex:none;color:var(--honey);padding:0}\n:is(#instrument,#knobs) .revert .symbol{width:14px}\n:is(#instrument,#knobs) .revert:disabled{visibility:hidden;pointer-events:none}\n:is(#instrument,#knobs) .number:is(:focus-within,.moving) .adjust{border-color:var(--honey)}\n:is(#instrument,#knobs) .number.changed .amount,:is(#instrument,#knobs) .number.moving .amount{color:var(--honey)}\n:is(#instrument,#knobs) .seed .amount input{width:11ch!important}\n#instrument .cast,#instrument .selectRow{justify-content:space-between;gap:6px}\n#instrument .selectField{position:relative;flex:0 0 53%;min-width:0;display:flex;align-items:center}\n#instrument .selectField select{background:#142229;border:1px solid var(--seam);border-radius:4px;padding:0 23px 0 9px;height:32px;color:var(--ink);width:100%;text-overflow:ellipsis}\n#instrument .selectField .symbol{position:absolute;right:5px;pointer-events:none;color:var(--sub)}\n#instrument .selectRow.changed select{color:var(--honey)}\n#instrument .checks{display:grid;grid-template-columns:1fr 1fr;column-gap:8px}\n#instrument .check{display:flex;gap:8px;align-items:center;min-height:31px;position:relative;cursor:pointer;line-height:1.2;padding-right:1px}\n#instrument .check input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0}\n#instrument .check .symbol{width:16px;height:16px;display:inline-flex;background:#142128;box-shadow:inset 0 0 0 1.35px #839a9e;color:transparent;border-radius:3px}\n#instrument .check input:checked+.symbol{color:#102e27;background:var(--pale);box-shadow:none}\n#instrument .check:has(:disabled){opacity:.7;cursor:default}\n#instrument .check[data-for=reduced_motion]{grid-column:1/-1}\n#instrument .check[data-for=reduced_motion] .symbol{position:relative;width:31px;height:17px;border-radius:18px;background:#40545b;box-shadow:none;color:transparent}\n#instrument .check[data-for=reduced_motion] svg{display:none}\n#instrument .check[data-for=reduced_motion] .symbol:after{content:\"\";position:absolute;left:3px;width:11px;height:11px;border-radius:50%;background:#d3dedd}\n#instrument .check[data-for=reduced_motion] input:checked+.symbol{background:var(--pale)}\n#instrument .check[data-for=reduced_motion] input:checked+.symbol:after{left:17px;background:#17302c}\n#instrument .cueGrid{display:grid;grid-template-columns:1fr 1fr 1fr;gap:3px;margin:3px 0 5px}\n#instrument .cueGrid button,#instrument .shuffle{background:var(--face);border:1px solid #40535a;min-height:33px}\n#instrument .paints{display:flex;gap:8px;margin:2px 0 7px}\n#instrument .color{display:flex;align-items:center;gap:8px;flex:1;cursor:pointer}\n#instrument input[type=color]{width:44px;height:30px;border:none;overflow:hidden;border-radius:4px}\n#instrument input[type=color]::-webkit-color-swatch-wrapper{padding:0}\n#instrument input[type=color]::-webkit-color-swatch{border:1px solid #fffa;border-radius:4px}\n#instrument .shuffle{width:100%;margin:7px auto}\n#instrument .foot{flex:none;display:grid;grid-template-columns:1.5fr 1fr;border-top:1px solid var(--seam);padding:9px var(--side);gap:6px}\n#instrument .foot button{min-height:33px;padding:0 6px}\n#instrument .foot .hold{background:var(--pale);color:var(--pen);font-weight:600;touch-action:none}\n#instrument .foot .quiet{background:var(--face);box-shadow:inset 0 0 0 1px #3e5257}\n#instrument .foot .hold.down{background:var(--honey)}\n#instrument .files{grid-column:1/-1;display:grid;grid-template-columns:1.22fr 1fr 1fr;gap:4px}\n#instrument .files .quiet{font-size:13px;background:none;box-shadow:none;color:var(--sub);min-height:29px}\n#instrument .summary{color:var(--sub);font:13px/1.4 'Liberation Sans',Arial,sans-serif;white-space:pre-wrap;user-select:text}\n#instrument .feedback{position:absolute;bottom:7px;left:7px;right:7px;padding:10px 14px;background:var(--ink);color:#132329;border-radius:4px;pointer-events:none;text-align:center}\n#instrument.pocket{font-size:13.5px;--side:7px;--fieldH:36px}\n#instrument.pocket .legend{font-size:11.5px}\n#instrument.pocket .specimen{width:25px}\n#instrument.pocket .grab{gap:5px}\n#instrument.pocket .number .step{width:22px}\n#instrument.pocket .revert{width:21px}\n#instrument.pocket .foot button{font-size:12.5px}\n#instrument.pocket .files .symbol{display:none}\n#instrument.pocket .note{font-size:12px}\n#instrument.pocket .checks{column-gap:3px}\n#instrument.pocket .check{gap:5px;font-size:13px}\n#instrument.short .foot{padding-block:5px;gap:2px}\n#instrument.short .foot button{min-height:28px}\n@media (hover:hover){\n #instrument button:hover:not(:disabled){color:white;background:#385058}\n #instrument .number:hover .adjust{border-color:#637d80}\n #instrument .number .grab:hover .fieldName{color:var(--pale)}\n #instrument .segments button[aria-pressed=true]:hover,#instrument .foot .hold:hover:not(:disabled){background:#bceacd;color:var(--pen)}\n #instrument .check:hover{color:white}\n #instrument .textBtn:hover:not(:disabled){color:var(--pale)}\n #instrument .direct:not(.locked):hover .paper{filter:brightness(1.07)}\n}\n#instrument.snug[data-tool=motion] {--fieldH:33px;--tap:27px}\n#instrument.snug .part+.part{padding-top:3px}\n#instrument.snug .check{min-height:28px}\n#instrument.snug .partHead{min-height:30px}\n#instrument.snug .foot{gap:3px;padding-block:6px}\n#instrument.snug .part{padding-bottom:4px}\n#instrument.pocket .foot button{white-space:normal}\n#instrument.pocket[data-tool=lab] .foot .symbol{display:none}\n/* Avoid WebGL occlusion punching out the opposite edge on software compositors. */\n#instrument{transform:translateZ(0);will-change:opacity;opacity:.999}\n#instrument[data-tool=lab]{--side:12px}\n#instrument[data-tool=lab] .sheet{padding-right:var(--side)}\n#instrument[data-tool=lab] .part:first-of-type .partHead{margin-top:7px}\n#instrument.mobileSheet{--side:12px}\n#instrument button.lift{display:flex;color:var(--pale);justify-content:space-between;border-radius:0;padding:0 14px;min-height:38px;flex:none;border-bottom:1px solid var(--seam)}\n#instrument.folded .lift .symbol{transform:rotate(180deg)}\n#instrument.peek .foot,#instrument.peek .tuneTop{display:none}\n#instrument.peek .sheet{overflow:hidden}\n#instrument.peek[data-group=Environment] .partHead{display:none}\n#instrument.peek[data-group=Environment] .direct{margin-top:6px}\n#instrument.peek[data-group=Environment] .paper svg{max-height:110px}\n#instrument.peek[data-group=Environment] .part:first-of-type .legend{margin-top:0}\n#instrument.peek .sheet{mask-image:linear-gradient(black calc(100% - 18px),transparent)}\n#instrument.peek .lift{min-height:42px;background:#243840;border:0}\n#instrument .tuneTop{flex:none;margin:0 var(--side);container-type:inline-size}\n#instrument .pinBar{display:flex;align-items:center;padding:7px 0;gap:6px}\n#instrument .pinBar .note{margin-right:auto}\n#instrument .pinBar button{min-height:29px;font-size:13px;color:var(--ink);background:var(--face);border:1px solid #3f545b}\n#instrument .pinBar .textBtn{margin-right:auto;background:none;color:var(--honey);border-color:transparent;padding:0 2px}\n#instrument .pinBar button[aria-pressed=true]{color:var(--honey);border-color:#947849}\n#instrument .sections{width:100%;display:flex;border-bottom:1px solid var(--seam);justify-content:space-between}\n#instrument .sections button{flex:none;position:relative;color:var(--sub);font-size:13px;padding:0 2px 2px;border-radius:0;min-height:34px}\n#instrument .sections button[aria-pressed=true]{color:var(--pale);font-weight:600}\n#instrument .sections button[aria-pressed=true]:after{position:absolute;content:\"\";bottom:-1px;right:2px;left:2px;height:3px;background:currentColor}\n#instrument .sections .shortName{display:none}\n@container (max-width:344px){\n #instrument .sections .wideName{display:none}\n #instrument .sections .shortName{display:inline}\n}\n@container (max-width:310px){\n #instrument .sections button{font-size:12.5px}\n}\n@container (max-width:273px){\n #instrument .sections{display:grid;grid-template-columns:repeat(3,1fr)}\n #instrument .sections button{min-height:28px}\n}\n#instrument .partHead h3{letter-spacing:-.015em}\n#instrument :disabled{cursor:default}\n#instrument.short .part:first-of-type .partHead{margin-top:3px}\n#instrument.short .foot .files .quiet{min-height:29px}\n#instrument.short .foot .files{gap:3px}\n#instrument.short .legend{font-size:12px}\n@media (max-width:420px){\n #neighbors:has(#showTools:not([hidden])){gap:4px}\n #mast #neighbors #showTools{padding-inline:6px}\n #instrument.pocket .legend{font-size:11px}\n}\n#instrument .bench{position:relative;margin:1px 0 4px}\n#instrument .bench .artKey{width:50%;cursor:move}\n#instrument .bench .floorHandle{right:0;left:auto}\n#instrument .bench .artKey:hover{box-shadow:inset 0 0 0 1px #90baac}\n#instrument .pair{display:grid;grid-template-columns:1fr 1fr;column-gap:18px}\n#instrument .pair .number{gap:1px;min-height:33px}\n#instrument .pair .number .step{display:none}\n#instrument .pair .amount{min-width:62px}\n#instrument .pair .number .revert{width:20px}\n#instrument .pair .grab{gap:0}\n#instrument .pair .number:not(.changed) .revert{display:none}\n#instrument .pair .number .amount{padding:0;font-size:14px}\n#instrument .pair .number .adjust{background:#142229}\n#instrument .pair+.number{margin-top:1px}\n#instrument.narrow .pair{column-gap:10px}\n#instrument.narrow .pair .number{font-size:13px}\n#instrument.narrow .pair .number .amount{font-size:13px;min-width:53px}\n#instrument.narrow .pair .revert{width:17px}\n#instrument.narrow .pair .revert .symbol{width:12px}\n#placeOrigin{position:fixed;transform:translate(-50%,-50%);z-index:2;display:grid;place-items:center;width:52px;height:52px;min-height:0;border-radius:50%;background:none;touch-action:none}\n#placeOrigin:hover,#placeOrigin:focus-visible{background:#fab45422;outline:1px solid #ffcf87}\n#placeOrigin:active:not(:disabled){transform:translate(-50%,-50%)}\n#placeOrigin svg{width:52px;height:52px}\nbody[data-loading] #placeOrigin,body:has(dialog[open]) #placeOrigin{visibility:hidden}\n#instrument [data-key=aim][aria-pressed=true]{color:var(--honey)}\n#instrument .foot.canScroll{grid-template-columns:auto auto minmax(64px,auto)}\n#instrument .foot .more{color:var(--pale);padding-inline:3px;font-size:13.5px;gap:2px}\n#instrument .foot .more.up .symbol{transform:rotate(180deg)}\n#instrument .foot .more .symbol{width:15px}\n#instrument .foot.canScroll .quiet{font-size:13px}\n#instrument[data-tool=motion] .foot.canScroll .quiet .symbol{display:none}\n#instrument[data-tool=motion] .foot.canScroll .files .quiet .symbol{display:inline-flex}\n#instrument .foot.canScroll .hold{font-size:13.5px}\n#instrument.narrow .foot.canScroll{gap:3px;grid-template-columns:auto auto auto}\n#instrument.narrow .foot.canScroll .hold .symbol,#instrument.narrow .foot.canScroll .quiet .symbol{display:none}\n#instrument.narrow .foot.canScroll :is(.hold,.quiet,.more){font-size:13px;padding-inline:5px}\n#instrument.short[data-tool=motion] .foot .hold{min-height:32px}\n#instrument.short .foot .more{min-height:33px}\n#instrument.mobileSheet .foot button{min-height:34px}\n#instrument .foot .more span:last-child{text-overflow:ellipsis;overflow:hidden}\n#instrument .soundLine .grab{flex:none;width:59px}\n#instrument .cueTime{margin-left:61px;margin-right:98px;height:22px;display:flex;align-items:center}\n#instrument .timings,#instrument .timeLine{flex:auto;min-width:0;position:relative}\n#instrument .timings span{position:absolute;transform:translate(-50%,-50%);font-size:11.5px;color:var(--sub);white-space:nowrap}\n#instrument .timeLine{height:32px;touch-action:none;cursor:ew-resize;margin-right:6px}\n#instrument .timeLine:before{content:\"\";position:absolute;top:14px;width:100%;height:5px;background:linear-gradient(to right,transparent var(--low),#38535a var(--low) var(--high),transparent var(--high))}\n#instrument .timeLine:after{content:\"\";position:absolute;top:0;bottom:0;left:13.043%;width:1px;background:#738b8f}\n#instrument .timeLine:focus-visible{outline:1px dashed var(--honey)}\n#instrument .cuePin{position:absolute;top:8px;height:16px;width:10px;transform:translateX(-50%);z-index:1;clip-path:polygon(0 0,100% 0,100% 74%,50% 100%,0 74%);background:var(--cueInk)}\n#instrument .timeLine:hover .cuePin{filter:brightness(1.3)}\n#instrument .soundLine .step{display:none}\n#instrument .startStudy{justify-content:flex-start;width:100%;padding:5px 5px 6px 0;gap:12px;white-space:normal;text-align:left;min-height:60px}\n#instrument .startStudy .vignette{width:83px;display:flex;border-radius:3px;background:#122129;flex:none;overflow:hidden}\n#instrument .startStudy .vignette svg{width:100%;height:auto}\n#instrument .startStudy .studyTitle{display:grid;gap:3px;flex:1}\n#instrument .startStudy .studyTitle strong{font-size:14.5px;font-weight:600}\n#instrument .startStudy .studyTitle small{font-size:12.5px;line-height:1.25;color:var(--sub)}\n#instrument .startStudy .symbol{color:var(--pale);width:14px}\n#knobs{--ink:#f1f3e9;--sub:#b8c9c9;--honey:#ffcd85;--pale:#a5dfc2;--seam:#3a4d53;--tap:30px;--fieldH:35px;gap:clamp(10px,1.45vw,22px);grid-template-columns:1fr 1fr minmax(168px,1fr)}\n#knobs .number button{margin:0;min-height:var(--tap);height:var(--tap);width:25px;padding:0;border-radius:3px}\n#knobs .number button:hover:not(:disabled){background:#385058}\n#knobs .number .grab{gap:5px}\n#knobs .number:not(.changed) .revert{display:none}\n#knobs .number .adjust{background:#101b20}\n#knobs .number .amount input{color:inherit;font-size:14px}\n#knobs .number .grab{color:var(--milk)}\n#knobs .number .revert{color:var(--honey)}\n#knobs .number .symbol{display:inline-flex}\n#knobs label select{padding-left:9px}\n#knobs label svg{right:7px}\n#adjust:has(.number){gap:14px}\n@media (min-width:901px) and (max-width:1235px),(max-width:744px){\n #knobs .number .specimen{display:none}\n #knobs .number button{width:21px}\n #knobs .number .step{font-size:15px}\n #knobs .number .amount{min-width:54px}\n}\n@media (max-width:699px){\n #knobs:has(.number){grid-template-columns:1fr 1fr;gap:3px 10px}\n #knobs .number{flex-wrap:wrap;font-size:13px}\n #knobs .number .grab{min-height:24px}\n}\n@media (max-width:1080px) and (min-width:901px),(max-width:442px){\n #knobs:has(.number) .number .step{display:none}\n #knobs:has(.number) .number .adjust{flex-shrink:1}\n}\n@media(max-height:560px) and (min-width:700px){\n #knobs:has(.number){grid-template-columns:1fr 1fr 145px}\n #knobs:has(.number) .number .specimen,#knobs:has(.number) .number .step{display:none}\n}\n#instrument .trailGuide{display:flex;align-items:center;justify-content:space-between;line-height:23px;color:var(--sub);font-size:12.5px}\n#instrument .trailGuide span:nth-child(2){color:var(--honey)}\n#instrument .trail:has(.artKey:is(:focus-visible,:hover)) + .trailGuide span:nth-child(2){color:#fff2c1}\n#instrument .trail[data-drag]+.trailGuide span:nth-child(2){color:var(--pale)}\n#instrument .trailGuide + .styleRow{margin-top:1px}\n#instrument .auditions button.repeat[aria-pressed=true]{color:var(--honey);background:#3a352a;box-shadow:inset 0 0 0 1px #967444}\n#instrument.narrow .auditions button.textBtn{padding:0 4px}\n#instrument.pocket .auditions button:not(.repeat) .symbol{display:none}\n#instrument .ensemble .partHead{margin:0}\n#instrument .directions>.segments{margin-top:6px}\n#instrument .ensemble .between{display:flex;gap:5px;align-items:center;justify-content:space-between}\n#instrument .ensemble .castHelp{margin:4px 0 2px;font-size:13px;line-height:1.22;color:var(--sub)}\n#instrument .performers{display:grid;grid-template-columns:repeat(3,1fr);margin:5px 0 3px;gap:3px}\n#instrument .performer{position:relative;display:flex;flex-direction:column;gap:0;padding:4px 1px 5px;color:var(--ink);background:#122229;font-size:14px}\n#instrument .performer .pose{width:64px;display:block;pointer-events:none}\n#instrument .performer svg{display:block;width:100%;height:auto}\n#instrument .performer .gaitLabel{display:flex;align-items:center;gap:5px;justify-content:center}\n#instrument .performer b{color:var(--gait)}\n#instrument .performer .keyShape{display:block;width:8px;height:7px;background:var(--gait);border-radius:50%}\n#instrument .performer .keyShape[data-role='1']{width:11px;height:4px;border-radius:1px}\n#instrument .performer .keyShape[data-role='2']{width:7px;height:7px;transform:rotate(45deg);border-radius:1px;margin-inline:1px}\n#instrument.pocket .performer .gaitLabel{gap:4px;font-size:13px}\n#instrument .performer:hover,#instrument .performer[aria-pressed=true]{background:#233940;box-shadow:inset 0 -3px var(--gait)}\n#instrument .performer[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--gait)}\n#instrument .casting .textBtn:first-child{padding-left:2px}\n#instrument .casting .textBtn.finish{color:var(--pen);background:var(--pale);font-weight:bold}\n#instrument .casting .textBtn.finish:hover{background:#d1ffea}\n#instrument .casting button:disabled{opacity:.46}\n#instrument.short .performer .pose{width:47px}\n#instrument.short .ensemble .castHelp{font-size:12px}\n#castPlane{cursor:crosshair;z-index:2;position:fixed;touch-action:none;overflow:hidden;user-select:none;isolation:isolate;outline:none}\nbody[data-loading] #castPlane,body:has(dialog[open]) #castPlane{visibility:hidden}\n#castPlane button.target{\n position:absolute;width:var(--dia);height:var(--dia);min-width:0;min-height:0;padding:0;display:block;transform:translate(-50%,-50%);appearance:none;\n border:0;background:none;border-radius:50%;outline:none;box-shadow:none;pointer-events:none\n}\n#castPlane .target::after{\n content:'';background:var(--assigned);position:absolute;left:50%;bottom:-1px;transform:translateX(-50%);width:8px;height:6px;\n border-radius:50%;box-shadow:0 0 0 1.4px #14222b,0 2px 2px #10131a69\n}\n#castPlane .target[data-role='1']:not(.pending)::after,#castPlane[data-brush='1'] .target.pending::after{width:11px;height:4px;border-radius:1px}\n#castPlane .target[data-role='2']:not(.pending)::after,#castPlane[data-brush='2'] .target.pending::after{width:6px;height:6px;border-radius:1px;transform:translateX(-50%) rotate(45deg)}\n#castPlane button.target:is(.aimed,.pending,:focus-visible){z-index:1;box-shadow:0 0 0 1px #101b22,0 0 0 3px var(--brush),0 0 0 4px #101b22}\n#castPlane button.target.pending{background:#ffffff47}\n#castPlane .target.pending::after{background:var(--brush)}\n#castPlane.mini .target::after{scale:.66;transform-origin:left bottom;bottom:-2px}\n#castPlane.mini .target:is(:focus-visible,.aimed,.pending)::after{scale:.9}\n";
document.head.append(theme);
document.body.classList.add("native");
document.body.insertAdjacentHTML("afterbegin","<svg aria-hidden=\"true\" width=\"0\" height=\"0\" style=\"position:absolute;overflow:hidden\">\n <symbol id=\"fold\" viewBox=\"0 0 24 24\"><path d=\"M5 8.5 12 15.5 19 8.5\"/></symbol>\n <symbol id=\"back\" viewBox=\"0 0 24 24\"><path d=\"M16 4 8 12 16 20\"/></symbol>\n <symbol id=\"aim\" viewBox=\"0 0 24 24\"><path d=\"M12 1v6m0 10v6M1 12h6m10 0h6\"/><circle cx=\"12\" cy=\"12\" r=\"8.1\"/></symbol>\n <symbol id=\"extend\" viewBox=\"0 0 24 24\"><path d=\"M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6\"/></symbol>\n <symbol id=\"twins\" viewBox=\"0 0 24 24\"><path d=\"M2 4h20v16H2ZM12 4v16\"/></symbol>\n <symbol id=\"go\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" stroke=\"none\" d=\"M5 2 22 12 5 22Z\"/></symbol>\n <symbol id=\"stop\" viewBox=\"0 0 24 24\"><path fill=\"currentColor\" stroke=\"none\" d=\"M5 3h5v18H5ZM14 3h5v18h-5Z\"/></symbol>\n <symbol id=\"prev\" viewBox=\"0 0 24 24\"><path d=\"M4 4v16m15 0V4L7 12Z\"/></symbol>\n <symbol id=\"again\" viewBox=\"0 0 24 24\"><path d=\"M3 3v7h7M3 10a9 9 0 1 1 1 7\"/></symbol>\n <symbol id=\"cross\" viewBox=\"0 0 24 24\"><path d=\"M5 5 19 19M5 19 19 5\"/></symbol>\n <symbol id=\"burst\" viewBox=\"0 0 24 24\"><path stroke=\"none\" fill=\"currentColor\" d=\"m12 0 1.8 8 6.7-4.5-4.4 6.7L24 12l-7.9 1.8 4.4 6.7-6.7-4.4L12 24l-1.8-7.9-6.7 4.4 4.4-6.7L0 12l7.9-1.8-4.4-6.7L10.2 8Z\"/></symbol>\n</svg>\n<div id=\"mast\" aria-label=\"GameDev\">\n <button id=\"homeMenu\" title=\"Return to the signpost\" aria-label=\"Demos\"><svg viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M13 3v18M5 21h15M2 5h17l3 3-3 3H2zM21 13H5l-3 3 3 3h16z\" fill=\"var(--page)\"/></svg><b>Demos</b></button>\n <nav id=\"labTabs\" aria-label=\"Experiments\"></nav>\n <label id=\"choose\"><span id=\"here\"></span><svg><use href=\"#fold\"/></svg><select id=\"modePicker\" aria-label=\"Choose experiment\"></select></label>\n <div id=\"neighbors\">\n   <button id=\"relief\" hidden title=\"Compare relief and watersheds\">Relief</button>\n   <button id=\"otherLab\" class=\"accent\" hidden></button>\n   <button id=\"origin\" hidden><svg><use href=\"#back\"/></svg><span>Back to Lab</span></button>\n   <button id=\"districtView\" hidden title=\"Open the baked street plan in ButterGL\">3D map</button>\n   <button id=\"streetView\" hidden title=\"Keep this view for a before and after comparison\">Keep view</button>\n   <button id=\"quayStart\" class=\"accent\" hidden>Place Quay house</button>\n   <div id=\"frontage\" hidden><button id=\"fewer\" aria-label=\"Remove one bay\">−</button><span></span><button id=\"more\" aria-label=\"Add one bay\">+</button></div>\n </div>\n <button id=\"directions\" title=\"Controls and guide\" aria-label=\"Controls and guide\"><svg viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M9 9a3 3 0 1 1 4.7 2.5c-1.5.9-1.7 1.3-1.7 2M12 16.4v.4\"/></svg><span>Controls</span></button>\n <button id=\"less\" title=\"Hide navigation (H)\" aria-label=\"Hide navigation\"><svg viewBox=\"0 0 24 24\"><path d=\"M3 10V4h6M3 4l7 7M15 4h6v6M21 4l-7 7M3 14v6h6M3 20l7-7M15 20h6v-6M21 20l-7-7\"/></svg></button>\n</div>\n<button id=\"moreNav\" aria-label=\"Show navigation\" title=\"Show navigation (H)\" hidden><svg><use href=\"#fold\"/></svg> Demos</button>\n<div id=\"watch\" role=\"status\" hidden></div>\n<dialog id=\"frontDoor\" aria-label=\"Demos\">\n <div class=\"returnLine\"><button class=\"return\" aria-label=\"Resume experiment\"><svg><use href=\"#back\"/></svg> <b id=\"toName\"></b></button></div>\n <iframe title=\"Physical signpost\" id=\"mapSign\"></iframe>\n</dialog>\n<dialog id=\"notes\" aria-labelledby=\"noteTitle\">\n <div><h2 id=\"noteTitle\"></h2><button class=\"return\" aria-label=\"Close controls\"><svg><use href=\"#cross\"/></svg></button></div>\n <div id=\"info\"></div>\n <footer><a href=\"help.html\" target=\"_blank\" rel=\"noopener\">Guide &amp; links</a><a href=\"credits.html\" target=\"_blank\" rel=\"noopener\">Credits</a></footer>\n</dialog>\n<dialog id=\"reference\" aria-label=\"Planet reference\">\n <div class=\"returnLine\"><button class=\"return\"><svg><use href=\"#back\"/></svg>Planet Explorer</button><span>Relief &amp; watershed</span></div>\n <iframe title=\"Reference relief and watershed\" id=\"river\"></iframe>\n</dialog>\n<dialog id=\"jsonExchange\" aria-labelledby=\"transferTitle\">\n <header><h2 id=\"transferTitle\">Effect settings</h2><button class=\"return\" aria-label=\"Close\"><svg><use href=\"#cross\"/></svg></button></header>\n <p id=\"transferStatus\" aria-live=\"polite\"></p>\n <textarea id=\"recipeText\" aria-label=\"Effect JSON\" maxlength=\"8193\" spellcheck=\"false\"></textarea>\n <input id=\"presetOpen\" type=\"file\" accept=\".json,application/json\" hidden>\n <footer>\n  <button id=\"transferFile\">Open file…</button>\n  <button id=\"transferGo\">Apply preset</button>\n </footer>\n</dialog>\n<dialog id=\"comparison\" aria-label=\"Compare views in Living World\">\n <div class=\"returnLine\">\n  <button class=\"return\"><svg><use href=\"#back\"/></svg>Living World</button>\n  <button id=\"discardStreet\">Clear saved view</button>\n </div>\n <div id=\"views\">\n  <canvas id=\"afterView\" width=\"1\" height=\"1\"></canvas>\n  <canvas id=\"beforeView\" width=\"1\" height=\"1\"></canvas>\n  <span id=\"then\">Before</span>\n  <span id=\"now\">Now</span>\n  <div id=\"handle\" aria-hidden=\"true\"><svg viewBox=\"0 0 24 24\"><path d=\"M8 7l-5 5 5 5M16 7l5 5-5 5\"/></svg></div>\n  <input id=\"boundary\" type=\"range\" min=\"0\" max=\"100\" value=\"50\" aria-label=\"Reveal the saved view\">\n </div>\n</dialog>\n\n<header id=\"head\"><nav aria-label=\"Comparison\">\n  <button id=\"copy\" title=\"Keep both settings identical, then change one blast\">Match objects</button>\n  <button id=\"fieldTest\" aria-expanded=\"false\">Test in Living World</button><button id=\"angles\" aria-expanded=\"false\">Camera<svg><use href=\"#fold\"/></svg></button>\n  <button id=\"file\" aria-expanded=\"false\">Presets<svg><use href=\"#fold\"/></svg></button>\n  <button id=\"help\" aria-label=\"Controls\" title=\"Controls\">?</button>\n </nav>\n</header>\n<header id=\"editHead\" hidden><button id=\"backBench\"><svg><use href=\"#back\"/></svg>Cancel</button><b id=\"editTitle\"></b><button id=\"apply\">Apply to comparison</button></header>\n<main>\n <div id=\"scene\">\n  <div id=\"sceneSurface\"></div>\n  <div id=\"aiming\"></div>\n  <div id=\"hint\" hidden></div>\n </div>\n <section id=\"bays\" aria-label=\"Objects\"></section>\n <section id=\"deck\" aria-label=\"Shared playback\">\n  <div id=\"film\">\n   <div id=\"scale\" aria-hidden=\"true\"><div id=\"ruler\"></div><div id=\"units\"></div></div>\n   <input type=\"range\" aria-label=\"Frame\" id=\"scrub\" min=\"0\" max=\"360\" step=\"1\" value=\"26\">\n   <div id=\"pointer\"></div>\n  </div>\n  <form id=\"adjust\" aria-label=\"Tune blast\" hidden>\n   <button id=\"quickFire\" type=\"button\"><svg><use href=\"#burst\"/></svg><b>Fire both</b></button>\n   <div id=\"knobs\"></div>\n   <button id=\"editor\" type=\"button\">Open in Lab editor</button>\n   <button id=\"finish\" type=\"button\">Done</button>\n  </form>\n  <div id=\"transport\">\n   <button id=\"fire\" title=\"Start again from the intact objects\"><svg><use href=\"#burst\"/></svg><b>Fire both</b></button>\n   <div id=\"frames\">\n    <button id=\"rewind\" title=\"Return to start (Home)\" aria-label=\"Return to start\"><svg><use href=\"#again\"/></svg></button>\n    <button id=\"before\" title=\"Previous frame (←)\" aria-label=\"Previous frame\"><svg><use href=\"#prev\"/></svg></button>\n    <button id=\"play\" title=\"Play or pause (Space)\"><svg><use href=\"#go\"/></svg><b>Play</b></button>\n    <button id=\"after\" title=\"Next frame (→)\" aria-label=\"Next frame\"><svg style=\"transform:scaleX(-1)\"><use href=\"#prev\"/></svg></button>\n   </div>\n   <label id=\"rate\"><select id=\"speed\" aria-label=\"Speed\"><option value=\".1\">0.1×</option><option value=\".25\" selected>0.25×</option><option value=\".5\">0.5×</option><option value=\"1\">1×</option><option value=\"2\">2×</option></select><svg><use href=\"#fold\"/></svg></label>\n   <div id=\"clock\"><label>Frame <input id=\"number\" type=\"text\" inputmode=\"numeric\" aria-label=\"Go to frame\" value=\"26\" size=\"3\" maxlength=\"3\"></label><output id=\"elapsed\">0.43 s</output></div>\n   <button class=\"plain\" id=\"contact\" title=\"Jump to the instant of contact\">First contact</button>\n  </div>\n </section>\n</main>\n<div id=\"flyout\" hidden></div>\n<output id=\"notice\" role=\"status\" hidden></output>\n<input type=\"file\" id=\"infile\" accept=\".json,application/json\" hidden>\n<div id=\"loading\" role=\"status\">\n <div>\n  <strong>GameDev</strong>\n  <progress id=\"openingProgress\" aria-label=\"Opening scene\"></progress>\n  <p id=\"wait\">Preparing the view…</p>\n  <span id=\"recovery\" hidden><a href=\"index.html\">Return to demos</a> · <a href=\"help.html\">Help</a></span>\n </div>\n</div>\n");
document.getElementById("sceneSurface").replaceWith(document.getElementById("canvas"));
(()=>{
'use strict';
const by=id=>document.getElementById(id);
const body=document.body,canvas=by('canvas'),scene=by('scene');
const published=location.pathname.endsWith('/app.html');
let openGuide=!published&&location.hash==='#guide';
const home=published?'index.html':'signpost.html';
if(!published){
 by('notes').querySelector('footer').remove();
 by('recovery').querySelector('a').href=home;
 by('recovery').querySelector('a:last-child').hidden=true;
}
const names={world:'Living World',planet:'Planet Explorer',explosions:'Explosion Lab',entities:'Motion Studies',workbench:'Workbench'};
const emitted=new Set(Object.keys(names));
const work=['quay','runSite','runLong','workshop','workshopLong','workshopSite'];
const resolve=id=>id==='exploreLab'||id==='tuneLab'?'explosions':work.includes(id)?'workbench':id==='position'||/^over(1[1-9]|2[0-7])$/.test(id)||id==='savedEffects'?'compare':id;
const canonical=k=>k==='compare'?'explosions':k;
const label=k=>k==='compare'?'Blast comparison':names[k]||'GameDev';
const page=()=>location.hash.slice(1)||new URLSearchParams(location.search).get('mode')||'world';
const valid=k=>emitted.has(resolve(k))||resolve(k)==='compare';
let start=valid(page())?page():'world',active='',desired=start,held=false,final=false,ready=false,pending=true,returnTo='',previous='',hidden=false,ghost=false,form=null,selected,blink;
let task='',pop=null,timer,dirty=false,sourceSetup=null,firstView=false,copyingView=false,streetReady=false;
const engineID=key=>resolve(key)==='compare'?'compare':key;
function stateURL(key,replace){
 if(key===page()&&location.hash)return;
 try{history[replace?'replaceState':'pushState'](null,'','#'+key)}
 catch{location.hash=key}
}
function tell(msg){
 clearTimeout(timer);by('watch').textContent=msg;by('watch').hidden=false;
 timer=setTimeout(()=>by('watch').hidden=true,4400)
}
function error(msg){
 if(final)return;
 final=true;
 const status=by('loading');
 status.hidden=false;
 status.querySelector('strong').textContent='Could not open '+label(resolve(desired));
 by('wait').textContent=msg;by('openingProgress').hidden=true;by('recovery').hidden=false;
 body.dataset.problem=msg;
}
function startLoading(k){
 if(final)return;
 pending=true;
 const key=resolve(k);
 by('loading').hidden=false;by('loading').querySelector('strong').textContent=label(key);
 by('wait').textContent='Opening the scene…';
 if(ready)by('openingProgress').removeAttribute('value');
 by('recovery').hidden=true;
 body.dataset.loading=key;
 clearTimeout(blink);
 blink=setTimeout(()=>{if(!final&&!by('loading').hidden)by('wait').textContent='Preparing the 3D view…'},4800);
}
function updateControls(){
 const k=resolve(desired),lab=k==='compare'||k==='explosions',small=innerWidth<=550;
 for(const btn of by('labTabs').children){
   if(btn.dataset.key===canonical(k))btn.setAttribute('aria-current','page');else btn.removeAttribute('aria-current');
 }
 by('modePicker').value=canonical(k);
 by('here').textContent=names[canonical(k)];
 by('relief').hidden=k!=='planet';
 by('otherLab').hidden=!lab;
 by('otherLab').textContent=k==='compare'?(small?'Full Lab':'Open full Lab'):(small?'Compare':'Compare blasts');
 by('otherLab').title=k==='compare'?'Run, Explore, Tune and Graphics':'View two independent experiments on the same frame';
 by('origin').hidden=!(k==='world'&&returnTo);
 by('origin').querySelector('span').textContent=returnTo==='planet'?'Planet':returnTo==='compare'?'Comparison':'Lab';
 by('districtView').hidden=k!=='world'||!streetReady||ghost||small;
 by('streetView').hidden=k!=='world'||!streetReady||ghost;
 by('streetView').disabled=copyingView;
 by('streetView').textContent=copyingView?'Capturing…':firstView?'Compare':small?'Keep':'Keep view';
 by('streetView').title=firstView?'Compare the saved view with the current scene':'Keep this camera view for a before and after comparison';
 by('quayStart').hidden=k!=='workbench'||!form?.empty||!!form?.building;
 by('quayStart').textContent=small?'Quay house':'Place Quay house';
 by('frontage').hidden=k!=='workbench'||!form?.house||!!form?.live||!!form?.building;
 if(form?.house){
  const span=by('frontage').querySelector('span');
  span.textContent=Number(form.width).toFixed(2)+' m';
  span.title='Frontage. One bay is '+Number(form.step).toFixed(2)+' m';
  by('fewer').disabled=form.width-form.step<3.9;
  by('more').disabled=form.width+form.step>60;
 }
 by('mast').hidden=hidden||ghost;by('moreNav').hidden=!hidden||ghost;
 body.dataset.view=k;
 document.title=label(k)+' · GameDev';
}
function layout(){
 if(!active&&!desired)return;
 updateControls();
 const k=resolve(desired);
 const bench=k==='compare';
 body.classList.toggle('native',!bench);
 const embedded=bench&&body.classList.contains('editing');
 if(bench&&!embedded){
  if(window.ExplosionRange)window.ExplosionRange.present();
  return;
 }
 const {width:w,height:h}=scene.getBoundingClientRect();
 if(!w||!h)return;
 const board=embedded?'explosions':k;
 const floors={planet:[470,542],entities:[438,652],workbench:[1004,642],explosions:[466,480],world:[365,310]};
 const need=floors[board]||[380,320];
 const factor=Math.max(1,need[0]/w,need[1]/h);
 const width=Math.max(2,Math.round(w*factor)),height=Math.max(2,Math.round(h*factor));
 if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
 canvas.tabIndex=0;
 canvas.setAttribute('aria-label',label(k)+' · Interactive view');
}
const route=(key,{remember=true,boot=false}={})=>{
 if(!valid(key))return;
 const k=resolve(key);
 if(held)release(false);
 if(remember)stateURL(key,false);
 ghost=false;hidden=false;
 if(!boot&&k===active&&!pending&&!work.includes(key)){
   desired=key;
   if(k==='compare')window.ExplosionRange.choose(key);
   task=['exploreLab','tuneLab'].includes(key)?key:'resume';layout();return
 }
 previous=active;
 if(active==='compare'&&k!=='compare')window.ExplosionRange.suspend();
 desired=key;
 if(!boot&&k==='compare'&&active==='compare')window.ExplosionRange.choose(key);
 if(active!==k)startLoading(key);
 layout();
 if(!boot)task=engineID(key);
};
function command(k){
 if(held||pending||active!=='workbench')return;
 task=k
}
function done(k){
 if(k!==resolve(desired)||final)return;
 pending=false;ready=true;clearTimeout(blink);
 body.dataset.scene=k;delete body.dataset.loading;
 by('loading').hidden=true;
 updateControls();
 if(openGuide){openGuide=false;guide()}
 if(!held&&(k!=='compare'||body.classList.contains('editing')))canvas.focus({preventScroll:true});
}
function modal(id){
 if(held||pending||final)return;
 held=true;selected=document.activeElement;
 if(active==='compare')window.ExplosionRange.suspend();
 task='hold';
 pop=by(id);pop.showModal();
 pop.querySelector('.return').focus({preventScroll:true});
}
function release(resume=true){
 if(!held)return;
 held=false;
 if(pop===by('reference'))by('river').src='about:blank';
 if(pop===by('comparison'))by('afterView').width=1;
 pop?.close();pop=null;
 if(resume){
  task='resume';
  if(active==='compare')window.ExplosionRange.present();
  (selected?.isConnected?selected:canvas).focus({preventScroll:true});
 }
}
function signpost(){
 if(pending||final){location.href=home;return}
 if(!by('mapSign').hasAttribute('src'))by('mapSign').src=home+'?inside=1';
 by('toName').textContent='Resume '+label(active);
 modal('frontDoor')
}
function guide(){
 if(!active||pending){
  if(published)window.open('help.html','_blank','noopener');
  else openGuide=true;
  return
 }
 const k=active==='compare'&&body.classList.contains('editing')?'explosions':active;
 const [copy,rows]=GameDirections[k];
 by('noteTitle').textContent=label(k);
 const info=by('info');
 info.replaceChildren();
 const intro=document.createElement('p');intro.textContent=copy;info.append(intro);
 const dl=document.createElement('dl');
 for(let [a,b] of rows){
   const entry=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
   dt.textContent=a;dd.textContent=b;entry.append(dt,dd);dl.append(entry);
 }
 info.append(dl);
 const nav=document.createElement('p');
 nav.textContent='Choose another experiment to put this one on hold. Return here to continue. H hides the navigation bar.';
 info.append(nav);
 modal('notes');
}
function toggle(){
 if(held||pending||final)return;
 hidden=!hidden;layout();
 if(!hidden)by('moreNav').blur();
 if(active!=='compare')canvas.focus({preventScroll:true});
}
for(let [k,title] of Object.entries(names)){
 let b=document.createElement('button');b.textContent=title;b.dataset.key=k;b.onclick=()=>route(k);by('labTabs').append(b);
 by('modePicker').add(new Option(title,k));
}
by('modePicker').onchange=e=>route(e.currentTarget.value);
by('homeMenu').onclick=signpost;
by('relief').onclick=()=>{if(!held&&!pending&&active==='planet')task='relief'};
by('directions').onclick=guide;
by('less').onclick=toggle;by('moreNav').onclick=toggle;
by('districtView').onclick=()=>{
 if(held||pending||copyingView||active!=='world'||!streetReady)return;
 window.open('district.html?home='+(published?'public':'studio'),'_blank','noopener');
};
by('streetView').onclick=()=>{
 if(pending||held||copyingView||!streetReady||active!=='world')return;
 copyingView=true;task=firstView?'after':'before';updateControls()
};
by('boundary').oninput=e=>by('views').style.setProperty('--cut',e.currentTarget.value+'%');
by('discardStreet').onclick=()=>{
 firstView=false;by('beforeView').width=1;
 release();updateControls();tell('Saved view cleared.')
};
function frame(after,automatic){
 const stage=by(after?'afterView':'beforeView');
 copyingView=false;
 if(resolve(desired)!=='world'||held){updateControls();return false}
 const ctx=stage.getContext('2d',{alpha:false});
 try{
  stage.width=canvas.width;stage.height=canvas.height;
  ctx.drawImage(canvas,0,0);
  // A fresh crater may fill the centre with black. Check the surrounding scene too.
  const hasLight=[[.5,.45],[.24,.18],[.72,.3],[.1,.8],[.85,.86]].some(([x,y])=>{
   const c=ctx.getImageData(Math.floor(stage.width*x),Math.floor(stage.height*y),1,1).data;
   return c[0]+c[1]+c[2]>=3
  });
  if(!hasLight)throw Error('The frame is empty.');
  if(after){
   by('boundary').value='50';by('views').style.setProperty('--cut','50%');
   modal('comparison');by('boundary').focus()
  }else{
   firstView=true;
   if(!automatic)tell('View saved. Make a change, then choose Compare.')
  }
  updateControls();return true
 }catch(e){
  if(!automatic)tell('The image is still loading. Try keeping the view again.');
  if(!after)firstView=false;
  updateControls();return false
 }
}
by('origin').onclick=()=>route(returnTo);
by('otherLab').onclick=()=>route(active==='compare'?'explosions':'compare');
by('quayStart').onclick=()=>command('quay');
by('more').onclick=()=>command('more');
by('fewer').onclick=()=>command('fewer');
for(const d of document.querySelectorAll('dialog')){
 d.querySelector('.return').onclick=()=>release();
 d.oncancel=e=>{e.preventDefault();release()};
 d.addEventListener('click',e=>{
  if(e.target===d&&d===by('notes')){
    const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)release();
  }
 });
}
addEventListener('message',e=>{
 if(e.origin!==location.origin)return;
 if(e.source===by('river').contentWindow&&pop===by('reference')&&e.data==='back')release();
 if(e.source!==by('mapSign').contentWindow||pop!==by('frontDoor')||!e.data)return;
 const name=e.data.study;
 if(typeof name==='string'&&valid(name))route(name);
 else if(name==='return')release();
 else if(name==='guide'){
  if(published)window.open('help.html','_blank','noopener');
  else {release();guide()}
 }
});
addEventListener('resize',layout);
addEventListener('hashchange',()=>{const k=page();if(valid(k)&&desired!==k)route(k,{remember:false})});
addEventListener('beforeunload',e=>{
 if(!dirty&&studioWrites.state!=='saving')return;
 e.preventDefault();e.returnValue='';
});
addEventListener('keydown',e=>{
 if(held||e.altKey||e.metaKey||e.ctrlKey||e.target.matches('select,input,textarea'))return;
 if(e.key==='?'&&e.target!==canvas){e.preventDefault();guide()}
 else if(!e.repeat&&!e.shiftKey&&e.key.toLowerCase()==='h'&&(e.target!==canvas||active==='world'||active==='planet'||active==='compare'&&!body.classList.contains('editing'))){
   e.preventDefault();e.stopImmediatePropagation();toggle()
 }
},true);
window.GameDevSuite={
 boot:()=>engineID(desired),
 sample(s){sourceSetup=s?JSON.parse(s):null},
 labSetting:()=>sourceSetup,
 read(){let s=task;task='';return s},
 mounted(k){
  const changed=resolve(desired)!==k;
  if(changed){
   if(active==='compare')window.ExplosionRange.suspend();
   desired=k;stateURL(k,false);startLoading(k)
  }
  active=k;ghost=false;ready=true;copyingView=false;body.dataset.mounted=k;
  if(k!=='world')returnTo='';
  layout();
 },
 shown(k){
  if(k==='compare'&&!body.classList.contains('editing')&&!window.ExplosionRange.valid())return;
  if(k==='workbench'&&form?.building)return;
  done(k)
 },
 toggle,
 transferring(from){
  returnTo=from;ghost=false;hidden=false;
  if(active==='compare')window.ExplosionRange.suspend();
  desired='world';stateURL('world',false);startLoading('world');layout()
 },
 editing(serial){
  form=JSON.parse(serial);
  dirty=form.dirty;updateControls();
  if(form.building){by('quayStart').hidden=true}
  else if(pending&&active==='workbench'&&work.includes(desired))done('workbench');
 },
 frame,
 hasView(){return firstView},
 world(serial){
  const [loaded,clean,cam,n]=JSON.parse(serial);
  if(active!=='world')return;
  body.dataset.world=String(loaded);body.dataset.camera=['overview','rover','drone','street'][cam];body.dataset.craters=n;
  if(ghost!==clean||streetReady!==loaded){ghost=clean;streetReady=loaded;layout()}
 },
 relief(seed){
  if(!/^\d+$/.test(seed)||held)return;
  by('river').src='planet-reference.html#'+seed;modal('reference');
 },
 compareShown(){
  if(active==='compare'&&resolve(desired)==='compare'&&pending){
   done('compare');
   if(desired==='savedEffects')window.ExplosionRange.choose(desired)
  }
 },
 size:layout,
 route,dialog:modal,closeDialog:release,
 usingCompare:()=>resolve(desired)==='compare',
 rangeKeys:()=>active==='compare'&&!held&&!pending,
 scene:()=>desired,problem:error,notify:tell
};
route(start,{boot:true,remember:false});
})();

(()=>{
'use strict';
// Wire both native Labs to real browser files. A recipe is always checked by
// the receiving Lab. Its own size limit applies before reading a local file.
const by=id=>document.getElementById(id),dialog=by('jsonExchange'),area=by('recipeText');
const chooser=by('presetOpen'),info=by('transferStatus'),go=by('transferGo'),io=by('transferFile');
const listeners=new Map(),slot=()=>GameDevSuite.usingCompare()?'compare':'explosions';
const key='gamedev.explosions.presets.v1';
let receive,copying=false;
function open(data,asFile=false){
 receive=listeners.get(slot());
 copying=typeof data==='string';
 by('transferTitle').textContent=copying?'Copy effect settings':'Load effect settings';
 info.textContent=copying?'Copy this recipe or keep it as a JSON file.':'Paste an Explosion Lab recipe or choose a JSON file.';
 area.value=data||'';area.readOnly=copying;
 go.textContent=copying?'Copy JSON':'Apply preset';
 io.textContent=copying?'Save file…':'Open file…';
 chooser.value='';
 GameDevSuite.dialog('jsonExchange');
 if(!dialog.open)return;
 if(asFile)io.focus();else{area.focus();area.select()}
}
function close(){if(dialog.open)GameDevSuite.closeDialog()}
function feedback(msg){info.textContent=msg}
function send(){
 const text=area.value;
 if(!text.trim())return feedback('Paste a recipe or choose a file to load.');
 if(new TextEncoder().encode(text).length>8192)return feedback('Choose an Explosion Lab preset of at most 8 KB.');
 try{receive('import',text)}catch{feedback('Return to the Lab and open the editor again.')}
}
go.onclick=async()=>{
 if(!copying){send();return}
 try{await navigator.clipboard.writeText(area.value);close();GameDevSuite.notify('Recipe copied.')}
 catch{area.focus();area.select();feedback('Use the copy shortcut for the selected text or save a file.')}
};
io.onclick=()=>{
 if(!copying){chooser.value='';chooser.click();return}
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([area.value],{type:'application/json'}));
 link.download='explosion-preset.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),2000)
};
chooser.onchange=async()=>{
 const f=chooser.files[0];if(!f)return;
 if(f.size>8192)return feedback('Choose a preset of at most 8 KB.');
 try{
  const text=await f.text();
  if(!dialog.open||copying)return;
  area.value=text;feedback(f.name+' is ready. Apply the preset to change the Lab.');go.focus()
 }catch{feedback('The file could not be read. Please choose another one.')}
};
window.ExplosionExchange={
 setWarming(warming,seconds){
  document.body.dataset.warming=warming?'true':'false';
  if(seconds>0)document.body.dataset.warmed=String(seconds)
 },
 listen(f){listeners.set(slot(),f)},
 copy(data){open(data)},
 paste(){open()},
 pick(){open(undefined,true)},
 close,error:feedback,
 readPresets(){
  try{
   const data=localStorage.getItem(key)||'{}';
   const value=JSON.parse(data);
   if(value&&typeof value==='object'&&!Array.isArray(value))return data
  }catch{}
  return '{}'
 },
 writePresets(data){try{localStorage.setItem(key,data);return localStorage.getItem(key)===data}catch{return false}},
 setPresetLibrary(state,count){document.body.dataset.library=state;document.body.dataset.presets=String(count)}
};
})();

(()=>{
'use strict';
const surface=document.createElement('aside');
surface.id='instrument';
surface.hidden=true;
document.body.append(surface);
const canvas=document.getElementById('canvas');
let model,geometry,compact=false,shielded=false,signature='',actions=[],bindings=[],state={},driving=null,scrollWatch=null,recent=null,toastTimer;
const cap=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),norm=(x,a,b)=>(x-a)/(b-a);
const field=k=>model.fields[k],value=k=>field(k)?.v;
const val=(k,v=0)=>Number(value(k)??v);
const pct=new Set(['roughness','opacity','bounce']);
const units=k=>['burst_height','burst_offset'].includes(k)?'m':pct.has(k)?'%':field(k).label.endsWith(' (s)')?'s':['seed','burst_height','wind','burst_offset','smoke_drift'].includes(k)?'':'×';
const clean=k=>({timing:'Stride rate',light:'Light intensity',framing:'Camera distance',roughness:'Roughness',burst_offset:'Left / right',response:'Response',size:'Scale',spin:'Spin',speed:'Ejection speed',friction:'Surface friction',information:'Essential info',materials:'Material response',audio:'Audio cues',vfx:'Visual effects',study:'Start with',fireball_shape:'Fireball shape',ring_style:'Shockwave',fracture_material:'Material',interpolation:'Atlas sampling',light_setup:'Lighting',contents:'Contents'})[k]||field(k).label.replace(' (s)','');
const tooltip=k=>field(k).hint||field(k).label;
function el(type,css,parent,label){
 const item=document.createElement(type);
 if(css)item.className=css;
 if(parent)parent.append(item);
 if(label!=null)item.textContent=label;
 return item
}
function button(parent,cls,title,click,name){
 const b=el('button',cls,parent,title);
 b.type='button';
 if(name){b.setAttribute('aria-label',name);b.title=name}
 if(click)b.addEventListener('click',click);
 return b
}
function draw(node,content){node.innerHTML=content;return node}
const icon=d=>`<svg aria-hidden="true" viewBox="0 0 24 24">${d}</svg>`;
const signs={
 undo:'<path d="M8 4 3 9l5 5M4 9h10a6 6 0 1 1 0 12H9"/>',
 loop:'<path d="M17 3l4 4-4 4M21 7H8a5 5 0 0 0-5 5m4 9-4-4 4-4M3 17h13a5 5 0 0 0 5-5"/>',
 replay:'<path d="M5 6V2M5 6h5M5 6A9 9 0 1 1 3 13"/><path fill="currentColor" d="m10 9 5 3-5 3Z"/>',
 play:'<path d="m7 4 12 8-12 8Z" fill="currentColor" stroke="none"/>',
 tick:'<path d="m5 12 5 5L20 6" stroke-width="2.6"/>',
 roll:'<rect x="3.5" y="3.5" width="17" height="17" rx="4" transform="rotate(-14 12 12)"/><path stroke-width="2.9" d="M8 9.5h.1M12 12h.1M16 14.5h.1M10 16h.1M14.5 8h.1"/>',
 arrow:'<path d="m6 9 6 6 6-6"/>',
 compare:'<path d="M9 5H3v14h6m6-14h6v14h-6M12 2v20"/>',
 save:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4"/>',
 load:'<path d="M3 18 6 9h16l-3 10H3V5h6l2 2h8v2"/>',
 inspect:'<circle cx="10" cy="10" r="6.8"/><path d="m15 15 6 6"/>',
 edit:'<path d="M4 20h4L20 8l-4-4L4 16Z"/>'
};
function inline(parent,name){return draw(el('span','symbol',parent),icon(signs[name]))}
function command(parent,css,title,sign,act,name){
 const b=button(parent,css,'',act,name);
 if(sign)inline(b,sign);
 if(title)el('span','',b,title);
 return b
}
function notice(line){
 const msg=surface.querySelector('.feedback');
 if(!msg)return;
 msg.textContent=line;msg.hidden=false;
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>{msg.hidden=true},3200)
}
function emit(id,v=true,done=true){
 if(!model)return;
 const last=actions.findLast(m=>m.id===id&&m.tag===model.tag&&!m.done);
 if(last)Object.assign(last,{v,done});else actions.push({id,v,done,tag:model.tag});
}
function change(k,v,done=true){
 const f=field(k);
 if(!f||f.locked)return;
 if(f.kind==='number'){
  if(!Number.isFinite(v))return;
  v=cap(Number(v.toFixed(k==='seed'?0:4)),f.lo,f.hi);
 }
 f.v=v;
 emit(k,v,done);
 paint()
}
function refresh(fn){bindings.push(fn)}
function paint(){for(const fn of bindings)fn()}
const raisedButton=button(document.getElementById('neighbors'),'accent','Adjust',()=>emit('#raise',true),'Open adjustment controls');
raisedButton.id='showTools';raisedButton.hidden=true;
function place(){
 if(!geometry)return;
 const [x,y,w,h,w0,h0]=geometry,r=canvas.getBoundingClientRect();
 const l=r.left+x*r.width/w0, t=r.top+y*r.height/h0;
 const width=w*r.width/w0,height=h*r.height/h0;
 // Edges are rounded outward so native text can't shine through at fractional scale.
 const bottom=Math.min(r.bottom,t+height),top=Math.max(t,r.top);
 surface.style.cssText=`left:${Math.floor(l)}px;top:${Math.floor(top)}px;width:${Math.ceil(l+width)-Math.floor(l)}px;height:${Math.max(0,Math.ceil(bottom)-Math.floor(top))}px`;
 surface.classList.toggle('pocket',width<317);
 surface.classList.toggle('narrow',width<343);
 surface.classList.toggle('short',height<450);
 surface.classList.toggle('snug',height<=674);
 surface.classList.toggle('mobileSheet',compact);
 const usable=bottom-top;
 const peek=compact&&usable<285;
 const lift=surface.querySelector('.lift');
 const nearBottom=compact&&usable<Math.min(319,height-12);
 surface.classList.toggle('peek',peek);
 surface.classList.toggle('folded',nearBottom);
 if(lift){
   lift.hidden=!compact;
   lift.querySelector('span').textContent=nearBottom?(model?.shared?'Adjust all four':'Adjust this blast'):'Show the full view';
   lift.setAttribute('aria-expanded',String(!nearBottom));
 }
 raisedButton.hidden=!model||!compact||usable>=110||shielded;
 surface.hidden=!model||bottom<=top||!width||shielded||(peek&&usable<43);
 positionMarker();positionCast()
}
function show(payload){
 const fresh=JSON.parse(payload),old=model;
 const layout=JSON.stringify([fresh.tag,fresh.object,fresh.event,fresh.inspect,Object.entries(fresh.fields).map(([k,f])=>[k,f.kind,f.opts])]);
 model=fresh;
 if(layout!==signature){
  const y=surface.querySelector('.sheet')?.scrollTop||0;
  const previous=surface.contains(document.activeElement)?document.activeElement.dataset.key:null;
  signature=layout;bindings=[];state={};scrollWatch?.disconnect();scrollWatch=null;
  surface.replaceChildren();
  surface.dataset.tool=model.type;surface.dataset.group=model.group;
  surface.setAttribute('aria-label',model.type==='lab'?'Explosion Lab '+model.group:model.subjectTitle+' movement and appearance');
  if(model.type==='lab'){
   const lift=button(surface,'lift','',()=>emit('#raise',surface.classList.contains('folded')));
   el('span','',lift);inline(lift,'arrow');
   if(!model.shared)tabbar()
  }
  const area=el('div','sheet',surface);
  if(model.type==='motion')motion(area);else laboratory(area);
  const note=el('div','feedback',surface);
  note.setAttribute('role','status');note.hidden=true;
  place();paint();guideScroll(area);
  if(old?.tag===fresh.tag){
   if(previous)Array.from(surface.querySelectorAll('[data-key]')).find(n=>n.dataset.key===previous)?.focus({preventScroll:true});
   if(old.event===fresh.event&&old.object===fresh.object)area.scrollTop=y
  }
 }else{paint();place()}
}
function playback(paused,phase,result,event){
 Object.assign(state,{paused,phase,result,event});
 paint()
}
function report(line){
 const summary=surface.querySelector('.summary');
 if(summary)summary.textContent=line
}
function imported(ok){notice(ok?'Preset loaded':'Couldn’t load this preset. Choose a saved Motion Studies file.')}
function close(){
 footfall=null;stage("");
 scrollWatch?.disconnect();scrollWatch=null;marker("");raisedButton.hidden=true;surface.hidden=true;surface.replaceChildren();
 actions=[];bindings=[];recent=null;signature='';model=null;geometry=null;state={};driving=null;
}
surface.addEventListener('wheel',e=>{
 if(!compact)return;
 const sheet=surface.querySelector('.sheet');
 if(!sheet)return;
 if(surface.classList.contains('folded')||e.deltaY<0&&sheet.scrollTop<=0){
  e.preventDefault();
  emit('#raise',e.deltaY>0);
 }
},{passive:false});
new ResizeObserver(place).observe(canvas);
addEventListener('resize',place);
surface.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&e.target.matches('input')){e.preventDefault();e.target.blur()}
 e.stopPropagation()
});
surface.addEventListener('keyup',e=>e.stopPropagation());
let footfall=null;
function paintRig(group){
 const {pose,run,returning}=footfall?.tag===model.tag?footfall:{pose:-1,run:false,returning:!!model.returning};
 const phase=pose/24*Math.PI*2;
 const rest=pose<0||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const lift=rest?0:-Math.abs(Math.sin(phase))*(run?3:1.3);
 group.setAttribute('transform','translate(0 '+lift.toFixed(2)+') scale('+(returning?-1:1)+' 1)');
 draw(group,mount(model.subject,1-cap((val('timing')-.4)/1.4),rest?0:Math.cos(phase),run))
}
window.GameDevInspector={
 place(box,thin,blocked){geometry=JSON.parse(box);compact=thin;shielded=blocked;place()},
 quick,marker,stage,
 footfall(pose,run,returning){
  if(model?.type!=='motion')return;
  const group=surface.querySelector('.rigInk');
  if(!group)return;
  footfall={pose,run,returning,tag:model.tag};
  paintRig(group)
 },
 show(data){try{show(data)}catch(e){console.error('Inspector:',e.stack);throw e}},playback,report,imported,close,
 read(){if(!actions.length)return '';let m=JSON.stringify(actions);actions=[];return m}
};
function gesture(target,begin,update,end,tolerance=4){
 let start=null;
 target.addEventListener('pointerdown',e=>{
  if(e.button!==0||start||!e.isPrimary)return;
  const use=begin(e);
  if(use===false)return;
  start={...use,px:e.clientX,py:e.clientY,begun:false,pointer:e.pointerId};
  target.setPointerCapture(e.pointerId);
  if(tolerance===0)move(e);
 });
 function move(e){
  if(!start||start.pointer!==e.pointerId)return;
  const dx=e.clientX-start.px,dy=e.clientY-start.py;
  if(!start.begun&&Math.hypot(dx,dy)<tolerance)return;
  start.begun=true;
  e.preventDefault();update(start,e,dx,dy);
 }
 function finish(e){
  if(!start||start.pointer!==e.pointerId)return;
  const last=start;start=null;
  end(last,e);
  if(target.hasPointerCapture(e.pointerId))target.releasePointerCapture(e.pointerId)
 }
 target.addEventListener('pointermove',move);
 for(const name of ['pointerup','pointercancel','lostpointercapture'])target.addEventListener(name,finish)
}
function editors({field,change,val,clean,tooltip,refresh,units,notice}){
function updated(k){const f=field(k);return 'base'in f&&(f.kind==='number'?Math.abs(f.v-f.base)>0.00001:f.v!==f.base)}
function fmt(k,x){
 if(k==='seed')return String(Math.round(x));
 if(pct.has(k))return String(+Number(x*100).toFixed(1));
 return (x>0&&field(k).lo<0?'+':'')+x.toFixed(2)
}
function snap(k,x,step=field(k).step){
 const f=field(k);
 return cap(+((Math.round(x/step)*step).toFixed(4)),f.lo,f.hi)
}
function nudge(k,d,fine=false){
 const f=field(k);
 if(f.locked)return;
 const amount=fine&&f.step>0.01&&k!=='seed'?.01:f.step;
 change(k,f.v+d*amount);
}
function revert(k){
 if(field(k).locked)return;
 change(k,field(k).base)
}
function keys(e,k){
 if(field(k).locked)return;
 if(['ArrowRight','ArrowUp','ArrowDown','ArrowLeft','PageUp','PageDown'].includes(e.key)){
  e.preventDefault();nudge(k,(['ArrowRight','ArrowUp','PageUp'].includes(e.key)?1:-1)*(e.key.includes('Page')?5:1),e.shiftKey);return true
 }
 if(['Home','End'].includes(e.key)&&e.target.tagName!=='INPUT'){
  e.preventDefault();change(k,e.key==='Home'?field(k).lo:field(k).hi);return true
 }
}
function numeric(parent,k,art=true){
 const f=field(k);
 if(!f)return;
 const item=el('div','number',parent);
 item.dataset.key=k;
 const grab=el('div','grab',item);
 const stamp=art?el('span','specimen',grab):null;
 const title=el('span','fieldName',grab,clean(k));title.title=tooltip(k);
 const reset=command(item,'revert','','undo',()=>revert(k),'Reset '+clean(k)+' to '+fmt(k,f.base)+units(k));
 reset.dataset.key='reset-'+k;
 const adjust=el('div','adjust',item);
 const small=button(adjust,'step','−',()=>nudge(k,-1),'Decrease '+clean(k));
 const box=el('div','amount',adjust);
 const input=el('input','',box);input.type='text';input.autocomplete='off';input.inputMode=k==='seed'?'numeric':'decimal';
 input.dataset.key=k;
 input.spellcheck=false;input.setAttribute('role','spinbutton');input.setAttribute('aria-label',f.label);
 input.setAttribute('aria-valuemin',pct.has(k)?f.lo*100:f.lo);
 input.setAttribute('aria-valuemax',pct.has(k)?f.hi*100:f.hi);
 const suffix=el('span','suffix',box,units(k));
 const large=button(adjust,'step','+',()=>nudge(k,1),'Increase '+clean(k));
 const editTip='Drag left or right, use the arrows or type a value. Shift for fine steps.';
 grab.title=tooltip(k)+' '+editTip;box.title=editTip;
 let drawn='',typed=false;
 if(k==='seed'){item.classList.add('seed');input.maxLength=10}
 function reflect(){
  const c=field(k);
  const next=fmt(k,c.v);
  if(!typed||document.activeElement!==input)input.value=next;
  item.classList.toggle('changed',updated(k));
  reset.disabled=!updated(k)||c.locked;
  reset.tabIndex=reset.disabled?-1:0;
  input.disabled=c.locked;small.disabled=c.locked||c.v<=c.lo;large.disabled=c.locked||c.v>=c.hi;
  input.setAttribute('aria-valuenow',pct.has(k)?+(c.v*100).toFixed(2):c.v);
  input.setAttribute('aria-valuetext',next+units(k));
  if(stamp&&drawn!==next){draw(stamp,sample(k,norm(c.v,c.lo,c.hi),c.v));drawn=next}
 }
 refresh(reflect);
 function commit(){
  if(!typed)return;
  const raw=input.value.replace(/[×%\s]/g,'').replace(',','.').replace('−','-');
  const n=Number(raw)/(pct.has(k)?100:1);typed=false;
  if(!raw||!Number.isFinite(n)){reflect();notice('Enter a number between '+fmt(k,f.lo)+' and '+fmt(k,f.hi)+units(k));return}
  change(k,k==='seed'?Math.round(n):Math.round(n*1000)/1000);
  if(n<f.lo||n>f.hi)notice(clean(k)+' ranges from '+fmt(k,f.lo)+' to '+fmt(k,f.hi)+units(k))
 }
 input.addEventListener('input',()=>typed=true);
 input.addEventListener('focus',()=>{input.select()});
 input.addEventListener('change',commit);input.addEventListener('blur',commit);
 input.addEventListener('keydown',e=>{
  if(e.key==='Enter'){commit();input.blur()}
  else if(e.key==='Escape'){typed=false;reflect();input.blur()}
  else if(!['ArrowLeft','ArrowRight'].includes(e.key)&&keys(e,k)){typed=false;reflect();input.select()}
 });
 function hook(node){
  gesture(node,e=>{
   if(field(k).locked||typed||document.activeElement===input&&e.target===input)return false;
   e.preventDefault();
   return {v:val(k)}
  },(s,e,dx)=>{
   driving=k;item.classList.add('moving');
   const step=e.shiftKey&&k!=='seed'?.01:f.step;
   const amount=k==='seed'?dx:dx*step/4;
   change(k,s.v+Math.round(amount/step)*step,false)
  },(s,e)=>{
   if(s.begun){driving=null;item.classList.remove('moving');change(k,val(k),true)}
   else if(e.type==='pointerup'){input.focus({preventScroll:true});input.select()}
  })
 }
 hook(grab);hook(box);
 grab.addEventListener('dblclick',()=>revert(k));
 return item
}

return {updated,fmt,snap,nudge,revert,keys,numeric}
}
const {updated,fmt,snap,nudge,revert,keys,numeric}=editors({field,change,val,clean,tooltip,refresh,units,notice});
function quick(parent,id,name,value,limits,commit){
 const [lo,hi,step,base]=limits,f={kind:'number',v:value,label:name,lo,hi,step,base};
 const redraw=[];
 const common=editors({
  field:()=>f,change:(k,v)=>{if(!Number.isFinite(v))return;f.v=cap(+v.toFixed(3),lo,hi);commit(f.v);redraw.forEach(cb=>cb())},
  val:()=>f.v,clean:()=>name,tooltip:()=>name,refresh:fn=>redraw.push(fn),units:()=>'×',notice:line=>window.GameDevSuite.notify(line)
 });
 const item=common.numeric(parent,id,true);
 redraw.forEach(cb=>cb());
 return item
}
function check(parent,k,txt){
 const f=field(k);
 if(!f)return;
 const label=el('label','check',parent);
 label.title=tooltip(k);label.dataset.for=k;
 const inp=el('input','',label);inp.type='checkbox';inp.dataset.key=k;inp.setAttribute('aria-label',f.label);
 inline(label,'tick');el('span','checkLabel',label,txt||clean(k));
 inp.onchange=()=>change(k,inp.checked);
 refresh(()=>{inp.checked=!!value(k);inp.disabled=field(k).locked;label.classList.toggle('changed',updated(k))})
}
function segments(parent,k,choices,label){
 const strip=el('div','segments',parent);
 strip.setAttribute('role','group');strip.setAttribute('aria-label',label||field(k).label);
 for(const [v,name] of choices){
  const b=button(strip,'',name,()=>change(k,v),field(k).opts[v]);b.dataset.key=k+v;
  refresh(()=>{
   b.setAttribute('aria-pressed',String(value(k)===v));
   b.disabled=field(k).locked||field(k).skip.includes(v)
  })
 }
 return strip
}
function option(parent,k){
 const f=field(k);
 if(!f)return;
 const label=el('label','selectRow',parent);el('span','',label,clean(k));
 const b=el('div','selectField',label);
 const select=el('select','',b);select.dataset.key=k;select.setAttribute('aria-label',f.label);
 for(const [i,title] of f.opts.entries()){const it=new Option(title,String(i));it.disabled=f.skip.includes(i);select.add(it)}
 inline(b,'arrow');
 select.addEventListener('change',()=>change(k,Number(select.value)));
 refresh(()=>{select.selectedIndex=value(k);select.disabled=field(k).locked;label.classList.toggle('changed',updated(k))})
}
function pigment(parent,k){
 const label=el('label','color',parent);
 const swatch=el('input','',label);swatch.type='color';swatch.dataset.key=k;
 el('span','',label,k==='fire_color'?'Flame':'Smoke');
 swatch.setAttribute('aria-label',field(k).label);
 swatch.addEventListener('input',()=>change(k,swatch.value));
 refresh(()=>{swatch.value=value(k);swatch.disabled=field(k).locked})
}

// Art in the inspectors tracks the editor values.
const path=(d,fill,props='')=>`<path d="${d}" fill="${fill}" ${props}/>`;
const ink=(d,color,w=1,props='')=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${props}/>`;
const disc=(x,y,r,fill,props='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${props}/>`;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const layer=(transform,c)=>`<g transform="${transform}">${c}</g>`;
const vector=(w,h,body)=>`<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false" style="stroke:none">${body}</svg>`;
function sample(k,t,v){
 // Small material and motion studies help distinguish parameters by sight.
 const a='#a7deca',b='#617d83',c='#ffd08e',p='#193039',fg='#ecf6e8';
 const arrow=(x,y)=>path(`M${x-3} ${y-3}l4 3-4 3Z`,a);
 const leaf=(x,y,r=0,o=a)=>layer(`translate(${x} ${y}) rotate(${r})`,path('M-3-2 2-2 3 1-1 3Z',o));
 const i=(d)=>ink(d,b,1.3);
 let g='';
 switch(k){
 case 'roughness':
  g=`<defs><radialGradient id="glaze" cx=".34" cy=".26" r=".78"><stop stop-color="#fff5da"/><stop offset="${.12+t*.6}" stop-color="${v>.4?'#a7d0b9':'#8fc1b4'}"/><stop offset=".87" stop-color="#477479"/><stop offset="1" stop-color="#82a8a1"/></radialGradient></defs>`+disc(17,12,10,'url(#glaze)')+disc(14,8,1+v*4,'#fff',`opacity="${1-v}"`);break;
 case 'light':
  g=disc(16,12,5,c,`opacity="${.45+t*.54}"`)+repeat(10,j=>layer(`rotate(${36*j} 16 12)`,ink(`M16 5V${4-4*t}`,c,1.4)));break;
 case 'framing':
  g=ink('M3 9V4h6m14 0h6v5m0 6v5h-6M9 20H3v-5',a,1.5)+layer(`translate(16 12) scale(${1.12-t*.52})`,disc(0,-3,3.4,fg)+path('M-6 6Q-5 0 0 0T6 6Z',fg));break;
 case 'response':
  g=repeat(7,j=>{let height=1+Math.sin(j*.68)**2*(j<3?1:.54)*12*t;return ink(`M${4+j*4} ${12-height}v${2*height}`,a,2)});break;
 case 'wind':{
  const stock=v>=0?6:26,s=v>=0?1:-1;
  g=i(`M${stock} 22V2`)+layer(`translate(${stock} 4) scale(${s} 1) rotate(${58*(1-Math.abs(v)*.5)})`,path('M0 4 6 0 21 2V6L6 8Z',a)+path('M8 .25 11 .6V7.4L8 7.75ZM14 1 17 1.5V6.5L14 7Z',p));break
 }
 case 'friction':
  g=i('M2 19H31')+repeat(4,j=>i(`M${7+j*6} 19l-3 3`))+ink(`M3 9H${28-13*t}`,a,1.5)+arrow(28-13*t,9)+path(`M${23-12*t} 12h9v6h-9Z`,a);break;
 case 'gravity':
  g=repeat(3,j=>disc(10,4+j*(4+3*t),2.6,a,`opacity="${.3+.33*j}"`))+ink(`M21 3v${8+t*9}m-4-4 4 4 4-4`,a,1.6);break;
 case 'bounce':
  g=i('M2 21H32')+ink(`M3 3Q8 4 12 19Q19 ${16-31*t} 26 19`,a,1.55)+disc(19,17-15*t,3,c);break;
 case 'burst_height':
  g=i('M2 21H30')+ink('M16 3V21',b,1.3,'stroke-dasharray="2 3"')+disc(16,17-13*t,4,c);break;
 case 'burst_offset':
  g=i('M3 12H29M16 7V17')+disc(6+t*20,12,4,c);break;
 case 'spin':
  g=ink(`M10 19a9 9 0 1 1 13 0l.5-5m-.5 5h5`,a,1.3)+leaf(16,11,310*t,fg);break;
 case 'speed':case 'animation_rate':
  g=ink(`M3 10H${10+12*t}M6 14H${10+12*t}`,a,1.5)+leaf(14+12*t,12,15,c);break;
 case 'spread':case 'fragmentation':
  g=repeat(5,j=>layer(`rotate(${(j-2)*(8+27*t)} 16 21)`,ink('M16 20V9',a,1.3)+disc(16,6,1.7,c)));break;
 case 'size':case 'effect_scale':
  g=disc(16,12,10,'none',`stroke="${b}" stroke-width="1.1" stroke-dasharray="1.6 2"`)+disc(16,12,2.5+7*t,c);break;
 case 'drag':
  g=repeat(3,j=>ink(`M${2+t*8} ${8+j*4} Q${10+t*10} ${9+j*3} 16 ${9+j*3}t${10-t*8} ${j*4-4}`,a,1.5))+disc(20,12,3+2*t,b);break;
 case 'fines':case 'density':case 'opacity':
  g=repeat(14,j=>disc(3+(j*7)%26,4+(j*13)%16,1+1.3*t,a,`opacity="${.25+.75*t}"`));break;
 case 'smoke_drift':case 'lift':case 'smoke_body':case 'fragment_wake':
  g=repeat(5,j=>disc(16+Math.sin(j*3.9)*4+(t-.5)*j*3,19-j*3,2+j,a,`opacity="${.25+.13*(4-j)}"`));break;
 default:
  g=ink('M3 19h27',b,1.3)+repeat(9,j=>ink(`M${4+j*3} 19v-${j%4?3:6}`,b,1.1))+ink(`M${4+t*24} 19V7`,a,1.6)+disc(4+t*24,5,2.5,a)
 }
 return vector(34,24,g)
}
function mount(who,walk,pose=0,canter=false){
 const swing=pose*(canter?7:5);
 const salt='#fff0ca',shade='#c79563',boot='#2f2731',pelt='#e57934',ear='#8c442f',eye='#132936';
 const leg=(x,y,end,z,dark=false)=>{
  const shift=swing*(dark?-1:1)*(x<0?-1:1);
  const pos=x+(end-x)*.55+z+.33*shift;
  const lift=Math.max(0,shift)*.56;
  return ink(`M${x} ${y} L${pos} ${-13-lift} ${end+shift} ${-2-lift}`,dark?ear:shade,4.4)+ink(`M${pos} ${-11-lift} ${end+shift} ${-1.5-lift}h2.5`,boot,3)
 };
 if(who==='alpaca'){
  return leg(-13,-23,-26+6*walk,-2,true)+leg(12,-23,6+6*walk,1,true)
  +path('M-19-28Q-21-25-26-26Q-29-29-24-34L-16-34Z',salt)
  +path('M-19-19Q-25-28-18-34C-8-39 0-31 9-34L13-49 18-54 25-51 23-44 21-27Q19-17 13-15L-3-16Z',salt)
  +path('M-21-25Q-18-31-13-29L-3-26 3-29Q7-31 15-22Q14-14 3-15L-8-17 -16-14Z',shade)
  +leg(-16,-20,-7-walk*5,2)+leg(14,-21,22-walk*5,0)
  +ink('M-15-28-12-19-16-13M12-26 17-17',salt,6)
  +path('M13-46 15-54 12-62Q14-63 18-57L23-56 22-61Q25-62 26-54L29-51 35-49 34-45 22-45 17-38Z',salt)
  +path('M27-51 35-49 34-45 25-46Z',shade)+path('M32-49 35-49 35-46 32-46Z',boot)+disc(24,-51.5,1.45,eye)+ink('M16-38 14-30',shade,1.6)
 }
 if(who==='fox'){
  return layer('translate(4 0)',path('M-12-26C-26-31-37-13-48-15Q-41-4-28-10L-15-17Z',pelt)+path('M-48-15Q-41-11-36-17L-35-14-31-16-34-10Q-41-6-48-15',salt)
   +leg(-11,-17,-27+7*walk,1,true)+leg(12,-18,9,2,true)
   +path('M-19-17Q-16-30-5-27L10-28 21-34 26-27 18-15 2-16Z',pelt)+path('M-7-20Q10-19 16-24L22-23 16-11 10-15Z',salt)
   +leg(-13,-20,-6-6*walk,-4)+leg(14,-18,28-walk*6,1)
   +path('M16-23 15-32 12-43 21-36 25-36 29-42 30-33 34-29 41-27 35-23 25-21 22-17Z',pelt)+path('M21-27 28-25 34-27 40-27 36-23 24-19 15-15Z',salt)+path('M12-43 20-36 15-37ZM29-42 30-34 26-35Z',boot)+disc(29,-30,1.3,eye)+disc(40,-27,1.5,eye))
 }
 if(who==='branched_crawler'){
  return repeat(3,j=>repeat(2,m=>layer('translate('+(j*20-21)+' 0) scale('+(m?-1:1)+' 1)',ink(`M0 -19 10 ${-23-j*2} ${15+4*walk+pose*4} -3 18 -1`,m?boot:shade,4)+disc(10,-23-j*2,3,salt))))+path('M-25-19-22-30 2-34 24-28 31-19 10-13-15-14Z',eye)+path('M-23-24-14-31 5-29 17-22 12-18-17-19Z',salt)+path('M10-31 22-29 27-23 17-24Z',pelt)+disc(24,-19,3,'#a6eee4')
 }
 return layer('translate(-3 0)',ink(`M-3-27-16-19 ${-17+swing} -7 ${-23+swing} -2h8M3-26 11-16 ${16-swing} -2h7`,boot,6)+ink(`M-16-16 ${-17+swing} -10M12-14 ${15-swing} -6`,shade,5)+path('M-14-43 5-46 12-32 6-22-12-24Z',salt)+path('M-6-57 12-56 15-48 11-44-5-46Z',eye)+ink('M6-51h8',pelt,3)+ink('M4-40 14-30 25-36M-9-39-20-29-27-33',boot,5)+disc(-8,-39,5,pelt)+disc(5,-23,4,shade))
}
function hills(who){
 const machine=who==='robot'||who==='branched_crawler';
 const pine=(x,h,tone)=>layer(`translate(${x} 67) scale(${h/40})`,path('M0-40-4-28-2-29-7-21-3-23-9-12-5-14-12-2-1-5 0 4 2 4 2-5 11-3 6-10 9-10 4-19 7-18 3-27 5-26Z',tone));
 let scenery=path('M0 0H360V86H0Z','url(#trailSky)')+
  path('M8 17Q32 16 38 15L51 15Q52 17 82 18L61 19H7M222 26Q246 22 249 23L281 25 276 26Z','#fff1cc','opacity=".64"')+
  path('M0 32 27 29 48 33 66 40 97 37 115 42 172 46 205 39 221 36 227 38 258 23 266 25 273 22 303 32 329 20 360 27V72H0Z','#8baea1')+
  path('M192 51 226 38 258 23 242 38 251 35 236 44 274 22 293 28 289 32 301 33 328 21 305 46Z','#759491')+
  path('M0 42 31 39 49 44 78 42Q91 44 106 48L153 54 193 57 212 65H0Z','#638b80')+
  path('M0 56 48 51 118 57 228 56Q296 50 360 37V65H0Z','#477671')+
  path('M0 62Q86 57 164 59L269 56 205 60 255 61 190 63 107 66 42 64Z','#b0d5bb')+
  ink('M112 61h51m27-1h11M39 63h57m84-2h5','#e6e0af',1);
 if(machine)scenery+=path('M0 61V22H19V29H8V61ZM14 63 18 45 37 32 49 32 49 63ZM287 63V39H306V29H343V14H360V66Z','#487272')
 +ink('M15 40 41 16 88 14M41 16V55M75 14V30m239 4V16h40m-20-3v25', '#305862',2)+path('M33 26 41 20 39 40ZM24 38H64V54H24Z','#28535a');
 else scenery+=[[4,54],[16,40],[28,29],[70,20],[79,26],[87,19],[251,20],[255,16],[293,31],[309,38],[328,57],[350,62]].map(([x,h])=>pine(x,h,'#406c62')).join('')+[[11,68],[38,47],[55,30],[302,25],[318,46],[344,58],[358,38]].map(([x,h])=>pine(x,h,'#264f4e')).join('');
 scenery+=path('M0 60 43 63 69 66 120 67 179 65 219 66 260 63 276 61 305 61 360 55V81H0Z','#7f985e')+
  path('M0 69Q62 64 88 68T167 68L256 68 315 63 360 67V80H0Z','#c3b468')+
  path('M0 73 70 70 96 72 178 71 213 72 282 70 360 73V84H0Z','#897346')+
  repeat(44,i=>{let x=(i*71)%357;return ink(`M${x} ${72-i%8}h${i%4+1}`,i%2?'#6a8252':'#efcb7f',1)});
 return scenery
}
function meadow(scene,k){
 const subject=model.subject,bg=hills(subject);
 const track=repeat(29,i=>ink(`M${37+10.2*i} 81v${i%5?3:6}`,i%5?'#607873':'#c6cbac',1));
 const fore=path('M0 70 12 72 16 70 23 74 52 75 92 73 119 76 209 75 249 74 285 75 323 70 360 67V96H0Z','#15262d')+
   repeat(60,i=>{const x=i<30?(i*23%75):(291+i*17%70),h=2+(i*7%10);return path(`M${x} 77l${i%5-4}-${h} 4 4 2-3-1 9Z`,i%3?'#15262d':'#284c47')});
 // Build the scenery once. Lighting, framing and the playhead have their own
 // elements so neither a local drag nor an engine acknowledgment can replace
 // the animated subject or send it back to a default facing direction.
 draw(scene,vector(360,93,'<defs><linearGradient id="trailSky" x2="0" y2="1"><stop stop-color="#6eaaa9"/><stop offset=".92" stop-color="#ffdc99"/></linearGradient></defs>'+
  bg+disc(100,22,12,'#ffedb8','class="sun"')+path('M0 0H360V77H0Z','#162b48','class="shade"')+
  '<ellipse class="shadow" cy="73" ry="2" fill="#4e513e"/><g class="actor"><g class="rigInk"></g></g>'+fore+track+
  '<g class="marker">'+(k==='framing'?ink('M-35 25v-8h9m54 0h9v8m0 33v8h-9m-54 0h-9v-8','#fef5de',1.5):'')+
  path('M0 76l5 5v8h-10v-8Z','#fff3c1')+ink('M-10 80l-4 3 4 3m20-6 4 3-4 3','#e9b45c',1.6)+'</g>'));
 const [sun,shade,shadow,actor,marker,rig]=['sun','shade','shadow','actor','marker','rigInk'].map(n=>scene.querySelector('.'+n));
 let priorLight,priorValue,priorTiming;
 return ()=>{
  const f=field(k),t=cap(norm(f.v,f.lo,f.hi)),point=37+285.6*(k==='framing'?1-t:t);
  if(priorLight!==val('light')){
   priorLight=val('light');
   const atm=cap((priorLight-.4)/1.2);
   sun.setAttribute('r',9+atm*6);
   if(k==='light')sun.setAttribute('cx',point);
   shade.setAttribute('opacity',.4*(1-atm))
  }
  if(priorValue!==f.v){
   priorValue=f.v;
   const size=k==='framing'?.65+.5*(1-t):1;
   actor.setAttribute('transform','translate('+(point-1)+' 73) scale('+size+')');
   shadow.setAttribute('cx',point-3);shadow.setAttribute('rx',26*size);
   marker.setAttribute('transform','translate('+point+' 0)')
  }
  if(priorTiming!==val('timing')){
   priorTiming=val('timing');
   paintRig(rig)
  }
 }
}
function site(){
 const kind=model.event==='destruction'?model.object:model.event;
 const line='#54757b',face='#35555d',dark='#142932',lit='#709496';
 const bay=path('M0 0H360V124H0Z','url(#skybay)')+
  ink('M0 70H360M0 82H360M33 1V85M78 1V85M123 1V85M168 1V85M213 1V85M258 1V85M303 1V85M348 1V85','#557a7e',.6,'opacity=".38"')+
  repeat(5,i=>path(`M${17+i*74} 7h29l5 4H12Z`.replace('H12',`H${12+i*74}`),'#668486','opacity=".3"')+ink(`M${19+i*74} 10h25`,'#9ab7b4',1.15))+
  repeat(2,i=>layer(`translate(${i*360} 0) scale(${i?-1:1} 1)`,path('M0 16H23V79H0Z',dark)+path('M0 24H21L14 31H0Z',face)+path('M0 39H20V61H0Z',face)+repeat(5,j=>ink(`M0 ${41+j*4}h16`,dark,2))))+
  path('M0 83H360V124H0Z','#192e36')+
  ink('M0 83H360M0 93H360M0 114H360','#33525a',1)+
  repeat(13,i=>ink(`M${i*30} 83l${(i-6)*17} 41`,'#33525a',.9))+
  repeat(60,i=>path(`M${i*6} 78h3l-3 4h-3Z`,'#788677','opacity=".68"'));
 let shape='';
 if(kind==='test_block'){
  shape=path('M150 42H203V99H150Z',face)+path('M150 42 158 38H210L203 42Z',lit)+path('M203 42 210 38V94L203 99Z','#28444d')+
   ink('M150 56H203L210 52M150 84H203L210 80','#a4956c',2.3)+ink('M150 42H203V98M150 98V42',line);
 }else if(kind==='shot'){
  shape=ink('M55 99 66 80 86 99M48 79h54l12-4h23',lit,4)+path('M43 64H79L104 82H45Z',face)+ink('M42 65H79L96 77',lit)+
  ink('M249 99V74M284 99V74',lit,3)+path('M240 39H294V88H240Z',face)+disc(267,63,18,line)+disc(267,63,12,dark)+disc(267,63,6,lit);
 }else if(kind==='collision'){
  shape=layer('translate(124 69) rotate(-15)',path('M-25-22H22V22H-25Z',face)+ink('M-25-22H22V22M-20-17 17 17M-20 17 17-17',lit,2))+
   path('M206 53H250V99H206Z',face)+ink('M206 53H250V99M212 59 244 93M244 59 212 93',lit,2)
 }else{
  const w=kind==='barracks'?213:154,x=180-w*.5;
  shape=path(`M${x} 99V58h${w}V99Z`,face)+path(`M${x-5} 58 174 38H191L${x+w+5} 58Z`,lit)+
    (kind==='wooden_shed'?repeat(23,i=>ink(`M${x+5+6.5*i} 59V98`,line,1)):repeat(6,i=>ink(`M${x} ${60+i*7}h${w}`,line,.8)))+
    repeat(5,j=>path(`M${x+w*(j+.5)/5-9} 65h18v${j===2?34:15}h-18Z`,dark))+ink(`M${x-5} 58h${w+10}`,lit,1.7)
 }
 return bay+shape+ink('M20 100H340','#758785',.8)+repeat(30,j=>ink(`M${35+10*j} 107v${j%5?3:6}`,'#586e70',.8))
}
function rigPoint(){
 const t=cap(norm(val('spread'),.1,2));
 return {x:180+val('burst_offset')*48,y:98-val('burst_height')*22,wing:31+90*t}
}
function detonation(){
 const room=site();
 return ()=>{
  const {x,y,wing}=rigPoint(),heat='#ffbf61',foam='#fff3c5';
  const speed=val('speed'),g=val('gravity'),w=val('wind')*5,scale=val('size'),spin=val('spin'),drag=val('drag');
  const apex=cap(24+speed*20-g*7-drag*2,8,60);
  const shock=repeat(2,j=>`<ellipse cx="${x}" cy="${y}" rx="${17+(j+1)*13*scale}" ry="${5+3*j*scale}" stroke="#ffc257" stroke-width=".85" opacity=".65" stroke-dasharray="3 3" fill="none"/>`);
  const arcs=repeat(15,j=>{
   const step=(j-7)/7;
   const swing=10+Math.abs(step)*25;
   const endX=x+step*(wing-7)+w*(.7+Math.sin(j));
   const top=cap(y-apex*(1.5-Math.abs(step)*.6)-(j*39%20),-20,y-10);
   const endY=cap(y-apex+(j*17%13)+swing*.63,9,y-8);
   const cx=x+step*wing*.46;
   const glow=j%2?heat:'#ffa348';
   return ink(`M${x} ${y}Q${cx} ${top} ${endX} ${endY}`,glow,j%3?1:.9,j%3?'opacity=".88"':'stroke-dasharray="3 3"')+
    layer(`translate(${endX} ${endY}) rotate(${j*spin*43})`,path('M-2.6-1.4 1-2.3 3 1.5 0 2.6-2 1Z',j%3?foam:'#ef8d43'))
  });
  const connect=ink(`M${x-wing} ${y}H${x+wing}M${x} 18V100`,foam,.85,'stroke-dasharray="2 4" opacity=".68"');
  const wings=[-1,1].map(s=>layer(`translate(${x+s*wing} ${y}) scale(${s} 1)`,disc(0,0,7,'#142931','stroke="#f8edd3" stroke-width="1.6"')+ink('M-2.7 0H2.7M10-3l4 3-4 3',foam,1.7))).join('');
  const chip=layer(`translate(${x} ${y})`,disc(0,0,10,'#2e2822','stroke="#ffc563" stroke-width="1.7"')+path('M0-8 2-2 7 0 2 2 0 8-2 2-7 0-2-2Z',heat)+disc(0,0,2.8,foam)+ink('M-3-14 0-17 3-14M-3 14 0 17 3 14',foam,1.6));
  return vector(360,124,`<defs><linearGradient id="skybay" x2="0" y2="1"><stop stop-color="#152b33"/><stop offset="1" stop-color="#375657"/></linearGradient><radialGradient id="bayheat"><stop stop-color="#ffae32" stop-opacity=".63"/><stop offset="1" stop-color="#da5323" stop-opacity="0"/></radialGradient></defs>`+
   room+disc(x,y,25+scale*22,'url(#bayheat)')+connect+shock+arcs+wings+chip)
 }
}
function art(parent,k){
 const bay=k==='burst_height';
 const stage=el('div','direct'+(bay?' origin':' trail'),parent),scene=el('div','paper',stage);
 const render=bay?detonation():meadow(scene,k);
 const target=el('div','artKey',stage);target.tabIndex=0;target.setAttribute('role','slider');
 target.dataset.key='gesture-'+k;
 const title=bay?'Burst height':k==='timing'?'Stride rate':k==='framing'?'Camera distance':'Light intensity';
 const hint=bay?'Drag the spark up or down. Drag either white handle to change spread.':k==='timing'?'Drag '+model.subjectTitle.toLowerCase()+' to change the stride rate.':k==='framing'?'Drag the subject right for a closer view.':'Move the sun right to brighten the scene.';
 if(!bay){
  const cue=el('div','trailGuide',parent);
  const name=({alpaca:'alpaca',fox:'fox',robot:'robot',branched_crawler:'crawler'})[model.subject]||'figure';
  const labels=k==='light'?['Dimmer','Drag the sun','Brighter']:k==='framing'?['Farther','Drag the '+name,'Closer']:['Slower','Drag the '+name,'Faster'];
  for(const label of labels)el('span','',cue,label);
  cue.setAttribute('aria-hidden','true')
 }
 stage.title=hint;target.setAttribute('aria-label',title);target.setAttribute('aria-description',hint);
 target.addEventListener('keydown',e=>keys(e,k));
 function local(e){
  const r=stage.getBoundingClientRect();
  return {a:(e.clientX-r.left)*360/r.width,b:(e.clientY-r.top)*(bay?124:93)/r.height}
 }
 gesture(target,e=>{
  if(field(k).locked)return false;
  const {a,b}=local(e);
  const {x,y,wing}=rigPoint();
  const outer=Math.abs(a-x)>wing*.53;
  const spread=bay&&outer&&Math.abs(a-x)>23&&(Math.abs(b-y)<26||Math.abs(a-x)>wing);
  return {key:spread?'spread':k,touched:false,a,b,x,y,wing,
    anywhere:bay&&Math.hypot(a-x,b-y)>15,dir:Math.sign(a-x)||1}
 },(s,e)=>{
  const {a,b}=local(e);const dx=a-s.a,dy=b-s.b;
  driving=s.key;stage.dataset.drag=s.key;
  if(bay){
   if(s.key==='spread'){
    const w=Math.abs(Math.abs(s.a-s.x)-s.wing)<=17?s.wing+s.dir*dx:Math.abs(a-s.x);
    change('spread',snap('spread',.1+1.9*(w-31)/90),false)
   }else{
    change(k,snap(k,(98-(s.anywhere?b:s.y+dy))/22),false);
    if(field('burst_offset')){
     change('burst_offset',snap('burst_offset',((s.anywhere?a:s.x+dx)-180)/48),false);s.touched=true
    }
   }
  }else{
   const t=cap((a-37)/285.6),f=field(k);
   change(k,snap(k,f.lo+(f.hi-f.lo)*(k==='framing'?1-t:t)),false)
  }
 },(s)=>{
  driving=null;delete stage.dataset.drag;
  if(s.begun){change(s.key,val(s.key),true);if(s.touched)change('burst_offset',val('burst_offset'),true)}
 },0);
 if(bay)target.addEventListener('pointermove',e=>{
  if(driving)return;
  const p=local(e),{x,y,wing}=rigPoint();
  stage.style.cursor=Math.abs(p.a-x)>wing*.53&&Math.abs(p.b-y)<26?'ew-resize':field('burst_offset')?'move':'ns-resize'
 });
 let prev='';
 refresh(()=>{
  const f=field(k);
  const sig=bay?[value(k),...['spread','burst_offset','wind','speed','gravity','size','spin','drag'].map(value)].join('_'):[model.subject,k,value(k),val('timing'),val('light')].join('_');
  if(sig!==prev){if(bay)draw(scene,render());else render();prev=sig}
  target.setAttribute('aria-valuemin',f.lo);target.setAttribute('aria-valuemax',f.hi);target.setAttribute('aria-valuenow',f.v);
  target.setAttribute('aria-valuetext',fmt(k,f.v)+units(k));
  target.setAttribute('aria-disabled',String(!!f.locked));target.tabIndex=f.locked?-1:0;
  stage.classList.toggle('locked',!!f.locked)
 })
}
function conditions(parent){
 const frame=el('div','bench',parent);
 const paper=el('div','paper',frame);
 const air=el('div','airHandle',frame),floor=el('div','floorHandle',frame);
 function grip(el,name,u,v,dx,dy){
  el.tabIndex=0;el.setAttribute('role','group');el.dataset.key='gesture-'+u;el.classList.add('artKey');
  el.setAttribute('aria-label',name);el.title=name;
  el.addEventListener('keydown',e=>{
   if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault();const horizontal=['ArrowRight','ArrowLeft'].includes(e.key);
    const s=e.key==='ArrowUp'||e.key==='ArrowRight'?1:-1;
    nudge(horizontal?u:v,horizontal?s*Math.sign(dx):-s*Math.sign(dy),e.shiftKey)
   }
  });
  gesture(el,e=>({u:val(u),v:val(v),r:frame.getBoundingClientRect()}),
   (s,e,x,y)=>{
    driving=u;
    const sx=x*360/s.r.width,sy=y*92/s.r.height;
    if(!s.axis)s.axis=Math.abs(sx)>2.5*Math.abs(sy)?'x':Math.abs(sy)>2.5*Math.abs(sx)?'y':'xy';
    if(Math.abs(sx)>7&&Math.abs(sy)>7)s.axis='xy';
    if(s.axis!=='y')change(u,snap(u,s.u+sx/dx),false);
    if(s.axis!=='x')change(v,snap(v,s.v+sy/dy),false)
   },s=>{
    driving=null;
    if(s.begun){
     if(s.axis!=='y')change(u,val(u));
     if(s.axis!=='x')change(v,val(v));
    }
   },2)
 }
 grip(air,'Drag sideways for wind, down for stronger gravity.','wind','gravity',32,19);
 grip(floor,'Drag up for more bounce, left for more friction.','friction','bounce',-63,-54);
 const amber='#ffc266',mint='#a4e0bf',rule='#46626b',dark='#14272e';
 function pull(x,y,fill){
  return layer(`translate(${x} ${y})`,disc(0,0,6,dark,`stroke="${fill}" stroke-width="1.4"`)+disc(0,0,3,fill)+ink('M-11-2l-2 2 2 2M11-2l2 2-2 2M-2-10l2-2 2 2M-2 10l2 2 2-2',fill,1.3))
 }
 const base=path('M0 0H360V92H0Z','#14272d')+ink('M180 8V84',rule,.8)+ink('M11 76H166M191 76H350','#769192',1)
 +repeat(36,i=>ink(`M${i*10+7} 78l-3 4`,rule,.8))+
 ink('M89 10V76',rule,1,'stroke-dasharray="2 4"')+ink('M20 36H161',rule,.8,'stroke-dasharray="2 4"')+
 ink('M192 24V75M189 36H195M189 48H195M189 60H195',rule,1);
 let prev='';
 refresh(()=>{
  const [w,g,b,grip]=['wind','gravity','bounce','friction'].map(k=>val(k));
  const next=JSON.stringify([w,g,b,grip]);
  if(prev===next)return;prev=next;
  const x=89+w*32,y=15+19*(g-.1),s=w<0?-1:1;
  const block=path('M80 76 84 71H94L98 76Z','#42606a')+ink(`M89 74V${Math.min(64,y)}`,mint,1.8);
  const sock=layer(`translate(89 ${Math.min(y,57)}) scale(${s} 1) rotate(${72-32*Math.abs(w)})`,ink('M0 0 7-7M0 0 7 7','#beddd1',1)+path('M7-7 43-4 43 4 7 7Z','#f28c59')+path('M14-6.4 21-5.9 21 5.9 14 6.4ZM28-5.25 35-4.7 35 4.7 28 5.25Z','#fee7ae')+ink('M7-7V7','#ffd899',1.2));
  const gust=repeat(5,j=>layer(`translate(89 ${y}) scale(${s} 1)`,ink(`M${-68+j*6} ${j*10-19}q10 -3 ${10+Math.abs(w)*9} 0`,mint,1,`opacity="${.12+Math.abs(w)*.26}"`)));
  const px=322-63*grip,py=70-54*b;
  const impact=208;
  const start=ink(`M195 18Q197 61 ${impact} 74`,rule,1.3,'stroke-dasharray="2.8 3"');
  const rise=ink(`M${impact} 74Q${impact+5} ${py} ${px} ${py}Q${px+(350-px)*.45} ${py} 346 74`,amber,1.65);
  const texture=repeat(20,j=>ink(`M${205+j*7.1} 75v${-1-(j*17%5)*grip}`,amber,1.6,'opacity=".65"'));
  const orb=disc(impact,73,2.7,amber);
  draw(paper,vector(360,92,base+gust+block+sock+pull(x,y,mint)+start+rise+texture+orb+pull(px,py,amber)))
 })
}

function section(area,title,label){
 const part=el('section','part',area);
 const head=el('div','partHead',part);
 el('h3','',head,title);
 if(label)el('span','note',head,label);
 return [part,head]
}
function motion(area){
 const {focus}=model;
 const reading=el('div','reading',area);
 const msg=el('span','',reading);
 const candidate=command(reading,'textBtn','Edit candidate','edit',()=>emit('#candidate'));
 refresh(()=>{
  reading.hidden=![0,2].includes(model.mode)||!!recent;
  msg.textContent=model.mode===0?'Viewing reference':'Reduced playback caps response at 0.40×.';
  candidate.hidden=model.mode!==0
 });
 function movement(){
  const [part,head]=section(area,'Movement');
  const auditions=el('div','auditions',head);
  refresh(()=>auditions.hidden=varied());
  for(const name of ['Walk','Run']){
   const play=command(auditions,'textBtn',name,'play',()=>emit('#phase',name.toLowerCase()),'Play '+name.toLowerCase()+' in the scene');
   play.dataset.key='play'+name;
   refresh(()=>play.classList.toggle('current',!state.paused&&state.phase===name.toLowerCase()))
  }
  if(focus===0){
   const loop=command(auditions,'textBtn repeat','Loop','loop',()=>emit('#loop'),'Repeat a gait in place');
   loop.dataset.key='loop';
   refresh(()=>{
    loop.setAttribute('aria-pressed',String(!!model.loop));
    loop.title=model.loop?'Continue the full take':'Keep walking or running in place while you edit';
    loop.querySelector('span:last-child').textContent=model.loop?'Looping':'Loop'
   })
  }
  if(focus===0||focus===1)art(part,'timing');
  const presets=segments(part,'treatment',[[2,'Heavy'],[0,'Original'],[1,'Light']],'Movement preset');
  presets.classList.add('styleRow');
  numeric(part,'timing',false);
  if(!model.cue)numeric(part,'response',false);
 }
 function cues(){
  const [part,head]=section(area,'Try a cue');
  const event=el('span','note',head);
  refresh(()=>event.textContent=(state.event||'').split(' · ').at(-1).slice(0,24));
  const buttons=el('div','cueGrid',part);
  for(const name of ['Hit','Miss','Block','Repair','Command','Placement']){
   const play=()=>emit('#cue',name.toLowerCase());
   const b=button(buttons,'cue',name,play);b.dataset.key='cue'+name;
  }
  numeric(part,'response');
 }
 function material(){
  const [part,head]=section(area,focus===2?'Camera & surface':focus===3?'Light & surface':'Scene');
  const hint=el('span','note',head,'Drag a value or type');
  if(focus===2||focus===3){art(part,focus===2?'framing':'light')}
  for(const k of focus===2?['framing','light','roughness']:['light','roughness','framing'])numeric(part,k);

 }
 function effects(){
  const [part,head]=section(area,'Playback');
  const sound=el('span','note',head);
  refresh(()=>{sound.textContent=!value('audio')?'Cues off':model.sound?'Sound enabled':'Sound muted'});
  const group=el('div','checks',part);
  for(const k of ['vfx','audio','materials','information','reduced_motion'])check(group,k);
 }
 if(focus===1){cues();effects();movement();actors(area);material()}
 else if(focus===2||focus===3){material();actors(area);movement();effects()}
 else{movement();actors(area);material();effects()}
 if(model.inspect){
  const [details]=section(area,'Take details');
  el('pre','summary',details);
  const plain=command(details,'textBtn','Save without group settings','save',()=>emit('#saveTake'),'Save a copy for the original Motion Studies player');
  refresh(()=>plain.hidden=!varied());
  requestAnimationFrame(()=>{area.scrollTop=area.scrollHeight});
 }
 const tray=el('div','foot',surface);
 const compare=command(tray,'hold','Hold for reference','compare',null,'Hold to see the original at this point');
 let owner=null;
 function start(){
  if(owner||model.mode===0||recent)return;
  owner=model.tag;recent={mode:model.mode,tag:model.tag};
  emit('#reference',true);compare.classList.add('down');
  compare.querySelector('span:last-child').textContent='Reference'
 }
 function stop(){
  if(!owner)return;
  if(recent&&model?.tag===owner)emit('#reference',false);
  recent=null;owner=null;
  compare.classList.remove('down');
  compare.querySelector('span:last-child').textContent='Hold for reference';
  window.removeEventListener('blur',stop)
 }
 compare.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  e.preventDefault();compare.setPointerCapture(e.pointerId);start();window.addEventListener('blur',stop)
 });
 compare.addEventListener('keydown',e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();if(!e.repeat)start()}});
 compare.addEventListener('keyup',e=>{if(['Enter',' '].includes(e.key))stop()});
 compare.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
 for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])compare.addEventListener(event,stop);
 refresh(()=>{compare.disabled=model.mode===0&&!recent});
 const revertAll=command(tray,'quiet','Restore','undo',()=>emit('#reset'),'Restore reference');
 revertAll.dataset.key='restore';
 const drawer=el('div','files',tray);
 const save=command(drawer,'quiet','Save preset','save',()=>emit('#save'),'Save preset');
 const picker=el('input','',drawer);picker.type='file';picker.accept='.json,application/json';picker.hidden=true;
 picker.addEventListener('change',async()=>{
  const f=picker.files[0],tag=model.tag;picker.value='';
  if(!f)return;
  if(f.size>16384){notice('Preset is larger than 16 KB.');return}
  try{const data=await f.text();if(model?.tag===tag)emit('#load',data)}catch{notice('This file couldn’t be read.')}
 });
 const load=command(drawer,'quiet','Reload','load',()=>picker.click(),'Reload preset');
 const inspect=command(drawer,'quiet',model.inspect?'Close details':'Inspect','inspect',()=>emit('#inspect'),'Inspect / adopt');
 inspect.setAttribute('aria-expanded',model.inspect);
 for(const [b,k] of [[save,'save'],[load,'load'],[inspect,'inspect'],[compare,'compare']])b.dataset.key=k
}
function laboratory(area){
 const group=model.group,keys=Object.keys(model.fields);
 const partOf=keys=>keys.filter(k=>field(k));
 const counted=new Set();
 function many(parent,params,draw=true){
  let checks;
  for(const k of partOf(params)){
   if(counted.has(k))continue;
   counted.add(k);
   const f=field(k);
   if(f.kind!=='check')checks=null;
   switch(f.kind){
    case 'check':checks??=el('div','checks',parent);check(checks,k);break;
    case 'choice':option(parent,k);break;
    case 'color':pigment(parent,k);break;
    default:numeric(parent,k,draw)
   }
  }
 }
 function groupOf(name,params,tip){
  if(!partOf(params).length)return;
  const [part]=section(area,name,tip);
  many(part,params);
 }
 const warn=el('div','reading',area,'Adjust a value to return to your edit.');
 refresh(()=>{warn.hidden=!model.baseline});
 if(group==='Environment'){
  const [part,head]=section(area,'Burst');
  if(model.shared)el('span','note',head,'All four previews');
  else{
   const aim=command(head,'textBtn','Aim in scene',null,()=>emit('#aim'),'Place the burst on the 3D preview');
   aim.dataset.key='aim';
   refresh(()=>{
    aim.setAttribute('aria-pressed',String(model.aiming));
    aim.textContent=model.aiming?'Done aiming':'Aim in scene'
   })
  }
  art(part,'burst_height');
  const caption=el('div','legend',part);
  const l=el('span','',caption,'Lift the spark');const r=el('span','',caption,'Pull the sides to spread');
  l.prepend(draw(el('i',''),icon('<path d="M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4"/>')));
  r.prepend(draw(el('i',''),icon('<path d="M2 12h20M6 8l-4 4 4 4M18 8l4 4-4 4"/>')));
  function pair(parent,left,right){
   const row=el('div','pair',parent);
   for(const [k,label] of [left,right]){
    const n=numeric(row,k,false);if(n){counted.add(k);n.querySelector('.fieldName').textContent=label}
   }
  }
  pair(part,['burst_height','Height'],['spread','Spread']);
  many(part,['burst_offset','size','speed','spin']);
  const [air]=section(area,'Air & ground','Drag either point');
  conditions(air);
  pair(air,['wind','Wind'],['friction','Friction']);
  pair(air,['gravity','Gravity'],['bounce','Bounce']);
  many(air,['drag']);
  groupOf(model.event==='shot'?'Recoil':'Breakup',['fracture','fracture_material','fragmentation','contents','secondary','debris','secondary_delay','recoil','recovery','occluder']);
  const [dice]=section(area,'Reproduce a blast');
  many(dice,['seed'],false)
 }else if(group==='Appearance'){
  const [part,head]=section(area,'Flame & smoke');
  const swatches=el('div','paints',part);
  many(swatches,['fire_color','smoke_color']);
  many(part,['effect_scale','density','opacity']);
  groupOf('Fireball',['fireball_shape','fireball_width','fireball_rise','fireball_heat']);
  groupOf('Smoke',['smoke_body','smoke_drift']);
 }else if(group==='Timing'){
  groupOf('Playback',['animation_rate']);
  const [cue]=section(area,'Start times','Drag a marker');
  cueSheet(cue,counted);
  groupOf('Duration',['flash_decay','fire_life','smoke_life']);
 }else if(group==='Setup'){
  const [part]=section(area,'Starting point');
  if(field('study')){openStudies(part);counted.add('study')}

  groupOf('Atlas',['interpolation','light_setup','atlas_easing','atlas_backlight','atlas_temperature','atlas_depth_fade'])
 }else if(group==='Layers'){
  groupOf('Explosion',['fire','smoke','sparks','flash','dust','scorch','shockwave','ring_style']);
  groupOf('Finishing effects',['streaks','cloud_accents','flare','distortion','shake','sound']);
  groupOf('Fragments',['fines','fragment_heat','fragment_flex','fragment_wake']);
 }else if(group==='Motion'){
  groupOf('Smoke',['lift']);groupOf('Particles',['gpu_turbulence','gpu_attractor','gpu_collider','gpu_subemit','gpu_trails'])
 }
 const leftovers=keys.filter(k=>!counted.has(k));
 if(leftovers.length)groupOf(group,leftovers);
 const foot=el('div','foot',surface);
 if(group==='Environment'){
  const shuffle=command(foot,'hold','Shuffle environment','roll',()=>emit('#shuffle'),'Shuffle environment');
  shuffle.dataset.key='shuffle';
 }else{
  const replay=command(foot,'hold','Shuffle effects','roll',()=>emit('#effects'),'Shuffle effects');
  replay.dataset.key='shuffleEffects'
 }
 const reset=command(foot,'quiet','Reset section','undo',()=>emit('#reset'),'Reset section');
 reset.dataset.key='resetGroup';reset.disabled=keys.filter(k=>k!=='study').length===0
}
function tabbar(){
 const top=el('div','tuneTop',surface);
 const base=el('div','pinBar',top);
 const point=command(base,'textBtn','See impact','play',()=>emit('#moment'),'Pause on the impact at 0.40 seconds');
 point.dataset.key='moment';
 const note=el('span','note',base);
 const pin=command(base,'quiet','Pin baseline',null,()=>emit('#pin'));
 pin.dataset.key='pin';
 const compare=command(base,'quiet','Compare',null,()=>emit('#compare'));
 compare.dataset.key='baseline';
 refresh(()=>{
  point.hidden=!model.atStart||model.baseline||model.aiming;
  note.hidden=!point.hidden;
  note.textContent=model.baseline?'Baseline':model.aiming?(field('burst_offset')?'Drag the target':'Drag up or down'):'Live edits';
  compare.disabled=!model.pinned;
  compare.textContent=model.baseline?'Back to edit':'Compare';
  compare.setAttribute('aria-pressed',String(model.baseline))
 });
 const tabs=el('div','sections',top);tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Tune');
 for(const key of model.sections){
  const b=button(tabs,'',key==='Appearance'?'Look':key,()=>emit('#section',key),key==='Appearance'?'Look':key);
  b.dataset.key='tab-'+key;
  if(key==='Environment')b.innerHTML='<span class="wideName">Environment</span><span class="shortName">Physics</span>';
  b.setAttribute('aria-pressed',String(model.group===key))
 }
}
const peg=button(document.body,'','',null,'Place burst in scene');
peg.id='placeOrigin';peg.hidden=true;
peg.innerHTML=`<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="15" stroke="#10232c" stroke-width="5"/><circle cx="26" cy="26" r="15" stroke="#ffcb73" stroke-width="2.5"/><path d="M26 4v11m0 22v11M4 26h11m22 0h11" stroke="#19272c" stroke-width="5"/><path d="M26 4v11m0 22v11M4 26h11m22 0h11" stroke="#fff0cc" stroke-width="2"/><circle cx="26" cy="26" r="5.5" fill="#ffba58" stroke="#1a2223" stroke-width="2"/></svg>`;
let targetSpot=null;
function marker(data){
 targetSpot=data?JSON.parse(data):null;
 positionMarker()
}
function positionMarker(){
 if(!targetSpot||!geometry||shielded||!model||model.type!=='lab'||surface.hidden){peg.hidden=true;return}
 const [x,y,side,grazing,outside]=targetSpot,r=canvas.getBoundingClientRect(),l=r.left+x*r.width/geometry[4],t=r.top+y*r.height/geometry[5];
 const horizontal=side&&!grazing;
 peg.hidden=t<r.top||t>=r.bottom||l<r.left||l>=r.right;
 peg.style.left=l+'px';peg.style.top=t+'px';peg.style.cursor=horizontal?'move':'ns-resize';
 peg.title=outside?'Drag back into view':horizontal?'Drag the burst across the object. Use arrow keys for 5 cm steps.':'Drag vertically to set burst height.';
 peg.setAttribute('aria-label',peg.title);peg.dataset.axes=horizontal?'xy':'y'
}
gesture(peg,e=>{
 if(!targetSpot)return false;
 e.preventDefault();return {start:targetSpot.slice(0,2),r:canvas.getBoundingClientRect()}
},(s,e,x,y)=>{
 if(!geometry)return;
 s.point=[s.start[0]+x*geometry[4]/s.r.width,s.start[1]+y*geometry[5]/s.r.height];
 emit('#point',s.point,false)
},s=>{if(s.point&&model?.aiming)emit('#point',s.point)});
peg.onkeydown=e=>{
 if(e.key==='Escape'){emit('#aim');e.preventDefault();return}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  if(peg.dataset.axes==='xy')keys(e,'burst_offset')
 }else keys(e,'burst_height');
 e.stopPropagation()
};
function guideScroll(area){
 const foot=surface.querySelector('.foot'),files=surface.querySelector('.files');
 let dest=0,previous='';
 const control=command(foot,'more','More','arrow',()=>{
  area.scrollTop=dest;
  update()
 });
 control.dataset.key='more';
 if(files)foot.insertBefore(control,files);
 const hot=foot.querySelector('.hold span:last-child'),backup=hot.textContent;
 const soft=foot.querySelector('.quiet span:last-child'),keep=soft.textContent;
 const viewable=()=>area.scrollHeight-area.clientHeight;
 function update(){
  if(!area.isConnected)return;
  const y=area.scrollTop,high=area.clientHeight,maximum=viewable();
  const visible=high>0&&maximum>7;
  foot.classList.toggle('canScroll',visible);
  control.hidden=!visible;
  const short=visible&&surface.clientWidth<370;
  hot.textContent=visible&&model.type==='lab'?model.group==='Environment'?'Shuffle setup':'Shuffle effects':visible&&short?'Hold to compare':backup;
  if(recent)hot.textContent='Reference';
  soft.textContent=visible&&model.type==='lab'?'Reset':keep;
  // Keep rows whole above the fixed actions on entry. Native scrolling takes
  // over as soon as the user starts browsing, including keyboard focus.
  const begin=area.getBoundingClientRect().top;
  let trim=0;
  if(visible&&y<1&&!surface.classList.contains('peek')){
   const low=begin+high;
   const units=area.querySelectorAll('.partHead,.number,.check,.cast,.performers,.between,.directions>.segments,.selectRow,.startStudy,.cueTime,.styleRow,.legend,.cueGrid button');
   for(const row of units){
    const r=row.getBoundingClientRect();
    if(r.top<low&&r.bottom>low+1&&r.height<53){
     trim=Math.ceil(low-r.top);
     break
    }
   }
  }
  const cut=trim?'inset(0px 0px '+trim+'px 0px)':'';
  if(area.style.clipPath!==cut)area.style.clipPath=cut;
  if(!visible)return;
  const list=[...area.querySelectorAll('.part')].map(n=>[n.getBoundingClientRect().top-begin+y,n.querySelector('h3').textContent]);
  const end=y+high,top=maximum-y<8;
  const mark=list.find(([pos])=>pos>y+22&&pos+145>end&&pos<end+60);
  const next=mark?.[1];
  const names={'Air & ground':'Air & ground','Reproduce a blast':'Seed','Finishing effects':'Effects','Light & surface':'Light','Camera & surface':'Camera','Take details':'Details'};
  const title=top?'Top':next?names[next]||next:'More';
  // New content starts after a complete row of the previous view, including
  // any partial row deferred on entry. A section below the fold cannot skip it.
  const boundary=end-trim-44;
  dest=top?0:Math.min(maximum,Math.max(y+26,mark?Math.min(mark[0],boundary):boundary));
  control.classList.toggle('up',top);
  if(previous!==title){
   control.querySelector('span:last-child').textContent=title;
   control.setAttribute('aria-label',top?'Back to top':'Scroll to '+(next||'more controls'));
   previous=title
  }
 }
 scrollWatch=new ResizeObserver(update);
 scrollWatch.observe(area);
 for(const part of area.children)scrollWatch.observe(part);
 area.addEventListener('scroll',update,{passive:true});
 update()
}
function cueSheet(part,keys){
 const info=[['flash_offset','Flash','#ffcb78'],['cloud_offset','Cloud','#c1d5db'],['streak_offset','Streaks','#f28c5c'],['audio_offset','Sound','#a2e0bd']];
 const row=el('div','cueTime',part);
 const rule=el('div','timings',row);
 for(const [t,name] of [[0,'Impact'],[.5,'½ s'],[1,'1 s']]){
  const mark=el('span','',rule,name);mark.style.left=((t+.15)/1.15*100)+'%'
 }
 for(const [k,label,tint] of info){
  if(!field(k))continue;
  const f=field(k);keys.add(k);
  const n=numeric(part,k,false);n.classList.add('soundLine');
  n.querySelector('.fieldName').textContent=label;
  const track=el('div','timeLine');n.insertBefore(track,n.querySelector('.revert'));
  const pin=el('div','cuePin',track);
  track.style.setProperty('--cueInk',tint);
  track.style.setProperty('--low',(f.lo+.15)/1.15*100+'%');track.style.setProperty('--high',(f.hi+.15)/1.15*100+'%');
  track.setAttribute('role','slider');track.tabIndex=0;
  track.setAttribute('aria-label',f.label+' relative to impact');track.setAttribute('aria-valuemin',f.lo);track.setAttribute('aria-valuemax',f.hi);
  track.title='Drag to set '+label.toLowerCase()+' delay';track.dataset.key='onset-'+k;
  track.addEventListener('keydown',e=>keysForCue(e,k));
  function keysForCue(e,id){
   if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();nudge(id,['ArrowUp','ArrowRight'].includes(e.key)?1:-1)
   }
  }
  refresh(()=>{
   pin.style.left=((val(k)+.15)/1.15*100)+'%';
   track.setAttribute('aria-valuenow',val(k));
   track.setAttribute('aria-valuetext',fmt(k,val(k))+' seconds');
  });
  gesture(track,()=>({r:track.getBoundingClientRect()}),(s,e)=>{
   change(k,snap(k,(e.clientX-s.r.left)*1.15/s.r.width-.15),false)
  },()=>change(k,val(k)),0)
 }
}
function openStudies(parent){
 const notes=['Cool light behind a foreground screen','Low ring with a surface flash','Fireball 1.80 m above the starting point','Wind carries the smoke for 3.6 s','Rigid chunks and a dusty break'];
 const fields=field('study');
 for(let i=1;i<fields.opts.length;i++){
  const b=button(parent,'startStudy','',()=>change('study',i),fields.opts[i]);
  b.dataset.key='study'+i;
  const mark=el('span','vignette',b);
  const tile=el('span','studyTitle',b);
  el('strong','',tile,fields.opts[i]);el('small','',tile,notes[i-1]);
  const gold='#ffc475',white='#ffebb8',haze='#729494';
  let lines=ink('M2 39H76','#627d80',1)+path('M5 38 18 29H61L75 38Z','#314d55')+ink('M12 32h55M26 29l-4 8m26-8 4 8','#4d6869',.7);
  const flash=(x,y,r)=>layer(`translate(${x} ${y}) scale(${r})`,repeat(11,j=>layer(`rotate(${j*32.7})`,path('M-2 1 0-16 2 0Z',j%3?gold:'#eb873e')))+disc(0,0,7,white));
  if(i===1)lines+=disc(38,21,16,'#437a85')+disc(38,21,11,'#90c7d3')+flash(39,23,.8)+path('M40 6h12v31H40Z','#1c343d')+ink('M40 36V7','#96c2cd',1.7);
  if(i===2)lines+=`<ellipse cx="39" cy="32" rx="32" ry="5" fill="none" stroke="#ebb470" stroke-width="1.5"/>`+flash(39,29,1)+ink('M28 25 17 16M48 24 61 16M39 16V8',gold,1.4);
  if(i===3)lines+=disc(39,16,14,'none',`stroke="${gold}"`)+flash(39,16,.8)+ink('M39 30v7M18 36h41',gold,1,'stroke-dasharray="2 3"')+ink('M20 12 12 6M59 12 66 6','#efa676',1);
  if(i===4)lines+=repeat(7,j=>disc(36+j+Math.sin(j*4)*3,31-j*3.7,3+j*1.05,haze,`opacity="${1-j*.083}"`))+flash(35,33,.46)+ink('M50 8h13M52 12h7',haze,1.5);
  if(i===5)lines+=repeat(12,j=>layer(`translate(${14+(j*17%51)} ${33-(j*13%25)}) rotate(${j*55})`,path('M-4-4H3L4 3H-4Z',j%3?haze:gold)+path('M3 3 6 1 5-5 3-4Z','#4c6d70')))+flash(39,31,.5);
  draw(mark,vector(78,45,lines));inline(b,'play')
 }
}

// A single stroke is one edit, irrespective of how many subjects it crosses.
// The engine owns the take, the poses, the camera projection and undo history.
const roleNames=['Idle','Walk','Run'];
const roleTints=['#ffd285','#a7ebc8','#a5d5ff'];
const isGroup=()=>model?.type==='motion'&&model.groupCount>1;
const varied=()=>isGroup()&&val('arrangement')!==0;
function actors(area){
 const [part,head]=section(area,'Actors');
 part.classList.add('ensemble');
 const amount=segments(head,'density',[[0,'1'],[1,'20'],[2,'100']],'Actors');
 const options=el('div','directions',part);
 segments(options,'arrangement',[[0,'Together'],[1,'In waves'],[2,'Mixed']],'How the actors move');
 const same=el('p','castHelp',options,'Everyone follows the same take.');
 const wave=el('div','wave',options);
 numeric(wave,'stagger',false);
 const replayRow=el('div','between',wave);
 el('span','castHelp',replayRow,'First row to last');
 command(replayRow,'textBtn','Start wave','replay',()=>emit('#wave')).dataset.key='startWave';
 const mixed=el('div','casting',options);
 const swatches=el('div','performers',mixed);
 swatches.setAttribute('role','group');
 swatches.setAttribute('aria-label','Assign a gait in the scene');
 const brushes=roleNames.map((role,i)=>{
  const b=button(swatches,'performer','',()=>emit('#brush',i),'Assign '+role.toLowerCase());
  b.dataset.key='cast'+i;
  b.style.setProperty('--gait',roleTints[i]);
  const hint=i===2?ink('M3 22h14M1 29h10M7 36h7',roleTints[i],2):i===1?ink('M7 30h6',roleTints[i],2):'';
  const animal=layer(`translate(${i===2?44:39} ${i===2?45:48}) rotate(${i===2?10:0}) scale(.69)`,mount(model.subject,[1,.52,.05][i],[0,-.74,1][i],i===2));
  draw(el('span','pose',b),vector(80,53,hint+animal));
  const label=el('span','gaitLabel',b);
  el('i','keyShape',label).dataset.role=i;
  el('span','',label,role);
  const number=el('b','',label);
  return {b,number}
 });
 const tools=el('div','between',mixed);
 const shuffle=command(tools,'textBtn','Shuffle','roll',()=>emit('#mix'),'Shuffle gaits and timing');
 const undo=command(tools,'textBtn','Undo','undo',()=>emit('#undoCast'),'Undo the last stroke or shuffle');
 const done=command(tools,'textBtn finish','Done','tick',()=>emit('#brush',-1),'Finish assigning gaits');
 shuffle.dataset.key='shuffleCast'; undo.dataset.key='undoCast'; done.dataset.key='castDone';
 const help=el('p','castHelp',mixed);
 help.setAttribute('aria-live','polite');
 let previous,rememberCount,roleList;
 refresh(()=>{
  const multiple=isGroup(),pattern=val('arrangement');
  const editing=model.pen>=0;
  options.hidden=!multiple;
  amount.title=model.mode===3?'100-actor preview. Choose Candidate to change the cast size.':'Number of actors';
  same.hidden=pattern!==0;wave.hidden=pattern!==1;mixed.hidden=pattern!==2;
  if(roleList!==model.roles){
   roleList=model.roles;
   const tally=[0,0,0];for(const r of roleList)tally[+r]++;
   brushes.forEach(({b,number},i)=>{
    number.textContent=tally[i];
    b.setAttribute('aria-label','Assign '+roleNames[i].toLowerCase()+', '+tally[i]+' actors')
   });
  }
  brushes.forEach(({b},i)=>b.setAttribute('aria-pressed',String(model.pen===i)));
  undo.disabled=!model.canUndo;
  done.hidden=!editing;
  const instruction=editing?['Tap or drag to let actors rest.','Tap or drag to make actors walk.','Tap or drag to make actors run.'][model.pen]:'Pick a gait, then paint the actors in the scene.';
  if(help.textContent!==instruction)help.textContent=instruction;
  const open=multiple&&((rememberCount<=1&&!recent&&model.mode!==0)||pattern!==previous&&previous!==undefined);
  rememberCount=model.groupCount;previous=pattern;
  if(open)requestAnimationFrame(()=>{
   if(!area.isConnected||options.hidden||recent)return;
   const r=part.getBoundingClientRect(),slot=area.getBoundingClientRect();
   if(r.bottom>slot.bottom||r.top<slot.top)area.scrollTop+=r.top-slot.top
  });
 });
}
const plane=el('div','',document.body);
plane.id='castPlane';plane.hidden=true;
plane.setAttribute('role','group');plane.tabIndex=-1;
let currentStage,targets=[],cursor=null,activeMember=0;
function stage(payload){
 if(!payload){
  plane.hidden=true;plane.replaceChildren();currentStage=null;targets=[];cursor=null;
  return
 }
 currentStage=JSON.parse(payload);
 const {actors,brush}=currentStage;
 plane.setAttribute('aria-label','Assign '+roleNames[brush].toLowerCase()+'. Move with arrow keys and press Space to apply. Escape to finish.');
 plane.style.setProperty('--brush',roleTints[brush]);plane.dataset.brush=brush;
 const old=new Map(targets.map(t=>[t.id,t]));
 targets=actors.map(([id,u,v,role])=>{
  const item=old.get(id)?.item||button(plane,'target','');
  if(!item.dataset.member){
   item.dataset.member=id;
   item.addEventListener('focus',()=>selectMember(id));
   item.addEventListener('click',e=>{if(!e.detail)emit('#paint',[id])})
  }
  item.dataset.role=role;
  item.style.setProperty('--assigned',roleTints[role]);
  const title='Actor '+(id+1)+', '+roleNames[role]+'. Set to '+roleNames[brush].toLowerCase();
  item.setAttribute('aria-label',title);
  item.classList.remove('pending');old.delete(id);
  return {id,u,v,role,item}
 });
 for(const {item} of old.values())item.remove();
 plane.classList.toggle('dense',model.groupCount>=100);
 selectMember(targets.some(t=>t.id===activeMember)?activeMember:targets[0]?.id);
 positionCast();
}
function selectMember(id){
 activeMember=id;
 for(const t of targets)t.item.tabIndex=t.id===id?0:-1
}
function positionCast(){
 if(!currentStage)return;
 const [x,y,w,h,ww,wh]=currentStage.rect,r=canvas.getBoundingClientRect(),width=w*r.width/ww,height=h*r.height/wh;
 Object.assign(plane.style,{left:(r.left+x*r.width/ww)+'px',top:(r.top+y*r.height/wh)+'px',width:width+'px',height:height+'px'});
 plane.hidden=shielded||surface.hidden||!isGroup();
 let nearest=62;
 for(const t of targets){
  t.x=t.u*width;t.y=t.v*height;
  for(const other of targets){
   if(other===t)continue;
   const distance=Math.hypot((t.u-other.u)*width,(t.v-other.v)*height);
   if(distance>3)nearest=Math.min(nearest,distance)
  }
  t.item.style.left=t.x+'px';t.item.style.top=t.y+'px'
 }
 plane.style.setProperty('--dia',Math.round(cap(nearest*.87,9,48))+'px');
 plane.classList.toggle('mini',nearest<27);
 for(const t of targets)t.radius=cap(nearest*.79,10,54)
}
function nearestActor(x,y,from){
 let dist=Infinity,choice=null;
 for(const t of targets){
  let delta;
  if(from){
   const dx=t.x-from.x,dy=t.y-from.y;
   const along=dx*x+dy*y,cross=Math.abs(dx*y-dy*x);
   if(along<2||cross>along*1.3)continue;
   delta=along+cross*2.5
  }else{
   delta=Math.hypot(x-t.x,y-t.y);
   if(delta>t.radius)continue
  }
  if(delta<dist){dist=delta;choice=t}
 }
 return choice
}
function hover(subject){
 if(cursor===subject)return;
 cursor?.item.classList.remove('aimed');subject?.item.classList.add('aimed');cursor=subject
}
plane.addEventListener('pointerleave',()=>hover(null));
plane.addEventListener('pointermove',e=>{
 if(e.buttons)return;
 const r=plane.getBoundingClientRect();
 hover(nearestActor(e.clientX-r.left,e.clientY-r.top))
});
function cover(s,e){
 if(s.stage!==currentStage)return;
 const x=e.clientX-s.left,y=e.clientY-s.top;
 const dx=x-(s.x??x),dy=y-(s.y??y);
 const steps=Math.ceil(Math.hypot(dx,dy)/4)||1;
 for(let i=1;i<=steps;i++){
  const t=nearestActor(x-dx*(1-i/steps),y-dy*(1-i/steps));
  if(t){
   t.item.classList.add('pending');
   s.ids.add(t.id)
  }
 }
 s.x=x;s.y=y
}
gesture(plane,e=>{
 const {left,top}=plane.getBoundingClientRect();
 const t=nearestActor(e.clientX-left,e.clientY-top);
 if(t)selectMember(t.id);
 e.preventDefault();
 return {stage:currentStage,left,top,ids:new Set()}
},cover,(s,e)=>{
 if(e.type==='pointerup'&&s.stage===currentStage){
  cover(s,e);
  const ids=[...s.ids].filter(id=>Number(model.roles[id])!==s.stage.brush);
  if(ids.length){emit('#paint',ids);return}
 }
 for(const t of targets)t.item.classList.remove('pending')
},0);
plane.addEventListener('keydown',e=>{
 const vector={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(vector){
  e.preventDefault();
  const here=targets.find(t=>t.id===activeMember);
  if(here)nearestActor(...vector,here)?.item.focus({preventScroll:true})
 }
 e.stopPropagation()
});
plane.addEventListener('keyup',e=>e.stopPropagation());
addEventListener('keydown',e=>{
 if(!currentStage||plane.hidden||e.target.matches('input,select,textarea')||document.querySelector('dialog[open]'))return;
 if(e.key==='Escape'){
  e.preventDefault();e.stopImmediatePropagation();
  surface.querySelector('[data-key="cast'+model.pen+'"]')?.focus({preventScroll:true});
  emit('#brush',-1)
 }else if((e.metaKey||e.ctrlKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){
  e.preventDefault();e.stopImmediatePropagation();emit('#undoCast')
 }
},true);

})();

(()=>{
'use strict';
const $=id=>document.getElementById(id), on=(id,f)=>$(id).addEventListener('click',f);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v)),round=(v,step=.05)=>+(Math.round(v/step)*step).toFixed(3);
const labels=['Left','Right'], board=$('scene'), canvas=$('canvas'), popup=$('flyout');
const icon=name=>`<svg aria-hidden="true"><use href="#${name}"/></svg>`;
const basis=[.47,.84,8.1,1.11];
const suite=window.GameDevSuite, setupLocation=location.hash==='#position';
let spec,recipes,current=null,serial=0,queue='',solo=-1,camera=basis.slice(),editing=false;
let tick=26,playing=false,placement=-1,latched=0,precision=1,fly,carry,drag,pauseTimer,loading,firstPose=true,returnFrame=26;
const narrow=()=>innerWidth<700, pair=()=>solo<0;
const line=(msg,bad=false)=>{
 clearTimeout(pauseTimer);
 $('notice').textContent=msg;
 $('notice').hidden=false;
 pauseTimer=setTimeout(()=>$('notice').hidden=true,bad?6500:2400);
};
const failure=msg=>{
 clearTimeout(loading);playing=false;
 $('wait').textContent=msg;
 $('loading').hidden=false;
 document.body.dataset.problem=msg;
};
function dims(){
 const r=board.getBoundingClientRect();
 const ratio=editing?(r.width>=650&&r.height<505?clamp(Math.max(1140/r.width,490/r.height),1,1.6):1):Math.min(devicePixelRatio||1,2,2880/r.width,1620/r.height);
 const w=Math.max(4,2*Math.round(r.width*ratio/2)),h=Math.max(4,Math.round(r.height*ratio));
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
}
function request(extra){
 if(!spec||(suite&&!suite.usingCompare()))return;
 const view=camera.slice(),aspect=board.clientWidth/board.clientHeight/(pair()?2:1);
 view[2]=clamp(view[2]*clamp(1.01/aspect,1,1.65),3.6,14);
 queue=JSON.stringify({serial:++serial,tick,recipes,camera:view,solo,scale:playing||drag?precision:1,...extra});
 document.body.dataset.pending=String(serial);
}
function labelChanges(){
 const a=recipes[0],b=recipes[1];
 const alt=a.structure===b.structure||a.burst_offset!==0||b.burst_offset!==0||a.burst_height+b.burst_height>0;
 for(const [i,r] of recipes.entries()){
   let bits=[];
   if(alt){
    let x=r.structure==='test_block'?0:r.burst_offset;
    bits.push(Math.abs(x)<.001?'Center':Math.abs(x).toFixed(2)+' m '+(x>0?'right':'left'));
    if(r.burst_height>.001)bits.push(r.burst_height.toFixed(2)+' m up');
   }
   if(a.size!==b.size||r.size!==spec.seed.size)bits.push(r.size.toFixed(2)+'× blast');
   if(a.gravity!==b.gravity||r.gravity!==spec.seed.gravity)bits.push(r.gravity.toFixed(2)+'× gravity');
   if(r.technique!==spec.seed.technique)bits.push(spec.technique_labels[spec.techniques.indexOf(r.technique)]);
   const el=$('delta'+i);
   el.textContent=bits.join(' · ');el.hidden=!bits.length;el.title=el.textContent;
 }
}
function renderControls(){
 labelChanges();
 $('quickFire').innerHTML=icon(playing?'stop':'burst')+'<b>'+(playing?'Pause':pair()?'Fire both':'Fire')+'</b>';
 const run=playing?'Pause':'Play';
 $('play').innerHTML=icon(playing?'stop':'go')+`<b>${run}</b>`;
 $('play').setAttribute('aria-label',run);
 $('fire').querySelector('b').textContent=pair()?'Fire both':'Fire';
 $('copy').textContent=pair()?'Compare setups':'Compare';
 $('copy').hidden=!pair()&&narrow();
 document.body.dataset.solo=String(solo);
 for(let i=0;i<2;i++){
   const recipe=recipes[i], name=spec.labels[spec.structures.indexOf(recipe.structure)], side=labels[i];
   $('label'+i).textContent=name;
   $('pick'+i).setAttribute('aria-label',`${side} object, ${name}`);
   $('set'+i).setAttribute('aria-label',(i===placement?'Finish placing blast':'Move blast')+` on ${side.toLowerCase()} ${name.toLowerCase()}`);
   $('set'+i).setAttribute('aria-pressed',i===placement);
   $('set'+i).querySelector('span').textContent=i===placement?'Done':'Move blast';
   $('set'+i).title=(i===placement?'Finish placing blast':'Move blast');
   $('zone'+i).classList.toggle('place',i===placement);
   $('target'+i).hidden=i!==placement;
   const label=pair()?'View alone':narrow()?'View '+labels[1-i].toLowerCase()+' object':'Compare objects';
   $('solo'+i).innerHTML=narrow()?'Switch':icon(pair()?'extend':'twins');
   $('solo'+i).title=label;$('solo'+i).setAttribute('aria-label',`${label} · ${side}`);
 }
 $('hint').hidden=placement<0;
 if(placement>=0)$('hint').textContent=recipes[placement].structure==='test_block'?'Drag up or down to set the height.':'Drag the target, then fire.';
}
function showTime(frame){
 if(document.activeElement!==$('number'))$('number').value=frame;
 $('elapsed').textContent=(frame/60).toFixed(2)+' s';
 $('before').disabled=frame===0;
 $('after').disabled=frame===360;
 $('scrub').value=frame;
 $('scrub').setAttribute('aria-valuetext',`Frame ${frame}, ${(frame/60).toFixed(2)} seconds`);
 $('film').style.setProperty('--at',(frame/3.6)+'%');
}
function stop(){
 playing=false;
 clearTimeout(carry);
 placement=-1;
}
function seek(n){
 stop();tick=clamp(Math.round(n),0,360);
 showTime(tick);renderControls();request();
}
function play(fromStart=false){
 if(!fromStart&&playing){seek(current?.tick??tick);return}
 clearTimeout(carry);
 if(fromStart||tick===360||placement>=0)tick=0;
 placement=-1;playing=true;latched=0;
 showTime(tick);renderControls();request();
}
function arrive(output){
 const receipt=JSON.parse(output);
 if(receipt.serial!==serial||editing||(suite&&!suite.usingCompare()))return;
 current=receipt;labelChanges();
 document.body.dataset.frame=receipt.tick;
 document.body.dataset.ready=String(receipt.serial);
 showTime(receipt.tick);
 for(let [i,v] of receipt.views.entries()){
    if(!v.anchor)continue;
    const panel=$('zone'+i);
    panel.dataset.origin=v.origin.map(n=>n.toFixed(2)).join(',');
    panel.dataset.sample=v.sample;
    panel.dataset.released=v.released;
    panel.dataset.subject=v.subject;
    if(placement===i&&!drag)position(i,v.anchor);
 }
 if(firstPose){
   firstPose=false;
   request();
   return;
 }
 clearTimeout(loading);
 if(suite)suite.compareShown();else $('loading').hidden=true;
 if(!playing)return;
 const now=performance.now(), rate=+$('speed').value;
 if(receipt.tick>=360){seek(360);return}
 if(!latched)latched=now;
 const ms=now-latched;
 if(ms>160&&precision>.6)precision=.6;
 const advance=()=>{
   if(!playing||receipt.serial!==serial)return;
   let delta=Math.min(8,Math.floor((performance.now()-latched)*rate*.060));
   if(delta<1){carry=setTimeout(advance,Math.max(3,(1000/60/rate)-(performance.now()-latched)));return}
   if(delta>=8)latched=performance.now();else latched+=delta*1000/60/rate;
   let next=Math.min(360,receipt.tick+delta);
   for(let event of [12,26])if(receipt.tick<event&&next>event)next=event;
   tick=next;request();
 };
 advance();
}
function position(i,uv){
 const target=$('target'+i);
 target.style.left=100*uv[0]+'%';
 target.style.top=100*uv[1]+'%';
}
function soloMode(i){
 foldRack();
 stop();
 solo=i;renderControls();request();
}
function startPlacing(i){
 foldRack();
 if(placement===i){seek(returnFrame);return}
 if(placement===-1)returnFrame=current?.tick??tick;
 camera[2]=Math.max(6.8,camera[2]);camera[0]=clamp(camera[0],-1.12,1.12);camera[1]=Math.min(camera[1],1.21);
 stop();placement=i;tick=0;
 if(current?.views[i].anchor)position(i,current.views[i].anchor);
 showTime(tick);renderControls();request();$('target'+i).focus({preventScroll:true});
}
function openEditor(i){
 stop();tick=current?.tick??tick;renderControls();
 request({edit:i});
}
const bridge=window.ExplosionRange={
 valid(){return !!current&&document.body.dataset.pending===document.body.dataset.ready&&!firstPose},
 choose(k){
  if(!spec||editing)return;
  if(k==='position')positionStudy();
  if(/^over\d+$/.test(k))seek(+k.slice(4));
  if(k==='savedEffects')menu($('file'),files);
 },
 present(){
  if(!spec||editing)return;
  if(narrow()&&pair())solo=1;
  dims();renderControls();showTime(tick);request()
 },
 suspend(){
  if(!spec||editing)return;
  close();foldRack();if(playing)tick=current?.tick??tick;
  stop();queue='';renderControls();$('notice').hidden=true;
 },
 opened(data){
   spec=JSON.parse(data);
   document.body.dataset.engine=spec.version;
   recipes=[{...spec.seed},{...spec.seed,structure:'brick_shed'}];
   const key=suite?.scene()||'';
   if(/^over\d+$/.test(key))tick=+key.slice(4);
   if(suite?.labSetting())recipes[0]={...suite.labSetting()};
   if(suite?key==='position':setupLocation){
    recipes[0]={...spec.seed,structure:'brick_shed'};recipes[1].burst_offset=1;
    camera=[.24,.75,8.95,1.16];
   }
   if(narrow())solo=1;
   dims();renderControls();showTime(tick);request();
 },
 take(){const raw=queue;queue='';return raw},
 rendered:arrive,
 report(msg){
  if(!$('loading').hidden)failure(msg);
  else{stop();renderControls();line(msg,true)}
 },
 editing(i){
   editing=true;
   $('head').hidden=true;$('editHead').hidden=false;
   $('editTitle').textContent='Editing '+labels[i].toLowerCase()+' object';
   document.body.classList.add('editing');if(suite)suite.size();else dims();
   canvas.tabIndex=0;canvas.focus({preventScroll:true});
 },
 returned(i,raw,time){
   editing=false;
   $('head').hidden=false;$('editHead').hidden=true;
   document.body.classList.remove('editing');
   canvas.removeAttribute('tabindex');
   dims();
   let result=JSON.parse(raw);
   if(result.structure){recipes[i]=result;tick=Math.round(time)}
   seek(tick);
 },
 loaded(i,raw){recipes[i]=JSON.parse(raw);seek(tick)}
};
function close(restore=false){
 if(!fly)return;
 fly.setAttribute('aria-expanded','false');
 if(restore)fly.focus({preventScroll:true});
 popup.hidden=true;popup.replaceChildren();fly=null;
}
function menu(anchor,fn){
 if(tuning>=0){foldRack();request()}
 const old=fly;close();
 if(old===anchor)return;
 if(playing)seek(current?.tick??tick);
 fly=anchor;fly.setAttribute('aria-expanded','true');
 const button=(label,cb,selected=false)=>{
   const b=document.createElement('button');b.textContent=label;
   if(selected)b.className='checked';
   b.onclick=()=>{close(true);cb()};
   popup.append(b);return b;
 };
 const text=(s,tag='p')=>{const p=document.createElement(tag);p.textContent=s;popup.append(p)};
 const rule=()=>popup.append(document.createElement('hr'));
 fn(button,text,rule);
 popup.hidden=false;
 const a=fly.getBoundingClientRect(),w=popup.offsetWidth,h=popup.offsetHeight;
 const x=clamp(a.left+w>innerWidth?a.right-w:a.left,8,innerWidth-w-8);
 const y=a.top>h+16&&a.bottom+h>innerHeight-10?a.top-h-6:a.bottom+6;
 popup.style.left=x+'px';popup.style.top=clamp(y,8,innerHeight-h-8)+'px';
 popup.scrollTop=0;
 popup.querySelector('button')?.focus({preventScroll:true});
}
function objectOptions(i,b,text,hr){
 const r=recipes[i];
 spec.labels.forEach((name,n)=>{
   let id=spec.structures[n];
   b(name,()=>{
    const old=r.structure;
    r.structure=id;if(id==='test_block')r.burst_offset=0;
    if(old!==id)seek(tick);
   },r.structure===id)
 });
 hr();
 if(suite?.labSetting())b('Use current Lab settings',()=>{recipes[i]={...suite.labSetting()};seek(tick)});
 b('Use '+labels[1-i].toLowerCase()+' settings',()=>copy(1-i));
 b('Original settings',()=>{
   recipes[i]={...spec.seed,structure:i===0?'test_block':'brick_shed'};seek(tick);
 });
 if(narrow())b('Presets…',()=>menu($('pick'+i),files));
}
function copy(i){
 recipes[1-i]={...recipes[i]};
 seek(tick);line('Both sides now use the '+spec.labels[spec.structures.indexOf(recipes[i].structure)].toLowerCase()+'.');
}
let tuning=-1;
function foldRack(){
 if(tuning<0)return;
 const was=tuning;
 tuning=-1;
 $('adjust').hidden=true;
 $('transport').hidden=false;
 $('knobs').replaceChildren();
 $('tune'+was).setAttribute('aria-expanded','false');
 $('tune'+was).textContent='Tune';
 dims();
}
function unfold(i){
 const was=tuning;
 foldRack();
 if(playing)tick=current?.tick??tick;
 if(placement!==-1)tick=returnFrame;
 stop();renderControls();
 if(i===was){request();return}
 tuning=i;
 $('transport').hidden=true;
 $('adjust').hidden=false;
 $('adjust').setAttribute('aria-label','Tuning the '+labels[i].toLowerCase()+' blast');
 $('tune'+i).setAttribute('aria-expanded','true');
 $('tune'+i).textContent='Tuning';
 const r=recipes[i],knobs=$('knobs');
 knobs.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
 const field=(key,name,units='×')=>{
   if(suite&&window.GameDevInspector){
    window.GameDevInspector.quick(knobs,key,name,r[key],spec.limits[key],v=>{r[key]=v;request()});
    return
   }
   const [min,max,step]=spec.limits[key],group=document.createElement('label');
   group.innerHTML=`<span>${name}</span><output></output><input type="range" aria-label="${name}" min="${min}" max="${max}" step="${step}" value="${r[key]}">`;
   const out=group.querySelector('output'),slider=group.querySelector('input');
   out.textContent=Number(r[key]).toFixed(2)+units;
   slider.oninput=()=>{
    r[key]=+slider.value;out.textContent=r[key].toFixed(2)+units;request();
   };
   knobs.append(group);
 };
 field('size',suite?'Scale':'Blast strength');
 field('gravity','Gravity');
 const group=document.createElement('label');
 group.innerHTML='<span>Effect</span><select aria-label="Effect technique"></select>'+icon('fold');
 const choice=group.querySelector('select');
 for(let n=0;n<spec.techniques.length;n++){
   const key=spec.techniques[n];
   if(!['volume','gpu'].includes(key))choice.add(new Option(spec.technique_labels[n],key,false,r.technique===key));
 }
 choice.onchange=()=>{r.technique=choice.value;request()};
 knobs.append(group);
 dims();request();
}
on('editor',()=>{let i=tuning;foldRack();openEditor(i)});
on('finish',()=>{let i=tuning;foldRack();seek(current?.tick??tick);$('tune'+i).focus({preventScroll:true})});
on('quickFire',()=>play(!playing));
let picker=0;
function save(i){
 const url=URL.createObjectURL(new Blob([JSON.stringify(recipes[i],null,2)],{type:'application/json'}));
 const el=document.createElement('a');el.href=url;el.download=recipes[i].structure+'-'+labels[i].toLowerCase()+'.json';
 el.click();setTimeout(()=>URL.revokeObjectURL(url),4000);
}
function positionStudy(){
 recipes[0]={...spec.seed,structure:'brick_shed'};
 recipes[1]={...recipes[0],burst_offset:1};
 camera=[.24,.75,8.95,1.16];solo=narrow()?1:-1;seek(26);
}
function files(b,text,rule){
 for(const i of [0,1]){
  const name=spec.labels[spec.structures.indexOf(recipes[i].structure)];
  text(labels[i]+' · '+name,'h2');
  b('Save preset…',()=>save(i));
  b('Load preset…',()=>{picker=i;$('infile').value='';$('infile').click()});
  rule();
 }
 b('Compare center and edge blasts',positionStudy);
 b('Restore original comparison',()=>{
  recipes=[{...spec.seed},{...spec.seed,structure:'brick_shed'}];camera=basis.slice();solo=narrow()?1:-1;
  seek(26);
 });
}
$('infile').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 if(f.size>8192){line('This preset is too large.',true);return}
 request({load:await f.text(),lane:picker});
};
function angles(b,text,rule){
 const cameras=[['Three-quarter',basis],['From above',[.54,1.31,8.9,.96]],['From the floor',[.07,.13,8.9,1.24]],['Close',[.44,.32,6.55,1.13]]];
 for(const [name,view]of cameras)b(name,()=>{camera=view.slice();request()},view.every((k,i)=>k===camera[i]));
 rule();text('Drag either view to turn both cameras. Scroll or pinch to zoom.');
}
function instructions(b,text,rule){
 text('Compare a blast','h2');
 text(narrow()?'Switch sides with the split-view icon. Both keep the same frame.':'Choose Compare setups, then move one blast. The other object stays at its original setting.');
 text('Choose Move blast, then drag the target. Fire starts from the intact objects. Done returns to the frame you were inspecting.');
 text('Use Tune to change the strength, gravity or effect. The Lab editor opens the selected object.');
 if(!narrow())text('Space plays or pauses. The arrow keys step through the blast. F fires. Home rewinds.');
 rule();b('Presets…',()=>menu($('help'),files));
 b('View both at frame 26',()=>{close();seek(26)});
}
function testLane(i){
 tick=current?.tick??tick;
 stop();renderControls();showTime(tick);request({handoff:i});
}
if(suite)on('fieldTest',()=>pair()?menu($('fieldTest'),(b,text)=>{
 text('Test in Living World','h2');
 for(const i of [0,1])b(labels[i]+' · '+$('label'+i).textContent,()=>testLane(i));
}):testLane(solo));
on('help',()=>menu($('help'),instructions));
on('file',()=>menu($('file'),files));
on('angles',()=>menu($('angles'),angles));
on('copy',()=>pair()?menu($('copy'),b=>{
 b('Use left setup for both',()=>copy(0));
 b('Use right setup for both',()=>copy(1));b('Compare center and edge blasts',positionStudy);
}):soloMode(-1));
on('backBench',()=>request({leave:false}));
on('apply',()=>request({leave:true}));
document.addEventListener('pointerdown',e=>{if(!popup.contains(e.target)&&!fly?.contains(e.target))close()});
const marker=`<svg viewBox="-28 -28 56 56" aria-hidden="true"><defs><g id="moveMark"><circle cx="0" cy="0" r="15"/><path d="M-25 0h14M25 0H11M0 -25v14M0 25V11"/></g></defs><use href="#moveMark" stroke="#211704" stroke-width="5"/><use href="#moveMark" stroke="currentColor" stroke-width="2.3"/><circle cx="0" cy="0" r="3.3" fill="currentColor" stroke="black" stroke-width="1.4"/></svg>`;
for(let i=0;i<2;i++){
 const c=i?'second':'first';
 $('aiming').insertAdjacentHTML('beforeend',`<div id="zone${i}" class="zone ${c}"><button id="target${i}" class="target" hidden aria-label="Blast position. Use arrow keys to move.">${marker.replaceAll('moveMark','targetMark'+i)}</button></div>`);
 $('bays').insertAdjacentHTML('beforeend',`<div class="lane ${c}"><button id="pick${i}" class="pick" aria-expanded="false"><span class="nameArea"><span><span id="label${i}"></span> ${icon('fold')}</span><small id="delta${i}" hidden></small></span></button><button class="setting" id="set${i}">${icon('aim')}<span>Move blast</span></button><button id="tune${i}" class="tune" aria-expanded="false">Tune</button><button id="solo${i}" class="solo"></button></div>`);
 on('set'+i,()=>startPlacing(i));
 $('target'+i).onclick=e=>{if(e.detail===0)startPlacing(i)};
 on('solo'+i,()=>soloMode(pair()?i:narrow()?1-i:-1));
 on('pick'+i,()=>menu($('pick'+i),(...a)=>objectOptions(i,...a)));
 on('tune'+i,()=>unfold(i));
}
// Map pointer coordinates to the actual vertical plane through the object's origin.
// Four screen-space corners come from the same Godot camera that drew the object.
function projection([[x0,y0],[x1,y1],[x2,y2],[x3,y3]]){
 const dx=x0-x1+x2-x3,dy=y0-y1+y2-y3;
 const k=(x1-x2)*(y3-y2)-(x3-x2)*(y1-y2);
 if(Math.abs(k)<1e-7)return null;
 const g=(dx*(y3-y2)-(x3-x2)*dy)/k,h=((x1-x2)*dy-dx*(y1-y2))/k;
 const a=x1*(1+g)-x0,b=x3*(1+h)-x0,c=y1*(1+g)-y0,d=y3*(1+h)-y0;
 return {
   fromScreen(x,y){
    const u=a-x*g,v=b-x*h,m=c-y*g,n=d-y*h,den=u*n-v*m;
    return [((x-x0)*n-(y-y0)*v)/den,(u*(y-y0)-m*(x-x0))/den];
   },
   toScreen(x,y){return [(a*x+b*y+x0)/(g*x+h*y+1),(c*x+d*y+y0)/(g*x+h*y+1)]}
 };
}
const atSize=(i,x,y)=>{
 const r=recipes[i];
 r.burst_offset=r.structure==='test_block'?0:round(clamp(x,-1,1));
 r.burst_height=round(clamp(y,0,2.5));labelChanges();
};
let fingers=new Map(),pinch=null;
const separation=()=>{const [[a,b],[x,y]]=[...fingers.values()];return Math.max(5,Math.hypot(x-a,y-b))};
function pinchOrZoom(distance){
 const low=placement===-1?3.6:6.5;
 camera[2]=clamp(distance,low,14);request();
}
for(let i=0;i<2;i++){
 const zone=$('zone'+i);
 const track=e=>{
   if(!drag||drag.i!==i)return;
   const t=drag;
   if(fingers.has(e.pointerId))fingers.set(e.pointerId,[e.clientX,e.clientY]);
   if(pinch&&fingers.size===2){pinchOrZoom(pinch.scale*pinch.span/separation());return}
   if(t.pointer!==e.pointerId)return;
   const dx=e.clientX-t.x,dy=e.clientY-t.y;
   if(t.aim){
    const {width,height,left,top}=zone.getBoundingClientRect();
    let [u,v]=t.p.fromScreen((e.clientX-left-t.ox)/width,(e.clientY-top-t.oy)/height);
    if(!Number.isFinite(u+v))return;
    atSize(i,u*2-1,v*2.5);
    const r=recipes[i];
    position(i,t.p.toScreen((r.burst_offset+1)/2,r.burst_height/2.5));
   }else{
    if(Math.hypot(dx,dy)<3)return;
    camera[0]=clamp(t.yaw-dx*2.45/zone.clientHeight,-1.35,1.35);
    camera[1]=clamp(t.pitch+dy*2/zone.clientHeight,.055,1.36);
   }
   request();
 };
 zone.onpointerdown=e=>{
  if(e.button!==0&&e.button!==2||!current?.views[i]?.plane)return;
  e.preventDefault();
  fingers.set(e.pointerId,[e.clientX,e.clientY]);
  zone.setPointerCapture(e.pointerId);
  if(fingers.size===2){
   pinch={span:separation(),scale:camera[2]};return
  }
  if(playing)seek(current.tick);
  const p=projection(current.views[i].plane),aim=placement===i&&e.button===0;
  if(aim&&!p)return;
  const grab=aim&&$('target'+i).contains(e.target);
  const l=$('target'+i).getBoundingClientRect();
  drag={i,x:e.clientX,y:e.clientY,pointer:e.pointerId,p,yaw:camera[0],pitch:camera[1],aim,
   ox:grab?e.clientX-l.x-l.width/2:0,oy:grab?e.clientY-l.y-l.height/2:0};
  if(aim&&!grab)track(e);
 };
 zone.oncontextmenu=e=>e.preventDefault();
 zone.onpointermove=track;
 zone.onpointercancel=zone.onlostpointercapture=zone.onpointerup=e=>{
   if(!fingers.delete(e.pointerId))return;
   if(pinch){pinch=null;drag=null}
   if(drag?.pointer===e.pointerId)drag=null;
   if(!drag)request();
 };
 zone.onwheel=e=>{e.preventDefault();pinchOrZoom(camera[2]*Math.exp(clamp(e.deltaY,-200,200)*.0013))};
 $('target'+i).onkeydown=e=>{
   const pos={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,.05],ArrowDown:[0,-.05]}[e.key];
   if(!pos)return;
   e.preventDefault();e.stopPropagation();
   const r=recipes[i];
   atSize(i,r.burst_offset+pos[0],r.burst_height+pos[1]);request();
 };
}
on('fire',()=>play(true));on('rewind',()=>seek(0));on('play',()=>play());
on('before',()=>seek(tick-1));on('after',()=>seek(tick+1));on('contact',()=>seek(12));
$('scrub').oninput=e=>seek(+e.target.value);
$('speed').onchange=()=>latched=performance.now();
$('number').onfocus=e=>e.target.select();
$('number').onkeydown=e=>{if(e.key==='Enter')e.target.blur();if(e.key==='Escape'){e.target.value=tick;e.target.blur()}};
$('number').onblur=e=>seek(/^\d+$/.test(e.target.value)?Number(e.target.value):tick);
for(let i=0;i<=6;i++)$('units').insertAdjacentHTML('beforeend',`<span>${i} s</span>`);
document.addEventListener('keydown',e=>{
 if(suite&&!suite.rangeKeys())return;
 if(editing||!spec||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
 if(fly){
   if(e.key==='Escape'){e.preventDefault();close(true)}
   if(e.target.tagName==='BUTTON'&&['ArrowDown','ArrowUp'].includes(e.key)){
    const nodes=[...popup.querySelectorAll('button')];e.preventDefault();
    nodes[(nodes.indexOf(e.target)+nodes.length+(e.key==='ArrowDown'?1:-1))%nodes.length].focus();
   }
   if(e.key==='Tab')close(true);
   return;
 }
 if(['INPUT','SELECT'].includes(e.target.tagName))return;
 let key=e.key.toLowerCase();
 if(key===' '&&e.target.matches('button:focus-visible,a:focus-visible')&&e.target.id!=='play')return;
 const fun={arrowleft:()=>seek(tick-1),arrowright:()=>seek(tick+1),home:()=>seek(0),end:()=>seek(360),f:()=>play(true),' ':()=>play(),escape:()=>{if(tuning>=0){$('finish').click();return}if(placement>=0)seek(returnFrame);else if(playing)seek(current.tick)},'?':()=>$('help').click()}[key];
 if(fun){e.preventDefault();fun()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)seek(current?.tick??tick)});
function resize(){
 if(suite&&(!suite.usingCompare()||editing))return;
 close();foldRack();dims();
 if(!spec||editing)return;
 if(narrow()&&pair())solo=1;
 if(placement>=0&&!pair()&&placement!==solo)placement=-1;
 renderControls();request();
}
window.addEventListener('resize',resize);
})();
