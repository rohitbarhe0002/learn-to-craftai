import { BACKEND_URL } from "../config";

export async function analyzeReport(file, onProgress) {
  const formData = new FormData();
  formData.append("report", file);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener("progress", (e) => {
      if (e.lengthComputable && onProgress) {
        const percent = Math.round((e.loaded / e.total) * 100);
        onProgress(percent);
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          const result = response.data || response;
          resolve(result);
        } catch {
          reject(new Error("Invalid response from server"));
        }
      } else {
        try {
          const error = JSON.parse(xhr.responseText);
          reject(new Error(error.error || `Server error: ${xhr.status}`));
        } catch {
          reject(new Error(`Server error: ${xhr.status}`));
        }
      }
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Network error. Please check your connection."));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("Upload cancelled"));
    });

    xhr.open("POST", `${BACKEND_URL}/report/analyze`);
    xhr.send(formData);
  });
}

/**
 * Ask a follow-up question about the analyzed report
 * @param {string} question - User's question
 * @param {Object} reportContext - The analyzed report context
 * @returns {Promise<Object>} AI response
 */
export async function askFollowUpQuestion(question, reportContext) {
  const response = await fetch(`${BACKEND_URL}/report/ask`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question,
      reportContext,
    }),
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || `Server error: ${response.status}`);
  }

  const json = await response.json();
  return json.data || json;
}
