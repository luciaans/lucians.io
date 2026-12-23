export type CredentialItem = {
    id: string;
    title: string;
    issuer: string;
    date: string;
    validUntil?: string;
    credentialId?: string;
    verifyLink?: string;
    image: string;
    category: "Certificate" | "Copyright" | "Internship";
    width: number;
    height: number;
    details?: [string, string][];
};

export const credentials: CredentialItem[] = [
    {
        id: "dicoding-ai",
        title: "AI Fundamentals",
        issuer: "Dicoding Indonesia (Google Cloud Partner)",
        date: "13 Oct 2024",
        validUntil: "13 Oct 2027",
        credentialId: "QLZ96QM27Z5D",
        verifyLink: "https://www.dicoding.com/certificates/QLZ96QM27Z5D",
        image: "/credentials/dicoding-ai.png",
        category: "Certificate",
        width: 1683,
        height: 1190,
    },
    {
        id: "dicoding-javascript",
        title: "JavaScript Fundamentals",
        issuer: "Dicoding Indonesia (AWS Partner)",
        date: "11 Oct 2024",
        validUntil: "11 Oct 2027",
        credentialId: "1OP841W41ZQK",
        verifyLink: "https://www.dicoding.com/certificates/1OP841W41ZQK",
        image: "/credentials/dicoding-javascript.png",
        category: "Certificate",
        width: 1683,
        height: 1190,
    },
    {
        id: "hki-masjid-nurrudin",
        title: "Copyright Registration",
        issuer: "Ministry of Law of Indonesia, DGIP",
        date: "7 Oct 2026",
        credentialId: "001529903",
        verifyLink: "https://hakcipta.dgip.go.id/legal/c/MDAxNTI5OTA3",
        image: "/credentials/hki-page1.png",
        category: "Copyright",
        width: 1191,
        height: 1685,
        details: [
            ["Work", "Masjid Nurrudin UM Islamic Dakwah Experience"],
            ["Type", "Computer program"],
            ["Application", "EC002026193482"],
            ["First published", "27 Jul 2026"],
            ["Protection period", "50 years"],
            ["Rights holder", "LP3M, Muhammadiyah University of Pontianak"],
        ],
    },
    {
        id: "magang-diskominfo",
        title: "Internship Certificate",
        issuer: "Pontianak City Department of Communication and Informatics",
        date: "9 Jan 2026",
        image: "/credentials/magang-diskominfo.png",
        category: "Internship",
        width: 1024,
        height: 728,
        details: [
            ["Internship period", "10 Nov 2025 - 9 Jan 2026"],
            ["Assessment", "Good"],
        ],
    },
];
