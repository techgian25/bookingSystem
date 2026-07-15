"use client";

import { useEffect, useState } from "react";

import { amenities } from "@/data/venue-data";
import { FormCard } from "@/components/ui/form-card";

const STORAGE_KEY = "venue_amenities";

interface SharingLinks {
  facebook: string;
  instagram: string;
  whatsapp: string;
  youtube: string;
}

export function AmenitiesSharing() {
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>([]);
  const [addOther, setAddOther] = useState("");

  const [sharing, setSharing] = useState<SharingLinks>({
    facebook: "",
    instagram: "",
    whatsapp: "",
    youtube: "",
  });

  const [loading, setLoading] = useState(false);

  // ------------------------
  // Load Local Storage
  // ------------------------
  useEffect(() => {
    const data = localStorage.getItem(STORAGE_KEY);

    if (data) {
      const parsed = JSON.parse(data);

      setSelectedAmenities(parsed.selectedAmenities || []);
      setAddOther(parsed.addOther || "");
      setSharing(
        parsed.sharing || {
          facebook: "",
          instagram: "",
          whatsapp: "",
          youtube: "",
        }
      );
    }
  }, []);

  // ------------------------
  // Save Local Storage
  // ------------------------
  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        selectedAmenities,
        addOther,
        sharing,
      })
    );
  }, [selectedAmenities, addOther, sharing]);

  // ------------------------
  // Checkbox
  // ------------------------
  const toggleAmenity = (amenity: string) => {
    setSelectedAmenities((prev) =>
      prev.includes(amenity)
        ? prev.filter((item) => item !== amenity)
        : [...prev, amenity]
    );
  };

  // ------------------------
  // Sharing Inputs
  // ------------------------
  const handleSharingChange = (
    key: keyof SharingLinks,
    value: string
  ) => {
    setSharing((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // ------------------------
  // Save API
  // ------------------------
  const handleSave = async () => {
    setLoading(true);

    const payload = {
      selectedAmenities,
      addOther,
      sharing,
    };

    try {
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/posts",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();

      console.log("Response", data);

      alert("Saved Successfully!");

      // later
      // router.push("/next-page");
    } catch (error) {
      console.error(error);
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // ------------------------
  // Clear
  // ------------------------
  const handleClear = () => {
    setSelectedAmenities([]);
    setAddOther("");

    setSharing({
      facebook: "",
      instagram: "",
      whatsapp: "",
      youtube: "",
    });

    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <div className="space-y-8">
      {/* Amenities */}

      <FormCard
        title="Amenities"
        description="Add details about facilities and features available at your venue"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {amenities.map((amenity) => (
            <label
              key={amenity}
              className="flex items-center gap-3 rounded-lg border p-4 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selectedAmenities.includes(amenity)}
                onChange={() => toggleAmenity(amenity)}
              />

              <span>{amenity}</span>
            </label>
          ))}
        </div>

        <div className="mt-6">
          <label className="block mb-2 font-medium">
            Add Other Amenities
          </label>

          <input
            type="text"
            value={addOther}
            onChange={(e) => setAddOther(e.target.value)}
            placeholder="Enter Amenities"
            className="w-full rounded-md border px-4 py-2"
          />
        </div>
      </FormCard>

      {/* Sharing */}

      <FormCard
        title="Sharing"
        description="Share your venue details across social media"
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label className="block mb-2">Facebook Link</label>

            <input
              type="url"
              placeholder="https://facebook.com/"
              value={sharing.facebook}
              onChange={(e) =>
                handleSharingChange("facebook", e.target.value)
              }
              className="w-full rounded-md border px-4 py-2"
            />
          </div>

          <div>
            <label className="block mb-2">Instagram Link</label>

            <input
              type="url"
              placeholder="https://instagram.com/"
              value={sharing.instagram}
              onChange={(e) =>
                handleSharingChange("instagram", e.target.value)
              }
              className="w-full rounded-md border px-4 py-2"
            />
          </div>

          <div>
            <label className="block mb-2">Whatsapp Link</label>

            <input
              type="url"
              placeholder="https://wa.me/"
              value={sharing.whatsapp}
              onChange={(e) =>
                handleSharingChange("whatsapp", e.target.value)
              }
              className="w-full rounded-md border px-4 py-2"
            />
          </div>

          <div>
            <label className="block mb-2">Youtube Link</label>

            <input
              type="url"
              placeholder="https://youtube.com/"
              value={sharing.youtube}
              onChange={(e) =>
                handleSharingChange("youtube", e.target.value)
              }
              className="w-full rounded-md border px-4 py-2"
            />
          </div>
        </div>

        {/* Buttons */}


      </FormCard>
      <div className="mt-8 flex justify-end gap-3">
        <button
          type="button"
          onClick={handleClear}
          className="rounded-md border px-5 py-2"
        >
          Clear
        </button>

        <button
          type="button"
          onClick={handleSave}
          disabled={loading}
          className="rounded-md bg-green-600 px-6 py-2 text-white hover:bg-green-700 disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save and Continue"}
        </button>
      </div>
    </div>
  );
}
