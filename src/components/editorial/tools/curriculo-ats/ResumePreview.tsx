"use client";

import { useEffect, useRef, useState } from "react";
import {
  SECTION_LABELS,
  TEMPLATE_ORDER,
  formatPeriodLabel,
} from "@/lib/editorial/curriculo-ats/format";
import type {
  ResumeData,
  ResumeDensity,
  ResumeFontSize,
  ResumeLanguage,
  TemplateId,
} from "@/lib/editorial/curriculo-ats/types";

export default function ResumePreview({ data }: { data: ResumeData }) {
  const lang: ResumeLanguage = data.meta?.language || "pt-BR";
  const template: TemplateId = data.meta?.template || "harvard-1page";
  const visualStyle = data.meta?.visualStyle || "tradicional";
  const density: ResumeDensity = data.meta?.density || "padrao";
  const fontSize: ResumeFontSize = data.meta?.fontSize || "media";

  const fontClass = visualStyle === "moderno" ? "font-sans" : "font-serif";
  const fontScale = fontSize === "pequena" ? 0.92 : fontSize === "grande" ? 1.08 : 1.0;
  const spaceScale = density === "compacto" ? 0.82 : density === "confortavel" ? 1.22 : 1.0;

  // Espelha exatamente as dimensões da folha Carta (612x792 pt) usadas em buildPdfBytes
  const marginXPt = density === "compacto" ? 34 : density === "confortavel" ? 48 : 40;
  const marginVPt = density === "compacto" ? 34 : 42;
  const usablePageHeightPt = 792 - marginVPt * 2;

  const labels = SECTION_LABELS[lang];
  const order = TEMPLATE_ORDER[template] || TEMPLATE_ORDER["harvard-1page"];

  const sheetRef = useRef<HTMLDivElement | null>(null);
  const [sheetWidth, setSheetWidth] = useState<number>(560);
  const [pageCount, setPageCount] = useState<number>(1);

  const scale = sheetWidth / 612;
  const padX = marginXPt * scale;
  const padV = marginVPt * scale;
  const pageStepPx = usablePageHeightPt * scale;

  useEffect(() => {
    const el = sheetRef.current;
    if (!el) return;

    const measure = () => {
      const width = el.clientWidth;
      if (!width) return;
      const currentScale = width / 612;
      const currentPadV = marginVPt * currentScale;
      const stepPx = usablePageHeightPt * currentScale;
      const usableContentH = Math.max(0, el.scrollHeight - currentPadV * 2);
      const count = Math.max(1, Math.ceil((usableContentH - 4) / stepPx));
      setSheetWidth(width);
      setPageCount(count);
    };

    const raf = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [data, density, fontSize, template, visualStyle, marginVPt, usablePageHeightPt]);

  const contacts = [
    data.basics.email,
    data.basics.phone,
    data.basics.location,
    data.basics.linkedin,
    data.basics.github,
    data.basics.website,
  ]
    .map((v) => v?.trim())
    .filter(Boolean);

  const hasAnyContent =
    data.basics.name.trim() ||
    data.summary.trim() ||
    data.experience.length > 0 ||
    data.skills.some((s) => s.items.some((i) => i.trim())) ||
    data.education.some((e) => e.degree.trim() || e.institution.trim());

  const bodyStyle = {
    fontSize: `${(9.8 * fontScale * scale).toFixed(2)}px`,
    lineHeight: `${(12.8 * spaceScale * scale).toFixed(2)}px`,
  };
  const sectionTitleStyle = {
    fontSize: `${(12 * fontScale * scale).toFixed(2)}px`,
    lineHeight: `${(15 * spaceScale * scale).toFixed(2)}px`,
  };
  const sectionMarginTop = `${(8 * spaceScale * scale).toFixed(2)}px`;

  const renderSection = (key: string) => {
    if (key === "summary" && data.summary.trim()) {
      return (
        <section key="summary" style={{ marginTop: sectionMarginTop }}>
          <h3
            style={sectionTitleStyle}
            className="font-bold uppercase tracking-wide text-[#0A2540] border-b border-[#0A2540] pb-0.5"
          >
            {labels.summary}
          </h3>
          <p style={bodyStyle} className="mt-1 text-slate-800">
            {data.summary}
          </p>
        </section>
      );
    }

    if (key === "skills" && data.skills.some((s) => s.items.some((i) => i.trim()))) {
      return (
        <section key="skills" style={{ marginTop: sectionMarginTop }}>
          <h3
            style={sectionTitleStyle}
            className="font-bold uppercase tracking-wide text-[#0A2540] border-b border-[#0A2540] pb-0.5"
          >
            {labels.skills}
          </h3>
          <div style={bodyStyle} className="mt-1 space-y-0.5 text-slate-800">
            {data.skills.map((g, idx) => {
              const items = g.items.map((i) => i.trim()).filter(Boolean).join(", ");
              if (!items) return null;
              return (
                <p key={idx}>
                  {g.category.trim() ? <strong className="font-semibold">{g.category}: </strong> : null}
                  {items}
                </p>
              );
            })}
          </div>
        </section>
      );
    }

    if (key === "experience" && data.experience.length > 0) {
      return (
        <section key="experience" style={{ marginTop: sectionMarginTop }}>
          <h3
            style={sectionTitleStyle}
            className="font-bold uppercase tracking-wide text-[#0A2540] border-b border-[#0A2540] pb-0.5"
          >
            {labels.experience}
          </h3>
          <div style={{ marginTop: `${(4 * spaceScale * scale).toFixed(2)}px` }} className="space-y-1.5">
            {data.experience.map((exp, idx) => (
              <div key={idx} style={bodyStyle} className="text-slate-800">
                <div className="flex justify-between gap-2 font-semibold">
                  <span>{exp.role || "Cargo"}</span>
                  <span className="shrink-0 font-normal text-slate-600">
                    {formatPeriodLabel(exp.start_date, exp.end_date, lang)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 italic text-slate-600">
                  <span>{exp.company || "Empresa"}</span>
                  {exp.location ? <span className="shrink-0">{exp.location}</span> : null}
                </div>
                {exp.highlights.filter((h) => h.trim()).length > 0 ? (
                  <ul className="mt-0.5 list-disc pl-4 space-y-0.5">
                    {exp.highlights
                      .filter((h) => h.trim())
                      .map((h, hIdx) => (
                        <li key={hIdx}>{h}</li>
                      ))}
                  </ul>
                ) : null}
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (key === "projects" && (data.projects?.length ?? 0) > 0) {
      return (
        <section key="projects" style={{ marginTop: sectionMarginTop }}>
          <h3
            style={sectionTitleStyle}
            className="font-bold uppercase tracking-wide text-[#0A2540] border-b border-[#0A2540] pb-0.5"
          >
            {labels.projects}
          </h3>
          <div style={bodyStyle} className="mt-1 space-y-1.5 text-slate-800">
            {data.projects?.map((proj, idx) => (
              <div key={idx}>
                <div className="flex justify-between gap-2 font-semibold">
                  <span>{proj.name}</span>
                  {proj.url ? <span className="italic font-normal text-slate-600">{proj.url}</span> : null}
                </div>
                <ul className="mt-0.5 list-disc pl-4 space-y-0.5">
                  {proj.highlights
                    .filter((h) => h.trim())
                    .map((h, hIdx) => (
                      <li key={hIdx}>{h}</li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (
      key === "education" &&
      data.education.some((e) => e.degree.trim() || e.institution.trim())
    ) {
      return (
        <section key="education" style={{ marginTop: sectionMarginTop }}>
          <h3
            style={sectionTitleStyle}
            className="font-bold uppercase tracking-wide text-[#0A2540] border-b border-[#0A2540] pb-0.5"
          >
            {labels.education}
          </h3>
          <div style={bodyStyle} className="mt-1 space-y-1 text-slate-800">
            {data.education.map((edu, idx) => {
              if (!edu.degree.trim() && !edu.institution.trim()) return null;
              return (
                <div key={idx}>
                  <div className="flex justify-between gap-2 font-semibold">
                    <span>{edu.degree}</span>
                    <span className="shrink-0 font-normal text-slate-600">
                      {formatPeriodLabel(edu.start_date, edu.end_date, lang)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 italic text-slate-600">
                    <span>{edu.institution}</span>
                    {edu.location ? <span className="shrink-0">{edu.location}</span> : null}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      );
    }

    return null;
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-1 text-[11px] text-slate-500">
        <span>Prévia da folha (1 coluna ATS)</span>
        <span className="font-medium text-slate-600">
          {pageCount === 1
            ? "~1 página"
            : `~${pageCount} páginas (quebra aproximada)`}
        </span>
      </div>

      <div
        ref={sheetRef}
        style={{
          paddingLeft: `${padX.toFixed(1)}px`,
          paddingRight: `${padX.toFixed(1)}px`,
          paddingTop: `${padV.toFixed(1)}px`,
          paddingBottom: `${padV.toFixed(1)}px`,
        }}
        className={`relative bg-white border border-slate-200 rounded-lg shadow-sm ${fontClass} text-slate-900 min-h-[420px] overflow-hidden`}
        aria-label="Folha do currículo"
      >
        {pageCount > 1
          ? Array.from({ length: pageCount - 1 }, (_, idx) => {
              const topPx = padV + (idx + 1) * pageStepPx;
              return (
                <div
                  key={idx}
                  aria-hidden="true"
                  style={{ top: `${topPx.toFixed(1)}px` }}
                  className="pointer-events-none absolute inset-x-0 flex items-center gap-2 px-3"
                >
                  <div className="flex-1 border-t border-dashed border-slate-300" />
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-sans text-[10px] font-medium text-[#0A2540] border border-slate-200">
                    Página {idx + 2} (aprox.)
                  </span>
                  <div className="flex-1 border-t border-dashed border-slate-300" />
                </div>
              );
            })
          : null}

        <header className="text-center border-b border-slate-100 pb-2">
          <h2
            style={{
              fontSize: `${(20 * fontScale * scale).toFixed(2)}px`,
              lineHeight: `${(23 * spaceScale * scale).toFixed(2)}px`,
            }}
            className="font-bold tracking-tight text-slate-900"
          >
            {data.basics.name.trim() || "Seu Nome Completo"}
          </h2>
          {data.basics.headline?.trim() ? (
            <p
              style={{
                fontSize: `${(10.5 * fontScale * scale).toFixed(2)}px`,
                lineHeight: `${(14 * spaceScale * scale).toFixed(2)}px`,
              }}
              className="mt-0.5 font-semibold text-[#0A2540]"
            >
              {data.basics.headline}
            </p>
          ) : null}
          {contacts.length > 0 ? (
            <p
              style={{
                fontSize: `${(9.2 * fontScale * scale).toFixed(2)}px`,
                lineHeight: `${(12.5 * spaceScale * scale).toFixed(2)}px`,
              }}
              className="mt-0.5 text-slate-600 break-words"
            >
              {contacts.join("  |  ")}
            </p>
          ) : null}
        </header>

        {hasAnyContent ? (
          <div>{order.map(renderSection)}</div>
        ) : (
          <div className="py-16 text-center text-xs font-sans text-slate-400">
            Conforme você preenche os passos ao lado, seu currículo aparecerá aqui em tempo real.
          </div>
        )}
      </div>
    </div>
  );
}
