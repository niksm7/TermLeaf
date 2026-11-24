"use strict";(()=>{chrome.action.onClicked.addListener(e=>{e.windowId!==void 0&&chrome.sidePanel.open({windowId:e.windowId}).catch(n=>console.warn("Termleaf capture panel:",n.message))});})();
