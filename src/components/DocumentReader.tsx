import { useMemo, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import { Search } from "lucide-react";
import type { SearchHit } from "../types";
import { searchSlides } from "../lib/api";

pdfjsLib.GlobalWorkerOptions.workerSrc =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.8.69/pdf.worker.min.mjs";

interface DocumentReaderProps {
  onPagesReady: (pages: string[]) => void;
  pages: string[];
}

function DocumentReader({ onPagesReady, pages }: DocumentReaderProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [busy, setBusy] = useState(false);

  const currentText = useMemo(() => pages[currentPage - 1] || "", [pages, currentPage]);

  const handleFile = async (file: File) => {
    const data = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    const extracted: string[] = [];

    for (let i = 1; i <= pdf.numPages; i += 1) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
      extracted.push(pageText);
    }

    onPagesReady(extracted);
    setCurrentPage(1);
  };

  const handleSearch = async () => {
    setBusy(true);
    try {
      const result = await searchSlides(pages, searchTerm);
      setHits(result);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="panel">
      <div className="reader-toolbar">
        <input
          type="file"
          accept=".pdf"
          className="input"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
        />
        <input
          className="input"
          placeholder="Search keywords..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <button className="btn" onClick={handleSearch} disabled={busy || pages.length === 0}>
          <Search size={16} /> {busy ? "Searching..." : "Search"}
        </button>
        <select
          className="select"
          value={currentPage}
          onChange={(e) => setCurrentPage(Number(e.target.value))}
          disabled={!pages.length}
        >
          {pages.map((_, idx) => (
            <option key={idx + 1} value={idx + 1}>
              Page {idx + 1}
            </option>
          ))}
        </select>
      </div>

      <div className="reader-content">
        <h3>Page {currentPage}</h3>
        <p className="muted">{currentText || "Upload a PDF to start reading inside Learnova."}</p>

        <div className="search-results">
          {hits.map((hit, idx) => (
            <button
              key={`${hit.page}-${idx}`}
              className="search-item"
              onClick={() => setCurrentPage(hit.page)}
            >
              <strong>Page {hit.page}</strong> - {hit.preview}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

export default DocumentReader;
