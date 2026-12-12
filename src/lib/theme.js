export const THEME_STORAGE_KEY = "fintrack-theme";
export const THEME_COLORS = { light: "#f7f5ef", dark: "#101814" };

// Dijalankan inline di <head> sebelum halaman tampil, supaya tidak ada kedipan mode terang.
// Tanpa pilihan tersimpan ("Ikuti HP"), tema mengikuti pengaturan sistem dan ikut berubah bersamanya.
export const themeInitScript = `(function(){
var mq=window.matchMedia("(prefers-color-scheme: dark)");
function apply(){
var t=null;try{t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}
var d=t?t==="dark":mq.matches;
document.documentElement.classList.toggle("dark",d);
var m=document.querySelector('meta[name="theme-color"]');
if(m)m.setAttribute("content",d?${JSON.stringify(THEME_COLORS.dark)}:${JSON.stringify(THEME_COLORS.light)});
}
apply();
document.addEventListener("DOMContentLoaded",apply);
if(mq.addEventListener)mq.addEventListener("change",apply);
window.__fintrackApplyTheme=apply;
})();`;
