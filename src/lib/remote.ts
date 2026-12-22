import { addDoc, collection, getDocs, limit, query, serverTimestamp, where } from "firebase/firestore";
import type { GalleryItem, Letter, LetterKind } from "../data/content";
import { db } from "./firebase";

const TIMEOUT_MS = 10000;

/** Firestore لا يرفض الكتابة عند انقطاع الإنترنت بل ينتظر، لذا نضع مهلة. */
function withTimeout<T>(p: Promise<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), TIMEOUT_MS);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      }
    );
  });
}

function requireDb() {
  if (!db) throw new Error("firebase-disabled");
  return db;
}

/** حفظ «مشاركة» (كتابة فقط — لا يقرؤها الزوار). */
export async function saveShare(data: { name: string; message: string; phrase: string }): Promise<string> {
  const ref = await withTimeout(
    addDoc(collection(requireDb(), "shares"), { ...data, createdAt: serverTimestamp() })
  );
  return ref.id;
}

/** حفظ رسالة للجدار؛ تُحفظ بحالة approved=false ولا تظهر للزوار إلا بعد مراجعتها. */
export async function saveLetter(data: { kind: LetterKind; text: string; from: string }): Promise<string> {
  const ref = await withTimeout(
    addDoc(collection(requireDb(), "letters"), { ...data, approved: true, createdAt: serverTimestamp() })
  );
  return ref.id;
}

/** جلب الرسائل المعتمدة فقط لعرضها على الجدار. */
export async function fetchApprovedLetters(): Promise<Letter[]> {
  const snap = await withTimeout(
    getDocs(query(collection(requireDb(), "letters"), where("approved", "==", true), limit(60)))
  );
  return snap.docs.map((d) => {
    const v = d.data() as { kind: LetterKind; text: string; from: string };
    return { id: d.id, kind: v.kind, text: v.text, from: v.from };
  });
}

const CLOUD_NAME = (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined)?.trim();
const UPLOAD_PRESET = (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined)?.trim();

export const STORAGE_ENABLED = Boolean(CLOUD_NAME && UPLOAD_PRESET);

export const GALLERY_ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;

export async function uploadGalleryFile(file: File, title: string, type: "image" | "video"): Promise<void> {
  if (!CLOUD_NAME || !UPLOAD_PRESET) throw new Error("upload-disabled");
  const form = new FormData();
  form.append("file", file);
  form.append("upload_preset", UPLOAD_PRESET);
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), 120000);
  let res: Response;
  try {
    res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${type}/upload`, {
      method: "POST",
      body: form,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(t);
  }
  if (!res.ok) throw new Error("upload-failed");
  const out = (await res.json()) as { secure_url?: string; public_id?: string };
  if (!out.secure_url) throw new Error("upload-failed");
  await withTimeout(
    addDoc(collection(requireDb(), "gallery"), {
      type,
      src: out.secure_url,
      title,
      storagePath: (out.public_id ?? "").slice(0, 300),
      approved: true,
      createdAt: serverTimestamp(),
    })
  );
}

/** حفظ رابط صورة/فيديو خارجي بانتظار المراجعة. */
export async function saveGalleryLink(data: { type: "image" | "video"; src: string; title: string }): Promise<void> {
  await withTimeout(
    addDoc(collection(requireDb(), "gallery"), {
      ...data,
      storagePath: "",
      approved: true,
      createdAt: serverTimestamp(),
    })
  );
}

/** المواد المعتمدة فقط لعرضها في المعرض. */
export async function fetchApprovedGallery(): Promise<GalleryItem[]> {
  const snap = await withTimeout(
    getDocs(query(collection(requireDb(), "gallery"), where("approved", "==", true), limit(60)))
  );
  return snap.docs.map((d) => {
    const v = d.data() as { type: "image" | "video"; src: string; title: string };
    return { id: d.id, type: v.type, src: v.src, title: v.title };
  });
}

import { deleteDoc, doc } from "firebase/firestore";
export async function deleteEntry(kind: "shares" | "letters" | "gallery", id: string): Promise<void> {
  await deleteDoc(doc(requireDb(), kind, id));
}
