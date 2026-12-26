export function initBlogPreview() {
  const posts = [...document.querySelectorAll("[data-blog-post][data-blog-cover]")];
  if (!posts.length || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const preview = document.createElement("img");
  preview.alt = "";
  preview.setAttribute("aria-hidden", "true");
  preview.className =
    "pointer-events-none fixed z-50 aspect-[1200/630] w-64 rounded-sm border bg-white object-cover opacity-0 shadow-lg motion-safe:transition-opacity motion-safe:duration-150";
  preview.style.left = "0px";
  preview.style.top = "0px";
  document.body.append(preview);

  const place = (event) => {
    const { offsetWidth: width, offsetHeight: height } = preview;
    preview.style.left = `${Math.min(event.clientX + 16, window.innerWidth - width - 8)}px`;
    preview.style.top = `${Math.min(event.clientY + 16, window.innerHeight - height - 8)}px`;
  };

  for (const post of posts) {
    post.addEventListener("pointerenter", (event) => {
      preview.src = post.dataset.blogCover;
      place(event);
      preview.style.opacity = "1";
    });
    post.addEventListener("pointermove", place);
    post.addEventListener("pointerleave", () => {
      preview.style.opacity = "0";
    });
  }
}
