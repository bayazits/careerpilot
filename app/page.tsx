"use client";

import { useState } from "react";
import CoverLetterBuilder from "./components/CoverLetterBuilder";

type ParseResult = {
  cv: {
    fileName: string;
    characterCount: number;
  };
  jobDescription: {
    characterCount: number;
  };
  analysis: {
    matchScore: number;
    matchSummary: string;
    requirements: Array<{
      requirement: string;
      importance: "required" | "preferred";
      status: "strong" | "partial" | "gap";
      evidence: string;
      recommendation: string;
    }>;
    rewrittenProfile: string;
    experienceRewrites: Array<{
      role: string;
      company: string;
      feedback: string;
      bulletRewrites: Array<{
        original: string;
        rewritten: string;
        rationale: string;
        targetRequirements: string[];
      }>;
    }>;
    rewrittenSkills: {
      text: string;
      rationale: string;
    };
  };
};


export default function Home() {
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [jobDescription, setJobDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ParseResult | null>(null);
  const [error, setError] = useState("");

  const handleFileChange = (file?: File) => {
    if (!file) return;

    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!validTypes.includes(file.type)) {
      alert("Please upload a PDF or DOCX file.");
      return;
    }

    setCvFile(file);
  };

  const handleAnalyze = async () => {
  if (!cvFile || !jobDescription.trim()) return;

  setLoading(true);
  setError("");
  setResult(null);

  try {
    const formData = new FormData();

    formData.append("cv", cvFile);
    formData.append("jobDescription", jobDescription);

    const response = await fetch("/api", {
      method: "POST",
      body: formData,
    });

    const contentType = response.headers.get("content-type");

    if (!contentType?.includes("application/json")) {
      throw new Error(
        `Server returned an invalid response (${response.status}). Please try again.`
      );
    }

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Processing failed.");
    }

    setResult(data);

  } catch (err) {
    setError(
      err instanceof Error ? err.message : "Something went wrong."
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-indigo-600">
              CareerPilot
            </h1>
            <p className="text-xs text-slate-500">
              AI-powered job application assistant
            </p>
          </div>

          <span className="rounded-full bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-600">
            MVP VERSION
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-6 py-16">
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex rounded-full bg-indigo-100 px-4 py-2 text-sm font-medium text-indigo-700">
            Your next career move starts here
          </div>

          <h2 className="text-4xl font-bold tracking-tight">
            Make your application <span className="text-indigo-600">stand out.</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-slate-500">
            Upload your CV and job description. Let AI analyze your profile
            and help you create a stronger job application.
          </p>
        </div>

        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

          {/* CV Upload */}

          <div>
            <div className="mb-3">
              <h3 className="font-semibold">01. Upload your CV</h3>
              <p className="mt-1 text-sm text-slate-500">
                Upload your existing resume in PDF or DOCX format.
              </p>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-10 transition hover:border-indigo-400 hover:bg-indigo-50">
              <span className="mb-3 text-3xl">📄</span>

              <span className="font-medium text-slate-700">
                {cvFile ? cvFile.name : "Click to upload your CV"}
              </span>

              <span className="mt-2 text-xs text-slate-400">
                PDF or DOCX (Max. 10 MB)
              </span>

              <input
                type="file"
                accept=".pdf,.docx"
                className="hidden"
                onChange={(e) => handleFileChange(e.target.files?.[0])}
              />
            </label>

            {cvFile && (
              <button
                onClick={() => setCvFile(null)}
                className="mt-2 text-xs text-red-500 hover:underline"
              >
                Remove file
              </button>
            )}
          </div>

          {/* Job Description */}

          <div>
            <div className="mb-3">
              <h3 className="font-semibold">02. Job description</h3>
              <p className="mt-1 text-sm text-slate-500">
                Paste the job advertisement you want to apply for.
              </p>
            </div>

            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the complete job description here..."
              rows={9}
              className="w-full resize-y rounded-xl border border-slate-300 bg-slate-50 p-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />

            <p className="mt-2 text-right text-xs text-slate-400">
              {jobDescription.length} characters
            </p>
          </div>

          {/* Analyze Button */}

          <button
            onClick={handleAnalyze}
            disabled={!cvFile || !jobDescription.trim()}
            className="w-full rounded-xl bg-indigo-600 py-4 font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {loading ? "Analyzing Application..." : "Analyze My Application →"}
          </button>
          {error && (
  <p className="mt-4 text-center text-sm text-red-600">
    {error}
  </p>
)}

    {result && (
      <div className="mt-6 space-y-6 border-t border-slate-200 pt-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-8 border-indigo-100 text-2xl font-bold text-indigo-700">
            {result.analysis.matchScore}%
          </div>
          <div>
            <p className="text-xs font-semibold uppercase text-indigo-600">
              Job match for {result.cv.fileName}
            </p>
            <h3 className="mt-1 text-xl font-bold">Your CV analysis</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {result.analysis.matchSummary}
            </p>
          </div>
        </div>

        <section>
          <h4 className="font-semibold">Job requirements</h4>
          <div className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
            {result.analysis.requirements.map((requirement, index) => (
              <article key={`${requirement.requirement}-${index}`} className="py-4">
                <div className="flex flex-wrap items-center gap-2">
                  <h5 className="text-sm font-semibold">{requirement.requirement}</h5>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs uppercase text-slate-500">
                    {requirement.importance}
                  </span>
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold uppercase ${
                      requirement.status === "strong"
                        ? "bg-emerald-50 text-emerald-700"
                        : requirement.status === "partial"
                          ? "bg-amber-50 text-amber-700"
                          : "bg-red-50 text-red-700"
                    }`}
                  >
                    {requirement.status}
                  </span>
                </div>
                {requirement.evidence && (
                  <p className="mt-2 text-sm text-slate-600">
                    {requirement.evidence}
                  </p>
                )}
                <p className="mt-2 text-sm leading-6 text-slate-800">
                  {requirement.recommendation}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section className="border-l-4 border-indigo-400 bg-indigo-50 p-5">
          <h4 className="font-semibold text-indigo-900">Rewritten profile</h4>
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-indigo-950">
            {result.analysis.rewrittenProfile}
          </p>
        </section>

        <section>
          <h4 className="font-semibold">Experience rewrites</h4>
          <div className="mt-3 divide-y divide-slate-200 border-y border-slate-200">
            {result.analysis.experienceRewrites.map((experience, index) => (
              <article key={`${experience.company}-${experience.role}-${index}`} className="py-5">
                <h5 className="text-sm font-semibold">
                  {experience.role}{experience.company ? ` · ${experience.company}` : ""}
                </h5>
                <p className="mt-1 text-sm text-slate-500">{experience.feedback}</p>
                <div className="mt-4 space-y-5">
                  {experience.bulletRewrites.map((bullet, bulletIndex) => (
                    <div key={`${bullet.original}-${bulletIndex}`} className="border-l-2 border-slate-200 pl-4">
                      <p className="text-xs font-semibold uppercase text-slate-400">Original</p>
                      <p className="mt-1 text-sm text-slate-500">{bullet.original}</p>
                      <p className="mt-3 text-xs font-semibold uppercase text-emerald-700">Suggested</p>
                      <p className="mt-1 text-sm font-medium leading-6 text-slate-900">
                        {bullet.rewritten}
                      </p>
                      <p className="mt-2 text-xs leading-5 text-slate-500">{bullet.rationale}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {bullet.targetRequirements.map((target, targetIndex) => (
                          <span
                            key={`${target}-${targetIndex}`}
                            className="rounded bg-indigo-50 px-2 py-1 text-xs text-indigo-700"
                          >
                            {target}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="border-l-4 border-emerald-400 bg-emerald-50 p-5">
          <h4 className="font-semibold text-emerald-900">Rewritten skills</h4>
          <p className="mt-3 text-sm leading-6 text-slate-800">
            {result.analysis.rewrittenSkills.text}
          </p>
          <p className="mt-4 text-xs leading-5 text-emerald-900">
            {result.analysis.rewrittenSkills.rationale}
          </p>
        </section>

        <CoverLetterBuilder jobDescription={jobDescription} />
      </div>
    )}

          <p className="text-center text-xs text-slate-400">
            Your application documents are processed for analysis.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          {[
            ["🎯", "Job Match Analysis", "Understand your compatibility"],
            ["💡", "CV Improvements", "Discover areas to improve"],
            ["✉️", "Cover Letter", "Create tailored cover letters"],
          ].map(([icon, title, description]) => (
            <div
              key={title}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <div className="mb-3 text-2xl">{icon}</div>
              <h4 className="text-sm font-semibold">{title}</h4>
              <p className="mt-1 text-xs text-slate-500">{description}</p>
            </div>
          ))}
        </div>

        <footer className="mt-12 text-center text-xs text-slate-400">
          CareerPilot · AI-powered job application assistant
        </footer>
      </section>
    </main>
  );
}