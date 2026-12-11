"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import type { RichTextBlock } from "@/lib/firebase/admin-data";
import { ChipBadge, StatusBadge } from "./ui";

/**
 * APERÇU AVANT PUBLICATION (ADMIN §8) — rendu fidèle au gabarit public
 * (échappement strict du texte, mêmes sections), sans quitter /admin.
 */
export function ResourcePreviewModal({
  open,
  onClose,
  data,
}: {
  open: boolean;
  onClose: () => void;
  data: {
    title: string;
    shortDescription: string;
    description: RichTextBlock[];
    features: string[];
    why: string;
    tags: string[];
    logoUrl: string | null;
    coverImageUrl: string | null;
    categoryName: string;
    pricing: string;
    level: string;
    published: boolean;
  };
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const escape = (text: string) =>
    text.replace(/[&<>"']/g, (char) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char,
    );

  const renderBlock = (block: RichTextBlock, index: number) => {
    if (block.kind === "para") {
      return (
        <p key={index} className="text-[0.875rem] leading-[1.8] text-ice/70">
          {block.text}
        </p>
      );
    }
    if (block.kind === "heading") {
      return (
        <h3 key={index} className="font-display text-[1rem] font-semibold text-ice/90">
          {block.text}
        </h3>
      );
    }
    if (block.kind === "quote") {
      return (
        <blockquote
          key={index}
          className="border-l-2 border-brand/50 pl-4 text-[0.875rem] leading-[1.8] text-ice/60 italic"
        >
          {block.text}
        </blockquote>
      );
    }
    return (
      <ul key={index} className="flex flex-col gap-1.5">
        {block.items.map((item, itemIndex) => (
          <li key={itemIndex} className="flex gap-2.5 text-[0.875rem] leading-[1.7] text-ice/70">
            <span aria-hidden="true" className="mt-[0.55em] size-1 shrink-0 rounded-full bg-brand/70" />
            {item}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Aperçu de la ressource"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-ice/[0.1] bg-[#141821] shadow-[0_24px_64px_rgb(0_0_0/0.6)]">
        <header className="flex items-center justify-between border-b border-ice/[0.08] px-5 py-3.5">
          <p className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/50 uppercase">
            Aperçu public — rendu échappé, tel que sur le HUB
          </p>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer l'aperçu"
            className="grid size-8 place-items-center rounded-lg text-ice/50 transition-colors hover:bg-white/[0.05] hover:text-ice"
          >
            <X className="size-4" strokeWidth={2} aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-col gap-6 overflow-y-auto p-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge published={data.published} />
            <ChipBadge>{data.categoryName}</ChipBadge>
            <ChipBadge>{data.pricing}</ChipBadge>
            <ChipBadge>{data.level}</ChipBadge>
          </div>

          <div className="flex items-start gap-4">
            {data.logoUrl ? (
              <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-xl border border-ice/[0.1] bg-white/[0.03]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={data.logoUrl}
                  alt=""
                  className="size-full object-contain p-1.5"
                  loading="lazy"
                />
              </span>
            ) : null}
            <div className="flex flex-col gap-1.5">
              <h2 className="font-display text-[1.375rem] leading-tight font-semibold tracking-[-0.02em] text-ice">
                { }
                <span dangerouslySetInnerHTML={{ __html: escape(data.title) }} />
              </h2>
              <p className="text-[0.9375rem] leading-[1.7] text-ice/60">
                {data.shortDescription}
              </p>
            </div>
          </div>

          {data.coverImageUrl ? (
            <span className="block overflow-hidden rounded-xl border border-ice/[0.1]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={data.coverImageUrl}
                alt=""
                className="h-44 w-full object-cover"
                loading="lazy"
              />
            </span>
          ) : null}

          {data.description.length > 0 ? (
            <div className="flex flex-col gap-4">{data.description.map(renderBlock)}</div>
          ) : (
            <p className="text-[0.8125rem] text-ice/35 italic">
              Aucune description longue pour le moment.
            </p>
          )}

          {data.features.length > 0 ? (
            <section className="flex flex-col gap-2.5">
              <h3 className="font-mono text-[0.625rem] tracking-[0.24em] text-ice/45 uppercase">
                Fonctionnalités principales
              </h3>
              <ul className="flex flex-col gap-1.5">
                {data.features.map((feature) => (
                  <li key={feature} className="flex gap-2.5 text-[0.875rem] leading-[1.7] text-ice/70">
                    <span aria-hidden="true" className="mt-[0.55em] size-1 shrink-0 rounded-full bg-brand/70" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {data.why ? (
            <section className="rounded-xl border border-ice/[0.08] bg-white/[0.02] p-4">
              <h3 className="font-mono text-[0.625rem] tracking-[0.24em] text-brand/80 uppercase">
                Pourquoi BAYONDY la recommande
              </h3>
              <p className="mt-2 text-[0.875rem] leading-[1.8] text-ice/70">{data.why}</p>
            </section>
          ) : null}

          {data.tags.length > 0 ? (
            <ul className="flex flex-wrap gap-2">
              {data.tags.map((tag) => (
                <li key={tag}>
                  <ChipBadge>#{tag}</ChipBadge>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </div>
  );
}
