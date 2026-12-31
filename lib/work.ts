// The projects shown on the homepage, in order, and how each one is staged.
export type Work = {
  slug: string;
  title: string;
  text: string;
  status: string;
  scene: "adstudio" | "bakeflow" | "classifier" | "opstrack" | "qrprint"; // see lib/world/scenes.ts
  tone: "dark" | "light"; // colour of the text
  side: "left" | "right"; // where the text sits on wide screens
  alt: string;
};

export const work: Work[] = [
  {
    slug: "adstudio-ai",
    title: "AdStudio AI",
    text: "AI agents plan and assemble adverts. People approve the storyboard, the budget and the final cut, and that step can't be switched off.",
    status: "In development. Runs offline with mock generation today. Screens show demo data.",
    scene: "adstudio",
    tone: "dark",
    side: "left",
    alt: "AdStudio's governance screen on a laptop",
  },
  {
    slug: "bakeflow-ai",
    title: "BakeFlow AI",
    text: "An operations platform that links orders, recipes, stock and purchasing. An order reserves its ingredients, and an assistant answers from the business's own data.",
    status: "In development, with a working app. Screens show demo data.",
    scene: "bakeflow",
    tone: "light",
    side: "right",
    alt: "BakeFlow's home screen on a laptop",
  },
  {
    slug: "complaint-management",
    title: "Complaint classifier",
    text: "A machine learning service that reads a complaint, picks the department and opens a ticket. TF-IDF and a linear model behind FastAPI: small, fast and easy to inspect.",
    status: "Built.",
    scene: "classifier",
    tone: "dark",
    side: "left",
    alt: "",
  },
  {
    slug: "opstrack",
    title: "OpsTrack",
    text: "An incident dashboard that follows a service problem from first report to resolution, and measures how long fixes take.",
    status: "Built. The code is public. Screens show demo data.",
    scene: "opstrack",
    tone: "light",
    side: "left",
    alt: "OpsTrack's incident dashboard on a laptop",
  },
  {
    slug: "qr-print",
    title: "QR Print",
    text: "Self-service printing from a phone: scan, upload, pay, collect. If the system can't tell whether a job printed, it asks a person instead of printing twice.",
    status: "In development. Payments run in test mode and the printer is simulated.",
    scene: "qrprint",
    tone: "light",
    side: "right",
    alt: "QR Print's upload screen on a phone",
  },
];
