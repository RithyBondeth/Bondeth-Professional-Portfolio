"use client";

import { useEffect, useRef, type ReactNode } from "react";
import PhotoSwipeLightbox from "photoswipe/lightbox";
import "photoswipe/style.css";
import "./recognition-gallery.css";

type GalleryProps = {
  title: string;
  children: ReactNode;
  labels: {
    closeTitle: string;
    zoomTitle: string;
    arrowPrevTitle: string;
    arrowNextTitle: string;
    errorMsg: string;
  };
};

export function RecognitionGallery({ title, children, labels }: GalleryProps) {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const gallery = container.current!;
    const lightbox = new PhotoSwipeLightbox({
      gallery,
      children: "a[data-pswp-width]",
      pswpModule: () => import("photoswipe"),
      mainClass: "recognition-viewer",
      bgOpacity: 1,
      showHideAnimationType: "zoom",
      showAnimationDuration: 470,
      hideAnimationDuration: 340,
      zoomAnimationDuration: 380,
      easing: "cubic-bezier(.2,.78,.2,1)",
      wheelToZoom: true,
      secondaryZoomLevel: ({ fit }) => fit * 2.5,
      maxZoomLevel: ({ fit }) => Math.max(1, fit * 5),
      paddingFn: ({ x, y }) => {
        const side = x >= 900 ? 80 : 0;
        return { top: 64, bottom: y < 480 ? 12 : 86, left: side, right: side };
      },
      ...labels,
    });

    lightbox.on("uiRegister", () => {
      const viewer = lightbox.pswp!;
      viewer.element?.setAttribute("aria-label", title);
      viewer.element?.setAttribute("aria-modal", "true");
      viewer.ui?.registerElement({
        name: "event-title",
        order: 6,
        onInit(element) {
          element.textContent = title;
        },
      });
      viewer.ui?.registerElement({
        name: "filmstrip",
        appendTo: "root",
        onInit(strip) {
          // Reuse the already-sized card images for navigation.
          const buttons = Array.from(
            gallery.querySelectorAll("a img"),
            (image, index) => {
              const button = document.createElement("button");
              button.type = "button";
              button.setAttribute(
                "aria-label",
                image.getAttribute("alt") || String(index + 1),
              );
              const preview = image.cloneNode(false) as HTMLImageElement;
              preview.alt = "";
              preview.removeAttribute("style");
              preview.removeAttribute("class");
              button.append(preview);
              // A swipe can suppress the browser's next synthetic click.
              // Handle a stationary touch directly, preserving keyboard clicks.
              let touch: PointerEvent | undefined;
              const select = () => {
                if (viewer.currIndex !== index) viewer.goTo(index);
              };
              button.onpointerdown = (event) => {
                touch =
                  event.isPrimary && event.pointerType === "touch"
                    ? event
                    : undefined;
              };
              button.onpointerup = (event) => {
                if (
                  touch?.pointerId === event.pointerId &&
                  Math.hypot(
                    event.clientX - touch.clientX,
                    event.clientY - touch.clientY,
                  ) < 10
                ) {
                  select();
                }
                touch = undefined;
              };
              button.onpointercancel = () => {
                touch = undefined;
              };
              button.onclick = select;
              strip.append(button);
              return button;
            },
          );
          viewer.on("change", () => {
            buttons.forEach((button, index) => {
              button.setAttribute(
                "aria-current",
                String(viewer.currIndex === index),
              );
            });
          });
        },
      });
    });
    lightbox.init();
    return () => lightbox.destroy();
  }, [labels, title]);

  return (
    <div ref={container} className="border-border/50 p-3 sm:p-4 lg:border-r">
      {children}
    </div>
  );
}
