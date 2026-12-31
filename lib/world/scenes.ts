// What the 3D tiles do behind each section of the homepage.
// Kept free of browser code, so server components can import it too.
export const GRID = { cols: 48, rows: 28 };

export const screens = ["ad-1", "ad-2", "ad-3", "bf-1", "bf-2", "bf-3", "ops-1", "qr-1", "qr-2", "qr-3", "ops-2"];

export type Scene = {
  form: "stream" | "wall" | "lanes" | "sea";
  layers: number[]; // indexes into `screens`; walls flip through them
  side: -1 | 0 | 1; // where the wall stands on wide screens
  portrait?: boolean; // a phone screen, stored on its side
  bg: [string, string];
  edge: string;
};

export const scenes: Record<string, Scene> = {
  hero: { form: "stream", layers: [0, 3, 6, 1, 4, 10, 2, 5], side: 0, bg: ["#eef2f6", "#b4c4d6"], edge: "#3f6df0" },
  adstudio: { form: "wall", layers: [0, 1, 2], side: 1, bg: ["#f3bd6c", "#d67f2c"], edge: "#2a2d36" },
  bakeflow: { form: "wall", layers: [3, 4, 5], side: -1, bg: ["#7d342a", "#35110e"], edge: "#f3e6cf" },
  classifier: { form: "lanes", layers: [0], side: 1, bg: ["#f1f4f7", "#c5d1dd"], edge: "#ffffff" },
  opstrack: { form: "wall", layers: [6, 10], side: 1, bg: ["#3557c4", "#111f5c"], edge: "#dfe7ff" },
  qrprint: { form: "wall", layers: [7, 8, 9], side: -1, portrait: true, bg: ["#23865f", "#0a3a2a"], edge: "#d9f2e6" },
  contact: { form: "sea", layers: [0, 3, 6, 4, 1, 5], side: 0, bg: ["#0d1b30", "#2b5586"], edge: "#8fb4e0" },
};

// One colour per department, shared by the lanes and their labels.
export const laneColours = ["#f2a516", "#2f7de1", "#e2583e", "#2f9e6b"];
