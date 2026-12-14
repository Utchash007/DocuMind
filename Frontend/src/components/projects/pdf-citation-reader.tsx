"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, FileText, Highlighter, Minus, Plus, X } from "lucide-react";
import type { PDFDocumentLoadingTask, PDFDocumentProxy, RenderTask, TextLayer } from "pdfjs-dist";
import type { Citation } from "@/lib/api-types";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { documentFileUrl } from "@/services/projects/documents";
import { matchCitation, type HighlightRect } from "./pdf-citation-match";
import "pdfjs-dist/web/pdf_viewer.css";

const desktopQuery = "(min-width: 1024px)";
function subscribeDesktop(notify: () => void) {
  const query = window.matchMedia(desktopQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}
function isDesktop() { return window.matchMedia(desktopQuery).matches; }
function isDesktopOnServer() { return false; }

async function loadPdfJs() {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
  return pdfjs;
}

function pdfError(error: unknown) {
  const status = error && typeof error === "object" && "status" in error ? error.status : undefined;
  if (status === 401) return "Session expired. Sign in again to open the PDF.";
  if (status === 403 || status === 404) return "This PDF is no longer available.";
  if (error instanceof Error && error.name === "InvalidPDFException") return "This file could not be read as a PDF.";
  return "Could not load the PDF. Try again.";
}

type Load = { url: string; retry: number } & ({ pdf: PDFDocumentProxy } | { error: string });

export default function PdfCitationReader({ projectId, citation, jump, onClose }: {
  projectId: string; citation: Citation; jump: number; onClose: () => void;
}) {
  const desktop = useSyncExternalStore(subscribeDesktop, isDesktop, isDesktopOnServer);
  const url = documentFileUrl(projectId, citation.documentId);
  const [retry, setRetry] = useState(0);
  const [loaded, setLoaded] = useState<Load>();
  const [request, setRequest] = useState<{ jump: number; page: number; serial: number; focusQuote: boolean }>();
  const [reading, setReading] = useState<{ key: string; page: number }>();
  const [zoom, setZoom] = useState(1);
  const result = loaded?.url === url && loaded.retry === retry ? loaded : undefined;
  const pdf = result && "pdf" in result ? result.pdf : undefined;
  const action = request?.jump === jump ? request : undefined;
  const jumpKey = JSON.stringify([url, jump, action?.serial]);
  const validCitation = !!pdf && Number.isInteger(citation.pageNumber) && citation.pageNumber >= 1 && citation.pageNumber <= pdf.numPages;
  const target = action?.page ?? (validCitation ? citation.pageNumber : 1);
  const page = reading?.key === jumpKey ? reading.page : target;
  const reportPage = useCallback((key: string, page: number) => {
    setReading((previous) => previous?.key === key && previous.page === page ? previous : { key, page });
  }, [setReading]);

  useEffect(() => {
    let disposed = false;
    let task: PDFDocumentLoadingTask | undefined;
    void loadPdfJs().then((pdfjs) => {
      if (disposed) return;
      task = pdfjs.getDocument({ url });
      return task.promise.then((pdf) => {
        if (!disposed) setLoaded({ url, retry, pdf });
      });
    }).catch((error: unknown) => {
      if (!disposed) setLoaded({ url, retry, error: pdfError(error) });
    });
    return () => {
      disposed = true;
      void task?.destroy().catch(() => undefined);
    };
  }, [url, retry]);

  function goTo(target: number, focusQuote = false) {
    setRequest((previous) => ({ jump, page: target, serial: (previous?.serial ?? 0) + 1, focusQuote }));
  }
  const content = <>
    <header className="shrink-0 border-b bg-card px-3 py-2">
      <div className="flex items-center gap-2 border-b pb-2">
        <FileText className="size-4 shrink-0 text-reference" />
        <h2 className="flex-1 truncate text-sm font-medium" title={citation.fileName}>{citation.fileName}</h2>
        <Button size="sm" variant="ghost" onClick={onClose} aria-label="Close PDF reader" className="size-11"><X /><span className="sr-only">Close</span></Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-x-1 gap-y-1 pt-2 text-xs tabular-nums">
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" className="size-11" disabled={!pdf || page <= 1} onClick={() => goTo(Math.min(page - 1, pdf!.numPages))}><ChevronLeft /><span className="sr-only">Previous page</span></Button>
          <span aria-live="polite">Page {page}{pdf ? " of " + pdf.numPages : ""}</span>
          <Button size="icon" variant="ghost" className="size-11" disabled={!pdf || page >= pdf.numPages} onClick={() => goTo(Math.max(page + 1, 1))}><ChevronRight /><span className="sr-only">Next page</span></Button>
        </div>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" className="size-11" disabled={zoom <= 0.75} onClick={() => setZoom((value) => value - 0.25)} aria-label="Zoom out"><Minus /></Button>
          <span>{Math.round(zoom * 100)}%</span>
          <Button size="icon" variant="ghost" className="size-11" disabled={zoom >= 3} onClick={() => setZoom((value) => value + 0.25)} aria-label="Zoom in"><Plus /></Button>
        </div>
        <Button size="sm" variant="ghost" className="h-11 gap-2 text-reference" disabled={!validCitation} onClick={() => goTo(citation.pageNumber, true)}><Highlighter />Return to citation</Button>
      </div>
    </header>
    <blockquote className="max-h-[min(7rem,20dvh)] shrink-0 overflow-auto border-b border-l-4 border-l-pencil bg-highlight/25 px-4 py-3 font-serif text-base leading-6 wrap-anywhere select-text">{citation.text}</blockquote>
    {!pdf && <div className="min-h-0 flex-1 p-5 text-sm text-muted-foreground">
      {!result && <p role="status">Loading PDF…</p>}
      {result && "error" in result && <div role="status">
        <p>{result.error}</p>
        <Button size="sm" variant="outline" onClick={() => setRetry((value) => value + 1)}>Retry</Button>
      </div>}
    </div>}
    {pdf && !validCitation && <p className="px-3 py-2 text-sm" role="status">The cited page is not available in this PDF.</p>}
    {pdf && <PdfPageStack key={url + ":" + retry} pdf={pdf} zoom={zoom} jump={jumpKey} target={target}
      focusQuote={validCitation && (action?.focusQuote ?? true)} citation={citation} onPage={reportPage} />}
  </>;

  if (desktop) return <aside aria-label="PDF citation reader" className="flex min-h-0 w-1/2 min-w-0 shrink-0 flex-col border-l bg-background">{content}</aside>;
  return <Sheet open onOpenChange={(open) => { if (!open) onClose(); }}>
    <SheetContent showCloseButton={false} className="w-full max-w-none gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-none" onCloseAutoFocus={(event) => event.preventDefault()}>
      <SheetTitle className="sr-only">PDF citation reader</SheetTitle>
      <SheetDescription className="sr-only">Read the cited page and supporting quote.</SheetDescription>
      {content}
    </SheetContent>
  </Sheet>;
}


const pageGap = 16;

function makePageLayout(count: number, width: number, ratios: ReadonlyMap<number, number>) {
  let top = 0;
  const estimate = ratios.get(1) ?? ratios.values().next().value ?? Math.SQRT2;
  return Array.from({ length: count }, (_, index) => {
    const number = index + 1;
    const height = Math.ceil(width * (ratios.get(number) ?? estimate));
    const page = { number, top, height };
    top += height + pageGap;
    return page;
  });
}

function pageAt(layout: ReturnType<typeof makePageLayout>, point: number) {
  let left = 0;
  let right = layout.length - 1;
  while (left < right) {
    const middle = (left + right) >>> 1;
    const item = layout[middle];
    if (point < item.top + item.height + pageGap / 2) right = middle;
    else left = middle + 1;
  }
  return layout[left];
}

function PdfPageStack({ pdf, zoom, jump, target, focusQuote, citation, onPage }: {
  pdf: PDFDocumentProxy; zoom: number; jump: string; target: number; focusQuote: boolean;
  citation: Citation; onPage: (key: string, page: number) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [view, setView] = useState<{ jump: string; top: number }>();
  const top = view?.top ?? 0;
  const [ratios, setRatios] = useState<ReadonlyMap<number, number>>(() => new Map());
  const anchor = useRef({ number: 1, fraction: 0 });
  const handledJump = useRef("");
  const pending = useRef<string | null>(null);
  const initial = Math.max(1, Math.min(pdf.numPages, target));
  const width = Math.round(size.width * zoom);
  const layout = useMemo(() => makePageLayout(pdf.numPages, Math.max(width, 1), ratios), [pdf, width, ratios]);
  const overscan = Math.max(size.height * 0.6, 250);
  const targetChanged = view?.jump !== jump;
  const first = targetChanged ? initial : (pageAt(layout, top - overscan)?.number ?? 1);
  const last = targetChanged ? initial : (pageAt(layout, top + size.height + overscan)?.number ?? first);
  // Cap canvas work even for documents containing unusually short pages.
  const center = pageAt(layout, top + size.height / 2)?.number ?? 1;
  const start = Math.max(first, center - 5);
  const end = Math.min(last, center + 5);
  const visible = targetChanged ? layout.slice(first - 1, last) : layout.slice(start - 1, end);

  useLayoutEffect(() => {
    const viewport = scroller.current;
    if (!viewport) return;
    const observer = new ResizeObserver(() => {
      const next = { width: Math.max(1, viewport.clientWidth - 24), height: viewport.clientHeight };
      setSize((previous) => previous.width === next.width && previous.height === next.height ? previous : next);
    });
    observer.observe(viewport);
    return () => observer.disconnect();
  }, []);

  const reportScroll = useCallback(() => {
    const viewport = scroller.current;
    if (!viewport) return;
    const current = pageAt(layout, viewport.scrollTop + Math.min(110, size.height * 0.25));
    if (!current) return;
    anchor.current = { number: current.number, fraction: (viewport.scrollTop - current.top) / current.height };
    setView({ top: viewport.scrollTop, jump });
    onPage(jump, current.number);
  }, [jump, layout, onPage, size.height]);

  useLayoutEffect(() => {
    const viewport = scroller.current;
    if (!viewport || !width) return;
    const isJump = handledJump.current !== jump;
    if (isJump) {
      handledJump.current = jump;
      pending.current = focusQuote ? jump : null;
      anchor.current = { number: initial, fraction: 0 };
    }
    const page = layout[anchor.current.number - 1];
    if (!page) return;
    viewport.scrollTop = page.top + page.height * anchor.current.fraction;
    if (isJump) viewport.scrollLeft = 0;
    const frame = requestAnimationFrame(reportScroll);
    return () => cancelAnimationFrame(frame);
  }, [focusQuote, initial, jump, layout, reportScroll, width]);

  const measurePage = useCallback((number: number, ratio: number) => {
    setRatios((previous) => previous.get(number) === ratio ? previous : new Map(previous).set(number, ratio));
  }, []);

  const onPaint = useCallback((number: number, firstRect?: HighlightRect) => {
    const viewport = scroller.current;
    if (pending.current !== jump || number !== citation.pageNumber || !viewport) return;
    pending.current = null;
    const page = layout[number - 1];
    if (page && firstRect) {
      viewport.scrollTo({ top: page.top + Math.max(0, firstRect.top - 40), left: Math.max(0, firstRect.left - 40) });
      reportScroll();
    }
  }, [citation.pageNumber, jump, layout, reportScroll]);

  function cancelPendingJump() { pending.current = null; }

  const final = layout.at(-1);
  return <div ref={scroller} onScroll={reportScroll} onWheel={cancelPendingJump} onPointerDown={cancelPendingJump} onKeyDown={cancelPendingJump}
    aria-label="PDF pages" tabIndex={0} className="min-h-0 flex-1 overflow-auto overscroll-contain bg-muted p-3 [overflow-anchor:none]">
    <div className="relative mx-auto" style={{ width, height: final ? final.top + final.height : 0 }}>
      {width > 0 && visible.map(({ number, top, height }) => <div key={number} aria-label={"PDF page " + number}
        className="absolute inset-x-0 bg-white shadow-sm" style={{ top, height }}>
        <PdfPage pdf={pdf} number={number} width={width} measurePage={measurePage} onPaint={onPaint}
          quote={number === citation.pageNumber ? citation.text : null} />
      </div>)}
    </div>
  </div>;
}

function PdfPage({ pdf, number, quote, width, measurePage, onPaint }: {
  pdf: PDFDocumentProxy; number: number; quote: string | null; width: number;
  measurePage: (number: number, ratio: number) => void; onPaint: (number: number, firstRect?: HighlightRect) => void;
}) {
  const frame = useRef<HTMLDivElement>(null);
  const [paint, setPaint] = useState<{ pdf: PDFDocumentProxy; key: string; rectangles: HighlightRect[]; error?: boolean }>();
  const key = JSON.stringify([number, width, quote]);
  const shown = paint?.pdf === pdf && paint.key === key ? paint : undefined;

  useEffect(() => {
    const host = frame.current;
    if (!host || !width) return;
    let disposed = false;
    let render: RenderTask | undefined;
    let layer: TextLayer | undefined;
    const page = document.createElement("div");
    page.className = "relative bg-white";
    const canvas = document.createElement("canvas");
    const textLayer = document.createElement("div");
    textLayer.className = "textLayer";
    page.append(canvas, textLayer);
    host.prepend(page);

    void Promise.all([loadPdfJs(), pdf.getPage(number)]).then(async ([pdfjs, pdfPage]) => {
      if (disposed) return;
      const base = pdfPage.getViewport({ scale: 1 });
      measurePage(number, base.height / base.width);
      const scale = width / base.width;
      const viewport = pdfPage.getViewport({ scale });
      const pixels = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(4_000_000 / (viewport.width * viewport.height)));
      page.style.width = Math.ceil(viewport.width) + "px";
      page.style.height = Math.ceil(viewport.height) + "px";
      page.style.setProperty("--total-scale-factor", String(scale * pdfPage.userUnit));
      page.style.setProperty('--scale-round-x', '1px');
      page.style.setProperty('--scale-round-y', '1px');
      canvas.width = Math.max(1, Math.ceil(viewport.width * pixels));
      canvas.height = Math.max(1, Math.ceil(viewport.height * pixels));
      canvas.style.width = viewport.width + "px";
      canvas.style.height = viewport.height + "px";
      render = pdfPage.render({ canvas, viewport, transform: [pixels, 0, 0, pixels, 0, 0] });
      layer = new pdfjs.TextLayer({ container: textLayer, viewport, textContentSource: pdfPage.streamTextContent() });
      const [rendered, selection] = await Promise.allSettled([render.promise, layer.render()]);
      if (disposed) return;
      if (rendered.status === "rejected") throw rendered.reason;
      await document.fonts.ready;
      if (!disposed) setPaint({ pdf, key, rectangles: selection.status === "fulfilled" && quote ? matchCitation(textLayer, quote, page) : [] });
    }).catch(() => {
      if (!disposed) setPaint({ pdf, key, rectangles: [], error: true });
    });
    return () => {
      disposed = true;
      render?.cancel();
      layer?.cancel();
      page.remove();
    };
  }, [key, measurePage, number, pdf, quote, width]);

  useEffect(() => {
    if (shown) onPaint(number, shown.rectangles[0]);
  }, [number, onPaint, shown]);

  return <>
    {shown?.error ? <p role="status">Could not render this PDF page.</p> : null}
    {shown && !shown.error && quote && !shown.rectangles.length ? <p className="absolute inset-x-0 top-0 z-20 bg-background/95 p-2 text-sm" role="status">Exact location unavailable on this page.</p> : null}
    <div ref={frame} className="relative mx-auto w-max">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 mix-blend-multiply">
        {shown?.rectangles.map((rect, index) => <div key={index} className="absolute rounded-sm bg-highlight/70 dark:bg-pencil/60" style={rect} />)}
      </div>
    </div>
  </>;
}
