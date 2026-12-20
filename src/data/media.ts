/**
 * Photothèque centralisée.
 *
 * - Photographies immobilières : Unsplash (licence Unsplash, usage libre).
 * - Photographies de quartiers : Wikimedia Commons (auteurs et licences crédités
 *   dans `NEIGHBORHOOD_IMAGES` et sur la page À propos). Elles sont illustratives.
 *
 * Les annonces, quartiers et prix restent des DONNÉES DE DÉMONSTRATION fictives.
 */

const unsplash = (id: string, width = 1280): string =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

/** Photographies immobilières vérifiées (classées par usage). */
export const PHOTOS = {
  // --- Extérieurs : villas & maisons ---
  villaPoolDay: unsplash('1600596542815-ffad4c1539a9'),
  villaDusk: unsplash('1600585154340-be6161a56a0c'),
  houseConcrete: unsplash('1600566753190-17f0baa2a6c3'),
  houseBrickWhite: unsplash('1600047509807-ba8f99d2cdde'),
  houseWood: unsplash('1600573472592-401b489a3cdc'),
  villaWhitePoolPalm: unsplash('1512917774080-9991f1c4c750'),
  villaPoolTropical: unsplash('1564013799919-ab600027ffc6'),
  houseDuskWarm: unsplash('1568605114967-8130f3a36994'),
  houseClassicWhite: unsplash('1570129477492-45c003edd2be'),
  villaPoolEvening: unsplash('1580587771525-78b9dba3b914'),
  villaThreeLevels: unsplash('1613490493576-7fde63acd811'),
  villaWhitePoolA: unsplash('1613977257363-707ba9348227'),
  villaWhitePoolB: unsplash('1613977257592-4871e5fcd7c4'),
  houseModernBrick: unsplash('1600047509358-9dc75507daeb'),
  houseGardenDark: unsplash('1600607688969-a5bfcd646154'),
  houseWoodGlass: unsplash('1600607688960-e095ff83135c'),
  houseModernSky: unsplash('1600563438938-a9a27216b4f5'),
  houseMinimalWhite: unsplash('1523217582562-09d0def993a6'),
  houseRedWoods: unsplash('1449844908441-8829872d2607'),
  smallHouseRed: unsplash('1518780664697-55e3ad937233'),
  villaPoolNight: unsplash('1582268611958-ebfd161ef9cf'),
  houseSuburbLawn: unsplash('1592595896551-12b371d546d5'),
  houseGrey: unsplash('1605276374104-dee2a0ed3cd6'),
  housesModernRow: unsplash('1605146769289-440113cc3d00'),
  houseDarkDuskA: unsplash('1600585153490-76fb20a32601'),
  houseDarkDuskB: unsplash('1600585154363-67eb9e2e2099'),
  housePorch: unsplash('1560184897-ae75f418493e'),

  // --- Immeubles & appartements ---
  apartmentTowerSky: unsplash('1545324418-cc1a3fa10c00'),
  apartmentFacadeColor: unsplash('1460317442991-0ec209397118'),
  apartmentBalconies: unsplash('1481253127861-534498168948'),
  apartmentModern: unsplash('1515263487990-61b07816b324'),
  apartmentBrick: unsplash('1574362848149-11496d93a7c7'),
  residentialStreet: unsplash('1555636222-cae831e670b3'),
  rowHouses: unsplash('1567496898669-ee935f5f647a'),
  cityTowers: unsplash('1486406146926-c627a92ad1ab'),

  // --- Séjours & salons ---
  livingWoodWall: unsplash('1600607687939-ce8a6c25118c'),
  livingGalleryBright: unsplash('1600210492486-724fe5c67fb0'),
  diningModern: unsplash('1600607687920-4e2a09cf159d'),
  livingBlueSofa: unsplash('1600566753086-00f18fb6b3ea'),
  livingBeigeWindows: unsplash('1600585152915-d208bec867a1'),
  livingArches: unsplash('1600210491892-03d54c0aaf87'),
  livingNeutral: unsplash('1600121848594-d8644e57abab'),
  livingCozyPlants: unsplash('1502672260266-1c1ef2d93688'),
  livingRedChair: unsplash('1522708323590-d24dbb6b0267'),
  livingBlueBright: unsplash('1493809842364-78817add7ffb'),
  livingSoftBeige: unsplash('1560448204-e02f11c3d0e2'),
  diningWarm: unsplash('1560185007-cde436f6a4d0'),
  livingFrames: unsplash('1560185127-6ed189bf02f4'),
  livingGlassWalls: unsplash('1600585154084-4e5fe7c39198'),
  livingBalcony: unsplash('1616593969747-4797dc75033e'),
  livingTeal: unsplash('1560448204-603b3fc33ddc'),
  livingGreySofa: unsplash('1567767292278-a4f21aa2d36e'),
  livingYellow: unsplash('1618220179428-22790b461013'),
  livingLeather: unsplash('1554995207-c18c203602cb'),
  livingTealSofa: unsplash('1493663284031-b7e3aefcae8e'),
  livingWoodCeiling: unsplash('1600210492493-0946911123ea'),
  diningVeranda: unsplash('1560185008-b033106af5c3'),

  // --- Cuisines ---
  kitchenIslandStools: unsplash('1600585152220-90363fe7e115'),
  kitchenWhiteModern: unsplash('1600566752229-250ed79470f8'),
  kitchenDarkIsland: unsplash('1484154218962-a197022b5858'),
  kitchenWhite: unsplash('1556912173-3bb406ef7e77'),
  kitchenIslandWhite: unsplash('1507089947368-19c1da9775ae'),

  // --- Salles de bain ---
  bathTubWhite: unsplash('1600566752355-35792bedcfea'),
  bathModernVanity: unsplash('1600607688066-890987f18a86'),
  bathTub: unsplash('1584622650111-993a426fbf0a'),
  bathBasin: unsplash('1552321554-5fefe8c9ef14'),

  // --- Chambres ---
  bedroomColorful: unsplash('1540518614846-7eded433c457'),
  bedroomMinimal: unsplash('1522771739844-6a9f6d5f14af'),
  bedroomElegant: unsplash('1616594039964-ae9021a400a0'),
  bedroomBoho: unsplash('1615874959474-d609969a20ed'),
  bedroomWhite: unsplash('1595526114035-0d45ed16cfbf'),
  bedroomModern: unsplash('1616486029423-aaa4789e8c9a'),
  bedroomLarge: unsplash('1560185893-a55cbc8c57e8'),
  bedroomFrames: unsplash('1586105251261-72a756497a11'),
  bedroomBright: unsplash('1616486338812-3dadae4b4ace'),
  bedroomDarkModern: unsplash('1617104678098-de229db51175'),
} as const;

/** Images d'ambiance utilisées par les pages éditoriales. */
export const EDITORIAL_IMAGES = {
  hero: unsplash('1580587771525-78b9dba3b914', 2000),
  authSide: unsplash('1512917774080-9991f1c4c750', 1600),
  ctaVilla: unsplash('1564013799919-ab600027ffc6', 1600),
  advantageExterior: unsplash('1600607688960-e095ff83135c', 1100),
  advantageInterior: unsplash('1600585152915-d208bec867a1', 900),
  howItWorks: unsplash('1600596542815-ffad4c1539a9', 1400),
  aboutLiving: unsplash('1600210492486-724fe5c67fb0', 1200),
} as const;

export interface NeighborhoodImage {
  url: string;
  credit: string;
}

/** Photos réelles de Brazzaville (Wikimedia Commons) — crédits obligatoires. */
export const NEIGHBORHOOD_IMAGES: Record<string, NeighborhoodImage> = {
  bacongo: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Route_au_bord_de_la_ville_de_Brazzaville_Corniche_Bokoba_veroly.jpg/1280px-Route_au_bord_de_la_ville_de_Brazzaville_Corniche_Bokoba_veroly.jpg',
    credit: 'Bokoba veroly · CC BY-SA 4.0 · Wikimedia Commons',
  },
  poto_poto: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Avenue_Amilcar_Cabral_Nord.jpg/1280px-Avenue_Amilcar_Cabral_Nord.jpg',
    credit: 'Prével EPOTA · CC BY-SA 4.0 · Wikimedia Commons',
  },
  moungali: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/WPWPCG_30.jpg/1280px-WPWPCG_30.jpg',
    credit: 'NGOULOU BATALA Ryddhel · CC BY-SA 4.0 · Wikimedia Commons',
  },
  ouenze: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2d/Brazzaville_%2850637%29.jpg/1280px-Brazzaville_%2850637%29.jpg',
    credit: 'Detsed1 · CC BY-SA 4.0 · Wikimedia Commons',
  },
  talangai: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0f/Boulevard_Alfred_Raoul_vers_Diata.jpg/1280px-Boulevard_Alfred_Raoul_vers_Diata.jpg',
    credit: 'Prével EPOTA · CC BY-SA 4.0 · Wikimedia Commons',
  },
  mfilou: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Photo_d%27une_avenue_de_Mfilou_apr%C3%A8s_la_pluie.jpg/1280px-Photo_d%27une_avenue_de_Mfilou_apr%C3%A8s_la_pluie.jpg',
    credit: 'Mayelamaku · CC0 · Wikimedia Commons',
  },
  makelekele: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/Habitats_de_Brazzaville_%2819%29.jpg/1280px-Habitats_de_Brazzaville_%2819%29.jpg',
    credit: 'Xavier Hakiza · CC BY-SA 4.0 · Wikimedia Commons',
  },
  mpila: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Fleuve_Congo_Vu_de_l%27avenue_Amilcar_Cabral.jpg/1280px-Fleuve_Congo_Vu_de_l%27avenue_Amilcar_Cabral.jpg',
    credit: 'Prével EPOTA · CC BY-SA 4.0 · Wikimedia Commons',
  },
  madibou: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/Quartier_OCH.jpg/1280px-Quartier_OCH.jpg',
    credit: 'Prével EPOTA · CC BY-SA 4.0 · Wikimedia Commons',
  },
  djiri: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Brazzaroad.jpg/1280px-Brazzaroad.jpg',
    credit: 'Oscar W. Rasson · CC BY 2.0 · Wikimedia Commons',
  },
};

/** Autres vues de Brazzaville utilisées sur les pages éditoriales. */
export const CITY_IMAGES = {
  avenue: NEIGHBORHOOD_IMAGES.poto_poto,
  corniche: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Corniche_de_Brazzaville_Congo.jpg/1280px-Corniche_de_Brazzaville_Congo.jpg',
    credit: 'BOKOBA veroly · CC BY-SA 4.0 · Wikimedia Commons',
  },
  aerial: {
    url: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/16/Boulevard_Plateau.jpg/1280px-Boulevard_Plateau.jpg',
    credit: 'Prével EPOTA · CC BY-SA 4.0 · Wikimedia Commons',
  },
} as const;

/** Photothèque mise à disposition des agents pour illustrer une annonce. */
export const PHOTO_LIBRARY: { id: string; url: string; label: string }[] = [
  { id: 'villa-pool', url: PHOTOS.villaWhitePoolA, label: 'Villa avec piscine' },
  { id: 'villa-tropical', url: PHOTOS.villaPoolTropical, label: 'Villa tropicale' },
  { id: 'house-brick', url: PHOTOS.houseBrickWhite, label: 'Maison contemporaine' },
  { id: 'house-garden', url: PHOTOS.houseGardenDark, label: 'Maison avec jardin' },
  { id: 'apartment-modern', url: PHOTOS.apartmentBalconies, label: 'Immeuble moderne' },
  { id: 'apartment-facade', url: PHOTOS.apartmentFacadeColor, label: 'Façade d’immeuble' },
  { id: 'living-bright', url: PHOTOS.livingBeigeWindows, label: 'Séjour lumineux' },
  { id: 'living-wood', url: PHOTOS.livingWoodWall, label: 'Salon contemporain' },
  { id: 'living-cozy', url: PHOTOS.livingCozyPlants, label: 'Salon chaleureux' },
  { id: 'kitchen-island', url: PHOTOS.kitchenIslandStools, label: 'Cuisine avec îlot' },
  { id: 'kitchen-white', url: PHOTOS.kitchenWhiteModern, label: 'Cuisine équipée' },
  { id: 'bedroom-elegant', url: PHOTOS.bedroomElegant, label: 'Chambre élégante' },
  { id: 'bedroom-bright', url: PHOTOS.bedroomBright, label: 'Chambre lumineuse' },
  { id: 'bedroom-minimal', url: PHOTOS.bedroomMinimal, label: 'Chambre épurée' },
  { id: 'bath-modern', url: PHOTOS.bathModernVanity, label: 'Salle de bain moderne' },
  { id: 'bath-tub', url: PHOTOS.bathTub, label: 'Salle de bain avec baignoire' },
];
