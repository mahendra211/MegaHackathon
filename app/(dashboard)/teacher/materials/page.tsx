
"use client";

import { useEffect, useRef, useState } from "react";
import {
  UploadCloud,
  FileText,
  File,
  X,
  CheckCircle2,
  BookOpen,
  Sparkles,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Eye,
  RefreshCw,
  FileCheck,
  Search,
  Database,
  Clock3,
  ArrowUpRight,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

interface Material {
  id: number;
  original_filename: string;
  saved_filename: string;
  file_type: string;
  file_size: number;
  page_count: number | null;
  extracted_characters: number;
  status: string;
  uploaded_at: string;
}

interface UploadResult extends Material {
  text_preview: string;
}

export default function StudyMaterialsPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [uploadedMaterial, setUploadedMaterial] =
    useState<UploadResult | null>(null);
  const [showPreview, setShowPreview] = useState(false);
  const [loadingMaterials, setLoadingMaterials] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  async function loadMaterials() {
    setLoadingMaterials(true);

    try {
      const response = await apiFetch(
        "http://localhost:8000/api/materials"
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Unable to load materials.");
      }

      setMaterials(result.materials || []);
      setError("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to connect to the backend."
      );
    } finally {
      setLoadingMaterials(false);
    }
  }

  useEffect(() => {
    loadMaterials();
  }, []);

  function handleFile(file?: File) {
    if (!file) return;

    const validType =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".docx");

    if (!validType) {
      setError("Please select a PDF or DOCX file.");
      setSelectedFile(null);
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError("File size must be 20 MB or less.");
      setSelectedFile(null);
      return;
    }

    setError("");
    setUploadedMaterial(null);
    setShowPreview(false);
    setSelectedFile(file);
  }

  function formatSize(bytes: number) {
    return bytes < 1024 * 1024
      ? `${(bytes / 1024).toFixed(1)} KB`
      : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDate(date: string) {
    const hasTimezone = /(?:Z|[+-]\d{2}:\d{2})$/i.test(date);
    const parsedDate = new Date(hasTimezone ? date : `${date}Z`);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  async function uploadMaterial() {
    if (!selectedFile) return;

    setUploading(true);
    setError("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await apiFetch(
        "http://localhost:8000/api/materials/upload",
        {
          method: "POST",
          body: formData,
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.detail || "Upload failed.");
      }

      setUploadedMaterial(result.material);
      setSelectedFile(null);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      await loadMaterials();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload material."
      );
    } finally {
      setUploading(false);
    }
  }

  const pdfCount = materials.filter(
    (material) => material.file_type === "PDF"
  ).length;

  const docxCount = materials.filter(
    (material) => material.file_type === "DOCX"
  ).length;

  const totalCharacters = materials.reduce(
    (total, material) => total + material.extracted_characters,
    0
  );

  const filteredMaterials = materials.filter((material) =>
    material.original_filename
      .toLowerCase()
      .includes(searchQuery.trim().toLowerCase())
  );

  return (
    <div className="eg-page mx-auto max-w-[1500px] space-y-8 p-5 md:p-8">

      {/* PAGE HEADER */}
      <section className="space-y-5">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wider text-indigo-600">
          <BookOpen size={15} />
          EXAMGENIUS AI
          <span className="text-slate-300">/</span>
          <span className="text-slate-500">STUDY MATERIALS</span>
        </div>

        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold text-indigo-700">
              <Sparkles size={13} />
              AI-POWERED LEARNING WORKSPACE
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 md:text-4xl">
              Study Materials
            </h1>

            <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
              Build your intelligent learning library. Upload your notes and
              documents to prepare source-grounded examinations with AI.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
              <ShieldCheck size={16} />
              Secure uploads
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-600">
              <Database size={16} />
              SQLite library
            </div>
          </div>
        </div>
      </section>

      {/* STATISTICS */}
      <section className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Total materials
            </span>
            <div className="rounded-xl bg-indigo-50 p-2 text-indigo-600">
              <BookOpen size={18} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {materials.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Documents in your library
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              PDF documents
            </span>
            <div className="rounded-xl bg-rose-50 p-2 text-rose-600">
              <FileText size={18} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {pdfCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            PDF files uploaded
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              DOCX documents
            </span>
            <div className="rounded-xl bg-blue-50 p-2 text-blue-600">
              <File size={18} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {docxCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Word documents uploaded
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Extracted content
            </span>
            <div className="rounded-xl bg-violet-50 p-2 text-violet-600">
              <Sparkles size={18} />
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
            {totalCharacters > 999999
              ? `${(totalCharacters / 1000000).toFixed(1)}M`
              : totalCharacters > 999
                ? `${(totalCharacters / 1000).toFixed(1)}K`
                : totalCharacters.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Characters extracted
          </p>
        </div>
      </section>

      {/* UPLOAD WORKSPACE */}
      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-lg shadow-indigo-200">
              <UploadCloud size={21} />
            </div>

            <div>
              <h2 className="text-base font-bold text-slate-900">
                Add study materials
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Upload your learning resources to your AI workspace
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 md:p-8">
          <div
            onDragOver={(event) => {
              event.preventDefault();
              if (!uploading) setIsDragging(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setIsDragging(false);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setIsDragging(false);

              if (!uploading) {
                handleFile(event.dataTransfer.files?.[0]);
              }
            }}
            className={`relative rounded-2xl border-2 border-dashed px-5 py-10 text-center transition-all md:py-14 ${
              isDragging
                ? "border-indigo-500 bg-indigo-50"
                : "border-slate-200 bg-slate-50/70 hover:border-indigo-300 hover:bg-indigo-50/30"
            }`}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200">
              <UploadCloud size={30} />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              {isDragging
                ? "Drop your file here"
                : "Upload your study materials"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Drag and drop your documents here, or browse your computer to
              select study notes, textbooks, and learning resources.
            </p>

            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <UploadCloud size={17} />
              Browse files
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,application/pdf"
              className="hidden"
              onChange={(event) =>
                handleFile(event.target.files?.[0])
              }
            />

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-[11px] font-medium text-slate-400">
              <span className="flex items-center gap-1.5">
                <FileText size={14} />
                PDF
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-300" />
              <span className="flex items-center gap-1.5">
                <File size={14} />
                DOCX
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-300" />
              Maximum file size: 20 MB
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* SELECTED FILE */}
          {selectedFile && (
            <div className="mt-5 rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                  <FileText size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-800">
                    {selectedFile.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatSize(selectedFile.size)} · Ready to upload
                  </p>
                </div>

                <CheckCircle2 size={21} className="shrink-0 text-emerald-600" />

                <button
                  onClick={() => {
                    setSelectedFile(null);
                    setError("");

                    if (fileInputRef.current) {
                      fileInputRef.current.value = "";
                    }
                  }}
                  disabled={uploading}
                  aria-label="Remove selected file"
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-red-500"
                >
                  <X size={18} />
                </button>
              </div>

              <button
                onClick={uploadMaterial}
                disabled={uploading}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {uploading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Uploading and extracting text...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    Upload and process material
                  </>
                )}
              </button>

              {uploading && (
                <p className="mt-3 text-center text-xs text-slate-500">
                  Please keep this page open while your document is processed.
                </p>
              )}
            </div>
          )}

          {/* SUCCESS */}
          {uploadedMaterial && (
            <div className="mt-5 rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm">
                  <CheckCircle2 size={23} />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-emerald-800">
                    Material processed successfully
                  </h4>
                  <p className="mt-1 truncate text-xs text-slate-600">
                    {uploadedMaterial.original_filename}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-emerald-100 bg-white p-3">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    File type
                  </p>
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    {uploadedMaterial.file_type}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-white p-3">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    Extracted text
                  </p>
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    {uploadedMaterial.extracted_characters.toLocaleString()} chars
                  </p>
                </div>

                <div className="col-span-2 rounded-xl border border-emerald-100 bg-white p-3 sm:col-span-1">
                  <p className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    Pages
                  </p>
                  <p className="mt-2 text-sm font-bold text-slate-800">
                    {uploadedMaterial.page_count ?? "DOCX"}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowPreview(!showPreview)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg px-2 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-white"
              >
                <Eye size={15} />
                {showPreview ? "Hide extracted text" : "View extracted text"}
              </button>

              {showPreview && (
                <pre className="mt-3 max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-200 bg-white p-4 text-xs leading-6 text-slate-600">
                  {uploadedMaterial.text_preview}
                </pre>
              )}
            </div>
          )}
        </div>
      </section>

      {/* WORKFLOW */}
      <section>
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-600" />
              <h2 className="text-base font-bold text-slate-900">
                From documents to examinations
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              How your study materials fit into the ExamGenius AI workflow
            </p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Extract content",
              description:
                "Read and extract available text from your uploaded documents.",
              icon: File,
              color: "bg-blue-50 text-blue-600",
            },
            {
              number: "02",
              title: "Analyze topics",
              description:
                "Use extracted learning content as a foundation for examination preparation.",
              icon: BookOpen,
              color: "bg-violet-50 text-violet-600",
            },
            {
              number: "03",
              title: "Generate questions",
              description:
                "Generate examination questions using your study resources.",
              icon: Sparkles,
              color: "bg-indigo-50 text-indigo-600",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.number}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold tracking-widest text-indigo-500">
                    STEP {item.number}
                  </span>
                  <div className={`rounded-xl p-2.5 ${item.color}`}>
                    <Icon size={19} />
                  </div>
                </div>

                <h3 className="mt-5 text-sm font-bold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* MATERIALS LIBRARY */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5 md:p-7">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <div className="flex items-center gap-2">
                <Database size={18} className="text-indigo-600" />
                <h2 className="text-lg font-bold text-slate-900">
                  Materials Library
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Manage and explore your uploaded learning resources.
              </p>
            </div>

            <button
              onClick={loadMaterials}
              disabled={loadingMaterials}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
            >
              <RefreshCw
                size={14}
                className={loadingMaterials ? "animate-spin" : ""}
              />
              Refresh library
            </button>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search your materials..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <p className="text-xs text-slate-400">
              Showing {filteredMaterials.length} of {materials.length} materials
            </p>
          </div>
        </div>

        <div className="p-5 md:p-7">
          {loadingMaterials ? (
            <div className="flex flex-col items-center py-16 text-slate-400">
              <Loader2 size={30} className="animate-spin text-indigo-500" />
              <p className="mt-4 text-sm font-medium text-slate-600">
                Loading your materials
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Retrieving your document library...
              </p>
            </div>
          ) : materials.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm">
                <FileText size={27} />
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-800">
                Your library is waiting
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-slate-500">
                Upload your first PDF or DOCX document to start building your
                intelligent study library.
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
              >
                <UploadCloud size={15} />
                Upload your first document
              </button>
            </div>
          ) : filteredMaterials.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-200 py-12 text-center">
              <Search size={26} className="mx-auto text-slate-300" />
              <h3 className="mt-3 text-sm font-semibold text-slate-700">
                No matching materials
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Try searching with a different document name.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 xl:grid-cols-2">
              {filteredMaterials.map((material) => {
                const isPdf = material.file_type === "PDF";

                return (
                  <div
                    key={material.id}
                    className="group flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition duration-200 hover:border-indigo-200 hover:shadow-md sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                          isPdf
                            ? "bg-rose-50 text-rose-600"
                            : "bg-blue-50 text-blue-600"
                        }`}
                      >
                        <FileText size={23} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-slate-800">
                          {material.original_filename}
                        </h3>

                        <p className="mt-1 text-xs text-slate-500">
                          {material.file_type} · {formatSize(material.file_size)}
                          {material.page_count !== null &&
                            ` · ${material.page_count} pages`}
                        </p>

                        <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
                          <Clock3 size={12} />
                          {formatDate(material.uploaded_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
                      <div className="flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                        <FileCheck size={12} />
                        {material.status.toUpperCase()}
                      </div>

                      <div className="flex items-center gap-1 text-xs font-medium text-slate-500">
                        <Sparkles size={12} className="text-violet-500" />
                        {material.extracted_characters.toLocaleString()} chars
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/70 px-5 py-4 text-[11px] text-slate-400 sm:flex-row sm:items-center md:px-7">
          <span className="flex items-center gap-1.5">
            <ShieldCheck size={13} />
            Your uploaded materials are stored in your application database.
          </span>
          <span className="flex items-center gap-1.5">
            <ArrowUpRight size={13} />
            ExamGenius AI workspace
          </span>
        </div>
      </section>
    </div>
  );
}
