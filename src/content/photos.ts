/** Photos from the couple's Google Drive, resized and stored in /public/photos. */

export type PhotoCategory = "family" | "traditional" | "prewedding" | "white" | "moments";

export interface Photo {
  src: string;
  width: number;
  height: number;
  alt: string;
  category: PhotoCategory;
}

export const photoCategories: { id: PhotoCategory | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "family", label: "Families" },
  { id: "traditional", label: "Traditional" },
  { id: "prewedding", label: "Pre-wedding" },
  { id: "white", label: "In White" },
  { id: "moments", label: "Moments" },
];

const p = (
  name: string,
  width: number,
  height: number,
  category: PhotoCategory,
  alt: string,
): Photo => ({ src: `/photos/${name}.jpg`, width, height, category, alt });

export const photos: Photo[] = [
  p("trad-couple-fan", 1800, 2400, "traditional", "The couple in matching burgundy traditional attire, holding a hand fan"),
  p("family-both-families", 1800, 1200, "family", "The couple with both families at the traditional ceremony"),
  p("white-gaze", 1800, 2400, "white", "Chinwe in white lace smiling up at Ogbonnaya"),
  p("garden-couple-2", 1078, 2400, "prewedding", "The couple laughing together in the garden"),
  p("trad-couple-seated", 898, 1280, "traditional", "The couple seated for a traditional portrait"),
  p("studio-couple-cheek", 1200, 1800, "prewedding", "Chinwe resting her cheek on Ogbonnaya's shoulder"),
  p("trad-couple-closeup", 1800, 1200, "traditional", "A close-up of the couple in traditional attire"),
  p("garden-fan-smile", 1800, 2400, "prewedding", "Chinwe adjusting Ogbonnaya's coral beads"),
  p("trad-ceremony-kneel", 1807, 2400, "traditional", "A tender moment during the traditional ceremony"),
  p("white-couple", 1800, 2400, "white", "The couple standing together, Chinwe in a white gown"),
  p("trad-bride-stairs", 1800, 2400, "traditional", "Chinwe in burgundy lace on a staircase"),
  p("garden-bride-flowers", 1078, 2400, "prewedding", "Chinwe among yellow blossoms"),
  p("trad-with-parents", 826, 974, "family", "The couple with their parents"),
  p("family-handshake", 1800, 1200, "family", "Ogbonnaya shaking hands with a guest at the traditional ceremony"),
  p("white-kiss", 1800, 2400, "white", "Ogbonnaya kissing Chinwe on the cheek"),
  p("garden-couple-1", 1078, 2400, "prewedding", "The couple standing side by side in the garden"),
  p("trad-groom-stairs", 1800, 2400, "traditional", "Ogbonnaya in burgundy traditional attire and red cap"),
  p("trad-couple-mirror", 1670, 2400, "traditional", "The couple getting ready in traditional attire"),
  p("garden-back-to-back", 1078, 2400, "prewedding", "The couple embracing in the garden"),
  p("trad-family-group", 2400, 1078, "family", "Family and friends gathered at the traditional ceremony"),
  p("trad-groom-seated", 1800, 2400, "traditional", "Ogbonnaya seated in red traditional attire with his fan"),
  p("white-bride-point", 1800, 2400, "white", "Chinwe in white, playfully pointing"),
  p("garden-shy", 1309, 2400, "prewedding", "Chinwe smiling shyly beside the flowers"),
  p("trad-couple-throne", 900, 600, "traditional", "The couple seated on the traditional stage"),
  p("garden-studio-couple", 1200, 1800, "prewedding", "A studio portrait of the couple"),
  p("family-group-2", 1800, 1200, "family", "The couple with family members at the traditional ceremony"),
  p("trad-couple-fan-2", 1800, 2400, "traditional", "The couple in red with the Okenwa Cohn fan"),
  p("trad-ceremony-blessing", 768, 1020, "traditional", "Blessings during the traditional ceremony"),
  p("garden-groom-fan", 1078, 2400, "prewedding", "Ogbonnaya with his fan in the garden"),
  p("casual-couple", 1800, 2400, "moments", "The couple relaxing together outdoors"),
  p("selfie-1", 1076, 2400, "moments", "A candid selfie of the couple"),
  p("trad-stage", 900, 600, "traditional", "The decorated traditional ceremony stage"),
  p("groom-portrait", 1076, 2400, "moments", "Ogbonnaya in white with coral beads"),
  p("garden-groom-staff", 1078, 2400, "prewedding", "Ogbonnaya holding a traditional staff"),
];

export const heroSlides: Photo[] = [
  p("white-gaze", 1800, 2400, "white", "Chinwe and Ogbonnaya sharing a smile"),
  p("trad-couple-fan", 1800, 2400, "traditional", "The couple in burgundy traditional attire"),
  p("garden-couple-2", 1078, 2400, "prewedding", "The couple laughing in the garden"),
  p("white-couple", 1800, 2400, "white", "The couple standing together"),
];

export const invitationCard: Photo = p(
  "invitation-card",
  1055,
  1491,
  "moments",
  "The official wedding invitation card",
);
