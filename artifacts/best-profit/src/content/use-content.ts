import { useQuery } from "@tanstack/react-query";
import { defaults, type Content } from "@workspace/content";

const BASE = import.meta.env.BASE_URL;

/** Alamat gambar: aset bawaan relatif terhadap BASE_URL, hasil upload (/api/…) dipakai apa adanya. */
export const resolveImg = (src: string) => (src.startsWith("/") || src.startsWith("http") ? src : `${BASE}${src}`);

export const apiUrl = (path: string) => `${BASE}api/${path.replace(/^\//, "")}`;

export const brandAssets = {
  logo: resolveImg("images/bpf-logo.png"),
  logoLight: resolveImg("images/bpf-logo-light.png"),
  logoNote: "Logo sumber dari situs resmi — menunggu file logo resmi resolusi tinggi",
};

/** Isi presentasi dari server. Selama memuat (atau jika server tak terjangkau) memakai data bawaan. */
export function useContent(): Content {
  const { data } = useQuery({
    queryKey: ["content"],
    queryFn: async () => {
      const r = await fetch(apiUrl("content"));
      if (!r.ok) throw new Error(`content ${r.status}`);
      return (await r.json()) as Content;
    },
    staleTime: 30_000,
    retry: 1,
  });
  return data ?? defaults;
}
