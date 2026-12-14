// Coalesce seeks while the decoder is busy. A fast swipe only has to decode
// the latest position, even when the visitor reverses direction.
export function scrub(video: HTMLVideoElement, src: string, ready: (visible: boolean) => void) {
  let progress = 0;
  let visible = false;
  function show(value: boolean) {
    if (visible === value) return;
    visible = value;
    ready(value);
  }
  function seek() {
    if (video.error || !Number.isFinite(video.duration) || video.seeking) return;
    const time = Math.min(progress * video.duration, Math.max(0, video.duration - 0.002));
    if (Math.abs(time - video.currentTime) > 0.001) video.currentTime = time;
    else if (video.readyState >= 2) show(true);
  }
  const fail = () => show(false);
  video.addEventListener("loadeddata", seek);
  video.addEventListener("seeked", seek);
  video.addEventListener("error", fail);
  video.preload = "auto";
  video.src = src;
  return {
    set(p: number) {
      progress = Math.max(0, Math.min(1, p));
      seek();
    },
    dispose() {
      video.removeEventListener("loadeddata", seek);
      video.removeEventListener("seeked", seek);
      video.removeEventListener("error", fail);
      video.removeAttribute("src");
      video.load();
      ready(false);
    },
  };
}
