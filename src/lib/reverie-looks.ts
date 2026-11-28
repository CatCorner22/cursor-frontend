/**
 * Reverie's wardrobe. She is Focus's guide and appears in a different look on
 * each step of the app. These images are app identity only: they must never be
 * written into a customer's export (see docs/SAMURAI-CAT-THEME.md).
 *
 * The PNGs are rebuilt from the approved master kit by
 * scripts/rebuild-reverie-looks.py (wordmarks removed, props never cropped,
 * clear space kept, never mirrored or recolored). Provenance and the
 * character rules live in docs/REVERIE-CHARACTER-GUIDE.md.
 */
export type ReverieLookId =
  | "archer"
  | "map"
  | "kite"
  | "painter"
  | "rocket"
  | "astronaut"
  | "hoop"
  | "parcel"
  | "reader"
  | "sunrise"
  | "face";

export type ReverieLook = {
  id: ReverieLookId;
  /** Short, plain name shown in the wardrobe. */
  name: string;
  /** What she is doing, in everyday words. */
  doing: string;
  src: string;
  width: number;
  height: number;
  /** Places she wears this look that are not a module of their own. */
  alsoIn?: string[];
};

export const REVERIE_LOOKS: Record<ReverieLookId, ReverieLook> = {
  archer: {
    id: "archer",
    name: "Archer",
    doing: "aiming her toy bow at a red balloon",
    src: "/brand/looks/archer.png",
    width: 440,
    height: 286,
  },
  map: {
    id: "map",
    name: "Mapmaker",
    doing: "sketching a route with a pencil tucked behind her ear",
    src: "/brand/looks/map.png",
    width: 387,
    height: 440,
  },
  kite: {
    id: "kite",
    name: "Kite flyer",
    doing: "flying a coral kite to see which way the wind blows",
    src: "/brand/looks/kite.png",
    width: 432,
    height: 440,
  },
  painter: {
    id: "painter",
    name: "Painter",
    doing: "painting at her easel in round glasses",
    src: "/brand/looks/painter.png",
    width: 440,
    height: 307,
  },
  rocket: {
    id: "rocket",
    name: "Rocket rider",
    doing: "riding her little red rocket",
    src: "/brand/looks/rocket.png",
    width: 312,
    height: 440,
  },
  astronaut: {
    id: "astronaut",
    name: "Astronaut",
    doing: "checking the details in her space helmet",
    src: "/brand/looks/astronaut.png",
    width: 440,
    height: 376,
  },
  hoop: {
    id: "hoop",
    name: "Point guard",
    doing: "lining up a shot at the hoop",
    src: "/brand/looks/hoop.png",
    width: 440,
    height: 315,
  },
  parcel: {
    id: "parcel",
    name: "Courier",
    doing: "holding a parcel tied with a ribbon",
    src: "/brand/looks/parcel.png",
    width: 363,
    height: 440,
  },
  reader: {
    id: "reader",
    name: "Reader",
    doing: "reading her flower sketchbook",
    src: "/brand/looks/reader.png",
    width: 360,
    height: 440,
  },
  sunrise: {
    id: "sunrise",
    name: "Early riser",
    doing: "reading a trail map at sunrise",
    src: "/brand/looks/sunrise.png",
    width: 440,
    height: 354,
  },
  face: {
    id: "face",
    name: "Friendly face",
    doing: "just saying hello",
    alsoIn: ["the Jump to… menu"],
    src: "/brand/looks/face.png",
    width: 440,
    height: 376,
  },
};

export const REVERIE_LOOK_IDS = Object.keys(REVERIE_LOOKS) as ReverieLookId[];
