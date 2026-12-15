/* Direction B blog archive: list and search. */
(() => {
  const list = document.getElementById("archive-list");
  const input = document.getElementById("archive-search");
  const count = document.getElementById("archive-count");
  const empty = document.getElementById("archive-empty");
  if (!list || !input || !count) return;

  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let allPosts = [];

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

  const render = (posts) => {
    list.innerHTML = posts.map((post) => {
      const date = dateParts(post.date);
      const tag = (post.tags && post.tags[0]) || "Post";
      return `
        <li class="${postClass(post.tags)}">
          <div class="d2-when"><b>${esc(date.day)}</b><span>${esc(date.month)} ${esc(date.year)}</span></div>
          <div>
            <p class="d2-kicker">${esc(tag)}</p>
            <h2><a href="posts-html/${esc(post.slug)}.html">${esc(post.title)}</a></h2>
            <p>${esc(post.summary)}</p>
          </div>
        </li>`;
    }).join("");

    count.textContent = `${posts.length} ${posts.length === 1 ? "post" : "posts"}`;
    empty.hidden = posts.length !== 0;
    list.hidden = posts.length === 0;
  };

  const filter = () => {
    const term = input.value.trim().toLowerCase();
    const filtered = !term ? allPosts : allPosts.filter((post) => {
      const haystack = [
        post.title,
        post.summary,
        ...(post.tags || [])
      ].join(" ").toLowerCase();
      return haystack.includes(term);
    });
    render(filtered);
  };

  fetch("../blog-data.json")
    .then((response) => {
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.json();
    })
    .then((data) => {
      allPosts = data.posts || [];
      render(allPosts);
      input.addEventListener("input", filter);
    })
    .catch(() => {
      list.hidden = true;
      count.textContent = "Posts unavailable";
      empty.hidden = false;
      empty.textContent = "Unable to load posts.";
    });
})();
