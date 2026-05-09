"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";

type AttentionLevel = "low" | "medium" | "elevated";

type AnalysisCategory = {
  attentionLevel?: AttentionLevel;
  observations?: string;
  concerns?: string[];
  suggestions?: string[];
  routine?: {
    morning?: string[];
    evening?: string[];
  };
  applicable?: boolean;
};

type PriorityAction = {
  area: string;
  action: string;
  effort: string;
};

type AnalysisResult = {
  detectedGender?: string;
  overallAttention?: AttentionLevel;
  overallSummary?: string;
  faceShape?: {
    shape?: string;
    description?: string;
  };
  priorityActions?: PriorityAction[];
  disclaimer?: string;
  skin?: AnalysisCategory;
  eyes?: AnalysisCategory;
  eyebrows?: AnalysisCategory;
  lips?: AnalysisCategory;
  teeth?: AnalysisCategory;
  hair?: AnalysisCategory;
  facialHair?: AnalysisCategory;
  symmetry?: AnalysisCategory;
  jawAndChinline?: AnalysisCategory;
};

const readLatestResult = () => {
  if (typeof window === "undefined") return null;

  const saved = localStorage.getItem("facecare_latest_result");
  if (!saved) return null;

  try {
    return JSON.parse(saved) as AnalysisResult;
  } catch {
    return null;
  }
};

const readLatestImage = () => {
  if (typeof window === "undefined") return null;

  return localStorage.getItem("facecare_latest_image");
};

export default function ResultsPage() {
  const [result] = useState<AnalysisResult | null>(() => readLatestResult());
  const [uploadedImage] = useState<string | null>(() => readLatestImage());
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  if (!result) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <div className="animate-spin w-8 h-8 border-4 border-accent border-t-transparent rounded-full mb-4" />
        <p className="text-text-secondary">Loading your results...</p>
      </div>
    );
  }

  const getAttentionStyles = (level: AttentionLevel = "medium") => {
    if (level === "low") return "text-attention-low border-attention-low/30 bg-attention-low/10";
    if (level === "elevated") return "text-attention-elevated border-attention-elevated/30 bg-attention-elevated/10";
    return "text-attention-medium border-attention-medium/30 bg-attention-medium/10";
  };

  const formatAttention = (level: AttentionLevel = "medium") => {
    return level;
  };

  const toggleCard = (key: string) => {
    setExpandedCards(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const categories = [
    { key: "skin", title: "Skin Health", data: result.skin },
    { key: "eyes", title: "Eyes & Orbit", data: result.eyes },
    { key: "eyebrows", title: "Eyebrows", data: result.eyebrows },
    { key: "lips", title: "Lips", data: result.lips },
    { key: "teeth", title: "Dental", data: result.teeth },
    { key: "hair", title: "Hair", data: result.hair },
    ...(result.facialHair?.applicable ? [{ key: "facialHair", title: "Facial Hair", data: result.facialHair }] : []),
    { key: "symmetry", title: "Facial Symmetry", data: result.symmetry },
    { key: "jawAndChinline", title: "Jaw & Chinline", data: result.jawAndChinline },
  ];

  return (
    <div className="max-w-6xl mx-auto w-full p-6 pb-20">
      <Link href="/" className="inline-flex items-center text-text-secondary hover:text-text-primary mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Home
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Summary */}
        <div className="lg:col-span-4 space-y-6">
          {uploadedImage && (
            <div className="bg-surface border border-border rounded-2xl p-3">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-surface-2">
                <Image
                  src={uploadedImage}
                  alt="Uploaded headshot"
                  fill
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 360px"
                  className="object-cover"
                />
              </div>
            </div>
          )}

          <div className="bg-surface border border-border rounded-2xl p-8 sticky top-6">
            <h2 className="text-xl font-heading mb-6 text-center">Overall Care Focus</h2>
            
            <div className="flex justify-center mb-6">
              <div className={`min-w-36 rounded-full border px-6 py-4 text-center ${getAttentionStyles(result.overallAttention)}`}>
                <span className="block text-2xl font-bold font-heading capitalize">
                  {formatAttention(result.overallAttention)}
                </span>
                <span className="text-xs text-text-secondary">attention level</span>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2 mb-6">
              <span className="px-3 py-1 bg-surface-2 rounded-full text-xs font-medium capitalize">{result.detectedGender}</span>
              <span className="px-3 py-1 bg-surface-2 rounded-full text-xs font-medium capitalize">{result.faceShape?.shape} Face</span>
            </div>

            <p className="text-text-secondary text-sm leading-relaxed mb-6">
              {result.overallSummary}
            </p>

            {result.faceShape?.description && (
              <div className="bg-surface-2 p-4 rounded-xl text-sm">
                <span className="block font-medium mb-1 text-text-primary">Face Shape: {result.faceShape.shape}</span>
                <span className="text-text-secondary">{result.faceShape.description}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Categories & Priorities */}
        <div className="lg:col-span-8 space-y-6">
          
          <h2 className="text-2xl font-heading font-bold mb-6">Priority Action Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
            {result.priorityActions?.map((action, i) => (
              <div key={i} className="bg-surface border border-accent/20 rounded-xl p-5 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-16 h-16 bg-accent/5 rounded-bl-full" />
                <div className="flex items-start justify-between mb-3">
                  <span className="text-xs font-bold text-accent tracking-wider uppercase">{action.area}</span>
                  <span className="flex items-center space-x-1 text-xs text-text-secondary bg-surface-2 px-2 py-1 rounded-md">
                    <span>{action.effort} effort</span>
                  </span>
                </div>
                <p className="font-medium text-text-primary text-sm">{action.action}</p>
              </div>
            ))}
          </div>

          <h2 className="text-2xl font-heading font-bold mb-6">Detailed Analysis</h2>
          <div className="space-y-4">
            {categories.map(({ key, title, data }) => {
              if (!data) return null;
              const isExpanded = expandedCards[key] || false;
              const attentionLevel = data.attentionLevel ?? "medium";
              
              return (
                <div key={key} className="bg-surface border border-border rounded-xl overflow-hidden transition-all">
                  <div 
                    className="p-5 flex items-center justify-between cursor-pointer hover:bg-surface-2/50"
                    onClick={() => toggleCard(key)}
                  >
                    <div className="flex items-center space-x-4">
                      <div className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide border ${getAttentionStyles(attentionLevel)}`}>
                        {formatAttention(attentionLevel)}
                      </div>
                      <h3 className="font-medium text-lg">{title}</h3>
                    </div>
                    {isExpanded ? <ChevronUp className="w-5 h-5 text-text-secondary" /> : <ChevronDown className="w-5 h-5 text-text-secondary" />}
                  </div>

                  {isExpanded && (
                    <div className="p-5 pt-0 border-t border-border/50 bg-surface-2/20">
                      <div className="mt-4 space-y-4 text-sm">
                        {data.observations && (
                          <div>
                            <span className="text-text-secondary block mb-1">Observations</span>
                            <p>{data.observations}</p>
                          </div>
                        )}
                        {data.concerns && data.concerns.length > 0 && (
                          <div>
                            <span className="text-text-secondary block mb-1">Concerns</span>
                            <ul className="list-disc pl-5 space-y-1 text-text-primary">
                              {data.concerns.map((c: string, i: number) => <li key={i}>{c}</li>)}
                            </ul>
                          </div>
                        )}
                        {data.suggestions && data.suggestions.length > 0 && (
                          <div>
                            <span className="text-text-secondary block mb-1">Suggestions</span>
                            <ul className="space-y-2">
                              {data.suggestions.map((s: string, i: number) => (
                                <li key={i} className="flex items-start">
                                  <CheckCircle2 className="w-4 h-4 text-accent mr-2 mt-0.5 shrink-0" />
                                  <span>{s}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {data.routine && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <div className="bg-surface p-4 rounded-lg border border-border">
                              <span className="font-medium text-accent mb-2 block">Morning Routine</span>
                              <ul className="list-decimal pl-4 space-y-1 text-text-secondary">
                                {data.routine.morning?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                              </ul>
                            </div>
                            <div className="bg-surface p-4 rounded-lg border border-border">
                              <span className="font-medium text-accent mb-2 block">Evening Routine</span>
                              <ul className="list-decimal pl-4 space-y-1 text-text-secondary">
                                {data.routine.evening?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-12 p-4 bg-surface-2 rounded-xl text-xs text-text-secondary text-center">
            {result.disclaimer}
          </div>
        </div>

      </div>
    </div>
  );
}
