// Day and night mode. Loaded in <head> so the page does not flash.
(function(){
  try{ if(localStorage.getItem('mode')==='night') document.documentElement.classList.add('night'); }catch(e){}
})();
function toggleNight(){
  var night=document.documentElement.classList.toggle('night');
  try{ localStorage.setItem('mode',night?'night':'day'); }catch(e){}
}
