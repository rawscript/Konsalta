/* Insights feed + newsletter signup for the Our Insights page. */
(() => {
  const safeExternalUrl = (raw) => {
    const val = (raw || "").trim();
    if (!val) return "";
    try {
      const url = new URL(val);
      return url.protocol === "https:" && !url.username && !url.password
        ? url.href
        : "";
    } catch {
      return "";
    }
  };

  const safeImageSrc = (raw) => {
    const val = (raw || "").trim();
    if (!val) return "";
    if (!/^[a-z][a-z\d+.-]*:/i.test(val)) {
      if (
        val.startsWith("//") ||
        val.includes("\\") ||
        val.split("/").includes("..")
      ) {
        return "";
      }
      return val;
    }
    return safeExternalUrl(val);
  };

  const formatDate = (isoDate) => {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return "";
    const parsed = new Date(`${isoDate}T00:00:00Z`);
    if (Number.isNaN(parsed.getTime())) {
      console.warn(`Invalid date format: ${isoDate}`);
      return "";
    }
    return parsed.toLocaleDateString("en-GB", {
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
  };

  const trackPostEvent = (postId, event) => {
    if (!postId || !/^[a-z0-9-]{1,64}$/i.test(postId)) return;
    fetch(`/api/insights/posts/${encodeURIComponent(postId)}/track`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event }),
      keepalive: true,
    }).catch(() => {});
  };

  function createInsightCard(post, index, followUrl) {
    const article = document.createElement("article");
    article.className = `linkedin-post${index === 0 ? " linkedin-post--featured" : ""}`;
    if (post.id) article.dataset.postId = post.id;
    article.style.setProperty("--i", index);

    const header = document.createElement("header");
    header.className = "linkedin-post-head";
    const avatar = document.createElement("img");
    avatar.className = "linkedin-avatar";
    avatar.src = "public/Logo-5.png";
    avatar.alt = "";

    const author = document.createElement("div");
    author.className = "linkedin-author-meta";
    const brand = document.createElement("strong");
    brand.textContent = "Konsalta";

    const metaParts = [post.category, formatDate(post.publishedAt)].filter(Boolean);
    const metaLine = document.createElement("span");
    metaLine.className = "linkedin-meta-row";
    const metaText = document.createElement("span");
    metaText.textContent = metaParts.length ? metaParts.join(" · ") : "Konsalta Insights";
    const globeWrap = document.createElement("span");
    globeWrap.className = "linkedin-public";
    globeWrap.setAttribute("aria-hidden", "true");
    globeWrap.innerHTML =
      '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1Zm4.9 6h-2.1a11.4 11.4 0 0 0-.8-3.8A5.52 5.52 0 0 1 12.9 7ZM8 2.5c.65 0 1.4 1.66 1.65 4.5H6.35C6.6 4.16 7.35 2.5 8 2.5ZM3.1 9h2.1c.1 1.37.38 2.68.8 3.8A5.52 5.52 0 0 1 3.1 9Zm2.1-2H3.1A5.52 5.52 0 0 1 6 3.2c-.42 1.12-.7 2.43-.8 3.8ZM8 13.5c-.65 0-1.4-1.66-1.65-4.5h3.3C9.4 11.84 8.65 13.5 8 13.5ZM10 12.8c.42-1.12.7-2.43.8-3.8h2.1a5.52 5.52 0 0 1-2.9 3.8Z" /></svg>';
    metaLine.append(metaText, globeWrap);
    author.append(brand, metaLine);

    const postLink = safeExternalUrl(post.linkUrl) || safeExternalUrl(followUrl);
    header.append(avatar, author);

    if (postLink) {
      const more = document.createElement("a");
      more.className = "linkedin-more";
      more.href = postLink;
      more.target = "_blank";
      more.rel = "noopener noreferrer";
      more.setAttribute("aria-label", `Open ${post.title || "post"}`);
      more.innerHTML =
        '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" /></svg>';
      
      const clickHandler = () => trackPostEvent(post.id, "click");
      const debouncedClick = (() => {
        let timeout;
        return () => {
          clearTimeout(timeout);
          timeout = setTimeout(clickHandler, 100);
        };
      })();
      more.addEventListener("click", debouncedClick);
      header.append(more);
    }

    const copy = document.createElement("p");
    copy.className = "linkedin-post-copy";
    const title = document.createElement("strong");
    title.textContent = post.title;
    copy.append(title, document.createTextNode(post.body));
    article.append(header, copy);

    const imgSrc = safeImageSrc(post.imageUrl);
    if (imgSrc) {
      const media = postLink ? document.createElement("a") : document.createElement("div");
      media.className = "linkedin-post-media";
      if (postLink) {
        media.href = postLink;
        media.target = "_blank";
        media.rel = "noopener noreferrer";
        media.setAttribute("aria-label", `Open ${post.title}`);
        const clickHandler = () => trackPostEvent(post.id, "click");
        const debouncedClick = (() => {
          let timeout;
          return () => {
            clearTimeout(timeout);
            timeout = setTimeout(clickHandler, 100);
          };
        })();
        media.addEventListener("click", debouncedClick);
      }
      const image = document.createElement("img");
      image.src = imgSrc;
      image.alt = post.imageAlt || post.title || "";
      image.loading = "lazy";
      image.addEventListener("error", () => media.remove(), { once: true });
      media.append(image);
      article.append(media);
    }

    if (postLink) {
      const footer = document.createElement("footer");
      footer.className = "linkedin-post-actions linkedin-post-actions--single";
      const readLink = document.createElement("a");
      readLink.href = postLink;
      readLink.target = "_blank";
      readLink.rel = "noopener noreferrer";
      readLink.textContent = "Read full insight →";
      const clickHandler = () => trackPostEvent(post.id, "click");
      const debouncedClick = (() => {
        let timeout;
        return () => {
          clearTimeout(timeout);
          timeout = setTimeout(clickHandler, 100);
        };
      })();
      readLink.addEventListener("click", debouncedClick);
      footer.append(readLink);
      article.append(footer);
    }

    return article;
  }

  async function loadInsightsPosts() {
    const feed = document.querySelector("#insights-posts");
    if (!feed) return;
    
    feed.classList.add("is-loading");
    
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      
      const response = await fetch("/api/insights/content", { signal: controller.signal });
      clearTimeout(timer);
      
      if (!response.ok) throw new Error("Unable to load Insights posts.");
      const content = await response.json();
      const followLink = document.querySelector("#linkedin-follow");
      const safeFollow = safeExternalUrl(content.followUrl);
      if (followLink && safeFollow) followLink.href = safeFollow;
      
      feed.classList.remove("is-loading");
      
      if (!Array.isArray(content.posts) || !content.posts.length) {
        // Show empty state
        const emptyState = document.createElement("div");
        emptyState.className = "linkedin-feed-empty";
        emptyState.innerHTML = `
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
            <path d="M19 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1m2 13a2 2 0 0 1-2-2V7m2 13a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2m-10-3H9m-4 8h8m-8 4h4" />
          </svg>
          <h3>No insights yet</h3>
          <p>We're currently assembling our first insights. Follow us on LinkedIn to stay updated, or sign up above for email delivery.</p>
        `;
        feed.replaceChildren(emptyState);
        return;
      }

      const cards = content.posts.map((post, index) =>
        createInsightCard(post, index, safeFollow),
      );
      feed.replaceChildren(...cards);

      if ("IntersectionObserver" in window) {
        const seen = new Set();
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              const postId = entry.target.dataset.postId;
              if (postId && !seen.has(postId)) {
                seen.add(postId);
                trackPostEvent(postId, "view");
              }
              observer.unobserve(entry.target);
            });
          },
          { threshold: 0.15 },
        );
        cards.forEach((card) => {
          if (card.dataset.postId) observer.observe(card);
        });
      }
    } catch (error) {
      feed.classList.remove("is-loading");
      if (error.name === "AbortError") {
        console.warn("Insights API request timed out; showing defaults.");
      } else {
        console.warn("Could not load edited Insights posts; showing defaults.", error);
      }
    }
  }

  loadInsightsPosts();

  const form = document.querySelector(".signup");
  if (!form) return;
  const input = form.querySelector("input");
  const consent = form.querySelector('input[name="consent"]');
  const button = form.querySelector("button");
  const note = form.querySelector(".signup-note");
  const invalidApiResponseMessage =
    "Newsletter signup is temporarily unavailable because the server returned a webpage instead of a service response. Please try again later or contact the site administrator; the newsletter API route may need to be configured by the host.";
  const say = (msg, cls) => {
    note.textContent = msg;
    note.className = "signup-note " + (cls || "");
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      say("Please enter a valid email address.", "is-err");
      input.focus();
      return;
    }
    if (!consent.checked) {
      say("Please consent to receive newsletter emails.", "is-err");
      consent.focus();
      return;
    }
    button.disabled = true;
    button.classList.add("btn-loading");
    const originalText = button.querySelector(".btn-text").textContent;
    button.querySelector(".btn-text").textContent = "Sending";
    
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consent: consent.checked }),
      });
      const contentType = response.headers.get("content-type") || "";
      if (!/\bjson\b/i.test(contentType)) {
        throw new Error(invalidApiResponseMessage);
      }

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error(invalidApiResponseMessage);
      }
      if (!response.ok) {
        throw new Error(
          result.error || "Newsletter signup could not be completed.",
        );
      }
      form.reset();
      say(result.message, "is-ok");
    } catch (error) {
      say(
        error.message || "Something went wrong. Please try again in a moment.",
        "is-err",
      );
    } finally {
      button.disabled = false;
      button.classList.remove("btn-loading");
      button.querySelector(".btn-text").textContent = originalText;
    }
  });
})();
