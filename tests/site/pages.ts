/** Every page of the site. Add an address here when you add a page. */
export const pages = [
  "/",
  "/about-us/",
  "/events/",
  "/cthulhu-1929/",
  "/cthulhu-1929/getting-started/",
  "/cthulhu-1929/registration/",
  "/a-crown-of-storms/",
  "/a-crown-of-storms/character-creation/",
  "/a-crown-of-storms/chronicle-setting/",
  "/a-crown-of-storms/custom-mechanics/",
  "/a-crown-of-storms/getting-started/",
  "/reawakening/",
  "/reawakening/character-advancement/",
  "/reawakening/character-creation/",
  "/reawakening/city-timeline/",
  "/reawakening/custom-loresheets/",
  "/reawakening/custom-mechanics/",
  "/reawakening/getting-started/",
  "/reawakening/supporting-cast/",
];

/** The name a page's saved picture and words go by. */
export function nameOf(address: string): string {
  return address.replace(/^\/|\/$/g, "").replaceAll("/", "--") || "home";
}
