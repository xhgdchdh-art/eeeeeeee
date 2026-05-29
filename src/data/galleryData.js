/** @typedef {"Diagnostics" | "Engine Repairs" | "Turbochargers" | "Timing Chains" | "Suspension" | "Electrical" | "Servicing" | "Insurance Repairs"} GalleryCategory */

export const UPLOAD_CATEGORIES = [
  "Diagnostics",
  "Engine Repairs",
  "Turbochargers",
  "Timing Chains",
  "Suspension",
  "Electrical",
  "Servicing",
  "Insurance Repairs",
];

export const GALLERY_CATEGORIES = ["All", ...UPLOAD_CATEGORIES];

/**
 * Admin-friendly gallery entries. Replace image paths under /public/images/gallery/ as needed.
 * @type {Array<{
 *   id: string;
 *   title: string;
 *   category: GalleryCategory;
 *   vehicle: string;
 *   beforeImage: string;
 *   afterImage: string;
 *   description: string;
 * }>}
 */
export const galleryItems = [
  {
    id: "diag-range-rover",
    title: "Intermittent Limp Mode",
    category: "Diagnostics",
    vehicle: "Range Rover Sport 3.0 SDV6",
    beforeImage: "/images/v8-engine.jpg",
    afterImage: "/images/v8-engine.png",
    description:
      "Live data and smoke testing traced an intermittent boost leak and wiring fault causing limp mode under load.",
  },
  {
    id: "engine-oil-leak",
    title: "Major Oil Leak Rectification",
    category: "Engine Repairs",
    vehicle: "Audi A4 2.0 TDI",
    beforeImage: "/images/v8-engine.png",
    afterImage: "/images/v8-engine.jpg",
    description:
      "Oil leak diagnosed to rocker cover and auxiliary seals; repaired with post-work pressure and road checks.",
  },
  {
    id: "turbo-bmw",
    title: "Turbocharger Fault",
    category: "Turbochargers",
    vehicle: "BMW 320d F30",
    beforeImage: "/images/v8-engine.jpg",
    afterImage: "/images/v8-engine.png",
    description:
      "Boost control fault confirmed on actuator and vacuum circuit; turbo assembly replaced and calibrated.",
  },
  {
    id: "timing-vw",
    title: "Timing Chain Noise",
    category: "Timing Chains",
    vehicle: "VW Golf 1.4 TSI",
    beforeImage: "/images/v8-engine.png",
    afterImage: "/images/v8-engine.jpg",
    description:
      "Chain stretch and tensioner wear confirmed; timing set renewed with cam/crank correlation verified.",
  },
  {
    id: "suspension-mercedes",
    title: "Front Suspension Wear",
    category: "Suspension",
    vehicle: "Mercedes C220 AMG Line",
    beforeImage: "/images/v8-engine.jpg",
    afterImage: "/images/v8-engine.png",
    description:
      "Worn arms and bushes replaced; geometry checked and road tested for noise-free straight-line stability.",
  },
  {
    id: "electrical-ford",
    title: "Non-Start Electrical Fault",
    category: "Electrical",
    vehicle: "Ford Transit Custom",
    beforeImage: "/images/v8-engine.png",
    afterImage: "/images/v8-engine.jpg",
    description:
      "Starting circuit traced to corroded earth and relay failure; repaired with charging system verification.",
  },
  {
    id: "service-toyota",
    title: "Full Service & Inspection",
    category: "Servicing",
    vehicle: "Toyota RAV4 Hybrid",
    beforeImage: "/images/v8-engine.jpg",
    afterImage: "/images/v8-engine.png",
    description:
      "Manufacturer-schedule service with fluids, filters, and a full vehicle health check with photographic report.",
  },
  {
    id: "insurance-vauxhall",
    title: "Insurance Accident Repair",
    category: "Insurance Repairs",
    vehicle: "Vauxhall Corsa",
    beforeImage: "/images/v8-engine.png",
    afterImage: "/images/v8-engine.jpg",
    description:
      "Collision damage assessed and repaired to insurer specification with structural and cosmetic reinstatement.",
  },
  {
    id: "diag-mercedes-dpf",
    title: "DPF & Emissions Diagnosis",
    category: "Diagnostics",
    vehicle: "Mercedes E220d",
    beforeImage: "/images/v8-engine.jpg",
    afterImage: "/images/v8-engine.png",
    description:
      "Restricted DPF flow confirmed; root cause identified before regeneration or component replacement.",
  },
  {
    id: "engine-coolant",
    title: "Cooling System Overheat",
    category: "Engine Repairs",
    vehicle: "Land Rover Discovery 4",
    beforeImage: "/images/v8-engine.png",
    afterImage: "/images/v8-engine.jpg",
    description:
      "Thermostat and water pump failure diagnosed; cooling system renewed and bleed procedure completed.",
  },
  {
    id: "turbo-audi",
    title: "Low Boost Performance",
    category: "Turbochargers",
    vehicle: "Audi Q5 2.0 TDI",
    beforeImage: "/images/v8-engine.jpg",
    afterImage: "/images/v8-engine.png",
    description:
      "Intercooler leak and boost pipe integrity restored; boost pressure verified on road test.",
  },
  {
    id: "timing-bmw",
    title: "Timing Chain Service",
    category: "Timing Chains",
    vehicle: "BMW 520d G30",
    beforeImage: "/images/v8-engine.png",
    afterImage: "/images/v8-engine.jpg",
    description:
      "Preventive timing chain kit fitted after rattle diagnosis; oil feed and guides inspected during strip-down.",
  },
];
