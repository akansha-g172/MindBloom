const TOKEN_KEY = "mindbloom-token";
const REFRESH_KEY = "mindbloom-refresh";

export { TOKEN_KEY, REFRESH_KEY };

function authHeader() {
  const token = sessionStorage.getItem(TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

function errorMessage(data) {
  const detail = data?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail)) return detail.map((item) => item.msg).filter(Boolean).join(" ");
  return "The server could not complete that.";
}

async function refresh() {
  const refreshToken = sessionStorage.getItem(REFRESH_KEY);
  if (!refreshToken) return false;
  const response = await fetch("/api/auth/refresh", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
  if (!response.ok) return false;
  const data = await response.json();
  sessionStorage.setItem(TOKEN_KEY, data.access_token);
  sessionStorage.setItem(REFRESH_KEY, data.refresh_token);
  return true;
}

export async function request(path, options = {}, retry = true) {
  const headers = { ...authHeader(), ...(options.headers || {}) };
  if (options.body) headers["Content-Type"] = "application/json";
  let response;
  try {
    response = await fetch(path, { ...options, headers });
  } catch {
    throw new Error("The MindBloom API is not running. Start the backend on port 8000.");
  }
  if (response.status === 401 && retry && !path.startsWith("/api/auth/")) {
    const renewed = await refresh();
    if (renewed) return request(path, options, false);
  }
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) throw new Error(errorMessage(data));
  return data;
}
