export const SEED_EVENTS = [
  {
    id: 'ejemplo-evento-cosecha',
    title: 'Día de cosecha en la montaña',
    titleEn: 'Mountain harvest day',
    farmName: 'Hacienda San Pedro',
    farmId: 'hacienda-san-pedro',
    municipality: 'Jayuya',
    whenLabel: 'Fin de semana · confirma horario',
    whenLabelEn: 'Weekend · confirm hours',
    message:
      'Ejemplo de evento: caminata por el cafetal y café de especialidad. Confirma fecha y cupo directo con la finca.',
    messageEn:
      'Sample event: a walk through the coffee fields and specialty coffee. Confirm the date and availability directly with the farm.',
    whatsapp: '17873600019',
    example: true,
    createdAt: '2026-12-25T13:00:00.000Z',
  },
  {
    id: 'ejemplo-evento-mercado',
    title: 'Mesa de quesos y brunch familiar',
    titleEn: 'Cheese table and family brunch',
    farmName: 'Quesos Vaca Negra',
    farmId: 'quesos-vaca-negra',
    municipality: 'Hatillo',
    whenLabel: 'Fin de semana · confirma horario',
    whenLabelEn: 'Weekend · confirm hours',
    message:
      'Ejemplo de evento: degustación de quesos artesanales y brunch en la vaquería. Pregunta directo qué hay este sábado.',
    messageEn:
      'Sample event: artisan cheese tasting and brunch at the dairy. Ask the farm what is happening this Saturday.',
    whatsapp: '',
    example: true,
    createdAt: '2026-12-25T13:10:00.000Z',
  },
]

export const SEED_CHECKINS = [
  {
    id: 'seed-neo-jibairo',
    farmId: 'finca-neo-jibairo',
    visitorName: 'Camila R.',
    photoDataUrl:
      'https://images.unsplash.com/photo-1447933601403-0c6688de566e?auto=format&fit=crop&w=900&q=72',
    boughtToday: 'Café de la finca y jugo de parchita',
    roadTip: 'Llega temprano; el Café Jardín se llena después del mediodía.',
    tags: ['ath_movil', 'kid_friendly', 'arrive_early'],
    createdAt: '2026-12-24T15:20:00.000Z',
  },
  {
    id: 'seed-hacienda-munoz',
    farmId: 'hacienda-munoz',
    visitorName: 'Luis M.',
    photoDataUrl:
      'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=72',
    boughtToday: 'Café recién tostado de la hacienda',
    roadTip: 'La PR-181 tiene curvas; mejor de día.',
    tags: ['arrive_early', 'shaded_breezy'],
    createdAt: '2026-12-23T18:05:00.000Z',
  },
  {
    id: 'seed-guacabo',
    farmId: 'frutos-del-guacabo',
    visitorName: 'Andrea V.',
    photoDataUrl:
      'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=72',
    boughtToday: 'Queso de cabra, recao y vegetales de la tienda',
    roadTip: 'Carro bajito entra bien hasta la tienda.',
    tags: ['ath_movil', 'low_car', 'kid_friendly'],
    createdAt: '2026-12-22T16:40:00.000Z',
  },
  {
    id: 'seed-san-pedro',
    farmId: 'hacienda-san-pedro',
    visitorName: 'José P.',
    photoDataUrl:
      'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=72',
    boughtToday: 'Café de especialidad y un postre del coffee shop',
    roadTip: 'En la montaña refresca; lleva una capita.',
    tags: ['shaded_breezy', 'arrive_early', 'needs_4x4'],
    createdAt: '2026-12-21T14:10:00.000Z',
  },
  {
    id: 'seed-pastoreo',
    farmId: 'finca-pastoreo',
    visitorName: 'Sofía L.',
    photoDataUrl:
      'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=900&q=72',
    boughtToday: 'Pizza artesanal y mantecado de la finca',
    roadTip: 'Buena parada familiar cerca del área metro.',
    tags: ['kid_friendly', 'low_car', 'ath_movil'],
    createdAt: '2026-12-20T17:30:00.000Z',
  },
]

export const SEED_FARMER_UPDATES = [
  {
    id: 'farmer-hacienda-munoz',
    farmId: 'hacienda-munoz',
    farmName: 'Hacienda Muñoz',
    municipality: 'San Lorenzo',
    harvests: ['cafe', 'platano', 'citricos'],
    customHarvest: 'Café de altura recién tostado en la hacienda',
    activities: ['walk', 'harvest', 'lunch'],
    notice: 'Este fin de semana hay tour por el cafetal y café colao desde las 9 AM.',
    liveStatus: 'open',
    createdAt: '2026-12-25T12:20:00.000Z',
  },
  {
    id: 'farmer-neo-jibairo',
    farmId: 'finca-neo-jibairo',
    farmName: 'Finca Neo Jibairo',
    municipality: 'Río Grande',
    harvests: ['cafe', 'parcha', 'miel'],
    customHarvest: 'Parcha de temporada y miel cruda de la finca',
    activities: ['walk', 'animals', 'flowers'],
    notice: 'El Café Jardín abre temprano; llega antes del mediodía para mesa con sombra.',
    liveStatus: 'normal',
    createdAt: '2026-12-25T12:30:00.000Z',
  },
]

export const SEED_HARVEST_UPDATES = [
  {
    id: 'ejemplo-guacabo',
    farmId: 'frutos-del-guacabo',
    farmName: 'Frutos del Guacabo',
    municipality: 'Manatí',
    message:
      'Ejemplo de anuncio: esta finca suele ofrecer vegetales orgánicos, queso de cabra y productos de su tienda agrícola. Confirma lo fresco de hoy directo con ellos.',
    messageEn:
      'Sample post: this farm usually offers organic vegetables, goat cheese, and farm-store goods. Confirm today’s harvest directly with the farm.',
    deal: '',
    whatsapp: '17878844216',
    example: true,
    createdAt: '2026-12-25T12:00:00.000Z',
  },
  {
    id: 'ejemplo-san-pedro',
    farmId: 'hacienda-san-pedro',
    farmName: 'Hacienda San Pedro',
    municipality: 'Jayuya',
    message:
      'Ejemplo de anuncio: hacienda cafetalera con café de especialidad, coffee shop y caminatas por el cafetal. Llama para confirmar tour y disponibilidad.',
    messageEn:
      'Sample post: a coffee estate with specialty coffee, a coffee shop, and walks through the coffee fields. Call to confirm tours and availability.',
    deal: '',
    whatsapp: '17873600019',
    example: true,
    createdAt: '2026-12-25T12:05:00.000Z',
  },
  {
    id: 'ejemplo-vaca-negra',
    farmId: 'quesos-vaca-negra',
    farmName: 'Quesos Vaca Negra',
    municipality: 'Hatillo',
    message:
      'Ejemplo de anuncio: quesos artesanales, yogurt y brunch en la capital lechera. Pregunta directo qué hay fresco hoy.',
    messageEn:
      'Sample post: artisan cheeses, yogurt, and brunch in Puerto Rico’s dairy capital. Ask the farm what is fresh today.',
    deal: '',
    whatsapp: '',
    example: true,
    createdAt: '2026-12-25T12:10:00.000Z',
  },
]
