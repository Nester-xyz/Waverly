const DESO_NODE = "https://node.deso.org/api/v0";

export function normalizeDeSoHandle(value) {
  return String(value || "").trim().replace(/^@/, "");
}

async function postJson(path, body) {
  const response = await fetch(`${DESO_NODE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`DeSo API returned ${response.status}`);
  const data = await response.json();
  if (data.error) throw new Error(data.error);
  return data;
}

export async function getSingleProfile(handle) {
  const cleanHandle = normalizeDeSoHandle(handle);
  const data = await postJson("/get-single-profile", {
    Username: cleanHandle,
    PublicKeyBase58Check: "",
    NoErrorOnMissing: false,
  });
  if (!data.Profile) throw new Error(`No DeSo profile found for ${cleanHandle}`);
  return data.Profile;
}

export async function getRecentPosts(handle) {
  const cleanHandle = normalizeDeSoHandle(handle);
  const data = await postJson("/get-posts-for-public-key", {
    Username: cleanHandle,
    PublicKeyBase58Check: "",
    NumToFetch: 6,
    MediaRequired: false,
  });
  return data.Posts || [];
}
