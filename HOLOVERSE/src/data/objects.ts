import { HolographicObject } from '../types';

export const HOLOGRAPHIC_OBJECTS: HolographicObject[] = [
  {
    id: 'earth',
    name: 'Earth',
    category: 'geology',
    tagline: 'Sol-3 Planetary Structure',
    description: 'The third planet from the Sun and the only astronomical object known to harbor life. It features a diverse planetary system of lithosphere, hydrosphere, biosphere, and atmosphere, driven by a powerful dynamic core.',
    discovery: 'Known since antiquity as the cradle of humanity. Modern geophysical profiling commenced in 1909 with the discovery of the Moho discontinuity.',
    applications: 'Core study of seismology, geodynamics, geothermal energy tapping, and satellite navigation correction.',
    interestingFacts: [
      'The rotation of the liquid outer core generates Earth’s protective magnetosphere via the geodynamo effect.',
      'Plate tectonics recycling maintains global carbon balances, keeping the surface habitable.',
      'The inner core is hotter than the surface of the Sun, reaching temperatures of 5,400 °C (9,800 °F).'
    ],
    defaultScale: 1.8,
    rotationSpeed: 0.1,
    voiceAliases: ['earth', 'planet earth', 'show earth', 'open earth', 'world'],
    parts: [
      {
        id: 'crust',
        name: 'Crust',
        description: 'The outermost solid shell of Earth, comprised of continental granitic rocks and dense oceanic basaltic plates.',
        weight: '2.8 x 10^22 kg',
        density: '2.7 - 3.0 g/cm³',
        temperature: '0 - 400 °C',
        purpose: 'Provides the stable geomorphic base for biosystems and holds all accessible mineral resources.',
        history: 'Formed 4.5 billion years ago by lighter elements floating during the primordial magma ocean phase.',
        manufacturer: 'Naturally Occurring Planetary Accretion',
        composition: 'Oxygen (46.6%), Silicon (27.7%), Aluminum (8.1%), Iron (5.0%)',
        offset: [0, 0, 1.8]
      },
      {
        id: 'mantle',
        name: 'Mantle',
        description: 'A massive silicate rocky shell making up 84% of Earth’s volume. Exhibiting plastic behavior, it hosts powerful convection currents.',
        weight: '4.01 x 10^24 kg',
        density: '3.3 - 5.7 g/cm³',
        temperature: '500 - 900 °C (Upper) | 900 - 3700 °C (Lower)',
        purpose: 'Drives lithospheric plate motions via viscous friction, transferring thermal energy outward.',
        history: 'Profiled in the 20th century using S-wave and P-wave acoustic reflection boundaries.',
        manufacturer: 'Naturally Occurring Planetary Accretion',
        composition: 'Silicon dioxide (45%), Magnesium oxide (38%), Iron oxides (8%)',
        offset: [0, 0, 1.2]
      },
      {
        id: 'outer_core',
        name: 'Outer Core',
        description: 'A low-viscosity liquid layer of iron and nickel. Driven by thermal convection and Coriolis forces, it flows turbulently.',
        weight: '1.8 x 10^24 kg',
        density: '9.9 - 12.2 g/cm³',
        temperature: '3,700 - 5,000 °C',
        purpose: 'Sustains the geodynamo loop, projecting Earth’s magnetosphere into space to deflect solar winds.',
        history: 'Identified in 1906 by Richard Oldham via the shadow-zone deflection of seismic shear waves.',
        manufacturer: 'Naturally Occurring Planetary Accretion',
        composition: 'Liquid Iron (85%), Nickel (10%), Sulfur and Silicon impurities (5%)',
        offset: [0, 0, 0.6]
      },
      {
        id: 'inner_core',
        name: 'Inner Core',
        description: 'An ultra-dense solid iron-nickel sphere. Subject to immense gravitational pressures, it remains crystallized despite high heat.',
        weight: '9.7 x 10^22 kg',
        density: '12.8 - 13.1 g/cm³',
        temperature: '5,400 °C',
        purpose: 'Stabilizes Earth’s rotational axis and provides thermal energy via ongoing radioactive decay and crystallization.',
        history: 'Discovered in 1936 by Danish seismologist Inge Lehmann by analyzing refracted wave paths.',
        manufacturer: 'Naturally Occurring Planetary Accretion',
        composition: 'Solid Iron-Nickel alloy (Fe-Ni)',
        offset: [0, 0, 0]
      }
    ]
  },
  {
    id: 'atom',
    name: 'Quantum Atom',
    category: 'astrophysics',
    tagline: 'Carbon-12 Quantum Model',
    description: 'The fundamental building block of chemical elements. This holographic model represents a carbon atom, showing the compact nucleonic core surrounded by an energetic cloud of orbital electrons.',
    discovery: 'The concept evolved from Daltonian spheres to Rutherford’s planetary model, and finally Bohr and Schrödinger’s quantum mechanics.',
    applications: 'Fundamental physics, material sciences, nuclear energy generation, and quantum computer development.',
    interestingFacts: [
      'An atom is 99.9999999999999% empty space. If the nucleus was the size of a marble, the electron cloud would span a football stadium.',
      'Electrons do not orbit in neat rings; they exist as probability wavefunctions governed by the Schrödinger equation.',
      'The strong nuclear force binds protons in the nucleus together, overcoming their intense electrostatic repulsion.'
    ],
    defaultScale: 1.5,
    rotationSpeed: 0.3,
    voiceAliases: ['atom', 'carbon atom', 'quantum atom', 'show atom', 'open atom'],
    parts: [
      {
        id: 'nucleus',
        name: 'Atomic Nucleus',
        description: 'The dense central region containing protons and neutrons bound tightly by the residual strong nuclear force.',
        weight: '2.01 x 10^-26 kg',
        density: '2.3 x 10^17 kg/m³',
        temperature: 'Stable / Ambient',
        purpose: 'Provides almost all of the atom’s mass and defines the atomic number (Z) via proton count.',
        history: 'Discovered in 1911 by Ernest Rutherford via his pioneering gold foil scattering experiment.',
        manufacturer: 'Stellar Nucleosynthesis',
        composition: '6 Protons, 6 Neutrons bound by Gluons',
        offset: [0, 0, 0]
      },
      {
        id: 'protons',
        name: 'Protons',
        description: 'Positively charged subatomic particles located within the nucleus, consisting of three valence quarks.',
        weight: '1.672 x 10^-27 kg',
        density: '1.1 x 10^17 kg/m³',
        temperature: 'Ambient',
        purpose: 'Establishes chemical identity. Protons attract orbiting electrons to complete the atomic shell.',
        history: 'Named and isolated by Rutherford in 1920. Quarks discovered in 1968 at SLAC.',
        manufacturer: 'Big Bang Nucleosynthesis',
        composition: '2 Up Quarks, 1 Down Quark',
        offset: [0.8, 0.4, 0]
      },
      {
        id: 'neutrons',
        name: 'Neutrons',
        description: 'Neutral, uncharged subatomic particles that act as structural spacers inside the nuclear matrix.',
        weight: '1.674 x 10^-27 kg',
        density: '1.1 x 10^17 kg/m³',
        temperature: 'Ambient',
        purpose: 'Suppresses proton-proton electromagnetic repulsion, binding the nucleus together.',
        history: 'Discovered in 1932 by James Chadwick, resolving the isotope mass puzzle.',
        manufacturer: 'Stellar and Primordial Synthesis',
        composition: '1 Up Quark, 2 Down Quarks',
        offset: [-0.8, -0.4, 0]
      },
      {
        id: 'electron_cloud',
        name: 'Electron Cloud',
        description: 'The regional wavefunctions where negatively charged leptons are mathematically likely to be detected.',
        weight: '5.48 x 10^-30 kg (Total)',
        density: 'Virtually 0 kg/m³',
        temperature: 'Excited Quantum States',
        purpose: 'Mediates chemical bonding, valence reactions, electrical conductivity, and spectral light emission.',
        history: 'Electron discovered by J.J. Thomson (1897). Wave-particle duality established by de Broglie (1924).',
        manufacturer: 'Leptogenesis / Cosmic Event',
        composition: '6 Orbiting Electrons in 1s, 2s, and 2p orbitals',
        offset: [0, 0, 1.8]
      }
    ]
  },
  {
    id: 'heart',
    name: 'Human Heart',
    category: 'biology',
    tagline: 'Cardiovascular Muscular Engine',
    description: 'A specialized four-chambered muscular pump that circulates life-sustaining blood throughout the human vascular system, operating nonstop for a lifetime.',
    discovery: 'Galen mapped ancient blood flow, but modern pulmonary circulation was correctly defined by William Harvey in 1628.',
    applications: 'Cardiology, artificial pacemaker synchronization, hemodynamic monitoring, and thoracic surgery.',
    interestingFacts: [
      'The heart beats approximately 100,000 times a day, pumping around 7,500 liters (2,000 gallons) of blood.',
      'It contains its own electrical conduction node (SA node), allowing it to continue beating even when disconnected from the nervous system.',
      'The pressure generated by a beating heart is strong enough to squirt blood over 9 meters (30 feet).'
    ],
    defaultScale: 1.6,
    rotationSpeed: 0.15,
    voiceAliases: ['heart', 'human heart', 'show heart', 'open heart', 'cardiac'],
    parts: [
      {
        id: 'ventricles',
        name: 'Ventricles (Left & Right)',
        description: 'The lower, thick-walled muscular chambers. The right pumps blood to the lungs; the left pumps blood to the entire body.',
        weight: '0.18 kg',
        density: '1.06 g/cm³',
        temperature: '37.0 °C',
        purpose: 'Acts as the primary mechanical drive of systemic and pulmonary circulation.',
        history: 'Formed in early embryonic development as a singular looping cardiac tube.',
        manufacturer: 'Biological Embryonic Development',
        composition: 'Myocardium muscle fibers, Purkinje conduction cells',
        offset: [0, -0.8, 0]
      },
      {
        id: 'atriums',
        name: 'Atriums (Left & Right)',
        description: 'The upper receiving chambers of the heart. They collect deoxygenated and oxygenated blood returning to the heart.',
        weight: '0.08 kg',
        density: '1.05 g/cm³',
        temperature: '37.0 °C',
        purpose: 'Receives blood and primes the ventricles through active atrial kick compression.',
        history: 'Traced through comparative anatomy from simple single-atrium fishes.',
        manufacturer: 'Biological Embryonic Development',
        composition: 'Pectinate muscle tissue, endocardium lining',
        offset: [0, 0.8, 0]
      },
      {
        id: 'aorta',
        name: 'Aorta',
        description: 'The largest artery in the body. Running from the left ventricle, it arches upward to distribute high-pressure blood.',
        weight: '0.04 kg',
        density: '1.1 g/cm³',
        temperature: '36.9 °C',
        purpose: 'The main artery pipeline feeding oxygenated blood to all systemic major organs.',
        history: 'First named by Aristotle in his comparative anatomical texts.',
        manufacturer: 'Biological Embryonic Development',
        composition: 'Elastic smooth muscle fibers, collagen, tunica adventitia',
        offset: [-0.4, 1.2, 0.4]
      },
      {
        id: 'valves',
        name: 'Cardiac Valves',
        description: 'The mechanical check-valves (Mitral, Tricuspid, Aortic, Pulmonary) that prevent blood backflow during contraction.',
        weight: '0.01 kg',
        density: '1.2 g/cm³',
        temperature: '37.0 °C',
        purpose: 'Maintains strict unidirectional flow of blood during the cardiac cycle (systole and diastole).',
        history: 'Observed by Erasistratus in Alexandria, who detailed their leaf-like cusp geometry.',
        manufacturer: 'Biological Embryonic Development',
        composition: 'Fibrous connective tissue, chordae tendineae, papillary muscles',
        offset: [0, 0, 0.8]
      }
    ]
  },
  {
    id: 'dna',
    name: 'DNA Double Helix',
    category: 'biology',
    tagline: 'Deoxyribonucleic Acid Blueprint',
    description: 'The fundamental molecule containing the genetic instructions for the development, functioning, growth, and reproduction of all known organisms.',
    discovery: 'Identified by Friedrich Miescher in 1869; its double-helix structure was resolved by Rosalind Franklin, James Watson, and Francis Crick in 1953.',
    applications: 'Genomics, gene therapy, forensic profiling, CRISPR molecular engineering, and molecular computing storage.',
    interestingFacts: [
      'If uncoiled, the DNA in a single human cell would stretch about 2 meters (6.5 feet) long.',
      'All humans share 99.9% of their genetic code; the tiny 0.1% accounts for all phenotypic variation.',
      'DNA is incredibly stable. Under perfect conditions, its half-life is over 500 years, enabling ancient paleogenomics.'
    ],
    defaultScale: 1.4,
    rotationSpeed: 0.2,
    voiceAliases: ['dna', 'helix', 'double helix', 'show dna', 'open dna', 'gene'],
    parts: [
      {
        id: 'sugar_phosphate_backbone',
        name: 'Phosphate-Sugar Backbone',
        description: 'The structural structural frame of the DNA molecule, composed of alternating deoxyribose sugar and phosphate groups.',
        weight: 'Approx. 5.1 x 10^-10 g/m',
        density: '1.7 g/cm³',
        temperature: 'Stable',
        purpose: 'Provides structural rigidity and protects genetic coding bases from chemical oxidation.',
        history: 'Mapped via X-ray diffraction lines showing a dual right-handed spiral geometry.',
        manufacturer: 'Eukaryotic Cellular Machinery',
        composition: 'Deoxyribose Sugar, Phosphate groups linked by covalent phosphodiester bonds',
        offset: [0.8, 0, 0]
      },
      {
        id: 'adenine_thymine',
        name: 'Adenine-Thymine (A-T) Pair',
        description: 'A purine-pyrimidine base pair connected securely by two hydrogen bonds, forming the horizontal genetic rungs.',
        weight: '261.2 g/mol',
        density: '1.45 g/cm³',
        temperature: 'Ambient Cell Temp',
        purpose: 'Stores genetic coding instructions. Transcribed into messenger RNA for ribosome translation.',
        history: 'Derived in 1949 by Erwin Chargaff, who observed that A and T quantities are always equal.',
        manufacturer: 'Eukaryotic Cellular Machinery',
        composition: 'Adenine (C5H5N5), Thymine (C5H6N2O2)',
        offset: [0, 0.4, 0.4]
      },
      {
        id: 'cytosine_guanine',
        name: 'Cytosine-Guanine (C-G) Pair',
        description: 'A purine-pyrimidine base pair bound by three highly stable hydrogen bonds. More robust than A-T pairs.',
        weight: '262.2 g/mol',
        density: '1.48 g/cm³',
        temperature: 'Ambient Cell Temp',
        purpose: 'Codes genetic blueprints. High G-C density increases DNA resistance to thermal denaturation.',
        history: 'Determined as a fundamental Watson-Crick pairing unit matching steric hydrogen criteria.',
        manufacturer: 'Eukaryotic Cellular Machinery',
        composition: 'Cytosine (C4H5N3O), Guanine (C5H5N5O)',
        offset: [0, -0.4, -0.4]
      }
    ]
  },
  {
    id: 'solar_system',
    name: 'Helios Solar System',
    category: 'astrophysics',
    tagline: 'Local Star & Inner Planetary Matrix',
    description: 'A gravitational system centered around the G-type main-sequence star, Sol. This model details the Sun and its closest orbiting terrestrial planets.',
    discovery: 'Transitioned from Ptolemy’s geocentric model to Copernicus’s heliocentric model in 1543. Detailed orbits calculated by Kepler.',
    applications: 'Astrodynamics, astronautical pathfinding, solar energy forecasting, and deep space telemetry tracking.',
    interestingFacts: [
      'The Sun contains 99.86% of all mass in the entire Solar System, holding the planetary orbits in gravitational lock.',
      'Our solar system is traveling at 220 km/s (490,000 mph) around the supermassive black hole at the center of the Milky Way.',
      'The solar wind extends a protective magnetic bubble, the heliosphere, which blocks ionizing interstellar radiation.'
    ],
    defaultScale: 1.0,
    rotationSpeed: 0.05,
    voiceAliases: ['solar system', 'space', 'galaxy', 'planets', 'sun', 'show solar system'],
    parts: [
      {
        id: 'sun',
        name: 'Sol (The Sun)',
        description: 'A massive luminous plasma sphere at the center, powered by nuclear fusion in its deep core.',
        weight: '1.989 x 10^30 kg',
        density: '1.41 g/cm³',
        temperature: '15,000,000 °C (Core) | 5,500 °C (Surface)',
        purpose: 'Provides gravitational binding energy and the essential thermal radiative flux supporting life.',
        history: 'Formed 4.6 billion years ago from the gravitational collapse of a giant molecular cloud.',
        manufacturer: 'Cosmic Molecular Collapse',
        composition: 'Hydrogen (73%), Helium (25%), Oxygen and Carbon (2%)',
        offset: [0, 0, 0]
      },
      {
        id: 'mercury',
        name: 'Mercury',
        description: 'The smallest and innermost planet, highly cratered with virtually no atmosphere, resulting in extreme temperature swings.',
        weight: '3.301 x 10^23 kg',
        density: '5.43 g/cm³',
        temperature: '-173 °C (Night) | 427 °C (Day)',
        purpose: 'Key orbital subject for testing Einstein’s Theory of General Relativity via perihelion precession.',
        history: 'Mapped modernly by NASA’s Mariner 10 and MESSENGER orbiters.',
        manufacturer: 'Naturally Occurring Planetary Accretion',
        composition: 'Metallic Iron Core (70%), Silicate Outer Crust (30%)',
        offset: [1.2, 0, 0.4]
      },
      {
        id: 'venus',
        name: 'Venus',
        description: 'Earth’s twin in size, choked by a dense runaway carbon-dioxide greenhouse atmosphere that traps intense heat.',
        weight: '4.867 x 10^24 kg',
        density: '5.24 g/cm³',
        temperature: '462 °C (Uniform)',
        purpose: 'Primary study model for extreme runaway greenhouse climates and toxic atmospheric dynamics.',
        history: 'First cataloged by Babylonian astronomers. Photographed underneath its dense clouds by Soviet Venera probes.',
        manufacturer: 'Naturally Occurring Planetary Accretion',
        composition: 'Basaltic rock crust, rocky mantle, iron-nickel core',
        offset: [1.8, 0, -0.6]
      },
      {
        id: 'mars',
        name: 'Mars',
        description: 'The Red Planet. A dry, cold desert world featuring iron-oxide dust, polar ice caps, and the solar system’s largest volcano.',
        weight: '6.39 x 10^23 kg',
        density: '3.93 g/cm³',
        temperature: '-143 °C to 35 °C',
        purpose: 'The primary target in the search for extraterrestrial biosignatures and potential human colonization.',
        history: 'Traced from early Galileo scopes to rover missions (Curiosity, Perseverance) mapping dry riverbeds.',
        manufacturer: 'Naturally Occurring Planetary Accretion',
        composition: 'Silicate crust, iron-sulfide core, iron-oxide surface dust',
        offset: [2.6, 0, 0.8]
      }
    ]
  }
];
