"use client";

// huge inspiration from https://aieradev.medium.com/how-to-capture-video-thumbnails-using-javascript-a-javascript-developers-guide-6b2cc4d5a498
export async function generateThumbnail(video: File): Promise<File | null> {
  const url = URL.createObjectURL(video);
  try {
    const element = document.createElement("video");
    element.muted = true;
    element.playsInline = true;
    element.preload = "metadata";
    element.src = url;

    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(
        () => reject(new Error("Timeout video")),
        10000,
      );
      element.addEventListener(
        "loadedmetadata",
        () => {
          window.clearTimeout(timeout);
          resolve();
        },
        { once: true },
      );
      element.addEventListener(
        "error",
        () => {
          window.clearTimeout(timeout);
          reject(new Error("Eroare video"));
        },
        { once: true },
      );
    });

    const duration = Number.isFinite(element.duration) ? element.duration : 0;
    const target = duration > 0 ? Math.min(duration * 0.1, 1) : 0;
    await new Promise<void>((resolve) => {
      const timeout = window.setTimeout(resolve, 3000);
      const done = () => {
        window.clearTimeout(timeout);
        resolve();
      };
      element.addEventListener("seeked", done, { once: true });
      element.addEventListener("error", done, { once: true });
      if (target > 0) element.currentTime = target;
      else done();
    });

    const canvas = document.createElement("canvas");
    canvas.width = Math.min(element.videoWidth || 480, 480);
    canvas.height = Math.round(canvas.width * (9 / 16));
    const context = canvas.getContext("2d");
    if (!context) return null;

    context.drawImage(element, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.7),
    );
    if (!blob) return null;

    return new File([blob], "thumbnail.jpg", { type: "image/jpeg" });
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
