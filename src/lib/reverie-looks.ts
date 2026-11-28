/**
 * Reverie's wardrobe. She is Focus's guide and appears in a different look on
 * each step of the app. These images are app identity only: they must never be
 * written into a customer's export (see docs/SAMURAI-CAT-THEME.md).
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
  | "sunrise";

export type ReverieLook = {
  id: ReverieLookId;
  /** Short, plain name shown in the wardrobe. */
  name: string;
  /** What she is doing, in everyday words. */
  doing: string;
  src: string;
  width: number;
  height: number;
};

export const REVERIE_LOOKS: Record<ReverieLookId, ReverieLook> = {
  archer: {
    id: "archer",
    name: "Archer",
    doing: "aiming her toy bow at a red balloon",
    src: "/brand/looks/archer.png",
    width: 361,
    height: 226,
  },
  map: {
    id: "map",
    name: "Mapmaker",
    doing: "sketching a route with a pencil tucked behind her ear",
    src: "/brand/looks/map.png",
    width: 384,
    height: 440,
  },
  kite: {
    id: "kite",
    name: "Kite flyer",
    doing: "flying a coral kite to see which way the wind blows",
    src: "/brand/looks/kite.png",
    width: 431,
    height: 440,
  },
  painter: {
    id: "painter",
    name: "Painter",
    doing: "painting at her easel in round glasses",
    src: "/brand/looks/painter.png",
    width: 440,
    height: 298,
  },
  rocket: {
    id: "rocket",
    name: "Rocket rider",
    doing: "riding her little red rocket",
    src: "/brand/looks/rocket.png",
    width: 303,
    height: 440,
  },
  astronaut: {
    id: "astronaut",
    name: "Astronaut",
    doing: "checking the details in her space helmet",
    src: "/brand/looks/astronaut.png",
    width: 357,
    height: 301,
  },
  hoop: {
    id: "hoop",
    name: "Point guard",
    doing: "lining up a shot at the hoop",
    src: "/brand/looks/hoop.png",
    width: 399,
    height: 278,
  },
  parcel: {
    id: "parcel",
    name: "Courier",
    doing: "holding a parcel tied with a ribbon",
    src: "/brand/looks/parcel.png",
    width: 200,
    height: 245,
  },
  reader: {
    id: "reader",
    name: "Reader",
    doing: "reading her flower sketchbook",
    src: "/brand/looks/reader.png",
    width: 244,
    height: 303,
  },
  sunrise: {
    id: "sunrise",
    name: "Early riser",
    doing: "reading a trail map at sunrise",
    src: "/brand/looks/sunrise.png",
    width: 361,
    height: 286,
  },
};

export const REVERIE_LOOK_IDS = Object.keys(REVERIE_LOOKS) as ReverieLookId[];
