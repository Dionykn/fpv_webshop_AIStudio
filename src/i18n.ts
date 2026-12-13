import { Locale } from './types';

export interface Dictionary {
  utilityBanner: string;
  nav: {
    home: string;
    shop: string;
    droneBuilder: string;
    liionBuilder: string;
    print3d: string;
    tools: string;
    admin: string;
    cart: string;
    menu: string;
    switchToDark: string;
    switchToLight: string;
    themeLabel: string;
  };
  landing: {
    featuredTitle: string;
    featuredSubtitle: string;
    viewAllShop: string;
    shopShortcutsTitle: string;
    shopShortcutsSubtitle: string;
    shopShortcuts: {
      newItem: {
        kicker: string;
        title: string;
        body: string;
        cta: string;
      };
      usedItem: {
        kicker: string;
        title: string;
        body: string;
        cta: string;
      };
    };
    customOrdersTitle: string;
    customOrdersSubtitle: string;
    customOrders: Array<{
      route: '/drone-configurator' | '/li-ion-configurator' | '/3d-print';
      kicker: string;
      spec: string;
      title: string;
      body: string;
      cta: string;
    }>;
    departmentsTitle: string;
    departmentsSubtitle: string;
    popularReelTitle: string;
    popularReelSubtitle: string;
    newestReelTitle: string;
    newestReelSubtitle: string;
    reelPrev: string;
    reelNext: string;
    exploreToolsCta: string;
    itemsCountLabel: string;
    departments: Array<{
      route: '/shop' | '/drone-configurator' | '/li-ion-configurator' | '/3d-print';
      kicker: string;
      spec: string;
      title: string;
      body: string;
      cta: string;
    }>;
  };
  hero: {
    locationLine: string;
    headline: string;
    subtitle: string;
    primaryCta: string;
    primarySub: string;
    secondaryCta: string;
    secondarySub: string;
    tertiaryCta: string;
    tertiarySub: string;
    trustLine: string;
  };
  metrics: Array<{ value: string; label: string }>;
  catalog: {
    sectionTitle: string;
    sectionSubtitle: string;
    filters: {
      all: string;
      fpv_drones: string;
      liion_packs: string;
      drone_parts: string;
      diy_electronics: string;
    };
    searchPlaceholder: string;
    sortLabel: string;
    sortOptions: {
      featured: string;
      popular: string;
      newest: string;
      priceAsc: string;
      priceDesc: string;
    };
    inStock: string;
    builtToOrder: string;
    outOfStock: string;
    addToCart: string;
    addedFeedback: string;
    quickView: string;
    noResults: string;
    resetFilters: string;
    categoryNames: {
      fpv_drones: string;
      liion_packs: string;
      drone_parts: string;
      diy_electronics: string;
      '3d_prints': string;
    };
    listingTypes: {
      label: string;
      retail: string;
      resale: string;
      custom: string;
    };
    conditions: {
      label: string;
      new: string;
      opened: string;
      used: string;
    };
    channelGuide: {
      title: string;
      allAction: string;
      retailTitle: string;
      retailDesc: string;
      resaleTitle: string;
      resaleDesc: string;
      customTitle: string;
      customDesc: string;
    };
    subFilters: {
      allOption: string;
      itemsCount: string;
      clearFilters: string;
      subcategoryLabel: string;
      availabilityLabel: string;
      priceLabel: string;
      priceUnder50: string;
      price50to150: string;
      priceOver150: string;
      partTypeLabel: string;
      roles: {
        frame: string;
        motor: string;
        prop: string;
        video: string;
        rx: string;
        gps: string;
      };
      propStyleLabel: string;
      styleOpen: string;
      styleDucted: string;
      propSizeLabel: string;
      cellsLabel: string;
      cellFormatLabel: string;
      seriesLabel: string;
      diyTypeLabel: string;
      diyElectronics: string;
      diyBench: string;
    };
  };
  modal: {
    close: string;
    selectOption: string;
    specifications: string;
    leadTime: string;
    days: string;
    readyToShip: string;
    sku: string;
    vatIncluded: string;
    listingTypeLabel: string;
    conditionLabel: string;
    assurance: {
      retail: string;
      resale_opened: string;
      resale_used: string;
      custom: string;
    };
  };
  configurator: {
    sectionTitle: string;
    sectionSubtitle: string;
    tabs: {
      drone: string;
      liion: string;
    };
    drone: {
      propStyle: string;
      openProp: string;
      openPropDesc: string;
      ductedProp: string;
      ductedPropDesc: string;
      propSize: string;
      cellCount: string;
      videoSystem: string;
      frames: string;
      motors: string;
      props: string;
      radioLink: string;
      gpsModule: string;
      benchTuning: string;
      compatibleLabel: string;
      noVideoOption: string;
      noVideoDesc: string;
      noGpsOption: string;
      noGpsDesc: string;
      noCompatibleFrames: string;
      noCompatibleMotors: string;
      noCompatibleProps: string;
      noCompatibleSelection: string;
      pilotNotes: string;
      pilotNotesPlaceholder: string;
      summaryTitle: string;
      dryWeight: string;
      targetAuw: string;
      flightTime: string;
      leadTime: string;
      totalPrice: string;
      addBuild: string;
      requestQuote: string;
      customDroneTitle: string;
    };
    liion: {
      cellFormat: string;
      format21700Desc: string;
      format18650Desc: string;
      cellModel: string;
      seriesCount: string;
      parallelCount: string;
      packShape: string;
      formFactorHint: string;
      flatLabel: string;
      tallLabel: string;
      gridColumnsLabel: string;
      gridShapeLabel: string;
      triangleShapeLabel: string;
      triangleUnavailableHint: string;
      triangleLabel: string;
      legendPosUp: string;
      legendNegUp: string;
      legendParallel: string;
      legendSeriesTop: string;
      legendSeriesBottom: string;
      connector: string;
      wireGauge: string;
      protection: string;
      packNotes: string;
      packNotesPlaceholder: string;
      summaryTitle: string;
      nominalVoltage: string;
      chargeCutoff: string;
      capacity: string;
      energy: string;
      maxContinuous: string;
      estWeight: string;
      estDimensions: string;
      cellCount: string;
      totalPrice: string;
      addPack: string;
      requestQuote: string;
      customPackTitle: string;
      ampWarning: string;
      wireAmpWarning: string;
      voltageWarning: string;
    };
  };
  workshop: {
    sectionTitle: string;
    sectionSubtitle: string;
    pillars: Array<{ index: string; title: string; body: string }>;
  };
  cart: {
    title: string;
    emptyTitle: string;
    emptyBody: string;
    browseCatalog: string;
    remove: string;
    subtotal: string;
    shipping: string;
    freeShipping: string;
    freeShippingNote: string;
    vatIncluded: string;
    total: string;
    checkoutButton: string;
    backToCart: string;
    checkoutTitle: string;
    fullName: string;
    email: string;
    country: string;
    address: string;
    postalCity: string;
    paymentMethod: string;
    placeOrder: string;
    orderConfirmedTitle: string;
    orderConfirmedBody: string;
    orderNumber: string;
    continueShopping: string;
    specsLabel: string;
    notesLabel: string;
  };
  quote: {
    title: string;
    subtitle: string;
    nameLabel: string;
    emailLabel: string;
    companyLabel: string;
    quantityLabel: string;
    messageLabel: string;
    attachedSpec: string;
    submit: string;
    cancel: string;
    submittedTitle: string;
    submittedBody: string;
    done: string;
  };
  admin: {
    pageTitle: string;
    pageSubtitle: string;
    addProduct: string;
    resetDefaults: string;
    confirmReset: string;
    totalProducts: string;
    searchPlaceholder: string;
    colProduct: string;
    colCategory: string;
    colOrigin: string;
    colStatus: string;
    colPrice: string;
    colActions: string;
    edit: string;
    delete: string;
    confirmDelete: string;
    cancel: string;
    modalCreateTitle: string;
    modalEditTitle: string;
    skuLabel: string;
    categoryLabel: string;
    subcategoryLabel: string;
    subcategoryNone: string;
      listingTypeLabel: string;
      conditionLabel: string;
      retailAlwaysNewHint: string;
      resaleConditionLabel: string;
      customUpcycledHint: string;
    stockLabel: string;
    leadTimeLabel: string;
    priceLabel: string;
    addNewShort: string;
    newCategoryEnPlaceholder: string;
    newCategoryNlPlaceholder: string;
    newSubcategoryEnPlaceholder: string;
    newSubcategoryNlPlaceholder: string;
    newStatusEnPlaceholder: string;
    newStatusNlPlaceholder: string;
    statusToneLabel: string;
    statusTones: {
      green: string;
      amber: string;
      red: string;
      blue: string;
      neutral: string;
    };
    createItem: string;
    saveItem: string;
    editCategoryTitle: string;
    editSubcategoryTitle: string;
    manageTaxonomyButton: string;
    taxonomyPanelTitle: string;
    taxonomyPanelSubtitle: string;
    categoriesListTitle: string;
    subcategoriesForLabel: string;
    statusesListTitle: string;
    builtInTag: string;
    discardTitle: string;
    discardBody: string;
    keepEditing: string;
    discardConfirm: string;
    nameEnLabel: string;
    nameNlLabel: string;
    shortSpecEnLabel: string;
    shortSpecNlLabel: string;
    descEnLabel: string;
    descNlLabel: string;
    visualSourceLabel: string;
    presetPhotoOption: string;
    customUrlOption: string;
    uploadFileOption: string;
    imageUrlPlaceholder: string;
    variantsTitle: string;
    addVariant: string;
    specsTitle: string;
    addSpec: string;
    configuratorSectionTitle: string;
    configuratorSectionHint: string;
    configuratorRole: string;
    roleNone: string;
    roleFrame: string;
    roleMotor: string;
    roleProp: string;
    roleVideo: string;
    roleRx: string;
    roleGps: string;
    weightGrams: string;
    propStylesLabel: string;
    propSizesLabel: string;
    cellsLabel: string;
    minPropSizeLabel: string;
    maxPropSizeLabel: string;
    auwAllowanceLabel: string;
    baseFlightMinLabel: string;
    flightMultiplierLabel: string;
    saveProduct: string;
    emptyState: string;
    reelCurationTitle: string;
    reelCurationHint: string;
    pinPopularLabel: string;
    pinNewestLabel: string;
  };
  tools: {
    pageTitle: string;
    pageSubtitle: string;
    tabs: {
      awg: string;
      heatshrink: string;
      busbar: string;
    };
    awg: {
      title: string;
      subtitle: string;
      continuousAmps: string;
      burstAmps: string;
      leadLengthCm: string;
      systemVoltage: string;
      jacketType: string;
      jacketSilicone: string;
      jacketPvc: string;
      recommendedGauge: string;
      crossSection: string;
      recommendedPlug: string;
      voltageDrop: string;
      powerLoss: string;
      tableTitle: string;
      colAwg: string;
      colMm2: string;
      colCont: string;
      colBurst: string;
      colRes: string;
      colDrop: string;
      colPlug: string;
      recommendedTag: string;
    };
    heatshrink: {
      title: string;
      subtitle: string;
      cellFormat: string;
      seriesLabel: string;
      parallelLabel: string;
      stackingLabel: string;
      stackBrick: string;
      stackFlat: string;
      stackInline: string;
      stackTriangle: string;
      triangleUnavailableHint: string;
      triangleLabel: string;
      spacerLabel: string;
      spacerBare: string;
      spacerHolders: string;
      recommendedWidth: string;
      cutLength: string;
      coreDimensions: string;
      perimeter: string;
      minLayFlat: string;
      suggestedBusbar: string;
      referenceTitle: string;
      colConfig: string;
      colFormat: string;
      colDims: string;
      colLayFlat: string;
      colCut: string;
      applyPreset: string;
    };
    busbar: {
      title: string;
      subtitle: string;
      materialLabel: string;
      matPureNickel: string;
      matSandwich: string;
      matCopper: string;
      thicknessLabel: string;
      widthLabel: string;
      layersLabel: string;
      targetDrawLabel: string;
      maxContinuous: string;
      crossSectionArea: string;
      resistancePerCm: string;
      weldGuidance: string;
      safetyPass: string;
      safetyWarn: string;
    };
  };
  print3d: {
    pageTitle: string;
    pageSubtitle: string;
    uploadTitle: string;
    uploadHint: string;
    chooseFile: string;
    supportedFormats: string;
    sampleModelsLabel: string;
    sampleGoPro: string;
    sampleArmSkid: string;
    sampleCellCradle: string;
    loadingModel: string;
    parseError: string;
    emptyViewportTitle: string;
    emptyViewportBody: string;
    dimsLabel: string;
    volumeLabel: string;
    trianglesLabel: string;
    buildPlateFit: string;
    buildPlateOversize: string;
    scaleToFit: string;
    openMeshNote: string;
    presetModeLabel: string;
    recommendedMode: string;
    recommendedBadge: string;
    customMode: string;
    resetRecommended: string;
    recommendedSummaryTitle: string;
    materialLabel: string;
    colorLabel: string;
    layerHeightLabel: string;
    infillLabel: string;
    infillPatternLabel: string;
    wallsLabel: string;
    supportsLabel: string;
    supportsAuto: string;
    supportsPlate: string;
    supportsNone: string;
    unitsScaleLabel: string;
    inputUnitsLabel: string;
    scalePercentLabel: string;
    quantityLabel: string;
    batchDiscountNote: string;
    notesLabel: string;
    notesPlaceholder: string;
    summaryTitle: string;
    estMass: string;
    estPrintTime: string;
    leadTime: string;
    leadTimeStandard: string;
    leadTimeEngineering: string;
    unitPrice: string;
    totalPrice: string;
    addToCart: string;
    addedToCart: string;
    openCart: string;
    uploadFirstHint: string;
    orientationLabel: string;
    tiltLabel: string;
    rollLabel: string;
    resetOrientation: string;
    infillStepHint: string;
    viewer: {
      iso: string;
      top: string;
      front: string;
      side: string;
      resetView: string;
      solid: string;
      wireframe: string;
      grid: string;
      rotateX: string;
      rotateY: string;
      rotateZ: string;
      hideHud: string;
      showHud: string;
      webglFallback: string;
    };
  };
  footer: {
    workshopAddress: string;
    kvkLine: string;
    linksTitle: string;
    supportTitle: string;
    languageLabel: string;
    copyright: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  en: {
    utilityBanner: 'Eindhoven Workshop · EU & Benelux shipping · Free over €250',
    nav: {
      home: 'Home',
      shop: 'Shop',
      droneBuilder: 'Drone Builder',
      liionBuilder: 'Li-Ion Packs',
      print3d: '3D Print',
      tools: 'DIY Tools',
      admin: 'Admin',
      cart: 'Cart',
      menu: 'Menu',
      switchToDark: 'Dark mode',
      switchToLight: 'Light mode',
      themeLabel: 'Appearance',
    },
    landing: {
      featuredTitle: 'Featured Bench Hardware',
      featuredSubtitle:
        'A selection of ready-to-ship drones, spot-welded battery packs, and workshop tools. Visit the full shop to filter all SKUs.',
      viewAllShop: 'See More',
      shopShortcutsTitle: 'Shop Hardware',
      shopShortcutsSubtitle:
        'Browse factory-new electronics and airframes, or save on bench-verified open-box and pre-owned resale finds.',
      shopShortcuts: {
        newItem: {
          kicker: 'Retail & New Builds',
          title: 'Shop New',
          body: 'Factory-new flight stacks, ELRS receivers, spot welders, frames, and new workshop airframes ready to ship.',
          cta: 'Browse New Hardware',
        },
        usedItem: {
          kicker: 'Opened & Pre-Owned',
          title: 'Shop Used',
          body: 'Open-box returns and inspected pre-owned FPV gear verified on our bench with transparent condition grading.',
          cta: 'Browse Used & Resale',
        },
      },
      customOrdersTitle: 'Custom Orders',
      customOrdersSubtitle:
        'Built to your exact specification in our workshop — configure a custom FPV drone, spot-welded Li-Ion battery pack, or 3D print.',
      customOrders: [
        {
          route: '/drone-configurator',
          kicker: 'Custom Airframes',
          spec: '1.2"–5.0" · Open & Ducted',
          title: 'Custom Drone',
          body: 'Specify frame class, digital or analog video, radio link, GPS, and Blackbox PID tuning with live weight and flight-time math.',
          cta: 'Configure Drone',
        },
        {
          route: '/li-ion-configurator',
          kicker: 'Custom Battery Packs',
          spec: '21700 / 18650 · S × P Grid',
          title: 'Custom Li-Ion Pack',
          body: 'Design exact S × P topology with Molicel or Samsung cells, copper-nickel sandwich welds, wire gauge, and connector ratings.',
          cta: 'Configure Li-Ion',
        },
        {
          route: '/3d-print',
          kicker: 'On-Demand Additive',
          spec: '256³ mm · STL / OBJ / 3MF',
          title: 'Custom 3D Print',
          body: 'Upload your 3D model, inspect geometry on our virtual build plate, choose TPU, PETG-CF, or PA12-CF, and get instant pricing.',
          cta: 'Open 3D Print Studio',
        },
      ],
      departmentsTitle: 'Jump Straight Into a Studio or Shop',
      departmentsSubtitle:
        'Buy verified hardware off the shelf, configure a custom drone or Li-Ion battery pack, or upload a 3D CAD file for on-demand printing.',
      popularReelTitle: 'Popular Items',
      popularReelSubtitle:
        'Most-ordered drones, spot-welded Li-Ion packs, flight stacks, and workshop tools from our bench.',
      newestReelTitle: 'Newest Items',
      newestReelSubtitle:
        'Latest hardware drops, freshly verified open-box and pre-owned resale units, and newly listed components.',
      reelPrev: 'Scroll left',
      reelNext: 'Scroll right',
      exploreToolsCta: 'DIY Engineering Calculators',
      itemsCountLabel: 'items',
      departments: [
        {
          route: '/shop',
          kicker: 'Retail · Resale · Custom',
          spec: 'Ready-to-ship SKUs',
          title: 'Hardware & Electronics Shop',
          body: 'Browse tested flight stacks, ELRS diversity receivers, capacitor spot welders, resale finds, and ready-to-fly airframes.',
          cta: 'Browse Shop',
        },
        {
          route: '/drone-configurator',
          kicker: 'Custom Airframes',
          spec: '1.2"–5.0" · Open & Ducted',
          title: 'FPV Drone Configurator',
          body: 'Specify frame class, digital or analog video, radio link, GPS, and Blackbox PID tuning with live weight and flight-time math.',
          cta: 'Configure Drone',
        },
        {
          route: '/li-ion-configurator',
          kicker: 'Custom Battery Packs',
          spec: '21700 / 18650 · S × P Grid',
          title: 'Li-Ion Pack Configurator',
          body: 'Design exact S × P topology with Molicel or Samsung cells, copper-nickel sandwich welds, wire gauge, and connector ratings.',
          cta: 'Configure Pack',
        },
        {
          route: '/3d-print',
          kicker: 'On-Demand Additive',
          spec: '256³ mm · STL / OBJ / 3MF',
          title: '3D Print Studio',
          body: 'Upload your 3D model, inspect geometry on our virtual build plate, choose TPU/PETG-CF/PA12-CF, and get instant pricing.',
          cta: 'Open Print Studio',
        },
      ],
    },
    hero: {
      locationLine: 'Eindhoven, Netherlands · Hand-built hardware',
      headline: 'Custom FPV drones, spot-welded Li-Ion packs, and bench electronics.',
      subtitle:
        'Order prebuilt airframes and high-discharge battery packs straight from our shelf, or configure an exact build on request with verified Blackbox tuning and pure copper-nickel welds.',
      primaryCta: 'Shop Retail',
      primarySub: 'Factory-new gear',
      secondaryCta: 'Shop Resale',
      secondarySub: 'Opened & pre-owned',
      tertiaryCta: 'Shop Custom',
      tertiarySub: 'Bench-built rigs',
      trustLine: 'Molicel & Samsung Grade-A cells · Calibrated Kweld spot welds · 2-year solder warranty',
    },
    metrics: [
      { value: '165–250 g', label: 'Sub-250g EU Open A1 builds available' },
      { value: '0.15 mm', label: 'Pure nickel & copper sandwich busbars' },
      { value: '48 h', label: 'Cell matching & hover bench verification' },
      { value: '3–5 days', label: 'Turnaround on custom build requests' },
    ],
    catalog: {
      sectionTitle: 'Prebuilt Hardware & DIY Electronics',
      sectionSubtitle:
        'Ready-to-fly airframes, matched Li-Ion packs, and curated soldering, telemetry, and power electronics tested on our own bench.',
      filters: {
        all: 'All Items',
        fpv_drones: 'FPV Drones',
        liion_packs: 'Li-Ion Packs',
        drone_parts: 'Drone Parts',
        diy_electronics: 'DIY Electronics',
      },
      searchPlaceholder: 'Search SKU, drone, cell, or part...',
      sortLabel: 'Sort',
      sortOptions: {
        featured: 'Featured',
        popular: 'Most Popular',
        newest: 'Newest Arrivals',
        priceAsc: 'Price: Low to High',
        priceDesc: 'Price: High to Low',
      },
      inStock: 'In Stock',
      builtToOrder: 'Built to Order',
      outOfStock: 'Out of Stock',
      addToCart: 'Add to Cart',
      addedFeedback: 'Added',
      quickView: 'Specs & Options',
      noResults: 'No hardware matches your current search or filter.',
      resetFilters: 'Reset filters',
      categoryNames: {
        fpv_drones: 'FPV Drones',
        liion_packs: 'Li-Ion Packs',
        drone_parts: 'Drone Parts',
        diy_electronics: 'DIY Electronics',
        '3d_prints': '3D Prints',
      },
      listingTypes: {
        label: 'Product Type',
        retail: 'Retail',
        resale: 'Resale',
        custom: 'Custom Built',
      },
      conditions: {
        label: 'Condition',
        new: 'New',
        opened: 'Opened',
        used: 'Used',
      },
      channelGuide: {
        title: 'How we supply hardware',
        allAction: 'Show all',
        retailTitle: 'Retail (Always New)',
        retailDesc: 'Factory-new electronics, frames, receivers & tools ready to ship.',
        resaleTitle: 'Resale (Opened & Used)',
        resaleDesc: 'Open-box returns & pre-owned gear inspected and bench-tested.',
        customTitle: 'Custom Built (May Use Upcycled Parts)',
        customDesc: 'FPV drones & Li-Ion packs built to order in Eindhoven — builds may incorporate bench-tested upcycled parts.',
      },
      subFilters: {
        allOption: 'All',
        itemsCount: 'items',
        clearFilters: 'Clear filters',
        subcategoryLabel: 'Subcategory',
        availabilityLabel: 'Availability',
        priceLabel: 'Price',
        priceUnder50: 'Under €50',
        price50to150: '€50–€150',
        priceOver150: '€150+',
        partTypeLabel: 'Part Type',
        roles: {
          frame: 'Frames',
          motor: 'Motors',
          prop: 'Props',
          video: 'Video',
          rx: 'Receivers',
          gps: 'GPS',
        },
        propStyleLabel: 'Prop Style',
        styleOpen: 'Open Prop',
        styleDucted: 'Ducted',
        propSizeLabel: 'Prop Size',
        cellsLabel: 'Cells',
        cellFormatLabel: 'Cell Format',
        seriesLabel: 'Series',
        diyTypeLabel: 'Equipment',
        diyElectronics: 'Flight & RF',
        diyBench: 'Bench & Welding',
      },
    },
    modal: {
      close: 'Close',
      selectOption: 'Configuration / Variant',
      specifications: 'Technical Specifications',
      leadTime: 'Dispatch lead time',
      days: 'business days',
      readyToShip: 'Ships same or next business day',
      sku: 'SKU',
      vatIncluded: 'Incl. 21% VAT',
      listingTypeLabel: 'Product Type',
      conditionLabel: 'Condition',
      assurance: {
        retail: 'Brand-new retail hardware in original packaging with standard workshop support.',
        resale_opened: 'Opened box — packaging was opened, unit is unused and bench-verified in Eindhoven.',
        resale_used: 'Used resale item — thoroughly inspected, cleaned, and flight/bench-tested in Eindhoven.',
        custom: 'Custom built in our Eindhoven workshop — calibrated and tested; builds may incorporate bench-verified upcycled parts.',
      },
    },
    configurator: {
      sectionTitle: 'On-Request Build Studio',
      sectionSubtitle:
        'Specify every component for your custom FPV airframe or spot-welded Li-Ion battery pack. Review live weight, electrical limits, and pricing before adding to your cart or requesting a formal quote.',
      tabs: {
        drone: 'Custom FPV Drone',
        liion: 'Custom Li-Ion Pack',
      },
      drone: {
        propStyle: '01. Prop Style (Open vs. Ducted)',
        openProp: 'Open Prop',
        openPropDesc: 'Unshrouded arms for lower weight, agility, and long-range efficiency',
        ductedProp: 'Ducted',
        ductedPropDesc: 'Guarded prop ducts for indoor proximity and safe filming',
        propSize: '02. Prop Size (1.2" – 5.0")',
        cellCount: '03. Cell Count (Battery Voltage)',
        videoSystem: '04. Video System',
        frames: '05. Compatible Frame Options',
        motors: '06. Compatible Motor Options',
        props: '07. Compatible Prop Options',
        radioLink: '08. Radio Control Receiver',
        gpsModule: '09. GPS & Return-to-Home',
        benchTuning: '10. Assembly & Blackbox Tuning',
        compatibleLabel: 'compatible',
        noVideoOption: 'None (No Video System)',
        noVideoDesc: 'Airframe without VTX or camera (PNP / line-of-sight)',
        noGpsOption: 'No GPS (Weight Saving)',
        noGpsDesc: 'Omit GPS unit for freestyle agility',
        noCompatibleFrames: 'No frames in the shop catalog match this style, prop size, cell count, and video selection.',
        noCompatibleMotors: 'No motors in the shop catalog match this prop size and cell count.',
        noCompatibleProps: 'No props in the shop catalog match this prop style and size.',
        noCompatibleSelection: 'Select or add compatible parts in the Shop Catalog to complete this build.',
        pilotNotes: 'Build Notes (Connector orientation, OSD layout, camera angle)',
        pilotNotesPlaceholder: 'Example: Mount XT60 pigtail exiting left side, set camera tilt to 25°...',
        summaryTitle: 'Drone Engineering Summary',
        dryWeight: 'Est. Dry Weight',
        targetAuw: 'Est. AUW (with pack)',
        flightTime: 'Est. Cruise Endurance',
        leadTime: 'Build Lead Time',
        totalPrice: 'Configured Build Price',
        addBuild: 'Add Custom Drone to Cart',
        requestQuote: 'Request Custom Quote',
        customDroneTitle: 'Custom FPV Drone',
      },
      liion: {
        cellFormat: '01. Cylindrical Cell Format',
        format21700Desc: 'Ø21.5 × 70 mm · High capacity (4500–5000 mAh) & high discharge',
        format18650Desc: 'Ø18.5 × 65 mm · Compact & lightweight for sub-250g or tight bays',
        cellModel: '02. Available Cells',
        seriesCount: '03. Series Count (Voltage)',
        parallelCount: '04. Parallel Groups (Capacity & Amps)',
        packShape: '05. Pack Form Factor',
        formFactorHint: 'Slide between a flat wide profile and a compact square brick.',
        flatLabel: 'Flat',
        tallLabel: 'Square',
        gridColumnsLabel: 'wide ×',
        gridShapeLabel: 'Rectangular Grid',
        triangleShapeLabel: 'Triangular',
        triangleUnavailableHint: 'Triangular layout requires 3, 6, 10, 15, 21, 28, or 36 cells (e.g. 3S1P, 6S1P, 3S2P).',
        triangleLabel: 'Triangle',
        legendPosUp: '+ Up',
        legendNegUp: '− Up',
        legendParallel: 'Parallel busbar (P)',
        legendSeriesTop: 'Series bridge (top)',
        legendSeriesBottom: 'Series bridge (back)',
        connector: '06. Connector Type',
        wireGauge: '07. Wire Gauge (AWG)',
        protection: '08. BMS & Thermal Monitoring',
        packNotes: 'Pack Notes (Lead length, heatshrink color, JST pinout)',
        packNotesPlaceholder: 'Example: 140mm silicone leads, matte black shrink, 10k NTC thermistor...',
        summaryTitle: 'Pack Electrical & Mass Summary',
        nominalVoltage: 'Nominal Voltage',
        chargeCutoff: 'Charge / Cutoff',
        capacity: 'Rated Capacity',
        energy: 'Stored Energy',
        maxContinuous: 'Max Continuous Draw',
        estWeight: 'Est. Pack Mass',
        estDimensions: 'Approx. Dimensions',
        cellCount: 'Total Cells',
        totalPrice: 'Configured Pack Price',
        addPack: 'Add Custom Pack to Cart',
        requestQuote: 'Request Batch / OEM Quote',
        customPackTitle: 'Custom Li-Ion Pack',
        ampWarning: 'Continuous draw exceeds selected connector rating. Choose a higher-rated connector.',
        wireAmpWarning: 'Continuous draw exceeds selected wire gauge rating. Choose a thicker AWG wire.',
        voltageWarning: 'Pack exceeds 6S (25.2V). Verify ESC and BMS voltage tolerances.',
      },
    },
    workshop: {
      sectionTitle: 'Eindhoven Workshop Standards',
      sectionSubtitle:
        'Every prebuilt craft, custom battery pack, and DIY component is assembled, welded, and verified using calibrated instrumentation before leaving our bench.',
      pillars: [
        {
          index: '01.',
          title: 'Copper-Nickel Sandwich Welds',
          body: 'High-current packs are spot-welded using 0.15 mm copper sheets layered under pure nickel strips for low internal resistance and zero thermal bottleneck at 45A+ draw.',
        },
        {
          index: '02.',
          title: 'Blackbox & Gyro Verification',
          body: 'Custom FPV frames undergo ultrasonic flux cleaning, conformal moisture coating upon request, and real hover Blackbox logging to verify clean RPM filter notches.',
        },
        {
          index: '03.',
          title: 'EU Compliant & Tested Cells',
          body: 'We source direct Grade-A Molicel, Samsung, and Murata cells tested for internal impedance matching within 1.5 mOhm and ship in UN38.3 compliant protective packaging.',
        },
      ],
    },
    cart: {
      title: 'Your Build Bag',
      emptyTitle: 'Your bag is currently empty',
      emptyBody: 'Add prebuilt hardware from the catalog or configure a custom FPV drone or Li-Ion pack.',
      browseCatalog: 'Explore Hardware',
      remove: 'Remove',
      subtotal: 'Subtotal',
      shipping: 'EU Shipping',
      freeShipping: 'Free',
      freeShippingNote: 'Free EU shipping on orders over €250',
      vatIncluded: 'Includes 21% Dutch VAT',
      total: 'Total',
      checkoutButton: 'Proceed to Checkout',
      backToCart: 'Back to bag',
      checkoutTitle: 'Shipping & Payment',
      fullName: 'Full Name',
      email: 'Email Address',
      country: 'Destination Country',
      address: 'Street & House Number',
      postalCity: 'Postal Code & City',
      paymentMethod: 'Payment Method',
      placeOrder: 'Confirm Order',
      orderConfirmedTitle: 'Order Confirmed',
      orderConfirmedBody:
        'Thank you for building with FPV Webshop. Our Eindhoven workshop has received your order and will send tracking or build-queue updates by email.',
      orderNumber: 'Order Reference',
      continueShopping: 'Continue Shopping',
      specsLabel: 'Specifications',
      notesLabel: 'Notes',
    },
    quote: {
      title: 'Request Engineering Quote',
      subtitle:
        'Need volume pricing, custom frame CAD plates, or UN38.3 pack certification? Send your configured spec directly to our workshop.',
      nameLabel: 'Your Name',
      emailLabel: 'Email Address',
      companyLabel: 'Company / Team (Optional)',
      quantityLabel: 'Target Quantity',
      messageLabel: 'Project Requirements',
      attachedSpec: 'Attached Configuration',
      submit: 'Send Quote Request',
      cancel: 'Cancel',
      submittedTitle: 'Quote Request Received',
      submittedBody:
        'Our engineering bench in Eindhoven will review your specification and reply within 1 business day.',
      done: 'Close',
    },
    admin: {
      pageTitle: 'Product Card Manager',
      pageSubtitle:
        'Add new hardware cards, edit pricing, specifications, or imagery, and remove discontinued items. All updates apply immediately to the Shop and Landing Page.',
      addProduct: 'Add Product',
      resetDefaults: 'Reset Defaults',
      confirmReset: 'Confirm Reset?',
      totalProducts: 'products',
      searchPlaceholder: 'Filter by SKU or product name...',
      colProduct: 'Product',
      colCategory: 'Category',
      colOrigin: 'Type / Condition',
      colStatus: 'Availability',
      colPrice: 'Price',
      colActions: 'Actions',
      edit: 'Edit',
      delete: 'Delete',
      confirmDelete: 'Confirm?',
      cancel: 'Cancel',
      modalCreateTitle: 'Add Product Card',
      modalEditTitle: 'Edit Product Card',
      skuLabel: 'SKU',
      categoryLabel: 'Category',
      subcategoryLabel: 'Subcategory',
      subcategoryNone: 'No subcategory',
      listingTypeLabel: 'Product Type',
      conditionLabel: 'Condition',
      retailAlwaysNewHint: 'Retail products are always brand-new.',
      resaleConditionLabel: 'Resale Condition',
      customUpcycledHint: 'Custom Built items automatically disclose to buyers that tested upcycled parts may be used.',
      stockLabel: 'Availability',
      leadTimeLabel: 'Lead Time (days)',
      priceLabel: 'Base Price (€)',
      addNewShort: 'New',
      newCategoryEnPlaceholder: 'Category name (EN)',
      newCategoryNlPlaceholder: 'Category name (NL, optional)',
      newSubcategoryEnPlaceholder: 'Subcategory name (EN)',
      newSubcategoryNlPlaceholder: 'Subcategory name (NL, optional)',
      newStatusEnPlaceholder: 'Status label (EN)',
      newStatusNlPlaceholder: 'Status label (NL, optional)',
      statusToneLabel: 'Color Tone',
      statusTones: {
        green: 'Green (Available)',
        amber: 'Amber (Build / Low)',
        red: 'Red (Unavailable)',
        blue: 'Blue (Pre-Order)',
        neutral: 'Neutral',
      },
      createItem: 'Add',
      saveItem: 'Save',
      editCategoryTitle: 'Edit Category',
      editSubcategoryTitle: 'Edit Subcategory',
      manageTaxonomyButton: 'Categories & Statuses',
      taxonomyPanelTitle: 'Categories, Subcategories & Availability Statuses',
      taxonomyPanelSubtitle: 'Create or remove custom shop categories, nested subcategories, and stock availability labels.',
      categoriesListTitle: 'Categories & Subcategories',
      subcategoriesForLabel: 'Subcategories',
      statusesListTitle: 'Availability Statuses',
      builtInTag: 'Built-in',
      discardTitle: 'Discard entered values?',
      discardBody: 'You have unsaved values in this product card. Closing now will lose everything you entered.',
      keepEditing: 'Keep Editing',
      discardConfirm: 'Discard Changes',
      nameEnLabel: 'Product Name (EN)',
      nameNlLabel: 'Product Name (NL)',
      shortSpecEnLabel: 'Card Spec Line (EN)',
      shortSpecNlLabel: 'Card Spec Line (NL)',
      descEnLabel: 'Full Description (EN)',
      descNlLabel: 'Full Description (NL)',
      visualSourceLabel: 'Card Visual / Image',
      presetPhotoOption: 'Workshop Photo / Schematic',
      customUrlOption: 'Image URL',
      uploadFileOption: 'Upload Image File',
      imageUrlPlaceholder: 'https://... or /src/assets/images/...',
      variantsTitle: 'Variants & Pricing Options',
      addVariant: 'Add Variant',
      specsTitle: 'Technical Spec Rows',
      addSpec: 'Add Spec Row',
      configuratorSectionTitle: 'Drone Configurator Compatibility',
      configuratorSectionHint: 'Assign a configurator part role to include this shop item dynamically inside the Custom Drone Configurator.',
      configuratorRole: 'Configurator Role',
      roleNone: 'Not in Drone Configurator',
      roleFrame: 'Frame (incl. Stack)',
      roleMotor: 'Motor Set (4×)',
      roleProp: 'Propeller Set',
      roleVideo: 'Video System (VTX + Cam)',
      roleRx: 'Radio Receiver (RX)',
      roleGps: 'GPS Module',
      weightGrams: 'Part Weight (g)',
      propStylesLabel: 'Prop Styles',
      propSizesLabel: 'Supported Prop Sizes (")',
      cellsLabel: 'Supported Cells (S)',
      minPropSizeLabel: 'Min Prop Size (")',
      maxPropSizeLabel: 'Max Prop Size (")',
      auwAllowanceLabel: 'Battery AUW Allowance (g)',
      baseFlightMinLabel: 'Base Flight Time (min)',
      flightMultiplierLabel: 'Efficiency Multiplier',
      saveProduct: 'Save Product Card',
      emptyState: 'No products match your filter.',
      reelCurationTitle: 'Home Page Reels',
      reelCurationHint: 'Choose whether this product appears in the Popular Items or Newest Items reels on the home page.',
      pinPopularLabel: 'Feature in Popular Items reel',
      pinNewestLabel: 'Highlight in Newest Items reel',
    },
    tools: {
      pageTitle: 'DIY Engineering Calculators',
      pageSubtitle:
        'Bench calculators for FPV wire gauge selection, Li-Ion PVC heat-shrink lay-flat sizing, and pure nickel / copper-sandwich busbar ampacity.',
      tabs: {
        awg: 'Current vs. AWG Wire',
        heatshrink: 'Pack vs. Heat-Shrink Size',
        busbar: 'Nickel & Copper Busbar',
      },
      awg: {
        title: 'Silicone Wire Gauge & Voltage Drop',
        subtitle:
          'Determine the safe minimum AWG wire size, connector class, and resistive voltage drop across your battery or ESC power leads.',
        continuousAmps: 'Continuous Current (A)',
        burstAmps: 'Peak / Burst Current (A)',
        leadLengthCm: 'Total Pair Length (cm, + & -)',
        systemVoltage: 'System Voltage',
        jacketType: 'Insulation Rating',
        jacketSilicone: '200°C High-Flex Silicone (FPV Standard)',
        jacketPvc: '105°C PVC Jacket',
        recommendedGauge: 'Recommended Min. Wire',
        crossSection: 'Copper Area',
        recommendedPlug: 'Recommended Plug',
        voltageDrop: 'Voltage Drop @ Continuous',
        powerLoss: 'Heat Dissipation',
        tableTitle: 'Complete AWG Ampacity Reference',
        colAwg: 'Gauge',
        colMm2: 'Area',
        colCont: 'Cont. Max',
        colBurst: 'Burst',
        colRes: 'Resistance',
        colDrop: 'Drop @ Load',
        colPlug: 'Typical Plug',
        recommendedTag: 'Recommended',
      },
      heatshrink: {
        title: 'Li-Ion Pack vs. PVC Heat-Shrink Size',
        subtitle:
          'Calculate the exact pack perimeter and commercial lay-flat PVC shrink tubing width for any Series × Parallel cylindrical cell arrangement.',
        cellFormat: 'Cell Diameter & Length',
        seriesLabel: 'Series Count (S)',
        parallelLabel: 'Parallel Count (P)',
        stackingLabel: 'Cell Stacking Geometry',
        stackBrick: 'Compact Brick (2+ rows)',
        stackFlat: 'Single-Layer Flat',
        stackInline: 'Inline Stick',
        stackTriangle: 'Triangular Bundle (3, 6, 10… cells)',
        triangleUnavailableHint: 'Triangular requires 3, 6, 10, 15, 21, 28, or 36 cells (e.g. 3S1P, 6S1P, 3S2P).',
        triangleLabel: 'Triangle',
        spacerLabel: 'Insulation / Cell Holders',
        spacerBare: 'Kapton + Fishpaper (+1.5 mm)',
        spacerHolders: 'Plastic Cell Holders (+2.5 mm/cell)',
        recommendedWidth: 'Recommended PVC Lay-Flat Width',
        cutLength: 'Recommended Cut Length',
        coreDimensions: 'Pack Dimensions (L × W × H)',
        perimeter: 'Outer Perimeter',
        minLayFlat: 'Theoretical Min. Lay-Flat',
        suggestedBusbar: 'Recommended Busbar Strip',
        referenceTitle: 'Common FPV & DIY Pack Shrink Chart (Click row to load)',
        colConfig: 'Config',
        colFormat: 'Cell',
        colDims: 'Est. L × W × H',
        colLayFlat: 'PVC Lay-Flat',
        colCut: 'Cut Length',
        applyPreset: 'Load',
      },
      busbar: {
        title: 'Nickel & Copper Sandwich Busbar Ampacity',
        subtitle:
          'Verify continuous current capacity for spot-welded pure nickel or copper-nickel sandwich strips between parallel groups.',
        materialLabel: 'Conductor Material',
        matPureNickel: 'Pure Nickel (99.6% Ni)',
        matSandwich: 'Copper + Pure Nickel Sandwich',
        matCopper: 'Pure C11000 Copper Underlay',
        thicknessLabel: 'Strip Thickness (mm)',
        widthLabel: 'Strip Width (mm)',
        layersLabel: 'Stacked Layers per Bridge',
        targetDrawLabel: 'Target Pack Continuous Draw (A)',
        maxContinuous: 'Safe Continuous Capacity',
        crossSectionArea: 'Conductive Area',
        resistancePerCm: 'Resistance per cm',
        weldGuidance: 'Spot-Weld Setting Guidance',
        safetyPass: 'Within thermal margin (< 25°C rise)',
        safetyWarn: 'Exceeds safe single-bridge thermal limit — widen strip or add copper layer',
      },
    },
    print3d: {
      pageTitle: 'Custom 3D Print Studio',
      pageSubtitle:
        'Upload your 3D model, inspect it on our 256 × 256 × 256 mm build plate, leave our calibrated workshop parameters as recommended or customize every setting, and add directly to your cart.',
      uploadTitle: 'Upload 3D Model',
      uploadHint: 'Drag and drop a 3D file here, or click to browse from your device.',
      chooseFile: 'Choose 3D File',
      supportedFormats: 'STL · OBJ · 3MF · GLB · GLTF · PLY',
      sampleModelsLabel: 'Or load a workshop sample part:',
      sampleGoPro: 'GoPro FPV Mount (25°)',
      sampleArmSkid: '5" Arm Skid Bumper',
      sampleCellCradle: '21700 4S Cell Cradle',
      loadingModel: 'Parsing geometry and calculating mesh volume...',
      parseError: 'Could not parse this 3D file. Please verify it is a valid STL, OBJ, 3MF, GLB, or PLY file.',
      emptyViewportTitle: 'No 3D model loaded yet',
      emptyViewportBody: 'Drop a file above or select a workshop sample part to inspect it in 3D and calculate print pricing.',
      dimsLabel: 'Dimensions',
      volumeLabel: 'Volume',
      trianglesLabel: 'Triangles',
      buildPlateFit: 'Fits 256 × 256 × 256 mm build plate',
      buildPlateOversize: 'Exceeds 256 mm build plate — scale down or reorient',
      scaleToFit: 'Scale to Fit Plate',
      openMeshNote: 'Open surface detected — volume estimated from shell bounds',
      presetModeLabel: '01. Print Profile',
      recommendedMode: 'Leave as Recommended',
      recommendedBadge: 'Recommended',
      customMode: 'Customize Parameters',
      resetRecommended: 'Reset to Recommended',
      recommendedSummaryTitle: 'Calibrated Workshop Profile Active',
      materialLabel: '02. Material & Filament',
      colorLabel: '03. Filament Color',
      layerHeightLabel: '04. Layer Height (Detail)',
      infillLabel: '05. Infill Density & Pattern',
      infillPatternLabel: 'Infill Pattern',
      wallsLabel: '06. Wall Loops (Perimeters)',
      supportsLabel: '07. Support Structures',
      supportsAuto: 'Auto Tree Supports',
      supportsPlate: 'Build Plate Only',
      supportsNone: 'No Supports',
      unitsScaleLabel: '08. Units, Scale & Quantity',
      inputUnitsLabel: 'File Units',
      scalePercentLabel: 'Scale (%)',
      quantityLabel: 'Quantity',
      batchDiscountNote: 'Batch discount applied automatically for 5+ identical parts',
      notesLabel: 'Workshop Print Notes (Optional)',
      notesPlaceholder: 'Example: Prioritize cosmetic front face, leave M3 bores clean for heat-set inserts...',
      summaryTitle: 'Print Engineering & Quote Summary',
      estMass: 'Est. Filament Mass',
      estPrintTime: 'Est. Print Time',
      leadTime: 'Workshop Lead Time',
      leadTimeStandard: '2–3 business days',
      leadTimeEngineering: '3–5 business days',
      unitPrice: 'Unit Price',
      totalPrice: 'Total Price',
      addToCart: 'Add 3D Print to Cart',
      addedToCart: 'Added to Cart',
      openCart: 'View in Cart',
      uploadFirstHint: 'Upload a 3D file or load a sample part to enable ordering.',
      orientationLabel: 'Print Orientation',
      tiltLabel: 'Tilt (X-Axis)',
      rollLabel: 'Roll (Z-Axis)',
      resetOrientation: 'Reset 0°',
      infillStepHint: '1% steps up to 25%, then 5% steps up to 100%',
      viewer: {
        iso: 'Iso',
        top: 'Top',
        front: 'Front',
        side: 'Side',
        resetView: 'Reset',
        solid: 'Solid',
        wireframe: 'Wireframe',
        grid: 'Plate Grid',
        rotateX: 'Tilt X 90°',
        rotateY: 'Turn Y 90°',
        rotateZ: 'Roll Z 90°',
        hideHud: 'Hide Controls',
        showHud: 'Show Controls',
        webglFallback: '3D WebGL preview is unavailable in this browser context. Your geometry dimensions and quote remain accurate.',
      },
    },
    footer: {
      workshopAddress: 'Torenallee 42, Strijp-S, 5617 BD Eindhoven, Netherlands',
      kvkLine: 'KvK 89412034 · VAT NL864910284B01 · info@fpv-webshop.example',
      linksTitle: 'Navigation',
      supportTitle: 'Workshop & Shipping',
      languageLabel: 'Language',
      copyright: '© 2026 FPV Webshop. All rights reserved.',
    },
  },
  nl: {
    utilityBanner: 'Werkplaats Eindhoven · Verzending in NL & EU · Gratis vanaf €250',
    nav: {
      home: 'Home',
      shop: 'Webshop',
      droneBuilder: 'Drone Bouwer',
      liionBuilder: "Li-Ion Accu's",
      print3d: '3D Printen',
      tools: 'Rekenhulp',
      admin: 'Beheer',
      cart: 'Winkelwagen',
      menu: 'Menu',
      switchToDark: 'Donkere modus',
      switchToLight: 'Lichte modus',
      themeLabel: 'Weergave',
    },
    landing: {
      featuredTitle: 'Uitgelichte Hardware',
      featuredSubtitle:
        'Een greep uit onze vliegklare drones, gepuntlaste accupakketten en werkbankgereedschap. Bekijk de webshop voor het volledige aanbod.',
      viewAllShop: 'Bekijk meer',
      shopShortcutsTitle: 'Direct naar de Webshop',
      shopShortcutsSubtitle:
        'Bestel fabrieksnieuwe elektronica en frames, of bespaar op gecontroleerde open-box en gebruikte resale-hardware.',
      shopShortcuts: {
        newItem: {
          kicker: 'Retail & Nieuw Bouwwerk',
          title: 'Shop Nieuw',
          body: 'Fabrieksnieuwe vluchtstacks, ELRS-ontvangers, puntlassers, frames en nieuwe drones direct uit voorraad.',
          cta: 'Bekijk Nieuw Aanbod',
        },
        usedItem: {
          kicker: 'Geopend & Gebruikt',
          title: 'Shop Gebruikt',
          body: 'Geopende retouren en nagekeken tweedehands FPV-hardware, volledig getest op onze werkbank met heldere conditie.',
          cta: 'Bekijk Gebruikt & Resale',
        },
      },
      customOrdersTitle: 'Maatwerk Bestellen',
      customOrdersSubtitle:
        'Op aanvraag gebouwd in onze werkplaats — stel een maatwerk FPV drone, gepuntlaste Li-Ion accu of 3D-printopdracht samen.',
      customOrders: [
        {
          route: '/drone-configurator',
          kicker: 'Maatwerk Drones',
          spec: '1.2"–5.0" · Open & Ducted',
          title: 'Maatwerk Drone',
          body: 'Kies frameklasse, digitaal of analoog video, radioprotocol, GPS en Blackbox-afstelling met live gewichts- en vliegtijdberekening.',
          cta: 'Stel Drone Samen',
        },
        {
          route: '/li-ion-configurator',
          kicker: 'Maatwerk Accupakketten',
          spec: '21700 / 18650 · S × P Raster',
          title: 'Maatwerk Li-Ion Accu',
          body: 'Ontwerp uw exacte S × P opbouw met Molicel of Samsung cellen, koper-nikkel laswerk, kabeldikte en stekkers.',
          cta: 'Stel Li-Ion Samen',
        },
        {
          route: '/3d-print',
          kicker: 'On-Demand 3D Printen',
          spec: '256³ mm · STL / OBJ / 3MF',
          title: 'Maatwerk 3D Print',
          body: 'Upload uw 3D-model, inspecteer het op onze virtuele bouwplaat, kies TPU, PETG-CF of PA12-CF en bereken direct de prijs.',
          cta: 'Open 3D Print Studio',
        },
      ],
      departmentsTitle: 'Direct naar Studio of Webshop',
      departmentsSubtitle:
        'Bestel geteste hardware uit voorraad, configureer een maatwerk drone of Li-Ion accu, of upload een 3D-bestand voor directe printservice.',
      popularReelTitle: 'Populaire Producten',
      popularReelSubtitle:
        'Meest bestelde drones, gepuntlaste Li-Ion pakketten, vluchtstacks en werkbankgereedschap.',
      newestReelTitle: 'Nieuwste Producten',
      newestReelSubtitle:
        'De nieuwste hardware, vers gecontroleerde open-box en tweedehands resale items en recente onderdelen.',
      reelPrev: 'Scroll naar links',
      reelNext: 'Scroll naar rechts',
      exploreToolsCta: 'DIY Technische Rekenhulp',
      itemsCountLabel: 'artikelen',
      departments: [
        {
          route: '/shop',
          kicker: 'Retail · Resale · Maatwerk',
          spec: 'Direct leverbare SKUs',
          title: 'Hardware & Elektronica Webshop',
          body: 'Bestel geteste vluchtstacks, ELRS-ontvangers, condensator puntlassers, resale aanbod en vliegklare drones.',
          cta: 'Bekijk Webshop',
        },
        {
          route: '/drone-configurator',
          kicker: 'Maatwerk Drones',
          spec: '1.2"–5.0" · Open & Ducted',
          title: 'FPV Drone Configurator',
          body: 'Kies frameklasse, digitaal of analoog video, radioprotocol, GPS en Blackbox-afstelling met live gewichts- en vliegtijdberekening.',
          cta: 'Stel Drone Samen',
        },
        {
          route: '/li-ion-configurator',
          kicker: 'Maatwerk Accupakketten',
          spec: '21700 / 18650 · S × P Raster',
          title: 'Li-Ion Accu Configurator',
          body: 'Ontwerp uw exacte S × P opbouw met Molicel of Samsung cellen, koper-nikkel laswerk, kabeldikte en stekkers.',
          cta: 'Stel Accu Samen',
        },
        {
          route: '/3d-print',
          kicker: 'On-Demand 3D Printen',
          spec: '256³ mm · STL / OBJ / 3MF',
          title: '3D Print Studio',
          body: 'Upload uw 3D-model, inspecteer het op onze virtuele bouwplaat, kies TPU/PETG-CF/PA12-CF en bereken direct de prijs.',
          cta: 'Open Print Studio',
        },
      ],
    },
    hero: {
      locationLine: 'Eindhoven, Nederland · Handgebouwde hardware',
      headline: "Maatwerk FPV drones, gepuntlaste Li-Ion accu's en werkbank elektronica.",
      subtitle:
        'Bestel direct vliegklare drones en hoogvermogen accupakketten uit voorraad, of stel uw eigen drone of accupakket op aanvraag samen met Blackbox-tuning en koper-nikkel laswerk.',
      primaryCta: 'Shop Retail',
      primarySub: 'Fabrieksnieuw',
      secondaryCta: 'Shop Resale',
      secondarySub: 'Geopend & gebruikt',
      tertiaryCta: 'Shop Maatwerk',
      tertiarySub: 'Uit de werkplaats',
      trustLine: 'Molicel & Samsung Grade-A cellen · Gekalibreerd Kweld puntlaswerk · 2 jaar soldeergarantie',
    },
    metrics: [
      { value: '165–250 g', label: 'Sub-250g EU Open A1 opties beschikbaar' },
      { value: '0,15 mm', label: 'Puur nikkel & koper sandwich strips' },
      { value: '48 uur', label: 'Celmatching & testhoover op de werkbank' },
      { value: '3–5 dagen', label: 'Levertijd voor maatwerk op aanvraag' },
    ],
    catalog: {
      sectionTitle: 'Vliegklare Hardware & DIY Elektronica',
      sectionSubtitle:
        'Kant-en-klare drones, gematchte Li-Ion pakketten en zorgvuldig geselecteerde soldeer-, telemetrie- en vermogenselektronica.',
      filters: {
        all: 'Alles',
        fpv_drones: 'FPV Drones',
        liion_packs: "Li-Ion Accu's",
        drone_parts: 'Drone Onderdelen',
        diy_electronics: 'DIY Elektronica',
      },
      searchPlaceholder: 'Zoek op SKU, drone, celtype of onderdeel...',
      sortLabel: 'Sorteren',
      sortOptions: {
        featured: 'Aanbevolen',
        popular: 'Populairste',
        newest: 'Nieuwste',
        priceAsc: 'Prijs: Laag naar Hoog',
        priceDesc: 'Prijs: Hoog naar Laag',
      },
      inStock: 'Op voorraad',
      builtToOrder: 'Op bestelling',
      outOfStock: 'Niet op voorraad',
      addToCart: 'In Winkelwagen',
      addedFeedback: 'Toegevoegd',
      quickView: 'Specs & Opties',
      noResults: 'Geen producten gevonden voor deze zoekopdracht of filter.',
      resetFilters: 'Filters wissen',
      categoryNames: {
        fpv_drones: 'FPV Drones',
        liion_packs: "Li-Ion Accu's",
        drone_parts: 'Drone Onderdelen',
        diy_electronics: 'DIY Elektronica',
        '3d_prints': '3D Prints',
      },
      listingTypes: {
        label: 'Producttype',
        retail: 'Retail',
        resale: 'Resale',
        custom: 'Maatwerk',
      },
      conditions: {
        label: 'Conditie',
        new: 'Nieuw',
        opened: 'Geopend',
        used: 'Gebruikt',
      },
      channelGuide: {
        title: 'Hoe wij hardware leveren',
        allAction: 'Toon alles',
        retailTitle: 'Retail (Altijd Nieuw)',
        retailDesc: 'Fabrieksnieuwe elektronica, ontvangers, frames & gereedschap.',
        resaleTitle: 'Resale (Geopend & Gebruikt)',
        resaleDesc: 'Geopende retouren & gebruikte hardware, volledig getest.',
        customTitle: 'Maatwerk (Kan Upcycled Delen Bevatten)',
        customDesc: 'FPV drones & Li-Ion accu’s op maat uit Eindhoven — kan op de werkbank geteste upcycled onderdelen bevatten.',
      },
      subFilters: {
        allOption: 'Alles',
        itemsCount: 'artikelen',
        clearFilters: 'Wis filters',
        subcategoryLabel: 'Subcategorie',
        availabilityLabel: 'Voorraad',
        priceLabel: 'Prijs',
        priceUnder50: 'Tot €50',
        price50to150: '€50–€150',
        priceOver150: '€150+',
        partTypeLabel: 'Onderdeel',
        roles: {
          frame: 'Frames',
          motor: 'Motoren',
          prop: 'Propellers',
          video: 'Video',
          rx: 'Ontvangers',
          gps: 'GPS',
        },
        propStyleLabel: 'Prop Type',
        styleOpen: 'Open Prop',
        styleDucted: 'Ducted',
        propSizeLabel: 'Propmaat',
        cellsLabel: 'Cellen',
        cellFormatLabel: 'Celformaat',
        seriesLabel: 'Serie',
        diyTypeLabel: 'Type',
        diyElectronics: 'Vlucht & RF',
        diyBench: 'Werkbank & Lassen',
      },
    },
    modal: {
      close: 'Sluiten',
      selectOption: 'Uitvoering / Variant',
      specifications: 'Technische Specificaties',
      leadTime: 'Verwachte levertijd',
      days: 'werkdagen',
      readyToShip: 'Direct uit voorraad verzonden',
      sku: 'Artikelnummer',
      vatIncluded: 'Incl. 21% BTW',
      listingTypeLabel: 'Producttype',
      conditionLabel: 'Conditie',
      assurance: {
        retail: 'Fabrieksnieuw retailproduct in originele verpakking met standaard ondersteuning.',
        resale_opened: 'Geopende verpakking — artikel is ongebruikt en getest op onze werkbank in Eindhoven.',
        resale_used: 'Gebruikt resale-product — grondig nagekeken, gereinigd en getest in Eindhoven.',
        custom: 'Maatwerk uit onze werkplaats in Eindhoven — gekalibreerd en getest; kan op de werkbank geteste upcycled onderdelen bevatten.',
      },
    },
    configurator: {
      sectionTitle: 'Maatwerk Bouwstudio (Op Aanvraag)',
      sectionSubtitle:
        'Stel elk onderdeel van uw FPV drone of gepuntlaste Li-Ion accu nauwkeurig samen. Bekijk direct het berekende gewicht, elektrische limieten en de totaalprijs.',
      tabs: {
        drone: 'FPV Drone Configurator',
        liion: 'Li-Ion Accu Configurator',
      },
      drone: {
        propStyle: '01. Prop Type (Open vs. Ducted)',
        openProp: 'Open Prop',
        openPropDesc: 'Vrije propellers voor lager gewicht, wendbaarheid en lange vliegtijd',
        ductedProp: 'Ducted',
        ductedPropDesc: 'Beschermde ducts voor veilig vliegen binnenshuis en nabij personen',
        propSize: '02. Propellergrootte (1.2" – 5.0")',
        cellCount: '03. Aantal Cellen (Accuspanning)',
        videoSystem: '04. Videosysteem',
        frames: '05. Compatibele Frame Opties',
        motors: '06. Compatibele Motor Opties',
        props: '07. Compatibele Prop Opties',
        radioLink: '08. Ontvanger & Radioprotocol',
        gpsModule: '09. GPS & Return-to-Home',
        benchTuning: '10. Assemblage & Blackbox Tuning',
        compatibleLabel: 'compatibel',
        noVideoOption: 'Geen (Zonder Videosysteem)',
        noVideoDesc: 'Drone zonder VTX of camera (PNP / zichtvliegen)',
        noGpsOption: 'Geen GPS (Gewichtsbesparing)',
        noGpsDesc: 'Laat GPS weg voor maximale wendbaarheid',
        noCompatibleFrames: 'Geen frames in de webshop komen overeen met dit type, propmaat, cel-aantal en videosysteem.',
        noCompatibleMotors: 'Geen motoren in de webshop komen overeen met deze propmaat en cel-aantal.',
        noCompatibleProps: 'Geen propellers in de webshop komen overeen met dit type en deze propmaat.',
        noCompatibleSelection: 'Selecteer of voeg compatibele onderdelen toe in de webshop om deze build af te ronden.',
        pilotNotes: 'Bouwnotities (Stekkerzijde, OSD-indeling, camerahoek)',
        pilotNotesPlaceholder: 'Bijv.: XT60 kabel links laten uitkomen, camera hoek op 25° zetten...',
        summaryTitle: 'Technische Samenvatting Drone',
        dryWeight: 'Geschat Leeggewicht',
        targetAuw: 'Geschat Vlieggewicht',
        flightTime: 'Geschatte Vliegtijd',
        leadTime: 'Bouwtijd Werkplaats',
        totalPrice: 'Totaalprijs Maatwerk',
        addBuild: 'Maatwerk Drone Toevoegen',
        requestQuote: 'Offerte Aanvragen',
        customDroneTitle: 'Maatwerk FPV Drone',
      },
      liion: {
        cellFormat: '01. Cilindrisch Celformaat',
        format21700Desc: 'Ø21,5 × 70 mm · Hoge capaciteit (4500–5000 mAh) & hoog vermogen',
        format18650Desc: 'Ø18,5 × 65 mm · Compact & licht voor sub-250g of smalle frames',
        cellModel: '02. Beschikbare Cellen',
        seriesCount: '03. Aantal in Serie (Spanning)',
        parallelCount: '04. Parallelle Groepen (Capaciteit & Stroom)',
        packShape: '05. Pakket Vormfactor',
        formFactorHint: 'Schuif tussen een platte brede vorm en een compact vierkant blok.',
        flatLabel: 'Plat',
        tallLabel: 'Vierkant',
        gridColumnsLabel: 'breed ×',
        gridShapeLabel: 'Rechthoekig Raster',
        triangleShapeLabel: 'Driehoekig',
        triangleUnavailableHint: 'Driehoekige vorm vereist 3, 6, 10, 15, 21, 28 of 36 cellen (bijv. 3S1P, 6S1P, 3S2P).',
        triangleLabel: 'Driehoek',
        legendPosUp: '+ Boven',
        legendNegUp: '− Boven',
        legendParallel: 'Parallelle strip (P)',
        legendSeriesTop: 'Serielas (boven)',
        legendSeriesBottom: 'Serielas (onder)',
        connector: '06. Stekkertype',
        wireGauge: '07. Kabeldikte (AWG)',
        protection: '08. BMS & Temperatuursensor',
        packNotes: 'Accunotities (Kabellengte, kleur krimpfolie, JST-volgorde)',
        packNotesPlaceholder: 'Bijv.: 140mm siliconenkabel, matzwarte krimpfolie, 10k NTC sensor...',
        summaryTitle: 'Elektrische & Massa Samenvatting',
        nominalVoltage: 'Nominale Spanning',
        chargeCutoff: 'Vol / Minimaal',
        capacity: 'Nominale Capaciteit',
        energy: 'Opgeslagen Energie',
        maxContinuous: 'Max. Continue Stroom',
        estWeight: 'Geschat Accugewicht',
        estDimensions: 'Geschatte Afmetingen',
        cellCount: 'Totaal Aantal Cellen',
        totalPrice: 'Totaalprijs Accupakket',
        addPack: 'Maatwerk Accu Toevoegen',
        requestQuote: 'Zakelijke / Batch Offerte',
        customPackTitle: 'Maatwerk Li-Ion Accu',
        ampWarning: 'Continue stroom overschrijdt de limiet van de gekozen stekker. Kies een zwaardere stekker.',
        wireAmpWarning: 'Continue stroom overschrijdt de limiet van de gekozen kabeldikte. Kies een dikkere AWG-draad.',
        voltageWarning: 'Pakket boven 6S (25,2V). Controleer spanningslimieten van uw ESC en BMS.',
      },
    },
    workshop: {
      sectionTitle: 'Kwaliteitsnormen Werkplaats Eindhoven',
      sectionSubtitle:
        'Elke drone, elk accupakket en elk DIY-component wordt op onze werkbank geassembleerd, gelast en doorgemeten met gekalibreerde apparatuur.',
      pillars: [
        {
          index: '01.',
          title: 'Koper-Nikkel Sandwich Laswerk',
          body: 'Hoogvermogen pakketten worden gepuntlast met 0,15 mm koper onder puur nikkel voor minimale interne weerstand zonder warmteontwikkeling boven 45A.',
        },
        {
          index: '02.',
          title: 'Blackbox & Gyro Validatie',
          body: 'Elke maatwerk FPV drone krijgt ultrasone fluxreiniging, optionele vochtcoating en een echte testhoover met Blackbox-log voor schone filterafstelling.',
        },
        {
          index: '03.',
          title: 'EU-Gecertificeerde Cellen',
          body: 'Wij werken uitsluitend met originele Grade-A Molicel, Samsung en Murata cellen, gematcht binnen 1,5 mOhm en verzonden in UN38.3 veilige verpakking.',
        },
      ],
    },
    cart: {
      title: 'Winkelwagen',
      emptyTitle: 'Uw winkelwagen is leeg',
      emptyBody: 'Voeg kant-en-klare hardware toe uit de catalogus of configureer een maatwerk drone of Li-Ion accu.',
      browseCatalog: 'Bekijk Assortiment',
      remove: 'Verwijderen',
      subtotal: 'Subtotaal',
      shipping: 'Verzendkosten',
      freeShipping: 'Gratis',
      freeShippingNote: 'Gratis verzending in NL & EU vanaf €250',
      vatIncluded: 'Inclusief 21% BTW',
      total: 'Totaal',
      checkoutButton: 'Verder naar Bestellen',
      backToCart: 'Terug naar winkelwagen',
      checkoutTitle: 'Verzending & Betaling',
      fullName: 'Volledige Naam',
      email: 'E-mailadres',
      country: 'Land van Bestemming',
      address: 'Straat & Huisnummer',
      postalCity: 'Postcode & Woonplaats',
      paymentMethod: 'Betaalmethode',
      placeOrder: 'Bestelling Plaatsen',
      orderConfirmedTitle: 'Bestelling Bevestigd',
      orderConfirmedBody:
        'Bedankt voor uw bestelling bij FPV Webshop. Onze werkplaats in Eindhoven gaat direct aan de slag en stuurt de track & trace of bouwplanning per e-mail.',
      orderNumber: 'Ordernummer',
      continueShopping: 'Verder Winkelen',
      specsLabel: 'Specificaties',
      notesLabel: 'Notities',
    },
    quote: {
      title: 'Maatwerk Offerte Aanvragen',
      subtitle:
        'Grotere aantallen, speciaal CNC-carbon freeswerk of UN38.3 pakketdocumentatie nodig? Stuur uw configuratie rechtstreeks naar onze werkplaats.',
      nameLabel: 'Uw Naam',
      emailLabel: 'E-mailadres',
      companyLabel: 'Bedrijf / Team (Optioneel)',
      quantityLabel: 'Gewenst Aantal',
      messageLabel: 'Projectomschrijving',
      attachedSpec: 'Bijgevoegde Configuratie',
      submit: 'Offerte Aanvragen',
      cancel: 'Annuleren',
      submittedTitle: 'Offerteaanvraag Ontvangen',
      submittedBody:
        'Onze engineers in Eindhoven bekijken uw specificatie en reageren binnen 1 werkdag.',
      done: 'Sluiten',
    },
    admin: {
      pageTitle: 'Productkaarten Beheer',
      pageSubtitle:
        'Voeg nieuwe productkaarten toe, wijzig prijzen, specificaties of afbeeldingen en verwijder producten. Wijzigingen zijn direct zichtbaar in de webshop.',
      addProduct: 'Product Toevoegen',
      resetDefaults: 'Standaard Herstellen',
      confirmReset: 'Herstel Bevestigen?',
      totalProducts: 'producten',
      searchPlaceholder: 'Filter op artikelnummer of naam...',
      colProduct: 'Product',
      colCategory: 'Categorie',
      colOrigin: 'Type / Conditie',
      colStatus: 'Voorraad',
      colPrice: 'Prijs',
      colActions: 'Acties',
      edit: 'Bewerken',
      delete: 'Verwijderen',
      confirmDelete: 'Bevestigen?',
      cancel: 'Annuleren',
      modalCreateTitle: 'Nieuwe Productkaart',
      modalEditTitle: 'Productkaart Bewerken',
      skuLabel: 'Artikelnummer (SKU)',
      categoryLabel: 'Categorie',
      subcategoryLabel: 'Subcategorie',
      subcategoryNone: 'Geen subcategorie',
      listingTypeLabel: 'Producttype',
      conditionLabel: 'Conditie',
      retailAlwaysNewHint: 'Retailproducten zijn altijd fabrieksnieuw.',
      resaleConditionLabel: 'Resale Conditie',
      customUpcycledHint: 'Bij maatwerk wordt automatisch aan klanten vermeld dat geteste upcycled onderdelen gebruikt kunnen worden.',
      stockLabel: 'Beschikbaarheid',
      leadTimeLabel: 'Levertijd (dagen)',
      priceLabel: 'Basisprijs (€)',
      addNewShort: 'Nieuw',
      newCategoryEnPlaceholder: 'Categorienaam (EN)',
      newCategoryNlPlaceholder: 'Categorienaam (NL, optioneel)',
      newSubcategoryEnPlaceholder: 'Subcategorie (EN)',
      newSubcategoryNlPlaceholder: 'Subcategorie (NL, optioneel)',
      newStatusEnPlaceholder: 'Statuslabel (EN)',
      newStatusNlPlaceholder: 'Statuslabel (NL, optioneel)',
      statusToneLabel: 'Kleurstijl',
      statusTones: {
        green: 'Groen (Op voorraad)',
        amber: 'Oranje (Bouw / Beperkt)',
        red: 'Rood (Niet leverbaar)',
        blue: 'Blauw (Pre-order)',
        neutral: 'Neutraal',
      },
      createItem: 'Toevoegen',
      saveItem: 'Opslaan',
      editCategoryTitle: 'Categorie Bewerken',
      editSubcategoryTitle: 'Subcategorie Bewerken',
      manageTaxonomyButton: 'Categorieën & Statussen',
      taxonomyPanelTitle: 'Categorieën, Subcategorieën & Voorraadstatussen',
      taxonomyPanelSubtitle: 'Voeg eigen hoofdcategorieën, subcategorieën en beschikbaarheidsstatussen toe of verwijder maatwerkopties.',
      categoriesListTitle: 'Categorieën & Subcategorieën',
      subcategoriesForLabel: 'Subcategorieën',
      statusesListTitle: 'Voorraadstatussen',
      builtInTag: 'Standaard',
      discardTitle: 'Ingevoerde gegevens weggooien?',
      discardBody: 'U heeft niet-opgeslagen gegevens in deze productkaart. Als u nu sluit gaan de ingevulde waarden verloren.',
      keepEditing: 'Verder Bewerken',
      discardConfirm: 'Waarden Weggooien',
      nameEnLabel: 'Productnaam (EN)',
      nameNlLabel: 'Productnaam (NL)',
      shortSpecEnLabel: 'Kaart Specificatie (EN)',
      shortSpecNlLabel: 'Kaart Specificatie (NL)',
      descEnLabel: 'Volledige Omschrijving (EN)',
      descNlLabel: 'Volledige Omschrijving (NL)',
      visualSourceLabel: 'Productafbeelding / Schema',
      presetPhotoOption: 'Werkplaats Foto / Schema',
      customUrlOption: 'Afbeelding URL',
      uploadFileOption: 'Bestand Uploaden',
      imageUrlPlaceholder: 'https://... of /src/assets/images/...',
      variantsTitle: 'Varianten & Meerprijs',
      addVariant: 'Variant Toevoegen',
      specsTitle: 'Technische Specificaties',
      addSpec: 'Regel Toevoegen',
      configuratorSectionTitle: 'Drone Configurator Compatibiliteit',
      configuratorSectionHint: 'Kies een configurator-rol om dit webshopartikel dynamisch op te nemen in de Maatwerk Drone Configurator.',
      configuratorRole: 'Configurator Rol',
      roleNone: 'Niet in Drone Configurator',
      roleFrame: 'Frame (incl. Stack)',
      roleMotor: 'Motorenset (4×)',
      roleProp: 'Propellerset',
      roleVideo: 'Videosysteem (VTX + Cam)',
      roleRx: 'Ontvanger (RX)',
      roleGps: 'GPS-module',
      weightGrams: 'Gewicht Onderdeel (g)',
      propStylesLabel: 'Prop Types',
      propSizesLabel: 'Ondersteunde Propmaten (")',
      cellsLabel: 'Ondersteunde Cellen (S)',
      minPropSizeLabel: 'Min. Propmaat (")',
      maxPropSizeLabel: 'Max. Propmaat (")',
      auwAllowanceLabel: 'Accugewicht Toeslag (g)',
      baseFlightMinLabel: 'Basis Vliegtijd (min)',
      flightMultiplierLabel: 'Efficiëntie Factor',
      saveProduct: 'Productkaart Opslaan',
      emptyState: 'Geen producten gevonden voor deze zoekopdracht.',
      reelCurationTitle: 'Homepagina Carrousels',
      reelCurationHint: 'Bepaal of dit product verschijnt in de Populaire of Nieuwste productenreeks op de homepagina.',
      pinPopularLabel: 'Tonen in Populaire Producten',
      pinNewestLabel: 'Uitlichten in Nieuwste Producten',
    },
    tools: {
      pageTitle: 'DIY Werkbank Rekenhulp',
      pageSubtitle:
        'Technische calculators voor FPV draaddikte (AWG vs. stroom), Li-Ion PVC krimpfolie breedtes en nikkel / koper-sandwich lasstrips.',
      tabs: {
        awg: 'Stroom vs. AWG Draad',
        heatshrink: 'Accu vs. Krimpfolie Maat',
        busbar: 'Nikkel & Koper Strips',
      },
      awg: {
        title: 'Siliconendraad Dikte & Spanningsval',
        subtitle:
          'Bereken de veilige minimale AWG-draadmaat, bijpassende stekkerklasse en spanningsverlies over uw accu- of ESC-kabels.',
        continuousAmps: 'Continue Stroom (A)',
        burstAmps: 'Piekstroom (A)',
        leadLengthCm: 'Totale Kabellengte (cm, + en -)',
        systemVoltage: 'Systeemspanning',
        jacketType: 'Isolatietype',
        jacketSilicone: '200°C Soepele Siliconen (FPV Standaard)',
        jacketPvc: '105°C PVC Mantel',
        recommendedGauge: 'Aanbevolen Min. AWG',
        crossSection: 'Koperdoorsnede',
        recommendedPlug: 'Aanbevolen Stekker',
        voltageDrop: 'Spanningsval bij Last',
        powerLoss: 'Warmteverlies',
        tableTitle: 'Volledige AWG Stroomtabel',
        colAwg: 'AWG',
        colMm2: 'Doorsnede',
        colCont: 'Continu Max',
        colBurst: 'Piek',
        colRes: 'Weerstand',
        colDrop: 'Val bij Last',
        colPlug: 'Stekker',
        recommendedTag: 'Aanbevolen',
      },
      heatshrink: {
        title: 'Li-Ion Pakket vs. PVC Krimpfolie Maat',
        subtitle:
          'Bereken de exacte omtrek van uw accupakket en de benodigde platte breedte (lay-flat mm) van PVC krimpfolie voor elke S × P opstelling.',
        cellFormat: 'Celformaat (Diameter × Lengte)',
        seriesLabel: 'Aantal in Serie (S)',
        parallelLabel: 'Aantal Parallel (P)',
        stackingLabel: 'Stapelvorm Pakket',
        stackBrick: 'Compact Blok (2+ rijen)',
        stackFlat: 'Enkele Laag Plat',
        stackInline: 'Lange Staafvorm',
        stackTriangle: 'Driehoekige Bundel (3, 6, 10… cellen)',
        triangleUnavailableHint: 'Driehoek vereist 3, 6, 10, 15, 21, 28 of 36 cellen (bijv. 3S1P, 6S1P, 3S2P).',
        triangleLabel: 'Driehoek',
        spacerLabel: 'Isolatie / Celhouders',
        spacerBare: 'Kapton + Vispapier (+1,5 mm)',
        spacerHolders: 'Kunststof Celhouders (+2,5 mm/cel)',
        recommendedWidth: 'Aanbevolen PVC Krimpfolie (Plat)',
        cutLength: 'Aanbevolen Kniplengte',
        coreDimensions: 'Pakket Afmetingen (L × B × H)',
        perimeter: 'Buitenomtrek',
        minLayFlat: 'Theoretisch Min. Plat',
        suggestedBusbar: 'Aanbevolen Lasstrip',
        referenceTitle: 'Sneltabel Veelgebruikte FPV & DIY Pakketten (Klik om te laden)',
        colConfig: 'Config',
        colFormat: 'Celtype',
        colDims: 'Geschat L × B × H',
        colLayFlat: 'PVC Breedte',
        colCut: 'Kniplengte',
        applyPreset: 'Laden',
      },
      busbar: {
        title: 'Nikkel & Koper Sandwich Strip Capaciteit',
        subtitle:
          'Controleer de maximale continue stroomsterkte van gepuntlast puur nikkel of koper-nikkel sandwich strips tussen celgroepen.',
        materialLabel: 'Geleidermateriaal',
        matPureNickel: 'Puur Nikkel (99,6% Ni)',
        matSandwich: 'Koper + Puur Nikkel Sandwich',
        matCopper: 'Puur C11000 Koper Onderlaag',
        thicknessLabel: 'Stripdikte (mm)',
        widthLabel: 'Stripbreedte (mm)',
        layersLabel: 'Aantal Lagen op elkaar',
        targetDrawLabel: 'Gewenste Continue Stroom (A)',
        maxContinuous: 'Veilige Continue Capaciteit',
        crossSectionArea: 'Geleidend Oppervlak',
        resistancePerCm: 'Weerstand per cm',
        weldGuidance: 'Puntlas Advies',
        safetyPass: 'Binnen thermische marge (< 25°C opwarming)',
        safetyWarn: 'Overschrijdt veilige stroomlimiet — gebruik bredere strip of koperlaag',
      },
    },
    print3d: {
      pageTitle: 'Maatwerk 3D Print Studio',
      pageSubtitle:
        'Upload uw 3D-bestand, bekijk het model op onze 256 × 256 × 256 mm bouwplaat, laat de aanbevolen werkplaatsinstellingen staan of stel elke parameter zelf in en voeg toe aan uw winkelwagen.',
      uploadTitle: '3D Bestand Uploaden',
      uploadHint: 'Sleep een 3D-bestand hierheen of klik om een bestand te kiezen.',
      chooseFile: 'Kies 3D Bestand',
      supportedFormats: 'STL · OBJ · 3MF · GLB · GLTF · PLY',
      sampleModelsLabel: 'Of laad een werkplaats voorbeeldmodel:',
      sampleGoPro: 'GoPro FPV Houder (25°)',
      sampleArmSkid: '5" Arm Skid Bumper',
      sampleCellCradle: '21700 4S Celhouder',
      loadingModel: 'Geometrie uitlezen en volume berekenen...',
      parseError: 'Kan dit 3D-bestand niet inlezen. Controleer of het een geldig STL-, OBJ-, 3MF-, GLB- of PLY-bestand is.',
      emptyViewportTitle: 'Nog geen 3D-model geladen',
      emptyViewportBody: 'Sleep een bestand hierboven of kies een voorbeeldmodel om het in 3D te bekijken en de printprijs te berekenen.',
      dimsLabel: 'Afmetingen',
      volumeLabel: 'Volume',
      trianglesLabel: 'Driehoeken',
      buildPlateFit: 'Past op 256 × 256 × 256 mm bouwplaat',
      buildPlateOversize: 'Groter dan 256 mm bouwplaat — schaal omlaag of draai model',
      scaleToFit: 'Passend Schalen',
      openMeshNote: 'Open oppervlak gedetecteerd — volume geschat op basis van buitenmaten',
      presetModeLabel: '01. Printprofiel',
      recommendedMode: 'Aanbevolen Instellingen',
      recommendedBadge: 'Aanbevolen',
      customMode: 'Zelf Instellen',
      resetRecommended: 'Herstel Aanbevolen',
      recommendedSummaryTitle: 'Gekalibreerd Werkplaatsprofiel Actief',
      materialLabel: '02. Materiaal & Filament',
      colorLabel: '03. Filamentkleur',
      layerHeightLabel: '04. Laaghoogte (Detail)',
      infillLabel: '05. Vullingsgraad & Patroon',
      infillPatternLabel: 'Vulpatroon',
      wallsLabel: '06. Wandlagen (Perimeters)',
      supportsLabel: '07. Ondersteuning (Supports)',
      supportsAuto: 'Auto Tree Supports',
      supportsPlate: 'Alleen vanaf Bouwplaat',
      supportsNone: 'Geen Supports',
      unitsScaleLabel: '08. Eenheden, Schaal & Aantal',
      inputUnitsLabel: 'Bestandseenheid',
      scalePercentLabel: 'Schaal (%)',
      quantityLabel: 'Aantal',
      batchDiscountNote: 'Staffelkorting wordt automatisch verrekend vanaf 5 stuks',
      notesLabel: 'Printnotities Werkplaats (Optioneel)',
      notesPlaceholder: 'Bijv.: Zichtzijde aan de voorkant mooi houden, M3-gaten vrijhouden voor smeltmoeren...',
      summaryTitle: 'Technische & Prijssamenvatting',
      estMass: 'Geschat Filamentgewicht',
      estPrintTime: 'Geschatte Printtijd',
      leadTime: 'Levertijd Werkplaats',
      leadTimeStandard: '2–3 werkdagen',
      leadTimeEngineering: '3–5 werkdagen',
      unitPrice: 'Stuksprijs',
      totalPrice: 'Totaalprijs',
      addToCart: '3D Print Toevoegen',
      addedToCart: 'Toegevoegd aan Wagen',
      openCart: 'Bekijk Winkelwagen',
      uploadFirstHint: 'Upload eerst een 3D-bestand of laad een voorbeeldmodel om te bestellen.',
      orientationLabel: 'Printoriëntatie',
      tiltLabel: 'Kantelen (X-as)',
      rollLabel: 'Rollen (Z-as)',
      resetOrientation: 'Herstel 0°',
      infillStepHint: 'Stappen van 1% t/m 25%, daarna stappen van 5% t/m 100%',
      viewer: {
        iso: 'Iso',
        top: 'Boven',
        front: 'Voor',
        side: 'Zij',
        resetView: 'Reset',
        solid: 'Massief',
        wireframe: 'Draadmodel',
        grid: 'Bouwplaat',
        rotateX: 'Kantel X 90°',
        rotateY: 'Draai Y 90°',
        rotateZ: 'Rol Z 90°',
        hideHud: 'Verberg Balk',
        showHud: 'Toon Balk',
        webglFallback: '3D WebGL weergave is niet beschikbaar in deze browser. De berekende maten en prijs blijven accuraat.',
      },
    },
    footer: {
      workshopAddress: 'Torenallee 42, Strijp-S, 5617 BD Eindhoven, Nederland',
      kvkLine: 'KvK 89412034 · BTW NL864910284B01 · info@fpv-webshop.example',
      linksTitle: 'Navigatie',
      supportTitle: 'Werkplaats & Verzending',
      languageLabel: 'Taal',
      copyright: '© 2026 FPV Webshop. Alle rechten voorbehouden.',
    },
  },
};
