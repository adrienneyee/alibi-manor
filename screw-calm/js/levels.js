export const PIN_COLORS = {
  coral: { fill: "#e9897e", rim: "#c96a62", ink: "#7a3b38", mark: "heart" },
  honey: { fill: "#e8b86d", rim: "#c49245", ink: "#7a5a22", mark: "star" },
  sage: { fill: "#7eae8a", rim: "#5d8c6a", ink: "#2f5340", mark: "leaf" },
  sky: { fill: "#7ba7c9", rim: "#5b86a8", ink: "#2d4d66", mark: "drop" },
  plum: { fill: "#b48bb8", rim: "#916894", ink: "#5a3a5c", mark: "moon" },
  peach: { fill: "#e8a07a", rim: "#c47d58", ink: "#7a4630", mark: "dot" },
};

function pin(x, y, color) {
  return { x, y, color };
}

function panel(id, shape, x, y, w, h, layer, fill, pins, face = "") {
  return { id, shape, x, y, w, h, layer, fill, pins, face };
}

function level(id, name, blurb, boxes, colors, panels) {
  return { id, name, blurb, boxes, tray: 5, colors, panels };
}

export const LEVELS = [
  level(1, "Little Birdhouse", "A first picnic toy. Two soft pieces, two pin colours.", 2, ["coral", "honey"], [
    panel("body", "round", 24, 50, 52, 44, 1, "butter", [pin(36, 64, "coral"), pin(64, 64, "coral"), pin(50, 82, "coral")], "door"),
    panel("roof", "triangle", 16, 22, 68, 36, 2, "blush", [pin(50, 38, "honey"), pin(34, 46, "honey"), pin(66, 46, "honey")], "peak"),
  ]),

  level(2, "Picnic Cup", "A striped cup with a lid that likes to sit on top.", 2, ["sage", "sky"], [
    panel("cup", "round", 26, 50, 46, 48, 1, "mint", [pin(38, 64, "sage"), pin(60, 64, "sage"), pin(49, 84, "sage")], "stripe"),
    panel("handle", "ellipse", 68, 58, 20, 28, 2, "sky", [pin(78, 66, "sky"), pin(78, 80, "sky"), pin(74, 73, "sky")], ""),
    panel("lid", "ellipse", 24, 36, 50, 16, 3, "foam", [pin(36, 44, "sky"), pin(49, 44, "sky"), pin(62, 44, "sky")], "knob"),
  ]),

  level(3, "Toy Drum", "Tap the rim, then the drum face underneath.", 2, ["coral", "honey"], [
    panel("shell", "round", 22, 42, 56, 50, 1, "blush", [pin(36, 60, "coral"), pin(64, 60, "coral"), pin(50, 78, "coral")], "stripe"),
    panel("rim", "ellipse", 20, 32, 60, 18, 2, "butter", [pin(34, 41, "honey"), pin(50, 41, "honey"), pin(66, 41, "honey")], ""),
    panel("badge", "circle", 40, 56, 20, 20, 3, "honey", [pin(50, 66, "coral"), pin(44, 62, "coral"), pin(56, 62, "coral")], "star"),
  ]),

  level(4, "Jam Jar", "The lid covers the jar pins until it comes free.", 2, ["plum", "peach"], [
    panel("jar", "round", 26, 48, 48, 50, 1, "lilac", [pin(38, 64, "plum"), pin(62, 64, "plum"), pin(50, 84, "plum")], "label"),
    panel("lid", "round", 24, 28, 52, 22, 2, "peach", [pin(36, 38, "peach"), pin(50, 38, "peach"), pin(64, 38, "peach")], "stripe"),
    panel("seal", "ellipse", 32, 46, 36, 12, 3, "rose", [pin(40, 52, "peach"), pin(50, 52, "peach"), pin(60, 52, "peach")], ""),
  ]),

  level(5, "Honey Pot", "A round pot with a lid and a tiny drip.", 2, ["honey", "sage"], [
    panel("pot", "round", 22, 50, 56, 48, 1, "butter", [pin(36, 66, "honey"), pin(64, 66, "honey"), pin(50, 84, "honey")], "stripe"),
    panel("lid", "ellipse", 24, 34, 52, 18, 2, "wood", [pin(36, 43, "sage"), pin(50, 43, "sage"), pin(64, 43, "sage")], "knob"),
    panel("drip", "ellipse", 42, 52, 16, 18, 3, "honey", [pin(50, 58, "sage"), pin(46, 64, "sage"), pin(54, 64, "sage")], ""),
  ]),

  level(6, "Sailboat", "The sail sits over the hull pins.", 2, ["sky", "coral"], [
    panel("hull", "round", 16, 72, 68, 26, 1, "wood", [pin(30, 84, "coral"), pin(50, 86, "coral"), pin(70, 84, "coral")], "wave"),
    panel("mast", "rect", 44, 28, 12, 46, 2, "cocoa", [pin(50, 40, "sky"), pin(50, 54, "sky"), pin(50, 66, "sky")], ""),
    panel("sail", "triangle", 52, 26, 32, 42, 3, "foam", [pin(64, 44, "coral"), pin(60, 56, "coral"), pin(72, 52, "coral")], ""),
  ]),

  level(7, "Table Lamp", "Unscrew the shade before the lamp body can come apart.", 2, ["honey", "plum"], [
    panel("base", "ellipse", 28, 88, 44, 16, 1, "lilac", [pin(40, 96, "plum"), pin(50, 96, "plum"), pin(60, 96, "plum")], ""),
    panel("stem", "rect", 43, 52, 14, 38, 2, "wood", [pin(50, 62, "honey"), pin(50, 74, "honey"), pin(50, 84, "plum")], ""),
    panel("shade", "triangle", 22, 20, 56, 38, 3, "butter", [pin(50, 36, "honey"), pin(36, 46, "plum"), pin(64, 46, "plum")], "stripe"),
  ]),

  level(8, "Cake Stand", "A little cake on a stand, ready for a picnic.", 2, ["peach", "coral"], [
    panel("foot", "ellipse", 30, 90, 40, 14, 1, "wood", [pin(40, 97, "peach"), pin(50, 97, "peach"), pin(60, 97, "peach")], ""),
    panel("plate", "ellipse", 16, 72, 68, 16, 2, "foam", [pin(30, 80, "coral"), pin(50, 80, "coral"), pin(70, 80, "coral")], ""),
    panel("cake", "round", 30, 42, 40, 32, 3, "blush", [pin(40, 54, "coral"), pin(60, 54, "coral"), pin(50, 66, "coral")], "frost"),
    panel("cherry", "circle", 42, 28, 16, 16, 4, "coral", [pin(50, 36, "peach")], ""),
    panel("berryL", "circle", 22, 58, 12, 12, 3, "blush", [pin(28, 64, "peach")], ""),
    panel("berryR", "circle", 66, 58, 12, 12, 3, "blush", [pin(72, 64, "peach")], ""),
  ]),

  level(9, "Toy Robot", "Three pin colours now. The chest plate covers the body.", 3, ["sky", "honey", "coral"], [
    panel("body", "round", 28, 50, 44, 40, 1, "sky", [pin(40, 64, "sky"), pin(60, 64, "sky"), pin(50, 80, "honey")], "window"),
    panel("head", "round", 32, 22, 36, 28, 2, "foam", [pin(42, 34, "coral"), pin(58, 34, "coral"), pin(50, 42, "honey")], "eyes"),
    panel("chest", "round", 36, 58, 28, 18, 3, "butter", [pin(50, 67, "coral")], "star"),
    panel("footL", "ellipse", 26, 90, 20, 12, 2, "cocoa", [pin(36, 96, "honey")], ""),
    panel("footR", "ellipse", 54, 90, 20, 12, 2, "cocoa", [pin(64, 96, "sky")], ""),
  ]),

  level(10, "Teapot", "The lid and spout sit on the pot.", 3, ["sage", "peach", "honey"], [
    panel("pot", "round", 26, 52, 44, 42, 1, "mint", [pin(38, 66, "sage"), pin(58, 66, "sage"), pin(48, 82, "peach")], "stripe"),
    panel("spout", "ellipse", 66, 58, 22, 16, 2, "peach", [pin(76, 66, "peach")], ""),
    panel("lid", "ellipse", 28, 36, 40, 16, 3, "butter", [pin(38, 44, "honey"), pin(48, 44, "sage"), pin(58, 44, "peach")], "knob"),
    panel("handle", "ellipse", 12, 56, 16, 28, 2, "wood", [pin(20, 64, "honey"), pin(20, 76, "honey")], ""),
  ]),

  level(11, "Music Box", "Open the lid to reach the pins on the box.", 3, ["plum", "sky", "honey"], [
    panel("box", "round", 18, 54, 64, 40, 1, "lilac", [pin(32, 68, "plum"), pin(50, 80, "plum"), pin(68, 68, "sky")], "stripe"),
    panel("lid", "round", 18, 28, 64, 28, 2, "sky", [pin(32, 40, "sky"), pin(50, 40, "honey"), pin(68, 40, "honey")], "star"),
    panel("dancer", "circle", 40, 50, 20, 20, 3, "blush", [pin(50, 60, "plum"), pin(44, 56, "honey"), pin(56, 56, "sky")], "note"),
  ]),

  level(12, "Flower Pot", "Petals cover the pot until they are unpinned.", 3, ["coral", "sage", "honey"], [
    panel("pot", "round", 28, 70, 44, 28, 1, "peach", [pin(40, 82, "sage"), pin(60, 82, "sage"), pin(50, 90, "honey")], "stripe"),
    panel("stem", "rect", 45, 48, 10, 24, 2, "sage", [pin(50, 58, "sage")], ""),
    panel("bloom", "circle", 28, 20, 44, 40, 3, "blush", [pin(50, 32, "coral"), pin(38, 44, "coral"), pin(62, 44, "coral")], "flower"),
    panel("leaf", "ellipse", 54, 52, 20, 12, 2, "mint", [pin(64, 58, "honey"), pin(70, 56, "honey")], ""),
  ]),

  level(13, "Alarm Clock", "The bells sit on top of the clock face.", 2, ["honey", "sky", "coral"], [
    panel("face", "circle", 22, 38, 56, 54, 1, "foam", [pin(38, 58, "sky"), pin(62, 58, "sky"), pin(50, 76, "honey"), pin(50, 50, "sky")], "clock"),
    panel("bellL", "circle", 16, 22, 22, 22, 2, "butter", [pin(27, 33, "honey")], ""),
    panel("bellR", "circle", 62, 22, 22, 22, 2, "butter", [pin(73, 33, "coral")], ""),
    panel("foot", "ellipse", 34, 90, 32, 12, 2, "wood", [pin(42, 96, "coral"), pin(58, 96, "coral")], ""),
    panel("knob", "circle", 44, 24, 12, 12, 3, "blush", [pin(50, 30, "honey")], ""),
  ]),

  level(14, "Picnic Basket", "The lid hides the basket pins.", 2, ["peach", "sage", "coral"], [
    panel("basket", "round", 18, 52, 64, 42, 1, "wood", [pin(32, 68, "peach"), pin(50, 82, "peach"), pin(68, 68, "sage")], "weave"),
    panel("lid", "round", 16, 30, 68, 24, 2, "cocoa", [pin(30, 42, "coral"), pin(50, 40, "coral"), pin(70, 42, "sage")], "stripe"),
    panel("cloth", "ellipse", 28, 50, 44, 14, 3, "blush", [pin(38, 57, "sage"), pin(50, 57, "coral"), pin(62, 57, "peach")], ""),
  ]),

  level(15, "Toy Train", "The cabin covers the engine pins.", 2, ["coral", "sky", "honey"], [
    panel("engine", "round", 14, 52, 48, 30, 1, "blush", [pin(26, 66, "coral"), pin(46, 66, "sky"), pin(36, 74, "honey")], "window"),
    panel("cabin", "round", 54, 40, 30, 36, 2, "sky", [pin(64, 54, "sky"), pin(76, 54, "honey"), pin(70, 66, "coral")], "window"),
    panel("wheelL", "circle", 18, 78, 20, 20, 3, "cocoa", [pin(28, 88, "honey")], ""),
    panel("wheelR", "circle", 56, 78, 20, 20, 3, "cocoa", [pin(66, 88, "coral")], ""),
    panel("stack", "rect", 22, 36, 12, 18, 2, "cocoa", [pin(28, 44, "sky")], ""),
  ]),

  level(16, "Tiny Cottage", "The roof covers the cottage walls.", 2, ["sage", "honey", "plum"], [
    panel("wall", "round", 22, 52, 56, 42, 1, "cream", [pin(36, 66, "sage"), pin(64, 66, "sage"), pin(50, 82, "honey")], "door"),
    panel("roof", "triangle", 14, 22, 72, 36, 2, "lilac", [pin(50, 36, "plum"), pin(32, 46, "plum"), pin(68, 46, "honey")], "peak"),
    panel("chimney", "rect", 62, 16, 14, 24, 3, "cocoa", [pin(69, 24, "honey"), pin(69, 34, "sage")], ""),
    panel("step", "ellipse", 40, 90, 20, 10, 2, "wood", [pin(50, 95, "plum")], ""),
  ]),

  level(17, "Camera", "The lens plate sits over the camera body.", 2, ["sky", "honey", "coral"], [
    panel("body", "round", 16, 42, 68, 46, 1, "sky", [pin(28, 58, "sky"), pin(72, 58, "sky"), pin(50, 76, "honey"), pin(28, 74, "honey")], "stripe"),
    panel("lens", "circle", 34, 48, 32, 32, 2, "cocoa", [pin(50, 64, "coral"), pin(42, 58, "honey"), pin(58, 58, "coral")], "lens"),
    panel("flash", "round", 20, 28, 20, 14, 2, "butter", [pin(30, 35, "coral")], ""),
    panel("dial", "circle", 64, 28, 16, 16, 2, "foam", [pin(72, 36, "sky")], ""),
  ]),

  level(18, "Ice Cream", "Scoops stack on the cone.", 2, ["peach", "sage", "coral"], [
    panel("cone", "triangle", 34, 64, 32, 38, 1, "butter", [pin(50, 80, "peach"), pin(44, 90, "peach"), pin(56, 90, "sage")], "weave"),
    panel("scoop1", "circle", 28, 46, 44, 28, 2, "mint", [pin(40, 58, "sage"), pin(60, 58, "sage")], ""),
    panel("scoop2", "circle", 32, 28, 36, 28, 3, "blush", [pin(50, 38, "coral"), pin(42, 46, "coral"), pin(58, 46, "coral")], ""),
    panel("cherry", "circle", 44, 16, 12, 12, 4, "coral", [pin(50, 22, "peach")], ""),
  ]),

  level(19, "Windmill", "Blades cover the tower pins.", 3, ["sky", "honey", "sage", "coral"], [
    panel("tower", "round", 34, 52, 32, 44, 1, "cream", [pin(42, 66, "sky"), pin(58, 66, "sky"), pin(50, 84, "honey"), pin(50, 74, "coral")], "door"),
    panel("cap", "triangle", 28, 32, 44, 22, 2, "blush", [pin(40, 46, "honey"), pin(60, 46, "sage"), pin(50, 48, "coral")], ""),
    panel("blade", "ellipse", 16, 14, 68, 16, 3, "foam", [pin(28, 22, "sage"), pin(50, 22, "coral"), pin(72, 22, "honey")], ""),
    panel("hub", "circle", 42, 28, 16, 16, 4, "butter", [pin(50, 36, "sage")], ""),
    panel("doorpin", "circle", 44, 86, 12, 12, 2, "butter", [pin(50, 92, "sky")], ""),
  ]),

  level(20, "Teddy", "The tummy patch covers the body pins.", 3, ["honey", "coral", "sky", "sage"], [
    panel("body", "round", 26, 52, 48, 40, 1, "butter", [pin(38, 66, "honey"), pin(62, 66, "honey"), pin(50, 82, "coral"), pin(50, 72, "honey")], ""),
    panel("head", "circle", 30, 22, 40, 32, 2, "wood", [pin(42, 34, "sky"), pin(58, 34, "sky"), pin(50, 44, "sage")], "eyes"),
    panel("earL", "circle", 22, 16, 16, 16, 3, "cocoa", [pin(30, 24, "coral")], ""),
    panel("earR", "circle", 62, 16, 16, 16, 3, "cocoa", [pin(70, 24, "coral")], ""),
    panel("tummy", "ellipse", 36, 60, 28, 18, 3, "cream", [pin(44, 69, "sage"), pin(56, 69, "sage")], "heart"),
    panel("bow", "circle", 44, 50, 12, 12, 4, "blush", [pin(50, 56, "sky")], ""),
  ]),

  level(21, "Lighthouse", "The lamp room sits on the striped tower.", 3, ["coral", "sky", "honey", "plum"], [
    panel("base", "round", 30, 80, 40, 18, 1, "cocoa", [pin(40, 89, "plum"), pin(50, 89, "plum"), pin(60, 89, "honey")], ""),
    panel("tower", "round", 34, 42, 32, 40, 2, "foam", [pin(42, 56, "coral"), pin(58, 56, "coral"), pin(50, 70, "sky"), pin(50, 48, "coral")], "stripe"),
    panel("lamp", "round", 32, 24, 36, 20, 3, "butter", [pin(42, 34, "honey"), pin(58, 34, "honey"), pin(50, 38, "sky")], "window"),
    panel("roof", "triangle", 28, 10, 44, 16, 4, "blush", [pin(50, 18, "plum"), pin(40, 22, "sky")], ""),
  ]),

  level(22, "Bicycle", "Wheels and frame come apart in layers.", 3, ["sage", "coral", "sky", "honey"], [
    panel("wheelL", "circle", 10, 58, 32, 32, 1, "cocoa", [pin(26, 74, "sage"), pin(18, 68, "coral"), pin(34, 68, "sky")], ""),
    panel("wheelR", "circle", 58, 58, 32, 32, 1, "cocoa", [pin(74, 74, "sage"), pin(66, 68, "honey"), pin(82, 68, "coral")], ""),
    panel("frame", "round", 28, 40, 44, 26, 2, "mint", [pin(40, 52, "sky"), pin(60, 52, "honey"), pin(50, 58, "sage")], ""),
    panel("seat", "ellipse", 40, 28, 20, 12, 3, "blush", [pin(50, 34, "coral")], ""),
    panel("bar", "rect", 22, 40, 12, 14, 3, "cocoa", [pin(28, 47, "sky")], ""),
    panel("bell", "circle", 62, 26, 14, 14, 3, "butter", [pin(69, 33, "honey")], ""),
  ]),

  level(23, "Cupcake", "Four colours, still a gentle picnic pace.", 3, ["peach", "coral", "honey", "plum"], [
    panel("cup", "round", 28, 64, 44, 32, 1, "peach", [pin(40, 76, "peach"), pin(60, 76, "peach"), pin(50, 88, "honey")], "stripe"),
    panel("frost", "ellipse", 22, 42, 56, 28, 2, "blush", [pin(36, 54, "coral"), pin(64, 54, "coral"), pin(50, 60, "plum")], "frost"),
    panel("swirl", "circle", 36, 26, 28, 24, 3, "lilac", [pin(50, 36, "plum"), pin(44, 34, "honey"), pin(56, 34, "plum")], ""),
    panel("cherry", "circle", 44, 16, 12, 12, 4, "coral", [pin(50, 22, "honey")], ""),
    panel("liner", "ellipse", 34, 68, 32, 10, 2, "foam", [pin(50, 73, "peach")], ""),
    panel("dot", "circle", 22, 40, 12, 12, 3, "butter", [pin(28, 46, "coral")], ""),
  ]),

  level(24, "Radio", "The speaker grille covers the radio body.", 3, ["sky", "honey", "sage", "coral"], [
    panel("body", "round", 16, 38, 68, 50, 1, "sky", [pin(28, 50, "sky"), pin(72, 50, "honey"), pin(50, 78, "honey"), pin(28, 78, "sage")], "stripe"),
    panel("grille", "round", 22, 52, 32, 24, 2, "cocoa", [pin(32, 62, "sage"), pin(44, 66, "sage")], "weave"),
    panel("dial", "circle", 58, 54, 18, 18, 2, "butter", [pin(67, 63, "coral")], ""),
    panel("antenna", "rect", 68, 16, 12, 22, 3, "foam", [pin(74, 24, "coral"), pin(74, 34, "sky")], ""),
    panel("button", "circle", 58, 74, 14, 14, 2, "blush", [pin(65, 81, "coral")], ""),
    panel("knob", "circle", 20, 28, 12, 12, 2, "foam", [pin(26, 34, "sky")], ""),
    panel("slide", "rect", 44, 28, 16, 10, 2, "butter", [pin(52, 33, "honey")], ""),
  ]),

  level(25, "Treehouse", "Leaves cover the little house in the branches.", 3, ["sage", "honey", "sky", "coral"], [
    panel("trunk", "rect", 42, 70, 16, 28, 1, "cocoa", [pin(50, 80, "honey"), pin(50, 92, "honey")], ""),
    panel("house", "round", 28, 42, 44, 26, 2, "butter", [pin(40, 54, "coral"), pin(60, 54, "coral"), pin(50, 60, "sky")], "window"),
    panel("leaves", "circle", 18, 14, 64, 32, 3, "mint", [pin(34, 28, "sage"), pin(50, 22, "sage"), pin(66, 28, "sage")], "flower"),
    panel("rail", "rect", 30, 64, 40, 10, 3, "wood", [pin(40, 69, "sky"), pin(60, 69, "sky")], ""),
    panel("ladder", "rect", 28, 78, 12, 18, 2, "wood", [pin(34, 87, "honey")], ""),
    panel("bird", "circle", 70, 36, 12, 12, 4, "blush", [pin(76, 42, "coral")], ""),
  ]),

  level(26, "Submarine", "The hatch sits on the hull.", 3, ["sky", "honey", "plum", "sage"], [
    panel("hull", "ellipse", 14, 50, 68, 34, 1, "sky", [pin(30, 66, "sky"), pin(48, 70, "sky"), pin(66, 66, "honey")], "window"),
    panel("hatch", "circle", 40, 36, 20, 20, 2, "butter", [pin(50, 46, "plum"), pin(44, 42, "sage"), pin(56, 42, "honey")], ""),
    panel("fin", "triangle", 44, 20, 18, 18, 3, "lilac", [pin(53, 30, "plum")], ""),
    panel("prop", "circle", 78, 56, 16, 16, 2, "cocoa", [pin(86, 64, "sage")], ""),
    panel("nose", "circle", 8, 56, 16, 16, 2, "foam", [pin(16, 64, "plum")], ""),
    panel("light", "circle", 28, 52, 12, 12, 2, "butter", [pin(34, 58, "sage")], ""),
    panel("window2", "circle", 54, 58, 12, 12, 2, "foam", [pin(60, 64, "sky")], ""),
    panel("rail", "rect", 36, 78, 24, 10, 2, "cocoa", [pin(48, 83, "honey")], ""),
  ]),

  level(27, "Carousel", "The canopy covers the carousel deck.", 3, ["coral", "honey", "sky", "plum"], [
    panel("deck", "ellipse", 14, 74, 72, 20, 1, "wood", [pin(28, 84, "honey"), pin(50, 84, "honey"), pin(72, 84, "sky")], ""),
    panel("pole", "rect", 46, 40, 8, 34, 2, "foam", [pin(50, 50, "plum"), pin(50, 64, "coral")], ""),
    panel("horse", "round", 24, 52, 20, 16, 3, "blush", [pin(34, 60, "sky")], "eyes"),
    panel("canopy", "triangle", 12, 16, 76, 26, 4, "butter", [pin(50, 28, "coral"), pin(30, 34, "plum"), pin(70, 34, "plum")], "stripe"),
    panel("horseR", "round", 56, 52, 20, 16, 3, "sky", [pin(66, 60, "coral")], ""),
    panel("flag", "circle", 44, 12, 12, 12, 5, "blush", [pin(50, 18, "honey")], ""),
    panel("lamp", "circle", 78, 40, 12, 12, 3, "butter", [pin(84, 46, "sky")], ""),
  ]),

  level(28, "Mushroom House", "The spotted cap covers the stem house.", 3, ["coral", "sage", "honey", "sky"], [
    panel("stem", "round", 32, 56, 36, 40, 1, "cream", [pin(42, 70, "sage"), pin(58, 70, "sage"), pin(50, 86, "honey")], "door"),
    panel("cap", "ellipse", 14, 20, 72, 40, 2, "blush", [pin(32, 38, "coral"), pin(50, 30, "coral"), pin(68, 38, "coral")], "spots"),
    panel("spot", "circle", 42, 40, 16, 16, 3, "foam", [pin(50, 48, "sky")], ""),
    panel("step", "ellipse", 36, 92, 28, 10, 2, "wood", [pin(50, 97, "honey")], ""),
    panel("window", "circle", 28, 72, 12, 12, 2, "sky", [pin(34, 78, "sky")], ""),
    panel("spotR", "circle", 58, 22, 12, 12, 3, "foam", [pin(64, 28, "honey")], ""),
    panel("leaf", "ellipse", 18, 58, 16, 12, 2, "mint", [pin(26, 64, "sage")], ""),
    panel("shutter", "circle", 60, 72, 12, 12, 2, "sky", [pin(66, 78, "sky")], ""),
  ]),

  level(29, "Rocket", "Fins and nose cone pin the rocket together.", 3, ["sky", "coral", "honey", "plum", "sage"], [
    panel("body", "round", 34, 36, 32, 48, 1, "foam", [pin(42, 50, "sky"), pin(58, 50, "sky"), pin(50, 70, "honey")], "window"),
    panel("nose", "triangle", 34, 12, 32, 26, 2, "blush", [pin(50, 22, "coral"), pin(42, 30, "plum"), pin(58, 30, "honey")], ""),
    panel("finL", "triangle", 16, 62, 22, 24, 2, "sky", [pin(27, 76, "sage"), pin(22, 80, "plum")], ""),
    panel("finR", "triangle", 62, 62, 22, 24, 2, "sky", [pin(73, 76, "sage"), pin(78, 80, "coral")], ""),
    panel("flame", "ellipse", 40, 86, 20, 14, 3, "butter", [pin(50, 93, "plum")], ""),
    panel("badge", "circle", 44, 56, 12, 12, 3, "butter", [pin(50, 62, "honey")], ""),
    panel("port", "circle", 44, 74, 12, 12, 2, "sky", [pin(50, 80, "sky")], ""),
    panel("star", "circle", 70, 40, 12, 12, 2, "butter", [pin(76, 46, "coral")], ""),
    panel("starL", "circle", 18, 40, 12, 12, 2, "butter", [pin(24, 46, "sage")], ""),
  ]),

  level(30, "Piano", "The lid covers the keys.", 3, ["plum", "honey", "sky", "coral"], [
    panel("body", "round", 14, 46, 72, 32, 1, "cocoa", [pin(28, 60, "plum"), pin(72, 60, "honey"), pin(50, 68, "plum")], ""),
    panel("keys", "rect", 20, 78, 60, 14, 2, "foam", [pin(32, 85, "sky"), pin(50, 85, "sky"), pin(68, 85, "coral")], "stripe"),
    panel("lid", "round", 14, 26, 72, 20, 3, "lilac", [pin(28, 36, "honey"), pin(50, 34, "coral"), pin(72, 36, "coral")], "note"),
    panel("leg", "rect", 44, 92, 12, 12, 2, "wood", [pin(50, 98, "plum")], ""),
    panel("bench", "ellipse", 28, 92, 20, 10, 1, "wood", [pin(38, 97, "honey")], ""),
    panel("music", "circle", 78, 46, 12, 12, 2, "foam", [pin(84, 52, "sky")], ""),
  ]),

  level(31, "Greenhouse", "Glass panes sit over the planter.", 3, ["sage", "sky", "honey", "peach"], [
    panel("planter", "round", 18, 74, 64, 22, 1, "peach", [pin(32, 85, "peach"), pin(50, 86, "peach"), pin(68, 85, "honey")], "stripe"),
    panel("glass", "round", 20, 34, 60, 40, 2, "sky", [pin(32, 46, "sky"), pin(68, 46, "sky"), pin(50, 54, "sage")], "window"),
    panel("roof", "triangle", 14, 14, 72, 22, 3, "mint", [pin(50, 24, "sage"), pin(32, 28, "honey"), pin(68, 28, "honey")], ""),
    panel("door", "round", 40, 58, 20, 18, 3, "cream", [pin(50, 67, "sage")], "door"),
    panel("pot", "circle", 22, 60, 12, 12, 3, "butter", [pin(28, 66, "peach")], ""),
    panel("pane", "circle", 66, 58, 12, 12, 3, "foam", [pin(72, 64, "sky")], ""),
  ]),

  level(32, "Hot Air Balloon", "The envelope covers the basket ropes.", 3, ["coral", "honey", "sky", "plum"], [
    panel("basket", "round", 34, 82, 32, 16, 1, "wood", [pin(42, 90, "honey"), pin(50, 90, "honey"), pin(58, 90, "plum")], "weave"),
    panel("ropes", "rect", 42, 66, 16, 16, 2, "cocoa", [pin(50, 74, "sky")], ""),
    panel("balloon", "circle", 20, 12, 60, 52, 3, "blush", [pin(36, 32, "coral"), pin(64, 32, "coral"), pin(50, 46, "plum")], "stripe"),
    panel("band", "ellipse", 28, 50, 44, 12, 4, "butter", [pin(38, 56, "sky"), pin(62, 56, "plum")], ""),
    panel("patch", "circle", 44, 24, 12, 12, 4, "butter", [pin(50, 30, "coral")], ""),
    panel("sand", "circle", 70, 78, 12, 12, 2, "peach", [pin(76, 84, "sky")], ""),
    panel("stripe", "circle", 44, 18, 12, 12, 4, "butter", [pin(50, 24, "honey")], ""),
  ]),

  level(33, "Castle", "Towers and a gatehouse, still unhurried.", 3, ["sky", "honey", "plum", "coral", "sage"], [
    panel("keep", "round", 30, 52, 40, 38, 1, "sky", [pin(40, 66, "sky"), pin(60, 66, "sky"), pin(50, 80, "honey")], "door"),
    panel("towerL", "round", 12, 40, 20, 44, 2, "lilac", [pin(22, 54, "plum"), pin(22, 72, "sage")], "window"),
    panel("towerR", "round", 68, 40, 20, 44, 2, "lilac", [pin(78, 54, "coral"), pin(78, 72, "honey")], "window"),
    panel("roof", "triangle", 26, 30, 48, 22, 3, "blush", [pin(50, 40, "coral"), pin(38, 44, "sage"), pin(62, 44, "honey")], ""),
    panel("flag", "rect", 46, 12, 12, 16, 4, "butter", [pin(52, 20, "plum")], ""),
    panel("gate", "round", 42, 84, 16, 12, 2, "cocoa", [pin(50, 90, "sky")], ""),
    panel("bushL", "circle", 14, 82, 12, 12, 1, "mint", [pin(20, 88, "sage")], ""),
    panel("bushR", "circle", 74, 82, 12, 12, 1, "mint", [pin(80, 88, "coral")], ""),
    panel("banner", "circle", 20, 28, 12, 12, 3, "blush", [pin(26, 34, "plum")], ""),
  ]),

  level(34, "Ferris Wheel", "Cabins pin onto the wheel.", 3, ["coral", "sky", "honey", "sage"], [
    panel("stand", "triangle", 30, 74, 40, 24, 1, "wood", [pin(50, 86, "honey"), pin(40, 92, "honey"), pin(60, 92, "sage")], ""),
    panel("wheel", "circle", 18, 16, 64, 60, 2, "foam", [pin(50, 26, "sky"), pin(28, 46, "sky"), pin(72, 46, "coral")], "wheel"),
    panel("hub", "circle", 42, 38, 16, 16, 3, "butter", [pin(50, 46, "sage")], ""),
    panel("cabin", "round", 40, 66, 20, 14, 3, "blush", [pin(50, 73, "coral"), pin(44, 71, "sage")], ""),
    panel("cabinR", "round", 70, 54, 16, 14, 3, "sky", [pin(78, 61, "honey")], ""),
    panel("cabinL", "round", 14, 54, 16, 14, 3, "blush", [pin(22, 61, "coral")], ""),
    panel("cabinT", "round", 42, 12, 16, 12, 3, "mint", [pin(50, 18, "sky")], ""),
  ]),

  level(35, "Moon Cottage", "A night picnic house with a round moon window.", 3, ["plum", "sky", "honey", "peach", "sage"], [
    panel("wall", "round", 22, 54, 56, 38, 1, "lilac", [pin(36, 68, "plum"), pin(64, 68, "plum"), pin(50, 82, "peach")], "door"),
    panel("roof", "triangle", 14, 24, 72, 32, 2, "sky", [pin(50, 36, "sky"), pin(32, 46, "honey"), pin(68, 46, "honey")], ""),
    panel("moon", "circle", 40, 56, 20, 18, 3, "butter", [pin(50, 65, "sage")], "moon"),
    panel("chimney", "rect", 60, 14, 14, 22, 3, "cocoa", [pin(67, 22, "sage"), pin(67, 30, "plum")], ""),
    panel("star", "circle", 16, 16, 14, 14, 3, "foam", [pin(23, 23, "sky")], ""),
    panel("step", "ellipse", 40, 90, 20, 10, 2, "wood", [pin(50, 95, "peach")], ""),
    panel("starR", "circle", 78, 18, 12, 12, 3, "foam", [pin(84, 24, "sky")], ""),
    panel("bush", "circle", 16, 78, 14, 14, 2, "mint", [pin(23, 85, "sage")], ""),
    panel("pot", "circle", 72, 78, 14, 14, 2, "peach", [pin(79, 85, "honey")], ""),
    panel("path", "ellipse", 68, 90, 16, 10, 1, "wood", [pin(76, 95, "peach")], ""),
  ]),

  level(36, "Grand Picnic", "The last basket: a full picnic to unbuild slowly.", 3, ["coral", "honey", "sage", "sky", "plum"], [
    panel("blanket", "round", 10, 74, 80, 24, 1, "blush", [pin(24, 86, "coral"), pin(50, 88, "honey"), pin(76, 86, "sage")], "weave"),
    panel("basket", "round", 30, 46, 40, 28, 2, "wood", [pin(40, 58, "sky"), pin(60, 58, "sky"), pin(50, 66, "plum")], "weave"),
    panel("lid", "round", 28, 28, 44, 18, 3, "cocoa", [pin(38, 37, "plum"), pin(50, 35, "coral"), pin(62, 37, "honey")], "stripe"),
    panel("apple", "circle", 12, 50, 16, 16, 3, "coral", [pin(20, 58, "sage")], ""),
    panel("cup", "round", 74, 50, 16, 20, 3, "mint", [pin(82, 60, "plum")], ""),
    panel("napkin", "ellipse", 40, 70, 20, 10, 3, "foam", [pin(50, 75, "honey")], ""),
    panel("berry", "circle", 16, 68, 12, 12, 2, "blush", [pin(22, 74, "sage")], ""),
    panel("lemon", "circle", 70, 68, 12, 12, 2, "butter", [pin(76, 74, "coral")], ""),
    panel("jar", "round", 42, 18, 16, 12, 4, "sky", [pin(50, 24, "sky")], ""),
  ]),
];

export function colorCounts(levelData) {
  const counts = {};
  for (const panelData of levelData.panels) {
    for (const p of panelData.pins) {
      counts[p.color] = (counts[p.color] || 0) + 1;
    }
  }
  return counts;
}
