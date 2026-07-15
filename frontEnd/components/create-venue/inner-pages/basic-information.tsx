"use client";

import { Camera, X, Info } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { FormCard } from "@/components/ui/form-card";
import { UploadBox } from "../upload-box-component";

type UploadedImage = {
  id: string;
  file: File;
  preview: string;
};

type VenueDraft = {
  title: string;
  about: string;
  address: string;
  mapLink: string;
  images: { name: string; type: string }[];
  videoFile: { name: string; type: string } | null;
};

export function BasicInformation() {
  const [title, setTitle] = useState("");
  const [about, setAbout] = useState("");
  const [address, setAddress] = useState("");
  const [mapLink, setMapLink] = useState("");
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [apiTime, setApiTime] = useState<string | null>(null);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("venueDraft");
    if (stored) {
      try {
        const draft = JSON.parse(stored) as VenueDraft;
        setTitle(draft.title ?? "");
        setAbout(draft.about ?? "");
        setAddress(draft.address ?? "");
        setMapLink(draft.mapLink ?? "");
      } catch {
        // ignore invalid saved draft
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      images.forEach((image) => URL.revokeObjectURL(image.preview));
    };
  }, [images]);

  const fieldClassName = useMemo(
    () =>
      "field w-full rounded-md border px-3 py-2 text-sm outline-none transition focus:ring-2 focus:ring-brand-100",
    [],
  );

  const showFieldError = (field: string) => Boolean(errors[field]);

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!title.trim()) nextErrors.title = "Venue title is required.";
    if (!about.trim()) nextErrors.about = "About venue is required.";
    if (images.length === 0) nextErrors.images = "Upload at least one venue image.";
    if (!videoFile) nextErrors.videoFile = "Upload a venue video.";
    if (!address.trim()) nextErrors.address = "Address is required.";
    if (!mapLink.trim()) nextErrors.mapLink = "Google map link is required.";

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const saveDraft = () => {
    const draft: VenueDraft = {
      title,
      about,
      address,
      mapLink,
      images: images.map((image) => ({ name: image.file.name, type: image.file.type })),
      videoFile: videoFile ? { name: videoFile.name, type: videoFile.type } : null,
    };
    localStorage.setItem("venueDraft", JSON.stringify(draft));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files?.length) return;

    const selectedFiles = Array.from(files).slice(0, 5 - images.length);
    const nextImages = selectedFiles.map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((current) => {
      const combined = [...current, ...nextImages].slice(0, 5);
      return combined;
    });
    event.target.value = "";
  };

  const handleVideoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setVideoFile(file);
    event.target.value = "";
  };

  const removeImage = (id: string) => {
    setImages((current) => current.filter((image) => image.id !== id));
  };

  const openImagePicker = () => imageInputRef.current?.click();
  const openVideoPicker = () => videoInputRef.current?.click();

  const isEmbeddableMapLink = (link: string) => {
    try {
      const url = new URL(link);
      return url.hostname.endsWith("google.com") && url.pathname.startsWith("/maps/embed");
    } catch {
      return false;
    }
  };

  const handleOpenMap = () => {
    if (!mapLink) return;
    window.open(mapLink, "_blank", "noopener,noreferrer");
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage(null);
    setApiTime(null);

    if (!validate()) {
      setMessage("Please fill all mandatory fields.");
      return;
    }

    setSubmitting(true);
    saveDraft();

    const dummyApiResponse = await new Promise<{ status: string; serverTime: string }>((resolve) => {
      window.setTimeout(() => {
        resolve({ status: "success", serverTime: new Date().toISOString() });
      }, 800);
    });

    setApiTime(dummyApiResponse.serverTime);
    setMessage("Venue details saved locally and submitted to the dummy API.");
    setSubmitting(false);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
      <form onSubmit={handleSubmit} className="space-y-6">
        <FormCard title="Basic Information" description="Add basic details about your venue" active>
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <label className="label" htmlFor="venue-title">
                Venue Title <span className="required">*</span>
              </label>
              <input
                id="venue-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                className={`${fieldClassName} ${showFieldError("title") ? "border-red-500 ring-red-100 focus:border-red-500" : "border-line focus:border-brand-500"}`}
                placeholder="Enter venue title"
              />
              {errors.title ? <p className="mt-2 text-sm text-red-600">{errors.title}</p> : null}

              <label className="label mt-5" htmlFor="about-venue">
                About Venue <span className="required">*</span>
              </label>
              <textarea
                id="about-venue"
                value={about}
                onChange={(event) => setAbout(event.target.value)}
                className={`${fieldClassName} min-h-[195px] resize-y border-line text-sm focus:border-brand-500 focus:ring-brand-100 ${showFieldError("about") ? "border-red-500 ring-red-100" : ""}`}
                placeholder="Describe the venue, facilities, and atmosphere."
              />
              {errors.about ? <p className="mt-2 text-sm text-red-600">{errors.about}</p> : null}
            </div>

            <div>
              <label className="label">
                Venue Pictures <span className="required">*</span>
              </label>
              <div className="flex items-center gap-3">
                <UploadBox label="Upload images" onClick={openImagePicker} />
              </div>
              <p className="mt-2 text-xs text-muted">Maximum 5 images. No image selected by default.</p>
              {errors.images ? <p className="mt-2 text-sm text-red-600">{errors.images}</p> : null}
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={handleImageUpload}
              />
              <div className="mt-5 gap-3 flex">
                {images.map((image) => (
                  <div key={image.id} className="relative overflow-hidden rounded-md max-w-[100px] border border-line bg-slate-100">
                    <img src={image.preview} alt={image.file.name} className="min-h-[60px] w-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removeImage(image.id)}
                      className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-white text-slate-500 transition hover:bg-slate-200"
                      aria-label="Remove image"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="mt-6">
                <label className="label">
                  Venue Video <span className="required">*</span> <Info className="inline h-3.5 w-3.5" />
                </label>
                <div className="flex items-center gap-3">
                  <UploadBox label="Upload video" onClick={openVideoPicker} />
                </div>
                <input
                  ref={videoInputRef}
                  type="file"
                  accept="video/*"
                  className="hidden"
                  onChange={handleVideoUpload}
                />
                {videoFile ? <p className="mt-2 text-sm text-slate-700">Selected video: {videoFile.name}</p> : <p className="mt-2 text-sm text-slate-500">No video selected.</p>}
                {errors.videoFile ? <p className="mt-2 text-sm text-red-600">{errors.videoFile}</p> : null}
              </div>
            </div>
          </div>
        </FormCard>

        <FormCard title="Location" description="Add location details of your venue">
          <div className="grid gap-5 lg:grid-cols-2">
            <div>
              <label className="label" htmlFor="address">
                Address <span className="required">*</span>
              </label>
              <input
                id="address"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                className={`${fieldClassName} ${showFieldError("address") ? "border-red-500 ring-red-100 focus:border-red-500" : "border-line focus:border-brand-500"}`}
                placeholder="Enter full venue address"
              />
              {errors.address ? <p className="mt-2 text-sm text-red-600">{errors.address}</p> : null}

              <label className="label mt-5" htmlFor="map-link">
                Google Map Link <span className="required">*</span>
              </label>
              <input
                id="map-link"
                value={mapLink}
                onChange={(event) => setMapLink(event.target.value)}
                className={`${fieldClassName} ${showFieldError("mapLink") ? "border-red-500 ring-red-100 focus:border-red-500" : "border-line focus:border-brand-500"}`}
                placeholder="Paste Google Maps URL"
              />
              {errors.mapLink ? <p className="mt-2 text-sm text-red-600">{errors.mapLink}</p> : null}
            </div>

            <div>
              <label className="label">
                Select Location on Map <span className="required">*</span>
              </label>
              <div className="flex h-[280px] flex-col overflow-hidden rounded-md border border-line bg-slate-100">
                {mapLink && isEmbeddableMapLink(mapLink) ? (
                  <iframe
                    src={mapLink}
                    title="Venue map preview"
                    className="h-full w-full"
                    sandbox="allow-scripts allow-same-origin allow-popups"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-sm text-slate-500">
                    <img src="/images/map.svg" alt="Map placeholder" className="h-20 w-20 object-contain" />
                    <p>Add a Google Maps embed link to preview the venue location here.</p>
                  </div>
                )}
              </div>
              <div className="mt-3 flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleOpenMap}
                  disabled={!mapLink}
                  className="rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Open Location in Google Maps
                </button>
                <span className="text-xs text-slate-500">If link is not embeddable, it will open in a new tab.</span>
              </div>
            </div>
          </div>
        </FormCard>

        <div className="flex flex-col gap-4 rounded-lg border border-line bg-white p-5 text-sm text-slate-700 shadow-sm">
          <p>All entered venue details are saved to localStorage and submitted to the dummy API on save.</p>
          {apiTime ? <p>Dummy API response time: <strong>{apiTime}</strong></p> : null}
          {message ? <p className="text-sm text-brand-700">{message}</p> : null}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center justify-center rounded-md bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {submitting ? "Saving..." : "Save Venue Details"}
        </button>
      </form>
    </main>
  );
}
