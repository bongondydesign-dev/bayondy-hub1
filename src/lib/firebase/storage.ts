"use client";

import { getFirebaseApp, isFirebaseStorageConfigured } from "./config";

/** Réexport pratique pour les composants d'administration. */
export { isFirebaseStorageConfigured };

/**
 * Firebase Storage — téléversement d'images contrôlé (§14 du brief).
 *
 * Ce module n'est PAS encore consommé par le site public : il prépare
 * le panneau /admin (deuxième étape). Le public ne peut que LIRE les
 * images ; toute écriture passe par un administrateur authentifié
 * (storage.rules) ou le console/Admin SDK.
 *
 * VALIDATION : seuls jpg / jpeg / png / webp passent, taille maximale
 * 2 Mo, nom de fichier unique généré côté code (jamais le nom fourni
 * par l'utilisateur) — aucune téléversement arbitraire.
 *
 * PLAN SPARK — À LIRE AVANT D'UTILISER :
 * depuis octobre 2024, Firebase ne provisionne le bucket Storage par
 * défaut QUE sur les projets associés à Blaze (le bucket reste gratuit
 * dans les quotas). Si votre projet Spark n'a pas de bucket, laissez
 * `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` vide et utilisez les champs
 * d'URL d'image (logoUrl / coverImageUrl) qui acceptent tout lien
 * https — aucune fonctionnalité du site n'en dépend.
 */

const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2 Mo

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp"]);

export interface UploadValidation {
  ok: boolean;
  reason?: string;
}

/** Validation locale, avant tout appel réseau. */
export function validateImageFile(file: File): UploadValidation {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    return { ok: false, reason: `Extension non autorisée : .${extension} (jpg, jpeg, png, webp uniquement)` };
  }
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return { ok: false, reason: `Type non autorisé : ${file.type || "inconnu"} (jpg, png, webp uniquement)` };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return { ok: false, reason: `Fichier trop lourd : ${(file.size / 1024 / 1024).toFixed(2)} Mo (max 2 Mo)` };
  }
  return { ok: true };
}

/**
 * Téléverse une image validée sous `{folder}/{timestamp}-{uuid}.{ext}`.
 * Dossiers prévus : `resources/`, `projects/`, `categories/`.
 * Renvoie l'URL de téléchargement publique, prête pour logoUrl /
 * coverImageUrl. Rejette avec un message lisible si non configuré ou
 * non autorisé par les règles.
 */
export async function uploadResourceImage(
  folder: "resources" | "projects" | "categories",
  file: File,
): Promise<string> {
  if (!isFirebaseStorageConfigured()) {
    throw new Error(
      "Firebase Storage n'est pas configuré (NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET vide) — utilisez une URL d'image ou configurez le bucket.",
    );
  }

  const validation = validateImageFile(file);
  if (!validation.ok) {
    throw new Error(validation.reason ?? "Fichier invalide");
  }

  const app = getFirebaseApp();
  if (!app) throw new Error("Firebase non initialisé");

  const { getStorage, ref, uploadBytes, getDownloadURL } = await import(
    "firebase/storage"
  );
  const storage = getStorage(app, process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const uniqueName = `${Date.now()}-${globalThis.crypto.randomUUID()}.${extension}`;
  const objectRef = ref(storage, `${folder}/${uniqueName}`);

  await uploadBytes(objectRef, file, {
    contentType: file.type,
    cacheControl: "public, max-age=31536000",
  });
  return getDownloadURL(objectRef);
}

/** Progression d'un téléversement, en pourcentage (0-100). */
export type UploadProgressHandler = (percent: number) => void;

/**
 * Téléversement avec progression (ADMIN §15) — uploadBytesResumable
 * + notification à chaque instantané. Mêmes validations strictes que
 * `uploadResourceImage`.
 */
export async function uploadResourceImageWithProgress(
  folder: "resources" | "projects" | "categories",
  file: File,
  onProgress: UploadProgressHandler,
): Promise<string> {
  if (!isFirebaseStorageConfigured()) {
    throw new Error(
      "Firebase Storage n'est pas configuré (NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET vide) — utilisez une URL d'image ou configurez le bucket.",
    );
  }

  const validation = validateImageFile(file);
  if (!validation.ok) {
    throw new Error(validation.reason ?? "Fichier invalide");
  }

  const app = getFirebaseApp();
  if (!app) throw new Error("Firebase non initialisé");

  const {
    getStorage,
    ref,
    uploadBytesResumable,
    getDownloadURL,
  } = await import("firebase/storage");
  const storage = getStorage(app, process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
  const uniqueName = `${Date.now()}-${globalThis.crypto.randomUUID()}.${extension}`;
  const objectRef = ref(storage, `${folder}/${uniqueName}`);

  const task = uploadBytesResumable(objectRef, file, {
    contentType: file.type,
    cacheControl: "public, max-age=31536000",
  });

  return new Promise<string>((resolve, reject) => {
    task.on(
      "state_changed",
      (snapshot) => {
        const percent = Math.round(
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100,
        );
        onProgress(Number.isFinite(percent) ? Math.min(100, percent) : 0);
      },
      (error) => {
        const messages: Record<string, string> = {
          "storage/unauthorized": "Téléversement refusé : compte non administrateur.",
          "storage/canceled": "Téléversement annulé.",
          "storage/retry-limit-exceeded": "Réseau instable — réessayez.",
        };
        reject(
          new Error(
            messages[error.code] ?? "Téléversement impossible — réessayez.",
          ),
        );
      },
      () => {
        getDownloadURL(task.snapshot.ref)
          .then(resolve)
          .catch(() => reject(new Error("URL de téléchargement indisponible.")));
      },
    );
  });
}
