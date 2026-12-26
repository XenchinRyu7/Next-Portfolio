export type CertificateFile = {
  url: string;
  path: string;
  filename: string;
};

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  credentialId?: string;
  credentialUrl?: string;
  issueDate: string;
  expiryDate?: string;
  file: CertificateFile;
  createdAt: string;
  updatedAt: string;
};

type ApiResponse<T> = {
  status: string;
  message: string;
  data: T;
};

const DEFAULT_API_BASE_URL = "https://api.saefulrohman.dev";

function getApiBaseUrl() {
  const envUrl =
    typeof process !== "undefined"
      ? process.env.PORTFOLIO_API_URL ?? process.env.NEXT_PUBLIC_PORTFOLIO_API_URL
      : undefined;
  return (envUrl ?? DEFAULT_API_BASE_URL).replace(/\/$/, "");
}

const fallbackCertificates: Certificate[] = [];

const CERTIFICATES_TTL_MS = 60_000;
let certificatesCache: { data: Certificate[]; expires: number } | null = null;
let certificatesInFlight: Promise<Certificate[]> | null = null;

export async function getCertificates(): Promise<Certificate[]> {
  if (certificatesCache && certificatesCache.expires > Date.now()) {
    return certificatesCache.data;
  }
  if (certificatesInFlight) return certificatesInFlight;

  certificatesInFlight = (async () => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch(`${getApiBaseUrl()}/api/certificates`, {
        cache: "no-store",
        signal: controller.signal,
      });

      if (!response.ok) {
        console.warn("Backend API certificates response not OK, using mock fallback.");
        return fallbackCertificates;
      }

      const json = (await response.json()) as ApiResponse<Certificate[]>;

      if (json.status !== "success" || !Array.isArray(json.data) || json.data.length === 0) {
        return fallbackCertificates;
      }

      certificatesCache = {
        data: json.data,
        expires: Date.now() + CERTIFICATES_TTL_MS,
      };
      return json.data;
    } catch (error: unknown) {
      const err = error as { digest?: string; message?: string };
      if (err.digest === "DYNAMIC_SERVER_USAGE" || err.message?.includes("Dynamic server usage")) {
        throw error;
      }
      console.error("Failed to fetch certificates from API, using fallback data:", error);
      return fallbackCertificates;
    } finally {
      clearTimeout(timeout);
    }
  })().finally(() => {
    certificatesInFlight = null;
  });

  return certificatesInFlight;
}
