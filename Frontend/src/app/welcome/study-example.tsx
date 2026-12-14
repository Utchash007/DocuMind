"use client";

import Image from "next/image";
import { useState } from "react";
import { Bookmark, ChevronLeft, ChevronRight, FileText } from "lucide-react";
import { Citations } from "@/components/chat/citations";
import { Button } from "@/components/ui/button";
import mountain from "../alaska.jpg";

const examples = [
  {
    question: "Why do glaciers move?",
    answer: "Gravity pulls the ice downhill, slowly reshaping it as it flows.",
    passage: "Under its own weight, glacial ice deforms and flows downhill.",
  },
  {
    question: "How does a glacier form?",
    answer: "Snow builds up over many years and packs down into ice.",
    passage: "When more snow falls than melts, deep layers compress into glacial ice.",
  },
  {
    question: "What makes a glacier retreat?",
    answer: "The edge moves back when melting outpaces the arrival of new ice.",
    passage: "A glacier retreats when it loses ice at its front faster than flow replaces it.",
  },
];

export function StudyExample() {
  const [index, setIndex] = useState(0);
  const example = examples[index];
  const page = index + 1;

  return (
    <figure className="study-example" aria-label="Interactive example with sample text about glaciers">
      <div className="study-paper">
        <div className="flex items-center gap-2 border-b pb-2 sm:pb-3 text-sm text-muted-foreground">
          <FileText className="size-4" aria-hidden="true" />
          Sample PDF
          <Bookmark className="ml-auto size-6 fill-current text-pencil" aria-hidden="true" />
        </div>
        <p className="my-2 font-serif text-2xl sm:my-4 leading-tight tracking-tight sm:text-4xl">Glaciers in motion</p>
        <Image src={mountain} alt="Glacier below a mountain peak in Alaska" preload sizes="(min-width: 800px) 410px, 85vw" className="aspect-[3.6] sm:aspect-[2.65] w-full rounded-sm object-cover object-[center_59%]" />
        <p className="mt-2 font-serif text-base leading-snug sm:mt-4 sm:text-lg sm:leading-relaxed">
          <mark className="bg-highlight px-1 text-foreground box-decoration-clone">{example.passage}</mark>
        </p>
      </div>
      <figcaption className="study-answer">
        <div className="mb-1 flex items-center sm:mb-2 justify-between gap-2">
          <p className="font-semibold" aria-live="polite">{example.question}</p>
          <div className="flex shrink-0">
            <Button variant="ghost" size="icon" className="size-11" aria-label="Previous example" onClick={() => setIndex((index + examples.length - 1) % examples.length)}><ChevronLeft /></Button>
            <Button variant="ghost" size="icon" className="size-11" aria-label="Next example" onClick={() => setIndex((index + 1) % examples.length)}><ChevronRight /></Button>
          </div>
        </div>
        <p className="mb-2 text-sm leading-5 sm:mb-4 sm:text-base sm:leading-6 text-foreground/80">{example.answer}</p>
        <Citations key={page} citations={[{
          documentId: "sample", indexVersion: "sample", chunkId: String(page),
          fileName: "Glaciers.pdf", text: example.passage, pageNumber: page,
        }]} />
      </figcaption>
    </figure>
  );
}
