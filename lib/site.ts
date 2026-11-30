/**
 * Site-wide facts about the owners and the program.
 * To change the couple photo: replace public/images/arno-sharon.jpg with a new
 * file of the same name, or point `couplePhoto.src` at a new file in public/images/.
 * Every page that shows the couple imports `couplePhoto` from here.
 */
export const owners = {
  names: "Arno & Sharon",
  him: "Arno",
  her: "Sharon",
} as const;

export const program = {
  name: "Fit met Kids",
  lengthDays: 21,
  challengeUrl: "https://elevateyourlife.be/",
} as const;

export const couplePhoto = {
  src: "/images/arno-sharon.jpg",
  alt: "Arno en Sharon",
  width: 1333,
  height: 2000,
} as const;
