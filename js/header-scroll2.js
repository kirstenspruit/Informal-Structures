var header = document.querySelector(".header");
var extraheader = document.querySelector(".extra-header");
var logo = document.querySelector(".header__site-logo");
var tagline = document.querySelector(".tagline");
var granada = document.querySelector(".granada");
var localData = document.querySelector(".local-data");
var extrafooter = document.querySelector(".extra-footer");
var currentPixels = window.scrollY;
var threshold = window.innerHeight * 0.1; // 10vh

window.addEventListener("scroll", onScroll);
var initialPixels = 0;

function onScroll() {
    var currentPixels = window.scrollY;

    if (currentPixels > threshold) {
        tagline.classList.add("closed");
        granada.classList.remove("closed");
        localData.classList.remove("closed");
        extrafooter.classList.remove("closed");
    } 
    else {
        tagline.classList.remove("closed");
        granada.classList.add("closed");
        localData.classList.add("closed");
        extrafooter.classList.add("closed");
    }

    // header blend
    if (currentPixels > threshold) {
        header.classList.add("blend");
        extraheader.classList.add("blend");
    } 
    else {
        header.classList.remove("blend");
        extraheader.classList.remove("blend");
    }

    // logo
    if (currentPixels > threshold) {
        logo.classList.add("header__site-logo--small");
    } 
    else {
        logo.classList.remove("header__site-logo--small");
    }

//add more here
}
