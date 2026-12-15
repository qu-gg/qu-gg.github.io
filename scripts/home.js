/* Direction B homepage data: blog rows, blogroll, social carousel, art grid. */
(() => {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[char]));

  const postClass = (tags) => {
    const tag = tags && tags[0];
    if (tag === "Meta") return "is-meta";
    if (tag === "Session Report") return "is-session";
    return "is-homebrew";
  };

  const dateParts = (value) => {
    const parts = String(value).split("-").map(Number);
    return {
      day: parts[2],
      month: MONTHS[parts[1] - 1] || "",
      year: parts[0]
    };
  };

  const timeAgo = (value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const diff = Date.now() - date.getTime();
    const days = Math.floor(diff / 86400000);
    if (days < 1) {
      const hours = Math.floor(diff / 3600000);
      if (hours < 1) return `${Math.max(1, Math.floor(diff / 60000))}m`;
      return `${hours}h`;
    }
    if (days < 7) return `${days}d`;
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const renderPosts = (posts) => {
    const list = document.getElementById("home-posts");
    if (!list) return;
    if (!posts.length) {
      list.innerHTML = '<li class="d2-empty">No posts yet.</li>';
      return;
    }

    list.innerHTML = posts.slice(0, 5).map((post) => {
      const date = dateParts(post.date);
      const tag = (post.tags && post.tags[0]) || "Post";
      return `
        <li class="${postClass(post.tags)}">
          <div class="d2-when"><b>${esc(date.day)}</b><span>${esc(date.month)} ${esc(date.year)}</span></div>
          <div>
            <p class="d2-kicker">${esc(tag)}</p>
            <h2><a href="blog/posts-html/${esc(post.slug)}.html">${esc(post.title)}</a></h2>
            <p>${esc(post.summary)}</p>
          </div>
        </li>`;
    }).join("");
  };

  const selectDiverse = (posts, count) => {
    const selected = [];
    const authors = new Set();
    for (const post of posts) {
      if (selected.length >= count) break;
      if (!authors.has(post.author)) {
        selected.push(post);
        authors.add(post.author);
      }
    }
    for (const post of posts) {
      if (selected.length >= count) break;
      if (!selected.includes(post)) selected.push(post);
    }
    return selected.sort((a, b) => new Date(b.date) - new Date(a.date));
  };

  const renderBlogroll = (posts) => {
    const list = document.getElementById("home-blogroll");
    if (!list) return;
    const selected = selectDiverse(posts, 4);
    list.innerHTML = selected.map((post) => `
      <li><a href="${esc(post.link)}">${esc(post.title)}</a><span>${esc(post.author)} · ${esc(timeAgo(post.date))}</span></li>
    `).join("");
  };

  const postUrl = (post) => {
    if (post.source === "artstation") return post.link || `https://www.artstation.com/${post.author.handle}`;
    return `https://bsky.app/profile/${post.author.handle}/post/${post.uri.split("/").pop()}`;
  };

  const firstImage = (post) => {
    const embed = post.embed;
    if (!embed) return null;
    if (embed.images && embed.images.length) return embed.images[0];
    if (embed.media && embed.media.images && embed.media.images.length) return embed.media.images[0];
    return null;
  };

  const externalEmbed = (post) => {
    const embed = post.embed;
    if (!embed) return null;
    if (embed.type === "external") return embed;
    if (embed.type === "recordWithMedia" && embed.media && embed.media.type === "external") return embed.media;
    return null;
  };

  const domainFor = (value) => {
    try {
      return new URL(value).hostname.replace(/^www\./, "");
    } catch {
      return "";
    }
  };

  const makeSocialPost = (post) => {
    const author = post.author;
    const display = author.displayName || author.handle;
    const image = firstImage(post);
    const external = image ? null : externalEmbed(post);
    const card = document.createElement(external ? "div" : "a");
    card.className = "fc-post" + (image ? "" : " is-text");
    if (!external) {
      card.href = postUrl(post);
      card.target = "_blank";
      card.rel = "noopener";
    }

    const header = document.createElement("header");
    header.className = "fc-who";
    if (author.avatar) {
      const avatar = document.createElement("img");
      avatar.src = author.avatar;
      avatar.alt = "";
      avatar.loading = "lazy";
      avatar.referrerPolicy = "no-referrer";
      header.append(avatar);
    }
    const identity = document.createElement("p");
    const name = document.createElement("b");
    name.textContent = display;
    const handle = document.createElement("span");
    handle.textContent = `${author.handle} · ${timeAgo(post.indexedAt || post.record.createdAt)}`;
    identity.append(name, handle);
    header.append(identity);

    const text = post.record.text || "";
    const copy = document.createElement("p");
    copy.className = "fc-copy";
    copy.textContent = text;
    const meta = document.createElement("p");
    meta.className = "fc-meta";
    meta.textContent = `${post.replyCount || 0} replies · ${post.repostCount || 0} reposts · ${post.likeCount || 0} likes`;

    if (image) {
      const img = document.createElement("img");
      img.className = "fc-img";
      img.src = image.fullsize || image.thumb;
      img.alt = image.alt || `${display}'s post image`;
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      card.append(header, copy, img, meta);
    } else if (external) {
      const postLink = document.createElement("a");
      postLink.className = "fc-postlink";
      postLink.href = postUrl(post);
      postLink.target = "_blank";
      postLink.rel = "noopener";
      postLink.append(header, copy);

      const note = document.createElement("div");
      note.className = "fc-note has-embed";
      const embedLink = document.createElement("a");
      embedLink.className = "fc-embed" + (external.thumb ? "" : " no-thumb");
      embedLink.href = external.uri || postUrl(post);
      embedLink.target = "_blank";
      embedLink.rel = "noopener";
      if (external.thumb) {
        const thumb = document.createElement("img");
        thumb.src = external.thumb;
        thumb.alt = "";
        thumb.loading = "lazy";
        thumb.referrerPolicy = "no-referrer";
        embedLink.append(thumb);
      }
      const embedText = document.createElement("div");
      embedText.className = "fc-embed-text";
      const title = document.createElement("b");
      title.textContent = external.title || external.uri || "External link";
      const domain = document.createElement("span");
      domain.textContent = domainFor(external.uri);
      embedText.append(title, domain);
      embedLink.append(embedText);

      note.append(embedLink);
      card.append(postLink, note, meta);
    } else {
      const note = document.createElement("div");
      note.className = "fc-note";
      note.append(copy);
      card.append(header, note, meta);
    }
    return card;
  };

  const initSocial = (posts) => {
    const carousel = document.querySelector("[data-carousel]");
    if (!carousel) return;
    const track = carousel.querySelector(".fc-track");
    const dots = carousel.querySelector(".fc-dots");
    const count = carousel.querySelector(".fc-count");
    const groups = [];
    for (let i = 0; i < posts.length; i += 3) groups.push(posts.slice(i, i + 3));
    if (!groups.length) {
      carousel.hidden = true;
      return;
    }

    groups.forEach((group, index) => {
      const slide = document.createElement("div");
      slide.className = "fc-slide";
      slide.setAttribute("role", "group");
      slide.setAttribute("aria-roledescription", "slide");
      slide.setAttribute("aria-label", `Slide ${index + 1} of ${groups.length}`);
      group.forEach((post) => slide.append(makeSocialPost(post)));
      track.append(slide);
    });

    const slides = [...track.children];
    let current = 0;

    const go = (next) => {
      current = (next + slides.length) % slides.length;
      track.style.transform = `translateX(-${current * 100}%)`;
      slides.forEach((slide, index) => {
        if (index === current) {
          slide.removeAttribute("inert");
          slide.setAttribute("aria-hidden", "false");
        } else {
          slide.setAttribute("inert", "");
          slide.setAttribute("aria-hidden", "true");
        }
      });
      [...dots.children].forEach((dot, index) => {
        dot.setAttribute("aria-current", index === current ? "true" : "false");
      });
      if (count) count.textContent = `${current + 1} / ${groups.length}`;
    };

    groups.forEach((_, index) => {
      const dot = document.createElement("button");
      dot.className = "fc-dot";
      dot.type = "button";
      dot.setAttribute("aria-label", `Show slide ${index + 1}`);
      dot.addEventListener("click", () => go(index));
      dots.append(dot);
    });

    carousel.querySelector(".fc-prev").addEventListener("click", () => go(current - 1));
    carousel.querySelector(".fc-next").addEventListener("click", () => go(current + 1));
    carousel.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(current - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        go(current + 1);
      }
    });

    go(0);
  };

  const renderArt = (posts) => {
    const grid = document.querySelector(".fc-art");
    if (!grid) return;
    grid.innerHTML = posts.slice(0, 6).map((post) => {
      const image = firstImage(post);
      const title = (post.record.text || "Artwork").split("\n")[0].trim() || "Artwork";
      const date = new Date(post.indexedAt || post.record.createdAt);
      const dateLabel = Number.isNaN(date.getTime())
        ? ""
        : date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      return `
        <a class="fc-work" href="${esc(post.link || postUrl(post))}" target="_blank" rel="noopener">
          ${image ? `<img src="${esc(image.fullsize || image.thumb)}" alt="${esc(image.alt || title)}" loading="lazy" referrerpolicy="no-referrer">` : ""}
          <b>${esc(title)}</b>
          <span>${esc(post.author.displayName || post.author.handle)}${dateLabel ? ` · ${esc(dateLabel)}` : ""}</span>
        </a>`;
    }).join("");
  };

  fetch("blog-data.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => renderPosts(data.posts || []))
    .catch(() => {
      const list = document.getElementById("home-posts");
      if (list) list.innerHTML = '<li class="d2-empty">Unable to load the blog.</li>';
    });

  fetch("feed-data.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => renderBlogroll(data.posts || []))
    .catch(() => {});

  fetch("art-feed-data.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      const posts = data.posts || [];
      const social = posts
        .filter((post) => post.source === "bluesky")
        .sort((a, b) => new Date(b.indexedAt || b.record.createdAt) - new Date(a.indexedAt || a.record.createdAt))
        .slice(0, 9);
      const art = posts
        .filter((post) => post.source === "artstation")
        .sort((a, b) => new Date(b.indexedAt || b.record.createdAt) - new Date(a.indexedAt || a.record.createdAt))
        .slice(0, 6);
      initSocial(social);
      renderArt(art);
    })
    .catch(() => {});
})();
