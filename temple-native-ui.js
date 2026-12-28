/* Native-feeling touch interactions; never disable form editing or pinch zoom. */
(function(root){
  'use strict';
  if(root.TempleNativeUI) return;
  var mobile=/Android|iPhone|iPad|iPod|RadhaKrishnaNative|TempleSeva/i.test(navigator.userAgent||'') ||
    !!(root.AndroidBridge||root.AndroidInterface||root.Android) ||
    (typeof root.matchMedia==='function' && root.matchMedia('(pointer: coarse)').matches);
  if(!mobile) return;
  var editable='input,textarea,select,[contenteditable]:not([contenteditable="false"]),[data-allow-selection],video,audio';
  function allowed(target){var element=target&&target.nodeType===3?target.parentElement:target;return !!(element&&element.closest&&element.closest(editable));}
  function suppress(e){if(!allowed(e.target)&&e.cancelable)e.preventDefault();}
  root.TempleNativeUI={allowsSelection:allowed};
  document.documentElement.classList.add('temple-native-ui');
  var style=document.createElement('style');
  style.textContent='.temple-native-ui body,.temple-native-ui body *{-webkit-user-select:none!important;user-select:none!important;-webkit-touch-callout:none}' +
    '.temple-native-ui :is(input,textarea,select,[contenteditable]:not([contenteditable="false"]),[data-allow-selection],video,audio),.temple-native-ui :is([contenteditable]:not([contenteditable="false"]),[data-allow-selection]) *{-webkit-user-select:text!important;user-select:text!important;-webkit-touch-callout:default}' +
    '.temple-native-ui a,.temple-native-ui button{-webkit-tap-highlight-color:transparent}';
  document.head.appendChild(style);
  ['contextmenu','selectstart','dragstart'].forEach(function(name){document.addEventListener(name,suppress,true);});
})(window);
