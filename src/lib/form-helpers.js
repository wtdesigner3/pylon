export function appendSeoToFormData(fd, state = {}) {
  const keys = [
    "metatag",
    "metaDescription",
    "canonicalUrl",
    "ogTitle",
    "ogDescription",
    "twitterCard",
    "robots",
  ];
  for (const k of keys) {
    if (state[k] !== undefined && state[k] !== null) {
      fd.append(k, String(state[k]));
    }
  }
  if (state.metakeywords !== undefined) {
    const val = Array.isArray(state.metakeywords)
      ? state.metakeywords.join(", ")
      : String(state.metakeywords || "");
    fd.append("metakeywords", val);
  }
}
