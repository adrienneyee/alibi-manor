export const PIN_COLORS = {
  coral: { fill: "#e9897e", rim: "#c96a62", ink: "#7a3b38" },
  honey: { fill: "#e8b86d", rim: "#c49245", ink: "#7a5a22" },
  sage: { fill: "#7eae8a", rim: "#5d8c6a", ink: "#2f5340" },
  sky: { fill: "#7ba7c9", rim: "#5b86a8", ink: "#2d4d66" },
  plum: { fill: "#b48bb8", rim: "#916894", ink: "#5a3a5c" },
  peach: { fill: "#e8a07a", rim: "#c47d58", ink: "#7a4630" },
};

const TOY = {
  cream: "#f7ead8",
  butter: "#f3d7a1",
  blush: "#f3c4bc",
  mint: "#cfe3d2",
  sky: "#c9dcea",
  lilac: "#e0d0e4",
  peach: "#f0cbb6",
  wood: "#e2c09a",
  cocoa: "#c9a07a",
  rose: "#e8b3b0",
  foam: "#f4efe6",
  leaf: "#9ec9a4",
};

function part(id, kind, pos, size, color, screws) {
  return { id, kind, pos, size, color, screws };
}

function sc(x, y, z, nx, ny, nz, color) {
  return { local: [x, y, z], normal: [nx, ny, nz], color };
}

function boxScrews(size, faces) {
  const [w, h, d] = size;
  const out = [];
  for (const face of faces) {
    const { side, spots, color } = face;
    for (const [u, v] of spots) {
      if (side === "pz") out.push(sc(u, v, d / 2, 0, 0, 1, color));
      if (side === "nz") out.push(sc(u, v, -d / 2, 0, 0, -1, color));
      if (side === "px") out.push(sc(w / 2, v, u, 1, 0, 0, color));
      if (side === "nx") out.push(sc(-w / 2, v, u, -1, 0, 0, color));
      if (side === "py") out.push(sc(u, h / 2, v, 0, 1, 0, color));
      if (side === "ny") out.push(sc(u, -h / 2, v, 0, -1, 0, color));
    }
  }
  return out;
}

function level(id, name, blurb, boxes, colors, parts) {
  return { id, name, blurb, boxes, tray: 6, colors, parts };
}

export const LEVELS = [
  level(1, "Picnic Cube", "A first toy. Turn it to find the pins on the back.", 2, ["coral", "honey"], [
    part("base", "box", [0, -0.15, 0], [1.5, 0.7, 1.5], TOY.butter, boxScrews([1.5, 0.7, 1.5], [
      { side: "pz", spots: [[-0.4, 0], [0.4, 0]], color: "coral" },
      { side: "nz", spots: [[0, 0]], color: "coral" },
    ])),
    part("lid", "box", [0, 0.38, 0], [1.62, 0.28, 1.62], TOY.blush, boxScrews([1.62, 0.28, 1.62], [
      { side: "py", spots: [[-0.4, -0.4], [0.4, -0.4], [0, 0.42]], color: "honey" },
    ])),
  ]),

  level(2, "Little Duck", "The duck has pins on its beak, back, and tummy.", 2, ["honey", "sky"], [
    part("body", "sphere", [0, -0.05, 0], [0.72, 0.58, 0.78], TOY.butter, [
      sc(0.55, 0.05, 0.35, 0.7, 0.1, 0.7, "honey"),
      sc(-0.55, 0.05, 0.35, -0.7, 0.1, 0.7, "honey"),
      sc(0, -0.5, 0.1, 0, -1, 0.2, "sky"),
    ]),
    part("head", "sphere", [0, 0.62, 0.28], [0.38, 0.36, 0.38], TOY.butter, [
      sc(0, 0.28, 0.18, 0, 0.8, 0.5, "sky"),
      sc(0.22, 0.05, 0.28, 0.6, 0.1, 0.8, "honey"),
      sc(-0.22, 0.05, 0.28, -0.6, 0.1, 0.8, "sky"),
    ]),
    part("beak", "box", [0, 0.52, 0.68], [0.28, 0.14, 0.28], TOY.peach, [
      sc(0, 0, 0.14, 0, 0, 1, "sky"),
    ]),
    part("tail", "box", [0, 0.12, -0.72], [0.34, 0.22, 0.28], TOY.blush, [
      sc(0, 0, -0.14, 0, 0, -1, "honey"),
      sc(0.17, 0, 0, 1, 0, 0, "sky"),
    ]),
  ]),

  level(3, "Toy House", "Lift the roof pins, then the walls.", 2, ["coral", "sage"], [
    part("walls", "box", [0, -0.2, 0], [1.5, 1.0, 1.3], TOY.cream, boxScrews([1.5, 1.0, 1.3], [
      { side: "pz", spots: [[-0.4, -0.15], [0.4, -0.15]], color: "coral" },
      { side: "nz", spots: [[0, -0.1]], color: "sage" },
      { side: "px", spots: [[0, 0]], color: "coral" },
    ])),
    part("roof", "box", [0, 0.48, 0], [1.75, 0.32, 1.55], TOY.blush, boxScrews([1.75, 0.32, 1.55], [
      { side: "py", spots: [[-0.45, 0], [0.45, 0], [0, 0.4]], color: "sage" },
      { side: "pz", spots: [[0, 0]], color: "coral" },
    ])),
    part("door", "box", [0, -0.42, 0.68], [0.38, 0.55, 0.08], TOY.wood, [
      sc(0, 0.12, 0.04, 0, 0, 1, "sage"),
    ]),
  ]),

  level(4, "Cocoa Mug", "Turn the mug to reach the handle pins.", 2, ["peach", "sky"], [
    part("cup", "cyl", [0, -0.05, 0], [0.62, 1.05, 0.62], TOY.peach, [
      sc(0.62, 0.2, 0, 1, 0, 0, "peach"),
      sc(-0.4, 0.15, 0.48, -0.6, 0, 0.8, "sky"),
      sc(0, -0.52, 0, 0, -1, 0, "peach"),
    ]),
    part("handle", "box", [0.78, 0.0, 0], [0.28, 0.62, 0.22], TOY.wood, [
      sc(0.14, 0.16, 0, 1, 0, 0, "sky"),
      sc(0.14, -0.16, 0, 1, 0, 0, "sky"),
      sc(0, 0.31, 0, 0, 1, 0, "peach"),
    ]),
    part("rim", "cyl", [0, 0.52, 0], [0.68, 0.12, 0.68], TOY.foam, [
      sc(0, 0.06, 0.5, 0, 0.2, 1, "sky"),
    ]),
  ]),

  level(5, "Garden Apple", "A round apple with a leaf and a stem.", 2, ["coral", "sage"], [
    part("fruit", "sphere", [0, -0.05, 0], [0.78, 0.74, 0.78], TOY.rose, [
      sc(0.7, 0.1, 0.25, 0.9, 0.1, 0.3, "coral"),
      sc(-0.7, 0.1, 0.25, -0.9, 0.1, 0.3, "coral"),
      sc(0, -0.7, 0.1, 0, -1, 0.1, "sage"),
      sc(0, 0.15, -0.74, 0, 0.2, -1, "coral"),
    ]),
    part("stem", "cyl", [0, 0.78, 0], [0.08, 0.28, 0.08], TOY.cocoa, [
      sc(0, 0.14, 0, 0, 1, 0, "sage"),
    ]),
    part("leaf", "box", [0.28, 0.72, 0], [0.42, 0.08, 0.22], TOY.leaf, [
      sc(0.21, 0.04, 0, 1, 0.2, 0, "sage"),
    ]),
  ]),

  level(6, "Sailboat", "The sail covers the mast until its pins come out.", 2, ["sky", "coral"], [
    part("hull", "box", [0, -0.45, 0], [1.8, 0.38, 0.7], TOY.wood, boxScrews([1.8, 0.38, 0.7], [
      { side: "pz", spots: [[-0.5, 0], [0.5, 0]], color: "coral" },
      { side: "ny", spots: [[0, 0]], color: "sky" },
    ])),
    part("mast", "cyl", [0, 0.25, 0], [0.08, 1.05, 0.08], TOY.cocoa, [
      sc(0, 0.4, 0.08, 0, 0, 1, "sky"),
    ]),
    part("sail", "box", [0.38, 0.28, 0], [0.7, 0.85, 0.08], TOY.foam, [
      sc(0, 0.2, 0.04, 0, 0, 1, "sky"),
      sc(0, -0.2, 0.04, 0, 0, 1, "coral"),
      sc(0, 0, -0.04, 0, 0, -1, "coral"),
    ]),
  ]),

  level(7, "Table Lamp", "The shade hides the lamp pins underneath.", 2, ["honey", "plum"], [
    part("base", "cyl", [0, -0.7, 0], [0.48, 0.18, 0.48], TOY.lilac, [
      sc(0.4, 0, 0.2, 0.9, 0, 0.4, "plum"),
      sc(-0.4, 0, 0.2, -0.9, 0, 0.4, "plum"),
      sc(0, -0.09, 0, 0, -1, 0, "honey"),
    ]),
    part("stem", "cyl", [0, -0.15, 0], [0.1, 0.9, 0.1], TOY.wood, [
      sc(0.1, 0, 0, 1, 0, 0, "honey"),
    ]),
    part("shade", "cyl", [0, 0.5, 0], [0.7, 0.55, 0.7], TOY.butter, [
      sc(0.62, 0.05, 0.2, 0.9, 0, 0.3, "honey"),
      sc(-0.62, 0.05, 0.2, -0.9, 0, 0.3, "plum"),
      sc(0, 0.28, 0, 0, 1, 0, "plum"),
    ]),
  ]),

  level(8, "Berry Cake", "Layers of cake, with pins around the sides.", 2, ["peach", "coral"], [
    part("stand", "cyl", [0, -0.72, 0], [0.7, 0.12, 0.7], TOY.foam, [
      sc(0, -0.06, 0, 0, -1, 0, "peach"),
    ]),
    part("cake", "cyl", [0, -0.28, 0], [0.62, 0.7, 0.62], TOY.blush, [
      sc(0.62, 0.05, 0, 1, 0, 0, "coral"),
      sc(-0.62, 0.05, 0, -1, 0, 0, "coral"),
      sc(0, 0.05, 0.62, 0, 0, 1, "peach"),
      sc(0, 0.05, -0.62, 0, 0, -1, "peach"),
    ]),
    part("frost", "cyl", [0, 0.18, 0], [0.66, 0.18, 0.66], TOY.foam, [
      sc(0.5, 0.09, 0.2, 0.7, 0.6, 0.3, "coral"),
      sc(-0.4, 0.09, -0.3, -0.6, 0.6, -0.4, "peach"),
    ]),
    part("berry", "sphere", [0, 0.42, 0], [0.16, 0.16, 0.16], TOY.rose, [
      sc(0, 0.16, 0, 0, 1, 0, "coral"),
    ]),
  ]),

  level(9, "Toy Robot", "Three colours now. Check the robot's back plate.", 3, ["sky", "honey", "coral"], [
    part("body", "box", [0, -0.15, 0], [0.95, 0.9, 0.7], TOY.sky, boxScrews([0.95, 0.9, 0.7], [
      { side: "pz", spots: [[-0.25, -0.15], [0.25, -0.15]], color: "sky" },
      { side: "nz", spots: [[0, 0]], color: "honey" },
    ])),
    part("head", "box", [0, 0.58, 0], [0.7, 0.5, 0.6], TOY.foam, boxScrews([0.7, 0.5, 0.6], [
      { side: "pz", spots: [[-0.16, 0.05], [0.16, 0.05]], color: "coral" },
      { side: "py", spots: [[0, 0]], color: "honey" },
    ])),
    part("chest", "box", [0, -0.12, 0.42], [0.62, 0.4, 0.16], TOY.butter, [
      sc(0, 0, 0.08, 0, 0, 1, "coral"),
    ]),
    part("footL", "box", [-0.28, -0.72, 0.05], [0.32, 0.18, 0.42], TOY.cocoa, [
      sc(0, -0.09, 0, 0, -1, 0, "honey"),
    ]),
    part("footR", "box", [0.28, -0.72, 0.05], [0.32, 0.18, 0.42], TOY.cocoa, [
      sc(0, -0.09, 0, 0, -1, 0, "sky"),
    ]),
  ]),

  level(10, "Teapot", "Spout, lid, and handle all need a turn.", 3, ["sage", "peach", "honey"], [
    part("pot", "sphere", [0, -0.08, 0], [0.7, 0.55, 0.7], TOY.mint, [
      sc(0, -0.5, 0.15, 0, -1, 0.2, "sage"),
      sc(0, 0.1, -0.68, 0, 0.1, -1, "peach"),
      sc(-0.55, 0.05, 0.35, -0.8, 0, 0.5, "honey"),
    ]),
    part("lid", "cyl", [0, 0.52, 0], [0.38, 0.12, 0.38], TOY.butter, [
      sc(0, 0.06, 0, 0, 1, 0, "honey"),
    ]),
    part("spout", "box", [0.78, 0.08, 0], [0.42, 0.18, 0.18], TOY.peach, [
      sc(0.21, 0, 0, 1, 0, 0, "peach"),
      sc(0, 0.09, 0, 0, 1, 0, "sage"),
    ]),
    part("handle", "box", [-0.78, 0.05, 0], [0.22, 0.55, 0.16], TOY.wood, [
      sc(-0.11, 0.12, 0, -1, 0, 0, "honey"),
      sc(-0.11, -0.12, 0, -1, 0, 0, "sage"),
    ]),
  ]),

  level(11, "Music Box", "Open the lid to free the dancer plate.", 3, ["plum", "sky", "honey"], [
    part("box", "box", [0, -0.25, 0], [1.4, 0.7, 1.0], TOY.lilac, boxScrews([1.4, 0.7, 1.0], [
      { side: "pz", spots: [[-0.4, 0], [0.4, 0]], color: "plum" },
      { side: "nz", spots: [[0, 0]], color: "sky" },
    ])),
    part("lid", "box", [0, 0.22, 0], [1.45, 0.18, 1.05], TOY.sky, boxScrews([1.45, 0.18, 1.05], [
      { side: "py", spots: [[-0.4, 0], [0.4, 0], [0, 0.28]], color: "honey" },
    ])),
    part("dancer", "sphere", [0, 0.42, 0], [0.16, 0.16, 0.16], TOY.blush, [
      sc(0, 0.16, 0, 0, 1, 0, "plum"),
      sc(0.14, 0, 0.06, 0.9, 0, 0.4, "sky"),
    ]),
  ]),

  level(12, "Flower Pot", "Petals and pot pins sit on different sides.", 3, ["coral", "sage", "honey"], [
    part("pot", "cyl", [0, -0.4, 0], [0.5, 0.6, 0.5], TOY.peach, [
      sc(0.5, 0, 0, 1, 0, 0, "sage"),
      sc(-0.5, 0, 0, -1, 0, 0, "sage"),
      sc(0, -0.3, 0, 0, -1, 0, "honey"),
    ]),
    part("stem", "cyl", [0, 0.1, 0], [0.07, 0.45, 0.07], TOY.leaf, [
      sc(0.07, 0, 0, 1, 0, 0, "sage"),
    ]),
    part("bloom", "sphere", [0, 0.48, 0], [0.38, 0.28, 0.38], TOY.blush, [
      sc(0.34, 0.05, 0.1, 0.9, 0.1, 0.3, "coral"),
      sc(-0.34, 0.05, 0.1, -0.9, 0.1, 0.3, "coral"),
      sc(0, 0.26, 0, 0, 1, 0, "honey"),
      sc(0, 0.05, -0.36, 0, 0.1, -1, "coral"),
    ]),
  ]),

  level(13, "Alarm Clock", "Bells on top, feet below, pins all around.", 2, ["honey", "sky", "coral"], [
    part("face", "cyl", [0, 0, 0], [0.7, 0.28, 0.7], TOY.foam, [
      sc(0, 0, 0.7, 0, 0, 1, "sky"),
      sc(0, 0, -0.7, 0, 0, -1, "sky"),
      sc(0.7, 0, 0, 1, 0, 0, "honey"),
    ]),
    part("bellL", "sphere", [-0.42, 0.62, 0], [0.22, 0.2, 0.22], TOY.butter, [
      sc(0, 0.2, 0, 0, 1, 0, "honey"),
    ]),
    part("bellR", "sphere", [0.42, 0.62, 0], [0.22, 0.2, 0.22], TOY.butter, [
      sc(0, 0.2, 0, 0, 1, 0, "coral"),
    ]),
    part("footL", "box", [-0.32, -0.62, 0.1], [0.22, 0.16, 0.22], TOY.wood, [
      sc(0, -0.08, 0, 0, -1, 0, "coral"),
    ]),
    part("footR", "box", [0.32, -0.62, 0.1], [0.22, 0.16, 0.22], TOY.wood, [
      sc(0, -0.08, 0, 0, -1, 0, "coral"),
      sc(0, 0, 0.11, 0, 0, 1, "sky"),
    ]),
  ]),

  level(14, "Picnic Basket", "The lid covers the basket until you turn and unpin it.", 2, ["peach", "sage", "coral"], [
    part("basket", "box", [0, -0.2, 0], [1.5, 0.8, 1.05], TOY.wood, boxScrews([1.5, 0.8, 1.05], [
      { side: "pz", spots: [[-0.4, -0.1], [0.4, -0.1]], color: "peach" },
      { side: "nz", spots: [[0, 0]], color: "sage" },
    ])),
    part("lid", "box", [0, 0.32, 0], [1.58, 0.2, 1.12], TOY.cocoa, boxScrews([1.58, 0.2, 1.12], [
      { side: "py", spots: [[-0.4, 0], [0.4, 0]], color: "coral" },
      { side: "pz", spots: [[0, 0]], color: "sage" },
    ])),
    part("cloth", "box", [0, 0.08, 0.2], [0.7, 0.08, 0.5], TOY.blush, [
      sc(0, 0.04, 0, 0, 1, 0, "peach"),
      sc(0.3, 0, 0.25, 0.7, 0, 0.7, "coral"),
    ]),
  ]),

  level(15, "Toy Train", "Wheels, cabin, and a little stack.", 2, ["coral", "sky", "honey"], [
    part("engine", "box", [-0.25, -0.1, 0], [1.1, 0.6, 0.7], TOY.blush, boxScrews([1.1, 0.6, 0.7], [
      { side: "pz", spots: [[-0.25, 0], [0.25, 0]], color: "coral" },
      { side: "nz", spots: [[0, 0]], color: "sky" },
    ])),
    part("cabin", "box", [0.55, 0.15, 0], [0.6, 0.7, 0.68], TOY.sky, boxScrews([0.6, 0.7, 0.68], [
      { side: "px", spots: [[0, 0.05]], color: "honey" },
      { side: "py", spots: [[0, 0]], color: "coral" },
    ])),
    part("wheelL", "cyl", [-0.4, -0.52, 0.38], [0.22, 0.1, 0.22], TOY.cocoa, [
      sc(0, 0, 0.05, 0, 0, 1, "honey"),
    ]),
    part("wheelR", "cyl", [0.35, -0.52, 0.38], [0.22, 0.1, 0.22], TOY.cocoa, [
      sc(0, 0, 0.05, 0, 0, 1, "sky"),
    ]),
    part("stack", "cyl", [-0.45, 0.38, 0], [0.12, 0.32, 0.12], TOY.cocoa, [
      sc(0, 0.16, 0, 0, 1, 0, "honey"),
    ]),
  ]),

  level(16, "Tiny Cottage", "Roof, chimney, and a door on the front.", 2, ["sage", "honey", "plum"], [
    part("walls", "box", [0, -0.2, 0], [1.4, 0.95, 1.15], TOY.cream, boxScrews([1.4, 0.95, 1.15], [
      { side: "pz", spots: [[-0.38, -0.1], [0.38, -0.1]], color: "sage" },
      { side: "nz", spots: [[0, 0]], color: "honey" },
    ])),
    part("roof", "box", [0, 0.45, 0], [1.65, 0.28, 1.35], TOY.lilac, boxScrews([1.65, 0.28, 1.35], [
      { side: "py", spots: [[-0.4, 0], [0.4, 0]], color: "plum" },
      { side: "nz", spots: [[0, 0]], color: "honey" },
    ])),
    part("chimney", "box", [0.42, 0.72, -0.2], [0.22, 0.4, 0.22], TOY.cocoa, [
      sc(0, 0.2, 0, 0, 1, 0, "sage"),
      sc(0.11, 0, 0, 1, 0, 0, "plum"),
    ]),
  ]),

  level(17, "Camera", "The lens plate sits on the front.", 2, ["sky", "honey", "coral"], [
    part("body", "box", [0, 0, 0], [1.45, 0.9, 0.7], TOY.sky, boxScrews([1.45, 0.9, 0.7], [
      { side: "nz", spots: [[-0.4, 0], [0.4, 0]], color: "sky" },
      { side: "px", spots: [[0, 0]], color: "honey" },
    ])),
    part("lens", "cyl", [0, 0, 0.48], [0.32, 0.28, 0.32], TOY.cocoa, [
      sc(0, 0, 0.14, 0, 0, 1, "coral"),
      sc(0.28, 0, 0.05, 1, 0, 0, "honey"),
    ]),
    part("flash", "box", [-0.42, 0.52, 0.1], [0.32, 0.16, 0.28], TOY.butter, [
      sc(0, 0.08, 0, 0, 1, 0, "coral"),
    ]),
    part("dial", "cyl", [0.48, 0.5, 0], [0.12, 0.1, 0.12], TOY.foam, [
      sc(0, 0.05, 0, 0, 1, 0, "honey"),
      sc(0, 0, 0.12, 0, 0, 1, "sky"),
    ]),
  ]),

  level(18, "Ice Cream", "Scoops stack up, cone below.", 2, ["peach", "sage", "coral"], [
    part("cone", "cone", [0, -0.45, 0], [0.38, 0.9, 0.38], TOY.butter, [
      sc(0.22, -0.1, 0.18, 0.7, -0.2, 0.6, "peach"),
      sc(-0.22, -0.1, 0.18, -0.7, -0.2, 0.6, "peach"),
      sc(0, -0.42, 0, 0, -1, 0, "sage"),
    ]),
    part("scoop", "sphere", [0, 0.2, 0], [0.42, 0.36, 0.42], TOY.mint, [
      sc(0.4, 0, 0.1, 1, 0, 0.2, "sage"),
      sc(-0.4, 0, 0.1, -1, 0, 0.2, "sage"),
    ]),
    part("scoop2", "sphere", [0, 0.62, 0], [0.34, 0.3, 0.34], TOY.blush, [
      sc(0, 0.28, 0, 0, 1, 0, "coral"),
      sc(0.2, 0.05, 0.26, 0.5, 0, 0.8, "coral"),
      sc(-0.2, 0.05, -0.26, -0.5, 0, -0.8, "coral"),
    ]),
  ]),

  level(19, "Windmill", "Blades cover the tower. Turn it to see the back.", 3, ["sky", "honey", "sage", "coral"], [
    part("tower", "box", [0, -0.25, 0], [0.7, 1.2, 0.7], TOY.cream, boxScrews([0.7, 1.2, 0.7], [
      { side: "pz", spots: [[-0.18, -0.2], [0.18, -0.2]], color: "sky" },
      { side: "nz", spots: [[0, -0.15]], color: "honey" },
    ])),
    part("cap", "box", [0, 0.5, 0], [0.85, 0.28, 0.85], TOY.blush, boxScrews([0.85, 0.28, 0.85], [
      { side: "py", spots: [[0, 0]], color: "coral" },
      { side: "px", spots: [[0, 0]], color: "sage" },
    ])),
    part("blade", "box", [0, 0.55, 0.48], [1.5, 0.16, 0.08], TOY.foam, [
      sc(-0.55, 0, 0.04, 0, 0, 1, "sage"),
      sc(0.55, 0, 0.04, 0, 0, 1, "honey"),
      sc(0, 0, -0.04, 0, 0, -1, "coral"),
    ]),
    part("hub", "cyl", [0, 0.55, 0.56], [0.14, 0.1, 0.14], TOY.butter, [
      sc(0, 0, 0.05, 0, 0, 1, "sky"),
    ]),
    part("door", "box", [0, -0.7, 0.36], [0.28, 0.4, 0.06], TOY.wood, [
      sc(0, 0, 0.03, 0, 0, 1, "coral"),
      sc(0, -0.2, 0, 0, -1, 0, "sage"),
    ]),
  ]),

  level(20, "Teddy", "Ears, tummy, and a pin on the back.", 3, ["honey", "coral", "sky", "sage"], [
    part("body", "sphere", [0, -0.2, 0], [0.55, 0.5, 0.48], TOY.butter, [
      sc(0.48, 0, 0.15, 0.9, 0, 0.3, "honey"),
      sc(-0.48, 0, 0.15, -0.9, 0, 0.3, "honey"),
      sc(0, -0.1, -0.46, 0, 0, -1, "coral"),
    ]),
    part("head", "sphere", [0, 0.48, 0.05], [0.4, 0.36, 0.38], TOY.wood, [
      sc(0.22, 0.05, 0.3, 0.5, 0, 0.8, "sky"),
      sc(-0.22, 0.05, 0.3, -0.5, 0, 0.8, "sky"),
      sc(0, 0.32, 0, 0, 1, 0, "sage"),
    ]),
    part("earL", "sphere", [-0.32, 0.78, 0], [0.16, 0.16, 0.12], TOY.cocoa, [
      sc(0, 0.14, 0, 0, 1, 0, "coral"),
    ]),
    part("earR", "sphere", [0.32, 0.78, 0], [0.16, 0.16, 0.12], TOY.cocoa, [
      sc(0, 0.14, 0, 0, 1, 0, "coral"),
    ]),
    part("tummy", "sphere", [0, -0.18, 0.38], [0.28, 0.26, 0.12], TOY.cream, [
      sc(0, 0, 0.12, 0, 0, 1, "sage"),
      sc(0.16, -0.08, 0.08, 0.6, -0.2, 0.7, "sage"),
    ]),
    part("bow", "box", [0, 0.18, 0.4], [0.28, 0.12, 0.08], TOY.blush, [
      sc(0, 0, 0.04, 0, 0, 1, "sky"),
    ]),
  ]),

  level(21, "Lighthouse", "Stripes, lamp room, and a roof.", 3, ["coral", "sky", "honey", "plum"], [
    part("base", "cyl", [0, -0.75, 0], [0.55, 0.22, 0.55], TOY.cocoa, [
      sc(0.5, 0, 0.15, 0.9, 0, 0.3, "plum"),
      sc(-0.5, 0, 0.15, -0.9, 0, 0.3, "plum"),
      sc(0, -0.11, 0, 0, -1, 0, "honey"),
    ]),
    part("tower", "cyl", [0, -0.1, 0], [0.38, 1.05, 0.38], TOY.foam, [
      sc(0.38, 0.15, 0, 1, 0, 0, "coral"),
      sc(-0.38, 0.15, 0, -1, 0, 0, "coral"),
      sc(0, 0, 0.38, 0, 0, 1, "sky"),
      sc(0, -0.2, -0.38, 0, 0, -1, "coral"),
    ]),
    part("lamp", "cyl", [0, 0.58, 0], [0.42, 0.28, 0.42], TOY.butter, [
      sc(0.4, 0, 0.1, 1, 0, 0.2, "honey"),
      sc(-0.4, 0, 0.1, -1, 0, 0.2, "honey"),
    ]),
    part("roof", "cone", [0, 0.88, 0], [0.48, 0.32, 0.48], TOY.blush, [
      sc(0, 0.16, 0, 0, 1, 0, "plum"),
      sc(0.2, 0, 0.2, 0.6, 0.2, 0.6, "sky"),
    ]),
  ]),

  level(22, "Picnic Cart", "Wheels on both sides, crate on top.", 3, ["sage", "coral", "sky", "honey"], [
    part("crate", "box", [0, 0.05, 0], [1.3, 0.55, 0.8], TOY.mint, boxScrews([1.3, 0.55, 0.8], [
      { side: "pz", spots: [[-0.35, 0], [0.35, 0]], color: "sky" },
      { side: "nz", spots: [[0, 0]], color: "honey" },
    ])),
    part("wheelL", "cyl", [-0.45, -0.42, 0.46], [0.26, 0.1, 0.26], TOY.cocoa, [
      sc(0, 0, 0.05, 0, 0, 1, "sage"),
      sc(0, 0, -0.05, 0, 0, -1, "coral"),
    ]),
    part("wheelR", "cyl", [0.45, -0.42, 0.46], [0.26, 0.1, 0.26], TOY.cocoa, [
      sc(0, 0, 0.05, 0, 0, 1, "sage"),
      sc(0.0, 0.26, 0, 0, 1, 0, "sky"),
    ]),
    part("wheelB", "cyl", [0, -0.42, -0.46], [0.26, 0.1, 0.26], TOY.cocoa, [
      sc(0, 0, -0.05, 0, 0, -1, "honey"),
      sc(0.26, 0, 0, 1, 0, 0, "coral"),
    ]),
    part("handle", "box", [0, 0.42, -0.42], [0.7, 0.1, 0.1], TOY.wood, [
      sc(0, 0.05, 0, 0, 1, 0, "coral"),
    ]),
  ]),

  level(23, "Cupcake", "Wrapper, frosting, and a cherry.", 3, ["peach", "coral", "honey", "plum"], [
    part("cup", "cyl", [0, -0.35, 0], [0.5, 0.55, 0.5], TOY.peach, [
      sc(0.5, 0, 0, 1, 0, 0, "peach"),
      sc(-0.5, 0, 0, -1, 0, 0, "peach"),
      sc(0, -0.28, 0, 0, -1, 0, "honey"),
    ]),
    part("frost", "sphere", [0, 0.15, 0], [0.58, 0.32, 0.58], TOY.blush, [
      sc(0.5, 0.05, 0.15, 0.9, 0.1, 0.3, "coral"),
      sc(-0.5, 0.05, 0.15, -0.9, 0.1, 0.3, "coral"),
      sc(0, 0.05, -0.55, 0, 0.1, -1, "plum"),
    ]),
    part("swirl", "sphere", [0, 0.48, 0], [0.28, 0.22, 0.28], TOY.lilac, [
      sc(0, 0.2, 0, 0, 1, 0, "plum"),
      sc(0.22, 0, 0.12, 0.8, 0, 0.4, "honey"),
      sc(-0.22, 0, 0.12, -0.8, 0, 0.4, "plum"),
    ]),
    part("cherry", "sphere", [0, 0.74, 0], [0.12, 0.12, 0.12], TOY.rose, [
      sc(0, 0.12, 0, 0, 1, 0, "honey"),
      sc(0.1, 0, 0.06, 0.8, 0, 0.4, "coral"),
    ]),
  ]),

  level(24, "Radio", "Grille on the front, dial on the side.", 3, ["sky", "honey", "sage", "coral"], [
    part("body", "box", [0, -0.05, 0], [1.5, 0.9, 0.7], TOY.sky, boxScrews([1.5, 0.9, 0.7], [
      { side: "nz", spots: [[-0.4, 0], [0.4, 0]], color: "sky" },
      { side: "py", spots: [[-0.4, 0]], color: "honey" },
    ])),
    part("grille", "box", [-0.25, -0.05, 0.38], [0.7, 0.5, 0.08], TOY.cocoa, [
      sc(-0.18, 0.1, 0.04, 0, 0, 1, "sage"),
      sc(0.18, 0.1, 0.04, 0, 0, 1, "sage"),
      sc(0, -0.12, 0.04, 0, 0, 1, "coral"),
    ]),
    part("dial", "cyl", [0.48, 0.05, 0.4], [0.16, 0.08, 0.16], TOY.butter, [
      sc(0, 0, 0.04, 0, 0, 1, "honey"),
    ]),
    part("antenna", "cyl", [0.55, 0.7, -0.1], [0.05, 0.55, 0.05], TOY.foam, [
      sc(0, 0.28, 0, 0, 1, 0, "coral"),
      sc(0.05, 0, 0, 1, 0, 0, "sky"),
    ]),
    part("button", "cyl", [0.48, -0.28, 0.4], [0.1, 0.06, 0.1], TOY.blush, [
      sc(0, 0, 0.03, 0, 0, 1, "coral"),
      sc(0, 0, -0.03, 0, 0, -1, "honey"),
    ]),
  ]),

  level(25, "Treehouse", "Leaves cover the little house.", 3, ["sage", "honey", "sky", "coral"], [
    part("trunk", "cyl", [0, -0.45, 0], [0.22, 0.9, 0.22], TOY.cocoa, [
      sc(0.22, 0, 0, 1, 0, 0, "honey"),
      sc(-0.22, 0, 0, -1, 0, 0, "honey"),
      sc(0, -0.45, 0, 0, -1, 0, "sage"),
    ]),
    part("house", "box", [0, 0.2, 0], [0.9, 0.55, 0.7], TOY.butter, boxScrews([0.9, 0.55, 0.7], [
      { side: "pz", spots: [[-0.22, 0], [0.22, 0]], color: "coral" },
      { side: "nz", spots: [[0, 0]], color: "sky" },
    ])),
    part("leaves", "sphere", [0, 0.7, 0], [0.7, 0.4, 0.7], TOY.leaf, [
      sc(0.6, 0.05, 0.15, 0.9, 0.1, 0.2, "sage"),
      sc(-0.6, 0.05, 0.15, -0.9, 0.1, 0.2, "sage"),
      sc(0, 0.38, 0, 0, 1, 0, "sky"),
    ]),
    part("rail", "box", [0, 0.0, 0.4], [0.85, 0.08, 0.08], TOY.wood, [
      sc(0, 0, 0.04, 0, 0, 1, "sky"),
      sc(0.4, 0, 0, 1, 0, 0, "coral"),
    ]),
  ]),

  level(26, "Submarine", "Hatch on top, propeller at the back.", 3, ["sky", "honey", "plum", "sage"], [
    part("hull", "sphere", [0, 0, 0], [1.05, 0.42, 0.48], TOY.sky, [
      sc(0.7, 0.05, 0.25, 0.8, 0, 0.5, "sky"),
      sc(-0.7, 0.05, 0.25, -0.8, 0, 0.5, "sky"),
      sc(0, -0.4, 0, 0, -1, 0, "honey"),
    ]),
    part("hatch", "cyl", [0, 0.42, 0], [0.2, 0.16, 0.2], TOY.butter, [
      sc(0, 0.08, 0, 0, 1, 0, "plum"),
      sc(0.18, 0, 0.08, 0.9, 0, 0.3, "sage"),
    ]),
    part("fin", "box", [0, 0.55, -0.15], [0.1, 0.28, 0.28], TOY.lilac, [
      sc(0, 0.14, 0, 0, 1, 0, "plum"),
    ]),
    part("prop", "cyl", [-1.05, 0, 0], [0.16, 0.08, 0.16], TOY.cocoa, [
      sc(-0.04, 0, 0, -1, 0, 0, "honey"),
      sc(0, 0.16, 0, 0, 1, 0, "sage"),
    ]),
    part("nose", "sphere", [1.0, 0, 0], [0.2, 0.2, 0.2], TOY.foam, [
      sc(0.2, 0, 0, 1, 0, 0, "plum"),
      sc(0, 0.18, 0.08, 0, 0.9, 0.3, "sage"),
    ]),
  ]),

  level(27, "Carousel", "Canopy, pole, and little horses.", 3, ["coral", "honey", "sky", "plum"], [
    part("deck", "cyl", [0, -0.55, 0], [0.95, 0.14, 0.95], TOY.wood, [
      sc(0.8, 0, 0.3, 0.8, 0, 0.4, "honey"),
      sc(-0.8, 0, 0.3, -0.8, 0, 0.4, "honey"),
      sc(0, -0.07, 0, 0, -1, 0, "sky"),
    ]),
    part("pole", "cyl", [0, 0.05, 0], [0.08, 1.05, 0.08], TOY.foam, [
      sc(0.08, 0.2, 0, 1, 0, 0, "plum"),
    ]),
    part("horse", "box", [0.42, -0.15, 0.15], [0.4, 0.28, 0.22], TOY.blush, [
      sc(0, 0, 0.11, 0, 0, 1, "sky"),
      sc(0.2, 0, 0, 1, 0, 0, "coral"),
    ]),
    part("canopy", "cone", [0, 0.7, 0], [1.05, 0.4, 1.05], TOY.butter, [
      sc(0, 0.2, 0, 0, 1, 0, "coral"),
      sc(0.6, -0.05, 0.3, 0.7, 0, 0.5, "plum"),
      sc(-0.6, -0.05, 0.3, -0.7, 0, 0.5, "plum"),
    ]),
    part("flag", "box", [0, 1.0, 0], [0.22, 0.12, 0.04], TOY.blush, [
      sc(0, 0, 0.02, 0, 0, 1, "sky"),
      sc(0, 0.06, 0, 0, 1, 0, "coral"),
    ]),
  ]),

  level(28, "Mushroom House", "The spotted cap covers the stem.", 3, ["coral", "sage", "honey", "sky"], [
    part("stem", "cyl", [0, -0.3, 0], [0.42, 0.85, 0.42], TOY.cream, [
      sc(0.42, 0, 0.1, 1, 0, 0.2, "sage"),
      sc(-0.42, 0, 0.1, -1, 0, 0.2, "sage"),
      sc(0, -0.42, 0, 0, -1, 0, "honey"),
      sc(0, 0, -0.42, 0, 0, -1, "sky"),
    ]),
    part("cap", "sphere", [0, 0.4, 0], [0.85, 0.4, 0.85], TOY.blush, [
      sc(0.7, 0.05, 0.2, 0.9, 0.1, 0.3, "coral"),
      sc(-0.7, 0.05, 0.2, -0.9, 0.1, 0.3, "coral"),
      sc(0, 0.38, 0, 0, 1, 0, "honey"),
      sc(0, 0.1, -0.8, 0, 0.1, -1, "coral"),
    ]),
    part("door", "box", [0, -0.4, 0.42], [0.28, 0.4, 0.06], TOY.wood, [
      sc(0, 0.05, 0.03, 0, 0, 1, "sky"),
    ]),
    part("step", "box", [0, -0.78, 0.5], [0.4, 0.1, 0.22], TOY.wood, [
      sc(0, 0, 0.11, 0, 0, 1, "honey"),
      sc(0, -0.05, 0, 0, -1, 0, "sage"),
    ]),
  ]),

  level(29, "Rocket", "Fins, nose, and a flame cup.", 3, ["sky", "coral", "honey", "plum", "sage"], [
    part("body", "cyl", [0, 0, 0], [0.38, 1.15, 0.38], TOY.foam, [
      sc(0.38, 0.15, 0, 1, 0, 0, "sky"),
      sc(-0.38, 0.15, 0, -1, 0, 0, "sky"),
      sc(0, 0, 0.38, 0, 0, 1, "honey"),
    ]),
    part("nose", "cone", [0, 0.85, 0], [0.4, 0.5, 0.4], TOY.blush, [
      sc(0, 0.25, 0, 0, 1, 0, "coral"),
      sc(0.22, -0.05, 0.15, 0.7, 0, 0.5, "plum"),
    ]),
    part("finL", "box", [-0.48, -0.35, 0], [0.28, 0.4, 0.08], TOY.sky, [
      sc(-0.14, 0, 0, -1, 0, 0, "sage"),
      sc(0, -0.2, 0, 0, -1, 0, "plum"),
    ]),
    part("finR", "box", [0.48, -0.35, 0], [0.28, 0.4, 0.08], TOY.sky, [
      sc(0.14, 0, 0, 1, 0, 0, "sage"),
      sc(0, 0, 0.04, 0, 0, 1, "coral"),
    ]),
    part("flame", "cyl", [0, -0.72, 0], [0.28, 0.18, 0.28], TOY.butter, [
      sc(0, -0.09, 0, 0, -1, 0, "honey"),
      sc(0.24, 0, 0.1, 0.9, 0, 0.3, "plum"),
    ]),
    part("badge", "cyl", [0, 0.15, 0.4], [0.12, 0.05, 0.12], TOY.butter, [
      sc(0, 0, 0.03, 0, 0, 1, "coral"),
      sc(0, 0.12, 0, 0, 1, 0, "sage"),
    ]),
  ]),

  level(30, "Piano", "Lid, keys, and a bench.", 3, ["plum", "honey", "sky", "coral"], [
    part("body", "box", [0, 0.05, -0.1], [1.6, 0.7, 0.7], TOY.cocoa, boxScrews([1.6, 0.7, 0.7], [
      { side: "nz", spots: [[-0.45, 0], [0.45, 0]], color: "plum" },
      { side: "px", spots: [[0, 0]], color: "honey" },
    ])),
    part("keys", "box", [0, -0.05, 0.38], [1.4, 0.12, 0.4], TOY.foam, [
      sc(-0.4, 0.06, 0, 0, 1, 0, "sky"),
      sc(0.4, 0.06, 0, 0, 1, 0, "sky"),
      sc(0, 0, 0.2, 0, 0, 1, "coral"),
    ]),
    part("lid", "box", [0, 0.48, -0.15], [1.55, 0.1, 0.65], TOY.lilac, [
      sc(-0.4, 0.05, 0, 0, 1, 0, "honey"),
      sc(0.4, 0.05, 0, 0, 1, 0, "coral"),
      sc(0, 0, -0.32, 0, 0, -1, "coral"),
    ]),
    part("bench", "box", [0, -0.45, 0.7], [0.7, 0.16, 0.32], TOY.wood, [
      sc(0, -0.08, 0, 0, -1, 0, "plum"),
      sc(0, 0, 0.16, 0, 0, 1, "honey"),
    ]),
  ]),

  level(31, "Greenhouse", "Glass house over a planter.", 3, ["sage", "sky", "honey", "peach"], [
    part("planter", "box", [0, -0.55, 0], [1.4, 0.35, 0.9], TOY.peach, boxScrews([1.4, 0.35, 0.9], [
      { side: "pz", spots: [[-0.4, 0], [0.4, 0]], color: "peach" },
      { side: "ny", spots: [[0, 0]], color: "honey" },
    ])),
    part("glass", "box", [0, 0.05, 0], [1.2, 0.8, 0.75], TOY.sky, boxScrews([1.2, 0.8, 0.75], [
      { side: "pz", spots: [[-0.3, 0.1], [0.3, 0.1]], color: "sky" },
      { side: "nz", spots: [[0, 0]], color: "sage" },
    ])),
    part("roof", "box", [0, 0.55, 0], [1.4, 0.18, 0.9], TOY.mint, [
      sc(-0.35, 0.09, 0, 0, 1, 0, "sage"),
      sc(0.35, 0.09, 0, 0, 1, 0, "honey"),
      sc(0, 0, 0.45, 0, 0, 1, "honey"),
    ]),
    part("door", "box", [0, -0.05, 0.4], [0.32, 0.5, 0.06], TOY.cream, [
      sc(0, 0.1, 0.03, 0, 0, 1, "sage"),
      sc(0.16, 0, 0, 1, 0, 0, "sky"),
    ]),
  ]),

  level(32, "Hot Air Balloon", "Envelope above, basket below.", 3, ["coral", "honey", "sky", "plum"], [
    part("basket", "box", [0, -0.75, 0], [0.5, 0.32, 0.5], TOY.wood, boxScrews([0.5, 0.32, 0.5], [
      { side: "pz", spots: [[-0.12, 0], [0.12, 0]], color: "honey" },
      { side: "ny", spots: [[0, 0]], color: "plum" },
    ])),
    part("ropes", "box", [0, -0.4, 0], [0.08, 0.4, 0.08], TOY.cocoa, [
      sc(0, 0, 0.04, 0, 0, 1, "sky"),
    ]),
    part("balloon", "sphere", [0, 0.35, 0], [0.75, 0.8, 0.75], TOY.blush, [
      sc(0.65, 0.1, 0.25, 0.8, 0.1, 0.4, "coral"),
      sc(-0.65, 0.1, 0.25, -0.8, 0.1, 0.4, "coral"),
      sc(0, 0.75, 0, 0, 1, 0, "plum"),
      sc(0, 0.1, -0.72, 0, 0.1, -1, "coral"),
    ]),
    part("band", "cyl", [0, -0.15, 0], [0.55, 0.1, 0.55], TOY.butter, [
      sc(0.5, 0, 0.15, 0.9, 0, 0.3, "sky"),
      sc(-0.5, 0, 0.15, -0.9, 0, 0.3, "plum"),
      sc(0, 0, 0.55, 0, 0, 1, "honey"),
    ]),
  ]),

  level(33, "Castle", "Keep, towers, and a little flag.", 3, ["sky", "honey", "plum", "coral", "sage"], [
    part("keep", "box", [0, -0.15, 0], [0.9, 0.9, 0.8], TOY.sky, boxScrews([0.9, 0.9, 0.8], [
      { side: "pz", spots: [[-0.22, -0.1], [0.22, -0.1]], color: "sky" },
      { side: "nz", spots: [[0, 0]], color: "honey" },
    ])),
    part("towerL", "cyl", [-0.7, -0.05, 0], [0.24, 1.05, 0.24], TOY.lilac, [
      sc(-0.24, 0.1, 0, -1, 0, 0, "plum"),
      sc(0, 0.52, 0, 0, 1, 0, "sage"),
    ]),
    part("towerR", "cyl", [0.7, -0.05, 0], [0.24, 1.05, 0.24], TOY.lilac, [
      sc(0.24, 0.1, 0, 1, 0, 0, "coral"),
      sc(0, 0.52, 0, 0, 1, 0, "honey"),
    ]),
    part("roof", "box", [0, 0.42, 0], [1.05, 0.16, 0.95], TOY.blush, [
      sc(0, 0.08, 0, 0, 1, 0, "coral"),
      sc(-0.3, 0, 0.48, 0, 0, 1, "sage"),
      sc(0.3, 0, 0.48, 0, 0, 1, "honey"),
    ]),
    part("flag", "box", [0, 0.7, 0], [0.08, 0.28, 0.08], TOY.butter, [
      sc(0, 0.14, 0, 0, 1, 0, "plum"),
    ]),
    part("gate", "box", [0, -0.45, 0.42], [0.3, 0.4, 0.06], TOY.cocoa, [
      sc(0, 0, 0.03, 0, 0, 1, "sky"),
      sc(0, -0.2, 0, 0, -1, 0, "coral"),
    ]),
    part("bush", "sphere", [-0.7, -0.55, 0.4], [0.16, 0.14, 0.16], TOY.leaf, [
      sc(0, 0.14, 0, 0, 1, 0, "sage"),
      sc(0.9, -0.55, 0.4, 1, 0, 0, "plum"),
    ]),
  ]),

  level(34, "Ferris Wheel", "Cabins pin onto the wheel.", 3, ["coral", "sky", "honey", "sage"], [
    part("stand", "box", [0, -0.7, 0], [0.7, 0.4, 0.28], TOY.wood, [
      sc(0, -0.2, 0, 0, -1, 0, "honey"),
      sc(-0.35, 0, 0, -1, 0, 0, "honey"),
      sc(0.35, 0, 0, 1, 0, 0, "sage"),
    ]),
    part("wheel", "cyl", [0, 0.15, 0], [0.85, 0.1, 0.85], TOY.foam, [
      sc(0, 0.85, 0.05, 0, 1, 0, "sky"),
      sc(-0.85, 0, 0.05, -1, 0, 0, "sky"),
      sc(0.85, 0, 0.05, 1, 0, 0, "coral"),
    ]),
    part("hub", "cyl", [0, 0.15, 0.08], [0.16, 0.12, 0.16], TOY.butter, [
      sc(0, 0, 0.06, 0, 0, 1, "sage"),
    ]),
    part("cabin", "box", [0, -0.55, 0.12], [0.28, 0.22, 0.22], TOY.blush, [
      sc(0, 0, 0.11, 0, 0, 1, "coral"),
      sc(0, -0.11, 0, 0, -1, 0, "sage"),
    ]),
    part("cabinR", "box", [0.7, 0.15, 0.12], [0.24, 0.2, 0.2], TOY.sky, [
      sc(0.12, 0, 0, 1, 0, 0, "honey"),
      sc(0, 0, 0.1, 0, 0, 1, "sky"),
    ]),
  ]),

  level(35, "Moon Cottage", "A night house with pins on the roof and chimney.", 3, ["plum", "sky", "honey", "peach", "sage"], [
    part("walls", "box", [0, -0.2, 0], [1.3, 0.9, 1.05], TOY.lilac, boxScrews([1.3, 0.9, 1.05], [
      { side: "pz", spots: [[-0.35, -0.1], [0.35, -0.1]], color: "plum" },
      { side: "nz", spots: [[0, 0]], color: "peach" },
    ])),
    part("roof", "box", [0, 0.42, 0], [1.55, 0.24, 1.25], TOY.sky, boxScrews([1.55, 0.24, 1.25], [
      { side: "py", spots: [[-0.4, 0], [0.4, 0]], color: "honey" },
      { side: "nz", spots: [[0, 0]], color: "sky" },
    ])),
    part("moon", "cyl", [0, 0.0, 0.55], [0.2, 0.06, 0.2], TOY.butter, [
      sc(0, 0, 0.03, 0, 0, 1, "sage"),
    ]),
    part("chimney", "box", [0.38, 0.68, -0.15], [0.2, 0.36, 0.2], TOY.cocoa, [
      sc(0, 0.18, 0, 0, 1, 0, "sage"),
      sc(0.1, 0, 0, 1, 0, 0, "plum"),
    ]),
    part("star", "sphere", [-0.7, 0.7, 0.2], [0.12, 0.12, 0.12], TOY.foam, [
      sc(0, 0.12, 0, 0, 1, 0, "sky"),
    ]),
    part("step", "box", [0, -0.72, 0.6], [0.4, 0.1, 0.22], TOY.wood, [
      sc(0, 0, 0.11, 0, 0, 1, "peach"),
      sc(0.7, 0.55, 0.15, 1, 0, 0, "sky"),
      sc(-0.55, -0.55, 0.35, -1, 0, 0, "honey"),
    ]),
  ]),

  level(36, "Grand Picnic", "The last parcel: basket, blanket, and treats.", 3, ["coral", "honey", "sage", "sky", "plum"], [
    part("blanket", "box", [0, -0.7, 0], [1.9, 0.1, 1.5], TOY.blush, [
      sc(-0.6, 0.05, 0.4, 0, 1, 0, "coral"),
      sc(0.6, 0.05, 0.4, 0, 1, 0, "honey"),
      sc(0, 0.05, -0.5, 0, 1, 0, "sage"),
    ]),
    part("basket", "box", [0, -0.3, 0], [0.9, 0.6, 0.7], TOY.wood, boxScrews([0.9, 0.6, 0.7], [
      { side: "pz", spots: [[-0.22, 0], [0.22, 0]], color: "sky" },
      { side: "nz", spots: [[0, 0]], color: "plum" },
    ])),
    part("lid", "box", [0, 0.1, 0], [0.98, 0.14, 0.78], TOY.cocoa, [
      sc(-0.25, 0.07, 0, 0, 1, 0, "plum"),
      sc(0.25, 0.07, 0, 0, 1, 0, "coral"),
      sc(0, 0, 0.39, 0, 0, 1, "honey"),
    ]),
    part("apple", "sphere", [-0.7, -0.48, 0.35], [0.16, 0.16, 0.16], TOY.rose, [
      sc(0, 0.16, 0, 0, 1, 0, "sage"),
    ]),
    part("cup", "cyl", [0.7, -0.48, 0.3], [0.14, 0.22, 0.14], TOY.mint, [
      sc(0.14, 0, 0, 1, 0, 0, "sky"),
      sc(0, 0.11, 0, 0, 1, 0, "plum"),
    ]),
    part("lemon", "sphere", [0.55, -0.52, -0.4], [0.13, 0.13, 0.13], TOY.butter, [
      sc(0, 0.13, 0, 0, 1, 0, "coral"),
      sc(-0.5, -0.5, -0.35, -1, 0, 0, "sage"),
    ]),
  ]),
];

function padLevel(levelData) {
  const counts = colorCounts(levelData);
  let n = 0;
  for (const color of levelData.colors) {
    let need = (3 - ((counts[color] || 0) % 3)) % 3;
    while (need > 0) {
      const host = levelData.parts[n % levelData.parts.length];
      const [w, h, d] = host.size;
      const side = n % 2 === 0 ? 1 : -1;
      if (host.kind === "box") {
        host.screws.push(sc(side * w * 0.28, h / 2, side * d * 0.18, 0, 1, 0, color));
      } else {
        host.screws.push(sc(side * w * 0.7, h * 0.15, side * d * 0.35, side, 0.2, side * 0.4, color));
      }
      n += 1;
      need -= 1;
    }
  }
  return levelData;
}

for (const item of LEVELS) padLevel(item);

export function colorCounts(levelData) {
  const counts = {};
  for (const item of levelData.parts) {
    for (const pin of item.screws) {
      counts[pin.color] = (counts[pin.color] || 0) + 1;
    }
  }
  return counts;
}

export function screwList(levelData) {
  const screws = [];
  for (const item of levelData.parts) {
    for (const pin of item.screws) screws.push({ ...pin, partId: item.id });
  }
  return screws;
}
