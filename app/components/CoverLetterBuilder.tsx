"use client";

import { useEffect, useState } from "react";
import type { CoverLetterResult } from "@/lib/cover-letter";

type CoverLetterBuilderProps = {
  jobDescription: string;
};

export default function CoverLetterBuilder({
  jobDescription,
}: CoverLetterBuilderProps) {
  const [updatedCv, setUpdatedCv] = useState<File | null>(null);
  const [coverLetter, setCoverLetter] = useState<CoverLetterResult | null>(null);
  const [date, setDate] = useState("");
  const [generating, setGenerating] = useState(false);
  const [creatingPdf, setCreatingPdf] = useState(false);
  const [error, setError] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [includeMobilityStatement, setIncludeMobilityStatement] = useState(true);

  useEffect(() => {
    return () => {
      if (pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const clearPdfPreview = () => {
    setPdfUrl((currentUrl) => {
      if (currentUrl) URL.revokeObjectURL(currentUrl);
      return "";
    });
  };

  const updateCoverLetter = (
    update: (current: CoverLetterResult) => CoverLetterResult
  ) => {
    setCoverLetter((current) => (current ? update(current) : current));
    clearPdfPreview();
  };

  const handleUpdatedCvChange = (file?: File) => {
    if (!file) return;

    const validTypes = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (!validTypes.includes(file.type)) {
      setError("Please upload a PDF or DOCX file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("CV file must be smaller than 10 MB.");
      return;
    }

    setUpdatedCv(file);
    setCoverLetter(null);
    setError("");
    clearPdfPreview();
  };

  const handleGenerate = async () => {
    if (!updatedCv) return;

    setGenerating(true);
    setError("");
    clearPdfPreview();

    try {
      const formData = new FormData();
      formData.append("updatedCv", updatedCv);
      formData.append("jobDescription", jobDescription);
      formData.append(
        "includeMobilityStatement",
        String(includeMobilityStatement)
      );

      const response = await fetch("/api/cover-letter", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Cover letter generation failed.");
      }

      setCoverLetter(data.coverLetter);
      setDate((currentDate) =>
        currentDate ||
        new Intl.DateTimeFormat(undefined, {
          day: "numeric",
          month: "long",
          year: "numeric",
        }).format(new Date())
      );
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Cover letter generation failed."
      );
    } finally {
      setGenerating(false);
    }
  };

  const handleCreatePdf = async () => {
    if (!coverLetter || !date.trim()) return;

    setCreatingPdf(true);
    setError("");
    clearPdfPreview();

    try {
      const response = await fetch("/api/cover-letter/pdf", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...coverLetter, date }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "PDF generation failed.");
      }

      const pdfBlob = await response.blob();
      setPdfUrl(URL.createObjectURL(pdfBlob));
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "PDF generation failed."
      );
    } finally {
      setCreatingPdf(false);
    }
  };

  return (
    <section className="border-t border-slate-200 pt-8">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase text-indigo-600">
            Next step
          </p>
          <h3 className="mt-1 text-xl font-bold">Create your cover letter</h3>
        </div>
        {coverLetter && (
          <span className="text-xs font-medium text-slate-500">
            Language: {coverLetter.language}
          </span>
        )}
      </div>

      <div className="mt-6">
        <label className="block text-sm font-semibold" htmlFor="updated-cv">
          Updated CV
        </label>
        <label className="mt-2 flex cursor-pointer items-center justify-between gap-4 border border-dashed border-slate-300 bg-slate-50 px-4 py-4 hover:border-indigo-400">
          <span className="min-w-0 truncate text-sm text-slate-700">
            {updatedCv ? updatedCv.name : "Select updated PDF or DOCX"}
          </span>
          <span className="shrink-0 text-sm font-semibold text-indigo-700">
            Browse
          </span>
          <input
            id="updated-cv"
            type="file"
            accept=".pdf,.docx"
            className="hidden"
            onChange={(event) => handleUpdatedCvChange(event.target.files?.[0])}
          />
        </label>
      </div>

      <div className="mt-5 border-y border-slate-200 py-4">
        <label className="flex items-center gap-3 text-sm font-semibold">
          <input
            type="checkbox"
            checked={includeMobilityStatement}
            onChange={(event) =>
              setIncludeMobilityStatement(event.target.checked)
            }
            className="h-4 w-4 accent-indigo-600"
          />
          Include residence permit and relocation paragraph
        </label>
      </div>

      <button
        type="button"
        onClick={handleGenerate}
        disabled={
          !updatedCv ||
          generating
        }
        className="mt-4 w-full bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {generating ? "Generating cover letter..." : "Generate cover letter"}
      </button>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {coverLetter && (
        <div className="mt-8 space-y-5 border-t border-slate-200 pt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              Full name
              <input
                value={coverLetter.contact.fullName}
                onChange={(event) =>
                  updateCoverLetter((current) => ({
                    ...current,
                    contact: { ...current.contact, fullName: event.target.value },
                  }))
                }
                className="mt-2 w-full border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-indigo-500"
              />
            </label>
            <label className="text-sm font-semibold">
              Phone
              <input
                value={coverLetter.contact.phone}
                onChange={(event) =>
                  updateCoverLetter((current) => ({
                    ...current,
                    contact: { ...current.contact, phone: event.target.value },
                  }))
                }
                className="mt-2 w-full border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-indigo-500"
              />
            </label>
            <label className="text-sm font-semibold">
              Email
              <input
                type="email"
                value={coverLetter.contact.email}
                onChange={(event) =>
                  updateCoverLetter((current) => ({
                    ...current,
                    contact: { ...current.contact, email: event.target.value },
                  }))
                }
                className="mt-2 w-full border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-indigo-500"
              />
            </label>
            <label className="text-sm font-semibold">
              Date
              <input
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  clearPdfPreview();
                }}
                className="mt-2 w-full border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-indigo-500"
              />
            </label>
            <label className="text-sm font-semibold">
              Job title
              <input
                value={coverLetter.jobTitle}
                onChange={(event) =>
                  updateCoverLetter((current) => ({
                    ...current,
                    jobTitle: event.target.value,
                  }))
                }
                className="mt-2 w-full border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-indigo-500"
              />
            </label>
            <label className="text-sm font-semibold">
              Company
              <input
                value={coverLetter.companyName}
                onChange={(event) =>
                  updateCoverLetter((current) => ({
                    ...current,
                    companyName: event.target.value,
                  }))
                }
                className="mt-2 w-full border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-indigo-500"
              />
            </label>
          </div>

          <label className="block text-sm font-semibold">
            Application title
            <input
              value={coverLetter.applicationTitle}
              onChange={(event) =>
                updateCoverLetter((current) => ({
                  ...current,
                  applicationTitle: event.target.value,
                }))
              }
              className="mt-2 w-full border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-indigo-500"
            />
          </label>

          <label className="block text-sm font-semibold">
            Cover letter
            <textarea
              rows={18}
              value={coverLetter.body}
              onChange={(event) =>
                updateCoverLetter((current) => ({
                  ...current,
                  body: event.target.value,
                }))
              }
              className="mt-2 w-full resize-y border border-slate-300 bg-white p-4 font-normal leading-7 outline-none focus:border-indigo-500"
            />
          </label>

          <button
            type="button"
            onClick={handleCreatePdf}
            disabled={creatingPdf || !date.trim()}
            className="w-full bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {creatingPdf ? "Creating PDF..." : "Create PDF preview"}
          </button>

          {pdfUrl && (
            <div className="space-y-3 border-t border-slate-200 pt-5">
              <div className="flex items-center justify-between gap-4">
                <h4 className="font-semibold">PDF preview</h4>
                <a
                  href={pdfUrl}
                  download={`${coverLetter.jobTitle || "cover-letter"}.pdf`}
                  className="bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                >
                  Download PDF
                </a>
              </div>
              <iframe
                title="Cover letter PDF preview"
                src={pdfUrl}
                className="h-[680px] w-full border border-slate-300 bg-slate-100"
              />
            </div>
          )}
        </div>
      )}
    </section>
  );
}