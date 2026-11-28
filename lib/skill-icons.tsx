import {
  siBurpsuite, siDocker, siGit, siKalilinux, siLaravel, siMysql, siOwasp, siPhp, siPostman, siPython, siWireshark,
  type SimpleIcon,
} from "simple-icons";

type Brand = { kind: "brand"; icon: SimpleIcon };
type Generic = { kind: "generic"; title: string; hex: string; paths: string[] };

// Logo resmi dari Simple Icons (CC0). CoreUI dan Nmap tidak tersedia di sana,
// jadi memakai ikon garis umum (bukan logo mereka).
const ICONS: Record<string, Brand | Generic> = {
  PHP: { kind: "brand", icon: siPhp },
  Laravel: { kind: "brand", icon: siLaravel },
  Python: { kind: "brand", icon: siPython },
  MySQL: { kind: "brand", icon: siMysql },
  CoreUI: { kind: "generic", title: "CoreUI", hex: "321FDB", paths: ["M3 3h18v18H3z", "M3 9h18", "M9 21V9"] },
  "Kali Linux": { kind: "brand", icon: siKalilinux },
  Nmap: { kind: "generic", title: "Nmap", hex: "4A9A3B", paths: ["M12 12 19 5", "M21 12a9 9 0 1 1-4.2-7.6", "M16.2 12A4.2 4.2 0 1 1 12 7.8"] },
  Wireshark: { kind: "brand", icon: siWireshark },
  "Burp Suite": { kind: "brand", icon: siBurpsuite },
  "OWASP ZAP": { kind: "brand", icon: siOwasp },
  Postman: { kind: "brand", icon: siPostman },
  Git: { kind: "brand", icon: siGit },
  Docker: { kind: "brand", icon: siDocker },
};

/** Relative luminance (WCAG) dari warna hex tanpa '#'. */
export function luminance(hex: string): number {
  const ch = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const [r, g, b] = ch.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function skillStyle(name: string): React.CSSProperties {
  const entry = ICONS[name];
  if (!entry) return {};
  const hex = entry.kind === "brand" ? entry.icon.hex : entry.hex;
  const L = luminance(hex);
  return {
    ["--brand" as string]: `#${hex}`,
    // Teks di atas warna brand saat hover: hitam untuk warna terang, putih untuk warna gelap.
    ["--on-brand" as string]: L > 0.4 ? "#111111" : "#ffffff",
    // Mode gelap: warna brand dicerahkan; yang terlalu gelap (kontras < 3:1) memakai warna teks.
    ["--brand-dark" as string]: L < 0.127 ? "var(--ink)" : `color-mix(in oklab, #${hex} 70%, white)`,
  };
}

export function SkillIcon({ name }: { name: string }) {
  const entry = ICONS[name];
  if (!entry) return null;
  if (entry.kind === "brand") {
    return (
      <svg className="tag-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path d={entry.icon.path} fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg className="tag-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {entry.paths.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
