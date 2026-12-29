export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (path: string) => `${basePath}${path.startsWith("/") ? path : `/${path}`}`;

export const person = {
  name: "Sai Vishwa Babu",
  initials: "SVB",
  title: "AI Engineer · Machine Learning Researcher",
  location: "Saarbrücken, Germany",
  email: "saivishwababu@gmail.com",
  github: "https://github.com/saivishwababu",
  linkedin: "https://linkedin.com/in/saivishwababu/",
  cv: "/Sai_Vishwa_Babu_CV.pdf",
};

export type Project = {
  id: string; title: string; kind: string; category: "Research" | "AI systems" | "Computer vision" | "Engineering";
  summary: string; problem: string; approach: string; implementation?: string; stack: string[]; href: string;
  result?: string; limitations?: string; metric?: string; metricLabel?: string; metrics?: { label: string; value: string }[];
  demo?: string; demoLabel?: string; visual: "rag" | "agents" | "entropy" | "vision" | "copilot" | "privacy" | "ocr" | "leaf" | "fraud" | "sentiment" | "driver";
};

export const featuredProjects: Project[] = [
  {
    id: "rag-handbooks", title: "RAG Assistant for University Module Handbooks", kind: "LOCAL RAG SYSTEM", category: "AI systems",
    summary: "A fully local RAG assistant that answers questions about Saarland University module handbooks using hybrid retrieval and page-level citations.",
    problem: "Course details are spread across multiple long PDFs. Students need answers they can trace to the handbook page.",
    approach: "Combines dense semantic search and sparse BM25 retrieval, merges the ranked results with Reciprocal Rank Fusion, then generates an answer from the retrieved passages.",
    implementation: "Python ingestion and page-aware chunking; ChromaDB vector storage; local Ollama inference; citations validated against retrieved sources.",
    result: "Indexes six handbooks totaling 343 pages. The repository contains 32 test functions. The current README still shows a legacy one-handbook, 456-chunk snapshot, so no chunk count is displayed.",
    stack: ["Python", "Sentence-Transformers", "BM25", "ChromaDB", "RRF", "Ollama", "pytest"], href: "https://github.com/saivishwababu/RAG-Module-Handbook-Assistant", metric: "6 handbooks · 343 pages", metricLabel: "indexed source documents", visual: "rag",
  },
  {
    id: "laundered-caveats", title: "Laundered Caveats", kind: "AI × EPISTEMICS RESEARCH", category: "Research",
    summary: "An AI × epistemics study of how medical caveats and uncertainty carry across a multi-agent LLM pipeline.",
    problem: "Multi-step summaries can quietly shed the caveats that qualify evidence, especially when each stage compresses the previous one.",
    approach: "Compared a four-agent prose-only chain with a chain that passes a structured YAML uncertainty block, using 30 Cochrane claims and 50 human-validated caveats.",
    implementation: "Ran Claude Haiku, Sonnet and Opus through five conditions, producing 1,260 stage outputs. An LLM judge assessed caveat retention against the source evidence.",
    result: "Caveats missing from the final prose-only memo: 37%. Missing from both prose and structured block: 4.7% (reported as 4–5%).",
    limitations: "One run per claim, condition and model; no repeated seeds. LLM-judged experimental research, not a clinically validated system.",
    stack: ["Python", "Claude Haiku / Sonnet / Opus", "LLM agents", "YAML", "LLM-as-judge", "Statistics"], href: "https://github.com/saivishwababu/Laundered-Caveats", metric: "37% → 4–5%", metricLabel: "caveats lost · prose-only vs block", visual: "agents",
  },
  {
    id: "entropy-llms", title: "Entropy in Large Language Models", kind: "REPRODUCTION & METHODOLOGICAL AUDIT", category: "Research",
    summary: "A reproduction and statistical audit examining how sampling temperature affects character-level LLM entropy.",
    problem: "Reported entropy patterns can be sensitive to corpus size, sampling, and fitting assumptions; reproducing them requires a careful validation path.",
    approach: "Generated about 10.6 million characters with Qwen2.5-1.5B-Instruct at five temperatures, measured conditional entropy for context lengths 1–6, and used 10,000 bootstrap resamples to test the temperature trend.",
    implementation: "Built a staged data and validation pipeline on HPC. Compared full-corpus entropy curves, chunk robustness and several asymptotic curve-fitting assumptions.",
    result: "Entropy at context length 6 increased 21.5% between temperatures 0.3 and 1.5. All 68 repository validation checks pass.",
    limitations: "The asymptotic parameter could not be reliably identified from the available finite-context range. Chunk resampling does not measure run-to-run generation variability.",
    stack: ["Python", "Qwen2.5-1.5B", "HPC", "Bootstrap analysis", "Curve fitting"], href: "https://github.com/saivishwababu/Entropy-in-LLM-Implementation-and-Extension", metric: "68 / 68", metricLabel: "validation checks passed", visual: "entropy",
  },
  {
    id: "dermnet", title: "DermNet Representation Analysis", kind: "COMPUTER VISION RESEARCH", category: "Computer vision",
    summary: "Compares pretrained vision models to study how dermatology images are represented, clustered and retrieved without supervised clinical fine-tuning.",
    problem: "Embedding spaces can reveal visual neighbourhoods, but their apparent structure needs careful evaluation before clinical interpretations are made.",
    approach: "Extracted features from DINOv2, CLIP and ResNet50, then compared their embedding spaces with PCA, UMAP, HDBSCAN clustering and nearest-neighbour retrieval.",
    implementation: "Analyzed 18,302 images across 23 disease classes and built a Next.js dashboard for UMAP projections, retrieval examples and model comparisons.",
    result: "Top-1 retrieval on 230 queries: DINOv2 63.9%, CLIP 63.5%, ResNet50 53.9%.",
    limitations: "Clustering agreement was low (best ARI 0.10), and images were not grouped by patient. This is a research analysis, not a diagnostic tool.",
    stack: ["PyTorch", "DINOv2", "CLIP", "ResNet50", "PCA", "UMAP", "HDBSCAN", "Next.js"], href: "https://github.com/saivishwababu/DermNet-Representation-Analysis", demo: "https://saivishwababu.github.io/DermNet-Representation-Analysis/", metricLabel: "top-1 retrieval · DINOv2 / CLIP / ResNet50", metrics: [{ label: "DINOv2", value: "63.9%" }, { label: "CLIP", value: "63.5%" }, { label: "ResNet50", value: "53.9%" }], visual: "vision",
  },
  {
    id: "copilot", title: "Job Application Copilot", kind: "LLM APPLICATION", category: "AI systems",
    summary: "An LLM-powered job application workspace for CV matching, resume tailoring, cover letters, interview preparation and application tracking.",
    problem: "Adapting an application to every role takes time and makes it easy to lose track of decisions and follow-up.",
    approach: "Compares a CV with job requirements, retrieves relevant CV excerpts, and generates structured, CV-grounded application materials.",
    implementation: "Built with Streamlit, LangChain, ChromaDB, MiniLM embeddings and Pydantic. Includes resume bullets, cover letters, interview prep, a SQLite tracker and session-isolated data. Uses the Groq API.",
    result: "One workspace covers role-fit analysis, tailored application materials and application tracking.",
    limitations: "The CV's live Streamlit URL currently redirects to a sign-in page, so public access could not be confirmed. The app also requires a Groq API key.",
    stack: ["Python", "Streamlit", "LangChain", "Groq API", "ChromaDB", "Sentence-Transformers", "Pydantic", "SQLite"], href: "https://github.com/saivishwababu/Job-Application-Copilot", demo: "https://job-application-copilot01.streamlit.app/", demoLabel: "Open app · sign-in", visual: "copilot",
  },
];

export const moreProjects: Project[] = [
  { id: "lira", title: "Membership Inference Attack using LiRA", kind: "PRIVACY RESEARCH", category: "Research", summary: "Tests whether model outputs reveal if an example was in the training data.", problem: "Membership inference probes a model's exposure to training data.", approach: "Uses the LiRA framework to compare model behavior on member and non-member examples.", stack: ["PyTorch", "NumPy", "SciPy"], href: "https://github.com/saivishwababu/MEMBERSHIP-INFERENCE-ATTACK-USING-LIRA-FRAMEWORK", visual: "privacy" },
  { id: "handwriting", title: "Handwritten Text Recognition", kind: "DOCUMENT VISION", category: "Computer vision", summary: "A deep-learning pipeline for handwritten text recognition with sequence decoding.", problem: "Handwriting varies widely in shape, spacing and image quality.", approach: "Combines image processing and neural recognition with Beam Search decoding.", stack: ["Python", "TensorFlow", "Keras", "OpenCV"], href: "https://github.com/saivishwababu/OCR-for-Handwritten-Documents-with-Beam-Search-Decoding", visual: "ocr" },
  { id: "plant-leaves", title: "Plant Leaf Disease Detection", kind: "TRANSFER LEARNING", category: "Computer vision", summary: "Classifies plant leaf images with a pretrained convolutional network.", problem: "Visual disease symptoms can vary across classes and images.", approach: "Uses pretrained CNN transfer learning with augmentation and a OneCycleLR training schedule.", stack: ["Python", "PyTorch", "ResNet", "OneCycleLR"], href: "https://github.com/saivishwababu/Plant-Leaf-Disease-Detection-using-ResNet-Transfer-Learning", visual: "leaf" },
  { id: "fraud", title: "Fraud Transaction Detection", kind: "TABULAR ML", category: "Engineering", summary: "A transaction-classification project using engineered features and gradient boosting.", problem: "Flagging suspicious transactions is a highly imbalanced classification problem.", approach: "Applies preprocessing, feature engineering and an XGBoost evaluation workflow.", stack: ["Python", "XGBoost", "Pandas", "Scikit-learn"], href: "https://github.com/saivishwababu/Fraud-Transaction-Detection-Model", visual: "fraud" },
  { id: "airline", title: "Airline Twitter Sentiment Analysis", kind: "NLP APPLICATION", category: "Engineering", summary: "Classifies sentiment in airline-related tweets with a small web interface.", problem: "Social feedback is fast-moving and difficult to review one post at a time.", approach: "Uses TF-IDF features with machine-learning classification and a Flask interface.", stack: ["Python", "TF-IDF", "Flask", "NLP"], href: "https://github.com/saivishwababu/Airline_TwitterSentimentAnalysis", visual: "sentiment" },
  { id: "drowsiness", title: "Driver Drowsiness Detection", kind: "REAL-TIME VISION", category: "Computer vision", summary: "Estimates sustained eye closure using facial landmarks and the Eye Aspect Ratio.", problem: "A prolonged eye closure is different from an ordinary blink and needs temporal context.", approach: "Tracks eye landmarks with MediaPipe Face Mesh and evaluates the eye aspect ratio over time.", stack: ["Python", "MediaPipe", "OpenCV", "Face Mesh"], href: "https://github.com/saivishwababu/Driver-Drowsiness-detection-using-Mediapipe", visual: "driver" },
];

export const skills = [
  { title: "Programming languages", index: "01", items: ["Python", "SQL", "Java", "C++"] },
  { title: "Machine learning & deep learning", index: "02", items: ["PyTorch", "TensorFlow", "Scikit-learn", "NumPy", "Pandas", "Training & evaluation", "Clustering", "PCA", "UMAP"] },
  { title: "Generative AI & LLM engineering", index: "03", items: ["RAG", "Semantic search", "BM25", "Embeddings", "LLM evaluation", "LangChain", "Pydantic AI", "Hugging Face", "Sentence-Transformers", "Ollama"] },
  { title: "Computer vision", index: "04", items: ["DINOv2", "CLIP", "ResNet50"] },
  { title: "Backend & APIs", index: "05", items: ["FastAPI", "Flask", "Django", "REST APIs", "Streamlit"] },
  { title: "Databases & data engineering", index: "06", items: ["ChromaDB", "SQLite", "SQL"] },
  { title: "Tools & infrastructure", index: "07", items: ["Git", "GitHub", "GitLab", "Docker", "Linux", "AWS · basic"] },
];

export const experience = [
  { role: "Machine Learning Intern", org: "Crescent Infotech", place: "India", date: "Aug — Oct 2024", text: ["Developed Python preprocessing and automation pipelines for machine-learning workflows.", "Implemented supervised and unsupervised algorithms, compared model performance and tuned hyperparameters."] },
  { role: "Python Tutor", org: "Bannari Amman Institute of Technology", place: "India", date: "Mar — Apr 2024", text: ["Taught Python fundamentals, data structures, control flow and object-oriented programming.", "Coached students in programming and problem-solving."] },
  { role: "Machine Learning Workshop Instructor", org: "Bannari Amman Institute of Technology", place: "India", date: "Oct 2023", text: ["Led a hands-on ML workshop for 400+ students from multiple colleges, covering data preparation, training and evaluation in Python."] },
];

export const education = [
  { degree: "M.Sc. Data Science and Artificial Intelligence", org: "Saarland University", place: "Germany", date: "2025 — present", note: "Completed: Elements of Machine Learning · Machine Learning for Language Processing · Trustworthy Machine Learning · Statistics with R · Human-Computer Interaction. Ongoing: Neural Networks: Theory and Implementation · Artificial Intelligence · Database Systems." },
  { degree: "B.Tech. Artificial Intelligence and Data Science", org: "Bannari Amman Institute of Technology", place: "India", date: "2021 — 2025", note: "" },
];

export const certifications = ["NPTEL · Python for Data Science", "NPTEL · Data Structures & Algorithms Using Java", "Udemy · Python for Data Science and Machine Learning", "Scaler Academy · SQL"];
