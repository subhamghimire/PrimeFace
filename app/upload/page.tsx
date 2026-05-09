"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { UploadCloud, X, AlertCircle, ShieldCheck } from "lucide-react";

export default function UploadPage() {
  const router = useRouter();
  const [preview, setPreview] = useState<string | null>(null);
  const [gender, setGender] = useState<string>("unspecified");
  const [isDragging, setIsDragging] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (selectedFile: File | null) => {
    if (!selectedFile) return;
    
    // Check if it's an image
    if (!selectedFile.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG).");
      return;
    }
    
    // Check size (< 5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File is too large. Please upload an image under 5MB.");
      return;
    }

    setError(null);
    
    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleAnalyze = async () => {
    if (!preview) return;
    setIsLoading(true);
    setError(null);
    
    try {
      // Navigate to analyzing loading screen immediately so it feels fast
      // We will actually do the API call here, or we can pass the data via context/storage
      // For simplicity in this demo, let's just make the API call here and navigate on success
      
      const base64Data = preview.split(",")[1];
      
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: base64Data,
          gender,
        }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to analyze image");
      }
      
      // Since we don't have a real DB results page yet, let's redirect to a temp results page
      // In a full implementation, we'd go to /results/[id]
      // For now, we will save the result to localStorage and go to /results/latest
      localStorage.setItem("facecare_latest_result", JSON.stringify(data.result));
      localStorage.setItem("facecare_latest_image", preview);
      router.push(`/results/latest`);
      
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred during analysis.");
      setIsLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-[calc(100vh-4rem)]">
      <div className="w-full max-w-xl bg-surface border border-border rounded-2xl p-8 shadow-2xl">
        <h1 className="text-3xl font-heading font-bold text-center mb-2">Upload Headshot</h1>
        <p className="text-text-secondary text-center mb-8">
          Use a clear, well-lit frontal headshot for best results.
        </p>

        {error && (
          <div className="flex items-center space-x-2 bg-attention-elevated/10 text-attention-elevated border border-attention-elevated/20 p-3 rounded-lg mb-6 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        )}

        {/* Upload Zone */}
        <div
          className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[280px]
            ${isDragging ? "border-accent bg-accent/5" : "border-border hover:border-text-secondary/50 hover:bg-surface-2"}
            ${preview ? "border-solid border-accent bg-transparent p-2" : ""}
          `}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => !preview && fileInputRef.current?.click()}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
          />

          {preview ? (
            <div className="relative w-full h-[340px] rounded-lg overflow-hidden group">
              <Image
                src={preview}
                alt="Preview"
                fill
                unoptimized
                sizes="(max-width: 768px) 100vw, 512px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button
                  onClick={clearFile}
                  className="bg-red-500 text-white p-3 rounded-full hover:bg-red-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="bg-surface-2 p-4 rounded-full mb-4">
                <UploadCloud className="w-8 h-8 text-accent" />
              </div>
              <p className="text-lg font-medium mb-1">Click or drag and drop</p>
              <p className="text-sm text-text-secondary mb-4">SVG, PNG, JPG or WEBP (max. 5MB)</p>
            </>
          )}
        </div>

        {/* Gender Selection */}
        <div className="mt-8">
          <p className="text-sm font-medium mb-3 text-text-secondary">Tailor analysis for:</p>
          <div className="flex space-x-3">
            {["male", "female", "unspecified"].map((g) => (
              <button
                key={g}
                onClick={() => setGender(g)}
                className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all capitalize border
                  ${gender === g 
                    ? "bg-accent text-background border-accent" 
                    : "bg-surface-2 text-text-secondary border-transparent hover:border-border"
                  }
                `}
              >
                {g === "unspecified" ? "Prefer not to say" : g}
              </button>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          onClick={handleAnalyze}
          disabled={!preview || isLoading}
          className={`w-full mt-8 py-4 rounded-xl font-medium text-lg transition-all flex items-center justify-center
            ${!preview 
              ? "bg-surface-2 text-text-secondary cursor-not-allowed" 
              : "bg-accent text-background hover:bg-accent-hover hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-accent/20"
            }
          `}
        >
          {isLoading ? (
            <span className="flex items-center space-x-2">
              <span className="animate-spin w-5 h-5 border-2 border-background border-t-transparent rounded-full" />
              <span>Analyzing Face...</span>
            </span>
          ) : (
            "Analyze My Face"
          )}
        </button>

        <p className="text-xs text-text-secondary text-center mt-6 flex items-center justify-center">
          <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
          Your photo is processed by AI and not stored.
        </p>
      </div>
    </div>
  );
}
