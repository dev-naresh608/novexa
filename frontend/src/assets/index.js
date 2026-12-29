import hero540Avif from "./images/hero-540.avif";
import hero768Avif from "./images/hero-768.avif";
import hero1024Avif from "./images/hero-1024.avif";
import hero1344Avif from "./images/hero-1344.avif";
import hero540 from "./images/hero-540.webp";
import hero768 from "./images/hero-768.webp";
import hero1024 from "./images/hero-1024.webp";
import hero1344 from "./images/hero-1344.webp";
import banner600Avif from "./images/banner-600.avif";
import banner1017Avif from "./images/banner-1017.avif";
import banner600 from "./images/banner-600.webp";
import banner1017 from "./images/banner-1017.webp";

export const novexa_logo = "/novexa-logo.svg";
export const novexa_title_logo = "/favicon.png";
export const defaultRest = "/defaultRest.png";
export const defaultPP = "/defaultPP.webp";

// Resized copies of public/hero-banner-image-1.webp and public/bottom_banner.webp.
export const heroBannerImage = {
  src: hero1024,
  width: 1344,
  height: 897,
  avif: `${hero540Avif} 540w, ${hero768Avif} 768w, ${hero1024Avif} 1024w, ${hero1344Avif} 1344w`,
  webp: `${hero540} 540w, ${hero768} 768w, ${hero1024} 1024w, ${hero1344} 1344w`,
};

export const bottom_banner = {
  src: banner1017,
  width: 1017,
  height: 740,
  avif: `${banner600Avif} 600w, ${banner1017Avif} 1017w`,
  webp: `${banner600} 600w, ${banner1017} 1017w`,
};
