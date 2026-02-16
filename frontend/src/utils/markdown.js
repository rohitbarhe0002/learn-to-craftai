function escapeHTML(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (char) => map[char]);
}

function formatInlineMarkdown(text) {
  let formatted = text;
  formatted = formatted.replace(/\*\*([^*]+?)\*\*/g, "<strong>$1</strong>");
  formatted = formatted.replace(/_([^_<]+?)_/g, "<em>$1</em>");
  return formatted;
}

function flushList(tag, items) {
  if (items.length === 0) return "";
  const inner = items
    .map((item) => `<li>${formatInlineMarkdown(item)}</li>`)
    .join("");
  return `<${tag}>${inner}</${tag}>`;
}

export function markdownToHTML(text) {
  if (!text) return "";

  let html = escapeHTML(text);

  html = html.replace(/^### (.+)$/gm, "<h4>$1</h4>");
  html = html.replace(/^## (.+)$/gm, "<h3>$1</h3>");
  html = html.replace(/^# (.+)$/gm, "<h2>$1</h2>");

  const paragraphs = html.split(/\n\n+/);
  const processedParagraphs = paragraphs.map((para) => {
    if (!para.trim()) return "";

    const lines = para.split("\n");
    const processedLines = [];
    let listType = null;
    let listItems = [];

    const closeList = () => {
      if (listType && listItems.length > 0) {
        processedLines.push(flushList(listType, listItems));
      }
      listType = null;
      listItems = [];
    };

    for (const line of lines) {
      const unorderedMatch = line.match(/^[\s]*[\*\-]\s+(.+)$/);
      const orderedMatch = line.match(/^[\s]*(\d+)\.\s+(.+)$/);

      if (unorderedMatch) {
        if (listType && listType !== "ul") closeList();
        listType = "ul";
        listItems.push(unorderedMatch[1].trim());
      } else if (orderedMatch) {
        if (listType && listType !== "ol") closeList();
        listType = "ol";
        listItems.push(orderedMatch[2].trim());
      } else {
        closeList();
        if (line.trim()) processedLines.push(line.trim());
      }
    }

    closeList();

    let result = processedLines.join("\n");
    result = formatInlineMarkdown(result);
    result = result.replace(/\n(?!<[uol])/g, "<br>");

    return result;
  });

  html = processedParagraphs
    .filter((p) => p.trim())
    .map((p) => {
      const trimmed = p.trim();
      if (
        trimmed.startsWith("<ul>") ||
        trimmed.startsWith("<ol>") ||
        trimmed.startsWith("<h2>") ||
        trimmed.startsWith("<h3>") ||
        trimmed.startsWith("<h4>")
      ) {
        return p;
      }
      return `<p>${p}</p>`;
    })
    .join("");

  return html;
}
