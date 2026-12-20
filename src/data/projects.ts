import mouseCover from "@/assets/DD.png";
import infraCover from "@/assets/infra_sight.png";
import healthCover from "@/assets/healthcare_portal.png";
import plateCover from "@/assets/number_plate.png";
import uavCover from "@/assets/uav_simulation.png";
import spectrafuseCover from "@/assets/spectrafuse.png";
import resqnowCover from "@/assets/resqnow-cover.jpg";
import resqnowPortal from "@/assets/resqnow-portal.jpg";
import disputeguardCover from "@/assets/disputeguard-cover.jpg";

export interface Project {
  title: string;
  summary: string;
  image: string;
  gallery?: string[];
  problem: string;
  architecture: string;
  architectureImage?: string | string[];
  architecturePipeline: string[];
  decisions: string[];
  technologies: string[];
  failureModes: string[];
  results: string[];
  resultsImages?: string[];
  metrics?: { label: string; value: string }[];
  github?: string;
  demo?: string;
  video?: string;
}

export interface ProjectCategory {
  id: string;
  label: string;
  tagline: string;
  icon: string;
  projects: Project[];
}

export const projectCategories: ProjectCategory[] = [
  {
    id: "flagship",
    label: "Flagship Projects",
    tagline: "Systems-level engineering, simulation, and image fusion",
    icon: "",
    projects: [
      {
        title: "Autonomous UAV SIL Simulation",
        summary: "3D Software-in-the-Loop UAV guidance simulation with Weighted A* and RRT*",
        image: uavCover,
        problem: "Testing UAV flight logic and obstacle avoidance systems directly on hardware is costly, slow, and dangerous. The goal was to build a 3D Software-in-the-Loop (SIL) simulation that tests UAV guidance algorithms under strict hardware and communication constraints.",
        architecture: "A dual-process simulation architecture. An emulated avionics CPU runs 3D path planners and streams real-time telemetry over a custom TCP/IP socket link to a Ground Control Station (GCS) UI.",
        architecturePipeline: [
          "Guidance - Design a 3D Software-in-the-Loop (SIL) UAV simulation with Sense-and-Avoid (SAA) capabilities",
          "Optimization - Integrate Weighted A* and RRT* path planners for real-time trajectory calculation",
          "Communication - Open a dual-process TCP/IP socket link to stream telemetry from emulated CPU to GCS",
          "Profiling - Evaluate algorithm performance and hardware load using psutil under CPU stress constraints"
        ],
        decisions: [
          "Developed Weighted A* and RRT* trajectory planners from scratch, achieving planning latencies below 80ms for immediate obstacle correction.",
          "Used Python dual-process architecture with socket networking to strictly decouple flight simulation math from telemetry display logic.",
          "Employed psutil profiling tools to enforce strict Size, Weight, and Power (SWaP) constraints, verifying suitability for edge flight computers."
        ],
        technologies: ["Python", "Socket Programming", "Docker", "Avionics", "Weighted A*", "RRT*", "psutil"],
        failureModes: [
          "High network packet loss over sockets causing GCS desync (addressed by implementing UDP heartbeat checks and sliding-window sync buffers)",
          "Path calculation timeouts in high-density obstacle maps (mitigated by setting 80ms calculation timeouts and falling back to a simplified gradient avoidance vector)"
        ],
        results: [
          "Achieved path calculation latencies under 80ms for complex dynamic environments",
          "Demonstrated stable dual-process telemetry streaming over virtual TCP networks",
          "Verified flight computer SWaP compliance through comprehensive CPU and memory stress profiles"
        ],
        github: "https://github.com/Nitish-vattikuti/autonomous-uav-guidance",
        demo: "https://autonomous-uav-guidance.onrender.com/"
      },
      {
        title: "SpectraFuse",
        summary: "High-performance aerial multi-spectral image fusion and object detection platform",
        image: spectrafuseCover,
        problem: "Aerial surveillance under DRDO CABS specifications requires merging disjointed image feeds (Visible, Near-Infrared, Thermal Infrared) into a single high-fidelity composite feed. Performing this image fusion and running object detection in real-time requires local processing to avoid network latency and keep data isolated.",
        architecture: "A client-side image processing and detection pipeline. Feeds are aligned, fused via DWT/PCA, and sent to TensorFlow.js (COCO-SSD) for target tracking with local performance diagnostics.",
        architecturePipeline: [
          "Ingestion - Import and align multi-spectral image channels (Visible, NIR, and TIR)",
          "Transformation - Implement pixel-level math transforms (DWT, PCA, and IHS) to merge channels",
          "Detection - Load local browser-based TensorFlow.js (COCO-SSD) model to isolate tactical objects",
          "Evaluation - Compute real-time image quality evaluation metrics (PSNR, SSIM) to evaluate fusion fidelity"
        ],
        decisions: [
          "Built a 100% browser-based pipeline to ensure complete data isolation for sensitive military/surveillance assets, eliminating server-side leakage risk.",
          "Implemented Discrete Wavelet Transform (DWT) and Principal Component Analysis (PCA) directly in JavaScript for fast pixel-level fusion.",
          "Integrated local TensorFlow.js models to run object detection directly on client GPUs, preserving latency and bandwidth."
        ],
        technologies: ["TensorFlow.js", "COCO-SSD", "HTML5 Canvas API", "Zustand", "PCA", "DWT", "IHS", "PSNR/SSIM"],
        failureModes: [
          "Channel alignment drift caused by camera movement offsets (addressed by applying scale-rotation-translation matrices on HTML5 Canvas)",
          "High GPU utilization on lower-end devices during model inference (mitigated by setting dynamic frame-skipping rates for object detection)"
        ],
        results: [
          "Successful local fusion of Visible, NIR, and TIR feeds with zero server-side latency",
          "Real-time object detection running locally in-browser on multi-spectral composite feeds",
          "Instant calculation of quality metrics (PSNR, SSIM) confirming mathematical fidelity"
        ],
        github: "https://github.com/Nitish-vattikuti/Spectrafuse",
        demo: "https://spectrafuse.netlify.app/"
      },
      {
        title: "AI Virtual Mouse",
        summary: "Contactless hand gesture control system using OpenCV and MediaPipe",
        image: mouseCover,
        problem: "Traditional mouse interfaces require physical contact and flat surfaces, which can be limiting or inaccessible for certain users or in presentation environments. The goal was to build a contactless mouse interface using hand gestures captured by standard webcams, translating fingers and gestures into actions in real-time.",
        architecture: "A local computer vision pipeline that captures webcam video frames, identifies hand landmarks, filters coordinate jitter, and maps gestures to OS-level mouse movements and click inputs.",
        architecturePipeline: [
          "Ingestion - Stream live video frames from webcam using OpenCV",
          "Detection - Identify 21 hand landmarks using MediaPipe Hand Landmarker",
          "Smoothing - Filter out high-frequency coordinate jitter using moving average filters",
          "Gesture Parsing - Compute spatial distances between index and middle finger tips to detect click intents",
          "OS Execution - Map actions to native cursor movements and mouse clicks via PyAutoGUI"
        ],
        decisions: [
          "Selected MediaPipe Hand Landmarker over custom CNN training to leverage high-accuracy, pre-trained hand tracking on low-spec CPUs without GPU requirements.",
          "Implemented a running average coordinate smoothing buffer to prevent shaky mouse cursors caused by subtle hand tremors or lighting changes.",
          "Mapped index-tip positioning for motion tracking, and index-middle finger gap thresholding for clicks to make the interface intuitive."
        ],
        technologies: ["Python", "OpenCV", "MediaPipe", "PyAutoGUI", "NumPy"],
        failureModes: [
          "Poor lighting environments cause landmark detection failures (addressed by raising frame brightness programmatically)",
          "Multiple hands entering the camera frame cause cursor jumping (mitigated by tracking only the primary hand with the highest detection confidence)"
        ],
        results: [
          "Accurate, low-latency cursor tracking with precise sub-pixel coordinates",
          "Intuitive gestures for left-click, right-click, and drag-and-drop operations",
          "Completely local execution with zero network footprint or external cloud dependency"
        ],
        github: "https://github.com/Nitish-vattikuti/Virtual-Mouse"
      }
    ]
  },
  {
    id: "research",
    label: "Web & Machine Learning Applications",
    tagline: "Responsive web products and computer vision projects",
    icon: "",
    projects: [
      {
        title: "InfraSight",
        summary: "AI-powered IT anomaly and failure prediction platform using real-time system metrics",
        image: infraCover,
        problem: "IT outages can cost organizations millions of dollars. Traditional monitoring systems rely on static threshold alerts that only trigger *after* a failure has occurred. The goal of InfraSight is to predict failures by identifying behavioral anomalies in system metrics beforehand.",
        architecture: "An end-to-end telemetry ingestion and prediction platform that monitors CPU, memory, disk, and network stats, running Autoencoder models to flag deviations from normal operational baselines.",
        architecturePipeline: [
          "Metric Collection - Ingest real-time server metrics from host agents",
          "Data Scaling - Normalize and scale metrics in rolling time-windows",
          "Anomaly Evaluation - Pass metrics through reconstruction-based neural network models",
          "Score Aggregation - Compute reconstruction error as an anomaly probability score",
          "Alert Dispatching - Trigger immediate notifications to operations teams when scores cross safety thresholds"
        ],
        decisions: [
          "Used reconstruction-based Autoencoders rather than classification models because failure data is sparse and normal behavior is easier to model.",
          "Implemented rolling-window metrics aggregation to capture temporal trends and patterns, reducing false positives from momentary load spikes.",
          "Integrated direct notification handlers to send immediate telemetry snapshots to slack/email."
        ],
        technologies: ["Python", "Scikit-Learn", "FastAPI", "InfluxDB", "Pandas", "NumPy"],
        failureModes: [
          "High false alarm rate during scheduled system maintenance/backups (mitigated by adding time-based exclusion schedules)",
          "Model accuracy drift over time as applications evolve (mitigated by setting up scheduled monthly model retraining runs)"
        ],
        results: [
          "Successfully identifies critical system anomalies up to 30 minutes before actual outages occur",
          "Reduces operator alert fatigue by grouping multiple related anomalies into single incident reports",
          "Provides interactive dashboards detailing metric-level contributions to anomaly scores"
        ],
        github: "https://github.com/Nitish-vattikuti/InfraSight"
      },
      {
        title: "Smart Healthcare Portal",
        summary: "Browser-based medical assistant guiding patients from symptom logging to provider mapping",
        image: healthCover,
        problem: "Access to medical advice is often delayed, expensive, or confusing for patients experiencing early symptoms. The challenge was to create a web-based, accessible system that helps patients log symptoms, get preliminary guidance, find local providers, and maintain wellness guidelines.",
        architecture: "A responsive, client-first web portal with symptom analysis engines, doctor finder interfaces, and clean, intuitive dashboard structures.",
        architecturePipeline: [
          "Input Capture - Collect symptoms, severity, and duration from patient",
          "Symptom Analysis - Filter and match symptoms against medical databases",
          "Risk Scoping - Evaluate urgent flags and trigger immediate warning screens",
          "Recommendation - Show potential care routes, home care tips, and doctor categories",
          "Provider Finder - Fetch matching local clinics/doctors using geolocation and specialty filters"
        ],
        decisions: [
          "Built a client-side symptom guide to ensure absolute patient data privacy and zero server footprint for basic queries.",
          "Implemented rigid warning redirects for critical symptoms to prevent misdiagnosis of life-threatening emergencies.",
          "Optimized layout for mobile viewports since patients in distress are highly likely to search from mobile devices."
        ],
        technologies: ["HTML5", "CSS3", "Javascript (ES6)", "Bootstrap", "Leaflet.js"],
        failureModes: [
          "User inputting ambiguous symptoms that map to dozens of potential diseases (addressed with interactive clarification questions)",
          "Emergency redirection failures when browser location is disabled (mitigated by using manual location fallback options)"
        ],
        results: [
          "Deployed as a responsive, fast-loading portal used by real test groups",
          "Clear visual indicators for emergency vs non-emergency symptom pathways",
          "High patient satisfaction score on user experience and accessibility audits"
        ],
        demo: "https://smarthealthcare-1896.netlify.app/"
      },
      {
        title: "Number Plate Detection",
        summary: "Automated license plate logging system using CCTV feeds and CNN models",
        image: plateCover,
        problem: "Manual logging of vehicle license plates in security gates or parking areas is slow and error-prone. The goal was to build a system that detects vehicle license plates in real-time video feeds and extracts the characters automatically.",
        architecture: "A two-stage deep learning pipeline: first locating the region of interest (license plate) in a video frame, and second segmenting and predicting the characters using a CNN classifier.",
        architecturePipeline: [
          "Ingestion - Stream CCTV video frames into the processing node",
          "Object Detection - Localize the license plate bounding box using OpenCV contours/YOLO",
          "Image Processing - Crop, convert to grayscale, and apply thresholding to isolate characters",
          "Character Segmentation - Extract individual character regions",
          "Recognition - Predict alphanumeric values using a trained CNN model",
          "Database Logging - Save license plate number and timestamp to local database"
        ],
        decisions: [
          "Used a two-stage detection-then-classification approach to make character training more robust against angled plates.",
          "Applied adaptive thresholding to handle varying lighting conditions and shadows on the plate surface.",
          "Integrated SQLite logging to maintain a lightweight, zero-configuration audit trail of all vehicles passing the camera."
        ],
        technologies: ["Python", "TensorFlow", "Keras", "OpenCV", "SQLite", "NumPy"],
        failureModes: [
          "Low character recognition accuracy on highly dirty or damaged license plates (mitigated by returning a confidence score and flag)",
          "Slow processing speeds on low-end edge hardware (mitigated by optimizing input resolution and reducing model parameters)"
        ],
        results: [
          "Achieved high localization rate and character accuracy on test video sets",
          "Provides an automated log showing timestamps, plate text, and image reference",
          "Compact model size suitable for deployment on edge systems like Raspberry Pi"
        ],
        github: "https://github.com/Nitish-vattikuti/Number-Plate-Detection-System"
      }
    ]
  },
  {
    id: "servicenow",
    label: "ServiceNow Applications",
    tagline: "Scoped enterprise workflows, automation, and AI governance",
    icon: "",
    projects: [
      {
        title: "ResQNow",
        summary: "Unified ServiceNow-powered community disaster response & relief portal turning fragmented SOS requests into triaged, deduplicated incidents",
        image: resqnowCover,
        gallery: [resqnowCover, resqnowPortal],
        problem: "During cyclones, floods, and earthquakes, emergency requests arrive across disconnected phone calls, messaging apps, paper logs, and spreadsheets. Coordinators lose critical time sorting unverified calls without GPS data, warehouses dispatch supplies without real-time shelter visibility, and spontaneous volunteers mobilize without skill verification or structured tasking.",
        architecture: "A custom ServiceNow scoped application (x_cdrr) built across 5 relational tables (emergency_request, volunteer, shelter, supply_allocation, and response_task) managing the full disaster lifecycle from citizen intake to commander dispatch and shelter load-balancing.",
        architecturePipeline: [
          "Citizen SOS Intake - Capture structured emergency requests via Service Portal / Record Producers under x_cdrr.public create-only ACLs",
          "Automated Triage & P1–P4 Scoring - Run before insert/update Business Rules computing composite risk scores from urgency, medical risk, vulnerability, and environmental exposure",
          "Geospatial Deduplication - Execute Haversine-based Script Include comparing incoming coordinates against active incidents within a 200m / 2-hour window",
          "Workflow & Load-Balancing - Trigger asynchronous Flow Designer subflows for 15-minute P1 SLA escalations, capability-based volunteer matching, and 90% shelter capacity auto-rerouting",
          "Commander Workspace - Surface live situational metrics, supply allocations, and dispatch queues inside UI Builder & Platform Analytics"
        ],
        decisions: [
          "Implemented Haversine geospatial deduplication inside a reusable Script Include to catch duplicate SOS calls within 200m and 2 hours before multiple response teams are dispatched.",
          "Enforced strict role-based ACL separation across x_cdrr.public (create-only intake), x_cdrr.volunteer (assigned tasks only, shielding citizen PII), and x_cdrr.coordinator (full dispatch).",
          "Built threshold-triggered shelter occupancy flows that automatically reroute incoming transport once a shelter crosses 90% capacity."
        ],
        technologies: [
          "ServiceNow",
          "App Engine Studio",
          "Flow Designer",
          "Script Includes",
          "Business Rules",
          "UI Builder",
          "Service Portal",
          "Platform Analytics",
          "ACLs",
          "JavaScript"
        ],
        failureModes: [
          "Duplicate SOS floods from the same disaster cluster overwhelming dispatchers (mitigated by 200m / 2-hour Haversine deduplication checks before task creation)",
          "Citizen PII exposure to unvetted spontaneous volunteers (mitigated by scoped x_cdrr.volunteer ACLs restricting visibility strictly to assigned response_task records)",
          "Surprise shelter overfills during rapid evacuations (mitigated by automated 90% occupancy threshold rerouting in Flow Designer)"
        ],
        metrics: [
          { label: "P1 Dispatch Target", value: "< 20 min" },
          { label: "Volunteer Match", value: "> 90%" },
          { label: "Duplicate Redundancy", value: "< 5%" },
          { label: "Shelter Reroute Cap", value: "90%" }
        ],
        results: [
          "Critical (P1) Dispatch Time: Designed to cut dispatch time from 180–300 minutes to under 20 minutes",
          "Volunteer Matching Accuracy: Projected above 90% (up from <30% manual verbal allocation)",
          "Duplicate Dispatch Redundancy: Projected below 5% (down from 25%–40% wasted runs)",
          "Shelter Overcapacity: Eliminates surprise overfills via automated 90% threshold rerouting"
        ],
        video: "https://drive.google.com/file/d/1foAmfbknDrrVKVMIIiq9WIDa-LifqMeh/view?usp=sharing"
      },
      {
        title: "DisputeGuard",
        summary: "Unified ServiceNow banking workflow platform for card dispute intake, explainable policy deadlines, privacy-masked AI summarization, and chargeback preparation",
        image: disputeguardCover,
        problem: "Banks receive card disputes—such as unrecognized payments, duplicate charges, missing refunds, and goods not received—across branches, call centers, email, and digital apps. Evidence ends up scattered across disconnected systems, timelines are strictly regulated, and agents spend hours piecing together history while managing sensitive cardholder data.",
        architecture: "A scoped ServiceNow orchestration and case-management layer built on Tables, Business Rules, Flow Designer, Approvals, and Now Assist—connecting cardholders, dispute agents, supervisors, compliance, and finance teams with a mandatory PII-masking gate before AI summarization.",
        architecturePipeline: [
          "Dispute Intake & Evidence Checklist - Capture cases via Service Portal and enforce category-specific document readiness (transaction reference, statement, delivery date, receipt, merchant logs)",
          "Explainable Policy & Deadline Engine - Run deterministic rules tracking which policy applies, policy version, next action owner, regulatory dates, network deadlines, and internal SLAs",
          "Unified Deadline-Risk Queue - Rank cases in UI Builder Workspace by remaining deadline time, missing mandatory evidence, pending credit approvals, and dispute value",
          "Privacy Checkpoint Before AI - Gate summaries through Case Data → Permitted-Field Selection → PII Detection → Masking → Validation → Now Assist → Output Check → Agent Review",
          "Controlled Credit Approvals & Audit Trail - Enforce role-based ACLs, approval separation, duplicate-action protection, and immutable audit logging through chargeback packet prep"
        ],
        decisions: [
          "Built a deterministic, explainable policy layer rather than black-box routing so compliance teams can inspect exact policy versions and keep regulatory, card-network, and internal SLAs distinct.",
          "Inserted a strict PII detection and masking checkpoint prior to Now Assist inference, producing source-linked summaries that explicitly separate customer claims from verified facts.",
          "Added duplicate-action guards and separation-of-duties ACLs across provisional credit approvals and finance escalations."
        ],
        technologies: [
          "ServiceNow",
          "Scoped Apps",
          "Flow Designer",
          "Now Assist",
          "Business Rules",
          "UI Builder",
          "Service Portal",
          "ACLs",
          "JavaScript",
          "JSON",
          "Postman",
          "Git"
        ],
        failureModes: [
          "Sensitive cardholder PII leaking into generative AI prompts (prevented by mandatory permitted-field selection, PII detection, and masking before Now Assist)",
          "Missed regulatory or card-network deadlines masked by simple case-age sorting (mitigated by a unified deadline-risk queue factoring remaining time and missing mandatory evidence)",
          "Duplicate provisional credits or unauthorized self-approvals (blocked via approval separation, role-based ACLs, and duplicate-action guards)"
        ],
        results: [
          "End-to-end orchestration connecting cardholders, agents, supervisors, compliance, and finance on one scoped data model",
          "Privacy-safe Now Assist case summarization with source-linked distinctions between customer claims and verified facts",
          "Full audit trail across policy evaluations, evidence readiness checks, provisional credit approvals, and chargeback packets"
        ],
        video: "https://drive.google.com/file/d/1LwNuyE8DCa0nJb2lKuvVSO3NTkKyfKQi/view?usp=sharing"
      }
    ]
  }
];