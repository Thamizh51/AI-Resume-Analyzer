import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.12,
      delayChildren: 0.15,
    },
  },
};

function HomePage() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleUpload(event) {
    event.preventDefault();

    if (!file) {
      alert("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);

      const response = await fetch("https://ai-resume-analyzer-0zbp.onrender.com/upload", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      navigate("/results", {
        state: {
          analysis: data.analysis,
        },
      });
    } catch (error) {
      console.error(error);
      alert("Upload failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-shell">
      <div className="background-glow glow-left" />
      <div className="background-glow glow-right" />

      <main className="content">
        <motion.section
          className="hero"
          initial="hidden"
          animate="show"
          variants={stagger}
        >
          <motion.p className="badge" variants={fadeUp}>
            Smart Hiring Assistant
          </motion.p>
          <motion.h1 variants={fadeUp}>AI Resume Analyzer</motion.h1>
          <motion.p className="hero-text" variants={fadeUp}>
            Upload a resume and get a detailed AI review with strengths,
            weaknesses, improvement suggestions, and an overall quality score.
            Designed for recruiters, HR teams, and job seekers.
          </motion.p>

          <motion.div className="hero-stats" variants={fadeUp}>
            <StatCard value="3-step flow" label="Upload, Analyze, Improve" />
            <StatCard value="Instant insights" label="Actionable recommendations" />
            <StatCard value="AI scoring" label="Clear quality benchmark" />
          </motion.div>
        </motion.section>

        <motion.section
          className="upload-section glass-card"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
        >
          <div>
            <h2>Analyze Your Resume</h2>
            <p>
              Upload your latest resume to receive personalized AI feedback and
              improve your chances of landing interviews.
            </p>
          </div>

          <form onSubmit={handleUpload} className="upload-form">
            <label className="file-label" htmlFor="resume-file">
              <span>{file ? file.name : "Choose resume file (PDF/DOCX)"}</span>
              <input
                id="resume-file"
                type="file"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
              />
            </label>

            <button className="primary-btn" type="submit" disabled={loading}>
              {loading ? "Analyzing Resume..." : "Upload & Analyze"}
            </button>
          </form>
        </motion.section>

        <section className="feature-grid">
          <FeatureCard
            title="What This App Does"
            text="Converts resume content into structured insights so you can quickly understand profile quality."
          />
          <FeatureCard
            title="Why It Helps"
            text="Highlights impact gaps and optimization opportunities across experience, skills, and clarity."
          />
          <FeatureCard
            title="Who Should Use It"
            text="Ideal for students, professionals, coaches, recruiters, and hiring managers."
          />
        </section>

        <Footer />
      </main>
    </div>
  );
}

function ResultsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const analysis = location.state?.analysis;
  const score = Number(analysis?.score || 0);

  if (!analysis) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="page-shell">
      <div className="background-glow glow-left" />
      <div className="background-glow glow-right" />

      <main className="content">
        <motion.section
          className="results-header"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <button
            type="button"
            className="secondary-btn"
            onClick={() => navigate("/")}
          >
            Analyze Another Resume
          </button>
          <h2>Your Resume Report</h2>
          <p>Here is your full AI-generated analysis and quality breakdown.</p>
        </motion.section>

        <motion.section
          className="results-section"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
        >
          {analysis.raw ? (
            <div className="glass-card result-card">
              <h3>AI Analysis Output</h3>
              <p>{analysis.raw}</p>
            </div>
          ) : (
            <>
              <div className="glass-card score-card">
                <h3>Resume Score</h3>
                <motion.div
                  className="score-circle"
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 140, damping: 13 }}
                >
                  {score}
                  <span>/100</span>
                </motion.div>
              </div>

              <motion.div
                className="analysis-grid"
                initial="hidden"
                animate="show"
                variants={stagger}
              >
                <AnalysisCard
                  title="Strengths"
                  items={analysis.strengths}
                  tone="strength"
                />
                <AnalysisCard
                  title="Weaknesses"
                  items={analysis.weaknesses}
                  tone="warning"
                />
                <AnalysisCard
                  title="Suggestions"
                  items={analysis.suggestions}
                  tone="info"
                />
              </motion.div>
            </>
          )}
        </motion.section>

        <Footer />
      </main>
    </div>
  );
}

function StatCard({ value, label }) {
  return (
    <div className="stat-card">
      <strong>{value}</strong>
      <p>{label}</p>
    </div>
  );
}

function FeatureCard({ title, text }) {
  return (
    <motion.article
      className="glass-card feature-card"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.4 }}
    >
      <h3>{title}</h3>
      <p>{text}</p>
    </motion.article>
  );
}

function AnalysisCard({ title, items, tone }) {
  return (
    <motion.article className={`glass-card result-card ${tone}`} variants={fadeUp}>
      <h3>{title}</h3>
      <ul>
        {(items || []).map((item, index) => (
          <li key={index}>{item}</li>
        ))}
      </ul>
    </motion.article>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <p>AI Resume Analyzer</p>
      <span>Designed to help you build stronger resumes with AI insights.</span>
    </footer>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/results" element={<ResultsPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
