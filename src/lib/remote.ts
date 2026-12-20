import { addDoc, collection, getDocs, limit, query, serverTimestamp, where } from "firebase/firestore";
import { getDownloadURL, ref as storageRef, uploadBytes } from "firebase/storage";
import type { GalleryItem, Letter, LetterKind } from "../data/content";
import { db, storage } from "./firebase";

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
    addDoc(collection(requireDb(), "letters"), { ...data, approved: false, createdAt: serverTimestamp() })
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

/** رفع الملفات يتطلب ضبط storageBucket وتفعيل Cloud Storage. */
export const STORAGE_ENABLED = Boolean(storage);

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
export const MAX_VIDEO_BYTES = 30 * 1024 * 1024;

/** رفع صورة/فيديو إلى Storage وتسجيله في Firestore بانتظار المراجعة. */
export async function uploadGalleryFile(file: File, title: string, type: "image" | "video"): Promise<void> {
  if (!storage) throw new Error("storage-disabled");
  const ext = (file.name.split(".").pop() || "bin").replace(/[^a-z0-9]/gi, "").slice(0, 5).toLowerCase() || "bin";
  const rand = Math.random().toString(36).slice(2, 10);
  const path = `gallery/${Date.now()}-${rand}.${ext}`;
  const r = storageRef(storage, path);
  await uploadBytes(r, file, { contentType: file.type });
  const src = await getDownloadURL(r);
  await withTimeout(
    addDoc(collection(requireDb(), "gallery"), {
      type,
      src,
      title,
      storagePath: path,
      approved: false,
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
      approved: false,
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
