import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import {
  FileText,
  Upload,
  Trash2,
  Highlighter,
  PenTool,
  Undo2,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Columns,
  StickyNote,
  Eraser
} from 'lucide-react';

// Lightweight IndexedDB helper so PDFs stay 100% local (zero Firebase quota used!)
const DB_NAME = 'mednote_plus_pdfs_db';
const STORE_NAME = 'pdfs';

function openPdfDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE_NAME)) {
        req.result.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbListPdfs() {
  const db = await openPdfDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
  });
}

async function idbSavePdf(record) {
  const db = await openPdfDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbDeletePdf(id) {
  const db = await openPdfDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// Dynamically load PDF.js from CDN (no extra npm bundle bloat)
let pdfJsPromise = null;
function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  if (!pdfJsPromise) {
    pdfJsPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
      script.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
        resolve(window.pdfjsLib);
      };
      script.onerror = () => reject(new Error('No se pudo cargar el motor PDF.js'));
      document.head.appendChild(script);
    });
  }
  return pdfJsPromise;
}

const COLORS = [
  { id: 'yellow', label: 'Amarillo', fill: 'rgba(250, 204, 21, 0.36)', stroke: '#EAB308' },
  { id: 'mint', label: 'Menta', fill: 'rgba(52, 211, 153, 0.35)', stroke: '#10B981' },
  { id: 'coral', label: 'Coral', fill: 'rgba(251, 113, 133, 0.35)', stroke: '#F43F5E' }
];

export default function PdfLibraryView() {
  const { state, updateState, showToast } = useApp();
  const [pdfs, setPdfs] = useState([]);
  const [activePdfId, setActivePdfId] = useState(null);
  const [pdfDoc, setPdfDoc] = useState(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [scale, setScale] = useState(1.2);
  const [tool, setTool] = useState('highlight'); // 'highlight' | 'pen' | 'none'
  const [colorId, setColorId] = useState('yellow');
  const [splitMode, setSplitMode] = useState(true);
  const [loadingPdf, setLoadingPdf] = useState(false);

  const pdfCanvasRef = useRef(null);
  const drawCanvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const startPtRef = useRef(null);
  const penPtsRef = useRef([]);

  const annotationsMap = state.pdfAnnotations || {};
  const activePdf = pdfs.find((p) => p.id === activePdfId);
  const activeAnn = annotationsMap[activePdfId] || { pages: {}, summary: '' };
  const pageData = activeAnn.pages?.[pageNum] || { shapes: [], note: '' };

  useEffect(() => {
    idbListPdfs()
      .then((list) => {
        setPdfs(list.sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || '')));
        if (list.length && !activePdfId) setActivePdfId(list[0].id);
      })
      .catch(() => {});
  }, []);

  // Load selected PDF document
  useEffect(() => {
    if (!activePdf) {
      setPdfDoc(null);
      setNumPages(0);
      return;
    }
    let cancelled = false;
    setLoadingPdf(true);
    loadPdfJs()
      .then((pdfjsLib) => pdfjsLib.getDocument({ data: activePdf.data.slice(0) }).promise)
      .then((doc) => {
        if (cancelled) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
        setPageNum(1);
        setLoadingPdf(false);
      })
      .catch((err) => {
        console.error(err);
        setLoadingPdf(false);
        showToast('Error al abrir el PDF (verifica tu conexión la primera vez)', 'warn');
      });
    return () => { cancelled = true; };
  }, [activePdfId]);

  // Render PDF page + redraw annotation overlay
  useEffect(() => {
    if (!pdfDoc || !pdfCanvasRef.current) return;
    let renderTask = null;
    pdfDoc.getPage(pageNum).then((page) => {
      const viewport = page.getViewport({ scale });
      const canvas = pdfCanvasRef.current;
      const ctx = canvas.getContext('2d');
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      const overlay = drawCanvasRef.current;
      if (overlay) {
        overlay.width = viewport.width;
        overlay.height = viewport.height;
      }

      renderTask = page.render({ canvasContext: ctx, viewport });
      renderTask.promise.then(() => redrawOverlay()).catch(() => {});
    });
    return () => { if (renderTask) renderTask.cancel(); };
  }, [pdfDoc, pageNum, scale, activePdfId]);

  useEffect(() => {
    redrawOverlay();
  }, [pageData.shapes, scale, pageNum, activePdfId]);

  const redrawOverlay = (previewShape = null) => {
    const overlay = drawCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext('2d');
    ctx.clearRect(0, 0, overlay.width, overlay.height);
    const W = overlay.width;
    const H = overlay.height;

    const allShapes = previewShape ? [...(pageData.shapes || []), previewShape] : pageData.shapes || [];
    for (const s of allShapes) {
      const col = COLORS.find((c) => c.id === s.color) || COLORS[0];
      if (s.type === 'rect') {
        ctx.fillStyle = col.fill;
        ctx.fillRect(s.x * W, s.y * H, s.w * W, s.h * H);
      } else if (s.type === 'pen' && s.pts?.length > 1) {
        ctx.strokeStyle = col.stroke;
        ctx.lineWidth = 2.5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(s.pts[0][0] * W, s.pts[0][1] * H);
        for (let i = 1; i < s.pts.length; i++) {
          ctx.lineTo(s.pts[i][0] * W, s.pts[i][1] * H);
        }
        ctx.stroke();
      }
    }
  };

  const updatePdfAnn = (mutator) => {
    if (!activePdfId) return;
    updateState((prev) => {
      const map = prev.pdfAnnotations || {};
      const curr = map[activePdfId] || { pages: {}, summary: '' };
      return {
        ...prev,
        pdfAnnotations: {
          ...map,
          [activePdfId]: mutator(curr)
        }
      };
    });
  };

  const getRelCoords = (e) => {
    const rect = drawCanvasRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return [
      Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)),
      Math.min(1, Math.max(0, (clientY - rect.top) / rect.height))
    ];
  };

  const onPointerDown = (e) => {
    if (tool === 'none' || !drawCanvasRef.current) return;
    isDrawingRef.current = true;
    const pt = getRelCoords(e);
    startPtRef.current = pt;
    penPtsRef.current = [pt];
  };

  const onPointerMove = (e) => {
    if (!isDrawingRef.current || tool === 'none') return;
    const pt = getRelCoords(e);
    if (tool === 'highlight') {
      const [sx, sy] = startPtRef.current;
      redrawOverlay({
        type: 'rect',
        color: colorId,
        x: Math.min(sx, pt[0]),
        y: Math.min(sy, pt[1]),
        w: Math.abs(pt[0] - sx),
        h: Math.abs(pt[1] - sy)
      });
    } else if (tool === 'pen') {
      penPtsRef.current.push(pt);
      redrawOverlay({ type: 'pen', color: colorId, pts: penPtsRef.current });
    }
  };

  const onPointerUp = (e) => {
    if (!isDrawingRef.current || tool === 'none') return;
    isDrawingRef.current = false;
    let newShape = null;
    if (tool === 'highlight') {
      const pt = getRelCoords(e);
      const [sx, sy] = startPtRef.current;
      const w = Math.abs(pt[0] - sx);
      const h = Math.abs(pt[1] - sy);
      if (w > 0.008 && h > 0.005) {
        newShape = { type: 'rect', color: colorId, x: Math.min(sx, pt[0]), y: Math.min(sy, pt[1]), w, h };
      }
    } else if (tool === 'pen' && penPtsRef.current.length > 2) {
      // Decimate points slightly so JSON stays super lightweight
      const pts = penPtsRef.current.filter((_, idx) => idx % 2 === 0 || idx === penPtsRef.current.length - 1);
      newShape = { type: 'pen', color: colorId, pts };
    }
    if (newShape) {
      updatePdfAnn((curr) => {
        const pg = curr.pages?.[pageNum] || { shapes: [], note: '' };
        return {
          ...curr,
          pages: { ...curr.pages, [pageNum]: { ...pg, shapes: [...(pg.shapes || []), newShape] } }
        };
      });
    } else {
      redrawOverlay();
    }
  };

  const undoLastShape = () => {
    updatePdfAnn((curr) => {
      const pg = curr.pages?.[pageNum] || { shapes: [], note: '' };
      return {
        ...curr,
        pages: { ...curr.pages, [pageNum]: { ...pg, shapes: (pg.shapes || []).slice(0, -1) } }
      };
    });
  };

  const clearPageShapes = () => {
    updatePdfAnn((curr) => {
      const pg = curr.pages?.[pageNum] || { shapes: [], note: '' };
      return {
        ...curr,
        pages: { ...curr.pages, [pageNum]: { ...pg, shapes: [] } }
      };
    });
  };

  const handleUploadPdf = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const record = {
      id: 'pdf_' + file.name.replace(/\W+/g, '_').toLowerCase() + '_' + file.size,
      name: file.name,
      sizeKb: Math.round(file.size / 1024),
      addedAt: new Date().toISOString(),
      data: new Uint8Array(buffer)
    };
    await idbSavePdf(record);
    const list = await idbListPdfs();
    setPdfs(list.sort((a, b) => (b.addedAt || '').localeCompare(a.addedAt || '')));
    setActivePdfId(record.id);
    showToast(`PDF "${file.name}" guardado localmente`);
    e.target.value = '';
  };

  const handleDeletePdf = async (id) => {
    await idbDeletePdf(id);
    const list = await idbListPdfs();
    setPdfs(list);
    if (activePdfId === id) setActivePdfId(list[0]?.id || null);
    showToast('PDF eliminado de este dispositivo');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold gradient-title">Biblioteca PDF y Anotaciones</h1>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Tus PDFs se guardan localmente en tu dispositivo (IndexedDB) y tus subrayados y apuntes se sincronizan livianos en la nube.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSplitMode((v) => !v)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
              splitMode
                ? 'bg-purple-100 dark:bg-purple-500/20 border-purple-400 text-purple-800 dark:text-lilac'
                : 'border-purple-300 dark:border-purple-500/30 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Columns className="w-3.5 h-3.5" /> Vista dividida
          </button>

          <label className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow">
            <Upload className="w-3.5 h-3.5" /> Subir PDF
            <input type="file" accept="application/pdf" onChange={handleUploadPdf} className="hidden" />
          </label>
        </div>
      </div>

      {/* Lista horizontal de PDFs guardados */}
      {pdfs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {pdfs.map((p) => {
            const active = p.id === activePdfId;
            return (
              <div
                key={p.id}
                onClick={() => setActivePdfId(p.id)}
                className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs cursor-pointer transition-all ${
                  active
                    ? 'bg-purple-600 text-white border-purple-600 font-bold'
                    : 'card-surface text-slate-700 dark:text-slate-200 hover:border-purple-400'
                }`}
              >
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span className="max-w-[180px] truncate">{p.name}</span>
                <span className="text-[10px] opacity-75">({p.sizeKb} KB)</span>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDeletePdf(p.id); }}
                  className={`p-0.5 rounded ${active ? 'hover:bg-white/20' : 'hover:text-rose-500'}`}
                  title="Eliminar PDF"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {!activePdf ? (
        <div className="card-surface p-10 text-center space-y-3">
          <FileText className="w-10 h-10 mx-auto text-purple-500 dark:text-lilac opacity-80" />
          <h2 className="font-bold text-base text-slate-900 dark:text-slate-100">
            Sube tu primera guía, diapo o libro en PDF
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto">
            Podrás subrayar en 3 colores, dibujar notas con lápiz encima, escribir apuntes por página y trabajar en vista dividida sin llenar tu cuota de Firebase.
          </p>
        </div>
      ) : (
        <div className={`grid grid-cols-1 ${splitMode ? 'xl:grid-cols-3' : ''} gap-4`}>
          {/* Visor PDF + barra de herramientas */}
          <div className={`${splitMode ? 'xl:col-span-2' : ''} card-surface p-3 space-y-3`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-purple-200/70 dark:border-purple-500/20">
              {/* Navegación páginas y zoom */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPageNum((n) => Math.max(1, n - 1))}
                  disabled={pageNum <= 1}
                  className="p-1.5 rounded-lg border border-purple-300 dark:border-purple-500/30 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold px-2 text-slate-800 dark:text-slate-200">
                  Pág. {pageNum} / {numPages || '?'}
                </span>
                <button
                  onClick={() => setPageNum((n) => Math.min(numPages, n + 1))}
                  disabled={pageNum >= numPages}
                  className="p-1.5 rounded-lg border border-purple-300 dark:border-purple-500/30 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setScale((s) => Math.max(0.7, +(s - 0.15).toFixed(2)))}
                  className="p-1.5 rounded-lg border border-purple-300 dark:border-purple-500/30 ml-1"
                  title="Alejar"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setScale((s) => Math.min(2.2, +(s + 0.15).toFixed(2)))}
                  className="p-1.5 rounded-lg border border-purple-300 dark:border-purple-500/30"
                  title="Acercar"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Herramientas de subrayado */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  onClick={() => setTool(tool === 'highlight' ? 'none' : 'highlight')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 border ${
                    tool === 'highlight'
                      ? 'bg-amber-100 dark:bg-amber-500/25 border-amber-400 text-amber-900 dark:text-amber-200'
                      : 'border-purple-300 dark:border-purple-500/30 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Highlighter className="w-3.5 h-3.5" /> Subrayar
                </button>
                <button
                  onClick={() => setTool(tool === 'pen' ? 'none' : 'pen')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 border ${
                    tool === 'pen'
                      ? 'bg-purple-100 dark:bg-purple-500/25 border-purple-400 text-purple-900 dark:text-lilac'
                      : 'border-purple-300 dark:border-purple-500/30 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5" /> Lápiz
                </button>

                <div className="flex items-center gap-1 px-1.5">
                  {COLORS.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setColorId(c.id)}
                      title={c.label}
                      className={`w-5 h-5 rounded-full border-2 ${
                        colorId === c.id ? 'border-slate-900 dark:border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c.stroke }}
                    />
                  ))}
                </div>

                <button
                  onClick={undoLastShape}
                  className="p-1.5 rounded-lg border border-purple-300 dark:border-purple-500/30 text-slate-700 dark:text-slate-300"
                  title="Deshacer último trazo"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={clearPageShapes}
                  className="p-1.5 rounded-lg border border-rose-300 dark:border-rose-500/30 text-rose-600 dark:text-rose-400"
                  title="Limpiar subrayados de esta página"
                >
                  <Eraser className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Canvas container */}
            <div className="overflow-auto max-h-[72vh] bg-slate-100 dark:bg-obsidian rounded-xl p-3 flex justify-center">
              {loadingPdf ? (
                <div className="py-16 text-xs font-semibold text-purple-600 dark:text-lilac">
                  Renderizando PDF...
                </div>
              ) : (
                <div className="relative inline-block shadow-lg">
                  <canvas ref={pdfCanvasRef} className="block rounded bg-white" />
                  <canvas
                    ref={drawCanvasRef}
                    onMouseDown={onPointerDown}
                    onMouseMove={onPointerMove}
                    onMouseUp={onPointerUp}
                    onTouchStart={onPointerDown}
                    onTouchMove={onPointerMove}
                    onTouchEnd={onPointerUp}
                    className={`absolute inset-0 ${tool !== 'none' ? 'cursor-crosshair touch-none' : 'pointer-events-none'}`}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Panel lateral: Nota de la página + Resumen del documento */}
          {splitMode && (
            <div className="card-surface p-4 flex flex-col gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-purple-700 dark:text-lilac flex items-center gap-1.5">
                  <StickyNote className="w-3.5 h-3.5" /> Nota al margen · Página {pageNum}
                </label>
                <textarea
                  rows={5}
                  value={pageData.note || ''}
                  onChange={(e) =>
                    updatePdfAnn((curr) => {
                      const pg = curr.pages?.[pageNum] || { shapes: [], note: '' };
                      return {
                        ...curr,
                        pages: { ...curr.pages, [pageNum]: { ...pg, note: e.target.value } }
                      };
                    })
                  }
                  placeholder="Escribe aquí puntos clave o dudas específicas de esta página..."
                  className="input-field text-xs"
                />
              </div>

              <div className="space-y-1.5 flex-1 flex flex-col">
                <label className="text-xs font-bold text-sky-700 dark:text-sky-400">
                  Resumen general / Apuntes del PDF (Markdown)
                </label>
                <textarea
                  rows={12}
                  value={activeAnn.summary || ''}
                  onChange={(e) => updatePdfAnn((curr) => ({ ...curr, summary: e.target.value }))}
                  placeholder="# Resumen del tema&#10;- Punto clave 1&#10;- Criterio diagnóstico&#10;- Tratamiento de elección"
                  className="input-field text-xs flex-1 font-mono"
                />
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
