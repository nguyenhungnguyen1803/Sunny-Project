"use client";
import Image from "next/image";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

/**
 * Uploads into `<bucket>/<userId>/<uuid>.<ext>` (Storage RLS only allows the
 * user's own folder). Public buckets yield public URLs; private buckets yield
 * the object path (the server signs it when staff need to see it).
 */
export function ImageUploader({
  bucket,
  userId,
  value,
  onChange,
  max = 5,
}: {
  bucket: "reviews" | "returns" | "avatars";
  userId: string;
  value: { ref: string; preview: string }[];
  onChange: (next: { ref: string; preview: string }[]) => void;
  max?: number;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isPublic = bucket !== "returns";

  async function upload(files: File[]) {
    setUploading(true);
    setError(null);
    const supabase = createClient();
    const added: { ref: string; preview: string }[] = [];
    for (const file of files.slice(0, max - value.length)) {
      if (file.size > 5 * 1024 * 1024) {
        setError(`${file.name} lớn hơn 5MB`);
        continue;
      }
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${userId}/${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from(bucket).upload(path, file, { contentType: file.type });
      if (error) {
        setError(`Không tải được ${file.name}`);
        continue;
      }
      const preview = URL.createObjectURL(file);
      added.push({ ref: isPublic ? supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl : path, preview });
    }
    onChange([...value, ...added]);
    setUploading(false);
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {value.map((img, i) => (
          <div key={img.ref} className="relative size-16 overflow-hidden rounded-md bg-zinc-100">
            <Image src={img.preview} alt="" fill sizes="64px" className="object-cover" unoptimized />
            <button
              type="button"
              aria-label="Xoá ảnh"
              onClick={() => onChange(value.filter((_, j) => j !== i))}
              className="absolute right-0.5 top-0.5 rounded-full bg-black/60 px-1.5 text-xs text-white"
            >
              ✕
            </button>
          </div>
        ))}
        {value.length < max && (
          <label className="flex size-16 cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-zinc-300 text-xs text-zinc-500 hover:border-brand">
            {uploading ? "…" : "+ Ảnh"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              hidden
              disabled={uploading}
              onChange={(e) => {
                const files = Array.from(e.target.files ?? []);
                e.target.value = "";
                if (files.length) void upload(files);
              }}
            />
          </label>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
