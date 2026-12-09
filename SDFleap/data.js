
window.SDFLEAP_DATA = {
  meta: {
    titleLines: ["SDFleap: Neural SDF", "Just Needs a Good Start"],
    authors: [
      { name: "Ilia Chelak", url: "https://ilia-chelak.github.io/", affils: ["1", "2"] },
      { name: "Yoichi Sato", url: "https://sites.google.com/ut-vision.org/ysato/", affils: ["1"] },
      { name: "Yasuyuki Matsushita", url: "https://www.microsoft.com/en-us/research/people/yamatsushita/", affils: ["2"] }
    ],
    affiliations: [
      { id: "1", name: "The University of Tokyo" },
      { id: "2", name: "Microsoft Research Asia Tokyo" }
    ],
    heroCaption: "**SDFleap** starts from a coarse closed mesh and reconstructs sharp meshes with sub-millimeter accuracy in minutes, recovering *small scales, thin carved lines, and sharp edges*.",
    paperUrl: "https://arxiv.org/abs/2612.08739",
    codeUrl: "https://github.com/ilia-chelak/SDFleap",
    meshesUrl: "https://drive.google.com/drive/folders/1KnjP-zxjyTh12-R2L68rP15dxx2T-Qg9?usp=sharing",
    videoUrl: "https://youtu.be/qZSir-xa8_Q",
    bibtex: `@article{chelak2026sdfleap,
  title   = {SDFleap: Neural SDF Just Needs a Good Start},
  author  = {Chelak, Ilia and Sato, Yoichi and Matsushita, Yasuyuki},
  journal = {arXiv preprint arXiv:2612.08739},
  year    = {2026}
}`,
    acknowledgements: [
      {
        text: "Our code builds on NVIDIA's ",
        links: [
          { label: "instant-ngp", url: "https://github.com/NVlabs/instant-ngp" },
          { text: " and " },
          { label: "tiny-cuda-nn", url: "https://github.com/NVlabs/tiny-cuda-nn" },
          { text: " and is released under the NVIDIA Source Code License for non-commercial research and evaluation use. It uses " },
          { label: "Depth Anything\u00A03", url: "https://github.com/ByteDance-Seed/Depth-Anything-3" },
          { text: " for depth prediction and " },
          { label: "PoissonRecon", url: "https://github.com/mkazhdan/PoissonRecon" },
          { text: " for screened Poisson surface reconstruction." }
        ]
      },
      {
        text: "We thank the authors of Skoltech3D, NeRF Synthetic, Tanks and Temples, and DTU for the benchmark datasets, the authors of ",
        links: [
          { label: "Gaussian Wrapping", url: "https://github.com/diego1401/GaussianWrapping" },
          { text: " for the Tanks and Temples virtual-scan evaluation, and the authors of " },
          { label: "DTUeval-python", url: "https://github.com/jzhangbs/DTUeval-python" },
          { text: " for the DTU evaluation." }
        ]
      }
    ],
    footer: "© 2026 the authors"
  },

  sections: {
    tldr: "TL;DR",
    objects: "Sharp Object Reconstruction",
    "training-time": "A Good Start Speeds Up Training",
    overview: "Method Overview",
    scenes: "Large-Scale Reconstruction",
    "closed-mesh": "Closed Mesh for Initialization",
    stages: "Effect of Each Training Stage",
    results: "Quantitative Results",
    bibtex: "BibTeX",
    acknowledgements: "Acknowledgements"
  },

  intros: {
    tldr: "Methods for 3D reconstruction from photos usually trade speed for surface detail. SDFleap gets both by initializing a neural SDF from the coarse shape predicted by a feedforward model.",
    "training-time": "When neural SDF training starts from a sphere, the optimizer spends most of its time learning the coarse shape, and fine detail emerges only later. With a coarse starting shape, SDFleap skips that slow stage and refines the surface on the input photos to reach a sharp 3D mesh in minutes.",
    objects: "SDFleap reconstructs sharper object meshes than Gaussian-splatting methods such as Gaussian Wrapping and PGSR while taking about the same time to train. Those methods often smooth out fine surface patterns, whereas SDFleap keeps small details crisp. You can see this in the carved flower on the pot, the gear teeth on Lego, and the braided pattern on the chair.",
    overview: "SDFleap builds a closed mesh from predicted depth, pretrains the geometry and appearance fields, and then refines both on the input photos.",
    scenes: "SDFleap works best on objects and also suits bounded scenes. On Tanks and Temples, it stays competitive with Gaussian-splatting approaches at a similar training time and outperforms Gaussian Wrapping and PGSR on Ignatius, Meetingroom, and Courthouse. In the comparison below, it recovers sharp local detail, such as the carved letters above the Courthouse columns and the toes on Ignatius.",
    "closed-mesh": "Pretraining a neural SDF requires a consistent signed distance throughout the volume, with a clear inside and outside. Depth points and open TSDF meshes lack a closed interior, which leaves the field poorly constrained away from the observations and creates stray surfaces. Closing the shape with screened Poisson separates inside from outside, while our free-space envelope keeps the mesh from extending into predicted empty space.",
    stages: "On Tanks and Temples, SDFleap already gets most of its F1 gain over a sphere from closed-mesh and color pretraining, before the fading depth loss closes the remaining holes."
  },

  tldr: {
    columns: [
      { label: "Neural SDF", sub: "e.g., NeuS, Neuralangelo" },
      { label: "Gaussian Splatting", sub: "e.g., 2DGS, PGSR" },
      { label: "Feedforward", sub: "e.g., DUSt3R, VGGT" },
      { label: "SDFleap (ours)", ours: true }
    ],
    rows: [
      { label: "Time per scene", values: ["Hours", "Minutes", "Seconds", "Minutes"], weak: [0] },
      { label: "Surface quality", values: ["Sharp", "Smooth", "Coarse", "Sharp"], weak: [1, 2] }
    ]
  },

  objects: {
    caption: "Skoltech3D and NeRF Synthetic objects, 8 to 12 minutes each.",
    aspect: [2200, 1692],
    baselines: [
      { id: "gw", label: "Gaussian Wrapping" },
      { id: "pgsr", label: "PGSR" },
      { id: "neus", label: "NeuS" },
      { id: "gt", label: "Ground truth" },
      { id: "rgb", label: "Input photo" }
    ],
    scenes: [
      { id: "green_carved_pot", label: "Carved pot", focus: [0.574, 0.440], zoom: 3.675 },
      { id: "golden_snail", label: "Golden snail", focus: [0.700, 0.650], zoom: 3.675 },
      { id: "dragon", label: "Dragon", focus: [0.550, 0.440], zoom: 3.675 },
      { id: "green_relief_kettle", label: "Relief kettle", focus: [0.640, 0.740], zoom: 3.675 },
      { id: "chair", label: "Chair", focus: [0.50, 0.725], zoom: 3.675 },
      { id: "lego", label: "Lego", focus: [0.38, 0.66], zoom: 3.675 }
    ]
  },

  scenes: {
    caption: "Tanks and Temples (TnT) scenes, about 40 minutes each.",
    defaultScene: "Courthouse",
    aspect: [2400, 1339],
    baselines: [
      { id: "gw", label: "Gaussian Wrapping" },
      { id: "pgsr", label: "PGSR" },
      { id: "neus", label: "NeuS" },
      { id: "rgb", label: "Input photo" }
    ],
    scenes: [
      { id: "Ignatius", label: "Ignatius", focus: [0.495, 0.255], zoom: 8.40 },
      { id: "Courthouse", label: "Courthouse", focus: [0.500, 0.360], zoom: 5.60 },
      { id: "Meetingroom", label: "Meetingroom", focus: [0.440, 0.620], zoom: 5.60 },
      { id: "Truck", label: "Truck", focus: [0.320, 0.420], zoom: 5.60 },
      { id: "Caterpillar", label: "Caterpillar", focus: [0.585, 0.390], zoom: 5.80 },
      { id: "Barn", label: "Barn", focus: [0.540, 0.350], zoom: 6.00 }
    ]
  },

  method: {
    overview: {
      label: "Method steps",
      photoLabel: "Input photos",
      legend: [
        { id: "inside", label: "Inside" },
        { id: "outside", label: "Outside" }
      ],
      steps: [
        {
          id: "depth",
          short: "Depth maps",
          title: "Depth for every photo",
          line: "Depth Anything 3 predicts a depth map for each posed input photo.",
          alt: "Six input photos of a carved dragon sit on their cameras around the object's box and flip, one after another, to their predicted depth maps.",
          still: true
        },
        {
          id: "points",
          short: "Points",
          title: "Back-projection to points",
          line: "Each depth pixel goes out along its camera ray and becomes a 3D point.",
          alt: "Depth pixels fly from the depth maps along their camera rays into the box and land as a point cloud of the dragon.",
          still: true
        },
        {
          id: "envelope",
          short: "Envelope",
          title: "Free-space carving",
          line: "Space that most depth maps see as empty is carved away, leaving a tight envelope.",
          alt: "Seen from beside the cameras, the box around the dragon fills with violet. One camera's depth map flies into the box and sweeps through it, removing the space that camera sees in front of the dragon's surface. A violet envelope around the dragon remains, and the box fades.",
          still: true
        },
        {
          id: "mesh",
          short: "Closed mesh",
          title: "Closed mesh by screened Poisson",
          line: "Screened Poisson fits a closed surface to the points but cannot grow past the envelope.",
          alt: "Depth points plus the envelope give a closed mesh of the dragon. A violet outline of the envelope then appears around the closed mesh, which lies inside it.",
          labels: [
            { text: "Depth points", x: 22.4, y: 9 },
            { text: "Envelope", x: 22.4, y: 83 },
            { text: "Closed mesh", x: 72.7, y: 74 }
          ],
          still: true
        },
        {
          id: "sdf",
          short: "SDF pretraining",
          title: "SDF pretraining",
          line: "The neural SDF is fitted to the closed mesh's signed distance before training on photos.",
          alt: "An opaque plane cuts through the closed mesh and shows its signed distance: violet inside the surface, amber outside, with contour lines. The plane sweeps through the mesh.",
          legend: true,
          still: true
        },
        {
          id: "color",
          short: "Color pretraining",
          title: "Color pretraining, SDF frozen",
          line: "The SDF stays frozen while the color field is fitted to the photos.",
          alt: "From one input photo's camera, the colors of the photo appear on the unchanged shape of the closed dragon mesh, first blurry, then sharp. A small stack of input photos, with the photo from the same view in front, is shown as the target.",
          photo: true,
          still: true
        },
        {
          id: "refine",
          short: "Refinement",
          title: "Photometric refinement",
          line: "SDF and color train together to match the photos; the surface, shown without color, sharpens.",
          alt: "From the same camera, the closed mesh of the dragon changes during training into a sharp mesh with carved scales. A small stack of input photos, with the photo from the same view in front, is shown as the target.",
          photo: true,
          still: true
        }
      ].map((s) => ({
        ...s,
        clip: `assets/method/steps/${s.id}.mp4`,
        poster: `assets/method/steps/${s.id}.webp`,
        still: s.still ? `assets/method/steps/${s.id}-still.webp` : null
      }))
    },

    race: {
      clip: "assets/method/race.mp4",
      poster: "assets/method/race.webp",
      still: "assets/method/race-still.webp",
      stillClock: 165,
      size: [1920, 880],
      alt: "The Golden snail from Skoltech3D, reconstructed from the same photos on one five-minute clock. Left: training starts from a sphere, which turns into a lumpy snail with floating blobs. Right: SDFleap turns the photos into depth points and a closed mesh, then trains from it. Both views then move in on the shell: from the sphere the spiral stays lumpy and the foot ragged, while SDFleap's shell shows sharp growth rings within three minutes.",
      clockLabel: "Training time",
      runs: [
        { id: "sphere", label: "Sphere start", phases: [{ from: 0, label: "Training on photos" }] },
        {
          id: "ours",
          label: "SDFleap",
          phases: [
            { from: 0, label: "Predicting depth" },
            { from: 6.92, label: "Building a closed mesh" },
            { from: 15.7, label: "Pretraining SDF & color" },
            { from: 34.11, label: "Training on photos" }
          ]
        }
      ],
      clock: [[0, 0], [0.8, 0], [1.9, 7], [2.9, 15.7], [4, 34.11], [5.2, 100], [8.2, 165], [10.4, 300], [12.6, 300]],
      chartLead: "This chart tracks average accuracy on Skoltech3D objects, where the shaded band marks SDFleap's initialization and the vertical line follows the race above. Even before the race ends, SDFleap passes the accuracy that the sphere start reaches by the end of the plot.",
      chart: {
        xLabel: "Training time (min)",
        yLabel: "Mean F1 (%) on 10 Skoltech3D objects",
        initLabel: "init",
        oursLabel: "SDFleap",
        sphereLabel: "Sphere start",
        initEndMin: 0.57,
        xMax: 10,
        yMax: 80,
        points: [
          { min: 1, ours: 36.3, sphere: 23.3 },
          { min: 2, ours: 50.7, sphere: 29.7 },
          { min: 3, ours: 56.0, sphere: 33.5 },
          { min: 6, ours: 62.9, sphere: 40.2 },
          { min: 10, ours: 71.5, sphere: 46.1 }
        ]
      }
    },

    init: {
      defaultAlt: "pointcloud",
      ours: {
        label: "Enveloped Poisson (ours)",
        img: "assets/method/init_enveloped.webp",
        alt: "Enveloped Poisson starting mesh and signed-distance slice on Dragon"
      },
      colorbar: "assets/method/init_colorbar.webp",
      colorbarAlt: "Signed distance scale with violet inside and amber outside",
      alternatives: [
        {
          id: "pointcloud",
          label: "Point cloud",
          img: "assets/method/init_pointcloud.webp",
          alt: "Point cloud and signed-distance slice on Dragon",
          caption: "Depth points have no inside, so the field stays near zero far from the surface."
        },
        {
          id: "tsdf",
          label: "Open TSDF",
          img: "assets/method/init_tsdf.webp",
          alt: "Open TSDF mesh and signed-distance slice on Dragon",
          caption: "An open TSDF mesh breaks into pieces and leaves false surfaces."
        },
        {
          id: "poisson",
          label: "Plain Poisson",
          img: "assets/method/init_poisson.webp",
          alt: "Plain Poisson mesh and signed-distance slice on Dragon",
          caption: "Without our envelope, the plain Poisson mesh extends far into space that no camera sees."
        }
      ]
    },

    ablation: {
      scene: "Meetingroom",
      defaultStepIdx: 4,
      defaultRef: "sphere",
      rows: [
        { key: "f1", label: "Meetingroom F1" },
        { key: "tntMean", label: "TnT mean F1" }
      ],
      refs: [
        { id: "prev", label: "vs previous step" },
        { id: "sphere", label: "vs sphere" }
      ],
      steps: [
        {
          label: "Sphere",
          f1: "27.8",
          tntMean: "41.0",
          img: "assets/method/ablation_0_sphere.webp",
          caption: "From a sphere, the back wall has holes and the table edges stay rough."
        },
        {
          label: "Point cloud",
          f1: "15.7",
          tntMean: "43.1",
          img: "assets/method/ablation_1_points.webp",
          caption: "Pretraining on depth points adds stray surfaces over the tables and chairs."
        },
        {
          label: "Closed mesh",
          f1: "30.9",
          tntMean: "46.1",
          img: "assets/method/ablation_2_mesh.webp",
          caption: "A closed mesh removes the stray surfaces, though holes remain in the back wall."
        },
        {
          label: "+ RGB pretrain",
          f1: "34.3",
          tntMean: "47.8",
          img: "assets/method/ablation_3_rgb.webp",
          caption: "Pretraining color with the surface frozen leaves smaller holes in the back wall after refinement."
        },
        {
          label: "+ Depth loss",
          f1: "45.0",
          tntMean: "50.3",
          img: "assets/method/ablation_4_depth.webp",
          caption: "A depth loss that fades during training closes the holes in the back wall."
        }
      ]
    }
  },

  datasets: {
    skoltech3d: {
      id: "skoltech3d",
      name: "Skoltech3D",
      direction: "higher",
      digits: 1,
      footnote: "F1 (%) at 0.5\u00A0mm against structured-light scans (higher is better). Average time per object on one RTX\u00A05090. Our time includes depth prediction and excludes final mesh extraction.",
      methods: [
        { id: "ours", name: "SDFleap (ours)", time: "12 min", mean: 74.4, highlight: true },
        { id: "gw", name: "Gaussian Wrapping", time: "14 min", mean: 64.2 },
        { id: "pgsr", name: "PGSR", time: "22 min", mean: 60.4 },
        { id: "neus", name: "NeuS", time: "6 h", mean: 57.0 },
        { id: "neus2", name: "NeuS2", time: "11 min", mean: 52.4 }
      ],
      scenes: [
        { name: "Castle\nland", scores: { ours: 64.2, gw: 54.2, pgsr: 53.7, neus: 47.5, neus2: 32.8 } },
        { name: "Chicken\ntoy", scores: { ours: 58.7, gw: 47.9, pgsr: 49.2, neus: 44.9, neus2: 33.8 } },
        { name: "Dragon", scores: { ours: 80.0, gw: 72.9, pgsr: 66.8, neus: 54.7, neus2: 66.1 } },
        { name: "Golden\nsnail", scores: { ours: 85.0, gw: 62.7, pgsr: 65.9, neus: 52.2, neus2: 54.1 } },
        { name: "Carved\npot", scores: { ours: 69.0, gw: 47.9, pgsr: 49.6, neus: 53.2, neus2: 49.9 } },
        { name: "Ribbed\npot", scores: { ours: 74.2, gw: 81.6, pgsr: 76.0, neus: 60.4, neus2: 53.2 } },
        { name: "Castle\ntowers", scores: { ours: 60.7, gw: 49.4, pgsr: 48.4, neus: 48.2, neus2: 29.8 } },
        { name: "Starry\njug", scores: { ours: 74.5, gw: 66.8, pgsr: 69.8, neus: 76.6, neus2: 58.5 } },
        { name: "Relief\nkettle", scores: { ours: 83.6, gw: 70.3, pgsr: 56.0, neus: 72.3, neus2: 62.9 } },
        { name: "Braided\nbox", scores: { ours: 93.7, gw: 88.5, pgsr: 68.6, neus: 60.5, neus2: 82.7 } }
      ]
    },

    nerf_synthetic: {
      id: "nerf_synthetic",
      name: "NeRF Synthetic",
      direction: "lower",
      digits: 2,
      footnote: "Chamfer distance (×10⁻³ Blender units, lower is better) against reference meshes. Average time per scene on one RTX\u00A05090. Our time includes depth prediction and excludes final mesh extraction.",
      methods: [
        { id: "ours", name: "SDFleap (ours)", time: "8 min", mean: 3.23, highlight: true },
        { id: "neus", name: "NeuS", time: "4 h", mean: 4.24 },
        { id: "neus2", name: "NeuS2", time: "7.5 min", mean: 4.46 },
        { id: "gw", name: "Gaussian Wrapping", time: "7 min", mean: 4.65 },
        { id: "pgsr", name: "PGSR", time: "10 min", mean: 9.18 }
      ],
      scenes: [
        { name: "Chair", scores: { ours: 1.32, gw: 3.51, pgsr: 4.62, neus: 2.26, neus2: 2.34 } },
        { name: "Drums", scores: { ours: 3.98, gw: 8.25, pgsr: 7.94, neus: 7.23, neus2: 5.97 } },
        { name: "Ficus", scores: { ours: 1.77, gw: 2.07, pgsr: 6.27, neus: 11.1, neus2: 2.92 } },
        { name: "Hotdog", scores: { ours: 3.95, gw: 8.15, pgsr: 6.19, neus: 3.15, neus2: 5.94 } },
        { name: "Lego", scores: { ours: 2.32, gw: 3.82, pgsr: 5.72, neus: 3.24, neus2: 3.27 } },
        { name: "Materials", scores: { ours: 7.51, gw: 3.00, pgsr: 18.4, neus: 1.30, neus2: 6.48 } },
        { name: "Mic", scores: { ours: 2.44, gw: 2.42, pgsr: 7.24, neus: 2.93, neus2: 2.35 } },
        { name: "Ship", scores: { ours: 2.55, gw: 6.00, pgsr: 17.0, neus: 2.74, neus2: 6.38 } }
      ]
    },

    tnt: {
      id: "tnt",
      name: "Tanks and Temples",
      direction: "higher",
      digits: 1,
      footnote: "F1 (%) from virtual scanning (higher is better). Our average time on RTX\u00A05090 includes depth prediction and excludes final mesh extraction. PGSR and Gaussian Wrapping values are published. NeuS ran on an RTX\u00A04090.",
      methods: [
        { id: "ours", name: "SDFleap (ours)", time: "40 min", mean: 50.3, highlight: true },
        { id: "gw", name: "Gaussian Wrapping", time: "27 min", mean: 53.0 },
        { id: "pgsr", name: "PGSR", time: "45 min", mean: 53.0 },
        { id: "neus", name: "NeuS", time: "6 h", mean: 22.6 }
      ],
      scenes: [
        { name: "Barn", scores: { ours: 42.5, gw: 67.0, pgsr: 65.0, neus: 13.3 } },
        { name: "Caterpillar", scores: { ours: 44.7, gw: 50.0, pgsr: 50.0, neus: 23.2 } },
        { name: "Courthouse", scores: { ours: 22.3, gw: 18.0, pgsr: 18.0, neus: 9.13 } },
        { name: "Ignatius", scores: { ours: 86.8, gw: 78.0, pgsr: 82.0, neus: 50.6 } },
        { name: "Meetingroom", scores: { ours: 45.0, gw: 41.0, pgsr: 35.0, neus: 2.54 } },
        { name: "Truck", scores: { ours: 60.8, gw: 63.0, pgsr: 66.0, neus: 36.6 } }
      ]
    }
  }
};
