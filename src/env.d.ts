/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_WEB3FORMS_KEY?: string;
  readonly NEXT_PUBLIC_WEB3FORMS_KEY?: string;
  readonly PORTFOLIO_API_URL?: string;
  readonly NEXT_PUBLIC_PORTFOLIO_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
